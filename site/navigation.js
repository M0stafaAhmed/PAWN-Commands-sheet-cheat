/* Native navigation links; collapsible categories remain keyboard accessible. */
const NAV_STRUCTURE=window.PWNREF_DATA.navigation;
const SIDEBAR_ICON_PATHS={"radar":"M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l8-8M16 4h4v4M12 3v2M3 12h2M12 19v2","terminal":"M3 6l2-2h14l2 2v12l-2 2H5l-2-2zM3 8h18M6 12l4 3-4 3M13 17h5","folder":"M3 7h7l2 2h9v11H3zM3 7V5h7l2 2","grid":"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7zM6.5 5v3M16 6.5h3M6.5 16v3M16 17.5h3","search":"M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M15 15l6 6","shield":"M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6zM8 12l3 3 5-6","server":"M4 4h16v7H4zM4 13h16v7H4zM7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6","tree":"M12 3v6M5 15V9h14v6M3 15h4v5H3zM10 15h4v5h-4zM17 15h4v5h-4zM12 9v6","pulse":"M3 12h5l3-7 3 14 3-7h4","archive":"M3 4h18v4H3zM5 8v12h14V8M9 12h6","globe":"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18M6 7h12M6 17h12","antenna":"M12 10v11M8 21h8M9 7a4 4 0 0 0 6 0M6 4a8 8 0 0 0 12 0","network":"M10 3h4v4h-4zM3 17h4v4H3zM10 17h4v4h-4zM17 17h4v4h-4zM12 7v6M5 17v-4h14v4M12 13v4","graph":"M6 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M17 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4M15 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6M8 7l7-2M7 9l6 8M17 7l-1 9","box":"M12 3l9 5-9 5-9-5zM3 8v8l9 5 9-5V8M12 13v8","database":"M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0zM4 6c0 4 16 4 16 0M4 12c0 4 16 4 16 0","key":"M8 3a5 5 0 1 0 3 9l9 9 2-2-3-3 2-2-3-3-2 2-3-3A5 5 0 0 0 8 3z","hash":"M9 3 6 21M18 3l-3 18M3 9h18M2 15h18","lock":"M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3","window":"M3 4h18v16H3zM3 8h18M6 6h.01M9 6h.01M9 12l-2 2 2 2M15 12l2 2-2 2","layers":"M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5","route":"M5 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4M19 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4M5 7v8a3 3 0 0 0 3 3h3M19 17V9a3 3 0 0 0-3-3h-3","link":"M10 13l4-4M8 16l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M16 8l2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0","file":"M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h5","browser":"M3 4h18v16H3zM3 8h18M6 6h.01M9 6h.01M7 12h10M7 16h6","wave":"M3 12c3-8 5 8 9 0s6 8 9 0","monitor":"M3 4h18v13H3zM9 21h6M12 17v4M7 9l3 3-3 3M13 14h4","fingerprint":"M6 10a6 6 0 0 1 12 0v3M3 12v-2a9 9 0 0 1 18 0v5M9 9a3 3 0 0 1 6 0v5c0 3-1 5-2 7M6 13c0 3 0 5-2 7M9 13c0 4-1 6-2 8M18 16c0 2-1 4-2 5","wifi":"M3 8a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0M9 16a5 5 0 0 1 6 0M12 20h.01","text":"M4 5h16M4 10h12M4 15h16M4 20h9","transfer":"M3 8h17M16 4l4 4-4 4M21 16H4M8 12l-4 4 4 4","stairs":"M3 20h5v-5h5v-5h5V4h3M15 4h6v6","users":"M9 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6M18 13a5 5 0 0 1 3 4v3","code":"M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16","compass":"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M16 8l-3 5-5 3 3-5z","checklist":"M6 3h12v18H6zM9 7l1 1 2-2M14 7h2M9 12l1 1 2-2M14 12h2M9 17l1 1 2-2M14 17h2","cloud":"M6 18a4 4 0 0 1-1-8 6 6 0 0 1 11-3 5 5 0 0 1 2 11z","telescope":"M4 8l13-5 3 6-13 5zM11 13l-5 8M13 12l5 9","gate":"M4 20V4h16v16M8 20V8h8v12M12 12v4","exchange":"M3 7h17l-4-4M20 17H3l4 4M3 7l4 4M20 17l-4-4","braces":"M9 3H7c-2 0-2 3-2 6l-3 3 3 3c0 3 0 6 2 6h2M15 3h2c2 0 2 3 2 6l3 3-3 3c0 3 0 6-2 6h-2","external":"M13 4h7v7M20 4l-9 9M10 5H4v15h15v-6","schema":"M10 3h4v4h-4zM3 17h6v4H3zM15 17h6v4h-6zM12 7v5M6 17v-5h12v5","upload":"M4 14v7h16v-7M12 17V3M7 8l5-5 5 5","token":"M12 3l8 4v10l-8 4-8-4V7zM4 7l8 5 8-5M12 12v9","cpu":"M6 6h12v12H6zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M9 9h6v6H9z","bucket":"M4 6c0-4 16-4 16 0l-2 13c-2 3-10 3-12 0zM4 6c0 4 16 4 16 0","identity":"M3 5h18v14H3zM8 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4M5 16c0-3 6-3 6 0M14 9h4M14 13h4","plug":"M8 3v5M16 3v5M6 8h12v5a6 6 0 0 1-12 0zM12 19v3","certificate":"M5 3h14v15H5zM8 7h8M8 11h5M15 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6M13 20l-1 2M17 20l1 2","boundary":"M3 3h18v18H3zM7 7h10v10H7zM12 9v6M9 12h6","bug":"M8 7h8l2 4v5a6 6 0 0 1-12 0v-5zM9 7l-2-3M15 7l2-3M3 10l3 2M3 16h3M18 12l3-2M18 16h3M12 8v12","book":"M3 5h7a3 3 0 0 1 2 1 3 3 0 0 1 2-1h7v15h-7l-2 1-2-1H3zM12 6v15","mission-radar":"M12 3l8 4v10l-8 4-8-4V7zM12 7a5 5 0 1 0 5 5M12 12l5-5M12 3v2M4 12h2M18 12h2","mission-web":"M3 6l3-3h12l3 3v12l-3 3H6l-3-3zM3 8h18M7 6h.01M10 6h.01M12 10v8M8 12l-2 2 2 2M16 12l2 2-2 2","mission-directory":"M12 3l3 2v4l-3 2-3-2V5zM5 15l3 2v4H2v-4zM19 15l3 2v4h-6v-4zM12 11v2H5v2M12 13h7v2","mission-cloud":"M4 16a4 4 0 0 1 1-8 7 7 0 0 1 12-1 5 5 0 0 1 2 9h-2M8 18l4-4 4 4M12 14v7M5 19h.01M19 19h.01","mission-api":"M12 3l8 5v8l-8 5-8-5V8zM9 8H7v3l-2 1 2 1v3h2M15 8h2v3l2 1-2 1v3h-2M11 16l2-8","mission-host":"M3 5h18v12H3zM8 21h8M12 17v4M6 9l3 2-3 2M12 13h5M19 3h2M3 19h2","mission-bug":"M12 3l8 4v10l-8 4-8-4V7zM9 10h6v5a3 3 0 0 1-6 0zM10 10l-1-2M14 10l1-2M7 12h2M15 12h2M7 16l2-1M15 15l2 1"};
const SIDEBAR_ICON_KEYS={"nmap":"radar","netcat":"terminal","gobuster":"folder","ffuf":"grid","feroxbuster":"search","nikto":"shield","smbclient":"server","ldapsearch":"tree","snmpwalk":"pulse","searchsploit":"archive","dnsrecon":"globe","responder":"antenna","crackmapexec":"network","bloodhound":"graph","metasploit":"box","sqlmap":"database","hydra":"key","hashcat":"hash","john":"lock","evil-winrm":"window","impacket":"layers","chisel":"route","socat":"link","find":"file","burp":"browser","tcpdump":"wave","ssh":"monitor","whatweb":"fingerprint","aircrack":"wifi","cewl":"text","scp":"transfer","privesc":"stairs","ad-attacks":"users","shells":"code","recon-workspace":"compass","url-discovery":"route","artifact-review":"file","scanner-review":"checklist","provider-resources":"cloud","recon-providers":"telescope","access-control":"gate","http-request-review":"exchange","injection-review":"braces","url-fetch-review":"external","api-schema":"schema","upload-review":"upload","jwt-review":"token","browser-review":"browser","platform-review":"cpu","cloud-object-review":"bucket","cloud-identity":"identity","service-protocols":"plug","tls-review":"certificate","xml-review":"code","resource-boundary":"boundary","external-recon":"mission-radar","web-application":"mission-web","active-directory":"mission-directory","cloud-infrastructure":"mission-cloud","api-testing":"mission-api","host-network":"mission-host","bug-bounty-web":"mission-bug"};
function sidebarIconPath(id){return SIDEBAR_ICON_PATHS[SIDEBAR_ICON_KEYS[id]]||SIDEBAR_ICON_PATHS.book}
function sidebarLinkKey(link){
 const href=link.getAttribute('href')||'';
 return link.dataset.target||href.replace(/#.*$/,'').split('/').pop().replace(/\.html$/,'');
}
function sidebarIcon(link,index){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:'23',height:'23',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 if((link.getAttribute('href')||'').startsWith('#phase-')){
  const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');circle.setAttribute('cx','12');circle.setAttribute('cy','12');circle.setAttribute('r','9');svg.append(circle);
  const label=document.createElementNS('http://www.w3.org/2000/svg','text');label.setAttribute('x','12');label.setAttribute('y','12');label.setAttribute('text-anchor','middle');label.setAttribute('dominant-baseline','central');label.setAttribute('font-size','10');label.setAttribute('fill','currentColor');label.setAttribute('stroke','none');label.textContent=String(index+1);svg.append(label);
 }else{
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',sidebarIconPath(sidebarLinkKey(link)));svg.append(path);
 }
 return svg;
}
function initCompactNavigation(){
 const content=document.getElementById('sidebar-content'),rail=document.getElementById('sidebar-compact');
 if(!content||!rail)return;
 rail.replaceChildren();
 // The standalone Reference home link is outside the grouped tool destinations.
 if(document.body?.dataset.mode==='reference'){
  const home=content.querySelector('a.sidebar-home');
  if(home){
   const group=document.createElement('div');group.className='sidebar-compact-group';
   const link=document.createElement('a');link.className='sidebar-compact-item';
   link.dataset.icon='home';
   link.setAttribute('href',home.getAttribute('href'));
   link.setAttribute('aria-label','Reference home');link.setAttribute('title','Reference home');
   if(document.querySelector('.reference-overview')){link.setAttribute('aria-current','page');link.classList.add('active')}
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:'23',height:'23',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10M3 15v5M21 15v5');svg.append(path);link.append(svg);group.append(link);rail.append(group);
  }
 }
 // Derive the compact view from the already-rendered navigation, not a second route registry.
 for(const group of content.querySelectorAll('.sidebar-items,.pb-sidebar-books,.pb-sidebar-phases')){
  const section=document.createElement('div');section.className='sidebar-compact-group';
  const sourceLinks=[...group.querySelectorAll('a.sidebar-item')];
  for(const [index,source] of sourceLinks.entries()){
   const label=source.textContent.trim(),link=document.createElement('a');link.className='sidebar-compact-item';
   link.setAttribute('href',source.getAttribute('href'));link.setAttribute('aria-label',label);link.setAttribute('title',label);
   if(source.dataset.target)link.dataset.target=source.dataset.target;
   const current=source.getAttribute('aria-current');if(current){link.setAttribute('aria-current',current);link.classList.add('active')}
   link.dataset.icon=source.getAttribute('href')?.startsWith('#phase-')?'phase':SIDEBAR_ICON_KEYS[sidebarLinkKey(source)]||'book';
   link.append(sidebarIcon(source,index));section.append(link);
  }
  if(sourceLinks.length)rail.append(section);
 }
}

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
 const links=[...document.querySelectorAll('.sidebar-item,.sidebar-compact-item[data-target]')];
 const sections=[...document.querySelectorAll('.tool-section')];
 function mark(id){for(const link of links){const active=link.dataset.target===id;link.classList.toggle('active',active);if(active){link.setAttribute('aria-current','location');const group=link.closest('details');if(group)group.open=true}else link.removeAttribute('aria-current')}}
 if(sections.length===1)mark(sections[0].id);
 if(!('IntersectionObserver' in window))return;
 const observer=new IntersectionObserver(records=>{for(const record of records)if(record.isIntersecting)mark(record.target.id)},{rootMargin:'-110px 0px -55% 0px',threshold:0});
 sections.forEach(s=>observer.observe(s));
}
function sidebarKeyboard(){
 const sidebar=document.getElementById('sidebar');if(!sidebar)return;
 sidebar.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  const group=e.target?.closest?.('.sidebar-compact,.sidebar-content,.sidebar-rail');if(!group)return;
  const links=[...group.querySelectorAll('a[href],button,summary')].filter(n=>!n.disabled&&n.getClientRects().length);
  const i=links.indexOf(document.activeElement);if(i<0||!links.length)return;
  const next=e.key==='Home'?0:e.key==='End'?links.length-1:Math.max(0,Math.min(links.length-1,i+(e.key==='ArrowDown'?1:-1)));
  e.preventDefault();links[next].focus();
 });
}
