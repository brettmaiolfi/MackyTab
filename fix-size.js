import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

// 1. Add state.iconSize
code = code.replace(/viewMode: 'rectangle',/g, "viewMode: 'rectangle',\n  iconSize: 'medium',");

// 2. Load state.iconSize
code = code.replace(/if \(res\.viewMode\) state\.viewMode = res\.viewMode;/g, "if (res.viewMode) state.viewMode = res.viewMode;\n      if (res.iconSize) state.iconSize = res.iconSize;");

// 3. Apply class to bookmarksGrid during render
code = code.replace(/grid\.className = `bookmarks-grid view-\$\{state\.viewMode\}`;/g, "grid.className = `bookmarks-grid view-${state.viewMode} size-${state.iconSize}`;");

// 4. Update the select value on load
code = code.replace(/document\.querySelectorAll\('\.segmented-btn'\)/, `
  const sizeSelect = document.getElementById('iconSizeSelect');
  if (sizeSelect) {
    sizeSelect.value = state.iconSize || 'medium';
    sizeSelect.addEventListener('change', (e) => {
      state.iconSize = e.target.value;
      storageProvider.set({ iconSize: state.iconSize }, () => {
        renderApp();
      });
    });
  }
  document.querySelectorAll('.segmented-btn')`);

fs.writeFileSync('newtab.js', code);
