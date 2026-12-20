import { afterEach, describe, expect, test } from 'bun:test';
import { Window, type HTMLAnchorElement } from 'happy-dom';
import { renderKubaiSvg } from '../src/lib/kubai';
import { getSpriteData, type IconName } from '../src/lib/icons';
import { initializeKubaiIcons } from '../src/scripts/kubai-icons';

const windows: Window[] = [];
afterEach(() => {
  for (const win of windows.splice(0)) win.happyDOM.abort();
});

describe('renderKubaiSvg', () => {
  test('renders layered, duotone, and line icons with unique IDs and no placeholder tokens', () => {
    const first = renderKubaiSvg({ style: 'layered', name: 'cloud-sync', size: 30, tone: 'emerald' });
    const second = renderKubaiSvg({ style: 'layered', name: 'cloud-sync', size: 30, tone: 'emerald' });
    const duotone = renderKubaiSvg({ style: 'duotone', name: 'compass', size: 16 });
    const line = renderKubaiSvg({ style: 'line', name: 'globe', size: 15, strokeWidth: 1.85 });

    for (const svg of [first, second, duotone, line]) {
      expect(svg).toStartWith('<svg ');
      expect(svg).not.toContain('__K__');
    }

    expect(first).toContain('data-kubai-icon="layered:cloud-sync"');
    expect(first).toContain('data-tone="emerald"');
    expect(first).toContain('aria-hidden="true"');
    expect(duotone).toContain('data-kubai-icon="duotone:compass"');
    expect(duotone).toContain('kubai-duotone');
    expect(line).toContain('data-kubai-icon="line:globe"');
    expect(line).toContain('kubai-line');

    const ids1 = [...first.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    const ids2 = [...second.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    expect(ids1.length).toBeGreaterThan(0);
    expect(ids2.length).toBe(ids1.length);
    expect(ids1.some(id => ids2.includes(id))).toBe(false);
  });

  test('switches between aria-hidden and accessible img title', () => {
    const hidden = renderKubaiSvg({ style: 'duotone', name: 'book-open', size: 16 });
    expect(hidden).toContain('aria-hidden="true"');
    expect(hidden).not.toContain('<title>');

    const titled = renderKubaiSvg({ style: 'duotone', name: 'book-open', size: 16, title: 'Guides & comparisons' });
    expect(titled).toContain('role="img"');
    expect(titled).toContain('<title>Guides &amp; comparisons</title>');
    expect(titled).not.toContain('aria-hidden="true"');
  });
});

describe('getSpriteData', () => {
  const expectedNames: IconName[] = [
    'search', 'arrow', 'arrow-right', 'arrow-left', 'github', 'copy', 'check',
    'plus', 'globe', 'grid', 'chevron', 'close', 'star', 'download', 'sun', 'moon',
    'shield-check', 'clock', 'play', 'captions', 'fullscreen',
  ];

  test('returns non-empty bodies for all IconName entries and hoists defs outside symbol bodies', () => {
    const { defsHtml, symbols } = getSpriteData();
    const byName = new Map(symbols.map(s => [s.name, s.bodyHtml]));

    for (const name of expectedNames) {
      const body = byName.get(name);
      expect(body, name).toBeDefined();
      expect(body!.trim().length, name).toBeGreaterThan(0);
      expect(body!, name).not.toContain('<defs');
      expect(body!, name).not.toContain('<svg');
    }

    if (defsHtml.length > 0) {
      expect(defsHtml).not.toContain('<defs');
      expect(defsHtml).not.toContain('__K__');
    }
  });
});

describe('initializeKubaiIcons', () => {
  function setupWindow({ finePointer, reducedMotion }: { finePointer: boolean; reducedMotion: boolean }) {
    const win = new Window({ url: 'https://example.com/' });
    windows.push(win);
    Object.defineProperty(win, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({
        matches:
          query.includes('pointer: fine') ? finePointer
            : query.includes('prefers-reduced-motion: reduce') ? reducedMotion
              : false,
        media: query,
        addEventListener() {},
        removeEventListener() {},
      }),
    });
    const svg = renderKubaiSvg({ style: 'line', name: 'plus', size: 15, strokeWidth: 1.85 });
    win.document.body.innerHTML = `<a href="/new" data-kubai-trigger>${svg}<span>Suggest</span></a>`;
    return win;
  }

  test('skips animation initialization when reduced motion is preferred or pointer is coarse', () => {
    for (const opts of [
      { finePointer: true, reducedMotion: true },
      { finePointer: false, reducedMotion: false },
    ]) {
      const win = setupWindow(opts);
      const trigger = win.document.querySelector<HTMLAnchorElement>('[data-kubai-trigger]')!;
      const svg = trigger.querySelector('svg[data-kubai-icon]')!;
      const before = svg.innerHTML;
      initializeKubaiIcons(win.document as unknown as Document, win as unknown as globalThis.Window);
      trigger.dispatchEvent(new win.PointerEvent('pointerenter', { pointerType: 'mouse' }));
      expect(svg.innerHTML).toBe(before);
      expect(svg.hasAttribute('data-variant')).toBe(false);
    }
  });

  test('activates hover controller on mouse pointerenter/pointerleave and preserves native clicks', () => {
    const win = setupWindow({ finePointer: true, reducedMotion: false });
    const trigger = win.document.querySelector<HTMLAnchorElement>('[data-kubai-trigger]')!;
    const svg = trigger.querySelector('svg[data-kubai-icon]')!;

    initializeKubaiIcons(win.document as unknown as Document, win as unknown as globalThis.Window);
    expect(svg.getAttribute('data-variant')).toBe('outline');

    trigger.dispatchEvent(new win.PointerEvent('pointerenter', { pointerType: 'mouse' }));
    trigger.dispatchEvent(new win.PointerEvent('pointerleave', { pointerType: 'mouse' }));

    const click = new win.MouseEvent('click', { bubbles: true, cancelable: true });
    trigger.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(false);
  });
});
