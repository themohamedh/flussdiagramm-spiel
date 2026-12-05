import { expect, test } from "@playwright/test";

const view = (page) => page.locator("html");
const picker = (page) => page.getByLabel("Spielansicht");
const slot = (page) => page.locator('.slot[data-key="s1"]');

async function expectLayout(page, mode, columns) {
  await expect(view(page)).toHaveAttribute("data-game-view", mode);
  const widths = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
    diagram: document.querySelector("#boardViewport").getBoundingClientRect().width,
    columns: getComputedStyle(document.getElementById("cards")).gridTemplateColumns.split(" ").length
  }));
  expect(widths.page).toBeLessThanOrEqual(widths.viewport + 1);
  expect(widths.diagram).toBeLessThanOrEqual(widths.viewport);
  expect(widths.columns).toBe(columns);
}

test("Automatische Ansichten passen zu iPhone, iPad hoch und quer sowie Desktop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(picker(page)).toHaveValue("auto");
  const coarse = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
  for (const [width, height, mode, columns] of [
    [320, 568, "compact", 1],
    [390, 844, "compact", 2],
    [768, 1024, "tablet", 3],
    [1024, 768, "tablet", 3],
    [1024, 1366, "tablet", 3],
    [1366, 1024, coarse ? "tablet" : "desktop", coarse ? 3 : 4],
    [1280, 800, coarse ? "tablet" : "desktop", coarse ? 3 : 4]
  ]) {
    await page.setViewportSize({ width, height });
    await expectLayout(page, mode, columns);
  }
  if (coarse) {
    await page.setViewportSize({ width: 844, height: 390 });
    await expectLayout(page, "compact", 2);
    const art = await page.locator(".hero-art").boundingBox();
    const copy = await page.locator(".hero-copy").boundingBox();
    expect(art.x + art.width).toBeLessThanOrEqual(copy.x + 1);
  }
});

test("Manuelle Auswahl bleibt gespeichert und zerstört keinen laufenden Spielstand", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.locator('#cards .card[data-card-id="c1"]').click();
  await slot(page).click();
  await expect(slot(page)).toHaveAccessibleName("Schritt 1: Kündigung TV");
  await picker(page).focus();
  await expect(picker(page)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(picker(page)).toHaveValue("compact");
  await expectLayout(page, "compact", 2);
  await expect(slot(page)).toHaveAccessibleName("Schritt 1: Kündigung TV");
  await picker(page).selectOption("tablet");
  await expectLayout(page, "tablet", 3);
  await page.setViewportSize({ width: 390, height: 844 });
  await expectLayout(page, "compact", 2);
  await expect(picker(page)).toHaveValue("tablet");
  await expect(slot(page)).toHaveAccessibleName("Schritt 1: Kündigung TV");
  await page.reload();
  await expect(picker(page)).toHaveValue("tablet");
  await page.setViewportSize({ width: 1280, height: 800 });
  await expectLayout(page, "tablet", 3);
  await picker(page).selectOption("desktop");
  await expectLayout(page, "desktop", 4);
  await picker(page).selectOption("auto");
  const coarse = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
  await expectLayout(page, coarse ? "tablet" : "desktop", coarse ? 3 : 4);
  await page.reload();
  await expect(picker(page)).toHaveValue("auto");
});

test("Ein fokussiertes Feld bleibt beim Drehen vollständig im Diagrammausschnitt", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  await page.locator('[data-card-id="c1"]').press("Enter");
  await page.keyboard.press("Enter");
  await expect(slot(page)).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => slot(page).evaluate((field) => {
    const board = document.querySelector("#boardViewport").getBoundingClientRect();
    const rect = field.getBoundingClientRect();
    return rect.left >= board.left && rect.right <= board.right;
  })).toBe(true);
  await expect(slot(page)).toHaveAccessibleName("Schritt 1: Kündigung TV");
});

test.describe("Offline-Spielansicht", () => {
  test.use({ serviceWorkers: "allow" });

  test("Eine gespeicherte Ansicht bleibt offline spielbar", async ({ page, context }) => {
    await page.goto("/");
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await picker(page).selectOption("compact");
    await context.setOffline(true);
    await page.reload();
    await expect(picker(page)).toHaveValue("compact");
    await page.locator('[data-card-id="c1"]').press("Enter");
    await page.keyboard.press("Enter");
    await expect(page.locator("#progress")).toHaveText("1 / 15 richtig");
    await picker(page).selectOption("auto");
    await page.reload();
    await expect(picker(page)).toHaveValue("auto");
  });
});
