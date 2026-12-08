import {createHash} from 'node:crypto';
import {marked} from 'marked';
import {documents,markdown} from './export-content.js';

export const digest=text=>createHash('sha256').update(text,'utf8').digest('hex');
export function sections(body){
 const tokens=marked.lexer(body), seen=new Map(), result=[];
 let current=null;
 for(const token of tokens){
  if(token.type==='heading'){
   const base=token.text.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'section';
   const n=(seen.get(base)||0)+1;seen.set(base,n);
   current={id:'section-'+base+(n>1?'-'+n:''),title:token.text,level:token.depth,text:''};result.push(current);
  }
  if(current)current.text+=token.raw;
 }
 return result.map(s=>({...s,sha256:digest(s.text)}));
}
export function indexEntries(){
 return documents().map(d=>({id:d.slug,title:d.title,description:d.description||'',url:d.url,markdown:d.markdown,category:d.category||'page',topic:d.topic||'',sha256:digest(markdown(d)),bytes:Buffer.byteLength(markdown(d)),sections:d.slug.startsWith('blog/')?new URL('/agent-sections/'+d.slug.slice(5)+'.json',d.url).href:null}));
}
