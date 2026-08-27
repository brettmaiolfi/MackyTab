import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

const updatedDropLogic = `
          if (data.type === 'tab' && data.id !== tab.id) {
            if (!state.isChromeExtension) {
               const sourceIdx = state.openTabs.findIndex(t => t.id === data.id);
               if (sourceIdx !== -1) {
                  // If dropped on another tab, we can group them logically or move to same window
                  state.openTabs[sourceIdx].windowId = wId;
                  
                  // Generate a new group name if they aren't already grouped
                  if (!group.windowName.startsWith('Group:')) {
                      const newGroupName = 'Group: ' + data.title.split(' ')[0] + ' & ' + tab.title.split(' ')[0];
                      state.openTabs[sourceIdx].windowName = newGroupName;
                      
                      // Also update the target tab's windowName to be in the same group
                      const targetIdx = state.openTabs.findIndex(t => t.id === tab.id);
                      if (targetIdx !== -1) {
                          state.openTabs[targetIdx].windowName = newGroupName;
                      }
                      if (typeof showToast === 'function') showToast('Created new tab group', 'success');
                  } else {
                      state.openTabs[sourceIdx].windowName = group.windowName;
                      if (typeof showToast === 'function') showToast('Added to group', 'success');
                  }
                  
                  if (typeof renderOpenTabs === 'function') renderOpenTabs();
               }
            } else if (chrome && chrome.tabs) {
               // Chrome extension specific group logic would go here
               chrome.tabs.move(data.id, { windowId: wId, index: -1 }, () => {
                 if (typeof loadOpenTabs === 'function') loadOpenTabs();
               });
            }
          }
`;

code = code.replace(/if \(data\.type === 'tab' && data\.id !== tab\.id\) \{[\s\S]*?\} else if \(chrome && chrome\.tabs\)/, updatedDropLogic + ' else if (chrome && chrome.tabs)');
fs.writeFileSync('newtab.js', code);
