import { describe, expect, test } from 'bun:test';
import { loadPublishedCatalog } from '../src/lib/published-routes';
import {
  addedDateFor,
  addedKey,
  emptyAddedSnapshot,
  isRecentlyAdded,
  loadAddedSnapshot,
  parseAddedSnapshot,
} from '../src/lib/added';

describe('recently added snapshot', () => {
  test('builds a stable resource key from name and url', () => {
    expect(addedKey({ name: 'pi-web-access', url: 'https://github.com/nicobailon/pi-web-access' })).toBe(
      'pi-web-access|https://github.com/nicobailon/pi-web-access',
    );
  });

  test('parses valid snapshots, provides empty fallback, and rejects malformed JSON', () => {
    expect(emptyAddedSnapshot()).toEqual({ generatedAt: '', entries: {} });
    const parsed = parseAddedSnapshot('{"generatedAt":"2026-11-30","entries":{"a|https://a.dev":"2026-11-29"}}');
    expect(parsed).toEqual({ generatedAt: '2026-11-30', entries: { 'a|https://a.dev': '2026-11-29' } });
    expect(() => parseAddedSnapshot('{bad json')).toThrow();
    expect(addedDateFor({ name: 'a', url: 'https://a.dev' }, parsed)).toBe('2026-11-29');
    expect(addedDateFor({ name: 'missing', url: 'https://a.dev' }, parsed)).toBeNull();
  });

  test('evaluates recently added window boundaries deterministically', () => {
    expect(isRecentlyAdded('2026-11-29', '2026-11-29', 14)).toBe(true);
    expect(isRecentlyAdded('2026-11-15', '2026-11-29', 14)).toBe(true);
    expect(isRecentlyAdded('2026-11-14', '2026-11-29', 14)).toBe(false);
    expect(isRecentlyAdded('2026-12-01', '2026-11-29', 14)).toBe(false);
    expect(isRecentlyAdded(null, '2026-11-29', 14)).toBe(false);
    expect(isRecentlyAdded('invalid', '2026-11-29', 14)).toBe(false);
  });

  test('covers every resource in the published catalog with a YYYY-MM-DD date', () => {
    const catalog = loadPublishedCatalog();
    const snapshot = loadAddedSnapshot();
    expect(snapshot.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}/);
    for (const resource of catalog.resources) {
      const date = addedDateFor(resource, snapshot);
      expect(date, `missing added date for ${resource.name}`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
