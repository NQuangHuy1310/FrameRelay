import { expect, test, type Page } from "@playwright/test";
import { register } from "./auth-actions";
import { cleanupWorkflow, createWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires a separate test database");

test("Job updates cross sessions and a QC editor keeps the revision it opened with", async ({
  page: annotator,
  browser,
  baseURL,
  isMobile,
}) => {
  test.setTimeout(75000);
  const context = await browser.newContext({
    baseURL,
    viewport: annotator.viewportSize(),
    isMobile,
  });
  const qc = await context.newPage();
  const emails = Array.from(
    { length: 2 },
    () => `sync-${crypto.randomUUID()}@example.test`,
  );
  try {
    await register(annotator, emails[0], crypto.randomUUID());
    await register(qc, emails[1], crypto.randomUUID());
    const { groupId, jobId, trackId } = await createWorkflow(
      annotator,
      emails[1],
      baseURL!,
    );
    const url = `/groups/${groupId}/jobs/${jobId}`;
    const cell = (page: Page) =>
      page.locator(`.ag-row[row-id="${trackId}"] [col-id="20"]`);
    await Promise.all([annotator.goto(url), qc.goto(url)]);
    for (const page of [annotator, qc]) {
      await page
        .locator(".ag-body-horizontal-scroll-viewport")
        .evaluate((element) => {
          element.scrollLeft = 20 * 38;
        });
      await expect(cell(page)).toBeVisible();
    }

    await annotator
      .getByRole("button", { name: "Ngưỡng gửi QC", exact: true })
      .click();
    await annotator.getByLabel("Số ID mỗi ngưỡng gửi").fill("2");
    await annotator.getByRole("button", { name: "Lưu ngưỡng" }).click();
    await expect(
      qc.getByText("Batch gửi QC: 2 ID", { exact: false }),
    ).toBeVisible({ timeout: 5000 });
    await cell(annotator).click();
    await expect(cell(annotator)).toHaveText("✓");
    // Progress below the threshold stays with the Annotator until it is sent.
    await qc.waitForTimeout(2000);
    await expect(cell(qc)).toHaveText("·");
    await annotator
      .getByRole("button", { name: "Gửi luôn tới QC", exact: true })
      .click();
    await expect(cell(qc)).toHaveText("○", { timeout: 5000 });
    const bell = qc
      .locator("header")
      .getByRole("button", { name: "Thông báo, 1 chưa đọc", exact: true });
    await expect(bell).toBeVisible();

    const editor = qc.locator(".matrix-editor");
    const firstCode = editor.getByRole("checkbox", { name: /^K —/ });
    await cell(qc).click();
    await firstCode.check();
    await qc.keyboard.press("Enter");
    await expect(cell(annotator)).toHaveText("K", { timeout: 5000 });

    await cell(qc).click();
    await firstCode.uncheck();
    const beforeChange = await cell(qc).boundingBox();
    await cell(annotator).click();
    await annotator
      .getByRole("button", { name: "Đã sửa frame 20", exact: true })
      .click();
    await expect(cell(qc)).toHaveClass(/matrix-fixed/, { timeout: 5000 });
    await expect(editor).toBeVisible();
    await expect(firstCode).not.toBeChecked();
    expect(await cell(qc).boundingBox()).toMatchObject({
      x: beforeChange?.x,
      width: beforeChange?.width,
      height: beforeChange?.height,
    });
    const rejected = qc.waitForResponse(
      (response) =>
        response.request().method() === "PATCH" &&
        response.url().endsWith(`/api/jobs/${jobId}/review`),
    );
    await qc.keyboard.press("Enter");
    expect((await rejected).status()).toBe(409);
    const warning = qc
      .getByRole("region", { name: "Bảng thông tin Job" })
      .getByRole("alert");
    await expect(warning).toContainText("Ô đã được cập nhật ở nơi khác");
    await expect(cell(qc)).toHaveText("↻ K");
    await warning.getByRole("button", { name: "Đóng thông báo lỗi" }).click();

    await annotator.context().setOffline(true);
    await qc
      .getByRole("button", { name: "Xác nhận đã sửa frame 20", exact: true })
      .click();
    await expect(cell(qc)).toHaveText("✓ K");
    await expect(cell(annotator)).toHaveText("↻ K");
    await annotator.context().setOffline(false);
    await expect(cell(annotator)).toHaveText("✓ K", { timeout: 5000 });

    await annotator
      .locator(".ag-body-horizontal-scroll-viewport")
      .evaluate((element) => {
        element.scrollLeft = element.scrollWidth;
      });
    const note = annotator.getByRole("textbox", {
      name: "Ghi chú QC ID 5",
      exact: true,
    });
    await expect(note).toHaveValue("");
    const saved = await qc.request.patch(
      `/api/jobs/${jobId}/tracks/${trackId}/notes`,
      {
        headers: { origin: baseURL! },
        data: { content: "Kiểm tra lại frame 20", revision: 0, role: "qc" },
      },
    );
    expect(saved.status()).toBe(200);
    await expect(note).toHaveValue("Kiểm tra lại frame 20", { timeout: 5000 });
    await expect(bell).toBeVisible();
  } finally {
    await context.close();
    await cleanupWorkflow(emails);
  }
});

test("Matrix keeps scroll and loaded pages when a remote change arrives during pagination", async ({
  page: qc,
  browser,
  baseURL,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop scroll measurement");
  test.setTimeout(75000);
  const ownerContext = await browser.newContext({ baseURL });
  const owner = await ownerContext.newPage();
  const emails = Array.from(
    { length: 2 },
    () => `sync-page-${crypto.randomUUID()}@example.test`,
  );
  let unblock = () => {};
  try {
    await register(owner, emails[0], crypto.randomUUID());
    await register(qc, emails[1], crypto.randomUUID());
    const { groupId, jobId, trackId } = await createWorkflow(
      owner,
      emails[1],
      baseURL!,
      120,
    );
    const review = `/api/jobs/${jobId}/review`;
    await qc.goto(`/groups/${groupId}/jobs/${jobId}`);
    const count = qc.getByRole("status").filter({ hasText: /Đã tải/ });
    await expect(count).toContainText("Đã tải 50 / 120 ID");

    let nextStarted = () => {};
    const next = new Promise<void>((resolve) => {
      nextStarted = resolve;
    });
    const gate = new Promise<void>((resolve) => {
      unblock = resolve;
    });
    await qc.route(
      (url) => url.pathname === review && url.searchParams.has("afterTrackId"),
      async (route) => {
        nextStarted();
        await gate;
        await route.continue();
      },
      { times: 1 },
    );

    const viewport = qc.locator(".ag-grid-viewport");
    const before = await viewport.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
      return element.scrollTop;
    });
    await next;
    const note = await owner.request.patch(
      `/api/jobs/${jobId}/tracks/${trackId}/notes`,
      {
        headers: { origin: baseURL! },
        data: {
          revision: 0,
          role: "annotator",
          content: "Ghi chú khi tab kia đang cuộn",
        },
      },
    );
    expect(note.status()).toBe(200);
    const refreshed = qc.waitForResponse(async (response) => {
      const url = new URL(response.url());
      if (
        url.pathname !== review ||
        url.searchParams.has("afterTrackId") ||
        !response.ok()
      )
        return false;
      const data = await response.json();
      return data.notes.some(
        (item: { content: string }) =>
          item.content === "Ghi chú khi tab kia đang cuộn",
      );
    });
    // Keep the next page pending beyond the server and client coalescing windows.
    await qc.waitForTimeout(600);
    unblock();
    await refreshed;
    await expect(count).toContainText("Đã tải 100 / 120 ID");
    expect(await viewport.evaluate((element) => element.scrollTop)).toBe(
      before,
    );

    await viewport.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(count).toContainText("Đã tải 120 / 120 ID");
  } finally {
    unblock();
    await ownerContext.close();
    await cleanupWorkflow(emails);
  }
});
