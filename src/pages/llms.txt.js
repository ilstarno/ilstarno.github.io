import {documents,plain} from '../lib/export-content.js';
export function GET(){return new Response('# ilstarno\n\nEngineering, projects, research and personal essays.\n\n## Complete content\n\n- [Full text](https://ilstarno.github.io/llms-full.txt)\n\n## Pages and articles\n\n'+documents().map(d=>'- ['+d.title+']('+d.markdown+'): '+(d.description||d.url)).join('\n'),{headers:plain});}
