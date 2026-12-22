import { expect, test } from "@playwright/test";
import { register } from "./auth-actions";
import { createWorkflow, cleanupWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires isolated auth database");
test("real submissions update queue by SSE and retain independent work/history", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(60000);
  const context = await browser.newContext({ baseURL });
  const qc = await context.newPage();
  qc.setDefaultTimeout(5000);
  const emails = [0, 1].map(() => `queue-${crypto.randomUUID()}@example.test`);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  qc.on("pageerror", (error) => errors.push(error.message));
  try {
    await register(page, emails[0], crypto.randomUUID(), "Annotator queue");
    await register(qc, emails[1], crypto.randomUUID(), "QC queue");
    const { jobId, trackId } = await createWorkflow(page, emails[1], baseURL!);
    await qc.goto("/inbox");
    await expect(
      qc.getByRole("heading", { name: "Công việc của tôi" }),
    ).toBeVisible();
    await expect(qc.getByText("Đang kết nối…", { exact: true })).toHaveCount(0);
    for (const frame of [20, 22, 24]) {
      const review = await (
        await page.request.get(
          `/api/jobs/${jobId}/review?startFrame=20&endFrame=25`,
        )
      ).json();
      const track = review.tracks.find((t: { id: string }) => t.id === trackId);
      const result = await page.request.post(
        `/api/jobs/${jobId}/tracks/${trackId}/complete`,
        {
          headers: { origin: baseURL! },
          data: {
            revision: track.revision,
            ranges: [{ start: frame, end: frame + 1 }],
          },
        },
      );
      expect(result.status()).toBe(200);
      const sent = await page.request.post(
        `/api/jobs/${jobId}/send-completed`,
        {
          headers: { origin: baseURL! },
          data: { idempotencyKey: crypto.randomUUID() },
        },
      );
      expect(sent.status()).toBe(200);
    }
    await expect(
      qc.getByRole("button", { name: "Cần QC (1)", exact: true }),
    ).toBeVisible();
    await expect(qc.getByRole("article")).toHaveCount(1);
    await expect(
      qc
        .locator("header")
        .getByRole("button", { name: "Thông báo, 3 chưa đọc" }),
    ).toBeVisible();
    await qc
      .getByRole("button", { name: "3 lượt gửi · Xem lịch sử", exact: true })
      .click();
    await expect(
      qc.getByRole("link", { name: /Xem phạm vi lượt gửi/ }),
    ).toHaveCount(3);
    await qc.getByRole("button", { name: "Thông báo, 3 chưa đọc" }).click();
    await qc
      .getByRole("button", { name: "Đánh dấu đã đọc", exact: true })
      .first()
      .click();
    await expect(
      qc.getByRole("button", { name: "Thông báo, 2 chưa đọc" }),
    ).toBeVisible();
    await qc.keyboard.press("Escape");
    await expect(qc.getByRole("article")).toHaveCount(1);
    await qc.getByRole("link", { name: "Mở Job · phần cần xử lý" }).click();
    await expect(qc).toHaveURL(/\?work=qc$/);
    await expect(
      qc.getByRole("gridcell").filter({ hasText: "○" }).first(),
    ).toBeVisible();
    const update = await qc.request.patch(`/api/jobs/${jobId}/review`, {
      headers: { origin: baseURL! },
      data: {
        action: "review",
        trackId,
        frame: 20,
        revision: 0,
        errorCodes: ["P"],
      },
    });
    expect(update.status()).toBe(200);
    await page.goto("/inbox");
    await expect(
      page.getByRole("button", { name: "Cần sửa (1)", exact: true }),
    ).toBeVisible();
    const fix = await page.request.patch(`/api/jobs/${jobId}/review`, {
      headers: { origin: baseURL! },
      data: { action: "fix", trackId, frame: 20, revision: 1 },
    });
    expect(fix.status()).toBe(200);
    await page.getByRole("button", { name: "Tải lại", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Cần sửa (0)", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Đã gửi (1)", exact: true }).click();
    await expect(page.getByRole("article")).toHaveCount(1);
    await qc.goto(`/inbox?jobId=${jobId}&history=1`);
    await expect(
      qc.getByRole("heading", { name: "Các lượt gửi của Job" }),
    ).toBeVisible();
    await expect(
      qc.getByRole("link", { name: /Xem phạm vi lượt gửi/ }),
    ).toHaveCount(3);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
    await cleanupWorkflow(emails);
  }
});
