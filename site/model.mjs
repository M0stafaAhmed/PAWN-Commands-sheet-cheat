/* Pure model/build layer, independently testable without DOM or filesystem. */
export function assemble(read) {
  const integration=JSON.parse(read('data/catalog.json'));
  const {manifest,codex,canonicalEntries,codexSources}=integration;
  if(integration.schemaVersion!==1||!Array.isArray(canonicalEntries)||!codexSources)throw Error('Catalog schema');
  const byOriginal=new Map(), canonicalIds=new Set();
  for(const c of canonicalEntries){
    if(!/^CANON-[a-z0-9-]+$/.test(c.id)||canonicalIds.has(c.id)||!['GROUP','SEPARATE'].includes(c.decision)||!c.variants.length||((c.decision==='GROUP')!==(c.variants.length>1)))throw Error('Canonical identity '+c.id);
    canonicalIds.add(c.id);
    for(const v of c.variants){if(byOriginal.has(v.id)||!v.source||!v.rationale||!Number.isInteger(v.source.start)||!Number.isInteger(v.source.end)||v.source.end<v.source.start)throw Error('Variant identity '+v.id);byOriginal.set(v.id,{canonical:c,v});}
  }
  if(byOriginal.size!==495)throw Error('Original identity coverage');
  const enrichmentFields=['prerequisites','expected_output','error_handling','alternatives'];
  const enrichmentKeys=[...enrichmentFields,'warning_flag','enrichment_status','enrichment_sources','enrichment_reviewed_on'];
  const brief=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=280;
  let reviewedCount=0,warningOnlyCount=0,defensiveOnlyCount=0,limitedReviewCount=0;
  for(const [id,{v}] of byOriginal){
    const present=enrichmentKeys.some(k=>Object.hasOwn(v,k));
    if(!present)continue;
    if(!['card','child'].includes(v.kind)||!integration.phase5)throw Error('Unexpected Phase 5 enrichment '+id);
    const validSources=Array.isArray(v.enrichment_sources)&&v.enrichment_sources.length>0&&new Set(v.enrichment_sources).size===v.enrichment_sources.length&&v.enrichment_sources.every(x=>typeof x==='string'&&/^https:\/\/[^\s]+$/.test(x));
    const validWarning=v.warning_flag===null||(brief(v.warning_flag)&&v.warning_flag.startsWith('⚠️ Deprecation Note:'));
    if(!validSources||!validWarning||!/^\d{4}-\d{2}-\d{2}$/.test(v.enrichment_reviewed_on||''))throw Error('Phase 5 evidence '+id);
    if(['reviewed','defensive_only','limited_review'].includes(v.enrichment_status)){
      if(!enrichmentFields.every(k=>brief(v[k])))throw Error('Phase 5 fields '+id);
      if(v.enrichment_status==='reviewed')reviewedCount++;else if(v.enrichment_status==='defensive_only')defensiveOnlyCount++;else limitedReviewCount++;
    }else if(v.enrichment_status==='warning_only'){
      if(v.warning_flag===null||enrichmentFields.some(k=>Object.hasOwn(v,k)))throw Error('Phase 5 warning-only '+id);
      warningOnlyCount++;
    }else throw Error('Phase 5 review status '+id);
  }
  if(integration.phase5){
    const p=integration.phase5, total=[...byOriginal.values()].filter(({v})=>['card','child'].includes(v.kind)).length;
    if(p.version!==1||!['in_progress','complete'].includes(p.status)||!(/^[0-9a-f]{40}$/).test(p.baseline||'')||p.total_cards!==total||p.reviewed_cards!==reviewedCount||p.warning_only_cards!==warningOnlyCount||(p.defensive_only_cards??0)!==defensiveOnlyCount||(p.limited_review_cards??0)!==limitedReviewCount||(p.status==='complete'&&(reviewedCount!==total||warningOnlyCount!==0)))throw Error('Phase 5 completeness');
  }
  function appendEnrichment(id,card){
    const v=byOriginal.get(id)?.v;
    if(!v?.enrichment_status)return card;
    const labels=['Prerequisites','Expected output','Error handling','Alternatives'];
    const lines=enrichmentFields.flatMap((k,i)=>v[k]?[('<div class="phase5-field"><dt>'+labels[i]+'</dt><dd>'+esc(v[k])+'</dd></div>')]:[]);
    const warning=v.warning_flag?'<p class="phase5-warning"><strong>'+esc(v.warning_flag)+'</strong></p>':'';
    const scope={
      reviewed:['Documentation reviewed',''],
      warning_only:['Warning only','Warning-only review; other fields pending'],
      defensive_only:['Defensive review','Defensive review only; original command behavior not validated'],
      limited_review:['Limited review','Limited documentation review; original command compatibility or behavior unresolved']
    }[v.enrichment_status];
    const links=v.enrichment_sources.map((url,i)=>'<a href="'+esc(url)+'" rel="noopener noreferrer">Source '+(i+1)+' · '+esc(url.slice(8).split(/[/?#]/)[0])+'</a>').join('');
    const evidence='<div class="phase5-evidence"><p>Upstream review: <time datetime="'+esc(v.enrichment_reviewed_on)+'">'+esc(v.enrichment_reviewed_on)+'</time></p><div class="phase5-sources">'+links+'</div></div>';
    const content='<div class="cmd-desc phase5-enrichment" data-review="'+esc(v.enrichment_status)+'">'+warning+'<details class="phase5-details"><summary><span class="phase5-summary-label">Technical details</span><span class="phase5-review-label">'+scope[0]+'</span></summary>'+(lines.length?'<dl class="phase5-fields">'+lines.join('')+'</dl>':'')+evidence+'</details>'+(scope[1]?'<p class="phase5-scope">'+scope[1]+'</p>':'')+'</div>';
    const i=card.lastIndexOf('</div>');
    if(i<0)throw Error('Phase 5 card structure '+id);
    return card.slice(0,i)+content+card.slice(i);
  }
  function sourceText(g,start,end){
    const s=codexSources[g.file];if(!s||s.blob!==g.blob||s.ref!==g.ref||s.repository!==codex.repository||typeof s.text!=='string')throw Error('Source snapshot '+g.file);
    const lines=s.text.split('\n');
    if(start<1||end<start||end>lines.length)throw Error('Source span '+g.id);
    return lines.slice(start-1,end).join('\n');
  }
  const home=read('index.html'), template=read('site/layout.html');
  const sectionPattern=/<section class="tool-section" id="([^"]+)" data-category="([^"]+)">[\s\S]*?<\/section>/g;
  const slots=[...home.matchAll(/\{\{SECTION:([a-z0-9-]+)\}\}/g)].map(x=>x[1]);
  const clean=s=>s.replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&').trim();
  const attr=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const entries=[],favorites=[],pages=new Map(),nav=[],cardHtml=Object.create(null),importedCards=Object.create(null);
  const placement=JSON.parse(read('data/card-placement.json'));
  const originalPages=new Map(manifest.sections.map(s=>[s.anchor,s.module]));
  const routeFor=slug=>originalPages.get(slug)||('tools/'+slug+'.html');
  const titleFor=slug=>manifest.sections.find(s=>s.anchor===slug)?.title||placement.additionalPages[slug]?.[0];
  const groupPlacement=new Map(codex.groups.map(g=>[g.id,placement.groups[g.id]]));
  if(placement.version!==1||groupPlacement.size!==73||Object.keys(placement.groups).length!==73||[...groupPlacement.values()].some(slug=>!titleFor(slug)))throw Error('Presentation placement');
  const routes=new Map();
  for(const s of manifest.sections){routes.set(s.id,s.module+'#'+s.anchor);for(const c of s.cards)routes.set(c.id,s.module+'#'+c.id);}
  for(const g of codex.groups){const route=routeFor(groupPlacement.get(g.id));routes.set(g.id,route+'#'+g.id);for(const c of g.children)routes.set(c.id,route+'#'+c.id);}
  for(const c of canonicalEntries){const v=c.variants[0];routes.set(c.id,routes.get(v.id).split('#')[0]+'#'+c.id);}
  const groupsByPage=new Map(), canonByPage=new Map();
  for(const g of codex.groups){const slug=groupPlacement.get(g.id);if(!groupsByPage.has(slug))groupsByPage.set(slug,[]);groupsByPage.get(slug).push(g);}
  for(const c of canonicalEntries){const path=routes.get(c.id).split('#')[0];if(!canonByPage.has(path))canonByPage.set(path,[]);canonByPage.get(path).push(c);}
  function inline(s){
    return esc(s).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');
  }
  function extractOriginalCards(html){
    for(const start of html.matchAll(/<div class="cmd-card" id="([^"]+)"/g)){
      const tail=html.slice(start.index),tags=tail.matchAll(/<div(?:\s[^>]*|)>|<\/div>/g);let depth=0,end=0;
      for(const tag of tags){depth+=tag[0].startsWith('</')?-1:1;if(depth===0){end=tag.index+tag[0].length;break}}
      if(!end||cardHtml[start[1]])throw Error('Card extraction '+start[1]);
      cardHtml[start[1]]=tail.slice(0,end);
    }
  }
  function classify(source){
    let fence=null;
    return source.split('\n').map(line=>{const m=line.match(/^\s*(\x60{3,}|~{3,})(.*)$/);if(m&&(!fence||(m[1][0]===fence[0]&&m[1].length>=fence.length&&!m[2].trim()))){fence=fence?null:m[1];return 'fence';}return fence?'code':'prose';});
  }
  const lineTypes=Object.fromEntries(Object.entries(codexSources).map(([file,s])=>[file,classify(s.text)]));
  function canonicalPanels(path){
    const rows=canonByPage.get(path)||[];
    return '<details class="page-jumps canonical-links"><summary>Canonical references · '+rows.length+'</summary>'+rows.map(c=>'<div id="'+esc(c.id)+'" class="canonical-reference"><strong>'+esc(c.title)+'</strong><p>'+esc(c.rationale)+'</p><p>'+c.variants.map(v=>'<a href="../'+esc(routes.get(v.id))+'">'+esc(v.id+' · '+v.title)+'</a>').join(' · ')+'</p></div>').join('')+'</details>';
  }
  const canonicalLink=(id,prefix)=>{const item=byOriginal.get(id);if(!item)throw Error('Missing canonical '+id);return '<a href="'+prefix+esc(routes.get(item.canonical.id))+'">'+esc(item.canonical.id)+'</a>';};
  const copyValues=Object.create(null),favoriteValues=Object.create(null);
  // Preserve the original JS string argument without executing source JavaScript.
  function decodeCopy(raw){
    const quoted=raw.startsWith('\\"')&&raw.endsWith('\\"');
    let body=quoted?raw.slice(2,-2):raw.startsWith("'")&&raw.endsWith("'")?raw.slice(1,-1):null;
    if(body===null)throw Error('Unrecognized original clipboard literal');
    body=body.replace(/\\([\\'"nrt])/g,(_,c)=>({n:'\n',r:'\r',t:'\t'}[c]??c));
    return attr(body);
  }
  if(slots.length!==34||manifest.sections.length!==34||new Set(slots).size!==34||slots.some((id,i)=>id!==manifest.sections[i].anchor))throw Error('section count/order');
  const aliases={shells:'reverse shell shells shell upgrade',netcat:'nc',nmap:'nmap',hashcat:'hashcat',john:'john the ripper',sqlmap:'sqlmap',burp:'burp suite',crackmapexec:'netexec nxc crackmapexec',aircrack:'aircrack-ng'};
  const related={nmap:['R14','R15','P04'],hashcat:['PW-john','T08'],john:['PW-hashcat','T08'],hydra:['PW-crackmapexec','T09'],crackmapexec:['PW-hydra','T09'],sqlmap:['W05'],burp:['B01','B02','B03','B04','B05','B06','B07','B08']};
  const groupById=new Map(codex.groups.map(g=>[g.id,g]));
  const sectionById=new Map(manifest.sections.map(s=>[s.id,s]));
  function relatedHref(id){if(groupById.has(id))return routes.get(id);const s=sectionById.get(id);if(!s)throw Error('related ID '+id);return s.module?s.module+'#'+s.anchor:'index.html#'+s.anchor;}
  const rootTitle='PwnRef — Penetration Testing Command Reference';
  function page(content,root,title){return template.replace('{{CONTENT}}',()=>content).replaceAll('{{ROOT}}',root).replace('{{TITLE}}',()=>esc(title));}
  let migration;
  const baseToolMarkup=new Map();
  for(let i=0;i<manifest.sections.length;i++){
    const s=manifest.sections[i];if(s.id!=='PW-'+s.anchor||s.module!=='tools/'+s.anchor+'.html')throw Error('section identity');
    const canonical=read(s.module).trimEnd();
    const match=[...canonical.matchAll(sectionPattern)];
    if(match.length!==1||match[0][0]!==canonical||match[0][1]!==s.anchor||match[0][2]!==s.category)throw Error('module identity mismatch '+s.id);
    const starts=[...canonical.matchAll(/<div class="cmd-card"(?=[\s>])/g)];
    if(starts.length!==s.cards.length)throw Error('card count '+s.id);
    const route=s.module||'index.html', terms=s.title+' '+s.category+' '+(aliases[s.anchor]||'');
    entries.push({id:s.id,title:s.title,href:route+'#'+s.anchor,search:terms+' '+clean(canonical),source:{file:manifest.file,start:s.start,end:s.end}});
    const category=nav.find(x=>x.label===s.category)||(()=>{const x={label:s.category,items:[]};nav.push(x);return x;})();
    category.items.push({id:s.anchor,label:s.title,href:route+'#'+s.anchor});
    for(let j=0;j<starts.length;j++){
      const item=s.cards[j],start=starts[j].index,end=starts[j+1]?.index??canonical.length,chunk=canonical.slice(start,end),tag=chunk.slice(0,chunk.indexOf('<div class="cmd-card-header">'));
      if(item.id!==s.id+'-'+String(j+1).padStart(2,'0'))throw Error('stable card ID '+item.id);
      const key=tag.match(/data-cmd="([^"]*)"/)?.[1], label=clean(chunk.match(/<span class="cmd-label">([\s\S]*?)<\/span>/)?.[1]||'');
      if(label!==item.label)throw Error('label mismatch '+item.id);
      const code=clean(chunk.match(/<div class="cmd-code">([\s\S]*?)<\/div>/)?.[1]||''), desc=clean(chunk.match(/<div class="cmd-desc">([\s\S]*?)<\/div>/)?.[1]||'');
      const rawCopy=chunk.match(/<button class="cmd-btn" onclick="copyCmd\(this,([\s\S]*?)\)">copy<\/button>/)?.[1];
      if(rawCopy===undefined)throw Error('Clipboard source missing '+item.id);
      copyValues[item.id]=decodeCopy(rawCopy);
      const text=terms+' '+label+' '+code+' '+desc+' '+(key?attr(key):'')+' '+copyValues[item.id];
      entries.push({id:item.id,title:label+' · '+s.title,href:route+'#'+item.id,search:text,source:{file:manifest.file,start:item.start,end:item.end}});
      if(item.favorite){
        if(key===undefined)throw Error('missing favorite key '+item.id);
        const f={cardId:item.id,cmd:attr(key),desc:attr(tag.match(/data-desc="([^"]*)"/)?.[1]||''),label}; favorites.push(f);favoriteValues[item.id]={cmd:f.cmd,desc:f.desc,label:f.label};
        if(f.cmd.includes('REDACTED_TEST_PASSWORD')){
          const split=f.cmd.split('REDACTED_TEST_PASSWORD');if(split.length!==2||migration)throw Error('migration shape');
          migration={label,canonical:f.cmd,prefix:split[0],suffix:split[1],oldLength:12,oldFingerprint:'8c612adb'};
        }
      }
    }
    let j=0;
    let identified=canonical.replace(/<div class="cmd-card"(?=[\s>])/g,()=>{const id=s.cards[j++].id;return '<div class="cmd-card" id="'+id+'" data-canonical-id="'+esc(byOriginal.get(id).canonical.id)+'"';})
      .replace(/<button class="cmd-btn" onclick="copyCmd\(this,[\s\S]*?\)">copy<\/button>/g,'<button class="cmd-btn" onclick="copyCard(this)" aria-label="Copy command">copy</button>')
      .replace(/<button class="cmd-btn fav-btn"/g,'<button class="cmd-btn fav-btn" aria-label="Save command to favorites" aria-pressed="false"');
    // Related links are navigational only. Root-relative prefixes are resolved per rendered page.
    const rel=(related[s.anchor]||[]).map(id=>({id,href:relatedHref(id)}));
    const breadcrumb='<nav class="tool-breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Reference home</a><span aria-hidden="true">/</span><span>'+esc(s.category)+'</span><span aria-hidden="true">/</span><span aria-current="page">'+esc(s.title)+'</span></nav>';
    const jumpList=s.cards.length?'<details class="page-jumps"><summary>On this page · '+s.cards.length+' cards</summary><ul>'+s.cards.map(c=>'<li><a href="#'+esc(c.id)+'">'+esc(c.label)+'</a></li>').join('')+'</ul></details>':'';
    const links=rel.length?'<nav class="related-links" aria-label="Related entries"><h2>Related entries</h2>'+rel.map(x=>'<a href="../'+esc(x.href)+'">'+esc(groupById.get(x.id)?.title||sectionById.get(x.id)?.title||x.id)+' <span>'+esc(x.id)+'</span></a>').join('')+'</nav>':'';
    const neighbors=[manifest.sections[i-1],manifest.sections[i+1]];
    const pager='<nav class="tool-pager" aria-label="Adjacent tools">'+neighbors.map((n,j)=>n?'<a href="../'+esc(n.module)+'#'+esc(n.anchor)+'"><span>'+ (j===0?'Previous tool':'Next tool')+'</span><strong>'+esc(n.title)+'</strong></a>':'<span></span>').join('')+'</nav>';
    extractOriginalCards(identified);
    for(const item of s.cards){
      const before=cardHtml[item.id], after=appendEnrichment(item.id,before);
      if(after!==before){
        if(!identified.includes(before))throw Error('Phase 5 original card '+item.id);
        identified=identified.replace(before,()=>after);cardHtml[item.id]=after;
      }
    }
    baseToolMarkup.set(s.module,{s,breadcrumb,jumpList,identified,links,pager});
  }
  if(codex.groups.length!==73||codex.groups.reduce((n,g)=>n+g.children.length,0)!==247)throw Error('Codex population');
  const groupMarkup=new Map();
  const sourceLink=(g,start,end)=>'https://github.com/'+codex.repository+'/blob/'+g.ref+'/'+g.file+'#L'+start+(end===start?'':'-L'+end);
  for(const g of codex.groups){
    const path=routeFor(groupPlacement.get(g.id)),types=lineTypes[g.file];
    const lines=codexSources[g.file].text.split('\n');
    const groupText=sourceText(g,g.start,g.end);
    const first=codex.groups.find(x=>x.file===g.file);
    const preamble=first.id===g.id&&g.start>1?sourceText(g,1,g.start-1):'';
    const covered=new Set(g.children.flatMap(c=>Array.from({length:c.end-c.start+1},(_,i)=>c.start+i)));
    const context=lines.slice(g.start,g.end).filter((l,i)=>types[g.start+i]==='prose'&&!covered.has(g.start+i+1)&&l.trim()).join('\n');
    const intro=lines.slice(g.start,g.end).filter((l,i)=>g.start+i+1<g.children[0].start&&types[g.start+i]==='prose'&&l.trim()).join('\n');
    const terms=g.id+' '+g.title+' '+g.aliases+' '+titleFor(groupPlacement.get(g.id))+' '+g.children.map(c=>c.label).join(' ')+' '+preamble+' '+groupText;
    entries.push({id:g.id,title:g.title,href:routes.get(g.id),search:terms,source:{file:g.file,start:g.start,end:g.end}});
    let html='<div class="integrated-group" id="'+esc(g.id)+'"><h2>'+esc(g.title)+'</h2><p class="cmd-desc">'+esc(g.id)+' · '+canonicalLink(g.id,'../')+' · <a href="'+esc(sourceLink(g,g.start,g.end))+'">Original source</a></p>';
    if(preamble.trim())html+='<details class="page-jumps"><summary>Reference file context</summary><p class="cmd-desc">'+inline(preamble)+'</p></details>';
    if(context)html+='<div class="cmd-desc group-context">'+inline(context)+'</div>';
    html+='<div class="card-grid">';
    for(const c of g.children){
      const value=sourceText(g,c.start,c.end),kinds=types.slice(c.start-1,c.end);
      const kind=kinds.every(k=>k==='code')?'code':kinds.every(k=>k==='prose')?'procedure':null;
      if(!kind||!value.trim())throw Error('Unparsed source child '+c.id);
      const canonical=byOriginal.get(c.id).canonical,description=intro||context||g.title,label=c.label+' · '+g.title;
      const provenance='<span class="card-provenance">'+esc(c.id)+' · '+(kind==='code'?'Source example':'Procedure / reference text')+' · <a href="'+esc(sourceLink(g,c.start,c.end))+'">Source L'+c.start+'–'+c.end+'</a> · '+canonicalLink(c.id,'../')+'</span>';
      let card='<div class="cmd-card" id="'+esc(c.id)+'" data-card-id="'+esc(c.id)+'" data-canonical-id="'+esc(canonical.id)+'" data-content-kind="'+kind+'"><div class="cmd-card-header"><span class="cmd-label">'+esc(c.label)+'</span><div class="cmd-actions"><button class="cmd-btn fav-btn" aria-label="Save command to favorites" aria-pressed="false" onclick="toggleFav(this)">★</button><button class="cmd-btn" onclick="copyCard(this)" aria-label="'+(kind==='code'?'Copy command':'Copy reference text')+'">copy</button></div></div><div class="cmd-body"><div class="cmd-code">'+(kind==='code'?esc(value):inline(value))+'</div><div class="cmd-desc">'+inline(description)+'<br>'+provenance+'</div></div></div>';
      card=appendEnrichment(c.id,card);
      copyValues[c.id]=value;favoriteValues[c.id]={cmd:value,desc:description,label,cardId:c.id};
      importedCards[c.id]={kind,value,description,groupId:g.id,canonicalId:canonical.id,href:routes.get(c.id)};
      cardHtml[c.id]=card;
      entries.push({id:c.id,title:label,href:routes.get(c.id),search:g.id+' '+g.title+' '+g.aliases+' '+titleFor(groupPlacement.get(g.id))+' '+c.id+' '+c.label+' '+value,source:{file:g.file,start:c.start,end:c.end}});
      html+=card;
    }
    groupMarkup.set(g.id,html+'</div></div>');
  }
  function colocatedLinks(path){
    const ids=new Set([...routes].filter(([id,href])=>!id.startsWith('CANON-')&&href.split('#')[0]===path).map(([id])=>id));
    const relatedVariants=new Map();
    for(const c of canonicalEntries)if(c.variants.some(v=>ids.has(v.id)))for(const v of c.variants)if(!ids.has(v.id))relatedVariants.set(v.id,v);
    if(!relatedVariants.size)return '';
    const mirrors=[...relatedVariants.values()].filter(v=>importedCards[v.id]&&manifest.sections.some(s=>s.module===path));
    const cards=mirrors.length?'<div class="integrated-group"><h2>Shared canonical command variants</h2><div class="card-grid">'+mirrors.map(v=>cardHtml[v.id].replace('id="'+v.id+'"','id="related-'+v.id+'"')).join('')+'</div></div>':'';
    return cards+'<div class="related-links"><h2>Related canonical variants on other tool pages</h2>'+[...relatedVariants.values()].map(v=>'<a href="../'+esc(routes.get(v.id))+'">'+esc(v.title)+' <span>'+esc(v.id)+'</span></a>').join('')+'</div>';
  }
  for(const [path,{s,breadcrumb,jumpList,identified,links,pager}] of baseToolMarkup){
    const groups=groupsByPage.get(s.anchor)||[];
    const addition=groups.length?'<h2 class="section-title integrated-heading">Related command &amp; procedure variants</h2>'+groups.map(g=>groupMarkup.get(g.id)).join(''):'';
    pages.set(path,page(breadcrumb+jumpList+identified.replace('</section>',()=>addition+colocatedLinks(path)+'<p class="cmd-desc">Canonical reference: '+canonicalLink(s.id,'../')+'</p>'+links+canonicalPanels(path)+'</section>')+pager,'../',s.title+' — PwnRef'));
  }
  for(const [slug,[title,category]] of Object.entries(placement.additionalPages)){
    const groups=groupsByPage.get(slug)||[];
    if(!groups.length)throw Error('Empty topic '+slug);
    const path=routeFor(slug),cat=nav.find(c=>c.label===category)||(()=>{const c={label:category,items:[]};nav.push(c);return c;})();
    cat.items.push({id:slug,label:title,href:path+'#'+slug,newTopic:true});
    const html='<nav class="tool-breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Reference home</a><span aria-hidden="true">/</span><span>'+esc(category)+'</span><span aria-hidden="true">/</span><span aria-current="page">'+esc(title)+'</span></nav><section class="tool-section" id="'+esc(slug)+'" data-category="'+esc(category)+'"><div class="section-header"><div class="section-title-wrap"><div class="section-cat">'+esc(category)+'</div><h1 class="section-title">'+esc(title)+'</h1></div></div>'+groups.map(g=>groupMarkup.get(g.id)).join('')+colocatedLinks(path)+canonicalPanels(path)+'</section>';
    pages.set(path,page(html,'../',title+' — PwnRef'));
  }
  const catalog='<section class="reference-overview" id="overview" aria-labelledby="overview-title"><div class="overview-kicker"><span class="signal-dot"></span> PERSONAL COMMAND REFERENCE</div><h1 id="overview-title">Find the right command.</h1><p>Search the unified reference, or choose a tool or topic below.</p><div class="overview-stats"><span><strong>'+(manifest.sections.length+Object.keys(placement.additionalPages).length)+'</strong> tools &amp; topics</span><span><strong>'+Object.keys(cardHtml).length+'</strong> reference cards</span><span><strong>'+Object.keys(favoriteValues).length+'</strong> saveable cards</span><span><strong>'+(entries.length+canonicalEntries.length)+'</strong> indexed records</span></div><div class="catalog-grid">'+nav.map(c=>'<div class="catalog-group"><h2>'+esc(c.label)+'</h2><div>'+c.items.map(item=>'<a id="'+esc(item.id)+'" '+(item.newTopic?'':'data-legacy-route ')+'href="./'+esc(item.href)+'">'+esc(item.label)+'<span aria-hidden="true">↗</span></a>').join('')+'</div></div>').join('')+'</div></section>';
  const legacy='<details class="legacy-bookmarks"><summary>Legacy command bookmarks</summary><ul>'+manifest.sections.flatMap(s=>s.cards.map(c=>'<li><a id="'+esc(c.id)+'" data-legacy-route href="./'+esc(s.module)+'#'+esc(c.id)+'">'+esc(s.title+' · '+c.label)+'</a></li>')).join('')+'</ul></details>';
  pages.set('index.html',page(catalog+legacy,'./',rootTitle));
  if(entries.length!==495||new Set(entries.map(x=>x.id)).size!==495||favorites.length!==140||new Set(favorites.map(f=>f.cmd)).size!==140||!migration)throw Error('index or favorite population');
  const originals=new Map(entries.map(e=>[e.id,e]));
  for(const e of entries){
    const row=byOriginal.get(e.id);if(!row||routes.get(e.id)!==e.href||row.v.source.file!==e.source.file||row.v.source.start!==e.source.start||row.v.source.end!==e.source.end)throw Error('Variant locator '+e.id);
    e.canonicalId=row.canonical.id;e.search+=' '+row.canonical.id+' '+row.canonical.title;
  }
  for(const c of canonicalEntries){
    const variants=c.variants.map(v=>{const e=originals.get(v.id);if(!e)throw Error('Unknown variant '+v.id);return e;});
    entries.push({id:c.id,title:c.title,href:routes.get(c.id),search:c.id+' '+c.title+' '+variants.map(v=>v.search).join(' '),variantIds:variants.map(v=>v.id)});
  }
  const oldIds=[...codex.groups.flatMap(g=>[g.id,...g.children.map(c=>c.id)]),...canonicalEntries.map(c=>c.id)];
  pages.set('sources.html',page('<section class="tool-section" id="source-directory"><h1 class="section-title">Reference links moved</h1><p>All cards now live on the unified tool and topic pages. <a href="./index.html">Reference home</a></p><details class="page-jumps"><summary>Legacy links</summary>'+oldIds.map(id=>'<p><a id="'+esc(id)+'" data-legacy-source href="./'+esc(routes.get(id))+'">'+esc(id)+'</a></p>').join('')+'</details></section>','./','Reference links moved — PwnRef'));
  if(entries.length!==495+canonicalEntries.length||new Set(entries.map(x=>x.id)).size!==entries.length)throw Error('Combined index population');
  for(const s of manifest.sections)if(!pages.get('index.html').includes('id="'+s.anchor+'"')||s.cards.some(c=>!pages.get('index.html').includes('id="'+c.id+'"')))throw Error('root anchor coverage');
  const root=pages.get('index.html');
  if(/class="cmd-card"/.test(root)||/class="tool-section"/.test(root))throw Error('Homepage must be catalog-only');
  for(const s of manifest.sections){const html=pages.get(s.module);if((html.match(/<section class="tool-section"/g)||[]).length!==1)throw Error('One tool section per page '+s.id);}
  if(pages.size!==36+Object.keys(placement.additionalPages).length||Object.keys(cardHtml).length!==388||Object.keys(importedCards).length!==247||Object.keys(favoriteValues).length!==387||Object.keys(copyValues).length!==388)throw Error('Card/route population');
  for(const entry of entries){const [path,anchor]=entry.href.split('#');if(!pages.has(path)||!pages.get(path).includes('id="'+anchor+'"'))throw Error('Search destination '+entry.id);}
  pages.set('assets/catalog.js','window.PWNREF_DATA='+JSON.stringify({entries,navigation:nav,favoriteMigration:migration,copyValues,favoriteValues,cardHtml}).replace(/</g,'\\u003c')+';\n');
  return {pages,entries,favorites,manifest,codex,migration,copyValues,favoriteValues,integration,cardHtml,importedCards,placement};
}
