import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

const dock = page => page.locator("#toniDock");
const toggle = page => page.locator("#toniOpenBtn:visible, .t-open-chat:visible");

async function openChat(page) {
  await toggle(page).click();
  await expect(page.locator(".tarif-toni__input")).toBeFocused();
}

test("Themes survive reload, keyboard close returns focus and the chat reserves its own space", async ({ page }) => {
  await page.goto("/");
  for (const theme of ["red", "violet", "blue"]) {
    await openChat(page);
    await page.locator(`[data-color="${theme}"]`).click();
    await page.reload();
    await expect(dock(page)).toHaveAttribute("data-theme", theme);
    await expect(page.locator(`[data-color="${theme}"]`)).toHaveAttribute("aria-pressed", "true");
  }
  await openChat(page);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    await expect.poll(() => page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const panel = rect("#toniDock");
      return panel.top >= rect(".gamebar").bottom && panel.bottom <= rect(".workspace").top
        && document.documentElement.scrollWidth <= innerWidth + 1
        && rect(".tarif-toni__send").right <= panel.right;
    }), String(width)).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(page.locator("#toniPanel")).toBeHidden();
  await expect(page.locator("#toniDock :focus")).toHaveCount(1);
});

test("Unavailable storage and reduced motion still allow touch or keyboard help", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Unavailable"); } });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(dock(page)).toHaveAttribute("data-theme", "blue");
  if (await page.evaluate(() => navigator.maxTouchPoints)) await toggle(page).tap();
  else await toggle(page).press("Enter");
  await page.locator(".t-hint").press("Space");
  await expect(page.locator(".tarif-toni__answer")).toContainText("Warum verhandeln");
  await expect(dock(page)).toHaveAttribute("data-motion", "explaining");
  await page.locator('[data-color="violet"]').click();
  await expect(dock(page)).toHaveAttribute("data-theme", "violet");
  expect(await dock(page).evaluate(el => el.getAnimations({ subtree: true })
    .filter(animation => animation.effect.getTiming().iterations === Infinity).length)).toBe(0);
});

test("Programmatic exam change purges drafts, prior replies, tips, links and learning events", async ({ page }) => {
  await page.goto("/");
  await openChat(page);
  const input = page.locator(".tarif-toni__input");
  await input.fill("Was ist eine Schlichtung?");
  await input.press("Enter");
  await expect(page.locator(".tarif-toni__answer")).toContainText("neutrale Person");
  await input.fill("ENTWURF");
  await page.evaluate(() => {
    window.setGameMode("exam");
    window.openLearningPopup("s1");
    window.openInfoPopup("streik");
    document.querySelector(".more-info").open = true;
    window.dispatchEvent(new CustomEvent("tarif-toni:react", { detail: { type: "correct", message: "VERTRAULICH" } }));
    document.querySelector(".t-hint").click();
  });
  await expect(input).toHaveValue("");
  await expect(dock(page)).not.toContainText(/Schlichtung|neutrale Person|ENTWURF|VERTRAULICH/);
  await expect(dock(page).locator("a[href], .t-actions:visible")).toHaveCount(0);
  await expect(page.locator(".more-info p, #infoPopup.open, .is-focus-card, .is-focus-target").filter({ visible: true })).toHaveCount(0);
  await expect(input).toBeHidden();
  await expect(dock(page).locator("option, a, .t-choices button")).toHaveCount(0);
  await page.locator("#modeLearnBtn").click();
  await expect(dock(page)).not.toContainText(/Schlichtung|neutrale Person|ENTWURF|VERTRAULICH/);
});

test("Local answers, progress and comparison follow game events", async ({ page }) => {
  await page.goto("/");
  await openChat(page);
  await page.locator(".tarif-toni__input").fill("Streik?");
  await page.locator(".tarif-toni__send").click();
  await expect(page.locator(".tarif-toni__answer")).toContainText("Beschäftigte");
  await expect(dock(page)).toHaveAttribute("data-motion", "explaining");
  await page.locator('[data-card-id="c1"]').click();
  await page.locator('[data-key="s1"]').click();
  await expect(dock(page)).toContainText("1 von 15");
  await page.locator('[data-key="s1"]').click();
  await expect(dock(page)).not.toContainText("1 von 15");
  await page.evaluate(() => {
    for (let i = 1; i <= 15; i++) {
      document.querySelector('[data-card-id="c' + i + '"]').click();
      document.querySelector('[data-key="s' + (i % 15 + 1) + '"]').click();
    }
    document.querySelector("#solveBtn").click();
  });
  await expect(dock(page)).toContainText("Musterlösung");
  await expect(page.locator(".t-finale svg")).toHaveCount(0);
});

// Read the expected version independently of the caches created by the browser.
function cacheVersion(worker) {
  const source = readFileSync(new URL(worker, import.meta.url), "utf8");
  const match = source.match(/const CACHE_NAME = `\$\{CACHE_PREFIX\}v(\d+)`/);
  if (!match) throw new Error(`Missing cache version in ${worker}`);
  return Number(match[1]);
}

test.describe("PWA update", () => {
  test.use({ serviceWorkers: "allow" });
  test("upgrading old caches preserves the simulator save and both offline editions", async ({ page, context }) => {
    const main = cacheVersion("../../service-worker.js");
    const sub = cacheVersion("../../Flussdiagramm/service-worker.js");
    const mainCache = `flussdiagramm-spiel-v${main}`;
    const subCache = `flussdiagramm-spiel-sub-v${sub}`;
    // v48 used the previous film during the preview.
    expect(main).toBeGreaterThan(48);
    expect(sub).toBeGreaterThan(21);
    const stale = ["flussdiagramm-spiel-v19", "other-app"];
    for (let v = 38; v < main; v++) stale.push(`flussdiagramm-spiel-v${v}`);
    for (let v = 20; v < sub; v++) stale.push(`flussdiagramm-spiel-sub-v${v}`);

    await page.goto("/support.html");
    await page.evaluate(async keys => {
      // A v38 round after the first decision, stored in the original wire format.
      localStorage.setItem("tarif-simulator:1", "[0,0,[[1,5]],[]]");
      for (const key of keys) {
        const cache = await caches.open(key);
        await cache.put("./index.html", new Response("stale"));
      }
    }, stale);
    for (const path of ["/Flussdiagramm/", "/"]) {
      await page.goto(path);
      await expect.poll(() => page.evaluate(async () => {
        const registration = await navigator.serviceWorker.getRegistration();
        return navigator.serviceWorker.controller?.scriptURL === new URL("./service-worker.js", location.href).href
          && registration?.active?.state === "activated";
      }), { timeout: 12000 }).toBe(true);
    }
    expect((await page.evaluate(() => caches.keys())).sort()).toEqual([subCache, mainCache, "other-app"].sort());
    const assets = await page.evaluate(async name => {
      const cache = await caches.open(name);
      return (await cache.keys()).map(request => request.url);
    }, mainCache);
    for (const path of ["/privacy.html", "/game.css?v=9", "/drag.css?v=3", "/simulator/style.css?v=2", "/simulator/app.js?v=2", "/Flow-Confirm.mp3"]) {
      expect(assets).toContain(new URL(path, page.url()).href);
    }
    expect(assets.every(url => new URL(url).origin === new URL(page.url()).origin)).toBe(true);
    await context.setOffline(true);
    const [response] = await Promise.all([
      page.waitForResponse("**/Flow-Confirm.mp3"),
      page.evaluate(async () => {
        const sound = await fetch("./Flow-Confirm.mp3", { cache: "no-store" });
        await sound.arrayBuffer();
      })
    ]);
    expect(response.fromServiceWorker()).toBe(true);
    expect(response.status()).toBe(200);
    expect((await response.body()).equals(readFileSync(new URL("../../Flow-Confirm.mp3", import.meta.url)))).toBe(true);
    for (const path of ["/Flussdiagramm/", "/"]) {
      await page.goto(path);
      if (path === "/") {
        await page.locator("#wissen summary").click();
        await expect(page.locator("#wissen h2")).toHaveText("Streik – einfach erklärt");
        await expect(page.locator("#videoOffline")).toBeVisible();
        await expect(page.locator("#videoToggle")).toBeDisabled();
        await expect(page.locator("#wissen iframe")).toHaveCount(0);
      }
      await openChat(page);
      await expect(page.locator(".tarif-toni__svg")).toBeVisible();
      await page.locator(".tarif-toni__input").fill("Was bedeutet Nachwirkung?");
      await page.locator(".tarif-toni__input").press("Enter");
      await expect(page.locator(".tarif-toni__answer")).toContainText("Rechtsnormen");
      await page.locator(".tarif-toni__input").fill("Warnstreik");
      await page.locator(".tarif-toni__input").press("Enter");
      await page.locator(".t-follow").getByText("Beispiel").click();
      await expect(page.locator(".tarif-toni__answer")).toContainText("Verkehrsbetrieb");
      await page.locator(".t-hint").click();
      await expect(page.locator(".tarif-toni__answer")).toContainText("Warum verhandeln");
    }
    await page.getByRole("link", { name: /Tarifverhandlungs-Simulator/ }).click();
    await page.getByRole("button", { name: "Fortsetzen" }).click();
    await expect(page.locator("h1")).toHaveText("Was zählt beim Lohn?");
    await page.locator("aside img").evaluate(img => img.decode());
    await page.locator("aside summary").click();
    await expect(page.locator("aside summary + p")).toBeVisible();
    await page.locator("[data-question]").click();
    await expect(page.locator("#reply")).toContainText("Tarifkommissionen");
    await page.selectOption("#goal", "5");
    await page.locator("[data-index='0']").click();
    const nextScene = "Erste Verhandlungsrunde";
    await expect(page.locator("h1")).toHaveText(nextScene);
    await page.reload();
    await page.getByRole("button", { name: "Fortsetzen" }).click();
    await expect(page.locator("h1")).toHaveText(nextScene);
    await page.getByRole("link", { name: /Flussdiagramm/ }).click();
    await page.locator("#modeExamBtn").click();
    await expect(page.locator(".tarif-toni__answer")).toContainText("Prüfungsmodus");
    await expect(page.locator(".t-hint")).toBeHidden();
  });
});

test("Greeting, sleep, attention, honest feedback, success and pause follow game events", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const area = dock(page);
  await expect(area).toHaveAttribute("data-motion", "greeting");
  await page.clock.fastForward(2800);
  await expect(area).toHaveAttribute("data-motion", "neutral");
  await page.clock.fastForward(60001);
  await expect(area).toHaveAttribute("data-motion", "sleep");
  await openChat(page);
  await expect(area).toHaveAttribute("data-motion", "attention");
  const robot = area.locator("svg.tarif-toni__svg");
  await page.locator('[data-toni-action="pause"]').click();
  expect(await robot.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await page.locator('[data-toni-action="pause"]').click();
  await expect(area).not.toHaveClass(/\bis-still\b/);

  await page.locator("#cards").scrollIntoViewIfNeeded();
  await expect(area).not.toBeInViewport();
  await expect(area).toHaveClass(/\bis-still\b/);
  await expect(area).toHaveAttribute("data-motion", "neutral");
  expect(await robot.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);

  async function placeWithToniVisible(card) {
    await page.locator(`[data-card-id="${card}"]`).click();
    // Card selection scrolls to the board. Wait for Toni to resume before the
    // placement, then activate the slot without scrolling Toni away again.
    await robot.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(area).not.toHaveClass(/\bis-still\b/);
    await page.locator('[data-key="s1"]').evaluate(el => el.click());
    await expect(robot).toBeInViewport();
  }

  await placeWithToniVisible("c2");
  await expect(area).toHaveAttribute("data-motion", "error");
  await expect(robot).toHaveCSS("--beam", "#ffad59");
  await placeWithToniVisible("c1");
  await expect(area).toHaveAttribute("data-motion", "joy");
  await page.evaluate(() => {
    for (let i = 2; i <= 15; i++) {
      document.querySelector('[data-card-id="c' + i + '"]').click();
      document.querySelector('[data-key="s' + i + '"]').click();
    }
  });
  await expect(page.locator('#finalOverlay.open [data-motion="success"] svg')).toBeVisible();
  await page.locator("#finalRestartBtn").click();
  await expect(area.locator("svg.tarif-toni__svg")).toBeVisible();
  await expect(area).not.toContainText("Alle 15");
});
