import {documents,markdown,plain} from '../lib/export-content.js';
export function getStaticPaths(){return documents().filter(d=>!d.slug.startsWith('blog/')).map(d=>({params:{export:d.slug},props:{d}}));}
export function GET({props}){return new Response(markdown(props.d),{headers:plain});}
