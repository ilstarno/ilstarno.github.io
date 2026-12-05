import {test,expect} from '@playwright/test';
test('article metadata and share links',async({page})=>{
 await page.goto('/blog/the-value-of-understanding/');
 await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content','article');
 await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content','The value of understanding');
 const canonical=await page.locator('link[rel="canonical"]').getAttribute('href');
 await page.locator('header').getByRole('button',{name:/Share/}).click();
 const dialog=page.getByRole('dialog',{name:/Share/});
 await expect(dialog.getByRole('link',{name:'LinkedIn'})).toHaveAttribute('href','https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(canonical));
 await expect(dialog.getByRole('textbox',{name:'Page link'})).toHaveValue(canonical);
});
