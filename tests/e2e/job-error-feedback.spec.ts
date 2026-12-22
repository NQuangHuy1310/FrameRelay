import { expect, test } from "@playwright/test";
import { register } from "./auth-actions";
import { cleanupWorkflow, createWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires a separate test database");

test("pending overlap shows visible context, rolls back Done and can be dismissed", async ({
  page,
  browser,
  baseURL,
}, testInfo) => {
  test.setTimeout(60_000);
  const qcContext = await browser.newContext({ baseURL });
  const qc = await qcContext.newPage();
  const emails = [0, 1].map(
    () => `feedback-${crypto.randomUUID()}@example.test`,
  );
  try {
    await register(page, emails[0], crypto.randomUUID(), "Annotator feedback");
    await register(qc, emails[1], crypto.randomUUID(), "QC feedback");
    const { groupId, jobId, trackId, otherTrackId } = await createWorkflow(
      page,
      emails[1],
      baseURL!,
    );
    const submitted = await page.request.post(
      `/api/jobs/${jobId}/submissions`,
      {
        headers: { origin: baseURL! },
        data: {
          idempotencyKey: crypto.randomUUID(),
          items: [{ trackId, ranges: [{ start: 20, end: 40 }] }],
        },
      },
    );
    expect(submitted.status()).toBe(200);
    const submission = (await submitted.json()) as { id: string };
    await page.goto(`/groups/${groupId}/jobs/${jobId}`);
    await page
      .locator(".ag-body-horizontal-scroll-viewport")
      .evaluate((element) => {
        element.scrollLeft = 20 * 38;
      });
    // Completing the whole ID reaches the threshold and tries to send it.
    await page
      .getByRole("checkbox", { name: "Hoàn thành toàn bộ ID 5", exact: true })
      .click();
    const matrix = page.getByRole("region", { name: "Bảng thông tin Job" });
    const alert = matrix.getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(alert).toContainText("Chưa thể hoàn thành ID 5");
    await expect(alert).toContainText("ID 5 · Frame 20–40 đang chờ QC");
    await expect(alert).toContainText("ID vừa chọn vẫn chưa Done.");
    await expect(
      alert.getByRole("link", { name: "Xem lượt đang chờ QC" }),
    ).toHaveAttribute("href", `/submissions/${submission.id}`);
    await expect(
      page.getByText("Đã lưu thay đổi.", { exact: true }),
    ).toHaveCount(0);
    await expect(alert).toBeInViewport();
    const alertBox = (await alert.boundingBox())!;
    const tableBox = (await matrix.locator(".job-matrix-table").boundingBox())!;
    expect(alertBox.y + alertBox.height).toBeLessThanOrEqual(tableBox.y);
    await page.screenshot({
      path: testInfo.outputPath("pending-overlap-feedback.png"),
      fullPage: true,
    });
    await expect(
      alert.getByRole("link", { name: "Xem lượt đang chờ QC" }),
    ).toBeInViewport();
    await expect(
      alert.getByRole("button", { name: "Đóng thông báo lỗi", exact: true }),
    ).toBeInViewport();
    await alert
      .getByRole("button", { name: "Đóng thông báo lỗi", exact: true })
      .click();
    await expect(alert).toHaveCount(0);
    await expect(
      page.locator(`.ag-row[row-id="${trackId}"] [col-id="20"]`),
    ).toHaveText("·");
    await page
      .locator(".ag-body-horizontal-scroll-viewport")
      .evaluate((element) => {
        element.scrollLeft = 30 * 38;
      });
    await page
      .locator(`.ag-row[row-id="${otherTrackId}"] [col-id="30"]`)
      .click();
    await expect(
      page.locator(`.ag-row[row-id="${otherTrackId}"] [col-id="30"]`),
    ).toHaveText("✓");
    await expect(
      page.getByText("Đã lưu thay đổi.", { exact: true }),
    ).toHaveCount(0);
    await expect(matrix.getByRole("alert")).toHaveCount(0);
  } finally {
    await qcContext.close();
    await cleanupWorkflow(emails);
  }
});
