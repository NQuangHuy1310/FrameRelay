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
    await page.getByLabel("Tên nhóm", { exact: true }).fill(groupName);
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
          data: { email: emails[1], annotator: true, qc: true },
        })
      ).status(),
    ).toBe(404);
    await page.getByLabel("Email thành viên").fill(emails[1]);
    await page
      .getByRole("group", { name: "Vai trò trong nhóm" })
      .getByLabel("QC", { exact: true })
      .check();
    await page
      .getByRole("button", { name: "Thêm thành viên", exact: true })
      .click();
    await expect(
      page.getByRole("status").filter({ hasText: "Đã thêm thành viên." }),
    ).toBeVisible();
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
    const memberRow = page
      .getByRole("listitem")
      .filter({ hasText: "QC kiểm thử" });
    await memberRow.getByLabel("Annotator", { exact: true }).uncheck();
    await memberRow.getByRole("button", { name: "Lưu vai trò" }).click();
    await expect(memberRow.getByRole("status")).toHaveText(
      "Đã cập nhật vai trò.",
    );
    await page.screenshot({
      path: testInfo.outputPath("group-workspace.png"),
      fullPage: true,
    });
    await page.reload();
    await expect(
      page
        .getByRole("listitem")
        .filter({ hasText: "QC kiểm thử" })
        .getByLabel("Annotator", { exact: true }),
    ).not.toBeChecked();
    await memberPage.reload();
    await memberPage
      .getByRole("button", { name: "Rời nhóm", exact: true })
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
