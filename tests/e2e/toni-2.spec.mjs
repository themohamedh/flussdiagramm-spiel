import { test, expect } from "@playwright/test";

const input = ".tarif-toni__input";
const answer = ".tarif-toni__answer";
const key = "tarif-toni-learning";
async function open(page) {
  await page.locator("#toniOpenBtn").click();
  await expect(page.locator(input)).toBeFocused();
}
async function ask(page, text) {
  await page.fill(input, text);
  await page.press(input, "Enter");
}

test("Toni erkennt die letzte Verwechslung, wechselt die Perspektive und vergisst auf Wunsch", async ({ page }) => {
  await page.goto("/");
  await page.click('[data-card-id="c2"]');
  await page.click('.slot[data-key="s3"]');
  await open(page);
  await ask(page, "Warum ist das falsch?");
  await expect(page.locator(answer)).toContainText("Warnstreiks");
  await expect(page.locator(answer)).toContainText("Schritt 3");
  await ask(page, "Kannst du mir das einfacher erklären?");
  await expect(page.locator(answer)).toContainText("Tarifautonomie");
  await ask(page, "Beispiel");
  await expect(page.locator(answer)).toContainText("sieben Prozent");
  await expect(page.locator(".toni-question")).toHaveCount(3);
  await page.click("#toniKnown");
  await page.click("#toniSettings");
  await expect(page.locator("#toniStats")).toContainText("verstanden");
  await page.selectOption("#toniDepth", "Hintergrund");
  await page.click("#toniClear");
  await expect(page.locator(".toni-question")).toHaveCount(0);
  await page.reload();
  await open(page);
  await page.click("#toniSettings");
  await expect(page.locator("#toniDepth")).toHaveValue("Hintergrund");
  await expect(page.locator("#toniStats")).toContainText("1 Fehler");
  await page.click("#toniReset");
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test("Nur Themenvorlagen verlassen den Browser, der Cache endet an der Prüfungsgrenze", async ({ page }) => {
  const calls = [];
  await page.route("**/api/tarif-toni-chat", route => {
    calls.push(route.request().postDataJSON());
    return route.fulfill({ json: { kind: "ai", reply: "Denkfrage zum Warnstreik" } });
  });
  await page.goto("/");
  await open(page);
  await ask(page, "Was ist ein Warnstreik? privat@example.com");
  expect(calls).toHaveLength(0);
  await page.click("#toniAI");
  await expect(page.locator(answer)).toHaveText("Denkfrage zum Warnstreik");
  await page.click("#toniAI");
  expect(calls).toEqual([{ mode: "learn", message: "Erkläre Warnstreik mit einer Denkfrage." }]);
  await page.fill(input, "Alttext");
  await page.evaluate(() => document.getElementById("modeExamBtn").click());
  await expect(page.locator(input)).toHaveValue("");
  await expect(page.locator("#toniStream")).not.toContainText("Warnstreik");
  await expect(page.locator("#toniSettings")).toBeHidden();
  await expect(page.locator("#toniAI")).toBeHidden();
  await expect(page.locator(".more-info")).toBeHidden();
  await ask(page, "Was ist ein Warnstreik?");
  await expect(page.locator(answer)).toContainText("KI aus");
  await page.evaluate(() => document.getElementById("modeLearnBtn").click());
  await ask(page, "Warnstreik");
  await page.click("#toniAI");
  await expect.poll(() => calls.length).toBe(2);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("privat@");
});

test("Sprachdienste starten nur per Taste, Abbruch entwertet späte Ergebnisse", async ({ page }) => {
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      start() { window.rec = this; }
      abort() { window.stopped = true; }
    };
    Object.defineProperty(window, "speechSynthesis", { value: {
      getVoices: () => [{name:"DE",lang:"de-DE",voiceURI:"de"},{name:"US",lang:"en-US"}],
      speak: u => window.rate = u.rate, cancel: () => window.cancelled = true
    } });
    window.SpeechSynthesisUtterance = class {};
  });
  await page.goto("/");
  await open(page);
  await page.click("#toniSettings");
  await page.check("#toniVoice");
  await expect(page.locator("#toniVoices option")).toHaveCount(2);
  await page.locator("#toniSpeed").press("ArrowRight");
  await page.click("#toniSettings");
  expect(await page.evaluate(() => !!window.rec)).toBe(false);
  await page.click("#toniRead");
  await expect(page.locator(".tarif-toni")).toHaveAttribute("data-state","speaking");
  expect(await page.evaluate(() => window.rate)).toBe(1.1);
  await page.click("#toniMic");
  await expect(page.locator(".tarif-toni")).toHaveAttribute("data-state","listening");
  await page.evaluate(() => {
    document.getElementById("modeExamBtn").click();
    window.rec.onresult({ results: [[{ transcript: "Streik" }]] });
  });
  expect(await page.evaluate(() => window.stopped && window.cancelled)).toBe(true);
  await expect(page.locator(input)).toHaveValue("");
  await expect(page.locator("#toniMic")).toBeHidden();
});

test("Tastatur, Kollisionsschutz und begrenzter Verlauf ohne Sprach-APIs", async ({ page }) => {
  await page.addInitScript(() => {
    window.SpeechRecognition = window.webkitSpeechRecognition = undefined;
    Object.defineProperty(window, "speechSynthesis", { value: undefined });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const dock = await page.locator(".tarif-toni").boundingBox();
  if (dock) expect(dock.y + dock.height).toBeLessThanOrEqual((await page.locator("#cards").boundingBox()).y);
  await open(page);
  expect((await page.locator(input).boundingBox()).width).toBeGreaterThan(145);
  await page.click("#toniSettings");
  await expect(page.locator("#toniVoice")).toBeDisabled();
  await page.keyboard.press("Escape");
  await page.evaluate(() => {
    const el = document.querySelector(".tarif-toni__input");
    for (let i=0; i<40; i++) { el.value = "Was ist ein Streik?"; el.form.requestSubmit(); }
  });
  await expect(page.locator("#toniStream > div")).toHaveCount(25);
  await expect(page.locator(answer)).toContainText(/Streik|Streikteilnahme|Arbeit/);
  await page.keyboard.press("Escape");
  await expect(page.locator("#toniOpenBtn")).toBeFocused();
});

test("Migration, wechselnde Hilfen und Abklingzeit", async ({ page }) => {
  await page.addInitScript(k => localStorage.setItem(k, JSON.stringify({ version:1, topics:{s3:{wrong:2}, unknown:{wrong:3}} })), key);
  await page.goto("/");
  const result = await page.evaluate(k => {
    const data = JSON.parse(localStorage.getItem(k));
    const signal = type => window.dispatchEvent(new CustomEvent("tarif-toni:context", {detail:{mode:"learn",type,key:"s3",cardId:"c2",score:1,total:15}}));
    signal("wrong");
    const first = document.querySelector(".toni-nudge").textContent;
    const a = window.ToniLearning.answer("Warum falsch?").text;
    signal("wrong");
    const b = window.ToniLearning.answer("Warum falsch?").text;
    signal("correct");
    return { data, first, a, b, last:document.querySelector(".toni-nudge").textContent };
  },key);
  expect(result.data.version).toBe(2);
  expect(result.data.topics.unknown).toBeUndefined();
  expect(result.a).not.toBe(result.b);
  expect(result.first).toContain("Praxisbeispiel");
  expect(result.last).toBe(result.first);
});

test.describe("Offline", () => {
  test.use({ serviceWorkers:"allow" });
  test("Toni antwortet nach einem echten Offline-Reload", async ({ page, context }) => {
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await context.setOffline(true);
    await page.reload();
    await open(page);
    await ask(page, "Was ist eine Schlichtung?");
    await expect(page.locator(answer)).toContainText("neutrale Person");
    await page.click("#toniAI");
    await expect(page.locator(answer)).toContainText("Offline");
  });
});

test("Lokale Übung nutzt die gewählte Karte und wird vor der Prüfung entfernt", async ({ page }) => {
  await page.goto("/");
  await page.click('[data-card-id="c7"]');
  await open(page);
  await ask(page, "Übungsfrage");
  await expect(page.locator(answer)).toContainText("Arbeitgeber");
  await page.locator("#toniSuggestions").getByText("Aussperrung").click();
  await expect(page.locator(answer)).toContainText("Das passt!");
  await page.evaluate(() => document.getElementById("modeExamBtn").click());
  await expect(page.locator("#toniSuggestions button")).toHaveCount(0);
  await expect(page.locator("#toniStream")).not.toContainText("Aussperrung");
});
