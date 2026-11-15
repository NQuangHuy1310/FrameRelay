import { expect, test } from "@playwright/test";
import { register } from "./auth-actions";
import { cleanupWorkflow, createWorkflow } from "./workflow-actions";

test.skip(
  process.env.AUTH_E2E !== "1",
  "Enable AUTH_E2E=1 with a separate TEST_DATABASE_URL",
);

test("multi-Track submission validates overlap and allows new ranges", async ({
  page,
  browser,
  baseURL,
}, testInfo) => {
  const qcContext = await browser.newContext({ baseURL });
  const qcPage = await qcContext.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  qcPage.on("pageerror", (error) => errors.push(error.message));
  const emails = [0, 1].map(
    () => `submissions-${crypto.randomUUID()}@example.test`,
  );
  try {
    await register(page, emails[0], crypto.randomUUID(), "Annotator gửi QC");
    await register(qcPage, emails[1], crypto.randomUUID(), "QC nhận việc");
    const { groupId, jobId, trackId, otherTrackId } = await createWorkflow(
      page,
      emails[1],
      baseURL!,
    );
    const submit = (start: number, end: number, includeOther = false) =>
      page.request.post(`/api/jobs/${jobId}/submissions`, {
        headers: { origin: baseURL! },
        data: {
          idempotencyKey: crypto.randomUUID(),
          items: [
            { trackId, ranges: [{ start, end }] },
            ...(includeOther
              ? [{ trackId: otherTrackId, ranges: [{ start: 30, end: 35 }] }]
              : []),
          ],
        },
      });
    const sent = await submit(20, 40, true);
    expect(sent.status()).toBe(200);
    const sentBody = await sent.json();
    await qcPage.goto(`/submissions/${sentBody.id}`);
    await expect(
      qcPage.getByRole("heading", { name: "Phạm vi lượt gửi", exact: true }),
    ).toBeVisible();
    await expect(
      qcPage.getByText("20–40 (21 frame)", { exact: true }),
    ).toBeVisible();
    await expect(
      qcPage.getByText("30–35 (6 frame)", { exact: true }),
    ).toBeVisible();
    const submissionId = new URL(qcPage.url()).pathname.split("/").at(-1)!;
    const breadcrumb = qcPage.getByRole("navigation", {
      name: "Đường dẫn trang",
    });
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
      "Lượt gửi QC",
    );
    await expect(qcPage.getByRole("link", { name: "← Về Job" })).toHaveCount(0);
    await breadcrumb
      .getByRole("link", { name: "Submission Job", exact: true })
      .click();
    await expect(qcPage).toHaveURL(`/groups/${groupId}/jobs/${jobId}`);
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
      "Submission Job",
    );
    await qcPage.goBack();
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(
      "Lượt gửi QC",
    );
    expect(
      await qcPage.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await qcPage.screenshot({
      path: testInfo.outputPath("submission-breadcrumb.png"),
    });
    const matrixResponse = await qcContext.request.get(
      `/api/submissions/${submissionId}/matrix?startFrame=20&endFrame=40`,
    );
    expect(matrixResponse.status()).toBe(200);
    expect(matrixResponse.headers()["cache-control"]).toBe("no-store");
    const matrix = await matrixResponse.json();
    expect(matrix.submissionId).toBe(submissionId);
    expect(matrix.tracks).toHaveLength(2);
    expect(matrix.cells).toEqual([]);
    expect(
      (
        await qcContext.request.get(
          `/api/submissions/${submissionId}/matrix?startFrame=20&endFrame=220`,
        )
      ).status(),
    ).toBe(400);
    await qcPage.goto("/notifications");
    await qcPage
      .getByRole("button", { name: "Đánh dấu đã đọc", exact: true })
      .click();
    await expect(qcPage.getByText("Đã đọc", { exact: true })).toBeVisible();
    await qcPage.reload();
    await expect(
      qcPage.getByRole("button", { name: "Đánh dấu đã đọc", exact: true }),
    ).toHaveCount(0);
    await qcPage
      .getByRole("link", { name: /vừa gửi phần cần QC trong Submission Job/ })
      .click();
    await expect(qcPage).toHaveURL(
      new RegExp(`/groups/${groupId}/jobs/${jobId}\\?submission=`),
    );
    await expect(
      qcPage.getByRole("heading", { name: "Submission Job", exact: true }),
    ).toBeVisible();
    expect(
      (
        await qcContext.request.post(`/api/jobs/${jobId}/submissions`, {
          headers: { origin: baseURL! },
          data: {
            idempotencyKey: crypto.randomUUID(),
            items: [{ trackId, ranges: [{ start: 41, end: 45 }] }],
          },
        })
      ).status(),
    ).toBe(403);
    const overlap = await submit(30, 50);
    expect(overlap.status()).toBe(409);
    expect((await overlap.json()).error).toContain("đang chờ QC");
    expect((await submit(41, 45)).status()).toBe(200);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    try {
      await qcContext.close();
    } finally {
      await cleanupWorkflow(emails);
    }
  }
});
