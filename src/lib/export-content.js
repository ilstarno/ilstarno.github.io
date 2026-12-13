import fs from 'node:fs';
import matter from 'gray-matter';
import {rawPapers} from './raw-content.js';
import {articleImages,imageCredits} from './article-images.js';
const base='https://ilstarno.github.io';
const paths=['index','about','work','projects','projects/commodo-ai','projects/pdfshield','projects/orchestrata','projects/zarkwaf','projects/pgshield'];
export function documents(){
 const pages=paths.map(path=>{const {data,content}=matter(fs.readFileSync(path==='index'?'index.md':path+'/index.md','utf8'));return {slug:path,title:data.title||path,description:data.description||'',body:content,url:base+(path==='index'?'/':'/'+path+'/'),markdown:base+'/'+path+'.md'};});
 const home=JSON.parse(fs.readFileSync('content/editorial-home.json','utf8'));
 const portfolio=JSON.parse(fs.readFileSync('content/portfolio-home.json','utf8'));
 const absolute=path=>new URL(path,base).href;
 pages[0].body=[
  portfolio.role, portfolio.intro,
  '[Engineering work]('+absolute('/work/')+') · [About and contact]('+absolute('/about/')+')',
  '## ' + portfolio.trace.title,
  portfolio.trace.intro,
  ...portfolio.trace.steps.map(step => '### ' + step.title + '\n\n' + step.detail),
  '[Read about the architecture](' + absolute(portfolio.trace.source) + ')',
  '## Independent projects',
  ...portfolio.projects.map(project=>'- ['+project.name+']('+absolute(project.href)+'): '+project.description+
   (project.href==='/projects/commodo-ai/'?' [Commodo development note]('+absolute(home.news.href)+')':'')),
  '[All projects]('+absolute('/projects/')+')',
  '[Technical writing]('+absolute('/blog/')+') · [Personal essays]('+absolute('/personal/')+')',
  ...home.projects.filter(project=>project.steps?.length).map(project=>
   '### '+project.name+' · '+home.exampleLabel+'\n\n'+project.steps.map(step=>step.title+': '+step.description+'\n'+step.example).join('\n\n'))
 ].join('\n\n');

 const articles=rawPapers().map(p=>({...p,images:articleImages(p.slug),slug:'blog/'+p.slug,url:base+'/blog/'+p.slug+'/',markdown:base+'/blog/'+p.slug+'.md'}));
 for(const [slug,title,category] of [['blog','Research and technical writing','technical'],['personal','Personal blog','personal']]){
 const items=articles.filter(p=>category==='personal'?p.category==='personal':p.category!=='personal');
 pages.push({slug,title,description:'Published article index',body:items.map(p=>'- ['+p.title+']('+p.url+'): '+(p.description||'')).join('\n'),url:base+'/'+slug+'/',markdown:base+'/'+slug+'.md'});
 }
 return [...pages,...articles];
}
export function markdown(d){return '# '+d.title+'\n\nSource: '+d.url+'\n\n'+d.body+imageCredits(d.images);}
export const plain={'Content-Type':'text/plain; charset=utf-8'};
