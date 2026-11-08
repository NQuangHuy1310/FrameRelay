import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";

test.skip(process.env.AUTH_E2E !== "1", "Enable AUTH_E2E=1 with a separate TEST_DATABASE_URL");

async function register(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Chưa có tài khoản? Đăng ký" }).click();
  await page.getByLabel("Tên hiển thị").fill("Người dùng kiểm thử");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Đăng ký", exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText(email, { exact: true })).toBeVisible();
}

test("two accounts retain independent sessions; validation, login and logout", async ({ page, browser, baseURL }) => {
  const other = await browser.newContext({ baseURL });
  const otherPage = await other.newPage();
  const emails = [0, 1].map(() => `e2e-${crypto.randomUUID()}@example.test`);
  const password = crypto.randomUUID();
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  try {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login$/);
    await register(page, emails[0], password);
    await register(otherPage, emails[1], password);
    await page.reload();
    await expect(page.getByText(emails[0], { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login$/);
    await otherPage.reload();
    await expect(otherPage.getByText(emails[1], { exact: true })).toBeVisible();
    await page.getByLabel("Email", { exact: true }).fill(emails[0]);
    await page.getByLabel("Mật khẩu", { exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Email hoặc mật khẩu" })).toHaveText("Email hoặc mật khẩu không đúng.");
    await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await expect(page).toHaveURL(/\/account$/);
    await page.evaluate(() => { document.body.style.zoom = "2"; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally {
    await other.close();
    await pool.query("DELETE FROM auth_users WHERE email = ANY($1)", [emails]);
    await pool.end();
  }
});
