import fs from 'node:fs';
import assert from 'node:assert/strict';
const titles=new Set();let count=0;
for(const path of fs.readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('.html'))){
 const html=fs.readFileSync('dist/'+path,'utf8');
 if(!html.includes('property="og:type"')||path==='404.html')continue;
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1];assert(title,path+' title');assert(!titles.has(title),path+' duplicate title');titles.add(title);
 assert(/<meta name="description" content="[^"]+"/.test(html),path+' description');
 assert(/<link rel="canonical" href="https:\/\/ilstarno\.github\.io\//.test(html),path+' canonical');
 const schema=html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)?.[1];assert(schema,path+' schema');const graph=JSON.parse(schema)['@graph'];assert(Array.isArray(graph),path+' graph');assert(graph.some(x=>x['@type']==='WebSite'),path+' website');count++;
}
assert(count>40);console.log('SEO checks passed for '+count+' pages');
