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
  const entries=[],favorites=[],pages=new Map(),nav=[];
  const canonicalLink=(id,prefix)=>{const item=byOriginal.get(id);if(!item)throw Error('Missing canonical '+id);return '<a href="'+prefix+'sources.html#'+esc(item.canonical.id)+'">'+esc(item.canonical.id)+'</a>';};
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
  function relatedHref(id){if(groupById.has(id))return 'sources.html#'+id;const s=sectionById.get(id);if(!s)throw Error('related ID '+id);return s.module?s.module+'#'+s.anchor:'index.html#'+s.anchor;}
  const rootTitle='PwnRef — Penetration Testing Command Reference';
  function page(content,root,title){return template.replace('{{CONTENT}}',()=>content).replaceAll('{{ROOT}}',root).replace('{{TITLE}}',()=>esc(title));}
  let migration;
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
    const identified=canonical.replace(/<div class="cmd-card"(?=[\s>])/g,()=>{const id=s.cards[j++].id;return '<div class="cmd-card" id="'+id+'" data-canonical-id="'+esc(byOriginal.get(id).canonical.id)+'"';})
      .replace(/<button class="cmd-btn" onclick="copyCmd\(this,[\s\S]*?\)">copy<\/button>/g,'<button class="cmd-btn" onclick="copyCard(this)" aria-label="Copy command">copy</button>')
      .replace(/<button class="cmd-btn fav-btn"/g,'<button class="cmd-btn fav-btn" aria-label="Save command to favorites" aria-pressed="false"');
    // Related links are navigational only. Root-relative prefixes are resolved per rendered page.
    const rel=(related[s.anchor]||[]).map(id=>({id,href:relatedHref(id)}));
    const breadcrumb='<nav class="tool-breadcrumb" aria-label="Breadcrumb"><a href="../index.html">Reference home</a><span aria-hidden="true">/</span><span>'+esc(s.category)+'</span><span aria-hidden="true">/</span><span aria-current="page">'+esc(s.title)+'</span></nav>';
    const jumpList=s.cards.length?'<details class="page-jumps"><summary>On this page · '+s.cards.length+' cards</summary><ul>'+s.cards.map(c=>'<li><a href="#'+esc(c.id)+'">'+esc(c.label)+'</a></li>').join('')+'</ul></details>':'';
    const links=rel.length?'<nav class="related-links" aria-label="Related entries"><h2>Related entries</h2>'+rel.map(x=>'<a href="../'+esc(x.href)+'">'+esc(groupById.get(x.id)?.title||sectionById.get(x.id)?.title||x.id)+' <span>'+esc(x.id)+'</span></a>').join('')+'</nav>':'';
    const neighbors=[manifest.sections[i-1],manifest.sections[i+1]];
    const pager='<nav class="tool-pager" aria-label="Adjacent tools">'+neighbors.map((n,j)=>n?'<a href="../'+esc(n.module)+'#'+esc(n.anchor)+'"><span>'+ (j===0?'Previous tool':'Next tool')+'</span><strong>'+esc(n.title)+'</strong></a>':'<span></span>').join('')+'</nav>';
    pages.set(s.module,page(breadcrumb+jumpList+identified.replace('</section>',()=>'<p class="cmd-desc">Canonical reference: '+canonicalLink(s.id,'../')+'</p>'+links+'</section>')+pager,'../',s.title+' — PwnRef'));
  }
  const catalog='<section class="reference-overview" id="overview" aria-labelledby="overview-title"><div class="overview-kicker"><span class="signal-dot"></span> PERSONAL COMMAND REFERENCE</div><h1 id="overview-title">Find the right command.</h1><p>Search every indexed entry from any page, or choose a tool below. Each tool opens its own reference page.</p><div class="overview-stats"><span><strong>'+manifest.sections.length+'</strong> tools &amp; sections</span><span><strong>'+favorites.length+'</strong> saveable cards</span><span><strong>'+(entries.length+codex.groups.length+codex.groups.reduce((n,g)=>n+g.children.length,0)+canonicalEntries.length)+'</strong> indexed records</span></div><div class="catalog-grid">'+nav.map(c=>'<div class="catalog-group"><h2>'+esc(c.label)+'</h2><div>'+c.items.map(item=>'<a id="'+esc(item.id)+'" data-legacy-route href="./'+esc(item.href)+'">'+esc(item.label)+'<span aria-hidden="true">↗</span></a>').join('')+'</div></div>').join('')+'</div></section>';
  const legacy='<details class="legacy-bookmarks"><summary>Legacy command bookmarks</summary><p>Existing links to individual cards on the old homepage now open their dedicated tool pages. Use these links if automatic forwarding is unavailable.</p><ul>'+manifest.sections.flatMap(s=>s.cards.map(c=>'<li><a id="'+esc(c.id)+'" data-legacy-route href="./'+esc(s.module)+'#'+esc(c.id)+'">'+esc(s.title+' · '+c.label)+'</a></li>')).join('')+'</ul></details>';
  pages.set('index.html',page(catalog+legacy,'./',rootTitle));
  if(codex.groups.length!==73||codex.groups.reduce((n,g)=>n+g.children.length,0)!==247)throw Error('Codex population');
  let directory='<section class="tool-section" id="source-directory"><h1 class="section-title">Source directory</h1><p>Original source text, traceable variants and canonical relationships. Source excerpts are literal reference text; nothing is executed here.</p>';
  for(const g of codex.groups){
    const groupText=sourceText(g,g.start,g.end);
    const first=codex.groups.find(x=>x.file===g.file);
    const preamble=first.id===g.id?sourceText(g,1,g.start-1):'';
    const terms=g.id+' '+g.title+' '+g.aliases+' '+g.children.map(c=>c.label).join(' ')+' '+preamble+' '+groupText;
    const sourceLink=(start,end)=>'https://github.com/'+codex.repository+'/blob/'+g.ref+'/'+g.file+'#L'+start+(end===start?'':'-L'+end);
    const link=(start,end)=>'<a href="'+esc(sourceLink(start,end))+'">Original source: L'+start+'–'+end+'</a>';
    entries.push({id:g.id,title:g.title,href:'sources.html#'+g.id,search:terms,source:{file:g.file,start:g.start,end:g.end}});
    const backlinks=Object.entries(related).filter(([,ids])=>ids.includes(g.id)).map(([id])=>'PW-'+id);
    directory+='<details class="source-group" id="'+g.id+'"><summary><strong>'+esc(g.id+' — '+g.title)+'</strong><span>'+g.children.length+' entries</span></summary><p>'+link(g.start,g.end)+'</p>'+(backlinks.length?'<p>Related: '+backlinks.map(id=>'<a href="./'+esc(relatedHref(id))+'">'+esc(id)+'</a>').join(' · ')+'</p>':'')+'<p>Canonical reference: '+canonicalLink(g.id,'./')+'</p><pre class="wf-code">'+esc(groupText)+'</pre><ul>';
    for(const c of g.children){
      entries.push({id:c.id,title:g.title+' · '+c.label,href:'sources.html#'+c.id,search:g.id+' '+g.title+' '+g.aliases+' '+c.id+' '+c.label+' '+sourceText(g,c.start,c.end),source:{file:g.file,start:c.start,end:c.end}});
      directory+='<li id="'+esc(c.id)+'">'+esc(c.id+' — '+c.label)+' · '+link(c.start,c.end)+' · '+canonicalLink(c.id,'./')+'<pre class="wf-code">'+esc(sourceText(g,c.start,c.end))+'</pre></li>';
    }directory+='</ul></details>';
  }
  if(entries.length!==495||new Set(entries.map(x=>x.id)).size!==495||favorites.length!==140||new Set(favorites.map(f=>f.cmd)).size!==140||!migration)throw Error('index or favorite population');
  const originals=new Map(entries.map(e=>[e.id,e]));
  for(const e of entries){
    const row=byOriginal.get(e.id);if(!row||row.v.href!==e.href||row.v.source.file!==e.source.file||row.v.source.start!==e.source.start||row.v.source.end!==e.source.end)throw Error('Variant locator '+e.id);
    e.canonicalId=row.canonical.id;e.search+=' '+row.canonical.id+' '+row.canonical.title;
  }
  directory+='<h2>Canonical entries</h2>';
  for(const c of canonicalEntries){
    const variants=c.variants.map(v=>{const e=originals.get(v.id);if(!e)throw Error('Unknown variant '+v.id);return e;});
    entries.push({id:c.id,title:c.title,href:'sources.html#'+c.id,search:c.id+' '+c.title+' '+variants.map(v=>v.search).join(' '),variantIds:variants.map(v=>v.id)});
    directory+='<details class="source-group canonical-entry" id="'+esc(c.id)+'"><summary><strong>'+esc(c.title)+'</strong><span>'+variants.length+' original identities</span></summary><p>'+esc(c.rationale)+'</p><ul>'+c.variants.map(v=>'<li><a href="./'+esc(v.href)+'">'+esc(v.id+' — '+v.title)+'</a> · '+esc(v.source.file+' L'+v.source.start+'–'+v.source.end)+'<p>'+esc(v.rationale)+'</p></li>').join('')+'</ul></details>';
  }
  directory+='<h2>Complete original source files</h2>';
  for(const [path,s] of Object.entries(codexSources))directory+='<details class="source-group file-snapshot"><summary>'+esc(path.split('/').at(-1))+'</summary><pre class="wf-code">'+esc(s.text)+'</pre></details>';
  directory+='</section>';pages.set('sources.html',page(directory,'./','Source directory — PwnRef'));
  if(entries.length!==495+canonicalEntries.length||new Set(entries.map(x=>x.id)).size!==entries.length)throw Error('Combined index population');
  for(const s of manifest.sections)if(!pages.get('index.html').includes('id="'+s.anchor+'"')||s.cards.some(c=>!pages.get('index.html').includes('id="'+c.id+'"')))throw Error('root anchor coverage');
  const root=pages.get('index.html');
  if(/class="cmd-card"/.test(root)||/class="tool-section"/.test(root))throw Error('Homepage must be catalog-only');
  for(const s of manifest.sections){const html=pages.get(s.module);if((html.match(/<section class="tool-section"/g)||[]).length!==1)throw Error('One tool section per page '+s.id);}
  if(pages.size!==36)throw Error('HTML route count');
  for(const entry of entries){const [path,anchor]=entry.href.split('#');if(!pages.has(path)||!pages.get(path).includes('id="'+anchor+'"'))throw Error('Search destination '+entry.id);}
  pages.set('assets/catalog.js','window.PWNREF_DATA='+JSON.stringify({entries,navigation:nav,favoriteMigration:migration,copyValues,favoriteValues}).replace(/</g,'\\u003c')+';\n');
  return {pages,entries,favorites,manifest,codex,migration,copyValues,favoriteValues,integration};
}
