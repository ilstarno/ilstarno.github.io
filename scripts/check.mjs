import {existsSync,readFileSync,readdirSync} from 'node:fs';import assert from 'node:assert/strict';for(const path of ['index.html','blog/index.html','projects/index.html','feed.xml','llms.txt','llms-full.txt','404.html'])assert(existsSync('dist/'+path),path);for(const file of readdirSync('_posts').filter(f=>f.endsWith('.md'))){const slug=file.replace(/^\d{4}-\d{2}-\d{2}-/,'').replace(/\.md$/,'');const path='dist/blog/'+slug+'/index.html';assert(existsSync(path),path);assert(readFileSync(path,'utf8').includes('class="reading"'),path);assert(existsSync('dist/blog/'+slug+'.md'),slug)}console.log('Static page checks passed');
await import('./check-social.mjs');

await import('./check-seo.mjs');
