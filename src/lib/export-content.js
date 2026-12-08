import fs from 'node:fs';
import matter from 'gray-matter';
import {rawPapers} from './raw-content.js';
import {articleImages,imageCredits} from './article-images.js';
const base='https://ilstarno.github.io';
const paths=['index','about','work','projects','projects/commodo-ai','projects/pdfshield','projects/orchestrata','projects/zarkwaf','projects/pgshield'];
export function documents(){
 const pages=paths.map(path=>{const {data,content}=matter(fs.readFileSync(path==='index'?'index.md':path+'/index.md','utf8'));return {slug:path,title:data.title||path,description:data.description||'',body:content,url:base+(path==='index'?'/':'/'+path+'/'),markdown:base+'/'+path+'.md'};});
 const home=JSON.parse(fs.readFileSync('content/editorial-home.json','utf8'));
 pages[0].body=[home.title,home.intro,home.news.title,home.news.description,...home.projects.flatMap(p=>[p.name,p.category,p.description,p.detail||'',...(p.integrations?.length?['Integration mentions: '+p.integrations.join(', ')]:[]),...(p.steps?.length?[home.exampleLabel,...p.steps.flatMap(s=>[s.title,s.description,s.example])]:[])])].join('\n\n');
 const articles=rawPapers().map(p=>({...p,images:articleImages(p.slug),slug:'blog/'+p.slug,url:base+'/blog/'+p.slug+'/',markdown:base+'/blog/'+p.slug+'.md'}));
 for(const [slug,title,category] of [['blog','Research and technical writing','technical'],['personal','Personal blog','personal']]){
 const items=articles.filter(p=>category==='personal'?p.category==='personal':p.category!=='personal');
 pages.push({slug,title,description:'Published article index',body:items.map(p=>'- ['+p.title+']('+p.url+'): '+(p.description||'')).join('\n'),url:base+'/'+slug+'/',markdown:base+'/'+slug+'.md'});
 }
 return [...pages,...articles];
}
export function markdown(d){return '# '+d.title+'\n\nSource: '+d.url+'\n\n'+d.body+imageCredits(d.images);}
export const plain={'Content-Type':'text/plain; charset=utf-8'};
