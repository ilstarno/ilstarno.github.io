import {test,expect} from '@playwright/test';

test('writing archives expose all catalog entries and recovery links',async({page})=>{
 await page.goto('/blog/');
 const catalog=await page.evaluate(async()=> (await (await fetch('/agent-catalog.json')).json()).filter(d=>d.id.startsWith('blog/')));
 for(const [path,personal,heading,other] of [['/blog/',false,'h2','/personal/'],['/personal/',true,'h3','/blog/']]){
  await page.goto(path);
  const links=await page.locator('.entry '+heading+' a').evaluateAll(nodes=>nodes.map(n=>n.href));
  const expected=catalog.filter(d=>(d.category==='personal')===personal).map(d=>d.url.replace('https://ilstarno.github.io',new URL(page.url()).origin));
  expect(links.sort()).toEqual(expected.sort());
  const nav=page.getByRole('navigation',{name:'Writing resources'});
  await expect(nav.locator('a[href="'+other+'"]')).toBeVisible();
  await expect(nav.locator('a[href="/feed.xml"]')).toBeVisible();
  await expect(nav.locator('a[href="'+path.slice(0,-1)+'.md"]')).toBeVisible();
 }
 await page.goto('/404.html');
 await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
 const recovery=page.getByRole('navigation',{name:'Find a published page'});
 for(const href of ['/','/blog/','/personal/','/projects/'])await expect(recovery.locator('a[href="'+href+'"]')).toBeVisible();
});
