import { describe, expect, test } from 'bun:test';
import { createCatalog } from '../src/lib/catalog';
import { directoryOrder, directoryPages, directoryPath, directoryStaticPaths, PAGE_SIZE } from '../src/lib/directory-paths';
import { loadPublishedCatalog } from '../src/lib/published-routes';

function packageCatalog(size: number) {
  const packages = Array.from({ length: size }, (_, i) => `- [Tool ${i}](https://example.com/${i}) - A tool.`);
  const markdown = [
    '## Packages', '### Subagents', ...packages,
    '### Code Review', packages[0], // Same resource, second category.
    '## Editor Integration', '- [Editor](https://example.com/editor) - An editor.',
  ].join('\n');
  return createCatalog({ en: markdown, zh: markdown });
}

describe('all-resources order', () => {
  test('interleaves kinds proportionally without changing the input or breaking ties', () => {
    const items = Object.freeze(['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'c1'].map(id => ({ id, kind: id[0] })));
    expect(directoryOrder(items).map(item => item.id)).toEqual(['a1', 'b1', 'a2', 'c1', 'a3', 'b2', 'a4']);
    // Both c1 and a2 are at the midpoint. Keep their input order.
    const tied = [items[0], items[6], items[1], items[2]];
    expect(directoryOrder(tied)).toEqual(tied);
    expect(directoryOrder([])).toEqual([]);
  });

  test('lists every published resource once, keeps each kind in order and avoids duplicate package pages', () => {
    const { resources } = loadPublishedCatalog();
    const ordered = directoryOrder(resources);
    expect(ordered).toHaveLength(resources.length);
    expect(new Set(ordered.map(item => item.id)).size).toBe(resources.length);
    for (const kind of new Set(resources.map(item => item.kind))) {
      expect(ordered.filter(item => item.kind === kind)).toEqual(resources.filter(item => item.kind === kind));
    }
    const packages = resources.filter(item => item.kind === 'packages');
    for (let start = 0; start < packages.length; start += PAGE_SIZE) {
      expect(ordered.slice(start, start + PAGE_SIZE)).not.toEqual(packages.slice(start, start + PAGE_SIZE));
    }
  });
});

describe('directory paths', () => {
  test('uses localized paths at each depth and omits page one', () => {
    const { categories } = packageCatalog(1);
    expect(directoryPath('en')).toBe('/directory/');
    expect(directoryPath('zh')).toBe('/zh/directory/');
    expect(directoryPath('zh', 'all', 2)).toBe('/zh/directory/page/2/');
    expect(directoryPath('en', 'packages')).toBe('/directory/packages/');
    expect(directoryPath('zh', 'packages', 3)).toBe('/zh/directory/packages/page/3/');
    expect(directoryPath('en', 'subagents', 1, categories)).toBe('/directory/packages/subagents/');
    expect(directoryPath('zh', 'subagents', 2, categories)).toBe('/zh/directory/packages/subagents/page/2/');
  });

  test('resolves a sole subcategory to its kind without generating a duplicate listing', () => {
    const catalog = packageCatalog(1);
    expect(directoryPath('zh', 'editor-integration', 1, catalog.categories)).toBe('/zh/directory/integrations/');
    expect(directoryPages(catalog).map(item => item.category)).toEqual([
      'all', 'packages', 'integrations', 'subagents', 'code-review',
    ]);
  });

  test('counts resources once per listing and never adds a trailing empty page', () => {
    expect(PAGE_SIZE).toBe(24);
    const pages = directoryPages(packageCatalog(PAGE_SIZE));
    expect(pages.filter(({ page }) => page > 1)).toEqual([{ category: 'all', page: 2 }]);
    const larger = directoryPages(packageCatalog(PAGE_SIZE + 1));
    expect(larger.filter(({ page }) => page > 1)).toEqual([
      { category: 'all', page: 2 }, { category: 'packages', page: 2 }, { category: 'subagents', page: 2 },
    ]);
  });

  test('every published category resolves to a unique static path in both locales', () => {
    const catalog = loadPublishedCatalog();
    const paths = directoryStaticPaths(catalog);
    expect(paths[0]).toEqual({ params: { path: undefined }, props: { category: 'all', page: 1 } });
    for (const locale of ['en', 'zh'] as const) {
      const urls = new Set(paths.map(({ params }) =>
        directoryPath(locale) + (params.path ? `${params.path}/` : ''),
      ));
      expect(urls.size).toBe(paths.length);
      for (const { props } of paths) {
        expect(urls.has(directoryPath(locale, props.category, props.page, catalog.categories))).toBe(true);
      }
      for (const { id } of catalog.categories) {
        expect(urls.has(directoryPath(locale, id, 1, catalog.categories))).toBe(true);
      }
    }
  });
});
