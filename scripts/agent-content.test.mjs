import test from 'node:test';
import assert from 'node:assert/strict';
import {documents} from '../src/lib/export-content.js';
import {GET as sitemap} from '../src/pages/sitemap.xml.js';
import {GET as catalog} from '../src/pages/agent-catalog.json.js';
import {GET as manifest} from '../src/pages/agent-manifest.json.js';
test('every canonical public document is discoverable',async()=>{
 const docs=documents(), items=await catalog().json(), xml=await sitemap().text(), info=await manifest().json();
 assert.equal(items.length,docs.length);
 assert.equal(new Set(items.map(d=>d.id)).size,docs.length);
 assert.equal(new Set(items.map(d=>d.url)).size,docs.length);
 assert.equal(info.documentCount,docs.length);
 assert.ok(items.some(d=>d.id==='personal'));
 assert.ok(items.some(d=>d.id==='blog'));
 for(const d of items){assert.ok(d.url.startsWith('https://ilstarno.github.io/'));assert.ok(xml.includes('<loc>'+d.url+'</loc>'));assert.equal(typeof d.text,'string');assert.ok(!d.url.includes('_editorial'));}
});
