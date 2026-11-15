import { expect, test, type Page } from "@playwright/test";
import { register } from "./auth-actions";
import { cleanupWorkflow, createWorkflow } from "./workflow-actions";

test.skip(process.env.AUTH_E2E !== "1", "Requires a separate test database");

async function expectDocumentLayout(page: Page) {
  const content = page.locator(".workspace-content");
  await expect(content).toHaveAttribute("data-content-mode", "document");
  await expect(content).toHaveCSS("overflow-y", "auto");
  await expect(page.locator("main")).toHaveCSS("max-width", "1380px");
  const header = await page.locator(".topbar").boundingBox();
  const footer = await page.locator(".workspace > footer").boundingBox();
  await page.locator("main").evaluate((element) => {
    element.style.minHeight = "1800px";
  });
  await content.evaluate((element) => {
    element.scrollTop = 500;
  });
  expect(await content.evaluate((element) => element.scrollTop)).toBe(500);
  expect(await page.locator(".topbar").boundingBox()).toEqual(header);
  expect(await page.locator(".workspace > footer").boundingBox()).toEqual(
    footer,
  );
  await page.locator("main").evaluate((element) => {
    element.style.removeProperty("min-height");
  });
  await content.evaluate((element) => {
    element.scrollTop = 0;
  });
}

async function navigateSidebar(page: Page, name: string) {
  const navigation = page.getByRole("navigation", { name: "Điều hướng chính" });
  if (!(await navigation.isVisible())) {
    await page
      .getByRole("button", { name: "Bật/tắt điều hướng", exact: true })
      .click();
  }
  const link = navigation.getByRole("link", { name, exact: true });
  const href = await link.getAttribute("href");
  await link.click();
  await expect(page).toHaveURL(href!);
  await expect(page.getByRole("dialog")).toBeHidden();
}

test("job layout stays isolated across navigation and browser history", async ({
  page,
  browser,
  baseURL,
}, testInfo) => {
  const emails = [crypto.randomUUID(), crypto.randomUUID()].map(
    (id) => `layout-${id}@example.test`,
  );
  const qc = await browser.newContext({ baseURL });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await register(await qc.newPage(), emails[1], crypto.randomUUID());
    await register(page, emails[0], crypto.randomUUID());
    const { groupId, jobId } = await createWorkflow(page, emails[1], baseURL!);
    const jobURL = `/groups/${groupId}/jobs/${jobId}`;
    await page.goto(jobURL);
    await expect(
      page.getByRole("region", { name: "Bảng thông tin Job" }),
    ).toBeVisible();
    await expect(page.locator(".matrix-grid-spreadsheet")).toBeVisible();
    await expect(page.locator(".workspace-content")).toHaveAttribute(
      "data-content-mode",
      "workspace",
    );
    await expect(page.locator("main")).toHaveCSS("max-width", "none");
    await page
      .getByRole("navigation", { name: "Đường dẫn trang" })
      .getByRole("link", { name: "Submission Task", exact: true })
      .click();
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === `/groups/${groupId}` && url.searchParams.has("task"),
    );
    await expectDocumentLayout(page);
    // Activity preserves the Job DOM; it must not control the active layout.
    await expect(page.locator(".job-workspace")).toBeAttached();
    await expect(page.locator(".job-workspace")).toBeHidden();
    await page.goBack();
    await expect(page).toHaveURL(jobURL);
    await expect(page.locator(".matrix-grid-spreadsheet")).toBeVisible();
    await expect(page.locator(".workspace-content")).toHaveAttribute(
      "data-content-mode",
      "workspace",
    );
    await page.goForward();
    await expectDocumentLayout(page);
    for (const name of ["Tổng quan", "Nhóm của bạn", "Công việc của tôi"]) {
      await navigateSidebar(page, name);
      await expectDocumentLayout(page);
    }
    await page.screenshot({
      path: testInfo.outputPath("document-after-job.png"),
      fullPage: true,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    await qc.close();
    await cleanupWorkflow(emails);
  }
});
