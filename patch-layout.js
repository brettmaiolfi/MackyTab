import fs from 'fs';
let html = fs.readFileSync('index.html', 'utf8');

// 1. Move Dock to bottom
const dockRegex = /<nav class="macos-dock" id="macosDock">[\s\S]*?<\/nav>/;
const dockMatch = html.match(dockRegex);

if (dockMatch) {
  html = html.replace(dockRegex, ''); // Remove from original position
  
  // Insert at the bottom, just before toast container
  html = html.replace('<!-- Toast Notification Container -->', dockMatch[0] + '\n  <!-- Toast Notification Container -->');
}

// 2. Add Spotlight Search Overlay
const spotlightMarkup = `
  <!-- Spotlight Search Overlay -->
  <div class="spotlight-overlay hidden" id="spotlightOverlay">
    <div class="spotlight-window">
      <div class="spotlight-input-wrapper">
        <svg class="spotlight-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <input type="text" id="spotlightInput" class="spotlight-input" placeholder="Spotlight Search" autocomplete="off" spellcheck="false" />
      </div>
      <div class="spotlight-results hidden" id="spotlightResults">
         <!-- Dynamic results will go here -->
      </div>
    </div>
  </div>
`;

html = html.replace('</body>', spotlightMarkup + '\n</body>');

// 3. Update main layout class name to desktop-layout
html = html.replace('<div class="desktop-layout" id="desktopLayout">', '<div class="desktop-layout" id="desktopLayout">');

// 4. Update script tag
html = html.replace('<script src="stage-manager.js"></script>', '<script src="desktop-os.js"></script>');

fs.writeFileSync('index.html', html);
