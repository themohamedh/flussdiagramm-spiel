import { expect, test } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryDirectoryName = path.basename(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."));

const slotSelector = (key) => `.slot[data-key="${key}"]`;
const cardSelector = (id) => `#cards .card[data-card-id="${id}"]:not(.used)`;
const learningButtonSelector = (key) => `.slot-learning-btn[data-slot-key="${key}"]`;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = async () => {};
    window.AudioContext = window.webkitAudioContext = undefined;
  });
});

function activate(locator) {
  return test.info().project.use.hasTouch ? locator.tap() : locator.click();
}

async function gotoFresh(page, name) {
  const consoleProblems = [];
  const pageErrors = [];

  page.on("console", (message) => {
    if (message.type() === "error") consoleProblems.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`/?e2e=${encodeURIComponent(name)}-${Date.now()}`);
  await expect(page).toHaveTitle(/Flussdiagramm-Spiel/);
  return { consoleProblems, pageErrors };
}

async function expectCleanRuntime(runtime) {
  expect(runtime.consoleProblems, "Browser console errors").toEqual([]);
  expect(runtime.pageErrors, "Unhandled page errors").toEqual([]);
}

async function placeCard(page, cardId, slotKey) {
  await activate(page.locator(cardSelector(cardId)));
  await activate(page.locator(slotSelector(slotKey)));
}

async function fillCorrectSolution(page) {
  for (let index = 1; index <= 15; index += 1) {
    await placeCard(page, `c${index}`, `s${index}`);
  }
}

async function countClasses(page) {
  return page.evaluate(() => ({
    correct: document.querySelectorAll(".slot.correct").length,
    wrong: document.querySelectorAll(".slot.wrong").length
  }));
}

async function visibleLearningButtons(page) {
  return page.evaluate(() => [...document.querySelectorAll(".slot-learning-btn")].filter((button) => !button.hidden).length);
}

test("Startzustand lädt vollständig und ohne Konsolenfehler", async ({ page }, testInfo) => {
  const runtime = await gotoFresh(page, "start");

  await expect(page.locator(".card")).toHaveCount(15);
  await expect(page.locator(".slot")).toHaveCount(15);
  await expect(page.locator("#progress")).toHaveText("0 / 15 richtig");
  await expect(page.locator("#solveBtn")).toBeDisabled();
  if (testInfo.project.name === "mobile-chromium") {
    await expect(page.locator(".tarif-toni")).toBeHidden();
    await expect(page.locator("#toniOpenBtn")).toBeVisible();
  } else {
    await expect(page.locator(".tarif-toni")).toBeVisible();
  }

  await expectCleanRuntime(runtime);
});

test("Lernmodus markiert falsche und korrigierte Zuordnung korrekt", async ({ page }) => {
  const runtime = await gotoFresh(page, "learn-correct-wrong");

  await placeCard(page, "c2", "s1");
  await expect(page.locator(slotSelector("s1"))).toHaveText("Warnstreiks");
  await expect(page.locator(slotSelector("s1"))).toHaveClass(/wrong/);
  await expect(page.locator("#feedback")).toContainText("Nicht korrekt");

  await placeCard(page, "c1", "s1");
  await expect(page.locator(slotSelector("s1"))).toHaveText("Kündigung TV");
  await expect(page.locator(slotSelector("s1"))).toHaveClass(/correct/);
  await expect(page.locator("#progress")).toHaveText("1 / 15 richtig");
  await expect(page.locator(cardSelector("c2"))).not.toHaveClass(/used/);
  await expect(page.locator(learningButtonSelector("s1"))).toBeVisible();

  await activate(page.locator(learningButtonSelector("s1")));
  await expect(page.locator("#infoPopup")).toHaveClass(/open/);
  await expect(page.locator("#infoTitle")).toHaveText("Kündigung TV");
  await expect(page.locator("#infoText .learning-detail-section")).toHaveCount(4);
  await activate(page.locator("#closeInfoBtn"));
  await expect(page.locator("#infoPopup")).not.toHaveClass(/open/);

  await expectCleanRuntime(runtime);
});

test("Lernmodus erklärt den konkreten Fehler mit Quelle und räumt den Hinweis wieder auf", async ({ page }) => {
  const runtime = await gotoFresh(page, "sourced-feedback");
  await placeCard(page, "c2", "s3");
  const feedback = page.locator("#feedback");
  await expect(feedback).toContainText("Ein Warnstreik ist kein Verhandlungstermin");
  await expect(feedback.getByRole("link", { name: "bpb: Was ist ein Streik?" }))
    .toHaveAttribute("href", /bpb\.de.*faq-was-ist-ein-streik/);

  await placeCard(page, "c3", "s3");
  await expect(feedback.getByRole("link")).toHaveCount(0);

  await placeCard(page, "c2", "s4");
  await expect(feedback).toContainText("Keine Einigung bedeutet nicht automatisch");
  await expect(feedback.getByRole("link", { name: /Bundesarbeitsgericht/ })).toBeVisible();

  await expectCleanRuntime(runtime);
});

test("Prüfungsmodus wertet vollständige richtige Lösung erst nach Prüfen aus", async ({ page }) => {
  const runtime = await gotoFresh(page, "exam-success");

  await page.locator('[data-mode="exam"]').click();
  await fillCorrectSolution(page);

  await expect(page.locator("#progress")).toHaveText("15 / 15 belegt");
  await expect(page.locator("#solveBtn")).toBeEnabled();
  await expect.poll(() => countClasses(page)).toEqual({ correct: 0, wrong: 0 });

  await page.locator("#checkBtn").click();
  await expect(page.locator("#finalOverlay")).toHaveClass(/open/);
  await expect(page.locator("#finalStats")).toContainText("Trefferquote: 100%");
  await expect.poll(() => countClasses(page)).toEqual({ correct: 15, wrong: 0 });
  await expect.poll(() => visibleLearningButtons(page)).toBe(15);

  await page.keyboard.press("Escape");
  await expect(page.locator("#finalOverlay")).not.toHaveClass(/open/);
  await page.locator(slotSelector("s1")).click();
  await expect(page.locator("#progress")).toHaveText("14 / 15 belegt");
  await expect.poll(() => countClasses(page)).toEqual({ correct: 0, wrong: 0 });

  await expectCleanRuntime(runtime);
});

test("Prüfungsmodus markiert vollständige falsche Lösung ohne Erfolgs-Overlay", async ({ page }) => {
  const runtime = await gotoFresh(page, "exam-failure");

  await activate(page.locator('[data-mode="exam"]'));
  await placeCard(page, "c2", "s1");
  await placeCard(page, "c1", "s2");
  await activate(page.locator("#checkBtn"));
  await expect(page.locator("#feedback .placement-explanations")).toHaveCount(0);
  for (let index = 3; index <= 15; index += 1) {
    await placeCard(page, `c${index}`, `s${index}`);
  }

  await expect(page.locator("#progress")).toHaveText("15 / 15 belegt");
  await expect.poll(() => countClasses(page)).toEqual({ correct: 0, wrong: 0 });

  await expect(page.locator("#feedback .placement-explanations")).toHaveCount(0);
  await activate(page.locator("#checkBtn"));
  await expect(page.locator("#finalOverlay")).not.toHaveClass(/open/);
  await expect(page.locator("#status")).toContainText("13 von 15 korrekt");
  await expect(page.locator("#feedback")).toContainText("13 richtige und 2 falsche");
  const explanations = page.locator("#feedback details");
  await expect(explanations.locator("summary")).toBeVisible();
  await activate(explanations.locator("summary"));
  await expect(explanations.getByRole("listitem")).toHaveCount(2);
  await expect(explanations.getByRole("link")).toHaveCount(2);
  await expect.poll(() => countClasses(page)).toEqual({ correct: 13, wrong: 2 });
  await expect(page.locator("#tryAgainLayer")).toHaveClass(/active/);

  await expectCleanRuntime(runtime);
});

test("Prüfung mit 0 von 15 Treffern bleibt ohne Erfolgsdialog", async ({ page }) => {
  const runtime = await gotoFresh(page, "exam-zero");
  await activate(page.locator("#modeExamBtn"));
  for (let i = 1; i <= 15; i++) await placeCard(page, `c${i % 15 + 1}`, `s${i}`);
  await expect(page.locator("#progress")).toHaveText("15 / 15 belegt");
  expect(await countClasses(page)).toEqual({ correct: 0, wrong: 0 });
  await activate(page.locator("#checkBtn"));
  await expect(page.locator("#status")).toContainText("0 von 15 korrekt");
  expect(await countClasses(page)).toEqual({ correct: 0, wrong: 15 });
  await expect(page.locator("#finalOverlay")).toBeHidden();
  await expectCleanRuntime(runtime);
});

test("Lösung anzeigen ersetzt vollständig mit Musterlösung und öffnet kein Erfolgs-Overlay", async ({ page }) => {
  const runtime = await gotoFresh(page, "solve-all");

  await activate(page.locator('[data-mode="exam"]'));
  await placeCard(page, "c2", "s1");
  await placeCard(page, "c1", "s2");
  for (let index = 3; index <= 15; index += 1) {
    await placeCard(page, `c${index}`, `s${index}`);
  }

  await activate(page.locator("#solveBtn"));
  await expect(page.locator("#finalOverlay")).not.toHaveClass(/open/);
  await expect(page.locator("#status")).toHaveText("Lösung wird angezeigt.");
  await expect.poll(() => countClasses(page)).toEqual({ correct: 15, wrong: 0 });
  await expect.poll(() => visibleLearningButtons(page)).toBe(15);

  await expectCleanRuntime(runtime);
});

test("mode-isolation: Moduswechsel beginnt mit einem vollständig frischen Versuch", async ({ page }) => {
  const runtime = await gotoFresh(page, "mode-isolation");

  await activate(page.locator('[data-mode="exam"]'));
  await fillCorrectSolution(page);
  await expect(page.locator("#progress")).toHaveText("15 / 15 belegt");

  await activate(page.locator('[data-mode="learn"]'));
  await expect(page.locator("#progress")).toHaveText("0 / 15 richtig");
  await expect(page.locator(".slot.empty")).toHaveCount(15);
  await expect(page.locator(".card.used")).toHaveCount(0);
  await expect(page.locator("#finalOverlay")).not.toHaveClass(/open/);

  await activate(page.locator('[data-mode="exam"]'));
  await expect(page.locator("#progress")).toHaveText("0 / 15 belegt");
  await expect(page.locator(".slot.empty")).toHaveCount(15);

  await expectCleanRuntime(runtime);
});

test("toni-preferences: Ausblenden und Minimieren bleiben nach Neuladen erhalten", async ({ page }) => {
  const runtime = await gotoFresh(page, "toni-preferences");
  const toni = page.locator(".tarif-toni");
  const restore = page.locator(".tarif-toni__restore");

  async function showTools() {
    if (test.info().project.use.hasTouch) await page.locator("#toniOpenBtn").tap();
    else await toni.hover();
  }

  await showTools();
  await activate(page.getByRole("button", { name: "Tarif Toni ausblenden" }));
  await expect(toni).toBeHidden();
  await page.reload();
  await expect(toni).toBeHidden();
  await expect(restore).toBeVisible();
  await expect(page.locator("#toniToggle")).toHaveAttribute("aria-pressed", "false");

  await activate(restore);
  await showTools();
  await activate(page.getByRole("button", { name: "Tarif Toni minimieren" }));
  await expect(toni).toHaveClass(/is-minimized/);
  await page.reload();
  await expect(toni).toHaveClass(/is-minimized/);
  await expect(toni).toBeVisible();
  await expect(restore).toBeHidden();
  await expect(page.locator("#toniToggle")).toHaveAttribute("aria-pressed", "true");

  await expectCleanRuntime(runtime);
});

test("toni-local-mode: Prüfungsmodus sperrt Fragen und Verweise", async ({ page }) => {
  const runtime = await gotoFresh(page, "toni-local-mode");
  await page.locator("#modeExamBtn").click();
  await page.locator("#toniOpenBtn:visible, .t-open-chat:visible").click();
  await expect(page.locator(".tarif-toni__input")).toBeHidden();
  await expect(page.locator(".tarif-toni__answer")).toContainText("Prüfungsmodus");
  await expect(page.locator("#toniDock a, .simulator-link:visible")).toHaveCount(0);
  await page.locator("#modeLearnBtn").click();
  await page.locator(".tarif-toni__input").fill("Was ist ein Warnstreik?");
  await page.locator(".tarif-toni__input").press("Enter");
  await expect(page.locator(".tarif-toni__answer")).toContainText("kurze Arbeitsniederlegung");
  await expect(page.locator(".tarif-toni__source a").first()).toContainText("IG Metall");
  await expectCleanRuntime(runtime);
});

test("path-boundary: Lokaler Testserver blockiert dekodierte Pfade in gleichnamige Nachbarordner", async ({ request }) => {
  const siblingName = `${repositoryDirectoryName}-escape`;
  const response = await request.get(`/%2e%2e%2f${encodeURIComponent(siblingName)}%2fpackage.json`);

  expect(response.status()).toBe(403);
});

test("Mobile Startansicht bleibt ohne horizontales Overflow und Toni verdeckt den Hero nicht", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chromium", "Mobile Layout wird nur im mobilen Projekt geprüft.");
  const runtime = await gotoFresh(page, "mobile-layout");

  await page.waitForTimeout(1_000);
  const layout = await page.evaluate(() => {
    const documentElement = document.documentElement;
    const toniRect = document.querySelector(".tarif-toni").getBoundingClientRect();
    const heroRect = document.querySelector(".hero-panel").getBoundingClientRect();
    const overlapsHero = !(toniRect.right + 4 < heroRect.left
      || toniRect.left - 4 > heroRect.right
      || toniRect.bottom + 4 < heroRect.top
      || toniRect.top - 4 > heroRect.bottom);

    return {
      bubbleOpen: document.querySelector(".tarif-toni__bubble").classList.contains("open"),
      clientWidth: documentElement.clientWidth,
      overlapsHero,
      scrollWidth: documentElement.scrollWidth
    };
  });

  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth + 2);
  expect(layout.overlapsHero).toBe(false);
  expect(layout.bubbleOpen).toBe(false);

  await expectCleanRuntime(runtime);
});

for (const viewport of [
  { width: 320, height: 568 }, { width: 375, height: 667 },
  { width: 390, height: 844 }, { width: 414, height: 896 },
  { width: 1280, height: 720 }
]) {
  test(`modal-focus: Lerninfo bei ${viewport.width} × ${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const runtime = await gotoFresh(page, `modal-focus-${viewport.width}`);
    const opener = page.locator('.info-btn').first();
    await opener.focus();
    await opener.press('Enter');
    const close = page.locator('#closeInfoBtn');
    await expect(close).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(close).toBeFocused();
    await page.locator('#resetBtn').evaluate((button) => button.focus());
    await expect(close).toBeFocused();
    expect(await page.locator('#resetBtn').evaluate((button) => Boolean(button.closest('[inert]')))).toBe(true);
    expect(await page.locator('.tarif-toni').evaluate((toni) => toni.inert)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator('#infoPopup')).not.toHaveClass(/open/);
    await expect(opener).toBeFocused();
    expect(await page.locator('[inert]').count()).toBe(0);
    await opener.press('Enter');
    await close.click();
    await expect(opener).toBeFocused();
    await expectCleanRuntime(runtime);
  });
}

test('modal-focus: Erfolgsdialog begrenzt Fokus und gibt ihn nach Escape zurück', async ({ page }) => {
  const runtime = await gotoFresh(page, 'modal-focus-completion');
  await activate(page.locator('[data-mode="exam"]'));
  await fillCorrectSolution(page);
  const check = page.locator('#checkBtn');
  await check.focus();
  await check.press('Enter');
  const restart = page.locator('#finalRestartBtn');
  await expect(restart).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(restart).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(restart).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(check).toBeFocused();
  expect(await page.locator('[inert]').count()).toBe(0);
  await activate(page.locator('#resetBtn'));
  await fillCorrectSolution(page);
  await check.focus();
  await check.press('Enter');
  await activate(restart);
  await expect(page.locator('.slot.empty')).toHaveCount(15);
  await expect(check).toBeFocused();
  expect(await page.locator('[inert]').count()).toBe(0);
  await expectCleanRuntime(runtime);
});

test("Kartenwahl führt zum sichtbaren Feld und hält dessen Namen aktuell", async ({ page, isMobile }) => {
  await page.goto("/");
  const first = page.locator(slotSelector("s1"));
  const viewport = await page.locator("#boardViewport").boundingBox();
  const field = await first.boundingBox();
  expect(field.x).toBeGreaterThanOrEqual(viewport.x);
  expect(field.x + field.width).toBeLessThanOrEqual(viewport.x + viewport.width);

  for (const [id, label] of [["c2", "Warnstreiks"], ["c1", "Kündigung TV"]]) {
    const card = page.locator(cardSelector(id));
    if (isMobile) await card.tap();
    else await card.press("Space");
    const target = page.locator(slotSelector(id === "c2" ? "s1" : "s2"));
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    if (isMobile) {
      await first.tap();
    } else {
      if (id === "c1") await page.keyboard.press("Shift+Tab");
      await expect(first).toBeFocused();
      await page.keyboard.press("Enter");
    }
    await expect(first).toHaveAccessibleName(`Schritt 1: ${label}`);
  }
  await expect(page.locator("#progress")).toHaveText("1 / 15 richtig");
  await first.press("Space");
  await expect(first).toHaveAccessibleName("Leeres Feld Schritt 1");
  await expect(page.locator(cardSelector("c1"))).toBeEnabled();
});

for (const [width, height, phoneWidth, phoneHeight] of [[1280, 720, 375, 667], [1440, 900, 667, 375]]) {
  test(`Tastaturwahl hält das zweite Zielfeld sichtbar (Desktop ${width} × ${height}, Mobil ${phoneWidth} × ${phoneHeight})`, async ({ page, isMobile }) => {
    // A paired keyboard uses the same shortcuts on the compact board.
    await page.setViewportSize(isMobile ? { width: phoneWidth, height: phoneHeight } : { width, height });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await page.locator(cardSelector("c2")).press("Space");
    await expect(page.locator(slotSelector("s1"))).toBeFocused();
    await page.keyboard.press("Enter");
    await page.locator(cardSelector("c1")).press("Space");
    const target = page.locator(slotSelector("s2"));
    await expect(target).toBeFocused();
    // Check after any competing native scroll animation would have finished.
    await page.evaluate(() => new Promise((resolve) => {
      const start = performance.now();
      function afterScrollWindow(now) {
        if (now - start >= 700) resolve();
        else requestAnimationFrame(afterScrollWindow);
      }
      requestAnimationFrame(afterScrollWindow);
    }));
    await expect(target).toBeInViewport();
    await expect(target).toBeFocused();
  });
}

test("Einstieg zeigt die Tarifillustration mit sichtbarer Bildfläche", async ({ page, isMobile }) => {
  await page.goto("/");
  const hero = page.getByRole("region", { name: "Tarifrunde verstehen" });
  const illustration = isMobile ? hero.locator(".hero-art") : hero;
  await expect(illustration).toBeInViewport();
  await expect(illustration).toHaveCSS("background-image", /streik-arbeitsrecht\.jpg/);
  expect((await illustration.boundingBox()).height).toBeGreaterThan(150);
  await expect(hero.locator("h1")).toBeInViewport();
});
