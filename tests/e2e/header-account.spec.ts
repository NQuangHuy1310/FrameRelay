import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { register } from "./auth-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires a separate test database");

test("header account stays accessible and supports navigation and sign out", async ({
  page,
}, testInfo) => {
  const email = `header-${crypto.randomUUID()}@example.test`;
  const name =
    "Nguyễn Quang Huy · Điều phối Annotation và kiểm soát chất lượng";
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  try {
    await register(page, email, crypto.randomUUID(), name);
    const trigger = page.locator(".topbar").getByRole("button", {
      name: "Mở menu tài khoản",
      exact: true,
    });
    await expect(trigger).toBeVisible();
    await expect(
      page.locator("[data-slot=sidebar-content]").getByRole("button", {
        name: "Mở menu tài khoản",
        exact: true,
      }),
    ).toHaveCount(0);
    const footer = page.locator(".workspace > footer");
    await expect(footer).toContainText("Được tạo bởi Nguyễn Quang Huy");
    await expect(footer).toHaveCSS("font-size", "12px");
    await expect(footer).toBeInViewport();
    await trigger.click();
    const menu = page.getByRole("menu");
    await expect(menu.getByText(name, { exact: true })).toBeVisible();
    await expect(menu.getByText(email, { exact: true })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("header-account.png") });
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await menu
      .getByRole("menuitem", { name: "Thông tin cá nhân", exact: true })
      .click();
    await expect(page).toHaveURL(/\/account$/);
    await expect(menu).toBeHidden();
    const viewport = page.viewportSize()!;
    // Browser zoom reduces the CSS viewport; avoid scaling portal coordinates with body.zoom.
    await page.setViewportSize({
      width: Math.round(viewport.width / 2),
      height: Math.round(viewport.height / 2),
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await trigger.click();
    await menu
      .getByRole("menuitem", { name: "Đăng xuất", exact: true })
      .click();
    await expect(page).toHaveURL(/\/login$/);
  } finally {
    await pool.query("DELETE FROM auth_users WHERE email = $1", [email]);
    await pool.end();
  }
});
