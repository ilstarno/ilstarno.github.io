import * as icons from 'simple-icons';
import brands from '../../content/brands.json';
const registry=Object.values(icons).filter(x=>x&&typeof x==='object'&&x.slug&&x.path);
const entries=brands.map(b=>({...b,icon:registry.find(i=>i.slug===b.slug)})).filter(b=>b.icon);
const escaped=entries.map(b=>b.name.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&'));
const pattern=new RegExp('(?<![\\w])('+escaped.join('|')+')(?![\\w])','g');
export function brandMarkup(html){
 if(!entries.length)return html;
 let blocked=0;
 return html.split(/(<[^>]+>)/g).map(part=>{
  if(part.startsWith('<')){
   if(/^<\/(pre|code|script|style|svg)\b/i.test(part))blocked=Math.max(0,blocked-1);
   else if(/^<(pre|code|script|style|svg)\b/i.test(part))blocked++;
   return part;
  }
  if(blocked)return part;
  return part.replace(pattern,name=>{
   const icon=entries.find(b=>b.name===name).icon;
   return '<span class="brand-mention"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path fill="currentColor" d="'+icon.path+'"/></svg>'+name+'</span>';
  });
 }).join('');
}
