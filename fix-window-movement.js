import fs from 'fs';
let code = fs.readFileSync('desktop-os.js', 'utf8');

// The dragging code limits top to 30px (menubar). Since menubar is gone (or we want to allow closer),
// let's change 30 to 0 or 5. Let's look at the menubar height in index.html, we just removed the Top Bar!
// Oh wait, is there still a menubar?
// Let's set the minimum top to 0 so users can drag it anywhere.
code = code.replace(/newTop = Math\.max\(30, Math\.min\(newTop, maxY\)\); \/\/ 30 is menubar height/g, 'newTop = Math.max(0, Math.min(newTop, maxY));');

// For resizing:
code = code.replace(/if \(newTop < 30\) \{[\s\S]*?newHeight = startHeight \+ \(startTop - 30\);[\s\S]*?newTop = 30;[\s\S]*?\}/g, `
      if (newTop < 0) {
        newHeight = startHeight + startTop;
        newTop = 0;
      }
`);

// When window resizes (viewport resize):
code = code.replace(/const maxY = Math\.max\(30, window\.innerHeight - rect\.height - 80\);/g, 'const maxY = Math.max(0, window.innerHeight - rect.height - 80);');

// Remove 10px snap in resizing:
code = code.replace(/dx = Math\.round\(dx \/ 10\) \* 10;/g, '');
code = code.replace(/dy = Math\.round\(dy \/ 10\) \* 10;/g, '');

fs.writeFileSync('desktop-os.js', code);
