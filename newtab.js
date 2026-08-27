/**
 * CUSTOM DASHTAB - Manifest V3 Chrome Extension Logic
 * Supports native Chrome extension APIs & high-fidelity browser sandbox fallback
 */

// Global State
const state = {
  isChromeExtension: false,
  theme: 'macos',
  gridCols: 'cols-3',
  layoutView: 'rectangle', // 'rectangle' | 'square' | 'list' | 'simple'
  iconSize: 'medium', // 'small' | 'medium' | 'large'
  bookmarkSize: 100, // 60 - 150 scale percentage
  dashView: 'bookmarks', // 'bookmarks' | 'sessions' | 'opentabs'
  openTabsViewMode: 'standard', // 'visual' | 'standard' | 'compact'
  sessionsViewMode: 'cards', // 'cards' | 'compact'
  sessionsSearchQuery: '',
  activeWindowFilter: 'all',
  clockFormat: '12',
  searchEngine: 'google',
  activeCategory: 'all',
  searchQuery: '',
  sidebarSearchQuery: '',
  tabsSort: 'window', // 'window' | 'name' | 'website' | 'lastUsed'
  drawerCollapsed: false,
  wallpaper: 'sequoia-sunrise',
  wallpaperDim: 0,
  wallpaperBlur: 0,
  wallpaperCycleInterval: 'off',
  customWallpaper: '',
  customSolidColor: '',
  desktopIconSize: 'medium', // 'small' | 'medium' | 'large' | 'huge'
  desktopGridSpacing: 'normal', // 'compact' | 'normal' | 'relaxed'
  desktopIconPositions: {}, // { [id: string]: { x: number, y: number } }
  dockItems: [], // Array of bookmark/folder IDs or special identifiers pinned to dock
  dockOverflowMode: 'auto', // 'auto' | 'scroll' | 'stack'
  dockMinimized: false, // compact screen minimized state
  bookmarks: [],
  openTabs: [],
  savedSessions: [],
  selectedTabIds: new Set(),
  collapsedWindowIds: new Set()
};

// Initial Seed Bookmarks for Preview Mode (includes folders & macOS shortcuts matching reference designs)
const SEED_BOOKMARKS = [
  { id: 'bm-desk-1', title: 'Macintosh HD', url: 'https://apple.com', category: 'desktop', domain: 'apple.com', customIcon: '💾' },
  { 
    id: 'folder-desk-1', 
    title: 'Work & Projects', 
    type: 'folder', 
    category: 'desktop',
    children: [
      { id: 'bm-child-1', title: 'Google AI Studio', url: 'https://aistudio.google.com', domain: 'aistudio.google.com', category: 'work' },
      { id: 'bm-child-2', title: 'GitHub Code', url: 'https://github.com', domain: 'github.com', category: 'dev' },
      { id: 'bm-child-3', title: 'Figma Design', url: 'https://figma.com', domain: 'figma.com', category: 'tools' },
      { id: 'bm-child-4', title: 'Gmail', url: 'https://mail.google.com', domain: 'mail.google.com', category: 'work' },
      { id: 'bm-child-5', title: 'Google Docs', url: 'https://docs.google.com', domain: 'docs.google.com', category: 'docs' },
      { id: 'bm-child-6', title: 'Google Calendar', url: 'https://calendar.google.com', domain: 'calendar.google.com', category: 'work' }
    ]
  },
  { id: 'bm-desk-2', title: 'Google AI Studio', url: 'https://aistudio.google.com', category: 'desktop', domain: 'aistudio.google.com' },
  { id: 'bm-desk-3', title: 'GitHub Code', url: 'https://github.com', category: 'desktop', domain: 'github.com' },
  { id: 'bm-desk-4', title: 'Figma Design', url: 'https://figma.com', category: 'desktop', domain: 'figma.com' },
  { id: 'bm-desk-5', title: 'Dev Terminal', url: 'https://developer.chrome.com', category: 'desktop', domain: 'developer.chrome.com', customIcon: '💻' },
  
  // Primary web applications suite matching reference designs (Grid View & Icon View)
  { id: 'bm-1', title: 'Gmail', url: 'https://mail.google.com', category: 'work', domain: 'mail.google.com', notes: "Gmail is email that's intuitive, efficient, and useful." },
  { id: 'bm-2', title: 'Google Calendar', url: 'https://calendar.google.com', category: 'work', domain: 'calendar.google.com', notes: 'Google Calendar scheduling and time management' },
  { id: 'bm-3', title: 'Chrome Web Store', url: 'https://chromewebstore.google.com', category: 'tools', domain: 'chromewebstore.google.com', notes: 'Add new features to Chrome by installing' },
  { id: 'bm-4', title: 'Google Drive', url: 'https://drive.google.com', category: 'work', domain: 'drive.google.com', notes: 'A safe place for all your files.' },
  { id: 'bm-5', title: 'Google Gemini', url: 'https://gemini.google.com', category: 'tools', domain: 'gemini.google.com', notes: "Google's AI assistant for writing, coding, learning," },
  { id: 'bm-6', title: 'Google Docs', url: 'https://docs.google.com', category: 'docs', domain: 'docs.google.com', notes: 'Free Online Documents for Personal Use' },
  { id: 'bm-7', title: 'Google Sites', url: 'https://sites.google.com', category: 'tools', domain: 'sites.google.com', notes: 'Build internal project hubs, team sites, public-' },
  { id: 'bm-8', title: 'Google AI Studio', url: 'https://aistudio.google.com', category: 'dev', domain: 'aistudio.google.com', notes: "Search the world's information and build with AI." },
  { id: 'bm-9', title: 'Google Photos', url: 'https://photos.google.com', category: 'personal', domain: 'photos.google.com', notes: 'The home for all your photos and videos.' },
  { id: 'bm-10', title: 'Google Analytics', url: 'https://analytics.google.com', category: 'work', domain: 'analytics.google.com', notes: 'Web analytics service offered by Google' },
  { id: 'bm-11', title: 'Raindrop', url: 'https://raindrop.io', category: 'tools', domain: 'raindrop.io', notes: 'All-in-one bookmark manager' },
  { id: 'bm-12', title: 'Dropbox', url: 'https://dropbox.com', category: 'work', domain: 'dropbox.com', notes: 'A modern workspace designed to reduce clutter' },
  { id: 'bm-13', title: 'Amazon', url: 'https://amazon.com', category: 'personal', domain: 'amazon.com', notes: "Online shopping from the earth's biggest selection." },
  { id: 'bm-14', title: 'Facebook', url: 'https://facebook.com', category: 'personal', domain: 'facebook.com', notes: 'Connect with friends, family and other people' },
  { id: 'bm-15', title: 'Product Hunt', url: 'https://producthunt.com', category: 'tools', domain: 'producthunt.com', notes: 'The best new products in tech' },
  { id: 'bm-16', title: 'Airbnb', url: 'https://airbnb.com', category: 'personal', domain: 'airbnb.com', notes: 'Unforgettable trips start with Airbnb.' },
  { id: 'bm-17', title: 'Airtable', url: 'https://airtable.com', category: 'work', domain: 'airtable.com', notes: 'Organize anything you can imagine' },
  { id: 'bm-18', title: 'Freepik', url: 'https://freepik.com', category: 'tools', domain: 'freepik.com', notes: 'Graphic resources for everyone.' },
  { id: 'bm-19', title: 'Figma', url: 'https://figma.com', category: 'tools', domain: 'figma.com', notes: 'The collaborative interface design tool' },
  { id: 'bm-20', title: 'Tweek Calendar', url: 'https://tweek.so', category: 'work', domain: 'tweek.so', notes: 'Super Simple To-Do Weekly Calendar' },
  { id: 'bm-21', title: 'Webflow', url: 'https://webflow.com', category: 'dev', domain: 'webflow.com', notes: 'Build production-ready web experiences without code' },
  { id: 'bm-22', title: 'TickTick', url: 'https://ticktick.com', category: 'work', domain: 'ticktick.com', notes: 'To-do list, checklist, and task manager' },
  { id: 'bm-23', title: 'Followr', url: 'https://followr.ai', category: 'tools', domain: 'followr.ai', notes: 'AI-powered social media management tool' },
  { id: 'bm-24', title: 'Deskera SSO', url: 'https://deskera.com', category: 'work', domain: 'deskera.com', notes: 'All-in-one enterprise business software' },
  { id: 'bm-25', title: 'Safari', url: 'https://apple.com/safari', category: 'tools', domain: 'apple.com', notes: 'Fast, secure, energy-efficient web browser' },
  { id: 'bm-26', title: 'Adobe Acrobat', url: 'https://adobe.com/acrobat', category: 'docs', domain: 'adobe.com', notes: 'Create, edit, convert, and sign PDF documents' },
  { id: 'bm-27', title: 'GitHub', url: 'https://github.com', category: 'dev', domain: 'github.com', notes: 'Source code repositories, code review & collaboration' },
  { id: 'bm-28', title: 'Tailwind CSS', url: 'https://tailwindcss.com', category: 'docs', domain: 'tailwindcss.com', notes: 'Modern utility-first CSS framework documentation' },
  { id: 'bm-29', title: 'React', url: 'https://react.dev', category: 'docs', domain: 'react.dev', notes: 'The library for web and native user interfaces' },
  { id: 'bm-30', title: 'YouTube', url: 'https://youtube.com', category: 'personal', domain: 'youtube.com', notes: 'Enjoy the videos and music you love' }
];

// Smart description helper
function getBookmarkDescription(bm) {
  if (bm.notes && bm.notes.trim()) return bm.notes.trim();
  if (bm.description && bm.description.trim()) return bm.description.trim();
  
  const title = (bm.title || '').toLowerCase();
  const domain = (bm.domain || '').toLowerCase();
  
  if (title.includes('gmail') || domain.includes('mail.google')) return "Gmail is email that's intuitive, efficient, and useful.";
  if (title.includes('calendar') || domain.includes('calendar.google')) return "Google Calendar scheduling and time management";
  if (title.includes('chrome web store') || domain.includes('chromewebstore')) return "Add new features to Chrome by installing";
  if (title.includes('drive') || domain.includes('drive.google')) return "A safe place for all your files.";
  if (title.includes('gemini')) return "Google's AI assistant for writing, coding, learning,";
  if (title.includes('docs') || domain.includes('docs.google')) return "Free Online Documents for Personal Use";
  if (title.includes('sites') || domain.includes('sites.google')) return "Build internal project hubs, team sites, public-";
  if (title.includes('ai studio') || domain.includes('aistudio.google')) return "Search the world's information and build with AI.";
  if (title.includes('photos') || domain.includes('photos.google')) return "The home for all your photos and videos.";
  if (title.includes('analytics') || domain.includes('analytics.google')) return "Web analytics service offered by Google";
  if (title.includes('raindrop') || domain.includes('raindrop.io')) return "All-in-one bookmark manager";
  if (title.includes('dropbox') || domain.includes('dropbox.com')) return "A modern workspace designed to reduce clutter";
  if (title.includes('amazon') || domain.includes('amazon.com')) return "Online shopping from the earth's biggest selection.";
  if (title.includes('facebook') || domain.includes('facebook.com')) return "Connect with friends, family and other people";
  if (title.includes('product hunt') || domain.includes('producthunt')) return "The best new products in tech";
  if (title.includes('airbnb') || domain.includes('airbnb.com')) return "Unforgettable trips start with Airbnb.";
  if (title.includes('airtable') || domain.includes('airtable.com')) return "Organize anything you can imagine";
  if (title.includes('freepik') || domain.includes('freepik.com')) return "Graphic resources for everyone.";
  if (title.includes('figma') || domain.includes('figma.com')) return "The collaborative interface design tool";
  if (title.includes('tweek') || domain.includes('tweek.so')) return "Super Simple To-Do Weekly Calendar";
  if (title.includes('webflow') || domain.includes('webflow.com')) return "Build production-ready web experiences without code";
  if (title.includes('ticktick') || domain.includes('ticktick.com')) return "To-do list, checklist, and task manager";
  if (title.includes('followr') || domain.includes('followr.ai')) return "AI-powered social media management tool";
  if (title.includes('deskera') || domain.includes('deskera.com')) return "All-in-one enterprise business software";
  if (title.includes('safari') || domain.includes('apple.com/safari')) return "Fast, secure, energy-efficient web browser";
  if (title.includes('acrobat') || title.includes('adobe') || domain.includes('adobe.com')) return "Create, edit, convert, and sign PDF documents";
  if (title.includes('github') || domain.includes('github.com')) return "Source code repositories, code review & collaboration";
  if (title.includes('tailwind') || domain.includes('tailwindcss')) return "Modern utility-first CSS framework documentation";
  if (title.includes('react') || domain.includes('react.dev')) return "The library for web and native user interfaces";
  if (title.includes('youtube') || domain.includes('youtube.com')) return "Enjoy the videos and music you love";
  if (title.includes('notion') || domain.includes('notion.so')) return "Connected workspace for wiki, docs & projects";
  if (title.includes('slack') || domain.includes('slack.com')) return "Team communication and collaboration platform";
  if (title.includes('spotify') || domain.includes('spotify.com')) return "Music and podcasts for everyone";
  
  return bm.domain || "Quick access bookmark";
}

// Vector & Brand Icon Generator for High-Res Displays
function getHighResBookmarkGraphic(bm, viewMode = 'grid') {
  if (bm.type === 'folder') {
    const childCount = (bm.children || []).length;
    return {
      html: `<div class="folder-svg-wrap" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">${getTahoeFolderSvg(bm.id, false, childCount, bm.color || 'blue')}</div>`,
      bgColor: 'transparent',
      isFolder: true
    };
  }

  // Custom User Image or Emoji
  if (bm.customIcon) {
    if (bm.customIcon.startsWith('http') || bm.customIcon.startsWith('data:image')) {
      return {
        html: `<img src="${bm.customIcon}" class="brand-vector-icon" alt="${escapeHtml(bm.title)}" onerror="this.onerror=null; this.src='https://www.google.com/s2/favicons?domain=${bm.domain || 'google.com'}&sz=128';" />`,
        bgColor: '#ffffff',
        isFolder: false
      };
    } else {
      return {
        html: `<span class="emoji-mac-icon">${escapeHtml(bm.customIcon)}</span>`,
        bgColor: '#ffffff',
        isFolder: false
      };
    }
  }

  const title = (bm.title || '').toLowerCase();
  const domain = (bm.domain || '').toLowerCase();
  const url = (bm.url || '').toLowerCase();

  // 1. Gmail
  if (title === 'gmail' || domain === 'mail.google.com' || url.includes('mail.google.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#4caf50" d="M45,16.2l-5,2.75l-5,4.75L35,40h7c1.657,0,3-1.343,3-3V16.2z"/>
        <path fill="#1e88e5" d="M3,16.2l3.614,1.71L13,23.7V40H6c-1.657,0-3-1.343-3-3V16.2z"/>
        <polygon fill="#e53935" points="35,11.2 24,19.45 13,11.2 12,17 13,23.7 24,31.95 35,23.7 36,17"/>
        <polygon fill="#c62828" points="3,12.298 3,16.2 13,23.7 13,11.2"/>
        <polygon fill="#fbc02d" points="45,12.298 45,16.2 35,23.7 35,11.2"/>
        <path fill="#e53935" d="M42.149,8.083l-16.5,12.375c-0.978,0.734-2.32,0.734-3.298,0L5.851,8.083C4.089,6.762,3,4.685,3,2.476V2c0-1.105,0.895-2,2-2h38c1.105,0,2,0.895,2,2v0.476C45,4.685,43.911,6.762,42.149,8.083z"/>
      </svg>`
    };
  }

  // 2. Google Calendar
  if (title.includes('calendar') || domain.includes('calendar.google.com') || url.includes('calendar.google.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 56 56" width="100%" height="100%">
        <rect x="4" y="6" width="48" height="44" rx="10" fill="#ffffff" stroke="#e0e0e0" stroke-width="1.5"/>
        <path d="M4 16c0-5.5 4.5-10 10-10h28c5.5 0 10 4.5 10 10v6H4v-6z" fill="#1a73e8"/>
        <text x="28" y="44" font-size="25" font-weight="bold" fill="#1a73e8" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif">31</text>
      </svg>`
    };
  }

  // 3. Chrome Web Store
  if (title.includes('chrome web store') || domain.includes('chromewebstore')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#fbc02d" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
        <path fill="#e53935" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
        <path fill="#4caf50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
        <path fill="#1565c0" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
      </svg>`
    };
  }

  // 4. Google Drive
  if (title.includes('google drive') || domain.includes('drive.google.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#FFC107" d="M17 6L31 6 45 30 31 30z"/>
        <path fill="#0066DA" d="M17 6L3 30 10 42 24 18z"/>
        <path fill="#00AC47" d="M31 30L45 30 38 42 10 42z"/>
      </svg>`
    };
  }

  // 5. Google Gemini
  if (title.includes('gemini')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <defs>
          <linearGradient id="geminiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#1ba0e2"/>
            <stop offset="50%" stop-color="#9b51e0"/>
            <stop offset="100%" stop-color="#e040fb"/>
          </linearGradient>
        </defs>
        <path fill="url(#geminiGrad)" d="M24 2C24 14.15 14.15 24 2 24C14.15 24 24 33.85 24 46C24 33.85 33.85 24 46 24C33.85 24 24 14.15 24 2Z"/>
      </svg>`
    };
  }

  // 6. Google Docs
  if (title.includes('docs') || domain.includes('docs.google.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#4285F4" d="M37 42H11a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h18l10 10v26a2 2 0 0 1-2 2z"/>
        <path fill="#A1C2FA" d="M29 6v10h10z"/>
        <path fill="#FFFFFF" d="M15 22h18v2.5H15zm0 6h18v2.5H15zm0 6h12v2.5H15z"/>
      </svg>`
    };
  }

  // 7. Google Sites
  if (title.includes('sites') || domain.includes('sites.google.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#7B1FA2" d="M37 42H11a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h18l10 10v26a2 2 0 0 1-2 2z"/>
        <path fill="#BA68C8" d="M29 6v10h10z"/>
        <rect x="15" y="22" width="18" height="12" rx="2" fill="#FFFFFF"/>
        <rect x="18" y="25" width="5" height="6" fill="#7B1FA2"/>
      </svg>`
    };
  }

  // 8. Google AI Studio / Google General
  if (title.includes('ai studio') || domain.includes('aistudio.google') || title === 'google') {
    return {
      bgColor: '#202124',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
      </svg>`
    };
  }

  // 9. Google Photos
  if (title.includes('photos') || domain.includes('photos.google.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#EA4335" d="M24 14c5.52 0 10-4.48 10-10H24v10z"/>
        <path fill="#4285F4" d="M34 24c0 5.52 4.48 10 10 10V24H34z"/>
        <path fill="#34A853" d="M24 34c-5.52 0-10 4.48-10 10h10V34z"/>
        <path fill="#FBBC05" d="M14 24c0-5.52-4.48-10-10-10v10h10z"/>
      </svg>`
    };
  }

  // 10. Google Analytics
  if (title.includes('analytics') || domain.includes('analytics.google.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <rect x="29" y="8" width="11" height="32" rx="5.5" fill="#F9AB00"/>
        <rect x="17" y="20" width="11" height="20" rx="5.5" fill="#E37400"/>
        <circle cx="9.5" cy="34.5" r="5.5" fill="#E37400"/>
      </svg>`
    };
  }

  // 11. Raindrop
  if (title.includes('raindrop') || domain.includes('raindrop.io')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <defs>
          <linearGradient id="rdGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#3f8cf3"/>
            <stop offset="100%" stop-color="#1652f0"/>
          </linearGradient>
        </defs>
        <path fill="url(#rdGrad)" d="M24 4C18 14 10 24 10 32a14 14 0 0 0 28 0c0-8-8-18-14-28z"/>
      </svg>`
    };
  }

  // 12. Dropbox
  if (title.includes('dropbox') || domain.includes('dropbox.com')) {
    return {
      bgColor: '#0061ff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#ffffff" d="M14 10L2 18L14 26L26 18L14 10ZM34 10L22 18L34 26L46 18L34 10ZM2 30L14 38L26 30L14 22L2 30ZM46 30L34 22L22 30L34 38L46 30ZM14 40.5L24 47L34 40.5L34 35.5L24 42L14 35.5L14 40.5Z"/>
      </svg>`
    };
  }

  // 13. Amazon
  if (title.includes('amazon') || domain.includes('amazon.com')) {
    return {
      bgColor: '#131921',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <text x="24" y="24" font-size="13" font-weight="900" fill="#ffffff" text-anchor="middle" font-family="-apple-system, system-ui">amazon</text>
        <path d="M12 28c8 6 16 6 24 0" stroke="#ff9900" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <polygon points="34,26 38,29 34,31" fill="#ff9900"/>
      </svg>`
    };
  }

  // 14. Facebook
  if (title.includes('facebook') || domain.includes('facebook.com')) {
    return {
      bgColor: '#1877f2',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#ffffff" d="M29 16h-4c-3.3 0-4 1.7-4 4v4h-4v6h4v14h6V30h5l1-6h-6v-3c0-1.7.5-2 2-2h2v-5z"/>
      </svg>`
    };
  }

  // 15. Product Hunt
  if (title.includes('product hunt') || domain.includes('producthunt')) {
    return {
      bgColor: '#da552f',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <text x="24" y="34" font-size="30" font-weight="bold" fill="#ffffff" text-anchor="middle" font-family="-apple-system, system-ui">P</text>
      </svg>`
    };
  }

  // 16. Airbnb
  if (title.includes('airbnb') || domain.includes('airbnb.com')) {
    return {
      bgColor: '#ff5a5f',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#ffffff" d="M24 6c-4.4 0-8 3.6-8 8 0 7.2 8 18 8 18s8-10.8 8-18c0-4.4-3.6-8-8-8zm0 11c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3z"/>
      </svg>`
    };
  }

  // 17. Airtable
  if (title.includes('airtable') || domain.includes('airtable.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#F82B60" d="M22 6L4 16l18 10 18-10L22 6z"/>
        <path fill="#2D7FF9" d="M20 28.5L4 18.5V36l16 6V28.5z"/>
        <path fill="#FCB400" d="M24 28.5l16-10V36l-16 6V28.5z"/>
      </svg>`
    };
  }

  // 18. Freepik
  if (title.includes('freepik') || domain.includes('freepik.com')) {
    return {
      bgColor: '#1273eb',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <circle cx="24" cy="24" r="16" fill="#ffffff"/>
        <circle cx="18" cy="22" r="2.5" fill="#1273eb"/>
        <circle cx="30" cy="22" r="2.5" fill="#1273eb"/>
        <path d="M18 28c2 3 10 3 12 0" stroke="#1273eb" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      </svg>`
    };
  }

  // 19. Figma
  if (title.includes('figma') || domain.includes('figma.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#F24E1E" d="M16 6h8v8h-8z"/>
        <path fill="#FF7262" d="M24 6h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4h-8z"/>
        <path fill="#A259FF" d="M16 14h8v8h-8z"/>
        <path fill="#1ABCFE" d="M24 14h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4h-8z"/>
        <path fill="#0ACF83" d="M16 22h8v8a4 4 0 0 1-4 4 4 4 0 0 1-4-4z"/>
      </svg>`
    };
  }

  // 20. Tweek Calendar
  if (title.includes('tweek') || domain.includes('tweek.so')) {
    return {
      bgColor: '#e8f2ff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <circle cx="24" cy="24" r="14" fill="#111827"/>
        <circle cx="20" cy="20" r="2" fill="#ffffff"/>
        <polygon points="26,20 34,22 26,26" fill="#f59e0b"/>
      </svg>`
    };
  }

  // 21. Webflow
  if (title.includes('webflow') || domain.includes('webflow.com')) {
    return {
      bgColor: '#146ef5',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <text x="24" y="34" font-size="28" font-style="italic" font-weight="900" fill="#ffffff" text-anchor="middle" font-family="-apple-system, system-ui">W</text>
      </svg>`
    };
  }

  // 22. TickTick
  if (title.includes('ticktick') || domain.includes('ticktick.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <circle cx="24" cy="24" r="18" fill="#3274e6"/>
        <path d="M16 24l6 6 12-12" stroke="#ffcc00" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </svg>`
    };
  }

  // 23. Followr
  if (title.includes('followr') || domain.includes('followr.ai')) {
    return {
      bgColor: '#20c997',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <text x="24" y="33" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle" font-family="-apple-system, system-ui">Fo</text>
      </svg>`
    };
  }

  // 24. Deskera SSO
  if (title.includes('deskera') || domain.includes('deskera.com')) {
    return {
      bgColor: '#e63946',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <text x="24" y="33" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle" font-family="-apple-system, system-ui">De</text>
      </svg>`
    };
  }

  // 25. Safari
  if (title.includes('safari') || domain.includes('apple.com/safari')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <circle cx="24" cy="24" r="18" fill="#1b88e8"/>
        <circle cx="24" cy="24" r="14" fill="#ffffff"/>
        <polygon points="24,12 28,24 24,24" fill="#e53935"/>
        <polygon points="24,36 20,24 24,24" fill="#1b88e8"/>
      </svg>`
    };
  }

  // 26. Adobe Acrobat
  if (title.includes('acrobat') || title.includes('adobe') || domain.includes('adobe.com')) {
    return {
      bgColor: '#e53225',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#ffffff" d="M12 34c4-1 9-8 12-14 3 6 8 13 12 14-4-3-7-14-7-18h-10c0 4-3 15-7 18z"/>
      </svg>`
    };
  }

  // 27. GitHub
  if (title.includes('github') || domain.includes('github.com')) {
    return {
      bgColor: '#181717',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#ffffff" d="M24 6a18 18 0 0 0-5.7 35.1c.9.2 1.2-.4 1.2-.9v-3.1c-5 .9-6.1-2.4-6.1-2.4-.8-2.1-2-2.7-2-2.7-1.6-1.1.1-1.1.1-1.1 1.8.1 2.8 1.9 2.8 1.9 1.6 2.8 4.2 2 5.2 1.5.2-1.2.6-2 1.2-2.5-4-.5-8.2-2-8.2-8.9 0-2 .7-3.6 1.9-4.8-.2-.5-.8-2.3.2-4.8 0 0 1.5-.5 5 1.9a17.2 17.2 0 0 1 9.1 0c3.5-2.4 5-1.9 5-1.9 1 2.5.4 4.3.2 4.8 1.2 1.2 1.9 2.8 1.9 4.8 0 6.9-4.2 8.4-8.2 8.9.7.6 1.3 1.7 1.3 3.5v5.2c0 .5.3 1.1 1.2.9A18 18 0 0 0 24 6z"/>
      </svg>`
    };
  }

  // 28. YouTube
  if (title.includes('youtube') || domain.includes('youtube.com')) {
    return {
      bgColor: '#ffffff',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#FF0000" d="M43.2 14.8c-.5-1.9-2-3.4-3.9-3.9C35.8 10 24 10 24 10s-11.8 0-15.3.9c-1.9.5-3.4 2-3.9 3.9C4 18.3 4 24 4 24s0 5.7.8 9.2c.5 1.9 2 3.4 3.9 3.9 3.5.9 15.3.9 15.3.9s11.8 0 15.3-.9c1.9-.5 3.4-2 3.9-3.9.8-3.5.8-9.2.8-9.2s0-5.7-.8-9.2z"/>
        <polygon points="20,30 30,24 20,18" fill="#ffffff"/>
      </svg>`
    };
  }

  // 29. Tailwind CSS
  if (title.includes('tailwind') || domain.includes('tailwindcss')) {
    return {
      bgColor: '#0f172a',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <path fill="#38bdf8" d="M24 12c-4.8 0-7.8 2.4-9 7.2 1.8-2.4 4.2-3.3 7.2-2.7 1.7.3 2.9 1.6 4.3 3 2.2 2.3 4.7 4.9 10.1 4.9 4.8 0 7.8-2.4 9-7.2-1.8 2.4-4.2 3.3-7.2 2.7-1.7-.3-2.9-1.6-4.3-3-2.2-2.3-4.7-4.9-10.1-4.9zm-12 12c-4.8 0-7.8 2.4-9 7.2 1.8-2.4 4.2-3.3 7.2-2.7 1.7.3 2.9 1.6 4.3 3 2.2 2.3 4.7 4.9 10.1 4.9 4.8 0 7.8-2.4 9-7.2-1.8 2.4-4.2 3.3-7.2 2.7-1.7-.3-2.9-1.6-4.3-3-2.2-2.3-4.7-4.9-10.1-4.9z"/>
      </svg>`
    };
  }

  // 30. React
  if (title.includes('react') || domain.includes('react.dev')) {
    return {
      bgColor: '#20232a',
      html: `<svg class="brand-vector-icon" viewBox="0 0 48 48" width="100%" height="100%">
        <ellipse cx="24" cy="24" rx="16" ry="6" fill="none" stroke="#61dafb" stroke-width="2" transform="rotate(30 24 24)"/>
        <ellipse cx="24" cy="24" rx="16" ry="6" fill="none" stroke="#61dafb" stroke-width="2" transform="rotate(90 24 24)"/>
        <ellipse cx="24" cy="24" rx="16" ry="6" fill="none" stroke="#61dafb" stroke-width="2" transform="rotate(150 24 24)"/>
        <circle cx="24" cy="24" r="3" fill="#61dafb"/>
      </svg>`
    };
  }

  // Fallback for all other websites: High-Resolution Favicon
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${bm.domain || 'google.com'}&sz=128`;
  return {
    bgColor: '#ffffff',
    html: `<img src="${faviconUrl}" class="brand-vector-icon" alt="${escapeHtml(bm.title)}" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 48 48%22><rect width=%2248%22 height=%2248%22 rx=%2210%22 fill=%22%232563eb%22/><text x=%2224%22 y=%2232%22 font-size=%2222%22 fill=%22white%22 text-anchor=%22middle%22 font-family=%22sans-serif%22 font-weight=%22bold%22>🌐</text></svg>';" />`,
    isFolder: false
  };
}

// Initial Seed Open Tabs grouped by distinct windows for Preview Mode
const SEED_TABS = [
  { id: 101, windowId: 1001, windowName: 'Window 1 - Main Workspace', title: 'Google AI Studio Applet', url: 'https://aistudio.google.com/app', favIconUrl: 'https://www.google.com/s2/favicons?domain=aistudio.google.com&sz=32', active: true },
  { id: 102, windowId: 1001, windowName: 'Window 1 - Main Workspace', title: 'Chrome Extension Manifest V3 Docs', url: 'https://developer.chrome.com/docs/extensions/mv3/', favIconUrl: 'https://www.google.com/s2/favicons?domain=developer.chrome.com&sz=32', active: false },
  { id: 103, windowId: 1001, windowName: 'Window 1 - Main Workspace', title: 'GitHub - Pull Requests', url: 'https://github.com/pulls', favIconUrl: 'https://www.google.com/s2/favicons?domain=github.com&sz=32', active: false },
  { id: 104, windowId: 1002, windowName: 'Window 2 - Design & Specs', title: 'Figma Design System Canvas', url: 'https://figma.com/file/sample', favIconUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=32', active: false },
  { id: 105, windowId: 1002, windowName: 'Window 2 - Design & Specs', title: 'Tailwind CSS v4 Quickstart', url: 'https://tailwindcss.com/docs', favIconUrl: 'https://www.google.com/s2/favicons?domain=tailwindcss.com&sz=32', active: false },
  { id: 106, windowId: 1003, windowName: 'Window 3 - Research & Media', title: 'YouTube - Tech Videos', url: 'https://youtube.com', favIconUrl: 'https://www.google.com/s2/favicons?domain=youtube.com&sz=32', active: false }
];

// Initial Seed Saved Sessions Snapshot for Preview Mode
const SEED_SESSIONS = [
  {
    id: 'session-seed-1',
    name: 'Frontend Dev & Tools Sprint',
    createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    tabs: [
      { title: 'Google AI Studio Applet', url: 'https://aistudio.google.com' },
      { title: 'Tailwind CSS Documentation', url: 'https://tailwindcss.com/docs' },
      { title: 'React Official Documentation', url: 'https://react.dev' },
      { title: 'Figma Design Workspace', url: 'https://figma.com' }
    ]
  },
  {
    id: 'session-seed-2',
    name: 'Research & Extension Specs',
    createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    tabs: [
      { title: 'GitHub Code Repositories', url: 'https://github.com' },
      { title: 'MDN Web Docs Reference', url: 'https://developer.mozilla.org' },
      { title: 'Chrome MV3 Extension Specs', url: 'https://developer.chrome.com/docs/extensions/mv3/' }
    ]
  }
];

// Chrome Extension Storage & Polyfill Layer
const hasChromeStorage = () => {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage && chrome.storage.local);
};

function triggerSyncIndicator(text = 'Saved') {
  const pill = document.getElementById('statusSyncPill');
  if (!pill) return;
  const label = pill.querySelector('span:not(.pulse-dot)');
  if (label) label.textContent = text;
  pill.classList.add('synced-pulse');
  setTimeout(() => {
    pill.classList.remove('synced-pulse');
    if (label) label.textContent = 'Synced';
  }, 1200);
}

const fallbackGet = (keys, callback) => {
  const data = {};
  try {
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('dashtab_storage') : null;
    const parsed = stored ? JSON.parse(stored) : {};
    const keyList = Array.isArray(keys) ? keys : (typeof keys === 'string' ? [keys] : Object.keys(keys || {}));
    if (keyList.length === 0) {
      Object.assign(data, parsed);
    } else {
      keyList.forEach(k => {
        data[k] = parsed[k] !== undefined ? parsed[k] : (typeof keys === 'object' && !Array.isArray(keys) ? keys[k] : undefined);
      });
    }
  } catch (e) {
    console.warn('Fallback storage get error:', e);
  }
  if (callback) callback(data);
};

const fallbackSet = (items, callback) => {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('dashtab_storage');
      const parsed = stored ? JSON.parse(stored) : {};
      Object.assign(parsed, items);
      localStorage.setItem('dashtab_storage', JSON.stringify(parsed));
    }
  } catch (e) {
    console.warn('Fallback storage set error:', e);
  }
  if (callback) callback();
};

const storageProvider = {
  get: (keys, callback) => {
    if (hasChromeStorage()) {
      try {
        chrome.storage.local.get(keys, (chromeData) => {
          if (chrome.runtime && chrome.runtime.lastError) {
            console.warn('chrome.storage.local.get error:', chrome.runtime.lastError);
            fallbackGet(keys, callback);
            return;
          }
          let data = chromeData || {};
          const keyList = Array.isArray(keys) ? keys : (typeof keys === 'string' ? [keys] : Object.keys(keys || {}));
          const hasAnyValue = keyList.some(k => data[k] !== undefined);
          
          // Smooth migration if chrome.storage.local was empty but localStorage had data
          if (!hasAnyValue && typeof localStorage !== 'undefined') {
            try {
              const stored = localStorage.getItem('dashtab_storage');
              if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed && Object.keys(parsed).length > 0) {
                  chrome.storage.local.set(parsed, () => {});
                  data = Object.assign({}, parsed, data);
                }
              }
            } catch (e) {}
          }
          
          if (callback) callback(data);
        });
        return;
      } catch (err) {
        console.warn('Error reading from chrome.storage.local:', err);
      }
    }
    fallbackGet(keys, callback);
  },
  set: (items, callback) => {
    // 1. Persist directly to chrome.storage.local
    if (hasChromeStorage()) {
      try {
        chrome.storage.local.set(items, () => {
          if (chrome.runtime && chrome.runtime.lastError) {
            console.warn('chrome.storage.local.set error:', chrome.runtime.lastError);
          }
          triggerSyncIndicator('Saved');
          if (callback) callback();
        });
      } catch (err) {
        console.warn('Error calling chrome.storage.local.set:', err);
      }
    }
    // 2. Backup mirror to localStorage
    fallbackSet(items, hasChromeStorage() ? null : () => {
      triggerSyncIndicator('Saved');
      if (callback) callback();
    });
  }
};

window.storageProvider = storageProvider;

// Real-time synchronization across multiple tabs via chrome.storage.onChanged
if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local') {
      let shouldReapplyTheme = false;
      let shouldReapplyWallpaper = false;
      let shouldReapplyDesktop = false;
      let shouldRerender = false;

      if (changes.theme) {
        state.theme = changes.theme.newValue;
        document.documentElement.setAttribute('data-theme', state.theme);
        shouldReapplyTheme = true;
      }
      if (changes.wallpaper) {
        state.wallpaper = changes.wallpaper.newValue;
        shouldReapplyWallpaper = true;
      }
      if (changes.customWallpaper) {
        state.customWallpaper = changes.customWallpaper.newValue;
        shouldReapplyWallpaper = true;
      }
      if (changes.customSolidColor) {
        state.customSolidColor = changes.customSolidColor.newValue;
        shouldReapplyWallpaper = true;
      }
      if (changes.wallpaperDim) {
        state.wallpaperDim = Number(changes.wallpaperDim.newValue);
        applyWallpaperDimAndBlur();
      }
      if (changes.wallpaperBlur) {
        state.wallpaperBlur = Number(changes.wallpaperBlur.newValue);
        applyWallpaperDimAndBlur();
      }
      if (changes.desktopIconPositions) {
        state.desktopIconPositions = changes.desktopIconPositions.newValue || {};
        shouldReapplyDesktop = true;
      }
      if (changes.desktopIconSize) {
        state.desktopIconSize = changes.desktopIconSize.newValue || 'medium';
        shouldReapplyDesktop = true;
      }
      if (changes.desktopGridSpacing) {
        state.desktopGridSpacing = changes.desktopGridSpacing.newValue || 'normal';
        shouldReapplyDesktop = true;
      }
      if (changes.desktopWindowArrangement && typeof window.restoreWindowArrangement === 'function') {
        window.restoreWindowArrangement(changes.desktopWindowArrangement.newValue);
      }
      if (changes.bookmarks) {
        state.bookmarks = changes.bookmarks.newValue || [];
        shouldRerender = true;
      }
      if (changes.savedSessions) {
        state.savedSessions = changes.savedSessions.newValue || [];
        shouldRerender = true;
      }

      if (shouldReapplyWallpaper || shouldReapplyTheme) {
        applyWallpaperVisuals();
      }
      if (shouldReapplyDesktop) {
        renderDesktopIcons();
      }
      if (shouldRerender) {
        renderApp();
      }
    }
  });
}

// DOM Elements
let elClockDigital, elClockPeriod, elClockDate, elGreetingText;
let elSearchInput, elSearchEngineSelect, elBookmarksGrid, elTabsList;
let elOpenTabsCount, elDashBody, elModeText, elModeDot;
let elBatchBar, elBatchCountBadge;

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  setupGlobalDragAndDropListeners();
  detectEnvironment();
  bindDOMElements();
  setupEventListeners();
  setupDesktopContextMenus();
  setupWallpaperCenter();
  setupEditDesktopItemModal();
  setupFolderViewerAndModals();
  startClock();
  await loadStoredPreferencesAndData();
  setupResponsiveDockEngine();
  setupDesktopReflowEngine();
  renderApp();
});

// Environment Detector
function detectEnvironment() {
  state.isChromeExtension = Boolean(
    typeof chrome !== 'undefined' && 
    chrome.runtime && 
    chrome.runtime.id && 
    chrome.bookmarks && 
    chrome.tabs
  );

  elModeText = document.getElementById('modeText');
  elModeDot = document.getElementById('modeDot');

  if (state.isChromeExtension) {
    if (elModeText) elModeText.textContent = 'Chrome Extension Active';
    if (elModeDot) elModeDot.style.backgroundColor = '#10b981';
  } else {
    if (elModeText) elModeText.textContent = 'Web Preview Mode (Full Extension Simulation)';
    if (elModeDot) elModeDot.style.backgroundColor = '#6366f1';
  }
}

// Bind DOM References
function bindDOMElements() {
  elClockDigital = document.getElementById('clockTime');
  elClockPeriod = document.getElementById('clockPeriod');
  elClockDate = document.getElementById('clockDate');
  elGreetingText = document.getElementById('greetingText');
  
  elSearchInput = document.getElementById('searchInput');
  elSearchEngineSelect = document.getElementById('searchEngineSelect');
  elBookmarksGrid = document.getElementById('bookmarksGrid');
  elTabsList = document.getElementById('tabsList');
  elOpenTabsCount = document.getElementById('openTabsCount');
  elDashBody = document.getElementById('dashBody');

  elBatchBar = document.getElementById('batchActionsBar');
  elBatchCountBadge = document.getElementById('batchCountBadge');
}

// Clock Logic
function startClock() {
  updateClock();
  setInterval(updateClock, 1000);
}

function updateClock() {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  let period = '';
  if (state.clockFormat === '12') {
    period = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
  }
  
  const timeString = `${String(hours).padStart(2, '0')}:${minutes}:${seconds}`;
  if (elClockDigital) elClockDigital.textContent = timeString;
  if (elClockPeriod) elClockPeriod.textContent = period;

  const curHour = now.getHours();
  let greeting = 'Good Day';
  if (curHour >= 5 && curHour < 12) greeting = 'Good Morning';
  else if (curHour >= 12 && curHour < 17) greeting = 'Good Afternoon';
  else if (curHour >= 17 && curHour < 22) greeting = 'Good Evening';
  else greeting = 'Working Late?';

  if (elGreetingText) elGreetingText.textContent = greeting;

  const options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
  if (elClockDate) elClockDate.textContent = now.toLocaleDateString('en-US', options);

  // macOS Top Menubar Clock (e.g., "Fri Aug 21  3:51 PM")
  const elMacClock = document.getElementById('macosClockText');
  if (elMacClock) {
    const macDay = now.toLocaleDateString('en-US', { weekday: 'short' });
    const macMonth = now.toLocaleDateString('en-US', { month: 'short' });
    const macDate = now.getDate();
    const macTime = `${hours}:${minutes} ${period}`;
    elMacClock.textContent = `${macDay} ${macMonth} ${macDate}  ${macTime}`;
  }
}

// Preferences & Data Loader
function loadStoredPreferencesAndData() {
  return new Promise((resolve) => {
    storageProvider.get([
      'theme', 'gridCols', 'layoutView', 'iconSize', 'bookmarkSize', 'clockFormat', 'searchEngine', 
      'bookmarks', 'savedSessions', 'drawerCollapsed',
      'wallpaper', 'wallpaperDim', 'wallpaperBlur', 'wallpaperCycleInterval',
      'customWallpaper', 'customSolidColor',
      'desktopIconSize', 'desktopGridSpacing', 'desktopIconPositions', 'desktopWindowArrangement', 'dockItems',
      'dockOverflowMode', 'dockMinimized', 'dockOrder', 'dockHiddenItems',
      'openTabsViewMode', 'sessionsViewMode'
    ], (res) => {
      state.theme = res.theme || 'macos';
      state.gridCols = res.gridCols || 'cols-3';
      state.layoutView = res.layoutView || 'rectangle';
      state.iconSize = res.iconSize || 'medium';
      state.bookmarkSize = res.bookmarkSize ? Number(res.bookmarkSize) : (res.iconSize === 'small' ? 75 : (res.iconSize === 'large' ? 125 : 100));
      state.clockFormat = res.clockFormat || '12';
      state.searchEngine = res.searchEngine || 'google';
      state.drawerCollapsed = Boolean(res.drawerCollapsed);
      state.openTabsViewMode = res.openTabsViewMode || 'standard';
      state.sessionsViewMode = res.sessionsViewMode || 'cards';
      
      state.wallpaper = res.wallpaper || 'sequoia-sunrise';
      state.wallpaperDim = res.wallpaperDim !== undefined ? Number(res.wallpaperDim) : 0;
      state.wallpaperBlur = res.wallpaperBlur !== undefined ? Number(res.wallpaperBlur) : 0;
      state.wallpaperCycleInterval = res.wallpaperCycleInterval || 'off';
      state.customWallpaper = res.customWallpaper || '';
      state.customSolidColor = res.customSolidColor || '';
      
      state.desktopIconSize = res.desktopIconSize || 'medium';
      state.desktopGridSpacing = res.desktopGridSpacing || 'normal';
      state.desktopIconPositions = res.desktopIconPositions || {};
      state.dockItems = res.dockItems || ['bm-desk-1', 'folder-desk-1'];
      state.dockOrder = res.dockOrder || [];
      state.dockHiddenItems = res.dockHiddenItems || [];
      state.dockOverflowMode = res.dockOverflowMode || 'auto';
      state.dockMinimized = Boolean(res.dockMinimized);

      if (res.desktopWindowArrangement && typeof window.restoreWindowArrangement === 'function') {
        window.restoreWindowArrangement(res.desktopWindowArrangement);
      } else if (res.desktopWindowArrangement) {
        window.initialDesktopWindowArrangement = res.desktopWindowArrangement;
      }

      if (!res.savedSessions || res.savedSessions.length === 0) {
        state.savedSessions = [...SEED_SESSIONS];
        storageProvider.set({ savedSessions: state.savedSessions });
      } else {
        state.savedSessions = res.savedSessions;
      }

      document.documentElement.setAttribute('data-theme', state.theme);
      applyWallpaperVisuals();
      applyWallpaperDimAndBlur();

      if (state.wallpaperCycleInterval === 'startup') {
        cycleNextWallpaper(true);
      } else {
        initWallpaperCycleTimer();
      }

      if (elSearchEngineSelect) elSearchEngineSelect.value = state.searchEngine;
      
      // Update Layout View buttons and select dropdown
      document.querySelectorAll('#layoutViewBar .segmented-btn, #layoutSwitcherBar .layout-view-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-view') === state.layoutView);
      });
      const layoutSelect = document.getElementById('layoutViewSelect');
      if (layoutSelect) layoutSelect.value = state.layoutView;

      const iconSizeSelect = document.getElementById('iconSizeSelect');
      if (iconSizeSelect) iconSizeSelect.value = state.iconSize;

      const bookmarkSizeSlider = document.getElementById('bookmarkSizeSlider');
      if (bookmarkSizeSlider) bookmarkSizeSlider.value = state.bookmarkSize;
      document.documentElement.style.setProperty('--bm-scale', (state.bookmarkSize / 100).toFixed(2));

      if (elBookmarksGrid) {
        elBookmarksGrid.style.setProperty('--bm-scale', (state.bookmarkSize / 100).toFixed(2));
        const viewClass = `view-${state.layoutView}`;
        const sizeClass = `size-${state.iconSize}`;
        if (state.layoutView === 'rectangle') {
          elBookmarksGrid.className = `bookmarks-grid ${state.gridCols} ${viewClass} ${sizeClass}`;
        } else {
          elBookmarksGrid.className = `bookmarks-grid ${viewClass} ${sizeClass}`;
        }
      }

      if (state.drawerCollapsed && elDashBody) {
        elDashBody.classList.add('drawer-collapsed');
      }

      fetchBookmarks(res.bookmarks, () => {
        fetchOpenTabs(() => {
          resolve();
        });
      });
    });
  });
}

// Fetch Chrome or Storage Bookmarks
function fetchBookmarks(storedCustom, callback) {
  if (state.isChromeExtension) {
    chrome.bookmarks.getTree((tree) => {
      const flattened = [];
      function traverse(node, folderName = '') {
        if (node.url) {
          try {
            const domain = new URL(node.url).hostname;
            flattened.push({
              id: node.id,
              title: node.title || domain,
              url: node.url,
              domain: domain,
              category: determineCategory(node.title, domain, folderName)
            });
          } catch (e) {
            // skip invalid url
          }
        }
        if (node.children) {
          node.children.forEach(child => traverse(child, node.title || folderName));
        }
      }
      if (tree && tree.length) {
        tree.forEach(root => traverse(root));
      }
      state.bookmarks = flattened.length > 0 ? flattened : [...SEED_BOOKMARKS];
      // Ensure at least some desktop shortcuts exist
      if (!state.bookmarks.some(b => b.category === 'desktop')) {
        const deskSeeds = SEED_BOOKMARKS.filter(b => b.category === 'desktop');
        state.bookmarks.unshift(...deskSeeds);
      }
      callback();
    });
  } else {
    let list = storedCustom && storedCustom.length > 0 ? storedCustom : [...SEED_BOOKMARKS];
    // Ensure desktop items exist
    if (!list.some(b => b.category === 'desktop')) {
      const deskSeeds = SEED_BOOKMARKS.filter(b => b.category === 'desktop');
      list = [...deskSeeds, ...list];
    }
    state.bookmarks = list;
    callback();
  }
}

// Determine Tag/Category from Title or Domain
function determineCategory(title = '', domain = '', folder = '') {
  const combined = (title + ' ' + domain + ' ' + folder).toLowerCase();
  if (combined.includes('github') || combined.includes('stack') || combined.includes('code') || combined.includes('dev') || combined.includes('npm')) return 'dev';
  if (combined.includes('doc') || combined.includes('mdn') || combined.includes('react') || combined.includes('api') || combined.includes('learn')) return 'docs';
  if (combined.includes('figma') || combined.includes('tool') || combined.includes('vercel') || combined.includes('canva') || combined.includes('ai')) return 'tools';
  if (combined.includes('jira') || combined.includes('slack') || combined.includes('work') || combined.includes('trello') || combined.includes('mail')) return 'work';
  return 'personal';
}

// Fetch Chrome or Mock Open Tabs grouped by windowId
function fetchOpenTabs(callback) {
  if (state.isChromeExtension) {
    chrome.tabs.query({}, (tabs) => {
      state.openTabs = tabs.map(t => ({
        id: t.id,
        windowId: t.windowId || 1001,
        windowName: `Window #${t.windowId || 1}`,
        title: t.title || 'New Tab',
        url: t.url || '',
        favIconUrl: t.favIconUrl || (t.url ? `https://www.google.com/s2/favicons?domain=${extractDomain(t.url)}&sz=32` : ''),
        active: Boolean(t.active)
      }));
      callback();
    });
  } else {
    if (!state.openTabs || state.openTabs.length === 0) {
      state.openTabs = [...SEED_TABS];
    }
    callback();
  }
}

// Extract Domain Helper
function extractDomain(urlStr) {
  try {
    return new URL(urlStr).hostname;
  } catch (e) {
    return 'web';
  }
}

// Render Dashboard UI
function renderApp() {
  renderDesktopIcons();
  renderDock();
  renderCategoryPillCounts();
  renderBookmarks();
  renderOpenTabs();
  renderDashboardSavedSessions();

  // Update Section Counters in Header / View Bar
  const elBmCount = document.getElementById('dashBmCount');
  if (elBmCount) elBmCount.textContent = state.bookmarks.length;

  const elDashOpenTabsCount = document.getElementById('dashOpenTabsCount');
  if (elDashOpenTabsCount) elDashOpenTabsCount.textContent = state.openTabs.length;
  const elDashOpenTabsCount2 = document.getElementById('dashOpenTabsCount2');
  if (elDashOpenTabsCount2) elDashOpenTabsCount2.textContent = state.openTabs.length;

  const elSessCount = document.getElementById('dashSessCount');
  if (elSessCount) elSessCount.textContent = state.savedSessions.length;
  const elSessCount2 = document.getElementById('dashSessCount2');
  if (elSessCount2) elSessCount2.textContent = state.savedSessions.length;

  // Control visibility of Bookmarks vs Open Tabs vs Sessions Gallery sections based on state.dashView
  const secSessions = document.getElementById('sessionsDashboardSection');
  const secBookmarks = document.getElementById('bookmarksDashboardSection');
  const secOpenTabs = document.getElementById('openTabsWindowBody');

  if (secBookmarks) {
    secBookmarks.style.removeProperty('display');
    secBookmarks.classList.toggle('hidden', state.dashView !== 'bookmarks');
  }
  if (secSessions) {
    secSessions.style.removeProperty('display');
    secSessions.classList.toggle('hidden', state.dashView !== 'sessions');
  }
  if (secOpenTabs) {
    secOpenTabs.style.removeProperty('display');
    secOpenTabs.classList.toggle('hidden', state.dashView !== 'opentabs');
  }

  // Ensure drawerCollapsed state is reflected on elDashBody
  if (elDashBody) {
    elDashBody.classList.toggle('drawer-collapsed', state.drawerCollapsed);
  }

  // Sync active view buttons
  document.querySelectorAll('#dashViewBar .dash-view-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-dash-view') === state.dashView);
  });
}

// Global View Switcher between Bookmarks, Open Tabs, and Saved Sessions (Unified Finder Structure)
function switchMainDashView(v) {
  state.dashView = v;
  const secBm = document.getElementById('bookmarksDashboardSection');
  const secSess = document.getElementById('sessionsDashboardSection');
  const secOpenTabs = document.getElementById('openTabsWindowBody');
  const winFinder = document.getElementById('macosFinderWindow');
  const titleEl = document.getElementById('windowTitleText');
  const layoutViewBar = document.getElementById('layoutViewBar');
  const iconSizeWrap = document.querySelector('.icon-size-selector-wrap');

  if (winFinder) {
    winFinder.classList.remove('window-closed', 'window-minimized');
    winFinder.classList.add('window-active');
  }

  // Remove any conflicting inline display styles so CSS classes take effect
  if (secBm) {
    secBm.style.removeProperty('display');
    secBm.classList.toggle('hidden', v !== 'bookmarks');
  }
  if (secSess) {
    secSess.style.removeProperty('display');
    secSess.classList.toggle('hidden', v !== 'sessions');
  }
  if (secOpenTabs) {
    secOpenTabs.style.removeProperty('display');
    secOpenTabs.classList.toggle('hidden', v !== 'opentabs');
  }

  if (layoutViewBar) layoutViewBar.style.display = (v === 'bookmarks') ? 'flex' : 'none';
  if (iconSizeWrap) iconSizeWrap.style.display = (v === 'bookmarks') ? 'flex' : 'none';

  // Clear active state from all sidebar items
  document.querySelectorAll('.macos-sidebar .sidebar-nav-item').forEach(item => {
    item.classList.remove('active');
  });

  document.querySelectorAll('.dash-view-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-dash-view') === v);
  });

  document.querySelectorAll('.dock-item').forEach(d => {
    d.classList.remove('active');
  });

  if (v === 'bookmarks') {
    const activeCatItem = document.querySelector(`.macos-sidebar .sidebar-nav-item[data-category="${state.activeCategory || 'all'}"]`);
    if (activeCatItem) activeCatItem.classList.add('active');
    const d = document.getElementById('dockItemBookmarks');
    if (d) d.classList.add('active');
    if (titleEl) titleEl.textContent = state.activeCategory === 'all' ? 'All Bookmarks' : (state.activeCategory.charAt(0).toUpperCase() + state.activeCategory.slice(1) + ' Bookmarks');
    renderBookmarks();
  } else if (v === 'opentabs') {
    const openTabsItem = document.getElementById('sidebarNavOpenTabs');
    if (openTabsItem) openTabsItem.classList.add('active');
    const d = document.getElementById('dockItemBrowser');
    if (d) d.classList.add('active');
    if (titleEl) titleEl.textContent = 'Open Windows & Tabs';
    renderOpenTabs();
  } else if (v === 'sessions') {
    const sessItem = document.getElementById('sidebarNavSessions');
    if (sessItem) sessItem.classList.add('active');
    const d = document.getElementById('dockItemSessions');
    if (d) d.classList.add('active');
    if (titleEl) titleEl.textContent = 'Saved Tab Sessions';
    renderSavedSessionsList();
  }
}

// Alias for Saved Sessions Gallery Rendering
function renderDashboardSavedSessions() {
  renderSavedSessionsList();
}

// Dynamic Categories & Pills Generator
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
    { id: 'desktop', label: 'Desktop' },
    { id: 'work', label: 'Work' },
    { id: 'docs', label: 'Docs & Learning' },
    { id: 'tools', label: 'Tools' },
    { id: 'dev', label: 'Dev & Code' },
    { id: 'personal', label: 'Personal' }
  ];

  const knownCatIds = new Set(defaultCategories.map(c => c.id));
  const customCategories = [];

  state.bookmarks.forEach(bm => {
    if (bm.category && !knownCatIds.has(bm.category)) {
      knownCatIds.add(bm.category);
      const formattedLabel = bm.category
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      customCategories.push({ id: bm.category, label: formattedLabel, isCustom: true });
    }
  });

  const allCategories = [...defaultCategories, ...customCategories];

  const catBar = document.getElementById('categoryBar');
  if (catBar) {
    catBar.innerHTML = '';
    allCategories.forEach(cat => {
      const count = cat.id === 'all' 
        ? state.bookmarks.length 
        : state.bookmarks.filter(bm => bm.category === cat.id).length;

      const btn = document.createElement('button');
      btn.className = `category-pill ${state.activeCategory === cat.id ? 'active' : ''}`;
      btn.setAttribute('data-category', cat.id);
      btn.innerHTML = `
        <span>${escapeHtml(cat.label)}</span>
        <span class="category-count">${count}</span>
      `;

      // Allow dragging tabs/bookmarks onto category pills
      btn.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        btn.classList.add('drag-over-active');
      });

      btn.addEventListener('dragleave', () => {
        btn.classList.remove('drag-over-active');
      });

      btn.addEventListener('drop', (e) => {
        e.preventDefault();
        btn.classList.remove('drag-over-active');
        try {
          const raw = e.dataTransfer.getData('application/json');
          if (!raw) return;
          const data = JSON.parse(raw);
          const targetCategory = cat.id === 'all' ? 'work' : cat.id;

          if (data.type === 'tab') {
            const domain = extractDomain(data.url);
            const newBm = {
              id: 'bm-' + Date.now(),
              title: data.title,
              url: data.url,
              category: targetCategory,
              domain: domain
            };
            state.bookmarks.unshift(newBm);
            storageProvider.set({ bookmarks: state.bookmarks }, () => {
              showToast(`Saved tab "${data.title}" to ${cat.label}`);
              renderApp();
            });
          } else if (data.type === 'bookmark') {
            const bm = state.bookmarks.find(b => b.id === data.id);
            if (bm) {
              bm.category = targetCategory;
              storageProvider.set({ bookmarks: state.bookmarks }, () => {
                showToast(`Moved "${bm.title}" to ${cat.label}`);
                renderApp();
              });
            }
          }
        } catch (err) {
          console.error('Category drop error:', err);
        }
      });

      catBar.appendChild(btn);
    });
  }

  updateCategorySelectDropdowns(allCategories.filter(c => c.id !== 'all'));
}

function updateCategorySelectDropdowns(categoryList) {
  const selectIds = ['bmCategorySelect', 'editBmCategorySelect', 'batchSaveCategorySelect', 'importCategorySelect'];
  
  selectIds.forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const currentVal = sel.value;
    
    sel.innerHTML = '';
    categoryList.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = cat.label;
      sel.appendChild(opt);
    });

    if (currentVal && categoryList.some(c => c.id === currentVal)) {
      sel.value = currentVal;
    }
  });
}

// Set Layout View Mode
function setLayoutView(view) {
  if (!['rectangle', 'square', 'list', 'simple'].includes(view)) return;
  state.layoutView = view;

  // Update switcher toolbar button active class
  document.querySelectorAll('#layoutSwitcherBar .layout-view-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === view);
  });

  // Update modal select dropdown
  const selectEl = document.getElementById('layoutViewSelect');
  if (selectEl) selectEl.value = view;

  // Save preference
  storageProvider.set({ layoutView: view });

  // Re-render
  renderBookmarks();
  const titleMap = { rectangle: 'Rectangle Cards', square: 'Square Cards', list: 'Horizontal List', simple: 'Icons Only' };
  showToast(`Layout switched to ${titleMap[view] || view}`);
}


// Render Desktop Icons (Freeform Draggable & macOS Grid Alignment)
// Spacing and Grid Dimension Metrics
function getDesktopGridMetrics() {
  const container = document.getElementById('desktopIconGrid');
  const rect = container ? container.getBoundingClientRect() : null;
  const contWidth = (rect && rect.width > 50) ? rect.width : (window.innerWidth - 30);
  const contHeight = (rect && rect.height > 50) ? rect.height : (window.innerHeight - 130);

  const iconDimensions = {
    small: { w: 82, h: 88, imgSize: 48, labelFont: 11.5 },
    medium: { w: 104, h: 108, imgSize: 66, labelFont: 12.5 },
    large: { w: 126, h: 130, imgSize: 80, labelFont: 13.5 },
    huge: { w: 148, h: 152, imgSize: 96, labelFont: 14.5 }
  };
  const iconDim = iconDimensions[state.desktopIconSize] || iconDimensions.medium;

  const spacingGaps = {
    compact: { gapX: 12, gapY: 12, startX: 16, startY: 16 },
    normal: { gapX: 20, gapY: 20, startX: 20, startY: 20 },
    relaxed: { gapX: 36, gapY: 36, startX: 24, startY: 24 }
  };
  const gap = spacingGaps[state.desktopGridSpacing] || spacingGaps.normal;

  const cellW = iconDim.w + gap.gapX;
  const cellH = iconDim.h + gap.gapY;
  const startX = gap.startX;
  const startY = gap.startY;

  const sp = { cellW, cellH, startX, startY, iconW: iconDim.w, iconH: iconDim.h };
  const minX = 8;
  const minY = 8;
  const maxX = Math.max(minX, contWidth - iconDim.w - 8);
  const maxY = Math.max(minY, contHeight - iconDim.h - 8);
  const maxCols = Math.max(1, Math.floor((contWidth - startX) / cellW));
  const maxRows = Math.max(1, Math.floor((contHeight - startY) / cellH));

  return {
    container,
    contWidth,
    contHeight,
    sp,
    minX,
    minY,
    maxX,
    maxY,
    maxCols,
    maxRows
  };
}

// 4.2 Soft Boundary Clamping & Grid Reflow on Viewport Resize
let debouncedReflowTimer = null;
let debouncedSaveTimer = null;

function reflowDesktopIconsOnResize(animate = true) {
  const metrics = getDesktopGridMetrics();
  const { sp, minX, minY, maxX, maxY, maxCols, maxRows } = metrics;
  const desktopBookmarks = state.bookmarks.filter(b => b.category === 'desktop');
  if (desktopBookmarks.length === 0) return;

  if (!state.desktopIconPositions) state.desktopIconPositions = {};

  // Check if any icon is out of bounds or if we need boundary reflow
  let needsReflow = false;
  desktopBookmarks.forEach((bm, i) => {
    const pos = state.desktopIconPositions[bm.id];
    if (pos) {
      if (pos.x > maxX || pos.y > maxY || pos.x < minX || pos.y < minY) {
        needsReflow = true;
      }
    } else {
      const defaultCol = Math.floor(i / maxRows);
      const defaultRow = i % maxRows;
      if (defaultCol >= maxCols || defaultRow >= maxRows) {
        needsReflow = true;
      }
    }
  });

  // Spatial ordering preservation: Column-first (left-to-right, top-to-bottom)
  const sorted = [...desktopBookmarks].sort((a, b) => {
    const idxA = desktopBookmarks.indexOf(a);
    const idxB = desktopBookmarks.indexOf(b);
    const posA = state.desktopIconPositions[a.id];
    const posB = state.desktopIconPositions[b.id];
    const xA = posA ? posA.x : (sp.startX + Math.floor(idxA / maxRows) * sp.cellW);
    const yA = posA ? posA.y : (sp.startY + (idxA % maxRows) * sp.cellH);
    const xB = posB ? posB.x : (sp.startX + Math.floor(idxB / maxRows) * sp.cellW);
    const yB = posB ? posB.y : (sp.startY + (idxB % maxRows) * sp.cellH);

    const colA = Math.round((xA - sp.startX) / sp.cellW);
    const colB = Math.round((xB - sp.startX) / sp.cellW);
    if (colA !== colB) return colA - colB;
    return yA - yB;
  });

  const occupied = new Set();
  const newPositions = {};
  let anyMoved = false;

  sorted.forEach((bm, sortedIdx) => {
    const curPos = state.desktopIconPositions[bm.id];
    let col = curPos ? Math.max(0, Math.round((curPos.x - sp.startX) / sp.cellW)) : Math.floor(sortedIdx / maxRows);
    let row = curPos ? Math.max(0, Math.round((curPos.y - sp.startY) / sp.cellH)) : (sortedIdx % maxRows);

    // If within bounds and slot is free, retain coordinate with soft edge clamp
    if (col < maxCols && row < maxRows && !occupied.has(`${col},${row}`)) {
      occupied.add(`${col},${row}`);
      const targetX = Math.round(Math.max(minX, Math.min(curPos ? curPos.x : (sp.startX + col * sp.cellW), maxX)));
      const targetY = Math.round(Math.max(minY, Math.min(curPos ? curPos.y : (sp.startY + row * sp.cellH), maxY)));
      newPositions[bm.id] = { x: targetX, y: targetY };
    } else {
      // Find nearest unoccupied slot in grid without overlapping
      let placed = false;
      const targetCol = Math.min(col, maxCols - 1);

      // Search downwards and backwards across columns first
      for (let c = targetCol; c >= 0 && !placed; c--) {
        for (let r = 0; r < maxRows && !placed; r++) {
          if (!occupied.has(`${c},${r}`)) {
            occupied.add(`${c},${r}`);
            newPositions[bm.id] = {
              x: Math.round(sp.startX + c * sp.cellW),
              y: Math.round(sp.startY + r * sp.cellH)
            };
            placed = true;
          }
        }
      }

      // Search all available grid slots from col 0 to maxCols - 1
      if (!placed) {
        for (let c = 0; c < maxCols && !placed; c++) {
          for (let r = 0; r < maxRows && !placed; r++) {
            if (!occupied.has(`${c},${r}`)) {
              occupied.add(`${c},${r}`);
              newPositions[bm.id] = {
                x: Math.round(sp.startX + c * sp.cellW),
                y: Math.round(sp.startY + r * sp.cellH)
              };
              placed = true;
            }
          }
        }
      }

      // Fallback if desktop is completely saturated: clamp to bottom-right corner
      if (!placed) {
        newPositions[bm.id] = {
          x: Math.round(maxX),
          y: Math.round(maxY)
        };
      }
    }

    const prevPos = state.desktopIconPositions[bm.id];
    if (!prevPos || prevPos.x !== newPositions[bm.id].x || prevPos.y !== newPositions[bm.id].y) {
      anyMoved = true;
    }
  });

  if (anyMoved || needsReflow) {
    state.desktopIconPositions = newPositions;

    // Apply smooth visual transition on DOM elements
    const iconElements = document.querySelectorAll('.desktop-icon');
    if (animate && iconElements.length > 0) {
      iconElements.forEach(el => {
        const id = el.getAttribute('data-id');
        if (id && newPositions[id]) {
          el.classList.add('is-reflowing');
          el.style.left = `${newPositions[id].x}px`;
          el.style.top = `${newPositions[id].y}px`;
        }
      });

      setTimeout(() => {
        iconElements.forEach(el => el.classList.remove('is-reflowing'));
      }, 380);
    } else {
      renderDesktopIcons();
    }

    // Persist new clamped coordinates to storage (debounced)
    if (debouncedSaveTimer) clearTimeout(debouncedSaveTimer);
    debouncedSaveTimer = setTimeout(() => {
      storageProvider.set({ desktopIconPositions: state.desktopIconPositions });
    }, 250);
  }
}

// Global Unified Drag and Drop Engine
function setupGlobalDragAndDropListeners() {
  const desktopGrid = document.getElementById('desktopIconGrid');
  if (desktopGrid) {
    desktopGrid.addEventListener('dragover', (e) => {
      if (e.dataTransfer.types.includes('application/json') || e.dataTransfer.types.includes('text/plain')) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        const rect = desktopGrid.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const { sp, minX, minY, maxX, maxY } = getDesktopGridMetrics();
        const gridCol = Math.max(0, Math.round((mouseX - sp.startX) / sp.cellW));
        const gridRow = Math.max(0, Math.round((mouseY - sp.startY) / sp.cellH));
        const snapX = Math.max(minX, Math.min(sp.startX + gridCol * sp.cellW, maxX));
        const snapY = Math.max(minY, Math.min(sp.startY + gridRow * sp.cellH, maxY));

        // Check if hovering over a folder element on desktop
        const hoveredFolder = e.target.closest('.desktop-icon.is-folder');
        let snapGhost = document.getElementById('desktopGridSnapGhost');
        if (!snapGhost) {
          snapGhost = document.createElement('div');
          snapGhost.id = 'desktopGridSnapGhost';
          snapGhost.className = 'desktop-grid-snap-ghost';
          desktopGrid.appendChild(snapGhost);
        }

        if (hoveredFolder) {
          document.querySelectorAll('.desktop-icon.is-folder').forEach(f => {
            f.classList.toggle('drag-target', f === hoveredFolder);
          });
          snapGhost.style.display = 'none';
        } else {
          document.querySelectorAll('.desktop-icon.is-folder').forEach(f => f.classList.remove('drag-target'));
          snapGhost.style.display = 'block';
          snapGhost.style.left = `${snapX}px`;
          snapGhost.style.top = `${snapY}px`;
          snapGhost.style.width = `${sp.iconW}px`;
          snapGhost.style.height = `${sp.iconH}px`;
        }
      }
    });

    desktopGrid.addEventListener('dragleave', (e) => {
      if (!e.relatedTarget || !desktopGrid.contains(e.relatedTarget)) {
        const snapGhost = document.getElementById('desktopGridSnapGhost');
        if (snapGhost) snapGhost.style.display = 'none';
        document.querySelectorAll('.desktop-icon.is-folder').forEach(f => f.classList.remove('drag-target'));
      }
    });

    desktopGrid.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const snapGhost = document.getElementById('desktopGridSnapGhost');
      if (snapGhost) snapGhost.style.display = 'none';
      document.querySelectorAll('.desktop-icon.is-folder').forEach(f => f.classList.remove('drag-target'));

      let data = null;
      try {
        const raw = e.dataTransfer.getData('application/json') || e.dataTransfer.getData('text/plain');
        if (raw) data = JSON.parse(raw);
      } catch (err) {}
      if (!data) return;

      const rect = desktopGrid.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const { sp, minX, minY, maxX, maxY } = getDesktopGridMetrics();
      const gridCol = Math.max(0, Math.round((mouseX - sp.startX) / sp.cellW));
      const gridRow = Math.max(0, Math.round((mouseY - sp.startY) / sp.cellH));
      const snapX = Math.max(minX, Math.min(sp.startX + gridCol * sp.cellW, maxX));
      const snapY = Math.max(minY, Math.min(sp.startY + gridRow * sp.cellH, maxY));

      const hoveredFolder = e.target.closest('.desktop-icon.is-folder');
      if (hoveredFolder) {
        const targetFolderId = hoveredFolder.getAttribute('data-id');
        if (targetFolderId && targetFolderId !== data.id) {
          addItemToFolder(targetFolderId, data);
          return;
        }
      }

      if (data.type === 'bookmark') {
        if (data.parentFolderId) {
          // Dragged out of a folder into desktop
          const parentFolder = state.bookmarks.find(b => b.id === data.parentFolderId);
          if (parentFolder && parentFolder.children) {
            const childIdx = parentFolder.children.findIndex(c => c.id === data.id);
            if (childIdx !== -1) parentFolder.children.splice(childIdx, 1);
          }
          const existingRootIdx = state.bookmarks.findIndex(b => b.id === data.id);
          if (existingRootIdx !== -1) {
            state.bookmarks[existingRootIdx].category = 'desktop';
          } else {
            state.bookmarks.push({
              id: data.id || ('bm-' + Date.now()),
              title: data.title || 'Bookmark',
              url: data.url || '',
              domain: data.domain || extractDomain(data.url || ''),
              customIcon: data.customIcon,
              category: 'desktop'
            });
          }
        } else {
          // Moved from another category to desktop
          const idx = state.bookmarks.findIndex(b => b.id === data.id);
          if (idx !== -1) {
            state.bookmarks[idx].category = 'desktop';
          } else {
            state.bookmarks.push({
              id: data.id || ('bm-' + Date.now()),
              title: data.title || 'Bookmark',
              url: data.url || '',
              domain: data.domain || extractDomain(data.url || ''),
              customIcon: data.customIcon,
              category: 'desktop'
            });
          }
        }

        if (!state.desktopIconPositions) state.desktopIconPositions = {};
        state.desktopIconPositions[data.id] = { x: snapX, y: snapY };

        storageProvider.set({ bookmarks: state.bookmarks, desktopIconPositions: state.desktopIconPositions }, () => {
          renderApp();
          showToast(`Moved "${data.title || 'Bookmark'}" to Desktop`);
        });
      } else if (data.type === 'folder') {
        const idx = state.bookmarks.findIndex(b => b.id === data.id);
        if (idx !== -1) {
          state.bookmarks[idx].category = 'desktop';
          if (!state.desktopIconPositions) state.desktopIconPositions = {};
          state.desktopIconPositions[data.id] = { x: snapX, y: snapY };
          storageProvider.set({ bookmarks: state.bookmarks, desktopIconPositions: state.desktopIconPositions }, () => {
            renderApp();
            showToast(`Folder "${data.title}" moved to Desktop`);
          });
        }
      } else if (data.type === 'tab') {
        const newBm = {
          id: 'bm-' + Date.now(),
          title: data.title || 'Saved Tab',
          url: data.url || '',
          category: 'desktop',
          domain: extractDomain(data.url || '')
        };
        state.bookmarks.push(newBm);
        if (!state.desktopIconPositions) state.desktopIconPositions = {};
        state.desktopIconPositions[newBm.id] = { x: snapX, y: snapY };
        storageProvider.set({ bookmarks: state.bookmarks, desktopIconPositions: state.desktopIconPositions }, () => {
          renderApp();
          showToast('Added tab to Desktop');
        });
      }
    });
  }

  // Sidebar Drag & Drop
  document.querySelectorAll('.sidebar-nav-item').forEach(item => {
    item.addEventListener('dragover', (e) => {
      if (e.dataTransfer.types.includes('application/json')) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        item.classList.add('drag-over');
      }
    });

    item.addEventListener('dragleave', () => item.classList.remove('drag-over'));

    item.addEventListener('drop', (e) => {
      e.preventDefault();
      item.classList.remove('drag-over');
      try {
        const dataStr = e.dataTransfer.getData('application/json');
        if (!dataStr) return;
        const data = JSON.parse(dataStr);
        const targetCategory = item.getAttribute('data-category');
        if (targetCategory === 'all') return;

        if (data.type === 'bookmark') {
          const idx = state.bookmarks.findIndex(b => b.id === data.id);
          if (idx !== -1) {
            state.bookmarks[idx].category = targetCategory;
            if (state.desktopIconPositions && state.desktopIconPositions[data.id]) {
              delete state.desktopIconPositions[data.id];
            }
            storageProvider.set({ bookmarks: state.bookmarks, desktopIconPositions: state.desktopIconPositions });
            renderApp();
            showToast(`Moved to ${targetCategory}`);
          }
        } else if (data.type === 'tab') {
          const newBm = {
            id: 'bm-' + Date.now(),
            title: data.title || 'Saved Tab',
            url: data.url,
            category: targetCategory,
            domain: extractDomain(data.url)
          };
          state.bookmarks.push(newBm);
          storageProvider.set({ bookmarks: state.bookmarks });
          renderApp();
          showToast(`Saved to ${targetCategory}`);
        }
      } catch (err) {
        console.error('Sidebar drop error', err);
      }
    });
  });

  // Dock Drag & Drop
  const dock = document.getElementById('macosDock');
  if (dock) {
    dock.addEventListener('dragover', (e) => {
      if (e.dataTransfer.types.includes('application/json')) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        dock.classList.add('drag-over');
      }
    });
    dock.addEventListener('dragleave', () => dock.classList.remove('drag-over'));
    dock.addEventListener('drop', (e) => {
      e.preventDefault();
      dock.classList.remove('drag-over');
      try {
        const raw = e.dataTransfer.getData('application/json');
        if (!raw) return;
        const data = JSON.parse(raw);
        if (data.id) {
          pinItemToDock(data.id);
        } else if (data.url) {
          const newBm = {
            id: 'bm-' + Date.now(),
            title: data.title || 'Pinned Item',
            url: data.url,
            category: 'desktop',
            domain: extractDomain(data.url)
          };
          state.bookmarks.push(newBm);
          if (!state.dockItems) state.dockItems = [];
          if (!state.dockItems.includes(newBm.id)) state.dockItems.push(newBm.id);
          storageProvider.set({ bookmarks: state.bookmarks, dockItems: state.dockItems }, () => {
            showToast('📌 Pinned to macOS Dock');
            renderApp();
          });
        }
      } catch (err) {
        console.error('Dock drop error', err);
      }
    });
  }
}

// Render Desktop Icons (Freeform Draggable & macOS Magnetic Grid Alignment)
function renderDesktopIcons() {
  const container = document.getElementById('desktopIconGrid');
  if (!container) return;

  container.innerHTML = '';

  const desktopBookmarks = state.bookmarks.filter(b => b.category === 'desktop');
  if (desktopBookmarks.length === 0) return;

  const { sp, minX, minY, maxX, maxY, maxCols, maxRows } = getDesktopGridMetrics();

  // Create snap ghost helper element on desktop if not present
  let snapGhost = document.getElementById('desktopGridSnapGhost');
  if (!snapGhost) {
    snapGhost = document.createElement('div');
    snapGhost.id = 'desktopGridSnapGhost';
    snapGhost.className = 'desktop-grid-snap-ghost';
    container.appendChild(snapGhost);
  }

  desktopBookmarks.forEach((bm, index) => {
    const isFolder = bm.type === 'folder';
    const childCount = (bm.children || []).length;
    const icon = document.createElement('div');
    icon.className = `desktop-icon size-${state.desktopIconSize || 'medium'} ${isFolder ? 'is-folder' : ''}`;
    icon.title = isFolder ? `${bm.title} (${childCount} items)\nDouble-click to open folder` : `${bm.title}\n${bm.url || ''}`;
    icon.setAttribute('data-id', bm.id);

    // Determine coordinates with boundary clamping
    let left = 0;
    let top = 0;
    if (state.desktopIconPositions && state.desktopIconPositions[bm.id]) {
      left = state.desktopIconPositions[bm.id].x;
      top = state.desktopIconPositions[bm.id].y;
    } else {
      const col = Math.floor(index / maxRows);
      const row = index % maxRows;
      left = sp.startX + col * sp.cellW;
      top = sp.startY + row * sp.cellH;
    }

    left = Math.max(minX, Math.min(left, maxX));
    top = Math.max(minY, Math.min(top, maxY));

    icon.style.left = `${left}px`;
    icon.style.top = `${top}px`;

    let iconGraphic = '';
    if (isFolder) {
      iconGraphic = getTahoeFolderSvg(bm.id, false, childCount, bm.color || 'blue');
    } else if (bm.customIcon) {
      if (bm.customIcon.startsWith('http') || bm.customIcon.startsWith('data:image')) {
        iconGraphic = `<img src="${bm.customIcon}" draggable="false" class="desktop-icon-img" onerror="this.onerror=null; this.src='https://www.google.com/s2/favicons?domain=${bm.domain || 'google.com'}&sz=128';" alt="${escapeHtml(bm.title)}" />`;
      } else {
        iconGraphic = `<div class="desktop-icon-emoji">${escapeHtml(bm.customIcon)}</div>`;
      }
    } else {
      const faviconSrc = `https://www.google.com/s2/favicons?domain=${bm.domain || 'google.com'}&sz=128`;
      iconGraphic = `<img src="${faviconSrc}" draggable="false" class="desktop-icon-img" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" alt="${escapeHtml(bm.title)}" />`;
    }

    icon.setAttribute('draggable', 'false');
    icon.innerHTML = `
      <div class="desktop-icon-img-wrap">
        ${iconGraphic}
      </div>
      <div class="desktop-icon-label">${escapeHtml(bm.title)}</div>
    `;

    // Pointer-based fluid drag controller with 60fps tracking and magnetic snap
    let isDragging = false;
    let startPointerX = 0;
    let startPointerY = 0;
    let startElemX = 0;
    let startElemY = 0;

    const onPointerDown = (e) => {
      if (e.button !== 0) return; // Only primary button
      e.stopPropagation();
      e.preventDefault(); // Prevent browser default image drag and selection

      try {
        icon.setPointerCapture(e.pointerId);
      } catch (err) {}

      isDragging = false;
      startPointerX = e.clientX;
      startPointerY = e.clientY;
      startElemX = parseFloat(icon.style.left) || 0;
      startElemY = parseFloat(icon.style.top) || 0;

      const onPointerMove = (moveEvt) => {
        const dx = moveEvt.clientX - startPointerX;
        const dy = moveEvt.clientY - startPointerY;

        if (!isDragging && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
          isDragging = true;
          icon.classList.add('is-dragging');
          icon.style.zIndex = '1000';
          document.querySelectorAll('.desktop-icon').forEach(el => el.classList.remove('selected'));
          icon.classList.add('selected');
        }

        if (isDragging) {
          const rawX = startElemX + dx;
          const rawY = startElemY + dy;
          const curX = Math.max(minX, Math.min(rawX, maxX));
          const curY = Math.max(minY, Math.min(rawY, maxY));
          icon.style.left = `${curX}px`;
          icon.style.top = `${curY}px`;

          const gridCol = Math.max(0, Math.round((curX - sp.startX) / sp.cellW));
          const gridRow = Math.max(0, Math.round((curY - sp.startY) / sp.cellH));
          const snapX = Math.max(minX, Math.min(sp.startX + gridCol * sp.cellW, maxX));
          const snapY = Math.max(minY, Math.min(sp.startY + gridRow * sp.cellH, maxY));

          // Check if hovering over folder, dock, or sidebar
          let hoveredFolder = null;
          document.querySelectorAll('.desktop-icon.is-folder').forEach(folderEl => {
            if (folderEl === icon) return;
            const fRect = folderEl.getBoundingClientRect();
            if (moveEvt.clientX >= fRect.left && moveEvt.clientX <= fRect.right &&
                moveEvt.clientY >= fRect.top && moveEvt.clientY <= fRect.bottom) {
              hoveredFolder = folderEl;
              folderEl.classList.add('drag-target');
            } else {
              folderEl.classList.remove('drag-target');
            }
          });

          const dockEl = document.getElementById('macosDock');
          let hoveredDock = false;
          if (dockEl) {
            const dRect = dockEl.getBoundingClientRect();
            if (moveEvt.clientX >= dRect.left && moveEvt.clientX <= dRect.right &&
                moveEvt.clientY >= dRect.top && moveEvt.clientY <= dRect.bottom) {
              hoveredDock = true;
              dockEl.classList.add('drag-over');
            } else {
              dockEl.classList.remove('drag-over');
            }
          }

          if (snapGhost) {
            if (hoveredFolder || hoveredDock) {
              snapGhost.style.display = 'none';
            } else {
              snapGhost.style.display = 'block';
              snapGhost.style.left = `${snapX}px`;
              snapGhost.style.top = `${snapY}px`;
              snapGhost.style.width = `${sp.iconW}px`;
              snapGhost.style.height = `${sp.iconH}px`;
            }
          }
        }
      };

      const onPointerUp = (upEvt) => {
        try {
          if (icon.hasPointerCapture(upEvt.pointerId)) {
            icon.releasePointerCapture(upEvt.pointerId);
          }
        } catch (err) {}

        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);

        icon.style.zIndex = '5';
        icon.classList.remove('is-dragging');
        if (snapGhost) snapGhost.style.display = 'none';

        const dockEl = document.getElementById('macosDock');
        if (dockEl) dockEl.classList.remove('drag-over');

        if (!isDragging) {
          // Click selection
          document.querySelectorAll('.desktop-icon').forEach(el => el.classList.remove('selected'));
          icon.classList.add('selected');
          return;
        }

        // Target Resolution:
        // 1. Dropped on another folder
        let droppedFolder = null;
        document.querySelectorAll('.desktop-icon.is-folder').forEach(folderEl => {
          if (folderEl === icon) return;
          const fRect = folderEl.getBoundingClientRect();
          if (upEvt.clientX >= fRect.left && upEvt.clientX <= fRect.right &&
              upEvt.clientY >= fRect.top && upEvt.clientY <= fRect.bottom) {
            droppedFolder = folderEl;
          }
          folderEl.classList.remove('drag-target');
        });

        if (droppedFolder) {
          const targetFolderId = droppedFolder.getAttribute('data-id');
          if (targetFolderId && targetFolderId !== bm.id) {
            addItemToFolder(targetFolderId, bm);
            return;
          }
        }

        // 2. Dropped on macOS Dock
        if (dockEl) {
          const dRect = dockEl.getBoundingClientRect();
          if (upEvt.clientX >= dRect.left && upEvt.clientX <= dRect.right &&
              upEvt.clientY >= dRect.top && upEvt.clientY <= dRect.bottom) {
            pinItemToDock(bm.id);
            // Snap back gently with bounce
            const initX = startElemX;
            const initY = startElemY;
            icon.style.transition = 'left 0.24s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.24s cubic-bezier(0.34, 1.56, 0.64, 1)';
            icon.style.left = `${initX}px`;
            icon.style.top = `${initY}px`;
            icon.classList.add('snap-bounce');
            setTimeout(() => {
              icon.style.transition = '';
              icon.classList.remove('snap-bounce');
            }, 300);
            return;
          }
        }

        // 3. Dropped on Desktop Canvas
        const curX = parseFloat(icon.style.left) || 0;
        const curY = parseFloat(icon.style.top) || 0;
        const gridCol = Math.max(0, Math.round((curX - sp.startX) / sp.cellW));
        const gridRow = Math.max(0, Math.round((curY - sp.startY) / sp.cellH));
        const finalSnapX = Math.max(minX, Math.min(sp.startX + gridCol * sp.cellW, maxX));
        const finalSnapY = Math.max(minY, Math.min(sp.startY + gridRow * sp.cellH, maxY));

        // Smooth magnetic snap animation
        icon.style.transition = 'left 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)';
        icon.style.left = `${finalSnapX}px`;
        icon.style.top = `${finalSnapY}px`;
        icon.classList.add('snap-bounce');
        setTimeout(() => {
          icon.style.transition = '';
          icon.classList.remove('snap-bounce');
        }, 300);

        if (!state.desktopIconPositions) state.desktopIconPositions = {};
        state.desktopIconPositions[bm.id] = { x: finalSnapX, y: finalSnapY };
        storageProvider.set({ desktopIconPositions: state.desktopIconPositions });
      };

      window.addEventListener('pointermove', onPointerMove, { passive: false });
      window.addEventListener('pointerup', onPointerUp, { passive: false });
      window.addEventListener('pointercancel', onPointerUp, { passive: false });
    };

    icon.addEventListener('pointerdown', onPointerDown);
    icon.addEventListener('dragstart', (e) => e.preventDefault());

    // Double click: open folder modal or launch URL
    icon.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (isFolder) {
        openFolderViewer(bm.id);
      } else if (bm.url) {
        window.open(bm.url, '_blank');
      }
    });

    // Right-click context menu
    icon.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      showDesktopItemContextMenu(e.clientX, e.clientY, bm);
    });

    container.appendChild(icon);
  });
}

// macOS Tahoe Authentic Folder Colors Palette
const FOLDER_COLORS = {
  blue: {
    name: 'macOS Blue',
    back: ['#38bdf8', '#0284c7', '#0369a1'],
    front: ['#60a5fa', '#2563eb', '#1d4ed8'],
    glow: 'rgba(2, 132, 199, 0.45)',
    badge: '#0284c7'
  },
  purple: {
    name: 'Tahoe Purple',
    back: ['#c084fc', '#9333ea', '#6b21a8'],
    front: ['#d8b4fe', '#a855f7', '#7e22ce'],
    glow: 'rgba(147, 51, 234, 0.45)',
    badge: '#9333ea'
  },
  green: {
    name: 'Emerald Green',
    back: ['#34d399', '#059669', '#064e3b'],
    front: ['#6ee7b7', '#10b981', '#047857'],
    glow: 'rgba(5, 150, 105, 0.45)',
    badge: '#059669'
  },
  orange: {
    name: 'Sunset Orange',
    back: ['#fb923c', '#ea580c', '#9a3412'],
    front: ['#fdba74', '#f97316', '#c2410c'],
    glow: 'rgba(234, 88, 12, 0.45)',
    badge: '#ea580c'
  },
  red: {
    name: 'Ruby Rose',
    back: ['#fb7185', '#e11d48', '#9f1239'],
    front: ['#fda4af', '#f43f5e', '#be123c'],
    glow: 'rgba(225, 29, 72, 0.45)',
    badge: '#e11d48'
  },
  graphite: {
    name: 'Graphite Slate',
    back: ['#94a3b8', '#475569', '#1e293b'],
    front: ['#cbd5e1', '#64748b', '#334155'],
    glow: 'rgba(71, 85, 105, 0.45)',
    badge: '#475569'
  },
  gold: {
    name: 'Amber Gold',
    back: ['#fbbf24', '#d97706', '#92400e'],
    front: ['#fde68a', '#f59e0b', '#b45309'],
    glow: 'rgba(217, 119, 6, 0.45)',
    badge: '#d97706'
  },
  cyan: {
    name: 'Aqua Cyan',
    back: ['#2dd4bf', '#0d9488', '#115e59'],
    front: ['#5eead4', '#14b8a6', '#0f766e'],
    glow: 'rgba(13, 148, 136, 0.45)',
    badge: '#0d9488'
  }
};

// Helper to generate authentic macOS Tahoe Folder SVG with dynamic color themes
function getTahoeFolderSvg(id, isMini = false, childCount = 0, colorKey = 'blue') {
  const safeId = (id ? id.toString().replace(/[^a-zA-Z0-9_-]/g, '') : Math.random().toString(36).substr(2, 6));
  const gradId = 'tahoeGrad_' + safeId;
  const c = FOLDER_COLORS[colorKey] || FOLDER_COLORS.blue;
  
  return `
    <div class="tahoe-folder-icon" data-color="${colorKey || 'blue'}" style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
      <svg class="tahoe-folder-svg" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%; filter: drop-shadow(0 6px 16px ${c.glow}) drop-shadow(0 2px 4px rgba(0,0,0,0.25));">
        <defs>
          <linearGradient id="backGrad_${gradId}" x1="0" y1="0" x2="0" y2="100%">
            <stop offset="0%" stop-color="${c.back[0]}"/>
            <stop offset="50%" stop-color="${c.back[1]}"/>
            <stop offset="100%" stop-color="${c.back[2]}"/>
          </linearGradient>
          <linearGradient id="frontGrad_${gradId}" x1="0" y1="0" x2="0" y2="100%">
            <stop offset="0%" stop-color="${c.front[0]}"/>
            <stop offset="35%" stop-color="${c.front[1]}"/>
            <stop offset="100%" stop-color="${c.front[2]}"/>
          </linearGradient>
          <linearGradient id="paperGrad_${gradId}" x1="0" y1="0" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="#e8f0fe"/>
          </linearGradient>
          <linearGradient id="rimShine_${gradId}" x1="0" y1="0" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
            <stop offset="50%" stop-color="#ffffff" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.8"/>
          </linearGradient>
        </defs>
        <!-- Back flap with rounded tab -->
        <path d="M12 24C12 18.4772 16.4772 14 22 14H46C49.5 14 53 16 56 19L62 25C65 28 68.5 30 72.5 30H98C103.523 30 108 34.4772 108 40V80C108 85.5228 103.523 90 98 90H22C16.4772 90 12 85.5228 12 80V24Z" fill="url(#backGrad_${gradId})"/>
        
        <!-- Inner document sheet peek -->
        <rect x="20" y="21" width="80" height="42" rx="4" fill="url(#paperGrad_${gradId})" style="filter: drop-shadow(0 1px 3px rgba(0,0,0,0.18));"/>
        <line x1="28" y1="29" x2="58" y2="29" stroke="${c.back[0]}" stroke-width="2" stroke-linecap="round" stroke-opacity="0.65"/>
        <line x1="28" y1="35" x2="72" y2="35" stroke="${c.back[0]}" stroke-width="2" stroke-linecap="round" stroke-opacity="0.65"/>
        
        <!-- Front pocket with rounded depth -->
        <rect x="8" y="32" width="104" height="58" rx="12" fill="url(#frontGrad_${gradId})"/>
        
        <!-- Front top edge specular highlight -->
        <rect x="9" y="33" width="102" height="1.8" rx="0.9" fill="url(#rimShine_${gradId})"/>
        
        <!-- Subtle horizontal accent line -->
        <line x1="16" y1="39" x2="104" y2="39" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        
        <!-- Embossed center stamp -->
        <circle cx="60" cy="61" r="11" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.32)" stroke-width="1.5"/>
        <path d="M54 61H66M60 55V67" stroke="rgba(255,255,255,0.75)" stroke-width="2" stroke-linecap="round"/>
      </svg>
      ${childCount > 0 ? `<div class="tahoe-folder-badge" style="background:${c.badge};">${childCount}</div>` : ''}
    </div>
  `;
}

// Clean up desktop icons alphabetically by name within current viewport grid
function cleanUpDesktopByName() {
  const { sp, maxRows } = getDesktopGridMetrics();
  const deskBms = state.bookmarks.filter(b => b.category === 'desktop');
  deskBms.sort((a, b) => a.title.localeCompare(b.title));
  
  state.desktopIconPositions = {};
  deskBms.forEach((bm, i) => {
    const col = Math.floor(i / maxRows);
    const row = i % maxRows;
    state.desktopIconPositions[bm.id] = {
      x: sp.startX + col * sp.cellW,
      y: sp.startY + row * sp.cellH
    };
  });

  storageProvider.set({ desktopIconPositions: state.desktopIconPositions });
  renderDesktopIcons();
  showToast('✨ Cleaned up desktop icons by name');
}

// Snap all icons to nearest grid intersection within viewport boundaries
function snapAllIconsToGrid() {
  const { sp, minX, minY, maxX, maxY, maxCols, maxRows } = getDesktopGridMetrics();
  const deskBms = state.bookmarks.filter(b => b.category === 'desktop');

  if (!state.desktopIconPositions) state.desktopIconPositions = {};

  const occupied = new Set();

  deskBms.forEach((bm, i) => {
    let currentX = state.desktopIconPositions[bm.id] ? state.desktopIconPositions[bm.id].x : (sp.startX + Math.floor(i / maxRows) * sp.cellW);
    let currentY = state.desktopIconPositions[bm.id] ? state.desktopIconPositions[bm.id].y : (sp.startY + (i % maxRows) * sp.cellH);

    let snappedCol = Math.max(0, Math.min(Math.round((currentX - sp.startX) / sp.cellW), maxCols - 1));
    let snappedRow = Math.max(0, Math.min(Math.round((currentY - sp.startY) / sp.cellH), maxRows - 1));

    // Collision avoidance
    while (occupied.has(`${snappedCol},${snappedRow}`) && snappedCol < maxCols) {
      snappedRow++;
      if (snappedRow >= maxRows) {
        snappedRow = 0;
        snappedCol++;
      }
    }
    occupied.add(`${snappedCol},${snappedRow}`);

    const newX = Math.max(minX, Math.min(sp.startX + snappedCol * sp.cellW, maxX));
    const newY = Math.max(minY, Math.min(sp.startY + snappedRow * sp.cellH, maxY));

    state.desktopIconPositions[bm.id] = { x: Math.round(newX), y: Math.round(newY) };
  });

  storageProvider.set({ desktopIconPositions: state.desktopIconPositions });
  reflowDesktopIconsOnResize(true);
  showToast('📐 Snapped all desktop icons to grid');
}

// Viewport Resize Observer & Reflow Setup Engine
function setupDesktopReflowEngine() {
  let resizeTimeout = null;
  const triggerReflow = () => {
    if (resizeTimeout) clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      reflowDesktopIconsOnResize(true);
    }, 75);
  };

  window.addEventListener('resize', triggerReflow, { passive: true });

  const container = document.getElementById('desktopIconGrid');
  if (container && typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      triggerReflow();
    });
    ro.observe(container);
  }
}

// Set Desktop Icon Size
function setDesktopIconSize(size) {
  if (!['small', 'medium', 'large', 'huge'].includes(size)) return;
  state.desktopIconSize = size;
  storageProvider.set({ desktopIconSize: size });
  renderDesktopIcons();
  reflowDesktopIconsOnResize(true);
  showToast(`Desktop icon size set to ${size}`);
}

// Set Desktop Grid Spacing
function setDesktopGridSpacing(spacing) {
  if (!['compact', 'normal', 'relaxed'].includes(spacing)) return;
  state.desktopGridSpacing = spacing;
  storageProvider.set({ desktopGridSpacing: spacing });
  renderDesktopIcons();
  reflowDesktopIconsOnResize(true);
  showToast(`Desktop grid spacing set to ${spacing}`);
}

// Deselect all on desktop click
document.addEventListener('click', (e) => {
  if (e.target.closest('#desktopIconGrid') && !e.target.closest('.desktop-icon')) {
    document.querySelectorAll('.desktop-icon').forEach(el => el.classList.remove('selected'));
  }
});

// Render Bookmarks Grid
function renderBookmarks() {
  if (!elBookmarksGrid) return;
  elBookmarksGrid.innerHTML = '';

  const scale = ((state.bookmarkSize || 100) / 100).toFixed(2);
  elBookmarksGrid.style.setProperty('--bm-scale', scale);

  const viewClass = `view-${state.layoutView || 'rectangle'}`;
  const sizeClass = `size-${state.iconSize || 'medium'}`;
  if (state.layoutView === 'rectangle') {
    elBookmarksGrid.className = `bookmarks-grid ${state.gridCols} ${viewClass} ${sizeClass}`;
  } else {
    elBookmarksGrid.className = `bookmarks-grid ${viewClass} ${sizeClass}`;
  }

  const q = state.searchQuery.toLowerCase().trim();
  const filtered = state.bookmarks.filter(bm => {
    const matchesCategory = state.activeCategory === 'all' || bm.category === state.activeCategory;
    const matchesQuery = !q || 
      bm.title.toLowerCase().includes(q) || 
      bm.url.toLowerCase().includes(q) || 
      bm.domain.toLowerCase().includes(q) ||
      bm.category.toLowerCase().includes(q) ||
      (bm.notes && bm.notes.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  if (filtered.length === 0) {
    elBookmarksGrid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <p style="font-weight: 600; font-size: 16px;">No bookmarks found</p>
        <p style="font-size: 13px;">Try adjusting your search query or category filter, or click "Add Bookmark" to add one.</p>
      </div>
    `;
    return;
  }

  filtered.forEach(bm => {
    const isFolder = bm.type === 'folder';
    const card = document.createElement(isFolder ? 'div' : 'a');
    if (!isFolder) {
      card.href = bm.url;
      card.target = '_blank';
    } else {
      card.style.cursor = 'pointer';
      card.addEventListener('click', (e) => {
        if (e.target.closest('.card-action-btn') || e.target.closest('.simple-hover-actions')) return;
        openFolderViewer(bm.id);
      });
    }
    card.setAttribute('data-id', bm.id);
    card.draggable = true;

    // Drag and Drop Handlers
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('application/json', JSON.stringify({
        type: isFolder ? 'folder' : 'bookmark',
        id: bm.id,
        title: bm.title,
        url: bm.url,
        domain: bm.domain,
        category: bm.category,
        customIcon: bm.customIcon
      }));
      e.dataTransfer.effectAllowed = 'move';
      card.classList.add('dragging');
      window.activeDraggedBookmarkId = bm.id;
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      window.activeDraggedBookmarkId = null;
      document.querySelectorAll('.drag-target, .drop-indicator-left, .drop-indicator-right, .drop-indicator-top, .drop-indicator-bottom').forEach(el => {
        el.classList.remove('drag-target', 'drop-indicator-left', 'drop-indicator-right', 'drop-indicator-top', 'drop-indicator-bottom');
      });
    });

    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      const draggedId = window.activeDraggedBookmarkId;
      if (!draggedId || draggedId === bm.id) return;

      if (isFolder) {
        // Dragging bookmark over folder highlights folder with Tahoe glow
        e.dataTransfer.dropEffect = 'move';
        card.classList.add('drag-target');
      } else {
        // Dragging over another bookmark card shows reorder insertion indicator
        e.dataTransfer.dropEffect = 'move';
        const rect = card.getBoundingClientRect();
        if (state.layoutView === 'list') {
          const midY = rect.top + rect.height / 2;
          if (e.clientY < midY) {
            card.classList.add('drop-indicator-top');
            card.classList.remove('drop-indicator-bottom');
          } else {
            card.classList.add('drop-indicator-bottom');
            card.classList.remove('drop-indicator-top');
          }
        } else {
          const midX = rect.left + rect.width / 2;
          if (e.clientX < midX) {
            card.classList.add('drop-indicator-left');
            card.classList.remove('drop-indicator-right');
          } else {
            card.classList.add('drop-indicator-right');
            card.classList.remove('drop-indicator-left');
          }
        }
      }
    });

    card.addEventListener('dragleave', () => {
      card.classList.remove('drag-target', 'drop-indicator-left', 'drop-indicator-right', 'drop-indicator-top', 'drop-indicator-bottom');
    });

    card.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isInsertBefore = card.classList.contains('drop-indicator-left') || card.classList.contains('drop-indicator-top');
      card.classList.remove('drag-target', 'drop-indicator-left', 'drop-indicator-right', 'drop-indicator-top', 'drop-indicator-bottom');

      let rawData = null;
      try {
        rawData = JSON.parse(e.dataTransfer.getData('application/json'));
      } catch (err) {
        // fallback
      }

      const draggedId = window.activeDraggedBookmarkId || (rawData ? rawData.id : null);
      if (!draggedId || draggedId === bm.id) return;

      if (isFolder) {
        // Move dragged item into this folder
        let itemData = rawData;
        if (!itemData) {
          itemData = state.bookmarks.find(b => b.id === draggedId);
        }
        if (itemData) {
          addItemToFolder(bm.id, itemData);
        }
      } else {
        // Reorder within bookmarks array
        const draggedIdx = state.bookmarks.findIndex(b => b.id === draggedId);
        const targetIdx = state.bookmarks.findIndex(b => b.id === bm.id);
        if (draggedIdx !== -1 && targetIdx !== -1) {
          const [moved] = state.bookmarks.splice(draggedIdx, 1);
          const newTargetIdx = state.bookmarks.findIndex(b => b.id === bm.id);
          const insertIdx = isInsertBefore ? newTargetIdx : newTargetIdx + 1;
          state.bookmarks.splice(insertIdx, 0, moved);
          storageProvider.set({ bookmarks: state.bookmarks }, () => {
            renderBookmarks();
          });
        }
      }
    });

    // Right-click context menu
    card.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      showDesktopItemContextMenu(e.clientX, e.clientY, bm);
    });

    const getIconHtml = (className) => {
      if (isFolder) {
        const childCount = (bm.children || []).length;
        return `<div class="${className} folder-wrapper" style="background:transparent;border:none;box-shadow:none;display:flex;align-items:center;justify-content:center;">${getTahoeFolderSvg(bm.id, false, childCount, bm.color || 'blue')}</div>`;
      } else {
        const graphic = getHighResBookmarkGraphic(bm);
        return `<div class="${className}" style="background:${graphic.bgColor};">${graphic.html}</div>`;
      }
    };

    if (state.layoutView === 'square') {
      // Icon View - Resembling Icon_View.png (Large Apple Tahoe/iOS rounded squircles with clean centered labels)
      const graphic = getHighResBookmarkGraphic(bm, 'icon');
      card.className = 'bookmark-card card-square';
      card.innerHTML = `
        <div class="icon-mac-tile" style="background: ${graphic.bgColor};">
          ${graphic.html}
        </div>
        <div class="icon-mac-label" title="${escapeHtml(bm.title)}">${escapeHtml(bm.title)}</div>
        <div class="icon-mac-hover-actions">
          <button class="card-action-btn edit btn-edit-bm" title="Edit Bookmark" data-id="${bm.id}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </button>
          ${!isFolder ? `<button class="card-action-btn btn-copy" title="Copy URL" data-url="${escapeHtml(bm.url)}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>` : ''}
          <button class="card-action-btn delete btn-delete-bm" title="Delete Bookmark" data-id="${bm.id}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      `;
    } else if (state.layoutView === 'list') {
      card.className = 'bookmark-card card-list';
      const graphic = getHighResBookmarkGraphic(bm, 'list');
      card.innerHTML = `
        <div class="list-left">
          <div class="list-favicon" style="background:${graphic.bgColor};display:flex;align-items:center;justify-content:center;">
            ${graphic.html}
          </div>
          <div class="list-text-group">
            <span class="list-title" title="${escapeHtml(bm.title)}">${escapeHtml(bm.title)}</span>
            <span class="list-domain" title="${escapeHtml(bm.domain)}">${escapeHtml(bm.domain)}</span>
          </div>
        </div>
        <div class="list-right">
          ${bm.notes ? `
            <div class="bookmark-notes-pill" title="${escapeHtml(bm.notes)}">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              <span>${escapeHtml(bm.notes)}</span>
            </div>
          ` : ''}
          <span class="badge-tag badge-${bm.category}">${escapeHtml(bm.category)}</span>
          <div class="list-actions">
            <button class="card-action-btn edit btn-edit-bm" title="Edit Bookmark" data-id="${bm.id}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
            </button>
            <button class="card-action-btn btn-copy" title="Copy URL" data-url="${escapeHtml(bm.url)}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            </button>
            <button class="card-action-btn delete btn-delete-bm" title="Delete Bookmark" data-id="${bm.id}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </div>
      `;
    } else if (state.layoutView === 'simple') {
      card.className = 'bookmark-card card-simple';
      card.title = `${bm.title} (${isFolder ? 'Folder' : bm.domain})`;
      const graphic = getHighResBookmarkGraphic(bm, 'simple');
      card.innerHTML = `
        <div class="simple-icon-wrapper" style="background:${graphic.bgColor};">
          ${graphic.html}
          <span class="simple-category-dot badge-${bm.category}" title="Category: ${escapeHtml(bm.category)}"></span>
        </div>
        <span class="simple-label" title="${escapeHtml(bm.title)}">${escapeHtml(bm.title)}</span>
        <div class="simple-hover-actions">
          <button class="card-action-btn edit btn-edit-bm" title="Edit Bookmark" data-id="${bm.id}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </button>
          <button class="card-action-btn delete btn-delete-bm" title="Delete Bookmark" data-id="${bm.id}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      `;
    } else {
      // Grid View - Resembling Grid View.png (Prominent icon tile on left + clean bold title & descriptive 2-line subtitle on right)
      const graphic = getHighResBookmarkGraphic(bm, 'grid');
      const desc = getBookmarkDescription(bm);
      card.className = 'bookmark-card card-rectangle';
      card.innerHTML = `
        <div class="grid-card-icon-box" style="background: ${graphic.bgColor};">
          ${graphic.html}
        </div>
        <div class="grid-card-content">
          <div class="grid-card-title" title="${escapeHtml(bm.title)}">${escapeHtml(bm.title)}</div>
          <div class="grid-card-desc" title="${escapeHtml(desc)}">${escapeHtml(desc)}</div>
        </div>
        <div class="grid-card-hover-actions">
          <button class="card-action-btn edit btn-edit-bm" title="Edit Bookmark" data-id="${bm.id}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </button>
          ${!isFolder ? `<button class="card-action-btn btn-copy" title="Copy URL" data-url="${escapeHtml(bm.url)}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>` : ''}
          <button class="card-action-btn delete btn-delete-bm" title="Delete Bookmark" data-id="${bm.id}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      `;
    }

    // Action button listeners
    const btnEdit = card.querySelector('.btn-edit-bm');
    if (btnEdit) {
      btnEdit.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openEditBookmarkModal(bm.id);
      });
    }

    const btnCopy = card.querySelector('.btn-copy');
    if (btnCopy) {
      btnCopy.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        navigator.clipboard.writeText(bm.url);
        showToast('📋 Copied URL to clipboard!');
      });
    }

    const btnDelete = card.querySelector('.btn-delete-bm');
    if (btnDelete) {
      btnDelete.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        deleteBookmark(bm.id);
      });
    }

    elBookmarksGrid.appendChild(card);
  });
}

// Helper to create a Window Box DOM Element with full interactive event listeners
function createWindowBoxNode(group, wId, idSuffix = '') {
  const isCollapsed = state.collapsedWindowIds.has(wId);
  const windowTabIds = group.tabs.map(t => t.id);
  const allSelectedInWindow = windowTabIds.length > 0 && windowTabIds.every(id => state.selectedTabIds.has(id));
  const hasActiveTab = group.tabs.some(t => t.active);
  const isAiGroup = group.windowName && group.windowName.startsWith('Group:');
  const displayName = isAiGroup ? group.windowName.replace('Group: ', '') : group.windowName;

  const windowBox = document.createElement('div');
  windowBox.className = `window-box ${hasActiveTab ? 'has-active' : ''} ${isAiGroup ? 'is-ai-group' : ''} view-mode-${state.openTabsViewMode || 'standard'}`;
  windowBox.setAttribute('data-window-id', wId);

  windowBox.innerHTML = `
    <div class="window-box-header">
      <div class="window-title-group">
        <input type="checkbox" class="window-checkbox btn-toggle-window-select" title="Select or deselect all tabs in this window" data-window-id="${wId}" ${allSelectedInWindow ? 'checked' : ''} />
        <div class="window-title-text">
          <svg class="window-header-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
          <span class="window-name-str" title="${escapeHtml(group.windowName)}">${escapeHtml(displayName)}</span>
          ${isAiGroup ? '<span class="ai-group-tag"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>AI</span>' : ''}
          <span class="window-badge-count">${group.tabs.length} ${group.tabs.length === 1 ? 'tab' : 'tabs'}</span>
          ${hasActiveTab ? '<span class="window-active-tag"><span class="pulse-dot"></span>Active</span>' : ''}
        </div>
      </div>
      <div class="window-actions">
        <button class="window-action-btn btn-window-quick-stash" title="Quick Stash this window into a snapshot (⇧⌘S)" data-window-id="${wId}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><polyline points="12 11 12 17 9 14 12 17 15 14"></polyline></svg>
        </button>
        <button class="window-action-btn btn-window-save-session" title="Save window as named session snapshot" data-window-id="${wId}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
        </button>
        <button class="window-action-btn danger btn-window-close" title="Close all tabs in this window" data-window-id="${wId}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>
        <button class="window-action-btn btn-window-collapse" title="${isCollapsed ? 'Expand Window' : 'Collapse Window'}" data-window-id="${wId}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="${isCollapsed ? '6 9 12 15 18 9' : '18 15 12 9 6 15'}"></polyline></svg>
        </button>
      </div>
    </div>
    <div class="window-tabs-container ${isCollapsed ? 'collapsed' : ''} view-${(idSuffix === '-grid') ? (state.openTabsViewMode || 'standard') : 'standard'}" id="winTabsContainer-${wId}${idSuffix}"></div>
  `;

  // Window Box Drag and Drop Handling
  windowBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    windowBox.classList.add('drag-over-active');
  });

  windowBox.addEventListener('dragleave', (e) => {
    if (!windowBox.contains(e.relatedTarget)) {
      windowBox.classList.remove('drag-over-active');
    }
  });

  windowBox.addEventListener('drop', (e) => {
    e.preventDefault();
    windowBox.classList.remove('drag-over-active');
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.type === 'tab') {
        const draggedTab = state.openTabs.find(t => t.id === data.id);
        if (draggedTab && (draggedTab.windowId !== wId || draggedTab.windowName !== group.windowName)) {
          draggedTab.windowId = typeof wId === 'number' ? wId : 1000 + Math.floor(Math.random() * 8000);
          draggedTab.windowName = group.windowName;
          showToast(`Moved "${draggedTab.title}" to ${group.windowName}`);
          renderOpenTabs();
        }
      } else if (data.type === 'bookmark') {
        const newTabId = Date.now();
        const targetWId = typeof wId === 'number' ? wId : 1001;
        state.openTabs.push({
          id: newTabId,
          title: data.title,
          url: data.url,
          windowId: targetWId,
          windowName: group.windowName,
          favIconUrl: `https://www.google.com/s2/favicons?domain=${extractDomain(data.url)}&sz=64`,
          active: false
        });
        showToast(`Opened bookmark "${data.title}" in ${group.windowName}`);
        renderOpenTabs();
      }
    } catch (err) {
      console.error('Drop handling error:', err);
    }
  });

  // Window Checkbox Listener
  const winCheckbox = windowBox.querySelector('.btn-toggle-window-select');
  if (winCheckbox) {
    winCheckbox.addEventListener('change', (e) => {
      const isChecked = e.target.checked;
      group.tabs.forEach(t => {
        if (isChecked) state.selectedTabIds.add(t.id);
        else state.selectedTabIds.delete(t.id);
      });
      renderOpenTabs();
    });
  }

  // Window Quick Stash Button
  const btnWinQuickStash = windowBox.querySelector('.btn-window-quick-stash');
  if (btnWinQuickStash) {
    btnWinQuickStash.addEventListener('click', () => {
      quickStashWorkspace({
        sourceElement: windowBox,
        windowId: wId,
        windowName: group.windowName
      });
    });
  }

  // Window Save Session Button
  const btnWinSave = windowBox.querySelector('.btn-window-save-session');
  if (btnWinSave) {
    btnWinSave.addEventListener('click', () => {
      saveSession(`Snapshot - ${group.windowName}`);
    });
  }

  // Window Close Button
  const btnWinClose = windowBox.querySelector('.btn-window-close');
  if (btnWinClose) {
    btnWinClose.addEventListener('click', () => {
      closeWindowTabs(wId);
    });
  }

  // Window Collapse Button
  const btnWinCollapse = windowBox.querySelector('.btn-window-collapse');
  if (btnWinCollapse) {
    btnWinCollapse.addEventListener('click', () => {
      if (state.collapsedWindowIds.has(wId)) {
        state.collapsedWindowIds.delete(wId);
      } else {
        state.collapsedWindowIds.add(wId);
      }
      renderOpenTabs();
    });
  }

  // Render individual Tab items inside window box
  const container = windowBox.querySelector(`#winTabsContainer-${wId}${idSuffix}`);
  if (container) {
    const isVisualMode = (idSuffix === '-grid' && state.openTabsViewMode === 'visual');
    const isCompactMode = (idSuffix === '-grid' && state.openTabsViewMode === 'compact');

    group.tabs.forEach(tab => {
      const item = document.createElement('div');
      const isSelected = state.selectedTabIds.has(tab.id);
      const domain = extractDomain(tab.url);
      const faviconSrc = tab.favIconUrl || `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

      if (isVisualMode) {
        item.className = `tab-item visual-card ${tab.active ? 'active' : ''} ${isSelected ? 'selected' : ''}`;
        item.draggable = true;
        item.innerHTML = `
          <div class="visual-card-top">
            <input type="checkbox" class="tab-checkbox btn-tab-select" title="Select tab" data-id="${tab.id}" ${isSelected ? 'checked' : ''} />
            <div class="visual-domain-badge">${escapeHtml(domain)}</div>
            <button class="card-action-btn delete btn-close-tab" title="Close Tab" data-id="${tab.id}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          <div class="visual-card-body">
            <div class="visual-icon-wrap">
              <img src="${faviconSrc}" class="visual-icon" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" alt="tab" />
              ${tab.active ? '<span class="active-dot-indicator" title="Active Tab"></span>' : ''}
            </div>
            <div class="visual-title" title="${escapeHtml(tab.title)}">${escapeHtml(tab.title)}</div>
          </div>
          <div class="visual-card-footer">
            <span class="visual-url" title="${escapeHtml(tab.url)}">${escapeHtml(tab.url)}</span>
            <button class="card-action-btn btn-save-tab" title="Save to Bookmarks" data-url="${escapeHtml(tab.url)}" data-title="${escapeHtml(tab.title)}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
            </button>
          </div>
        `;
      } else if (isCompactMode) {
        item.className = `tab-item compact-row ${tab.active ? 'active' : ''} ${isSelected ? 'selected' : ''}`;
        item.draggable = true;
        item.innerHTML = `
          <input type="checkbox" class="tab-checkbox btn-tab-select" title="Select tab" data-id="${tab.id}" ${isSelected ? 'checked' : ''} />
          <img src="${faviconSrc}" class="tab-icon-compact" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" alt="tab" />
          <span class="tab-title-compact" title="${escapeHtml(tab.title)}">${escapeHtml(tab.title)}</span>
          <span class="tab-domain-compact">${escapeHtml(domain)}</span>
          <button class="card-action-btn delete btn-close-tab" title="Close Tab" data-id="${tab.id}">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        `;
      } else {
        // Standard Row
        item.className = `tab-item ${tab.active ? 'active' : ''} ${isSelected ? 'selected' : ''}`;
        item.draggable = true;
        item.innerHTML = `
          <input type="checkbox" class="tab-checkbox btn-tab-select" title="Select tab" data-id="${tab.id}" ${isSelected ? 'checked' : ''} />
          <div class="tab-icon-wrapper">
            <img src="${faviconSrc}" class="tab-icon" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" alt="tab" />
            ${tab.active ? '<span class="active-dot-indicator" title="Active Tab"></span>' : ''}
          </div>
          <div class="tab-details">
            <span class="tab-title" title="${escapeHtml(tab.title)}">${escapeHtml(tab.title)}</span>
            <span class="tab-url" title="${escapeHtml(tab.url)}">${escapeHtml(domain)}</span>
          </div>
          <div class="tab-actions">
            <button class="card-action-btn btn-save-tab" title="Save Tab to Bookmarks" data-url="${escapeHtml(tab.url)}" data-title="${escapeHtml(tab.title)}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
            </button>
            <button class="card-action-btn delete btn-close-tab" title="Close Tab" data-id="${tab.id}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
        `;
      }

      // Tab Drag Start & End
      item.addEventListener('dragstart', (e) => {
        e.stopPropagation();
        e.dataTransfer.setData('application/json', JSON.stringify({
          type: 'tab',
          id: tab.id,
          windowId: wId,
          windowName: group.windowName,
          title: tab.title,
          url: tab.url
        }));
        item.classList.add('dragging');
      });

      item.addEventListener('dragend', (e) => {
        e.stopPropagation();
        item.classList.remove('dragging');
        document.querySelectorAll('.drag-over-active').forEach(el => el.classList.remove('drag-over-active'));
      });

      // Checkbox toggle listener
      const chkTab = item.querySelector('.btn-tab-select');
      if (chkTab) {
        chkTab.addEventListener('click', (e) => {
          e.stopPropagation();
          if (chkTab.checked) {
            state.selectedTabIds.add(tab.id);
          } else {
            state.selectedTabIds.delete(tab.id);
          }
          renderOpenTabs();
        });
      }

      // Click row to switch tab
      item.addEventListener('click', (e) => {
        if (e.target.closest('.card-action-btn') || e.target.closest('.tab-checkbox')) return;
        switchToTab(tab.id, tab.url);
      });

      // Save tab button
      const btnSave = item.querySelector('.btn-save-tab');
      if (btnSave) {
        btnSave.addEventListener('click', (e) => {
          e.stopPropagation();
          openSaveSingleTabModal(tab.title, tab.url);
        });
      }

      // Close tab button
      const btnClose = item.querySelector('.btn-close-tab');
      if (btnClose) {
        btnClose.addEventListener('click', (e) => {
          e.stopPropagation();
          closeTab(tab.id);
        });
      }

      container.appendChild(item);
    });
  }

  return windowBox;
}

// Render Open Tabs List (Grouped by Window Boxes into Standalone Finder Window and Sidebar)
function renderOpenTabs() {
  const qMain = state.searchQuery.toLowerCase().trim();
  const qSidebar = (state.sidebarSearchQuery || '').toLowerCase().trim();
  const currentWinFilter = state.activeWindowFilter || 'all';

  // 1. Calculate Distinct Windows & Stats
  const distinctWindowsMap = new Map();
  state.openTabs.forEach(t => {
    const wId = t.windowId || 1001;
    const wName = t.windowName || `Window #${wId}`;
    if (!distinctWindowsMap.has(wId)) {
      distinctWindowsMap.set(wId, { id: wId, name: wName, count: 0 });
    }
    distinctWindowsMap.get(wId).count++;
  });

  const totalTabsCount = state.openTabs.length;
  const totalWindowsCount = distinctWindowsMap.size;

  // Update Summary at Top of Open Tabs Window
  const elStatTotal = document.getElementById('openTabsStatTotal');
  if (elStatTotal) elStatTotal.textContent = totalTabsCount;

  const elWindowsCount = document.getElementById('openTabsWindowsCount');
  if (elWindowsCount) elWindowsCount.textContent = `across ${totalWindowsCount} ${totalWindowsCount === 1 ? 'Window' : 'Windows'}`;

  // Populate Filter Chips Bar (#openTabsWindowFilterBar)
  const filterBar = document.getElementById('openTabsWindowFilterBar');
  if (filterBar) {
    filterBar.innerHTML = '';
    
    // 'All Windows' chip
    const allChip = document.createElement('button');
    allChip.type = 'button';
    allChip.className = `window-filter-chip ${currentWinFilter === 'all' ? 'active' : ''}`;
    allChip.setAttribute('data-win-filter', 'all');
    allChip.innerHTML = `<span>All Windows</span> <span class="filter-count-badge">${totalTabsCount}</span>`;
    allChip.addEventListener('click', () => {
      state.activeWindowFilter = 'all';
      renderOpenTabs();
    });
    filterBar.appendChild(allChip);

    // Individual window chips
    distinctWindowsMap.forEach((wInfo, wId) => {
      const isAiGroup = wInfo.name.startsWith('Group:');
      const displayName = isAiGroup ? wInfo.name.replace('Group: ', '') : wInfo.name;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `window-filter-chip ${String(currentWinFilter) === String(wId) ? 'active' : ''}`;
      chip.setAttribute('data-win-filter', wId);
      chip.innerHTML = `<span>${escapeHtml(displayName)}</span> <span class="filter-count-badge">${wInfo.count}</span>`;
      chip.addEventListener('click', () => {
        state.activeWindowFilter = String(wId);
        renderOpenTabs();
      });
      filterBar.appendChild(chip);
    });
  }

  // Sync View Switcher Segmented Buttons
  document.querySelectorAll('#openTabsViewSwitcher .segmented-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab-view') === (state.openTabsViewMode || 'standard'));
  });

  // Filter main dashboard tabs based on search & window filter
  const filteredMain = state.openTabs.filter(t => {
    const matchesSearch = (!qMain || t.title.toLowerCase().includes(qMain) || t.url.toLowerCase().includes(qMain)) &&
                          (!qSidebar || t.title.toLowerCase().includes(qSidebar) || t.url.toLowerCase().includes(qSidebar));
    const matchesWindow = (currentWinFilter === 'all' || String(t.windowId || 1001) === String(currentWinFilter));
    return matchesSearch && matchesWindow;
  });

  // Filter sidebar drawer tabs
  const filteredSidebar = state.openTabs.filter(t => {
    return (!qMain || t.title.toLowerCase().includes(qMain) || t.url.toLowerCase().includes(qMain)) &&
           (!qSidebar || t.title.toLowerCase().includes(qSidebar) || t.url.toLowerCase().includes(qSidebar));
  });

  // Update total counts across UI
  if (elOpenTabsCount) elOpenTabsCount.textContent = filteredMain.length;

  const elDashOpenTabsCount = document.getElementById('dashOpenTabsCount');
  if (elDashOpenTabsCount) elDashOpenTabsCount.textContent = totalTabsCount;

  const elDashOpenTabsCount2 = document.getElementById('dashOpenTabsCount2');
  if (elDashOpenTabsCount2) elDashOpenTabsCount2.textContent = totalTabsCount;

  const elDockBadge = document.getElementById('dockOpenTabsBadge');
  if (elDockBadge) elDockBadge.textContent = totalTabsCount;

  // Sorting Logic Helper
  const sortTabsArray = (arr) => {
    const sorted = [...arr];
    if (state.tabsSort === 'name') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (state.tabsSort === 'website') {
      sorted.sort((a, b) => {
        const domA = extractDomain(a.url);
        const domB = extractDomain(b.url);
        return domA.localeCompare(domB) || a.title.localeCompare(b.title);
      });
    } else if (state.tabsSort === 'lastUsed') {
      sorted.sort((a, b) => {
        if (a.active && !b.active) return -1;
        if (!a.active && b.active) return 1;
        return (a.id || 0) - (b.id || 0);
      });
    }
    return sorted;
  };

  // Grouping Logic Helper
  const groupTabs = (tabArray) => {
    const windowGroups = new Map();
    if (state.tabsSort === 'window') {
      tabArray.forEach(tab => {
        const wId = tab.windowId || 1001;
        if (!windowGroups.has(wId)) {
          windowGroups.set(wId, {
            windowName: tab.windowName || `Window #${wId}`,
            tabs: []
          });
        }
        windowGroups.get(wId).tabs.push(tab);
      });
    } else {
      let label = 'All Open Tabs';
      if (state.tabsSort === 'name') label = 'All Open Tabs (Sorted A-Z)';
      else if (state.tabsSort === 'website') label = 'All Open Tabs (Sorted by Website)';
      else if (state.tabsSort === 'lastUsed') label = 'All Open Tabs (Sorted by Recent / Active)';

      windowGroups.set('all-tabs', {
        windowName: label,
        tabs: tabArray
      });
    }
    return windowGroups;
  };

  const sortedMain = sortTabsArray(filteredMain);
  const sortedSidebar = sortTabsArray(filteredSidebar);

  const mainGroups = groupTabs(sortedMain);
  const sidebarGroups = groupTabs(sortedSidebar);

  const openTabsHeaderCount = document.getElementById('openTabsHeaderCount');
  if (openTabsHeaderCount) {
    if (state.tabsSort === 'window') {
      openTabsHeaderCount.textContent = `${mainGroups.size} ${mainGroups.size === 1 ? 'Group/Window' : 'Groups/Windows'} · ${filteredMain.length} Open ${filteredMain.length === 1 ? 'Tab' : 'Tabs'}`;
    } else {
      openTabsHeaderCount.textContent = `All Open Tabs · ${filteredMain.length} ${filteredMain.length === 1 ? 'Tab' : 'Tabs'}`;
    }
  }

  // Update Batch Action Bar Visibility & State
  updateBatchActionBar();

  // 1. Render into Sidebar container (#tabsList) if present
  if (elTabsList) {
    elTabsList.innerHTML = '';
    if (filteredSidebar.length === 0) {
      elTabsList.innerHTML = `
        <div class="empty-state" style="padding: 24px 12px;">
          <p style="font-size: 13px;">No open tabs match search filter.</p>
        </div>
      `;
    } else {
      sidebarGroups.forEach((group, wId) => {
        const node = createWindowBoxNode(group, wId, '-sb');
        elTabsList.appendChild(node);
      });
    }
  }

  // 2. Render into the separate macOS Open Tabs Finder Window Grid (#openTabsWindowsGrid)
  const openTabsWinGrid = document.getElementById('openTabsWindowsGrid');
  const openTabsEmptyState = document.getElementById('openTabsEmptyState');

  if (openTabsWinGrid) {
    openTabsWinGrid.className = `open-tabs-windows-grid view-${state.openTabsViewMode || 'standard'}`;
    openTabsWinGrid.innerHTML = '';
    if (filteredMain.length === 0) {
      if (openTabsEmptyState) openTabsEmptyState.classList.remove('hidden');
    } else {
      if (openTabsEmptyState) openTabsEmptyState.classList.add('hidden');
      mainGroups.forEach((group, wId) => {
        const node = createWindowBoxNode(group, wId, '-grid');
        if (state.tabsSort !== 'window') {
          node.style.gridColumn = '1 / -1';
        }
        openTabsWinGrid.appendChild(node);
      });
    }
  }

  // 3. Render Open Windows Quick Jump List in Open Tabs Window Sidebar
  const openTabsNavList = document.getElementById('openTabsWindowNavList');
  if (openTabsNavList) {
    openTabsNavList.innerHTML = '';
    mainGroups.forEach((group, wId) => {
      const isAiGroup = group.windowName && group.windowName.startsWith('Group:');
      const displayName = isAiGroup ? group.windowName.replace('Group: ', '') : group.windowName;
      const navItem = document.createElement('div');
      navItem.className = 'sidebar-nav-item';
      navItem.style.padding = '4px 8px';
      navItem.style.fontSize = '12px';
      navItem.innerHTML = `
        <div class="sidebar-nav-item-left" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect></svg>
          <span title="${escapeHtml(group.windowName)}">${escapeHtml(displayName)}</span>
        </div>
        <span class="sidebar-nav-badge">${group.tabs.length}</span>
      `;
      navItem.addEventListener('click', () => {
        const targetBox = document.querySelector(`.window-box[data-window-id="${wId}"]`);
        if (targetBox) {
          targetBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
          targetBox.style.boxShadow = '0 0 0 2px var(--accent-primary)';
          setTimeout(() => { targetBox.style.boxShadow = ''; }, 1200);
        }
      });
      openTabsNavList.appendChild(navItem);
    });
  }
}

// Update Multi-Tab Batch Action Bar UI
function updateBatchActionBar() {
  const count = state.selectedTabIds.size;
  const floatingBar = document.getElementById('batchActionBar') || elBatchBar;
  const countEl = document.getElementById('selectedTabsCount') || elBatchCountBadge;

  if (floatingBar) {
    if (count > 0) {
      floatingBar.classList.remove('hidden');
      if (countEl) countEl.textContent = `${count} selected`;
    } else {
      floatingBar.classList.add('hidden');
    }
  }

  const btnGlobalSelect = document.getElementById('btnToggleSelectAllGlobal');
  if (btnGlobalSelect) {
    const totalTabs = state.openTabs.length;
    if (totalTabs > 0 && state.selectedTabIds.size === totalTabs) {
      btnGlobalSelect.textContent = 'Deselect All';
    } else {
      btnGlobalSelect.textContent = 'Select All';
    }
  }
}

// Switch Tab
function switchToTab(tabId, url) {
  if (state.isChromeExtension) {
    chrome.tabs.update(tabId, { active: true });
  } else {
    state.openTabs.forEach(t => t.active = (t.id === tabId));
    showToast(`⚡ Switched active tab: ${extractDomain(url)}`);
    renderOpenTabs();
  }
}

// Close Tab
function closeTab(tabId) {
  state.selectedTabIds.delete(tabId);
  if (state.isChromeExtension) {
    chrome.tabs.remove(tabId, () => {
      fetchOpenTabs(() => renderOpenTabs());
    });
  } else {
    state.openTabs = state.openTabs.filter(t => t.id !== tabId);
    showToast('Closed tab');
    renderOpenTabs();
  }
}

// Close Window Tabs
function closeWindowTabs(wId) {
  let tabsInWindow;
  if (wId === 'all-tabs') {
    tabsInWindow = state.openTabs;
  } else {
    tabsInWindow = state.openTabs.filter(t => (t.windowId || 1001) === wId);
  }
  const tabIds = tabsInWindow.map(t => t.id);
  
  tabIds.forEach(id => state.selectedTabIds.delete(id));

  if (state.isChromeExtension) {
    chrome.tabs.remove(tabIds, () => {
      fetchOpenTabs(() => {
        showToast(`Closed ${tabIds.length} tabs`);
        renderOpenTabs();
      });
    });
  } else {
    if (wId === 'all-tabs') {
      state.openTabs = [];
    } else {
      state.openTabs = state.openTabs.filter(t => (t.windowId || 1001) !== wId);
    }
    showToast(`Closed ${tabIds.length} tabs`);
    renderOpenTabs();
  }
}

// Open Save Single Tab Modal (Save as Bookmark OR to Session)
function openSaveSingleTabModal(title, url) {
  const titleInput = document.getElementById('singleBmTitleInput');
  const urlInput = document.getElementById('singleBmUrlInput');
  if (titleInput) titleInput.value = title || '';
  if (urlInput) urlInput.value = url || '';

  // Populate session targets dropdown
  const sessSelect = document.getElementById('singleSessionTargetSelect');
  if (sessSelect) {
    sessSelect.innerHTML = '<option value="__new__">+ Create New Session Snapshot...</option>';
    state.savedSessions.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.name} (${s.tabs.length} tabs)`;
      sessSelect.appendChild(opt);
    });
  }

  // Pre-fill default new session name
  const nameInput = document.getElementById('singleNewSessionNameInput');
  if (nameInput) {
    nameInput.value = title ? `Session - ${title.slice(0, 24)}...` : 'Quick Tab Session';
  }

  // Reset to Bookmark view default
  const btnBm = document.getElementById('btnSingleSaveTypeBookmark');
  const btnSess = document.getElementById('btnSingleSaveTypeSession');
  const formBm = document.getElementById('formSingleSaveBookmark');
  const formSess = document.getElementById('formSingleSaveSession');

  if (btnBm && btnSess && formBm && formSess) {
    btnBm.classList.add('active');
    btnSess.classList.remove('active');
    formBm.classList.remove('hidden');
    formSess.classList.add('hidden');
  }

  openModal('modalSaveSingleTab');
}

// Open Bookmark Editor Modal
function openEditBookmarkModal(bmId) {
  const bm = state.bookmarks.find(b => b.id === bmId);
  if (!bm) return;

  const elId = document.getElementById('editBmId');
  const elTitle = document.getElementById('editBmTitleInput');
  const elUrl = document.getElementById('editBmUrlInput');
  const elCategory = document.getElementById('editBmCategorySelect');
  const elCustomIcon = document.getElementById('editBmCustomIconInput');
  const elNotes = document.getElementById('editBmNotesInput');

  if (elId) elId.value = bm.id;
  if (elTitle) elTitle.value = bm.title || '';
  if (elUrl) elUrl.value = bm.url || '';
  if (elCategory) elCategory.value = bm.category || 'work';
  if (elCustomIcon) elCustomIcon.value = bm.customIcon || '';
  if (elNotes) elNotes.value = bm.notes || '';

  updateEditLivePreview();
  openModal('modalEditBookmark');
}

// Live Card Preview in Edit Modal
function updateEditLivePreview() {
  const title = document.getElementById('editBmTitleInput')?.value || 'Preview Title';
  const url = document.getElementById('editBmUrlInput')?.value || 'https://domain.com';
  const category = document.getElementById('editBmCategorySelect')?.value || 'work';
  const customIcon = document.getElementById('editBmCustomIconInput')?.value.trim();

  const domain = extractDomain(url);
  const iconSrc = customIcon || `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

  const prevTitle = document.getElementById('editBmPreviewTitle');
  const prevDomain = document.getElementById('editBmPreviewDomain');
  const prevBadge = document.getElementById('editBmPreviewBadge');
  const prevIcon = document.getElementById('editBmPreviewIcon');

  if (prevTitle) prevTitle.textContent = title;
  if (prevDomain) prevDomain.textContent = domain;
  if (prevBadge) {
    prevBadge.textContent = category;
    prevBadge.className = `badge-tag badge-${category}`;
  }
  if (prevIcon) prevIcon.src = iconSrc;
}

// Save Bookmark Edits
function saveBookmarkEdits(bmId, title, url, category, customIcon, notes) {
  const domain = extractDomain(url);
  const index = state.bookmarks.findIndex(b => b.id === bmId);
  if (index === -1) return;

  state.bookmarks[index] = {
    ...state.bookmarks[index],
    title: title || domain,
    url: url,
    domain: domain,
    category: category,
    customIcon: customIcon || undefined,
    notes: notes || undefined
  };

  if (state.isChromeExtension) {
    chrome.bookmarks.update(String(bmId), { title: title, url: url }, () => {
      storageProvider.set({ bookmarks: state.bookmarks }, () => {
        showToast('✏️ Bookmark updated in Chrome!');
        renderApp();
      });
    });
  } else {
    storageProvider.set({ bookmarks: state.bookmarks }, () => {
      showToast('✏️ Bookmark updated!');
      renderApp();
    });
  }
}

// Add Bookmark
function addNewBookmark(title, url, category = 'work') {
  const domain = extractDomain(url);
  const newBm = {
    id: 'bm-' + Date.now(),
    title: title || domain,
    url: url,
    domain: domain,
    category: category
  };

  if (state.isChromeExtension) {
    chrome.bookmarks.create({ title: newBm.title, url: newBm.url }, () => {
      fetchBookmarks(null, () => {
        showToast('✨ Bookmark saved to Chrome!');
        renderApp();
      });
    });
  } else {
    state.bookmarks.unshift(newBm);
    storageProvider.set({ bookmarks: state.bookmarks }, () => {
      showToast('✨ Bookmark saved!');
      renderApp();
    });
  }
}

// Delete Bookmark with Undo Stack
function deleteBookmark(id) {
  const itemIdx = state.bookmarks.findIndex(b => b.id === id);
  if (itemIdx === -1) return;
  const deletedBm = JSON.parse(JSON.stringify(state.bookmarks[itemIdx]));
  const savedPosition = state.desktopIconPositions && state.desktopIconPositions[id] ? { ...state.desktopIconPositions[id] } : null;

  state.bookmarks.splice(itemIdx, 1);
  if (state.desktopIconPositions && state.desktopIconPositions[id]) {
    delete state.desktopIconPositions[id];
  }
  if (state.dockItems && state.dockItems.includes(id)) {
    state.dockItems = state.dockItems.filter(itemId => itemId !== id);
  }

  if (state.isChromeExtension) {
    chrome.bookmarks.remove(String(id), () => {
      storageProvider.set({ bookmarks: state.bookmarks, desktopIconPositions: state.desktopIconPositions }, () => {
        renderApp();
      });
    });
  } else {
    storageProvider.set({ bookmarks: state.bookmarks, desktopIconPositions: state.desktopIconPositions }, () => {
      renderApp();
    });
  }

  undoStack.push({
    title: deletedBm.title,
    icon: '🔖',
    message: `Deleted bookmark "${deletedBm.title}"`,
    undo: () => {
      state.bookmarks.splice(itemIdx, 0, deletedBm);
      if (savedPosition) {
        if (!state.desktopIconPositions) state.desktopIconPositions = {};
        state.desktopIconPositions[id] = savedPosition;
      }
      if (state.isChromeExtension) {
        chrome.bookmarks.create({ title: deletedBm.title, url: deletedBm.url }, (created) => {
          if (created && created.id) deletedBm.id = created.id;
          storageProvider.set({ bookmarks: state.bookmarks, desktopIconPositions: state.desktopIconPositions }, () => {
            renderApp();
          });
        });
      } else {
        storageProvider.set({ bookmarks: state.bookmarks, desktopIconPositions: state.desktopIconPositions }, () => {
          renderApp();
        });
      }
    },
    commit: () => {
      storageProvider.set({ bookmarks: state.bookmarks, desktopIconPositions: state.desktopIconPositions });
    }
  });
}

// Generate readable timestamped name for one-click stash (e.g., "Workspace – Mon 2:30 PM (6 tabs)")
function generateWorkspaceStashName(tabCount, customPrefix = null) {
  const now = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayName = days[now.getDay()];
  let hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 12-hour format
  const timeStr = `${hours}:${minutes} ${ampm}`;
  const prefix = customPrefix ? customPrefix : 'Workspace';
  const tabSuffix = `${tabCount} ${tabCount === 1 ? 'tab' : 'tabs'}`;
  return `${prefix} – ${dayName} ${timeStr} (${tabSuffix})`;
}

// High-performance particle & collapse animation flying into Dock
function animateStashToDock(sourceElement, targetElement = null) {
  try {
    const target = targetElement || document.getElementById('dockItemSessions') || document.getElementById('macosDock');
    if (!target) return;
    
    const targetRect = target.getBoundingClientRect();
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;

    let startX = window.innerWidth / 2;
    let startY = window.innerHeight / 2;
    let startWidth = 240;
    let startHeight = 110;

    if (sourceElement && typeof sourceElement.getBoundingClientRect === 'function') {
      const sRect = sourceElement.getBoundingClientRect();
      if (sRect.width > 0 && sRect.height > 0) {
        startX = sRect.left + sRect.width / 2;
        startY = sRect.top + sRect.height / 2;
        startWidth = Math.min(sRect.width, 320);
        startHeight = Math.min(sRect.height, 160);
      }
    }

    // 1. Create flying thumbnail ghost
    const ghost = document.createElement('div');
    ghost.className = 'stash-flying-ghost';
    ghost.style.left = `${startX - startWidth / 2}px`;
    ghost.style.top = `${startY - startHeight / 2}px`;
    ghost.style.width = `${startWidth}px`;
    ghost.style.height = `${startHeight}px`;
    ghost.style.transform = 'scale(1) rotate(0deg)';
    ghost.style.opacity = '0.95';
    ghost.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><polyline points="12 11 12 17 9 14 12 17 15 14"></polyline></svg>
        <span>Stashing Workspace...</span>
      </div>
    `;
    document.body.appendChild(ghost);

    // Force reflow
    void ghost.offsetWidth;

    // Animate to dock target
    requestAnimationFrame(() => {
      ghost.style.left = `${targetCenterX - 20}px`;
      ghost.style.top = `${targetCenterY - 20}px`;
      ghost.style.width = '40px';
      ghost.style.height = '40px';
      ghost.style.transform = 'scale(0.2) rotate(-12deg)';
      ghost.style.opacity = '0';
    });

    setTimeout(() => {
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
    }, 700);

    // 2. Explode trail sparkle particles
    const particleColors = ['#af52de', '#0a84ff', '#bf5af2', '#5e5ce6', '#ffd60a', '#30d158'];
    for (let i = 0; i < 14; i++) {
      const p = document.createElement('div');
      p.className = 'stash-sparkle-particle';
      const size = Math.floor(Math.random() * 7) + 5;
      const color = particleColors[Math.floor(Math.random() * particleColors.length)];
      const tX = (Math.random() - 0.5) * 160;
      const tY = (Math.random() - 0.5) * 160 - 20;

      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.backgroundColor = color;
      p.style.boxShadow = `0 0 10px ${color}`;
      p.style.left = `${startX}px`;
      p.style.top = `${startY}px`;
      p.style.setProperty('--tx', `${tX}px`);
      p.style.setProperty('--ty', `${tY}px`);

      document.body.appendChild(p);
      setTimeout(() => {
        if (p && p.parentNode) p.parentNode.removeChild(p);
      }, 800);
    }

    // 3. Absorb bounce pulse on Dock Item
    setTimeout(() => {
      target.classList.remove('dock-item-stash-absorb');
      void target.offsetWidth;
      target.classList.add('dock-item-stash-absorb');
      setTimeout(() => target.classList.remove('dock-item-stash-absorb'), 900);
    }, 400);

  } catch (err) {
    console.warn('Particle animation error:', err);
  }
}

// One-Click Quick Stash Function
function quickStashWorkspace({ sourceElement = null, windowId = null, windowName = null, closeAfter = false } = {}) {
  let tabsToStash = [];

  if (windowId !== null) {
    tabsToStash = state.openTabs.filter(t => t.windowId === windowId);
  } else if (state.selectedTabIds && state.selectedTabIds.size > 0) {
    tabsToStash = state.openTabs.filter(t => state.selectedTabIds.has(t.id));
  } else {
    tabsToStash = state.openTabs;
  }

  if (!tabsToStash || tabsToStash.length === 0) {
    showToast('⚠️ No open tabs to stash into workspace');
    return null;
  }

  const tabCount = tabsToStash.length;
  const autoName = generateWorkspaceStashName(tabCount, windowName);

  const newSession = {
    id: 'session-' + Date.now(),
    name: autoName,
    isQuickStash: true,
    createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }),
    tabs: tabsToStash.map(t => ({ title: t.title || 'Untitled', url: t.url || '' }))
  };

  state.savedSessions.unshift(newSession);

  // Save to storage
  storageProvider.set({ savedSessions: state.savedSessions }, () => {
    // Play Dock particle collapse animation
    const dockTarget = document.getElementById('dockItemSessions');
    animateStashToDock(sourceElement, dockTarget);

    // If requested to close tabs after stash
    if (closeAfter && windowId !== null) {
      const winBox = document.querySelector(`.window-box[data-window-id="${windowId}"]`);
      if (winBox) {
        winBox.classList.add('stashing-collapse');
        setTimeout(() => {
          closeWindowTabs(windowId);
        }, 400);
      } else {
        closeWindowTabs(windowId);
      }
    }

    // Update Sessions count badge & list
    renderSavedSessionsList();

    showToast(`⚡ Stashed "${autoName}" into Sessions!`);
  });

  return newSession;
}

// Save Open Tabs Session Snapshot (Custom Name)
function saveSession(sessionName) {
  const newSession = {
    id: 'session-' + Date.now(),
    name: sessionName,
    createdAt: new Date().toLocaleString(),
    tabs: state.openTabs.map(t => ({ title: t.title, url: t.url }))
  };

  state.savedSessions.unshift(newSession);
  storageProvider.set({ savedSessions: state.savedSessions }, () => {
    showToast(`💾 Saved session: "${sessionName}"`);
    renderSavedSessionsList();
  });
}

// Render Saved Sessions List (both in unified Finder window and in modal)
// Render Saved Sessions List (both in unified Finder window and in modal)
function renderSavedSessionsList() {
  const modalContainer = document.getElementById('savedSessionsList');
  const dashGrid = document.getElementById('sessionsDashboardGrid');
  const emptyState = document.getElementById('sessionsEmptyState');
  const badge = document.getElementById('dashSessCount');
  const badge2 = document.getElementById('dashSessCount2');
  const summaryCount = document.getElementById('sessionsCountSummary');
  const summaryTabs = document.getElementById('sessionsTabsSummary');
  
  const totalSessions = state.savedSessions ? state.savedSessions.length : 0;
  const totalTabsInSessions = (state.savedSessions || []).reduce((acc, s) => acc + ((s.tabs && s.tabs.length) || 0), 0);

  if (badge) badge.textContent = totalSessions;
  if (badge2) badge2.textContent = totalSessions;
  if (summaryCount) summaryCount.textContent = `${totalSessions} Saved Session${totalSessions === 1 ? '' : 's'}`;
  if (summaryTabs) summaryTabs.textContent = `${totalTabsInSessions} Total Archived Tab${totalTabsInSessions === 1 ? '' : 's'}`;

  // Sync sessions view switcher button active state
  document.querySelectorAll('#sessionsViewSwitcher .segmented-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-session-view') === (state.sessionsViewMode || 'cards'));
  });

  const query = (state.sessionsSearchQuery || '').toLowerCase().trim();
  const filteredSessions = (state.savedSessions || []).filter(session => {
    if (!query) return true;
    if (session.name && session.name.toLowerCase().includes(query)) return true;
    if (session.tabs && session.tabs.some(t => (t.title && t.title.toLowerCase().includes(query)) || (t.url && t.url.toLowerCase().includes(query)))) return true;
    return false;
  });

  // 1. Render in Finder Main Viewport Grid
  if (dashGrid) {
    dashGrid.className = `sessions-dashboard-grid view-${state.sessionsViewMode || 'cards'}`;
    dashGrid.innerHTML = '';

    if (filteredSessions.length === 0) {
      if (emptyState) emptyState.classList.remove('hidden');
    } else {
      if (emptyState) emptyState.classList.add('hidden');

      filteredSessions.forEach(session => {
        const card = document.createElement('div');
        const isCompact = state.sessionsViewMode === 'compact';
        card.className = isCompact ? 'session-compact-row' : 'session-dash-card';
        card.setAttribute('data-session-id', session.id);

        if (isCompact) {
          card.innerHTML = `
            <div class="session-compact-left">
              <div class="session-compact-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 17 22 12"></polyline></svg>
              </div>
              <div class="session-compact-title" title="${escapeHtml(session.name)}">${escapeHtml(session.name)}</div>
              <span class="session-compact-badge">${session.tabs.length} ${session.tabs.length === 1 ? 'tab' : 'tabs'}</span>
              <span class="session-compact-date">${session.createdAt}</span>
            </div>
            <div class="session-compact-actions">
              <button type="button" class="macos-btn-action primary btn-restore-dash-sess" title="Restore All Tabs">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                <span>Restore All</span>
              </button>
              <button type="button" class="card-action-btn btn-add-active-to-sess" title="Add Current Active Tab">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>
              <button type="button" class="card-action-btn edit btn-rename-dash-sess" title="Rename Session">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
              </button>
              <button type="button" class="card-action-btn delete btn-delete-dash-sess" title="Delete Session">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          `;
        } else {
          // Standard Cards View
          let chipsHtml = '';
          (session.tabs || []).forEach((tab, index) => {
            const domain = extractDomain(tab.url);
            const fav = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
            chipsHtml += `
              <div class="session-dash-tab-row" data-index="${index}" data-url="${escapeHtml(tab.url)}" title="${escapeHtml(tab.title)} • ${escapeHtml(tab.url)}">
                <img src="${fav}" class="session-dash-tab-favicon" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" />
                <span class="session-dash-tab-title">${escapeHtml(tab.title || domain)}</span>
                <button type="button" class="session-dash-tab-remove btn-remove-sess-tab" data-session-id="${session.id}" data-index="${index}" title="Remove tab from session">&times;</button>
              </div>
            `;
          });

          card.innerHTML = `
            <div class="session-dash-header">
              <div class="session-dash-header-info">
                <div class="session-dash-pill-tag">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 17 22 12"></polyline></svg>
                  <span>SAVED WORKSPACE</span>
                </div>
                <div class="session-dash-title" title="${escapeHtml(session.name)}">${escapeHtml(session.name)}</div>
                <div class="session-dash-meta">
                  <span><strong>${session.tabs.length}</strong> ${session.tabs.length === 1 ? 'tab' : 'tabs'}</span>
                  <span>•</span>
                  <span>${session.createdAt}</span>
                </div>
              </div>
              <div class="session-dash-top-actions">
                <button type="button" class="card-action-btn edit btn-rename-dash-sess" title="Rename Session">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                </button>
                <button type="button" class="card-action-btn delete btn-delete-dash-sess" title="Delete Session">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
            </div>
            
            <div class="session-dash-preview-container">
              ${chipsHtml}
            </div>

            <div class="session-dash-actions">
              <button type="button" class="macos-btn-action primary btn-restore-dash-sess">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                <span>Restore All (${session.tabs.length})</span>
              </button>
              <button type="button" class="macos-btn-action btn-add-active-to-sess" title="Add Current Active Tab to this Session">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                <span>+ Add Tab</span>
              </button>
            </div>
          `;
        }

        // Restore tabs button
        const btnRestore = card.querySelector('.btn-restore-dash-sess');
        if (btnRestore) {
          btnRestore.addEventListener('click', () => {
            session.tabs.forEach(t => {
              if (state.isChromeExtension) {
                chrome.tabs.create({ url: t.url });
              } else {
                window.open(t.url, '_blank');
              }
            });
            showToast(`🚀 Restored ${session.tabs.length} tabs from "${session.name}"`);
          });
        }

        // Add Active Tab to session
        const btnAddActive = card.querySelector('.btn-add-active-to-sess');
        if (btnAddActive) {
          btnAddActive.addEventListener('click', () => {
            const activeTab = state.openTabs.find(t => t.active) || state.openTabs[0];
            if (!activeTab) {
              showToast('No active tab available to add');
              return;
            }
            session.tabs.push({ title: activeTab.title, url: activeTab.url });
            storageProvider.set({ savedSessions: state.savedSessions }, () => {
              showToast(`Added "${activeTab.title}" to "${session.name}"`);
              renderSavedSessionsList();
            });
          });
        }

        // Rename session
        const btnRename = card.querySelector('.btn-rename-dash-sess');
        if (btnRename) {
          btnRename.addEventListener('click', () => {
            const newName = prompt('Enter new session name:', session.name);
            if (newName && newName.trim()) {
              session.name = newName.trim();
              storageProvider.set({ savedSessions: state.savedSessions }, () => {
                showToast('Renamed session');
                renderSavedSessionsList();
              });
            }
          });
        }

        // Delete session with Undo
        const btnDelete = card.querySelector('.btn-delete-dash-sess');
        if (btnDelete) {
          btnDelete.addEventListener('click', () => {
            deleteSavedSession(session.id);
          });
        }

        // Tab click & remove handlers inside card
        card.querySelectorAll('.session-dash-tab-row').forEach(row => {
          row.addEventListener('click', (e) => {
            if (e.target.closest('.btn-remove-sess-tab')) return;
            const url = row.getAttribute('data-url');
            if (url) {
              if (state.isChromeExtension) {
                chrome.tabs.create({ url });
              } else {
                window.open(url, '_blank');
              }
            }
          });
        });

        card.querySelectorAll('.btn-remove-sess-tab').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.getAttribute('data-index'), 10);
            if (idx >= 0) {
              removeTabFromSession(session.id, idx);
            }
          });
        });

        dashGrid.appendChild(card);
      });
    }
  }

  // 2. Render in Modal container if present
  if (modalContainer) {
    modalContainer.innerHTML = '';
    if (state.savedSessions.length === 0) {
      modalContainer.innerHTML = `
        <div class="empty-state">
          <p style="font-size: 14px;">No saved sessions yet.</p>
          <p style="font-size: 12px;">Click "Save Session" to save a snapshot of open tabs.</p>
        </div>
      `;
      return;
    }

    state.savedSessions.forEach(session => {
      const item = document.createElement('div');
      item.className = 'session-item';
      item.innerHTML = `
        <div class="session-info">
          <span class="session-name">${escapeHtml(session.name)}</span>
          <span class="session-meta">${session.tabs.length} tabs • ${session.createdAt}</span>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn-primary btn-restore-session" style="padding: 6px 12px; font-size: 12px;">Restore All</button>
          <button class="card-action-btn delete btn-delete-session" title="Delete Session">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      `;

      item.querySelector('.btn-restore-session').addEventListener('click', () => {
        session.tabs.forEach(t => {
          if (state.isChromeExtension) {
            chrome.tabs.create({ url: t.url });
          } else {
            window.open(t.url, '_blank');
          }
        });
        showToast(`🚀 Restored ${session.tabs.length} tabs from session`);
        closeModal('modalViewSessions');
      });

      item.querySelector('.btn-delete-session').addEventListener('click', () => {
        deleteSavedSession(session.id);
      });

      modalContainer.appendChild(item);
    });
  }
}

// Delete Saved Session with 5-Second Undo Grace Window
function deleteSavedSession(sessionId) {
  const sessionIdx = state.savedSessions.findIndex(s => s.id === sessionId);
  if (sessionIdx === -1) return;
  const deletedSession = JSON.parse(JSON.stringify(state.savedSessions[sessionIdx]));

  state.savedSessions.splice(sessionIdx, 1);
  storageProvider.set({ savedSessions: state.savedSessions }, () => {
    renderSavedSessionsList();
  });

  undoStack.push({
    title: deletedSession.name,
    icon: '💾',
    message: `Deleted session "${deletedSession.name}" (${(deletedSession.tabs || []).length} tabs)`,
    undo: () => {
      state.savedSessions.splice(sessionIdx, 0, deletedSession);
      storageProvider.set({ savedSessions: state.savedSessions }, () => {
        renderSavedSessionsList();
      });
    },
    commit: () => {
      storageProvider.set({ savedSessions: state.savedSessions });
    }
  });
}

// Remove Tab from Session with Undo
function removeTabFromSession(sessionId, tabIndex) {
  const session = state.savedSessions.find(s => s.id === sessionId);
  if (!session || !session.tabs || tabIndex < 0 || tabIndex >= session.tabs.length) return;

  const removedTab = session.tabs.splice(tabIndex, 1)[0];
  storageProvider.set({ savedSessions: state.savedSessions }, () => {
    renderSavedSessionsList();
  });

  undoStack.push({
    title: removedTab.title,
    icon: '🗑️',
    message: `Removed "${removedTab.title}" from "${session.name}"`,
    undo: () => {
      const targetSession = state.savedSessions.find(s => s.id === sessionId);
      if (targetSession && targetSession.tabs) {
        targetSession.tabs.splice(tabIndex, 0, removedTab);
        storageProvider.set({ savedSessions: state.savedSessions }, () => {
          renderSavedSessionsList();
        });
      }
    },
    commit: () => {
      storageProvider.set({ savedSessions: state.savedSessions });
    }
  });
}

// Quick Links Flat Icon Bar Handlers
function setupQuickLinkListeners() {
  const quickLinks = [
    { id: 'btnDockHistory', url: 'chrome://history', name: 'Chrome History' },
    { id: 'btnQuickBookmarks', url: 'chrome://bookmarks', name: 'Bookmarks Manager' },
    { id: 'btnDockExtensions', url: 'chrome://extensions', name: 'Chrome Extensions' },
    { id: 'btnQuickStore', url: 'https://chromewebstore.google.com', name: 'Chrome Web Store', external: true },
    { id: 'btnDockDownloads', url: 'chrome://downloads', name: 'Downloads' },
    { id: 'btnQuickSettings', url: 'chrome://settings', name: 'Chrome Settings' },
  ];

  quickLinks.forEach(link => {
    const btn = document.getElementById(link.id);
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (state.isChromeExtension && typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.create({ url: link.url });
      } else if (link.external) {
        window.open(link.url, '_blank');
      } else {
        showToast(`⚡ ${link.name} (${link.url}) is accessible when installed as a Chrome Extension`);
      }
    });
  });
}

// Setup Event Listeners
function setupEventListeners() {
  setupAIEventListeners();
  setupQuickLinkListeners();
  setupSpotlightCommandBar();
  setupFolderViewerAndModals();
  // Search Input Filter
  if (elSearchInput) {
    elSearchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderBookmarks();
      renderOpenTabs();
    });

    elSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const query = elSearchInput.value.trim();
        if (query) {
          triggerExternalSearch(query);
        }
      }
    });
  }

  // Spotlight Command Palette (⌘K), Quick Stash (⇧⌘S), and Bulk Folder (⇧⌘F) Global Shortcuts
  document.addEventListener('keydown', (e) => {
    // ⇧⌘S -> Quick Stash Current Workspace Snapshot
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      const stashBtn = document.getElementById('btnMenubarQuickStash') || document.getElementById('btnOpenTabsQuickStash');
      quickStashWorkspace({ sourceElement: stashBtn });
      return;
    }

    // ⇧⌘F -> Save Selected Tabs to Desktop Folder
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      openBatchSaveToFolderModal();
      return;
    }

    // ⌘K -> Spotlight Command Bar
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      toggleSpotlight();
      return;
    }
  });

  // Search Engine Select
  if (elSearchEngineSelect) {
    elSearchEngineSelect.addEventListener('change', (e) => {
      state.searchEngine = e.target.value;
      storageProvider.set({ searchEngine: state.searchEngine });
    });
  }

  // Category Filter Pills
  const catBar = document.getElementById('categoryBar');
  if (catBar) {
    catBar.addEventListener('click', (e) => {
      const pill = e.target.closest('.category-pill');
      if (!pill) return;
      document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.activeCategory = pill.getAttribute('data-category');
      renderBookmarks();
    });
  }

  // Layout View Switcher Buttons
  const layoutBar = document.getElementById('layoutSwitcherBar');
  if (layoutBar) {
    layoutBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.layout-view-btn');
      if (!btn) return;
      const view = btn.getAttribute('data-view');
      setLayoutView(view);
    });
  }

  // Layout View Select Dropdown in Modal
  const layoutSelect = document.getElementById('layoutViewSelect');
  if (layoutSelect) {
    layoutSelect.value = state.layoutView;
    layoutSelect.addEventListener('change', (e) => {
      setLayoutView(e.target.value);
    });
  }

  // Add Bookmark Modal & Form
  const btnAddBm = document.getElementById('btnAddBookmark');
  if (btnAddBm) {
    btnAddBm.addEventListener('click', () => openModal('modalBookmark'));
  }

  const formBm = document.getElementById('formBookmark');
  if (formBm) {
    formBm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('bmTitleInput').value.trim();
      const url = document.getElementById('bmUrlInput').value.trim();
      const category = document.getElementById('bmCategorySelect').value;
      if (url) {
        addNewBookmark(title, url, category);
        closeModal('modalBookmark');
        formBm.reset();
      }
    });
  }

  // Edit Bookmark Form & Live Preview Listeners
  const formEditBm = document.getElementById('formEditBookmark');
  if (formEditBm) {
    formEditBm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('editBmId').value;
      const title = document.getElementById('editBmTitleInput').value.trim();
      const url = document.getElementById('editBmUrlInput').value.trim();
      const category = document.getElementById('editBmCategorySelect').value;
      const customIcon = document.getElementById('editBmCustomIconInput').value.trim();
      const notes = document.getElementById('editBmNotesInput').value.trim();

      if (id && url) {
        saveBookmarkEdits(id, title, url, category, customIcon, notes);
        closeModal('modalEditBookmark');
      }
    });

    ['editBmTitleInput', 'editBmUrlInput', 'editBmCategorySelect', 'editBmCustomIconInput'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', updateEditLivePreview);
    });
  }

  // Dashboard View Switcher Bar (Combined vs Bookmarks vs Sessions)
  const dashViewBar = document.getElementById('dashViewBar');
  if (dashViewBar) {
    dashViewBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.dash-view-btn');
      if (!btn) return;
      const view = btn.getAttribute('data-dash-view');
      if (view) {
        state.dashView = view;
        renderApp();
      }
    });
  }

  // Save Active Tab Button
  const btnSaveActiveTab = document.getElementById('btnSaveActiveTab');
  if (btnSaveActiveTab) {
    btnSaveActiveTab.addEventListener('click', () => {
      const activeTab = state.openTabs.find(t => t.active) || state.openTabs[0];
      if (activeTab) {
        openSaveSingleTabModal(activeTab.title, activeTab.url);
      } else {
        openModal('modalBookmark');
      }
    });
  }

  // Single Tab Modal: Segmented Mode Switcher (Bookmark vs Session)
  const btnSingleBm = document.getElementById('btnSingleSaveTypeBookmark');
  const btnSingleSess = document.getElementById('btnSingleSaveTypeSession');
  const formSingleBm = document.getElementById('formSingleSaveBookmark');
  const formSingleSess = document.getElementById('formSingleSaveSession');

  if (btnSingleBm && btnSingleSess && formSingleBm && formSingleSess) {
    btnSingleBm.addEventListener('click', () => {
      btnSingleBm.classList.add('active');
      btnSingleSess.classList.remove('active');
      formSingleBm.classList.remove('hidden');
      formSingleSess.classList.add('hidden');
    });

    btnSingleSess.addEventListener('click', () => {
      btnSingleSess.classList.add('active');
      btnSingleBm.classList.remove('active');
      formSingleSess.classList.remove('hidden');
      formSingleBm.classList.add('hidden');
    });
  }

  // Single Tab Save to Bookmarks Form
  if (formSingleBm) {
    formSingleBm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('singleBmTitleInput').value.trim();
      const url = document.getElementById('singleBmUrlInput').value.trim();
      const category = document.getElementById('singleBmCategorySelect').value;
      if (url) {
        addNewBookmark(title, url, category);
        closeModal('modalSaveSingleTab');
      }
    });
  }

  // Single Tab Save to Session Target Select Switcher
  const singleSessSelect = document.getElementById('singleSessionTargetSelect');
  const singleNameGroup = document.getElementById('singleNewSessionNameGroup');
  if (singleSessSelect && singleNameGroup) {
    singleSessSelect.addEventListener('change', () => {
      if (singleSessSelect.value === '__new__') {
        singleNameGroup.style.display = 'block';
      } else {
        singleNameGroup.style.display = 'none';
      }
    });
  }

  // Single Tab Save to Session Form
  if (formSingleSess) {
    formSingleSess.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('singleBmTitleInput').value.trim();
      const url = document.getElementById('singleBmUrlInput').value.trim();
      const targetVal = document.getElementById('singleSessionTargetSelect').value;

      if (!url) return;

      if (targetVal === '__new__') {
        const nameInput = document.getElementById('singleNewSessionNameInput').value.trim() || 'Tab Session Snapshot';
        const newSession = {
          id: 'session-' + Date.now(),
          name: nameInput,
          createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
          tabs: [{ title: title || url, url: url }]
        };
        state.savedSessions.unshift(newSession);
        storageProvider.set({ savedSessions: state.savedSessions }, () => {
          showToast(`⚡ Created session "${nameInput}" with tab`);
          closeModal('modalSaveSingleTab');
          renderApp();
        });
      } else {
        const targetSess = state.savedSessions.find(s => s.id === targetVal);
        if (targetSess) {
          targetSess.tabs.push({ title: title || url, url: url });
          storageProvider.set({ savedSessions: state.savedSessions }, () => {
            showToast(`Added tab to session "${targetSess.name}"`);
            closeModal('modalSaveSingleTab');
            renderApp();
          });
        }
      }
    });
  }

  // Batch Save Modal: Segmented Mode Switcher (Bookmarks vs Session)
  const btnBatchBmType = document.getElementById('btnBatchSaveTypeBookmark');
  const btnBatchSessType = document.getElementById('btnBatchSaveTypeSession');
  const formBatchBm = document.getElementById('formBatchSaveBookmark');
  const formBatchSess = document.getElementById('formBatchSaveSession');

  if (btnBatchBmType && btnBatchSessType && formBatchBm && formBatchSess) {
    btnBatchBmType.addEventListener('click', () => {
      btnBatchBmType.classList.add('active');
      btnBatchSessType.classList.remove('active');
      formBatchBm.classList.remove('hidden');
      formBatchSess.classList.add('hidden');
    });

    btnBatchSessType.addEventListener('click', () => {
      btnBatchSessType.classList.add('active');
      btnBatchBmType.classList.remove('active');
      formBatchSess.classList.remove('hidden');
      formBatchBm.classList.add('hidden');

      // Populate batch session select dropdown
      const batchSessSel = document.getElementById('batchSessionTargetSelect');
      if (batchSessSel) {
        batchSessSel.innerHTML = '<option value="__new__">+ Create New Session Group...</option>';
        state.savedSessions.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.id;
          opt.textContent = `${s.name} (${s.tabs.length} tabs)`;
          batchSessSel.appendChild(opt);
        });
      }
    });
  }

  // Batch Session Target Select Switcher
  const batchSessSel = document.getElementById('batchSessionTargetSelect');
  const batchNameGroup = document.getElementById('batchNewSessionNameGroup');
  if (batchSessSel && batchNameGroup) {
    batchSessSel.addEventListener('change', () => {
      if (batchSessSel.value === '__new__') {
        batchNameGroup.style.display = 'block';
      } else {
        batchNameGroup.style.display = 'none';
      }
    });
  }

  // Batch Save to Session Form Submit
  if (formBatchSess) {
    formBatchSess.addEventListener('submit', (e) => {
      e.preventDefault();
      const selectedTabs = state.openTabs.filter(t => state.selectedTabIds.has(t.id));
      if (selectedTabs.length === 0) return;

      const targetVal = document.getElementById('batchSessionTargetSelect').value;

      if (targetVal === '__new__') {
        const nameInput = document.getElementById('batchNewSessionNameInput').value.trim() || 'Multi-Tab Sprint';
        const newSession = {
          id: 'session-' + Date.now(),
          name: nameInput,
          createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
          tabs: selectedTabs.map(t => ({ title: t.title, url: t.url }))
        };
        state.savedSessions.unshift(newSession);
        storageProvider.set({ savedSessions: state.savedSessions }, () => {
          showToast(`⚡ Saved ${selectedTabs.length} tabs into new session "${nameInput}"`);
          state.selectedTabIds.clear();
          closeModal('modalBatchSaveBookmark');
          renderApp();
        });
      } else {
        const targetSess = state.savedSessions.find(s => s.id === targetVal);
        if (targetSess) {
          selectedTabs.forEach(t => {
            targetSess.tabs.push({ title: t.title, url: t.url });
          });
          storageProvider.set({ savedSessions: state.savedSessions }, () => {
            showToast(`Added ${selectedTabs.length} tabs to session "${targetSess.name}"`);
            state.selectedTabIds.clear();
            closeModal('modalBatchSaveBookmark');
            renderApp();
          });
        }
      }
    });
  }

  // Save Session Modal & Form
  const btnSaveSessionModal = document.getElementById('btnSaveSessionModal');
  if (btnSaveSessionModal) {
    btnSaveSessionModal.addEventListener('click', () => {
      const countEl = document.getElementById('sessionTabCountText');
      if (countEl) countEl.textContent = state.openTabs.length;
      openModal('modalSaveSession');
    });
  }

  const formSaveSession = document.getElementById('formSaveSession');
  if (formSaveSession) {
    formSaveSession.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('sessionNameInput').value.trim();
      if (name) {
        saveSession(name);
        closeModal('modalSaveSession');
        formSaveSession.reset();
      }
    });
  }

  // View Saved Sessions Button
  const btnViewSessionsModal = document.getElementById('btnViewSessionsModal');
  if (btnViewSessionsModal) {
    btnViewSessionsModal.addEventListener('click', () => {
      renderSavedSessionsList();
      openModal('modalViewSessions');
    });
  }

  // Global Multi-Select All / Deselect Toggle
  const btnGlobalSelect = document.getElementById('btnToggleSelectAllGlobal');
  if (btnGlobalSelect) {
    btnGlobalSelect.addEventListener('click', () => {
      if (state.selectedTabIds.size === state.openTabs.length && state.openTabs.length > 0) {
        state.selectedTabIds.clear();
      } else {
        state.openTabs.forEach(t => state.selectedTabIds.add(t.id));
      }
      renderOpenTabs();
    });
  }

  // Batch Action Bar Button Listeners
  const btnBatchOpen = document.getElementById('btnBatchOpen');
  if (btnBatchOpen) {
    btnBatchOpen.addEventListener('click', () => {
      const selectedTabs = state.openTabs.filter(t => state.selectedTabIds.has(t.id));
      if (selectedTabs.length === 0) return;

      selectedTabs.forEach(t => {
        if (state.isChromeExtension) {
          chrome.tabs.update(t.id, { active: true });
        } else {
          window.open(t.url, '_blank');
        }
      });
      showToast(`🚀 Opened ${selectedTabs.length} tabs`);
    });
  }

  const btnBatchCopy = document.getElementById('btnBatchCopy');
  if (btnBatchCopy) {
    btnBatchCopy.addEventListener('click', () => {
      const selectedTabs = state.openTabs.filter(t => state.selectedTabIds.has(t.id));
      if (selectedTabs.length === 0) return;

      const text = selectedTabs.map(t => `${t.title} - ${t.url}`).join('\n');
      navigator.clipboard.writeText(text);
      showToast(`📋 Copied ${selectedTabs.length} tab URLs to clipboard!`);
    });
  }

  const btnBatchSaveModal = document.getElementById('btnBatchSaveModal');
  if (btnBatchSaveModal) {
    btnBatchSaveModal.addEventListener('click', () => {
      const countEl = document.getElementById('batchSaveCountText');
      if (countEl) countEl.textContent = state.selectedTabIds.size;
      openModal('modalBatchSaveBookmark');
    });
  }

  const formBatchSave = document.getElementById('formBatchSaveBookmark');
  if (formBatchSave) {
    formBatchSave.addEventListener('submit', (e) => {
      e.preventDefault();
      const category = document.getElementById('batchSaveCategorySelect').value;
      const selectedTabs = state.openTabs.filter(t => state.selectedTabIds.has(t.id));

      selectedTabs.forEach(t => {
        addNewBookmark(t.title, t.url, category);
      });

      showToast(`📁 Saved ${selectedTabs.length} tabs to '${category}' bookmarks!`);
      state.selectedTabIds.clear();
      closeModal('modalBatchSaveBookmark');
      renderOpenTabs();
    });
  }

  const btnBatchClose = document.getElementById('btnBatchClose');
  if (btnBatchClose) {
    btnBatchClose.addEventListener('click', () => {
      const ids = Array.from(state.selectedTabIds);
      if (ids.length === 0) return;

      if (state.isChromeExtension) {
        chrome.tabs.remove(ids, () => {
          fetchOpenTabs(() => {
            showToast(`Closed ${ids.length} tabs`);
            state.selectedTabIds.clear();
            renderOpenTabs();
          });
        });
      } else {
        state.openTabs = state.openTabs.filter(t => !state.selectedTabIds.has(t.id));
        showToast(`Closed ${ids.length} tabs`);
        state.selectedTabIds.clear();
        renderOpenTabs();
      }
    });
  }

  // Create Custom Tab Group from Batch Selection
  const btnBatchGroup = document.getElementById('btnBatchGroup');
  if (btnBatchGroup) {
    btnBatchGroup.addEventListener('click', () => {
      const selectedTabs = state.openTabs.filter(t => state.selectedTabIds.has(t.id));
      if (selectedTabs.length === 0) {
        showToast('Please select at least 1 tab to create a group.');
        return;
      }
      const groupName = prompt('Enter a custom group name for the selected tabs:', 'Project Tabs');
      if (!groupName || !groupName.trim()) return;

      const newWindowId = 5000 + Math.floor(Math.random() * 4000);
      const formattedName = `Group: ${groupName.trim()}`;

      selectedTabs.forEach(t => {
        t.windowId = newWindowId;
        t.windowName = formattedName;
      });

      showToast(`📁 Created group "${groupName.trim()}" with ${selectedTabs.length} tabs`);
      state.selectedTabIds.clear();
      renderOpenTabs();
    });
  }

  // Sidebar Tab Search Handler
  const sidebarTabSearch = document.getElementById('sidebarTabSearch');
  if (sidebarTabSearch) {
    sidebarTabSearch.addEventListener('input', (e) => {
      state.sidebarSearchQuery = e.target.value;
      renderOpenTabs();
    });
  }

  // Sort Handlers (Sidebar & Main Header)
  const syncAndSetSort = (sortVal) => {
    state.tabsSort = sortVal;
    const sbSelect = document.getElementById('openTabsSortSelect');
    const mainSelect = document.getElementById('mainOpenTabsSortSelect');
    if (sbSelect) sbSelect.value = sortVal;
    if (mainSelect) mainSelect.value = sortVal;
    renderOpenTabs();
  };

  const openTabsSortSelect = document.getElementById('openTabsSortSelect');
  if (openTabsSortSelect) {
    openTabsSortSelect.addEventListener('change', (e) => syncAndSetSort(e.target.value));
  }

  const mainOpenTabsSortSelect = document.getElementById('mainOpenTabsSortSelect');
  if (mainOpenTabsSortSelect) {
    mainOpenTabsSortSelect.addEventListener('change', (e) => syncAndSetSort(e.target.value));
  }

  const btnBatchDeselect = document.getElementById('btnBatchDeselect');
  if (btnBatchDeselect) {
    btnBatchDeselect.addEventListener('click', () => {
      state.selectedTabIds.clear();
      renderOpenTabs();
    });
  }

  // Toggle Tabs Column / Drawer
  const btnToggleDrawer = document.getElementById('btnToggleDrawer');
  if (btnToggleDrawer) {
    btnToggleDrawer.addEventListener('click', () => {
      state.drawerCollapsed = !state.drawerCollapsed;
      if (elDashBody) {
        elDashBody.classList.toggle('drawer-collapsed', state.drawerCollapsed);
      }
      storageProvider.set({ drawerCollapsed: state.drawerCollapsed });
    });
  }

  // Customizer & Theme Modal
  const btnOpenThemeModal = document.getElementById('btnOpenThemeModal');
  if (btnOpenThemeModal) {
    btnOpenThemeModal.addEventListener('click', () => openModal('modalTheme'));
  }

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

  const gridColsSelect = document.getElementById('gridColsSelect');
  if (gridColsSelect) {
    gridColsSelect.value = state.gridCols;
    gridColsSelect.addEventListener('change', (e) => {
      state.gridCols = e.target.value;
      if (elBookmarksGrid) elBookmarksGrid.className = `bookmarks-grid ${state.gridCols}`;
      storageProvider.set({ gridCols: state.gridCols });
    });
  }

  const clockFormatSelect = document.getElementById('clockFormatSelect');
  if (clockFormatSelect) {
    clockFormatSelect.value = state.clockFormat;
    clockFormatSelect.addEventListener('change', (e) => {
      state.clockFormat = e.target.value;
      storageProvider.set({ clockFormat: state.clockFormat });
      updateClock();
    });
  }

  const btnInstallGuide = document.getElementById('btnInstallGuide');
  if (btnInstallGuide) {
    btnInstallGuide.addEventListener('click', () => openModal('modalInstallGuide'));
  }

  // Workspace Saved Sessions and Open Tabs Switchers and Action Listeners
  const sessionsViewSwitcher = document.getElementById('sessionsViewSwitcher');
  if (sessionsViewSwitcher) {
    sessionsViewSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('.segmented-btn');
      if (!btn) return;
      const view = btn.getAttribute('data-session-view');
      if (view) {
        state.sessionsViewMode = view;
        storageProvider.set({ sessionsViewMode: view });
        renderSavedSessionsList();
      }
    });
  }

  const sessionsSearchInput = document.getElementById('sessionsFilterInput') || document.getElementById('sessionsSearchInput');
  if (sessionsSearchInput) {
    sessionsSearchInput.addEventListener('input', (e) => {
      state.sessionsSearchQuery = e.target.value;
      renderSavedSessionsList();
    });
  }

  const openTabsViewSwitcher = document.getElementById('openTabsViewSwitcher');
  if (openTabsViewSwitcher) {
    openTabsViewSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('.segmented-btn');
      if (!btn) return;
      const view = btn.getAttribute('data-tab-view');
      if (view) {
        state.openTabsViewMode = view;
        storageProvider.set({ openTabsViewMode: view });
        renderOpenTabs();
      }
    });
  }

  const openTabsSearchInput = document.getElementById('openTabsSearchInput');
  if (openTabsSearchInput) {
    openTabsSearchInput.addEventListener('input', (e) => {
      state.openTabsSearchQuery = e.target.value;
      renderOpenTabs();
    });
  }

  const openTabsSortSelector = document.getElementById('mainOpenTabsSortSelect') || document.getElementById('openTabsSortSelector');
  if (openTabsSortSelector) {
    openTabsSortSelector.addEventListener('change', (e) => {
      state.tabsSort = e.target.value;
      renderOpenTabs();
    });
  }

  const windowFilterSelect = document.getElementById('windowFilterSelect');
  if (windowFilterSelect) {
    windowFilterSelect.addEventListener('change', (e) => {
      state.selectedWindowFilter = e.target.value;
      renderOpenTabs();
    });
  }

  // Save Session Modal Triggers
  ['btnHeaderSaveSession', 'btnQuickSaveCurrentTabs', 'btnEmptySaveSession', 'btnEmptyOpenTabsSaveSession'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener('click', () => {
        const countEl = document.getElementById('sessionTabCountText');
        if (countEl) countEl.textContent = state.openTabs.length;
        openModal('modalSaveSession');
      });
    }
  });

  // Batch Action Bar Direct Buttons
  const btnBatchSaveToFolder = document.getElementById('btnBatchSaveToFolder');
  if (btnBatchSaveToFolder) {
    btnBatchSaveToFolder.addEventListener('click', () => {
      openBatchSaveToFolderModal();
    });
  }

  const btnBatchBookmark = document.getElementById('btnBatchBookmark');
  if (btnBatchBookmark) {
    btnBatchBookmark.addEventListener('click', () => {
      const selectedTabs = state.openTabs.filter(t => state.selectedTabIds.has(t.id));
      if (selectedTabs.length === 0) {
        showToast('Please select tabs first');
        return;
      }
      const countEl = document.getElementById('batchSaveCountText');
      if (countEl) countEl.textContent = state.selectedTabIds.size;
      openModal('modalBatchSaveBookmark');
    });
  }

  const btnBatchSessionDirect = document.getElementById('btnBatchSession');
  if (btnBatchSessionDirect) {
    btnBatchSessionDirect.addEventListener('click', () => {
      const selectedTabs = state.openTabs.filter(t => state.selectedTabIds.has(t.id));
      if (selectedTabs.length === 0) {
        showToast('Please select tabs first');
        return;
      }
      const sessName = prompt('Enter a name for this new session workspace:', `Workspace (${selectedTabs.length} tabs)`);
      if (sessName && sessName.trim()) {
        const newSession = {
          id: 'session-' + Date.now(),
          name: sessName.trim(),
          createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
          tabs: selectedTabs.map(t => ({ title: t.title, url: t.url }))
        };
        state.savedSessions.unshift(newSession);
        storageProvider.set({ savedSessions: state.savedSessions }, () => {
          showToast(`⚡ Saved ${selectedTabs.length} tabs to session "${sessName.trim()}"`);
          state.selectedTabIds.clear();
          renderOpenTabs();
          renderSavedSessionsList();
        });
      }
    });
  }

  const btnBatchClearSelection = document.getElementById('btnBatchClearSelection');
  if (btnBatchClearSelection) {
    btnBatchClearSelection.addEventListener('click', () => {
      state.selectedTabIds.clear();
      renderOpenTabs();
    });
  }

  // Setup Bookmark Import Handlers
  setupImportModalHandlers();
  setupMacOSHandlers();
  setupWindowResizeHandlers();
  if (typeof setupAIEventListeners === 'function') {
    setupAIEventListeners();
  }

  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-modal');
      if (modalId) closeModal(modalId);
    });
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay.id);
      }
    });
  });
}

// macOS Desktop UI Handlers
function setupMacOSHandlers() {
  // 1. Traffic Light Window Controls - Main Bookmarks Finder Window
  const btnClose = document.getElementById('btnTrafficClose');
  if (btnClose) {
    btnClose.addEventListener('click', () => {
      const win = document.getElementById('macosFinderWindow');
      if (win) {
        win.classList.toggle('window-closed');
        showToast(win.classList.contains('window-closed') ? 'Main Finder window closed (Click Dock to restore)' : 'Finder window restored');
      }
    });
  }

  const btnMinimize = document.getElementById('btnTrafficMinimize');
  if (btnMinimize) {
    btnMinimize.addEventListener('click', () => {
      const win = document.getElementById('macosFinderWindow');
      if (win) {
        win.classList.toggle('window-minimized');
        showToast(win.classList.contains('window-minimized') ? 'Finder window minimized' : 'Finder window restored');
      }
    });
  }

  const btnZoom = document.getElementById('btnTrafficZoom');
  if (btnZoom) {
    btnZoom.addEventListener('click', () => {
      const win = document.getElementById('macosFinderWindow');
      if (win) {
        win.classList.toggle('window-maximized');
        const isMax = win.classList.contains('window-maximized');
        showToast(isMax ? 'Finder expanded to full canvas' : 'Finder restored to standard window');
      }
    });
  }

  // 2. Traffic Light Window Controls - Open Tabs Finder Window
  const btnOpenTabsClose = document.getElementById('btnOpenTabsTrafficClose');
  if (btnOpenTabsClose) {
    btnOpenTabsClose.addEventListener('click', () => {
      const win = document.getElementById('macosOpenTabsWindow');
      if (win) {
        win.classList.add('window-closed');
        showToast('Open Tabs window closed (Click Dock or sidebar to reopen)');
      }
    });
  }

  const btnOpenTabsMin = document.getElementById('btnOpenTabsTrafficMinimize');
  if (btnOpenTabsMin) {
    btnOpenTabsMin.addEventListener('click', () => {
      const win = document.getElementById('macosOpenTabsWindow');
      if (win) {
        win.classList.toggle('window-minimized');
        showToast(win.classList.contains('window-minimized') ? 'Open Tabs window minimized' : 'Open Tabs window restored');
      }
    });
  }

  const btnOpenTabsZoom = document.getElementById('btnOpenTabsTrafficZoom');
  if (btnOpenTabsZoom) {
    btnOpenTabsZoom.addEventListener('click', () => {
      const win = document.getElementById('macosOpenTabsWindow');
      if (win) {
        win.classList.toggle('window-maximized');
        const isMax = win.classList.contains('window-maximized');
        showToast(isMax ? 'Open Tabs expanded to full width' : 'Open Tabs restored to standard window');
      }
    });
  }

  // 3. Open Tabs Window Dedicated Tools & Search
  const sidebarSearchInput = document.getElementById('sidebarSearchInput');
  if (sidebarSearchInput) {
    sidebarSearchInput.addEventListener('input', (e) => {
      state.sidebarSearchQuery = e.target.value;
      renderOpenTabs();
    });
  }

  const btnAddSimulatedTab = document.getElementById('btnAddSimulatedTab');
  if (btnAddSimulatedTab) {
    btnAddSimulatedTab.addEventListener('click', () => {
      const url = prompt('Enter a URL or query to open a new tab:', 'https://news.ycombinator.com');
      if (!url) return;
      let finalUrl = url.trim();
      if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
        finalUrl = 'https://' + finalUrl;
      }
      const title = extractDomain(finalUrl).replace('www.', '') || 'New Tab';
      const newTab = {
        id: 9000 + Math.floor(Math.random() * 9000),
        title: title,
        url: finalUrl,
        favIconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(finalUrl)}&sz=64`,
        active: false,
        windowId: 1001,
        windowName: 'Window #1'
      };
      state.openTabs.push(newTab);
      renderOpenTabs();
      showToast(`🌐 Added new tab: ${title}`);
    });
  }

  const btnAiGroupTabs = document.getElementById('btnAiGroupTabs');
  if (btnAiGroupTabs) {
    btnAiGroupTabs.addEventListener('click', () => {
      showToast('✨ AI Smart Grouping tabs by domain & topic...');
      setTimeout(() => {
        state.openTabs.forEach(t => {
          const domain = extractDomain(t.url).toLowerCase();
          if (domain.includes('google') || domain.includes('github') || domain.includes('stackoverflow') || domain.includes('dev')) {
            t.windowId = 3001;
            t.windowName = 'Group: Development & Code';
          } else if (domain.includes('figma') || domain.includes('dribbble') || domain.includes('unsplash')) {
            t.windowId = 3002;
            t.windowName = 'Group: Design & UI';
          } else if (domain.includes('youtube') || domain.includes('reddit') || domain.includes('twitter') || domain.includes('x.com')) {
            t.windowId = 3003;
            t.windowName = 'Group: Media & Social';
          } else {
            t.windowId = 3004;
            t.windowName = 'Group: Productivity & Tools';
          }
        });
        state.tabsSort = 'window';
        const sortSelect = document.getElementById('openTabsSortSelect');
        if (sortSelect) sortSelect.value = 'window';
        renderOpenTabs();
        showToast('✨ Grouped tabs into smart workspaces!');
      }, 400);
    });
  }

  const btnCloseDuplicates = document.getElementById('btnCloseDuplicates');
  if (btnCloseDuplicates) {
    btnCloseDuplicates.addEventListener('click', () => {
      const seen = new Set();
      const initialCount = state.openTabs.length;
      state.openTabs = state.openTabs.filter(t => {
        const key = (t.url || '').toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      const removed = initialCount - state.openTabs.length;
      renderOpenTabs();
      showToast(removed > 0 ? `🧹 Removed ${removed} duplicate tab${removed === 1 ? '' : 's'}` : 'No duplicate tabs found');
    });
  }

  const btnTileWindowsLayout = document.getElementById('btnTileWindowsLayout');
  if (btnTileWindowsLayout) {
    btnTileWindowsLayout.addEventListener('click', () => {
      const appContainer = document.querySelector('.dash-app');
      const openTabsWin = document.getElementById('macosOpenTabsWindow');
      const finderWin = document.getElementById('macosFinderWindow');
      if (appContainer) {
        appContainer.classList.toggle('tiled-layout');
        const isTiled = appContainer.classList.contains('tiled-layout');
        if (isTiled && openTabsWin) {
          openTabsWin.classList.remove('window-closed', 'hidden');
        }
        if (isTiled && finderWin) {
          finderWin.classList.remove('window-closed');
        }
        showToast(isTiled ? '🪟 Side-by-Side Tiled Windows Mode active' : 'Stacked Windows Mode');
      }
    });
  }

  // Navigation Back / Forward Buttons
  let navHistory = ['all'];
  let navIndex = 0;

  const btnNavBack = document.getElementById('btnNavBack');
  const btnNavForward = document.getElementById('btnNavForward');

  if (btnNavBack) {
    btnNavBack.addEventListener('click', () => {
      if (navIndex > 0) {
        navIndex--;
        const cat = navHistory[navIndex];
        switchCategoryByName(cat, cat.toUpperCase());
      } else {
        showToast('At start of navigation history');
      }
    });
  }

  if (btnNavForward) {
    btnNavForward.addEventListener('click', () => {
      if (navIndex < navHistory.length - 1) {
        navIndex++;
        const cat = navHistory[navIndex];
        switchCategoryByName(cat, cat.toUpperCase());
      } else {
        showToast('At end of navigation history');
      }
    });
  }

  // 4. Menubar Item Actions
  const mapMenuAction = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };

  mapMenuAction('menuAbout', () => showToast(' ZenSpace macOS Desktop New Tab v2.5'));
  mapMenuAction('menuPreferences', () => openModal('modalTheme'));
  mapMenuAction('menuTheme', () => openModal('modalTheme'));
  mapMenuAction('statusThemeTrigger', () => openModal('modalTheme'));
  mapMenuAction('dockItemTheme', () => openModal('modalTheme'));
  mapMenuAction('dockItemSettings', () => openModal('modalTheme'));

  mapMenuAction('menuReload', () => location.reload());
  mapMenuAction('menuHide', () => {
    const win = document.getElementById('macosFinderWindow');
    if (win) {
      win.classList.toggle('window-closed');
    }
  });

  mapMenuAction('menuInstallExt', () => openModal('modalInstallGuide'));
  mapMenuAction('menuGuide', () => openModal('modalInstallGuide'));
  mapMenuAction('btnInstallGuide', () => openModal('modalInstallGuide'));
  mapMenuAction('menuShortcuts', () => {
    showToast('Shortcuts: ⌘K Spotlight, ⇧⌘S Quick Stash, ⌘B Toggle Tabs, ⌘N Add Bookmark, ⌘S Save Session, ⌘1-4 Views');
  });

  // Quick Stash Workspace Triggers
  const handleQuickStashClick = (e) => {
    const targetBtn = e ? e.currentTarget : document.getElementById('btnMenubarQuickStash');
    quickStashWorkspace({ sourceElement: targetBtn });
  };
  mapMenuAction('btnMenubarQuickStash', handleQuickStashClick);
  mapMenuAction('menuQuickStash', handleQuickStashClick);
  mapMenuAction('btnOpenTabsQuickStash', handleQuickStashClick);

  mapMenuAction('menuNewBookmark', () => openModal('modalAddBookmark'));
  mapMenuAction('btnAddBookmark', () => openModal('modalAddBookmark'));
  mapMenuAction('menuBatchSaveToFolder', () => openBatchSaveToFolderModal());

  mapMenuAction('menuNewSession', () => openModal('modalSaveSession'));
  mapMenuAction('btnOpenTabsSaveSession', () => openModal('modalSaveSession'));
  mapMenuAction('btnQuickSaveOpenTabsSession', () => openModal('modalSaveSession'));
  mapMenuAction('btnQuickSaveOpenTabsSession2', () => openModal('modalSaveSession'));

  mapMenuAction('menuImport', () => openModal('modalImportBookmarks'));
  mapMenuAction('btnImportBookmarks', () => openModal('modalImportBookmarks'));

  mapMenuAction('menuExport', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.bookmarks, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", "zenspace-bookmarks.json");
    dlAnchor.click();
    showToast('Exported bookmarks as JSON');
  });

  mapMenuAction('menuSelectAllTabs', () => {
    state.openTabs.forEach(t => state.selectedTabIds.add(t.id));
    renderOpenTabs();
    showToast(`Selected all ${state.openTabs.length} tabs`);
  });

  mapMenuAction('menuClearSelection', () => {
    state.selectedTabIds.clear();
    renderOpenTabs();
  });

  mapMenuAction('menuClearSearch', () => {
    if (elSearchInput) elSearchInput.value = '';
    state.searchQuery = '';
    renderBookmarks();
    renderOpenTabs();
  });

  // Layout View Switchers
  const applyLayoutView = (viewMode) => {
    state.layoutView = viewMode;
    storageProvider.set({ layoutView: viewMode });
    document.querySelectorAll('#layoutViewBar .segmented-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-view') === viewMode);
    });
    if (elBookmarksGrid) {
      const viewClass = `view-${viewMode}`;
      const sizeClass = `size-${state.iconSize || 'medium'}`;
      if (viewMode === 'rectangle') {
        elBookmarksGrid.className = `bookmarks-grid ${state.gridCols} ${viewClass} ${sizeClass}`;
      } else {
        elBookmarksGrid.className = `bookmarks-grid ${viewClass} ${sizeClass}`;
      }
    }
    showToast(`Layout switched to ${viewMode}`);
  };

  // Icon / Bookmark Sizing
  const applyIconSize = (size) => {
    state.iconSize = size;
    let targetSize = 100;
    if (size === 'small') targetSize = 75;
    else if (size === 'large') targetSize = 130;
    state.bookmarkSize = targetSize;

    const slider = document.getElementById('bookmarkSizeSlider');
    if (slider) slider.value = targetSize;

    const scale = (targetSize / 100).toFixed(2);
    document.documentElement.style.setProperty('--bm-scale', scale);
    if (elBookmarksGrid) {
      elBookmarksGrid.style.setProperty('--bm-scale', scale);
      const viewClass = `view-${state.layoutView || 'rectangle'}`;
      const sizeClass = `size-${size}`;
      if (state.layoutView === 'rectangle') {
        elBookmarksGrid.className = `bookmarks-grid ${state.gridCols} ${viewClass} ${sizeClass}`;
      } else {
        elBookmarksGrid.className = `bookmarks-grid ${viewClass} ${sizeClass}`;
      }
    }

    const select = document.getElementById('iconSizeSelect');
    if (select && select.value !== size) {
      select.value = size;
    }

    storageProvider.set({ iconSize: size, bookmarkSize: targetSize });
    showToast(`Icon size set to ${size.charAt(0).toUpperCase() + size.slice(1)}`);
  };

  const iconSizeSelect = document.getElementById('iconSizeSelect');
  if (iconSizeSelect) {
    iconSizeSelect.value = state.iconSize || 'medium';
    iconSizeSelect.addEventListener('change', (e) => {
      applyIconSize(e.target.value);
    });
  }

  // Continuous Bookmark / Icon Size Range Slider with Debounced Layout Recalculation
  let bookmarkScaleRaf = null;
  let bookmarkScaleDebounceTimer = null;

  const applyBookmarkScaleLive = (val, isFinalChange = false) => {
    state.bookmarkSize = val;
    const scale = (val / 100).toFixed(2);

    // Fast GPU/compositor CSS variable update via requestAnimationFrame for smooth 60fps scaling
    if (bookmarkScaleRaf) cancelAnimationFrame(bookmarkScaleRaf);
    bookmarkScaleRaf = requestAnimationFrame(() => {
      document.documentElement.style.setProperty('--bm-scale', scale);
      if (elBookmarksGrid) {
        elBookmarksGrid.style.setProperty('--bm-scale', scale);
      }
    });

    // Debounced layout classification and storage synchronization
    const performLayoutRecalc = () => {
      let closestSize = 'medium';
      if (val <= 80) closestSize = 'small';
      else if (val >= 120) closestSize = 'large';

      state.iconSize = closestSize;
      const select = document.getElementById('iconSizeSelect');
      if (select && select.value !== closestSize) {
        select.value = closestSize;
      }

      if (elBookmarksGrid) {
        const viewClass = `view-${state.layoutView || 'rectangle'}`;
        const sizeClass = `size-${closestSize}`;
        if (state.layoutView === 'rectangle') {
          elBookmarksGrid.className = `bookmarks-grid ${state.gridCols} ${viewClass} ${sizeClass}`;
        } else {
          elBookmarksGrid.className = `bookmarks-grid ${viewClass} ${sizeClass}`;
        }
      }

      storageProvider.set({ bookmarkSize: val, iconSize: closestSize });
    };

    if (bookmarkScaleDebounceTimer) clearTimeout(bookmarkScaleDebounceTimer);
    if (isFinalChange) {
      performLayoutRecalc();
    } else {
      bookmarkScaleDebounceTimer = setTimeout(performLayoutRecalc, 160);
    }
  };

  const bookmarkSizeSlider = document.getElementById('bookmarkSizeSlider');
  if (bookmarkSizeSlider) {
    bookmarkSizeSlider.value = state.bookmarkSize || 100;
    bookmarkSizeSlider.addEventListener('input', (e) => {
      applyBookmarkScaleLive(Number(e.target.value), false);
    });
    bookmarkSizeSlider.addEventListener('change', (e) => {
      applyBookmarkScaleLive(Number(e.target.value), true);
    });
  }

  mapMenuAction('menuViewGrid', () => applyLayoutView('rectangle'));
  mapMenuAction('menuViewSquare', () => applyLayoutView('square'));
  mapMenuAction('menuViewList', () => applyLayoutView('list'));
  mapMenuAction('menuViewSimple', () => applyLayoutView('simple'));

  document.querySelectorAll('#layoutViewBar .segmented-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-view');
      if (v) applyLayoutView(v);
    });
  });

  // Sidebar Drawer Toggles
  const toggleTabsDrawer = () => {
    const drawer = document.getElementById('tabsDrawer');
    if (drawer) {
      drawer.classList.toggle('drawer-collapsed');
    }
  };
  mapMenuAction('menuToggleSidebar', toggleTabsDrawer);
  mapMenuAction('statusSidebarTrigger', toggleTabsDrawer);
  mapMenuAction('btnToggleDrawerClose', toggleTabsDrawer);

  // Spotlight Command Palette triggers
  mapMenuAction('statusSearchTrigger', () => toggleSpotlight());
  mapMenuAction('menuSpotlightEdit', () => openSpotlight());
  mapMenuAction('menuSpotlightHelp', () => openSpotlight());

  // Category switches
  const switchCategoryByName = (cat, label) => {
    state.activeCategory = cat;
    if (!navHistory.includes(cat)) {
      navHistory.push(cat);
      navIndex = navHistory.length - 1;
    }
    if (state.dashView !== 'bookmarks') {
      switchMainDashView('bookmarks');
    }
    document.querySelectorAll('.sidebar-nav-item').forEach(item => {
      item.classList.toggle('active', item.getAttribute('data-category') === cat);
    });
    document.querySelectorAll('.category-pill').forEach(pill => {
      pill.classList.toggle('active', pill.getAttribute('data-category') === cat);
    });
    const titleEl = document.getElementById('windowTitleText');
    if (titleEl) titleEl.textContent = label;
    renderBookmarks();
  };

  mapMenuAction('menuCatAll', () => switchCategoryByName('all', 'All Bookmarks'));
  mapMenuAction('menuCatWork', () => switchCategoryByName('work', 'Work Bookmarks'));
  mapMenuAction('menuCatDocs', () => switchCategoryByName('docs', 'Docs & Learning'));
  mapMenuAction('menuCatTools', () => switchCategoryByName('tools', 'Tools'));
  mapMenuAction('menuCatDev', () => switchCategoryByName('dev', 'Dev & Code'));
  mapMenuAction('menuCatPersonal', () => switchCategoryByName('personal', 'Personal'));

  // Finder Sidebar Favorites Clicks
  document.querySelectorAll('#sidebarFavoritesList .sidebar-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const cat = item.getAttribute('data-category');
      if (!cat) return;
      const text = item.querySelector('span:first-of-type') ? item.querySelector('span:first-of-type').textContent : 'Bookmarks';
      switchCategoryByName(cat, text);
    });

    // Drag-and-drop to save tab into bookmark category
    item.addEventListener('dragover', (e) => {
      // Allow drop if the dragged data is a tab
      if (e.dataTransfer.types.includes('application/json')) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        item.classList.add('tab-drop-zone');
      }
    });

    item.addEventListener('dragleave', () => {
      item.classList.remove('tab-drop-zone');
    });

    item.addEventListener('drop', (e) => {
      e.preventDefault();
      item.classList.remove('tab-drop-zone');
      
      try {
        const dataStr = e.dataTransfer.getData('application/json');
        if (!dataStr) return;
        const data = JSON.parse(dataStr);
        if (data.type === 'tab') {
          const targetCategory = item.getAttribute('data-category');
          if (!targetCategory) return;
          
          const cat = targetCategory === 'all' ? 'work' : targetCategory; // Default to 'work' if dropped on "All"
          
          const newBm = {
            id: 'bm-' + Date.now(),
            title: data.title || 'Saved Tab',
            url: data.url,
            category: cat,
            domain: extractDomain(data.url)
          };
          
          state.bookmarks.push(newBm);
          storageProvider.set({ bookmarks: state.bookmarks });
          
          // Optionally notify user
          if (typeof showToast === 'function') showToast(`Saved tab "${data.title}" to ${cat}`, 'success');
          
          // Re-render
          renderBookmarks();
        }
      } catch (err) {
        console.error("Drop error", err);
      }
    });
  });

  // Color Tag Filtering
  document.querySelectorAll('.tag-filter-item').forEach(item => {
    item.addEventListener('click', () => {
      const tag = item.getAttribute('data-tag');
      document.querySelectorAll('.tag-filter-item').forEach(t => t.classList.remove('active'));
      item.classList.add('active');
      const tagMap = { red: 'personal', orange: 'dev', green: 'docs', purple: 'tools', blue: 'work' };
      if (tagMap[tag]) {
        switchCategoryByName(tagMap[tag], `Tag: ${tag.toUpperCase()}`);
      }
    });
  });

  document.querySelectorAll('.dash-view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-dash-view');
      if (v) switchMainDashView(v);
    });
  });

  const sidebarNavOpenTabs = document.getElementById('sidebarNavOpenTabs');
  if (sidebarNavOpenTabs) {
    sidebarNavOpenTabs.addEventListener('click', (e) => {
      e.preventDefault();
      switchMainDashView('opentabs');
    });
  }

  const sidebarNavSessions = document.getElementById('sidebarNavSessions');
  if (sidebarNavSessions) {
    sidebarNavSessions.addEventListener('click', (e) => {
      e.preventDefault();
      switchMainDashView('sessions');
    });
  }

  mapMenuAction('menuOpenTabsView', () => switchMainDashView('opentabs'));
  mapMenuAction('sidebarNavOpenTabs', () => switchMainDashView('opentabs'));
  mapMenuAction('dockItemBrowser', () => switchMainDashView('opentabs'));

  mapMenuAction('menuSessionsView', () => switchMainDashView('sessions'));
  mapMenuAction('sidebarNavSessions', () => switchMainDashView('sessions'));
  mapMenuAction('dockItemSessions', () => switchMainDashView('sessions'));
  mapMenuAction('dockItemBookmarks', () => switchMainDashView('bookmarks'));

  // Sidebar Tool links
  mapMenuAction('sidebarToolHistory', () => {
    if (state.isChromeExtension && typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: 'chrome://history' });
    } else {
      showToast('Chrome History is available when installed as an extension');
    }
  });

  mapMenuAction('sidebarToolBookmarks', () => {
    if (state.isChromeExtension && typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: 'chrome://bookmarks' });
    } else {
      showToast('Bookmarks Manager is available when installed as an extension');
    }
  });

  mapMenuAction('sidebarToolExtensions', () => {
    if (state.isChromeExtension && typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: 'chrome://extensions' });
    } else {
      showToast('Chrome Extensions page is available when installed as an extension');
    }
  });

  mapMenuAction('sidebarToolDownloads', () => {
    if (state.isChromeExtension && typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: 'chrome://downloads' });
    } else {
      showToast('Downloads manager is available when installed as an extension');
    }
  });

  mapMenuAction('btnHeaderSaveSession', () => {
    openModal('modalSaveSession');
  });

  // Quick Monterey/Sonoma App Strip
  mapMenuAction('btnQuickAIStudio', () => window.open('https://aistudio.google.com', '_blank'));
  mapMenuAction('btnQuickGitHub', () => window.open('https://github.com', '_blank'));
  mapMenuAction('btnQuickFigma', () => window.open('https://figma.com', '_blank'));
  mapMenuAction('btnQuickDocs', () => window.open('https://developer.mozilla.org', '_blank'));
  mapMenuAction('dockItemHistory', () => {
    if (state.isChromeExtension && typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: 'chrome://history' });
    } else {
      showToast('Chrome History is available when installed as extension');
    }
  });

  // AI Buttons
  const handleAI = () => {
    showToast('✨ AI Smart Organization activated');
  };
  mapMenuAction('btnAiOrganizeModal', handleAI);
  mapMenuAction('menuAIOrganize', handleAI);
  mapMenuAction('dockItemAI', handleAI);

  // Tools in sidebar
  mapMenuAction('sidebarToolHistory', () => {
    if (state.isChromeExtension && chrome.tabs) chrome.tabs.create({ url: 'chrome://history' });
    else showToast('History accessible in extension mode');
  });
  mapMenuAction('sidebarToolBookmarks', () => {
    if (state.isChromeExtension && chrome.tabs) chrome.tabs.create({ url: 'chrome://bookmarks' });
    else showToast('Bookmark manager accessible in extension mode');
  });
  mapMenuAction('sidebarToolExtensions', () => {
    if (state.isChromeExtension && chrome.tabs) chrome.tabs.create({ url: 'chrome://extensions' });
    else showToast('Extensions manager accessible in extension mode');
  });
  mapMenuAction('sidebarToolDownloads', () => {
    if (state.isChromeExtension && chrome.tabs) chrome.tabs.create({ url: 'chrome://downloads' });
    else showToast('Downloads accessible in extension mode');
  });

  // Quick Shortcuts buttons
  mapMenuAction('btnDockHistory', () => {
    if (state.isChromeExtension && chrome.tabs) chrome.tabs.create({ url: 'chrome://history' });
    else showToast('Chrome History available in extension mode');
  });
  mapMenuAction('btnDockExtensions', () => {
    if (state.isChromeExtension && chrome.tabs) chrome.tabs.create({ url: 'chrome://extensions' });
    else showToast('Chrome Extensions available in extension mode');
  });
  mapMenuAction('btnDockDownloads', () => {
    if (state.isChromeExtension && chrome.tabs) chrome.tabs.create({ url: 'chrome://downloads' });
    else showToast('Chrome Downloads available in extension mode');
  });
}

// Window Drag Resizing Engine for Dual Workspace Windows
function setupWindowResizeHandlers() {
  const workspace = document.getElementById('macosDesktopWorkspace');
  const finderWin = document.getElementById('macosFinderWindow');
  const openTabsWin = document.getElementById('macosOpenTabsWindow');
  const handleFinder = document.getElementById('resizeHandleFinder');
  const handleOpenTabs = document.getElementById('resizeHandleOpenTabs');

  function initResize(handle, targetWin, isFinder) {
    if (!handle || !targetWin) return;

    handle.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startY = e.clientY;
      const startWidth = targetWin.offsetWidth;
      const startHeight = targetWin.offsetHeight;

      targetWin.classList.add('is-resizing');
      document.body.style.cursor = 'nwse-resize';
      document.body.style.userSelect = 'none';

      function onMouseMove(moveEvent) {
        const deltaX = moveEvent.clientX - startX;
        const deltaY = moveEvent.clientY - startY;

        const newWidth = Math.max(340, startWidth + deltaX);
        const newHeight = Math.max(320, startHeight + deltaY);

        targetWin.style.minHeight = `${newHeight}px`;

        if (workspace && window.innerWidth > 1100) {
          if (isFinder) {
            workspace.style.gridTemplateColumns = `${newWidth}px minmax(340px, 1fr)`;
          } else {
            workspace.style.gridTemplateColumns = `minmax(420px, 1fr) ${newWidth}px`;
          }
        } else {
          targetWin.style.width = `${newWidth}px`;
        }
      }

      function onMouseUp() {
        targetWin.classList.remove('is-resizing');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      }

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });
  }

  initResize(handleFinder, finderWin, true);
  initResize(handleOpenTabs, openTabsWin, false);
}

// ==========================================
// WALLPAPERS, APPEARANCE & THEMES ENGINE
// ==========================================

const WALLPAPER_PRESETS = [
  { id: 'sequoia-sunrise', name: 'Sequoia Sunrise', type: 'dynamic' },
  { id: 'sequoia-cosmic', name: 'Sequoia Cosmic', type: 'dynamic' },
  { id: 'sonoma-horizon', name: 'Sonoma Horizon', type: 'dynamic' },
  { id: 'sonoma-twilight', name: 'Sonoma Twilight', type: 'dynamic' },
  { id: 'ventura-bloom', name: 'Ventura Bloom', type: 'dynamic' },
  { id: 'monterey-flow', name: 'Monterey Flow', type: 'dynamic' },
  { id: 'bigsur-peak', name: 'Big Sur Peak', type: 'dynamic' },
  { id: 'solar-mesh', name: 'Solar Chromatic', type: 'dynamic' },
  { id: 'solid-spacegray', name: 'Space Gray', type: 'solid' },
  { id: 'solid-obsidian', name: 'Pure Obsidian', type: 'solid' },
  { id: 'solid-graphite', name: 'Studio Graphite', type: 'solid' },
  { id: 'solid-birch', name: 'Silver Birch', type: 'solid' },
  { id: 'solid-midnight', name: 'Midnight Navy', type: 'solid' },
  { id: 'solid-forest', name: 'Forest Slate', type: 'solid' },
  { id: 'solid-terracotta', name: 'Warm Sandstone', type: 'solid' },
  { id: 'solid-nordic', name: 'Nordic Frost', type: 'solid' }
];

let wallpaperCycleTimerId = null;

// Set Glassmorphic Theme Palette
function setTheme(themeName) {
  state.theme = themeName;
  document.documentElement.setAttribute('data-theme', themeName);
  
  document.querySelectorAll('.theme-card[data-theme-val]').forEach(card => {
    card.classList.toggle('selected', card.getAttribute('data-theme-val') === themeName);
  });

  storageProvider.set({ theme: themeName });
  showToast(`✨ System palette set to ${themeName}`);
}

// Set Wallpaper
function setWallpaper(wallpaperName, customData = null) {
  state.wallpaper = wallpaperName;

  if (wallpaperName === 'custom' && customData) {
    if (customData.imageUrl !== undefined) {
      state.customWallpaper = customData.imageUrl;
      state.customSolidColor = '';
    } else if (customData.solidColor !== undefined) {
      state.customSolidColor = customData.solidColor;
      state.customWallpaper = '';
    }
  } else if (wallpaperName !== 'custom') {
    state.customWallpaper = '';
    state.customSolidColor = '';
  }

  applyWallpaperVisuals();

  storageProvider.set({
    wallpaper: state.wallpaper,
    customWallpaper: state.customWallpaper,
    customSolidColor: state.customSolidColor
  });

  const presetObj = WALLPAPER_PRESETS.find(p => p.id === wallpaperName);
  const displayName = presetObj ? presetObj.name : (wallpaperName === 'custom' ? 'Custom Wallpaper' : wallpaperName);
  showToast(`🌄 Wallpaper changed to ${displayName}`);
}

// Apply Wallpaper Visuals to DOM & Previews
function applyWallpaperVisuals() {
  document.body.setAttribute('data-wallpaper', state.wallpaper || 'sequoia-sunrise');

  const wallpaperLayer = document.getElementById('wallpaperLayer');
  const miniPreview = document.getElementById('miniDesktopPreview');

  if (state.wallpaper === 'custom') {
    if (state.customWallpaper) {
      if (wallpaperLayer) {
        wallpaperLayer.style.backgroundImage = `url("${state.customWallpaper}")`;
        wallpaperLayer.style.backgroundSize = 'cover';
        wallpaperLayer.style.backgroundPosition = 'center';
        wallpaperLayer.style.backgroundColor = 'transparent';
      }
      if (miniPreview) {
        miniPreview.style.backgroundImage = `url("${state.customWallpaper}")`;
        miniPreview.style.backgroundSize = 'cover';
        miniPreview.style.backgroundPosition = 'center';
      }
    } else if (state.customSolidColor) {
      if (wallpaperLayer) {
        wallpaperLayer.style.backgroundImage = 'none';
        wallpaperLayer.style.backgroundColor = state.customSolidColor;
      }
      if (miniPreview) {
        miniPreview.style.backgroundImage = 'none';
        miniPreview.style.backgroundColor = state.customSolidColor;
      }
    }
  } else {
    if (wallpaperLayer) {
      wallpaperLayer.style.backgroundImage = '';
      wallpaperLayer.style.backgroundColor = '';
    }
    if (miniPreview) {
      miniPreview.style.backgroundImage = '';
      miniPreview.style.backgroundColor = '';
    }
  }

  // Update selected state in wallpaper cards
  document.querySelectorAll('.wallpaper-card[data-wallpaper-val]').forEach(card => {
    const val = card.getAttribute('data-wallpaper-val');
    card.classList.toggle('selected', val === state.wallpaper);
  });

  // Update theme cards selected state
  document.querySelectorAll('.theme-card[data-theme-val]').forEach(card => {
    const val = card.getAttribute('data-theme-val');
    card.classList.toggle('selected', val === state.theme);
  });
}

// Apply Dim & Blur properties
function applyWallpaperDimAndBlur() {
  document.documentElement.style.setProperty('--wallpaper-dim', (state.wallpaperDim / 100).toString());
  document.documentElement.style.setProperty('--wallpaper-blur', `${state.wallpaperBlur}px`);

  const labelDim = document.getElementById('labelWallpaperDim');
  if (labelDim) labelDim.textContent = `${state.wallpaperDim}%`;
  const sliderDim = document.getElementById('sliderWallpaperDim');
  if (sliderDim) sliderDim.value = state.wallpaperDim;

  const labelBlur = document.getElementById('labelWallpaperBlur');
  if (labelBlur) labelBlur.textContent = `${state.wallpaperBlur}px`;
  const sliderBlur = document.getElementById('sliderWallpaperBlur');
  if (sliderBlur) sliderBlur.value = state.wallpaperBlur;

  const wallpaperLayer = document.getElementById('wallpaperLayer');
  if (wallpaperLayer) {
    wallpaperLayer.style.filter = state.wallpaperBlur > 0 ? `blur(${state.wallpaperBlur}px)` : 'none';
  }
}

// Cycle to Next Wallpaper in Catalog
function cycleNextWallpaper(isAutomatic = false) {
  let currentIndex = WALLPAPER_PRESETS.findIndex(p => p.id === state.wallpaper);
  if (currentIndex === -1) currentIndex = 0;
  
  const nextIndex = (currentIndex + 1) % WALLPAPER_PRESETS.length;
  const nextItem = WALLPAPER_PRESETS[nextIndex];

  state.wallpaper = nextItem.id;
  state.customWallpaper = '';
  state.customSolidColor = '';

  applyWallpaperVisuals();

  storageProvider.set({
    wallpaper: state.wallpaper,
    customWallpaper: '',
    customSolidColor: ''
  });

  showToast(`🌄 ${isAutomatic ? 'Auto-cycled' : 'Switched'} wallpaper to ${nextItem.name}`);
}

// Initialize Wallpaper Cycle Timer
function initWallpaperCycleTimer() {
  if (wallpaperCycleTimerId) {
    clearInterval(wallpaperCycleTimerId);
    wallpaperCycleTimerId = null;
  }

  const intervalSelect = document.getElementById('wallpaperCycleIntervalSelect');
  if (intervalSelect) intervalSelect.value = state.wallpaperCycleInterval || 'off';

  if (!state.wallpaperCycleInterval || state.wallpaperCycleInterval === 'off') {
    return;
  }

  if (state.wallpaperCycleInterval === 'startup') {
    // Already loaded
    return;
  }

  const seconds = parseInt(state.wallpaperCycleInterval, 10);
  if (seconds > 0) {
    wallpaperCycleTimerId = setInterval(() => {
      cycleNextWallpaper(true);
    }, seconds * 1000);
  }
}

// Setup Wallpaper & Appearance Center Modal Controls
function setupWallpaperCenter() {
  // 1. Wallpaper Category Tabs
  const tabBtns = document.querySelectorAll('.wallpaper-tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetId = btn.getAttribute('data-tab');
      document.querySelectorAll('.wallpaper-tab-pane').forEach(pane => {
        pane.classList.toggle('hidden', pane.id !== targetId);
      });
    });
  });

  // 2. Wallpaper Card Click
  document.querySelectorAll('.wallpaper-card[data-wallpaper-val]').forEach(card => {
    card.addEventListener('click', () => {
      const val = card.getAttribute('data-wallpaper-val');
      setWallpaper(val);
    });
  });

  // 3. Theme Palette Card Click
  document.querySelectorAll('.theme-card[data-theme-val]').forEach(card => {
    card.addEventListener('click', () => {
      const val = card.getAttribute('data-theme-val');
      setTheme(val);
    });
  });

  // 4. Custom Wallpaper Dropzone & File Input
  const dropzone = document.getElementById('wallpaperDropzone');
  const fileInput = document.getElementById('wallpaperFileInput');
  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--accent-primary)';
    });
    dropzone.addEventListener('dragleave', () => {
      dropzone.style.borderColor = '';
    });
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.style.borderColor = '';
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        processCustomWallpaperFile(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        processCustomWallpaperFile(e.target.files[0]);
      }
    });
  }

  function processCustomWallpaperFile(file) {
    if (!file.type.startsWith('image/')) {
      showToast('⚠️ Please choose an image file (PNG, JPG, WEBP, GIF)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setWallpaper('custom', { imageUrl: dataUrl });
    };
    reader.readAsDataURL(file);
  }

  // 5. Custom URL Input
  const btnApplyUrl = document.getElementById('btnApplyWallpaperUrl');
  const urlInput = document.getElementById('wallpaperUrlInput');
  if (btnApplyUrl && urlInput) {
    btnApplyUrl.addEventListener('click', () => {
      const url = urlInput.value.trim();
      if (!url) {
        showToast('⚠️ Please enter an image URL');
        return;
      }
      setWallpaper('custom', { imageUrl: url });
      urlInput.value = '';
    });
  }

  // 6. Custom Solid Color Picker
  const colorPicker = document.getElementById('wallpaperColorPicker');
  const btnSetColor = document.getElementById('btnApplyCustomColor');
  if (btnSetColor && colorPicker) {
    btnSetColor.addEventListener('click', () => {
      const color = colorPicker.value;
      setWallpaper('custom', { solidColor: color });
    });
  }

  // 7. Reset Wallpaper
  const btnReset = document.getElementById('btnResetWallpaper');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      setWallpaper('sequoia-sunrise');
    });
  }

  // 8. Auto-Cycle Select & Cycle Next Now Button
  const cycleSelect = document.getElementById('wallpaperCycleIntervalSelect');
  if (cycleSelect) {
    cycleSelect.addEventListener('change', () => {
      state.wallpaperCycleInterval = cycleSelect.value;
      storageProvider.set({ wallpaperCycleInterval: state.wallpaperCycleInterval });
      initWallpaperCycleTimer();
      showToast(`Wallpaper auto-cycle set to: ${cycleSelect.options[cycleSelect.selectedIndex].text}`);
    });
  }

  const btnNextNow = document.getElementById('btnNextWallpaperNow');
  if (btnNextNow) {
    btnNextNow.addEventListener('click', () => {
      cycleNextWallpaper(false);
    });
  }

  // 9. Dim & Blur Sliders
  const sliderDim = document.getElementById('sliderWallpaperDim');
  if (sliderDim) {
    sliderDim.addEventListener('input', (e) => {
      state.wallpaperDim = Number(e.target.value);
      applyWallpaperDimAndBlur();
    });
    sliderDim.addEventListener('change', () => {
      storageProvider.set({ wallpaperDim: state.wallpaperDim });
    });
  }

  const sliderBlur = document.getElementById('sliderWallpaperBlur');
  if (sliderBlur) {
    sliderBlur.addEventListener('input', (e) => {
      state.wallpaperBlur = Number(e.target.value);
      applyWallpaperDimAndBlur();
    });
    sliderBlur.addEventListener('change', () => {
      storageProvider.set({ wallpaperBlur: state.wallpaperBlur });
    });
  }
}

// ==========================================
// CONTEXT MENUS (DESKTOP BACKGROUND & ITEMS)
// ==========================================

let activeDesktopContextItem = null;
let activeDesktopContextParentFolderId = null;
let activeDockContextItem = null;

function closeAllContextMenus() {
  document.querySelectorAll('.macos-context-menu').forEach(m => m.classList.remove('open'));
}

function showDesktopContextMenu(x, y) {
  closeAllContextMenus();
  const menu = document.getElementById('desktopContextMenu');
  if (!menu) return;

  // Sync checkmarks for Icon Size and Grid Spacing
  ['Small', 'Medium', 'Large', 'Huge'].forEach(sz => {
    const el = document.getElementById(`checkSize${sz}`);
    if (el) el.textContent = (state.desktopIconSize === sz.toLowerCase()) ? '✓' : '';
    const parent = menu.querySelector(`[data-icon-size="${sz.toLowerCase()}"]`);
    if (parent) parent.classList.toggle('selected', state.desktopIconSize === sz.toLowerCase());
  });

  ['Compact', 'Normal', 'Relaxed'].forEach(sp => {
    const el = document.getElementById(`checkGrid${sp}`);
    if (el) el.textContent = (state.desktopGridSpacing === sp.toLowerCase()) ? '✓' : '';
    const parent = menu.querySelector(`[data-grid-spacing="${sp.toLowerCase()}"]`);
    if (parent) parent.classList.toggle('selected', state.desktopGridSpacing === sp.toLowerCase());
  });

  const menuW = 240;
  const menuH = 260;
  const posX = Math.min(x, window.innerWidth - menuW - 12);
  const posY = Math.min(y, window.innerHeight - menuH - 12);

  menu.style.left = `${posX}px`;
  menu.style.top = `${posY}px`;
  menu.classList.add('open');
}

function showDesktopItemContextMenu(x, y, bm, parentFolderId = null) {
  closeAllContextMenus();
  activeDesktopContextItem = bm;
  activeDesktopContextParentFolderId = parentFolderId;
  const menu = document.getElementById('desktopItemContextMenu');
  if (!menu) return;

  const isFolder = bm && (bm.type === 'folder' || Boolean(bm.children && Array.isArray(bm.children)));
  const isPinnedToDock = Boolean(state.dockItems && state.dockItems.includes(bm.id));
  const isDesktopCategory = bm.category === 'desktop';

  const colorWrap = document.getElementById('ctxFolderColorWrap');
  const colorDivider = document.getElementById('ctxFolderDivider');
  const ctxItemOpenLabel = document.getElementById('ctxItemOpenLabel');
  const ctxItemCopyUrl = document.getElementById('ctxItemCopyUrl');
  const ctxItemChangeIcon = document.getElementById('ctxItemChangeIcon');
  const ctxItemMoveFolder = document.getElementById('ctxItemMoveFolder');
  const ctxItemPinToDockLabel = document.getElementById('ctxItemPinToDockLabel');
  const ctxItemToggleDesktopLabel = document.getElementById('ctxItemToggleDesktopLabel');
  
  if (colorWrap) colorWrap.style.display = isFolder ? 'block' : 'none';
  if (colorDivider) colorDivider.style.display = isFolder ? 'block' : 'none';
  if (ctxItemOpenLabel) ctxItemOpenLabel.textContent = isFolder ? 'Open Folder' : 'Open';
  if (ctxItemCopyUrl) ctxItemCopyUrl.style.display = isFolder ? 'none' : 'flex';
  if (ctxItemChangeIcon) ctxItemChangeIcon.style.display = isFolder ? 'none' : 'flex';
  if (ctxItemMoveFolder) ctxItemMoveFolder.style.display = isFolder ? 'none' : 'flex';
  if (ctxItemPinToDockLabel) ctxItemPinToDockLabel.textContent = isPinnedToDock ? 'Remove from Dock' : 'Keep in Dock';
  if (ctxItemToggleDesktopLabel) ctxItemToggleDesktopLabel.textContent = isDesktopCategory ? 'Remove from Desktop' : 'Add to Desktop';

  if (isFolder) {
    const currentColor = bm.color || 'blue';
    document.querySelectorAll('#ctxFolderColorGrid .folder-color-dot').forEach(dot => {
      dot.classList.toggle('active', dot.getAttribute('data-color') === currentColor);
    });
  }

  const menuW = 220;
  const menuH = isFolder ? 280 : 220;
  const posX = Math.min(x, window.innerWidth - menuW - 12);
  const posY = Math.min(y, window.innerHeight - menuH - 12);

  menu.style.left = `${posX}px`;
  menu.style.top = `${posY}px`;
  menu.classList.add('open');
}

function showDockItemContextMenu(x, y, item) {
  closeAllContextMenus();
  activeDockContextItem = item;
  const menu = document.getElementById('dockItemContextMenu');
  if (!menu) return;

  const isSystem = item.isSystem;
  
  const ctxDockOpen = document.getElementById('ctxDockOpen');
  const ctxDockOpenNewTab = document.getElementById('ctxDockOpenNewTab');
  const ctxDockEdit = document.getElementById('ctxDockEdit');
  
  if (ctxDockOpen) ctxDockOpen.style.display = isSystem ? 'none' : 'flex';
  if (ctxDockOpenNewTab) ctxDockOpenNewTab.style.display = isSystem ? 'none' : 'flex';
  if (ctxDockEdit) ctxDockEdit.style.display = isSystem ? 'none' : 'flex';

  const menuW = 200;
  const menuH = isSystem ? 60 : 180;
  const posX = Math.min(x, window.innerWidth - menuW - 12);
  const posY = Math.max(10, y - menuH - 10);

  menu.style.left = `${posX}px`;
  menu.style.top = `${posY}px`;
  menu.classList.add('open');
}

function setupDesktopContextMenus() {
  closeAllContextMenus();

  // Close context menus on document click, mousedown outside, or keydown Escape
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.macos-context-menu')) {
      closeAllContextMenus();
    }
  });

  document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.macos-context-menu')) {
      closeAllContextMenus();
    }
  });

  window.addEventListener('blur', () => {
    closeAllContextMenus();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllContextMenus();
    }
  });

  // Desktop background contextmenu listener
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.stage-window') || 
        e.target.closest('.modal-overlay') || 
        e.target.closest('.macos-dock-container') || 
        e.target.closest('.macos-top-bar') ||
        e.target.closest('.spotlight-overlay') ||
        e.target.closest('input, textarea, select, button')) {
      return;
    }

    if (e.target.closest('.desktop-icon') || e.target.closest('.bookmark-card') || e.target.closest('.folder-item-card')) {
      return; // Handled by individual item contextmenu handlers
    }

    e.preventDefault();
    showDesktopContextMenu(e.clientX, e.clientY);
  });

  // 1. Desktop Background Menu Actions
  const mapAction = (id, handler) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllContextMenus();
        handler();
      });
    }
  };

  mapAction('ctxNewDesktopFolder', () => {
    const input = document.getElementById('newFolderName');
    if (input) input.value = '';
    openModal('modalNewFolder');
  });

  mapAction('ctxNewDesktopShortcut', () => {
    const catSelect = document.getElementById('bmCategorySelect');
    if (catSelect) catSelect.value = 'desktop';
    openModal('modalBookmark');
  });

  mapAction('ctxCleanUpDesktop', () => cleanUpDesktopByName());
  mapAction('ctxSnapToGrid', () => snapAllIconsToGrid());
  mapAction('ctxNextWallpaper', () => cycleNextWallpaper(false));
  mapAction('ctxChangeWallpaper', () => openModal('modalTheme'));
  mapAction('ctxNewBookmark', () => openModal('modalBookmark'));

  const unhideDockItem = (id) => {
    if (!state.dockHiddenItems) return;
    const idx = state.dockHiddenItems.indexOf(id);
    if (idx !== -1) {
      state.dockHiddenItems.splice(idx, 1);
      storageProvider.set({ dockHiddenItems: state.dockHiddenItems }, () => {
        showToast('Restored to Dock');
        applyDockLayout();
      });
    } else {
      showToast('Item is already in the Dock');
    }
  };

  mapAction('ctxAddDockHistory', () => unhideDockItem('btnDockHistory'));
  mapAction('ctxAddDockExtensions', () => unhideDockItem('btnDockExtensions'));
  mapAction('ctxAddDockDownloads', () => unhideDockItem('btnDockDownloads'));

  mapAction('ctxDockReset', () => {
    state.dockOrder = [];
    state.dockHiddenItems = [];
    storageProvider.set({ dockOrder: [], dockHiddenItems: [] }, () => {
      showToast('Dock Reset to Default Layout');
      renderDock();
    });
  });

  // Icon Size options
  document.querySelectorAll('#desktopContextMenu [data-icon-size]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      closeAllContextMenus();
      const sz = item.getAttribute('data-icon-size');
      setDesktopIconSize(sz);
    });
  });

  // Grid Spacing options
  document.querySelectorAll('#desktopContextMenu [data-grid-spacing]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      closeAllContextMenus();
      const sp = item.getAttribute('data-grid-spacing');
      setDesktopGridSpacing(sp);
    });
  });

  // 2. Desktop Item Context Menu Actions
  document.querySelectorAll('#ctxFolderColorGrid .folder-color-dot').forEach(dot => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!activeDesktopContextItem || activeDesktopContextItem.type !== 'folder') return;
      const color = dot.getAttribute('data-color') || 'blue';
      activeDesktopContextItem.color = color;
      
      const bmIndex = state.bookmarks.findIndex(b => b.id === activeDesktopContextItem.id);
      if (bmIndex !== -1) {
        state.bookmarks[bmIndex].color = color;
      }
      
      storageProvider.set({ bookmarks: state.bookmarks }, () => {
        closeAllContextMenus();
        renderDesktopIcons();
        renderBookmarks();
        if (state.dockItems && state.dockItems.includes(activeDesktopContextItem.id)) {
          renderDock();
        }
        showToast(`Folder color changed to ${FOLDER_COLORS[color]?.name || color}`);
      });
    });
  });

  mapAction('ctxItemOpen', () => {
    if (!activeDesktopContextItem) return;
    if (activeDesktopContextItem.type === 'folder') {
      openFolderViewer(activeDesktopContextItem.id);
    } else if (activeDesktopContextItem.url) {
      window.open(activeDesktopContextItem.url, '_blank');
    }
  });

  mapAction('ctxItemOpenNewTab', () => {
    if (!activeDesktopContextItem) return;
    if (activeDesktopContextItem.type === 'folder') {
      openFolderViewer(activeDesktopContextItem.id);
    } else if (activeDesktopContextItem.url) {
      window.open(activeDesktopContextItem.url, '_blank');
    }
  });

  mapAction('ctxItemPinToDock', () => {
    if (!activeDesktopContextItem) return;
    if (state.dockItems && state.dockItems.includes(activeDesktopContextItem.id)) {
      removeItemFromDock(activeDesktopContextItem.id);
    } else {
      pinItemToDock(activeDesktopContextItem.id);
    }
  });

  mapAction('ctxItemToggleDesktop', () => {
    if (!activeDesktopContextItem) return;
    const isDesktop = activeDesktopContextItem.category === 'desktop';
    activeDesktopContextItem.category = isDesktop ? 'work' : 'desktop';
    const bmIndex = state.bookmarks.findIndex(b => b.id === activeDesktopContextItem.id);
    if (bmIndex !== -1) {
      state.bookmarks[bmIndex].category = activeDesktopContextItem.category;
    }
    storageProvider.set({ bookmarks: state.bookmarks }, () => {
      showToast(isDesktop ? 'Removed from Desktop' : 'Pinned to Desktop');
      renderApp();
    });
  });

  mapAction('ctxItemSnapGrid', () => {
    snapAllIconsToGrid();
  });

  mapAction('ctxItemEdit', () => {
    if (!activeDesktopContextItem) return;
    if (activeDesktopContextParentFolderId) {
      openEditBookmarkModal(activeDesktopContextItem.id);
    } else {
      const isFolder = activeDesktopContextItem.type === 'folder';
      if (isFolder) {
        openEditDesktopItemModal(activeDesktopContextItem.id);
      } else {
        openEditBookmarkModal(activeDesktopContextItem.id);
      }
    }
  });

  mapAction('ctxItemChangeIcon', () => {
    if (activeDesktopContextItem) openEditDesktopItemModal(activeDesktopContextItem.id);
  });

  mapAction('ctxItemMoveFolder', () => {
    if (activeDesktopContextItem) openMoveBookmarkModal(activeDesktopContextItem.id, activeDesktopContextParentFolderId);
  });

  mapAction('ctxItemCopyUrl', () => {
    if (activeDesktopContextItem && activeDesktopContextItem.url) {
      navigator.clipboard.writeText(activeDesktopContextItem.url);
      showToast('📋 Link copied to clipboard');
    } else if (activeDesktopContextItem && activeDesktopContextItem.title) {
      navigator.clipboard.writeText(activeDesktopContextItem.title);
      showToast('📋 Copied title to clipboard');
    }
  });

  mapAction('ctxItemDelete', () => {
    if (!activeDesktopContextItem) return;
    if (activeDesktopContextParentFolderId) {
      removeItemFromFolder(activeDesktopContextParentFolderId, activeDesktopContextItem.id);
    } else {
      deleteDesktopItem(activeDesktopContextItem.id);
    }
  });

  // 3. Dock Item Context Menu Actions
  mapAction('ctxDockOpen', () => {
    if (!activeDockContextItem) return;
    if (activeDockContextItem.type === 'folder') {
      openFolderViewer(activeDockContextItem.id);
    } else if (activeDockContextItem.url) {
      window.open(activeDockContextItem.url, '_blank');
    }
  });

  mapAction('ctxDockOpenNewTab', () => {
    if (!activeDockContextItem) return;
    if (activeDockContextItem.type === 'folder') {
      openFolderViewer(activeDockContextItem.id);
    } else if (activeDockContextItem.url) {
      window.open(activeDockContextItem.url, '_blank');
    }
  });

  mapAction('ctxDockRemove', () => {
    if (activeDockContextItem) {
      removeItemFromDock(activeDockContextItem.id);
    }
  });
}

// ==========================================
// EDIT DESKTOP ITEM & REPLACE ICON MODAL
// ==========================================

const PRESET_ICONS = [
  { emoji: '🌐', label: 'Web' },
  { emoji: '💾', label: 'Drive' },
  { emoji: '💻', label: 'Terminal' },
  { emoji: '📁', label: 'Folder' },
  { emoji: '⚡', label: 'Dev' },
  { emoji: '🎨', label: 'Design' },
  { emoji: '🚀', label: 'Launch' },
  { emoji: '⭐', label: 'Star' },
  { emoji: '✨', label: 'AI' },
  { emoji: '🎵', label: 'Music' },
  { emoji: '🎬', label: 'Video' },
  { emoji: '📷', label: 'Photo' },
  { emoji: '📚', label: 'Docs' },
  { emoji: '📝', label: 'Notes' },
  { emoji: '💬', label: 'Chat' },
  { emoji: '⚙️', label: 'Settings' },
  { emoji: '🔍', label: 'Finder' },
  { emoji: '🛡️', label: 'Shield' },
  { emoji: '📦', label: 'Package' },
  { emoji: '🔥', label: 'Fire' }
];

function setupEditDesktopItemModal() {
  const form = document.getElementById('formEditDesktopItem');
  const titleInput = document.getElementById('editDesktopTitleInput');
  const urlInput = document.getElementById('editDesktopUrlInput');
  const iconInput = document.getElementById('editDesktopIconUrlInput');
  const btnUploadIcon = document.getElementById('btnUploadDesktopIconFile');
  const fileInput = document.getElementById('desktopIconFileInput');
  const btnDelete = document.getElementById('btnDeleteDesktopItem');
  const presetGrid = document.getElementById('presetIconsGrid');

  // Render Preset Glyphs Grid
  if (presetGrid) {
    presetGrid.innerHTML = '';
    PRESET_ICONS.forEach(preset => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-icon-chip';
      btn.title = preset.label;
      btn.textContent = preset.emoji;
      btn.addEventListener('click', () => {
        iconInput.value = preset.emoji;
        updateEditDesktopPreview();
        document.querySelectorAll('.preset-icon-chip').forEach(c => c.classList.remove('selected'));
        btn.classList.add('selected');
      });
      presetGrid.appendChild(btn);
    });
  }

  // Live Preview Updating
  const updateEditDesktopPreview = () => {
    const title = titleInput.value.trim() || 'Shortcut Preview';
    const url = urlInput.value.trim() || 'https://example.com';
    const iconVal = iconInput.value.trim();

    const titleLabel = document.getElementById('previewDesktopTitleLabel');
    const urlLabel = document.getElementById('previewDesktopUrlLabel');
    const imgEl = document.getElementById('previewDesktopIconImg');
    const emojiEl = document.getElementById('previewDesktopIconEmoji');

    if (titleLabel) titleLabel.textContent = title;
    if (urlLabel) urlLabel.textContent = url;

    if (iconVal) {
      if (iconVal.startsWith('http') || iconVal.startsWith('data:image')) {
        if (imgEl) {
          imgEl.src = iconVal;
          imgEl.style.display = 'block';
        }
        if (emojiEl) emojiEl.style.display = 'none';
      } else {
        if (emojiEl) {
          emojiEl.textContent = iconVal;
          emojiEl.style.display = 'flex';
        }
        if (imgEl) imgEl.style.display = 'none';
      }
    } else {
      const domain = extractDomain(url);
      const fav = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
      if (imgEl) {
        imgEl.src = fav;
        imgEl.style.display = 'block';
      }
      if (emojiEl) emojiEl.style.display = 'none';
    }
  };

  if (titleInput) titleInput.addEventListener('input', updateEditDesktopPreview);
  if (urlInput) urlInput.addEventListener('input', updateEditDesktopPreview);
  if (iconInput) iconInput.addEventListener('input', updateEditDesktopPreview);

  // File Upload
  if (btnUploadIcon && fileInput) {
    btnUploadIcon.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (ev) => {
          iconInput.value = ev.target.result;
          updateEditDesktopPreview();
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Form Submit
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('editDesktopItemId').value;
      const title = titleInput.value.trim();
      const url = urlInput.value.trim();
      const customIcon = iconInput.value.trim();
      const domain = extractDomain(url);

      const index = state.bookmarks.findIndex(b => b.id === id);
      if (index !== -1) {
        state.bookmarks[index] = {
          ...state.bookmarks[index],
          title: title || domain,
          url: url,
          domain: domain,
          customIcon: customIcon || undefined
        };

        storageProvider.set({ bookmarks: state.bookmarks }, () => {
          showToast('💾 Desktop shortcut updated!');
          renderApp();
          closeModal('modalEditDesktopItem');
        });
      }
    });
  }

  // Delete Desktop Item Button
  if (btnDelete) {
    btnDelete.addEventListener('click', () => {
      const id = document.getElementById('editDesktopItemId').value;
      if (id) {
        deleteDesktopItem(id);
        closeModal('modalEditDesktopItem');
      }
    });
  }
}

function openEditDesktopItemModal(itemId) {
  const item = state.bookmarks.find(b => b.id === itemId);
  if (!item) return;

  const idInput = document.getElementById('editDesktopItemId');
  const titleInput = document.getElementById('editDesktopTitleInput');
  const urlInput = document.getElementById('editDesktopUrlInput');
  const iconInput = document.getElementById('editDesktopIconUrlInput');
  const titleHeader = document.getElementById('editDesktopItemModalTitle');

  if (idInput) idInput.value = item.id;
  if (titleInput) titleInput.value = item.title || '';
  if (urlInput) urlInput.value = item.url || '';
  if (iconInput) iconInput.value = item.customIcon || '';
  if (titleHeader) titleHeader.textContent = `Edit Shortcut - ${item.title}`;

  // Sync preset selection
  document.querySelectorAll('.preset-icon-chip').forEach(chip => {
    chip.classList.toggle('selected', chip.textContent === item.customIcon);
  });

  // Trigger preview update
  const titleLabel = document.getElementById('previewDesktopTitleLabel');
  const urlLabel = document.getElementById('previewDesktopUrlLabel');
  const imgEl = document.getElementById('previewDesktopIconImg');
  const emojiEl = document.getElementById('previewDesktopIconEmoji');

  if (titleLabel) titleLabel.textContent = item.title;
  if (urlLabel) urlLabel.textContent = item.url;

  if (item.customIcon) {
    if (item.customIcon.startsWith('http') || item.customIcon.startsWith('data:image')) {
      if (imgEl) {
        imgEl.src = item.customIcon;
        imgEl.style.display = 'block';
      }
      if (emojiEl) emojiEl.style.display = 'none';
    } else {
      if (emojiEl) {
        emojiEl.textContent = item.customIcon;
        emojiEl.style.display = 'flex';
      }
      if (imgEl) imgEl.style.display = 'none';
    }
  } else {
    const domain = extractDomain(item.url);
    const fav = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
    if (imgEl) {
      imgEl.src = fav;
      imgEl.style.display = 'block';
    }
    if (emojiEl) emojiEl.style.display = 'none';
  }

  openModal('modalEditDesktopItem');
}

// ==========================================
// 6.2 UNDO STACK & NON-BLOCKING DESTRUCTIVE ACTIONS
// ==========================================
const undoStack = {
  activeTimer: null,
  activeAction: null,

  push(action) {
    // If there is an existing pending undo action, commit it immediately
    if (this.activeAction && typeof this.activeAction.commit === 'function') {
      try {
        this.activeAction.commit();
      } catch (err) {
        console.warn('Error committing previous undo action:', err);
      }
    }
    if (this.activeTimer) {
      clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }

    this.activeAction = action;
    const duration = typeof action.duration === 'number' ? action.duration : 5000;

    showToast(action.message, {
      icon: action.icon || '🗑️',
      duration: duration,
      undoText: action.undoText || 'Undo',
      onUndo: () => {
        if (this.activeAction && typeof this.activeAction.undo === 'function') {
          const actionToUndo = this.activeAction;
          this.activeAction = null;
          if (this.activeTimer) {
            clearTimeout(this.activeTimer);
            this.activeTimer = null;
          }
          actionToUndo.undo();
          showToast(`↺ Restored "${actionToUndo.title || 'item'}"`, { icon: '✨', duration: 2500 });
        }
      },
      onExpire: () => {
        if (this.activeAction) {
          if (typeof this.activeAction.commit === 'function') {
            try {
              this.activeAction.commit();
            } catch (err) {
              console.warn('Error committing expired action:', err);
            }
          }
          this.activeAction = null;
          this.activeTimer = null;
        }
      }
    });
  },

  undo() {
    if (this.activeAction && typeof this.activeAction.undo === 'function') {
      const container = document.getElementById('toastContainer');
      const activeToast = container ? container.querySelector('.toast.toast-with-undo') : null;
      if (activeToast) {
        const undoBtn = activeToast.querySelector('.toast-undo-btn');
        if (undoBtn) {
          undoBtn.click();
          return true;
        }
      }

      const actionToUndo = this.activeAction;
      this.activeAction = null;
      if (this.activeTimer) {
        clearTimeout(this.activeTimer);
        this.activeTimer = null;
      }
      actionToUndo.undo();
      showToast(`↺ Restored "${actionToUndo.title || 'item'}"`, { icon: '✨', duration: 2500 });
      return true;
    }
    return false;
  }
};

// Global Keyboard Shortcut for Undo (Cmd+Z / Ctrl+Z)
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && (e.key === 'z' || e.key === 'Z') && !e.shiftKey) {
    const activeEl = document.activeElement;
    const isEditingText = activeEl && (
      activeEl.tagName === 'INPUT' || 
      activeEl.tagName === 'TEXTAREA' || 
      activeEl.isContentEditable
    );
    if (!isEditingText && undoStack && undoStack.activeAction) {
      e.preventDefault();
      undoStack.undo();
    }
  }
});

function deleteDesktopItem(itemId) {
  const itemIdx = state.bookmarks.findIndex(b => b.id === itemId);
  if (itemIdx === -1) return;
  const deletedItem = JSON.parse(JSON.stringify(state.bookmarks[itemIdx]));
  const savedPosition = state.desktopIconPositions && state.desktopIconPositions[itemId] ? { ...state.desktopIconPositions[itemId] } : null;
  const isFolder = deletedItem.type === 'folder' || (deletedItem.children && Array.isArray(deletedItem.children));
  const childCount = (deletedItem.children || []).length;

  state.bookmarks.splice(itemIdx, 1);
  if (state.desktopIconPositions && state.desktopIconPositions[itemId]) {
    delete state.desktopIconPositions[itemId];
  }
  if (state.dockItems && state.dockItems.includes(itemId)) {
    state.dockItems = state.dockItems.filter(id => id !== itemId);
  }

  storageProvider.set({
    bookmarks: state.bookmarks,
    desktopIconPositions: state.desktopIconPositions,
    dockItems: state.dockItems
  }, () => {
    renderApp();
  });

  const desc = isFolder 
    ? `Deleted folder "${deletedItem.title}" (${childCount} ${childCount === 1 ? 'item' : 'items'})` 
    : `Deleted shortcut "${deletedItem.title}"`;

  undoStack.push({
    title: deletedItem.title,
    icon: isFolder ? '📁' : '🗑️',
    message: desc,
    undo: () => {
      state.bookmarks.splice(itemIdx, 0, deletedItem);
      if (savedPosition) {
        if (!state.desktopIconPositions) state.desktopIconPositions = {};
        state.desktopIconPositions[itemId] = savedPosition;
      }
      storageProvider.set({
        bookmarks: state.bookmarks,
        desktopIconPositions: state.desktopIconPositions
      }, () => {
        renderApp();
      });
    },
    commit: () => {
      storageProvider.set({
        bookmarks: state.bookmarks,
        desktopIconPositions: state.desktopIconPositions
      });
    }
  });
}

// External Search Trigger
function triggerExternalSearch(query) {
  const engine = state.searchEngine;
  let searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  
  if (engine === 'duckduckgo') {
    searchUrl = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
  } else if (engine === 'bing') {
    searchUrl = `https://www.bing.com/search?q=${encodeURIComponent(query)}`;
  } else if (engine === 'youtube') {
    searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  } else if (engine === 'github') {
    searchUrl = `https://github.com/search?q=${encodeURIComponent(query)}`;
  }

  if (state.isChromeExtension) {
    chrome.tabs.create({ url: searchUrl });
  } else {
    window.open(searchUrl, '_blank');
  }
}

// Modal Helpers
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add('open');
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.remove('open');
}

// HTML Escaper
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Toast Helper with 5-Second Countdown Bar & Undo
function showToast(msg, options = {}) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const duration = typeof options.duration === 'number' ? options.duration : 2600;
  const hasUndo = Boolean(options && typeof options.onUndo === 'function');
  const iconStr = options.icon ? options.icon : '';

  const toast = document.createElement('div');
  toast.className = `toast ${hasUndo ? 'toast-with-undo' : ''}`;
  toast.setAttribute('role', 'alert');

  let html = `
    <div class="toast-content">
      ${iconStr ? `<span class="toast-icon">${iconStr}</span>` : ''}
      <span class="toast-msg">${escapeHtml(msg).replace(/\n/g, '<br/>')}</span>
    </div>
  `;

  if (hasUndo) {
    html += `
      <div class="toast-actions">
        <button type="button" class="toast-undo-btn" title="Undo action (⌘Z / Ctrl+Z)">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
          <span>${escapeHtml(options.undoText || 'Undo')}</span>
        </button>
        <button type="button" class="toast-dismiss-btn" title="Dismiss">&times;</button>
      </div>
      <div class="toast-countdown-track">
        <div class="toast-countdown-bar" style="animation-duration: ${duration}ms;"></div>
      </div>
    `;
  }

  toast.innerHTML = html;
  container.appendChild(toast);

  let dismissed = false;
  let timerId = null;

  const removeToast = () => {
    if (dismissed) return;
    dismissed = true;
    toast.classList.add('toast-exiting');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 280);
  };

  if (hasUndo) {
    const undoBtn = toast.querySelector('.toast-undo-btn');
    if (undoBtn) {
      undoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (timerId) clearTimeout(timerId);
        removeToast();
        if (typeof options.onUndo === 'function') {
          options.onUndo();
        }
      });
    }

    const dismissBtn = toast.querySelector('.toast-dismiss-btn');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (timerId) clearTimeout(timerId);
        removeToast();
        if (typeof options.onExpire === 'function') {
          options.onExpire();
        }
      });
    }
  }

  timerId = setTimeout(() => {
    removeToast();
    if (hasUndo && typeof options.onExpire === 'function') {
      options.onExpire();
    }
  }, duration);
}

// --- IMPORT BOOKMARKS ENGINE ---
const importState = {
  mode: 'file', // 'file' | 'paste'
  folderMode: 'existing', // 'existing' | 'new' | 'htmlFolders'
  fileContent: '',
  fileName: '',
  fileType: '',
  parsedItems: []
};

// Setup Import Modal Handlers
function setupImportModalHandlers() {
  const btnHeaderImport = document.getElementById('btnImportBookmarks');
  if (btnHeaderImport) {
    btnHeaderImport.addEventListener('click', () => {
      openModal('modalImportBookmarks');
    });
  }

  const btnOpenFromModal = document.getElementById('btnOpenImportFromModal');
  if (btnOpenFromModal) {
    btnOpenFromModal.addEventListener('click', () => {
      closeModal('modalBookmark');
      openModal('modalImportBookmarks');
    });
  }

  // Import Mode Tabs
  const tabFile = document.getElementById('tabImportFile');
  const tabPaste = document.getElementById('tabImportPaste');
  const secFile = document.getElementById('importSourceFileSection');
  const secPaste = document.getElementById('importSourcePasteSection');

  if (tabFile && tabPaste) {
    tabFile.addEventListener('click', () => {
      importState.mode = 'file';
      tabFile.classList.add('active');
      tabPaste.classList.remove('active');
      secFile.classList.remove('hidden');
      secPaste.classList.add('hidden');
      reparseImportData();
    });

    tabPaste.addEventListener('click', () => {
      importState.mode = 'paste';
      tabPaste.classList.add('active');
      tabFile.classList.remove('active');
      secPaste.classList.remove('hidden');
      secFile.classList.add('hidden');
      reparseImportData();
    });
  }

  // Dropzone File Input
  const dropZone = document.getElementById('importDropZone');
  const fileInput = document.getElementById('importFileInput');
  const fileInfo = document.getElementById('fileSelectedInfo');
  const fileNameText = document.getElementById('fileNameText');
  const btnRemoveFile = document.getElementById('btnRemoveFile');

  if (dropZone && fileInput) {
    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleImportFileSelected(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleImportFileSelected(e.target.files[0]);
      }
    });
  }

  if (btnRemoveFile) {
    btnRemoveFile.addEventListener('click', () => {
      importState.fileContent = '';
      importState.fileName = '';
      importState.fileType = '';
      if (fileInput) fileInput.value = '';
      if (dropZone) dropZone.classList.remove('hidden');
      if (fileInfo) fileInfo.classList.add('hidden');
      const labelHtmlFolder = document.getElementById('labelAutoHtmlFolder');
      if (labelHtmlFolder) labelHtmlFolder.classList.add('hidden');
      reparseImportData();
    });
  }

  // Paste Text Input Listener
  const pasteInput = document.getElementById('importPasteInput');
  if (pasteInput) {
    pasteInput.addEventListener('input', () => {
      reparseImportData();
    });
  }

  // Folder Mode Radio Listener
  const radioExisting = document.getElementById('radioExistingFolder');
  const radioNew = document.getElementById('radioNewFolder');
  const radioHtml = document.getElementById('radioHtmlFolders');
  const groupExisting = document.getElementById('destExistingFolderGroup');
  const groupNew = document.getElementById('destNewFolderGroup');

  const updateFolderModeUI = () => {
    if (radioNew && radioNew.checked) {
      importState.folderMode = 'new';
      if (groupExisting) groupExisting.classList.add('hidden');
      if (groupNew) groupNew.classList.remove('hidden');
    } else if (radioHtml && radioHtml.checked) {
      importState.folderMode = 'htmlFolders';
      if (groupExisting) groupExisting.classList.add('hidden');
      if (groupNew) groupNew.classList.add('hidden');
    } else {
      importState.folderMode = 'existing';
      if (groupExisting) groupExisting.classList.remove('hidden');
      if (groupNew) groupNew.classList.add('hidden');
    }
  };

  [radioExisting, radioNew, radioHtml].forEach(radio => {
    if (radio) radio.addEventListener('change', updateFolderModeUI);
  });

  // Submit Import Form
  const formImport = document.getElementById('formImportBookmarks');
  if (formImport) {
    formImport.addEventListener('submit', (e) => {
      e.preventDefault();
      executeBookmarkImport();
    });
  }
}

// Handle Selected File
function handleImportFileSelected(file) {
  const fileName = file.name;
  const ext = fileName.split('.').pop().toLowerCase();

  const reader = new FileReader();
  reader.onload = (evt) => {
    importState.fileContent = evt.target.result;
    importState.fileName = fileName;
    importState.fileType = ext;

    const dropZone = document.getElementById('importDropZone');
    const fileInfo = document.getElementById('fileSelectedInfo');
    const fileNameText = document.getElementById('fileNameText');

    if (dropZone) dropZone.classList.add('hidden');
    if (fileInfo) fileInfo.classList.remove('hidden');
    if (fileNameText) fileNameText.textContent = `${fileName} (${(file.size / 1024).toFixed(1)} KB)`;

    reparseImportData();
  };

  reader.readAsText(file);
}

// Reparse Import Data & Update Preview
function reparseImportData() {
  let items = [];

  if (importState.mode === 'file') {
    if (importState.fileContent) {
      if (importState.fileType === 'html' || importState.fileType === 'htm') {
        items = parseHTMLBookmarkContent(importState.fileContent);
        const hasFolders = items.some(i => i.folderName);
        const labelHtmlFolder = document.getElementById('labelAutoHtmlFolder');
        if (labelHtmlFolder) {
          labelHtmlFolder.classList.toggle('hidden', !hasFolders);
        }
      } else {
        items = parseCSVBookmarkContent(importState.fileContent);
      }
    }
  } else {
    const pasteText = document.getElementById('importPasteInput')?.value || '';
    items = parsePastedURLsContent(pasteText);
  }

  importState.parsedItems = items;
  renderImportPreview();
}

// HTML Bookmark Content Parser
function parseHTMLBookmarkContent(htmlStr) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlStr, 'text/html');
  const links = doc.querySelectorAll('a');
  const items = [];

  links.forEach(a => {
    const href = a.getAttribute('href');
    if (!href || (!href.startsWith('http://') && !href.startsWith('https://'))) return;

    const title = (a.textContent || '').trim() || extractDomain(href);

    let folderName = '';
    let curr = a.parentElement;
    while (curr && curr !== doc.body) {
      if (curr.tagName === 'DL' || curr.tagName === 'UL') {
        const prev = curr.previousElementSibling;
        if (prev && (prev.tagName === 'H3' || prev.tagName === 'H2')) {
          folderName = prev.textContent.trim();
          break;
        }
      }
      curr = curr.parentElement;
    }

    items.push({
      title: title,
      url: href,
      folderName: folderName || undefined
    });
  });

  return items;
}

// CSV / TXT Bookmark Parser
function parseCSVBookmarkContent(csvStr) {
  const lines = csvStr.split(/\r?\n/);
  const items = [];

  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;

    let parts = [];
    if (trimmed.includes('|')) parts = trimmed.split('|');
    else if (trimmed.includes('\t')) parts = trimmed.split('\t');
    else parts = trimmed.split(',');

    parts = parts.map(p => p.trim().replace(/^["']|["']$/g, ''));

    let foundUrl = '';
    parts.forEach(p => {
      if (!foundUrl && (p.startsWith('http://') || p.startsWith('https://') || /^[a-zA-Z0-9\-]+\.[a-zA-Z]{2,}/.test(p))) {
        foundUrl = p.startsWith('http') ? p : 'https://' + p;
      }
    });

    if (foundUrl) {
      const nonUrlParts = parts.filter(p => !p.includes(foundUrl) && !foundUrl.includes(p));
      const title = nonUrlParts[0] || extractDomain(foundUrl);
      const category = nonUrlParts[1] || '';
      items.push({
        title: title,
        url: foundUrl,
        category: category || undefined
      });
    }
  });

  return items;
}

// Pasted URLs Parser
function parsePastedURLsContent(textStr) {
  const lines = textStr.split(/\r?\n/);
  const items = [];

  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;

    const match = trimmed.match(/(https?:\/\/[^\s,]+)/i) || trimmed.match(/([a-zA-Z0-9\-]+\.[a-zA-Z]{2,}[^\s,]*)/i);
    if (match) {
      let url = match[0];
      if (!url.startsWith('http')) url = 'https://' + url;

      let title = trimmed
        .replace(match[0], '')
        .replace(/^[-|:]+|[-|:]+$/g, '')
        .trim();

      if (!title) title = extractDomain(url);
      items.push({ title, url });
    }
  });

  return items;
}

// Render Preview List in Modal
function renderImportPreview() {
  const previewBox = document.getElementById('importPreviewContainer');
  const countBadge = document.getElementById('importCountBadge');
  const previewList = document.getElementById('importPreviewList');
  const btnSubmit = document.getElementById('btnSubmitImport');
  const btnSubmitText = document.getElementById('btnSubmitImportText');

  const count = importState.parsedItems.length;

  if (!previewBox || !previewList) return;

  if (count === 0) {
    previewBox.classList.add('hidden');
    if (btnSubmit) btnSubmit.disabled = true;
    if (btnSubmitText) btnSubmitText.textContent = 'Import Bookmarks';
    return;
  }

  previewBox.classList.remove('hidden');
  if (btnSubmit) btnSubmit.disabled = false;
  if (countBadge) countBadge.textContent = `${count} ${count === 1 ? 'item' : 'items'} found`;
  if (btnSubmitText) btnSubmitText.textContent = `Import ${count} ${count === 1 ? 'Bookmark' : 'Bookmarks'}`;

  previewList.innerHTML = '';
  importState.parsedItems.slice(0, 50).forEach(item => {
    const domain = extractDomain(item.url);
    const faviconSrc = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;

    const row = document.createElement('div');
    row.className = 'import-preview-item';
    row.innerHTML = `
      <img src="${faviconSrc}" class="import-preview-favicon" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" alt="icon" />
      <div class="import-preview-details">
        <span class="import-preview-item-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</span>
        <span class="import-preview-item-url" title="${escapeHtml(item.url)}">${escapeHtml(domain)} ${item.folderName ? '• 📁 ' + escapeHtml(item.folderName) : ''}</span>
      </div>
    `;
    previewList.appendChild(row);
  });

  if (count > 50) {
    const moreNotice = document.createElement('div');
    moreNotice.style.fontSize = '11px';
    moreNotice.style.color = 'var(--text-muted)';
    moreNotice.style.textAlign = 'center';
    moreNotice.style.padding = '4px';
    moreNotice.textContent = `... and ${count - 50} more items`;
    previewList.appendChild(moreNotice);
  }
}

// Execute Import Action
function executeBookmarkImport() {
  const items = importState.parsedItems;
  if (!items || items.length === 0) return;

  let targetCat = 'personal';

  if (importState.folderMode === 'new') {
    const newCatVal = document.getElementById('importNewCategoryInput')?.value.trim();
    if (newCatVal) {
      targetCat = newCatVal.toLowerCase().replace(/\s+/g, '-');
    } else {
      targetCat = 'imported';
    }
  } else if (importState.folderMode === 'existing') {
    targetCat = document.getElementById('importCategorySelect')?.value || 'personal';
  }

  const now = Date.now();
  const newBookmarks = items.map((item, idx) => {
    const domain = extractDomain(item.url);
    let finalCategory = targetCat;

    if (importState.folderMode === 'htmlFolders' && item.folderName) {
      finalCategory = item.folderName.toLowerCase().replace(/\s+/g, '-');
    } else if (item.category && importState.folderMode === 'existing' && targetCat === 'personal') {
      finalCategory = item.category.toLowerCase().replace(/\s+/g, '-');
    }

    return {
      id: `bm-imp-${now}-${idx}-${Math.floor(Math.random() * 1000)}`,
      title: item.title || domain,
      url: item.url,
      domain: domain,
      category: finalCategory,
      notes: item.folderName ? `Folder: ${item.folderName}` : undefined
    };
  });

  state.bookmarks.unshift(...newBookmarks);
  state.activeCategory = targetCat;

  storageProvider.set({ bookmarks: state.bookmarks }, () => {
    showToast(`📥 Successfully imported ${newBookmarks.length} bookmarks into "${targetCat}"!`);
    renderApp();
    closeModal('modalImportBookmarks');

    // Reset Import State & Form
    importState.fileContent = '';
    importState.fileName = '';
    importState.fileType = '';
    importState.parsedItems = [];
    const fileInput = document.getElementById('importFileInput');
    if (fileInput) fileInput.value = '';
    const dropZone = document.getElementById('importDropZone');
    const fileInfo = document.getElementById('fileSelectedInfo');
    if (dropZone) dropZone.classList.remove('hidden');
    if (fileInfo) fileInfo.classList.add('hidden');
    const pasteInput = document.getElementById('importPasteInput');
    if (pasteInput) pasteInput.value = '';
    const newCatInput = document.getElementById('importNewCategoryInput');
    if (newCatInput) newCatInput.value = '';
    renderImportPreview();
  });
}

// AI Categorization Logic
function setupAIEventListeners() {
  const btnAIBookmarks = document.getElementById('btnAICategorizeBookmarks');
  if (btnAIBookmarks) {
    btnAIBookmarks.addEventListener('click', async () => {
      showToast('AI is organizing your bookmarks... please wait.');
      try {
        const payload = state.bookmarks.map(bm => ({ id: bm.id, title: bm.title, url: bm.url }));
        const res = await fetch('/api/categorize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: payload, type: 'bookmarks' })
        });
        if (!res.ok) throw new Error('API Error');
        const mapping = await res.json();
        
        // Update bookmarks with new categories
        let updatedCount = 0;
        state.bookmarks.forEach(bm => {
          if (mapping[bm.id]) {
            bm.category = mapping[bm.id].toLowerCase().replace(/[^a-z0-9]/g, '-');
            updatedCount++;
          }
        });
        
        storageProvider.set({ bookmarks: state.bookmarks }, () => {
          showToast(`✅ AI organized ${updatedCount} bookmarks!`);
          renderApp();
        });
      } catch (err) {
        console.error(err);
        showToast('❌ Failed to organize bookmarks. Ensure Gemini API key is configured.');
      }
    });
  }

  const handleAITabCategorize = async () => {
    showToast('AI is organizing open tabs... please wait.');
    try {
      const payload = state.openTabs.map(tab => ({ id: tab.id, title: tab.title, url: tab.url }));
      const res = await fetch('/api/categorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: payload, type: 'tabs' })
      });
      if (!res.ok) throw new Error('API Error');
      const mapping = await res.json();
      
      const catMap = new Map();
      let nextWindowId = 2000;
      
      state.openTabs.forEach(tab => {
        if (mapping[tab.id]) {
          const catName = mapping[tab.id];
          if (!catMap.has(catName)) {
            catMap.set(catName, nextWindowId++);
          }
          tab.windowId = catMap.get(catName);
          tab.windowName = `Group: ${catName}`;
        }
      });
      
      showToast(`✅ AI grouped open tabs into ${catMap.size} categories!`);
      renderOpenTabs();
    } catch (err) {
      console.error(err);
      showToast('❌ Failed to organize tabs. Ensure Gemini API key is configured.');
    }
  };

  const btnAITabs = document.getElementById('btnAICategorizeTabs');
  if (btnAITabs) {
    btnAITabs.addEventListener('click', handleAITabCategorize);
  }

  document.querySelectorAll('.btn-ai-categorize-tabs').forEach(btn => {
    btn.addEventListener('click', handleAITabCategorize);
  });

  const btnDashSaveSessionFromOpenTabs = document.getElementById('btnDashSaveSessionFromOpenTabs');
  if (btnDashSaveSessionFromOpenTabs) {
    btnDashSaveSessionFromOpenTabs.addEventListener('click', () => {
      openSaveSessionModal();
    });
  }

  const btnDashSelectAllTabs = document.getElementById('btnDashSelectAllTabs');
  if (btnDashSelectAllTabs) {
    btnDashSelectAllTabs.addEventListener('click', () => {
      const allSelected = state.openTabs.length > 0 && state.openTabs.every(t => state.selectedTabIds.has(t.id));
      if (allSelected) {
        state.selectedTabIds.clear();
      } else {
        state.openTabs.forEach(t => state.selectedTabIds.add(t.id));
      }
      renderOpenTabs();
    });
  }
}

// ==========================================
// DOCK DYNAMIC BOOKMARKS & FOLDERS SYSTEM
// ==========================================

function applyDockLayout() {
  const dock = document.getElementById('macosDock');
  if (!dock) return;
  
  // Hide system icons that are removed
  const hidden = state.dockHiddenItems || [];
  ['btnDockHistory', 'btnDockExtensions', 'btnDockDownloads'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (hidden.includes(id)) {
        el.classList.add('hidden');
      } else {
        el.classList.remove('hidden');
      }
    }
  });

  // Reorder elements based on dockOrder
  if (state.dockOrder && state.dockOrder.length > 0) {
    state.dockOrder.forEach(id => {
      let el = document.getElementById(id);
      if (!el && id.startsWith('dock_bm_')) {
        const bmId = id.replace('dock_bm_', '');
        el = dock.querySelector(`[data-id="${bmId}"]`);
      }
      if (el) {
        dock.appendChild(el);
      }
    });
    // Ensure "Add theme" is always at the end if not in order
    const themeBtn = document.getElementById('btnOpenThemeModal');
    if (themeBtn) dock.appendChild(themeBtn);
  }
}

function bindDockDragDrop() {
  const dock = document.getElementById('macosDock');
  if (!dock) return;

  const items = dock.querySelectorAll('.dock-item');
  items.forEach(item => {
    // Prevent duplicate binding
    if (item.dataset.dragBound) return;
    item.dataset.dragBound = "true";
    item.setAttribute('draggable', 'true');

    // Add context menu for system items
    if (!item.classList.contains('dock-pinned-bookmark')) {
      item.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showDockItemContextMenu(e.clientX, e.clientY, { id: item.id, isSystem: true, title: item.title || 'System App' });
      });
    }

    item.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', item.id || ('dock_bm_' + item.getAttribute('data-id')));
      item.classList.add('dock-dragging');
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('dock-dragging');
      document.querySelectorAll('.dock-item, .dock-divider').forEach(el => el.classList.remove('dock-drop-indicator-left', 'dock-drop-indicator-right'));
    });

    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      const rect = item.getBoundingClientRect();
      const midX = rect.left + rect.width / 2;
      if (e.clientX < midX) {
        item.classList.add('dock-drop-indicator-left');
        item.classList.remove('dock-drop-indicator-right');
      } else {
        item.classList.add('dock-drop-indicator-right');
        item.classList.remove('dock-drop-indicator-left');
      }
    });

    item.addEventListener('dragleave', () => {
      item.classList.remove('dock-drop-indicator-left', 'dock-drop-indicator-right');
    });

    item.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      item.classList.remove('dock-drop-indicator-left', 'dock-drop-indicator-right');
      
      const draggedId = e.dataTransfer.getData('text/plain');
      if (!draggedId) return;

      let draggedEl = document.getElementById(draggedId);
      if (!draggedEl && draggedId.startsWith('dock_bm_')) {
        const bmId = draggedId.replace('dock_bm_', '');
        draggedEl = dock.querySelector(`[data-id="${bmId}"]`);
      }

      if (draggedEl && draggedEl !== item) {
        const rect = item.getBoundingClientRect();
        const midX = rect.left + rect.width / 2;
        if (e.clientX < midX) {
          dock.insertBefore(draggedEl, item);
        } else {
          dock.insertBefore(draggedEl, item.nextSibling);
        }
        
        // Save new order
        const newOrder = Array.from(dock.querySelectorAll('.dock-item')).map(el => el.id || ('dock_bm_' + el.getAttribute('data-id')));
        state.dockOrder = newOrder;
        storageProvider.set({ dockOrder: newOrder });
      }
    });
  });
}

function renderDock() {
  const dock = document.getElementById('macosDock');
  if (!dock) return;

  // Remove existing pinned bookmark elements
  dock.querySelectorAll('.dock-pinned-bookmark, .dock-pinned-divider').forEach(el => {
    el.dataset.dragBound = false;
    el.remove();
  });

  if (state.dockItems && state.dockItems.length > 0) {
    const insertReference = document.getElementById('btnOpenThemeModal');

    // Add divider before custom pinned bookmarks if needed
    const divider = document.createElement('div');
    divider.className = 'dock-divider dock-pinned-divider';
    if (insertReference) {
      dock.insertBefore(divider, insertReference);
    } else {
      dock.appendChild(divider);
    }

    // Render each pinned dock item
    state.dockItems.forEach((itemId) => {
      const bm = state.bookmarks.find(b => b.id === itemId);
      if (!bm) return;

      const isFolder = bm.type === 'folder';
      const itemEl = document.createElement('div');
      itemEl.className = `dock-item dock-pinned-bookmark ${isFolder ? 'dock-folder-item' : ''}`;
      itemEl.id = 'dock_bm_' + bm.id;
      itemEl.setAttribute('data-id', bm.id);
      itemEl.title = isFolder ? `${bm.title} (Folder)` : bm.title;

      let iconHtml = '';
      if (isFolder) {
        iconHtml = getTahoeFolderSvg(bm.id, false, (bm.children || []).length, bm.color || 'blue');
      } else if (bm.customIcon) {
        if (bm.customIcon.startsWith('http') || bm.customIcon.startsWith('data:image')) {
          iconHtml = `<div class="dock-pinned-icon-wrap"><img src="${bm.customIcon}" class="dock-item-favicon" onerror="this.onerror=null; this.src='https://www.google.com/s2/favicons?domain=${bm.domain || 'google.com'}&sz=64';" alt="${escapeHtml(bm.title)}" /></div>`;
        } else {
          iconHtml = `<div class="dock-pinned-icon-wrap"><div class="dock-item-emoji">${escapeHtml(bm.customIcon)}</div></div>`;
        }
      } else {
        const fav = `https://www.google.com/s2/favicons?domain=${bm.domain || 'google.com'}&sz=64`;
        iconHtml = `<div class="dock-pinned-icon-wrap"><img src="${fav}" class="dock-item-favicon" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" alt="${escapeHtml(bm.title)}" /></div>`;
      }

      itemEl.innerHTML = `
        ${iconHtml}
        <div class="dock-tooltip">${escapeHtml(bm.title)}${isFolder ? ' (Folder)' : ''}</div>
      `;

      // Click handler: Open folder viewer or open URL
      itemEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isFolder) {
          openFolderViewer(bm.id);
        } else if (bm.url) {
          window.open(bm.url, '_blank');
        }
      });

      // Right-click context menu for dock items
      itemEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showDockItemContextMenu(e.clientX, e.clientY, bm);
      });

      if (insertReference) {
        dock.insertBefore(itemEl, insertReference);
      } else {
        dock.appendChild(itemEl);
      }
    });
  }

  // Restore custom sort order and visibility
  applyDockLayout();

  // Attach generic drag and drop handlers to all dock items
  bindDockDragDrop();
}

function pinItemToDock(itemId) {
  if (!state.dockItems) state.dockItems = [];
  if (state.dockItems.includes(itemId)) {
    showToast('Item is already in the Dock');
    return;
  }
  state.dockItems.push(itemId);
  if (state.dockOrder) {
    state.dockOrder.push('dock_bm_' + itemId);
  } else {
    state.dockOrder = ['dock_bm_' + itemId];
  }
  storageProvider.set({ dockItems: state.dockItems, dockOrder: state.dockOrder }, () => {
    showToast('📌 Pinned to macOS Dock');
    renderDock();
  });
}

function removeItemFromDock(itemId) {
  if (itemId === 'dockItemBookmarks' || itemId === 'dockItemBrowser' || itemId === 'dockItemSessions' || itemId === 'btnDockHistory' || itemId === 'btnDockExtensions' || itemId === 'btnDockDownloads') {
    if (!state.dockHiddenItems) state.dockHiddenItems = [];
    if (!state.dockHiddenItems.includes(itemId)) {
      state.dockHiddenItems.push(itemId);
      storageProvider.set({ dockHiddenItems: state.dockHiddenItems }, () => {
        showToast('Removed from Dock');
        applyDockLayout();
      });
    }
    return;
  }
  if (!state.dockItems) return;
  const idx = state.dockItems.indexOf(itemId);
  if (idx !== -1) {
    state.dockItems.splice(idx, 1);
    if (state.dockOrder) {
      const orderIdx = state.dockOrder.indexOf('dock_bm_' + itemId);
      if (orderIdx !== -1) state.dockOrder.splice(orderIdx, 1);
    }
    storageProvider.set({ dockItems: state.dockItems, dockOrder: state.dockOrder }, () => {
      showToast('Removed from Dock');
      renderDock();
    });
  }
}

// ==========================================
// FOLDER VIEWER & CREATION SYSTEM
// ==========================================

let activeOpenFolderId = null;

function openFolderViewer(folderId) {
  const folder = state.bookmarks.find(b => b.id === folderId);
  if (!folder) return;
  activeOpenFolderId = folderId;

  const titleEl = document.getElementById('modalFolderViewerTitle');
  const countEl = document.getElementById('folderViewerCount');
  const gridEl = document.getElementById('folderViewerGrid');

  if (titleEl) titleEl.textContent = folder.title || 'Folder Contents';
  const children = folder.children || [];
  if (countEl) countEl.textContent = `${children.length} item${children.length === 1 ? '' : 's'}`;

  if (gridEl) {
    gridEl.innerHTML = '';

    // Allow dropping into folder grid
    gridEl.ondragover = (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    };

    gridEl.ondrop = (e) => {
      if (e.target.closest('.folder-item-card')) return; // Handled by individual card
      e.preventDefault();
      e.stopPropagation();
      let rawData = null;
      try {
        rawData = JSON.parse(e.dataTransfer.getData('application/json'));
      } catch (err) {}
      const draggedId = window.activeDraggedBookmarkId || (rawData ? rawData.id : null);
      if (!draggedId) return;

      let itemData = rawData;
      if (!itemData) {
        itemData = state.bookmarks.find(b => b.id === draggedId);
      }
      if (itemData && itemData.id !== folderId) {
        addItemToFolder(folderId, itemData);
      }
    };

    if (children.length === 0) {
      gridEl.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 36px 12px; color: var(--text-muted);">
          <div style="font-size: 32px; margin-bottom: 8px;">📁</div>
          <div style="font-weight: 500; font-size: 13.5px; color: var(--text-secondary);">This folder is empty</div>
          <div style="font-size: 11.5px; margin-top: 4px;">Drag bookmarks from the desktop or library into this folder.</div>
        </div>
      `;
    } else {
      children.forEach((item, itemIdx) => {
        const card = document.createElement('div');
        card.className = 'folder-item-card';
        card.title = `${item.title}\n${item.url || ''}`;
        card.setAttribute('data-id', item.id);
        card.draggable = true;

        // Drag handlers inside folder
        card.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('application/json', JSON.stringify({
            type: 'bookmark',
            id: item.id,
            title: item.title,
            url: item.url,
            domain: item.domain,
            customIcon: item.customIcon,
            parentFolderId: folderId
          }));
          e.dataTransfer.effectAllowed = 'move';
          card.classList.add('dragging');
          window.activeDraggedBookmarkId = item.id;
          window.activeDraggedFolderParentId = folderId;
        });

        card.addEventListener('dragend', () => {
          card.classList.remove('dragging');
          window.activeDraggedBookmarkId = null;
          window.activeDraggedFolderParentId = null;
          document.querySelectorAll('.drag-target, .drop-indicator-left, .drop-indicator-right').forEach(el => {
            el.classList.remove('drag-target', 'drop-indicator-left', 'drop-indicator-right');
          });
        });

        card.addEventListener('dragover', (e) => {
          e.preventDefault();
          const draggedId = window.activeDraggedBookmarkId;
          if (!draggedId || draggedId === item.id) return;
          e.dataTransfer.dropEffect = 'move';
          const rect = card.getBoundingClientRect();
          const midX = rect.left + rect.width / 2;
          if (e.clientX < midX) {
            card.classList.add('drop-indicator-left');
            card.classList.remove('drop-indicator-right');
          } else {
            card.classList.add('drop-indicator-right');
            card.classList.remove('drop-indicator-left');
          }
        });

        card.addEventListener('dragleave', () => {
          card.classList.remove('drop-indicator-left', 'drop-indicator-right');
        });

        card.addEventListener('drop', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const isInsertBefore = card.classList.contains('drop-indicator-left');
          card.classList.remove('drop-indicator-left', 'drop-indicator-right');

          let rawData = null;
          try {
            rawData = JSON.parse(e.dataTransfer.getData('application/json'));
          } catch (err) {}

          const draggedId = window.activeDraggedBookmarkId || (rawData ? rawData.id : null);
          if (!draggedId || draggedId === item.id) return;

          // Check if dragging from outside or reordering inside
          const currentFolder = state.bookmarks.find(b => b.id === folderId);
          if (!currentFolder || !currentFolder.children) return;

          const insideIdx = currentFolder.children.findIndex(c => c.id === draggedId);
          if (insideIdx !== -1) {
            // Reorder inside this folder
            const [moved] = currentFolder.children.splice(insideIdx, 1);
            const targetIdx = currentFolder.children.findIndex(c => c.id === item.id);
            const insIdx = isInsertBefore ? targetIdx : targetIdx + 1;
            currentFolder.children.splice(insIdx, 0, moved);
            storageProvider.set({ bookmarks: state.bookmarks }, () => {
              openFolderViewer(folderId);
            });
          } else {
            // Dragged from outside into folder next to this item
            let itemData = rawData || state.bookmarks.find(b => b.id === draggedId);
            if (itemData) {
              const rootIdx = state.bookmarks.findIndex(b => b.id === draggedId);
              if (rootIdx !== -1) state.bookmarks.splice(rootIdx, 1);
              const targetIdx = currentFolder.children.findIndex(c => c.id === item.id);
              const insIdx = isInsertBefore ? targetIdx : targetIdx + 1;
              currentFolder.children.splice(insIdx, 0, {
                id: itemData.id || ('bm-' + Date.now()),
                title: itemData.title || 'Bookmark',
                url: itemData.url || '',
                domain: itemData.domain || extractDomain(itemData.url || ''),
                customIcon: itemData.customIcon || undefined
              });
              storageProvider.set({ bookmarks: state.bookmarks }, () => {
                showToast(`Added to "${currentFolder.title}"`);
                renderApp();
                openFolderViewer(folderId);
              });
            }
          }
        });

        // Context menu on folder item card
        card.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          e.stopPropagation();
          showDesktopItemContextMenu(e.clientX, e.clientY, item, folderId);
        });

        const graphic = getHighResBookmarkGraphic(item, 'icon');

        card.innerHTML = `
          <div class="folder-item-icon" style="background: ${graphic.bgColor};">
            ${graphic.html}
          </div>
          <div class="folder-item-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</div>
          <div class="folder-item-domain">${escapeHtml(item.domain || 'web')}</div>
          <button class="folder-item-remove-btn" title="Remove from folder">&times;</button>
        `;

        // Click on item to open URL
        card.addEventListener('click', (e) => {
          if (e.target.closest('.folder-item-remove-btn')) return;
          if (item.url) window.open(item.url, '_blank');
        });

        // Remove item from folder
        const removeBtn = card.querySelector('.folder-item-remove-btn');
        if (removeBtn) {
          removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeItemFromFolder(folderId, item.id);
          });
        }

        gridEl.appendChild(card);
      });
    }
  }

  openModal('modalFolderViewer');
}

function addItemToFolder(folderId, itemData) {
  const folderIdx = state.bookmarks.findIndex(b => b.id === folderId);
  if (folderIdx === -1) return;

  if (!state.bookmarks[folderIdx].children) {
    state.bookmarks[folderIdx].children = [];
  }

  // Avoid duplicates inside folder
  const existingIdx = state.bookmarks[folderIdx].children.findIndex(c => c.id === itemData.id);
  if (existingIdx !== -1) {
    showToast('Item is already in this folder');
    return;
  }

  state.bookmarks[folderIdx].children.push({
    id: itemData.id || ('bm-' + Date.now()),
    title: itemData.title || 'Bookmark',
    url: itemData.url || '',
    domain: itemData.domain || extractDomain(itemData.url || ''),
    customIcon: itemData.customIcon || undefined
  });

  // If item existed at root level, remove it so it's placed cleanly inside folder
  if (itemData.id) {
    const rootIdx = state.bookmarks.findIndex(b => b.id === itemData.id && b.id !== folderId);
    if (rootIdx !== -1) {
      state.bookmarks.splice(rootIdx, 1);
    }
  }

  storageProvider.set({ bookmarks: state.bookmarks }, () => {
    showToast(`Added to "${state.bookmarks[folderIdx].title}"`);
    renderApp();
    if (activeOpenFolderId === folderId) {
      openFolderViewer(folderId);
    }
  });
}

function removeItemFromFolder(folderId, itemId) {
  const folderIdx = state.bookmarks.findIndex(b => b.id === folderId);
  if (folderIdx === -1) return;

  const childIdx = (state.bookmarks[folderIdx].children || []).findIndex(c => c.id === itemId);
  if (childIdx !== -1) {
    const removed = state.bookmarks[folderIdx].children.splice(childIdx, 1)[0];
    
    // Move removed item back to desktop as standalone shortcut
    removed.category = 'desktop';
    state.bookmarks.push(removed);

    storageProvider.set({ bookmarks: state.bookmarks }, () => {
      renderApp();
      if (activeOpenFolderId === folderId) {
        openFolderViewer(folderId);
      }
    });

    undoStack.push({
      title: removed.title,
      icon: '📁',
      message: `Moved "${removed.title}" out of folder to Desktop`,
      undo: () => {
        const curFolder = state.bookmarks.find(b => b.id === folderId);
        const bmIdx = state.bookmarks.findIndex(b => b.id === itemId);
        if (bmIdx !== -1) {
          state.bookmarks.splice(bmIdx, 1);
        }
        if (curFolder) {
          if (!curFolder.children) curFolder.children = [];
          curFolder.children.splice(childIdx, 0, removed);
        }
        storageProvider.set({ bookmarks: state.bookmarks }, () => {
          renderApp();
          if (activeOpenFolderId === folderId) {
            openFolderViewer(folderId);
          }
        });
      },
      commit: () => {
        storageProvider.set({ bookmarks: state.bookmarks });
      }
    });
  }
}

function setupFolderViewerAndModals() {
  let selectedNewFolderColor = 'blue';

  // Swatch click handlers in New Folder modal
  document.querySelectorAll('#newFolderColorPicker .folder-color-swatch').forEach(swatch => {
    swatch.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('#newFolderColorPicker .folder-color-swatch').forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      selectedNewFolderColor = swatch.getAttribute('data-color') || 'blue';
    });
  });

  const formNewFolder = document.getElementById('formNewFolder');
  if (formNewFolder) {
    formNewFolder.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('newFolderName');
      const folderName = nameInput ? nameInput.value.trim() : '';
      if (!folderName) return;

      const newFolder = {
        id: 'folder-' + Date.now(),
        title: folderName,
        type: 'folder',
        color: selectedNewFolderColor || 'blue',
        category: 'desktop',
        children: []
      };

      state.bookmarks.push(newFolder);
      storageProvider.set({ bookmarks: state.bookmarks }, () => {
        closeModal('modalNewFolder');
        renderApp();
        showToast(`📁 Created folder "${folderName}" on Desktop`);
      });
    });
  }

  setupBatchSaveToFolderHandlers();
  setupMoveBookmarkModal();
}

// ==========================================
// MOVE BOOKMARK TO FOLDER MODAL
// ==========================================

let selectedMoveDestinationId = 'desktop'; // folder ID or 'desktop' or 'library'

function openMoveBookmarkModal(itemId, parentFolderId = null) {
  // Find item either in root state.bookmarks or inside a folder's children
  let item = null;
  let currentLocName = 'Main Library';
  if (parentFolderId) {
    const parentFolder = state.bookmarks.find(b => b.id === parentFolderId);
    if (parentFolder) {
      currentLocName = `Folder: ${parentFolder.title}`;
      item = (parentFolder.children || []).find(c => c.id === itemId);
    }
  } else {
    item = state.bookmarks.find(b => b.id === itemId);
    if (item && item.category === 'desktop') {
      currentLocName = 'Desktop';
    }
  }

  if (!item) return;

  const targetHiddenInput = document.getElementById('moveBookmarkTargetItemId');
  if (targetHiddenInput) targetHiddenInput.value = itemId;

  const bannerIcon = document.getElementById('moveItemBannerIcon');
  const bannerTitle = document.getElementById('moveItemBannerTitle');
  const bannerLoc = document.getElementById('moveItemBannerCurrentLocation');

  if (bannerTitle) bannerTitle.textContent = item.title || 'Bookmark';
  if (bannerLoc) bannerLoc.textContent = `Currently in: ${currentLocName}`;
  if (bannerIcon) {
    if (item.customIcon) {
      if (item.customIcon.startsWith('http') || item.customIcon.startsWith('data:image')) {
        bannerIcon.innerHTML = `<img src="${item.customIcon}" style="width:100%;height:100%;object-fit:cover;" alt="icon" />`;
      } else {
        bannerIcon.innerHTML = `<span style="font-size:20px;">${escapeHtml(item.customIcon)}</span>`;
      }
    } else {
      const fav = `https://www.google.com/s2/favicons?domain=${item.domain || 'google.com'}&sz=64`;
      bannerIcon.innerHTML = `<img src="${fav}" style="width:24px;height:24px;border-radius:4px;" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🔖</text></svg>';" alt="fav" />`;
    }
  }

  // Populate options list
  const listEl = document.getElementById('moveFolderOptionsList');
  if (!listEl) return;
  listEl.innerHTML = '';

  const folders = state.bookmarks.filter(b => b.type === 'folder' && b.id !== itemId);
  
  // Option 1: Desktop
  const optDesktop = document.createElement('div');
  optDesktop.className = 'move-folder-option-item';
  optDesktop.setAttribute('data-destination', 'desktop');
  optDesktop.innerHTML = `
    <div class="move-folder-option-icon" style="background: rgba(10, 132, 255, 0.15); color: #0a84ff;">🖥️</div>
    <div class="move-folder-option-title">Desktop Space</div>
    <div class="move-folder-option-count">Root</div>
  `;
  optDesktop.addEventListener('click', () => {
    document.querySelectorAll('.move-folder-option-item').forEach(el => el.classList.remove('selected'));
    optDesktop.classList.add('selected');
    selectedMoveDestinationId = 'desktop';
  });
  listEl.appendChild(optDesktop);

  // Option 2: Main Library (work/general bookmarks)
  const optLib = document.createElement('div');
  optLib.className = 'move-folder-option-item';
  optLib.setAttribute('data-destination', 'library');
  optLib.innerHTML = `
    <div class="move-folder-option-icon" style="background: rgba(52, 199, 89, 0.15); color: #34c759;">📚</div>
    <div class="move-folder-option-title">Main Library (All Bookmarks)</div>
    <div class="move-folder-option-count">General</div>
  `;
  optLib.addEventListener('click', () => {
    document.querySelectorAll('.move-folder-option-item').forEach(el => el.classList.remove('selected'));
    optLib.classList.add('selected');
    selectedMoveDestinationId = 'library';
  });
  listEl.appendChild(optLib);

  // Option 3+: All available custom folders
  folders.forEach((f) => {
    if (parentFolderId && f.id === parentFolderId) return; // Don't show current parent
    const childCount = (f.children || []).length;
    const opt = document.createElement('div');
    opt.className = 'move-folder-option-item';
    opt.setAttribute('data-destination', f.id);
    opt.innerHTML = `
      <div class="move-folder-option-icon" style="background: rgba(255, 255, 255, 0.08);">${getTahoeFolderSvg(f.id, false, childCount, f.color || 'blue')}</div>
      <div class="move-folder-option-title">${escapeHtml(f.title || 'Folder')}</div>
      <div class="move-folder-option-count">${childCount} ${childCount === 1 ? 'item' : 'items'}</div>
    `;
    opt.addEventListener('click', () => {
      document.querySelectorAll('.move-folder-option-item').forEach(el => el.classList.remove('selected'));
      opt.classList.add('selected');
      selectedMoveDestinationId = f.id;
    });
    listEl.appendChild(opt);
  });

  // Default selection
  if (folders.length > 0 && (!parentFolderId || folders[0].id !== parentFolderId)) {
    const firstFolderOpt = listEl.querySelector(`[data-destination="${folders[0].id}"]`);
    if (firstFolderOpt) {
      firstFolderOpt.classList.add('selected');
      selectedMoveDestinationId = folders[0].id;
    } else {
      optDesktop.classList.add('selected');
      selectedMoveDestinationId = 'desktop';
    }
  } else {
    optDesktop.classList.add('selected');
    selectedMoveDestinationId = 'desktop';
  }

  openModal('modalMoveBookmarkToFolder');
}

function setupMoveBookmarkModal() {
  const form = document.getElementById('formMoveBookmarkToFolder');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const itemId = document.getElementById('moveBookmarkTargetItemId')?.value;
    if (!itemId) return;

    // Find the item and remove from current location
    let itemData = null;
    let originalParentFolderId = activeDesktopContextParentFolderId;

    if (originalParentFolderId) {
      const pFolder = state.bookmarks.find(b => b.id === originalParentFolderId);
      if (pFolder && pFolder.children) {
        const cIdx = pFolder.children.findIndex(c => c.id === itemId);
        if (cIdx !== -1) {
          itemData = pFolder.children.splice(cIdx, 1)[0];
        }
      }
    } else {
      const rIdx = state.bookmarks.findIndex(b => b.id === itemId);
      if (rIdx !== -1) {
        itemData = state.bookmarks.splice(rIdx, 1)[0];
      }
    }

    if (!itemData) {
      showToast('Could not find item to move');
      closeModal('modalMoveBookmarkToFolder');
      return;
    }

    // Move to destination
    if (selectedMoveDestinationId === 'desktop') {
      itemData.category = 'desktop';
      state.bookmarks.push(itemData);
      showToast(`Moved "${itemData.title}" to Desktop`);
    } else if (selectedMoveDestinationId === 'library') {
      itemData.category = 'work';
      state.bookmarks.push(itemData);
      showToast(`Moved "${itemData.title}" to Main Library`);
    } else {
      const destFolder = state.bookmarks.find(b => b.id === selectedMoveDestinationId);
      if (destFolder) {
        if (!destFolder.children) destFolder.children = [];
        destFolder.children.push(itemData);
        showToast(`Moved "${itemData.title}" into "${destFolder.title}"`);
      } else {
        itemData.category = 'desktop';
        state.bookmarks.push(itemData);
        showToast(`Moved "${itemData.title}" to Desktop`);
      }
    }

    storageProvider.set({ bookmarks: state.bookmarks }, () => {
      closeModal('modalMoveBookmarkToFolder');
      renderApp();
      if (activeOpenFolderId && (activeOpenFolderId === originalParentFolderId || activeOpenFolderId === selectedMoveDestinationId)) {
        openFolderViewer(activeOpenFolderId);
      }
    });
  });
}

// ==========================================
// BULK TAB ORGANIZATION INTO FOLDERS (3.2)
// ==========================================

let batchFolderCurrentMode = 'new'; // 'new' | 'existing'

function openBatchSaveToFolderModal() {
  let selectedTabs = state.openTabs.filter(t => state.selectedTabIds.has(t.id));

  // If no tabs are explicitly selected via checkboxes, auto-select all open tabs
  if (selectedTabs.length === 0) {
    if (state.openTabs.length === 0) {
      showToast('No open tabs available to organize.');
      return;
    }
    state.openTabs.forEach(t => state.selectedTabIds.add(t.id));
    selectedTabs = [...state.openTabs];
    renderOpenTabs();
  }

  // Update tabs count label
  const countLabel = document.getElementById('batchFolderTabsCountText');
  if (countLabel) {
    countLabel.textContent = `${selectedTabs.length} ${selectedTabs.length === 1 ? 'Tab' : 'Tabs'} Selected`;
  }

  // Populate tabs preview strip
  const tabsListEl = document.getElementById('batchFolderTabsList');
  if (tabsListEl) {
    tabsListEl.innerHTML = '';
    selectedTabs.forEach(tab => {
      const chip = document.createElement('div');
      chip.className = 'batch-folder-tab-chip';
      const domain = extractDomain(tab.url || '');
      const faviconUrl = tab.favIconUrl || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`;
      chip.innerHTML = `
        <img src="${faviconUrl}" alt="" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" />
        <span class="tab-title">${escapeHtml(tab.title || domain || 'Tab')}</span>
        <span class="tab-domain">${escapeHtml(domain)}</span>
      `;
      tabsListEl.appendChild(chip);
    });
  }

  // Smart suggestions generator
  const suggestions = generateFolderSuggestionsForTabs(selectedTabs);
  const suggestionsEl = document.getElementById('batchFolderSmartSuggestions');
  const inputEl = document.getElementById('batchNewFolderNameInput');

  if (inputEl) {
    inputEl.value = suggestions[0] || 'Research Sprint';
  }

  if (suggestionsEl) {
    suggestionsEl.innerHTML = '';
    suggestions.forEach(s => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'suggestion-chip';
      chip.textContent = s;
      chip.addEventListener('click', () => {
        if (inputEl) {
          inputEl.value = s;
          inputEl.focus();
        }
      });
      suggestionsEl.appendChild(chip);
    });
  }

  // Populate existing desktop folders dropdown
  const existingSelect = document.getElementById('batchExistingFolderSelect');
  const existingFolders = (state.bookmarks || []).filter(b => b.type === 'folder' && b.category === 'desktop');
  const btnExisting = document.getElementById('btnModeExistingDesktopFolder');

  if (existingSelect) {
    existingSelect.innerHTML = '';
    if (existingFolders.length === 0) {
      existingSelect.innerHTML = '<option value="" disabled selected>No desktop folders yet (create one first)</option>';
      if (btnExisting) {
        btnExisting.disabled = true;
        btnExisting.title = 'No desktop folders exist yet';
        btnExisting.style.opacity = '0.5';
      }
    } else {
      if (btnExisting) {
        btnExisting.disabled = false;
        btnExisting.title = '';
        btnExisting.style.opacity = '1';
      }
      existingFolders.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f.id;
        const count = (f.children || []).length;
        opt.textContent = `📁 ${f.title} (${count} ${count === 1 ? 'item' : 'items'})`;
        existingSelect.appendChild(opt);
      });
    }
  }

  // Reset to New Folder mode
  setBatchFolderMode('new');

  openModal('modalBatchSaveToFolder');
  setTimeout(() => {
    if (inputEl) {
      inputEl.focus();
      inputEl.select();
    }
  }, 60);
}

function setBatchFolderMode(mode) {
  batchFolderCurrentMode = mode;
  const btnNew = document.getElementById('btnModeNewDesktopFolder');
  const btnExisting = document.getElementById('btnModeExistingDesktopFolder');
  const paneNew = document.getElementById('paneNewDesktopFolder');
  const paneExisting = document.getElementById('paneExistingDesktopFolder');
  const inputNew = document.getElementById('batchNewFolderNameInput');
  const submitBtn = document.getElementById('btnSubmitBatchFolder');

  if (mode === 'new') {
    if (btnNew) btnNew.classList.add('active');
    if (btnExisting) btnExisting.classList.remove('active');
    if (paneNew) paneNew.classList.remove('hidden');
    if (paneExisting) paneExisting.classList.add('hidden');
    if (inputNew) inputNew.required = true;
    if (submitBtn) submitBtn.textContent = 'Create & Save to Folder';
  } else {
    if (btnNew) btnNew.classList.remove('active');
    if (btnExisting) btnExisting.classList.add('active');
    if (paneNew) paneNew.classList.add('hidden');
    if (paneExisting) paneExisting.classList.remove('hidden');
    if (inputNew) inputNew.required = false;
    if (submitBtn) submitBtn.textContent = 'Add Tabs to Existing Folder';
  }
}

function generateFolderSuggestionsForTabs(tabs) {
  const suggestions = [];
  const domainCounts = {};

  tabs.forEach(t => {
    const d = extractDomain(t.url || '').toLowerCase();
    if (d) {
      domainCounts[d] = (domainCounts[d] || 0) + 1;
    }
  });

  // Check top domains
  const sortedDomains = Object.keys(domainCounts).sort((a, b) => domainCounts[b] - domainCounts[a]);
  if (sortedDomains.length > 0) {
    const top = sortedDomains[0];
    if (top.includes('github')) suggestions.push('GitHub & Repos');
    else if (top.includes('figma')) suggestions.push('Figma & UI Design');
    else if (top.includes('youtube')) suggestions.push('Media & Videos');
    else if (top.includes('google') || top.includes('stackoverflow') || top.includes('developer.mozilla')) suggestions.push('Dev & Web Docs');
    else if (top.includes('reddit') || top.includes('twitter') || top.includes('x.com')) suggestions.push('Social & Discussions');
    else if (top.includes('notion') || top.includes('docs.google') || top.includes('coda')) suggestions.push('Project Docs & Notes');
    else {
      const cleanName = top.replace(/^www\./, '').split('.')[0];
      const capName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
      suggestions.push(`${capName} Research`);
    }
  }

  const tabCount = tabs.length;
  suggestions.push(`Research Sprint (${tabCount} tabs)`);
  suggestions.push(`Project Hub (${tabCount} tabs)`);
  suggestions.push('Reading Queue');
  suggestions.push('Topic Resources');

  // Return unique suggestions up to 4
  return [...new Set(suggestions)].slice(0, 4);
}

function setupBatchSaveToFolderHandlers() {
  const btnModeNew = document.getElementById('btnModeNewDesktopFolder');
  const btnModeExisting = document.getElementById('btnModeExistingDesktopFolder');

  if (btnModeNew) {
    btnModeNew.addEventListener('click', () => setBatchFolderMode('new'));
  }
  if (btnModeExisting) {
    btnModeExisting.addEventListener('click', () => {
      const existingFolders = (state.bookmarks || []).filter(b => b.type === 'folder' && b.category === 'desktop');
      if (existingFolders.length > 0) {
        setBatchFolderMode('existing');
      } else {
        showToast('No desktop folders available yet. Create a new one.');
      }
    });
  }

  const formBatchFolder = document.getElementById('formBatchSaveToFolder');
  if (formBatchFolder) {
    formBatchFolder.addEventListener('submit', (e) => {
      e.preventDefault();
      const selectedTabs = state.openTabs.filter(t => state.selectedTabIds.has(t.id));
      if (selectedTabs.length === 0) {
        showToast('Please select at least 1 tab to organize.');
        return;
      }

      const closeTabsAfter = document.getElementById('checkCloseTabsAfterFolderSave')?.checked;
      const openFolderAfter = document.getElementById('checkOpenFolderAfterSave')?.checked;

      let targetFolderId = null;
      let targetFolderTitle = '';

      if (batchFolderCurrentMode === 'new') {
        const nameInput = document.getElementById('batchNewFolderNameInput');
        const folderName = nameInput ? nameInput.value.trim() : 'New Folder';
        targetFolderTitle = folderName || 'New Folder';
        targetFolderId = 'folder-' + Date.now();

        const newFolder = {
          id: targetFolderId,
          title: targetFolderTitle,
          type: 'folder',
          category: 'desktop',
          children: selectedTabs.map((t, idx) => ({
            id: `bm-tab-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
            title: t.title || extractDomain(t.url) || 'Untitled Tab',
            url: t.url,
            domain: extractDomain(t.url),
            customIcon: t.favIconUrl || undefined
          }))
        };

        state.bookmarks.push(newFolder);
      } else {
        const select = document.getElementById('batchExistingFolderSelect');
        targetFolderId = select ? select.value : null;
        const targetFolder = (state.bookmarks || []).find(b => b.id === targetFolderId);

        if (!targetFolder) {
          showToast('Selected folder could not be found.');
          return;
        }

        targetFolderTitle = targetFolder.title;
        if (!targetFolder.children) targetFolder.children = [];

        selectedTabs.forEach((t, idx) => {
          // Avoid duplicate URLs inside folder
          const exists = targetFolder.children.some(c => c.url === t.url);
          if (!exists) {
            targetFolder.children.push({
              id: `bm-tab-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
              title: t.title || extractDomain(t.url) || 'Untitled Tab',
              url: t.url,
              domain: extractDomain(t.url),
              customIcon: t.favIconUrl || undefined
            });
          }
        });
      }

      // Close tabs if requested
      if (closeTabsAfter) {
        const idsToClose = selectedTabs.map(t => t.id);
        if (state.isChromeExtension && typeof chrome !== 'undefined' && chrome.tabs) {
          chrome.tabs.remove(idsToClose, () => {
            fetchOpenTabs();
          });
        } else {
          state.openTabs = state.openTabs.filter(t => !state.selectedTabIds.has(t.id));
        }
      }

      // Persist changes
      storageProvider.set({ bookmarks: state.bookmarks }, () => {
        state.selectedTabIds.clear();
        closeModal('modalBatchSaveToFolder');
        renderApp();
        showToast(`📁 Successfully grouped ${selectedTabs.length} tabs into Desktop Folder "${targetFolderTitle}"!`);

        // Automatically open the folder window on desktop if requested
        if (openFolderAfter && targetFolderId) {
          setTimeout(() => {
            openFolderViewer(targetFolderId);
          }, 200);
        }
      });
    });
  }
}

// ==========================================================================
// UNIFIED SPOTLIGHT COMMAND BAR (⌘K FUZZY SEARCH & SYSTEM PALETTE)
// ==========================================================================

let spotlightActiveIndex = 0;
let spotlightCurrentFilter = 'all'; // 'all' | 'tabs' | 'bookmarks' | 'sessions' | 'actions'
let spotlightCurrentResults = [];
let spotlightGroupedData = { tabs: [], bookmarks: [], sessions: [], actions: [] };

function openSpotlight(initialQuery = '', initialFilter = 'all') {
  const overlay = document.getElementById('spotlightOverlay');
  const input = document.getElementById('spotlightInput');
  if (!overlay) return;

  overlay.classList.remove('hidden');
  spotlightCurrentFilter = initialFilter;
  spotlightActiveIndex = 0;

  updateSpotlightFilterUI();

  if (input) {
    input.value = initialQuery;
    setTimeout(() => {
      input.focus();
      input.select();
    }, 50);
  }

  renderSpotlight();
}

function closeSpotlight() {
  const overlay = document.getElementById('spotlightOverlay');
  const input = document.getElementById('spotlightInput');
  if (!overlay) return;

  overlay.classList.add('hidden');
  if (input) {
    input.blur();
    input.value = '';
  }
  const scopeBadge = document.getElementById('spotlightScopeBadge');
  if (scopeBadge) scopeBadge.classList.add('hidden');
  const clearBtn = document.getElementById('spotlightClearBtn');
  if (clearBtn) clearBtn.classList.add('hidden');
}

function toggleSpotlight() {
  const overlay = document.getElementById('spotlightOverlay');
  if (!overlay) return;
  if (overlay.classList.contains('hidden')) {
    openSpotlight();
  } else {
    closeSpotlight();
  }
}

window.openSpotlight = openSpotlight;
window.closeSpotlight = closeSpotlight;
window.toggleSpotlight = toggleSpotlight;

function updateSpotlightFilterUI() {
  const filterChips = document.querySelectorAll('#spotlightFilterBar .spotlight-filter-chip');
  filterChips.forEach(chip => {
    const f = chip.getAttribute('data-filter');
    chip.classList.toggle('active', f === spotlightCurrentFilter);
  });

  const scopeBadge = document.getElementById('spotlightScopeBadge');
  if (scopeBadge) {
    if (spotlightCurrentFilter !== 'all') {
      const prefixMap = { tabs: '#tabs', bookmarks: '@bookmarks', sessions: '$sessions', actions: '>actions' };
      scopeBadge.textContent = `${prefixMap[spotlightCurrentFilter] || spotlightCurrentFilter} ×`;
      scopeBadge.classList.remove('hidden');
    } else {
      scopeBadge.classList.add('hidden');
    }
  }
}

function getSpotlightSearchData(rawQuery = '', filter = 'all') {
  let query = rawQuery.trim();
  let activeFilter = filter;

  // Prefix detection in query
  if (query.startsWith('#')) {
    activeFilter = 'tabs';
    query = query.slice(1).trim();
  } else if (query.startsWith('@')) {
    activeFilter = 'bookmarks';
    query = query.slice(1).trim();
  } else if (query.startsWith('$')) {
    activeFilter = 'sessions';
    query = query.slice(1).trim();
  } else if (query.startsWith('>')) {
    activeFilter = 'actions';
    query = query.slice(1).trim();
  }

  const lowerQuery = query.toLowerCase();

  const grouped = {
    tabs: [],
    bookmarks: [],
    sessions: [],
    actions: []
  };

  // 1. OPEN TABS
  if (activeFilter === 'all' || activeFilter === 'tabs') {
    (state.openTabs || []).forEach(tab => {
      const title = tab.title || 'Untitled Tab';
      const url = tab.url || '';
      const domain = extractDomain(url);
      const windowName = tab.windowName || `Window ${tab.windowId || 1}`;
      
      let score = 0;
      if (!lowerQuery) {
        score = tab.active ? 100 : 50;
      } else {
        if (title.toLowerCase().includes(lowerQuery)) score += 80;
        if (title.toLowerCase().startsWith(lowerQuery)) score += 40;
        if (url.toLowerCase().includes(lowerQuery)) score += 60;
        if (domain.toLowerCase().includes(lowerQuery)) score += 50;
        if (windowName.toLowerCase().includes(lowerQuery)) score += 30;
      }

      if (score > 0) {
        grouped.tabs.push({
          type: 'tab',
          category: 'Open Tabs',
          id: tab.id,
          title: title,
          subtitle: `${domain} • ${windowName}`,
          url: url,
          domain: domain,
          windowName: windowName,
          active: !!tab.active,
          favicon: tab.favIconUrl || `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
          score: score,
          raw: tab
        });
      }
    });
    grouped.tabs.sort((a, b) => b.score - a.score);
  }

  // 2. BOOKMARKS, SHORTCUTS & DESKTOP FOLDERS
  if (activeFilter === 'all' || activeFilter === 'bookmarks') {
    (state.bookmarks || []).forEach(bm => {
      if (bm.type === 'folder') {
        const title = bm.title || 'Folder';
        const childrenCount = (bm.children || []).length;
        let score = 0;
        if (!lowerQuery) {
          score = 45;
        } else {
          if (title.toLowerCase().includes(lowerQuery)) score += 85;
          if (title.toLowerCase().startsWith(lowerQuery)) score += 40;
          if (lowerQuery.includes('folder') || lowerQuery.includes('dir')) score += 30;
        }

        if (score > 0) {
          grouped.bookmarks.push({
            type: 'folder',
            category: 'Bookmarks & Folders',
            id: bm.id,
            title: title,
            subtitle: `Desktop Folder • ${childrenCount} ${childrenCount === 1 ? 'item' : 'items'}`,
            childrenCount: childrenCount,
            folder: true,
            score: score,
            raw: bm
          });
        }

        // Child bookmarks inside folder
        (bm.children || []).forEach(child => {
          const childTitle = child.title || 'Bookmark';
          const childUrl = child.url || '';
          const childDomain = child.domain || extractDomain(childUrl);
          let childScore = 0;
          if (!lowerQuery) {
            childScore = 30;
          } else {
            if (childTitle.toLowerCase().includes(lowerQuery)) childScore += 75;
            if (childUrl.toLowerCase().includes(lowerQuery)) childScore += 50;
            if (childDomain.toLowerCase().includes(lowerQuery)) childScore += 40;
          }
          if (childScore > 0) {
            grouped.bookmarks.push({
              type: 'bookmark',
              category: 'Bookmarks & Folders',
              id: child.id,
              title: childTitle,
              subtitle: `${childDomain} • in 📁 ${title}`,
              url: childUrl,
              domain: childDomain,
              folderName: title,
              favicon: child.customIcon && child.customIcon.length <= 4 ? null : `https://www.google.com/s2/favicons?domain=${childDomain}&sz=32`,
              emoji: child.customIcon && child.customIcon.length <= 4 ? child.customIcon : null,
              score: childScore,
              raw: child
            });
          }
        });
        return;
      }

      const title = bm.title || 'Bookmark';
      const url = bm.url || '';
      const domain = bm.domain || extractDomain(url);
      const cat = bm.category || 'general';
      const notes = bm.notes || '';

      let score = 0;
      if (!lowerQuery) {
        score = 40;
      } else {
        if (title.toLowerCase().includes(lowerQuery)) score += 80;
        if (title.toLowerCase().startsWith(lowerQuery)) score += 40;
        if (url.toLowerCase().includes(lowerQuery)) score += 60;
        if (domain.toLowerCase().includes(lowerQuery)) score += 50;
        if (cat.toLowerCase().includes(lowerQuery)) score += 35;
        if (notes.toLowerCase().includes(lowerQuery)) score += 30;
      }

      if (score > 0) {
        grouped.bookmarks.push({
          type: 'bookmark',
          category: 'Bookmarks & Folders',
          id: bm.id,
          title: title,
          subtitle: `${domain} • ${cat.toUpperCase()}`,
          url: url,
          domain: domain,
          categoryTag: cat,
          notes: notes,
          favicon: bm.customIcon && bm.customIcon.length <= 4 ? null : `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
          emoji: bm.customIcon && bm.customIcon.length <= 4 ? bm.customIcon : null,
          score: score,
          raw: bm
        });
      }
    });
    grouped.bookmarks.sort((a, b) => b.score - a.score);
  }

  // 3. SAVED SESSIONS
  if (activeFilter === 'all' || activeFilter === 'sessions') {
    (state.savedSessions || []).forEach(sess => {
      const name = sess.name || 'Saved Session';
      const tabCount = (sess.tabs || []).length;
      const tabTitles = (sess.tabs || []).map(t => t.title).join(' ');
      
      let score = 0;
      if (!lowerQuery) {
        score = 35;
      } else {
        if (name.toLowerCase().includes(lowerQuery)) score += 85;
        if (name.toLowerCase().startsWith(lowerQuery)) score += 40;
        if (tabTitles.toLowerCase().includes(lowerQuery)) score += 45;
        if (lowerQuery.includes('session') || lowerQuery.includes('snapshot')) score += 30;
      }

      if (score > 0) {
        grouped.sessions.push({
          type: 'session',
          category: 'Saved Sessions',
          id: sess.id,
          title: name,
          subtitle: `${tabCount} ${tabCount === 1 ? 'tab' : 'tabs'} • ${sess.createdAt || 'Snapshot'}`,
          tabCount: tabCount,
          createdAt: sess.createdAt,
          tabs: sess.tabs || [],
          score: score,
          raw: sess
        });
      }
    });
    grouped.sessions.sort((a, b) => b.score - a.score);
  }

  // 4. ACTIONS & SYSTEM CONTROLS
  if (activeFilter === 'all' || activeFilter === 'actions') {
    const actionList = [
      {
        id: 'act-view-grid',
        title: 'Switch to Grid Cards View',
        subtitle: 'View bookmark cards in customizable grid',
        keywords: ['view', 'layout', 'grid', 'cards', 'columns', 'desktop', 'switch'],
        shortcut: '⌘1',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>',
        actionFn: () => { applyLayoutView('rectangle'); showToast('Switched to Grid View'); }
      },
      {
        id: 'act-view-square',
        title: 'Switch to Square App Icons',
        subtitle: 'macOS Launchpad style square icons',
        keywords: ['view', 'layout', 'square', 'launchpad', 'icons', 'apps'],
        shortcut: '⌘2',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"></rect></svg>',
        actionFn: () => { applyLayoutView('square'); showToast('Switched to Square App Icons'); }
      },
      {
        id: 'act-view-list',
        title: 'Switch to List View',
        subtitle: 'Compact single-column list with metadata',
        keywords: ['view', 'layout', 'list', 'compact', 'rows', 'lines'],
        shortcut: '⌘3',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>',
        actionFn: () => { applyLayoutView('list'); showToast('Switched to List View'); }
      },
      {
        id: 'act-view-simple',
        title: 'Switch to Simple Icons View',
        subtitle: 'Minimalist clean icon grid',
        keywords: ['view', 'layout', 'simple', 'minimal', 'clean', 'icons'],
        shortcut: '⌘4',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle></svg>',
        actionFn: () => { applyLayoutView('simple'); showToast('Switched to Simple Icons'); }
      },
      {
        id: 'act-nav-tabs',
        title: 'Open Windows & Tabs Manager',
        subtitle: 'Switch view to live open tabs and windows',
        keywords: ['tabs', 'open tabs', 'windows', 'browser', 'manager', 'switch'],
        shortcut: '⇧⌘T',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>',
        actionFn: () => { switchMainDashView('opentabs'); showToast('Switched to Open Windows & Tabs'); }
      },
      {
        id: 'act-nav-bookmarks',
        title: 'Open Bookmarks Finder Library',
        subtitle: 'Browse all saved bookmark categories & files',
        keywords: ['bookmarks', 'finder', 'library', 'all', 'saved'],
        shortcut: '⇧⌘B',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>',
        actionFn: () => { switchMainDashView('bookmarks'); showToast('Switched to Bookmarks Library'); }
      },
      {
        id: 'act-nav-sessions',
        title: 'Open Saved Sessions Manager',
        subtitle: 'Restore, export, or organize tab snapshots',
        keywords: ['sessions', 'snapshot', 'saved', 'restore', 'tabs'],
        shortcut: '⇧⌘S',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
        actionFn: () => { switchMainDashView('sessions'); showToast('Switched to Saved Sessions'); }
      },
      {
        id: 'act-toggle-sidebar',
        title: 'Toggle Tabs Sidebar Inspector',
        subtitle: 'Show or hide the quick tab drawer on the right',
        keywords: ['sidebar', 'drawer', 'toggle', 'hide', 'show', 'inspector'],
        shortcut: '⌘B',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>',
        actionFn: () => {
          const drawer = document.getElementById('tabsDrawer');
          if (drawer) drawer.classList.toggle('drawer-collapsed');
        }
      },
      {
        id: 'act-next-wallpaper',
        title: 'Cycle Next macOS Wallpaper',
        subtitle: 'Switch wallpaper preset (Sequoia, Sonoma, Ventura, Monterey)',
        keywords: ['wallpaper', 'background', 'theme', 'desk', 'sequoia', 'sonoma', 'monterey'],
        shortcut: '⌥⌘W',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>',
        actionFn: () => cycleNextWallpaper()
      },
      {
        id: 'act-theme-toggle',
        title: 'Toggle Dark / Light Appearance',
        subtitle: 'Switch between Dark Tahoe & Crisp Light UI themes',
        keywords: ['theme', 'dark', 'light', 'mode', 'appearance', 'color'],
        shortcut: '⇧⌘D',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
        actionFn: () => {
          const next = state.theme === 'dark' ? 'light' : 'dark';
          setTheme(next);
        }
      },
      {
        id: 'act-new-folder',
        title: 'New Desktop Folder',
        subtitle: 'Create a new organized folder on desktop',
        keywords: ['new', 'folder', 'create', 'directory', 'group', 'desktop'],
        shortcut: '⇧⌘N',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></svg>',
        actionFn: () => openModal('modalNewFolder')
      },
      {
        id: 'act-batch-save-folder',
        title: 'Save Selected Tabs to Desktop Folder...',
        subtitle: 'Group all checked tabs into a named desktop folder in one step',
        keywords: ['folder', 'desktop', 'tabs', 'organize', 'group', 'batch', 'save', 'research', 'bulk'],
        shortcut: '⇧⌘F',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0a84ff" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></svg>',
        actionFn: () => openBatchSaveToFolderModal()
      },
      {
        id: 'act-new-shortcut',
        title: 'New Desktop Bookmark Shortcut',
        subtitle: 'Add a standalone bookmark icon directly on the desktop canvas',
        keywords: ['new', 'shortcut', 'bookmark', 'desktop', 'add', 'icon'],
        shortcut: '⇧⌘N',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>',
        actionFn: () => openModal('modalDesktopShortcut')
      },
      {
        id: 'act-new-bookmark',
        title: 'New Bookmark in Finder Library',
        subtitle: 'Add a new categorized bookmark to the library',
        keywords: ['new', 'bookmark', 'add', 'create', 'link', 'url'],
        shortcut: '⌘N',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>',
        actionFn: () => openModal('modalBookmark')
      },
      {
        id: 'act-quick-stash',
        title: '⚡ Quick Stash Current Workspace Snapshot',
        subtitle: 'Instantly backup current window tabs with zero friction into timestamped session',
        keywords: ['stash', 'quick', 'workspace', 'session', 'snapshot', 'backup', 'tabs', 'instant'],
        shortcut: '⇧⌘S',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#af52de" stroke-width="2.2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><polyline points="12 11 12 17 9 14 12 17 15 14"></polyline></svg>',
        actionFn: () => {
          const stashBtn = document.getElementById('btnMenubarQuickStash') || document.getElementById('btnOpenTabsQuickStash');
          quickStashWorkspace({ sourceElement: stashBtn });
        }
      },
      {
        id: 'act-save-session',
        title: 'Save Open Tabs to Snapshot Session',
        subtitle: 'Take a snapshot of all currently open tabs and windows',
        keywords: ['save', 'session', 'snapshot', 'backup', 'tabs'],
        shortcut: '⌘S',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>',
        actionFn: () => openSaveSessionModal()
      },
      {
        id: 'act-select-all-tabs',
        title: 'Select All Open Tabs',
        subtitle: 'Select all tabs for batch save, bookmarking, or closing',
        keywords: ['select', 'all', 'tabs', 'batch'],
        shortcut: '⌘A',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>',
        actionFn: () => {
          (state.openTabs || []).forEach(t => state.selectedTabIds.add(t.id));
          renderOpenTabs();
          showToast(`Selected all ${state.openTabs.length} open tabs`);
        }
      },
      {
        id: 'act-clean-desktop',
        title: 'Clean Up Desktop (Auto Arrange by Name)',
        subtitle: 'Sort and neatly align all desktop icons by alphabetical order',
        keywords: ['clean', 'desktop', 'arrange', 'sort', 'tidy', 'auto'],
        shortcut: '⌥⌘A',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>',
        actionFn: () => cleanUpDesktopIcons()
      },
      {
        id: 'act-snap-grid',
        title: 'Snap Desktop Icons to Grid',
        subtitle: 'Re-align all desktop icons to strict magnetic grid positions',
        keywords: ['snap', 'grid', 'align', 'magnetic', 'desktop'],
        shortcut: '⌥⌘G',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"></path></svg>',
        actionFn: () => snapDesktopIconsToGrid()
      },
      {
        id: 'act-ai-tabs',
        title: '✨ AI Smart Organize Tabs',
        subtitle: 'Auto-cluster open tabs into semantic topic groups with Gemini',
        keywords: ['ai', 'smart', 'organize', 'group', 'tabs', 'gemini', 'cluster'],
        shortcut: '⌘J',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
        actionFn: () => {
          const btn = document.getElementById('btnAICategorizeTabs');
          if (btn) btn.click();
        }
      },
      {
        id: 'act-ai-bookmarks',
        title: '✨ AI Smart Organize Bookmarks',
        subtitle: 'Auto-categorize bookmarks with Gemini AI into Work, Docs, Dev, Tools',
        keywords: ['ai', 'smart', 'organize', 'bookmarks', 'gemini', 'categories'],
        shortcut: '⇧⌘J',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
        actionFn: () => {
          const btn = document.getElementById('btnAICategorizeBookmarks');
          if (btn) btn.click();
        }
      },
      {
        id: 'act-import-bookmarks',
        title: 'Import Bookmarks (HTML / JSON / URLs)',
        subtitle: 'Bulk import bookmarks from Chrome HTML export or pasted URLs',
        keywords: ['import', 'bookmarks', 'html', 'json', 'export', 'transfer'],
        shortcut: '⌘I',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',
        actionFn: () => openModal('modalImportBookmarks')
      },
      {
        id: 'act-export-json',
        title: 'Export Bookmarks & Sessions to JSON',
        subtitle: 'Download complete backup of all bookmarks, folders, and saved sessions',
        keywords: ['export', 'backup', 'json', 'download', 'save'],
        shortcut: '⇧⌘E',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>',
        actionFn: () => {
          const backup = {
            version: '2.0',
            exportedAt: new Date().toISOString(),
            bookmarks: state.bookmarks,
            savedSessions: state.savedSessions,
            dockItems: state.dockItems,
            theme: state.theme,
            wallpaper: state.wallpaper
          };
          const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
          const dl = document.createElement('a');
          dl.setAttribute('href', dataStr);
          dl.setAttribute('download', `mackytab-backup-${Date.now()}.json`);
          dl.click();
          showToast('📥 Backup exported successfully');
        }
      },
      {
        id: 'act-appearance-modal',
        title: 'Customize Appearance & Wallpapers',
        subtitle: 'Choose wallpaper backgrounds, themes, and glass blur options',
        keywords: ['appearance', 'wallpaper', 'theme', 'customize', 'background', 'settings'],
        shortcut: '⌘,',
        iconSvg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
        actionFn: () => openModal('modalAppearance')
      }
    ];

    actionList.forEach(act => {
      let score = 0;
      if (!lowerQuery) {
        score = 25;
      } else {
        if (act.title.toLowerCase().includes(lowerQuery)) score += 90;
        if (act.title.toLowerCase().startsWith(lowerQuery)) score += 40;
        if (act.subtitle.toLowerCase().includes(lowerQuery)) score += 40;
        if (act.keywords.some(k => k.includes(lowerQuery) || lowerQuery.includes(k))) score += 60;
      }

      if (score > 0) {
        grouped.actions.push({
          type: 'action',
          category: 'Actions & System',
          id: act.id,
          title: act.title,
          subtitle: act.subtitle,
          shortcut: act.shortcut,
          iconSvg: act.iconSvg,
          actionFn: act.actionFn,
          score: score
        });
      }
    });
    grouped.actions.sort((a, b) => b.score - a.score);
  }

  return { grouped, activeFilter, query };
}

function highlightMatchText(text, query) {
  if (!query || !text) return escapeHtml(text || '');
  const escapedText = escapeHtml(text);
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return escapedText.replace(regex, '<span class="spotlight-highlight">$1</span>');
}

function renderSpotlight() {
  const input = document.getElementById('spotlightInput');
  const resultsContainer = document.getElementById('spotlightResults');
  const previewContainer = document.getElementById('spotlightPreview');
  const resultCountEl = document.getElementById('spotlightResultCount');
  const clearBtn = document.getElementById('spotlightClearBtn');

  if (!resultsContainer || !previewContainer) return;

  const rawQuery = input ? input.value : '';
  if (clearBtn) {
    clearBtn.classList.toggle('hidden', !rawQuery);
  }

  const { grouped, activeFilter, query } = getSpotlightSearchData(rawQuery, spotlightCurrentFilter);
  spotlightGroupedData = grouped;

  // Flattened array for keyboard navigation
  const flatResults = [];
  const sections = [
    { key: 'tabs', title: 'Open Tabs & Windows', items: grouped.tabs },
    { key: 'bookmarks', title: 'Bookmarks & Folders', items: grouped.bookmarks },
    { key: 'sessions', title: 'Saved Tab Sessions', items: grouped.sessions },
    { key: 'actions', title: 'Actions & System Controls', items: grouped.actions }
  ];

  resultsContainer.innerHTML = '';

  let totalCount = 0;
  sections.forEach(sec => {
    totalCount += sec.items.length;
  });

  if (resultCountEl) {
    if (totalCount === 0) {
      resultCountEl.textContent = 'No matching items';
    } else {
      const counts = [];
      if (grouped.tabs.length) counts.push(`${grouped.tabs.length} tabs`);
      if (grouped.bookmarks.length) counts.push(`${grouped.bookmarks.length} bookmarks`);
      if (grouped.sessions.length) counts.push(`${grouped.sessions.length} sessions`);
      if (grouped.actions.length) counts.push(`${grouped.actions.length} actions`);
      resultCountEl.textContent = counts.join(', ');
    }
  }

  // If no results match at all
  if (totalCount === 0) {
    spotlightCurrentResults = [];
    resultsContainer.innerHTML = `
      <div class="spotlight-empty-state">
        <div class="spotlight-empty-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </div>
        <div class="spotlight-empty-title">No matching local items</div>
        <div class="spotlight-empty-desc">No tabs, bookmarks, or actions matched "<strong>${escapeHtml(rawQuery)}</strong>". Search the web instead:</div>
        <div class="spotlight-search-web-options">
          <button class="spotlight-web-search-chip" data-engine="google">Search Google</button>
          <button class="spotlight-web-search-chip" data-engine="duckduckgo">DuckDuckGo</button>
          <button class="spotlight-web-search-chip" data-engine="github">GitHub</button>
          <button class="spotlight-web-search-chip" data-engine="mdn">MDN Docs</button>
          <button class="spotlight-web-search-chip" data-engine="youtube">YouTube</button>
        </div>
      </div>
    `;

    resultsContainer.querySelectorAll('.spotlight-web-search-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const eng = btn.getAttribute('data-engine');
        executeSpotlightWebSearch(rawQuery, eng);
      });
    });

    previewContainer.innerHTML = `
      <div class="spotlight-preview-card" style="align-items: center; justify-content: center; text-align: center; height: 100%;">
        <div style="font-size: 32px; margin-bottom: 8px;">🌐</div>
        <div style="font-size: 13.5px; font-weight: 600; color: var(--text-primary);">Web Search Fast-Path</div>
        <div style="font-size: 11.5px; color: var(--text-muted); max-width: 220px; line-height: 1.4; margin-top: 4px;">
          Press <kbd class="mac-kbd">↵ Enter</kbd> to launch web search query in your default engine.
        </div>
      </div>
    `;
    return;
  }

  // Ensure activeIndex is within bounds
  if (spotlightActiveIndex >= totalCount) spotlightActiveIndex = 0;
  if (spotlightActiveIndex < 0) spotlightActiveIndex = 0;

  // Build DOM rows
  sections.forEach(sec => {
    if (sec.items.length === 0) return;

    const header = document.createElement('div');
    header.className = 'spotlight-section-header';
    header.innerHTML = `
      <span>${sec.title}</span>
      <span class="spotlight-section-count">${sec.items.length}</span>
    `;
    resultsContainer.appendChild(header);

    sec.items.forEach(item => {
      const globalIndex = flatResults.length;
      flatResults.push(item);

      const row = document.createElement('div');
      row.className = `spotlight-item-row ${globalIndex === spotlightActiveIndex ? 'selected' : ''}`;
      row.setAttribute('data-index', globalIndex);

      let iconContent = '';
      if (item.type === 'action') {
        iconContent = item.iconSvg || '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"></circle></svg>';
      } else if (item.folder) {
        iconContent = '<span class="spotlight-emoji">📁</span>';
      } else if (item.emoji) {
        iconContent = `<span class="spotlight-emoji">${escapeHtml(item.emoji)}</span>`;
      } else if (item.favicon) {
        iconContent = `<img src="${item.favicon}" alt="icon" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" />`;
      } else {
        iconContent = '<span class="spotlight-emoji">🔗</span>';
      }

      let metaBadge = '';
      if (item.shortcut) {
        metaBadge = `<span class="spotlight-meta-key">${escapeHtml(item.shortcut)}</span>`;
      } else if (item.active) {
        metaBadge = '<span class="spotlight-item-badge" style="background: rgba(48,209,88,0.25); color: #30d158;">Active Tab</span>';
      } else if (item.categoryTag) {
        metaBadge = `<span class="spotlight-item-badge">${escapeHtml(item.categoryTag.toUpperCase())}</span>`;
      }

      row.innerHTML = `
        <div class="spotlight-item-icon-wrap">${iconContent}</div>
        <div class="spotlight-item-content">
          <div class="spotlight-item-title">${highlightMatchText(item.title, query)}</div>
          <div class="spotlight-item-sub">${escapeHtml(item.subtitle)}</div>
        </div>
        ${metaBadge}
      `;

      row.addEventListener('click', () => {
        spotlightActiveIndex = globalIndex;
        renderSpotlightSelectionOnly();
        executeSpotlightItem(item);
      });

      row.addEventListener('mouseenter', () => {
        spotlightActiveIndex = globalIndex;
        renderSpotlightSelectionOnly();
      });

      resultsContainer.appendChild(row);
    });
  });

  spotlightCurrentResults = flatResults;
  renderSpotlightPreviewInspector(flatResults[spotlightActiveIndex]);
}

function renderSpotlightSelectionOnly() {
  const rows = document.querySelectorAll('#spotlightResults .spotlight-item-row');
  rows.forEach((row, idx) => {
    const isSel = idx === spotlightActiveIndex;
    row.classList.toggle('selected', isSel);
    if (isSel) {
      row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });

  if (spotlightCurrentResults[spotlightActiveIndex]) {
    renderSpotlightPreviewInspector(spotlightCurrentResults[spotlightActiveIndex]);
  }
}

function renderSpotlightPreviewInspector(item) {
  const previewContainer = document.getElementById('spotlightPreview');
  if (!previewContainer || !item) return;

  let iconLarge = '';
  if (item.type === 'action') {
    iconLarge = item.iconSvg || '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"></circle></svg>';
  } else if (item.folder) {
    iconLarge = '<span class="preview-emoji">📁</span>';
  } else if (item.emoji) {
    iconLarge = `<span class="preview-emoji">${escapeHtml(item.emoji)}</span>`;
  } else if (item.favicon) {
    iconLarge = `<img src="${item.favicon}" alt="icon" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" />`;
  } else {
    iconLarge = '<span class="preview-emoji">🔗</span>';
  }

  let detailsHtml = '';
  let actionsHtml = '';

  if (item.type === 'tab') {
    detailsHtml = `
      <div class="spotlight-preview-details">
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Domain</span>
          <span class="spotlight-preview-val">${escapeHtml(item.domain)}</span>
        </div>
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Window</span>
          <span class="spotlight-preview-val">${escapeHtml(item.windowName)}</span>
        </div>
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Status</span>
          <span class="spotlight-preview-val" style="color: ${item.active ? '#30d158' : 'var(--text-secondary)'}">${item.active ? 'Active Selected Tab' : 'Open in Background'}</span>
        </div>
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">URL</span>
          <span class="spotlight-preview-val" style="font-size: 11px; opacity: 0.85;">${escapeHtml(item.url)}</span>
        </div>
      </div>
    `;
    actionsHtml = `
      <div class="spotlight-preview-actions">
        <button class="spotlight-action-btn primary" id="btnSpotlightPrimaryAction">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          Switch / Activate Tab
        </button>
        <button class="spotlight-action-btn secondary" id="btnSpotlightCopyUrl">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          Copy Tab URL
        </button>
      </div>
    `;
  } else if (item.type === 'bookmark') {
    detailsHtml = `
      <div class="spotlight-preview-details">
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Domain</span>
          <span class="spotlight-preview-val">${escapeHtml(item.domain)}</span>
        </div>
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Category</span>
          <span class="spotlight-preview-val">${escapeHtml((item.categoryTag || item.folderName || 'Desktop').toUpperCase())}</span>
        </div>
        ${item.notes ? `
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Notes</span>
          <span class="spotlight-preview-val" style="font-style: italic;">${escapeHtml(item.notes)}</span>
        </div>` : ''}
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Link</span>
          <span class="spotlight-preview-val" style="font-size: 11px; opacity: 0.85;">${escapeHtml(item.url)}</span>
        </div>
      </div>
    `;
    actionsHtml = `
      <div class="spotlight-preview-actions">
        <button class="spotlight-action-btn primary" id="btnSpotlightPrimaryAction">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          Open Bookmark
        </button>
        <button class="spotlight-action-btn secondary" id="btnSpotlightCopyUrl">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          Copy Link
        </button>
      </div>
    `;
  } else if (item.type === 'folder') {
    detailsHtml = `
      <div class="spotlight-preview-details">
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Type</span>
          <span class="spotlight-preview-val">macOS Desktop Folder</span>
        </div>
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Contents</span>
          <span class="spotlight-preview-val">${item.childrenCount} ${item.childrenCount === 1 ? 'bookmark item' : 'bookmark items'}</span>
        </div>
      </div>
    `;
    actionsHtml = `
      <div class="spotlight-preview-actions">
        <button class="spotlight-action-btn primary" id="btnSpotlightPrimaryAction">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
          Open Folder Window
        </button>
      </div>
    `;
  } else if (item.type === 'session') {
    const tabsListHtml = (item.tabs || []).slice(0, 5).map(t => {
      const d = extractDomain(t.url);
      return `
        <div class="spotlight-mini-tab-row">
          <img src="https://www.google.com/s2/favicons?domain=${d}&sz=32" alt="favicon" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌐</text></svg>';" />
          <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(t.title)}</span>
        </div>
      `;
    }).join('');

    detailsHtml = `
      <div class="spotlight-preview-details">
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Created</span>
          <span class="spotlight-preview-val">${escapeHtml(item.createdAt || 'Snapshot')}</span>
        </div>
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Tab Count</span>
          <span class="spotlight-preview-val">${item.tabCount} tabs</span>
        </div>
        <div style="margin-top: 4px; font-size: 11px; font-weight: 600; color: var(--text-muted);">Preview Tabs:</div>
        <div class="spotlight-preview-tabs-list">
          ${tabsListHtml}
        </div>
      </div>
    `;
    actionsHtml = `
      <div class="spotlight-preview-actions">
        <button class="spotlight-action-btn primary" id="btnSpotlightPrimaryAction">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"></polyline><polyline points="23 20 23 14 17 14"></polyline><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path></svg>
          Restore All Tabs (${item.tabCount})
        </button>
        <button class="spotlight-action-btn secondary" id="btnSpotlightViewSessionModal">
          View in Session Manager
        </button>
      </div>
    `;
  } else if (item.type === 'action') {
    detailsHtml = `
      <div class="spotlight-preview-details">
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Command</span>
          <span class="spotlight-preview-val">System Operation</span>
        </div>
        ${item.shortcut ? `
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Keyboard Shortcut</span>
          <span class="spotlight-preview-val"><kbd class="mac-kbd">${escapeHtml(item.shortcut)}</kbd></span>
        </div>` : ''}
        <div class="spotlight-preview-row">
          <span class="spotlight-preview-label">Action Target</span>
          <span class="spotlight-preview-val" style="font-size: 11px;">${escapeHtml(item.subtitle)}</span>
        </div>
      </div>
    `;
    actionsHtml = `
      <div class="spotlight-preview-actions">
        <button class="spotlight-action-btn primary" id="btnSpotlightPrimaryAction">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          Run Command
        </button>
      </div>
    `;
  }

  previewContainer.innerHTML = `
    <div class="spotlight-preview-card">
      <div class="spotlight-preview-top">
        <div class="spotlight-preview-icon-large">${iconLarge}</div>
        <div class="spotlight-preview-title-group">
          <div class="spotlight-preview-title">${escapeHtml(item.title)}</div>
          <div class="spotlight-preview-type">${escapeHtml(item.category)}</div>
        </div>
      </div>
      ${detailsHtml}
      ${actionsHtml}
    </div>
  `;

  const btnPrimary = document.getElementById('btnSpotlightPrimaryAction');
  if (btnPrimary) {
    btnPrimary.addEventListener('click', () => executeSpotlightItem(item));
  }

  const btnCopy = document.getElementById('btnSpotlightCopyUrl');
  if (btnCopy && item.url) {
    btnCopy.addEventListener('click', () => {
      navigator.clipboard.writeText(item.url).then(() => {
        showToast('📋 Copied URL to clipboard');
      });
    });
  }

  const btnViewSess = document.getElementById('btnSpotlightViewSessionModal');
  if (btnViewSess) {
    btnViewSess.addEventListener('click', () => {
      closeSpotlight();
      switchMainDashView('sessions');
    });
  }
}

function executeSpotlightItem(item, isSecondary = false) {
  if (!item) return;

  closeSpotlight();

  if (item.type === 'tab') {
    if (state.isChromeExtension && typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.update(item.raw.id, { active: true });
      if (item.raw.windowId) {
        chrome.windows.update(item.raw.windowId, { focused: true });
      }
    } else {
      switchMainDashView('opentabs');
      showToast(`Switched to tab "${item.title}"`);
    }
  } else if (item.type === 'bookmark') {
    if (item.url) {
      if (isSecondary || !state.isChromeExtension) {
        window.open(item.url, '_blank');
      } else {
        chrome.tabs.create({ url: item.url });
      }
      showToast(`Opening "${item.title}"`);
    }
  } else if (item.type === 'folder') {
    openFolderViewer(item.raw.id);
  } else if (item.type === 'session') {
    if (item.tabs && item.tabs.length > 0) {
      item.tabs.forEach(t => {
        if (state.isChromeExtension && typeof chrome !== 'undefined' && chrome.tabs) {
          chrome.tabs.create({ url: t.url });
        } else {
          window.open(t.url, '_blank');
        }
      });
      showToast(`🚀 Restored ${item.tabs.length} tabs from "${item.title}"`);
    }
  } else if (item.type === 'action') {
    if (typeof item.actionFn === 'function') {
      item.actionFn();
    }
  }
}

function executeSpotlightWebSearch(query, engine = 'google') {
  if (!query || !query.trim()) return;
  const q = encodeURIComponent(query.trim());
  let url = `https://www.google.com/search?q=${q}`;
  if (engine === 'duckduckgo') url = `https://duckduckgo.com/?q=${q}`;
  if (engine === 'github') url = `https://github.com/search?q=${q}`;
  if (engine === 'mdn') url = `https://developer.mozilla.org/search?q=${q}`;
  if (engine === 'youtube') url = `https://www.youtube.com/results?search_query=${q}`;

  closeSpotlight();
  window.open(url, '_blank');
}

function setupSpotlightCommandBar() {
  const overlay = document.getElementById('spotlightOverlay');
  const input = document.getElementById('spotlightInput');
  const clearBtn = document.getElementById('spotlightClearBtn');
  const filterBar = document.getElementById('spotlightFilterBar');
  const scopeBadge = document.getElementById('spotlightScopeBadge');

  if (input) {
    input.addEventListener('input', () => {
      spotlightActiveIndex = 0;
      renderSpotlight();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (spotlightCurrentResults.length > 0) {
          spotlightActiveIndex = (spotlightActiveIndex + 1) % spotlightCurrentResults.length;
          renderSpotlightSelectionOnly();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (spotlightCurrentResults.length > 0) {
          spotlightActiveIndex = (spotlightActiveIndex - 1 + spotlightCurrentResults.length) % spotlightCurrentResults.length;
          renderSpotlightSelectionOnly();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (spotlightCurrentResults.length > 0 && spotlightCurrentResults[spotlightActiveIndex]) {
          executeSpotlightItem(spotlightCurrentResults[spotlightActiveIndex], e.metaKey || e.ctrlKey);
        } else {
          const q = input.value.trim();
          if (q) {
            executeSpotlightWebSearch(q, state.searchEngine || 'google');
          }
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSpotlight();
      } else if (e.key === 'Backspace' && input.value === '' && spotlightCurrentFilter !== 'all') {
        spotlightCurrentFilter = 'all';
        updateSpotlightFilterUI();
        renderSpotlight();
      }
    });
  }

  if (clearBtn && input) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      input.focus();
      renderSpotlight();
    });
  }

  if (scopeBadge) {
    scopeBadge.addEventListener('click', () => {
      spotlightCurrentFilter = 'all';
      updateSpotlightFilterUI();
      renderSpotlight();
      if (input) input.focus();
    });
  }

  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const chip = e.target.closest('.spotlight-filter-chip');
      if (!chip) return;
      const f = chip.getAttribute('data-filter') || 'all';
      spotlightCurrentFilter = f;
      updateSpotlightFilterUI();
      spotlightActiveIndex = 0;
      renderSpotlight();
      if (input) input.focus();
    });
  }

  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeSpotlight();
      }
    });
  }
}

// ==========================================================================
// 4.1 RESPONSIVE DOCK ENGINE & HIGH-DPI OVERFLOW ADAPTATION
// ==========================================================================
function setupResponsiveDockEngine() {
  const container = document.getElementById('macosDockContainer');
  const viewport = document.getElementById('macosDockViewport');
  const dock = document.getElementById('macosDock');
  const btnScrollLeft = document.getElementById('btnDockScrollLeft');
  const btnScrollRight = document.getElementById('btnDockScrollRight');
  const btnCollapseHandle = document.getElementById('btnDockCollapseHandle');
  const minibarTrigger = document.getElementById('dockMinibarTrigger');
  const moreStackItem = document.getElementById('dockItemMoreStack');
  const moreCountBadge = document.getElementById('dockMoreCountBadge');
  const morePopover = document.getElementById('dockMorePopover');
  const btnPopoverClose = document.getElementById('btnDockPopoverClose');
  const btnToggleDockMode = document.getElementById('btnToggleDockMode');
  const textToggleDockMode = document.getElementById('textToggleDockMode');

  const popoverBtnHistory = document.getElementById('popoverBtnHistory');
  const popoverBtnExtensions = document.getElementById('popoverBtnExtensions');
  const popoverBtnDownloads = document.getElementById('popoverBtnDownloads');
  const popoverBtnTheme = document.getElementById('popoverBtnTheme');

  if (!container || !viewport || !dock) return;

  // Restore Minimized State on Launch
  if (state.dockMinimized) {
    container.classList.add('is-minimized');
    if (minibarTrigger) minibarTrigger.classList.remove('hidden');
  }

  // Edge Fade Masks & Overflow State Detector
  function updateDockOverflowFades() {
    if (!viewport || !container) return;
    const scrollLeft = Math.ceil(viewport.scrollLeft);
    const scrollWidth = viewport.scrollWidth;
    const clientWidth = viewport.clientWidth;
    const maxScroll = scrollWidth - clientWidth;

    const hasOverflow = scrollWidth > clientWidth + 2;
    const hasLeft = hasOverflow && scrollLeft > 6;
    const hasRight = hasOverflow && scrollLeft < maxScroll - 6;

    if (hasLeft) {
      container.classList.add('has-overflow-left');
    } else {
      container.classList.remove('has-overflow-left');
    }

    if (hasRight) {
      container.classList.add('has-overflow-right');
    } else {
      container.classList.remove('has-overflow-right');
    }
  }

  // Dynamic Layout Mode Evaluator (Auto-Stack vs Full-Scroll)
  function updateDockResponsiveLayout() {
    const screenWidth = window.innerWidth;
    const collapsibleItems = dock.querySelectorAll('.dock-collapsible-item');
    const secondaryDividers = dock.querySelectorAll('.dock-divider-secondary');

    const shouldStack = (state.dockOverflowMode === 'stack') || 
                        (state.dockOverflowMode === 'auto' && screenWidth <= 640);

    if (shouldStack) {
      collapsibleItems.forEach(item => item.classList.add('hidden'));
      secondaryDividers.forEach(div => div.classList.add('hidden'));
      if (moreStackItem) {
        moreStackItem.classList.remove('hidden');
        if (moreCountBadge) {
          moreCountBadge.textContent = `+${collapsibleItems.length}`;
        }
      }
      if (textToggleDockMode) {
        textToggleDockMode.textContent = 'Switch to Scrollable Dock';
      }
    } else {
      collapsibleItems.forEach(item => item.classList.remove('hidden'));
      secondaryDividers.forEach(div => div.classList.remove('hidden'));
      if (moreStackItem) {
        moreStackItem.classList.add('hidden');
      }
      if (morePopover) {
        morePopover.classList.add('hidden');
      }
      if (textToggleDockMode) {
        textToggleDockMode.textContent = 'Switch to Compact Stacked Dock';
      }
    }

    // Recalculate overflow indicators after layout DOM settles
    requestAnimationFrame(() => {
      updateDockOverflowFades();
    });
  }

  // Scroll Chevrons
  if (btnScrollLeft) {
    btnScrollLeft.addEventListener('click', (e) => {
      e.stopPropagation();
      viewport.scrollBy({ left: -120, behavior: 'smooth' });
      setTimeout(updateDockOverflowFades, 200);
    });
  }

  if (btnScrollRight) {
    btnScrollRight.addEventListener('click', (e) => {
      e.stopPropagation();
      viewport.scrollBy({ left: 120, behavior: 'smooth' });
      setTimeout(updateDockOverflowFades, 200);
    });
  }

  // Scroll Viewport Listeners
  viewport.addEventListener('scroll', () => {
    updateDockOverflowFades();
  }, { passive: true });

  // Mouse wheel horizontal translation on dock
  viewport.addEventListener('wheel', (e) => {
    if (viewport.scrollWidth > viewport.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      viewport.scrollLeft += e.deltaY;
      updateDockOverflowFades();
    }
  }, { passive: false });

  // Touch Active Indicator for mobile / touchscreens
  let touchTimeout = null;
  viewport.addEventListener('touchstart', () => {
    container.classList.add('touch-active');
    if (touchTimeout) clearTimeout(touchTimeout);
  }, { passive: true });

  viewport.addEventListener('touchend', () => {
    if (touchTimeout) clearTimeout(touchTimeout);
    touchTimeout = setTimeout(() => {
      container.classList.remove('touch-active');
    }, 2000);
  }, { passive: true });

  // Collapse / Expand Pill Handle
  if (btnCollapseHandle) {
    btnCollapseHandle.addEventListener('click', (e) => {
      e.stopPropagation();
      state.dockMinimized = true;
      container.classList.add('is-minimized');
      if (minibarTrigger) minibarTrigger.classList.remove('hidden');
      if (morePopover) morePopover.classList.add('hidden');
      storageProvider.set({ dockMinimized: true });
      showToast('Dock minimized — tap bottom bar to restore');
    });
  }

  // Minibar Trigger Click or Hover to Restore
  if (minibarTrigger) {
    const restoreDock = (e) => {
      if (e) e.stopPropagation();
      state.dockMinimized = false;
      container.classList.remove('is-minimized');
      minibarTrigger.classList.add('hidden');
      storageProvider.set({ dockMinimized: false });
      updateDockResponsiveLayout();
    };
    minibarTrigger.addEventListener('click', restoreDock);
    minibarTrigger.addEventListener('mouseenter', restoreDock);
  }

  // "+N More" Stack Icon & Popover Menu
  if (moreStackItem) {
    moreStackItem.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!morePopover) return;
      const isHidden = morePopover.classList.contains('hidden');
      if (isHidden) {
        morePopover.classList.remove('hidden');
      } else {
        morePopover.classList.add('hidden');
      }
    });
  }

  if (btnPopoverClose && morePopover) {
    btnPopoverClose.addEventListener('click', (e) => {
      e.stopPropagation();
      morePopover.classList.add('hidden');
    });
  }

  // Close Popover on Outside Click
  document.addEventListener('click', (e) => {
    if (morePopover && !morePopover.classList.contains('hidden')) {
      if (!morePopover.contains(e.target) && !moreStackItem.contains(e.target)) {
        morePopover.classList.add('hidden');
      }
    }
  });

  // Popover Actions
  if (popoverBtnHistory) {
    popoverBtnHistory.addEventListener('click', () => {
      if (morePopover) morePopover.classList.add('hidden');
      if (state.isChromeExtension && chrome.tabs) chrome.tabs.create({ url: 'chrome://history' });
      else showToast('Chrome History available in extension mode');
    });
  }

  if (popoverBtnExtensions) {
    popoverBtnExtensions.addEventListener('click', () => {
      if (morePopover) morePopover.classList.add('hidden');
      if (state.isChromeExtension && chrome.tabs) chrome.tabs.create({ url: 'chrome://extensions' });
      else showToast('Chrome Extensions available in extension mode');
    });
  }

  if (popoverBtnDownloads) {
    popoverBtnDownloads.addEventListener('click', () => {
      if (morePopover) morePopover.classList.add('hidden');
      if (state.isChromeExtension && chrome.tabs) chrome.tabs.create({ url: 'chrome://downloads' });
      else showToast('Chrome Downloads available in extension mode');
    });
  }

  if (popoverBtnTheme) {
    popoverBtnTheme.addEventListener('click', () => {
      if (morePopover) morePopover.classList.add('hidden');
      const modal = document.getElementById('themeModal');
      if (modal) modal.classList.remove('hidden');
    });
  }

  // Toggle Dock Display Mode between Scroll and Stack
  if (btnToggleDockMode) {
    btnToggleDockMode.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.dockOverflowMode === 'stack') {
        state.dockOverflowMode = 'scroll';
        showToast('Dock set to Scrollable mode');
      } else {
        state.dockOverflowMode = 'stack';
        showToast('Dock set to Compact Stacked mode');
      }
      storageProvider.set({ dockOverflowMode: state.dockOverflowMode });
      updateDockResponsiveLayout();
    });
  }

  // Window Resize & Viewport Mutation Tracking
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      updateDockResponsiveLayout();
    }, 60);
  });

  // Initial Run
  updateDockResponsiveLayout();
}

