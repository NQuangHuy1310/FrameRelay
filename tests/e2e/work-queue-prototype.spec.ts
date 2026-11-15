import { expect, test } from "@playwright/test";

test.skip(
  process.env.WORK_QUEUE_PROTOTYPE !== "1",
  "Bật WORK_QUEUE_PROTOTYPE=1 để kiểm tra mẫu M42.",
);

test("hàng đợi mẫu theo Job, assignment và scope", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/work-queue-prototype");
  await expect(
    page.getByRole("heading", { name: "Công việc của tôi" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("2 Job cần hành động");
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("button", { name: "Cần QC (1)", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByText("3 lượt gửi · xem lịch sử và phạm vi").click();
  await expect(page.getByText("Lượt 3 · ID 1 · frame 6–7")).toBeVisible();
  await page.getByRole("button", { name: "Xem phạm vi mẫu" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("dialog").getByText("Cần bạn xử lý", { exact: true }),
  ).toHaveCount(5);
  await expect(
    page.getByText("Đã xác nhận verified", { exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Xem phạm vi mẫu" }),
  ).toBeFocused();
  await page.getByLabel("Tài khoản minh họa").selectOption("Minh");
  await expect(page.getByRole("status")).toHaveText("1 Job cần hành động");
  await page.getByRole("button", { name: "Xem phạm vi mẫu" }).click();
  await expect(
    page.getByRole("dialog").getByText("Cần bạn xử lý", { exact: true }),
  ).toHaveCount(1);
  await page.getByRole("button", { name: "Đóng phạm vi" }).click();
  await page.getByRole("button", { name: "Đã gửi (2)", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(
    page.getByRole("heading", { name: "Cầu phía Bắc · đã hết việc" }),
  ).toBeVisible();
  await page.getByLabel("Tìm tên Job, Task hoặc nhóm").fill("không có");
  await expect(page.getByRole("article")).toHaveCount(0);
  await page.getByLabel("Tài khoản minh họa").selectOption("Owner");
  await expect(page.getByRole("status")).toHaveText("0 Job cần hành động");
  expect(errors).toEqual([]);
});

test("mẫu giữ bố cục ở theme tối và zoom", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/work-queue-prototype");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Xem phạm vi mẫu" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: test.info().outputPath("queue-dark.png"),
    fullPage: true,
  });
  await page.keyboard.press("Escape");
  await page.locator("body").evaluate((body) => {
    body.style.zoom = "2";
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(
    page.getByRole("button", { name: "Cần sửa (1)", exact: true }),
  ).toBeVisible();
});
