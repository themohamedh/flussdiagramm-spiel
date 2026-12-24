import { test, expect } from "@playwright/test";

const embed = "https://www.youtube-nocookie.com/embed/48ZnZEtWY_4?autoplay=0&playsinline=1";

async function openGame(page, baseURL) {
  const external = [];
  await page.route("**/*", route => {
    const url = route.request().url();
    if (new URL(url).origin === new URL(baseURL).origin) return route.continue();
    external.push(url);
    if (url !== embed) return route.abort();
    return route.fulfill({ contentType: "text/html", body: "<button>Testplayer</button>" });
  });
  await page.goto("/");
  await expect(page.locator("#cards .card")).toHaveCount(15);
  return external;
}

test("Video needs explicit consent each time and is removed in exam mode", async ({ page, baseURL }) => {
  const external = await openGame(page, baseURL);
  const summary = page.locator("#wissen summary");
  const toggle = page.locator("#videoToggle");
  const frame = page.locator("#videoFrame iframe");
  await expect(toggle).toBeHidden();
  await summary.press("Enter");
  await expect(page.locator("#videoNotice")).toContainText("IP-Adresse");
  await expect(summary).toContainText("Streik · ca. 3 Min.");
  await expect(page.locator("#wissen h2")).toHaveText("Streik – einfach erklärt");
  await expect(page.locator("#wissen .film-credit")).toContainText("Hans-Böckler-Stiftung · explainity · 2022");
  await expect(page.locator("#wissen")).toContainText("verbeamtete Lehrkräfte");
  await expect(page.getByRole("link", { name: "Urteil des EGMR" })).toHaveAttribute("href", "https://hudoc.echr.coe.int/?i=001-229726");
  await expect(page.getByRole("link", { name: "Film bei der Stiftung" })).toHaveAttribute("href", "https://www.boeckler.de/de/erklaerfilm-streik-58569.htm");
  await expect(page.getByRole("link", { name: "Film auf YouTube" })).toHaveAttribute("href", "https://www.youtube.com/watch?v=48ZnZEtWY_4");
  await expect(frame).toHaveCount(0);
  expect(external).toEqual([]);

  await toggle.press("Space");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(frame).toHaveAttribute("title", "Streik – einfach erklärt (YouTube)");
  await expect(frame).toHaveAttribute("src", embed);
  await expect(frame).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  await page.frameLocator("#videoFrame iframe").getByRole("button").click();
  expect(external).toEqual([embed]);
  await toggle.press("Enter");
  await expect(frame).toHaveCount(0);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(frame).toBeVisible();
  await summary.click();
  await expect(frame).toHaveCount(0);
  await summary.click();
  await expect(frame).toHaveCount(0);
  await toggle.click();
  await expect(frame).toBeVisible();
  await page.locator("#modeExamBtn").click();
  await expect(page.locator("#wissen")).toBeHidden();
  await expect(page.getByRole("link", { name: "Urteil des EGMR" })).toHaveCount(0);
  await toggle.evaluate(button => button.click());
  await expect(frame).toHaveCount(0);
  await page.locator("#modeLearnBtn").click();
  await expect(summary).toBeVisible();
  await expect(toggle).toBeHidden();
  await expect(frame).toHaveCount(0);
});

test("Video fits small screens and stays unloaded after reconnect", async ({ page, baseURL, context, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  const external = await openGame(page, baseURL);
  const activate = selector => isMobile ? page.tap(selector) : page.click(selector);
  await activate("#wissen summary");
  await activate("#videoToggle");
  await page.frameLocator("#videoFrame iframe").getByRole("button").click();
  for (const width of [320, 390, 820, 844, 1180, 1440]) {
    await page.setViewportSize({ width, height: width === 844 ? 390 : 844 });
    const box = await page.locator("#videoFrame iframe").boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(200);
    expect(box.height).toBeGreaterThanOrEqual(200);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await context.setOffline(true);
  await expect(page.locator("#videoOffline")).toBeVisible();
  await expect(page.locator("#videoToggle")).toBeDisabled();
  await expect(page.locator("#videoFrame iframe")).toHaveCount(0);
  await context.setOffline(false);
  await expect(page.locator("#videoToggle")).toBeEnabled();
  await expect(page.locator("#videoFrame iframe")).toHaveCount(0);
  expect(external).toEqual([embed]);
});
