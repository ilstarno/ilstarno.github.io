import fs from 'node:fs';
import matter from 'gray-matter';

export function rawPapers() {
 return fs.readdirSync('_posts').filter(file=>file.endsWith('.md')).map(file=>{
  const {data,content}=matter(fs.readFileSync('_posts/'+file,'utf8'));
  return {...data,slug:file.replace(/^\d{4}-\d{2}-\d{2}-/,'').replace(/\.md$/,''),body:content};
 }).sort((a,b)=>b.archive_order-a.archive_order);
}
