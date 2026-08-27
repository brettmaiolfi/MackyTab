import fs from 'fs';
let css = fs.readFileSync('styles.css', 'utf8');

// Fix the dock duplicate styles
css = css.replace(/\.macos-dock \{\s*position: fixed;\s*bottom: 20px;\s*left: 50%;\s*transform: translateX\(-50%\);/g, '.macos-dock-old {');
css = css.replace(/transform: translateX\(-50%\) scale\(1\.05\);/g, 'transform: scale(1.05);');

fs.writeFileSync('styles.css', css);
