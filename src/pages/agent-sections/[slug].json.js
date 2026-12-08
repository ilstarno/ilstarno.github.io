import {documents} from '../../lib/export-content.js';
import {sections} from '../../lib/agent-index.js';
export function getStaticPaths(){return documents().filter(d=>d.slug.startsWith('blog/')).map(d=>({params:{slug:d.slug.slice(5)},props:{d}}));}
export function GET({props:{d}}){return Response.json({id:d.slug,url:d.url,markdown:d.markdown,sections:sections(d.body).map(s=>({...s,url:d.url+'#'+s.id}))});}
