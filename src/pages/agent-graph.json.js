import {citationGraph} from '../lib/citation-graph.js';
export function GET(){return Response.json(citationGraph());}
