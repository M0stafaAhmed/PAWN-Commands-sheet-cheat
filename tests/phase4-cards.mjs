import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {assemble} from '../site/model.mjs';
const read=p=>readFileSync(p,'utf8'),b=assemble(read),a=b.integration;
assert.equal(Object.keys(b.importedCards).length,247);
assert.equal(Object.keys(b.cardHtml).length,388);
assert.equal(Object.keys(b.favoriteValues).length,387);
assert.equal(Object.keys(b.copyValues).length,388);
assert.equal(b.favorites.length,140);
assert(!read('site/layout.html').includes('Index directory'));
assert(!b.pages.get('sources.html').includes('class="cmd-card"'));
assert(!b.pages.get('sources.html').includes('class="wf-code"'));
assert.equal(b.pages.size,58);
let code=0,notes=0;
for(const g of a.codex.groups)for(const c of g.children){
 const item=b.importedCards[c.id],raw=a.codexSources[g.file].text.split('\n').slice(c.start-1,c.end).join('\n');
 assert.equal(item.value,raw,c.id);assert.equal(b.copyValues[c.id],raw,c.id);
 assert.equal(b.favoriteValues[c.id].cardId,c.id);
 const html=b.cardHtml[c.id];for(const token of ['class="cmd-card"','class="cmd-label"','class="cmd-code"','class="cmd-desc"','onclick="copyCard(this)"','onclick="toggleFav(this)"','data-canonical-id="'+item.canonicalId+'"'])assert(html.includes(token),c.id+' '+token);
 assert(b.pages.get(item.href.split('#')[0]).includes(html),c.id);
 if(item.kind==='code')code++;else notes++;
}
assert.equal(code,176);assert.equal(notes,71);
for(const [path,html] of b.pages)if(path.endsWith('.html')){const ids=[...html.matchAll(/(?:^|\s)id="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length,path);}
for(const g of a.codex.groups){
 const page=b.entries.find(e=>e.id===g.id).href.split('#')[0];assert(g.children.every(c=>b.importedCards[c.id].href.startsWith(page+'#')));
}
assert(b.pages.get('tools/metasploit.html').includes(b.cardHtml['T10.E01']));
assert(b.pages.get('tools/metasploit.html').includes(b.cardHtml['T10.E02']));
assert(b.pages.get('tools/nmap.html').includes(b.cardHtml['R14.E01']));
assert(b.pages.get('tools/gobuster.html').includes('id="related-R10.E02"'));
assert(b.pages.get('tools/feroxbuster.html').includes('id="related-R10.E02"'));
const query=vm.runInNewContext(read('site/search.js')+'\nfindEntries',{});
for(const id of ['PW-metasploit-01','T10.E01','T10.E02'])assert(query(b.entries,'metasploit').some(e=>e.id===id));
const original=b.favorites[0],buttons=[];
const store=new Map([['pwnref-favs',JSON.stringify(b.favorites.map(({cmd,desc,label},i)=>({cmd,desc,label,id:i+1})))]]);
const meta={...b.favoriteValues,'T10.E02':{...b.favoriteValues['T10.E02'],cmd:b.favoriteValues['T10.E01'].cmd}};
const win={PWNREF_DATA:{entries:b.entries,favoriteValues:meta,favoriteMigration:b.migration}};
const doc={getElementById:()=>null,querySelectorAll:()=>buttons};
const ctx={window:win,document:doc,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},showToast:()=>{},Date};
vm.createContext(ctx);vm.runInContext(read('site/favorites.js'),ctx);
function btn(id){const attrs={};const button={closest:()=>({id:'search-'+id,dataset:{cardId:id}}),classList:{toggle(){}},setAttribute:(k,v)=>attrs[k]=v,attrs};buttons.push(button);return button}
const one=btn('T10.E01'),two=btn('T10.E02');
ctx.button=one;vm.runInContext('toggleFav(button)',ctx);
assert.equal(one.attrs['aria-pressed'],'true');assert.equal(two.attrs['aria-pressed'],'false');
ctx.button=two;vm.runInContext('toggleFav(button)',ctx);
assert.equal(one.attrs['aria-pressed'],'true');assert.equal(two.attrs['aria-pressed'],'true');
assert.equal(JSON.parse(store.get('pwnref-favs')).length,142);
const reload={...ctx};vm.createContext(reload);vm.runInContext(read('site/favorites.js'),reload);vm.runInContext('syncFavButtons()',reload);
assert.equal(one.attrs['aria-pressed'],'true');assert.equal(two.attrs['aria-pressed'],'true');
reload.button=one;vm.runInContext('toggleFav(button)',reload);
assert.equal(one.attrs['aria-pressed'],'false');assert.equal(two.attrs['aria-pressed'],'true');
assert.equal(JSON.parse(store.get('pwnref-favs')).length,141);
assert.equal(JSON.parse(store.get('pwnref-favs'))[0].cmd,original.cmd);
const node=()=>({children:[],append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},classList:{toggle(){}},style:{},addEventListener(){},setAttribute(){},innerHTML:''});
const nodes=Object.fromEntries(['global-results','sidebar-search-count','no-results','search-clear','search-status'].map(id=>[id,node()]));
let synced=0;const searchDoc={getElementById:id=>nodes[id]||null,querySelectorAll:()=>[],body:{dataset:{root:'./'}},createElement:node};
new Function('window','document','syncFavButtons',read('site/search.js')+'\nperformSearch("metasploit");')({PWNREF_DATA:{entries:b.entries,cardHtml:b.cardHtml}},searchDoc,()=>synced++);
const searchMarkup=nodes['global-results'].children.find(n=>n.className==='card-grid search-card-grid').innerHTML;
for(const id of ['PW-metasploit-01','T10.E01','T10.E02'])assert(searchMarkup.includes('id="search-'+id+'" data-card-id="'+id+'"'));
assert.equal(synced,1);
const ui=read('site/ui.js'),copy=ui.slice(ui.indexOf('function copyCard'),ui.indexOf('/* ============================================================\n   MOBILE SIDEBAR'));
const observed=[];const fakeBtn={closest:()=>({id:'search-T10.E01',dataset:{cardId:'T10.E01'}}),textContent:'copy',classList:{add(){},remove(){}}};
new Function('window','navigator','document','showToast','setTimeout','button',copy+'\ncopyCard(button);')({PWNREF_DATA:{copyValues:{'T10.E01':'literal &lt; unchanged'},favoriteValues:{'T10.E01':{cardId:'T10.E01'}}}},{clipboard:{writeText:v=>{observed.push(v);return Promise.resolve()}}},{},()=>{},()=>{},fakeBtn);
assert.deepEqual(observed,['literal &lt; unchanged']);
console.log('PASS unified cards: 247 exact copies, 176 code / 71 procedure cards, primary routes, shared variants, search rendering, independent favorite reload and literal clipboard');

// Verify all original card wrappers against their immutable source modules.
// No command/description content is copied into opening-tag attributes.
let originalWrappers=0;
for(const section of b.manifest.sections){
 const raw=read(section.module).trimEnd(),starts=[...raw.matchAll(/<div class="cmd-card"(?=[\s>])/g)];
 assert.equal(starts.length,section.cards.length);
 for(let i=0;i<section.cards.length;i++){
  const id=section.cards[i].id,source=raw.slice(starts[i].index,starts[i+1]?.index??raw.length),html=b.cardHtml[id];
  assert(/^<div class="cmd-card" id="[^"]+" data-canonical-id="[^"]+">\s*<div class="cmd-card-header">/.test(html),id+' clean opening tag');
  for(const cls of ['cmd-code','cmd-desc']){
   const block=new RegExp('<div class="'+cls+'">[\\s\\S]*?<\\/div>');
   const expected=source.match(block)?.[0];if(expected)assert.equal(html.match(block)?.[0],expected,id+' unchanged '+cls);
  }
  assert(b.pages.get(section.module).includes(html),id+' rendered card');
  originalWrappers++;
 }
}
assert.equal(originalWrappers,141);
console.log('PASS original card markup: '+originalWrappers+' clean wrappers, unchanged displayed code/descriptions');
// Neutral multiline clipboard fixture: preserve the registry string exactly, independently of favorite metadata.
const fixtureText='first line\n  second line\t"quoted" &lt; &amp;\nthird line\n';
for(const prefix of ['','search-','inspector-']){
 const got=[],button={...fakeBtn,closest:()=>({id:prefix+'fixture',dataset:{cardId:'fixture'}})};
 new Function('window','navigator','document','showToast','setTimeout','button',copy+'\ncopyCard(button);')({PWNREF_DATA:{copyValues:{fixture:fixtureText},favoriteValues:{}}},{clipboard:{writeText:v=>{got.push(v);return Promise.resolve()}}},{},()=>{},()=>{},button);
 assert.deepEqual(got,[fixtureText]);
}
console.log('PASS neutral multiline clipboard formatting: three card contexts');
// Check the actual source-to-registry boundary, not only transport of a synthetic multiline value.
const headerCard=b.cardHtml['PW-whatweb-02'];
const headerDisplay=headerCard.match(/<div class="cmd-code">([\s\S]*?)<\/div>/)[1];
const headerText=headerDisplay.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
assert.equal(headerText.split('\n').length,3);
assert.equal(b.copyValues['PW-whatweb-02'],headerText);
console.log('PASS HTTP Headers: actual displayed three-line block matches registered clipboard value');
