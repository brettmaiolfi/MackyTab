import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

const tabDropCode = `
      // Tab Drag Start & End
      item.addEventListener('dragstart', (e) => {
        e.stopPropagation();
        e.dataTransfer.setData('application/json', JSON.stringify({
          type: 'tab',
          id: tab.id,
          windowId: wId,
          windowName: group.windowName,
          title: tab.title,
          url: tab.url
        }));
        item.classList.add('dragging');
      });

      item.addEventListener('dragend', (e) => {
        e.stopPropagation();
        item.classList.remove('dragging');
        document.querySelectorAll('.tab-drop-zone').forEach(el => el.classList.remove('tab-drop-zone'));
      });

      // Drop on another tab
      item.addEventListener('dragover', (e) => {
        if (e.dataTransfer.types.includes('application/json')) {
          e.preventDefault();
          e.stopPropagation(); // don't bubble to windowBox
          e.dataTransfer.dropEffect = 'move';
          item.classList.add('tab-drop-zone');
        }
      });
      item.addEventListener('dragleave', () => item.classList.remove('tab-drop-zone'));
      
      item.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        item.classList.remove('tab-drop-zone');
        try {
          const dataStr = e.dataTransfer.getData('application/json');
          if (!dataStr) return;
          const data = JSON.parse(dataStr);
          if (data.type === 'tab' && data.id !== tab.id) {
            // Check if simulated preview mode
            if (!state.isChromeExtension) {
               const sourceIdx = state.openTabs.findIndex(t => t.id === data.id);
               if (sourceIdx !== -1) {
                  // Move tab into this window
                  state.openTabs[sourceIdx].windowId = wId;
                  state.openTabs[sourceIdx].windowName = group.windowName;
                  if (typeof showToast === 'function') showToast(\`Moved tab to "\${group.windowName}"\`, 'success');
                  if (typeof renderOpenTabs === 'function') renderOpenTabs();
               }
            } else if (chrome && chrome.tabs) {
               chrome.tabs.move(data.id, { windowId: wId, index: -1 }, () => {
                 // optionally group them
                 loadOpenTabs();
                 if (typeof showToast === 'function') showToast('Moved tab', 'success');
               });
            }
          }
        } catch(err) { console.error(err); }
      });
`;

code = code.replace(/\/\/ Tab Drag Start \& End[\s\S]*?item\.classList\.remove\('dragging'\);\s+document\.querySelectorAll\('\.drag-over-active'\)\.forEach\(el => el\.classList\.remove\('\.drag-over-active'\)\);\s+\}\);/, tabDropCode.trim());

fs.writeFileSync('newtab.js', code);
