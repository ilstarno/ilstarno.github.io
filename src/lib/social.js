export function socialKey(path){return path.split('/').filter(Boolean).join('--')||'home';}
export function socialContext(path,article){
 if(article?.topic)return article.topic;
 if(path.includes('pdfshield'))return 'Document infrastructure';
 if(path.includes('commodo'))return 'Local AI';
 if(path.includes('orchestrata'))return 'Optimization';
 return article?'Technical research':path.includes('personal')?'Personal essays':'Engineering';
}
