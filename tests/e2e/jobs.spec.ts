import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { register } from "./auth-actions";

test.skip(
  process.env.AUTH_E2E !== "1",
  "Enable AUTH_E2E=1 with a separate TEST_DATABASE_URL",
);

async function addTrack(page: Page) {
  await page.getByLabel("Track ID", { exact: true }).fill("5");
  await page.getByLabel("Class (không bắt buộc)").fill("Car");
  for (const [index, start, end] of [
    [1, 20, 29],
    [2, 30, 40],
    [3, 50, 55],
  ]) {
    if (index > 1)
      await page
        .getByRole("button", { name: "Thêm range", exact: true })
        .click();
    await page
      .getByLabel(`Frame đầu range ${index}`, { exact: true })
      .fill(String(start));
    await page
      .getByLabel(`Frame cuối range ${index}`, { exact: true })
      .fill(String(end));
  }
  await page.getByRole("button", { name: "Lưu Track", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã lưu Track." }),
  ).toBeVisible();
  await expect(
    page.getByText("20–40 (21 frame), 50–55 (6 frame)", { exact: true }),
  ).toBeVisible();
}

test("group to Job to multi-range Track survives refresh and enforces assignment roles", async ({
  page,
  browser,
  baseURL,
}, testInfo) => {
  const qcContext = await browser.newContext({ baseURL });
  const qcPage = await qcContext.newPage();
  const emails = [0, 1].map(() => `jobs-${crypto.randomUUID()}@example.test`);
  const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
  try {
    await register(page, emails[0], crypto.randomUUID(), "Annotator kiểm thử");
    await register(qcPage, emails[1], crypto.randomUUID(), "QC Job kiểm thử");
    await page.goto("/groups");
    await page.getByRole("button", { name: "Tạo nhóm", exact: true }).click();
    await page
      .getByLabel("Tên nhóm", { exact: true })
      .fill("Nhóm Job kiểm thử");
    await page.getByRole("button", { name: "Tạo nhóm", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Nhóm Job kiểm thử", exact: true }),
    ).toBeVisible();
    const ownerRow = page
      .getByRole("listitem")
      .filter({ hasText: "Annotator kiểm thử" });
    await ownerRow.getByLabel("Annotator", { exact: true }).check();
    await ownerRow.getByRole("button", { name: "Lưu vai trò" }).click();
    await expect(ownerRow.getByRole("status")).toHaveText(
      "Đã cập nhật vai trò.",
    );
    await page.getByLabel("Email thành viên").fill(emails[1]);
    const roleField = page.getByRole("group", { name: "Vai trò trong nhóm" });
    await roleField.getByLabel("Annotator", { exact: true }).uncheck();
    await roleField.getByLabel("QC", { exact: true }).check();
    await page
      .getByRole("button", { name: "Thêm thành viên", exact: true })
      .click();
    await expect(
      page.getByRole("status").filter({ hasText: "Đã thêm thành viên." }),
    ).toBeVisible();
    await page.getByLabel("Tên Job", { exact: true }).fill("Job 0–99");
    await page.getByLabel("Frame cuối Job").fill("99");
    await page
      .getByLabel("Annotator của Job")
      .selectOption({ label: "Annotator kiểm thử" });
    await page
      .getByLabel("QC của Job")
      .selectOption({ label: "QC Job kiểm thử" });
    await page.getByRole("button", { name: "Tạo Job", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Job 0–99", exact: true }),
    ).toBeVisible();
    const jobURL = page.url();
    const jobId = jobURL.split("/").at(-1)!;
    await addTrack(page);
    await page.reload();
    await expect(
      page.getByText("20–40 (21 frame), 50–55 (6 frame)", { exact: true }),
    ).toBeVisible();
    await qcPage.goto(jobURL);
    await expect(
      qcPage.getByText("20–40 (21 frame), 50–55 (6 frame)", { exact: true }),
    ).toBeVisible();
    await expect(
      qcPage.getByRole("heading", { name: "Khai báo Track", exact: true }),
    ).toHaveCount(0);
    expect(
      (
        await qcContext.request.post(`/api/jobs/${jobId}/tracks`, {
          headers: { origin: baseURL! },
          data: { trackKey: "6", ranges: [{ start: 0, end: 1 }] },
        })
      ).status(),
    ).toBe(403);
    await page.screenshot({
      path: testInfo.outputPath("job-workspace.png"),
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
    await page.getByRole("link", { name: "← Về nhóm", exact: true }).click();
    await expect(
      page.getByText("Đã có Job · Không thể đổi vai trò/rời nhóm"),
    ).toHaveCount(2);
  } finally {
    await qcContext.close();
    const { rows } = await pool.query(
      "SELECT j.id FROM jobs j JOIN groups g ON g.id=j.group_id JOIN auth_users u ON u.id=g.owner_id WHERE u.email = ANY($1)",
      [emails],
    );
    const jobIds = rows.map((row) => row.id);
    await pool.query("DELETE FROM job_tracks WHERE job_id = ANY($1::uuid[])", [
      jobIds,
    ]);
    await pool.query("DELETE FROM jobs WHERE id = ANY($1::uuid[])", [jobIds]);
    await pool.query(
      "DELETE FROM groups WHERE owner_id IN (SELECT id FROM auth_users WHERE email = ANY($1))",
      [emails],
    );
    await pool.query("DELETE FROM auth_users WHERE email = ANY($1)", [emails]);
    await pool.end();
  }
});
