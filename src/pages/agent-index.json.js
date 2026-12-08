import {indexEntries} from '../lib/agent-index.js';
export function GET(){return Response.json({version:1,hashAlgorithm:'SHA-256',hashScope:'UTF-8 standalone Markdown export',documents:indexEntries()});}
