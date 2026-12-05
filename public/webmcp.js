(() => {
 const context=document.modelContext||navigator.modelContext;
 if(!context||typeof context.registerTool!=='function')return;
 const origin=location.origin;
 let catalog;
 async function load(){if(!catalog)catalog=fetch('/agent-catalog.json').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).catch(e=>{catalog=null;throw e});return catalog;}
 const empty={type:'object',properties:{},additionalProperties:false};
 const tool=(name,description,inputSchema,execute)=>({name,description,inputSchema,annotations:{readOnlyHint:true},execute:async(input={},options={})=>{try{return await execute(input,options);}catch{return {error:'Content unavailable. Retry or use /llms.txt.'};}}});
 const tools=[
 tool('list_products','List public software projects and their canonical pages.',empty,async()=> (await load()).filter(d=>d.id.startsWith('projects/'))),
 tool('search_articles','Search public research and personal articles by title, topic and description.',{type:'object',properties:{query:{type:'string',description:'Search words',maxLength:200},limit:{type:'integer',description:'Maximum results, 1 to 30',minimum:1,maximum:30}},required:['query'],additionalProperties:false},async({query,limit=10})=>{if(typeof query!=='string'||!query.trim()||query.length>200||!Number.isInteger(limit)||limit<1||limit>30)return {error:'Provide a search query and a limit from 1 to 30.'};const terms=query.toLowerCase().trim().split(/\s+/);return (await load()).filter(d=>d.id.startsWith('blog/')).map(d=>({d,score:terms.filter(t=>(d.title+' '+d.description+' '+d.topic).toLowerCase().includes(t)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.d);}),
 tool('read_document','Retrieve a public document as Markdown using its catalog identifier.',{type:'object',properties:{id:{type:'string',description:'Exact catalog identifier, for example projects/pdfshield',maxLength:200}},required:['id'],additionalProperties:false},async({id},{signal})=>{if(typeof id!=='string'||id.length>200)return {error:'Invalid document identifier.'};const d=(await load()).find(x=>x.id===id);if(!d)return {error:'Unknown document. Search the catalog first.'};const url=new URL(d.markdown);if(url.origin!==origin)return {error:'External documents are not supported.'};const r=await fetch(url,{signal,redirect:'error'});if(!r.ok)return {error:'Document unavailable.'};return {id:d.id,url:d.url,markdown:await r.text()};}),
 tool('get_business_information','Retrieve public professional and business information and contact links.',empty,async()=> (await load()).filter(d=>['index','about','work','projects'].includes(d.id))),
 tool('get_current_page','Return the title, canonical URL and description of the current page.',empty,()=>({title:document.title,url:document.querySelector('link[rel=canonical]')?.href||location.href,description:document.querySelector('meta[name=description]')?.content||''}))
 ];
 const ready=Promise.allSettled(tools.map(t=>Promise.resolve().then(()=>context.registerTool(t))));
 context.waitForToolsUntil?.(ready);
})();
