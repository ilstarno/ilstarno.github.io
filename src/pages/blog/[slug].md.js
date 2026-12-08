import {rawPapers} from '../../lib/raw-content.js';
import {articleImages} from '../../lib/article-images.js';
import {markdown,plain} from '../../lib/export-content.js';

export function getStaticPaths(){
 return rawPapers().map(p=>({params:{slug:p.slug},props:{p:{...p,url:'https://ilstarno.github.io/blog/'+p.slug+'/',images:articleImages(p.slug)}}}));
}
export function GET({props}){
 return new Response(markdown(props.p),{headers:plain});
}
