import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { changePassword, openUserMenu, register } from "./auth-actions";

test.skip(
  process.env.AUTH_E2E !== "1",
  "Enable AUTH_E2E=1 with a separate TEST_DATABASE_URL",
);

test("two accounts retain independent sessions; validation, login and logout", async ({
  page,
  browser,
  baseURL,
}, testInfo) => {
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
    await expect(
      page.getByRole("main").getByText(emails[0], { exact: true }),
    ).toBeVisible();
    await openUserMenu(page);
    await expect(
      page.getByRole("menu").getByText(emails[0], { exact: true }),
    ).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("sidebar-account.png"),
      animations: "disabled",
    });
    await changePassword(page, password);
    await openUserMenu(page);
    await page
      .getByRole("menuitem", { name: "Thông tin cá nhân", exact: true })
      .click();
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole("dialog")).toBeHidden();
    await openUserMenu(page);
    await page
      .getByRole("menuitem", { name: "Đăng xuất", exact: true })
      .click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login$/);
    await otherPage.reload();
    await expect(
      otherPage.getByRole("main").getByText(emails[1], { exact: true }),
    ).toBeVisible();
    await page.getByLabel("Email", { exact: true }).fill(emails[0]);
    await page.getByLabel("Mật khẩu", { exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Email hoặc mật khẩu" }),
    ).toHaveText("Email hoặc mật khẩu không đúng.");
    await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Email hoặc mật khẩu" }),
    ).toBeVisible();
    await page.getByLabel("Mật khẩu", { exact: true }).fill(password + "-new");
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await expect(page).toHaveURL(/\/account$/);
    await page.evaluate(() => {
      document.body.style.zoom = "2";
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  } finally {
    await other.close();
    await pool.query("DELETE FROM auth_users WHERE email = ANY($1)", [emails]);
    await pool.end();
  }
});

test("signed-in overview shows dashboard and keeps groups accessible", async ({
  page,
}) => {
  const email = `e2e-${crypto.randomUUID()}@example.test`;
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  try {
    await register(page, email, crypto.randomUUID());
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Tổng quan không gian làm việc" }),
    ).toBeVisible();
    await expect(
      page.getByText("Bạn chưa tham gia nhóm nào.", { exact: false }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: "Các chỉ số tổng quan" })
        .locator("article > p:first-of-type"),
    ).toHaveText(["0", "0", "0", "0"]);
    await page.goto("/groups");
    await expect(
      page.getByRole("heading", { name: "Nhóm của bạn", exact: true }),
    ).toBeVisible();
  } finally {
    await pool.query("DELETE FROM auth_users WHERE email = $1", [email]);
    await pool.end();
  }
});
