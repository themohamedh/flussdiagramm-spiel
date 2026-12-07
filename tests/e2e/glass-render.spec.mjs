import { test, expect } from "@playwright/test";

test("the original WebGL layer paints a nonempty frame without breaking the game control", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("./");
  const check = page.getByRole("button", { name: "Prüfen", exact: true });
  await check.scrollIntoViewIfNeeded();
  await expect(check).toHaveAttribute("data-glass-ready", "", { timeout: 20_000 });
  await expect.poll(() => check.locator("canvas").evaluate(canvas => {
    const { width, height } = canvas;
    return width > 1 && height > 1 &&
      canvas.getContext("2d").getImageData(width >> 1, height >> 1, 1, 1).data[3] > 0;
  }), { timeout: 10_000 }).toBe(true);
  await check.focus();
  await check.press("Enter");
  await expect(check).toBeFocused();
  expect(pageErrors).toEqual([]);
});
