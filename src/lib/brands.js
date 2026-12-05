import * as icons from 'simple-icons';
import brands from '../../content/brands.json';
const registry=Object.values(icons).filter(x=>x&&typeof x==='object'&&x.slug&&x.path);
const fallback={linkedin:{path:"M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.447-2.136 2.94v5.666H9.351V9h3.414v1.561h.046a3.74 3.74 0 0 1 3.367-1.85c3.601 0 4.269 2.37 4.269 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.226.792 24 1.771 24h20.454C23.2 24 24 23.226 24 22.271V1.729C24 .774 23.2 0 22.225 0z"}};
const entries=brands.map(b=>({...b,icon:registry.find(i=>i.slug===b.slug)??fallback[b.slug]})).filter(b=>b.icon);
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
