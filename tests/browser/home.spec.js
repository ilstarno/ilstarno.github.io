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
  await expect(page.getByRole('link', { name: 'Discuss a contract on LinkedIn' })).toHaveAttribute('href', /^https:\/\/www\.linkedin\.com\/in\//);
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
  const menu = page.getByLabel('Menu and reading preferences');
  await menu.click();
  await page.getByLabel('Theme').selectOption('dark');
  expect(await background()).toBe(dark);
  await page.goto('/blog/');
  expect(await background()).toBe(dark);
  await menu.click();
  await page.getByLabel('Theme').selectOption('system');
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
