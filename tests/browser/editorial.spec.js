import { test, expect } from '@playwright/test';

const routes = ['/', '/work/', '/projects/', '/projects/pdfshield/', '/about/', '/blog/', '/personal/', '/blog/donation-of-constantine/', '/blog/the-day-the-web-became-public/', '/404.html'];

test('all representative templates reflow at five widths in both themes', async ({ page }) => {
  test.setTimeout(90_000);
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      for (const route of routes) {
        const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
        expect(response.ok(), route).toBe(true);
        await expect(page.getByRole('main')).toBeVisible();
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), route + ' at ' + width).toBeLessThanOrEqual(width + 1);
      }
    }
  }
});

test('keyboard discovers the skip link, opens navigation and restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  const menu = page.getByLabel('Menu and reading preferences');
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
});

test('essential navigation and writing are available without scripts', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4321/');
    await page.getByLabel('Menu and reading preferences').click();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Essays' }).click();
    await expect(page.getByRole('heading', { name: 'Personal essays', level: 1 })).toBeVisible();
    await page.locator('.entry h3 a').first().click();
    await expect(page.locator('article.reading p').first()).toBeVisible();
  } finally { await context.close(); }
});

test('experience section links lead to real headings, not Markdown markers', async ({ page }) => {
  await page.goto('/work/');
  const sections = page.getByRole('navigation', { name: 'On this page' });
  await sections.getByRole('link', { name: 'Connecting communications systems' }).click();
  await expect(page).toHaveURL(/#communications$/);
  await expect(page.locator('#communications')).toHaveText('Connecting communications systems');
  await expect(page.locator('main')).not.toContainText('{#communications}');
});

test('wide technical tables can scroll with the keyboard without scrolling the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/blog/the-day-the-web-became-public/');
  const tables = page.locator('.table-scroll');
  const index = await tables.evaluateAll(nodes => nodes.findIndex(el => el.scrollWidth > el.clientWidth));
  expect(index).toBeGreaterThanOrEqual(0);
  const table = tables.nth(index);
  await table.focus();
  await expect(table).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => table.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.scrollX)).toBe(0);
});

test('phone navigation opens below the masthead without covering the page', async ({ page }) => {
  for (const width of [320, 360, 390, 430, 736]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toBeVisible();
    const closed = await heading.boundingBox();
    const trigger = page.getByLabel('Menu and reading preferences');
    await trigger.click();
    const panel = await page.locator('.menu-panel').boundingBox();
    const opened = await heading.boundingBox();
    expect(panel.x).toBeLessThan(40);
    expect(panel.width).toBeGreaterThan(width * .85);
    expect(opened.y).toBeGreaterThanOrEqual(panel.y + panel.height);
    expect(opened.y).toBeGreaterThan(closed.y + 140);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' }).click();
    await expect(page).toHaveURL(/\/work\/$/);
    await expect(page.locator('details.site-menu')).not.toHaveAttribute('open', /.*/);
  }
});

test('desktop navigation stays visible and preferences do not shift the page', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');
  const heading = page.getByRole('heading', { level: 1 });
  const before = await heading.boundingBox();
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' })).toBeVisible();
  await page.getByLabel('Menu and reading preferences').click();
  await expect(page.getByLabel('Theme')).toBeVisible();
  expect((await heading.boundingBox()).y).toBe(before.y);
});
