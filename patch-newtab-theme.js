import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

// 1. Fix the click listener to separate theme and wallpaper cards
const themeClickRegex = /document\.querySelectorAll\('\.theme-card'\)\.forEach\(card => \{[\s\S]*?card\.addEventListener\('click', \(\) => \{[\s\S]*?const themeVal = card\.getAttribute\('data-theme-val'\);[\s\S]*?setTheme\(themeVal\);[\s\S]*?\}\);[\s\S]*?\}\);/;

const newThemeClick = `
  document.querySelectorAll('.theme-card').forEach(card => {
    card.addEventListener('click', () => {
      const themeVal = card.getAttribute('data-theme-val');
      const wallpaperVal = card.getAttribute('data-wallpaper-val');
      
      if (themeVal) {
        setTheme(themeVal);
      } else if (wallpaperVal) {
        setWallpaper(wallpaperVal);
      }
    });
  });
`;

code = code.replace(themeClickRegex, newThemeClick.trim());


// 2. Add setWallpaper function, and modify setTheme to not touch wallpaper cards
const setThemeRegex = /function setTheme\(themeName\) \{[\s\S]*?document\.querySelectorAll\('\.theme-card'\)\.forEach\(card => \{[\s\S]*?card\.classList\.toggle\('selected', card\.getAttribute\('data-theme-val'\) === themeName\);[\s\S]*?\}\);[\s\S]*?storageProvider\.set\(\{ theme: themeName \}\);[\s\S]*?showToast\(\`Palette switched to \$\{themeName\}\`\);[\s\S]*?\}/;

const newSetTheme = `
// Set Theme
function setTheme(themeName) {
  state.theme = themeName;
  document.documentElement.setAttribute('data-theme', themeName);
  
  document.querySelectorAll('.theme-card[data-theme-val]').forEach(card => {
    card.classList.toggle('selected', card.getAttribute('data-theme-val') === themeName);
  });

  storageProvider.set({ theme: themeName });
  showToast(\`Palette switched to \${themeName}\`);
}

// Set Wallpaper
function setWallpaper(wallpaperName) {
  state.wallpaper = wallpaperName;
  document.body.setAttribute('data-wallpaper', wallpaperName);
  
  document.querySelectorAll('.theme-card[data-wallpaper-val]').forEach(card => {
    card.classList.toggle('selected', card.getAttribute('data-wallpaper-val') === wallpaperName);
  });

  storageProvider.set({ wallpaper: wallpaperName });
}
`;

code = code.replace(setThemeRegex, newSetTheme.trim());

// 3. Inject load settings logic for wallpaper
code = code.replace(/if \(res\.theme\) \{\s*setTheme\(res\.theme\);\s*\}/, "if (res.theme) { setTheme(res.theme); }\n    if (res.wallpaper) { setWallpaper(res.wallpaper); } else { setWallpaper('default'); }");


fs.writeFileSync('newtab.js', code);
