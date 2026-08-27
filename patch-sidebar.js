import fs from 'fs';
let html = fs.readFileSync('index.html', 'utf8');

const desktopItem = `
                <li class="sidebar-nav-item" data-category="desktop">
                  <div class="sidebar-nav-item-left">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                    <span>Desktop</span>
                  </div>
                  <span class="sidebar-nav-count" id="countCatDesktop">0</span>
                </li>
`;

if (!html.includes('data-category="desktop"')) {
  html = html.replace(/(<li class="sidebar-nav-item active" data-category="all">[\s\S]*?<\/li>)/, '$1\n' + desktopItem);
  fs.writeFileSync('index.html', html);
}
