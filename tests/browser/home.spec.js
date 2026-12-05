import {test,expect} from '@playwright/test';
test('hero is visible without obstruction',async({page},info)=>{
 await page.goto('/');const hero=page.locator('h1');await expect(hero).toBeVisible();
 expect(await hero.evaluate(el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return hit===el||el.contains(hit)})).toBeTruthy();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await expect(page.locator('canvas')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('homepage.png'),fullPage:true});
});
test('project links and cookie-free footer',async({page,context})=>{
 await page.goto('/');await page.locator('.editorial-project').getByRole('link',{name:'pdfShield ↗',exact:true}).click();
 await expect(page).toHaveURL(/projects\/pdfshield\//);
 await expect(page.locator('.footer-privacy')).toContainText('Cookie-free website');
 expect(await context.cookies()).toEqual([]);
});
test('shared theme',async({page})=>{
 await page.goto('/');const bg=await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor);
 await page.goto('/blog/');expect(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(bg);
});
