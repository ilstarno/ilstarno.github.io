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

const root='https://ilstarno.github.io';
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]));
assert(urls.length>0,'nonempty sitemap');
for(const url of urls){
 assert.equal(url.origin,root,'canonical origin');
 assert.equal(url.search+url.hash,'','clean canonical URL');
 const path='dist'+url.pathname+'index.html';
 const html=fs.readFileSync(path,'utf8');
 assert(html.includes('href="'+url.href+'"'),'canonical href missing: '+url.href);
 assert(!/<meta name="robots" content="noindex/i.test(html),'noindex sitemap page: '+url.href);
 const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
 assert.equal(canonical,url.href,'exact canonical: '+path);
 const icon=html.match(/<link rel="icon" href="([^"]+)"/)?.[1];
 assert(icon && icon.startsWith('/'),'local favicon: '+path);
 assert(fs.existsSync('dist'+icon),'missing favicon: '+icon);
}
const favicon=fs.readFileSync('dist/assets/icon.svg','utf8');
assert(/<svg\b/.test(favicon)&&/viewBox="0 0 64 64"/.test(favicon),'square SVG favicon');
console.log('Verified exact sitemap canonicals, indexability and favicon files for '+urls.length+' pages');
