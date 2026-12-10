import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assemble} from '../site/model.mjs';
const read=p=>readFileSync(p,'utf8'), b=assemble(read), j=b.integration;
const fields=['prerequisites','expected_output','error_handling','alternatives','warning_flag'];
const keys=[...fields,'enrichment_status','enrichment_sources','enrichment_reviewed_on'];
const cards=j.canonicalEntries.flatMap(c=>c.variants).filter(v=>['card','child'].includes(v.kind));
assert.equal(cards.length,388);
assert.equal(new Set(cards.map(v=>v.id)).size,388);
assert(j.phase5);
const reviewed=cards.filter(v=>v.enrichment_status==='reviewed');
const warningOnly=cards.filter(v=>v.enrichment_status==='warning_only');
assert.equal(reviewed.length,j.phase5.reviewed_cards);
assert.equal(warningOnly.length,j.phase5.warning_only_cards);
const flags=read('docs/phase5-flags.md');
for(const v of reviewed)assert(fields.every(k=>Object.hasOwn(v,k)),v.id);
for(const v of cards){
 const html=b.cardHtml[v.id];
 assert.equal(html.includes('class="cmd-desc phase5-enrichment"'),Boolean(v.enrichment_status),v.id);
 if(v.enrichment_status){
  assert(!/phase5-review-label|phase5-scope|phase5-evidence|phase5-sources|data-review=/.test(html),v.id+' no review chrome');
  if(v.enrichment_status!=='warning_only')assert(html.includes('<details class="phase5-details"><summary>'),v.id+' native collapsed details');
  if(v.enrichment_status!=='warning_only')assert.equal((html.match(/class="phase5-field"/g)||[]).length,4,v.id+' four fields');
  if(v.warning_flag&&v.enrichment_status!=='warning_only')assert(html.indexOf('class="phase5-warning"')<html.indexOf('<details class="phase5-details">'),v.id+' warning visible when closed');
 }
 if(v.warning_flag){assert(html.includes('⚠️ Deprecation Note:'),v.id);assert(flags.includes('| '+v.id+' |'),v.id);}
 if(v.enrichment_status)assert(b.pages.get(b.entries.find(e=>e.id===v.id).href.split('#')[0]).includes(html),v.id);
}
const mutate=(fn)=>{const copy=structuredClone(j);fn(copy);return p=>p==='data/catalog.json'?JSON.stringify(copy):read(p);};
assert.throws(()=>assemble(mutate(c=>{c.phase5.status='complete';c.phase5.reviewed_cards--; })),/Phase 5 completeness/);
assert.throws(()=>assemble(mutate(c=>{c.canonicalEntries.flatMap(c=>c.variants).find(v=>v.enrichment_status==='reviewed').expected_output='';})),/Phase 5 fields/);
assert.throws(()=>assemble(mutate(c=>{c.canonicalEntries.flatMap(c=>c.variants).find(v=>v.enrichment_status==='reviewed').enrichment_sources=['javascript:bad'];})),/Phase 5 evidence/);
const clean=structuredClone(j);delete clean.phase5;for(const v of clean.canonicalEntries.flatMap(c=>c.variants))for(const k of keys)delete v[k];
const original=assemble(p=>p==='data/catalog.json'?JSON.stringify(clean):read(p));
for(const key of ['copyValues','favoriteValues','favorites','entries','migration','manifest','codex'])assert.deepEqual(b[key],original[key],key);
for(const [id,html] of Object.entries(b.cardHtml)){
 const previous=original.cardHtml[id];const index=previous.lastIndexOf('</div>');
 assert(html.startsWith(previous.slice(0,index))&&html.endsWith(previous.slice(index)),id);
}
if(process.argv.includes('--complete'))assert.equal(reviewed.length,cards.length,'Phase 5 final gate: every card must be reviewed');
console.log('PASS Phase 5 draft:',reviewed.length+'/'+cards.length+' reviewed, '+warningOnly.length+' warning-only; preserved original values; strict completion gate available.');
