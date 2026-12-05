import {test,expect} from '@playwright/test';
test('registers read-only WebMCP tools and serves catalog',async({page})=>{
 await page.addInitScript(()=>{window.registeredTools=[];Object.defineProperty(document,'modelContext',{configurable:true,value:{registerTool(t){window.registeredTools.push(t);}}});});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>window.registeredTools.length)).toBe(5);
 const result=await page.evaluate(async()=>{const tools=window.registeredTools;return {readonly:tools.every(t=>t.annotations.readOnlyHint),products:await tools.find(t=>t.name==='list_products').execute(),invalid:await tools.find(t=>t.name==='read_document').execute({id:'https://example.com'})};});
 expect(result.readonly).toBe(true);expect(result.products.length).toBe(5);expect(result.invalid.error).toBeTruthy();
});
