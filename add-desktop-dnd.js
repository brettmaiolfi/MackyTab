import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

// Add Drag-and-Drop for Desktop Area
const desktopDnd = `
  const desktop = document.getElementById('desktopIconGrid');
  if (desktop) {
    desktop.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      desktop.classList.add('drag-over-desktop');
    });
    desktop.addEventListener('dragleave', () => {
      desktop.classList.remove('drag-over-desktop');
    });
    desktop.addEventListener('drop', (e) => {
      e.preventDefault();
      desktop.classList.remove('drag-over-desktop');
      try {
        const raw = e.dataTransfer.getData('application/json');
        if (!raw) return;
        const data = JSON.parse(raw);
        if (data.type === 'bookmark' || data.type === 'tab') {
          // Add to desktop category
          const domain = extractDomain(data.url);
          const newBm = {
            id: 'bm-' + Date.now(),
            title: data.title,
            url: data.url,
            category: 'desktop',
            domain: domain
          };
          state.bookmarks.push(newBm);
          storageProvider.set({ bookmarks: state.bookmarks }, () => {
            showToast('Added to Desktop');
            renderApp();
          });
        }
      } catch (err) {
        console.error(err);
      }
    });
  }
`;

if (!code.includes('drag-over-desktop')) {
  code = code.replace(/document\.addEventListener\('DOMContentLoaded', async \(\) => \{/, "document.addEventListener('DOMContentLoaded', async () => {\n" + desktopDnd);
  fs.writeFileSync('newtab.js', code);
}
