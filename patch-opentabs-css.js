import fs from 'fs';
let css = fs.readFileSync('styles.css', 'utf8');

// The Open Tabs UI narrow width was added recently.
css = css.replace(/\/\* Narrower open tabs window default \*\/[\s\S]*?max-width: 90%;\n\}/, `
/* Narrower open tabs window default */
.stage-window[data-stage="opentabs"] {
  width: 600px !important; /* Make slightly wider to fit multi-column */
  max-width: 90%;
}
`);

// The open tabs list was:
// .opentabs-list { display: flex; flex-direction: column; gap: 4px; padding: 10px; }
// Let's replace it with a grid layout
css = css.replace(/\.opentabs-list \{\s*display: flex;\s*flex-direction: column;\s*gap: 4px;\s*padding: 10px;\s*\}/, `
.opentabs-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 8px;
  padding: 12px;
  align-items: start;
}`);

// Change the tab-item styles
css = css.replace(/\.opentabs-list \.tab-item \{[\s\S]*?\}/, `
.opentabs-list .tab-item {
  padding: 8px 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  transition: all 0.2s ease;
  cursor: pointer;
}`);

// Add border removal on hover override
css = css.replace(/\.opentabs-list \.tab-item:hover \{\s*background: var\(--accent-primary\);\s*color: white;\s*border-radius: 6px;\s*border-bottom-color: transparent;\s*\}/, `
.opentabs-list .tab-item:hover {
  background: var(--accent-primary);
  color: white;
  border-color: var(--accent-primary);
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
}`);

fs.writeFileSync('styles.css', css);
