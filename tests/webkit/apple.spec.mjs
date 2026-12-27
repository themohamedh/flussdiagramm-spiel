import { expect, test } from "@playwright/test";
import { observeCrewPixels } from "../crew-probe.mjs";

const jump = page => page.getByRole("link", { name: "Zu den Wortkarten" });
const card = (page, id) => page.locator(`#cards [data-card-id="${id}"]`);
const field = (page, n) => page.locator(`.slot[data-key="s${n}"]`);
const crew = page => page.locator("#cards canvas.crew");

test.beforeEach(async ({ page, browser }) => {
  console.log("WebKit", browser.version(), page.viewportSize());
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = async () => {};
    window.AudioContext = window.webkitAudioContext = undefined;
  });
  await page.goto("/");
  await expect(page.locator("#cards .card")).toHaveCount(15);
});

test("Einstieg, Drehung und geteilte Tabletbreiten", async ({ page }) => {
  const { width, height } = page.viewportSize();
  const sizes = [[width, height], [height, width]];
  if (width >= 768) sizes.push([375, 834], [504, 834], [694, 834]);
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await jump(page).tap();
    await expect(page.locator("#cards .card")).toHaveCount(15);
    await expect(page.locator("#cardsTitle")).toBeInViewport();
    await expect.poll(() => page.evaluate(() => {
      const issues = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) issues.push(["page overflow", innerWidth, document.documentElement.scrollWidth]);
      for (const item of document.querySelectorAll("#cards .card")) {
        const r = item.getBoundingClientRect();
        const grip = item.querySelector(".grip").getBoundingClientRect();
        if (r.left < 0 || r.right > innerWidth + 1 || !r.height || !grip.width ||
            grip.right > r.right + 1 || item.scrollWidth > item.clientWidth + 1) {
          issues.push([item.dataset.cardId, r.left, r.right, grip.width, grip.right, item.scrollWidth, item.clientWidth]);
        }
      }
      return issues;
    }), `${w} × ${h}`).toEqual([]);
    await page.getByRole("link", { name: "Zum Diagramm" }).tap();
    await expect(page.locator("#boardViewport")).toBeInViewport();
    // The old, wider backing bitmap must not stretch the page offscreen.
    // Once visible again, the current lens must render at its full intended width.
    const mode = page.locator("#modeExamBtn");
    await mode.scrollIntoViewIfNeeded();
    await expect(mode).toHaveAttribute("data-glass-ready", "");
    await expect.poll(() => mode.evaluate(button => {
      const canvas = button.querySelector("canvas");
      const width = parseFloat(canvas.style.width);
      return Math.abs(canvas.getBoundingClientRect().width - width) < 1 &&
        Math.abs(width - button.offsetWidth - 16) < 2;
    })).toBe(true);
  }
});

test("Touch korrigiert die Karte, öffnet die Lerninfo und wahrt die Prüfungsgrenze", async ({ page }) => {
  await jump(page).tap();
  await page.evaluate(() => {
    window.cardTouches = [];
    document.getElementById("cards").addEventListener("pointerdown", e => {
      if (e.isTrusted) window.cardTouches.push(e.pointerType);
    });
  });
  const first = field(page, 1);
  await card(page, "c2").tap();
  await expect(first).toBeInViewport();
  await first.tap();
  await expect(first).toHaveClass(/wrong/);
  await card(page, "c1").tap();
  await first.tap();
  await expect(first).toHaveClass(/correct/);
  await expect(card(page, "c2")).toBeEnabled();
  expect(await page.evaluate(() => window.cardTouches)).toEqual(["touch", "touch"]);
  await page.locator('[data-slot-key="s1"].slot-learning-btn').tap();
  await expect(page.locator("#infoTitle")).toHaveText("Kündigung TV");
  await expect(page.locator("#closeInfoBtn")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#infoPopup")).not.toHaveClass(/open/);
  await page.locator("#modeExamBtn").tap();
  await expect(page.locator(".slot.empty")).toHaveCount(15);
  await expect(crew(page)).toHaveCount(0);
  await card(page, "c2").tap();
  await first.tap();
  await expect(page.locator("#progress")).toHaveText("1 / 15 belegt");
  await expect(page.locator(".slot.wrong, .slot.correct, .slot-learning-btn:visible")).toHaveCount(0);
  await page.locator("#modeLearnBtn").tap();
  await expect(page.locator(".slot.empty")).toHaveCount(15);
});

test("Externe Tastatur setzt Karten ein und führt den Fokus zum nächsten Feld", async ({ page }) => {
  await jump(page).tap();
  for (const n of [1, 2]) {
    await card(page, "c" + n).press("Space");
    await expect(field(page, n)).toBeFocused();
    await expect(field(page, n)).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(field(page, n)).toHaveClass(/correct/);
  }
  await expect(page.locator("#progress")).toHaveText("2 / 15 richtig");
});

// Playwright's WebKit touchscreen API exposes tap only. Use the browser's
// mouse for the full pointer-capture path, never synthetic touch events.
test("Zeiger am Griff bricht ab und legt nach automatischem Scrollen ab", async ({ page }) => {
  await jump(page).tap();
  const source = page.locator("#cards .card").first();
  const label = await source.innerText();
  const first = field(page, 1);
  for (const cancel of [true, false]) {
    const grip = source.locator(".grip");
    await expect(grip).toBeInViewport();
    const box = await grip.boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 18, y - 20, { steps: 4 });
    await expect(page.locator(".drag-preview")).toBeVisible();
    await expect(page.locator(".drag-preview canvas")).toHaveCount(0);
    await expect(crew(page)).toBeHidden();
    if (cancel) {
      await page.keyboard.press("Escape");
    } else {
      await page.mouse.move(x, 12);
      await expect(first).toBeInViewport({ ratio: 1, timeout: 25_000 });
      await page.mouse.move(x, 180);
      const target = await first.boundingBox();
      await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2);
      await expect(first).toHaveClass(/drag-over/);
    }
    await page.mouse.up();
    await expect(page.locator(".drag-preview, .dragging, .drag-over, .is-dragging")).toHaveCount(0);
    await expect(page.locator(".slot.empty")).toHaveCount(cancel ? 15 : 14);
  }
  await expect(first).toHaveText(label);
  await expect(source).toHaveClass(/used/);
});

test("Glas und marschierende Streikschilder liefern echte Pixel", async ({ page }) => {
  await page.evaluate(observeCrewPixels);
  const check = page.locator("#checkBtn");
  await check.scrollIntoViewIfNeeded();
  await expect(check).toHaveAttribute("data-glass-ready", "", { timeout: 30_000 });
  await expect.poll(() => check.locator("canvas").evaluate(canvas => {
    const { width, height } = canvas;
    const data = canvas.getContext("2d").getImageData(0, 0, width, height).data;
    return data.filter((v, i) => i % 4 === 3 && v >= 128).length / (width * height);
  })).toBeGreaterThan(.05);
  await jump(page).tap();
  const layer = crew(page);
  await expect(layer).toBeInViewport();
  await page.waitForFunction(() => window.changed, null, { timeout: 25_000 });
  expect(await layer.evaluate(canvas => {
    const rect = canvas.getBoundingClientRect();
    const deck = canvas.parentElement.getBoundingClientRect();
    return rect.left >= deck.left - .5 && rect.right <= deck.right + .5 && rect.top >= deck.top &&
      rect.bottom <= deck.bottom && getComputedStyle(canvas).pointerEvents === "none" &&
      canvas.getAttribute("aria-hidden") === "true" &&
      [...document.querySelectorAll("#cards .card")].every(c => rect.bottom <= c.getBoundingClientRect().top + .5);
  })).toBe(true);
  await page.locator("#crewToggle").tap();
  await expect(layer).toHaveCount(0);
  await page.locator("#crewToggle").tap();
  await expect(layer).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(layer).toHaveCount(0);
});

test("Beide Service Worker laden die passende Fassung offline", async ({ page, context }) => {
  for (const path of ["/", "/Flussdiagramm/"]) {
    if (path !== "/") await page.goto(path);
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.scriptURL),
      { timeout: 30_000 }).toBe(new URL("service-worker.js", page.url()).href);
  }
  await page.addInitScript(observeCrewPixels);
  await context.setOffline(true);
  // An uncached, non-navigation request must really fail.
  expect(await page.evaluate(() => fetch("/package.json", { cache: "no-store" })
    .then(() => "network", () => "offline"))).toBe("offline");
  for (const path of ["/Flussdiagramm/", "/"]) {
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    expect(await page.evaluate(() => navigator.onLine)).toBe(false);
    expect(await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL))
      .toBe(new URL("service-worker.js", page.url()).href);
    await expect(page.locator("#cards .card")).toHaveCount(15);
    if (path === "/") {
      await jump(page).tap();
      await expect(crew(page)).toBeInViewport();
      await page.waitForFunction(() => window.changed, null, { timeout: 25_000 });
    } else {
      await expect(page.locator("#crewToggle")).toHaveCount(0);
    }
    await card(page, "c1").tap();
    await field(page, 1).tap();
    await expect(field(page, 1)).toHaveClass(/correct/);
  }
});
