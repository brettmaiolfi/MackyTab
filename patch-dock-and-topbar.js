import fs from 'fs';
let html = fs.readFileSync('index.html', 'utf8');

// 1. Remove Top Bar
const topBarRegex = /<div class="macos-workspace-header">[\s\S]*?<\/div>\s*<\/div>/;
html = html.replace(topBarRegex, '');

// 2. Modify Dock
// The dock was replaced recently, let's find it.
const dockContainerRegex = /<div class="macos-dock-container" id="macosDockContainer">[\s\S]*?<\/div>\s*<\/div>/;

const mergedDock = `
  <div class="macos-dock-container" id="macosDockContainer">
    <div class="macos-dock" id="macosDock">
      <div class="dock-item stage-item active" data-view="bookmarks" title="Bookmarks Manager">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ff9f0a" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
        <div class="dock-tooltip">Bookmarks Manager</div>
      </div>

      <div class="dock-item stage-item" data-view="opentabs" title="Open Windows & Tabs">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0a84ff" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
        <span class="dock-item-badge" id="dockOpenTabsBadge">0</span>
        <div class="dock-tooltip">Open Tabs Browser</div>
      </div>

      <div class="dock-item stage-item" data-view="sessions" title="Saved Tab Sessions">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#af52de" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
        <div class="dock-tooltip">Saved Sessions</div>
      </div>

      <div class="dock-divider"></div>

      <!-- NEW DOCK ITEMS -->
      <div class="dock-item" id="btnDockHistory" title="History">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#30d158" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        <div class="dock-tooltip">History</div>
      </div>
      <div class="dock-item" id="btnDockExtensions" title="Extensions">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff9f0a" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
        <div class="dock-tooltip">Extensions</div>
      </div>
      <div class="dock-item" id="btnDockDownloads" title="Downloads">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#64d2ff" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
        <div class="dock-tooltip">Downloads</div>
      </div>

      <div class="dock-divider"></div>

      <div class="dock-item" id="btnOpenThemeModal" title="Theme Settings">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff375f" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>
        <div class="dock-tooltip">Theme Settings</div>
      </div>
    </div>
  </div>
`;

html = html.replace(dockContainerRegex, mergedDock.trim());
fs.writeFileSync('index.html', html);
