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

const redirects=readdirSync('blog/2026',{recursive:true}).filter(p=>p.endsWith('/index.html'));
assert(redirects.length>0,'legacy article redirects');
for(const p of redirects){
 const slug=p.split('/').at(-2);
 const target='/blog/'+slug+'/';
 const html=readFileSync('dist/blog/2026/'+p,'utf8');
 assert.match(html,/^<!doctype html>/i,'HTML starts with doctype: '+p);
 assert(html.includes('content="noindex"'),p+' noindex');
 assert(html.includes('rel="canonical" href="https://ilstarno.github.io'+target+'"'),p+' canonical');
 assert(html.includes('content="0;url='+target+'"'),p+' refresh');
 assert(html.includes('<a href="'+target+'">'),p+' fallback');
 assert(existsSync('dist'+target+'index.html'),p+' target');
 assert(!locations.includes('https://ilstarno.github.io/blog/2026/'+p.replace(/index\.html$/,'')),p+' excluded from sitemap');
}
assert.match(readFileSync('dist/404.html','utf8'),/<meta name="robots" content="noindex,follow"/,'404 noindex');
console.log('Validated '+redirects.length+' legacy redirects and error-page indexability');

for(const doc of catalog.filter(d=>d.images?.length)){
 const html=readFileSync('dist'+new URL(doc.url).pathname+'index.html','utf8');
 const md=readFileSync('dist'+new URL(doc.markdown).pathname,'utf8');
 for(const photo of doc.images){
  for(const value of [photo.author,photo.license,photo.sourceUrl,photo.licenseUrl,photo.presentation]){
   assert(html.includes(value),doc.id+' HTML credit '+value);
   assert(md.includes(value),doc.id+' Markdown credit '+value);
  }
 }
}
assert(!existsSync('dist/_editorial'),'internal editorial material is not published');
console.log('Historical photograph attribution and editorial output exclusion verified');

for(const doc of catalog){const html=readFileSync('dist'+new URL(doc.url).pathname+'index.html','utf8');assert(!html.includes('class="brand-mention"'),doc.id+' no automatic trademark decoration');}
console.log('Public prose and labels are free of automatic third-party logo injection');

const identities=JSON.parse(readFileSync('content/project-imagery.json','utf8'));
for(const identity of Object.values(identities)){
 assert(existsSync('dist'+identity.image),identity.image+' published');
 assert(existsSync('dist'+identity.source+'index.html'),identity.source+' diagram analysis');
 assert(existsSync('dist'+identity.href+'index.html'),identity.href+' project');
 assert(identity.caption && identity.alt && identity.sourceLabel,identity.name+' accessible diagram context');
 const related=catalog.filter(doc=>doc.url==='https://ilstarno.github.io'+identity.href || (doc.id.startsWith('blog/') && (identity.slugs.includes(doc.id.slice(5)) || (identity.prefix && doc.id.slice(5).startsWith(identity.prefix)))));
 assert(related.length>0,identity.name+' related pages');
 for(const doc of related){
  const html=readFileSync('dist'+new URL(doc.url).pathname+'index.html','utf8');
  const compact = doc.id.startsWith('blog/') && html.includes('class="technical-figure"');
  if (compact) {
   assert(html.includes('project-identity-compact'),doc.id+' compact project context');
   assert(!html.includes(identity.caption.replaceAll('&','&amp;').replaceAll('>','&gt;')),doc.id+' no duplicate banner');
  } else {
   assert(html.includes('src="'+identity.image+'"'),doc.id+' identity diagram');
   assert(html.includes(identity.caption.replaceAll('&','&amp;').replaceAll('>','&gt;')),doc.id+' illustrative caption');
  }
  if (doc.url!=='https://ilstarno.github.io'+identity.source) assert(html.includes(identity.sourceLabel),doc.id+' analysis link');
 }
}
console.log('Project identity illustrations, descriptive captions and source routes verified');

for(const doc of catalog.filter(d=>d.id.startsWith('blog/'))){
 const html=readFileSync('dist'+new URL(doc.url).pathname+'index.html','utf8');
 for(const [,figure] of html.matchAll(/<figure class="technical-figure">([\s\S]*?)<\/figure>/g)){
  const source=/<img\b[^>]*\bsrc="(\/assets\/diagrams\/[^"]+\.svg)"/.exec(figure)?.[1];
  assert(source && figure.includes('class="diagram-scroll"'),doc.id+' full-scale diagram viewport');
  assert(figure.includes('href="'+source+'"'),doc.id+' full-size URL');
  assert(existsSync('dist'+source),source+' published asset');
 }
}
console.log('Article diagrams have full-scale viewports and verified full-size links');
