/* Native navigation links; collapsible categories remain keyboard accessible. */
const NAV_STRUCTURE=window.PWNREF_DATA.navigation;
function buildSidebar(){
 const nav=document.getElementById('sidebar-nav'),root=document.body.dataset.root||'./';
 if(!nav)return;
 nav.replaceChildren();
 for(const cat of NAV_STRUCTURE){
  const group=document.createElement('details');group.className='sidebar-section';group.open=true;
  const title=document.createElement('summary');title.className='sidebar-category';title.textContent=cat.label;
  const items=document.createElement('div');items.className='sidebar-items';
  for(const item of cat.items){
   const link=document.createElement('a');link.className='sidebar-item';link.href=root+item.href;link.dataset.target=item.id;
   const dot=document.createElement('span');dot.className='dot';dot.setAttribute('aria-hidden','true');
   link.append(dot,document.createTextNode(item.label));items.append(link);
   link.addEventListener('click',()=>{if(window.innerWidth<=900)closeAll(false)});
  }
  group.append(title,items);nav.append(group);
 }
}
function initSidebarHeights(){}
function initScrollSpy(){
 const links=[...document.querySelectorAll('.sidebar-item')];
 const sections=[...document.querySelectorAll('.tool-section')];
 function mark(id){for(const link of links){const active=link.dataset.target===id;link.classList.toggle('active',active);if(active){link.setAttribute('aria-current','location');link.closest('details').open=true}else link.removeAttribute('aria-current')}}
 if(sections.length===1)mark(sections[0].id);
 if(!('IntersectionObserver' in window))return;
 const observer=new IntersectionObserver(records=>{for(const record of records)if(record.isIntersecting)mark(record.target.id)},{rootMargin:'-110px 0px -55% 0px',threshold:0});
 sections.forEach(s=>observer.observe(s));
}
