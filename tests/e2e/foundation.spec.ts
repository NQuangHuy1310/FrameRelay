import { expect, test } from "@playwright/test";
test("shell works with local assets, keyboard and narrow layouts", async ({
  page,
  baseURL,
}) => {
  const errors: string[] = [];
  const external: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("request", (request) => {
    if (new URL(request.url()).origin !== new URL(baseURL!).origin)
      external.push(request.url());
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Cùng làm, cùng tiến." }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Đến nội dung chính" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.getByRole("link", { name: "Tìm hiểu quy trình" }).click();
  await expect(page).toHaveURL(/#workflow$/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => {
    document.body.style.zoom = "2";
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(
    page.getByRole("heading", { name: "Cùng làm, cùng tiến." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test("shell scrolls content while header and sidebar stay in place", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const header = page.locator(".topbar");
  const content = page.locator(".workspace-content");
  const trigger = page.getByRole("button", {
    name: "Bật/tắt điều hướng",
    exact: true,
  });
  await expect(trigger).toBeVisible();
  await page.locator("main").evaluate((element) => {
    element.style.minHeight = "1800px";
  });
  const headerBefore = await header.boundingBox();
  expect(headerBefore!.height).toBeLessThanOrEqual(60);
  await expect(header.getByRole("link")).toHaveCount(0);
  await expect(page.getByText("CÙNG MỘT NHỊP", { exact: true })).toHaveCount(0);
  await expect(
    page.getByText("Từ từng frame đến phản hồi rõ ràng.", { exact: true }),
  ).toHaveCount(0);
  const sidebar = page.locator('[data-slot="sidebar-container"]');
  const sidebarBefore = isMobile ? null : await sidebar.boundingBox();
  await content.hover();
  await page.mouse.wheel(0, 600);
  await expect
    .poll(() => content.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0);
  expect(await header.boundingBox()).toEqual(headerBefore);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  if (isMobile) {
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByRole("navigation", { name: "Điều hướng chính" }),
    ).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: "Đăng nhập / Đăng ký" }),
    ).toBeVisible();
    await dialog
      .getByRole("button", { name: "Đóng điều hướng", exact: true })
      .click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  } else {
    expect(await sidebar.boundingBox()).toEqual(sidebarBefore);
    await expect(
      sidebar.getByRole("link", { name: "Đăng nhập / Đăng ký" }),
    ).toBeVisible();
    await trigger.click();
    await expect(
      page.locator('[data-slot="sidebar"][data-state="collapsed"]'),
    ).toBeAttached();
    await trigger.click();
    await expect(
      page.locator('[data-slot="sidebar"][data-state="expanded"]'),
    ).toBeAttached();
  }
});
