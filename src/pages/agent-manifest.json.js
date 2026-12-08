import {documents} from '../lib/export-content.js';
export function GET(){
 const base='https://ilstarno.github.io';
 return new Response(JSON.stringify({version:1,name:'Indrit Zeqiri — public knowledge resources',origin:base,documentCount:documents().length,access:'Public read-only content. No authentication or external actions.',interfaces:{client:base+'/agent-client.mjs',localMcp:{transport:'stdio',repository:'https://github.com/ilstarno/ilstarno.github.io',entrypoint:'scripts/knowledge-mcp.mjs',runtime:'Node.js 22 or later'},openapi:base+'/openapi.json',graph:base+'/agent-graph.json',index:base+'/agent-index.json',catalog:base+'/agent-catalog.json',profile:base+'/agent-profile.json',llms:base+'/llms.txt',fullText:base+'/llms-full.txt',sitemap:base+'/sitemap.xml',rss:base+'/feed.xml',webmcp:{script:base+'/webmcp.js',availability:'Compatible browser with WebMCP enabled'}},remoteMcp:false},null,2),{headers:{'Content-Type':'application/json; charset=utf-8'}});
}
