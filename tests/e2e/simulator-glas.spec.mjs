import { test, expect } from "@playwright/test";

test("Branchen, Phasen und Lernfeedback mit Touch und Tastatur", async ({ page, isMobile }) => {
  const activate = (locator) => isMobile ? locator.tap() : locator.press("Enter");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await activate(page.getByRole("link", { name: /Tarifverhandlungs-Simulator/ }));
  const industry = page.locator('[data-sector="2"]');
  await activate(industry);
  await expect(industry).toHaveAttribute("aria-pressed", "true");
  await expect(industry).toBeFocused();
  if (!isMobile) await expect(industry).toHaveCSS("outline-style", "solid");
  await page.locator("#modell summary").click();
  const heights = await page.locator("header a, .tabs button, .roles button, summary, footer a")
    .evaluateAll(nodes => nodes.map(el => el.getBoundingClientRect().height));
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);

  await activate(page.locator('[data-role="0"]'));
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 });
  await expect(page.locator("ol li")).toHaveCount(5);
  await expect(page.locator("ol [aria-current]")).toHaveText("Auftakt");
  for (const phase of await page.locator("ol li").all()) await expect(phase).toBeVisible();
  for (const index of [1, 1, 0, 0]) {
    const option = page.locator('[data-index="' + index + '"]');
    await expect(option).toBeDisabled();
    await expect(option).toHaveCSS("border-top-style", "dashed");
    await page.selectOption("#goal", "5");
    await expect(option).toHaveCSS("border-top-style", "solid");
    await activate(option);
  }
  for (const answer of [0, 0, 1]) await activate(page.locator('[data-answer="' + answer + '"]'));
  await expect(page.locator("ol [aria-current]")).toHaveText("Ergebnis");
  await expect(page.locator(".deal .answer.correct")).toHaveCount(2);
  await expect(page.locator(".deal .answer.review b")).toContainText("Noch einmal prüfen");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});

test("Deckende Simulatorflächen und erkennbare Auswahl bei Kontrastvorgaben", async ({ page }) => {
  const session = await page.context().newCDPSession(page);
  await page.goto("/simulator.html");
  for (const [name, value] of [
    ["prefers-reduced-transparency", "reduce"],
    ["prefers-contrast", "more"],
    ["forced-colors", "active"],
  ]) {
    await session.send("Emulation.setEmulatedMedia", { features: [{ name, value }] });
    await expect(page.locator(".hero-copy")).toHaveCSS("backdrop-filter", "none");
    for (const surface of [".intro", ".scenario", ".roles button", "aside", "footer"]) {
      await expect(page.locator(surface).first()).toHaveCSS("background-image", "none");
    }
    const colors = await page.locator(".tabs button").evaluateAll(nodes =>
      nodes.map(el => getComputedStyle(el).backgroundColor));
    expect(colors[0]).not.toBe(colors[1]);
  }
  await page.locator('[data-role="1"]').press("Enter");
  await expect(page.locator(".track div")).toHaveCount(6);
  await expect(page.locator(".track div").first()).toHaveCSS("forced-color-adjust", "none");
  await expect(page.locator("#goal")).toBeVisible();
});
