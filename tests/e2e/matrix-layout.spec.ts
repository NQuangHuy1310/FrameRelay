import { expect, test, type Page } from "@playwright/test";
import type { JobDetails } from "../../src/features/jobs/schemas";
import { register } from "./auth-actions";
import { cleanupWorkflow, createWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires a separate test database");

async function expectFullHeight(page: Page) {
  await expect
    .poll(async () => {
      return page.locator(".job-matrix-table").evaluate((element) => {
        const grid = element.querySelector(".matrix-grid")!;
        const padding = parseFloat(getComputedStyle(element).paddingBottom);
        return Math.abs(
          element.getBoundingClientRect().bottom -
            padding -
            grid.getBoundingClientRect().bottom,
        );
      });
    })
    .toBeLessThanOrEqual(2);
  await expect(page.locator(".workspace > footer")).toBeInViewport();
}

async function expectFullWidth(page: Page) {
  await expect
    .poll(async () => {
      const last = await page
        .locator('.ag-header-cell[col-id="19"]')
        .boundingBox();
      const completion = await page
        .locator('.ag-header-cell[col-id="completion"]')
        .boundingBox();
      return last && completion
        ? Math.abs(last.x + last.width - completion.x)
        : Infinity;
    })
    .toBeLessThanOrEqual(2);
}

async function createShortJob(page: Page, origin: string, id: string) {
  const { job, people } = (await (
    await page.request.get(`/api/jobs/${id}`)
  ).json()) as JobDetails;
  const response = await page.request.post(`/api/groups/${job.groupId}/jobs`, {
    headers: { origin },
    data: {
      taskId: job.taskId,
      name: "Matrix 20 frame · 50 ID",
      frameStart: 0,
      frameEnd: 19,
      objectCount: 50,
      annotatorId: people.find(
        (person) => person.id === job.annotatorMembershipId,
      )!.userId,
      qcId: people.find((person) => person.id === job.qcMembershipId)!.userId,
    },
  });
  expect(response.status()).toBe(200);
  return (await response.json()).id as string;
}

test("matrix fills its panel and frame columns adapt to available space", async ({
  page,
  browser,
  baseURL,
  isMobile,
}, testInfo) => {
  const emails = [crypto.randomUUID(), crypto.randomUUID()].map(
    (id) => `matrix-layout-${id}@example.test`,
  );
  const qc = await browser.newContext({ baseURL });
  try {
    await register(await qc.newPage(), emails[1], crypto.randomUUID());
    await register(page, emails[0], crypto.randomUUID());
    const { groupId, jobId } = await createWorkflow(page, emails[1], baseURL!);
    const shortJobId = await createShortJob(page, baseURL!, jobId);
    await page.setViewportSize(
      isMobile ? { width: 390, height: 1100 } : { width: 2400, height: 1400 },
    );
    await page.goto(`/groups/${groupId}/jobs/${shortJobId}`);
    await expect(page.locator('.ag-header-cell[col-id="0"]')).toBeVisible();
    await expectFullHeight(page);
    if (!isMobile) {
      expect(
        (await page.locator(".matrix-grid").boundingBox())!.height,
      ).toBeGreaterThan(900);
      await expectFullWidth(page);
      await page
        .getByRole("button", { name: "Bật/tắt điều hướng", exact: true })
        .click();
      await expectFullWidth(page);
      await page.setViewportSize({ width: 1100, height: 900 });
      await expectFullHeight(page);
    }
    const scroll = page.locator(".ag-body-horizontal-scroll-viewport");
    await expect
      .poll(() =>
        scroll.evaluate((element) => element.scrollWidth - element.clientWidth),
      )
      .toBeGreaterThan(0);
    await scroll.evaluate((element) => {
      element.scrollLeft = element.scrollWidth;
    });
    await expect(page.locator('.ag-header-cell[col-id="19"]')).toBeInViewport();
    await expect(
      page.locator('.ag-header-cell[col-id="completion"]'),
    ).toBeInViewport();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath("matrix-fill-resized.png"),
    });
  } finally {
    await qc.close();
    await cleanupWorkflow(emails);
  }
});
