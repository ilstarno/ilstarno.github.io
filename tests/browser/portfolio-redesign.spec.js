import { test, expect } from '@playwright/test';

test('portfolio leads to production work without external navigation', async ({ page }) => {
  await page.goto('/');
  const feature = page.getByRole('link', { name: 'Security across cloud platforms', exact: true });
  await expect(feature).toBeVisible();
  await feature.click();
  await expect(page).toHaveURL(/\/work\/#production-monitoring$/);
  await expect(page.locator('#production-monitoring')).toHaveText('Security across cloud platforms');
});

test('portfolio keeps the existing contact and links to the Orchestrata product', async ({ page }) => {
  await page.goto('/');
  const contact = page.getByRole('link', { name: 'Contact on LinkedIn', exact: true });
  await expect(contact).toHaveAttribute('href', 'https://www.linkedin.com/in/indrit-z-3b6b8ba6/');
  await page.goto('/projects/orchestrata/');
  await expect(page.getByRole('link', { name: 'Visit the Orchestrata website' })).toHaveAttribute('href', 'https://ilstarno.github.io/Orchestrata/');
});
