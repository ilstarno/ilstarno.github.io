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

test('the call trace leads the project list and essays are curated separately', async ({ page }) => {
  await page.goto('/');
  const trace = page.locator('.editorial-intro #architecture-in-practice');
  await expect(trace.getByText('Choose a step to see what changes.')).toBeVisible();
  await expect(trace.locator('details[open]')).toHaveCount(0);
  await trace.getByText('Browser disconnects', { exact: true }).click();
  await expect(trace.getByText('Call still live', { exact: true })).toBeVisible();
  await expect(trace.getByText('Enquiry assigned', { exact: true })).toBeHidden();
  await expect(page.locator('.editorial-home > section').nth(1)).toHaveAttribute('id', 'projects');
  const projects = page.locator('.editorial-project');
  await expect(projects.locator('h3')).toHaveText(['Orchestrata', 'Commodo AI', 'pdfShield']);
  await expect(projects.nth(1).getByRole('link', { name: /Commodo development note/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'All projects' })).toHaveAttribute('href', '/projects/');

  const essays = page.locator('#research section').filter({ has: page.getByRole('heading', { name: 'Personal essays' }) });
  const technical = page.locator('#research section').filter({ has: page.getByRole('heading', { name: 'Technical writing' }) });
  await expect(essays.locator('li a')).toHaveCount(4);
  await expect(essays.getByRole('link', { name: 'What it meant to be a citizen of the Roman Republic' })).toBeVisible();
  await expect(essays.getByRole('link', { name: 'The mathematics of CPU cache locality' })).toHaveCount(0);
  await expect(technical.getByRole('link', { name: 'A result contract for constraint optimization' })).toBeVisible();
});

test('About leads with the architecture decision, then the example and contact', async ({ page }) => {
  await page.goto('/about/');
  const intro = page.locator('main article');
  await expect(intro.locator('p').first()).toContainText('which one gets to change an order?');
  await expect(intro.locator('p').nth(1).locator('a')).toHaveText(['Read the engineering example', 'Contact on LinkedIn']);
  await expect(intro.getByRole('link', { name: 'Read the engineering example' })).toHaveAttribute('href', '/work/#enterprise');
});

test('the call outage control is in view on a 375px phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const trace = page.locator('.editorial-intro #architecture-in-practice');
  await page.evaluate(() => document.fonts.ready);
  for (const step of ['Call starts', 'Browser disconnects']) {
    const bounds = await trace.getByText(step, { exact: true }).boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds.y).toBeGreaterThanOrEqual(0);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(812);
  }
});
