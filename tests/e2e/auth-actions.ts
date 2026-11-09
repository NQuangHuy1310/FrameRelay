import { expect, type Page } from "@playwright/test";

export async function register(
  page: Page,
  email: string,
  password: string,
  name = "Người dùng kiểm thử",
) {
  await page.goto("/login");
  await page
    .getByRole("button", { name: "Chưa có tài khoản? Đăng ký" })
    .click();
  await page.getByLabel("Tên hiển thị").fill(name);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Đăng ký", exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(
    page.getByRole("main").getByText(email, { exact: true }),
  ).toBeVisible();
}

export async function openUserMenu(page: Page) {
  const trigger = page.getByRole("button", {
    name: "Mở menu tài khoản",
    exact: true,
  });
  if (!(await trigger.isVisible())) {
    await page
      .getByRole("button", { name: "Bật/tắt điều hướng", exact: true })
      .click();
  }
  await trigger.click();
  await expect(page.getByRole("menu")).toBeVisible();
}

export async function changePassword(page: Page, password: string) {
  await page
    .getByRole("menuitem", { name: "Đổi mật khẩu", exact: true })
    .click();
  await expect(page).toHaveURL(/\/account\?section=password#password$/);
  await expect(page.getByRole("dialog")).toBeHidden();
  await page
    .getByLabel("Mật khẩu hiện tại", { exact: true })
    .fill("wrong-password");
  await page
    .getByLabel("Mật khẩu mới", { exact: true })
    .fill(password + "-new");
  await page
    .getByLabel("Xác nhận mật khẩu mới", { exact: true })
    .fill("does-not-match");
  await page.getByRole("button", { name: "Lưu mật khẩu mới" }).click();
  await expect(
    page.getByText("Mật khẩu xác nhận không trùng khớp.", { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Xác nhận mật khẩu mới", { exact: true })
    .fill(password + "-new");
  await page.getByRole("button", { name: "Lưu mật khẩu mới" }).click();
  await expect(
    page.getByText("Mật khẩu hiện tại không đúng.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Mật khẩu hiện tại", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Lưu mật khẩu mới" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã đổi mật khẩu." }),
  ).toBeVisible();
}
