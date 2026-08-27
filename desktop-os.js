document.addEventListener('DOMContentLoaded', () => {
  const dockItems = document.querySelectorAll('.stage-item, .dock-item[data-stage], .dock-item[data-view]');
  const windows = document.querySelectorAll('.stage-window');
  const desktopWorkspace = document.getElementById('macosDesktopWorkspace') || document.body;
  
  let currentZIndex = 100;

  function saveWindowArrangement() {
    const arrangement = {};
    windows.forEach(win => {
      const id = win.id || win.getAttribute('data-stage') || 'finder';
      arrangement[id] = {
        left: win.style.left,
        top: win.style.top,
        width: win.style.width,
        height: win.style.height,
        zIndex: win.style.zIndex,
        dragged: win.dataset.dragged === 'true',
        isMaximized: win.classList.contains('window-maximized'),
        isStaged: win.classList.contains('window-staged'),
        isClosed: win.classList.contains('window-closed'),
        isActive: win.classList.contains('window-active')
      };
    });
    if (window.storageProvider && typeof window.storageProvider.set === 'function') {
      window.storageProvider.set({ desktopWindowArrangement: arrangement });
    } else if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ desktopWindowArrangement: arrangement });
    }
  }

  function restoreWindowArrangement(arrangement) {
    if (!arrangement || typeof arrangement !== 'object') return;
    windows.forEach(win => {
      const id = win.id || win.getAttribute('data-stage') || 'finder';
      const cfg = arrangement[id];
      if (!cfg) return;

      if (cfg.dragged && cfg.left && cfg.top) {
        win.dataset.dragged = 'true';
        win.style.transform = 'none';
        win.style.margin = '0';
        win.style.position = 'absolute';
        win.style.left = cfg.left;
        win.style.top = cfg.top;
      }
      if (cfg.width) win.style.width = cfg.width;
      if (cfg.height) win.style.height = cfg.height;
      if (cfg.zIndex) {
        win.style.zIndex = cfg.zIndex;
        currentZIndex = Math.max(currentZIndex, parseInt(cfg.zIndex, 10) || 100);
      }
      if (cfg.isMaximized) {
        win.classList.add('window-maximized');
      } else {
        win.classList.remove('window-maximized');
      }
      if (cfg.isClosed) {
        win.classList.add('window-closed', 'window-staged');
        win.classList.remove('window-active');
      } else if (cfg.isStaged) {
        win.classList.add('window-staged');
        win.classList.remove('window-active');
      } else if (cfg.isActive) {
        win.classList.add('window-active');
        win.classList.remove('window-staged', 'window-closed');
      }
    });
    updateDockIndicators();
  }

  window.restoreWindowArrangement = restoreWindowArrangement;

  // Restore arrangement if available from early load
  if (window.initialDesktopWindowArrangement) {
    restoreWindowArrangement(window.initialDesktopWindowArrangement);
  } else if (window.storageProvider && typeof window.storageProvider.get === 'function') {
    window.storageProvider.get(['desktopWindowArrangement'], (res) => {
      if (res && res.desktopWindowArrangement) {
        restoreWindowArrangement(res.desktopWindowArrangement);
      }
    });
  }
  
  function bringToFront(win) {
    currentZIndex++;
    win.style.zIndex = currentZIndex;
  }
  
  function toggleWindow(targetView) {
    if (['bookmarks', 'sessions', 'opentabs', 'history', 'downloads'].includes(targetView)) {
      // All main views belong to the unified macOS Finder window
      targetView = 'bookmarks'; 
    }
    const targetWin = Array.from(windows).find(w => w.getAttribute('data-stage') === targetView || w.id === 'macosFinderWindow');
    if (!targetWin) return;
    
    if (targetWin.classList.contains('window-staged') || targetWin.classList.contains('window-closed')) {
      targetWin.classList.remove('window-staged', 'window-closed', 'window-split-left', 'window-split-right');
      targetWin.classList.add('window-active');
      bringToFront(targetWin);
    } else {
      const isTopMost = parseInt(targetWin.style.zIndex || '10') === currentZIndex;
      if (isTopMost) {
        // If clicking active window in dock, minimize it
        targetWin.classList.remove('window-active');
        targetWin.classList.add('window-staged');
      } else {
        bringToFront(targetWin);
      }
    }
    updateDockIndicators();
    saveWindowArrangement();
  }
  
  function updateDockIndicators() {
    dockItems.forEach(item => {
      const view = item.getAttribute('data-view') || item.getAttribute('data-stage');
      if (!view) return;
      const win = Array.from(windows).find(w => w.getAttribute('data-stage') === view || (['bookmarks', 'sessions', 'opentabs'].includes(view) && w.getAttribute('data-stage') === 'bookmarks'));
      if (win && win.classList.contains('window-active') && !win.classList.contains('window-staged') && !win.classList.contains('window-closed')) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }

  dockItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const v = item.getAttribute('data-view') || item.getAttribute('data-stage');
      if (v) toggleWindow(v);
    });
  });
  
  // Create Resize Handles
  windows.forEach(win => {
    win.addEventListener('mousedown', () => bringToFront(win));
    bringToFront(win);
    
    const handles = ['top', 'bottom', 'left', 'right', 'top-left', 'top-right', 'bottom-left', 'bottom-right'];
    handles.forEach(pos => {
      const handle = document.createElement('div');
      handle.className = `resize-handle ${pos}`;
      handle.dataset.pos = pos;
      win.appendChild(handle);
      
      handle.addEventListener('mousedown', (e) => {
        e.stopPropagation(); // prevent window drag/focus
        bringToFront(win);
        initResize(e, win, pos);
      });
    });
  });
  updateDockIndicators();

  // --- Window Dragging Logic ---
  let isDragging = false;
  let dragTarget = null;
  let dragStartMouseX = 0;
  let dragStartMouseY = 0;
  let dragStartWinLeft = 0;
  let dragStartWinTop = 0;

  windows.forEach(win => {
    const titlebar = win.querySelector('.macos-titlebar');
    if (titlebar) {
      titlebar.addEventListener('mousedown', (e) => {
        if (e.target.closest('.traffic-light-btn') || e.target.closest('button') || e.target.closest('input') || e.target.closest('select')) {
           return;
        }
        
        // Don't drag if maximized
        if (win.classList.contains('window-maximized')) {
          return;
        }

        isDragging = true;
        dragTarget = win;
        dragTarget.classList.remove('window-snapping'); // disable snap transition during free drag
        
        const parent = win.offsetParent || desktopWorkspace || document.body;
        const parentRect = parent.getBoundingClientRect();
        const rect = win.getBoundingClientRect();
        
        if (!win.dataset.dragged) {
           win.dataset.dragged = "true";
           win.style.transform = "none";
           win.style.margin = "0";
           win.style.position = "absolute";
           dragStartWinLeft = Math.max(0, rect.left - parentRect.left);
           dragStartWinTop = Math.max(0, rect.top - parentRect.top);
           win.style.left = dragStartWinLeft + "px";
           win.style.top = dragStartWinTop + "px";
        } else {
           dragStartWinLeft = parseFloat(win.style.left) || Math.max(0, rect.left - parentRect.left);
           dragStartWinTop = parseFloat(win.style.top) || Math.max(0, rect.top - parentRect.top);
        }
        
        dragStartMouseX = e.clientX;
        dragStartMouseY = e.clientY;
        
        bringToFront(win);
        document.body.style.userSelect = 'none';
      });
    }
  });

  document.addEventListener('mousemove', (e) => {
    if (isDragging && dragTarget) {
      const parent = dragTarget.offsetParent || desktopWorkspace || document.body;
      const parentRect = parent.getBoundingClientRect();
      const rect = dragTarget.getBoundingClientRect();
      
      const deltaX = e.clientX - dragStartMouseX;
      const deltaY = e.clientY - dragStartMouseY;
      
      let newLeft = dragStartWinLeft + deltaX;
      let newTop = dragStartWinTop + deltaY;
      
      // Upper boundary: allows window to sit directly beneath menu bar (0px) without cutting off titlebar
      const minTop = 0;
      const maxTop = Math.max(0, parentRect.height - 50);
      
      // Left boundary: never let the left side (sidebar) get pushed off-screen!
      const minLeft = 0;
      const maxLeft = Math.max(0, parentRect.width - 160);

      newLeft = Math.max(minLeft, Math.min(newLeft, maxLeft));
      newTop = Math.max(minTop, Math.min(newTop, maxTop));
      
      dragTarget.style.left = newLeft + 'px';
      dragTarget.style.top = newTop + 'px';
    } else if (isResizing && resizeTarget) {
      handleResize(e);
    }
  });

  document.addEventListener('mouseup', () => {
    if (isDragging && dragTarget) {
      isDragging = false;
      dragTarget = null;
      document.body.style.userSelect = '';
      saveWindowArrangement();
    }
    
    if (isResizing) {
      isResizing = false;
      resizeTarget = null;
      document.body.style.userSelect = '';
      saveWindowArrangement();
    }
  });

  // --- Resizing Logic ---
  let isResizing = false;
  let resizeTarget = null;
  let resizePos = '';
  let startX, startY, startWidth, startHeight, startLeft, startTop;

  function initResize(e, win, pos) {
    if (win.classList.contains('window-maximized')) return;
    
    isResizing = true;
    resizeTarget = win;
    resizePos = pos;
    
    const parent = win.offsetParent || desktopWorkspace || document.body;
    const parentRect = parent.getBoundingClientRect();
    const rect = win.getBoundingClientRect();
    
    if (!win.dataset.dragged) {
       win.dataset.dragged = "true";
       win.style.transform = "none";
       win.style.margin = "0";
       win.style.position = "absolute";
       win.style.left = Math.max(0, rect.left - parentRect.left) + "px";
       win.style.top = Math.max(0, rect.top - parentRect.top) + "px";
    }

    startX = e.clientX;
    startY = e.clientY;
    startWidth = rect.width;
    startHeight = rect.height;
    startLeft = parseFloat(win.style.left) || (rect.left - parentRect.left);
    startTop = parseFloat(win.style.top) || (rect.top - parentRect.top);
    
    win.style.maxWidth = 'none';
    win.style.maxHeight = 'none';
    win.classList.remove('window-snapping');
    document.body.style.userSelect = 'none';
  }

  function handleResize(e) {
    if (!resizeTarget) return;
    let dx = e.clientX - startX;
    let dy = e.clientY - startY;

    const parent = resizeTarget.offsetParent || desktopWorkspace || document.body;
    const parentRect = parent.getBoundingClientRect();
    const maxWidth = parentRect.width;
    const maxHeight = parentRect.height - 40;

    if (resizePos.includes('right')) {
      let newW = startWidth + dx;
      if (startLeft + newW > maxWidth) newW = maxWidth - startLeft;
      resizeTarget.style.width = Math.max(380, newW) + 'px';
    }
    if (resizePos.includes('bottom')) {
      let newH = startHeight + dy;
      if (startTop + newH > maxHeight) newH = maxHeight - startTop;
      resizeTarget.style.height = Math.max(260, newH) + 'px';
    }
    if (resizePos.includes('left')) {
      let newWidth = Math.max(380, startWidth - dx);
      let newLeft = startLeft + dx;
      if (newLeft < 0) {
        newWidth = startWidth + startLeft;
        newLeft = 0;
      }
      if (newWidth > 380) {
        resizeTarget.style.width = newWidth + 'px';
        resizeTarget.style.left = newLeft + 'px';
      }
    }
    if (resizePos.includes('top')) {
      let newHeight = Math.max(260, startHeight - dy);
      let newTop = startTop + dy;
      
      if (newTop < 0) {
        newHeight = startHeight + startTop;
        newTop = 0;
      }

      if (newHeight > 260) {
        resizeTarget.style.height = newHeight + 'px';
        resizeTarget.style.top = newTop + 'px';
      }
    }
  }

  // Ensure windows stay in bounds when window resizes
  window.addEventListener('resize', () => {
    windows.forEach(win => {
      if (win.classList.contains('window-active') && win.dataset.dragged === 'true') {
         const parent = win.offsetParent || desktopWorkspace || document.body;
         const parentRect = parent.getBoundingClientRect();
         const rect = win.getBoundingClientRect();
         const maxX = Math.max(0, parentRect.width - 200);
         const maxY = Math.max(0, parentRect.height - 60);
         
         const currentLeft = parseFloat(win.style.left) || 0;
         const currentTop = parseFloat(win.style.top) || 0;
         
         if (currentLeft > maxX) win.style.left = maxX + 'px';
         if (currentTop > maxY) win.style.top = maxY + 'px';
         if (currentLeft < 0) win.style.left = '0px';
         if (currentTop < 0) win.style.top = '0px';
      }
    });
  });

  // --- Traffic Light Controls ---
  // Close / Hide
  document.querySelectorAll('.traffic-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const win = btn.closest('.stage-window');
      if (win) {
        win.classList.remove('window-active');
        win.classList.add('window-closed', 'window-staged');
        updateDockIndicators();
        saveWindowArrangement();
      }
    });
  });

  // Minimize
  document.querySelectorAll('.traffic-minimize').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const win = btn.closest('.stage-window');
      if (win) {
        win.classList.remove('window-active');
        win.classList.add('window-staged');
        updateDockIndicators();
        saveWindowArrangement();
      }
    });
  });

  // Zoom (Maximize / Restore)
  document.querySelectorAll('.traffic-zoom').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const win = btn.closest('.stage-window');
      if (win) {
        win.classList.toggle('window-maximized');
        bringToFront(win);
        saveWindowArrangement();
      }
    });
  });

  // --- Spotlight Search Toggle ---
  function toggleSpotlight() {
    if (typeof window.toggleSpotlight === 'function') {
      window.toggleSpotlight();
      return;
    }
    const spotlightOverlay = document.getElementById('spotlightOverlay');
    const spotlightInput = document.getElementById('spotlightInput');
    if (!spotlightOverlay) return;
    if (spotlightOverlay.classList.contains('hidden')) {
      spotlightOverlay.classList.remove('hidden');
      if (spotlightInput) setTimeout(() => spotlightInput.focus(), 50);
    } else {
      spotlightOverlay.classList.add('hidden');
      if (spotlightInput) spotlightInput.blur();
    }
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      toggleSpotlight();
    }
    const spotlightOverlay = document.getElementById('spotlightOverlay');
    if (e.key === 'Escape' && spotlightOverlay && !spotlightOverlay.classList.contains('hidden')) {
      toggleSpotlight();
    }
  });
  
  const spotlightOverlay = document.getElementById('spotlightOverlay');
  if (spotlightOverlay) {
    spotlightOverlay.addEventListener('click', (e) => {
      if (e.target === spotlightOverlay) {
        toggleSpotlight();
      }
    });
  }
});
