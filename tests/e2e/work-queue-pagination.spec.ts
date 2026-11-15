import { expect, test } from "@playwright/test";
import { register } from "./auth-actions";
import { cleanupWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires isolated auth session");
test("queue keeps earlier jobs on a later-page error and supports narrow/dark layout", async ({
  page,
}, info) => {
  const email = `queue-pages-${crypto.randomUUID()}@example.test`;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let fail = true;
  const jobs = Array.from({ length: 25 }, (_, i) => ({
    id: crypto.randomUUID(),
    groupId: crypto.randomUUID(),
    taskId: crypto.randomUUID(),
    name: `Job ${i + 1} với tên dài để kiểm chứng xuống dòng ở màn hình hẹp`,
    groupName: "Nhóm minh họa",
    taskName: "Task minh họa",
    annotatorName: "Annotator",
    qcName: "QC",
    isQc: true,
    isAnnotator: false,
    firstReview: 2,
    fixed: 1,
    open: 0,
    submissionCount: 3,
    sentAt: "2026-11-11T00:00:00.000Z",
    target: {
      frame: 0,
      trackId: crypto.randomUUID(),
      afterTrackId: null,
      submissionId: crypto.randomUUID(),
    },
  }));
  await page.route("**/api/work-queue**", async (route) => {
    const next = new URL(route.request().url()).searchParams.has("after");
    if (next && fail)
      return route.fulfill({
        status: 503,
        json: { error: "Simulated older-page failure" },
      });
    return route.fulfill({
      json: {
        items: next ? jobs.slice(20) : jobs.slice(0, 20),
        next: next ? null : "older-fixture",
        totals: { action: 25, qc: 25, fix: 0, sent: 0 },
      },
    });
  });
  try {
    await register(page, email, crypto.randomUUID());
    await page.goto("/inbox");
    await expect(
      page.getByRole("button", { name: "Cần QC (25)", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(20);
    await page
      .getByRole("button", { name: "Tải thêm Job", exact: true })
      .click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText(
      "Dữ liệu đã tải vẫn được giữ",
    );
    await expect(page.getByRole("article")).toHaveCount(20);
    fail = false;
    await page.getByRole("button", { name: "Thử lại", exact: true }).click();
    await expect(page.getByRole("article")).toHaveCount(25);
    await expect(
      page.getByRole("button", { name: "Tải thêm Job", exact: true }),
    ).toHaveCount(0);
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page
      .getByRole("heading", { name: "Công việc của tôi", exact: true })
      .scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({ path: info.outputPath("queue-dark.png") });
    await page.locator("body").evaluate((body) => {
      body.style.zoom = "2";
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    await cleanupWorkflow([email]);
  }
});
