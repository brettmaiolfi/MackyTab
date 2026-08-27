import fs from 'fs';
let css = fs.readFileSync('styles.css', 'utf8');

css = css.replace(/\.desktop-layout \{\s*position: relative;\s*display: block;\s*width: 100%;\s*height: calc\(100vh - 80px\); \/\* Leave room for menubar and dock \*\/\s*overflow: hidden;\s*margin-top: 10px;\s*\}/g, `.desktop-layout {
  position: relative;
  display: block;
  width: 100%;
  height: calc(100vh - 32px); /* Menubar height is 32px */
  overflow: hidden;
  margin-top: 0px;
}`);

fs.writeFileSync('styles.css', css);
