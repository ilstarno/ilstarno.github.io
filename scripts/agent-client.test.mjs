import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {createKnowledgeClient,contracts} from '../public/agent-client.mjs';
import {indexEntries,sections} from '../src/lib/agent-index.js';
import {documents,markdown} from '../src/lib/export-content.js';
test('shared client verifies published text and supports incremental sync',async()=>{
 const docs=documents(),entries=indexEntries(),requests=[];
 const fetcher=async url=>{
  requests.push(url);
  if(url.endsWith('/agent-index.json'))return Response.json({documents:entries});
  const d=docs.find(d=>d.markdown===url);if(d)return new Response(markdown(d));
  const e=entries.find(e=>e.sections===url);if(e){const d=docs.find(d=>d.slug===e.id);return Response.json({id:e.id,url:e.url,sections:sections(d.body).map(s=>({...s,url:e.url+'#'+s.id}))});}
  return new Response('',{status:404});
 };
 const client=createKnowledgeClient({fetcher});
 const e=entries.find(e=>e.sections&&docs.find(d=>d.slug===e.id&&sections(d.body).length));
 const result=await client.call('read_knowledge',{id:e.id});
 assert.equal(result.sha256,createHash('sha256').update(result.text).digest('hex'));
 const outline=await client.call('list_sections',{id:e.id});
 assert(outline.length&&!Object.hasOwn(outline[0],'text'));
 const s=await client.call('read_section',{id:e.id,section:outline[0].id});
 assert.equal(s.url,outline[0].url);
 assert((await client.call('search_knowledge',{query:e.title,limit:30})).some(x=>x.id===e.id));
 const known=Object.fromEntries(entries.map(e=>[e.id,e.sha256]));known.removed='0'.repeat(64);delete known[e.id];
 const delta=await client.call('sync_knowledge',{known});
 assert.deepEqual(delta.changed.map(x=>x.id),[e.id]);assert.deepEqual(delta.removed,['removed']);
 await assert.rejects(client.call('read_knowledge',{id:'_editorial/review.md'}));
 await assert.rejects(client.call('read_knowledge',{id:e.id,url:'https://example.org'}));
 const bad=createKnowledgeClient({fetcher:async url=>url.endsWith('/agent-index.json')?Response.json({documents:entries}):new Response('tampered')});
 await assert.rejects(bad.call('read_knowledge',{id:e.id}),/hash mismatch/);
 assert(requests.every(url=>new URL(url).origin==='https://ilstarno.github.io'));
});
test('local MCP stdio negotiation and tool discovery',async()=>{
 const child=spawn(process.execPath,['scripts/knowledge-mcp.mjs'],{stdio:['pipe','pipe','pipe']});
 let output='',errors='';child.stdout.on('data',d=>output+=d);child.stderr.on('data',d=>errors+=d);
 const done=new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',resolve);});
 const messages=[{jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'test',version:'1'}}},{jsonrpc:'2.0',method:'notifications/initialized'},{jsonrpc:'2.0',id:2,method:'tools/list'},{jsonrpc:'2.0',id:3,method:'tools/call',params:{name:'unknown'}}];
 child.stdin.end(messages.map(x=>JSON.stringify(x)).join('\n')+'\n');
 assert.equal(await done,0,errors);
 const replies=output.trim().split('\n').map(JSON.parse);
 assert.equal(replies.length,3);assert.equal(replies[0].result.protocolVersion,'2025-06-18');assert.deepEqual(replies[1].result.tools,contracts);assert.equal(replies[2].error.code,-32602);
});

test('client retrieves the published contract brief without accepting destination overrides', async () => {
 const {GET} = await import('../src/pages/agent-profile.json.js');
 const requests = [];
 const client = createKnowledgeClient({ fetcher: async url => {
  requests.push(url);
  return url.endsWith('/agent-profile.json') ? GET() : new Response(null, { status: 404 });
 } });
 const brief = await client.call('get_contract_brief');
 assert.equal(brief.work, 'https://ilstarno.github.io/work/');
 assert.equal(brief.areas.length, 4);
 assert(brief.areas.every(area => new URL(area.evidence).origin === 'https://ilstarno.github.io'));
 assert(brief.nextStep.includes('Availability and terms are not implied'));
 await assert.rejects(client.call('get_contract_brief', { url: 'https://example.org' }), /Unknown argument/);
 assert.deepEqual(requests, ['https://ilstarno.github.io/agent-profile.json']);
});
