import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import { cpus, platform, release, totalmem } from "node:os";
import { cleanupWorkflow, createWorkflow } from "./workflow-actions";

test.skip(
  process.env.AUTH_E2E !== "1" || process.env.JOB_SYNC_LOAD !== "1",
  "Explicit local Job sync measurement only",
);

type Job = Awaited<ReturnType<typeof createWorkflow>> & {
  submissionId: string;
  tabs: Page[];
};

async function account(
  browser: Browser,
  baseURL: string,
  contexts: BrowserContext[],
  emails: string[],
) {
  const context = await browser.newContext({ baseURL });
  contexts.push(context);
  const email = `job-load-${crypto.randomUUID()}@example.test`;
  emails.push(email);
  const response = await context.request.post("/api/auth/sign-up/email", {
    headers: { origin: baseURL },
    data: { name: "Job load test", email, password: crypto.randomUUID() },
  });
  expect(response.status()).toBe(200);
  await context.addInitScript(() => {
    const Source = window.EventSource;
    window.EventSource = class extends Source {
      constructor(url: string | URL, options?: EventSourceInit) {
        super(url, options);
        this.addEventListener("job-sync", () => {
          document.documentElement.dataset.jobStreamReady = "true";
        });
      }
    };
  });
  return { email, tabs: [await context.newPage(), await context.newPage()] };
}

function cell(page: Page, job: Job, frame: number) {
  return page.locator(`.ag-row[row-id="${job.trackId}"] [col-id="${frame}"]`);
}

test("10 accounts / 20 open Job tabs receive QC edits within the two-second target", async ({
  browser,
  baseURL,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop measurement");
  test.setTimeout(180000);
  const contexts: BrowserContext[] = [];
  const emails: string[] = [];
  const jobs: Job[] = [];
  try {
    for (let pair = 0; pair < 5; pair++) {
      const owner = await account(browser, baseURL!, contexts, emails);
      const qc = await account(browser, baseURL!, contexts, emails);
      const job = await createWorkflow(owner.tabs[0], qc.email, baseURL!);
      const response = await owner.tabs[0].request.post(
        `/api/jobs/${job.jobId}/tracks/${job.trackId}/complete`,
        {
          headers: { origin: baseURL! },
          data: {
            revision: 1,
            state: "done",
            ranges: [{ start: 20, end: 25 }],
          },
        },
      );
      expect(response.status()).toBe(200);
      const sent = await owner.tabs[0].request.post(
        `/api/jobs/${job.jobId}/send-completed`,
        {
          headers: { origin: baseURL! },
          data: { idempotencyKey: crypto.randomUUID() },
        },
      );
      expect(sent.status()).toBe(200);
      const list = await owner.tabs[0].request.get(
        `/api/jobs/${job.jobId}/submissions`,
      );
      expect(list.status()).toBe(200);
      const { items } = await list.json();
      jobs.push({
        ...job,
        submissionId: items[0].id,
        tabs: [...owner.tabs, ...qc.tabs],
      });
    }
    for (const job of jobs) {
      await Promise.all(
        job.tabs.map(async (page) => {
          await page.goto(
            `/groups/${job.groupId}/jobs/${job.jobId}?submission=${job.submissionId}`,
          );
          await expect(page.locator("html")).toHaveAttribute(
            "data-job-stream-ready",
            "true",
          );
          await expect(cell(page, job, 20)).toHaveText("○");
          expect(await page.evaluate(() => document.hidden)).toBe(false);
        }),
      );
    }
    // Exclude the initial refetch scheduled by each tab's job-sync event.
    await new Promise((resolve) => setTimeout(resolve, 800));
    const requests: Record<string, number> = {};
    let wrongJob = 0;
    for (const job of jobs) {
      for (const page of job.tabs) {
        page.on("request", (request) => {
          const path = new URL(request.url()).pathname;
          if (request.method() !== "GET" || !path.startsWith("/api/")) return;
          const key = path.replace(/\/jobs\/[0-9a-f-]+/, "/jobs/:id");
          requests[key] = (requests[key] ?? 0) + 1;
          if (key.startsWith("/api/jobs/:id") && !path.includes(job.jobId))
            wrongJob++;
        });
      }
    }
    const started = Date.now();
    const samples: number[] = [];
    for (let frame = 20; frame <= 25; frame++) {
      for (const job of jobs) {
        const beforeWrite = Date.now();
        const response = await job.tabs[2].request.patch(
          `/api/jobs/${job.jobId}/review`,
          {
            headers: { origin: baseURL! },
            data: {
              trackId: job.trackId,
              frame,
              action: "review",
              revision: 0,
              errorCodes: ["K"],
            },
          },
        );
        expect(response.status()).toBe(200);
        await Promise.all(
          job.tabs.map(async (page) => {
            await expect(cell(page, job, frame)).toHaveText("K", {
              timeout: 10000,
            });
            samples.push(Date.now() - beforeWrite);
          }),
        );
      }
    }
    const elapsedMs = Date.now() - started;
    const sorted = samples.toSorted((a, b) => a - b);
    const evidence = {
      cpu: cpus()[0].model,
      cores: cpus().length,
      memoryGiB: Math.round(totalmem() / 2 ** 30),
      os: `${platform()} ${release()}`,
      node: process.version,
      accounts: 10,
      tabs: 20,
      jobs: 5,
      writes: 30,
      elapsedMs,
      writesPerSecond: 30 / (elapsedMs / 1000),
      clock: "Client HTTP request start to Matrix cell text in each tab",
      requests,
      wrongJob,
      deliveries: sorted.length,
      p95Ms: sorted[Math.ceil(sorted.length * 0.95) - 1],
      maximumMs: sorted.at(-1),
      samplesMs: sorted,
    };
    await info.attach("job-sync-load", {
      body: JSON.stringify(evidence, null, 2),
      contentType: "application/json",
    });
    console.log("Job sync load", JSON.stringify(evidence));
    expect(wrongJob).toBe(0);
    expect(
      sorted.filter((ms) => ms <= 2000).length / sorted.length,
    ).toBeGreaterThanOrEqual(0.95);
  } finally {
    for (const context of contexts) await context.close();
    await cleanupWorkflow(emails);
  }
});
