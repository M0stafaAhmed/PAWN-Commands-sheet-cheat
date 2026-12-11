import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assemble} from '../site/model.mjs';
const read=p=>readFileSync(p,'utf8'),b=assemble(read);
assert.equal(Object.keys(b.favoriteValues).length,387);
for(const f of b.favorites)assert.deepEqual(b.favoriteValues[f.cardId],{cmd:f.cmd,desc:f.desc,label:f.label});
const root=b.pages.get('index.html');
assert(root.includes(b.entries.length+'</strong> indexed records'));
assert.equal((root.match(/class="catalog-group"/g)||[]).length,new Set([...b.manifest.sections.map(s=>s.category),...Object.values(b.placement.additionalPages).map(x=>x[1])]).size);
for(const [path,html] of b.pages)if(path.endsWith('.html'))for(const id of ['starfield','theme-toggle','search-clear','back-to-top','main-content'])assert(html.includes('id="'+id+'"'),path+': '+id);
assert.equal((root.match(/class="cmd-card"/g)||[]).length,0);
assert.equal((root.match(/class="tool-section"/g)||[]).length,0);
assert.equal((root.match(/data-legacy-route href=/g)||[]).length,175);
const toolPages=[...b.pages].filter(([p])=>p.startsWith('tools/')).map(([,html])=>html);
assert.equal(toolPages.length,34+Object.keys(b.placement.additionalPages).length);
for(const html of toolPages){assert.equal((html.match(/<section class="tool-section"/g)||[]).length,1);assert(html.includes('class="tool-breadcrumb"'));}
assert.equal(Object.keys(b.copyValues).length,388);
assert.equal(Object.keys(b.favoriteValues).length,387);
assert.equal((b.pages.get('sources.html').match(/data-legacy-source/g)||[]).length,320+457);
assert(read('site/ui.js').includes('const STAR_COUNT = 320'));
assert(read('site/ui.js').includes('REPEL_RADIUS = 120'));
assert(read('site/ui.js').includes('prefers-reduced-motion'));
for(const script of ['navigation','search','favorites','ui'])new Function(read('site/'+script+'.js'));
console.log('PASS Phase 3: original layout, legacy anchors, unified page shells and controls, preserved starfield, script syntax');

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

const ui=read('site/ui.js'),fragment=ui.slice(ui.indexOf('function followReferenceFragment()'),ui.indexOf('function initAppearance()'));
let dest=null,scrolls=0,group={open:false},target={hasAttribute:k=>k==='data-legacy-route',getAttribute:()=> './tools/nmap.html#PW-nmap-02'};
const win={location:{hash:'#PW-nmap-02',replace:v=>dest=v}},doc={getElementById:id=>target};
const follow=new Function('window','document',fragment+'\nreturn followReferenceFragment;')(win,doc);
follow();assert.equal(dest,'./tools/nmap.html#PW-nmap-02');
dest=null;target={hasAttribute:k=>k==='data-legacy-route',getAttribute:()=> 'https://example.test/'};follow();assert.equal(dest,null);
target={hasAttribute:()=>false,closest:()=>group,scrollIntoView:()=>scrolls++};win.location.hash='#R14.E01';follow();assert(group.open);assert.equal(scrolls,1);
win.location.hash='#%invalid';follow();assert.equal(scrolls,1);
console.log('PASS: legacy bookmark forwarding, rejected external forwarding, source group reveal and malformed hash handling');

for(const [path,html] of b.pages)if(path.endsWith('.html'))assert(!html.includes('id="stars-toggle"'),path+': obsolete control');
assert(!read('site/ui.js').includes('pwnref-stars'));
console.log('PASS: no animation preference or control');
const iconKeys=new Function('window',read('site/navigation.js')+'\nreturn SIDEBAR_ICON_KEYS;')({PWNREF_DATA:{navigation:[]}});
const icons=new Function('window',read('site/navigation.js')+'\nreturn SIDEBAR_ICON_PATHS;')({PWNREF_DATA:{navigation:[]}});
const navIds=[...b.manifest.sections.map(s=>s.anchor),...Object.keys(b.placement.additionalPages)];
assert.equal(navIds.length,55);for(const id of navIds)assert(icons[iconKeys[id]],id+' navigation icon');
for(const [path,html] of b.pages)if(path.endsWith('.html'))assert(html.includes('id="sidebar-compact"'),path+' compact column');
console.log('PASS navigation icon coverage: '+navIds.length+' reference destinations');
const hud=read('site/layout.html');
assert.equal((hud.match(/class="rail-control"/g)||[]).length,3);
assert(hud.includes('M3 8V4h18v16H3v-4')&&hud.includes('M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10M3 15v5M21 15v5')&&hud.includes('M4 6h16v14H4z'));
assert.equal(new Set(['external-recon','web-application','active-directory','cloud-infrastructure','api-testing','host-network','bug-bounty-web'].map(id=>icons[iconKeys[id]])).size,7);
assert(css.includes('mask-image:radial-gradient(ellipse at center,#000 18%,transparent 72%)'));
assert.equal((hud.match(/id="rail-reference-home"/g)||[]).length,1);
assert(hud.includes('id="rail-reference-home" href="{{ROOT}}index.html" aria-label="Reference home" title="Reference home"'));
assert(css.includes('body[data-mode=reference] .sidebar-content > .sidebar-home{display:none}'));
assert(hud.includes('<a class="sidebar-home" href="{{ROOT}}index.html">⌂ Reference home</a>'));
for(const [path,html] of b.pages)if(path.endsWith('.html')){
 const home=html.match(/id="rail-reference-home" href="([^"]+)"/);
 assert(home,path+': persistent master Home');
 const resolved=new URL(home[1],new URL(path,'https://example.test/'));
 assert.equal(resolved.pathname,'/index.html',path+': correct global Home destination');
}
console.log('PASS navigation HUD: master Home, root/nested destination parity, reference-only duplicate suppression and existing glyphs');


const themeSource=ui.slice(ui.indexOf('const THEME_MOTION='),ui.indexOf('function initAppearance()'));
const geometry=new Function(themeSource+'\nreturn {themeStars,themeClip,themeKeyframes,THEME_MOTION};')();
for(const [w,h] of [[320,720],[390,844],[1440,900],[2560,1080]]){
 const stars=geometry.themeStars(w,h);assert.equal(stars.length,15);assert.equal(new Set(stars.map(s=>s.x+','+s.y)).size,15);
 assert(stars.every(s=>s.x>0&&s.x<w&&s.y>0&&s.y<h));
 for(let y=0;y<=h;y+=h/20)for(let x=0;x<=w;x+=w/20)assert(stars.some(s=>Math.hypot(s.x-x,s.y-y)<=.30*s.radius));
 for(const target of ['light','dark']){
  const frames=geometry.themeKeyframes(target,w,h);assert.equal(frames.length,37);assert.equal(frames[0].offset,0);assert.equal(frames.at(-1).offset,1);assert.notEqual(frames[0].clipPath,frames.at(-1).clipPath);
  assert(frames.every(f=>f.clipPath.startsWith('path("')&&!/NaN|Infinity/.test(f.clipPath)));
  const topology=s=>s.match(/[MLHQCVZ]/g).join('');assert(frames.every(f=>topology(f.clipPath)===topology(frames[0].clipPath)));
  if(target==='light')assert.equal((frames[18].clipPath.match(/ Q/g)||[]).length,92);else assert.equal((frames[18].clipPath.match(/ C/g)||[]).length,8);
 }
}
assert.equal(geometry.THEME_MOTION.light,1800);assert.equal(geometry.THEME_MOTION.dark,1600);
assert(css.includes('.theme-celestial-preview{z-index:0}')&&css.includes('.theme-celestial-trace{z-index:110}')&&!css.includes('::view-transition-new(root)'));assert(luminance(tokenSets[1].bg)<luminance('#f5f1f9'));
console.log('PASS celestial themes: native clip-path keyframe topology, four viewport coverage checks, muted palette');
const previewGeometry=new Function(themeSource+'\nreturn {themePreviewSvg,themeClip,themeStars};')();
for(const target of ['light','dark'])for(const [w,h] of [[390,844],[1440,900]]){
 assert(previewGeometry.themePreviewSvg(target,w,h,0).includes(previewGeometry.themeClip(target,w,h,0).slice(6,-2)));
 assert.notEqual(previewGeometry.themeClip(target,w,h,0),previewGeometry.themeClip(target,w,h,1));
}
assert(previewGeometry.themeStars(1440,900).every(s=>s.preview>0&&s.preview<s.radius*.1));
console.log('PASS celestial hover geometry and shared SVG frame geometry');
for(const target of ['light','dark'])for(const [w,h] of [[390,844],[1440,900]]){
 const early=previewGeometry.themePreviewSvg(target,w,h,-1),mid=previewGeometry.themePreviewSvg(target,w,h,-.5),hover=previewGeometry.themePreviewSvg(target,w,h,0);
 assert.notEqual(early,mid);assert.notEqual(mid,hover);
}
console.log('PASS animated hover geometry: both directions, two viewport sizes');
const immersion=new Function(themeSource+'\nreturn {themePreviewSvg,themeTraceSvg,THEME_HANDOFF};')();
assert(immersion.THEME_HANDOFF>0&&immersion.THEME_HANDOFF<1);
for(const target of ['light','dark'])for(const p of [-1,-.5,0,.25,.5,.74,1]){
 const back=immersion.themePreviewSvg(target,1440,900,p),front=immersion.themeTraceSvg(target,1440,900,p);
 assert(Number(back.match(/fill-opacity="([^"]+)"/)[1])<=.22);
 assert(front.includes('fill="none"')&&Number(front.match(/stroke-opacity="([^"]+)"/)[1])<=.16);
 assert(!back.includes('<rect')&&!front.includes('<rect'));
 assert.equal(back.match(/d="([^"]+)"/)[1],front.match(/d="([^"]+)"/)[1]);
}
assert(css.includes('.layout{display:flex;padding-top:var(--header-h);min-height:100vh;position:relative;z-index:1}'));
assert(css.includes('.theme-celestial-preview,.theme-celestial-trace{position:fixed;inset:0;width:100%;height:100%;pointer-events:none'));
console.log('PASS celestial immersion: background stacking, translucent fills, stroke-only trace and identical geometry');
for(const target of ['light','dark'])for(const p of [-.5,0,.5,.74,1]){
 const back=immersion.themePreviewSvg(target,1440,900,p),front=immersion.themeTraceSvg(target,1440,900,p);
 assert(back.includes('fill="'+(target==='light'?'#e2d1ff':'#24103e')+'"'));
 assert(back.includes('stroke="'+(target==='light'?'#eadcff':'#a77ae9')+'"'));
 assert(front.includes('stroke="'+(target==='light'?'#eadcff':'#a77ae9')+'"'));
 assert(back.includes('fill-opacity="0.22"')&&front.includes('stroke-opacity=".16"'));
}
console.log('PASS celestial color tuning: brighter stars, deeper purple curtain, existing opacity ceiling');
