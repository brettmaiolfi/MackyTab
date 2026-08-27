import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

// Replace top bar event listeners with dock event listeners
code = code.replace(/document\.getElementById\('btnQuickAIStudio'\)\?.addEventListener\('click', \(\) => window\.open\('https:\/\/aistudio\.google\.com\/app', '_blank'\)\);/, '');
code = code.replace(/document\.getElementById\('btnQuickGitHub'\)\?.addEventListener\('click', \(\) => window\.open\('https:\/\/github\.com', '_blank'\)\);/, '');

code = code.replace(/document\.getElementById\('btnQuickHistory'\)\?/g, "document.getElementById('btnDockHistory')?");
code = code.replace(/document\.getElementById\('btnQuickExtensions'\)\?/g, "document.getElementById('btnDockExtensions')?");
code = code.replace(/document\.getElementById\('btnQuickDownloads'\)\?/g, "document.getElementById('btnDockDownloads')?");

fs.writeFileSync('newtab.js', code);
