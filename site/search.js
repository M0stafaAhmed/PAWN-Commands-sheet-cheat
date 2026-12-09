/* One flat lookup, independent of folders. No network fetch. */
function findEntries(entries, query) {
  const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return entries.filter(entry => terms.every(term => entry.search.toLowerCase().includes(term)));
}
let searchTimeout;
function initSearch() {
  const input=document.getElementById('search');
  if(!input) return;
  input.addEventListener('input',()=>{clearTimeout(searchTimeout);searchTimeout=setTimeout(()=>performSearch(input.value),120)});
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.focus();input.select()}
    if(e.key==='Escape'&&document.activeElement===input){input.value='';performSearch('');input.blur()}
  });
}
function performSearch(query) {
  const q=query.trim(), output=document.getElementById('global-results'), count=document.getElementById('sidebar-search-count');
  const none=document.getElementById('no-results'), sections=document.querySelectorAll('.tool-section');
  const root=document.body.dataset.root||'./';
  const results=findEntries(window.PWNREF_DATA.entries,q);
  sections.forEach(s=>s.classList.toggle('hidden',Boolean(q)));
  const source=document.getElementById('source-directory'); if(source)source.hidden=Boolean(q);
  output.replaceChildren();output.hidden=!q;none.style.display=q&&!results.length?'block':'none';
  count.style.display=q?'block':'none';count.textContent=q?results.length+' results for "'+q+'"':'';
  if(!q)return;
  const list=document.createElement('ul');
  for(const entry of results){
    const li=document.createElement('li'), link=document.createElement('a');
    link.href=root+entry.href;link.textContent=entry.title+' — '+entry.id;link.addEventListener('click',()=>{const input=document.getElementById('search');if(input)input.value='';performSearch('')});li.append(link);list.append(li);
  }
  output.append(list);
}
