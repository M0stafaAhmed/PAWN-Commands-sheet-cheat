// Phase 6 UI: no command generation or execution; the inspector uses existing registry HTML.
const PB_NAV='pwnref-mode-state-v1',PB_PENDING='pwnref-mode-pending-v1',PB_PROGRESS='pwnref-progress-v1:';
function pbRead(storage,key){try{return JSON.parse(storage.getItem(key)||'null')}catch(_){return null}}
function pbWrite(storage,key,value){try{storage.setItem(key,JSON.stringify(value));return true}catch(_){return false}}
function pbStorage(kind){try{return window[kind]}catch(_){return null}}
function pbNormalize(value,revision,valid){
 if(!value||value.revision!==revision||!Array.isArray(value.done))return [];
 return [...new Set(value.done.filter(id=>valid.includes(id)))];
}
function pbRequiredProgress(done,required){return required.filter(id=>done.includes(id)).length}
function pbRoot(){return new URL(document.body.dataset.root||'./',location.href)}
function pbRoute(mode,route){
 if(typeof route!=='string'||route.includes('\\')||route.includes('..'))return null;
 let url;try{url=new URL(route,pbRoot())}catch(_){return null}
 const root=pbRoot();if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return null;
 const path=url.pathname.slice(root.pathname.length);
 if(mode==='playbooks')return /^playbooks\/(?:index|external-recon|web-application|active-directory|cloud-infrastructure|api-testing|host-network|bug-bounty-web|crtp-active-directory-lab(?:-report|-environment)?)\.html$/.test(path)?url:null;
 return (path==='index.html'||path==='sources.html'||window.PWNREF_DATA.entries.some(e=>e.href.split('#')[0]===path))?url:null;
}
function pbCapture(){
 const mode=document.body.dataset.mode||'reference',root=pbRoot(),path=location.pathname.slice(root.pathname.length);
 const active=document.activeElement;
 return {mode,route:(path||'index.html')+location.hash,query:document.getElementById('search')?.value||'',scroll:window.scrollY,focus:active?.id||'',anchor:document.querySelector('.pb-step:focus-within')?.id||'',open:[...document.querySelectorAll('.cmd-card[id] details[open]')].map(x=>x.closest('.cmd-card').id).slice(0,100)};
}
function pbRemember(){const storage=pbStorage('sessionStorage'),state=pbRead(storage,PB_NAV)||{},snap=pbCapture();state[snap.mode]=snap;pbWrite(storage,PB_NAV,state)}
function pbModeNavigation(){
 const storage=pbStorage('sessionStorage'),current=document.body.dataset.mode||'reference';
 document.querySelectorAll('[data-mode-link]').forEach(a=>a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  const next=a.dataset.modeLink;if(next===current)return;
  pbRemember();const state=pbRead(storage,PB_NAV)||{},saved=state[next],dest=pbRoute(next,saved?.route);
  if(dest&&pbWrite(storage,PB_PENDING,{mode:next,route:dest.pathname+dest.hash})){e.preventDefault();location.assign(dest.href)}
 }));
 // Only an explicit mode switch sets the pending token; direct links retain their requested state.
 const pending=pbRead(storage,PB_PENDING);
 if(!pending||pending.mode!==current||pending.route!==location.pathname+location.hash)return;
 try{storage.removeItem(PB_PENDING)}catch(_){}
 const saved=(pbRead(storage,PB_NAV)||{})[current];if(!saved)return;
 const input=document.getElementById('search');
 if(input&&typeof saved.query==='string'){
  input.value=saved.query;
  if(current==='reference')performSearch(saved.query);else pbFilter(saved.query);
 }
 for(const id of Array.isArray(saved.open)?saved.open:[]){const d=document.getElementById(id)?.querySelector('details');if(d)d.open=true}
 requestAnimationFrame(()=>{
  if(Number.isFinite(saved.scroll))window.scrollTo({top:Math.max(0,saved.scroll),behavior:'instant'});
  const el=document.getElementById(saved.focus)||document.getElementById(saved.anchor);
  if(el)el.focus({preventScroll:true});
 });
}
function pbFilter(query){
 const q=query.trim().toLowerCase(),cards=[...document.querySelectorAll('[data-book-search]')];let count=0;
 for(const c of cards){c.hidden=!q.split(/\s+/).every(t=>c.dataset.bookSearch.includes(t));if(!c.hidden)count++}
 const empty=document.getElementById('pb-empty');if(empty)empty.hidden=count!==0;
 highlightSearch(document.querySelector('.pb-library'),query);
 const clear=document.getElementById('search-clear');if(clear)clear.hidden=!q;
}
function pbSearch(){
 const input=document.getElementById('search'),clear=document.getElementById('search-clear');if(!input||!clear)return;
 const lib=document.querySelector('.pb-library');
 input.addEventListener('input',()=>{if(lib)pbFilter(input.value);else clear.hidden=!input.value});
 input.addEventListener('keydown',e=>{if(lib&&['ArrowDown','Enter'].includes(e.key)){const first=lib.querySelector('[data-book]:not([hidden]) h2 a');if(first){e.preventDefault();if(e.key==='Enter')first.click();else first.focus()}return}if(e.key==='Enter'&&!lib){e.preventDefault();const s=pbStorage('sessionStorage');pbWrite(s,'pwnref-playbook-filter',input.value);location.assign('./index.html')}if(e.key==='Escape'){input.value='';pbFilter('')}});
 clear.addEventListener('click',()=>{input.value='';pbFilter('');input.focus()});
 document.addEventListener('keydown',e=>{if(!document.querySelector('.header').inert&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.getElementById('pb-inspector')?.matches(':modal')){e.preventDefault();input.focus();input.select()}});
 if(lib){const s=pbStorage('sessionStorage'),q=pbRead(s,'pwnref-playbook-filter');if(typeof q==='string'){input.value=q;pbFilter(q);try{s.removeItem('pwnref-playbook-filter')}catch(_){}}}
}
function pbLibraryProgress(){
 const storage=pbStorage('localStorage');let completed=0,active=0;
 for(const card of document.querySelectorAll('[data-book]')){
  const ids=JSON.parse(card.dataset.stepIds),done=pbNormalize(pbRead(storage,PB_PROGRESS+card.dataset.book),Number(card.dataset.revision),ids),count=pbRequiredProgress(done,ids),state=pbPhaseState(count,ids.length);
  card.dataset.libraryState=state;
  if(state==='complete')completed++;else if(state==='partial')active++;
  card.querySelector('progress').value=count;
  card.querySelector('.pb-library-progress').textContent=count?count+' / '+ids.length+' required steps':'Not started';
  card.querySelector('[data-tile-percent]').textContent=pbPercent(count,ids.length)+'%';
  card.querySelector('[data-tile-status]').textContent=state==='complete'?'Completed':state==='partial'?'In progress':'Not started';
  card.querySelector('.pb-primary').firstChild.textContent=state==='complete'?'Reopen playbook ':state==='partial'?'Resume playbook ':'Open playbook ';
  const states=[];
  for(const node of card.querySelectorAll('[data-tile-phase]')){
   const required=JSON.parse(node.dataset.tilePhase),n=pbRequiredProgress(done,required),phase=pbPhaseState(n,required.length);
   states.push(phase);node.dataset.visualState=phase;
   node.querySelector('.pb-tile-node-ring').setAttribute('stroke-dasharray',(required.length?100*n/required.length:100)+' 100');
  }
  card.querySelectorAll('.pb-tile-trajectory').forEach((segment,i)=>{segment.dataset.visualState=pbConnectionState(states[i],states[i+1])});
 }
 const completeLabel=document.querySelector('[data-library-complete]'),activeLabel=document.querySelector('[data-library-active]');
 if(completeLabel)completeLabel.textContent=String(completed);if(activeLabel)activeLabel.textContent=String(active);
}
function pbPhaseState(count,total){return count===total?'complete':count>0?'partial':'pending'}
function pbConnectionState(a,b){return a==='complete'&&b==='complete'?'complete':a!=='pending'||b!=='pending'?'partial':'pending'}
function pbPercent(count,total){return total>0?Math.round(Math.max(0,Math.min(count,total))*100/total):100}
function pbChecklist(){
 const work=document.querySelector('[data-playbook]');if(!work)return;
 const storage=pbStorage('localStorage'),key=PB_PROGRESS+work.dataset.playbook,rev=Number(work.dataset.revision),boxes=[...work.querySelectorAll('[data-step]')],valid=boxes.map(b=>b.dataset.step),required=boxes.filter(b=>!b.hasAttribute('data-optional')).map(b=>b.dataset.step);
 let done=pbNormalize(pbRead(storage,key),rev,valid);
 function render(){
  for(const box of boxes){box.checked=done.includes(box.dataset.step);box.closest('.pb-step').classList.toggle('pb-done',box.checked)}
  const count=pbRequiredProgress(done,required);
  document.getElementById('pb-progress').value=count;document.getElementById('pb-progress-text').textContent=count+' / '+required.length+' required steps';
  const dock=work.querySelector('.pb-mission-dock');if(dock){dock.dataset.complete=String(count===required.length);document.getElementById('pb-mission-percent').textContent=pbPercent(count,required.length)+'%'}
  const states=[];
  for(const phase of work.querySelectorAll('[data-phase]')){
   const all=[...phase.querySelectorAll('[data-step]:not([data-optional])')],n=all.filter(b=>b.checked).length,met=n===all.length;
   phase.querySelector('[data-phase-count]').textContent=n+'/'+all.length;
   phase.querySelector('[data-gate]').classList.toggle('pb-met',met);
   phase.querySelector('[data-gate-status]').textContent=met?'All required steps completed':'Not all required steps completed';
   const state=pbPhaseState(n,all.length);states.push(state);phase.dataset.visualState=state;
   const node=work.querySelector('[data-phase-link="'+phase.dataset.phase+'"]');if(node){node.classList.toggle('pb-met',met);node.dataset.visualState=state;node.dataset.progress=n+'/'+all.length;node.style.setProperty('--pb-phase-progress',(all.length?n/all.length:1)*360+'deg')}
  
  }
  work.querySelectorAll('.pb-orbit-segment').forEach((segment,i)=>{const state=pbConnectionState(states[i],states[i+1]);segment.dataset.visualState=state;segment.querySelector('.pb-connection').dataset.visualState=state});
 }
 function save(){const ok=pbWrite(storage,key,{revision:rev,done});document.getElementById('pb-storage-note').textContent=ok?'':'Progress not saved on this device';render()}
 for(const box of boxes)box.addEventListener('change',()=>{done=box.checked?[...new Set([...done,box.dataset.step])]:done.filter(x=>x!==box.dataset.step);save()});
 document.getElementById('pb-reset').addEventListener('click',()=>{if(window.confirm('Reset progress for this playbook?')){done=[];save()}});
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){done=pbNormalize(pbRead(storage,key),rev,valid);render()}});
 if(!storage)document.getElementById('pb-storage-note').textContent='Progress not saved on this device';
 render();
}
let pbInvoker=null,pbScroll=0;
function closePlaybookInspector(restore=true){
 const panel=document.getElementById('pb-inspector');if(!panel?.open)return;
 const top=window.scrollY,invoker=pbInvoker;panel.close();document.body.classList.remove('pb-modal');document.body.classList.remove('pb-inspector-active');pbInvoker=null;
 if(restore&&invoker?.isConnected)invoker.focus({preventScroll:true});
 window.scrollTo({top,behavior:'instant'});
}
function pbInspector(){
 const panel=document.getElementById('pb-inspector');if(!panel)return;
 const mobile=window.matchMedia('(max-width: 900px)'),close=document.getElementById('pb-inspector-close'),body=document.getElementById('pb-inspector-card'),full=document.getElementById('pb-full-reference');
 function show(card){
  const id=card.dataset.card,entry=window.PWNREF_DATA.entries.find(e=>e.id===id),html=window.PWNREF_DATA.cardHtml[id];
  pbInvoker=card;pbScroll=window.scrollY;
  document.getElementById('pb-inspector-context').textContent=card.dataset.from;
  if(!html||!entry){body.textContent='Reference unavailable.';full.hidden=true}
  else{
   body.innerHTML=html.replace(/<div class="cmd-card" id="([^"]+)"(?: data-card-id="[^"]+")?/,(_,key)=>'<div class="cmd-card" id="inspector-'+key+'" data-card-id="'+key+'"').replace(/href="\.\.\//g,'href="'+document.body.dataset.root);
   full.href=document.body.dataset.root+entry.href;full.hidden=false;syncFavButtons();
  }
  body.scrollTop=0;panel.scrollTop=0;
  document.body.classList.add('pb-inspector-active');
  if(!panel.open){if(mobile.matches){document.body.classList.add('pb-modal');panel.showModal()}else panel.show()}
  close.focus({preventScroll:true});window.scrollTo({top:pbScroll,behavior:'instant'});
 }
 document.querySelectorAll('.pb-ref').forEach(b=>b.addEventListener('click',()=>show(b)));
 close.addEventListener('click',()=>closePlaybookInspector());
 panel.addEventListener('cancel',e=>{e.preventDefault();closePlaybookInspector()});
 panel.addEventListener('click',e=>{if(e.target===panel&&panel.matches(':modal')){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePlaybookInspector()}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.open){e.preventDefault();closePlaybookInspector()}});
 full.addEventListener('click',()=>pbRemember());
 mobile.addEventListener('change',()=>{if(!panel.open)return;const top=window.scrollY;panel.close();document.body.classList.toggle('pb-modal',mobile.matches);if(mobile.matches)panel.showModal();else panel.show();close.focus({preventScroll:true});window.scrollTo({top,behavior:'instant'})});
}
function pbMissionDock(){
 const dock=document.querySelector('.pb-mission-dock');if(!dock)return;
 const update=()=>document.documentElement.style.setProperty('--pb-dock-h',Math.ceil(dock.getBoundingClientRect().height)+'px');
 update();if('ResizeObserver' in window)new ResizeObserver(update).observe(dock);else window.addEventListener('resize',update);
}
function initPlaybookNavigation(){
 pbSearch();pbChecklist();pbLibraryProgress();pbInspector();pbMissionDock();
 window.addEventListener('storage',e=>{if(e.key?.startsWith(PB_PROGRESS)||e.key===null)pbLibraryProgress()});
}
document.addEventListener('DOMContentLoaded',()=>{
 if(document.body.dataset.mode==='playbooks')initPlaybookNavigation();
 pbModeNavigation();
});
