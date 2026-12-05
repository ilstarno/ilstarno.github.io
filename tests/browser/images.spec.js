import {test,expect} from '@playwright/test';
test('article covers preserve intrinsic aspect ratio',async({page})=>{
 await page.goto('/blog/anna-komnene-historian/');
 const cover=page.locator('.article-cover img');
 await expect(cover).toBeVisible();
 await expect.poll(()=>cover.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
 const ratio=await cover.evaluate(img=>{const r=img.getBoundingClientRect();return Math.abs(r.width/r.height-img.naturalWidth/img.naturalHeight);});
 expect(ratio).toBeLessThan(0.02);
});
