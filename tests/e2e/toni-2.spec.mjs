import { test, expect } from "@playwright/test";

const key = "tarif-toni-learning";
const open = page => page.locator("#toniOpenBtn:visible, .t-open-chat:visible").click();
async function ask(page, question) {
  const input = page.locator(".tarif-toni__input");
  await input.fill(question);
  await input.press("Enter");
}

for (const path of ["/", "/Flussdiagramm/"]) {
  test("Adaptive Wiederholung und Prüfungsgrenze " + path, async ({ page, baseURL }) => {
    const calls = [];
    page.on("request", r => {
      if (!r.url().startsWith(baseURL + "/") || r.method() !== "GET" ||
          ["fetch", "xhr", "websocket"].includes(r.resourceType())) calls.push(r.url());
    });
    await page.goto(path);
    await open(page);
    const answer = page.locator(".tarif-toni__answer");
    const follow = page.locator(".t-follow");
    await page.locator('[data-card-id="c2"]').click();
    await page.locator('[data-key="s3"]').click();
    await ask(page, "Warum ist das falsch?");
    await expect(answer).toContainText("kein Verhandlungstermin");
    await ask(page, "Kannst du mir das einfacher erklären?");
    await expect(answer).toContainText("Wünsche und Angebote");
    await page.locator(".t-practice").click();
    await expect(answer).toContainText("sieben Prozent");
    await expect(page.locator(".tarif-toni__source a").first()).toHaveAttribute("href", /igmetall/);
    await page.locator(".t-retry").click();
    await follow.getByText("Schlichtung").click();
    await expect(answer).toContainText("Vergleiche noch einmal");
    await page.locator(".t-retry").press("Enter");
    await follow.getByText("1. Verhandlungsrunde").press("Enter");
    await expect(answer).toContainText("Das passt!");
    await expect(answer).toBeFocused();
    await page.locator('[data-card-id="c3"]').click();
    await page.locator('[data-key="s3"]').click();
    await expect(page.locator(".t-retry")).toBeHidden();
    await ask(page, "Was ist eine Schlichtung?");
    await follow.getByText("Beispiel").click();
    await expect(answer).toContainText("Schlichterin");
    await ask(page, "Streik oder Warnstreik?");
    await expect(follow).toBeEmpty();
    await expect(page.locator(".t-choices button")).toHaveCount(2);
    await page.locator('[data-card-id="c7"]').click();
    await ask(page, "Übungsfrage");
    await expect(answer).toContainText("Arbeitgeber");
    const stale = await follow.locator("button").first().elementHandle();
    await page.locator("#modeExamBtn").click();
    await stale.evaluate(button => button.click());
    await page.evaluate(() => document.querySelector(".t-practice").click());
    await expect(answer).toContainText("Prüfungsmodus");
    await expect(page.locator("#toniDock a, #toniDock option, .t-follow button, .t-profile button")).toHaveCount(0);
    await expect(page.locator("#toniDock")).not.toContainText(/Aussperrung|Schlichtung|Angebote/);
    await page.locator("#modeLearnBtn").click();
    await expect(page.locator(".t-retry")).toBeHidden();
    expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
    expect(calls).toEqual([]);
  });

  test("Alle 15 gewählten Karten haben eine belegte lokale Übung " + path, async ({ page }) => {
    await page.goto(path);
    await open(page);
    const results = await page.evaluate(() => {
      const find = selector => document.querySelector(selector);
      const lessons = window.TARIFF_FLOW_LEARNING;
      return Object.entries(lessons).map(([id, lesson]) => {
        find('[data-card-id="c' + id.slice(1) + '"]').click();
        find(".t-practice").click();
        const options = [...document.querySelectorAll(".t-follow button")];
        const correct = options.find(b => b.textContent === lesson.title);
        const answer = find(".tarif-toni__answer");
        const example = answer.textContent.includes(lesson.example);
        correct?.click();
        return options.length === 2 && example && answer.textContent.includes(lesson.why)
          && find(".tarif-toni__source a")?.href === window.TARIFF_FLOW_ERROR_FEEDBACK[id].source.url;
      });
    });
    expect(results).toEqual(Array(15).fill(true));
  });
}

test("Nur ein ausdrücklich gespeichertes Format bleibt erhalten und ist löschbar", async ({ page }) => {
  await page.goto("/");
  await open(page);
  const saved = () => page.evaluate(k => localStorage.getItem(k), key);
  await ask(page, "Privater Testtext");
  await page.locator(".t-profile summary").press("Enter");
  const format = page.getByLabel("Übungsformat");
  await format.selectOption("Beispiel");
  expect(await saved()).toBeNull();
  await page.locator(".t-save").click();
  expect(JSON.parse(await saved())).toEqual({ version: 3, depth: "Beispiel" });
  await page.reload();
  await open(page);
  await page.locator('[data-card-id="c2"]').click();
  await page.locator(".t-practice").click();
  await expect(page.locator(".tarif-toni__answer")).toContainText("Verkehrsbetrieb");
  await page.locator(".t-profile summary").click();
  await page.locator(".t-forget").click();
  await expect(format).toHaveValue("Automatisch");
  await expect(page.locator(".t-follow")).toBeEmpty();
  expect(await saved()).toBeNull();
});

test("Alte Lernstände liefern nur bekannte Formate und lassen sich löschen", async ({ page }) => {
  await page.addInitScript(k => localStorage.setItem(k, JSON.stringify({
    version: 2, depth: "Einfach", topics: { s1: { wrong: 2 } }, other: "Alttext"
  })), key);
  await page.goto("/");
  await open(page);
  await page.locator(".t-profile summary").click();
  await expect(page.getByLabel("Übungsformat")).toHaveValue("Einfach");
  await expect(page.locator(".t-retry")).toBeHidden();
  await expect(page.locator("#toniDock")).not.toContainText("Alttext");
  await page.locator(".t-forget").click();
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test("Bei gesperrtem Speicher bleibt die Übung nutzbar", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", {
    get() { throw new Error("Storage blocked"); }
  }));
  await page.goto("/");
  await open(page);
  await page.locator(".t-profile summary").click();
  await page.getByLabel("Übungsformat").selectOption("Einfach");
  await page.locator(".t-save").click();
  await expect(page.locator(".t-profile")).toContainText("Speichern nicht möglich");
  await page.locator('[data-card-id="c1"]').click();
  await page.locator(".t-practice").click();
  await expect(page.locator(".tarif-toni__answer")).toContainText("Eine Seite kündigt");
});
