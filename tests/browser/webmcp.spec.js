import {test,expect} from '@playwright/test';
test('registers read-only WebMCP tools and serves catalog',async({page})=>{
 await page.addInitScript(()=>{window.registeredTools=[];Object.defineProperty(document,'modelContext',{configurable:true,value:{registerTool(t){window.registeredTools.push(t);}}});});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>window.registeredTools.length)).toBe(22);
 const result=await page.evaluate(async()=>{const tools=window.registeredTools;return {readonly:tools.every(t=>t.annotations.readOnlyHint),products:await tools.find(t=>t.name==='list_products').execute(),invalid:await tools.find(t=>t.name==='read_document').execute({id:'https://example.com'})};});
 expect(result.readonly).toBe(true);expect(result.products.length).toBe(5);expect(result.invalid.error).toBeTruthy();
});

test('expanded tools use published data and reject invalid requests',async({page})=>{
 await page.addInitScript(()=>{window.registeredTools=[];Object.defineProperty(document,'modelContext',{configurable:true,value:{registerTool(t){window.registeredTools.push(t);}}});});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>window.registeredTools.length)).toBe(22);
 const r=await page.evaluate(async()=>{const call=(name,input)=>window.registeredTools.find(t=>t.name===name).execute(input);return {profile:await call('get_business_profile'),workflow:await call('get_product_workflow',{id:'pdfshield'}),page:await call('list_articles',{limit:2}),invalid:await call('list_articles',{limit:100}),unknown:await call('get_product_details',{id:'unknown'}),search:await call('search_site',{query:'Kafka'})};});
 expect(r.profile.name).toBe('Indrit Zeqiri');expect(r.workflow.illustrative).toBe(true);expect(r.page.items.length).toBe(2);expect(r.page.nextOffset).toBe(2);expect(r.invalid.error).toBeTruthy();expect(r.unknown.error).toBeTruthy();expect(r.search.some(d=>d.id.includes('kafka'))).toBe(true);
});

test('new discovery tools return bounded public metadata',async({page})=>{
 await page.addInitScript(()=>{window.registeredTools=[];Object.defineProperty(document,'modelContext',{configurable:true,value:{registerTool(t){window.registeredTools.push(t);}}});});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>window.registeredTools.length)).toBe(22);
 const result=await page.evaluate(async()=>{
  const call=(name,input)=>window.registeredTools.find(t=>t.name===name).execute(input);
  const catalog=await (await fetch('/agent-catalog.json')).json();
  const article=catalog.find(d=>d.id==='blog/apache-kafka-ordering');
  return {unique:new Set(window.registeredTools.map(t=>t.name)).size,article,outline:await call('get_document_outline',{id:article.id}),references:await call('get_document_references',{id:article.id,limit:2}),invalid:await call('get_document_references',{id:article.id,limit:100}),discovery:await call('get_discovery_endpoints')};
 });
 expect(result.unique).toBe(22);
 expect(result.outline.id).toBe(result.article.id);
 expect(Array.isArray(result.outline.headings)).toBe(true);
 expect(result.references.items.length).toBeLessThanOrEqual(2);
 expect(result.invalid.error).toBeTruthy();
 expect(result.discovery.sitemap).toMatch(/\/sitemap\.xml$/);
});
