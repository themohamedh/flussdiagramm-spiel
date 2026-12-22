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

test("Das Diagramm steht über den Karten und braucht keinen eigenen Scrollbereich", async ({ page }) => {
  await page.goto("/");
  for (const [width, height] of [
    [320, 568], [375, 667], [390, 844], [402, 874], [430, 932], [440, 956], [600, 900],
    [744, 1133], [768, 1024], [820, 1180], [834, 1194], [1024, 1366], [1180, 820], [1440, 900], [1920, 1040]
  ]) {
    await page.setViewportSize({ width, height });
    await page.getByRole("link", { name: "Zum Flussdiagramm", exact: true }).click();
    const layout = await page.evaluate(() => {
      const board = document.querySelector("#boardViewport");
      const deck = document.querySelector("#cards");
      const box = board.getBoundingClientRect();
      const nodes = [...document.querySelectorAll("#board .slot")];
      return {
        stacked: deck.getBoundingClientRect().top > box.bottom,
        wide: box.width / innerWidth,
        visible: nodes.filter(el => {
          const rect = el.getBoundingClientRect();
          return rect.top >= 0 && rect.bottom <= innerHeight;
        }).length,
        overflow: [document.documentElement, board, deck, ...nodes].filter(el =>
          el.scrollWidth > el.clientWidth + 1 || (el !== document.documentElement && el.scrollHeight > el.clientHeight + 1)
        ).map(el => el.dataset.key || el.id || el.tagName)
      };
    });
    expect(layout.stacked, String(width)).toBe(true);
    expect(layout.overflow, String(width)).toEqual([]);
    if (width >= 820) expect(layout.visible, String(width)).toBe(15);
    if (width >= 1440) expect(layout.wide).toBeGreaterThan(.9);
    await expect(page.locator("#flowSvg .connector[d]")).toHaveCount(17);
  }
});

test("Sprunglinks und Tab führen im Prüfungsmodus ohne Lösungshinweis durch beide Bereiche", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#modeExamBtn").click();
  await page.getByRole("link", { name: "Zum Flussdiagramm", exact: true }).click();
  await expect(page.locator(".board-key")).toBeHidden();
  const jump = page.getByRole("link", { name: "Zu den Wortkarten" });
  await jump.press("Enter");
  await expect(page.locator("#cardsTitle")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Zum Diagramm", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#boardViewport")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(slot(page)).toBeFocused();
  await page.locator('[data-card-id="c14"]').press("Space");
  await expect(slot(page)).toBeFocused();
  await expect(page.locator(".is-focus-target, .is-focus-card")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(page.locator('[data-key="s2"]')).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-card-id="c14"]')).toBeInViewport();
});

test("Ein gewähltes Prüfungsfeld bleibt bei Drehung und Split View sichtbar", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#modeExamBtn").click();
  await page.getByRole("link", { name: "Zum Flussdiagramm", exact: true }).click();
  await page.getByRole("link", { name: "Zu den Wortkarten" }).click();
  const source = page.locator('[data-card-id="c14"]');
  if (isMobile) await source.tap();
  else await source.press("Space");
  for (const [width, height] of [
    [844, 390], [390, 844], [744, 1133], [1133, 744], [507, 1024], [820, 1180], [390, 640]
  ]) {
    await page.setViewportSize({ width, height });
    await expect(slot(page)).toBeFocused();
    await expect(slot(page)).toBeInViewport({ ratio: 1 });
    await expect(source).toHaveAttribute("aria-pressed", "true");
    const margins = await page.locator(".app").evaluate(el => {
      const box = el.getBoundingClientRect();
      return [box.left, document.documentElement.clientWidth - box.right];
    });
    expect(Math.abs(margins[0] - margins[1])).toBeLessThan(1);
  }
  await expect(page.locator(".is-focus-target, .is-focus-card")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(page.locator('[data-key="s2"]')).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(source).toBeFocused();
});
