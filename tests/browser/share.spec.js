import {test,expect} from '@playwright/test';
test('article metadata and share links',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'share',{configurable:true,value:undefined}));
 await page.goto('/blog/the-value-of-understanding/');
 await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content','article');
 await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content','The value of understanding');
 await expect(page.locator('meta[property="og:image:type"]')).toHaveAttribute('content','image/jpeg');
 const image=await page.locator('meta[property="og:image"]').getAttribute('content');
 expect((await page.request.get(new URL(image).pathname)).ok()).toBeTruthy();
 const canonical=await page.locator('link[rel="canonical"]').getAttribute('href');
 await page.locator('header').getByRole('button',{name:/Share/}).click();
 const dialog=page.getByRole('dialog',{name:/Share/});
 await expect(dialog.getByRole('link',{name:'Open LinkedIn'})).toHaveAttribute('href','https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(canonical));
 await expect(dialog.getByRole('textbox',{name:'Page link'})).toHaveValue(canonical);
 await dialog.getByRole('button',{name:'Instagram',exact:true}).click();
 await expect(dialog.getByRole('link',{name:'Save image'})).toBeVisible();
 await expect(dialog.getByRole('link',{name:'Open WhatsApp'})).toHaveAttribute('href',/wa\.me/);
});

test('native sharing receives canonical link directly',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
  Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.sharedData=data;}});
 });
 await page.goto('/blog/the-value-of-understanding/');
 const canonical=await page.locator('link[rel="canonical"]').getAttribute('href');
 await page.locator('header').getByRole('button',{name:/Share/}).click();
 await expect.poll(()=>page.evaluate(()=>window.sharedData?.url)).toBe(canonical);
 await expect(page.getByRole('dialog',{name:/Share/})).toHaveCount(0);
});
test('native sharing rejection falls back to links',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
  Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('Blocked','NotAllowedError');}});
 });
 await page.goto('/blog/the-value-of-understanding/');
 await page.locator('header').getByRole('button',{name:/Share/}).click();
 await expect(page.getByRole('link',{name:'Open LinkedIn'})).toBeVisible();
});
test('cancelling native sharing does not open fallback',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
  Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{window.shareCancelled=true;throw new DOMException('Cancelled','AbortError');}});
 });
 await page.goto('/blog/the-value-of-understanding/');
 await page.locator('header').getByRole('button',{name:/Share/}).click();
 await expect.poll(()=>page.evaluate(()=>window.shareCancelled)).toBe(true);
 await expect(page.getByRole('dialog',{name:/Share/})).toHaveCount(0);
});
