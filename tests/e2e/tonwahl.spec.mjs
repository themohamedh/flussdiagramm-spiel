import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Record both playback paths without starting media or Web Audio oscillators.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.soundCalls = [];
    HTMLMediaElement.prototype.play = async function () {
      window.soundCalls.push({ src: this.src, volume: this.volume, rate: this.playbackRate });
    };
    OscillatorNode.prototype.start = function () {
      window.soundCalls.push({ type: this.type, frequency: this.frequency.value });
    };
    OscillatorNode.prototype.stop = () => {};
  });
  await page.goto("/");
});

async function place(page, card, field) {
  await page.locator(`#cards [data-card-id="${card}"]`).click();
  await page.evaluate(() => { window.soundCalls.length = 0; });
  const slot = page.locator(`.slot[data-key="${field}"]`);
  await slot.click();
  await expect(slot).not.toHaveClass(/\bempty\b/);
  return page.evaluate(() => window.soundCalls);
}

test("Tonwahl bleibt beim Neuladen erhalten und steuert den Einsetzton", async ({ page }) => {
  const toggle = page.locator("#soundToggle");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toContainText("Ton aus");
  expect(await place(page, "c1", "s1")).toEqual([]);
  await toggle.click();
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toContainText("Ton an");
  const calls = await place(page, "c1", "s1");
  expect(calls).toEqual([expect.objectContaining({ src: new URL("/Flow-Confirm.mp3", page.url()).href })]);
  const response = await page.request.get(calls[0].src);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("audio/mpeg");
  expect((await response.body()).equals(readFileSync(new URL("../../Flow-Confirm.mp3", import.meta.url)))).toBe(true);
});

test("Im Prüfungsmodus klingen richtige und falsche Zuordnungen gleich", async ({ page }) => {
  await page.locator("#modeExamBtn").click();
  const correct = await place(page, "c1", "s1");
  const incorrect = await place(page, "c2", "s3");
  expect(correct).toEqual([expect.objectContaining({ src: new URL("/Flow-Confirm.mp3", page.url()).href })]);
  expect(incorrect).toEqual(correct);
  await expect(page.locator(".slot.correct, .slot.wrong")).toHaveCount(0);
});
