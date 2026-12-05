import fs from 'node:fs';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const root='dist';
const paths=fs.readdirSync(root,{recursive:true}).filter(p=>p.endsWith('.html'));
let count=0;
for(const path of paths){
 const html=fs.readFileSync(root+'/'+path,'utf8');
 if(!html.includes('property="og:type"'))continue;
 const meta=key=>html.match(new RegExp('<meta\\s+property="'+key+'"\\s+content="([^"]+)"'))?.[1];
 for(const key of ['og:title','og:description','og:url','og:image','og:image:type','og:image:width','og:image:height'])assert(meta(key),path+' missing '+key);
 const url=new URL(meta('og:image'));assert.equal(url.origin,'https://ilstarno.github.io');assert.equal(url.search,'');
 const file=root+url.pathname;assert(fs.existsSync(file),file);
 const info=await sharp(file).metadata();assert.equal(info.format,'jpeg');assert.equal(info.width,1200);assert.equal(info.height,630);assert(fs.statSync(file).size<300000,file+' too large');
 count++;
}
assert(count>40,'Missing social pages');console.log('Validated social metadata and JPEG assets for '+count+' pages');
