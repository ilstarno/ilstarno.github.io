import {indexEntries} from '../lib/agent-index.js';
const base='https://ilstarno.github.io';
const json={type:'object',additionalProperties:true};
const array={type:'array',items:json};
function get(operationId,description,media='application/json',schema=json,parameters=[]){
 return {get:{operationId,description,parameters,responses:{'200':{description:'Published public resource',content:{[media]:{schema}}}}}};
}
export function GET(){
 const docs=indexEntries(), slugs=docs.filter(d=>d.sections).map(d=>d.id.slice(5));
 const param={name:'slug',in:'path',required:true,schema:{type:'string',enum:slugs}};
 const paths={
 '/agent-manifest.json':get('discover','Discover published agent interfaces.'),
 '/agent-index.json':get('indexDocuments','Metadata and SHA-256 hashes of standalone Markdown exports.'),
 '/agent-catalog.json':get('readCatalog','Complete public document catalog.','application/json',array),
 '/agent-profile.json':get('readProfile','Published professional profile and contract brief with canonical evidence and human contact links. Read-only.'),
 '/agent-graph.json':get('readLinkGraph','Explicit links between documents and resources; not verified scholarly citations.'),
 '/agent-sections/{slug}.json':get('readSections','Retrieve article sections and canonical heading fragments.','application/json',json,[param]),
 '/llms.txt':get('readLlmIndex','Public text index.','text/plain',{type:'string'}),
 '/llms-full.txt':get('readFullText','Combined public Markdown.','text/plain',{type:'string'}),
 '/sitemap.xml':get('readSitemap','Canonical page sitemap.','application/xml',{type:'string'}),
 '/feed.xml':get('readFeed','Public RSS feed.','application/xml',{type:'string'}),
 '/openapi.json':get('readApiDescription','Read-only static HTTP interface description.')
 };
 return Response.json({openapi:'3.1.0',info:{title:'Indrit Zeqiri public knowledge resources',version:'1.0.0',description:'Static public GET resources. No authentication, server-side search or mutation operations.'},servers:[{url:base}],paths});
}
