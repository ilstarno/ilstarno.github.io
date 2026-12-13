import { test, expect } from '@playwright/test';

test('a 320px phone reaches call recovery without scrolling past the hero', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const outage = page.locator('#architecture-in-practice').getByText('Browser disconnects', { exact: true });
  await expect(outage).toBeInViewport({ ratio: 0.98 });
  await outage.click();
  await expect(page.getByText('Call still live', { exact: true })).toBeVisible();
});

test('Work leads with production evidence and keeps its section links', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/work/');
  const evidence = page.getByRole('heading', { name: 'Security across cloud platforms' });
  const index = page.getByRole('navigation', { name: 'On this page' });
  const beforeIndex = await evidence.evaluate(node =>
    Boolean(node.compareDocumentPosition(document.querySelector('.section-index')) & Node.DOCUMENT_POSITION_FOLLOWING)
  );
  expect(beforeIndex).toBe(true);
  await index.getByRole('link', { name: 'Coordinating deliveries' }).click();
  await expect(page).toHaveURL(/#logistics$/);
});

test('Commodo points readers to its public development update', async ({ page }) => {
  await page.goto('/projects/commodo-ai/');
  const cta = page.getByRole('link', { name: 'Read the Commodo AI development update', exact: true });
  await expect(cta).toHaveAttribute('href', '/blog/commodo-consumer-device-models/');
  await cta.click();
  await expect(page).toHaveURL(/\/blog\/commodo-consumer-device-models\/$/);
});
