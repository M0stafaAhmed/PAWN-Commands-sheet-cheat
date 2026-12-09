/* Browser-local favorites. Existing pwnref-favs array schema is retained. */
function normalizeFavorites(items) {
  if (!Array.isArray(items)) return [];
  const migration = window.PWNREF_DATA.favoriteMigration;
  return items.filter(item => item && typeof item.cmd === 'string').map(item => {
    let cmd = item.cmd;
    const label = typeof item.label === 'string' ? item.label : 'Command';
    if (migration && label === migration.label &&
        cmd.startsWith(migration.prefix) && cmd.endsWith(migration.suffix) &&
        cmd.length === migration.prefix.length + migration.oldLength + migration.suffix.length) {
      const span = cmd.slice(migration.prefix.length, cmd.length - migration.suffix.length);
      // Match the legacy value slot only; no original literal is shipped.
      let h=2166136261; for(let i=0;i<span.length;i++)h=Math.imul(h^span.charCodeAt(i),16777619)>>>0;
      if(h.toString(16).padStart(8,'0')===migration.oldFingerprint)cmd=migration.canonical;
    }
    return { cmd, desc: typeof item.desc === 'string' ? item.desc : '', label, id: Number.isFinite(item.id) ? item.id : null, ...(/^[RWPTB]\d\d\.E\d\d$/.test(item.cardId||'')?{cardId:item.cardId}:{}) };
  });
}
function favoriteMatch(a,b){return a.cardId||b.cardId?Boolean(a.cardId&&a.cardId===b.cardId):a.cmd===b.cmd;}
function exportFavBackup() {
  const blob = new Blob([JSON.stringify(favorites, null, 2) + '\n'], {type:'application/json'});
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download='pwnref-favorites.json'; a.click(); URL.revokeObjectURL(url);
}
async function importFavBackup(input) {
  const file=input.files && input.files[0]; if (!file) return;
  try {
    const parsed=JSON.parse(await file.text());
    if (!Array.isArray(parsed) || parsed.some(v=>!v || typeof v.cmd!=='string')) throw Error('Invalid favorites backup');
    const incoming=normalizeFavorites(parsed), previous=[...favorites];
    for (const item of incoming) if (!favorites.some(f=>favoriteMatch(f,item))) favorites.push(item);
    if (!saveFavorites()) { favorites=previous; return; }
    updateFavCount(); renderFavList(); syncFavButtons(); showToast('✓','Favorites imported');
  } catch (_) { showToast('⚠','Invalid favorites backup'); }
  finally { input.value=''; }
}
/* ============================================================
   FAVORITES
   ============================================================ */
function loadFavorites() {
  try {
    const stored = localStorage.getItem('pwnref-favs');
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    const normalized = normalizeFavorites(parsed);
    if (JSON.stringify(normalized) !== JSON.stringify(parsed)) {
      try { localStorage.setItem('pwnref-favs', JSON.stringify(normalized)); } catch (_) {}
    }
    return normalized;
  } catch (error) {
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem('pwnref-favs', JSON.stringify(favorites));
    return true;
  } catch (error) {
    showToast('⚠', 'Favorites could not be saved in this browser');
    return false;
  }
}

let favorites = loadFavorites();

function toggleFav(btn) {
  const card = btn.closest('.cmd-card');
  const canonical=window.PWNREF_DATA.favoriteValues?.[card.dataset?.cardId||card.id];
  const cmd = canonical?.cmd ?? (card.dataset.cmd || card.querySelector('.cmd-code')?.textContent?.trim() || '');
  const desc = canonical?.desc ?? (card.dataset.desc || card.querySelector('.cmd-desc')?.textContent?.trim() || '');
  const label = canonical?.label ?? (card.querySelector('.cmd-label')?.textContent?.trim() || 'Command');

  const previousFavorites = [...favorites];
  const cardId=canonical?.cardId;
  const existing = favorites.findIndex(f => favoriteMatch(f,{cmd,cardId}));
  const message = existing >= 0 ? 'Removed from favorites' : 'Added to favorites';

  if (existing >= 0) {
    favorites.splice(existing, 1);
  } else {
    favorites.push({ cmd, desc, label, id: Date.now(), ...(cardId?{cardId}:{}) });
  }

  if (!saveFavorites()) {
    favorites = previousFavorites;
    syncFavButtons();
    updateFavCount();
    renderFavList();
    return;
  }

  showToast(existing >= 0 ? '☆' : '★', message);
  syncFavButtons();
  updateFavCount();
  renderFavList();
}

function updateFavCount() {
  const el = document.getElementById('fav-count');
  if (el) el.textContent = favorites.length;
}

function renderFavList() {
  const list = document.getElementById('fav-list');
  if (!list) return;
  if (favorites.length === 0) {
    list.innerHTML = '<div class="fav-empty">No favorites yet.<br>Click ★ on any command to save it.</div>';
    return;
  }
  list.innerHTML = favorites.map((fav, idx) => `
    <div class="fav-item">
      <button class="fav-item-del" onclick="deleteFav(${idx})" title="Remove">✕</button>
      <div class="fav-item-cmd">${escapeHtml(fav.cmd)}</div>
      <div class="fav-item-desc">${escapeHtml(fav.label)}</div>
    </div>
  `).join('');
}

function deleteFav(idx) {
  if (!Number.isInteger(idx) || idx < 0 || idx >= favorites.length) return;

  const previousFavorites = [...favorites];
  favorites.splice(idx, 1);

  if (!saveFavorites()) {
    favorites = previousFavorites;
    return;
  }

  updateFavCount();
  renderFavList();
  syncFavButtons();
}

function syncFavButtons() {
  document.querySelectorAll('.fav-btn').forEach(btn => {
    const card = btn.closest('.cmd-card');
    const meta=window.PWNREF_DATA.favoriteValues?.[card?.dataset?.cardId||card?.id];
    const cmd=meta?.cmd ?? (card?.dataset.cmd || card?.querySelector('.cmd-code')?.textContent?.trim() || '');
    const saved=favorites.some(f=>favoriteMatch(f,{cmd,cardId:meta?.cardId}));
    btn.classList.toggle('faved',saved);
    btn.setAttribute?.('aria-pressed',String(saved));
    btn.setAttribute?.('aria-label',saved?'Remove command from favorites':'Save command to favorites');
  });
}

function exportFavs() {
  if (favorites.length === 0) {
    showToast('⚠', 'No favorites to export');
    return;
  }
  const text = favorites.map(f => `# ${f.label}\n${f.cmd}\n`).join('\n');
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'pwnref-favorites.txt';
  a.click();
  URL.revokeObjectURL(url);
  showToast('↓', 'Favorites exported');
}

function toggleFavPanel() {
  if(document.getElementById('fav-panel').classList.contains('open'))closeAll();else{renderFavList();openPanel('favorites');}
}


