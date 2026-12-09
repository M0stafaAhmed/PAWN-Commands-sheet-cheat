import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {assemble} from '../site/model.mjs';
const read=p=>readFileSync(p,'utf8'),b=assemble(read),a=b.integration;
assert.deepEqual(a.manifest,JSON.parse(read('data/manifest.json')));
assert.deepEqual(a.codex,JSON.parse(read('data/codex-locators.json')));
assert.equal(a.families.length,18);
assert.equal(Object.keys(a.codexSources).length,5);
for(const [path,s] of Object.entries(a.codexSources)){
 const gs=a.codex.groups.filter(g=>g.file===path);
 for(const g of gs){assert.equal(s.blob,g.blob);assert.equal(s.ref,g.ref);assert.equal(s.text.split('\n')[g.start-1],'## '+g.id+' — '+g.title);for(const c of g.children)assert(c.start>=g.start&&c.end<=g.end&&c.start<=c.end);}
}
const variants=a.canonicalEntries.flatMap(c=>c.variants);
assert.equal(variants.length,495);assert.equal(new Set(variants.map(v=>v.id)).size,495);
for(const [kind,n] of Object.entries({section:34,card:141,group:73,child:247}))assert.equal(variants.filter(v=>v.kind===kind).length,n);
assert.equal(a.canonicalEntries.filter(c=>c.decision==='GROUP').length,20);
assert(a.canonicalEntries.every(c=>['GROUP','SEPARATE'].includes(c.decision)));
const query=vm.runInNewContext(read('site/search.js')+'\nfindEntries',{});
for(const c of a.canonicalEntries){const found=query(b.entries,c.id).map(e=>e.id);assert(found.includes(c.id));for(const v of c.variants)assert(found.includes(v.id),v.id);}
for(const e of b.entries){const [p,id]=e.href.split('#');assert(b.pages.get(p).includes('id="'+id+'"'),e.id);}
for(const q of ['nmap','hashcat','sqlmap','reverse shell','burp']){const result=query(b.entries,q);assert(result.some(e=>e.id.startsWith('CANON-'))&&result.some(e=>!e.id.startsWith('CANON-')));}
assert.equal(b.favorites.length,140);assert.equal(variants.filter(v=>v.kind==='card'&&v.favorite).length,140);
assert.deepEqual(b.favorites.map(v=>v.cardId),a.manifest.sections.flatMap(s=>s.cards.filter(c=>c.favorite).map(c=>c.id)));
assert(!b.pages.get('index.html').includes('class="cmd-card"'));
assert.equal((b.pages.get('index.html').match(/data-legacy-route href=/g)||[]).length,175);
assert(!b.pages.get('sources.html').includes('class="wf-code"'));
assert.equal(Object.keys(b.importedCards).length,247);
assert.equal(Object.keys(b.cardHtml).length,388);
const bad=JSON.parse(read('data/catalog.json'));bad.canonicalEntries[0].variants.push(bad.canonicalEntries[0].variants[0]);assert.throws(()=>assemble(p=>p==='data/catalog.json'?JSON.stringify(bad):read(p)),/Variant identity/);
console.log('PASS Phase 4: five original source snapshots, 495 unique variants, 18 families, '+a.canonicalEntries.length+' canonicals, 140 stable favorite mappings, routes and duplicate negative control');
