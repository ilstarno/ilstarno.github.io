import {test,expect} from '@playwright/test';
import config from '../../content/experience.json' with {type:'json'};
test('hero is visible and not obscured',async({page},testInfo)=>{
  await page.goto('/');
  const hero=page.locator('h1');
  await expect(hero).toBeVisible();
  await hero.scrollIntoViewIfNeeded();
  const visible=await hero.evaluate(element=>{
    const r=element.getBoundingClientRect();
    const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return hit===element || element.contains(hit);
  });
  expect(visible).toBeTruthy();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await page.screenshot({path:testInfo.outputPath('homepage.png'),fullPage:true});
});
test('project navigation responds',async({page})=>{
  await page.goto('/');
  await page.getByRole('button',{name:config.interaction.next}).click();
  await expect(page.locator('[data-chapter="1"]')).toBeInViewport();
});
test('shared theme is consistent',async({page})=>{
  await page.goto('/');
  const background=await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor);
  await page.goto('/blog/');
  expect(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(background);
});
