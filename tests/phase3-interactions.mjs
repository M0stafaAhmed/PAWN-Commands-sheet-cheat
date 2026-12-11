import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8'),ui=read('site/ui.js'),search=read('site/search.js'),fav=read('site/favorites.js');
let checks=0;const assert=(ok,label)=>{if(!ok)throw Error(label);checks++};
const ev=()=>({events:{},addEventListener(k,fn){(this.events[k]??=[]).push(fn)},fire(k,arg={}){for(const f of this.events[k]||[])f(arg)}});
let doc;const node=(tag="div")=>{const set=new Set(),attrs={};return Object.assign(ev(),{tag,children:[],hidden:false,inert:false,style:{},dataset:{},classList:{toggle(k,v){if(v===undefined)v=!set.has(k);v?set.add(k):set.delete(k);return v},contains:k=>set.has(k),add:k=>set.add(k),remove:k=>set.delete(k)},setAttribute:(k,v)=>attrs[k]=String(v),getAttribute:k=>attrs[k],removeAttribute:k=>delete attrs[k],focus(o){doc.activeElement=this;this.focusOptions=o},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},contains(t){return this===t||this.children.some(n=>n?.contains?.(t))},getClientRects:()=>[1],select(){},click(){this.fire("click",{})}})};
const nodes=Object.fromEntries(["starfield","sidebar","sidebar-content","sidebar-compact","sidebar-pin","fav-panel","overlay","main-content","favorites-toggle","theme-toggle","back-to-top","search","search-clear","global-results","sidebar-search-count","no-results","search-status","source-directory","toast","toast-icon","toast-text","fav-count"].map(id=>[id,node()]));
const header=node(),sidebarToggle=node(),sidebarLink=node("a"),favClose=node("button"),other=node(),sections=[node(),node()],overview=node(),divider=node();
nodes.sidebar.querySelector=()=>sidebarLink;nodes["fav-panel"].querySelector=()=>favClose;nodes["fav-panel"].querySelectorAll=()=>[favClose,other];nodes.sidebar.querySelectorAll=()=>[sidebarLink,other];
const root={dataset:{theme:"dark"}},body=node();body.dataset.root="./";
doc=Object.assign(ev(),{documentElement:root,body,hidden:false,activeElement:sidebarToggle,getElementById:id=>nodes[id]??null,querySelector:s=>({".header":header,".sidebar-toggle":sidebarToggle,"#global-results a":nodes["global-results"].children[1]?.children[0]?.children[0]})[s]??null,querySelectorAll:s=>s===".tool-section"?sections:s===".reference-overview,.cat-divider"?[overview,divider]:s==="#global-results a, #global-results button, #global-results summary"?nodes["global-results"].children[1]?.children.map(n=>n.children[0])||[]:[],createElement:node,dispatchEvent:e=>doc.fire(e.type,e)});
const motion=Object.assign(ev(),{matches:true}),window=Object.assign(ev(),{innerWidth:390,innerHeight:844,scrollY:0,matchMedia:()=>motion,scrollTo:v=>window.lastScroll=v,PWNREF_DATA:{entries:[{id:"PW-nmap",title:"Nmap",href:"tools/nmap.html#nmap",search:"nmap scan"},{id:"R14",title:"Related",href:"sources.html#R14",search:"nmap service"},{id:"x",title:"Unrelated",href:"x.html",search:"other"}],copyValues:{}}});
let calls=0,arcPositions=[],frames=new Map(),frameid=0;nodes.starfield.getContext=()=>({clearRect(){calls=0;arcPositions=[]},beginPath(){},arc(x,y){calls++;arcPositions.push([x,y])},fill(){}});const raf=f=>{frames.set(++frameid,f);return frameid},cancel=i=>frames.delete(i);
const storage=new Map([["pwnref-stars","off"]]),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
let timers=new Map(),timerid=0;const setTimeout=f=>{timers.set(++timerid,f);return timerid},clearTimeout=i=>timers.delete(i);
const api=new Function("window","document","localStorage","requestAnimationFrame","cancelAnimationFrame","Event","setTimeout","clearTimeout","navigator",ui+"\n"+search+"\nreturn {initAppearance,initPanels,openPanel,closeAll,toggleSidebar,initSearch,performSearch,findEntries,searchTextParts};")(window,doc,localStorage,raf,cancel,function Event(type){this.type=type},setTimeout,clearTimeout,{});
assert(calls===320&&frames.size===1,"always animate despite obsolete off preference and reduced motion");const before=JSON.stringify(arcPositions);const [id,cb]=[...frames][0];frames.delete(id);cb();assert(calls===320&&frames.size===1&&JSON.stringify(arcPositions)!==before,"stars move");
// A star near the pointer must be displaced radially beyond its tiny natural drift.
const step=()=>{const [id,cb]=[...frames][0];frames.delete(id);cb()};
const star=arcPositions.findIndex(([x,y])=>x>90&&x<300&&y>90&&y<750);
assert(star>=0,"testable star");const [sx,sy]=arcPositions[star];
window.fire("pointermove",{clientX:sx-20,clientY:sy,pointerType:"mouse"});
step();assert(arcPositions[star][0]-sx>1,"pointer repulsion exceeds natural drift");
doc.fire("mouseleave");
for(let i=0;i<180;i++)step();
assert(Math.abs(arcPositions[star][0]-sx)<12,"spring returns star after pointer leaves");
doc.hidden=true;doc.fire("visibilitychange");assert(calls===320&&frames.size===0,"hidden pause");doc.hidden=false;doc.fire("visibilitychange");assert(frames.size===1,"visible resume");motion.matches=false;motion.fire("change");assert(frames.size===1,"motion preference does not stop stars");motion.matches=true;motion.fire("change");assert(frames.size===1,"stars remain interactive");
api.initAppearance();assert(nodes["back-to-top"].hidden,"top initially hidden");window.scrollY=320;window.fire("scroll");assert(!nodes["back-to-top"].hidden,"show after threshold");nodes["back-to-top"].fire("click");assert(window.lastScroll.top===0&&window.lastScroll.behavior==="instant","reduced top");motion.matches=false;motion.fire("change");nodes["back-to-top"].fire("click");assert(window.lastScroll.behavior==="smooth","smooth top");
nodes["theme-toggle"].fire("click");assert(root.dataset.theme==="light"&&storage.get("pwnref-theme")==="light"&&frames.size===1,"theme storage and animation");nodes["theme-toggle"].fire("click");assert(root.dataset.theme==="dark","restore theme");
api.initPanels();assert(nodes.sidebar.inert&&nodes["fav-panel"].inert&&!header.inert,"closed panels");doc.activeElement=sidebarToggle;api.openPanel("sidebar");assert(nodes.sidebar.classList.contains("open")&&header.inert&&nodes["main-content"].inert&&doc.activeElement===sidebarLink,"open sidebar");api.closeAll();assert(!header.inert&&doc.activeElement===sidebarToggle,"restore focus");doc.activeElement=nodes["favorites-toggle"];api.openPanel("favorites");assert(!nodes["fav-panel"].inert&&nodes.sidebar.inert&&doc.activeElement===favClose,"favorites open");doc.fire("keydown",{key:"Escape",preventDefault(){}});assert(nodes["fav-panel"].inert&&doc.activeElement===nodes["favorites-toggle"],"escape focus");
// Desktop rail stays interactive; pin state persists across resize and repeated initialization.
window.innerWidth=1280;window.fire("resize");assert(!nodes.sidebar.inert&&nodes["sidebar-content"].inert&&!nodes["sidebar-compact"].inert&&nodes["sidebar-pin"].getAttribute("aria-expanded")==="false","desktop collapsed rail");
api.toggleSidebar();assert(root.dataset.sidebarPinned==="true"&&storage.get("pwnref-sidebar-pinned")==="true"&&!nodes["sidebar-content"].inert&&nodes["sidebar-compact"].inert&&!header.inert&&nodes["sidebar-pin"].getAttribute("aria-expanded")==="true","desktop pinned without modal");
window.innerWidth=390;window.fire("resize");assert(nodes.sidebar.inert&&nodes["sidebar-content"].inert&&nodes["sidebar-compact"].inert,"mobile closed regardless of desktop pin");
window.innerWidth=1280;window.fire("resize");assert(!nodes["sidebar-content"].inert,"desktop pin survives resize");
api.toggleSidebar();assert(root.dataset.sidebarPinned==="false"&&storage.get("pwnref-sidebar-pinned")==="false"&&nodes["sidebar-content"].inert&&!nodes["sidebar-compact"].inert,"same button collapses rail");
window.innerWidth=390;window.fire("resize");api.initSearch();nodes.search.value="nmap";api.performSearch("nmap");assert(nodes["global-results"].children[1].children.length===2&&sections.every(s=>s.classList.contains("hidden"))&&overview.hidden&&divider.hidden,"flat search");assert(nodes["global-results"].children[1].children[0].children[0].href==="./tools/nmap.html#nmap","destination");nodes.search.fire("keydown",{key:"ArrowDown",preventDefault(){}});assert(doc.activeElement===doc.querySelector("#global-results a"),"keyboard result focus");nodes["search-clear"].fire("click");assert(nodes["global-results"].hidden&&!overview.hidden&&!divider.hidden&&sections.every(s=>!s.classList.contains("hidden")),"clear restores content");api.performSearch("no match");assert(nodes["no-results"].style.display==="block","empty result");
const favoriteStore=new Map([["pwnref-favs","[]"]]);const fs={getItem:k=>favoriteStore.get(k),setItem:(k,v)=>favoriteStore.set(k,v)};
const button=node(),card={id:"fixture-id",dataset:{cmd:"broken browser representation"},querySelector:()=>({textContent:"fixture"})};button.closest=()=>card;const fd={getElementById:()=>null,querySelectorAll:()=>[button]};const fa=new Function("window","document","localStorage","showToast",fav+"\nreturn {toggleFav,syncFavButtons,get:()=>favorites};")({PWNREF_DATA:{favoriteValues:{"fixture-id":{cmd:"synthetic fixture",desc:"description",label:"fixture"}}}},fd,fs,()=>{});
fa.toggleFav(button);assert(fa.get().length===1&&fa.get()[0].cmd==="synthetic fixture"&&button.getAttribute("aria-pressed")==="true","canonical favorite and pressed state");fa.toggleFav(button);assert(fa.get().length===0&&button.getAttribute("aria-pressed")==="false","favorite removal");
console.log("PASS Phase 3: "+checks+" simulated interaction checks");
/* The compact column must mirror every existing link, including links inside closed groups. */
const compact=node(),content=node(),sourceGroup=node(),phaseGroup=node();
function sourceLink(href,label,target,current){
 const a=node("a");a.setAttribute("href",href);a.textContent=label;if(target)a.dataset.target=target;if(current)a.setAttribute("aria-current",current);return a;
}
const links=[sourceLink("./tools/example.html#example","Example tool","example","location"),sourceLink("./tools/another.html#another","Another tool","another")];
sourceGroup.querySelectorAll=()=>links;
phaseGroup.querySelectorAll=()=>[sourceLink("#phase-review","01 · Review")];
content.querySelectorAll=()=>[sourceGroup,phaseGroup];
const navDoc={getElementById:id=>({"sidebar-content":content,"sidebar-compact":compact})[id],createElement:node,createElementNS:(_,tag)=>node(tag)};
const navApi=new Function("window","document",read("site/navigation.js")+"\nreturn {initCompactNavigation};")({PWNREF_DATA:{navigation:[]}},navDoc);
navApi.initCompactNavigation();
assert(compact.children.length===2&&compact.children.flatMap(x=>x.children).length===3,"all groups mirrored");
const first=compact.children[0].children[0];assert(first.getAttribute("href")===links[0].getAttribute("href")&&first.getAttribute("aria-label")==="Example tool"&&first.getAttribute("title")==="Example tool"&&first.getAttribute("aria-current")==="location"&&first.dataset.target==="example","compact route, accessible label and active state");
assert(compact.children[1].children[0].children[0].children[1].textContent==="1","phase number icon");
navApi.initCompactNavigation();assert(compact.children.flatMap(x=>x.children).length===3,"rebuild idempotent");
console.log("PASS compact navigation: 4 mirror assertions");
const mixed='Alpha (beta) [x] $5 &lt;\nALPHA';
for(const q of ['alpha','(beta) [x]','$5','&lt;','missing','[','']){
 const parts=api.searchTextParts(mixed,q);
 assert(parts.map(p=>p.text).join('')===mixed,'highlight preserves text '+q);
}
assert(api.searchTextParts(mixed,'alpha').filter(p=>p.match).length===2,'case-insensitive matches');
assert(api.searchTextParts(mixed,'[x]').filter(p=>p.match).length===1,'literal punctuation');
console.log('PASS search highlighting: literal matching and unchanged text');
assert(first.dataset.icon==='book'&&compact.children[1].children[0].dataset.icon==='phase','visual glyph metadata preserves route and phase identity');
console.log('PASS navigation HUD metadata');



async function testCelestialLifecycle(){
 const source=ui.slice(ui.indexOf('const THEME_MOTION='),ui.indexOf('function initAppearance()'));
 const attrs={},events={},control={setAttribute(k,v){attrs[k]=v},removeAttribute(k){delete attrs[k]},addEventListener(k,v){events[k]=v},matches(){return false}};
 let calls=[],applies=[],fail=false,reduced=false,layer=null,clock=0,skips=0;
 const animate=(frames,opts)=>{calls.push({frames,opts});return{finished:Promise.resolve(),cancel(){}}};
 const root={dataset:{theme:'dark'},animate};
 const win={innerWidth:390,innerHeight:844,CSS:{supports:()=>true}};
 const doc={hidden:false,body:{append(n){layer=n}},createElementNS(){return{innerHTML:'',setAttribute(){},animate,remove(){layer=null}}},startViewTransition(fn){fn();return{ready:fail?Promise.reject(Error('snapshot failed')):Promise.resolve(),finished:Promise.resolve(),skipTransition(){skips++}}}};
 const raf=fn=>{Promise.resolve().then(()=>fn(clock+=200));return clock+1};
 const factory=new Function('window','document','requestAnimationFrame','cancelAnimationFrame','setTimeout','clearTimeout',source+'\nreturn createThemeSwitcher;')(win,doc,raf,()=>{},()=>1,()=>{});
 const choose=factory(root,control,target=>{root.dataset.theme=target;applies.push(target)},()=>reduced);
 events.pointerenter({pointerType:'mouse'});assert(layer&&layer.innerHTML.includes('#ded8e8')&&root.dataset.theme==='dark','light preview does not change theme');
 events.pointerleave();assert(layer===null,'leave clears preview');
 events.pointerenter({pointerType:'mouse'});const first=choose('light');assert(await choose('dark')===false,'busy guard');await first;
 assert(root.dataset.theme==='light'&&applies.length===1&&calls[0].opts.pseudoElement==='::view-transition-new(root)'&&!attrs['aria-busy']&&layer===null,'Fieldbook native lifecycle');
 events.pointerenter({pointerType:'mouse'});assert(layer&&layer.innerHTML.includes('#0b0618'),'dark curtain preview');events.pointerleave();
 fail=true;await choose('dark');assert(root.dataset.theme==='dark'&&skips===1&&layer===null&&!attrs['aria-busy'],'snapshot failure replays visible cover');
 reduced=true;events.pointerenter({pointerType:'mouse'});assert(layer!==null,'reduced motion static preview');await choose('light');assert(root.dataset.theme==='light'&&layer===null,'reduced motion direct switch');
 reduced=false;events.pointerleave();delete doc.startViewTransition;await choose('dark');assert(root.dataset.theme==='dark'&&layer===null&&!attrs['aria-busy'],'unsupported snapshot uses SVG cover and cleanup');
 console.log('PASS celestial theme lifecycle: hover previews, native snapshot, busy guard, animated failure recovery, reduced motion and fallback');
}
await testCelestialLifecycle();
