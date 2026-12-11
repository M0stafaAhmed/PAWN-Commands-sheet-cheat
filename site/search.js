/* One flat lookup, independent of folders. No network fetch. */
function findEntries(entries, query) {
  const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return entries.filter(entry => terms.every(term => entry.search.toLowerCase().includes(term)));
}
function visibleSearchLinks(){return [...document.querySelectorAll('#global-results a, #global-results button, #global-results summary')].filter(link=>!link.disabled&&!link.closest?.('details:not([open])')&&(link.getClientRects?.().length!==0));}
// Literal, case-insensitive highlighting: never reinterpret a query as HTML or a regular expression.
function searchTextParts(value,query){
 const terms=[...new Set(query.trim().split(/\s+/).filter(Boolean))].sort((a,b)=>b.length-a.length);
 if(!terms.length)return [{text:value,match:false}];
 const escaped=terms.map(t=>t.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&'));
 const re=new RegExp(escaped.join('|'),'giu'),out=[];let pos=0;
 for(const m of value.matchAll(re)){if(m.index>pos)out.push({text:value.slice(pos,m.index),match:false});out.push({text:m[0],match:true});pos=m.index+m[0].length}
 if(pos<value.length)out.push({text:value.slice(pos),match:false});return out;
}
function highlightSearch(root,query){
 if(!root?.querySelectorAll||!document.createTreeWalker)return;
 for(const mark of root.querySelectorAll('mark.search-match')){const parent=mark.parentNode;mark.replaceWith(document.createTextNode(mark.textContent));parent?.normalize()}
 if(!query.trim())return;
 for(const target of root.querySelectorAll('.cmd-label,.cmd-desc,.cmd-code,.result-list strong,.result-id,.phase5-field dd,.pb-library-card h2,.pb-library-card > p:not(.pb-library-progress),.pb-tags span')){
  const walker=document.createTreeWalker(target,4),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){const parts=searchTextParts(node.nodeValue,query);if(!parts.some(p=>p.match))continue;
   const fragment=document.createDocumentFragment();
   for(const part of parts){if(part.match){const mark=document.createElement('mark');mark.className='search-match';mark.textContent=part.text;fragment.append(mark)}else fragment.append(document.createTextNode(part.text))}
   node.replaceWith(fragment);
  }
 }
}
let searchTimeout;
function initSearch() {
  const input=document.getElementById('search');
  if(!input) return;
  input.addEventListener('input',()=>{clearTimeout(searchTimeout);searchTimeout=setTimeout(()=>performSearch(input.value),90)});
  document.getElementById('search-clear').addEventListener('click',()=>{clearTimeout(searchTimeout);input.value='';performSearch('');input.focus()});
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='Enter'){clearTimeout(searchTimeout);performSearch(input.value);const first=visibleSearchLinks()[0]||document.querySelector('#global-results .phase5-details > summary');if(first){e.preventDefault();if(e.key==='Enter'&&first.tagName==='A')first.click();else first.focus()}}
  });
  document.getElementById('global-results').addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    const links=visibleSearchLinks(),i=links.indexOf(document.activeElement);
    if(i<0)return;e.preventDefault();if(i===0&&e.key==='ArrowUp')input.focus();else links[Math.max(0,Math.min(links.length-1,i+(e.key==='ArrowDown'?1:-1)))].focus();
  });
  document.addEventListener('keydown',e=>{
    if(!document.querySelector('.header').inert&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.focus();input.select()}
    if(e.key==='Escape'&&(document.activeElement===input||document.getElementById('global-results').contains(document.activeElement))){clearTimeout(searchTimeout);input.value='';performSearch('');input.focus()}
  });
}
function performSearch(query) {
  const q=query.trim(), output=document.getElementById('global-results'), count=document.getElementById('sidebar-search-count');
  const none=document.getElementById('no-results'), sections=document.querySelectorAll('.tool-section');
  const root=document.body.dataset.root||'./';
  const results=findEntries(window.PWNREF_DATA.entries,q);
  sections.forEach(s=>s.classList.toggle('hidden',Boolean(q)));
  const source=document.getElementById('source-directory'); if(source)source.hidden=Boolean(q);
  document.querySelectorAll('.reference-overview,.cat-divider').forEach(el=>el.hidden=Boolean(q));
  document.querySelectorAll('.legacy-bookmarks,.tool-breadcrumb,.page-jumps,.tool-pager').forEach(el=>el.hidden=Boolean(q));
  document.getElementById('search-clear').hidden=!q;
  document.getElementById('search-status').textContent=q?results.length+' matching entries':'Search cleared';
  output.replaceChildren();output.hidden=!q;none.style.display=q&&!results.length?'block':'none';
  count.style.display=q?'block':'none';count.textContent=q?results.length+' results for "'+q+'"':'';
  if(!q)return;
  const heading=document.createElement('h2');heading.textContent=results.length+' matching entries';heading.className='results-heading';output.append(heading);
  const list=document.createElement('ul');list.className='result-list';
  const cards=window.PWNREF_DATA.cardHtml;
  const cardResults=cards?results.filter(e=>Object.hasOwn(cards,e.id)):[];
  for(const entry of results.filter(e=>!cards||!Object.hasOwn(cards,e.id))){
    const li=document.createElement('li'), link=document.createElement('a');
    link.href=root+entry.href;const title=document.createElement('strong');title.textContent=entry.title;
    const id=document.createElement('span');id.className='result-id';id.textContent=entry.id;
    const arrow=document.createElement('span');arrow.className='result-arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
    link.append(title,id,arrow);
    link.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const input=document.getElementById('search');if(input)input.value='';performSearch('')});li.append(link);list.append(li);
  }
  if(cardResults.length){
    const grid=document.createElement('div');grid.className='card-grid search-card-grid';
    // Only build-generated templates; original source strings are escaped by the model.
    grid.innerHTML=cardResults.map(e=>cards[e.id].replace(/<div class="cmd-card" id="([^"]+)"(?: data-card-id="[^"]+")?/,(_,id)=>'<div class="cmd-card" id="search-'+id+'" data-card-id="'+id+'"').replace(/href="\.\.\//g,'href="'+root)).join('');
    output.append(grid);syncFavButtons();
  }
  if(list.children.length)output.append(list);
  highlightSearch(output,q);
}
