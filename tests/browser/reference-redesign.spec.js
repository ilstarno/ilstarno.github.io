import { test, expect } from '@playwright/test';

for (const width of [320, 375, 1280]) {
  test(`reference pages fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const route of ['/about/', '/work/', '/projects/', '/projects/orchestrata/', '/projects/commodo-ai/', '/projects/pdfshield/', '/projects/zarkwaf/', '/projects/pgshield/']) {
      await page.goto(route);
      await expect(page.locator('main h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(width);
    }
  });
}

test('the project index links to all active work and preserves historical projects', async ({ page }) => {
  await page.goto('/projects/');
  const projects = page.locator('.reference-project-index');
  await expect(projects.locator('h3 a')).toHaveCount(5);
  await expect(page.getByRole('heading', { name: 'Earlier work' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Eagle programming language (2016)' })).toBeVisible();
});
