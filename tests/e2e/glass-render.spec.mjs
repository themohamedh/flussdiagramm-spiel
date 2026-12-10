import { test, expect } from "@playwright/test";

test("the original WebGL layer paints a nonempty frame without breaking the game control", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("./");
  const check = page.getByRole("button", { name: "Prüfen", exact: true });
  await check.evaluate(button => button.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(check).toHaveAttribute("data-glass-ready", "", { timeout: 20_000 });
  await expect.poll(() => check.locator("canvas").evaluate(canvas => {
    const { width, height } = canvas;
    if (width <= 1 || height <= 1) return false;
    const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
    let visible = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] >= 128 && ++visible >= width * height * 0.05) return true;
    }
    return false;
  }), { timeout: 10_000 }).toBe(true);
  const mode = page.getByRole("button", { name: "Lernmodus", exact: true });
  await expect(mode).toHaveAttribute("data-glass-ready", "", { timeout: 20_000 });
  await check.focus();
  await check.press("Enter");
  await expect(check).toBeFocused();
  expect(pageErrors).toEqual([]);
});
