import { expect, test, type Page } from "@playwright/test";
import { register } from "./auth-actions";
import { createWorkflow, cleanupWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires a separate test database");
const cell = (page: Page, id: string, frame: number) =>
  page.locator(`.ag-row[row-id="${id}"] [col-id="${frame}"]`);

test("Annotator toggles alternating frames directly without dialogs and can still complete the whole ID", async ({
  page,
  browser,
  baseURL,
  isMobile,
}, testInfo) => {
  test.setTimeout(90_000);
  const context = await browser.newContext({
    baseURL,
    viewport: page.viewportSize(),
    isMobile,
  });
  const qc = await context.newPage();
  const emails = [0, 1].map(
    () => `progress-${crypto.randomUUID()}@example.test`,
  );
  const errors: string[] = [];
  for (const current of [page, qc])
    current.on("pageerror", (error) => errors.push(error.message));
  try {
    await register(page, emails[0], crypto.randomUUID(), "Annotator progress");
    await register(qc, emails[1], crypto.randomUUID(), "QC progress");
    const workflow = await createWorkflow(page, emails[1], baseURL!);
    expect(
      (
        await page.request.patch(`/api/jobs/${workflow.jobId}/batch-settings`, {
          headers: { origin: baseURL! },
          data: { qcBatchSize: 2, revision: 1 },
        })
      ).ok(),
    ).toBe(true);
    const result = await page.request.post(
      `/api/jobs/${workflow.jobId}/tracks`,
      {
        headers: { origin: baseURL! },
        data: { trackKey: "32", ranges: [{ start: 0, end: 99 }] },
      },
    );
    expect(result.ok()).toBe(true);
    const { id } = (await result.json()) as { id: string };
    const url = `/groups/${workflow.groupId}/jobs/${workflow.jobId}`;
    await page.goto(url);
    const all = page.getByRole("checkbox", {
      name: "Hoàn thành toàn bộ ID 32",
      exact: true,
    });
    await expect(all).toBeVisible();
    await expect(all).not.toBeChecked();
    await expect(
      page.getByRole("button", { name: "Phạm vi ID", exact: true }),
    ).toHaveCount(0);
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    let first = true;
    const route = `**/api/jobs/${workflow.jobId}/tracks/${id}/complete`;
    await page.route(route, async (request) => {
      if (first) {
        first = false;
        await gate;
      }
      await request.continue();
    });
    try {
      await cell(page, id, 0).click();
      await expect(
        page.locator(
          `.ag-row[row-id="${id}"] [data-slot="annotation-summary"]`,
        ),
      ).toHaveText("Đang lưu…");
      await cell(page, id, 2).click();
      await cell(page, id, 4).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    } finally {
      release();
    }
    for (const frame of [0, 2, 4])
      await expect(cell(page, id, frame)).toHaveText("✓");
    for (const frame of [1, 3])
      await expect(cell(page, id, frame)).toHaveText("·");
    await page.unroute(route);
    await cell(page, id, 2).click();
    await expect(cell(page, id, 2)).toHaveText("·");
    await cell(page, id, 4).focus();
    await page.keyboard.press("Enter");
    await expect(cell(page, id, 4)).toHaveText("·");
    await page.keyboard.press("Enter");
    await expect(cell(page, id, 4)).toHaveText("✓");
    await page.reload();
    await expect(cell(page, id, 0)).toHaveText("✓");
    await expect(cell(page, id, 2)).toHaveText("·");
    await page.getByRole("button", { name: "Gửi QC các ID đã Done" }).click();
    for (const frame of [0, 4])
      await expect(cell(page, id, frame)).toHaveText("○");
    await cell(page, id, 0).click();
    await expect(cell(page, id, 0)).toHaveText("○");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const review = await page.request.get(
      `/api/jobs/${workflow.jobId}/review?startFrame=0&endFrame=99`,
    );
    const data = (await review.json()) as {
      tracks: { id: string; sentRanges: { start: number; end: number }[] }[];
    };
    expect(data.tracks.find((track) => track.id === id)?.sentRanges).toEqual([
      { start: 0, end: 0 },
      { start: 4, end: 4 },
    ]);
    await qc.goto(url);
    await cell(qc, id, 2).click();
    await expect(qc.locator(".matrix-editor")).toHaveCount(0);
    await cell(qc, id, 4).click();
    await qc
      .locator(".matrix-editor")
      .getByRole("checkbox", { name: /^K —/ })
      .check();
    await qc.keyboard.press("Enter");
    await expect(cell(qc, id, 4)).toHaveText("K");
    await expect(all).not.toBeChecked();
    await all.click();
    await expect(all).toBeChecked();
    await expect(cell(page, id, 2)).toHaveText("✓");
    await expect(cell(page, id, 1)).toHaveText("✓");
    await expect(cell(page, id, 0)).toHaveText("○");
    await cell(page, id, 2).click();
    await expect(cell(page, id, 2)).toHaveText("·");
    await expect(all).not.toBeChecked();
    await page.emulateMedia({ colorScheme: "dark" });
    await page.screenshot({
      path: testInfo.outputPath("direct-annotation.png"),
      animations: "disabled",
    });
    expect(errors).toEqual([]);
  } finally {
    await context.close();
    await cleanupWorkflow(emails);
  }
});
