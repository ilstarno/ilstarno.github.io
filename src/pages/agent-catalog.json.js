import {documents} from '../lib/export-content.js';
export function GET(){
 const items=documents().map(d=>({id:d.slug,title:d.title,description:d.description||'',category:d.category||'page',topic:d.topic||'',tags:Array.isArray(d.tags)?d.tags:[],url:d.url,markdown:d.markdown,headings:[...d.body.matchAll(/^#{2,6}\s+(.+)$/gm)].map(m=>m[1]),images:d.images||[],text:d.body}));
 return new Response(JSON.stringify(items),{headers:{'Content-Type':'application/json; charset=utf-8'}});
}
