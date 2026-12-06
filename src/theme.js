// Light or dark. index.html picks the first one before the page paints: the saved choice, else
// the phone's setting. Colours live in style.css ([data-theme="light"]).
const KEY = 'iqme-theme';

function saved() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'light' ? '#f1f5f9' : '#0f172a';
}

/** The switch: flip the mode and remember it, so the phone's setting no longer decides. */
export function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(next);
  try { localStorage.setItem(KEY, next); } catch { /* private mode: still applies for this visit */ }
}

/** Until someone uses the switch, follow the phone when its setting changes. */
export function followSystemTheme() {
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    if (!saved()) applyTheme(e.matches ? 'light' : 'dark');
  });
}

/** Markup for the sun/moon button; CSS shows the icon for the mode it switches to. */
export const themeToggleMarkup = `
  <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch between light and dark">
    <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
    <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
  </button>`;
