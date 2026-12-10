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
  copyCmd(btn,value,Boolean(window.PWNREF_DATA.favoriteValues?.[id]?.cardId));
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
function initAppearance(){
 const root=document.documentElement,theme=document.getElementById('theme-toggle'),top=document.getElementById('back-to-top');
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function syncTheme(){const light=root.dataset.theme==='light';theme.textContent=light?'☾':'☀';theme.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');theme.title=theme.getAttribute('aria-label')}
 syncTheme();theme.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('pwnref-theme',root.dataset.theme)}catch(_){}syncTheme();document.dispatchEvent(new Event('pwnref-theme-change'))});
 function updateTop(){top.hidden=window.scrollY<320}
 window.addEventListener('scroll',updateTop,{passive:true});window.addEventListener('pageshow',updateTop);updateTop();
 top.addEventListener('click',()=>{document.getElementById('main-content').focus({preventScroll:true});window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'})});
}
document.addEventListener('DOMContentLoaded',()=>{
 const reference=document.body.dataset?.mode!=='playbooks';
 if(reference)buildSidebar();
 initCompactNavigation();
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
