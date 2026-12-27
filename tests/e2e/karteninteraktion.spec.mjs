import { expect, test } from "@playwright/test";

const card = (page, id) => page.locator(`#cards .card[data-card-id="${id}"]`);
const firstSlot = (page) => page.locator('.slot[data-key="s1"]');

async function openBoard(page, isMobile) {
  await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 });
  await page.goto("/");
  const jump = page.getByRole("link", { name: "Zum Flussdiagramm" });
  if (isMobile) await jump.tap();
  else await jump.click();
  await expect(firstSlot(page)).toBeInViewport();
}

async function center(locator) {
  await expect(locator).toBeInViewport();
  const { x, y, width, height } = await locator.boundingBox();
  return { x: x + width / 2, y: y + height / 2 };
}

// Use browser touch input, including hit testing, capture and native scroll arbitration.
async function pointer(page, isMobile) {
  if (!isMobile) return {
    down: async ({ x, y }) => { await page.mouse.move(x, y); await page.mouse.down(); },
    move: ({ x, y }) => page.mouse.move(x, y, { steps: 5 }),
    release: () => page.mouse.up(),
    cancel: async () => { await page.keyboard.press("Escape"); await page.mouse.up(); }
  };
  const session = await page.context().newCDPSession(page);
  const touch = (type, point) => session.send("Input.dispatchTouchEvent", {
    type, touchPoints: point ? [point] : []
  });
  return {
    down: point => touch("touchStart", point),
    move: point => touch("touchMove", point),
    release: () => touch("touchEnd"),
    cancel: () => touch("touchCancel")
  };
}

test("Klick und Tippen korrigieren eine falsche Zuordnung auch ohne WebGL", async ({ page, isMobile }) => {
  await openBoard(page, isMobile);
  expect(await page.evaluate(() => ["webgl", "webgl2"].every(type =>
    !document.createElement("canvas").getContext(type)))).toBe(true);
  const activate = locator => isMobile ? locator.tap() : locator.click();
  const slot = firstSlot(page);
  for (const [id, result, message] of [["c2", "wrong", "Nicht korrekt"], ["c1", "correct", "Richtig"]]) {
    const source = card(page, id);
    await source.scrollIntoViewIfNeeded();
    const target = page.locator("#board .slot.empty").first();
    const before = await target.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return { y: scrollY, visible: rect.top >= 0 && rect.bottom <= innerHeight };
    });
    await activate(source);
    await expect(source).toHaveAttribute("aria-pressed", "true");
    await expect(source).toHaveClass(/selected/);
    await expect(target).toBeInViewport({ ratio: 1 });
    if (before.visible) expect(await page.evaluate(() => scrollY)).toBe(before.y);
    await activate(slot);
    await expect(slot).toHaveClass(new RegExp(result));
    await expect(page.locator("#feedback")).toContainText(message);
    await expect(source).toHaveAttribute("aria-disabled", "true");
    await expect(page.locator('#cards [aria-pressed="true"]')).toHaveCount(0);
  }
  await expect(card(page, "c2")).toBeEnabled();
  await expect(page.locator("#progress")).toHaveText("1 / 15 richtig");
});

for (const cancel of [false, true]) {
  test(cancel ? "Escape oder Touch-Abbruch räumt den Drag auf" : "Druck, Aufnahme, Ziel und Drop sind nachvollziehbar",
    async ({ page, isMobile }) => {
      await openBoard(page, isMobile);
      const jump = page.getByRole("link", { name: "Zu den Wortkarten" });
      if (isMobile) await jump.tap();
      else await jump.click();
      const source = page.locator("#cards .card").first();
      await expect(firstSlot(page)).not.toBeInViewport();
      const label = (await source.innerText()).trim();
      const slot = firstSlot(page);
      const input = await pointer(page, isMobile);
      const start = await center(isMobile ? source.locator(".grip") : source);
      const before = await page.evaluate(() => scrollY);
      const pressStyle = () => source.evaluate(el => {
        const css = getComputedStyle(el);
        return [css.transform, css.scale, css.boxShadow];
      });
      if (!isMobile) await source.hover();
      const resting = await pressStyle();
      await input.down(start);
      await expect.poll(pressStyle).not.toEqual(resting);
      await input.move({ x: start.x + 18, y: start.y - 20 });
      await expect(source).toHaveClass(/dragging/);
      await expect(page.locator(".drag-preview")).toBeVisible();
      await expect(page.locator(".slot.is-valid-target")).toHaveCount(15);
      // Holding the pointer still at the edge must bring a distant row into reach.
      await input.move({ x: start.x, y: 12 });
      await expect(slot).toBeInViewport({ ratio: 1, timeout: 10000 });
      expect(await page.evaluate(() => scrollY)).toBeLessThan(before);
      await input.move({ x: start.x, y: 180 });
      await input.move(await center(slot));
      await expect(slot).toHaveClass(/drag-over/);
      if (cancel) await input.cancel();
      else await input.release();
      await expect(page.locator(".drag-preview, .dragging, .drag-over, .is-valid-target, .is-dragging")).toHaveCount(0);
      await expect(page.locator(".slot.empty")).toHaveCount(cancel ? 15 : 14);
      await expect(source).toHaveAttribute("aria-disabled", String(!cancel));
      if (!cancel) await expect(slot).toHaveText(label);
    });
}

test("Reduzierte Bewegung erhält den sichtbaren Tastaturfokus ohne Einrastanimation", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openBoard(page, isMobile);
  const source = card(page, "c1");
  const target = firstSlot(page);
  await source.press("Space");
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await expect(target).toHaveCSS("outline-style", /solid|double|dashed/);
  expect(await target.evaluate(el => parseFloat(getComputedStyle(el).outlineWidth))).toBeGreaterThanOrEqual(2);
  await page.keyboard.press("Enter");
  await expect(target).toHaveClass(/correct/);
  await expect(target).toBeFocused();
  const help = page.locator('[data-slot-key="s1"]');
  await expect(help).toBeVisible();
  expect(await help.evaluate(el => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return document.elementFromPoint(left + width / 2, top + height / 2) === el;
  })).toBe(true);
  for (const control of [target, source]) {
    const durations = await control.evaluate(el => {
      const css = getComputedStyle(el);
      return [css.transitionDuration, css.animationDuration].flatMap(list =>
        list.split(",").map(value => parseFloat(value) * (value.endsWith("ms") ? 1 : 1000)));
    });
    expect(Math.max(...durations)).toBeLessThanOrEqual(1);
    expect(await control.evaluate(el => el.getAnimations().filter(a =>
      a.playState === "running" && a.effect.getComputedTiming().activeDuration > 1).length)).toBe(0);
  }
});

test("Glas bleibt auf den Karten, der Systemkontrast erhält Auswahl und Fokus", async ({ page, isMobile }) => {
  await openBoard(page, isMobile);
  const source = card(page, "c2");
  await expect(source).toHaveCSS("background-image", /radial-gradient/);
  await expect(source).toHaveCSS("touch-action", "pan-y");
  await expect(source.locator(".grip")).toHaveCSS("touch-action", "none");
  await expect(page.locator("#cards canvas")).toHaveCount(0);

  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await expect(source).toHaveCSS("background-image", "none");
  await source.press("Enter");
  await expect(source).toHaveAttribute("aria-pressed", "true");
  const surface = (item) => item.evaluate(el => getComputedStyle(el).backgroundColor);
  expect(await surface(source)).not.toBe(await surface(card(page, "c3")));
  await page.keyboard.press("Escape");
  await expect(source).toBeFocused();
  await expect(source).toHaveCSS("outline-style", "solid");
  await expect(source).toHaveCSS("transform", "none");
  await source.press("Space");
  await page.keyboard.press("Enter");
  await expect(source).toHaveCSS("text-decoration-line", "line-through");
  await expect(source.locator(".grip")).toBeHidden();
});

test("Der Ziehgriff erreicht nach Richtungswechsel auch die letzte Station", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openBoard(page, isMobile);
  await page.setViewportSize({ width: 390, height: 640 });
  const jump = page.getByRole("link", { name: "Zu den Wortkarten" });
  if (isMobile) await jump.tap();
  else await jump.click();
  const source = page.locator("#cards .card").first();
  const start = await center(source.locator(".grip"));
  const last = page.locator('[data-key="s15"]');
  const input = await pointer(page, isMobile);
  await input.down(start);
  await input.move({ x: start.x, y: 8 });
  await expect(firstSlot(page)).toBeInViewport({ ratio: 1, timeout: 10000 });
  await expect(last).not.toBeInViewport();
  await input.move({ x: start.x, y: 632 });
  await expect(last).toBeInViewport({ ratio: 1, timeout: 10000 });
  // A fully visible slot can still be in the 88px auto-scroll zone. Moving
  // back into that zone would scroll the slot away before pointerup.
  await expect.poll(() => last.evaluate(el =>
    innerHeight - el.getBoundingClientRect().bottom
  ), { timeout: 10000 }).toBeGreaterThanOrEqual(88);
  await input.move({ x: start.x, y: 360 });
  await input.move(await center(last));
  await expect(last).toHaveClass(/drag-over/);
  await input.release();
  await expect(last).toHaveText((await source.innerText()).trim());
  await expect(page.locator(".drag-preview, .drag-over, .dragging")).toHaveCount(0);
});

test("Vom letzten Griff zur ersten Station mit Abstand zum Systemrand", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Prüft Touch im flachen Querformat");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto("/");
  await page.getByRole("link", { name: "Zum Flussdiagramm", exact: true }).tap();
  await page.getByRole("link", { name: "Zu den Wortkarten" }).tap();
  const source = page.locator("#cards .card").last();
  await source.evaluate(el => el.scrollIntoView({ block: "center" }));
  const grip = source.locator(".grip");
  const start = await center(grip);
  const box = await grip.boundingBox();
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  const slot = firstSlot(page);
  expect((await slot.boundingBox()).y).toBeLessThan(-800);
  const input = await pointer(page, true);
  await input.down(start);
  await input.move({ x: start.x, y: 48 });
  // Wait until the first row has left the scrolling zone before releasing.
  await expect.poll(async () => (await slot.boundingBox()).y, { timeout: 10000 }).toBeGreaterThanOrEqual(80);
  await input.move(await center(slot));
  await expect(slot).toHaveClass(/drag-over/);
  await input.release();
  await expect(slot).toHaveText((await source.innerText()).trim());
  await expect(page.locator(".drag-preview, .dragging")).toHaveCount(0);
});

test("Seitlicher Sicherheitsabstand und langer Kartentext im Querformat", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Prüft Touch mit simuliertem Displayausschnitt");
  await page.setViewportSize({ width: 844, height: 390 });
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setSafeAreaInsetsOverride", { insets: { left: 54, right: 0 } });
  await page.goto("/");
  await page.getByRole("link", { name: "Zum Flussdiagramm", exact: true }).tap();
  const board = await page.locator("#boardViewport").boundingBox();
  expect(board.x).toBeGreaterThanOrEqual(54);
  expect(board.x + board.width).toBeLessThanOrEqual(844 - 54);
  await page.getByRole("link", { name: "Zu den Wortkarten" }).tap();
  const source = card(page, "c4");
  await source.evaluate(el => el.scrollIntoView({ block: "center" }));
  const input = await pointer(page, true);
  await input.down(await center(source.locator(".grip")));
  await input.move({ x: 412, y: 132 });
  await expect(page.locator(".drag-preview")).toBeInViewport({ ratio: 1 });
  await input.cancel();
  await expect(page.locator(".drag-preview")).toHaveCount(0);
});
