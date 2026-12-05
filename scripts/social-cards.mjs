import fs from 'node:fs';
import matter from 'gray-matter';
import sharp from 'sharp';
import {socialKey,socialContext} from '../src/lib/social.js';
const pages=[['/','Engineering for the real economy.'],['/blog/','Research and technical writing'],['/personal/','Personal blog'],['/404.html','Page not found']];
for(const path of ['about','work','projects','projects/commodo-ai','projects/pdfshield','projects/orchestrata','projects/zarkwaf','projects/pgshield']){
 const {data}=matter(fs.readFileSync(path+'/index.md','utf8'));pages.push(['/'+path+'/',data.title]);
}
for(const file of fs.readdirSync('_posts').filter(f=>f.endsWith('.md'))){
 const {data}=matter(fs.readFileSync('_posts/'+file,'utf8'));pages.push(['/blog/'+file.replace(/^\d{4}-\d{2}-\d{2}-/,'').replace(/\.md$/,'')+'/',data.title,data]);
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function wrap(text,n){const lines=[];let line='';for(const word of text.split(/\s+/)){if(line&&line.length+word.length+1>n){lines.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)lines.push(line);return lines;}
fs.mkdirSync('public/assets/social',{recursive:true});
for(const [path,title,article] of pages){
 const lines=wrap(title,30);const size=Math.min(64,Math.floor(300/Math.max(1,lines.length)));
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#081426"/><rect x="76" y="76" width="1048" height="478" fill="#102540" stroke="#28415f"/><path d="M110 128H1090" stroke="#c5a572" stroke-width="3"/><g font-family="DejaVu Sans,sans-serif"><text x="110" y="190" fill="#c5a572" font-size="26">'+esc(socialContext(path,article))+'</text>'+lines.map((l,i)=>'<text x="110" y="'+(270+i*(size+12))+'" fill="#e9eff7" font-size="'+size+'" font-weight="bold">'+esc(l)+'</text>').join('')+'<text x="110" y="520" fill="#a6b9d2" font-size="24">ilstarno.github.io</text></g></svg>';
 await sharp(Buffer.from(svg)).png().toFile('public/assets/social/'+socialKey(path)+'.png');
}
