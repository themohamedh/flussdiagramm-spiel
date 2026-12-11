import { test, expect } from '@playwright/test';

test('original glass preserves native game controls and navigation', async ({ page }) => {
  const criticalErrors = [];
  page.on('pageerror', error => criticalErrors.push(error.message));
  await page.goto('./');
  const start = page.getByRole('link', { name: 'Zum Flussdiagramm', exact: true });
  const sound = page.locator('#soundToggle');
  await expect(start).toHaveCount(1);
  await expect(start).toHaveAttribute('data-glass-host', '');
  await expect(page.locator('#checkBtn > canvas[aria-hidden="true"]')).toHaveCount(1);
  await expect(page.locator('#solveBtn')).toBeDisabled();
  await expect(page.locator('#solveBtn > canvas')).toHaveCount(0);
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await expect(sound).toContainText('Ton aus');
  await expect(sound.locator('canvas')).toHaveCount(1);
  await start.click();
  await expect(page).toHaveURL(/#boardViewport$/);
  expect(criticalErrors).toEqual([]);
});

test('native controls stay usable without WebGL2 and in forced colors', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...rest) {
      return type === 'webgl2' ? null : original.call(this, type, ...rest);
    };
  });
  await page.goto('./');
  const check = page.getByRole('button', { name: 'Prüfen', exact: true });
  await expect(check.locator('canvas')).toHaveCount(1);
  await expect(check).not.toHaveAttribute('data-glass-ready', '');
  await expect(check).toBeEnabled();
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(check.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Zum Flussdiagramm', exact: true })).toHaveAttribute('data-liquid-link', '');
  await check.focus();
  await check.press('Enter');
  await expect(check).toBeFocused();
});

test('mode lenses keep native selection and the study controls remain reachable', async ({ page }) => {
  await page.goto('./');
  const learn = page.getByRole('button', { name: 'Lernmodus', exact: true });
  const exam = page.getByRole('button', { name: 'Prüfungsmodus', exact: true });
  await expect(learn).toHaveAttribute('aria-pressed', 'true');
  await expect(learn.locator('canvas[aria-hidden="true"]')).toHaveCount(1);
  await exam.focus();
  await exam.press('Space');
  await expect(exam).toBeFocused();
  await expect(exam).toHaveAttribute('aria-pressed', 'true');
  await expect(learn).toHaveAttribute('aria-pressed', 'false');
  if (page.viewportSize().width < 600) {
    const restart = await page.locator('#resetBtn').boundingBox();
    const solution = await page.locator('#solveBtn').boundingBox();
    const check = await page.locator('#checkBtn').boundingBox();
    expect(restart.y).toBe(solution.y);
    expect(Math.abs(restart.width - solution.width)).toBeLessThan(1);
    expect(check.width).toBeGreaterThan(restart.width * 2);
  }
  const jump = page.getByRole('link', { name: 'Zu den Wortkarten', exact: true });
  await expect(jump).toBeVisible();
  expect(await jump.evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await jump.click();
  await expect(page).toHaveURL(/#cardsTitle$/);
  await expect(page.locator('.more-info')).toBeHidden();
  await learn.click();
  const info = page.locator('.more-info summary');
  await info.focus();
  await info.press('Space');
  await expect(page.locator('.more-info')).toHaveAttribute('open', '');
  await exam.click();
  await expect(page.locator('.more-info')).toBeHidden();
  await expect(page.locator('.more-info')).not.toHaveAttribute('open', '');
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(exam.locator('canvas')).toHaveCount(0);
  await expect(exam).toHaveAttribute('aria-pressed', 'true');
});
