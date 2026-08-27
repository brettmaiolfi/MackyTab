import fs from 'fs';
let html = fs.readFileSync('index.html', 'utf8');

const wallpaperHtml = `
      <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px; margin-top: 16px;">
        Wallpaper Settings:
      </p>
      <div class="theme-options-grid wallpaper-grid">
        <div class="theme-card selected" data-wallpaper-val="default">
          <span class="theme-preview-dot" style="background: #111;"></span>
          <span class="theme-name">Default</span>
        </div>
        <div class="theme-card" data-wallpaper-val="monterey">
          <span class="theme-preview-dot" style="background: linear-gradient(135deg, #d838ff, #1d64ff);"></span>
          <span class="theme-name">Monterey</span>
        </div>
        <div class="theme-card" data-wallpaper-val="ventura">
          <span class="theme-preview-dot" style="background: linear-gradient(135deg, #ff7e55, #ffb800);"></span>
          <span class="theme-name">Ventura</span>
        </div>
        <div class="theme-card" data-wallpaper-val="sonoma">
          <span class="theme-preview-dot" style="background: linear-gradient(135deg, #00ccff, #99ff33);"></span>
          <span class="theme-name">Sonoma</span>
        </div>
        <div class="theme-card" data-wallpaper-val="sequoia">
          <span class="theme-preview-dot" style="background: linear-gradient(135deg, #c83264, #3264c8);"></span>
          <span class="theme-name">Sequoia</span>
        </div>
      </div>
`;

// Insert it right after the theme-options-grid in the modal
html = html.replace(/<\/div>\s*<div style="display: flex; justify-content: flex-end; margin-top: 10px;">\s*<button class="btn-primary modal-close" data-modal="modalTheme">/, wallpaperHtml + '\n      </div>\n      <div style="display: flex; justify-content: flex-end; margin-top: 10px;">\n        <button class="btn-primary modal-close" data-modal="modalTheme">');

fs.writeFileSync('index.html', html);
