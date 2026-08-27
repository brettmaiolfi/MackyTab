import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

// Replace btnQuickX with btnDockX
code = code.replace(/btnQuickHistory/g, 'btnDockHistory');
code = code.replace(/btnQuickExtensions/g, 'btnDockExtensions');
code = code.replace(/btnQuickDownloads/g, 'btnDockDownloads');

fs.writeFileSync('newtab.js', code);
