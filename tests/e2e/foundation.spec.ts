import { expect, test } from "@playwright/test";
test("shell works with local assets, keyboard and narrow layouts", async ({
  page,
  baseURL,
  isMobile,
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
    page.getByRole("heading", { name: "Tổng quan không gian làm việc" }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Đến nội dung chính" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await expect(page.getByRole("note")).toContainText("Dữ liệu minh họa");
  const metrics = page.getByRole("region", { name: "Các chỉ số tổng quan" });
  await expect(metrics.getByRole("article").nth(0)).toContainText("24");
  await expect(metrics.getByRole("article").nth(2)).toContainText("160");
  await expect(page.locator(".recharts-surface")).toHaveCount(2);
  const groupFilter = page.getByRole("combobox", { name: "Phạm vi nhóm" });
  await expect(groupFilter.locator('[data-slot="select-value"]')).toHaveText(
    "Tất cả nhóm",
  );
  await groupFilter.click();
  await page
    .getByRole("option", { name: "Nhóm Miền Nam", exact: true })
    .click();
  await expect(groupFilter.locator('[data-slot="select-value"]')).toHaveText(
    "Nhóm Miền Nam",
  );
  await expect(page.getByRole("status")).toHaveText("Đang xem: Nhóm Miền Nam");
  await expect(metrics.getByRole("article").nth(0)).toContainText("6");
  await expect(metrics.getByRole("article").nth(2)).toContainText("45");
  await expect(page.getByRole("rowheader")).toHaveText(["Nhóm Miền Nam"]);
  if (!isMobile) {
    await groupFilter.focus();
    await page.keyboard.press("Space");
    await expect(page.getByRole("listbox")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(groupFilter).toBeFocused();
  }
  await groupFilter.click();
  await page.getByRole("option", { name: "Tất cả nhóm", exact: true }).click();
  await expect(groupFilter.locator('[data-slot="select-value"]')).toHaveText(
    "Tất cả nhóm",
  );
  await expect(page.getByRole("rowheader")).toHaveCount(4);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => {
    document.body.style.zoom = "2";
  });
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await expect(
    page.getByRole("heading", { name: "Tổng quan không gian làm việc" }),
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
  const footer = page.locator(".workspace > footer");
  await expect(footer).toBeInViewport();
  const footerBefore = await footer.boundingBox();
  expect(
    Math.abs(
      footerBefore!.y + footerBefore!.height - page.viewportSize()!.height,
    ),
  ).toBeLessThanOrEqual(1);
  const headerBefore = await header.boundingBox();
  expect(headerBefore!.height).toBeLessThanOrEqual(60);
  const breadcrumb = header.getByRole("navigation", {
    name: "Đường dẫn trang",
  });
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
    "Tổng quan",
  );
  await expect(breadcrumb.locator("a")).toHaveCount(0);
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
  expect(await footer.boundingBox()).toEqual(footerBefore);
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

test("breadcrumb follows navigation and returns to overview", async ({
  page,
}) => {
  await page.goto("/login");
  const breadcrumb = page.locator(".topbar").getByRole("navigation", {
    name: "Đường dẫn trang",
  });
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
    "Đăng nhập / Đăng ký",
  );
  const overview = breadcrumb.getByRole("link", {
    name: "Tổng quan",
    exact: true,
  });
  await overview.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/");
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
    "Tổng quan",
  );
  await expect(breadcrumb.locator("a")).toHaveCount(0);
  await page.goBack();
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
    "Đăng nhập / Đăng ký",
  );
});
