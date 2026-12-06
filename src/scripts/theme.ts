const STORAGE_KEY = 'theme';

type Theme = 'dark' | 'light';

function storedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function initTheme() {
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const buttons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]'),
  );

  const syncButtons = () => {
    const pressed = String(root.classList.contains('dark'));
    buttons.forEach((button) => button.setAttribute('aria-pressed', pressed));
  };

  const applyTheme = (theme: Theme) => {
    // `color-scheme` follows the class via the :root/.dark rules in
    // global.css, so toggling the class is the only switch needed here.
    root.classList.toggle('dark', theme === 'dark');
    syncButtons();
  };

  // The inline no-FOUC script in <head> has already applied the resolved
  // theme (saved -> system -> light) before paint. Re-applying the same
  // resolution keeps this module correct if it ever runs standalone.
  applyTheme(storedTheme() ?? systemTheme());

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const next: Theme = root.classList.contains('dark') ? 'light' : 'dark';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Storage may be unavailable (e.g. private mode); the toggle
        // still applies for this session.
      }
      applyTheme(next);
    });
  });

  // Follow system changes only while no explicit choice is stored.
  media.addEventListener('change', (event) => {
    if (storedTheme()) return;
    applyTheme(event.matches ? 'dark' : 'light');
  });
}

// Bind once even if this module is ever included more than once (the toggle
// is rendered in both current nav variants until the Task 4 restructure).
const globalWindow = window as unknown as Record<string, unknown>;
if (!globalWindow.__mkThemeInitialized) {
  globalWindow.__mkThemeInitialized = true;
  initTheme();
}
