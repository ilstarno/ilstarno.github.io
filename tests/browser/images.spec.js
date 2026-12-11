import { test, expect } from '@playwright/test';

test('editorial photographs retain attribution and social covers stay available', async ({ page }) => {
  await page.goto('/blog/anna-komnene-historian/');
  const cover = page.locator('meta[property="og:image"]');
  const url = new URL(await cover.getAttribute('content'));
  expect((await page.request.get(url.pathname)).ok()).toBe(true);
  await expect(page.locator('.reading .article-cover:not(.historical-photo)')).toHaveCount(0);

  await page.goto('/blog/anna-komnene-dyrrhachium/');
  const figures = page.locator('.reading figure:has(img[src*="wikimedia"])');
  expect(await figures.count()).toBeGreaterThan(0);
  for (const figure of await figures.all()) {
    const img = figure.locator('img');
    await expect(img).toHaveAttribute('width', /^[1-9]\d*$/);
    await expect(img).toHaveAttribute('height', /^[1-9]\d*$/);
    await expect(figure.locator('figcaption')).toContainText('Commons');
  }
});
