import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {assemble} from '../site/model.mjs';
const read=p=>readFileSync(p,'utf8');
const b=assemble(read),root=b.pages.get('index.html');
assert.equal(b.entries.filter(e=>!e.id.startsWith('CANON-')).length,495);
assert.equal(b.manifest.sections.filter(s=>s.module).length,34);
assert.equal(b.pages.size,37+Object.keys(b.placement.additionalPages).length);
assert.equal(b.manifest.sections.reduce((n,s)=>n+s.cards.length,0),141);
for(const section of b.manifest.sections){
  const html=b.pages.get(section.module);
  assert(html.includes('id="'+section.anchor+'"'));
  assert(root.includes('id="'+section.anchor+'" data-legacy-route href="./'+section.module+'#'+section.anchor+'"'));
  for(const card of section.cards){assert(html.includes('id="'+card.id+'"'));assert(root.includes('id="'+card.id+'" data-legacy-route href="./'+section.module+'#'+card.id+'"'));}
}
for(const e of b.entries){const [path,id]=e.href.split('#');assert(b.pages.get(path).includes('id="'+id+'"'));}
assert.equal((read('tools/aircrack.html').match(/<code\b/g)||[]).length,7);
assert(!read('index.html').includes('class="cmd-card"'));
const query=vm.runInNewContext(read('site/search.js')+'\nfindEntries', {});
for(const [q,ids] of [['nmap',['PW-nmap','PW-nmap-01','PW-nmap-11','R14','R15','P04']],['hashcat',['PW-hashcat','PW-hashcat-04','T08','T09']],['reverse shell',['PW-shells']],['burp',['PW-burp','B01','B08']]]){
  const result=query(b.entries,q);for(const id of ids)assert(result.some(e=>e.id===id),q+': '+id);console.log(q+': '+result.length+' matches');
}
assert.equal(query(b.entries,'NO_SUCH_FIXTURE_TERM_83917').length,0);
assert.equal((b.pages.get('tools/burp.html').match(/<table\b/g)||[]).length,2);
const air=read('tools/aircrack.html');assert.equal((air.match(/<code\b/g)||[]).length,7);
assert.equal(Object.keys(b.copyValues).length,388);
assert.equal(b.favorites.length,140);assert.equal(new Set(b.favorites.map(x=>x.cmd)).size,140);
const payload=b.favorites.map(({cmd,desc,label},i)=>({cmd,desc,label,id:i+1000}));
const slot=payload.find(f=>f.cmd===b.migration.canonical);
// A similarly shaped but unrelated local favorite must not be changed.
slot.cmd=b.migration.prefix+'Fixture1234!'+b.migration.suffix;
const store=new Map([['pwnref-favs',JSON.stringify(payload)]]);
const localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
const ctx={window:{PWNREF_DATA:{favoriteMigration:b.migration}},localStorage,document:{getElementById:()=>null,querySelectorAll:()=>[]},showToast:()=>{},Date};
vm.createContext(ctx);vm.runInContext(read('site/favorites.js'),ctx);
const loaded=JSON.parse(vm.runInContext('JSON.stringify(favorites)',ctx));assert.equal(loaded.length,140);assert.deepEqual(loaded.map(v=>v.id),payload.map(v=>v.id));assert(loaded.some(v=>v.cmd===slot.cmd));
assert.equal(JSON.parse(store.get('pwnref-favs')).length,140);
const first=b.favorites[0],button={closest:()=>({dataset:{cmd:first.cmd,desc:first.desc},querySelector:()=>({textContent:first.label})})};
ctx.button=button;vm.runInContext('toggleFav(button)',ctx);assert.equal(JSON.parse(store.get('pwnref-favs')).length,139);
vm.runInContext('toggleFav(button)',ctx);assert.equal(JSON.parse(store.get('pwnref-favs')).length,140);
const reload={...ctx};vm.createContext(reload);vm.runInContext(read('site/favorites.js'),reload);assert.equal(vm.runInContext('favorites.length',reload),140);
assert.throws(()=>assemble(p=>p==='tools/nmap.html'?'changed':read(p)),/module identity mismatch/);
console.log('PASS: identity, queries, structures, local favorites, reload, negative source test');
