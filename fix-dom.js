import fs from 'fs';

let html = fs.readFileSync('index.html', 'utf8');

// 1. Find sessions section
const sessMatch = html.match(/(<div class="sessions-dashboard-section".*?<\/div>\s*<\/div>)/s);
const sessHtml = sessMatch ? sessMatch[0] : '';

// 2. Find opentabs section
const tabsMatch = html.match(/(<div class="macos-opentabs-body".*?<\/main>\s*<\/div>)/s);
const tabsHtml = tabsMatch ? tabsMatch[0] : '';

// 3. Remove the entire macosSessionsWindow and macosOpenTabsWindow sections
html = html.replace(/<section class="macos-finder-window stage-window window-staged" id="macosSessionsWindow".*?<\/section>/s, '');
html = html.replace(/<section class="macos-finder-window macos-opentabs-window stage-window window-staged" id="macosOpenTabsWindow".*?<\/section>/s, '');

// 4. Inject them into macosMainViewport, right after bookmarksDashboardSection
const viewportMatch = html.match(/(<div class="bookmarks-section" id="bookmarksDashboardSection">.*?<\/div>\s*<\/div>)/s);
if (viewportMatch) {
  const replacement = viewportMatch[1] + '\n' + sessHtml + '\n' + tabsHtml.replace('id="openTabsWindowBody"', 'id="openTabsWindowBody" class="macos-opentabs-body hidden"');
  html = html.replace(viewportMatch[1], replacement);
}

fs.writeFileSync('index.html', html);
console.log("HTML Modified");
