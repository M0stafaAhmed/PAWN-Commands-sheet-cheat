import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assemble} from '../site/model.mjs';
import {extendPlaybooks,validatePlaybooks} from '../site/playbooks.mjs';
const read=p=>readFileSync(p,'utf8'),b=assemble(read),data=JSON.parse(read('data/playbooks.json'));
const original=new Map(b.pages),copy=JSON.stringify(b.copyValues),fav=JSON.stringify(b.favoriteValues),cards=JSON.stringify(b.cardHtml);
const originalCopy=JSON.parse(copy),originalFav=JSON.parse(fav),originalCards=JSON.parse(cards),crtpData=JSON.parse(read('data/crtp/cards.json'));
assert.equal(data.playbooks.length,8);assert(data.playbooks.every(p=>p.phases.flatMap(f=>f.steps).length>=15));
extendPlaybooks(b,read);validatePlaybooks(data,b);
const contextPageCount=data.playbooks.reduce((n,p)=>n+(p.contextPages?.length||0),0);assert.equal(b.pages.size,original.size+1+data.playbooks.length+contextPageCount+1);
for(const [id,value] of Object.entries(originalCopy))assert.equal(b.copyValues[id],value,'original copy '+id);
for(const [id,value] of Object.entries(originalFav))assert.deepEqual(b.favoriteValues[id],value,'original favorite '+id);
for(const [id,value] of Object.entries(originalCards))assert.equal(b.cardHtml[id],value,'original card '+id);
assert.equal(Object.keys(b.copyValues).length,Object.keys(originalCopy).length+crtpData.cards.length);
assert.equal(Object.keys(b.favoriteValues).length,Object.keys(originalFav).length+crtpData.cards.length);
assert.equal(Object.keys(b.cardHtml).length,Object.keys(originalCards).length+crtpData.cards.length);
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
assert(crtp&&crtp.revision===2&&crtp.phases.flatMap(f=>f.steps).length===20&&crtp.contextPages?.length===2);
assert.equal(crtpData.cards.length,26);assert.equal(crtpData.cards.filter(c=>c.context==='report').length,20);assert.equal(crtpData.cards.filter(c=>c.context==='environment').length,6);
const reportPage=b.pages.get('playbooks/crtp-active-directory-lab-report.html'),environmentPage=b.pages.get('playbooks/crtp-active-directory-lab-environment.html'),referencePage=b.pages.get('tools/crtp-active-directory-lab.html');
assert(!reportPage?.includes('NATIVE PWNREF CARDS')&&!environmentPage?.includes('NATIVE PWNREF CARDS'),'no integration-status labels in CRTP content');
assert.equal((reportPage.match(/class="cmd-card crtp-native-card/g)||[]).length,20);
assert.equal((environmentPage.match(/class="cmd-card crtp-native-card/g)||[]).length,6);
assert.equal((referencePage.match(/class="cmd-card crtp-native-card/g)||[]).length,26);
assert(referencePage.includes('data-mode="reference"')&&referencePage.includes('dollarcorp.moneycorp.local — Full Attack Report'));
const reportSource=read('data/crtp/04-crtp-detailed-report.html'),environmentSource=read('data/crtp/05-infra-and-accounts.html');
assert(reportPage.includes('viewBox="0 0 1040 150"')&&reportPage.includes('studentuser')&&reportPage.includes('DCSync')&&reportPage.includes('cross-forest'),'report attack-path SVG restored');
assert(referencePage.includes('viewBox="0 0 1040 150"'),'reference attack-path SVG restored');
assert(environmentPage.includes('viewBox="0 0 1000 690"')&&environmentPage.includes('parent-child trust (two-way)')&&environmentPage.includes('forest trust (two-way)'),'forest topology SVG restored');
assert(environmentPage.includes('<table>')&&environmentPage.includes('Role / why it matters')&&environmentPage.includes('Privileged group membership'),'environment tables restored');
assert(reportSource.includes('viewBox="0 0 1040 150"')&&environmentSource.includes('viewBox="0 0 1000 690"'),'visuals originate in preserved sources');
for(const card of crtpData.cards){
 const html=b.cardHtml[card.id];assert(html,card.id+' registered');
 assert.equal(b.copyValues[card.id],card.code,card.id+' copy value');
 assert.deepEqual(b.favoriteValues[card.id],{cmd:card.code,desc:card.description,label:card.label,cardId:card.id},card.id+' favorite');
 assert(html.includes('data-card-id="'+card.id+'"')&&html.includes('onclick="toggleFav(this)"')&&html.includes('onclick="copyCard(this)"'),card.id+' native actions');
 assert(html.includes('phase5-details')&&html.includes('Technical details')&&html.includes('Prerequisites')&&html.includes('Expected output')&&html.includes('Error handling')&&html.includes('Alternatives'),card.id+' technical details');
 assert(html.includes('crtp-visual crtp-visual-walkthrough'),card.id+' visual explanation');
 const page=card.context==='report'?reportPage:environmentPage;assert(page.includes('id="'+card.id+'"'),card.id+' context placement');
}
assert(b.cardHtml['CRTP-01'].includes('Expected result (this lab)')&&b.cardHtml['CRTP-01'].includes('class="out"'),'report expected-output panel retained');
assert(b.cardHtml['CRTP-05'].includes('Enumeration — 1)')&&b.cardHtml['CRTP-05'].includes('Exploitation — 6)'),'multi-stage attack explanation retained');
assert(b.cardHtml['CRTP-ENV-01'].includes('viewBox="0 0 1000 690"')&&b.cardHtml['CRTP-ENV-02'].includes('Role / why it matters'),'environment visuals live inside native cards');
for(const step of crtp.phases.flatMap(f=>f.steps))assert(/^CRTP-/.test(step.refs[0].cardId)&&/^CANON-crtp-/.test(step.refs[0].canonicalId),step.id+' native CRTP reference');
const catalogRaw=b.pages.get('assets/catalog.js').trim(),catalog=JSON.parse(catalogRaw.slice('window.PWNREF_DATA='.length,-1));
assert(crtpData.cards.every(c=>catalog.entries.some(e=>e.id===c.id)&&catalog.copyValues[c.id]===c.code&&catalog.cardHtml[c.id]),'CRTP global search/copy registration');
assert(catalog.navigation.find(x=>x.label==='Active Directory')?.items.some(x=>x.id==='crtp-active-directory-lab'),'CRTP reference navigation');
assert(read('data/crtp/04-crtp-detailed-report.html').includes('Golden / Silver / Diamond')&&read('data/crtp/05-infra-and-accounts.html').includes('All accounts &amp; passwords'),'raw owner sources remain preserved');
console.log('PASS CRTP native integration: 26 source-backed cards, restored SVG/table/callout visuals, Copy/Star metadata, Technical details, global search/navigation, 20-step playbook mapping and preserved raw sources');
console.log('PASS Phase 6: 8 playbooks plus native CRTP reference/context pages, canonical reference integrity, unchanged pre-existing PwnRef cards and advisory navigation');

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
