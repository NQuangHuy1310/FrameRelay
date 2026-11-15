import { expect, test } from "@playwright/test";
import { register } from "./auth-actions";
import { createWorkflow, cleanupWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires isolated auth database");
test("browser opt-in groups real events across tabs and survives presenter closure", async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.skip(
    info.project.name !== "desktop",
    "Desktop Notifications API target",
  );
  test.setTimeout(90000);
  const context = await browser.newContext({ baseURL });
  await context.addInitScript(() => {
    let permission = localStorage.getItem("test-permission") ?? "default";
    class TestNotification extends EventTarget {
      static get permission() {
        return localStorage.getItem("test-permission") ?? permission;
      }
      static async requestPermission() {
        localStorage.setItem(
          "permission-requests",
          String(Number(localStorage.getItem("permission-requests") ?? 0) + 1),
        );
        permission = "granted";
        localStorage.setItem("test-permission", permission);
        return permission;
      }
      constructor(title: string, options: NotificationOptions = {}) {
        super();
        const records = JSON.parse(localStorage.getItem("test-popups") ?? "[]");
        localStorage.setItem(
          "test-popups",
          JSON.stringify([
            ...records,
            { title, body: options.body, tag: options.tag },
          ]),
        );
      }
      close() {}
    }
    Object.defineProperty(window, "Notification", { value: TestNotification });
    Object.defineProperty(document, "hasFocus", {
      configurable: true,
      value: () => false,
    });
  });
  const first = await context.newPage();
  const emails = [0, 1].map(
    () => `desktop-${crypto.randomUUID()}@example.test`,
  );
  try {
    await register(page, emails[0], crypto.randomUUID(), "Người gửi");
    await register(first, emails[1], crypto.randomUUID(), "QC desktop");
    const { jobId, groupId, trackId } = await createWorkflow(
      page,
      emails[1],
      baseURL!,
    );
    await first.goto("/notifications");
    expect(
      await first.evaluate(() => localStorage.getItem("permission-requests")),
    ).toBeNull();
    await first
      .getByRole("button", { name: "Bật thông báo trình duyệt" })
      .click();
    await expect(
      first.getByRole("status").filter({ hasText: /^Đã bật$/ }),
    ).toBeVisible();
    const second = await context.newPage();
    await second.goto("/notifications");
    // Permissions are browser-wide; this mock keeps its state per JS realm.
    await second
      .getByRole("button", { name: "Tắt thông báo trình duyệt" })
      .click();
    await second
      .getByRole("button", { name: "Bật thông báo trình duyệt" })
      .click();
    await expect(first.getByText("Đang kết nối…", { exact: true })).toHaveCount(
      0,
    );
    await expect(
      second.getByText("Đang kết nối…", { exact: true }),
    ).toHaveCount(0);
    const send = async (frame: number) => {
      const response = await page.request.post(
        `/api/jobs/${jobId}/submissions`,
        {
          headers: { origin: baseURL! },
          data: {
            idempotencyKey: crypto.randomUUID(),
            items: [{ trackId, ranges: [{ start: frame, end: frame }] }],
          },
        },
      );
      expect(response.status()).toBe(200);
    };
    for (const frame of [20, 21, 22]) await send(frame);
    await expect
      .poll(() =>
        first.evaluate(() =>
          JSON.parse(localStorage.getItem("test-popups") ?? "[]"),
        ),
      )
      .toHaveLength(1);
    const popup = await first.evaluate(
      () => JSON.parse(localStorage.getItem("test-popups") ?? "[]")[0],
    );
    expect(popup.body).toContain("3 lượt");
    for (const tab of [first, second])
      await expect(
        tab
          .locator("header")
          .getByRole("button", { name: "Thông báo, 3 chưa đọc" }),
      ).toBeVisible();
    await first.close();
    await send(23);
    await expect
      .poll(() =>
        second.evaluate(() =>
          JSON.parse(localStorage.getItem("test-popups") ?? "[]"),
        ),
      )
      .toHaveLength(2);
    await second
      .getByRole("button", { name: "Tắt thông báo trình duyệt" })
      .click();
    await send(24);
    await expect(
      second
        .locator("header")
        .getByRole("button", { name: "Thông báo, 5 chưa đọc" }),
    ).toBeVisible();
    // Wait beyond the documented coalescing window to verify absence when disabled.
    await second.waitForTimeout(4000);
    expect(
      await second.evaluate(() =>
        JSON.parse(localStorage.getItem("test-popups") ?? "[]"),
      ),
    ).toHaveLength(2);
    await second
      .getByRole("button", { name: "Bật thông báo trình duyệt" })
      .click();

    await second.goto(`/groups/${groupId}/jobs/${jobId}`);
    await expect(
      second.getByRole("heading", { name: "Submission Job", exact: true }),
    ).toBeVisible();
    await second.bringToFront();
    await second.evaluate(() => {
      Object.defineProperty(document, "hasFocus", {
        configurable: true,
        value: () => true,
      });
      window.dispatchEvent(new Event("focus"));
    });
    await send(25);
    await expect(
      second
        .locator("header")
        .getByRole("button", { name: "Thông báo, 6 chưa đọc" }),
    ).toBeVisible();
    await second.waitForTimeout(4000);
    expect(
      await second.evaluate(() =>
        JSON.parse(localStorage.getItem("test-popups") ?? "[]"),
      ),
    ).toHaveLength(2);
    await second.evaluate(() => {
      Object.defineProperty(document, "hasFocus", {
        configurable: true,
        value: () => false,
      });
      window.dispatchEvent(new Event("blur"));
    });
    const switchedEmail = `switched-${crypto.randomUUID()}@example.test`;
    emails.push(switchedEmail);
    const switched = await context.request.post("/api/auth/sign-up/email", {
      headers: { origin: baseURL! },
      data: {
        name: "Switched account",
        email: switchedEmail,
        password: crypto.randomUUID(),
      },
    });
    expect(switched.status()).toBe(200);
    await send(26);
    await expect(
      second
        .locator("header")
        .getByRole("button", { name: "Thông báo, 6 chưa đọc" }),
    ).toHaveCount(0, { timeout: 20000 });
    await second.waitForTimeout(4000);
    expect(
      await second.evaluate(() =>
        JSON.parse(localStorage.getItem("test-popups") ?? "[]"),
      ),
    ).toHaveLength(2);
  } finally {
    await context.close();
    await cleanupWorkflow(emails);
  }
});
