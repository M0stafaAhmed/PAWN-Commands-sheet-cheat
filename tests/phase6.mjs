import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assemble} from '../site/model.mjs';
import {extendPlaybooks,validatePlaybooks,preparePlaybooks} from '../site/playbooks.mjs';
const read=p=>readFileSync(p,'utf8'),b=assemble(read),raw=JSON.parse(read('data/playbooks.json')),rawSnapshot=JSON.stringify(raw),data=preparePlaybooks(raw,b);
assert.equal(JSON.stringify(raw),rawSnapshot,'source data remains unchanged');
const original=new Map(b.pages),copy=JSON.stringify(b.copyValues),fav=JSON.stringify(b.favoriteValues),cards=JSON.stringify(b.cardHtml);
assert.equal(data.playbooks.length,7);assert(data.playbooks.every(p=>p.phases.flatMap(f=>f.steps).length>=15));
validatePlaybooks(data,b);extendPlaybooks(b,read);
assert.equal(b.pages.size,original.size+1+data.playbooks.length);
assert.equal(JSON.stringify(b.copyValues),copy);assert.equal(JSON.stringify(b.favoriteValues),fav);assert.equal(JSON.stringify(b.cardHtml),cards);
for(const [path,html] of original)if(path.endsWith('.html')){
 const next=b.pages.get(path);assert(next.includes('data-mode="reference"'));assert(next.includes('data-mode-link="playbooks"'));assert(next.includes('data-mode-link="reference"'));
 assert.equal(next.replace(' data-mode="reference"','').replace(/<nav class="pb-mode-switch"[^]*?<\/nav>\n  /,'').replace(/<script src="[^"]*assets\/playbooks\.js"><\/script>\n/,''),html,path);
}
assert(b.pages.get('playbooks/index.html').includes('Choose your workflow'));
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
// Malformed strings are deliberately not resolved into cards. Strict validation remains strict.
const malformed=structuredClone(data),probe=malformed.playbooks[0].phases[0].steps[0];
const validCount=probe.refs.length;probe.refs.push('UNRESOLVED_TEST_FIXTURE');
assert.throws(()=>validatePlaybooks(malformed,b),/Broken playbook reference/);
const projected=preparePlaybooks(malformed,b);
assert.equal(projected.playbooks[0].phases[0].steps[0].refs.length,validCount);
assert.equal(probe.refs.length,validCount+1);
const badProjected=structuredClone(malformed);
badProjected.playbooks[0].phases[0].steps[0].refs[0].canonicalId='invalid';
assert.throws(()=>preparePlaybooks(badProjected,b),/Broken playbook reference/);
for(const p of raw.playbooks){
 const html=b.pages.get('playbooks/'+p.id+'.html');
 const accepted=data.playbooks.find(x=>x.id===p.id);
 const expected=accepted.phases.flatMap(f=>f.steps).flatMap(s=>s.refs);
 assert.equal((html.match(/class="pb-ref" data-card=/g)||[]).length,expected.length,'only validated reference buttons render');
 for(const f of p.phases)for(const s of f.steps){
  if(s.refs.some(r=>typeof r==='string')){
   const rendered=accepted.phases.find(x=>x.id===f.id).steps.find(x=>x.id===s.id);
   assert((rendered.coverageGap||'').includes('unavailable in the Inspector')||(rendered.coverageNote||'').includes('unavailable in the Inspector'));
   assert.deepEqual(rendered.refs,s.refs.filter(r=>typeof r!=='string'));
  }
 }
}
assert.equal(JSON.stringify(raw),rawSnapshot);
const uncovered=structuredClone(data);uncovered.playbooks[0].phases[0].steps[0].refs=[];assert.throws(()=>validatePlaybooks(uncovered,b),/Missing depth or coverage/);
const duplicate=structuredClone(data);duplicate.playbooks[0].phases[0].steps.push(duplicate.playbooks[0].phases[0].steps[0]);assert.throws(()=>validatePlaybooks(duplicate,b),/Invalid step/);
const browser=read('site/playbooks.js');const api=new Function('document',browser+'\nreturn {pbRead,pbWrite,pbNormalize,pbRequiredProgress};')({addEventListener(){}});
const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
assert(api.pbWrite(storage,'book',{revision:1,done:['a','a','b','missing']}));assert.deepEqual(api.pbNormalize(api.pbRead(storage,'book'),1,['a','b']),['a','b']);
assert.deepEqual(api.pbNormalize(api.pbRead(storage,'book'),2,['a','b']),[]);assert.deepEqual(api.pbNormalize({revision:1,done:'bad'},1,['a']),[]);assert.equal(api.pbRequiredProgress(['a','optional'],['a','b']),1);
assert.equal(api.pbWrite(null,'book',{}),false);assert.equal(api.pbRead(null,'book'),null);
assert(browser.includes('panel.showModal()')&&browser.includes('panel.show()')&&browser.includes('preventScroll:true'));
console.log('PASS Phase 6: 7 playbooks, 8 additive pages, depth and coverage disclosure, canonical reference integrity, unchanged original reference content, progress-state oracles, advisory navigation');

// Route restoration must accept every registered playbook and reject an unknown route.
const route=new Function('document','window','location',browser+'\nreturn pbRoute;')({addEventListener(){},body:{dataset:{root:'../'}}},{PWNREF_DATA:{entries:[]}},new URL('https://example.test/playbooks/index.html'));
for(const p of data.playbooks)assert(route('playbooks','playbooks/'+p.id+'.html'));
assert.equal(route('playbooks','playbooks/unknown.html'),null);
