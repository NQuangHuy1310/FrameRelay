import { expect, test, type Page } from "@playwright/test";
import type { JobReview } from "../../src/features/qc-matrix/job-review-schemas";
import { register } from "./auth-actions";
import { cleanupWorkflow, createWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires a separate test database");

async function readTrack(page: Page, jobId: string, trackId: string) {
  const response = await page.request.get(
    `/api/jobs/${jobId}/review?startFrame=0&endFrame=99`,
  );
  expect(response.status()).toBe(200);
  const data = (await response.json()) as JobReview;
  return data.tracks.find((track) => track.id === trackId)!;
}

async function post(page: Page, path: string, origin: string, data: object) {
  const response = await page.request.post(path, { headers: { origin }, data });
  expect(response.status()).toBe(200);
}

test("completion checkbox can undo waiting frames while retaining submitted frames", async ({
  page,
  browser,
  baseURL,
}, testInfo) => {
  const emails = [crypto.randomUUID(), crypto.randomUUID()].map(
    (id) => `${id}@example.test`,
  );
  const qc = await browser.newContext({ baseURL });
  try {
    await register(await qc.newPage(), emails[1], crypto.randomUUID());
    await register(page, emails[0], crypto.randomUUID());
    const f = await createWorkflow(page, emails[1], baseURL!);
    const config = await page.request.patch(
      `/api/jobs/${f.jobId}/batch-settings`,
      {
        headers: { origin: baseURL! },
        data: { revision: 1, qcBatchSize: 3 },
      },
    );
    expect(config.status()).toBe(200);
    const url = `/groups/${f.groupId}/jobs/${f.jobId}`;
    await page.goto(url);
    const checkbox = page.getByRole("checkbox", {
      name: "Hoàn thành toàn bộ ID 5",
      exact: true,
    });
    await checkbox.click();
    await expect(checkbox).toBeChecked();
    await expect(checkbox).toBeEnabled();
    await expect
      .poll(async () => (await readTrack(page, f.jobId, f.trackId)).readyRanges)
      .toEqual([{ start: 20, end: 60 }]);
    await checkbox.click();
    await expect(checkbox).not.toBeChecked();
    await expect
      .poll(async () => (await readTrack(page, f.jobId, f.trackId)).readyRanges)
      .toEqual([]);
    await page.reload();
    await expect(checkbox).not.toBeChecked();
    const initial = await readTrack(page, f.jobId, f.trackId);
    await post(
      page,
      `/api/jobs/${f.jobId}/tracks/${f.trackId}/complete`,
      baseURL!,
      {
        revision: initial.revision,
        ranges: [{ start: 20, end: 22 }],
      },
    );
    await post(page, `/api/jobs/${f.jobId}/send-completed`, baseURL!, {
      idempotencyKey: crypto.randomUUID(),
    });
    await page.reload();
    await expect(checkbox).not.toBeChecked();
    await checkbox.click();
    await expect(checkbox).toBeChecked();
    await expect(checkbox).toBeEnabled();
    await expect
      .poll(async () => (await readTrack(page, f.jobId, f.trackId)).readyRanges)
      .toEqual([{ start: 23, end: 60 }]);
    await checkbox.click();
    await expect(checkbox).not.toBeChecked();
    await expect
      .poll(async () => (await readTrack(page, f.jobId, f.trackId)).readyRanges)
      .toEqual([]);
    expect((await readTrack(page, f.jobId, f.trackId)).sentRanges).toEqual([
      { start: 20, end: 22 },
    ]);
    await expect(
      page.getByRole("alert").filter({ hasText: "Phần đã gửi QC" }),
    ).toHaveCount(0);
    await page.screenshot({
      path: testInfo.outputPath("completion-undone.png"),
    });
    await checkbox.click();
    await expect(checkbox).toBeChecked();
    await expect(checkbox).toBeEnabled();
    await post(page, `/api/jobs/${f.jobId}/send-completed`, baseURL!, {
      idempotencyKey: crypto.randomUUID(),
    });
    await page.reload();
    await expect(checkbox).toBeChecked();
    await expect(checkbox).toBeDisabled();
  } finally {
    await qc.close();
    await cleanupWorkflow(emails);
  }
});
