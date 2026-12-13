import { test, expect } from '@playwright/test';

test('technical figures keep their text at full scale on a narrow phone', async ({ page, request }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/blog/commodo-bandwidth-budget/');
  const figure = page.locator('figure.technical-figure').first();
  const viewport = figure.getByRole('region', { name: 'Scrollable diagram' });
  const sizing = await viewport.evaluate(node => ({
    width: node.clientWidth,
    scroll: node.scrollWidth,
    image: node.querySelector('img').getBoundingClientRect().width,
    page: document.documentElement.scrollWidth,
  }));
  expect(sizing.image).toBe(720);
  expect(sizing.scroll).toBeGreaterThan(sizing.width);
  expect(sizing.page).toBe(375);

  await viewport.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => viewport.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);

  const path = '/assets/diagrams/commodo-bandwidth-budget.svg';
  await expect(figure.getByRole('link', { name: 'Open full-size diagram' })).toHaveAttribute('href', path);
  expect((await request.get(path)).ok()).toBeTruthy();
  await expect(figure.locator('figcaption')).toContainText('not an observed performance result');
});

test('the memory article shows its KV diagram once', async ({ page }) => {
  await page.goto('/blog/local-inference-memory/');
  await expect(page.locator('img[src="/assets/diagrams/inference-kv-layout.svg"]')).toHaveCount(1);
  await expect(page.locator('.project-identity-compact a[href="/projects/commodo-ai/"]')).toBeVisible();
});
