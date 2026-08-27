import fs from 'fs';
let code = fs.readFileSync('desktop-os.js', 'utf8');

// 1. In drag logic, ensure we keep inside bounds on mousemove
const dragMoveRegex = /document\.addEventListener\('mousemove', \(e\) => \{[\s\S]*?if \(isDragging && dragTarget\) \{[\s\S]*?dragTarget\.style\.left = \(e\.clientX - offsetX\) \+ 'px';[\s\S]*?dragTarget\.style\.top = \(e\.clientY - offsetY\) \+ 'px';[\s\S]*?\} else if \(isResizing && resizeTarget\) \{[\s\S]*?handleResize\(e\);[\s\S]*?\}[\s\S]*?\}\);/;

const newDragMove = `
  document.addEventListener('mousemove', (e) => {
    if (isDragging && dragTarget) {
      let newLeft = e.clientX - offsetX;
      let newTop = e.clientY - offsetY;
      
      const rect = dragTarget.getBoundingClientRect();
      const maxX = window.innerWidth - rect.width;
      const maxY = window.innerHeight - rect.height - 80; // leave room for dock

      newLeft = Math.max(0, Math.min(newLeft, maxX));
      newTop = Math.max(30, Math.min(newTop, maxY)); // 30 is menubar height
      
      dragTarget.style.left = newLeft + 'px';
      dragTarget.style.top = newTop + 'px';
    } else if (isResizing && resizeTarget) {
      handleResize(e);
    }
  });
`;

code = code.replace(dragMoveRegex, newDragMove.trim());

// 2. Remove snapping from mouseup
const dragUpRegex = /document\.addEventListener\('mouseup', \(e\) => \{[\s\S]*?if \(isDragging && dragTarget\) \{[\s\S]*?\/\/ Snap to Grid \/ Edges Logic[\s\S]*?isDragging = false;[\s\S]*?dragTarget = null;[\s\S]*?document\.body\.style\.userSelect = '';[\s\S]*?\}[\s\S]*?if \(isResizing\) \{[\s\S]*?isResizing = false;[\s\S]*?resizeTarget = null;[\s\S]*?document\.body\.style\.userSelect = '';[\s\S]*?\}[\s\S]*?\}\);/;

const newDragUp = `
  document.addEventListener('mouseup', (e) => {
    if (isDragging && dragTarget) {
      isDragging = false;
      dragTarget = null;
      document.body.style.userSelect = '';
    }
    
    if (isResizing) {
      isResizing = false;
      resizeTarget = null;
      document.body.style.userSelect = '';
    }
  });
`;

code = code.replace(dragUpRegex, newDragUp.trim());

// 3. Update handleResize to keep in bounds and snap to 10px grid
const resizeRegex = /function handleResize\(e\) \{[\s\S]*?if \(resizePos\.includes\('top'\)\) \{[\s\S]*?\}[\s\S]*?\}[\s\S]*?\}/;

const newHandleResize = `
  function handleResize(e) {
    let dx = e.clientX - startX;
    let dy = e.clientY - startY;

    // Granular grid snap (10px)
    dx = Math.round(dx / 10) * 10;
    dy = Math.round(dy / 10) * 10;

    const maxWidth = window.innerWidth;
    const maxHeight = window.innerHeight - 80; // dock space

    if (resizePos.includes('right')) {
      let newW = startWidth + dx;
      if (startLeft + newW > maxWidth) newW = maxWidth - startLeft;
      resizeTarget.style.width = Math.max(300, newW) + 'px';
    }
    if (resizePos.includes('bottom')) {
      let newH = startHeight + dy;
      if (startTop + newH > maxHeight) newH = maxHeight - startTop;
      resizeTarget.style.height = Math.max(200, newH) + 'px';
    }
    if (resizePos.includes('left')) {
      let newWidth = Math.max(300, startWidth - dx);
      let newLeft = startLeft + dx;
      if (newLeft < 0) {
        newWidth = startWidth + startLeft;
        newLeft = 0;
      }
      if (newWidth > 300) {
        resizeTarget.style.width = newWidth + 'px';
        resizeTarget.style.left = newLeft + 'px';
      }
    }
    if (resizePos.includes('top')) {
      let newHeight = Math.max(200, startHeight - dy);
      let newTop = startTop + dy;
      if (newTop < 30) {
        newHeight = startHeight + (startTop - 30);
        newTop = 30;
      }
      if (newHeight > 200) {
        resizeTarget.style.height = newHeight + 'px';
        resizeTarget.style.top = newTop + 'px';
      }
    }
  }

  // Ensure windows stay in bounds when window resizes
  window.addEventListener('resize', () => {
    windows.forEach(win => {
      if (win.classList.contains('window-active')) {
         const rect = win.getBoundingClientRect();
         const maxX = Math.max(0, window.innerWidth - rect.width);
         const maxY = Math.max(30, window.innerHeight - rect.height - 80);
         
         if (rect.left > maxX) win.style.left = maxX + 'px';
         if (rect.top > maxY) win.style.top = maxY + 'px';
      }
    });
  });
`;

code = code.replace(resizeRegex, newHandleResize.trim());

fs.writeFileSync('desktop-os.js', code);
