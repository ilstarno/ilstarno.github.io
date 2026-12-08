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

test('integration references remain readable without unverified brand artwork',async({page})=>{await page.goto('/');await expect(page.locator('.editorial-integrations')).toContainText('Salesforce');await expect(page.locator('.brand-mention')).toHaveCount(0);await page.goto('/projects/pdfshield/');await expect(page.locator('main')).toContainText('Salesforce');await expect(page.locator('.brand-mention')).toHaveCount(0);await page.goto('/blog/donation-of-constantine/');await expect(page.locator('.reading .brand-mention')).toHaveCount(0);});

test('document workflow changes output',async({page})=>{await page.goto('/');const flow=page.locator('.editorial-project:has(a[href="/projects/pdfshield/"]) .project-flow');await expect(flow).toHaveAttribute('data-ready','true');await flow.getByRole('button',{name:'Data',exact:true}).click();await expect(flow.getByRole('button',{name:'Data',exact:true})).toHaveAttribute('aria-pressed','true');await expect(flow.locator('pre')).toContainText('customerRef');await expect(flow.locator('pre')).not.toContainText('annualValue');expect(JSON.parse(await flow.locator('pre').textContent())).toEqual({agreement:1042,customerRef:'C-018',status:'draft'});});


import home from '../../content/editorial-home.json' with {type:'json'};
test('all workflow tabs show icons and exact configured output',async({page})=>{
 await page.goto('/');
 for(const project of home.projects.filter(p=>p.steps)){
  const flow=page.locator('.editorial-project').filter({has:page.locator('a[href="'+project.href+'"]')}).locator('.project-flow');
  await expect(flow).toHaveAttribute('data-ready','true');
  for(const step of project.steps){
   const button=flow.getByRole('button',{name:step.title,exact:true});
   await expect(button.locator('svg')).toBeVisible();
   await button.click();
   await expect(button).toHaveAttribute('aria-pressed','true');
   const expected=step.example.replaceAll(String.fromCharCode(92)+'n',String.fromCharCode(10));
   await expect.poll(()=>flow.locator('pre').textContent()).toBe(expected);
   const output=await flow.locator('pre').textContent();
   expect(output).not.toContain(String.fromCharCode(92)+'n');
   if(output.trim().startsWith('{'))expect(()=>JSON.parse(output)).not.toThrow();
  }
 }
});
