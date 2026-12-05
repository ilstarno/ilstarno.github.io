import home from '../../content/editorial-home.json';
import site from '../../content/site.json';
export function GET(){return new Response(JSON.stringify({name:'Indrit Zeqiri',description:home.intro,contact:{label:site.footer.contact,url:site.footer.contactUrl},navigation:site.navigation,links:site.footer.groups.flatMap(g=>g.links),products:home.projects.map(p=>({...p,examplesAreIllustrative:true})),news:home.news}),{headers:{'Content-Type':'application/json; charset=utf-8'}});}
