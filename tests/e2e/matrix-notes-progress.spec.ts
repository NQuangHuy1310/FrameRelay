import { expect, test, type Page } from "@playwright/test";
import { register } from "./auth-actions";
import { createWorkflow, cleanupWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires a separate test database");

function noteInput(page: Page, role: "Annotator" | "QC", id = "5") {
  return page.getByRole("textbox", {
    name: `Ghi chú ${role} ID ${id}`,
    exact: true,
  });
}

async function openNote(page: Page, role: "Annotator" | "QC") {
  await showNotes(page, role);
  await noteInput(page, role).focus();
}

async function expectSavedNote(
  page: Page,
  jobId: string,
  role: "annotator" | "qc",
  content: string,
  id = "5",
) {
  await expect
    .poll(async () => {
      const response = await page.request.get(
        `/api/jobs/${jobId}/review?startFrame=0&endFrame=99`,
      );
      const result = await response.json();
      const track = result.tracks.find(
        (item: { trackKey: string }) => item.trackKey === id,
      );
      return result.notes.find(
        (item: { trackId: string; role: string }) =>
          item.trackId === track.id && item.role === role,
      )?.content;
    })
    .toBe(content);
}

test("two role notes persist independently, conflicts preserve drafts, batch and full-ID progress remain visible", async ({
  page,
  browser,
  baseURL,
  isMobile,
}, testInfo) => {
  test.setTimeout(100_000);
  const emails = [crypto.randomUUID(), crypto.randomUUID()].map(
    (id) => `${id}@example.test`,
  );
  const qcContext = await browser.newContext({
    baseURL,
    viewport: page.viewportSize(),
    isMobile,
  });
  const qc = await qcContext.newPage();
  const errors: string[] = [];
  for (const current of [page, qc])
    current.on("pageerror", (error) => errors.push(error.message));
  try {
    await register(qc, emails[1], crypto.randomUUID());
    await register(page, emails[0], crypto.randomUUID());
    const f = await createWorkflow(page, emails[1], baseURL!);
    const url = `/groups/${f.groupId}/jobs/${f.jobId}`;
    await page.goto(url);
    const progressTrigger = page.getByRole("button", {
      name: "Xem chi tiết tiến độ annotation",
      exact: true,
    });
    await expect(progressTrigger).toContainText("0%");
    await expect(progressTrigger).toContainText("0 / 2 ID");
    await expect(page.getByRole("progressbar")).toHaveCount(0);
    await expect(
      page
        .locator(".page-header")
        .getByRole("button", { name: "Xem chi tiết tiến độ annotation" }),
    ).toHaveCount(1);
    const titleBox = await page
      .getByRole("heading", { name: "Submission Job", exact: true })
      .boundingBox();
    const progressBox = await progressTrigger.boundingBox();
    expect(titleBox).not.toBeNull();
    expect(progressBox).not.toBeNull();
    if (!isMobile)
      expect(progressBox!.x).toBeGreaterThan(titleBox!.x + titleBox!.width);
    else expect(progressBox!.y).toBeGreaterThan(titleBox!.y + titleBox!.height);
    await expectProgressDetails(page, 0, 2, 100);
    const batch = page.getByRole("button", {
      name: "Ngưỡng gửi QC",
      exact: true,
    });
    await expect(batch).toHaveText("Cấu hình batch");
    await batch.click();
    await page.getByLabel("Số ID mỗi ngưỡng gửi").fill("2");
    await page.getByRole("button", { name: "Lưu ngưỡng" }).click();
    await expect(
      page.getByText("Batch gửi QC: 2 ID", { exact: false }),
    ).toBeVisible();
    await openNote(page, "Annotator");
    await noteInput(page, "Annotator").fill("Lưu ý frame 20");
    await noteInput(page, "Annotator").press("End");
    await noteInput(page, "Annotator").press("Enter");
    await noteInput(page, "Annotator").pressSequentially("Ghi chú dòng hai");
    await expect(noteInput(page, "Annotator")).toHaveValue(
      "Lưu ý frame 20\nGhi chú dòng hai",
    );
    await expectSavedNote(
      page,
      f.jobId,
      "annotator",
      "Lưu ý frame 20\nGhi chú dòng hai",
    );
    await expect(noteInput(page, "Annotator")).toBeVisible();
    await expect(page.getByText("Chờ lưu…", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Đang lưu…", { exact: true })).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Lưu ghi chú", exact: true }),
    ).toHaveCount(0);
    await page.reload();
    await expect(page.locator('.ag-header-cell[col-id="0"]')).toBeVisible();
    await showNotes(page);
    const savedNote = page.getByRole("textbox", {
      name: "Ghi chú Annotator ID 5",
      exact: true,
    });
    await expect(savedNote).toHaveValue("Lưu ý frame 20\nGhi chú dòng hai");
    expect(
      await savedNote.evaluate(
        (element) => element.getBoundingClientRect().height,
      ),
    ).toBeGreaterThan(34);
    await savedNote.scrollIntoViewIfNeeded();
    await expect(savedNote).toBeInViewport({ ratio: 1 });
    await page.screenshot({
      path: testInfo.outputPath("notes-inline-light.png"),
    });
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.screenshot({
      path: testInfo.outputPath("notes-inline-dark.png"),
    });
    await openNote(page, "Annotator");
    let release!: () => void;
    let started!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const firstRequest = new Promise<void>((resolve) => {
      started = resolve;
    });
    const queuedUrl = `**/api/jobs/${f.jobId}/tracks/${f.otherTrackId}/notes`;
    await page.route(queuedUrl, async (route) => {
      started();
      await gate;
      await route.continue();
    });
    await noteInput(page, "Annotator", "7").fill("Bản đầu đang gửi");
    await firstRequest;
    await expect(noteInput(page, "Annotator", "7")).toBeEditable();
    await noteInput(page, "Annotator", "7").fill("Bản mới gõ trong lúc lưu");
    release();
    await expectSavedNote(
      page,
      f.jobId,
      "annotator",
      "Bản mới gõ trong lúc lưu",
      "7",
    );
    await page.unroute(queuedUrl);
    await noteInput(page, "Annotator").fill("Nháp của tab này");
    const concurrent = await page.request.patch(
      `/api/jobs/${f.jobId}/tracks/${f.trackId}/notes`,
      {
        headers: { origin: baseURL! },
        data: { role: "annotator", revision: 1, content: "Đã sửa từ tab khác" },
      },
    );
    expect(concurrent.status()).toBe(200);
    await expect(
      page.locator("[data-note-input]").getByRole("alert"),
    ).toContainText("Ghi chú đã thay đổi");
    await expect(noteInput(page, "Annotator")).toHaveValue("Nháp của tab này");
    await page
      .getByRole("button", { name: "Tải bản mới", exact: true })
      .click();
    await expect(noteInput(page, "Annotator")).toHaveValue(
      "Đã sửa từ tab khác",
    );
    await qc.goto(url);
    await expect(
      qc.getByRole("button", { name: "Ngưỡng gửi QC", exact: true }),
    ).toHaveCount(0);
    await showNotes(qc);
    await expect(noteInput(qc, "Annotator")).toHaveValue("Đã sửa từ tab khác");
    await expect(noteInput(qc, "Annotator")).toHaveAttribute("readonly", "");
    await openNote(qc, "QC");
    await noteInput(qc, "QC").fill("QC: cần xem kỹ vị trí");
    await expectSavedNote(qc, f.jobId, "qc", "QC: cần xem kỹ vị trí");
    await page.reload();
    await expect(page.locator('.ag-header-cell[col-id="0"]')).toBeVisible();
    await showNotes(page, "QC");
    await expect(noteInput(page, "QC")).toHaveValue("QC: cần xem kỹ vị trí");
    await expect(noteInput(page, "QC")).toHaveAttribute("readonly", "");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page
      .getByRole("checkbox", { name: "Hoàn thành toàn bộ ID 5", exact: true })
      .click();
    await expect(
      page.getByRole("status").filter({ hasText: "Hoàn thành annotation:" }),
    ).toContainText("1 / 2 ID");
    await expectProgressDetails(page, 1, 1, 50);
    await page
      .getByRole("button", { name: "Gửi QC các ID đã Done", exact: true })
      .click();
    await expect(
      page.getByText("Batch gửi QC: 2 ID", { exact: false }),
    ).toContainText("0 ID có frame");
    await expect(
      page.getByRole("status").filter({ hasText: "Hoàn thành annotation:" }),
    ).toContainText("1 / 2 ID");
    await page
      .locator(".page-header")
      .screenshot({ path: testInfo.outputPath("progress-trigger.png") });
    await progressTrigger.click();
    await expect(page.getByRole("progressbar")).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("matrix-notes-progress.png"),
    });
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.screenshot({
      path: testInfo.outputPath("matrix-progress-dark.png"),
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    await qcContext.close();
    await cleanupWorkflow(emails);
  }
});

async function expectProgressDetails(
  page: Page,
  completed: number,
  remaining: number,
  remainingPercent: number,
) {
  const trigger = page.getByRole("button", {
    name: "Xem chi tiết tiến độ annotation",
    exact: true,
  });
  await trigger.click();
  const popup = page
    .locator('[data-slot="popover-content"]')
    .filter({ has: page.getByRole("progressbar") });
  await expect(popup).toBeInViewport();
  await expect(popup.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    String(completed),
  );
  await expect(popup.locator("dl > div").nth(1)).toContainText(
    `${remainingPercent}%`,
  );
  await expect(popup.locator("dl > div").nth(1)).toContainText(
    `${remaining} ID`,
  );
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();
  await expect(trigger).toBeFocused();
}

async function showNotes(page: Page, role: "Annotator" | "QC" = "Annotator") {
  await page
    .locator(".ag-body-horizontal-scroll-viewport")
    .evaluate((element) => {
      element.scrollLeft = element.scrollWidth;
    });
  await expect(
    page.locator('.ag-header-cell[col-id="note-qc"]'),
  ).toBeAttached();
  const width = await page
    .locator('.ag-header-cell[col-id="note-qc"]')
    .evaluate((element) => element.getBoundingClientRect().width);
  await page.locator(".ag-body-horizontal-scroll-viewport").evaluate(
    (element, offset) => {
      element.scrollLeft = element.scrollWidth - element.clientWidth - offset;
    },
    role === "Annotator" ? width : 0,
  );
}
