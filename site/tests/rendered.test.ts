import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { Window, type HTMLAnchorElement, type HTMLInputElement } from 'happy-dom';
import { loadStats, statsFor } from '../src/lib/stats';
import { addedDateFor, loadAddedSnapshot } from '../src/lib/added';
import type { Locale } from '../src/lib/catalog';
import { featuredFor } from '../src/lib/curation';
import { directoryOrder, directoryPages, directoryPath, PAGE_SIZE } from '../src/lib/directory-paths';
import { initializeDirectory } from '../src/scripts/directory';
import { renderSearchCard } from '../src/scripts/search-card';
import type { SearchEntry, SearchIndex } from '../src/lib/search-index';
import { loadPublishedCatalog as loadCatalog, getPublishedSlugs, packagePath, publishedRoutes, resolvePublishedResource, routePath, type RouteKind } from '../src/lib/published-routes';
import { getEditorial } from '../src/lib/editorial';

// Static HTML checks must not fetch external iframes, stylesheets, or scripts over the network;
// in-flight loads race with happyDOM.abort() and throw unhandled errors between tests.
const offlineSettings = {
  disableIframePageLoading: true,
  disableCSSFileLoading: true,
  disableJavaScriptFileLoading: true,
};
const createWindow = (url?: string) => new Window(url ? { url, settings: offlineSettings } : { settings: offlineSettings });

const catalog = loadCatalog();
const resourcesById = new Map(catalog.resources.map(resource => [resource.id, resource]));
const stats = loadStats();
const addedSnapshot = loadAddedSnapshot();
const listings = directoryPages(catalog);
const allResources = directoryOrder(catalog.resources);
const directoryGuides = [
  ...getPublishedSlugs('categories').map(slug => ({ kind: 'categories' as const, slug, category: slug })),
  { kind: 'topics' as const, slug: 'pi-durable', category: 'durable' },
];

function checkResourceCards(document: Window['document'], locale: Locale) {
  const cards = [...document.querySelectorAll('#resources .resource[data-resource]')];
  expect(cards).toHaveLength(document.querySelectorAll('[data-resource]').length);
  for (const row of cards) {
    const resource = resourcesById.get(row.id)!;
    expect(resource, row.id).toBeDefined();
    expect(row.hasAttribute('hidden')).toBe(false);
    expect(row.hasAttribute('data-search')).toBe(false);
    expect(row.getAttribute('data-kind')).toBe(resource.kind);
    expect(row.getAttribute('data-categories')).toBe(resource.categories.join(' '));
    const detail = packagePath(resource, locale);
    const title = row.querySelector('h3 a');
    expect(title?.getAttribute('href')).toBe(detail ?? resource.url);
    if (detail) expect(title?.classList.contains('package-link')).toBe(true);
    if (['github.com', 'www.github.com', 'www.npmjs.com', 'npmjs.com'].includes(new URL(resource.url).hostname)) {
      expect(row.querySelector('[data-repo-link]')?.getAttribute('href')).toBe(resource.url);
    }
    expect(row.querySelector('[data-copy]')?.getAttribute('data-copy') ?? null).toBe(resource.install);
    expect(row.querySelector('.install-command code')?.textContent ?? null).toBe(resource.install);
    for (const description of resource.descriptions[locale]) expect(row.textContent).toContain(description);
    const metrics = statsFor(resource, stats);
    expect(row.getAttribute('data-stars')).toBe(metrics.stars === null ? null : String(metrics.stars));
    expect(row.getAttribute('data-downloads')).toBe(metrics.weekly === null ? null : String(metrics.weekly));
    expect(row.getAttribute('data-trend')).toBe(metrics.trend === null ? null : String(metrics.trend));
    expect(row.getAttribute('data-added')).toBe(addedDateFor(resource, addedSnapshot));
    expect(row.querySelector('.resource-stats') !== null).toBe(metrics.stars !== null || metrics.weekly !== null);
    const featured = featuredFor(resource);
    const evidence = row.querySelector('.resource-featured');
    expect(evidence?.getAttribute('href') ?? null).toBe(featured?.url ?? null);
    if (featured) expect(evidence?.textContent).toContain(featured.version);
  }
  return cards.map(card => card.id);
}

describe('generated static pages', () => {
  for (const [locale, path] of [['en', '../dist/index.html'], ['zh', '../dist/zh/index.html']] as const) {
    test(`${locale} includes exactly one pageview tracker`, () => {
      const win = createWindow();
      try {
        win.document.write(readFileSync(new URL(path, import.meta.url), 'utf8'));
        const trackers = win.document.querySelectorAll('script[data-domain]');
        expect(trackers).toHaveLength(1);
      } finally {
        win.happyDOM.abort();
      }
    });

    test(`${locale} home features a selection and links to the full directory before JavaScript runs`, () => {
      const html = readFileSync(new URL(path, import.meta.url), 'utf8');
      const win = createWindow();
      win.document.write(html);
      expect(win.document.documentElement.lang).toBe(locale === 'zh' ? 'zh-CN' : 'en');
      expect(win.document.title).toContain('Pi Index');
      expect(win.document.querySelectorAll('h1')).toHaveLength(1);
      expect(win.document.querySelector('meta[name="description"]')?.getAttribute('content')?.length).toBeGreaterThan(30);
      const canonical = win.document.querySelector('link[rel="canonical"]')?.getAttribute('href');
      expect(canonical).toBe(`https://piindex.dev/${locale === 'zh' ? 'zh/' : ''}`);
      const socialImage = 'https://piindex.dev/og-image-v4.png';
      expect(win.document.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(socialImage);
      const image = readFileSync(new URL('../dist/og-image-v4.png', import.meta.url));
      expect(image.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      expect(win.document.querySelector('meta[property="og:image:width"]')?.getAttribute('content')).toBe(String(image.readUInt32BE(16)));
      expect(win.document.querySelector('meta[property="og:image:height"]')?.getAttribute('content')).toBe(String(image.readUInt32BE(20)));
      expect(win.document.querySelector('meta[property="og:image:type"]')?.getAttribute('content')).toBe('image/png');
      expect(win.document.querySelector('meta[property="og:image:alt"]')?.getAttribute('content')).toContain('Pi Index');
      expect(win.document.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe('summary_large_image');
      expect(win.document.querySelector('meta[name="twitter:image"]')?.getAttribute('content')).toBe(socialImage);
      for (const link of win.document.querySelectorAll('link[rel="alternate"]')) expect(link.getAttribute('href')).toStartWith('https://');
      const ldJsonScript = win.document.querySelector('script[type="application/ld+json"]');
      expect(ldJsonScript).not.toBeNull();
      const ldJson = JSON.parse(ldJsonScript!.textContent || '{}');
      expect(ldJson['@context']).toBe('https://schema.org');
      expect(Array.isArray(ldJson['@graph'])).toBe(true);
      const websiteEntity = ldJson['@graph'].find((item: { '@type': string }) => item['@type'] === 'WebSite');
      expect(websiteEntity).toBeDefined();
      expect(websiteEntity.url).toBe('https://piindex.dev/');
      const pageEntity = ldJson['@graph'].find((item: { '@type': string }) => item['@type'] === 'CollectionPage');
      expect(pageEntity).toBeDefined();
      expect(pageEntity.url).toBe(canonical);
      expect(pageEntity.inLanguage).toBe(locale === 'zh' ? 'zh-CN' : 'en');
      expect(win.document.querySelector('label[for="search"]')).not.toBeNull();
      expect(win.document.querySelector('input#search')).not.toBeNull();
      expect(win.document.querySelector('label[for="mobile-category"]')).not.toBeNull();
      expect(win.document.querySelector('[data-language]')?.getAttribute('href')).toBe(locale === 'en' ? '/zh/' : '/');
      expect(win.document.querySelector('[data-theme-toggle]')).not.toBeNull();
      expect(win.document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark');
      expect(win.document.querySelector('.github-link')?.getAttribute('aria-label')).toBe('GitHub');
      expect(win.document.querySelector('footer a[href="https://github.com/bubbleptr/awesome-pi/issues/new"]')).not.toBeNull();
      expect(win.document.querySelector('#sort-select option[value="newest"]')).not.toBeNull();
      expect(win.document.querySelector(`.browse-all a[href="${directoryPath(locale)}"]`)).not.toBeNull();
      for (const section of ['newest', 'popular', 'clients', 'themes']) {
        expect(win.document.querySelector(`#resources [data-section="${section}"] [data-resource]`)).not.toBeNull();
      }
      const ids = checkResourceCards(win.document, locale);
      expect(ids.length).toBeLessThan(PAGE_SIZE);
      expect(new Set(ids).size).toBe(ids.length);
      const itemList = ldJson['@graph'].find((item: { '@type': string }) => item['@type'] === 'ItemList');
      expect(itemList?.numberOfItems).toBe(ids.length);
      expect(itemList.itemListElement.map((item: { url: string }) => item.url)).toEqual(ids.map(id => `${canonical}#${id}`));
      expect(win.document.querySelectorAll('.resource-stats').length).toBeGreaterThan(0);
      expect(win.document.querySelector('.stats-updated')).not.toBeNull();
      win.happyDOM.abort();
    });

    test(`${locale} directory pages contain every resource exactly once in mixed directory order`, () => {
      const ids: string[] = [];
      let collapsible = 0;
      for (let page = 1; page <= Math.ceil(catalog.resources.length / PAGE_SIZE); page++) {
        const path = directoryPath(locale, 'all', page);
        const win = createWindow();
        try {
          win.document.write(readFileSync(new URL(`../dist${path}index.html`, import.meta.url), 'utf8'));
          expect(win.document.querySelector('label[for="search"]')).not.toBeNull();
          expect(win.document.querySelector('label[for="mobile-category"]')).not.toBeNull();
          expect(win.document.querySelector('#sort-select option[value="newest"]')).not.toBeNull();
          expect(win.document.querySelectorAll('script[data-domain]')).toHaveLength(1);
          const pageIds = checkResourceCards(win.document, locale);
          expect(pageIds, path).toHaveLength(Math.min(PAGE_SIZE, catalog.resources.length - ids.length));
          ids.push(...pageIds);
          collapsible += win.document.querySelectorAll('.description-collapsible .description-text').length;
        } finally { win.happyDOM.abort(); }
      }
      expect(ids).toEqual(allResources.map(resource => resource.id));
      expect([...ids].sort()).toEqual(catalog.resources.map(resource => resource.id).sort());
      expect(collapsible).toBeGreaterThan(0);
    });

    test(`${locale} category and pagination links work without JavaScript`, () => {
      const route = (category: string, page: number) => directoryPath(locale, category, page, catalog.categories);
      const links = new Set<string>();
      const pageSets = new Set<string>();
      const packageIds: string[] = [];
      for (const { category, page } of listings) {
        const path = route(category, page);
        const html = readFileSync(new URL(`../dist${path}index.html`, import.meta.url), 'utf8');
        const matching = category === 'all' ? allResources : catalog.resources.filter(resource =>
          resource.kind === category || resource.categories.includes(category));
        const ids: string[] = [];
        const pagination: string[] = [];
        const canonical: string[] = [];
        const language: string[] = [];
        const active = new Set<string>();
        // Stream the category variants without building a full DOM for every copy of a card.
        new HTMLRewriter()
          .on('[data-resource]', { element(el) { ids.push(el.getAttribute('id')!); } })
          .on('link[rel="canonical"]', { element(el) { canonical.push(el.getAttribute('href')!); } })
          .on('a[data-language]', { element(el) { language.push(el.getAttribute('href')!); } })
          .on('.pagination a[href]', { element(el) { pagination.push(el.getAttribute('href')!); } })
          .on('a[data-category]', { element(el) {
            const target = route(el.getAttribute('data-category')!, 1);
            expect(el.getAttribute('href'), path).toBe(target);
            if (el.getAttribute('aria-current') === 'true') active.add(el.getAttribute('data-category')!);
            links.add(target);
          } })
          .transform(html);
        expect(canonical, path).toEqual([`https://piindex.dev${path}`]);
        expect(language, path).toEqual([directoryPath(locale === 'en' ? 'zh' : 'en', category, page, catalog.categories)]);
        expect([...active], path).toEqual([category]);
        expect(ids, path).toEqual(matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(resource => resource.id));
        if (category === 'all' || category === 'packages') {
          // Changing only the order would still leave two pages with identical resources.
          const key = [...ids].sort().join(',');
          expect(pageSets.has(key), path).toBe(false);
          pageSets.add(key);
          if (category === 'packages') packageIds.push(...ids);
        }
        if (page > 1) expect(pagination, path).toContain(route(category, page - 1));
        if (page * PAGE_SIZE < matching.length) expect(pagination, path).toContain(route(category, page + 1));
      }
      expect(packageIds).toEqual(catalog.resources.filter(resource => resource.kind === 'packages').map(resource => resource.id));
      for (const { kind, id } of catalog.categories) {
        expect(links).toContain(route(kind, 1));
        expect(links).toContain(route(id, 1));
      }
    });

    test(`${locale} directory pages have distinct Pi titles, breadcrumbs and links to matching guides`, () => {
      const titles = new Set<string>();
      const headings = new Set<string>();
      const descriptions = new Set<string>();
      for (const { category, page } of listings) {
        const path = directoryPath(locale, category, page, catalog.categories);
        const html = readFileSync(new URL(`../dist${path}index.html`, import.meta.url), 'utf8');
        const breadcrumbs: string[] = [];
        const guides: string[] = [];
        let title = '';
        let heading = '';
        let description = '';
        let schema = '';
        new HTMLRewriter()
          .on('head title', { text(chunk) { title += chunk.text; } })
          .on('h1', { text(chunk) { heading += chunk.text; } })
          .on('meta[name="description"]', { element(el) { description = el.getAttribute('content')?.trim() ?? ''; } })
          .on('script[type="application/ld+json"]', { text(chunk) { schema += chunk.text; } })
          .on('nav.breadcrumbs:not([hidden]):not([aria-hidden="true"]) a[href]', {
            element(el) { breadcrumbs.push(el.getAttribute('href')!); },
          })
          .on('a[data-directory-guide]', { element(el) { guides.push(el.getAttribute('href')!); } })
          .transform(html);
        expect(title.replace(/\s*\| Pi Index$/, ''), path).toMatch(/\bPi\b/);
        expect(heading, path).toMatch(/\bPi\b/);
        expect(description, path).toBeTruthy();
        expect(titles.has(title), path).toBe(false);
        expect(headings.has(heading), path).toBe(false);
        expect(descriptions.has(description), path).toBe(false);
        titles.add(title);
        headings.add(heading);
        descriptions.add(description);

        const graph = JSON.parse(schema)['@graph'];
        const trail = graph.find((item: { '@type': string }) => item['@type'] === 'BreadcrumbList');
        const home = locale === 'zh' ? '/zh/' : '/';
        expect(breadcrumbs[0], path).toBe(home);
        // The current page is plain text in the visible trail and its canonical URL in JSON-LD.
        expect(trail?.itemListElement.map((crumb: { item: string }) => crumb.item), path)
          .toEqual([...breadcrumbs, path].map(href => `https://piindex.dev${href}`));

        const guide = directoryGuides.find(item => item.category === category);
        if (guide) expect(guides, path).toContain(routePath(guide.kind, guide.slug, locale));
      }
    });
  }
});

describe('published editorial pages', () => {
  const kinds: RouteKind[] = ['packages', 'categories', 'topics'];
  for (const kind of kinds) for (const slug of getPublishedSlugs(kind)) for (const locale of ['en', 'zh'] as const) {
    const path = routePath(kind, slug, locale);
    test(`${path} is an indexable translated page with working conversion controls`, () => {
      const win = createWindow();
      try {
        const html = readFileSync(new URL(`../dist${path}index.html`, import.meta.url), 'utf8');
        win.document.write(html);
        expect(win.document.querySelectorAll('h1')).toHaveLength(1);
        expect(win.document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://piindex.dev${path}`);
        for (const [lang, targetLocale] of [['en', 'en'], ['zh-CN', 'zh'], ['x-default', 'en']] as const) {
          expect(win.document.querySelector(`link[hreflang="${lang}"]`)?.getAttribute('href')).toBe(`https://piindex.dev${routePath(kind, slug, targetLocale)}`);
        }
        expect(win.document.querySelector('[data-language]')?.getAttribute('href')).toBe(routePath(kind, slug, locale === 'en' ? 'zh' : 'en'));
        expect(win.document.querySelectorAll('script[data-domain]')).toHaveLength(1);
        expect(win.document.querySelector('[data-interactions]')?.getAttribute('data-surface')).toBe(kind === 'packages' ? 'detail' : kind === 'topics' ? 'topic' : 'category');
        expect(win.document.querySelectorAll('[data-repo-link]').length).toBeGreaterThan(0);
        expect(win.document.querySelectorAll('[data-copy][data-package]').length).toBeGreaterThan(0);
        const listing = directoryGuides.find(guide => guide.kind === kind && guide.slug === slug);
        if (listing) {
          const target = directoryPath(locale, listing.category, 1, catalog.categories);
          expect(win.document.querySelector('a[data-browse-directory]')?.getAttribute('href')).toBe(target);
        }
        if (slug === 'jev') {
          expect(win.document.title).toContain('TypeSafe AI');
          expect(win.document.title).toContain('Jev');
        }
        const officialLinks = [...win.document.querySelectorAll<HTMLAnchorElement>('.official-links a[href]')];
        const declared = getEditorial(kind, slug).officialLinks ?? [];
        expect(officialLinks).toHaveLength(declared.length);
        for (const [index, link] of officialLinks.entries()) {
          const href = link.getAttribute('href')!;
          const expected = declared[index].url ?? `${locale === 'zh' ? '/zh' : ''}${declared[index].path}`;
          expect(href).toBe(expected);
        }
        for (const button of win.document.querySelectorAll('[data-copy][data-package]')) {
          const name = button.getAttribute('data-package');
          const resource = catalog.resources.find(resource => resource.name === name)
            ?? getPublishedSlugs('packages').map(slug => resolvePublishedResource(slug, catalog)).find(resource => resource?.name === name);
          expect(resource).toBeDefined();
          expect(button.getAttribute('data-copy')).toBe(resource!.install);
        }
      } finally { win.happyDOM.abort(); }
    });
  }

  test.each(['en', 'zh'] as const)('%s home features up to six published guides independently from filtering', locale => {
    const win = createWindow();
    try {
      win.document.write(readFileSync(new URL(`../dist/${locale === 'zh' ? 'zh/' : ''}index.html`, import.meta.url), 'utf8'));
      const cards = [...win.document.querySelectorAll('.directory-guides .guide-card-link')];
      const count = getPublishedSlugs('topics').length + getPublishedSlugs('categories').length;
      expect(cards).toHaveLength(Math.min(6, count));
      expect(new Set(cards.map(card => card.getAttribute('href'))).size).toBe(cards.length);
      for (const card of cards) {
        const kind = card.classList.contains('topic-link') ? 'topics' : 'categories';
        const slug = card.getAttribute('data-guide')!;
        expect(getPublishedSlugs(kind)).toContain(slug);
        expect(card.getAttribute('href')).toBe(routePath(kind, slug, locale));
      }
      expect(win.document.querySelector('.guides-all-link')?.getAttribute('href')).toBe(locale === 'zh' ? '/zh/guides/' : '/guides/');
      const featured = ['pi-mcp-adapter', 'tintinweb-pi-subagents', 'pi-web-access']
        .filter(slug => publishedRoutes.packages[slug]?.status === 'active');
      const packageLinks = [...win.document.querySelectorAll('a[data-package-guide]')];
      expect(packageLinks.map(link => link.getAttribute('href')).sort()).toEqual(
        featured.map(slug => routePath('packages', slug, locale)).sort(),
      );
      for (const link of packageLinks) expect(link.closest('[data-resource]')).toBeNull();
      expect(win.document.querySelectorAll('.guide-link[data-category], .package-link[data-category], .topic-link[data-category]')).toHaveLength(0);
      for (const link of win.document.querySelectorAll('.directory-guides a')) {
        const visible = link.cloneNode(true) as HTMLAnchorElement;
        visible.querySelectorAll('[aria-hidden="true"]').forEach(node => node.remove());
        const label = visible.textContent.trim();
        expect(link.getAttribute('aria-label') ?? label).toContain(label);
      }
    } finally { win.happyDOM.abort(); }
  });

  test.each(['en', 'zh'] as const)('%s home bento features the Pi Durable topic', locale => {
    const win = createWindow();
    try {
      win.document.write(readFileSync(new URL(`../dist/${locale === 'zh' ? 'zh/' : ''}index.html`, import.meta.url), 'utf8'));
      const featured = win.document.querySelector('.guide-card--featured');
      expect(featured).not.toBeNull();
      const link = featured!.querySelector<HTMLAnchorElement>('.guide-card-link');
      expect(link?.getAttribute('data-guide')).toBe('pi-durable');
      expect(link?.getAttribute('href')).toBe(routePath('topics', 'pi-durable', locale));
    } finally { win.happyDOM.abort(); }
  });

  test.each(['en', 'zh'] as const)('%s Bento tracks only guide activation and preserves native navigation', locale => {
    const win = createWindow(`https://example.com/${locale === 'zh' ? 'zh/' : ''}`);
    try {
      win.document.write(readFileSync(new URL(`../dist/${locale === 'zh' ? 'zh/' : ''}index.html`, import.meta.url), 'utf8'));
      const events: Array<{ name: string; props: Record<string, string> }> = [];
      Object.assign(win, { plausible: (name: string, options: { props: Record<string, string> }) => events.push({ name, props: options.props }) });
      initializeDirectory(win.document as unknown as Document, win as unknown as globalThis.Window);
      const section = win.document.querySelector('.directory-guides')!;
      for (const target of section.querySelectorAll('.guide-card, .guide-illustration, .guides-directory-link')) {
        target.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true }));
        target.dispatchEvent(new win.MouseEvent('mouseover', { bubbles: true }));
      }
      expect(events).toEqual([]);
      const links = section.querySelectorAll<HTMLAnchorElement>('.guide-card-link');
      expect(links.length).toBeGreaterThan(0);
      for (const [index, link] of links.entries()) {
        const href = link.getAttribute('href')!;
        link.dispatchEvent(new win.MouseEvent('auxclick', { bubbles: true, button: 2 }));
        expect(events).toHaveLength(index);
        const event = new win.MouseEvent(index === 2 ? 'auxclick' : 'click', { bubbles: true, cancelable: true, metaKey: index === 1, button: index === 2 ? 1 : 0 });
        link.querySelector('span')!.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
        expect(link.getAttribute('href')).toBe(href);
        expect(events).toHaveLength(index + 1);
        expect(events[index]).toEqual({ name: 'guide_clicked', props: { guide: href.split('/').filter(Boolean).at(-1)!, locale, placement: 'home_bento' } });
      }
    } finally { win.happyDOM.abort(); }
  });

  test.each(['en', 'zh'] as const)('%s featured search cards link to test results and identify the tested version', locale => {
    const base = locale === 'zh' ? '/zh/' : '/';
    const win = createWindow();
    try {
      win.document.write(readFileSync(new URL(`../dist${base}index.html`, import.meta.url), 'utf8'));
      const index: SearchIndex = JSON.parse(readFileSync(new URL('../dist/search-index.json', import.meta.url), 'utf8'));
      const featured = { version: '1.2.3', url: 'https://example.org/results/123' };
      const render = (entry: SearchEntry) =>
        renderSearchCard(win.document as unknown as Document, locale, entry, index.categories, '2026-12-01');
      const card = render({ ...index.entries[0], featured });
      const link = card.querySelector('a.resource-featured')!;
      expect(link.querySelector('strong')?.textContent).toBe(locale === 'zh' ? '精选推荐' : 'Featured');
      expect(link.textContent).toContain(locale === 'zh' ? '实测 1.2.3' : 'Tested 1.2.3');
      expect(link.getAttribute('href')).toBe(featured.url);
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.hasAttribute('data-repo-link')).toBe(false);
      expect(render({ ...index.entries[0], featured: undefined }).querySelector('.resource-featured')).toBeNull();
    } finally { win.happyDOM.abort(); }
  });

  test.each(['en', 'zh'] as const)('%s shared home search renders cards from the built index', async locale => {
    const base = locale === 'zh' ? '/zh/' : '/';
    const win = createWindow(`https://example.com${base}?q=Brave`);
    try {
      win.document.write(readFileSync(new URL(`../dist${base}index.html`, import.meta.url), 'utf8'));
      const requests: string[] = [];
      Object.assign(win, { fetch: async (url: string) => {
        requests.push(new URL(url, win.location.href).pathname);
        return new Response(readFileSync(new URL('../dist/search-index.json', import.meta.url), 'utf8'));
      } });
      initializeDirectory(win.document as unknown as Document, win as unknown as globalThis.Window);
      await win.happyDOM.waitUntilComplete();
      expect(requests).toEqual(['/search-index.json']);
      const input = win.document.querySelector<HTMLInputElement>('#search')!;
      expect(input.value).toBe('Brave');
      const expected = directoryOrder(catalog.resources.filter(resource => /brave/i.test(resource.searchText)));
      expect(expected.length).toBeGreaterThan(0);
      expect(checkResourceCards(win.document, locale)).toEqual(expected.map(resource => resource.id));

      input.value = 'code';
      input.dispatchEvent(new win.Event('input', { bubbles: true }));
      await win.happyDOM.waitUntilComplete();
      const mixed = directoryOrder(catalog.resources.filter(resource => resource.searchText.toLowerCase().includes(input.value)));
      expect(new Set(mixed.map(resource => resource.kind)).size).toBeGreaterThan(1);
      expect(checkResourceCards(win.document, locale)).toEqual(mixed.slice(0, PAGE_SIZE).map(resource => resource.id));
    } finally { win.happyDOM.abort(); }
  });

  test('searching from a later page replaces the static page number and examples until cleared', async () => {
    const path = '/directory/page/2/';
    const win = createWindow(`https://example.com${path}`);
    try {
      win.document.write(readFileSync(new URL(`../dist${path}index.html`, import.meta.url), 'utf8'));
      Object.assign(win, { fetch: async () => new Response(readFileSync(new URL('../dist/search-index.json', import.meta.url), 'utf8')) });
      initializeDirectory(win.document as unknown as Document, win as unknown as globalThis.Window);
      const input = win.document.querySelector<HTMLInputElement>('#search')!;
      const labels = () => ['h1', '.breadcrumbs [aria-current]', '.intro-description'].map(selector => win.document.querySelector(selector)!.textContent);
      const original = labels();
      expect(original[0]).toContain('Page 2');
      input.value = 'Brave';
      input.dispatchEvent(new win.Event('input'));
      await win.happyDOM.waitUntilComplete();
      const filtered = labels();
      expect(filtered[0]).not.toContain('Page 2');
      expect(filtered[1]).toBe('Filtered results');
      expect(filtered[2]).not.toBe(original[2]);
      win.document.querySelector('#clear-search')!.dispatchEvent(new win.MouseEvent('click'));
      expect(labels()).toEqual(original);
    } finally { win.happyDOM.abort(); }
  });

  test('all generated internal links and fragment targets exist', () => {
    const dist = new URL('../dist/', import.meta.url);
    for (const filename of readdirSync(dist, { recursive: true }).filter(file => String(file).endsWith('.html'))) {
      const ids = new Set<string>();
      const links = new Set<string>();
      new HTMLRewriter()
        .on('[id]', { element(el) { ids.add(el.getAttribute('id')!); } })
        .on('a[href]', { element(el) { links.add(el.getAttribute('href')!); } })
        .transform(readFileSync(new URL(String(filename), dist), 'utf8'));
      const current = new URL(String(filename).replace(/index\.html$/, ''), 'https://piindex.dev/');
      for (const href of links) {
        const target = new URL(href, current);
        if (target.origin !== current.origin) continue;
        const pathname = decodeURIComponent(target.pathname);
        const targetFile = new URL(`.${pathname}${pathname.endsWith('/') ? 'index.html' : ''}`, dist);
        expect(existsSync(targetFile), `${filename} → ${target.href}`).toBe(true);
        if (target.hash && target.pathname === current.pathname) expect(ids, `${filename} → ${target.hash}`).toContain(decodeURIComponent(target.hash.slice(1)));
      }
    }
  });

  test('renamed package URLs have permanent hosting redirects in both languages', () => {
    const config = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
    for (const [slug, route] of Object.entries(publishedRoutes.packages)) {
      if (route.status !== 'redirected') continue;
      expect(getPublishedSlugs('packages')).toContain(route.redirectTo);
      for (const locale of ['en', 'zh'] as const) expect(config.redirects).toContainEqual({ source: routePath('packages', slug, locale), destination: routePath('packages', route.redirectTo, locale), permanent: true });
    }
  });
});

describe('conversation pages', () => {
  const slugs = ['pi-durable', 'changing-models', 'agent-frustrations', 'slippery-slop', 'harness-and-workflow'];
  for (const locale of ['en', 'zh']) {
    const base = locale === 'zh' ? '/zh/talks/' : '/talks/';
    test(`${base} lists all five conversations`, () => {
      const win = createWindow();
      try {
        win.document.write(readFileSync(new URL(`../dist${base}index.html`, import.meta.url), 'utf8'));
        expect(win.document.querySelectorAll('.talk-card')).toHaveLength(5);
        expect(win.document.querySelectorAll('.talks-intro .kubai-icon').length).toBeGreaterThan(0);
        for (const slug of slugs) expect(win.document.querySelector(`a[href="${base}${slug}/"]`)).not.toBeNull();
      } finally { win.happyDOM.abort(); }
    });
    test(`${base} pages suppress the Referer header only on direct twimg video pages`, () => {
      const indexWin = createWindow();
      try {
        indexWin.document.write(readFileSync(new URL(`../dist${base}index.html`, import.meta.url), 'utf8'));
        expect(indexWin.document.querySelector('meta[name="referrer"]')).toBeNull();
      } finally { indexWin.happyDOM.abort(); }
      for (const slug of slugs) {
        const win = createWindow();
        try {
          win.document.write(readFileSync(new URL(`../dist${base}${slug}/index.html`, import.meta.url), 'utf8'));
          const data = JSON.parse(readFileSync(new URL(`../src/data/talks/${slug}.json`, import.meta.url), 'utf8'));
          const referrer = win.document.querySelector('meta[name="referrer"]')?.getAttribute('content') ?? null;
          expect(referrer).toBe(data.youtube ? null : 'no-referrer');
        } finally { win.happyDOM.abort(); }
      }
    });
    for (const slug of slugs) test(`${base}${slug}/ serves captions and summaries without client rendering`, () => {
      const win = createWindow();
      try {
        win.document.write(readFileSync(new URL(`../dist${base}${slug}/index.html`, import.meta.url), 'utf8'));
        expect(win.document.querySelectorAll('h1')).toHaveLength(1);
        expect(win.document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://piindex.dev${base}${slug}/`);
        const data = JSON.parse(readFileSync(new URL(`../src/data/talks/${slug}.json`, import.meta.url), 'utf8'));
        if (data.youtube) {
          expect(win.document.querySelector('video')).toBeNull();
          const embed = win.document.querySelector(`iframe[data-youtube="${data.youtube}"]`);
          expect(embed).not.toBeNull();
          expect(embed?.getAttribute('src')).toStartWith(`https://www.youtube-nocookie.com/embed/${data.youtube}?`);
          expect(embed?.getAttribute('referrerpolicy')).toBe('strict-origin-when-cross-origin');
          expect(win.document.querySelector(`.talk-source a[href="https://www.youtube.com/watch?v=${data.youtube}"]`)).not.toBeNull();
          // YouTube draws its own top-right controls, so our overlay buttons
          // move out of the video: no fullscreen button, captions toggle below.
          expect(win.document.querySelector('[data-player-fullscreen]')).toBeNull();
          expect(win.document.querySelector('.talk-video [data-captions-toggle]')).toBeNull();
          expect(win.document.querySelector('.talk-source [data-caption-controls] [data-captions-toggle]')).not.toBeNull();
        } else {
          expect(win.document.querySelector('video source')?.getAttribute('src')).toStartWith('https://video.twimg.com/');
          expect(win.document.querySelector('track')?.getAttribute('src')).toBe(`${base}${slug}.vtt`);
          expect(win.document.querySelector('track')?.hasAttribute('default')).toBe(true);
          expect(win.document.querySelector('track')?.getAttribute('srclang')).toBe(locale === 'zh' ? 'zh-CN' : 'en');
          expect(win.document.querySelector('.talk-video [data-captions-toggle]')).not.toBeNull();
          expect(win.document.querySelector('.talk-video [data-player-fullscreen]')).not.toBeNull();
        }
        const firstCue = data.segments[0];
        const caption = locale === 'zh' ? firstCue.zh : firstCue.text;
        expect(win.document.querySelector('.transcript-line [lang]')?.textContent).toBe(caption);
        const vtt = readFileSync(new URL(`../dist${base}${slug}.vtt`, import.meta.url), 'utf8');
        expect(vtt).toContain(caption);
        expect(vtt.match(/ --> /g)?.length).toBe(data.segments.length);
        expect(win.document.querySelector('.talk-watch-layout .transcript-panel')).not.toBeNull();
        expect(win.document.querySelector('.talk-watch-layout .transcript-panel .kubai-icon')).not.toBeNull();
        expect(win.document.querySelector('.summary-panel .kubai-icon')).not.toBeNull();
        expect(win.document.querySelector('.talk-watch-layout .summary-panel')).toBeNull();
        expect(win.document.querySelectorAll('[data-start]').length).toBeGreaterThan(10);
        expect(win.document.querySelectorAll('[data-seek]').length).toBeGreaterThanOrEqual(3);
        expect(readFileSync(new URL(`../dist/talks/${slug}.vtt`, import.meta.url), 'utf8')).toStartWith('WEBVTT\n');
      } finally { win.happyDOM.abort(); }
    });
  }
  test('structured data and the new pages are present in both languages', () => {
    const dist = new URL('../dist/', import.meta.url);
    const page = (file: string) => {
      const win = createWindow();
      win.document.write(readFileSync(new URL(file, dist), 'utf8'));
      const scripts = win.document.querySelectorAll('script[type="application/ld+json"]');
      expect(scripts).toHaveLength(1);
      const graph = JSON.parse(scripts[0].textContent || '{}') as { '@graph': Record<string, unknown>[] };
      const document = win.document;
      const close = () => win.happyDOM.abort();
      return { graph, document, close };
    };
    const home = page('index.html');
    expect(home.graph['@graph'].some(item => item['@type'] === 'ItemList')).toBe(true);
    home.close();
    const guide = page('packages/pi-web-access/index.html');
    const article = guide.graph['@graph'].find(item => item['@type'] === 'TechArticle');
    expect(article?.headline).not.toContain('| Pi Index');
    expect(guide.document.querySelector('.byline a')?.getAttribute('href')).toBe('/about/');
    expect(guide.document.querySelector('.byline time')?.getAttribute('datetime')).toBe('2026-09-21');
    guide.close();
    const chineseGuide = page('zh/packages/pi-web-access/index.html');
    expect(chineseGuide.document.querySelector('.byline a')?.getAttribute('href')).toBe('/zh/about/');
    chineseGuide.close();
    const topic = page('topics/pi-durable/index.html');
    expect(topic.graph['@graph'].some(item => item['@type'] === 'ItemList')).toBe(true);
    topic.close();
    const talks = page('talks/index.html');
    expect(talks.graph['@graph'].some(item => item['@type'] === 'ItemList')).toBe(true);
    talks.close();
    const videoPage = page('talks/pi-durable/index.html');
    const video = videoPage.graph['@graph'].find(item => item['@type'] === 'VideoObject');
    expect(String(video?.thumbnailUrl)).toStartWith('https://piindex.dev/');
    expect(video?.uploadDate).toBeTruthy();
    expect(String(video?.name)).not.toContain('| Pi Index');
    videoPage.close();
    for (const [file, heading] of [
      ['about/index.html', 'About Pi Index'],
      ['zh/about/index.html', '关于 Pi Index'],
      ['methodology/index.html', 'How we pick and verify'],
      ['zh/methodology/index.html', '如何挑选与核验'],
    ] as const) {
      const info = page(file);
      expect(info.document.querySelector('h1')?.textContent).toBe(heading);
      expect(info.document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://piindex.dev/${file.replace(/index\.html$/, '')}`);
      for (const lang of ['en', 'zh-CN', 'x-default']) expect(info.document.querySelector(`link[hreflang="${lang}"]`)).not.toBeNull();
      expect(info.document.querySelectorAll('script[data-domain]')).toHaveLength(1);
      info.close();
    }
    const sitemap = readdirSync(dist).filter(file => /^sitemap.*\.xml$/.test(String(file))).map(file => readFileSync(new URL(String(file), dist), 'utf8')).join('\n');
    for (const url of ['https://piindex.dev/about/', 'https://piindex.dev/zh/about/', 'https://piindex.dev/methodology/', 'https://piindex.dev/zh/methodology/', 'https://piindex.dev/guides/', 'https://piindex.dev/zh/guides/']) {
      expect(sitemap).toContain(url);
    }
    expect(sitemap).toContain('hreflang="zh-CN"');
    expect(sitemap).toContain('hreflang="en"');
  });

  test.each(['en', 'zh'] as const)('%s guides index page lists every active topic, category, and package guide', locale => {
    const base = locale === 'zh' ? '/zh' : '';
    const win = createWindow();
    try {
      const html = readFileSync(new URL(`../dist${base}/guides/index.html`, import.meta.url), 'utf8');
      win.document.write(html);
      expect(win.document.querySelectorAll('h1')).toHaveLength(1);
      expect(win.document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://piindex.dev${base}/guides/`);
      expect(win.document.querySelector('link[hreflang="en"]')?.getAttribute('href')).toBe('https://piindex.dev/guides/');
      expect(win.document.querySelector('link[hreflang="zh-CN"]')?.getAttribute('href')).toBe('https://piindex.dev/zh/guides/');
      expect(win.document.querySelector('link[hreflang="x-default"]')?.getAttribute('href')).toBe('https://piindex.dev/guides/');
      expect(win.document.querySelector('[data-language]')?.getAttribute('href')).toBe(locale === 'zh' ? '/guides/' : '/zh/guides/');
      expect(win.document.querySelectorAll('script[data-domain]')).toHaveLength(1);
      const ldJson = JSON.parse(win.document.querySelector('script[type="application/ld+json"]')?.textContent || '{}') as { '@graph': Record<string, unknown>[] };
      expect(ldJson['@graph'].some(item => item['@type'] === 'CollectionPage')).toBe(true);
      expect(ldJson['@graph'].some(item => item['@type'] === 'ItemList')).toBe(true);
      for (const kind of ['topics', 'categories', 'packages'] as const) {
        for (const slug of getPublishedSlugs(kind)) {
          expect(win.document.querySelector(`a[href="${routePath(kind, slug, locale)}"]`)).not.toBeNull();
        }
      }
      expect(win.document.querySelectorAll('.guide-index-card .kubai-icon').length).toBeGreaterThan(0);
    } finally { win.happyDOM.abort(); }
  });

  test('non-talk pages keep the default referrer policy', () => {
    const win = createWindow();
    try {
      win.document.write(readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8'));
      expect(win.document.querySelector('meta[name="referrer"]')).toBeNull();
    } finally { win.happyDOM.abort(); }
  });

  test('SEO metadata, sprite icons, single description markup, and home HTML budget', () => {
    const dist = new URL('../dist/', import.meta.url);
    const htmlFiles = readdirSync(dist, { recursive: true }).map(String).filter(file => file.endsWith('.html'));
    const favicons = new Set<string>();
    for (const file of htmlFiles) {
      const win = createWindow();
      try {
        const html = readFileSync(new URL(file, dist), 'utf8');
        win.document.write(html.split('</head>', 1)[0] + '</head>');
        expect(win.document.querySelector('meta[property="og:site_name"]')?.getAttribute('content'), file).toBe('Pi Index');
        const icons = win.document.querySelectorAll('link[rel="icon"]');
        expect(icons, file).toHaveLength(1);
        const favicon = new URL(icons[0]!.getAttribute('href') ?? '', `https://piindex.dev/${file}`);
        expect(favicon.searchParams.get('v'), file).toBeTruthy();
        favicons.add(favicon.href);
        expect(win.document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href'), file).toBe('/logo-512.png');
        if (file !== '404.html') {
          expect(win.document.querySelector('meta[property="og:locale"]')?.getAttribute('content'), file).toBeTruthy();
          expect(win.document.querySelector('meta[name="twitter:title"]')?.getAttribute('content'), file).toBeTruthy();
          expect(win.document.querySelector('meta[name="twitter:description"]')?.getAttribute('content'), file).toBeTruthy();
          expect(win.document.querySelector('meta[name="twitter:image"]')?.getAttribute('content'), file).toBeTruthy();
        }
        if (file.startsWith('talks/') || file.startsWith('zh/talks/')) {
          const desc = win.document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
          expect(desc, file).not.toContain('?.');
          expect(desc, file).not.toContain('？。');
        }
      } finally { win.happyDOM.abort(); }
    }

    expect(favicons.size).toBe(1);

    for (const locale of ['en', 'zh'] as const) {
      const homeHtml = readFileSync(new URL(locale === 'zh' ? 'zh/index.html' : 'index.html', dist), 'utf8');
      expect(Buffer.byteLength(homeHtml, 'utf8')).toBeLessThan(140 * 1024);
      const win = createWindow();
      try {
        win.document.write(homeHtml);
        expect(win.document.querySelectorAll('.description-preview')).toHaveLength(0);
        expect(win.document.querySelectorAll('.description-full')).toHaveLength(0);
        const resources = win.document.querySelectorAll('[data-resource]');
        expect(win.document.querySelectorAll('.resource-description p')).toHaveLength(resources.length);
        expect(win.document.querySelectorAll('.directory-guides .guide-card .kubai-icon').length).toBeGreaterThanOrEqual(6);
        expect(win.document.querySelectorAll('.kind-tabs .kind-tab .kubai-icon').length).toBeGreaterThanOrEqual(8);
        expect(win.document.querySelectorAll('.header-nav .kubai-icon')).toHaveLength(3);
        expect(win.document.querySelectorAll('.home-section h2 .kubai-icon')).toHaveLength(4);
        expect(win.document.querySelectorAll('.resource .kubai-icon')).toHaveLength(0);
        const icons = win.document.querySelectorAll('svg use[href^="#icon-"]');
        expect(icons.length).toBeGreaterThan(resources.length);
        for (const icon of icons) expect(win.document.getElementById(icon.getAttribute('href')!.slice(1))).not.toBeNull();
      } finally { win.happyDOM.abort(); }
    }
  });

  test('conversion UI, editorial links, talk-to-guide backlinks, sitemap lastmod, 404 and llms.txt', () => {
    const dist = new URL('../dist/', import.meta.url);
    for (const locale of ['en', 'zh'] as const) {
      const base = locale === 'zh' ? '/zh' : '';
      const prefix = locale === 'zh' ? 'zh/' : '';
      const talkWin = createWindow();
      try {
        talkWin.document.write(readFileSync(new URL(`${prefix}talks/pi-durable/index.html`, dist), 'utf8'));
        expect(talkWin.document.querySelector('main[data-interactions]')).not.toBeNull();
        const relatedTopic = talkWin.document.querySelector(`a[data-guide="pi-durable"][data-placement="talk_related"]`);
        expect(relatedTopic?.getAttribute('href')).toBe(`${base}/topics/pi-durable/`);
      } finally { talkWin.happyDOM.abort(); }

      for (const slug of getPublishedSlugs('packages')) {
        const pkgWin = createWindow();
        try {
          pkgWin.document.write(readFileSync(new URL(`${prefix}packages/${slug}/index.html`, dist), 'utf8'));
          const quickInstall = pkgWin.document.querySelector('.editorial-intro .quick-install');
          expect(quickInstall, `${base}/packages/${slug}/`).not.toBeNull();
          expect(quickInstall!.querySelector('[data-copy][data-package]')).not.toBeNull();
          expect(quickInstall!.querySelector('[data-repo-link]')).not.toBeNull();
          expect(pkgWin.document.querySelector(`.breadcrumbs a[href="${base}/guides/"]`)).not.toBeNull();
        } finally { pkgWin.happyDOM.abort(); }
      }

      for (const slug of getPublishedSlugs('categories')) {
        const catWin = createWindow();
        try {
          catWin.document.write(readFileSync(new URL(`${prefix}categories/${slug}/index.html`, dist), 'utf8'));
          expect(catWin.document.querySelector(`.editorial-resource-links a.resource-tag[href="${base}/categories/${slug}/"]`)).not.toBeNull();
          expect(catWin.document.querySelector(`.editorial-resource-links a.resource-tag[href*="?category=${slug}"]`)).toBeNull();
          const relatedThemes = catWin.document.querySelector(`.related-guides a[href="${base}/categories/themes/"]`);
          expect(relatedThemes?.textContent?.trim()).toBe(locale === 'zh' ? '主题 →' : 'Themes →');
        } finally { catWin.happyDOM.abort(); }
      }
    }

    const sitemapXml = readFileSync(new URL('sitemap-0.xml', dist), 'utf8');
    const urlBlocks = sitemapXml.match(/<url>[\s\S]*?<\/url>/g) ?? [];
    const pages = readdirSync(dist, { recursive: true }).map(String)
      .filter(file => file.endsWith('index.html'))
      .map(file => `https://piindex.dev/${file.replace(/index\.html$/, '')}`);
    expect(urlBlocks.map(block => block.match(/<loc>(.*?)<\/loc>/)?.[1]).sort()).toEqual(pages.sort());
    for (const block of urlBlocks) expect(block).toContain('<lastmod>');
    expect(sitemapXml).not.toContain('/404');
    expect(sitemapXml).not.toContain('llms.txt');
    expect(sitemapXml).not.toContain('catalog.json');
    expect(sitemapXml).not.toContain('search-index.json');

    const notFoundHtml = readFileSync(new URL('404.html', dist), 'utf8');
    const notFoundWin = createWindow();
    try {
      notFoundWin.document.write(notFoundHtml);
      expect(notFoundWin.document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, follow');
    } finally { notFoundWin.happyDOM.abort(); }

    const llms = readFileSync(new URL('llms.txt', dist), 'utf8');
    expect(llms).toContain('https://piindex.dev/topics/pi-durable/');
    expect(llms).toContain('https://piindex.dev/categories/ui-enhancement/');
    expect(llms).toContain('https://piindex.dev/categories/themes/');
    expect(llms).toContain('https://piindex.dev/catalog.json');
    expect(llms).toContain('https://piindex.dev/talks/pi-durable/');
  });
});
