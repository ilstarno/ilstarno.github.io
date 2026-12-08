import {cpSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
mkdirSync('public',{recursive:true});
for(const p of ['assets','robots.txt','blog/2026'])cpSync(p,'public/'+p,{recursive:true});
// Legacy Jekyll redirect sources retain their front matter, but the static
// deployment must serve only HTML. Do not modify source files or URLs.
const root='public/blog/2026';
for(const path of readdirSync(root,{recursive:true}).filter(p=>p.endsWith('/index.html'))){
 const file=root+'/'+path;
 const html=readFileSync(file,'utf8').replace(/^---\r?\nsitemap: false\r?\n---\r?\n/,'');
 if(!/^<!doctype html>/i.test(html))throw Error('Invalid legacy redirect: '+file);
 writeFileSync(file,html);
}
