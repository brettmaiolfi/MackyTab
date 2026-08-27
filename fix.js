import fs from 'fs';
let code = fs.readFileSync('newtab.js', 'utf8');

const regex = /function renderCategoryPillCounts\(\) \{[\s\S]*?\},/m;

const replacement = `
function renderCategoryPillCounts() {
  const counts = { all: state.bookmarks.length, desktop: 0, work: 0, docs: 0, tools: 0, dev: 0, personal: 0 };
  state.bookmarks.forEach(bm => {
    if (counts[bm.category] !== undefined) {
      counts[bm.category]++;
    }
  });

  const updateCount = (id, count) => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = count;
      if (count > 0) {
        el.style.display = 'flex';
      } else {
        el.style.display = 'none'; // hide pill if zero
      }
    }
  };

  updateCount('catCountAll', counts.all);
  updateCount('catCountWork', counts.work);
  updateCount('catCountDocs', counts.docs);
  updateCount('catCountTools', counts.tools);
  updateCount('catCountDev', counts.dev);
  updateCount('catCountPersonal', counts.personal);
  updateCount('countCatDesktop', counts.desktop);
  
  updateCount('catCountPillAll', counts.all);
  updateCount('catCountPillWork', counts.work);
  updateCount('catCountPillDocs', counts.docs);
  updateCount('catCountPillTools', counts.tools);
  updateCount('catCountPillDev', counts.dev);
  updateCount('catCountPillPersonal', counts.personal);
  updateCount('catCountPillDesktop', counts.desktop);

  const defaultCategories = [
    { id: 'all', label: 'All' },
    { id: 'desktop', label: 'Desktop' },`;

code = code.replace(regex, replacement.trim() + ',');
fs.writeFileSync('newtab.js', code);
