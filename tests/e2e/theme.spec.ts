import { expect, test } from "@playwright/test";

test("theme follows device, supports overrides and persists across navigation", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const html = page.locator("html");
  const trigger = page.getByRole("button", { name: /^Giao diện:/ });
  await expect(trigger).toHaveAccessibleName("Giao diện: Theo thiết bị");
  await expect(html).toHaveClass("dark");
  await expect(html).toHaveCSS("color-scheme", "dark");
  const darkBackground = await page
    .locator("body")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).toHaveClass("light");
  await expect(page.locator("body")).not.toHaveCSS(
    "background-color",
    darkBackground,
  );
  await trigger.click();
  await page.getByRole("button", { name: "Tối", exact: true }).click();
  await expect(html).toHaveClass("dark");
  await page.reload();
  await expect(trigger).toHaveAccessibleName("Giao diện: Tối");
  await expect(html).toHaveClass("dark");
  await trigger.click();
  await page.getByRole("button", { name: "Sáng", exact: true }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).toHaveClass("light");
  await page.goto("/login");
  await expect(trigger).toHaveAccessibleName("Giao diện: Sáng");
  await expect(html).toHaveClass("light");
  await trigger.click();
  await page
    .getByRole("button", { name: "Theo thiết bị", exact: true })
    .click();
  await expect(html).toHaveClass("dark");
  await page.reload();
  await expect(trigger).toHaveAccessibleName("Giao diện: Theo thiết bị");
  await expect(html).toHaveClass("dark");
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await trigger.focus();
  await page.keyboard.press("Enter");
  const options = page.getByRole("group", { name: "Chọn giao diện" });
  await expect(
    options.getByRole("button", { name: "Theo thiết bị", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await testInfo.attach("dark-theme-popover", {
    body: await page.screenshot({
      path: testInfo.outputPath("dark-theme-popover.png"),
    }),
    contentType: "image/png",
  });
  await page.keyboard.press("Escape");
  await expect(options).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(errors).toEqual([]);
});

test("matrix and portalled editor follow device without resetting grid", async ({
  page,
}) => {
  test.skip(
    process.env.MATRIX_PROTOTYPE !== "1",
    "Requires the disposable Matrix adapter",
  );
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/matrix-prototype");
  const cell = page.locator(
    '.ag-row[row-id="track-000001"] .ag-cell[col-id="1"]',
  );
  await expect(cell).toHaveText("○ Chưa QC");
  const grid = page.locator(".ag-root-wrapper");
  const background = await grid.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  await cell.focus();
  await page.keyboard.press("Enter");
  const editor = page.locator(".matrix-editor");
  await expect(editor).toBeVisible();
  const editorBackground = await editor.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveClass("dark");
  await expect(editor).not.toHaveCSS("background-color", editorBackground);
  await expect(grid).not.toHaveCSS("background-color", background);
  await expect(page.getByRole("checkbox").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(cell).toHaveText("○ Chưa QC");
});
