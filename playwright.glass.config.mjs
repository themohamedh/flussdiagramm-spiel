import { defineConfig, devices } from "@playwright/test";
import game from "./playwright.config.mjs";

export default defineConfig({
  ...game,
  testIgnore: [],
  testMatch: "**/glass-render.spec.mjs",
  timeout: 45_000,
  workers: 1,
  use: {
    ...game.use,
    reducedMotion: "reduce",
    launchOptions: {
      executablePath: process.env.CHROMIUM_BIN,
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    }
  },
  projects: [
    { name: "desktop-glass", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1000 } } },
    { name: "tablet-glass", use: { ...devices["iPad Pro 11"], defaultBrowserType: "chromium" } },
    { name: "phone-glass", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } }
  ]
});
