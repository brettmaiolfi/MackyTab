import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

const navCode = `
  // Finder Sidebar Favorites Clicks
  document.querySelectorAll('#sidebarFavoritesList .sidebar-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const cat = item.getAttribute('data-category');
      if (!cat) return;
      const text = item.querySelector('span:first-of-type') ? item.querySelector('span:first-of-type').textContent : 'Bookmarks';
      switchCategoryByName(cat, text);
    });

    // Drag-and-drop to save tab into bookmark category
    item.addEventListener('dragover', (e) => {
      // Allow drop if the dragged data is a tab
      if (e.dataTransfer.types.includes('application/json')) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        item.classList.add('tab-drop-zone');
      }
    });

    item.addEventListener('dragleave', (e) => {
      item.classList.remove('tab-drop-zone');
    });

    item.addEventListener('drop', (e) => {
      e.preventDefault();
      item.classList.remove('tab-drop-zone');
      
      try {
        const dataStr = e.dataTransfer.getData('application/json');
        if (!dataStr) return;
        const data = JSON.parse(dataStr);
        if (data.type === 'tab') {
          const targetCategory = item.getAttribute('data-category');
          if (!targetCategory) return;
          
          const cat = targetCategory === 'all' ? 'work' : targetCategory; // Default to 'work' if dropped on "All"
          
          const newBm = {
            id: 'bm-' + Date.now(),
            title: data.title || 'Saved Tab',
            url: data.url,
            category: cat,
            domain: extractDomain(data.url)
          };
          
          state.bookmarks.push(newBm);
          storageProvider.set({ bookmarks: state.bookmarks });
          
          // Optionally notify user
          if(typeof showToast === 'function') showToast(\`Saved tab "\${data.title}" to \${cat}\`, 'success');
          
          // Re-render
          if(typeof renderDashboardBookmarks === 'function') renderDashboardBookmarks();
          if(typeof updateSidebarCounts === 'function') updateSidebarCounts();
        }
      } catch (err) {
        console.error("Drop error", err);
      }
    });
  });
`;

code = code.replace(/document\.querySelectorAll\('#sidebarFavoritesList \.sidebar-nav-item'\)\.forEach\(item => \{[\s\S]*?switchCategoryByName\(cat, text\);\s+\}\);\s+\}\);/, navCode.trim());

fs.writeFileSync('newtab.js', code);
