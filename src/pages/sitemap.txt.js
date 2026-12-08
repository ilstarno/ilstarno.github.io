import {documents} from '../lib/export-content.js';

export function GET(){
 const urls=[...new Set(documents().map(d=>d.url))].sort();
 return new Response(urls.join('\n')+'\n',{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
