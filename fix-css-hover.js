import fs from 'fs';
let css = fs.readFileSync('styles.css', 'utf8');

// Fix display:none transition issue in square-info
css = css.replace(
  /\.bookmarks-grid\.view-square \.square-info \{\s*display: none;[\s\S]*?\}/,
  `.bookmarks-grid.view-square .square-info {
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.2s ease, visibility 0.2s ease;
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: var(--bg-panel);
  padding: 8px 12px;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.3);
  z-index: 20;
  width: max-content;
  max-width: 200px;
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}`
);

css = css.replace(
  /\.bookmarks-grid\.view-square \.card-square:hover \.square-info \{\s*display: flex;\s*opacity: 1;\s*\}/,
  `.bookmarks-grid.view-square .card-square:hover .square-info {
  visibility: visible;
  opacity: 1;
}`
);

fs.writeFileSync('styles.css', css);
