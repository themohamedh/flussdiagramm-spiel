import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = async () => {};
    window.AudioContext = window.webkitAudioContext = undefined;
  });
});

test("the original WebGL layer paints a nonempty frame without breaking the game control", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("./");
  await expect(page.locator("#cards canvas")).toHaveCount(0);
  const check = page.getByRole("button", { name: "Prüfen", exact: true });
  await check.evaluate(button => button.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(check).toHaveAttribute("data-glass-ready", "", { timeout: 20_000 });
  await expect.poll(() => check.locator("canvas").evaluate(canvas => {
    const { width, height } = canvas;
    if (width <= 1 || height <= 1) return false;
    const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
    let visible = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] >= 128 && ++visible >= width * height * 0.05) return true;
    }
    return false;
  }), { timeout: 10_000 }).toBe(true);
  const mode = page.getByRole("button", { name: "Lernmodus", exact: true });
  await expect(mode).toHaveAttribute("data-glass-ready", "", { timeout: 20_000 });
  await check.focus();
  await check.press("Enter");
  await expect(check).toBeFocused();
  expect(pageErrors).toEqual([]);
});

test.describe("Berufe bei normaler Bewegung und aktivem Glas", () => {
  test.use({ reducedMotion:"no-preference", serviceWorkers:"allow" });

  test("Echte Bilder, Kartenwechsel, Pause und Offline-Start", async ({ page, context, isMobile }) => {
    test.setTimeout(120_000);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.addInitScript(() => {
      // Inspect submitted pixels before the browser discards the back buffer.
      const api = WebGL2RenderingContext.prototype;
      const draw = api.drawElementsInstanced;
      window.frames3d = [];
      api.drawElementsInstanced = function (...args) {
        draw.apply(this, args);
        const c = this.canvas;
        if (c.className !== "crew") return;
        const now = performance.now();
        const frames = window.frames3d;
        frames.push(now);
        if (!window.firstImage || (!window.changed && now - frames[0] > 420)) {
          const pixels = new Uint8Array(c.width*c.height*4);
          this.readPixels(0,0,c.width,c.height,this.RGBA,this.UNSIGNED_BYTE,pixels);
          if (!window.firstImage) {
            if (pixels.filter((v,i) => i%4===3 && v>150).length > 400) window.firstImage = pixels;
          } else if (pixels.length === firstImage.length) {
            window.changed = pixels.filter((v,i) => Math.abs(v-firstImage[i])>50).length > 320;
          }
        }
      };
    });
    const deck = page.locator("#cards");
    const layer = deck.locator("canvas.crew");
    const show = async () => {
      await page.locator("#cardsTitle").evaluate(el => el.scrollIntoView({ block:"start",behavior:"instant" }));
      await expect(layer).toBeVisible({timeout:15000});
      expect(await layer.evaluate(el => {
        const c = el.getBoundingClientRect();
        const d = el.parentElement.getBoundingClientRect();
        return c.left >= d.left && c.right <= d.right+.1 && c.top >= d.top &&
          c.bottom <= d.bottom && el.getAttribute("aria-hidden") === "true" && !el.hasAttribute("aria-pressed") &&
          getComputedStyle(el).pointerEvents === "none" &&
          [...document.querySelectorAll(".card")].every(card => c.bottom <= card.getBoundingClientRect().top+.5);
      })).toBe(true);
    };
    await page.goto("/");
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await expect(page.locator("#checkBtn")).toHaveAttribute("data-glass-ready","",{timeout:20000});
    await show();
    await page.waitForFunction(() => window.changed, null, {timeout:15000});
    const original = await layer.elementHandle();
    const card = deck.locator(".card").first();
    const grip = await card.locator(".grip").boundingBox();
    const x = grip.x + grip.width/2, y = grip.y + grip.height/2;
    const touch = isMobile ? await context.newCDPSession(page) : null;
    if (touch) {
      await touch.send("Input.dispatchTouchEvent", { type:"touchStart", touchPoints:[{x,y}] });
      await touch.send("Input.dispatchTouchEvent", { type:"touchMove", touchPoints:[{x:x-22,y:y+15}] });
    } else {
      await page.mouse.move(x,y);
      await page.mouse.down();
      await page.mouse.move(x-22,y+15,{ steps:4 });
    }
    await expect(page.locator(".drag-preview")).toBeVisible();
    await expect(page.locator(".drag-preview canvas")).toHaveCount(0);
    await expect(layer).toBeHidden();
    if (touch) {
      await touch.send("Input.dispatchTouchEvent", { type:"touchCancel", touchPoints:[] });
      await touch.detach();
    } else {
      await page.keyboard.press("Escape");
      await page.mouse.up();
    }
    await expect(page.locator(".drag-preview")).toHaveCount(0);
    await show();
    await card.press("Enter");
    await page.keyboard.press("Enter");
    await expect(card).toHaveClass(/used/);
    await page.locator("#resetBtn").press("Enter");
    await show();
    expect(await layer.evaluate((canvas, old) => canvas === old, original)).toBe(true);
    if (isMobile) {
      const {width,height} = page.viewportSize();
      await page.setViewportSize({width:height,height:width});
      await show();
      await page.setViewportSize({width:375,height:720});
      await show();
    }
    await page.locator("#crewToggle").uncheck();
    await expect(layer).toHaveCount(0);
    await page.locator("#crewToggle").check();
    await show();
    await page.locator("#modeExamBtn").press("Enter");
    await expect(layer).toHaveCount(0);
    await expect(page.locator("#crewToggle")).toBeHidden();
    await page.locator("#modeLearnBtn").press("Enter");
    await show();
    await page.emulateMedia({reducedMotion:"reduce"});
    await expect(layer).toHaveCount(0);
    await page.emulateMedia({reducedMotion:"no-preference"});
    await context.setOffline(true);
    await page.reload();
    await show();
    await page.waitForFunction(() => window.changed, null, {timeout:15000});
    await page.evaluate(() => window.scrollTo({top:0,behavior:"instant"}));
    await expect(layer).toBeHidden();
    const count = await page.evaluate(() => frames3d.length);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => frames3d.length)).toBe(count);
    expect(errors).toEqual([]);
  });
});
