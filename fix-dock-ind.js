import fs from 'fs';
let code = fs.readFileSync('desktop-os.js', 'utf8');

code = code.replace(/function updateDockIndicators\(\) \{[\s\S]*?\}/s, `function updateDockIndicators() {
  // Let newtab.js handle dock indicators so it matches the inner view
}`);
fs.writeFileSync('desktop-os.js', code);
