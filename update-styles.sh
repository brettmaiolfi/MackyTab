cat << 'CSS_EOF' >> styles.css

/* Centered active window */
.stage-window.window-active {
  inset: 0;
  margin: auto;
  max-width: 95%;
  max-height: 95%;
  border-radius: var(--radius-xl);
}

/* Split Snap Zones */
.snap-zone {
  position: absolute;
  top: 10px;
  bottom: 10px;
  width: 48%;
  background: var(--accent-light);
  border: 2px dashed var(--accent-primary);
  border-radius: var(--radius-lg);
  opacity: 0;
  pointer-events: none;
  z-index: 50;
  transition: opacity 0.2s ease;
}

.snap-zone.active {
  opacity: 1;
}

.snap-zone-left { left: 10px; }
.snap-zone-right { right: 10px; }

/* Split Window States */
.stage-window.window-split-left {
  transform: scale(1) translateZ(0);
  opacity: 1;
  z-index: 10;
  pointer-events: auto;
  inset: 10px auto 10px 10px;
  width: calc(50% - 15px) !important;
  max-width: calc(50% - 15px) !important;
  height: calc(100% - 20px) !important;
  max-height: calc(100% - 20px) !important;
  margin: 0;
}

.stage-window.window-split-right {
  transform: scale(1) translateZ(0);
  opacity: 1;
  z-index: 10;
  pointer-events: auto;
  inset: 10px 10px 10px auto;
  width: calc(50% - 15px) !important;
  max-width: calc(50% - 15px) !important;
  height: calc(100% - 20px) !important;
  max-height: calc(100% - 20px) !important;
  margin: 0;
}

/* Tab Dragging Visuals */
.tab-drop-zone {
  box-shadow: inset 0 0 0 2px var(--accent-primary) !important;
  background: var(--accent-light) !important;
}

.tab-item.dragging {
  opacity: 0.5;
  transform: scale(0.95);
}
CSS_EOF
