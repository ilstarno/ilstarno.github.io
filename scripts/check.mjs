import {existsSync,readFileSync,readdirSync} from 'node:fs';import assert from 'node:assert/strict';for(const path of ['index.html','blog/index.html','projects/index.html','feed.xml','llms.txt','llms-full.txt','404.html'])assert(existsSync('dist/'+path),path);for(const file of readdirSync('_posts').filter(f=>f.endsWith('.md'))){const slug=file.replace(/^\d{4}-\d{2}-\d{2}-/,'').replace(/\.md$/,'');const path='dist/blog/'+slug+'/index.html';assert(existsSync(path),path);assert(readFileSync(path,'utf8').includes('class="reading"'),path);assert(existsSync('dist/blog/'+slug+'.md'),slug)}console.log('Static page checks passed');
await import('./check-social.mjs');

await import('./check-seo.mjs');

const catalog=JSON.parse(readFileSync('dist/agent-catalog.json','utf8'));
const sitemap=readFileSync('dist/sitemap.xml','utf8');
const locations=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.equal(locations.length,catalog.length,'sitemap/catalog count');
assert.equal(new Set(locations).size,locations.length,'unique sitemap URLs');
for(const doc of catalog){
 const url=new URL(doc.url);
 assert.equal(url.origin,'https://ilstarno.github.io');
 assert.ok(locations.includes(doc.url),doc.url);
 assert.ok(existsSync('dist'+url.pathname+'index.html'),doc.url);
 assert.ok(existsSync('dist'+new URL(doc.markdown).pathname),doc.markdown);
}
assert.ok(readFileSync('dist/robots.txt','utf8').includes('Sitemap: https://ilstarno.github.io/sitemap.xml'));
console.log('Built sitemap, canonical pages and agent exports verified');

const textSitemap=readFileSync('dist/sitemap.txt','utf8');
assert.equal(textSitemap,locations.slice().sort().join('\n')+'\n','published XML and text sitemap parity');
assert.ok(readFileSync('dist/robots.txt','utf8').includes('Sitemap: https://ilstarno.github.io/sitemap.txt'));
console.log('Plain-text sitemap matches all canonical XML locations');
