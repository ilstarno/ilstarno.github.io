import test from 'node:test';
import assert from 'node:assert/strict';
import {documents} from '../src/lib/export-content.js';
import {GET as sitemap} from '../src/pages/sitemap.xml.js';
import {GET as catalog} from '../src/pages/agent-catalog.json.js';
import {GET as manifest} from '../src/pages/agent-manifest.json.js';
test('every canonical public document is discoverable',async()=>{
 const docs=documents(), items=await catalog().json(), xml=await sitemap().text(), info=await manifest().json();
 assert.equal(items.length,docs.length);
 assert.equal(new Set(items.map(d=>d.id)).size,docs.length);
 assert.equal(new Set(items.map(d=>d.url)).size,docs.length);
 assert.equal(info.documentCount,docs.length);
 assert.ok(items.some(d=>d.id==='personal'));
 assert.ok(items.some(d=>d.id==='blog'));
 for(const d of items){assert.ok(d.url.startsWith('https://ilstarno.github.io/'));assert.ok(xml.includes('<loc>'+d.url+'</loc>'));assert.equal(typeof d.text,'string');assert.ok(!d.url.includes('_editorial'));}
});

test('XML and plain-text sitemaps have identical canonical URLs',async()=>{
 const {GET: textSitemap}=await import('../src/pages/sitemap.txt.js');
 const urls=documents().map(d=>d.url).sort();
 const text=await textSitemap().text();
 const xml=await sitemap().text();
 assert.equal(text,urls.join('\n')+'\n');
 assert.equal(xml,'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
 for(const url of urls){
  assert.match(url,/^https:\/\/ilstarno\.github\.io\/(?:[a-z0-9-]+\/)*$/);
  assert.equal(new URL(url).href,url);
 }
 assert.ok(urls.length<=50000);
 assert.ok(Buffer.byteLength(xml)<=50*1024*1024);
});

test('WebMCP discovery, search, citations and Markdown retrieval against published catalog',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {runInNewContext}=await import('node:vm');
 const items=await catalog().json(), registered=new Map(), requests=[];
 const origin='https://ilstarno.github.io';
 const context={registerTool(t){assert(!registered.has(t.name));registered.set(t.name,t);}};
 const fetch=async(input)=>{const url=new URL(input,origin);requests.push(url.href);assert.equal(url.origin,origin);if(url.pathname==='/agent-catalog.json')return Response.json(items);const d=items.find(x=>x.markdown===url.href);return d?new Response(d.text):new Response('',{status:404});};
 runInNewContext(await readFile('public/webmcp.js','utf8'),{document:{modelContext:context},navigator:{},location:{origin},fetch,URL});
 assert.equal(registered.size,23);
 for(const t of registered.values()){assert.equal(t.annotations.readOnlyHint,true);assert.equal(t.inputSchema.type,'object');assert.equal(t.inputSchema.additionalProperties,false);}
 const call=(name,args)=>registered.get(name).execute(args);
 const a=items.find(x=>x.id.startsWith('blog/'));
 const search=await call('search_articles',{query:a.title,limit:30});
 assert(search.some(x=>x.id===a.id),'article discoverable by title');
 assert(search.every(x=>!Object.hasOwn(x,'text')),'search returns metadata');
 const citation=await call('get_citation',{id:a.id});
 assert.equal(citation.url,a.url);assert.equal(citation.markdown,a.markdown);assert.equal(citation.author,'Indrit Zeqiri');
 const result=await call('read_document',{id:a.id});
 assert.equal(result.markdown,a.text);assert.equal(result.url,a.url);
 assert.equal((await call('get_document_outline',{id:a.id})).url,a.url);
 assert.equal((await call('get_document_references',{id:a.id})).source,a.url);
 const first=await call('list_articles',{limit:1}), second=await call('list_articles',{limit:1,offset:first.nextOffset});
 assert(first.total>1);assert.notEqual(first.items[0].id,second.items[0].id);
 assert((await call('list_articles',{limit:0})).error);
 assert((await call('search_articles',{query:' '})).error);
 assert((await call('read_document',{id:'_editorial/review.md'})).error);
 assert((await call('read_document',{id:'https://example.com/'})).error);
 assert.equal(requests.filter(x=>x===origin+'/agent-catalog.json').length,1);
 assert.equal((await call('get_discovery_endpoints')).manifest,origin+'/agent-manifest.json');
});


test('homepage exports preserve the illustrative status of workflows',async()=>{
 const home=JSON.parse(await (await import('node:fs/promises')).readFile('content/editorial-home.json','utf8'));
 const doc=documents().find(d=>d.slug==='index');
 const expected=home.projects.filter(p=>p.steps?.length).length;
 assert.equal(doc.body.split(home.exampleLabel).length-1,expected);
 assert.ok(doc.body.includes('Application architecture and integration for businesses that have to keep running while their software changes.'));
 assert.equal(doc.description, 'Application architecture and enterprise integration by Indrit Zeqiri. Engineering work, independent software and writing.');
 assert.ok(doc.body.indexOf('## When the screen loses the call') < doc.body.indexOf('## Independent projects'));
 assert.match(doc.body, /Commodo AI[^\n]+Commodo development note/);
 assert.ok(!doc.body.includes('[ZarkWAF]'));
 assert.ok(!doc.body.includes('[pgShield]'));
 assert.ok(doc.body.includes('When the screen loses the call'));
 assert.ok(doc.body.includes('https://ilstarno.github.io/work/#communications'));
 assert.ok(!doc.body.includes('Integration mentions:'));
});

test('historical photographs retain source, author, license and context across public exports',async()=>{
 const {markdown}=await import('../src/lib/export-content.js');
 const {GET:articleMarkdown,getStaticPaths}=await import('../src/pages/blog/[slug].md.js');
 const docs=documents();
 const items=await catalog().json();
 const expected={'justinian-law-and-empire':['Carole Raddato','CC BY-SA 2.0'],'anna-komnene-dyrrhachium':['Meros Feldmaus','CC BY-SA 3.0']};
 assert.equal(items.filter(d=>d.images.length).length,Object.keys(expected).length);
 for(const [slug,[author,license]] of Object.entries(expected)){
  const d=docs.find(d=>d.slug==='blog/'+slug);
  const [photo]=d.images;
  assert.equal(photo.author,author);
  assert.equal(photo.license,license);
  assert.equal(photo.placement,'cover');
  assert.ok(photo.width>0&&photo.height>0);
  assert.match(photo.sourceUrl,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  assert.match(photo.licenseUrl,/^https:\/\/creativecommons\.org\/licenses\/by-sa\//);
  assert.deepEqual(items.find(x=>x.id===d.slug).images,d.images);
  const entry=getStaticPaths().find(x=>x.params.slug===slug);
  const body=await articleMarkdown(entry).text();
  assert.equal(body,markdown(d));
  for(const value of [d.url,photo.caption,photo.author,photo.license,photo.sourceUrl,photo.licenseUrl,photo.presentation])assert.ok(body.includes(value),value);
  if(slug.includes('dyrrhachium'))assert.match(photo.caption,/not a depiction of the 1081 battle/);
 }
});

test('lightweight index, section fragments and Markdown integrity',async()=>{
 const {indexEntries,digest,sections}=await import('../src/lib/agent-index.js');
 const {markdown}=await import('../src/lib/export-content.js');
 const {papers}=await import('../src/lib/content.js');
 const {GET,getStaticPaths}=await import('../src/pages/agent-sections/[slug].json.js');
 const entries=indexEntries(), docs=documents(), rendered=papers();
 assert.equal(entries.length,docs.length);
 for(const d of docs){const e=entries.find(x=>x.id===d.slug);assert.equal(e.sha256,digest(markdown(d)));assert.equal(e.bytes,Buffer.byteLength(markdown(d)));assert(!Object.hasOwn(e,'text'));}
 for(const path of getStaticPaths()){const doc=await GET(path).json();const html=rendered.find(p=>'blog/'+p.slug===doc.id).html;for(const s of doc.sections){assert(html.includes('id="'+s.id+'"'),s.url);assert.equal(s.sha256,digest(s.text));}assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);}
 assert.deepEqual(sections('## Same\n\n## Same\n').map(s=>s.id),['section-same','section-same-2']);
 assert.equal((await manifest().json()).interfaces.index,'https://ilstarno.github.io/agent-index.json');
});

test('explicit link graph and read-only OpenAPI discovery',async()=>{
 const {citationGraph}=await import('../src/lib/citation-graph.js');
 const {GET}=await import('../src/pages/openapi.json.js');
 const graph=citationGraph(), ids=new Set(graph.nodes.map(n=>n.id));
 assert.equal(ids.size,graph.nodes.length);
 assert.equal(graph.nodes.filter(n=>n.kind==='document').length,documents().length);
 assert(graph.edges.length>0);
 for(const edge of graph.edges){assert(ids.has(edge.source));assert(ids.has(edge.target));assert.match(edge.href,/^https?:\/\//);}
 const fixture=citationGraph([{slug:'a',title:'A',url:'https://ilstarno.github.io/a/',body:'[B](/b/#part) [external](https://example.org/) [unsafe](javascript:alert) \x60[not a link](https://example.net/)\x60'},{slug:'b',title:'B',url:'https://ilstarno.github.io/b/',body:''}]);
 assert.equal(fixture.edges.length,2);assert.equal(fixture.edges[0].target,'b');assert.equal(fixture.edges[0].href,'https://ilstarno.github.io/b/#part');
 const api=await GET().json();assert.equal(api.openapi,'3.1.0');
 for(const path of Object.values(api.paths))assert.deepEqual(Object.keys(path),['get']);
 const info=await manifest().json();assert.equal(info.interfaces.openapi,'https://ilstarno.github.io/openapi.json');assert.equal(info.interfaces.graph,'https://ilstarno.github.io/agent-graph.json');
 assert.equal(api.paths['/agent-sections/{slug}.json'].get.parameters[0].schema.enum.length,documents().filter(d=>d.slug.startsWith('blog/')).length);
});
