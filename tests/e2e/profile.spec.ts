import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { openUserMenu, register } from "./auth-actions";

test.skip(
  process.env.AUTH_E2E !== "1",
  "Enable AUTH_E2E=1 with a separate TEST_DATABASE_URL",
);

test("profile validates, cancels drafts and persists the current user's name", async ({
  page,
}, testInfo) => {
  const email = `profile-${crypto.randomUUID()}@example.test`;
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  try {
    await register(page, email, crypto.randomUUID(), "Tên ban đầu");
    const name = page.getByRole("textbox", {
      name: "Tên hiển thị",
      exact: true,
    });
    const save = page.getByRole("button", {
      name: "Lưu thay đổi",
      exact: true,
    });
    await expect(name).toHaveValue("Tên ban đầu");
    const panels = await page
      .getByRole("main")
      .locator("details")
      .evaluateAll((elements) =>
        elements.map((element) => {
          const rect = element.getBoundingClientRect();
          return { x: rect.x, y: rect.y };
        }),
      );
    expect(panels).toHaveLength(2);
    if (page.viewportSize()!.width >= 1024) {
      expect(panels[1].x).toBeGreaterThan(panels[0].x);
      expect(panels[1].y).toBe(panels[0].y);
    }
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS(
      "font-size",
      "24px",
    );
    await expect(page.locator("summary").first()).toHaveCSS("display", "flex");
    await expect(save).toBeDisabled();
    await name.fill("   ");
    await save.click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Nhập tên hiển thị." }),
    ).toHaveText("Nhập tên hiển thị.");
    await name.fill("Bản nháp");
    await page.getByRole("button", { name: "Hủy thay đổi" }).click();
    await expect(name).toHaveValue("Tên ban đầu");
    await name.fill("Tên mới");
    await page.route("**/api/auth/update-user", (route) => route.abort());
    await save.click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Không kết nối" }),
    ).toContainText("Không kết nối được máy chủ");
    await expect(name).toHaveValue("Tên mới");
    await page.unroute("**/api/auth/update-user");
    await save.click();
    await expect(
      page.getByRole("status").filter({ hasText: "Đã cập nhật" }),
    ).toBeVisible();
    await expect(save).toBeDisabled();
    await page.reload();
    await expect(name).toHaveValue("Tên mới");
    const passwordSection = page
      .locator("summary")
      .filter({ hasText: "Đổi mật khẩu" });
    await expect(
      page.getByLabel("Mật khẩu hiện tại", { exact: true }),
    ).toBeHidden();
    await passwordSection.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByLabel("Mật khẩu hiện tại", { exact: true }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/account$/);
    await page.getByRole("heading", { level: 1 }).scrollIntoViewIfNeeded();
    await page.screenshot({
      path: testInfo.outputPath("account-expanded.png"),
      animations: "disabled",
    });
    await page.keyboard.press("Enter");
    await expect(
      page.getByLabel("Mật khẩu hiện tại", { exact: true }),
    ).toBeHidden();
    await page.screenshot({
      path: testInfo.outputPath("account-profile.png"),
      animations: "disabled",
    });
    await openUserMenu(page);
    await expect(
      page.getByRole("menu").getByText("Tên mới", { exact: true }),
    ).toBeVisible();
  } finally {
    await pool.query("DELETE FROM auth_users WHERE email = $1", [email]);
    await pool.end();
  }
});
