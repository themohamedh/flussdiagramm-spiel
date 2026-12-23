import { expect, test } from "@playwright/test";

test("Kompakte Spielansicht im breiten Fenster lässt Platz für Tonis Text und Chat", async ({ page, isMobile }) => {
  await page.setViewportSize({ width: 1348, height: 900 });
  await page.goto("/");
  await page.locator("#viewMode").selectOption("compact");
  const dock = page.locator("#toniDock");
  const chat = dock.locator(".t-open-chat");
  const activate = button => isMobile ? button.tap() : button.press("Enter");
  const checkText = async () => {
    const intro = dock.locator(".t-intro");
    const title = await intro.locator("h2").boundingBox();
    const tools = await dock.locator(".tarif-toni__tools").boundingBox();
    expect(title.width).toBeGreaterThan(220);
    expect(tools.y).toBeGreaterThanOrEqual(title.y + title.height);
    expect(await intro.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  };
  await checkText();
  await activate(chat);
  await expect(dock.locator("input")).toBeFocused();
  await checkText();
  await page.keyboard.press("Escape");
  await activate(dock.locator('[data-toni-action="minimize"]'));
  await expect(chat).toBeHidden();
  expect((await dock.boundingBox()).width).toBeLessThan(100);
  await activate(dock.locator(".tarif-toni__character"));
  await checkText();
  await page.locator("#viewMode").selectOption("tablet");
  await expect(page.locator("html")).toHaveAttribute("data-game-view", "tablet");
  expect(await dock.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});

test("Steuerung und Lerninfo reagieren auf Kontrast und reduzierte Transparenz", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  const picker = page.locator("#viewMode");
  await picker.selectOption("compact");
  expect((await picker.boundingBox()).width).toBeGreaterThanOrEqual(190);
  const session = await page.context().newCDPSession(page);
  for (const [name, value] of [
    ["prefers-reduced-transparency", "reduce"], ["prefers-contrast", "more"], ["forced-colors", "active"]
  ]) {
    await session.send("Emulation.setEmulatedMedia", { features: [{ name, value }] });
    expect(await page.evaluate(q => matchMedia(q).matches, '(' + name + ':' + value + ')')).toBe(true);
    await page.locator("#modeExamBtn").press("Space");
    await expect(page.locator("#modeExamBtn")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#solveBtn")).toBeDisabled();
    await page.locator("#modeLearnBtn").press("Enter");
    const topic = page.locator(".topics button").first();
    await topic.press("Enter");
    await expect(page.locator("#closeInfoBtn")).toBeFocused();
    for (const selector of [".hero-copy", ".gamebar", ".mode-option.active", ".response", ".extras",
      "#checkBtn", "#solveBtn", "#soundToggle", "#viewMode", ".info-card", "#closeInfoBtn", ".page-footer"]) {
      await expect(page.locator(selector)).toHaveCSS("background-image", "none");
    }
    await page.keyboard.press("Escape");
    await expect(topic).toBeFocused();
  }
});
