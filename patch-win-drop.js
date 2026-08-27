import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

const winDropCode = `
  windowBox.addEventListener('dragover', (e) => {
    if (e.dataTransfer.types.includes('application/json')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      windowBox.classList.add('tab-drop-zone');
    }
  });
  windowBox.addEventListener('dragleave', () => windowBox.classList.remove('tab-drop-zone'));
  windowBox.addEventListener('drop', (e) => {
    e.preventDefault();
    windowBox.classList.remove('tab-drop-zone');
    try {
      const dataStr = e.dataTransfer.getData('application/json');
      if (!dataStr) return;
      const data = JSON.parse(dataStr);
      if (data.type === 'tab' && data.windowId !== wId) {
        if (!state.isChromeExtension) {
           const sourceIdx = state.openTabs.findIndex(t => t.id === data.id);
           if (sourceIdx !== -1) {
              state.openTabs[sourceIdx].windowId = wId;
              state.openTabs[sourceIdx].windowName = group.windowName;
              if (typeof showToast === 'function') showToast(\`Moved tab to "\${group.windowName}"\`, 'success');
              if (typeof renderOpenTabs === 'function') renderOpenTabs();
           }
        } else if (chrome && chrome.tabs) {
           chrome.tabs.move(data.id, { windowId: wId, index: -1 }, () => {
             if (typeof loadOpenTabs === 'function') loadOpenTabs();
             if (typeof showToast === 'function') showToast('Moved tab to window', 'success');
           });
        }
      }
    } catch(err) { console.error(err); }
  });

  return windowBox;
`;

code = code.replace(/return windowBox;/, winDropCode);
fs.writeFileSync('newtab.js', code);
