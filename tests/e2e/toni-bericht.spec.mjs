import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.Audio = class { play() { return Promise.resolve(); } };
    window.AudioContext = window.webkitAudioContext = undefined;
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

// Exercise the game's click handlers. A single number removes a placed card.
async function play(page, moves) {
  await page.evaluate(sequence => {
    for (const [field, card] of sequence) {
      if (card) document.querySelector('#cards [data-card-id="c' + card + '"]').click();
      document.querySelector('.slot[data-key="s' + field + '"]').click();
    }
  }, moves);
}
const correct = Array.from({ length: 15 }, (_, i) => [i + 1, i + 1]);

for (const path of ["/", "/Flussdiagramm/"]) {
  test("Echte Kartenversuche, Korrektur und Tastatur " + path, async ({ page }) => {
    const external = [];
    await page.route("https://**", route => {
      external.push(route.request().url());
      return route.abort();
    });
    await page.goto(path);
    const report = page.locator("#toniReport");
    await play(page, [[6, 2]]);
    await page.locator("#checkBtn").click();
    await page.locator("#checkBtn").click();
    await play(page, [[6], [3, 2], [3], [11, 10], [11], ...correct.slice(0, 14)]);
    await expect(report).toBeHidden();
    await expect(report).toBeEmpty();
    await play(page, [[15, 15]]);
    const summary = report.locator("summary");
    await expect(summary).toBeFocused();
    await expect(summary).toContainText("13 von 15 Karten ohne Fehlversuch");
    await page.keyboard.press("Enter");
    await expect(report.locator("li")).toHaveText(["Warnstreiks · 2 Fehlversuche"]);
    await expect(report.getByText("Nach einem Fehlversuch richtig").locator("+ p")).toHaveText("Urabstimmung");
    await expect(report.getByText("In dieser Runde direkt richtig").locator("+ p")).toContainText("Schlichtung");
    await expect(report).toContainText("Worin unterscheidet sich ein kurzer Warnstreik");
    await expect(page.locator("#statWrong")).toHaveText("3");
    await expect(page.locator("#statClicks")).toHaveText("18");
    expect(await report.evaluate(r => r.scrollWidth <= r.clientWidth)).toBe(true);
    await page.keyboard.press("Tab");
    await expect(report.getByRole("link")).toBeFocused();
    await expect(report.getByRole("link")).toHaveAttribute("href", /igmetall/);
    await page.keyboard.press("Tab");
    await expect(page.locator("#finalRestartBtn")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(summary).toBeFocused();
    await page.keyboard.press("Space");
    await expect(report.getByRole("link")).toBeHidden();
    await page.locator("#finalRestartBtn").click();
    await expect(report).toBeEmpty();
    await play(page, correct);
    await expect(summary).toContainText("15 von 15");
    await summary.click();
    await expect(report).toContainText("Zum Vertiefen");
    await expect(report).not.toContainText("Mehrfach falsch");
    await page.keyboard.press("Escape");
    await expect(report).toBeEmpty();
    expect(external).toEqual([]);
  });

  test("Keine Berichtsdaten nach Moduswechsel, Abgabe oder Musterlösung " + path, async ({ page }) => {
    await page.goto(path);
    const report = page.locator("#toniReport");
    await play(page, [[1, 2], [1], ...correct]);
    await expect(report).toContainText("14 von 15");
    await page.keyboard.press("Escape");
    await page.locator("#modeExamBtn").click();
    await play(page, correct.slice(0, 14));
    await page.locator("#checkBtn").click();
    await expect(report).toBeEmpty();
    await play(page, [[15, 15]]);
    await expect(page.locator("#finalOverlay")).toBeHidden();
    await page.locator("#checkBtn").click();
    await expect(page.locator("#finalOverlay")).toBeVisible();
    await expect(report).toBeEmpty();
    await expect(report).toBeHidden();
    await page.keyboard.press("Escape");
    await page.locator("#modeLearnBtn").click();
    await play(page, [[1, 2], [2, 1], ...correct.slice(2)]);
    await page.locator("#solveBtn").click();
    await expect(page.locator("#finalOverlay")).toBeHidden();
    await play(page, [[1], [1, 1]]);
    await expect(report).toBeEmpty();
    await expect(report).toBeHidden();
  });
}

test("Lerndaten löschen lässt eine lückenhafte Runde ohne Bewertung der Karten", async ({ page }) => {
  await page.goto("/");
  await play(page, [[6, 2], [6], [1, 1]]);
  await page.locator("#toniOpenBtn:visible, .t-open-chat:visible").click();
  await page.locator(".t-profile summary").click();
  await page.locator(".t-forget").click();
  await play(page, correct.slice(1));
  const report = page.locator("#toniReport");
  await report.locator("summary").click();
  await expect(report).toContainText("Für diese Runde fehlen Zuordnungen");
  await expect(report.locator("h4, a")).toHaveCount(0);
  await expect(page.locator("#statWrong")).toHaveText("1");
});

test.describe("Offline", () => {
  test.use({ serviceWorkers: "allow" });
  test("Nach Neuladen ohne Netz steht der Bericht lokal bereit", async ({ page, context }) => {
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await context.setOffline(true);
    await page.reload();
    await play(page, [[1, 11], [1], ...correct]);
    await page.locator("#toniReport summary").click();
    await expect(page.locator("#toniReport")).toContainText("Übe als Nächstes · Schlichtung");
  });
});
