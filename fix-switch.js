import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

const replacement = `const switchMainDashView = (v) => {
    const secBm = document.getElementById('bookmarksDashboardSection');
    const secSess = document.getElementById('sessionsDashboardSection');
    const secOpen = document.getElementById('openTabsWindowBody');
    
    if (secBm) secBm.classList.toggle('hidden', v !== 'bookmarks');
    if (secSess) secSess.classList.toggle('hidden', v !== 'sessions');
    if (secOpen) secOpen.classList.toggle('hidden', v !== 'opentabs');

    // Update titlebar text to reflect current view
    const titleText = document.getElementById('windowTitleText');
    if (titleText) {
      if (v === 'bookmarks') titleText.textContent = 'All Bookmarks';
      if (v === 'sessions') titleText.textContent = 'Saved Sessions';
      if (v === 'opentabs') titleText.textContent = 'Open Windows & Tabs';
    }

    // Hide/Show certain actions in titlebar based on view
    const btnAi = document.getElementById('btnAiOrganizeModal');
    const btnAddBm = document.getElementById('btnAddBookmark');
    const btnImport = document.getElementById('btnImportBookmarks');
    if (btnAi) btnAi.style.display = (v === 'bookmarks') ? 'flex' : 'none';
    if (btnAddBm) btnAddBm.style.display = (v === 'bookmarks') ? 'flex' : 'none';
    if (btnImport) btnImport.style.display = (v === 'bookmarks') ? 'flex' : 'none';

    // Highlight active sidebar item
    document.querySelectorAll('.sidebar-nav-item').forEach(el => el.classList.remove('active'));
    if (v === 'bookmarks') {
      const bnav = document.querySelector('.sidebar-nav-item[data-category="all"]');
      if (bnav) bnav.classList.add('active');
    } else if (v === 'sessions') {
      const snav = document.getElementById('sidebarNavSessions');
      if (snav) snav.classList.add('active');
    } else if (v === 'opentabs') {
      const tnav = document.getElementById('sidebarNavOpenTabs');
      if (tnav) tnav.classList.add('active');
    }

    // Update Dock
    document.querySelectorAll('.dock-item').forEach(d => d.classList.remove('active'));
    if (v === 'bookmarks') {
      const d = document.getElementById('dockItemBookmarks');
      if (d) d.classList.add('active');
    } else if (v === 'sessions') {
      const d = document.getElementById('dockItemSessions');
      if (d) d.classList.add('active');
    } else if (v === 'opentabs') {
      const d = document.getElementById('dockItemBrowser');
      if (d) d.classList.add('active');
    }
  };`;

code = code.replace(/const switchMainDashView = \(v\) => \{[\s\S]*?if \(d\) d\.classList\.add\('active'\);\s*\}\s*\};/s, replacement);
fs.writeFileSync('newtab.js', code);
