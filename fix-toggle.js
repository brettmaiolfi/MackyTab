import fs from 'fs';
let code = fs.readFileSync('desktop-os.js', 'utf8');

const newToggle = `function toggleWindow(targetView) {
    if (['bookmarks', 'sessions', 'opentabs'].includes(targetView)) {
      // These all belong to the main Finder window now
      targetView = 'bookmarks'; 
    }
    const targetWin = Array.from(windows).find(w => w.getAttribute('data-stage') === targetView);
    if (!targetWin) return;
    
    if (targetWin.classList.contains('window-staged') || targetWin.classList.contains('window-closed')) {
      targetWin.classList.remove('window-staged', 'window-closed', 'window-split-left', 'window-split-right');
      targetWin.classList.add('window-active');
      bringToFront(targetWin);
    } else {
      const isTopMost = parseInt(targetWin.style.zIndex) === currentZIndex;
      if (isTopMost) {
        targetWin.classList.remove('window-active');
        targetWin.classList.add('window-staged');
      } else {
        bringToFront(targetWin);
      }
    }
    updateDockIndicators();
  }`;

code = code.replace(/function toggleWindow\(targetView\) \{[\s\S]*?updateDockIndicators\(\);\s*\}/s, newToggle);
fs.writeFileSync('desktop-os.js', code);
