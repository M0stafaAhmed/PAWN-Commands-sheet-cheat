import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assemble} from '../site/model.mjs';
const read=p=>readFileSync(p,'utf8'),b=assemble(read);
assert.equal(Object.keys(b.favoriteValues).length,140);
for(const f of b.favorites)assert.deepEqual(b.favoriteValues[f.cardId],{cmd:f.cmd,desc:f.desc,label:f.label});
const root=b.pages.get('index.html');
assert(root.includes('495</strong> indexed records'));
assert.equal((root.match(/class="catalog-group"/g)||[]).length,b.manifest.sections.reduce((a,s)=>a.add(s.category),new Set()).size);
for(const [path,html] of b.pages)if(path.endsWith('.html'))for(const id of ['starfield','theme-toggle','search-clear','back-to-top','main-content'])assert(html.includes('id="'+id+'"'),path+': '+id);
assert.equal((root.match(/aria-label="Copy command"/g)||[]).length,141);
assert.equal((root.match(/aria-pressed="false"/g)||[]).length,140);
assert(read('site/ui.js').includes('const STAR_COUNT = 320'));
assert(read('site/ui.js').includes('REPEL_RADIUS = 120'));
assert(read('site/ui.js').includes('prefers-reduced-motion'));
for(const script of ['navigation','search','favorites','ui'])new Function(read('site/'+script+'.js'));
console.log('PASS Phase 3: 36 shared shells, catalog, 141 copy controls, 140 favorite controls, preserved starfield, script syntax');

const css=read('styles.css'),phase=css.slice(css.indexOf('/* Phase 3'));
const tokenSets=[...phase.matchAll(/:root(?:\[data-theme=light\])?\{([^}]+)\}/g)].slice(0,2).map(m=>Object.fromEntries([...m[1].matchAll(/--([\w-]+):(#(?:[0-9a-f]{6}))(?:;|$)/gi)].map(x=>[x[1],x[2]])));
function luminance(hex){const c=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const contrast=(a,b)=>{let l=[luminance(a),luminance(b)].sort((x,y)=>y-x);return (l[0]+.05)/(l[1]+.05)};
let pairs=0,min=Infinity;
for(const t of tokenSets){
 for(const [fg,bg] of [...['text','text-muted','text-dim','accent-bright','accent'].flatMap(k=>['bg','bg2','bg3'].map(v=>[k,v])),...['code','flag','value','string','command'].map(k=>[k,'code-bg']),...['success','warning','danger','info'].map(k=>[k,'bg2']),['ink','accent']]){
  assert(t[fg]&&t[bg],fg+'/'+bg);const ratio=contrast(t[fg],t[bg]);assert(ratio>=4.5,fg+'/'+bg+' '+ratio.toFixed(2));pairs++;min=Math.min(min,ratio)
 }
}
console.log('PASS Phase 3: '+pairs+' token contrast pairs, minimum '+min.toFixed(2)+':1');
