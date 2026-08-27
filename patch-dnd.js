import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

// 1. Add dragover and drop handlers to the sidebar categories (folders)
const initSidebarDnd = `
  // Drag and drop into sidebar categories
  document.querySelectorAll('.sidebar-nav-item').forEach(item => {
    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (e.dataTransfer.types.includes('application/json')) {
        e.dataTransfer.dropEffect = 'move';
        item.classList.add('drag-over');
      }
    });
    
    item.addEventListener('dragleave', () => {
      item.classList.remove('drag-over');
    });
    
    item.addEventListener('drop', (e) => {
      e.preventDefault();
      item.classList.remove('drag-over');
      
      try {
        const dataStr = e.dataTransfer.getData('application/json');
        if (!dataStr) return;
        const data = JSON.parse(dataStr);
        const targetCategory = item.getAttribute('data-category');
        
        if (targetCategory === 'all') return; // Can't drop on 'all'
        
        if (data.type === 'bookmark') {
          // Move existing bookmark
          const idx = state.bookmarks.findIndex(b => b.id === data.id);
          if (idx !== -1 && state.bookmarks[idx].category !== targetCategory) {
            state.bookmarks[idx].category = targetCategory;
            storageProvider.set({ bookmarks: state.bookmarks });
            renderApp();
          }
        } else if (data.type === 'tab') {
          // Save open tab as new bookmark in this category
          const newBm = {
            id: 'bm-' + Date.now(),
            title: data.title || 'Saved Tab',
            url: data.url,
            category: targetCategory,
            domain: extractDomain(data.url)
          };
          state.bookmarks.push(newBm);
          storageProvider.set({ bookmarks: state.bookmarks });
          renderApp();
        }
      } catch (err) {
        console.error('Sidebar drop error', err);
      }
    });
  });

  // Dock Drag and Drop
  const dock = document.getElementById('macosDock');
  if (dock) {
    dock.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (e.dataTransfer.types.includes('application/json')) {
        e.dataTransfer.dropEffect = 'move';
        dock.classList.add('drag-over');
      }
    });
    dock.addEventListener('dragleave', () => dock.classList.remove('drag-over'));
    dock.addEventListener('drop', (e) => {
      e.preventDefault();
      dock.classList.remove('drag-over');
      // What to do when dropped on dock? Maybe just visual feedback for now, 
      // or open the bookmark in a new window/tab
      try {
        const data = JSON.parse(e.dataTransfer.getData('application/json'));
        if (data.url) {
           window.open(data.url, '_blank');
        }
      } catch(e) {}
    });
  }
`;

if (!code.includes('item.classList.add(\'drag-over\');')) {
  code = code.replace(/document\.addEventListener\('DOMContentLoaded', async \(\) => \{/, "document.addEventListener('DOMContentLoaded', async () => {\n" + initSidebarDnd);
  fs.writeFileSync('newtab.js', code);
}
