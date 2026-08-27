import fs from 'fs';
let html = fs.readFileSync('index.html', 'utf8');

// Replace the first dock container (lines 654-694) with a combined version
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

      <div class="dock-item" id="btnThemeDock" title="Theme Settings" onclick="document.getElementById('modalTheme').classList.add('active')">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff375f" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>
        <div class="dock-tooltip">Theme Settings</div>
      </div>
    </div>
  </div>
`;

html = html.replace(dockContainerRegex, mergedDock.trim());

// Remove the second dock completely (lines 965-975)
const secondDockRegex = /<nav class="macos-dock" id="macosDock">[\s\S]*?<\/nav>/;
html = html.replace(secondDockRegex, '');

fs.writeFileSync('index.html', html);
