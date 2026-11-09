import { expect, test } from "@playwright/test";
import { register } from "./auth-actions";
import { cleanupWorkflow, createWorkflow } from "./workflow-actions";

test.skip(
  process.env.AUTH_E2E !== "1",
  "Requires AUTH_E2E and a test database",
);

test("overview displays database counts and filters real groups after refresh", async ({
  page,
  browser,
  baseURL,
  isMobile,
}, testInfo) => {
  test.setTimeout(60_000);
  const qcContext = await browser.newContext({ baseURL });
  const qcPage = await qcContext.newPage();
  const emails = [0, 1].map(
    () => `overview-${crypto.randomUUID()}@example.test`,
  );
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await register(page, emails[0], crypto.randomUUID());
    await register(qcPage, emails[1], crypto.randomUUID());
    const { jobId, trackId } = await createWorkflow(page, emails[1], baseURL!);
    const submission = await page.request.post(
      `/api/jobs/${jobId}/submissions`,
      {
        headers: { origin: baseURL! },
        data: {
          idempotencyKey: crypto.randomUUID(),
          items: [{ trackId, ranges: [{ start: 20, end: 30 }] }],
        },
      },
    );
    expect(submission.status()).toBe(200);
    const emptyGroup = await page.request.post("/api/groups", {
      headers: { origin: baseURL! },
      data: { name: "Nhóm chưa có Job" },
    });
    expect(emptyGroup.status()).toBe(200);
    await page.goto("/");
    const values = page
      .getByRole("region", { name: "Các chỉ số tổng quan" })
      .locator("article > p:first-of-type");
    await expect(values).toHaveText(["2", "1", "1", "2"]);
    await expect(page.getByRole("rowheader")).toHaveText([
      "Submission group",
      "Nhóm chưa có Job",
    ]);
    await expect(
      page
        .getByRole("list", { name: "Chi tiết trạng thái lượt gửi QC" })
        .getByRole("listitem")
        .first(),
    ).toContainText("1");
    const filter = page.getByRole("combobox", { name: "Phạm vi nhóm" });
    await filter.click();
    await page
      .getByRole("option", { name: "Nhóm chưa có Job", exact: true })
      .click();
    await expect(values).toHaveText(["1", "0", "0", "1"]);
    await expect(page.getByRole("rowheader")).toHaveText(["Nhóm chưa có Job"]);
    if (!isMobile) {
      await filter.focus();
      await page.keyboard.press("Space");
      await expect(page.getByRole("listbox")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(filter).toBeFocused();
    }
    await page.reload();
    await expect(values).toHaveText(["2", "1", "1", "2"]);
    await page.screenshot({
      path: testInfo.outputPath("overview-database.png"),
      fullPage: true,
    });
    await page.evaluate(() => {
      document.body.style.zoom = "2";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
    expect(errors).toEqual([]);
  } finally {
    await qcContext.close();
    await cleanupWorkflow(emails);
  }
});

test("overview surfaces a failed request and retries", async ({ page }) => {
  const emails = [`overview-${crypto.randomUUID()}@example.test`];
  try {
    await register(page, emails[0], crypto.randomUUID());
    await page.route("**/api/overview", (route) =>
      route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "Không thể tải tổng quan." }),
      }),
    );
    await page.goto("/");
    await expect(page.getByRole("main").getByRole("alert")).toContainText(
      "Không thể tải tổng quan.",
    );
    await page.unroute("**/api/overview");
    await page.getByRole("button", { name: "Thử lại", exact: true }).click();
    await expect(
      page
        .getByRole("region", { name: "Các chỉ số tổng quan" })
        .locator("article > p:first-of-type"),
    ).toHaveText(["0", "0", "0", "0"]);
  } finally {
    await cleanupWorkflow(emails);
  }
});
