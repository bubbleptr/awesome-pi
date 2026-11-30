export const THEME_KEY = 'pi-index-theme';
export type ThemeMode = 'light' | 'dark';

const LIGHT_META = '#ffffff';
const DARK_META = '#121714';

export function resolveTheme(stored: string | null | undefined, prefersDark: boolean): ThemeMode {
  if (stored === 'light' || stored === 'dark') return stored;
  return prefersDark ? 'dark' : 'light';
}

function syncMeta(document: Document, theme: ThemeMode): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? DARK_META : LIGHT_META);
}

function syncToggle(document: Document, theme: ThemeMode): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  }
  syncMeta(document, theme);
}

export function applyTheme(document: Document, theme: ThemeMode): void {
  const root = document.documentElement;
  root.dataset.themeSwitching = 'true';
  root.dataset.theme = theme;
  // Flush style recalculation before re-enabling transitions so theme changes don't cascade unevenly.
  void root.offsetHeight;
  delete root.dataset.themeSwitching;
  syncToggle(document, theme);
}

function readStoredTheme(window: Window): string | null {
  try {
    return window.localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function writeStoredTheme(window: Window, theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* Ignore storage failures in private browsing or locked contexts. */
  }
}

export function initializeTheme(document: Document, window: Window): void {
  const media = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  const initial = resolveTheme(readStoredTheme(window), media?.matches ?? false);
  syncToggle(document, initial);

  media?.addEventListener?.('change', event => {
    const stored = readStoredTheme(window);
    if (stored === 'light' || stored === 'dark') return;
    syncToggle(document, event.matches ? 'dark' : 'light');
  });

  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    button.addEventListener('click', () => {
      const current = resolveTheme(
        document.documentElement.dataset.theme ?? readStoredTheme(window),
        media?.matches ?? false,
      );
      const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
      writeStoredTheme(window, next);
      applyTheme(document, next);
    });
  }
}
