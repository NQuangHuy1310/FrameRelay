import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { cpus, totalmem, platform, release } from "node:os";
import { createWorkflow, cleanupWorkflow } from "./workflow-actions";

test.skip(
  process.env.AUTH_E2E !== "1" || process.env.NOTIFICATION_LOAD !== "1",
  "Explicit local load measurement only",
);
test("10 accounts / 20 tabs receive committed submissions within two seconds", async ({
  browser,
  baseURL,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop load target");
  test.setTimeout(180000);
  const contexts: BrowserContext[] = [];
  const emails: string[] = [];
  const pages: Page[][] = [];
  const samples: number[] = [];
  try {
    for (let i = 0; i < 10; i++) {
      const context = await browser.newContext({ baseURL });
      contexts.push(context);
      const email = `load-${crypto.randomUUID()}@example.test`;
      emails.push(email);
      const response = await context.request.post("/api/auth/sign-up/email", {
        headers: { origin: baseURL! },
        data: { name: `Load ${i}`, email, password: crypto.randomUUID() },
      });
      expect(response.status()).toBe(200);
      pages.push([await context.newPage(), await context.newPage()]);
    }
    const jobs = [];
    for (let i = 1; i < 10; i++)
      jobs.push(await createWorkflow(pages[0][0], emails[i], baseURL!));
    await Promise.all(
      pages.flat().map(async (page) => {
        await page.goto("/inbox");
        await expect(
          page.getByRole("heading", { name: "Công việc của tôi" }),
        ).toBeVisible();
        await expect(
          page.getByText("Đang kết nối…", { exact: true }),
        ).toHaveCount(0);
      }),
    );
    for (let round = 1; round <= 3; round++) {
      for (const [i, job] of jobs.entries()) {
        const started = Date.now();
        const response = await pages[0][0].request.post(
          `/api/jobs/${job.jobId}/submissions`,
          {
            headers: { origin: baseURL! },
            data: {
              idempotencyKey: crypto.randomUUID(),
              items: [
                {
                  trackId: job.trackId,
                  ranges: [{ start: 20 + round, end: 20 + round }],
                },
              ],
            },
          },
        );
        expect(response.status()).toBe(200);
        await Promise.all(
          pages[i + 1].map(async (page) => {
            await expect(
              page.locator("header").getByRole("button", {
                name: `Thông báo, ${round} chưa đọc`,
                exact: true,
              }),
            ).toBeVisible();
            samples.push(Date.now() - started);
          }),
        );
      }
    }
    const sorted = samples.toSorted((a, b) => a - b);
    const p95 = sorted[Math.ceil(sorted.length * 0.95) - 1];
    const evidence = {
      cpu: cpus()[0].model,
      cores: cpus().length,
      memoryGiB: Math.round(totalmem() / 2 ** 30),
      os: `${platform()} ${release()}`,
      node: process.version,
      users: 10,
      tabs: 20,
      events: 27,
      deliveries: samples.length,
      mode: "current-source development server; local PostgreSQL test; sequential requests; all tabs open",
      clock:
        "HTTP request start to observed recipient bell; conservative upper bound including transaction and HTTP, not an isolated commit timestamp",
      p95Ms: p95,
      maximumMs: sorted.at(-1),
      samplesMs: samples,
    };
    await writeFile(
      info.outputPath("notification-load.json"),
      JSON.stringify(evidence, null, 2),
    );
    await info.attach("notification-load", {
      body: JSON.stringify(evidence, null, 2),
      contentType: "application/json",
    });
    expect(
      samples.filter((sample) => sample <= 2000).length / samples.length,
    ).toBeGreaterThanOrEqual(0.95);
    // Durable recovery with a real recipient context offline across a new commit.
    await contexts[1].setOffline(true);
    const job = jobs[0];
    const response = await pages[0][0].request.post(
      `/api/jobs/${job.jobId}/submissions`,
      {
        headers: { origin: baseURL! },
        data: {
          idempotencyKey: crypto.randomUUID(),
          items: [{ trackId: job.trackId, ranges: [{ start: 30, end: 30 }] }],
        },
      },
    );
    expect(response.status()).toBe(200);
    await contexts[1].setOffline(false);
    for (const page of pages[1])
      await expect(
        page
          .locator("header")
          .getByRole("button", { name: "Thông báo, 4 chưa đọc" }),
      ).toBeVisible({ timeout: 35000 });
  } finally {
    for (const context of contexts) await context.close();
    await cleanupWorkflow(emails);
  }
});
