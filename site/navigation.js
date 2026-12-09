/* ============================================================
   DATA — sidebar structure
   ============================================================ */


/* ============================================================
   SIDEBAR BUILD
   ============================================================ */
const NAV_STRUCTURE = window.PWNREF_DATA.navigation;
function buildSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;
  nav.innerHTML = NAV_STRUCTURE.map(cat => `
    <div class="sidebar-section" data-cat="${cat.label}">
      <div class="sidebar-category" onclick="toggleCategory(this)">
        ${cat.label}
        <span class="chevron">▼</span>
      </div>
      <div class="sidebar-items">
        ${cat.items.map(item => `
          <div class="sidebar-item" data-target="${item.id}" onclick="scrollToSection('${item.id}')">
            <span class="dot"></span>${item.label}
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function toggleCategory(el) {
  const section = el.parentElement;
  const items = section.querySelector('.sidebar-items');
  const isCollapsed = section.classList.toggle('collapsed');
  items.style.maxHeight = isCollapsed ? '0' : items.scrollHeight + 'px';
}

function initSidebarHeights() {
  document.querySelectorAll('.sidebar-items').forEach(el => {
    el.style.maxHeight = el.scrollHeight + 'px';
  });
}


/* ============================================================
   SCROLL SPY
   ============================================================ */
function initScrollSpy() {
  const sections = document.querySelectorAll('.tool-section');
  const items = document.querySelectorAll('.sidebar-item');

  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        items.forEach(item => item.classList.toggle('active', item.dataset.target === id));
        // Ensure active item is visible in sidebar
        const active = document.querySelector(`.sidebar-item.active`);
        if (active) {
          const sidebar = document.getElementById('sidebar');
          const itemTop = active.offsetTop;
          const sidebarScroll = sidebar.scrollTop;
          const sidebarH = sidebar.clientHeight;
          if (itemTop < sidebarScroll + 60 || itemTop > sidebarScroll + sidebarH - 60) {
            sidebar.scrollTo({ top: itemTop - sidebarH / 2, behavior: 'smooth' });
          }
        }
      }
    });
  }, { rootMargin: '-60px 0px -60% 0px', threshold: 0 });

  sections.forEach(s => observer.observe(s));
}


/* ============================================================
   SCROLL TO SECTION
   ============================================================ */
function scrollToSection(id) {
  const item = NAV_STRUCTURE.flatMap(category => category.items).find(entry => entry.id === id);
  const root = document.body.dataset.root || './';
  const el = document.getElementById(id);
  if (item && (!el || root === './')) { window.location.href = root + item.href; return; }
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  // Close mobile sidebar
  if (window.innerWidth < 900) {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');
  }
}


