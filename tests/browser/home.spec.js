import { test, expect } from '@playwright/test';
import home from '../../content/editorial-home.json' with { type: 'json' };

test('the introduction is visible without an overlay', async ({ page }) => {
  await page.goto('/');
  const headline = page.getByRole('heading', { name: 'Indrit Zeqiri', level: 1 });
  await expect(headline).toBeVisible();
  const unobstructed = await headline.evaluate(el => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return hit === el || el.contains(hit);
  });
  expect(unobstructed).toBe(true);
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('main').getByRole('link', { name: 'Engineering work', exact: true })).toHaveAttribute('href', '/work/');
  await expect(page.locator('main')).toContainText('Application architecture and integration for businesses that have to keep running while their software changes.');
  await expect(page.locator('main').getByRole('link', { name: 'About and contact', exact: true })).toHaveAttribute('href', '/about/');
  await expect(page.locator('main h2').first()).toHaveText('When the screen loses the call');
  await expect(page.locator('#projects .editorial-project')).toHaveCount(3);
  await expect(page.locator('main')).not.toContainText(/postal operations|discuss a contract|looking for work/i);
});

test('project links and cookie-free footer', async ({ page, context }) => {
  await page.goto('/');
  await page.locator('.editorial-project').getByRole('link', { name: 'pdfShield', exact: true }).click();
  await expect(page).toHaveURL(/projects\/pdfshield\//);
  await expect(page.locator('.footer-privacy')).toContainText('Cookie-free website');
  expect(await context.cookies()).toEqual([]);
  await expect(page.locator('main')).toContainText('Salesforce');
  await expect(page.locator('.brand-mention')).toHaveCount(0);
});

test('theme control follows the system and persists explicit selection', async ({ page }) => {
  const background = () => page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const dark = await background();
  await page.emulateMedia({ colorScheme: 'light' });
  const light = await background();
  expect(light).not.toBe(dark);
  async function openPreferences() {
    const mobile = page.getByRole('button', { name: 'Menu', exact: true });
    if (await mobile.isVisible()) {
      await mobile.click();
      return page.getByRole('dialog', { name: 'Menu' }).getByRole('combobox', { name: 'Theme' });
    }
    await page.getByLabel('Reading preferences').click();
    return page.locator('.menu-panel').getByRole('combobox', { name: 'Theme' });
  }
  await (await openPreferences()).selectOption('dark');
  expect(await background()).toBe(dark);
  await page.goto('/blog/');
  expect(await background()).toBe(dark);
  await (await openPreferences()).selectOption('system');
  expect(await background()).toBe(light);
});

test('worked examples remain interactive on each project page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.project-flow')).toHaveCount(0);
  for (const project of home.projects.filter(p => p.steps)) {
    await page.goto(project.href);
    const flow = page.locator('.project-flow');
    await flow.scrollIntoViewIfNeeded();
    await expect(flow).toHaveAttribute('data-ready', 'true');
    for (const step of project.steps) {
      const button = flow.getByRole('button', { name: step.title, exact: true });
      await expect(button.locator('svg')).toBeVisible();
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      const expected = step.example.replaceAll(String.fromCharCode(92) + 'n', String.fromCharCode(10));
      await expect.poll(() => flow.locator('pre').textContent()).toBe(expected);
      if (expected.trim().startsWith('{')) expect(JSON.parse(expected)).toEqual({ agreement: 1042, customerRef: 'C-018', status: 'draft' });
    }
  }
});

test('the call trace explains all three states without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4321/');
    const trace = page.locator('#architecture-in-practice');
    await expect(trace.getByRole('heading', { name: 'When the screen loses the call' })).toBeVisible();
    await expect(trace.getByText('Enquiry assigned', { exact: true })).toBeVisible();
    await trace.getByText('Browser disconnects', { exact: true }).click();
    await expect(trace.getByText('Call still live', { exact: true })).toBeVisible();
    await expect(trace.getByText('Enquiry assigned', { exact: true })).toBeHidden();
    const reconnect = trace.getByText('Browser reconnects', { exact: true });
    await reconnect.focus();
    await page.keyboard.press('Enter');
    await expect(trace.getByText('Assignment retained', { exact: true })).toBeVisible();
    await expect(trace.getByText('Call still live', { exact: true })).toBeHidden();
    await trace.getByRole('link', { name: 'Read about the architecture' }).click();
    await expect(page).toHaveURL(/\/work\/#communications$/);
  } finally { await context.close(); }
});
