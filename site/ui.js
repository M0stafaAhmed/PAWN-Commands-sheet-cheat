/* PwnRef — app.js */

/* ============================================================
   STARFIELD
   ============================================================ */
(function initStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');if(!ctx)return;
  let frame=0;

  let W, H, stars = [], mouse = { x: -9999, y: -9999 };
  const STAR_COUNT = 320;
  const REPEL_RADIUS = 120;
  const REPEL_STRENGTH = 3.5;
  const RETURN_SPEED = 0.035;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    const scale=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(W*scale);
    canvas.height=Math.round(H*scale);
    ctx.setTransform?.(scale,0,0,scale,0,0);
  }

  function randBetween(a, b) { return a + Math.random() * (b - a); }

  function initStars() {
    stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      stars.push({
        ox: x, oy: y,
        x: x, y: y,
        vx: 0, vy: 0,
        r: randBetween(0.4, 1.8),
        alpha: randBetween(0.2, 1),
        alphaDelta: randBetween(0.002, 0.008) * (Math.random() < 0.5 ? 1 : -1),
        drift: { x: randBetween(-0.04, 0.04), y: randBetween(-0.015, 0.015) }
      });
    }
  }

  function draw() {
    frame=0;
    ctx.clearRect(0, 0, W, H);
    const still=document.hidden;

    stars.forEach(s => {
      if(!still){
      // Drift origin slowly
      s.ox += s.drift.x;
      s.oy += s.drift.y;
      if (s.ox < 0) s.ox = W;
      if (s.ox > W) s.ox = 0;
      if (s.oy < 0) s.oy = H;
      if (s.oy > H) s.oy = 0;

      // Twinkle
      s.alpha += s.alphaDelta;
      if (s.alpha > 1 || s.alpha < 0.1) s.alphaDelta *= -1;
      s.alpha = Math.max(0.1, Math.min(1, s.alpha));

      // Repulsion
      const dx = s.x - mouse.x;
      const dy = s.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0 && dist < REPEL_RADIUS) {
        const force = (1 - dist / REPEL_RADIUS) * REPEL_STRENGTH;
        s.vx += (dx / dist) * force;
        s.vy += (dy / dist) * force;
      }

      // Return to origin + dampen
      s.vx += (s.ox - s.x) * RETURN_SPEED;
      s.vy += (s.oy - s.y) * RETURN_SPEED;
      s.vx *= 0.82;
      s.vy *= 0.82;
      s.x += s.vx;
      s.y += s.vy;

      }
      // Draw
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = document.documentElement.dataset.theme==='light'?`rgba(100,65,170,${s.alpha*.55})`:`rgba(${lerp(180,200,s.alpha)},${lerp(160,180,s.alpha)},255,${s.alpha})`;
      ctx.fill();
    });

    if(!still)frame=requestAnimationFrame(draw);
  }

  function lerp(a, b, t) { return Math.round(a + (b - a) * t); }

  function refresh(){if(frame)cancelAnimationFrame(frame);frame=0;draw()}
  window.addEventListener('resize',()=>{resize();initStars();refresh()});
  document.addEventListener('visibilitychange',refresh);
  document.addEventListener('pwnref-theme-change',refresh);
  function move(e){if(e.pointerType==='touch')return;mouse.x=e.clientX;mouse.y=e.clientY}
  function clear(){mouse.x=-9999;mouse.y=-9999}
  // Listen at the viewport, not the non-interactive decorative canvas.
  window.addEventListener('pointermove',move,{capture:true,passive:true});
  window.addEventListener('mousemove',move,{capture:true,passive:true});
  document.addEventListener('mouseleave',clear);
  window.addEventListener('blur',clear);
  resize();
  initStars();
  draw();
})();


/* ============================================================
   COPY COMMAND
   ============================================================ */
function copyCard(btn) {
  const card=btn.closest('.cmd-card');
  const id=card?.dataset?.cardId||card?.id;
  const value=window.PWNREF_DATA.copyValues[id];
  if(typeof value!=='string'){showToast('⚠','Command unavailable');return;}
  copyCmd(btn,value,true);
}
function copyCmd(btn, text, literal=false) {
  const decoded = literal?text:text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  function markCopied() {
    const originalLabel = btn.textContent;
    btn.textContent = '✓ done';
    btn.classList.add('copied');
    showToast('✓', 'Copied to clipboard');
    setTimeout(() => {
      btn.textContent = originalLabel;
      btn.classList.remove('copied');
    }, 1800);
  }

  function fallbackCopy() {
    const textarea = document.createElement('textarea');
    textarea.value = decoded;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);

    let copied = false;
    try {
      textarea.focus();
      textarea.select();
      copied = document.execCommand('copy') === true;
    } catch (error) {
      copied = false;
    } finally {
      textarea.remove();
    }
    return copied;
  }

  try {
    const clipboard = navigator.clipboard;
    if (clipboard && typeof clipboard.writeText === 'function') {
      clipboard.writeText(decoded).then(markCopied).catch(() => {
        if (fallbackCopy()) {
          markCopied();
        } else {
          showToast('⚠', 'Clipboard access was denied');
        }
      });
      return;
    }
  } catch (error) {
    // Use the legacy fallback when the Clipboard API is unavailable.
  }

  if (fallbackCopy()) {
    markCopied();
  } else {
    showToast('⚠', 'Clipboard is unavailable in this browser context');
  }
}


/* ============================================================
   MOBILE SIDEBAR
   ============================================================ */
let activePanel=null, panelTrigger=null;
const SIDEBAR_PIN_KEY='pwnref-sidebar-pinned';
function sidebarPinned(){return document.documentElement.dataset.sidebarPinned==='true'}
function setSidebarPinned(pinned){document.documentElement.dataset.sidebarPinned=String(Boolean(pinned));try{localStorage.setItem(SIDEBAR_PIN_KEY,String(Boolean(pinned)))}catch(_){}syncPanels()}
function syncPanels(){
 const sidebar=document.getElementById('sidebar'),fav=document.getElementById('fav-panel'),mobile=window.innerWidth<=900;
 sidebar.classList.toggle('open',activePanel==='sidebar');
 fav.classList.toggle('open',activePanel==='favorites');
 sidebar.inert=mobile?activePanel!=='sidebar':activePanel==='favorites';
 fav.inert=activePanel!=='favorites';
 const content=document.getElementById('sidebar-content'),compact=document.getElementById('sidebar-compact'),pin=document.getElementById('sidebar-pin'),expanded=mobile?activePanel==='sidebar':sidebarPinned();
 if(content)content.inert=mobile?activePanel!=='sidebar':!expanded||activePanel==='favorites';
 if(compact)compact.inert=mobile||expanded||activePanel==='favorites';
 if(pin){const label=mobile?'Close sidebar':expanded?'Unpin and collapse sidebar':'Expand and pin sidebar';pin.setAttribute('aria-expanded',String(expanded));pin.setAttribute('aria-label',label);pin.setAttribute('title',label)}
 document.querySelector('.sidebar-toggle').setAttribute('aria-expanded',String(activePanel==='sidebar'));
 document.getElementById('favorites-toggle').setAttribute('aria-expanded',String(activePanel==='favorites'));
 document.getElementById('overlay').classList.toggle('show',Boolean(activePanel));
 document.getElementById('main-content').inert=Boolean(activePanel);
 document.querySelector('.header').inert=Boolean(activePanel);
 document.getElementById('back-to-top').inert=Boolean(activePanel);
 document.body.classList.toggle('panel-open',Boolean(activePanel));
}
function openPanel(name){if(typeof closePlaybookInspector==='function')closePlaybookInspector(false);panelTrigger=document.activeElement;activePanel=name;syncPanels();const el=document.getElementById(name==='sidebar'?'sidebar':'fav-panel');el.querySelector(name==='sidebar'?'a':'.fav-close')?.focus()}
function toggleSidebar(){if(window.innerWidth>900){setSidebarPinned(!sidebarPinned());return}if(activePanel==='sidebar')closeAll();else openPanel('sidebar')}
function closeAll(restore=true){const previous=panelTrigger;activePanel=null;panelTrigger=null;syncPanels();if(restore&&previous)previous.focus()}
function initPanels(){
 try{document.documentElement.dataset.sidebarPinned=String(localStorage.getItem(SIDEBAR_PIN_KEY)==='true')}catch(_){}
 document.getElementById('sidebar').addEventListener('click',e=>{if(window.innerWidth<=900&&activePanel==='sidebar'&&e.target?.closest?.('a[href]'))closeAll(false)});
 syncPanels();window.addEventListener('resize',()=>{if(window.innerWidth>900&&activePanel==='sidebar')closeAll(false);else syncPanels()});
 document.addEventListener('keydown',e=>{
  if(!activePanel)return;
  if(e.key==='Escape'){e.preventDefault();closeAll();return}
  if(e.key==='Tab'){const panel=document.getElementById(activePanel==='sidebar'?'sidebar':'fav-panel');const nodes=[...panel.querySelectorAll('a[href],button,input,summary')].filter(x=>!x.disabled&&x.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&(document.activeElement===first||!panel.contains(document.activeElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||!panel.contains(document.activeElement))){e.preventDefault();first.focus()}}
 });
}

/* ============================================================
   TOAST
   ============================================================ */
let toastTimer;
function showToast(icon, message) {
  const toast = document.getElementById('toast');
  const toastIcon = document.getElementById('toast-icon');
  const toastText = document.getElementById('toast-text');
  if (!toast) return;
  toastIcon.textContent = icon;
  toastText.textContent = message;
  toast.style.opacity = '1';
  toast.style.transform = 'translateY(0)';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
  }, 1800);
}


/* ============================================================
   UTILS
   ============================================================ */
function escapeHtml(str) {
  return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}


/* ============================================================
   INIT
   ============================================================ */
// Old root fragment URLs keep working without rendering the monolith.
function followReferenceFragment(){
 let id;try{id=decodeURIComponent(window.location.hash.slice(1))}catch(_){return}
 if(!id)return;
 const target=document.getElementById(id);
 if(!target)return;
 if(target.hasAttribute('data-legacy-source')){
  const href=target.getAttribute('href');
  if(/^\.\/tools\/[a-z0-9-]+\.html#[A-Za-z0-9.-]+$/.test(href))window.location.replace(href);
  return;
 }
 if(target.hasAttribute('data-legacy-route')){
  const href=target.getAttribute('href');
  if(/^\.\/tools\/[a-z0-9-]+\.html#[A-Za-z0-9-]+$/.test(href))window.location.replace(href);
  return;
 }
 const group=target.closest('details.source-group,details.canonical-links');
 if(group){group.open=true;target.scrollIntoView({block:'start',behavior:'instant'})}
}

/* Celestial theme geometry: actual sparkle shapes and a three-layer night curtain. */

/* Native clip-path animation of the next theme snapshot. */
const THEME_MOTION={light:1800,dark:1600};
function themeEase(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function themeStars(w,h){
 const cols=w>=h?5:3,rows=w>=h?3:5,cw=w/cols,ch=h/rows;
 return Array.from({length:cols*rows},(_,i)=>({x:(i%cols+.5+Math.sin(i*2.31)*.23)*cw,y:(Math.floor(i/cols)+.5+Math.cos(i*1.77)*.21)*ch,radius:3.5*Math.hypot(cw,ch),preview:.14*Math.hypot(cw,ch),delay:(i*7%15)/15*.22}));
}
function themeSparkle(x,y,r){
 const n=v=>Number(v.toFixed(2)),q=.12*r;
 return 'M'+n(x)+' '+n(y-r)+' Q'+n(x+q)+' '+n(y-q)+' '+n(x+r)+' '+n(y)+' Q'+n(x+q)+' '+n(y+q)+' '+n(x)+' '+n(y+r)+' Q'+n(x-q)+' '+n(y+q)+' '+n(x-r)+' '+n(y)+' Q'+n(x-q)+' '+n(y-q)+' '+n(x)+' '+n(y-r)+'Z';
}
function themeWave(w,h,t){
 const p=themeEase(t),edge=h*.075+p*h*1.30-h*.2*(1-themeEase(t+1));
 const y=x=>edge+(x/w-.5)*h*.09+Math.sin(x/w*Math.PI*3+p*Math.PI*2)*h*.028;
 let d='M0 0 H'+w+' L'+w+' '+y(w).toFixed(2);
 for(let i=0;i<8;i++){
  const a=w*(1-i/8),b=w*(1-(i+1)/8),c=a+(b-a)/3,e=a+2*(b-a)/3;
  d+=' C'+c.toFixed(2)+' '+y(c).toFixed(2)+' '+e.toFixed(2)+' '+y(e).toFixed(2)+' '+b.toFixed(2)+' '+y(b).toFixed(2);
 }
 return d+' Z';
}
function themeClip(target,w,h,t){
 w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));
 const d=target==='light'?themeStars(w,h).map((s,i)=>{
  const r=t<0?s.preview*themeEase(t+1):s.preview+(s.radius-s.preview)*themeEase((t-s.delay)/.78);
  const companion=t<0?s.preview*.35*themeEase(t+1):s.preview*.35+(s.radius*.36-s.preview*.35)*themeEase((t-s.delay-.055)/.72);
  return themeSparkle(s.x,s.y,r)+(i%2===0?' '+themeSparkle(s.x+w*.035,s.y-h*.045,companion):'');
 }).join(' '):themeWave(w,h,t);
 return 'path("'+d+'")';
}
function themeKeyframes(target,w,h){return Array.from({length:37},(_,i)=>({offset:i/36,clipPath:themeClip(target,w,h,i/36)}))}

const THEME_HANDOFF=.74;
function themePreviewSvg(target,w,h,t){
 const color=target==='light'?'#e2d1ff':'#24103e',edge=target==='light'?'#eadcff':'#a77ae9';
 const d=themeClip(target,w,h,t).slice(6,-2);
 return '<path d="'+d+'" fill="'+color+'" fill-opacity="'+(target==='light'?.22:.22)+'" stroke="'+edge+'" stroke-opacity=".65" stroke-width="'+Math.max(0,1.5*(1-t))*themeEase(t+1)+'"/>';
}
function themeTraceSvg(target,w,h,t){
 const d=themeClip(target,w,h,t).slice(6,-2),edge=target==='light'?'#eadcff':'#a77ae9';
 return '<path d="'+d+'" fill="none" stroke="'+edge+'" stroke-opacity=".16" stroke-width="'+Math.max(0,1.5*(1-t))*themeEase(t+1)+'"/>';
}
function createThemeSwitcher(root,control,apply,reduced){
 let busy=false,suppressed=false,layer=null,trace=null,progress=-1,target=null,frame=0,timer=0,serial=0;
 const next=()=>root.dataset.theme==='light'?'dark':'light';
 const size=()=>[Math.max(1,window.innerWidth),Math.max(1,window.innerHeight)];
 const canDraw=()=>typeof document.createElementNS==='function'&&typeof document.body?.append==='function';
 function stop(){serial++;cancelAnimationFrame(frame);clearTimeout(timer)}
 function clear(){stop();layer?.remove();trace?.remove();layer=trace=null;progress=-1;target=null}
 function draw(value){
  progress=value;
  if(!layer){
   const make=kind=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class',kind);svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('preserveAspectRatio','none');document.body.append(svg);return svg};
   layer=make('theme-celestial-preview');trace=make('theme-celestial-trace');
  }
  const [w,h]=size(),box='0 0 '+w+' '+h;
  layer.setAttribute('viewBox',box);trace.setAttribute('viewBox',box);
  layer.innerHTML=themePreviewSvg(target,w,h,value);trace.innerHTML=themeTraceSvg(target,w,h,value);
  layer.style.opacity=trace.style.opacity='1';
 }
 function animate(from,to,ms,render,done){
  stop();const id=serial;let start=null;
  const finish=()=>{if(id!==serial)return;stop();render(to);done?.()};
  const tick=now=>{if(id!==serial)return;if(start===null)start=now;const f=document.hidden?1:Math.min(1,(now-start)/ms);if(f>=1){finish();return}render(from+(to-from)*f);frame=requestAnimationFrame(tick)};
  timer=setTimeout(finish,ms+500);frame=requestAnimationFrame(tick);
 }
 function show(){if(busy||suppressed||!canDraw())return;target=next();draw(progress);animate(progress,0,520,draw)}
 function leave(){if(busy)return;suppressed=false;control.removeAttribute('data-reveal-suppressed');if(layer)animate(progress,-1,340,draw,clear)}
 control.addEventListener?.('pointerenter',e=>{if(e.pointerType!=='touch')show()});control.addEventListener?.('pointerleave',leave);
 control.addEventListener?.('focus',()=>{if(control.matches?.(':focus-visible'))show()});control.addEventListener?.('blur',leave);
 window.addEventListener?.('resize',()=>{if(layer&&!busy)draw(progress)});
 return async function choose(value){
  if(busy||root.dataset.theme===value)return false;
  suppressed=true;control.setAttribute('data-reveal-suppressed','');
  if(document.hidden||!canDraw()){clear();apply(value);return true}
  busy=true;root.dataset.themeTransitioning='';control.setAttribute('aria-busy','true');
  try{
   target=value;if(progress<0&&!layer)progress=0;draw(progress);
   // Keep the live interface visible: switch the palette once, while the same geometry continues.
   let committed=false;
   const handoff=()=>{if(!committed){committed=true;apply(value)}};
   await new Promise(resolve=>animate(progress,1,THEME_MOTION[value],p=>{draw(p);if(p>=THEME_HANDOFF)handoff()},resolve));
   handoff();
   await new Promise(resolve=>animate(1,0,300,v=>{if(layer)layer.style.opacity=trace.style.opacity=String(v)},resolve));
  }finally{clear();delete root.dataset.themeTransitioning;control.removeAttribute('aria-busy');busy=false;if(!control.matches?.(':hover')&&!control.matches?.(':focus-visible'))leave()}
  return true;
 };
}
function initAppearance(){
 const root=document.documentElement,theme=document.getElementById('theme-toggle'),top=document.getElementById('back-to-top');
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function syncTheme(){const light=root.dataset.theme==='light';theme.textContent=light?'☾':'☀';theme.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');theme.title=theme.getAttribute('aria-label')}
 function applyTheme(target){root.dataset.theme=target;try{localStorage.setItem('pwnref-theme',target)}catch(_){}syncTheme();document.dispatchEvent(new Event('pwnref-theme-change'))}
 const chooseTheme=createThemeSwitcher(root,theme,applyTheme,reduced);
 syncTheme();theme.addEventListener('click',()=>{void chooseTheme(root.dataset.theme==='light'?'dark':'light')});
 function updateTop(){top.hidden=window.scrollY<320}
 window.addEventListener('scroll',updateTop,{passive:true});window.addEventListener('pageshow',updateTop);updateTop();
 top.addEventListener('click',()=>{document.getElementById('main-content').focus({preventScroll:true});window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'})});
}
document.addEventListener('DOMContentLoaded',()=>{
 const reference=document.body.dataset?.mode!=='playbooks';
 if(reference)buildSidebar();
 initCompactNavigation();
 sidebarKeyboard();
 if(reference){initScrollSpy();initSearch()}updateFavCount();syncFavButtons();initPanels();initAppearance();
 followReferenceFragment();window.addEventListener('hashchange',followReferenceFragment);
 const refreshFavorites=()=>{favorites=loadFavorites();updateFavCount();syncFavButtons();renderFavList()};
 window.addEventListener('storage',e=>{if(e.key==='pwnref-favs'||e.key===null)refreshFavorites()});
 window.addEventListener('pageshow',e=>{if(e.persisted){refreshFavorites();syncPanels()}});
 // Preserve the entrance animation without making content invisible before observation.
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(records=>{for(const record of records)if(record.isIntersecting){record.target.classList.add('section-enter');observer.unobserve(record.target)}},{threshold:.02});
  document.querySelectorAll('.tool-section').forEach(s=>observer.observe(s));
 }
});
