import {test,expect} from '@playwright/test';
import config from '../../content/experience.json' with {type:'json'};
test('hero is visible without obstruction',async({page},info)=>{
 await page.goto('/');
 const hero=page.locator('h1');await expect(hero).toBeVisible();
 const visible=await hero.evaluate(el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return hit===el||el.contains(hit)});
 expect(visible).toBeTruthy();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await page.screenshot({path:info.outputPath('homepage.png'),fullPage:true});
});
test('project selection updates destination',async({page})=>{
 await page.goto('/');
 const project=config.landscape.points[1];
 await page.locator('.landscape-projects').getByRole('button',{name:project.name,exact:true}).click();
 await expect(page.locator('.landscape-detail a')).toHaveAttribute('href',project.href);
});
test('shared theme',async({page})=>{
 await page.goto('/');const bg=await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor);
 await page.goto('/blog/');expect(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(bg);
});
