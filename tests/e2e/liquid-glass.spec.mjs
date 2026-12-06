import { expect, test } from "@playwright/test";

test("Glas-Einstieg bleibt auf kleinen und großen Ansichten bedienbar", async ({ page }) => {
  const jump = page.getByRole("link", { name: "Zum Flussdiagramm" });
  for (const [width, height] of [[375, 667], [820, 1180], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(jump).toBeVisible();
    const glassRadius = width >= 1100 ? "30px" : "22px";
    await expect(page.locator(".hero-copy")).toHaveCSS("border-top-left-radius", glassRadius);
    await expect(page.locator(".view-options")).toHaveCSS("background-image", /linear-gradient/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await jump.click();
    await expect(page).toHaveURL(/#boardViewport$/);
    await expect(page.locator("#boardViewport")).toBeInViewport();
  }
});

test("Glas-Link hat bei reduzierter Bewegung keine Animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const jump = page.getByRole("link", { name: "Zum Flussdiagramm" });
  await expect(jump).toHaveCSS("transition-duration", "0s");
  await expect(jump).toHaveCSS("transform", "none");
});

test("Systemkontrast erhält die erkennbare Auswahl und die Bedienung", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/");
  await expect(page.locator(".hero-copy")).toHaveCSS("background-image", "none");
  await expect(page.locator(".mode-selector .active")).toHaveCSS("border-top-width", "2px");
  await page.locator("#viewMode").selectOption("compact");
  await expect(page.locator("html")).toHaveAttribute("data-game-view", "compact");
});
