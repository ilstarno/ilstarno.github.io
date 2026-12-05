import {test,expect} from '@playwright/test';
test('hero is readable and fits viewport',async({page},info)=>{
  await page.goto('/');
  const hero=page.locator('h1');
  await expect(hero).toBeVisible();
  await hero.scrollIntoViewIfNeeded();
  const bounds=await hero.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x+bounds.width).toBeLessThanOrEqual(page.viewportSize().width+1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width+1);
  await page.screenshot({path:info.outputPath('homepage.png'),fullPage:true});
});
test('project navigation works',async({page})=>{
  await page.goto('/');
  await page.getByRole('button',{name:'Next project'}).click();
  await expect(page.locator('[data-chapter="1"]')).toBeInViewport();
});
test('theme is shared',async({page})=>{
  await page.goto('/');
  const background=await page.locator('body').evaluate(node=>getComputedStyle(node).backgroundColor);
  await page.goto('/projects/orchestrata/');
  expect(await page.locator('body').evaluate(node=>getComputedStyle(node).backgroundColor)).toBe(background);
});
