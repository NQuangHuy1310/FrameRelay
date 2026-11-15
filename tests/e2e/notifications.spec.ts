import { expect, test } from "@playwright/test";
import { register } from "./auth-actions";
import { cleanupWorkflow } from "./workflow-actions";

test.skip(
  process.env.AUTH_E2E !== "1",
  "Requires AUTH_E2E and a dedicated test database",
);

test("header notifications keep pages, retry loading and persist read state", async ({
  page,
}, testInfo) => {
  const email = `notifications-${crypto.randomUUID()}@example.test`;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const items = Array.from({ length: 45 }, (_, i) => ({
    id: crypto.randomUUID(),
    recipientId: "fixture",
    groupId: crypto.randomUUID(),
    jobId: crypto.randomUUID(),
    kind: i === 0 ? "feedback.ready" : "submission.ready",
    context: {
      jobName:
        i === 0
          ? "Job cần sửa"
          : i === 1
            ? "Job cần QC"
            : `Job ${i} với tên dài để kiểm tra nội dung hiển thị đầy đủ`,
      taskName: "Gán nhãn video",
      groupName: "Nhóm kiểm thử",
      annotatorName: "Nguyễn An",
      qcName: "Trần Bình",
      status: i === 0 ? "changes_requested" : "pending",
    },
    cursor: 45 - i,
    payload: { version: 1, submissionId: crypto.randomUUID() },
    createdAt: new Date(Date.UTC(2026, 10, 1, 0, i)).toISOString(),
    readAt: i === 0 ? new Date().toISOString() : null,
  }));
  let failOlder = true;
  await page.route("**/api/notifications**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/read")) {
      const item = items.find((item) => url.pathname.includes(item.id))!;
      item.readAt ??= new Date().toISOString();
      return route.fulfill({
        json: Object.fromEntries(
          Object.entries(item).filter(([key]) => key !== "context"),
        ),
      });
    }
    if (url.pathname !== "/api/notifications") return route.continue();
    const before = Number(url.searchParams.get("before")) || Infinity;
    if (before < Infinity && failOlder)
      return route.fulfill({
        status: 503,
        json: { error: "Không tải được trang cũ." },
      });
    const available = items.filter((item) => item.cursor < before);
    const batch = available.slice(0, 20);
    return route.fulfill({
      json: {
        items: batch,
        next: available.length > 20 ? batch.at(-1)!.cursor : null,
        unreadCount: items.filter((item) => !item.readAt).length,
      },
    });
  });
  try {
    await register(page, email, crypto.randomUUID());
    const bell = page
      .locator("header")
      .getByRole("button", { name: /^Thông báo/ });
    await expect(bell).toHaveAccessibleName("Thông báo, 44 chưa đọc");
    await expect(
      page
        .locator('[data-slot="sidebar"]')
        .getByRole("link", { name: "Thông báo", exact: true }),
    ).toHaveCount(0);
    await bell.click();
    const feed = page.getByRole("region", { name: "Danh sách thông báo" });
    await expect(feed.getByRole("listitem")).toHaveCount(20);
    await expect(feed.getByText("Đã đọc", { exact: true })).toBeVisible();
    await expect(
      feed.getByText("Nguyễn An vừa gửi phần cần QC trong Job cần QC", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      feed.getByText("Trần Bình vừa gửi phản hồi QC cho Job cần sửa", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(feed.getByRole("listitem").first()).toContainText(
      "Task: Gán nhãn video · Nhóm: Nhóm kiểm thử",
    );
    await expect(feed.getByRole("listitem").first()).toContainText(
      "Annotator: Nguyễn An · QC: Trần Bình",
    );
    await feed
      .getByRole("button", { name: "Đánh dấu đã đọc", exact: true })
      .first()
      .click();
    await expect(bell).toHaveAccessibleName("Thông báo, 43 chưa đọc");
    await expect(
      feed.getByText("Nguyễn An vừa gửi phần cần QC trong Job cần QC", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(feed.getByText("Đã đọc", { exact: true })).toHaveCount(2);
    await feed.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(feed.getByRole("alert")).toContainText(
      "Không tải được trang cũ.",
    );
    await expect(feed.getByRole("listitem")).toHaveCount(20);
    failOlder = false;
    await feed.getByRole("button", { name: "Thử lại", exact: true }).click();
    await expect(feed.getByRole("listitem")).toHaveCount(40);
    await feed.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(feed.getByRole("listitem")).toHaveCount(45);
    await expect(
      feed.getByText("Đã hiển thị toàn bộ thông báo."),
    ).toBeVisible();
    expect(
      await feed
        .getByRole("link")
        .evaluateAll(
          (links) =>
            new Set(links.map((link) => link.getAttribute("href"))).size,
        ),
    ).toBe(45);
    await page.screenshot({
      path: testInfo.outputPath("notification-popover.png"),
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await expect(feed).toBeHidden();
    await expect(bell).toBeFocused();
    await page.reload();
    await expect(bell).toHaveAccessibleName("Thông báo, 43 chưa đọc");
    await bell.click();
    await expect(feed.getByText("Đã đọc", { exact: true })).toHaveCount(2);
    await page.getByRole("link", { name: "Xem tất cả thông báo" }).click();
    await expect(page).toHaveURL(/\/notifications$/);
    await expect(
      page.getByRole("heading", { name: "Thông báo của bạn" }),
    ).toBeVisible();
    await expect(
      feed.getByText("Trần Bình vừa gửi phản hồi QC cho Job cần sửa", {
        exact: true,
      }),
    ).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("notification-page.png"),
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    await cleanupWorkflow([email]);
  }
});
