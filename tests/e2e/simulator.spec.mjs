import { test, expect } from "@playwright/test";
import assert from "node:assert/strict";
import {
  start,
  scene,
  decide,
  questions,
  outcomes,
  encode,
  decode,
  aligned,
  sectors,
  roles,
} from "../../simulator/model.js";

test("Alle Entscheidungspfade enden, sind reproduzierbar und halten die Spielregeln ein", () => {
  let paths = 0;
  for (const sector of sectors.keys())
    for (const role of roles.keys()) {
      const seen = new Set();
      function visit(s) {
        assert.ok(s.history.length <= 9);
        assert.ok(
          s.values.length === 6 && s.values.every((n) => n >= 0 && n <= 100),
        );
        assert.deepEqual(decode(encode(s)), { ...s, answers: [] });
        seen.add(s.stage);
        if (outcomes.includes(s.stage)) {
          paths++;
          assert.equal(s.values[4] === 100, s.stage === "deal");
          assert.ok(s.bid <= s.ask);
          const quiz = questions(s);
          for (let mask = 0; mask < 8; mask++) {
            const answers = quiz.map((q, i) => (mask >> i) & 1);
            assert.deepEqual(
              decode(encode({ ...s, answers })).answers,
              answers,
            );
          }
          return;
        }
        const options = scene(s).options;
        assert.ok(options.length >= 2);
        if (s.stage === "vote") {
          const mandate = s.values[3] >= 85;
          seen.add(mandate ? "yes" : "no");
          assert.equal(
            options.some((o) => o.next === "strike"),
            mandate,
          );
        }
        options.forEach((o, i) => {
          const next = decide(s, i, i);
          const last = next.history.at(-1);
          assert.equal(last.alternatives.length, options.length - 1);
          assert.ok(last.delta.some(Boolean));
          assert.equal(
            aligned(last),
            i === 2 ? last.delta[i] < 0 : last.delta[i] > 0,
          );
          if (next.stage === "strike") assert.equal(s.stage, "vote");
          visit(next);
        });
      }
      visit(start(sector, role));
      for (const name of [
        "deal",
        "failed",
        "yes",
        "no",
        "mediation",
        "strike",
        "counter",
        "warning",
      ])
        assert.ok(seen.has(name), name);
    }
  assert.equal(paths, 1284);
  console.log(paths + " vollständige Simulatorpfade");
  for (const bad of [
    "<script>",
    "[0,12,[],[]]",
    "[0,0,[[9,2]],[]]",
    "[0,0,[],[1]]",
  ])
    assert.throws(() => decode(bad));
});

async function choose(page, index) {
  await page.selectOption("#goal", "5");
  await page.locator('[data-index="' + index + '"]').press("Enter");
}

for (const sector of sectors.keys())
  test(
    "Rollenwechsel, Fachcheck und Zielvergleich · " + sectors[sector].site,
    async ({ page }) => {
      await page.goto("/simulator.html");
      page.on("dialog", (d) => d.accept());
      await page.locator('[data-sector="' + sector + '"]').click();
      for (const role of roles.keys()) {
        await page.locator('[data-role="' + role + '"]').click();
        await expect(page.locator("[data-index]").first()).toBeDisabled();
        const path = [
          [1, 1, 0, 0],
          [0, 0, 1, 0, 2, 0, 1, 1],
          [0, 1, 2, 1, 0],
        ][role];
        for (const i of path) await choose(page, i);
        await expect(page.locator("h1")).toHaveText(
          role === 1 ? "Keine Einigung" : /zwölf Monate/,
        );
        for (const i of [1, 0, 1])
          await page.locator('[data-answer="' + i + '"]').press("Enter");
        await expect(page.locator(".terms")).toContainText("3/3");
        await expect(page.locator(".log details")).toHaveCount(path.length);
        await page.getByText("Andere Rolle spielen").click();
      }
    },
  );

test("Glas-Einstieg, Drehung und reduzierte Bewegung", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const link = page.getByRole("link", { name: /Tarifverhandlungs-Simulator/ });
  await expect(link).toBeVisible();
  expect(
    await link.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
  await link.press("Enter");
  await page.locator("aside img").evaluate(img => img.decode());
  await expect(page.locator('#toniDock, script[src*="tarif-toni.js"]')).toHaveCount(0);
  for (const view of ["intro", "game", "result"]) {
    if (view === "game")
      await page.locator("[data-role]").first().press("Enter");
    if (view === "result") for (const i of [0, 1, 0, 0]) await choose(page, i);
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [412, 915],
      [768, 1024],
      [1024, 768],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        view + " " + width,
      ).toBeTruthy();
      await expect(page.locator("aside img")).toHaveCSS(
        "animation-name",
        "none",
      );
    }
  }
});

test("Toni öffnet die lokale Hilfe über den Spieleinstieg", async ({ page }) => {
  const requests = [];
  page.on("request", request => {
    if (["fetch", "xhr"].includes(request.resourceType()) || request.method() !== "GET")
      requests.push(request.url());
  });
  await page.goto("/");
  await page.getByRole("link", { name: /Tarifverhandlungs-Simulator/ }).click();
  await page.locator("[data-role]").first().click();
  await page.locator("aside summary").press("Enter");
  await expect(page.locator("aside")).toContainText("Nachwirkung");
  await page.locator("[data-question]").click();
  await expect(page.locator("#reply")).toContainText("relative Friedenspflicht");
  await expect(page.locator(".toni-links a")).toHaveAttribute("href", /1-AZR-160-14/);
  await page.fill("#toniInput", "Wetter morgen?");
  await page.press("#toniInput", "Enter");
  await expect(page.locator(".toni-links a")).toHaveCount(0);
  await page.getByRole("button", { name: "Schlichtung", exact: true }).click();
  await expect(page.locator("#reply")).toContainText("neutrale Person");
  await page.press("#toniInput", "Escape");
  await expect(page.locator("aside summary")).toBeFocused();
  expect(requests).toEqual([]);
});

test.describe("Simulator offline", () => {
  test.use({ serviceWorkers: "allow" });
  test("Offline starten, speichern, laden und löschen", async ({
    page,
    context,
  }) => {
    await page.goto("/");
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page
      .getByRole("link", { name: /Tarifverhandlungs-Simulator/ })
      .click();
    await page.locator("[data-role]").first().click();
    await choose(page, 1);
    await page.reload();
    await page.getByText("Fortsetzen").click();
    await expect(page.locator("h1")).toHaveText("Was zählt beim Lohn?");
    await expect(page.locator("aside img")).toHaveJSProperty("complete", true);
    for (const i of [0, 0, 0]) await choose(page, i);
    await page.locator("[data-answer]").first().click();
    await page.reload();
    await page.getByText("Fortsetzen").click();
    await expect(page.locator("main")).toContainText("Fachcheck · 2/3");
    await page.getByText("Zur Auswahl").click();
    page.once("dialog", (d) => d.accept());
    await page.getByText("Runde löschen").click();
    await page.reload();
    await expect(page.locator("[data-action=resume]")).toHaveCount(0);
  });
});

test("Gesperrter Speicher verhindert die Runde nicht", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    }),
  );
  await page.goto("/simulator.html");
  await page.locator("[data-role]").first().click();
  await expect(page.locator("#storage")).toContainText("nicht verfügbar");
  for (const i of [1, 1, 1, 0, 3, 1, 1]) await choose(page, i);
  await expect(page.locator("h1")).toHaveText("Keine Einigung");
  await page.getByText("Zur Auswahl").click();
  await page.getByText("Fortsetzen").click();
  await expect(page.locator(".log")).toContainText("Urabstimmung");
});
