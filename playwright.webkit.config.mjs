import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4189";
export default defineConfig({
  testDir: "./tests/webkit",
  workers: 1,
  retries: 0,
  timeout: 100_000,
  expect: { timeout: 12_000 },
  reporter: "list",
  use: {
    baseURL,
    browserName: "webkit",
    serviceWorkers: "allow",
    reducedMotion: "no-preference",
    launchOptions: { executablePath: process.env.WEBKIT_BIN },
    screenshot: "only-on-failure"
  },
  webServer: {
    command: "node scripts/serve-static.mjs --port=4189",
    url: baseURL,
    reuseExistingServer: false
  },
  projects: ["iPhone 13", "iPad Pro 11"].map(name => ({
    name: "webkit-" + name,
    use: devices[name]
  }))
});
