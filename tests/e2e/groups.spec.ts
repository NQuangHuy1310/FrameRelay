import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { register } from "./auth-actions";

test.skip(
  process.env.AUTH_E2E !== "1",
  "Enable AUTH_E2E=1 with a separate TEST_DATABASE_URL",
);

test("owner creates group, assigns roles; outsiders are blocked and leaving revokes access", async ({
  page,
  browser,
  baseURL,
}, testInfo) => {
  const memberContext = await browser.newContext({ baseURL });
  const outsiderContext = await browser.newContext({ baseURL });
  const memberPage = await memberContext.newPage();
  const outsiderPage = await outsiderContext.newPage();
  const emails = [0, 1, 2].map(
    () => `groups-${crypto.randomUUID()}@example.test`,
  );
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  const groupName = `Nhóm kiểm thử ${crypto.randomUUID().slice(0, 8)}`;
  try {
    await register(page, emails[0], crypto.randomUUID(), "Owner kiểm thử");
    await register(memberPage, emails[1], crypto.randomUUID(), "QC kiểm thử");
    await register(outsiderPage, emails[2], crypto.randomUUID(), "Người ngoài");
    await page.goto("/groups");
    await expect(
      page.getByText("Bạn chưa thuộc nhóm nào.", { exact: false }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Tạo nhóm", exact: true }).click();
    const dialog = page.getByRole("dialog", {
      name: "Tạo nhóm mới",
      exact: true,
    });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Hủy", exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await page.getByRole("button", { name: "Tạo nhóm", exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await page.getByRole("button", { name: "Tạo nhóm", exact: true }).click();
    await dialog.getByRole("button", { name: "Tạo nhóm", exact: true }).click();
    await expect(dialog.getByText("Nhập tên nhóm.")).toBeVisible();
    await page.getByLabel("Tên nhóm", { exact: true }).fill(groupName);
    await page
      .getByRole("combobox", { name: "Thêm Annotator", exact: true })
      .click();
    const annotatorSelect = page.getByLabel(
      "Tìm Annotator theo tên hoặc email",
      { exact: true },
    );
    await annotatorSelect.click();
    await expect(
      page.getByRole("option").filter({ hasText: emails[0] }),
    ).toBeVisible();
    await expect(
      page.getByRole("option").filter({ hasText: emails[1] }),
    ).toBeVisible();
    await annotatorSelect.fill(`missing-${crypto.randomUUID()}@example.test`);
    await expect(
      page.getByText(
        "Không tìm thấy tài khoản. Hiện chưa hỗ trợ thêm tài khoản mới tại đây.",
      ),
    ).toBeVisible();
    await annotatorSelect.fill(emails[0]);
    await page.getByRole("option").filter({ hasText: emails[0] }).click();
    await annotatorSelect.fill(emails[1]);
    await page.getByRole("option").filter({ hasText: emails[1] }).click();
    await dialog
      .getByRole("button", {
        name: `Bỏ QC kiểm thử (${emails[1]})`,
        exact: true,
      })
      .click();
    await annotatorSelect.fill(emails[1]);
    await expect(
      page.getByRole("option").filter({ hasText: emails[1] }),
    ).toBeVisible();
    await annotatorSelect.press("Enter");
    await expect(
      dialog.getByRole("button", {
        name: `Bỏ QC kiểm thử (${emails[1]})`,
        exact: true,
      }),
    ).toBeVisible();
    await dialog
      .getByRole("button", {
        name: `Bỏ QC kiểm thử (${emails[1]})`,
        exact: true,
      })
      .click();
    await annotatorSelect.press("Escape");
    await expect(dialog).toBeVisible();
    await expect(page.locator('[data-slot="combobox-content"]')).toHaveCount(0);
    await page.getByRole("combobox", { name: "Thêm QC", exact: true }).click();
    const qcSelect = page.getByLabel("Tìm QC theo tên hoặc email", {
      exact: true,
    });
    await qcSelect.fill(emails[0]);
    await expect(
      page.getByRole("option").filter({ hasText: emails[0] }),
    ).toBeDisabled();
    await qcSelect.fill(emails[1]);
    await page.getByRole("option").filter({ hasText: emails[1] }).click();
    await qcSelect.press("Escape");
    await expect(dialog).toBeVisible();
    await expect(page.locator('[data-slot="combobox-content"]')).toHaveCount(0);
    await page.screenshot({
      path: testInfo.outputPath("create-group-dialog.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: "Tạo nhóm", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: groupName, exact: true }),
    ).toBeVisible();
    const groupURL = page.url();
    const groupId = groupURL.split("/").at(-1)!;
    expect(
      (await outsiderContext.request.get(`/api/groups/${groupId}`)).status(),
    ).toBe(404);
    expect(
      (
        await outsiderContext.request.post(`/api/groups/${groupId}/members`, {
          headers: { origin: baseURL! },
          data: { email: emails[1], annotator: true, qc: false },
        })
      ).status(),
    ).toBe(404);
    await page.goto("/groups");
    const card = page.getByRole("listitem").filter({ hasText: groupName });
    await expect(card.getByText("Người tạo:", { exact: false })).toContainText(
      "Owner kiểm thử",
    );
    await expect(card.getByText("Tạo ngày", { exact: false })).toBeVisible();
    await expect(card.locator("dl")).toContainText("Thành viên2Annotator1QC1");
    await expect(card).toContainText("QC kiểm thử");
    await page.screenshot({
      path: testInfo.outputPath("groups-directory.png"),
      fullPage: true,
    });
    await page.reload();
    await page.getByRole("link", { name: groupName, exact: true }).click();
    await memberPage.goto("/groups");
    await memberPage
      .getByRole("link", { name: groupName, exact: true })
      .click();
    await expect(
      memberPage.getByRole("heading", { name: groupName, exact: true }),
    ).toBeVisible();
    await expect(
      memberPage.getByRole("button", { name: "Thêm thành viên", exact: true }),
    ).toHaveCount(0);
    await page
      .getByRole("button", { name: "Thành viên nhóm", exact: true })
      .click();
    await expect(page).toHaveURL(groupURL);
    await expect(
      page.getByRole("dialog", { name: "Thành viên nhóm", exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("dialog", { name: "Thành viên nhóm", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Thành viên nhóm", exact: true }),
    ).toBeFocused();
    await page
      .getByRole("button", { name: "Thành viên nhóm", exact: true })
      .click();
    await memberPage
      .getByRole("button", { name: "Thành viên nhóm", exact: true })
      .click();
    const memberRow = page
      .getByRole("listitem")
      .filter({ hasText: "QC kiểm thử" });
    await memberRow.getByText("Chỉnh vai trò", { exact: true }).click();
    await memberRow
      .getByRole("combobox", { name: /^Vai trò/ })
      .selectOption("qc");
    await memberRow.getByRole("button", { name: "Lưu vai trò" }).click();
    await expect(memberRow.getByRole("status")).toHaveText(
      "Đã cập nhật vai trò.",
    );
    await page.screenshot({
      path: testInfo.outputPath("group-workspace.png"),
      fullPage: true,
    });
    await page.reload();
    await page
      .getByRole("button", { name: "Thành viên nhóm", exact: true })
      .click();
    await expect(
      page
        .getByRole("listitem")
        .filter({ hasText: "QC kiểm thử" })
        .getByRole("paragraph")
        .filter({ hasText: /^QC$/ }),
    ).toBeVisible();
    await memberPage.reload();
    await memberPage
      .getByRole("button", { name: "Thành viên nhóm", exact: true })
      .click();
    await memberPage
      .getByRole("button", { name: "Rời nhóm", exact: true })
      .click();
    await memberPage
      .getByRole("button", { name: "Xác nhận rời nhóm", exact: true })
      .click();
    await expect(memberPage).toHaveURL(/\/groups$/);
    expect(
      (await memberContext.request.get(`/api/groups/${groupId}`)).status(),
    ).toBe(404);
    await outsiderPage.goto(groupURL);
    await expect(
      outsiderPage
        .getByRole("alert")
        .filter({ hasText: "Không tìm thấy nhóm" }),
    ).toContainText("Không tìm thấy nhóm");
    await page.evaluate(() => {
      document.body.style.zoom = "2";
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  } finally {
    await memberContext.close();
    await outsiderContext.close();
    await pool.query(
      "DELETE FROM groups WHERE owner_id IN (SELECT id FROM auth_users WHERE email = ANY($1))",
      [emails],
    );
    await pool.query("DELETE FROM auth_users WHERE email = ANY($1)", [emails]);
    await pool.end();
  }
});
