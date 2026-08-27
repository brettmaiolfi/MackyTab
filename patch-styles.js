import fs from 'fs';
let css = fs.readFileSync('styles.css', 'utf8');

// Replace Stage Manager CSS with Dock CSS
const dockCSS = `
/* ==========================================================================
   TRUE DESKTOP (Menubar, Floating Dock, Overlapping Windows)
   ========================================================================== */
.desktop-layout {
  position: relative;
  display: block;
  width: 100%;
  height: calc(100vh - 80px); /* Leave room for menubar and dock */
  overflow: hidden;
  margin-top: 10px;
}

.macos-dock {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  z-index: 10000;
  
  /* Authentic macOS Dock Glassmorphism */
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(40px) saturate(180%);
  -webkit-backdrop-filter: blur(40px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

[data-theme='light'] .macos-dock {
  background: rgba(255, 255, 255, 0.4);
  border: 1px solid rgba(0, 0, 0, 0.1);
  box-shadow: 0 10px 30px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

/* Authentic squircle dock icons */
.stage-item {
  width: 54px;
  height: 54px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--bg-window) 0%, var(--bg-card) 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275), filter 0.2s;
  cursor: pointer;
}

[data-theme='light'] .stage-item {
  border: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08), inset 0 1px 1px #ffffff;
}

.stage-item[data-view="bookmarks"] { background: linear-gradient(135deg, #30d158 0%, #28a745 100%); color: white; }
.stage-item[data-view="opentabs"] { background: linear-gradient(135deg, #0a84ff 0%, #0066cc 100%); color: white; }
.stage-item[data-view="sessions"] { background: linear-gradient(135deg, #bf5af2 0%, #8e24aa 100%); color: white; }

.stage-item svg {
  stroke: white;
  filter: drop-shadow(0 2px 3px rgba(0,0,0,0.2));
}

.stage-item:hover {
  transform: scale(1.15) translateY(-5px);
  filter: brightness(1.1);
}

.stage-item.active::after {
  content: '';
  position: absolute;
  bottom: -6px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(255,255,255,0.8);
  box-shadow: 0 0 2px rgba(0,0,0,0.5);
}

[data-theme='light'] .stage-item.active::after {
  background: rgba(0,0,0,0.6);
  box-shadow: none;
}

/* Spotlight Overlay */
.spotlight-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(5px);
  z-index: 20000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 20vh;
  transition: opacity 0.2s;
}

.spotlight-overlay.hidden {
  opacity: 0;
  pointer-events: none;
}

.spotlight-window {
  width: 650px;
  max-width: 90%;
  background: var(--bg-window);
  backdrop-filter: blur(40px) saturate(180%);
  -webkit-backdrop-filter: blur(40px) saturate(180%);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  box-shadow: 0 30px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.1);
  overflow: hidden;
  transform: scale(1);
  transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.spotlight-overlay.hidden .spotlight-window {
  transform: scale(0.95);
}

[data-theme='light'] .spotlight-window {
  background: rgba(255,255,255,0.8);
  box-shadow: 0 30px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05);
}

.spotlight-input-wrapper {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  gap: 16px;
}

.spotlight-icon {
  stroke: var(--text-muted);
}

.spotlight-input {
  flex: 1;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: 24px;
  font-weight: 300;
  outline: none;
  font-family: inherit;
}

.spotlight-input::placeholder {
  color: var(--text-muted);
  opacity: 0.5;
}

.spotlight-results {
  border-top: 1px solid var(--border-subtle);
  max-height: 400px;
  overflow-y: auto;
  padding: 8px 0;
}

/* True Desktop Floating Windows */
.macos-desktop-workspace.stage-managed {
  /* Use absolute positioning to allow freeform dragging */
  position: relative;
  width: 100%;
  height: 100%;
}

.stage-window {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 900px;
  max-width: 95%;
  height: 600px;
  max-height: 85%;
  transition: opacity 0.2s, transform 0.2s; /* Removed scale transitions for free dragging */
  /* Enhanced Glassmorphism for Desktop windows */
  background: var(--bg-window);
  backdrop-filter: blur(40px) saturate(180%);
  -webkit-backdrop-filter: blur(40px) saturate(180%);
  border: 1px solid rgba(255,255,255,0.1);
  box-shadow: 0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.15);
  border-radius: 12px;
}

[data-theme='light'] .stage-window {
  background: rgba(255,255,255,0.85);
  box-shadow: 0 30px 60px rgba(0,0,0,0.15), inset 0 1px 0 #ffffff;
  border: 1px solid rgba(0,0,0,0.1);
}

.stage-window.window-staged {
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, -40%) scale(0.95); /* Drop down effect when hidden */
}

.stage-window.window-active {
  opacity: 1;
  pointer-events: auto;
}

/* Remove boxy borders */
.sidebar-nav-item, .tab-item {
  border: none;
  border-radius: 6px;
}
.sidebar-nav-item:hover, .tab-item:hover {
  background: var(--bg-card-hover);
}

`;

// Note: Instead of doing a complex regex replacement for the huge stagemanager block,
// we just append these new overrides and rely on CSS specificity, or remove the old file's stagemanager block.
// Since we used cat >> earlier, let's just append this to styles.css so it overrides.
fs.appendFileSync('styles.css', dockCSS);
