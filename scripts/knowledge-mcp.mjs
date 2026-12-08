// Local MCP stdio adapter. The public website remains static.
import {createInterface} from 'node:readline';
import {createKnowledgeClient,contracts} from '../public/agent-client.mjs';
const client=createKnowledgeClient();
const versions=new Set(['2024-11-05','2025-03-26','2025-06-18']);
const send=value=>process.stdout.write(JSON.stringify(value)+'\n');
let initialized=false;
async function handle(msg){
 const {id,method,params}=msg||{};
 if(msg?.jsonrpc!=='2.0'||typeof method!=='string')return {jsonrpc:'2.0',id:id??null,error:{code:-32600,message:'Invalid Request'}};
 if(id===undefined)return;
 const result=value=>({jsonrpc:'2.0',id,result:value});
 const error=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
 if(method==='initialize'){
  if(!params||typeof params.protocolVersion!=='string')return error(-32602,'Invalid initialization parameters');
  initialized=true;
  return result({protocolVersion:versions.has(params.protocolVersion)?params.protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'indrit-public-knowledge',version:'1.0.0'}});
 }
 if(!initialized)return error(-32002,'Initialize first');
 if(method==='ping')return result({});
 if(method==='tools/list')return result({tools:contracts});
 if(method==='tools/call'){
  if(!contracts.some(t=>t.name===params?.name))return error(-32602,'Unknown tool');
  try{return result({content:[{type:'text',text:JSON.stringify(await client.call(params.name,params.arguments??{}))}]});}
  catch(e){return result({isError:true,content:[{type:'text',text:e.message}]});}
 }
 return error(-32601,'Method not found');
}
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
 if(!line.trim())continue;
 let msg;try{msg=JSON.parse(line);}catch{send({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}});continue;}
 const response=await handle(msg);if(response)send(response);
}
