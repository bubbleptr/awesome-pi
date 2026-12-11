import { afterEach, describe, expect, test } from 'bun:test';
import { Window, type HTMLButtonElement, type HTMLMetaElement } from 'happy-dom';
import { applyTheme, initializeTheme, resolveTheme, THEME_KEY } from '../src/scripts/theme';

const windows: Window[] = [];
afterEach(() => {
  for (const win of windows.splice(0)) win.happyDOM.abort();
});

function createWin(prefersDark = false, stored: string | null = null) {
  let changeListener: ((event: { matches: boolean }) => void) | null = null;
  let currentMatches = prefersDark;
  const win = new Window({ url: 'https://example.com/' });
  windows.push(win);
  if (stored !== null) win.localStorage.setItem(THEME_KEY, stored);
  Object.defineProperty(win, 'matchMedia', {
    configurable: true,
    value: () => ({
      get matches() { return currentMatches; },
      addEventListener: (_event: string, listener: (event: { matches: boolean }) => void) => {
        changeListener = listener;
      },
      removeEventListener: () => { changeListener = null; },
    }),
  });
  win.document.head.innerHTML = '<meta name="theme-color" content="#ffffff">';
  win.document.body.innerHTML = '<button type="button" data-theme-toggle aria-label="Switch color theme">Theme</button>';
  return {
    win,
    triggerSystemChange(nextDark: boolean) {
      currentMatches = nextDark;
      changeListener?.({ matches: nextDark });
    },
  };
}

describe('theme controller', () => {
  test('resolves theme from explicit storage first, falling back to system preference', () => {
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('invalid', true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
    expect(resolveTheme(null, true)).toBe('dark');
  });

  test('applies theme to documentElement and updates theme-color meta', () => {
    const { win } = createWin();
    const meta = win.document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!;
    applyTheme(win.document as unknown as Document, 'dark');
    expect(win.document.documentElement.dataset.theme).toBe('dark');
    expect(win.document.documentElement.dataset.themeSwitching).toBeUndefined();
    expect(meta.getAttribute('content')).toBe('#121714');

    applyTheme(win.document as unknown as Document, 'light');
    expect(win.document.documentElement.dataset.theme).toBe('light');
    expect(win.document.documentElement.dataset.themeSwitching).toBeUndefined();
    expect(meta.getAttribute('content')).toBe('#ffffff');
  });

  test('toggles theme on button click, persists to localStorage, and updates aria-pressed', () => {
    const { win, triggerSystemChange } = createWin(false);
    initializeTheme(win.document as unknown as Document, win as unknown as globalThis.Window);
    const button = win.document.querySelector<HTMLButtonElement>('[data-theme-toggle]')!;

    expect(button.getAttribute('aria-pressed')).toBe('false');
    button.click();
    expect(win.document.documentElement.dataset.theme).toBe('dark');
    expect(win.localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(button.getAttribute('aria-pressed')).toBe('true');

    // Explicit preference is preserved when OS preference flips.
    triggerSystemChange(false);
    expect(win.document.documentElement.dataset.theme).toBe('dark');

    button.click();
    expect(win.document.documentElement.dataset.theme).toBe('light');
    expect(win.localStorage.getItem(THEME_KEY)).toBe('light');
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  test('follows OS color-scheme changes when no explicit preference is saved', () => {
    const { win, triggerSystemChange } = createWin(false);
    initializeTheme(win.document as unknown as Document, win as unknown as globalThis.Window);
    expect(win.document.documentElement.dataset.theme).toBeUndefined();

    triggerSystemChange(true);
    expect(win.document.querySelector('[data-theme-toggle]')!.getAttribute('aria-pressed')).toBe('true');
    expect(win.document.querySelector('meta[name="theme-color"]')!.getAttribute('content')).toBe('#121714');
  });
});
