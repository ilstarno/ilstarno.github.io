import {documents} from '../lib/export-content.js';
export function GET(){return new Response(JSON.stringify(documents().map(d=>({id:d.slug,title:d.title,description:d.description,category:d.category||'page',topic:d.topic||'',url:d.url,markdown:d.markdown}))),{headers:{'Content-Type':'application/json; charset=utf-8'}});}
