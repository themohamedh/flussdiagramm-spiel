// Diagnostic only. rAF cadence is a browser scheduling metric, not GPU throughput.
import { chromium } from "@playwright/test";

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN,
  args: process.env.TONI_WEBGL === "1"
    ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    : ["--disable-webgl"]
});

try {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await browser.newPage({
      viewport: { width, height }, hasTouch: width < 720, serviceWorkers: "block"
    });
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    await page.route("**/api/tarif-toni-chat", async route => {
      await pending;
      await route.fulfill({ json: { reply: "Testantwort", kind: "ai" } });
    });
    await page.goto("http://127.0.0.1:4173/");
    await page.locator("#toniOpenBtn:visible, .t-open-chat:visible").click();
    await page.locator("#toniDock").evaluate(node => node.scrollIntoView({ block: "center" }));
    await page.waitForFunction(() => document.querySelector("#toniDock").dataset.motion === "neutral");
    await page.waitForTimeout(process.env.TONI_WEBGL === "1" ? 6500 : 1500);
    for (const state of ["neutral", "thinking"]) {
      if (state === "thinking") {
        await page.locator(".tarif-toni__input").fill("Tarifvertrag?");
        await page.locator(".tarif-toni__send").click();
        await page.waitForTimeout(700);
      }
      const result = await page.evaluate(async expected => {
        const dock = document.querySelector("#toniDock");
        const frame = () => new Promise(requestAnimationFrame);
        const intervals = [];
        let previous = await frame();
        const start = previous;
        while (previous - start < 4000) {
          if (dock.dataset.motion !== expected || dock.classList.contains("is-still")) {
            throw new Error("Unexpected or hidden animation state");
          }
          const now = await frame();
          intervals.push(now - previous);
          previous = now;
        }
        intervals.sort((a, b) => a - b);
        const quantile = q => +intervals[Math.ceil(intervals.length * q) - 1].toFixed(1);
        return {
          frames: intervals.length, fps: +(1000 * intervals.length / (previous - start)).toFixed(1),
          medianMs: quantile(.5), p95Ms: quantile(.95), maxMs: quantile(1),
          missed25ms: intervals.filter(ms => ms > 25).length,
          glassReady: !!document.querySelector("[data-glass-ready]"),
          adaptiveFallback: document.documentElement.dataset.glassPerformance === "fallback"
        };
      }, state);
      console.log(JSON.stringify({ browser: browser.version(), width, height, state, ...result }));
    }
    release();
    await page.getByText("Testantwort").waitFor();
    await page.close();
  }
} finally {
  await browser.close();
}
