import {test,expect} from '@playwright/test';
test('registers read-only WebMCP tools and serves catalog',async({page})=>{
 await page.addInitScript(()=>{window.registeredTools=[];Object.defineProperty(document,'modelContext',{configurable:true,value:{registerTool(t){window.registeredTools.push(t);}}});});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>window.registeredTools.length)).toBe(23);
 const result=await page.evaluate(async()=>{const tools=window.registeredTools;return {readonly:tools.every(t=>t.annotations.readOnlyHint),products:await tools.find(t=>t.name==='list_products').execute(),invalid:await tools.find(t=>t.name==='read_document').execute({id:'https://example.com'})};});
 expect(result.readonly).toBe(true);expect(result.products.length).toBe(5);expect(result.invalid.error).toBeTruthy();
});

test('expanded tools use published data and reject invalid requests',async({page})=>{
 await page.addInitScript(()=>{window.registeredTools=[];Object.defineProperty(document,'modelContext',{configurable:true,value:{registerTool(t){window.registeredTools.push(t);}}});});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>window.registeredTools.length)).toBe(23);
 const r=await page.evaluate(async()=>{const call=(name,input)=>window.registeredTools.find(t=>t.name===name).execute(input);return {profile:await call('get_business_profile'),workflow:await call('get_product_workflow',{id:'pdfshield'}),page:await call('list_articles',{limit:2}),invalid:await call('list_articles',{limit:100}),unknown:await call('get_product_details',{id:'unknown'}),search:await call('search_site',{query:'Kafka'})};});
 expect(r.profile.name).toBe('Indrit Zeqiri');expect(r.workflow.illustrative).toBe(true);expect(r.page.items.length).toBe(2);expect(r.page.nextOffset).toBe(2);expect(r.invalid.error).toBeTruthy();expect(r.unknown.error).toBeTruthy();expect(r.search.some(d=>d.id.includes('kafka'))).toBe(true);
});

test('new discovery tools return bounded public metadata',async({page})=>{
 await page.addInitScript(()=>{window.registeredTools=[];Object.defineProperty(document,'modelContext',{configurable:true,value:{registerTool(t){window.registeredTools.push(t);}}});});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>window.registeredTools.length)).toBe(23);
 const result=await page.evaluate(async()=>{
  const call=(name,input)=>window.registeredTools.find(t=>t.name===name).execute(input);
  const catalog=await (await fetch('/agent-catalog.json')).json();
  const article=catalog.find(d=>d.id==='blog/apache-kafka-ordering');
  return {unique:new Set(window.registeredTools.map(t=>t.name)).size,article,outline:await call('get_document_outline',{id:article.id}),references:await call('get_document_references',{id:article.id,limit:2}),invalid:await call('get_document_references',{id:article.id,limit:100}),discovery:await call('get_discovery_endpoints')};
 });
 expect(result.unique).toBe(23);
 expect(result.outline.id).toBe(result.article.id);
 expect(Array.isArray(result.outline.headings)).toBe(true);
 expect(result.references.items.length).toBeLessThanOrEqual(2);
 expect(result.invalid.error).toBeTruthy();
 expect(result.discovery.sitemap).toMatch(/\/sitemap\.xml$/);
});

test('an agent can find contract evidence and contact without taking any action', async ({ page }) => {
 await page.addInitScript(() => {
  window.registeredTools = [];
  Object.defineProperty(document, 'modelContext', { value: { registerTool(tool) { window.registeredTools.push(tool); } } });
 });
 await page.goto('/');
 await expect.poll(() => page.evaluate(() => window.registeredTools.some(t => t.name === 'get_contract_brief'))).toBe(true);
 const result = await page.evaluate(async () => {
  const tool = window.registeredTools.find(t => t.name === 'get_contract_brief');
  return { readOnly: tool.annotations.readOnlyHint, brief: await tool.execute(), invalid: await tool.execute({ url: 'https://example.org' }) };
 });
 expect(result.readOnly).toBe(true);
 expect(result.invalid.error).toBeTruthy();
 expect(result.brief.contact.url).toMatch(/^https:\/\/www\.linkedin\.com\/in\//);
 expect(result.brief.writing.personal).toMatch(/\/personal\/$/);
 const manifest = await (await page.request.get('/agent-manifest.json')).json();
 expect(manifest.startHere.contractFit).toBe(manifest.interfaces.profile);
 await page.goto('/work/');
 for (const area of result.brief.areas) {
  const url = new URL(area.evidence);
  expect(url.pathname).toBe('/work/');
  await expect(page.locator(url.hash)).toBeVisible();
 }
});

test('search metadata identifies the owner and contract-focused pages', async ({ page }) => {
 await page.goto('/');
 await expect(page).toHaveTitle('Indrit Zeqiri | Software Architecture and Systems Engineering');
 await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /enterprise integration/);
 await page.goto('/about/');
 const graph = await page.locator('script[type="application/ld+json"]').evaluate(el => JSON.parse(el.textContent)['@graph']);
 const profile = graph.find(node => node['@type'] === 'ProfilePage');
 const person = graph.find(node => node['@type'] === 'Person');
 expect(profile.mainEntity['@id']).toBe(person['@id']);
 expect(person.name).toBe('Indrit Zeqiri');
 expect(graph.some(node => node['@type'] === 'BreadcrumbList')).toBe(true);
});
