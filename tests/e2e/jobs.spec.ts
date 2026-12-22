import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { register } from "./auth-actions";

test.skip(
  process.env.AUTH_E2E !== "1",
  "Enable AUTH_E2E=1 with a separate TEST_DATABASE_URL",
);

test("group to nested Job shows the frame matrix and keeps breadcrumbs", async ({
  page,
  browser,
  baseURL,
  isMobile,
}, testInfo) => {
  test.setTimeout(60_000);
  const qcContext = await browser.newContext({ baseURL });
  const qcPage = await qcContext.newPage();
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  qcPage.on("pageerror", (error) => pageErrors.push(error.message));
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
    const groupURL = page.url();
    const breadcrumb = page.getByRole("navigation", {
      name: "Đường dẫn trang",
    });
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
      "Nhóm Job kiểm thử",
    );
    await expect(page.getByRole("link", { name: "← Chuyển nhóm" })).toHaveCount(
      0,
    );
    await page
      .getByRole("button", { name: "Thành viên nhóm", exact: true })
      .click();
    const ownerRow = page
      .getByRole("listitem")
      .filter({ hasText: "Annotator kiểm thử" });
    await ownerRow.getByText("Chỉnh vai trò", { exact: true }).click();
    await ownerRow
      .getByRole("combobox", { name: /^Vai trò/ })
      .selectOption("annotator");
    await ownerRow.getByRole("button", { name: "Lưu vai trò" }).click();
    await expect(ownerRow.getByRole("status")).toHaveText(
      "Đã cập nhật vai trò.",
    );
    await page.getByRole("combobox", { name: "Thêm QC", exact: true }).click();
    const picker = page.getByLabel("Tìm QC theo tên hoặc email", {
      exact: true,
    });
    await picker.fill(emails[1]);
    await page.getByRole("option").filter({ hasText: emails[1] }).click();
    await picker.press("Escape");
    await page
      .getByRole("button", { name: "Thêm thành viên", exact: true })
      .click();
    await expect(
      page.getByRole("status").filter({ hasText: "Đã thêm thành viên." }),
    ).toBeVisible();
    await page.goto(groupURL);
    await expect(
      page.getByRole("heading", { name: "Thành viên", exact: true }),
    ).toHaveCount(0);
    await page.getByRole("button", { name: "Thêm Task", exact: true }).click();
    await page.getByLabel("Tên Task", { exact: true }).fill("Task video A");
    await page.getByRole("button", { name: "Tạo Task", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Task video A", exact: false }),
    ).toBeVisible();
    await expect(
      page.getByRole("dialog", { name: "Tạo Task mới", exact: true }),
    ).toHaveCount(0);
    await page.screenshot({
      path: testInfo.outputPath("task-workspace-empty.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: "Thêm Job", exact: true }).click();
    await page.getByLabel("Tên Job", { exact: true }).fill("Job 0–299");
    await expect(page.getByLabel("Tên Job", { exact: true })).toHaveAttribute(
      "placeholder",
      "Ví dụ: Job video 01",
    );
    await expect(page.getByLabel("Frame đầu Job")).toHaveCount(0);
    await expect(page.getByLabel("Frame cuối Job")).toHaveCount(0);
    await page.getByLabel("Số lượng object", { exact: true }).fill("10");
    await page.getByLabel("Số lượng frames", { exact: true }).fill("300");
    await page
      .getByRole("combobox", { name: "Annotator của Job", exact: true })
      .click();
    await page
      .getByRole("option", { name: "Annotator kiểm thử", exact: true })
      .click();
    await page
      .getByRole("combobox", { name: "QC của Job", exact: true })
      .click();
    await page
      .getByRole("option", { name: "QC Job kiểm thử", exact: true })
      .click();
    await expect(
      page.locator('[data-slot="select-content"][data-open]'),
    ).toHaveCount(0);
    await page.screenshot({
      path: testInfo.outputPath("create-job-dialog.png"),
      fullPage: true,
      animations: "disabled",
    });
    await page.getByRole("button", { name: "Tạo Job", exact: true }).click();
    await expect(page).toHaveURL(/\/groups\/[^/]+\/jobs\/[^/]+$/);
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
      "Job 0–299",
    );
    await expect(
      page.getByRole("heading", { name: "Job 0–299", exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
      "Job 0–299",
    );
    await expect(
      page.getByRole("heading", { name: "Job 0–299", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("columnheader", { name: "ID", exact: true }),
    ).toBeVisible();
    const legendButton = page.getByRole("button", {
      name: "Mã lỗi và chú giải",
      exact: true,
    });
    await legendButton.click();
    await expect(
      page.getByLabel("Chú giải màu ô", { exact: true }),
    ).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("job-legend-popover.png"),
      fullPage: true,
      animations: "disabled",
    });
    const legendBounds = await page
      .locator(".job-matrix-legend-popover")
      .boundingBox();
    expect(legendBounds!.y).toBeGreaterThanOrEqual(0);
    expect(legendBounds!.y + legendBounds!.height).toBeLessThanOrEqual(
      page.viewportSize()!.height + 1,
    );
    await page.keyboard.press("Escape");
    await expect(legendButton).toBeFocused();
    if (!isMobile) {
      await page
        .getByRole("button", { name: "Frame tiếp", exact: true })
        .hover();
      await expect(page.locator('[data-slot="tooltip-content"]')).toHaveText(
        "Frame tiếp",
      );
      await page.mouse.move(0, 0);
    }
    const jobURL = page.url();
    const jobId = jobURL.split("/").at(-1)!;
    await expect(
      page.getByRole("columnheader", { name: "ID", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("columnheader", { name: "Class", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByText("Chưa có Track trong Job này.", { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Frame tiếp", exact: true }),
    ).toBeEnabled();
    const legacyResponse = await page.request.post(
      `/api/jobs/${jobId}/tracks`,
      {
        headers: { origin: baseURL! },
        data: {
          trackKey: "legacy-42",
          className: "pedestrian",
          ranges: [
            { start: 2, end: 4 },
            { start: 7, end: 8 },
          ],
        },
      },
    );
    expect(legacyResponse.ok()).toBe(true);
    const { id: legacyId } = (await legacyResponse.json()) as { id: string };
    await page.reload();
    await page.locator(".ag-grid-viewport").evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(
      page.getByRole("separator", {
        name: "Chiều cao ID legacy-42",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.locator('.ag-row[row-id] [col-id="2"]').first(),
    ).toHaveText("·");
    const blankCell = page.locator(
      `.ag-row[row-id="${legacyId}"] [col-id="1"]`,
    );
    await expect(blankCell).toHaveText("");
    await blankCell.click();
    await expect(page.locator(".matrix-editor")).toHaveCount(0);
    await expect(
      page.getByRole("checkbox", { name: "Hoàn thành toàn bộ ID legacy-42" }),
    ).toBeVisible();
    const padding = await page
      .locator(".job-matrix-table")
      .evaluate((element) => parseFloat(getComputedStyle(element).paddingLeft));
    expect(padding).toBeGreaterThanOrEqual(12);
    const frameCell = page.locator(
      `.ag-row[row-id="${legacyId}"] [col-id="2"]`,
    );
    await frameCell.focus();
    await page.keyboard.press("Enter");
    await expect(frameCell).toHaveText("✓");
    await expect(page.locator(".matrix-editor")).toHaveCount(0);
    await page.getByRole("button", { name: "Frame tiếp", exact: true }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Frame 200–299" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Frame trước", exact: true })
      .click();
    await page.locator(".ag-grid-viewport").evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(frameCell).toHaveText("✓");
    await page.reload();
    await page.locator(".ag-grid-viewport").evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(frameCell).toHaveText("✓");
    await expect(blankCell).toHaveText("");
    await page
      .locator(".ag-body-horizontal-scroll-viewport")
      .evaluate((element) => {
        element.scrollLeft = 320;
      });
    await expect(
      page.locator(`.ag-row[row-id="${legacyId}"] [col-id="5"]`),
    ).toHaveText("");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath("job-matrix.png"),
      fullPage: true,
    });
    for (let index = 0; index < 20; index++) {
      expect(
        (
          await page.request.post(`/api/jobs/${jobId}/tracks`, {
            headers: { origin: baseURL! },
            data: {
              trackKey: `scroll-${index}`,
              className: "vehicles",
              ranges: [{ start: 0, end: 299 }],
            },
          })
        ).ok(),
      ).toBe(true);
    }
    await page.reload();
    const outer = page.locator(".workspace-content");
    const gridViewport = page.locator(".ag-grid-viewport");
    await expect
      .poll(() =>
        gridViewport.evaluate(
          (element) => element.scrollHeight > element.clientHeight,
        ),
      )
      .toBe(true);
    const jobHeader = page.locator(".job-workspace > .page-header");
    const headerBeforeScroll = await jobHeader.boundingBox();
    await gridViewport.hover();
    await page.mouse.wheel(0, 400);
    await expect
      .poll(() => gridViewport.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
    expect(await outer.evaluate((element) => element.scrollTop)).toBe(0);
    expect(
      await outer.evaluate(
        (element) => element.scrollHeight <= element.clientHeight + 1,
      ),
    ).toBe(true);
    expect(await jobHeader.boundingBox()).toEqual(headerBeforeScroll);
    await expect(page.locator(".workspace > footer")).toBeInViewport();
    await page.screenshot({
      path: testInfo.outputPath("job-grid-scroll-only.png"),
      fullPage: true,
    });

    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
      "Job 0–299",
    );
    await expect(
      breadcrumb.getByRole("link", { name: "Task video A", exact: true }),
    ).toHaveAttribute("href", /\/groups\/[^?]+\?task=.+/);
    await page.goto(groupURL);
    await expect(
      page.getByRole("link").filter({ hasText: "Job 0–299" }),
    ).toBeVisible();
    const jobLink = page.getByRole("link").filter({ hasText: "Job 0–299" });
    await expect(jobLink).toHaveAttribute("href", new URL(jobURL).pathname);
    await jobLink.click();
    await expect(page).toHaveURL(jobURL);
    await expect(
      breadcrumb.getByRole("link", { name: "Nhóm Job kiểm thử", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Job 0–299", exact: true }),
    ).toBeVisible();
    await page.goto(`/groups/${crypto.randomUUID()}/jobs/${jobId}`);
    await expect(
      page.getByRole("heading", { name: "Không tìm thấy trang", exact: true }),
    ).toBeVisible();
    await page.goto(groupURL);
    await page.getByRole("button", { name: "Thêm Job", exact: true }).click();
    await page.getByLabel("Tên Job", { exact: true }).fill("Job thứ hai");
    await page.getByLabel("Số lượng object", { exact: true }).fill("20");
    await page.getByLabel("Số lượng frames", { exact: true }).fill("200");
    await page
      .getByRole("combobox", { name: "Annotator của Job", exact: true })
      .click();
    await page
      .getByRole("option", { name: "Annotator kiểm thử", exact: true })
      .click();
    await page
      .getByRole("combobox", { name: "QC của Job", exact: true })
      .click();
    await page
      .getByRole("option", { name: "QC Job kiểm thử", exact: true })
      .click();
    await expect(
      page.locator('[data-slot="select-content"][data-open]'),
    ).toHaveCount(0);
    await page.getByRole("button", { name: "Tạo Job", exact: true }).click();
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
      "Job thứ hai",
    );
    await page.goto(groupURL);
    await page.getByRole("button", { name: "Thêm Task", exact: true }).click();
    await page.getByLabel("Tên Task", { exact: true }).fill("Task video B");
    await page.getByRole("button", { name: "Tạo Task", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Task video B", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("dialog", { name: "Tạo Task mới", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("link").filter({ hasText: "Job 0–299" }),
    ).toHaveCount(0);
    await page
      .getByRole("button", { name: "Task video A", exact: false })
      .click();
    await expect(
      page.getByRole("link").filter({ hasText: "Job thứ hai" }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole("link").filter({ hasText: "Job 0–299" }),
    ).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("task-workspace-populated.png"),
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
    await page.getByRole("button", { name: "Thêm Job", exact: true }).click();
    await page.getByLabel("Tên Job", { exact: true }).fill("Bản nháp bỏ qua");
    await page.screenshot({
      path: testInfo.outputPath("create-job-dialog-zoom.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: "Hủy", exact: true }).click();
    await expect(
      page.getByRole("dialog", { name: "Tạo Job mới", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Thêm Job", exact: true }),
    ).toBeFocused();
    await page.evaluate(() => {
      document.body.style.zoom = "1";
    });
    await page.goto(jobURL);
    await expect(
      page.getByRole("heading", { name: "Job 0–299", exact: true }),
    ).toBeVisible();
    await page.goto(`/jobs/${jobId}`);
    await expect(page).toHaveURL(jobURL);
    await expect(
      page.getByRole("heading", { name: "Job 0–299", exact: true }),
    ).toBeVisible();
    await qcPage.goto(jobURL);
    await expect(
      qcPage
        .getByRole("navigation", { name: "Đường dẫn trang" })
        .locator('[aria-current="page"]'),
    ).toHaveText("Job 0–299");
    await expect(
      qcPage.getByRole("heading", { name: "Job 0–299", exact: true }),
    ).toBeVisible();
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
    await page
      .getByRole("navigation", { name: "Đường dẫn trang" })
      .getByRole("link", { name: "Task video A", exact: true })
      .click();
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
      "Nhóm Job kiểm thử",
    );
    await expect(
      page.getByRole("heading", { name: "Task video A", exact: true }),
    ).toBeVisible();
    await page.evaluate(() => {
      document.body.style.zoom = "1";
    });
    await page
      .getByRole("button", { name: "Thành viên nhóm", exact: true })
      .click();
    await expect(
      page.getByText(
        "Đã được gán Job. Không thể đổi vai trò, loại khỏi nhóm hoặc rời nhóm.",
      ),
    ).toHaveCount(2);
    const members = page.getByRole("dialog", {
      name: "Thành viên nhóm",
      exact: true,
    });
    await expect(
      members.getByRole("link").filter({ hasText: "Job 0–299" }),
    ).toHaveCount(2);
    await expect(
      members.getByText("Task: Task video A · QC · Frame 0–299", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      members.getByRole("button", { name: "Loại khỏi nhóm", exact: true }),
    ).toHaveCount(0);
    await expect(
      members.getByText("Chỉnh vai trò", { exact: true }),
    ).toHaveCount(0);
    const header = members.locator('[data-slot="dialog-header"]');
    const addPanel = members.locator('[data-slot="member-add-panel"]');
    const list = members.getByRole("region", {
      name: "Danh sách thành viên",
      exact: true,
    });
    await members.evaluate(async (element) => {
      await Promise.all(
        element
          .getAnimations({ subtree: true })
          .map((animation) => animation.finished),
      );
    });
    const headerBefore = await header.boundingBox();
    const addBefore = await addPanel.boundingBox();
    await list.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect
      .poll(() => list.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
    expect(await header.boundingBox()).toEqual(headerBefore);
    expect(await addPanel.boundingBox()).toEqual(addBefore);
    await expect(
      addPanel.getByRole("button", { name: "Thêm thành viên", exact: true }),
    ).toBeInViewport();
    await page.screenshot({
      path: testInfo.outputPath("members-assigned-dialog.png"),
      fullPage: true,
    });
    const groupId = new URL(groupURL).pathname.split("/").at(-1)!;
    const detail = await (
      await page.request.get(`/api/groups/${groupId}`)
    ).json();
    const qcMember = detail.members.find(
      (member: { name: string }) => member.name === "QC Job kiểm thử",
    );
    expect(
      (
        await page.request.delete(
          `/api/groups/${groupId}/members/${qcMember.id}`,
          { headers: { origin: baseURL! }, data: {} },
        )
      ).status(),
    ).toBe(409);
    expect(
      (
        await qcContext.request.delete(
          `/api/groups/${groupId}/members/${qcMember.id}`,
          { headers: { origin: baseURL! }, data: {} },
        )
      ).status(),
    ).toBe(409);
    await members
      .getByRole("button", { name: "Đóng thành viên nhóm", exact: true })
      .click();
    await expect(members).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Thành viên nhóm", exact: true }),
    ).toBeFocused();
    expect(pageErrors).toEqual([]);
  } finally {
    await qcContext.close();
    const { rows } = await pool.query(
      "SELECT j.id FROM jobs j JOIN groups g ON g.id=j.group_id JOIN auth_users u ON u.id=g.owner_id WHERE u.email = ANY($1)",
      [emails],
    );
    const jobIds = rows.map((row) => row.id);
    for (const table of ["notifications", "activity_entries", "submissions"]) {
      await pool.query(`DELETE FROM ${table} WHERE job_id = ANY($1::uuid[])`, [
        jobIds,
      ]);
    }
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
