import {test,expect} from '@playwright/test';
test('registers read-only WebMCP tools and serves catalog',async({page})=>{
 await page.addInitScript(()=>{window.registeredTools=[];Object.defineProperty(document,'modelContext',{configurable:true,value:{registerTool(t){window.registeredTools.push(t);}}});});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>window.registeredTools.length)).toBe(20);
 const result=await page.evaluate(async()=>{const tools=window.registeredTools;return {readonly:tools.every(t=>t.annotations.readOnlyHint),products:await tools.find(t=>t.name==='list_products').execute(),invalid:await tools.find(t=>t.name==='read_document').execute({id:'https://example.com'})};});
 expect(result.readonly).toBe(true);expect(result.products.length).toBe(5);expect(result.invalid.error).toBeTruthy();
});

test('expanded tools use published data and reject invalid requests',async({page})=>{
 await page.addInitScript(()=>{window.registeredTools=[];Object.defineProperty(document,'modelContext',{configurable:true,value:{registerTool(t){window.registeredTools.push(t);}}});});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>window.registeredTools.length)).toBe(20);
 const r=await page.evaluate(async()=>{const call=(name,input)=>window.registeredTools.find(t=>t.name===name).execute(input);return {profile:await call('get_business_profile'),workflow:await call('get_product_workflow',{id:'pdfshield'}),page:await call('list_articles',{limit:2}),invalid:await call('list_articles',{limit:100}),unknown:await call('get_product_details',{id:'unknown'}),search:await call('search_site',{query:'Kafka'})};});
 expect(r.profile.name).toBe('Indrit Zeqiri');expect(r.workflow.illustrative).toBe(true);expect(r.page.items.length).toBe(2);expect(r.page.nextOffset).toBe(2);expect(r.invalid.error).toBeTruthy();expect(r.unknown.error).toBeTruthy();expect(r.search.some(d=>d.id.includes('kafka'))).toBe(true);
});
