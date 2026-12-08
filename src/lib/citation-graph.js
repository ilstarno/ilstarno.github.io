import {marked} from 'marked';
import {documents} from './export-content.js';
const origin='https://ilstarno.github.io';
export function citationGraph(docs=documents()){
 const byUrl=new Map(docs.map(d=>[d.url,d.slug]));
 const nodes=docs.map(d=>({id:d.slug,url:d.url,title:d.title,kind:'document',topic:d.topic||null}));
 const external=new Map(), edges=[], seen=new Set();
 for(const d of docs){
  const tokens=marked.lexer(d.body);
  marked.walkTokens(tokens,t=>{
   if(t.type!=='link')return;
   let u;try{u=new URL(t.href,d.url);}catch{return;}
   if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return;
   const label=t.text||t.href;
   const canonical=new URL(u.href);canonical.hash='';
   if(canonical.origin===origin&&!canonical.pathname.endsWith('/')&&!canonical.pathname.includes('.'))canonical.pathname+='/';
   const target=byUrl.get(canonical.href);
   const kind=target?'internal-link':u.origin===origin?'other-site-link':'external-link';
   const id=target||u.href;
   const key=JSON.stringify([d.slug,id,kind,label]);
   if(seen.has(key))return;seen.add(key);
   if(!target&&!external.has(id))external.set(id,{id,url:u.href,kind:kind==='external-link'?'external-resource':'site-resource'});
   edges.push({source:d.slug,target:id,kind,label,href:u.href});
  });
 }
 return {version:1,semantics:'Explicit Markdown hyperlinks only; links do not establish endorsement, citation validity or factual corroboration.',nodes:[...nodes,...external.values()],edges};
}
