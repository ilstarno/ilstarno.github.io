import { test, expect } from '@playwright/test';

test('the 320px no-script menu never covers the share control', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 700 } });
  try {
    const page = await context.newPage();
    await page.goto('/');
    const fallback = page.locator('.mobile-menu-fallback');
    const toggle = fallback.locator('summary');
    const tools = page.locator('.masthead .header-actions');
    const [menu, actions] = await Promise.all([toggle.boundingBox(), tools.boundingBox()]);
    expect(menu).not.toBeNull();
    expect(actions).not.toBeNull();
    expect(actions.x + actions.width).toBeLessThanOrEqual(menu.x + 1);
    await toggle.click();
    await expect(fallback.getByRole('link', { name: 'Work', exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});
