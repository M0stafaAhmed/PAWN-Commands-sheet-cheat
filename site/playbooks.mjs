// Phase 6: additive static-page extension; the original reference model stays unchanged.
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const safeId=s=>typeof s==='string'&&/^[a-z0-9-]+$/.test(s);
const text=s=>typeof s==='string'&&s.trim().length>0;
const CRTP_CARD_FIELDS=['prerequisites','expected_output','error_handling','alternatives'];
function crtpTechnicalDetails(card){
 const labels={prerequisites:'Prerequisites',expected_output:'Expected output',error_handling:'Error handling',alternatives:'Alternatives'};
 const rows=CRTP_CARD_FIELDS.map(k=>'<div class="phase5-field"><dt>'+labels[k]+'</dt><dd>'+esc(card.technicalDetails[k])+'</dd></div>').join('');
 return '<div class="cmd-desc phase5-enrichment"><details class="phase5-details"><summary><span class="phase5-summary-label">Technical details</span></summary><dl class="phase5-fields">'+rows+'</dl></details></div>';
}
function crtpCardHtml(card){
 const context=(card.meta?'<p class="crtp-card-meta">'+esc(card.meta)+'</p>':'')+(card.impact?'<div class="alert alert-danger crtp-card-impact"><span class="alert-icon" aria-hidden="true">◆</span><div><strong>Impact</strong><br>'+esc(card.impact)+'</div></div>':'')+(card.remediation?'<div class="alert alert-tip crtp-card-remediation"><span class="alert-icon" aria-hidden="true">◇</span><div><strong>Remediation</strong><br>'+esc(card.remediation)+'</div></div>':'');
 return '<div class="cmd-card crtp-native-card" id="'+esc(card.id)+'" data-card-id="'+esc(card.id)+'" data-canonical-id="'+esc(card.canonicalId)+'" data-content-kind="'+esc(card.kind)+'"><div class="cmd-card-header"><span class="cmd-label">'+esc(card.label)+'</span><div class="cmd-actions"><button class="cmd-btn fav-btn" aria-label="Save command to favorites" aria-pressed="false" onclick="toggleFav(this)">★</button><button class="cmd-btn" onclick="copyCard(this)" aria-label="'+(card.kind==='code'?'Copy command':'Copy reference text')+'">copy</button></div></div><div class="cmd-body"><div class="cmd-code">'+esc(card.code)+'</div><div class="cmd-desc">'+esc(card.description)+'</div>'+context+crtpTechnicalDetails(card)+'</div></div>';
}
function parseCatalogAsset(raw){
 const prefix='window.PWNREF_DATA=';if(typeof raw!=='string'||!raw.startsWith(prefix)||!raw.trimEnd().endsWith(';'))throw Error('Catalog asset shape');
 return JSON.parse(raw.trim().slice(prefix.length,-1));
}
function serializeCatalogAsset(data){return 'window.PWNREF_DATA='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n'}
function registerCrtpCards(built,read){
 const data=JSON.parse(read('data/crtp/cards.json'));
 if(data.version!==1||data.id!=='crtp-active-directory-lab'||data.referenceRoute!=='tools/crtp-active-directory-lab.html'||!Array.isArray(data.cards)||data.cards.length!==26)throw Error('CRTP card dataset');
 const sourceBlobs=new Map((data.sourceFiles||[]).map(x=>[x.file,x.blob])),ids=new Set(),canon=new Set(),report=new Set();
 const payload=parseCatalogAsset(built.pages.get('assets/catalog.js'));
 built.crtpRegistry=new Map();
 for(const card of data.cards){
  if(!/^CRTP-(?:\\d{2}|ENV-\\d{2})$/.test(card.id)||ids.has(card.id)||!/^CANON-crtp-[a-z0-9-]+$/.test(card.canonicalId)||canon.has(card.canonicalId)||!['report','environment'].includes(card.context)||!['code','procedure'].includes(card.kind)||!text(card.title)||!text(card.label)||!text(card.description)||!text(card.code)||!card.source||sourceBlobs.get(card.source.file)!==card.source.blob||!text(card.source.anchor)||!card.technicalDetails||!CRTP_CARD_FIELDS.every(k=>text(card.technicalDetails[k])))throw Error('Invalid CRTP card '+card.id);
  if(card.context==='report')report.add(card.finding);
  ids.add(card.id);canon.add(card.canonicalId);built.crtpRegistry.set(card.id,card.canonicalId);
  const html=crtpCardHtml(card),href=(card.context==='report'?'playbooks/crtp-active-directory-lab-report.html':'playbooks/crtp-active-directory-lab-environment.html')+'#'+card.id;
  built.cardHtml[card.id]=html;built.copyValues[card.id]=card.code;built.favoriteValues[card.id]={cmd:card.code,desc:card.description,label:card.label,cardId:card.id};
  const entry={id:card.id,title:card.title+' · CRTP Lab',href,search:[data.title,card.context,card.finding,card.title,card.description,card.code,...Object.values(card.technicalDetails)].join(' '),source:{file:card.source.file,start:1,end:1}};
  built.entries.push(entry);payload.entries.push(entry);payload.copyValues[card.id]=card.code;payload.favoriteValues[card.id]=built.favoriteValues[card.id];payload.cardHtml[card.id]=html;
 }
 const expected=['prep',...Array.from({length:19},(_,i)=>'f'+(i+1))];if(expected.some(x=>!report.has(x))||report.size!==20)throw Error('CRTP report coverage');
 const category=payload.navigation.find(x=>x.label==='Active Directory');if(!category)throw Error('CRTP navigation category');
 if(!category.items.some(x=>x.id==='crtp-active-directory-lab'))category.items.push({id:'crtp-active-directory-lab',label:'CRTP Active Directory Lab',href:data.referenceRoute+'#crtp-active-directory-lab',newTopic:true});
 built.pages.set('assets/catalog.js',serializeCatalogAsset(payload));
 return data;
}
function crtpCardsSection(cards,title,lead){
 return '<section class="crtp-native-section"><div class="section-header"><div class="section-icon">⌘</div><div class="section-title-wrap"><div class="section-cat">Active Directory · CRTP Lab</div><h2 class="section-title">'+esc(title)+'</h2><p class="section-desc">'+esc(lead)+'</p></div></div><div class="card-grid crtp-native-grid">'+cards.map(crtpCardHtml).join('')+'</div></section>';
}
function crtpReferencePage(template,data){
 const report=data.cards.filter(c=>c.context==='report'),environment=data.cards.filter(c=>c.context==='environment');
 const content='<section class="tool-section" id="crtp-active-directory-lab" data-category="Active Directory"><nav class="tool-breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Reference home</a><span aria-hidden="true">/</span><span>Active Directory</span><span aria-hidden="true">/</span><span aria-current="page">CRTP Active Directory Lab</span></nav><div class="section-header"><div class="section-icon">♜</div><div class="section-title-wrap"><div class="section-cat">Active Directory · Owner lab</div><h1 class="section-title">CRTP Active Directory Lab</h1><p class="section-desc">Native PwnRef cards derived from the preserved CRTP walkthrough and lab-environment sources. Offensive commands and attack order remain intact.</p></div></div>'+crtpCardsSection(report,'Full attack path','Twenty source-backed cards, one for every walkthrough finding from tooling through SQL trust abuse.')+crtpCardsSection(environment,'Infrastructure & accounts','Copyable lab topology, credential, trust and directory-reference cards from the infrastructure source.')+'</section>';
 return addShell(template.replace('{{CONTENT}}',()=>content).replaceAll('{{ROOT}}','../').replace('{{TITLE}}','CRTP Active Directory Lab — PwnRef'),'../','reference');
}
export function validatePlaybooks(data,built){
 if(data.version!==1||!Array.isArray(data.playbooks)||data.playbooks.length!==8||['external-recon','web-application','active-directory','cloud-infrastructure','api-testing','host-network','bug-bounty-web','crtp-active-directory-lab'].some(id=>!data.playbooks.some(p=>p.id===id)))throw Error('Phase 6 library count');
 const registry=new Map(built.integration.canonicalEntries.flatMap(c=>c.variants.map(v=>[v.id,c.id])));for(const [id,canonical] of built.crtpRegistry||[])registry.set(id,canonical);
 const entries=new Map(built.entries.map(e=>[e.id,e]));
 const books=new Set();
 for(const p of data.playbooks){
  if(!safeId(p.id)||books.has(p.id)||!Number.isInteger(p.revision)||p.revision<1||!text(p.title)||!text(p.summary)||!Array.isArray(p.tags)||!p.tags.every(text)||!Array.isArray(p.phases)||!p.phases.length)throw Error('Invalid playbook '+p.id);
  if(p.phases.flatMap(f=>f.steps).length<15)throw Error('Playbook depth '+p.id);
  if(p.contextPages!==undefined){
   if(!Array.isArray(p.contextPages)||!p.contextPages.length)throw Error('Invalid context pages '+p.id);
   const contextIds=new Set(),contextRoutes=new Set();
   for(const c of p.contextPages){
    if(!safeId(c.id)||contextIds.has(c.id)||!text(c.title)||typeof c.route!=='string'||!/^[a-z0-9-]+\.html$/.test(c.route)||contextRoutes.has(c.route)||typeof c.sourceFile!=='string'||!/^data\/crtp\/[a-z0-9-]+\.html$/.test(c.sourceFile)||typeof c.sourceBlob!=='string'||!/^[0-9a-f]{40}$/.test(c.sourceBlob))throw Error('Invalid context page '+p.id);
    contextIds.add(c.id);contextRoutes.add(c.route);
   }
  }
  books.add(p.id);const phases=new Set(),steps=new Set();
  for(const f of p.phases){
   if(!safeId(f.id)||phases.has(f.id)||!text(f.title)||!text(f.description)||!text(f.gate)||!Array.isArray(f.steps)||!f.steps.length)throw Error('Invalid phase '+f.id);
   phases.add(f.id);
   for(const s of f.steps){
    if(!safeId(s.id)||steps.has(s.id)||!text(s.title)||!text(s.body)||!text(s.evidence)||!text(s.source)||typeof s.optional!=='boolean'||!Array.isArray(s.refs))throw Error('Invalid step '+s.id);
    if(s.body.length<100||(!s.refs.length&&!text(s.coverageGap)&&!text(s.coverageNote))||!/(advance|close only)/.test(s.evidence))throw Error('Missing depth or coverage '+s.id);
    if(s.coverageGap!==undefined&&s.coverageGap!==null&&!text(s.coverageGap))throw Error('Invalid coverage gap '+s.id);
    steps.add(s.id);
    const seen=new Set();
    for(const r of s.refs){
     if(seen.has(r.cardId)||registry.get(r.cardId)!==r.canonicalId||!Object.hasOwn(built.cardHtml,r.cardId)||!entries.has(r.cardId))throw Error('Broken playbook reference '+r.cardId);
     seen.add(r.cardId);
    }
   }
  }
 }
 return data;
}
function nav(root,mode){return '<nav class="pb-mode-switch" aria-label="PwnRef mode"><a data-mode-link="reference" href="'+root+'index.html"'+(mode==='reference'?' aria-current="page"':'')+'>Reference</a><a data-mode-link="playbooks" href="'+root+'playbooks/index.html"'+(mode==='playbooks'?' aria-current="page"':'')+'>Playbooks</a></nav>'}
function addShell(html,root,mode){
 return html.replace('<body data-root="'+root+'">','<body data-root="'+root+'" data-mode="'+mode+'">').replace('<div class="search-wrap">',nav(root,mode)+'\n  <div class="search-wrap">').replace('</body>','<script src="'+root+'assets/playbooks.js"></script>\n</body>');
}
const href=p=>p.id+'.html';
const required=p=>p.phases.flatMap(f=>f.steps).filter(s=>!s.optional).length;
const linkList=(data,p)=>'<a class="sidebar-home" href="./index.html"'+(!p?' aria-current="page"':'')+'>Playbook library</a><div class="sidebar-list-heading">Playbooks</div><div class="pb-sidebar-books">'+data.playbooks.map(book=>'<a class="sidebar-item pb-sidebar-book'+(p?.id===book.id?' active':'')+'" href="./'+esc(href(book))+'"'+(p?.id===book.id?' aria-current="page"':'')+'><span class="dot" aria-hidden="true"></span>'+esc(book.title)+'</a>').join('')+'</div>'+ (p?'<div class="sidebar-list-heading">Current track</div><div class="pb-sidebar-phases">'+p.phases.map((f,i)=>'<a class="sidebar-item" href="#phase-'+f.id+'"><span class="dot" aria-hidden="true"></span>'+esc(String(i+1).padStart(2,'0')+' · '+f.title)+'</a>').join('')+'</div>'+(p.contextPages?.length?'<div class="sidebar-list-heading">Lab context</div><div class="pb-sidebar-context">'+p.contextPages.map(c=>'<a class="sidebar-item" href="./'+esc(c.route)+'"><span class="dot" aria-hidden="true"></span>'+esc(c.title)+'</a>').join('')+'</div>':''):'');
function playbookShell(template,content,title,data,p){
 let html=template.replace('{{CONTENT}}',()=>content).replaceAll('{{ROOT}}','../').replace('{{TITLE}}',()=>esc(title+' — PwnRef'));
 html=addShell(html,'../','playbooks').replace('Skip to reference','Skip to playbook').replace('aria-label="Reference navigation"','aria-label="Playbook navigation"').replace('<a class="sidebar-home" href="../index.html">⌂ Reference home</a>',linkList(data,p)).replace('aria-label="Search all PwnRef entries"','aria-label="Find playbooks"').replace('placeholder="Search commands, flags, tools..."','placeholder="Find playbooks..."');
 return html;
}

function libraryOrbit(p){
 const n=p.phases.length, xs=p.phases.map((_,i)=>24+i*272/Math.max(1,n-1)),ys=p.phases.map((_,i)=>i%2?33:24);
 const phases=p.phases.map((f,i)=>{
  const x=xs[i],y=ys[i],ids=f.steps.filter(s=>!s.optional).map(s=>s.id);
  return '<g class="pb-tile-phase" data-tile-phase="'+esc(JSON.stringify(ids))+'" data-visual-state="pending"><circle class="pb-tile-node-halo" cx="'+x+'" cy="'+y+'" r="13"/><circle class="pb-tile-node-core" cx="'+x+'" cy="'+y+'" r="9"/><circle class="pb-tile-node-ring" cx="'+x+'" cy="'+y+'" r="11" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 '+x+' '+y+')"/><text x="'+x+'" y="'+(y+3)+'" text-anchor="middle">'+(i+1)+'</text></g>';
 }).join('');
 const trails=xs.slice(1).map((x,i)=>{
  const d='M'+xs[i]+' '+ys[i]+' Q'+((xs[i]+x)/2)+' '+(i%2?48:8)+' '+x+' '+ys[i+1];
  return '<g class="pb-tile-trajectory" data-visual-state="pending"><path class="pb-tile-track" d="'+d+'"/><path class="pb-tile-pulse" d="'+d+'" pathLength="100"/></g>';
 }).join('');
 return '<svg viewBox="0 0 320 57" fill="none" focusable="false">'+trails+phases+'</svg>';
}
function library(data){
 return '<section class="pb-library"><div class="pb-library-hero"><div class="overview-kicker"><span class="signal-dot"></span> METHODOLOGIES &amp; PLAYBOOKS</div><h1>Choose your workflow.</h1><p class="pb-lead">Follow a methodology at your own pace. Existing PwnRef cards stay one click away.</p><div class="pb-library-telemetry" aria-label="Library progress"><span><strong data-library-complete>0</strong> / '+data.playbooks.length+' completed</span><span><strong data-library-active>0</strong> in progress</span></div></div><div class="pb-library-grid">'+data.playbooks.map((p,i)=>'<article class="pb-library-card" data-library-state="pending" data-book-search="'+esc([p.title,p.summary,...p.tags,...(p.contextPages||[]).map(c=>c.title)].join(' ').toLowerCase())+'" data-book="'+p.id+'" data-revision="'+p.revision+'" data-required="'+required(p)+'" data-step-ids="'+esc(JSON.stringify(p.phases.flatMap(f=>f.steps).filter(s=>!s.optional).map(s=>s.id)))+'"><div class="pb-tile-heading"><span class="pb-tile-status"><i aria-hidden="true"></i><span data-tile-status>Not started</span></span><span class="pb-tile-serial" aria-hidden="true">TRACK '+String(i+1).padStart(2,'0')+'</span></div><div class="pb-tags">'+p.tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><h2><a href="'+href(p)+'">'+esc(p.title)+'</a></h2><p>'+esc(p.summary)+'</p><div class="pb-library-meta">'+p.phases.length+' phases · '+required(p)+' required steps</div><div class="pb-tile-orbit" aria-hidden="true">'+libraryOrbit(p)+'</div><div class="pb-tile-meter"><progress max="'+required(p)+'" value="0" aria-label="Playbook progress"></progress><div class="pb-tile-readout"><p class="pb-library-progress">Not started</p><span data-tile-percent aria-hidden="true">0%</span></div></div><a class="pb-primary" href="'+href(p)+'">Open playbook <span aria-hidden="true">→</span></a></article>').join('')+'</div><p id="pb-empty" hidden>No matching playbooks.</p></section>';
}

function workflow(p,entryMap){
 const total=required(p),stepCount=p.phases.flatMap(f=>f.steps).length;
 const connections=p.phases.slice(1).map((_,i)=>{
  const a=(i+.5)*1000/p.phases.length,b=(i+1.5)*1000/p.phases.length,m=(a+b)/2,d='M'+a+' 30 Q'+m+' '+(i%2?52:8)+' '+b+' 30';
  return '<g class="pb-orbit-segment" data-visual-state="pending"><path class="pb-connection" data-visual-state="pending" d="'+d+'" vector-effect="non-scaling-stroke" fill="none"/><path class="pb-orbit-tracer" d="'+d+'" pathLength="100" vector-effect="non-scaling-stroke" fill="none"/></g>';
 }).join('');
 const nav='<nav class="pb-phase-nav" aria-label="Jump to phase"><svg aria-hidden="true" viewBox="0 0 1000 60" preserveAspectRatio="none">'+connections+'</svg>'+p.phases.map((f,i)=>'<a href="#phase-'+f.id+'" data-phase-link="'+f.id+'" data-visual-state="pending"><span class="pb-node"><span class="pb-node-number">'+(i+1)+'</span><span class="pb-node-orbit" aria-hidden="true"></span><span class="pb-node-satellite" aria-hidden="true"></span></span><span>'+esc(f.title)+'</span></a>').join('')+'</nav>';
 const timeline=p.phases.map((f,i)=>'<section class="pb-phase" id="phase-'+f.id+'" data-phase="'+f.id+'"><div class="pb-phase-heading"><span class="pb-phase-number">'+String(i+1).padStart(2,'0')+'</span><div><h2>'+esc(f.title)+'</h2><p>'+esc(f.description)+'</p></div><span class="pb-phase-count" data-phase-count></span></div><div class="pb-steps">'+f.steps.map(s=>'<article class="pb-step" id="step-'+s.id+'"><label class="pb-step-title"><input type="checkbox" data-step="'+s.id+'"'+(s.optional?' data-optional="true"':'')+'><span>'+esc(s.title)+(s.optional?' <small>Optional</small>':'')+'</span></label><p>'+esc(s.body)+'</p><p class="pb-evidence"><strong>Evidence:</strong> '+esc(s.evidence)+'</p>'+(s.coverageGap?'<p class="pb-evidence"><strong>Coverage gap:</strong> '+esc(s.coverageGap)+'</p>':'')+(s.coverageNote?'<p class="pb-evidence"><strong>Coverage note:</strong> '+esc(s.coverageNote)+'</p>':'')+(s.refs.length?'<div class="pb-refs">'+s.refs.map(r=>'<button type="button" class="pb-ref" data-card="'+esc(r.cardId)+'" data-canonical="'+esc(r.canonicalId)+'" data-from="'+esc(f.title+' · '+s.title)+'"><span aria-hidden="true">↗</span> '+esc(entryMap.get(r.cardId).title)+'</button>').join('')+'</div>':'')+'</article>').join('')+'</div><div class="pb-gate" data-gate><span class="pb-gate-icon" aria-hidden="true">◆</span><div><strong>Checkpoint</strong><p>'+esc(f.gate)+'</p><span data-gate-status>Not all required steps completed</span></div></div></section>').join('');
 const context=p.contextPages?.length?'<nav class="pb-context-links" aria-label="Lab context">'+p.contextPages.map(c=>'<a href="./'+esc(c.route)+'"><span aria-hidden="true">↗</span><strong>'+esc(c.title)+'</strong><small>Source-backed lab context</small></a>').join('')+'</nav>':'';
 return '<section class="pb-workflow" data-playbook="'+p.id+'" data-revision="'+p.revision+'" data-total="'+total+'"><div class="pb-workspace-head"><a class="pb-back" href="./index.html">← Playbook library</a><div class="overview-kicker">WORKFLOW · '+p.phases.length+' PHASES · '+stepCount+' STEPS</div><h1>'+esc(p.title)+'</h1><p class="pb-lead">'+esc(p.summary)+'</p>'+context+'</div><div class="pb-mission-dock" aria-label="Playbook progress and phase navigation"><div class="pb-progress-box"><div><span class="pb-mission-label" aria-hidden="true"><span class="pb-mission-beacon"></span> MISSION CONTROL</span><strong id="pb-progress-text" aria-live="polite">0 / '+total+' required steps</strong><span id="pb-mission-percent" aria-hidden="true">0%</span><span id="pb-storage-note" role="status"></span></div><progress id="pb-progress" max="'+total+'" value="0" aria-labelledby="pb-progress-text"></progress><button type="button" id="pb-reset">Reset progress</button></div>'+nav+'</div><div class="pb-timeline">'+timeline+'</div></section>';
}
function crtpSourceBody(source,path){
 const match=source.match(/<body>\s*<div class="wrap">([\s\S]*)<\/div>\s*<\/body>/i);
 if(!match)throw Error('CRTP source body '+path);
 return match[1].trim();
}
function contextPage(template,data,p,c,source,crtp){
 const cards=crtp.cards.filter(card=>card.context===(c.id==='attack-report'?'report':'environment'));
 if(!cards.length)throw Error('CRTP context cards '+c.id);
 const content='<section class="crtp-context-page" data-crtp-context="'+esc(c.id)+'"><div class="pb-workspace-head"><a class="pb-back" href="./'+esc(href(p))+'">← '+esc(p.title)+'</a><div class="overview-kicker">CRTP LAB CONTEXT · NATIVE PWNREF CARDS</div><h1>'+esc(c.title)+'</h1><p class="pb-lead">The owner source is preserved under data/crtp; this view molds it into the normal PwnRef card, Copy/Star and Technical details scheme without changing the offensive commands.</p></div>'+crtpCardsSection(cards,c.title,c.id==='attack-report'?'Full source attack path rendered as twenty native PwnRef cards.':'Lab topology, credentials, trusts and directory data rendered as native PwnRef reference cards.')+'</section>';
 return playbookShell(template,content,c.title,data,p);
}
const inspector='<dialog id="pb-inspector" class="pb-inspector" aria-labelledby="pb-inspector-title"><div class="pb-inspector-header"><div><h2 id="pb-inspector-title">Reference inspector</h2><p id="pb-inspector-context"></p></div><button type="button" id="pb-inspector-close" aria-label="Close reference inspector">×</button></div><div id="pb-inspector-card" class="pb-inspector-card"></div><a id="pb-full-reference" class="pb-full-reference" href="../index.html">Open full reference ↗</a></dialog>';
export function extendPlaybooks(built,read){
 const template=read('site/layout.html'),crtp=registerCrtpCards(built,read),data=validatePlaybooks(JSON.parse(read('data/playbooks.json')),built),entryMap=new Map(built.entries.map(e=>[e.id,e]));
 for(const [path,html] of [...built.pages])if(path.endsWith('.html')){
  const root=path.includes('/')?'../':'./';built.pages.set(path,addShell(html,root,'reference'));
 }
 built.pages.set(crtp.referenceRoute,crtpReferencePage(template,crtp));
 built.pages.set('playbooks/index.html',playbookShell(template,library(data),'Playbooks',data));
 for(const p of data.playbooks){
  let html=playbookShell(template,workflow(p,entryMap),p.title,data,p);
  html=html.replace('</body>',inspector+'\n</body>');
  built.pages.set('playbooks/'+href(p),html);
  for(const c of p.contextPages||[]){
   const source=read(c.sourceFile);
   if(!source.includes('<title>CRTP Lab')||!source.includes('isolated lab'))throw Error('CRTP source verification '+c.sourceFile);
   built.pages.set('playbooks/'+c.route,contextPage(template,data,p,c,source,crtp));
  }
 }
 return built;
}
