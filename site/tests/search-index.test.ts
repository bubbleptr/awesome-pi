import { describe, expect, test } from 'bun:test';
import { addedDateFor } from '../src/lib/added';
import { addedSnapshot, buildSearchIndex, catalog, homeSections, searchEntry } from '../src/lib/directory-data';
import { filterResources, sortResources } from '../src/lib/filter';
import { buildPublicCatalog } from '../src/lib/public-catalog';
import { resourceCard } from '../src/lib/resource-card';
import { searchable, type SearchIndex } from '../src/lib/search-index';
import { GET } from '../src/pages/search-index.json';

const { entries, categories } = buildSearchIndex();
const published = buildPublicCatalog();

describe('directory search index', () => {
  test('ships one bilingual card per resource in directory order, without duplicate search text', async () => {
    const response = GET();
    expect(response.headers.get('Content-Type')).toContain('application/json');
    const index = await response.json() as SearchIndex;
    expect(index.categories).toEqual(catalog.categories);
    expect(index.entries).toHaveLength(catalog.resources.length);
    for (const [position, entry] of index.entries.entries()) {
      const resource = catalog.resources[position];
      const pkg = published.packages[position];
      expect(entry).toEqual(searchEntry(resource));
      expect(entry).not.toHaveProperty('searchText');
      expect(entry).toMatchObject({
        index: position, id: pkg.id, name: pkg.name, url: pkg.projectUrl,
        kind: pkg.kind, categories: pkg.categories, descriptions: pkg.descriptions, install: pkg.install,
        stars: pkg.stars, downloads: pkg.weeklyDownloads, trend: pkg.weeklyTrendPercent,
        added: addedDateFor(resource, addedSnapshot), guide: pkg.guideUrl ? new URL(pkg.guideUrl).pathname : null,
      });
    }
  });

  test('matches the public catalog for multilingual queries, category labels, installs and kinds', () => {
    const rows = entries.map(entry => searchable(entry, categories));
    for (const filters of [
      { q: 'BRAVE 网页', category: 'all' },
      { q: '网页与搜索', category: 'packages' },
      { q: 'pi install npm:@tintinweb', category: 'subagents' },
      { q: 'web search', category: 'web-access-search' },
      { q: 'durable', category: 'all' },
      { q: 'ＴＨＥＭＥＳ', category: 'themes' },
      { q: 'Brave nonexistent-term', category: 'all' },
    ]) {
      expect(filterResources(rows, filters).map(row => row.id)).toEqual(
        filterResources(published.packages, filters).map(pkg => pkg.id),
      );
    }
  });

  test('popularity alone or unsafe evidence never produces a featured badge', () => {
    const popular = { ...entries[0], downloads: 999999, stars: 999999 };
    for (const featured of [
      undefined,
      { version: '1.0.0', url: 'javascript:alert(1)' },
      { version: '', url: 'https://example.org/results' },
    ]) {
      expect(resourceCard({ ...popular, featured }, 'en', categories, '2026-12-01').featured).toBeNull();
    }
  });
});

describe('home selections', () => {
  test('fills four distinct sections and leaves catalog order intact', () => {
    const sections = homeSections();
    expect(sections.map(section => [section.id, section.resources.length])).toEqual([
      ['newest', 6], ['popular', 6], ['themes', 3], ['clients', 3],
    ]);
    const ids = sections.flatMap(section => section.resources.map(resource => resource.id));
    expect(new Set(ids).size).toBe(ids.length);
    const [newest, popular, themes, clients] = sections.map(section => section.resources.map(resource => searchEntry(resource)));
    expect(newest.every(row => row.added !== null)).toBe(true);
    expect(newest).toEqual(sortResources(newest, 'newest'));
    const packages = entries.filter(row => row.kind === 'packages' && row.downloads !== null);
    expect(popular).toEqual(sortResources(packages, 'downloads').slice(0, 6));
    expect(themes.every(row => row.kind === 'themes')).toBe(true);
    expect(clients.every(row => row.kind === 'clients')).toBe(true);
    expect(catalog.resources.map(resource => resource.id)).toEqual(entries.map(entry => entry.id));
  });
});
