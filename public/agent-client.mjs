// Public, read-only knowledge client. No arbitrary URL retrieval.
const origin='https://ilstarno.github.io';
const sha256=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('');
const idSchema={type:'string',minLength:1,maxLength:200};
const limitSchema={type:'integer',minimum:1,maximum:30};
const schema=(properties,required=[])=>({type:'object',properties,required,additionalProperties:false});
export const contracts=[
 {name:'get_contract_brief',description:'Read public work areas, evidence, writing and the human contact link. Does not send messages or imply availability.',inputSchema:schema({})},
 {name:'search_knowledge',description:'Search public document titles, descriptions and topics. Returns metadata and canonical citations.',inputSchema:schema({query:{type:'string',minLength:1,maxLength:200},limit:limitSchema},['query'])},
 {name:'read_knowledge',description:'Read a published Markdown document and verify its SHA-256 hash.',inputSchema:schema({id:idSchema},['id'])},
 {name:'list_sections',description:'List article section identifiers and canonical citation URLs without downloading full article text in the result.',inputSchema:schema({id:idSchema},['id'])},
 {name:'read_section',description:'Read an article section and verify its SHA-256 hash.',inputSchema:schema({id:idSchema,section:idSchema},['id','section'])},
 {name:'sync_knowledge',description:'Compare previously stored SHA-256 hashes with current metadata. Returns changed entries and removed identifiers.',inputSchema:schema({known:{type:'object',maxProperties:10000,additionalProperties:{type:'string',pattern:'^[a-f0-9]{64}$'}}},['known'])}
].map(t=>({...t,annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}}));

export function createKnowledgeClient({fetcher=globalThis.fetch,base=origin}={}){
 const root=new URL(base).origin;
 let pending;
 async function get(url,json=true){
  const u=new URL(url,root);
  if(u.origin!==root||u.username||u.password)throw Error('Invalid resource origin');
  const r=await fetcher(u.href,{redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw Error('Published resource unavailable: '+r.status);
  return json?r.json():r.text();
 }
 async function index(){
  if(!pending)pending=get('/agent-index.json').then(x=>{if(!Array.isArray(x.documents))throw Error('Invalid knowledge index');return x.documents;}).catch(e=>{pending=null;throw e});
  return pending;
 }
 async function document(id){
  if(typeof id!=='string'||id.length>200||!id.length)throw Error('Invalid document identifier');
  const d=(await index()).find(d=>d.id===id);
  if(!d)throw Error('Unknown document identifier');
  return d;
 }
 async function articleSections(id){
  const d=await document(id);
  if(!d.sections)throw Error('Document does not have a section resource');
  const a=await get(d.sections);
  if(a.id!==d.id||a.url!==d.url||!Array.isArray(a.sections))throw Error('Invalid section resource');
  return a.sections;
 }
 async function call(name,args={}){
  if(!args||typeof args!=='object'||Array.isArray(args))throw Error('Invalid arguments');
  const contract=contracts.find(t=>t.name===name);
  if(!contract)throw Error('Unknown tool');
  if(Object.keys(args).some(k=>!Object.hasOwn(contract.inputSchema.properties,k)))throw Error('Unknown argument');
  if(contract.inputSchema.required.some(k=>!Object.hasOwn(args,k)))throw Error('Missing argument');
  switch(name){
   case 'get_contract_brief':{
    const {contractBrief}=await get('/agent-profile.json');
    if(!contractBrief||typeof contractBrief.summary!=='string'||!Array.isArray(contractBrief.areas))throw Error('Invalid published contract brief');
    return contractBrief;
   }
   case 'search_knowledge':{
    const {query,limit=10}=args;
    if(typeof query!=='string'||!query.trim()||query.length>200||!Number.isInteger(limit)||limit<1||limit>30)throw Error('Invalid query or limit');
    const terms=query.toLowerCase().trim().split(/\s+/);
    return (await index()).map(d=>({d,score:terms.reduce((n,t)=>n+(d.title.toLowerCase().includes(t)?8:0)+((d.description+' '+d.topic).toLowerCase().includes(t)?3:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.d.id.localeCompare(b.d.id)).slice(0,limit).map(x=>x.d);
   }
   case 'read_knowledge':{
    const d=await document(args.id), text=await get(d.markdown,false);
    if(await sha256(text)!==d.sha256)throw Error('Document hash mismatch; refresh index after publication');
    return {id:d.id,title:d.title,url:d.url,sha256:d.sha256,text};
   }
   case 'list_sections':return (await articleSections(args.id)).map(({text,...meta})=>meta);
   case 'read_section':{
    if(typeof args.section!=='string'||args.section.length>200)throw Error('Invalid section identifier');
    const s=(await articleSections(args.id)).find(s=>s.id===args.section);
    if(!s)throw Error('Unknown section');
    if(await sha256(s.text)!==s.sha256)throw Error('Section hash mismatch');
    return s;
   }
   case 'sync_knowledge':{
    const known=args.known;
    if(!known||typeof known!=='object'||Array.isArray(known)||Object.keys(known).length>10000||Object.values(known).some(v=>typeof v!=='string'||!(/^[a-f0-9]{64}$/).test(v)))throw Error('Invalid hash map');
    pending=null;
    const docs=await index(), ids=new Set(docs.map(d=>d.id));
    return {changed:docs.filter(d=>!Object.hasOwn(known,d.id)||known[d.id]!==d.sha256),removed:Object.keys(known).filter(id=>!ids.has(id)),total:docs.length};
   }
  }
 }
 return {index,call};
}
