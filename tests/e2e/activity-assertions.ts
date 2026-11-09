import { expect, test, type Page } from "@playwright/test";
import type { ActivityEntry } from "../../src/features/activity/schemas";

export async function checkActivityFeed(page: Page, jobId: string) {
  const dialog = page.getByRole("dialog", {
    name: "Lịch sử thao tác",
    exact: true,
  });
  const filter = dialog.getByRole("combobox", { name: "Lọc theo thao tác" });
  await expect(filter).toHaveAttribute("data-slot", "select-trigger");
  await filter.click();
  const popup = page.locator('[data-slot="select-content"]');
  await expect(popup).toBeVisible();
  await expect(popup).toHaveAttribute("data-align-trigger", "false");
  const triggerBox = await filter.boundingBox();
  await expect
    .poll(async () => (await popup.boundingBox())?.y ?? 0)
    .toBeGreaterThanOrEqual(triggerBox!.y + triggerBox!.height);
  await page.screenshot({
    path: test.info().outputPath("activity-select.png"),
  });
  await page.getByRole("option", { name: "Gửi QC", exact: true }).click();
  await expect(dialog.locator("li")).toHaveCount(2);
  await expect(
    dialog.getByRole("status", { name: "Tổng số thao tác" }),
  ).toHaveText("2 thao tác");
  await expect(dialog.locator('li [data-slot="badge"]')).toHaveText([
    "Gửi QC",
    "Gửi QC",
  ]);
  const response = await page.request.get(`/api/jobs/${jobId}/activity`);
  const { items, actors } = (await response.json()) as {
    items: ActivityEntry[];
    actors: { id: string; name: string }[];
  };
  const people = dialog.getByRole("combobox", {
    name: "Lọc theo người thực hiện",
  });
  await people.click();
  await page.getByRole("option", { name: "QC ID", exact: true }).click();
  await expect(dialog.locator("li")).toHaveCount(0);
  await expect(
    dialog.getByRole("status", { name: "Tổng số thao tác" }),
  ).toHaveText("0 thao tác");
  await expect(
    dialog.getByText("Không có thao tác phù hợp với bộ lọc."),
  ).toBeVisible();
  await filter.click();
  await page
    .getByRole("option", { name: "Tất cả thao tác", exact: true })
    .click();
  await expect(dialog.locator("li").first()).toBeVisible();
  for (const item of await dialog.locator("li").all()) {
    await expect(item).toContainText("QC ID");
  }
  await people.click();
  await page
    .getByRole("option", { name: "Tất cả người thực hiện", exact: true })
    .click();
  let failNext = true;
  const entries = Array.from({ length: 25 }, (_, index) => ({
    ...items[0],
    id: crypto.randomUUID(),
    action: "track.created",
    actorName: `Người ${index + 1}`,
  }));
  await page.route(`**/api/jobs/${jobId}/activity?*`, async (route) => {
    const url = new URL(route.request().url());
    if (url.searchParams.get("action") !== "track.created")
      return route.continue();
    if (url.searchParams.has("after") && failNext) {
      return route.fulfill({
        status: 503,
        json: { error: "Không tải được trang tiếp." },
      });
    }
    const next = url.searchParams.has("after");
    return route.fulfill({
      json: {
        items: next ? entries.slice(20) : entries.slice(0, 20),
        next: next ? null : entries[19].id,
        total: entries.length,
        actors,
      },
    });
  });
  await filter.click();
  await page.getByRole("option", { name: "Thêm ID", exact: true }).click();
  await expect(dialog.locator("li")).toHaveCount(20);
  await expect(
    dialog.getByRole("status", { name: "Tổng số thao tác" }),
  ).toHaveText("25 thao tác");
  const region = dialog.getByRole("region", { name: "Danh sách lịch sử" });
  const before = await dialog
    .locator('[data-slot="dialog-header"]')
    .boundingBox();
  await region.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(dialog.getByRole("alert")).toContainText(
    "Không tải được trang tiếp.",
  );
  await expect(dialog.locator("li")).toHaveCount(20);
  failNext = false;
  await dialog.getByRole("button", { name: "Thử lại" }).click();
  await expect(dialog.locator("li")).toHaveCount(25);
  await expect(dialog.getByText("Đã hiển thị toàn bộ lịch sử.")).toBeVisible();
  expect(
    await dialog.locator('[data-slot="dialog-header"]').boundingBox(),
  ).toEqual(before);
  await expect(filter).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Close", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("activity-feed.png") });
}
