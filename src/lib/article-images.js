import fs from 'node:fs';

const covers=JSON.parse(fs.readFileSync('content/article-images.json','utf8'));
const media=JSON.parse(fs.readFileSync('content/article-media.json','utf8'));

export function articleImages(slug){
 return [['cover',covers],['inline',media]].flatMap(([placement,registry])=>(registry[slug]||[]).map(photo=>{
  const file=encodeURIComponent(photo.file.replaceAll(' ','_'));
  return {...photo,placement,sourceUrl:'https://commons.wikimedia.org/wiki/File:'+file,imageUrl:'https://commons.wikimedia.org/wiki/Special:FilePath/'+file+'?width='+Math.min(photo.width||960,960)};
 }));
}

export function imageCredits(images=[]){
 if(!images.length)return '';
 return '\n\n## Image credits\n\n'+images.map(p=>'- '+p.caption+' Photograph: ['+p.file+']('+p.sourceUrl+'), '+p.author+'; ['+p.license+']('+p.licenseUrl+'). '+p.presentation).join('\n');
}
