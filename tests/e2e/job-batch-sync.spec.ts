import { expect, test, type Page } from "@playwright/test";
import type { JobReview } from "../../src/features/qc-matrix/job-review-schemas";
import { register } from "./auth-actions";
import { cleanupWorkflow, createWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires a separate test database");

async function configure(
  page: Page,
  jobId: string,
  origin: string,
  size: number,
) {
  const response = await page.request.patch(
    `/api/jobs/${jobId}/batch-settings`,
    { headers: { origin }, data: { qcBatchSize: size, revision: 1 } },
  );
  expect(response.status()).toBe(200);
}

test("QC refreshes once per completed batch instead of once per completed ID", async ({
  page: annotator,
  browser,
  baseURL,
}, info) => {
  test.skip(info.project.name !== "desktop", "One request measurement");
  test.setTimeout(75000);
  const context = await browser.newContext({ baseURL });
  const qc = await context.newPage();
  const emails = [0, 1].map(() => `batch-${crypto.randomUUID()}@example.test`);
  try {
    await register(annotator, emails[0], crypto.randomUUID());
    await register(qc, emails[1], crypto.randomUUID());
    const f = await createWorkflow(annotator, emails[1], baseURL!, 10);
    await configure(annotator, f.jobId, baseURL!, 5);
    const synced = qc.waitForResponse((response) =>
      response.url().endsWith("/api/notifications/stream"),
    );
    await qc.goto(`/groups/${f.groupId}/jobs/${f.jobId}`);
    await synced;
    await expect(
      qc.getByText("Batch gửi QC: 5 ID", { exact: false }),
    ).toBeVisible();
    // Let the initial job-sync refresh settle before counting.
    await qc.waitForTimeout(4000);
    const review = await annotator.request.get(
      `/api/jobs/${f.jobId}/review?startFrame=0&endFrame=99`,
    );
    const { tracks } = (await review.json()) as JobReview;
    expect(tracks).toHaveLength(10);

    const counts: number[] = [];
    let requests = 0;
    qc.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (
        request.method() === "GET" &&
        (pathname.startsWith(`/api/jobs/${f.jobId}`) ||
          pathname === "/api/work-queue")
      )
        requests++;
    });
    const latencies: number[] = [];
    for (const [index, track] of tracks.entries()) {
      const started = Date.now();
      const response = await annotator.request.post(
        `/api/jobs/${f.jobId}/tracks/${track.id}/complete`,
        { headers: { origin: baseURL! }, data: { revision: track.revision } },
      );
      expect(response.status()).toBe(200);
      if (index === 4 || index === 9) {
        await expect(
          qc.locator("header").getByRole("button", {
            name: `Thông báo, ${index === 4 ? 1 : 2} chưa đọc`,
          }),
        ).toBeVisible();
        await expect(
          qc.locator(`.ag-row[row-id="${track.id}"] [col-id="0"]`),
        ).toHaveText(track.ranges[0].start ? "" : "○");
        latencies.push(Date.now() - started);
      }
      await qc.waitForTimeout(1500);
      counts.push(requests);
    }
    console.log(JSON.stringify({ requestsAfterEachId: counts, latencies }));
    // IDs 1-4 and 6-9 are below the threshold and must stay silent.
    expect(counts.slice(0, 4)).toEqual([0, 0, 0, 0]);
    expect(counts[8]).toBe(counts[4]);
    expect(counts[9]).toBeGreaterThan(counts[8]);
    expect(Math.max(...latencies)).toBeLessThan(2000);
  } finally {
    await context.close();
    await cleanupWorkflow(emails);
  }
});
