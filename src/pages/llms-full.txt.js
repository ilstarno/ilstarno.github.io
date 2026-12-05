import {documents,markdown,plain} from '../lib/export-content.js';
export function GET(){return new Response(documents().map(markdown).join('\n\n---\n\n'),{headers:plain});}
