import { expect, test } from "@playwright/test";

test("Spielziel und Quellen bleiben in beiden Ausrichtungen lesbar und erreichbar", async ({ page, isMobile }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Hilfe und Quellen" });
  const summary = section.locator("summary");
  await expect(section.locator(".quick-guide li")).toHaveCount(4);
  await expect(section.locator(".source-links a")).toHaveCount(3);
  const sizes = isMobile
    ? [[320, 568], [390, 844], [844, 390], [820, 1180], [1180, 820]]
    : [[600, 900], [1024, 768], [1440, 900]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: width > height ? "dark" : "light" });
    for (const open of [false, true]) {
      if (open) {
        if (isMobile) await summary.tap();
        else await summary.press("Space");
        await expect(section.locator(".teaching-note")).toBeVisible();
      }
      const issues = await section.evaluate(root => {
        const problems = [];
        if (document.documentElement.scrollWidth > innerWidth + 1) problems.push("page");
        for (const el of [root, ...root.querySelectorAll("*")]) {
          if (!el.clientWidth) continue;
          if (el.scrollWidth > el.clientWidth + 1) problems.push(el.className || el.tagName);
          if (el.matches("button, summary, a") && el.getBoundingClientRect().height < 44) {
            problems.push(el.textContent);
          }
        }
        return problems;
      });
      expect(issues, width + "px, open=" + open).toEqual([]);
    }
    await summary.press("Enter");
    await expect(section.locator(".teaching-note")).toBeHidden();
  }
});

test("Begriffe behalten Fokus und Prüfungsgrenze bei Systemkontrast", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/");
  const section = page.locator(".resources");
  const topics = section.getByRole("button");
  await expect(topics).toHaveCount(4);
  await expect(section).toHaveCSS("background-image", "none");
  for (const button of await topics.all()) {
    await expect(button).toHaveCSS("background-image", "none");
    await button.press("Enter");
    await expect(page.locator("#infoPopup")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS("outline-style", "solid");
  }
  await section.locator("summary").press("Space");
  await expect(section.locator(".teaching-note")).toBeVisible();
  await page.locator("#modeExamBtn").click();
  await expect(topics).toHaveCount(0);
  await expect(section.locator(".teaching-note")).toBeHidden();
  await page.locator("#modeLearnBtn").click();
  await expect(topics).toHaveCount(4);
});
