import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assemble} from '../site/model.mjs';
import {extendPlaybooks,validatePlaybooks} from '../site/playbooks.mjs';
const read=p=>readFileSync(p,'utf8'),b=assemble(read),data=JSON.parse(read('data/playbooks.json'));
const original=new Map(b.pages),copy=JSON.stringify(b.copyValues),fav=JSON.stringify(b.favoriteValues),cards=JSON.stringify(b.cardHtml);
assert.equal(data.playbooks.length,8);assert(data.playbooks.every(p=>p.phases.flatMap(f=>f.steps).length>=15));
validatePlaybooks(data,b);extendPlaybooks(b,read);
const contextPageCount=data.playbooks.reduce((n,p)=>n+(p.contextPages?.length||0),0);assert.equal(b.pages.size,original.size+1+data.playbooks.length+contextPageCount);
assert.equal(JSON.stringify(b.copyValues),copy);assert.equal(JSON.stringify(b.favoriteValues),fav);assert.equal(JSON.stringify(b.cardHtml),cards);
for(const [path,html] of original)if(path.endsWith('.html')){
 const next=b.pages.get(path);assert(next.includes('data-mode="reference"'));assert(next.includes('data-mode-link="playbooks"'));assert(next.includes('data-mode-link="reference"'));
 assert.equal(next.replace(' data-mode="reference"','').replace(/<nav class="pb-mode-switch"[^]*?<\/nav>\n  /,'').replace(/<script src="[^"]*assets\/playbooks\.js"><\/script>\n/,''),html,path);
}
assert(b.pages.get('playbooks/index.html').includes('Choose your workflow'));
for(const path of ['playbooks/index.html',...data.playbooks.map(p=>'playbooks/'+p.id+'.html')]){
 const html=b.pages.get(path);
 assert(html.includes('id="sidebar-pin"')&&html.includes('id="sidebar-content"'));
 assert(html.includes('href="../favicon.svg"'));
 const menu=html.match(/<div class="pb-sidebar-books">([\s\S]*?)<\/div>/)?.[1];
 assert(menu,path+' playbook menu');
 for(const p of data.playbooks)assert(menu.includes('href="./'+p.id+'.html"'),path+' menu entry '+p.id);
}
assert(b.pages.get('index.html').includes('href="./favicon.svg"'));
for(const p of data.playbooks){
 const html=b.pages.get('playbooks/'+p.id+'.html');
 assert(html.includes('data-mode="playbooks"')&&html.includes('id="pb-inspector"'));
 for(const f of p.phases){
  assert(html.includes('href="#phase-'+f.id+'"'));assert(html.includes('id="phase-'+f.id+'"'));assert(html.includes('data-gate-status'));
  for(const s of f.steps){assert(html.includes('data-step="'+s.id+'"'));for(const r of s.refs){assert(html.includes('data-card="'+r.cardId+'"'));assert(html.includes('data-canonical="'+r.canonicalId+'"'));}}
 }
 assert(!/data-phase-link="[^"]+"[^>]*disabled/.test(html));
 assert(!html.includes('class="cmd-card"')); // cards are reused at interaction time, never duplicated in steps.
}
const bad=structuredClone(data);bad.playbooks[0].phases[0].steps[0].refs[0].canonicalId='invalid';assert.throws(()=>validatePlaybooks(bad,b),/Broken playbook reference/);
const uncovered=structuredClone(data);uncovered.playbooks[0].phases[0].steps[0].refs=[];assert.throws(()=>validatePlaybooks(uncovered,b),/Missing depth or coverage/);
const duplicate=structuredClone(data);duplicate.playbooks[0].phases[0].steps.push(duplicate.playbooks[0].phases[0].steps[0]);assert.throws(()=>validatePlaybooks(duplicate,b),/Invalid step/);
const browser=read('site/playbooks.js');const api=new Function('document',browser+'\nreturn {pbRead,pbWrite,pbNormalize,pbRequiredProgress,pbPhaseState,pbConnectionState,pbPercent};')({addEventListener(){}});
const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
assert(api.pbWrite(storage,'book',{revision:1,done:['a','a','b','missing']}));assert.deepEqual(api.pbNormalize(api.pbRead(storage,'book'),1,['a','b']),['a','b']);
assert.deepEqual(api.pbNormalize(api.pbRead(storage,'book'),2,['a','b']),[]);assert.deepEqual(api.pbNormalize({revision:1,done:'bad'},1,['a']),[]);assert.equal(api.pbRequiredProgress(['a','optional'],['a','b']),1);
assert.equal(api.pbWrite(null,'book',{}),false);assert.equal(api.pbRead(null,'book'),null);
assert(browser.includes('panel.showModal()')&&browser.includes('panel.show()')&&browser.includes('preventScroll:true'));
const crtp=data.playbooks.find(p=>p.id==='crtp-active-directory-lab');
assert(crtp&&crtp.phases.flatMap(f=>f.steps).length===20&&crtp.contextPages?.length===2);
const sourceBody=source=>source.match(/<body>\s*<div class="wrap">([\s\S]*)<\/div>\s*<\/body>/i)?.[1]?.trim();
for(const c of crtp.contextPages){
 const route='playbooks/'+c.route,html=b.pages.get(route),source=read(c.sourceFile),body=sourceBody(source);
 assert(html&&body&&html.includes(body),route+' exact source body');
 assert(html.includes('data-mode="playbooks"')&&html.includes('SOURCE PRESERVED'),route+' shell');
}
assert(b.pages.get('playbooks/crtp-active-directory-lab-report.html').includes('Golden / Silver / Diamond'));
assert(b.pages.get('playbooks/crtp-active-directory-lab-environment.html').includes('All accounts &amp; passwords'));
console.log('PASS CRTP integration: 20-step offensive lab playbook and two exact source-backed context pages');
console.log('PASS Phase 6: 8 playbooks plus source-backed CRTP context pages, depth and coverage disclosure, canonical reference integrity, unchanged original reference content, progress-state oracles, advisory navigation');

// Route restoration must accept every registered playbook and reject an unknown route.
const route=new Function('document','window','location',browser+'\nreturn pbRoute;')({addEventListener(){},body:{dataset:{root:'../'}}},{PWNREF_DATA:{entries:[]}},new URL('https://example.test/playbooks/index.html'));
for(const p of data.playbooks)assert(route('playbooks','playbooks/'+p.id+'.html'));
assert.equal(route('playbooks','playbooks/unknown.html'),null);
const iconKeys=new Function('window',read('site/navigation.js')+'\nreturn SIDEBAR_ICON_KEYS;')({PWNREF_DATA:{navigation:[]}});
const iconPaths=new Function('window',read('site/navigation.js')+'\nreturn SIDEBAR_ICON_PATHS;')({PWNREF_DATA:{navigation:[]}});
for(const p of data.playbooks)assert(iconPaths[iconKeys[p.id]],p.id+' playbook icon');
for(const path of ['playbooks/index.html',...data.playbooks.map(p=>'playbooks/'+p.id+'.html')])assert(b.pages.get(path).includes('id="sidebar-compact"'));
console.log('PASS compact playbook navigation: 8 track icons and shared child column');
assert.equal(api.pbPhaseState(0,3),'pending');assert.equal(api.pbPhaseState(1,3),'partial');assert.equal(api.pbPhaseState(3,3),'complete');assert.equal(api.pbPhaseState(0,0),'complete');
for(const p of data.playbooks){const html=b.pages.get('playbooks/'+p.id+'.html');assert.equal((html.match(/class="pb-connection"/g)||[]).length,p.phases.length-1);assert(html.includes('aria-live="polite"'))}
assert(browser.includes("classList.add('pb-inspector-active')")&&browser.includes("classList.remove('pb-inspector-active')"));
console.log('PASS playbook presentation: phase state oracle, SVG connector count and inspector focus lifecycle');
for(const p of data.playbooks){
 const html=b.pages.get('playbooks/'+p.id+'.html');
 assert.equal((html.match(/class="pb-mission-dock"/g)||[]).length,1);
 assert.equal((html.match(/class="pb-orbit-tracer"/g)||[]).length,p.phases.length-1);
 assert.equal((html.match(/class="pb-node-satellite"/g)||[]).length,p.phases.length);
 assert(html.indexOf('class="pb-mission-dock"')<html.indexOf('class="pb-timeline"'));
}
for(const a of ['pending','partial','complete'])for(const c of ['pending','partial','complete'])assert.equal(api.pbConnectionState(a,c),a==='complete'&&c==='complete'?'complete':a==='pending'&&c==='pending'?'pending':'partial');
assert.equal(api.pbPercent(3,18),17);assert.equal(api.pbPercent(0,18),0);assert.equal(api.pbPercent(18,18),100);
assert(read('styles.css').includes('.pb-mission-dock{position:sticky;'));
console.log('PASS mission dock: eight shared layouts, orbital geometry counts, nine connection-state combinations and percentage boundaries');

const lib=b.pages.get('playbooks/index.html');
assert.equal((lib.match(/data-library-state="pending"/g)||[]).length,data.playbooks.length);
assert.equal((lib.match(/data-tile-phase=/g)||[]).length,data.playbooks.reduce((n,p)=>n+p.phases.length,0));
assert.equal((lib.match(/class="pb-tile-trajectory"/g)||[]).length,data.playbooks.reduce((n,p)=>n+p.phases.length-1,0));
assert(lib.includes('data-library-complete')&&lib.includes('data-library-active'));
const makeNode=()=>({textContent:'',value:0,dataset:{},firstChild:{textContent:''},setAttribute(k,v){this[k]=v}});
const fakeCard=()=>{
 const nodes=Object.fromEntries(['progress','.pb-library-progress','[data-tile-percent]','[data-tile-status]','.pb-primary'].map(k=>[k,makeNode()]));
 const phases=[['a','b'],['c']].map(ids=>{const node=makeNode(),ring=makeNode();node.dataset.tilePhase=JSON.stringify(ids);node.querySelector=()=>ring;node.ring=ring;return node});
 const seg=makeNode();
 return {dataset:{book:'fixture',revision:'1',stepIds:'["a","b","c"]'},nodes,phases,seg,querySelector:k=>nodes[k],querySelectorAll:k=>k==='[data-tile-phase]'?phases:[seg]};
};
const tile=fakeCard(),counts={'[data-library-complete]':makeNode(),'[data-library-active]':makeNode()};
const renderLib=new Function('document','window',browser+'\nreturn pbLibraryProgress;')({addEventListener(){},querySelectorAll:()=>[tile],querySelector:k=>counts[k]},{localStorage:storage});
for(const [done,state,percent,cta,complete,active] of [[[],'pending','0%','Open playbook ',0,0],[['b'],'partial','33%','Resume playbook ',0,1],[['a','b','c'],'complete','100%','Reopen playbook ',1,0],[[],'pending','0%','Open playbook ',0,0]]){
 api.pbWrite(storage,'pwnref-progress-v1:fixture',{revision:1,done});renderLib();
 assert.equal(tile.dataset.libraryState,state);assert.equal(tile.nodes['[data-tile-percent]'].textContent,percent);
 assert.equal(tile.nodes['.pb-primary'].firstChild.textContent,cta);
 assert.equal(counts['[data-library-complete]'].textContent,String(complete));assert.equal(counts['[data-library-active]'].textContent,String(active));
 assert.equal(tile.phases[0].dataset.visualState,done.includes('a')&&done.includes('b')?'complete':done.includes('b')?'partial':'pending');
 assert.equal(tile.seg.dataset.visualState,state);
}
console.log('PASS library mission tiles: all eight layouts, phase geometry, saved progress states and reset');
