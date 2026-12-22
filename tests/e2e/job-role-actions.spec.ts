import { expect, test, type Page } from "@playwright/test";
import { watchFrameUpdates } from "./matrix-render-assertions";
import { checkActivityFeed } from "./activity-assertions";
import { register } from "./auth-actions";
import { cleanupWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires a separate test database");

async function post(page: Page, path: string, data: object, origin: string) {
  const response = await page.request.post(path, { headers: { origin }, data });
  expect(response.status()).toBe(200);
  return (await response.json()) as { id: string };
}

async function prepare(owner: Page, emails: string[], origin: string) {
  const group = await post(
    owner,
    "/api/groups",
    {
      name: "Role actions",
      annotatorEmails: [emails[1]],
      qcEmails: [emails[2]],
    },
    origin,
  );
  const detail = (await (
    await owner.request.get(`/api/groups/${group.id}`)
  ).json()) as {
    members: { userId: string; annotator: boolean; qc: boolean }[];
  };
  const task = await post(
    owner,
    `/api/groups/${group.id}/tasks`,
    { name: "Role Task" },
    origin,
  );
  const job = await post(
    owner,
    `/api/groups/${group.id}/jobs`,
    {
      name: "Role Job",
      taskId: task.id,
      frameEnd: 299,
      objectCount: 120,
      annotatorId: detail.members.find((member) => member.annotator)!.userId,
      qcId: detail.members.find((member) => member.qc)!.userId,
    },
    origin,
  );
  const review = await owner.request.get(
    `/api/jobs/${job.id}/review?startFrame=0&endFrame=199`,
  );
  expect(review.ok()).toBe(true);
  const { tracks } = (await review.json()) as { tracks: { id: string }[] };
  return { jobId: job.id, tracks, url: `/groups/${group.id}/jobs/${job.id}` };
}

async function checkInfiniteRows(page: Page) {
  const viewport = page.locator(".ag-grid-viewport");
  let failNext = true;
  await page.route("**/api/jobs/*/review?**", async (route) => {
    if (
      failNext &&
      new URL(route.request().url()).searchParams.has("afterTrackId")
    )
      await route.fulfill({
        status: 503,
        json: { error: "Temporary test error" },
      });
    else await route.continue();
  });
  await viewport.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(
    page.getByRole("region", { name: "Bảng thông tin Job" }).getByRole("alert"),
  ).toContainText("Dữ liệu đã tải được giữ lại");
  await expect(
    page.getByRole("status").filter({ hasText: "Đã tải 50 / 120 ID" }),
  ).toBeVisible();
  const previousScroll = await viewport.evaluate(
    (element) => element.scrollTop,
  );
  failNext = false;
  await page.getByRole("button", { name: "Thử tải thêm", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã tải 100 / 120 ID" }),
  ).toBeVisible();
  expect(await viewport.evaluate((element) => element.scrollTop)).toBe(
    previousScroll,
  );
  await viewport.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(
    page.getByRole("status").filter({ hasText: "Đã tải 120 / 120 ID" }),
  ).toBeVisible();
  await viewport.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(
    page.getByRole("separator", { name: "Chiều cao ID 120", exact: true }),
  ).toBeVisible();
  const rendered = await page
    .locator(".ag-row[row-id]")
    .evaluateAll(
      (elements) =>
        new Set(elements.map((element) => element.getAttribute("row-id"))).size,
    );
  expect(rendered).toBeLessThan(50);
  expect(await page.getByRole("columnheader").count()).toBeLessThan(100);
  await expect(
    page.getByText("Đã tải tất cả ID.", { exact: true }),
  ).toHaveCount(0);
  await viewport.evaluate((element) => {
    element.scrollTop = 0;
  });
  await expect(
    page.getByRole("separator", { name: "Chiều cao ID 1", exact: true }),
  ).toBeVisible();
  await page.unroute("**/api/jobs/*/review?**");
}

test("assigned roles complete, batch, review, correct and verify IDs with durable logs", async ({
  page,
  browser,
  baseURL,
  isMobile,
}, testInfo) => {
  test.setTimeout(90_000);
  const annotatorContext = await browser.newContext({
    baseURL,
    viewport: page.viewportSize(),
    isMobile,
  });
  const qcContext = await browser.newContext({
    baseURL,
    viewport: page.viewportSize(),
    isMobile,
  });
  const annotator = await annotatorContext.newPage();
  const qc = await qcContext.newPage();
  const errors: string[] = [];
  for (const current of [page, annotator, qc])
    current.on("pageerror", (error) => errors.push(error.message));
  const emails = [0, 1, 2].map(
    () => `roles-${crypto.randomUUID()}@example.test`,
  );
  try {
    await register(page, emails[0], crypto.randomUUID(), "Owner chỉ xem");
    await register(annotator, emails[1], crypto.randomUUID(), "Annotator ID");
    await register(qc, emails[2], crypto.randomUUID(), "QC ID");
    const { jobId, tracks, url } = await prepare(page, emails, baseURL!);
    await page.goto(url);
    await expect(
      page.getByRole("columnheader", { name: "Class", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("columnheader", { name: "Hoàn thành", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("separator", { name: "Chiều cao ID 1", exact: true }),
    ).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("matrix-header.png"),
      animations: "disabled",
    });
    await checkInfiniteRows(page);
    const toolbar = page.locator(".job-matrix-toolbar");
    await expect(
      toolbar.getByRole("button", { name: "Ngưỡng gửi QC", exact: true }),
    ).toBeVisible();
    await expect(
      toolbar.getByRole("button", { name: "Lịch sử thao tác", exact: true }),
    ).toBeVisible();
    await expect(
      toolbar.getByText("Bạn chỉ có quyền xem kết quả.", { exact: false }),
    ).toBeVisible();
    await expect(page.locator(".job-matrix-footer")).toHaveCount(0);
    await toolbar
      .getByRole("button", { name: "Ngưỡng gửi QC", exact: true })
      .focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(
      page
        .locator('[data-slot="tooltip-content"]')
        .filter({ hasText: /^Ngưỡng gửi QC$/ }),
    ).toContainText("Ngưỡng gửi QC");
    await page
      .getByRole("button", { name: "Ngưỡng gửi QC", exact: true })
      .click();
    const batchPopover = page
      .locator('[data-slot="popover-content"]')
      .filter({ has: page.getByLabel("Số ID mỗi ngưỡng gửi") });
    await expect(batchPopover).toBeVisible();
    await page.getByLabel("Số ID mỗi ngưỡng gửi").fill("3");
    await page.keyboard.press("Escape");
    await expect(batchPopover).toBeHidden();
    await expect(
      toolbar.getByRole("button", { name: "Ngưỡng gửi QC", exact: true }),
    ).toBeFocused();
    await toolbar
      .getByRole("button", { name: "Ngưỡng gửi QC", exact: true })
      .click();
    await expect(page.getByLabel("Số ID mỗi ngưỡng gửi")).toHaveValue("1");
    await expect(
      batchPopover.getByRole("button", { name: "Gửi luôn tới QC" }),
    ).toHaveCount(0);
    await page.screenshot({
      path: testInfo.outputPath("batch-popover.png"),
      animations: "disabled",
    });
    await page.getByLabel("Số ID mỗi ngưỡng gửi").fill("2");
    await page.getByRole("button", { name: "Lưu ngưỡng", exact: true }).click();
    await expect(batchPopover).toBeHidden();
    await expect(
      page.getByText("Bạn chỉ có quyền xem kết quả.", { exact: false }),
    ).toBeVisible();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await annotator.goto(url);
    const checkFramesUnchanged = await watchFrameUpdates(
      annotator,
      tracks[0].id,
    );
    await annotator
      .locator(`.ag-row[row-id="${tracks[0].id}"] [col-id="2"]`)
      .click();
    await expect(
      annotator.getByText("1 ID có frame hoàn thành chờ gửi", { exact: false }),
    ).toBeVisible();
    await expect(
      annotator.locator(`.ag-row[row-id="${tracks[0].id}"] [col-id="2"]`),
    ).toHaveText("✓");
    await checkFramesUnchanged();
    await qc.goto(url);
    const cell = (current: Page) =>
      current.locator(`.ag-row[row-id="${tracks[0].id}"] [col-id="2"]`);
    await cell(qc).click();
    await expect(qc.locator(".matrix-editor")).toHaveCount(0);
    await annotator
      .locator(`.ag-row[row-id="${tracks[1].id}"] [col-id="2"]`)
      .click();
    await expect(
      annotator.getByText("2 ID có frame hoàn thành chờ gửi", { exact: false }),
    ).toBeVisible();
    // Two partial IDs do not reach a threshold of two; the Annotator sends them.
    const threshold = annotator.getByRole("button", {
      name: "Ngưỡng gửi QC",
      exact: true,
    });
    await expect(threshold).toHaveText("Ngưỡng gửi");
    await threshold.focus();
    await annotator.keyboard.press("Enter");
    const sendPopover = annotator.locator('[data-slot="popover-content"]');
    await expect(sendPopover).toContainText("0/2 ID đủ để tự gửi");
    await expect(sendPopover).toContainText("2 ID làm dở");
    await expect(sendPopover.getByRole("spinbutton")).toHaveCount(0);
    await annotator.screenshot({
      path: testInfo.outputPath("send-now-popover.png"),
      animations: "disabled",
    });
    const sendFromPopover = sendPopover.getByRole("button", {
      name: "Gửi luôn tới QC",
      exact: true,
    });
    await sendFromPopover.focus();
    await annotator.keyboard.press("Enter");
    await expect(sendPopover).toBeHidden();
    await expect(
      annotator.getByText("0 ID có frame hoàn thành chờ gửi", { exact: false }),
    ).toBeVisible();
    await qc.reload();
    await cell(qc).click();
    await expect(qc.locator(".matrix-editor")).toBeVisible();
    await qc
      .locator(".matrix-editor")
      .getByRole("checkbox", { name: /^K —/ })
      .check();
    await qc
      .locator(".matrix-editor")
      .getByRole("checkbox", { name: /^P —/ })
      .check();
    await qc.keyboard.press("Enter");
    await expect(cell(qc)).toHaveText("KP");
    await cell(qc).click();
    await qc
      .locator(".matrix-editor")
      .getByRole("checkbox", { name: /^K —/ })
      .uncheck();
    await qc.keyboard.press("Escape");
    await expect(cell(qc)).toHaveText("KP");
    await qc.reload();
    await expect(cell(qc)).toHaveText("KP");
    await annotator.reload();
    await cell(annotator).click();
    await expect(annotator.locator(".matrix-editor")).toHaveCount(0);
    await annotator
      .getByRole("button", { name: "Đã sửa frame 2", exact: true })
      .click();
    await expect(cell(annotator)).toHaveText("↻ KP");
    await qc.reload();
    await cell(qc).click();
    await expect(qc.locator(".matrix-editor")).toBeVisible();
    await qc
      .locator(".matrix-editor")
      .getByRole("checkbox", { name: /^K —/ })
      .focus();
    await qc.keyboard.press("Escape");
    await expect(qc.locator(".matrix-editor")).toHaveCount(0);
    await qc
      .getByRole("button", { name: "Xác nhận đã sửa frame 2", exact: true })
      .click();
    await expect(cell(qc)).toHaveText("✓ KP");
    await page.reload();
    await expect(cell(page)).toHaveText("✓ KP");
    await cell(page).click();
    await expect(page.locator(".matrix-editor")).toHaveCount(0);
    await annotator.reload();
    await annotator
      .locator(`.ag-row[row-id="${tracks[2].id}"] [col-id="2"]`)
      .click();
    await expect(
      annotator.getByText("1 ID có frame hoàn thành chờ gửi", { exact: false }),
    ).toBeVisible();
    const send = annotator.locator(".job-matrix-toolbar").getByRole("button", {
      name: "Gửi luôn tới QC",
      exact: true,
    });
    await expect(send).toBeInViewport();
    await expect(send).toContainText("Gửi luôn");
    await expect(send).toContainText("1");
    let releaseSend!: () => void;
    const sendGate = new Promise<void>((resolve) => {
      releaseSend = resolve;
    });
    const sendRoute = `**/api/jobs/${jobId}/send-completed`;
    await annotator.route(sendRoute, async (route) => {
      await sendGate;
      await route.continue();
    });
    // Scroll first so the click itself cannot move the narrow panel.
    await send.scrollIntoViewIfNeeded();
    await annotator.screenshot({
      path: testInfo.outputPath("send-toolbar.png"),
      animations: "disabled",
    });
    const gridBounds = await annotator
      .locator(".job-matrix-table")
      .boundingBox();
    try {
      await send.click();
      await expect(send).toHaveAttribute("aria-busy", "true");
      await expect(
        annotator.getByText("Đang lưu thay đổi…", { exact: true }),
      ).toHaveCount(0);
      expect(
        await annotator.locator(".job-matrix-table").boundingBox(),
      ).toEqual(gridBounds);
    } finally {
      releaseSend();
    }
    await expect(
      annotator.getByText("0 ID có frame hoàn thành chờ gửi", { exact: false }),
    ).toBeVisible();
    await annotator.unroute(sendRoute);
    await expect(
      annotator.getByText("Đã lưu thay đổi.", { exact: true }),
    ).toHaveCount(0);
    await expect(
      annotator.locator(".job-matrix-table").getByRole("grid"),
    ).toBeVisible();
    await annotator.screenshot({
      path: testInfo.outputPath("completion-column.png"),
      animations: "disabled",
    });
    await page
      .getByRole("button", { name: "Lịch sử thao tác", exact: true })
      .click();
    const history = page.getByRole("dialog", {
      name: "Lịch sử thao tác",
      exact: true,
    });
    await expect(
      history.locator("li").filter({ hasText: "Cập nhật tiến độ ID" }),
    ).toHaveCount(3);
    await expect(
      history.getByText("Xác nhận đã sửa", { exact: true }),
    ).toBeVisible();
    await expect(
      history.getByText("K, P → K, P · QC đã xác nhận sửa", { exact: true }),
    ).toBeVisible();
    await checkActivityFeed(page, jobId);
    await page.keyboard.press("Escape");
    await expect(history).toBeHidden();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath("role-actions.png"),
      fullPage: true,
      animations: "disabled",
    });
    const denied = await page.request.patch(`/api/jobs/${jobId}/review`, {
      headers: { origin: baseURL! },
      data: {
        action: "review",
        trackId: tracks[0].id,
        frame: 2,
        revision: 3,
        errorCodes: [],
      },
    });
    expect(denied.status()).toBe(403);
    expect(errors).toEqual([]);
  } finally {
    await Promise.allSettled([annotatorContext.close(), qcContext.close()]);
    await cleanupWorkflow(emails);
  }
});
