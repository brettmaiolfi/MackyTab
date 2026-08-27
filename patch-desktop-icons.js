import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

const desktopIconsCode = `
function renderDesktopIcons() {
  const container = document.getElementById('desktopIconGrid');
  if (!container) return;
  
  container.innerHTML = '';
  
  const desktopBookmarks = state.bookmarks.filter(b => b.category === 'desktop');
  
  desktopBookmarks.forEach(bm => {
    const icon = document.createElement('div');
    icon.className = 'desktop-icon';
    icon.title = bm.title;
    
    // We can use same domain favicon logic
    const faviconSrc = bm.customIcon || \`https://www.google.com/s2/favicons?domain=\${bm.domain}&sz=64\`;
    
    icon.innerHTML = \`
      <img src="\${faviconSrc}" class="desktop-icon-img" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" />
      <div class="desktop-icon-label">\${escapeHtml(bm.title)}</div>
    \`;
    
    // Double click to open
    icon.addEventListener('dblclick', () => {
      window.open(bm.url, '_blank');
    });
    
    // Single click to select
    icon.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.desktop-icon').forEach(el => el.classList.remove('selected'));
      icon.classList.add('selected');
    });
    
    // Allow dragging desktop icons (to move to a folder via sidebar, etc.)
    icon.draggable = true;
    icon.addEventListener('dragstart', (e) => {
      e.stopPropagation();
      e.dataTransfer.setData('application/json', JSON.stringify({
        type: 'bookmark',
        id: bm.id,
        title: bm.title,
        url: bm.url,
        domain: bm.domain,
        category: bm.category
      }));
      icon.classList.add('selected');
    });
    
    container.appendChild(icon);
  });
}

// Deselect all on desktop click
document.addEventListener('click', (e) => {
  if (e.target.closest('#desktopIconGrid') && !e.target.closest('.desktop-icon')) {
    document.querySelectorAll('.desktop-icon').forEach(el => el.classList.remove('selected'));
  }
});
`;

if (!code.includes('function renderDesktopIcons()')) {
  code = code.replace(/function renderApp\(\) \{/, 'function renderApp() {\n  renderDesktopIcons();');
  code = code.replace(/\/\/ Render Bookmarks Grid/, desktopIconsCode + '\n// Render Bookmarks Grid');
  
  // Also add drag over/drop to the desktop grid itself
  const dropCode = `
  const desktopGrid = document.getElementById('desktopIconGrid');
  if (desktopGrid) {
    desktopGrid.addEventListener('dragover', (e) => {
      if (e.dataTransfer.types.includes('application/json')) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      }
    });
    
    desktopGrid.addEventListener('drop', (e) => {
      e.preventDefault();
      try {
        const dataStr = e.dataTransfer.getData('application/json');
        if (!dataStr) return;
        const data = JSON.parse(dataStr);
        
        if (data.type === 'bookmark' && data.category !== 'desktop') {
          // Move existing bookmark to desktop
          const idx = state.bookmarks.findIndex(b => b.id === data.id);
          if (idx !== -1) {
            state.bookmarks[idx].category = 'desktop';
            storageProvider.set({ bookmarks: state.bookmarks });
            renderApp();
          }
        } else if (data.type === 'tab') {
          // Create new bookmark on desktop
          const newBm = {
            id: 'bm-' + Date.now(),
            title: data.title || 'Saved Tab',
            url: data.url,
            category: 'desktop',
            domain: extractDomain(data.url)
          };
          state.bookmarks.push(newBm);
          storageProvider.set({ bookmarks: state.bookmarks });
          renderApp();
        }
      } catch (err) {
        console.error("Drop error", err);
      }
    });
  }
`;
  code = code.replace(/document\.addEventListener\('DOMContentLoaded', async \(\) => \{/, "document.addEventListener('DOMContentLoaded', async () => {\n" + dropCode);

  fs.writeFileSync('newtab.js', code);
}
