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
    page.getByRole("heading", { name: "Tổng quan không gian làm việc" }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Đến nội dung chính" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await expect(
    page
      .getByRole("main")
      .getByRole("link", { name: "Đăng nhập", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Các chỉ số tổng quan" }),
  ).toHaveCount(0);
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

test("auth stands outside workspace and shares layout with registration", async ({
  page,
  isMobile,
}, testInfo) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/login");
  await expect(page.locator(".app-shell")).toHaveCount(0);
  await expect(page.locator(".topbar")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Đăng nhập", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Từng frame rõ ràng. Cả nhóm cùng một nhịp.",
    }),
  ).toBeVisible();
  const bounds = await page.getByRole("main").boundingBox();
  expect(bounds!.x).toBe(0);
  expect(bounds!.y).toBe(0);
  expect(bounds!.width).toBe(page.viewportSize()!.width);
  const introduction = await page
    .locator("[data-auth-introduction]")
    .boundingBox();
  const form = await page.locator("[data-auth-form-side]").boundingBox();
  if (isMobile) {
    expect(form!.y).toBeGreaterThanOrEqual(
      introduction!.y + introduction!.height,
    );
  } else {
    expect(Math.abs(form!.width - introduction!.width)).toBeLessThanOrEqual(1);
    expect(form!.x).toBeGreaterThanOrEqual(
      introduction!.x + introduction!.width,
    );
  }
  await page
    .getByRole("button", { name: "Chưa có tài khoản? Đăng ký", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Tạo tài khoản" }),
  ).toBeVisible();
  await expect(page.getByLabel("Tên hiển thị")).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("auth-register.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Đăng ký", exact: true }).click();
  await expect(page.getByLabel("Email", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await page
    .getByRole("button", { name: "Đã có tài khoản? Đăng nhập", exact: true })
    .click();
  await expect(page.getByLabel("Tên hiển thị")).toHaveCount(0);
  await expect(page.getByLabel("Email", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "false",
  );
  await page.getByRole("heading", { name: "Đăng nhập", exact: true }).click();
  await page.screenshot({
    path: testInfo.outputPath("auth-login.png"),
    fullPage: true,
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.screenshot({
    path: testInfo.outputPath("auth-login-dark.png"),
    fullPage: true,
  });
  await page.evaluate(() => {
    document.body.style.zoom = "2";
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("link", { name: "FrameRelay — Về tổng quan", exact: true })
    .click();
  await expect(page).toHaveURL("/");
  await expect(
    page
      .locator(".topbar")
      .getByRole("navigation", { name: "Đường dẫn trang" })
      .locator('[aria-current="page"]'),
  ).toHaveText("Tổng quan");
  await page.goBack();
  await expect(page.locator(".app-shell")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Đăng nhập", exact: true }),
  ).toBeVisible();
});
