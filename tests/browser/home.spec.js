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

test('navy and platinum themes',async({page})=>{
 await page.goto('/');
 for(const [theme,color] of [['dark','rgb(8, 20, 38)'],['light','rgb(245, 248, 252)']]){
  await page.evaluate(t=>{localStorage.setItem('site-theme',t);document.documentElement.dataset.theme=t},theme);
  await expect(page.locator('body')).toHaveCSS('background-color',color);
  await page.goto('/blog/');await expect(page.locator('body')).toHaveCSS('background-color',color);
  await page.goto('/');
 }
});

test('brand icons are embedded locally',async({page})=>{await page.goto('/projects/pdfshield/');await expect(page.locator('.brand-mention').filter({hasText:'Salesforce'}).first().locator('svg')).toBeVisible();});

test('document workflow changes output',async({page})=>{await page.goto('/');const flow=page.locator('.editorial-project:has(a[href="/projects/pdfshield/"]) .project-flow');await expect(flow).toHaveAttribute('data-ready','true');await flow.getByRole('button',{name:'Data',exact:true}).click();await expect(flow.getByRole('button',{name:'Data',exact:true})).toHaveAttribute('aria-pressed','true');await expect(flow.locator('pre')).toContainText('annualValue');});

test('workflow examples render real line breaks and valid JSON',async({page})=>{
 await page.goto('/');
 for(const flow of await page.locator('.project-flow').all()){
  await expect(flow).toHaveAttribute('data-ready','true');
  for(const button of await flow.getByRole('button').all()){
   await button.click();await expect(button).toHaveAttribute('aria-pressed','true');
   const output=await flow.locator('pre').textContent();expect(output).not.toContain('\\n');
  }
 }
 const pdf=page.locator('.editorial-project:has(a[href="/projects/pdfshield/"]) .project-flow');
 await pdf.getByRole('button',{name:'Data',exact:true}).click();
 await expect(pdf.locator('pre')).toContainText('annualValue');
 expect(JSON.parse(await pdf.locator('pre').textContent()).annualValue).toBe(12000);
});

test('workflow examples preserve real line breaks and valid JSON',async({page})=>{
 await page.goto('/');const flow=page.locator('.editorial-project:has(a[href="/projects/pdfshield/"]) .project-flow');await expect(flow).toHaveAttribute('data-ready','true');
 const output=flow.locator('pre');expect(await output.textContent()).toContain('\n');expect(await output.textContent()).not.toContain('\\n');
 await flow.getByRole('button',{name:'Data',exact:true}).click();await expect(output).toContainText('annualValue');
 expect(JSON.parse(await output.textContent())).toMatchObject({annualValue:12000,currency:'EUR'});
});

test('workflow examples contain real line breaks and valid JSON',async({page})=>{
 await page.goto('/');
 for(const flow of await page.locator('.project-flow').all()){
  await expect(flow).toHaveAttribute('data-ready','true');
  for(const button of await flow.getByRole('button').all()){
   await button.click();
   const output=await flow.locator('pre').textContent();
   expect(output).not.toContain(String.fromCharCode(92)+'n');
   expect(output).toContain(String.fromCharCode(10));
   if(output.trim().startsWith('{'))expect(()=>JSON.parse(output)).not.toThrow();
  }
 }
});
