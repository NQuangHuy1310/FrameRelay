import { expect, test, type Page } from "@playwright/test";
import type { JobDetails } from "../../src/features/jobs/schemas";
import { seedMatrixNotes } from "./matrix-note-fixture";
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
        .locator('.ag-header-cell[col-id="note-annotator"]')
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
  test.setTimeout(60_000);
  const emails = [crypto.randomUUID(), crypto.randomUUID()].map(
    (id) => `matrix-layout-${id}@example.test`,
  );
  const qc = await browser.newContext({ baseURL });
  try {
    const qcPage = await qc.newPage();
    await register(qcPage, emails[1], crypto.randomUUID());
    await register(page, emails[0], crypto.randomUUID());
    const { groupId, jobId } = await createWorkflow(page, emails[1], baseURL!);
    const shortJobId = await createShortJob(page, baseURL!, jobId);
    await seedMatrixNotes(page, qcPage, shortJobId, baseURL!);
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
      await page.setViewportSize({ width: 1920, height: 1080 });
      await expect(
        page.locator(
          '.ag-grid-pinned-right-cells .ag-header-cell[col-id="note-annotator"]',
        ),
      ).toBeVisible();
      await expect(
        page.locator('.ag-header-cell[col-id="19"]'),
      ).toBeInViewport();
      const emptyNote = page.getByRole("textbox", {
        name: "Ghi chú Annotator ID 2",
        exact: true,
      });
      expect(
        await emptyNote.evaluate(
          (element) => element.getBoundingClientRect().height,
        ),
      ).toBeLessThanOrEqual(34);
      expect(
        await emptyNote.evaluate(
          (element) => getComputedStyle(element).fontWeight,
        ),
      ).toBe("400");
      await page.screenshot({
        path: testInfo.outputPath("matrix-notes-overview-light.png"),
      });
      await page.emulateMedia({ colorScheme: "dark" });
      await expect(page.locator("html")).toHaveClass(/dark/);
      await page.screenshot({
        path: testInfo.outputPath("matrix-notes-overview-dark.png"),
      });
      const note = page.getByRole("textbox", {
        name: "Ghi chú Annotator ID 3",
        exact: true,
      });
      await note.click();
      await page
        .getByRole("textbox", { name: "Ghi chú Annotator ID 3", exact: true })
        .fill("Đã nối lại track sau đoạn che khuất.");
      await page.screenshot({
        path: testInfo.outputPath("matrix-note-editor-dark.png"),
      });
      await note.blur();
      await expectMatrixResize(page);
      await page.screenshot({
        path: testInfo.outputPath("matrix-resized-dark.png"),
      });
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
      element.scrollLeft = element.scrollWidth - element.clientWidth - 340;
    });
    await expect(page.locator('.ag-header-cell[col-id="19"]')).toBeInViewport();
    await scroll.evaluate((element) => {
      element.scrollLeft = element.scrollWidth;
    });
    await expect(
      page.locator('.ag-header-cell[col-id="note-qc"]'),
    ).toBeInViewport();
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
    await expectNoteDraftAfterScroll(page);
    const rowHandle = page.getByRole("separator", {
      name: "Chiều cao ID 1",
      exact: true,
    });
    const rowHeight = await page
      .locator('.ag-cell[col-id="track"]')
      .first()
      .evaluate((element) => element.getBoundingClientRect().height);
    await rowHandle.focus();
    await rowHandle.press("ArrowDown");
    await expect
      .poll(async () => Number(await rowHandle.getAttribute("aria-valuenow")))
      .toBeGreaterThan(rowHeight + 6);
  } finally {
    await qc.close();
    await cleanupWorkflow(emails);
  }
});

async function expectNoteDraftAfterScroll(page: Page) {
  const width = await page
    .locator('.ag-header-cell[col-id="note-qc"]')
    .evaluate((element) => element.getBoundingClientRect().width);
  await page
    .locator(".ag-body-horizontal-scroll-viewport")
    .evaluate((element, width) => {
      element.scrollLeft = element.scrollWidth - element.clientWidth - width;
    }, width);
  const trigger = page.getByRole("textbox", {
    name: "Ghi chú Annotator ID 3",
    exact: true,
  });
  await trigger.focus();
  const input = trigger;
  await input.fill("Nháp còn nguyên sau khi cuộn khỏi hàng");
  const viewport = page.locator(".ag-grid-viewport");
  await viewport.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await page
    .getByRole("textbox", { name: "Ghi chú Annotator ID 50", exact: true })
    .focus();
  await viewport.evaluate((element) => {
    element.scrollTop -= 1;
  });
  await expect(input).toHaveCount(0);
  await viewport.evaluate((element) => {
    element.scrollTop = 0;
  });
  await expect(input).toHaveValue("Nháp còn nguyên sau khi cuộn khỏi hàng");
  await input.blur();
  await expect(input).toBeVisible();
}

async function expectMatrixResize(page: Page) {
  const handle = page.getByRole("separator", {
    name: "Chiều cao ID 1",
    exact: true,
  });
  const box = await handle.boundingBox();
  const row = page.locator('.ag-row[row-index="0"] .ag-cell[col-id="0"]');
  const before = (await row.boundingBox())!.height;
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box!.x + box!.width / 2,
    box!.y + box!.height / 2 + 48,
    { steps: 5 },
  );
  await page.mouse.up();
  await expect
    .poll(async () => (await row.boundingBox())!.height)
    .toBeGreaterThan(before + 40);
  const resized: Record<string, number> = {};
  for (const colId of ["0", "note-annotator", "completion"]) {
    const header = page.locator(`.ag-header-cell[col-id="${colId}"]`);
    const width = (await header.boundingBox())!.width;
    const resize = await header.locator(".ag-header-cell-resize").boundingBox();
    await page.mouse.move(
      resize!.x + resize!.width / 2,
      resize!.y + resize!.height / 2,
    );
    await page.mouse.down();
    const delta = colId === "0" ? 30 : -30;
    await page.mouse.move(
      resize!.x + resize!.width / 2 + delta,
      resize!.y + resize!.height / 2,
      { steps: 5 },
    );
    await page.mouse.up();
    await expect
      .poll(async () => (await header.boundingBox())!.width)
      .toBeGreaterThan(width + 20);
    resized[colId] = (await header.boundingBox())!.width;
  }
  await expect
    .poll(async () => (await row.boundingBox())!.height)
    .toBeGreaterThan(before + 40);
  const input = page.getByRole("textbox", {
    name: "Ghi chú Annotator ID 3",
    exact: true,
  });
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      response.url().endsWith("/notes"),
  );
  const refreshed = page.waitForResponse(
    (response) =>
      response.request().method() === "GET" &&
      response.url().includes("/review?"),
  );
  await input.fill("Kích thước giữ sau khi tự lưu và refetch");
  await saved;
  await refreshed;
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await expect
    .poll(async () => {
      return Promise.all(
        Object.entries(resized).map(async ([id, width]) => {
          const current = (await page
            .locator(`.ag-header-cell[col-id="${id}"]`)
            .boundingBox())!.width;
          return Math.abs(current - width) <= 1;
        }),
      );
    })
    .toEqual([true, true, true]);
}
