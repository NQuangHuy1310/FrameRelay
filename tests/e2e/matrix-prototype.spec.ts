import { writeFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const cell = (page: Page, frame = "1", track = "track-000001") =>
  page.locator(`.ag-row[row-id="${track}"] .ag-cell[col-id="${frame}"]`);
async function openEditor(page: Page) {
  await cell(page).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("checkbox").first()).toBeFocused();
}
async function ready(page: Page) {
  await page.goto("/matrix-prototype");
  await expect(cell(page)).toHaveText("○ Chưa QC");
  await expect(cell(page, "0")).toBeFocused();
}

test.describe("M08 disposable prototype", () => {
  test.skip(
    process.env.MATRIX_PROTOTYPE !== "1",
    "Requires the disposable adapter; see scripts/matrix-prototype.mts",
  );
  test("keyboard draft, commit, cancel, Tab, scrolling and window recovery", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await ready(page);
    await openEditor(page);
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
    await expect(cell(page)).toHaveText("! P, T");
    await expect(cell(page)).toBeFocused();
    await openEditor(page);
    await expect(page.getByRole("checkbox").first()).toBeChecked();
    await page.keyboard.press("Space");
    await page.keyboard.press("Escape");
    await expect(cell(page)).toHaveText("! P, T");
    await expect(cell(page)).toBeFocused();
    await openEditor(page);
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    await expect(cell(page)).toHaveText("! T");
    await expect(cell(page, "2")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("checkbox").first()).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(cell(page)).toBeFocused();
    await cell(page, "2").click();
    await page.getByLabel("Cửa sổ frame").focus();
    await page.locator(".ag-grid-viewport").evaluate((element) => {
      element.scrollLeft = element.scrollWidth;
    });
    await expect(cell(page, "99")).toBeVisible();
    await page.locator(".ag-grid-viewport").evaluate((element) => {
      element.scrollLeft = 0;
    });
    await expect(cell(page)).toHaveText("! T");
    await cell(page, "2", "track-000002").click();
    await page.getByLabel("Cửa sổ frame").focus();
    await page.locator(".ag-grid-viewport").evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(cell(page)).toHaveCount(0);
    await page.locator(".ag-grid-viewport").evaluate((element) => {
      element.scrollTop = 0;
    });
    await expect(cell(page)).toHaveText("! T");
    await page.getByRole("button", { name: "Frame tiếp", exact: true }).click();
    await expect(cell(page, "100")).toBeFocused();
    await page
      .getByRole("button", { name: "Frame trước", exact: true })
      .click();
    await expect(cell(page)).toHaveText("! T");
    await openEditor(page);
    await page
      .getByRole("button", { name: "Đã QC không lỗi (bản nháp)", exact: true })
      .click();
    await expect(page.getByRole("checkbox").first()).toBeFocused();
    await expect(page.getByRole("checkbox").nth(1)).toBeVisible();
    await expect(page.getByRole("checkbox").nth(1)).not.toBeChecked();
    await page.keyboard.press("Enter");
    await expect(cell(page)).toHaveText("✓ Không lỗi");
    await page.reload();
    await expect(cell(page)).toHaveText("○ Chưa QC");
    await expect(cell(page, "0")).toBeFocused();
    expect(errors).toEqual([]);
  });

  test("Vietnamese, states, narrow layout and zoom", async ({ page }, info) => {
    await page.setViewportSize({
      width: info.project.name === "narrow" ? 375 : 1440,
      height: 900,
    });
    await ready(page);
    await openEditor(page);
    await expect(
      page.getByText(/Sai thuộc tính — nhãn tiếng Việt dài/),
    ).toBeVisible();
    await expect(page.locator(".matrix-editor")).toBeInViewport();
    await page.screenshot({
      path: info.outputPath("editor.png"),
      fullPage: true,
    });
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => {
      document.body.style.zoom = "2";
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await openEditor(page);
    await expect(page.getByRole("checkbox").first()).toBeInViewport();
    await page.screenshot({
      path: info.outputPath("zoom-200.png"),
      fullPage: true,
    });
    await page.keyboard.press("Escape");
    await page.evaluate(() => {
      document.body.style.zoom = "1";
    });
    await page.getByLabel("Trạng thái mô phỏng").selectOption("loading");
    await expect(
      page.getByText("Đang tải vùng Matrix… (mô phỏng)"),
    ).toBeVisible();
    await page.getByLabel("Trạng thái mô phỏng").selectOption("error");
    await expect(
      page.getByRole("alert").filter({ hasText: "Không tải được" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Thử lại", exact: true }).click();
    await expect(cell(page)).toBeVisible();
    await page.getByLabel("Trạng thái mô phỏng").selectOption("empty");
    await expect(
      page.getByText("Không có Track trong vùng này (mô phỏng)."),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });

  test("bounded data and production performance samples", async ({
    page,
    browserName,
  }, info) => {
    test.skip(
      info.project.name !== "desktop",
      "Measurements use the fixed desktop viewport",
    );
    await page.setViewportSize({ width: 1440, height: 900 });
    const session = await page.context().newCDPSession(page);
    const samples = [];
    for (const tracks of [200, 2000]) {
      for (const frames of [100, 200]) {
        for (let run = 1; run <= 3; run++) {
          await ready(page);
          await page.getByLabel("Tải giả lập").selectOption(String(tracks));
          await page.getByLabel("Cửa sổ frame").selectOption(String(frames));
          await expect(cell(page)).toBeVisible();
          const start = await page.evaluate(() => performance.now());
          await page
            .getByRole("button", { name: "Frame tiếp", exact: true })
            .click();
          await expect(cell(page, String(frames))).toBeFocused();
          const renderMs =
            (await page.evaluate(() => performance.now())) - start;
          await page
            .getByRole("button", { name: "Frame trước", exact: true })
            .click();
          await expect(cell(page, "0")).toBeFocused();
          const openStart = await page.evaluate(() => performance.now());
          await openEditor(page);
          const openMs =
            (await page.evaluate(() => performance.now())) - openStart;
          await page.keyboard.press("Space");
          await expect(page.getByRole("checkbox").first()).toBeChecked();
          const commitStart = await page.evaluate(() => performance.now());
          await page.keyboard.press("Enter");
          await expect(cell(page)).toHaveText("! P");
          const commitMs =
            (await page.evaluate(() => performance.now())) - commitStart;
          const heap = await session.send("Runtime.getHeapUsage");
          const dom = await page.locator(".matrix-grid *").count();
          const summary = await page.getByTestId("region-summary").innerText();
          samples.push({
            tracks,
            totalFrames: tracks === 200 ? 10000 : 100000,
            frames,
            run,
            renderMs,
            openMs,
            commitMs,
            heapMiB: heap.usedSize / 1024 / 1024,
            dom,
            summary,
          });
        }
      }
    }
    const measurementPath = info.outputPath("measurements.json");
    await writeFile(
      measurementPath,
      JSON.stringify(
        {
          browserName,
          version: page.context().browser()?.version(),
          production: process.env.MATRIX_PRODUCTION === "1",
          samples,
        },
        null,
        2,
      ),
    );
    await info.attach("matrix-measurements", {
      path: measurementPath,
      contentType: "application/json",
    });
    for (const sample of samples) {
      expect(sample.renderMs).toBeLessThanOrEqual(1000);
      expect(sample.openMs).toBeLessThanOrEqual(150);
      expect(sample.commitMs).toBeLessThanOrEqual(150);
      expect(sample.heapMiB).toBeLessThanOrEqual(150);
    }
    for (const frames of [100, 200]) {
      const small = samples.find(
        (sample) => sample.tracks === 200 && sample.frames === frames,
      )!;
      const large = samples.find(
        (sample) => sample.tracks === 2000 && sample.frames === frames,
      )!;
      expect(large.summary).toBe(small.summary);
      expect(large.dom).toBe(small.dom);
    }
  });
});
