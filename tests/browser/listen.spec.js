import {test,expect} from '@playwright/test';
test('personal essay exposes narration outside navigation',async({page})=>{
 await page.goto('/personal/');
 await expect(page.locator('.essay-listen').first()).toBeVisible();
 await page.locator('.essay-listen').first().click();
 await expect(page.locator('#listen').getByRole('button',{name:'Listen',exact:true})).toBeVisible();
});
