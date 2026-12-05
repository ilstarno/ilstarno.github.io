import fs from 'node:fs';
import matter from 'gray-matter';
import sharp from 'sharp';
import {socialKey,socialContext} from '../src/lib/social.js';
const pages=[['/','Engineering for the real economy.'],['/blog/','Research and technical writing'],['/personal/','Personal blog'],['/404/','Page not found']];
for(const path of ['about','work','projects','projects/commodo-ai','projects/pdfshield','projects/orchestrata','projects/zarkwaf','projects/pgshield']){
 const {data}=matter(fs.readFileSync(path+'/index.md','utf8'));pages.push(['/'+path+'/',data.title]);
}
for(const file of fs.readdirSync('_posts').filter(f=>f.endsWith('.md'))){
 const {data}=matter(fs.readFileSync('_posts/'+file,'utf8'));pages.push(['/blog/'+file.replace(/^\d{4}-\d{2}-\d{2}-/,'').replace(/\.md$/,'')+'/',data.title,data]);
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function wrap(text,n){const lines=[];let line='';for(const word of text.split(/\s+/)){if(line&&line.length+word.length+1>n){lines.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)lines.push(line);return lines;}
const accents={'History':'#d8b27c','Local AI':'#8cb5ff','Document infrastructure':'#e3bc86','Optimization':'#8bd6c7','Science':'#b6c8ff','Europe':'#9cb8ff','Politics':'#e3bc86','Geopolitics':'#e3bc86','Life':'#d9b8a0','Economics':'#8bd6c7','Technology':'#8cb5ff'};
fs.mkdirSync('public/assets/social',{recursive:true});
for(const [path,title,article] of pages){
 const topic=socialContext(path,article),accent=accents[topic]||'#c5a572';
 for(const square of [false,true]){
  const width=square?1080:1200,height=square?1080:630;
  const lines=wrap(title,square?23:28);
  const size=Math.min(square?76:64,Math.floor((square?500:280)/Math.max(1,lines.length)),Math.floor((width-160)/(Math.max(...lines.map(l=>l.length))*0.66)));
  const start=Math.round(height*.48-(lines.length-1)*(size+10)/2);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><rect width="100%" height="100%" fill="#081426"/><path d="M0 0H'+width+'V12H0Z" fill="'+accent+'"/><g fill="none" stroke="'+accent+'" opacity=".16">'+[0,1,2,3].map(i=>'<circle cx="'+(width-100)+'" cy="'+(height-80)+'" r="'+(90+i*75)+'"/>').join('')+'</g><g font-family="DejaVu Sans,sans-serif"><text x="80" y="94" fill="'+accent+'" font-size="26" font-weight="bold" letter-spacing="2">'+esc(topic.toUpperCase())+'</text>'+lines.map((l,i)=>'<text x="80" y="'+(start+i*(size+10))+'" fill="#f4f7fc" font-size="'+size+'" font-weight="bold">'+esc(l)+'</text>').join('')+'<path d="M80 '+(height-112)+'H'+(width-80)+'" stroke="#405b7b"/><text x="80" y="'+(height-65)+'" fill="#dbe6f5" font-size="25" font-weight="bold">ilstarno.github.io</text><text x="'+(width-80)+'" y="'+(height-65)+'" text-anchor="end" fill="'+accent+'" font-size="22">'+(article?'ESSAY / RESEARCH':'ENGINEERING')+'</text></g></svg>';
  const key='public/assets/social/'+socialKey(path)+(square?'-square':'');
  await sharp(Buffer.from(svg)).png({compressionLevel:9,palette:true,quality:90}).toFile(key+'.png');
  if(!square)await sharp(Buffer.from(svg)).flatten({background:'#081426'}).jpeg({quality:88,mozjpeg:true}).toFile(key+'-v3.jpg');
 }
}
