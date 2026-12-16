import { afterEach, describe, expect, mock, test } from 'bun:test';
import { Window, type HTMLInputElement, type HTMLSelectElement, type HTMLButtonElement, type HTMLAnchorElement, type HTMLElement } from 'happy-dom';
import { PAGE_SIZE } from '../src/lib/directory-paths';
import type { SearchIndex } from '../src/lib/search-index';
import { initializeDirectory } from '../src/scripts/directory';
import { initializeInteractions } from '../src/scripts/interactions';
import type { renderSearchCard } from '../src/scripts/search-card';

type RecordedEvent = { name: string; properties?: Record<string, unknown> };
const recorder = (events: RecordedEvent[]) => (name: string, options: { props: Record<string, unknown> }) => { events.push({ name, properties: options.props }); };

const searchIndex: SearchIndex = {
  categories: [
    { id: 'web-access-search', name: 'Web Access & Search', kind: 'packages', count: 1 },
    { id: 'subagents', name: 'Subagents', kind: 'packages', count: 1 },
    { id: 'built-on-pi-durable', name: 'Built on Pi Durable', kind: 'durable', count: 1 },
  ],
  entries: [
    {
      id: 'r1', index: 0, name: '@scope/search', kind: 'packages', categories: ['web-access-search'],
      url: 'https://github.com/example/search', install: 'pi install npm:search', guide: '/packages/pi-web-access/',
      descriptions: { en: ['Brave search'], zh: ['网页搜索'] }, stars: 10, downloads: 300, trend: 5, added: '2026-09-05',
    },
    {
      id: 'r2', index: 1, name: 'workflow', kind: 'durable', categories: ['built-on-pi-durable'],
      url: 'https://github.com/example/workflow', install: 'pi install npm:workflow', guide: null,
      descriptions: { en: ['Durable workflow'], zh: ['持久工作流'] }, stars: 250, downloads: 100, trend: null, added: '2026-11-29',
    },
    {
      id: 'r3', index: 2, name: 'agents', kind: 'packages', categories: ['subagents'],
      url: 'https://github.com/example/agents', install: 'pi install npm:agents', guide: null,
      descriptions: { en: ['Run subagents'], zh: ['运行子代理'] }, stars: null, downloads: 900, trend: 80, added: '2026-10-12',
    },
  ],
};

// One extra kind lands halfway through a full page of packages, moving the final package to page two.
const packages = Array.from({ length: PAGE_SIZE }, (_, index) => ({ ...searchIndex.entries[0], id: `web-${index}`, index }));
const mixedIndex = async () => Response.json({
  ...searchIndex, entries: [...packages, { ...searchIndex.entries[1], index: PAGE_SIZE }],
});

const renderCard: typeof renderSearchCard = (document, locale, entry) => {
  const row = document.createElement('article');
  row.id = entry.id;
  row.dataset.resource = '';
  row.innerHTML = `<a data-repo-link data-package="${entry.name}" data-destination="github" href="${entry.url}">${entry.descriptions[locale][0]}</a>
    <button data-copy="${entry.install}" data-package="${entry.name}"><span data-copy-label>Copy</span></button>`;
  return row;
};

const windows: Window[] = [];
type Options = { scope?: string; fetch?: (url: string) => Promise<Response>; events?: RecordedEvent[] };
function setup(path = '/', { scope = 'all', fetch = async () => Response.json(searchIndex), events = [] }: Options = {}) {
  const win = new Window({ url: `https://example.com${path}` });
  windows.push(win);
  const { pathname } = win.location;
  const zh = pathname.startsWith('/zh/');
  const base = zh ? '/zh/directory/' : '/directory/';
  const home = pathname === '/' || pathname === '/zh/';
  const staticCard = `<article id="r1" data-resource data-kind="packages" data-categories="web-access-search">
      <a data-repo-link data-package="@scope/search" data-destination="github" href="https://github.com/example/search">Repository</a>
      <button data-copy="pi install npm:search" data-package="@scope/search"><span data-copy-label>Copy</span></button>
    </article>`;
  win.document.body.innerHTML = `
    <a data-language href="${zh ? pathname.slice(3) : '/zh' + pathname}">Language</a>
    <main data-directory data-interactions data-locale="${zh ? 'zh' : 'en'}" data-surface="${home ? 'home' : 'directory'}"
      data-total="3" data-scope="${scope}" data-reference-date="2026-11-30">
      <form class="search-box" role="search"><input id="search" name="q" type="search"><button type="button" id="clear-search" hidden>Clear</button></form>
      <div class="mobile-filter" ${home ? 'hidden' : ''}>
        <select id="mobile-category">
          <option value="all" data-path="${base}">All</option>
          <option value="packages" data-path="${base}packages/">Packages</option>
          <option value="web-access-search" data-path="${base}packages/web-access-search/">Web</option>
          <option value="subagents" data-path="${base}packages/subagents/">Subagents</option>
          <option value="durable" data-path="${base}durable/" data-alias="built-on-pi-durable">Durable</option>
        </select>
      </div>
      <div class="sort-control" ${home ? 'hidden' : ''}>
        <select id="sort-select"><option value="default">Featured</option><option value="newest">Newest</option><option value="stars">Stars</option><option value="downloads">Downloads</option><option value="trend">Trend</option></select>
      </div>
      <nav class="kind-tabs"><a data-category="all" href="${base}">All</a><a data-category="packages" href="${base}packages/">Packages</a></nav>
      <a class="guide-link" href="/categories/web-access-search/">Web guide</a>
      <a class="package-link" href="/packages/pi-web-access/">Package guide</a>
      <a class="topic-link" href="/topics/jev/">Jev topic</a>
      <a data-guide="jev" data-placement="home_bento" href="/topics/jev/">Bento guide</a>
      ${home ? `<div data-home-sections><div class="resource-list">${staticCard}</div></div>` : ''}
      <div class="directory-layout" ${home ? 'hidden' : ''}>
        <aside class="sidebar" data-sidebar><a data-category="web-access-search" href="${base}packages/web-access-search/">Web</a></aside>
        <div class="results">
          <h2 id="results-heading" tabindex="-1">Page 1 of 2</h2><span id="result-count">${zh ? '3 项资源' : '3 resources'}</span>
          <div class="resource-list">${home ? '' : staticCard}</div>
          <nav class="pagination"><a href="${base}" aria-current="page">1</a><a rel="next" href="${base}page/2/">Next</a></nav>
          <div id="empty-state" hidden>No results <button data-reset>Reset</button></div>
          <div id="search-error" hidden><button data-retry>Retry</button></div>
        </div>
      </div>
      <p id="copy-status" role="status"></p>
    </main>`;
  win.document.querySelector<HTMLSelectElement>('#mobile-category')!.value = scope;
  Object.assign(win, { plausible: recorder(events), fetch });
  initializeDirectory(win.document as unknown as Document, win as unknown as globalThis.Window, renderCard);
  return win;
}
afterEach(() => { for (const win of windows.splice(0)) win.happyDOM.abort(); });

const settle = () => new Promise(resolve => setTimeout(resolve, 0));
const resultIds = (win: Window) => [...win.document.querySelectorAll('.results .resource-list [data-resource]')].map(row => row.id);
function search(win: Window, query: string) {
  const input = win.document.querySelector<HTMLInputElement>('#search')!;
  input.value = query;
  input.dispatchEvent(new win.Event('input'));
}

describe('directory interactions', () => {
  test('loads the index only on demand and searches beyond the home selection', async () => {
    const fetch = mock(async () => Response.json(searchIndex));
    const win = setup('/', { fetch });
    const home = win.document.querySelector<HTMLElement>('[data-home-sections]')!;
    const layout = win.document.querySelector<HTMLElement>('.directory-layout')!;
    expect(fetch).not.toHaveBeenCalled();
    expect(home.isConnected).toBe(true);
    expect(layout.hidden).toBe(true);
    search(win, '持久');
    await settle();
    expect(fetch).toHaveBeenCalledWith('/search-index.json');
    expect(home.isConnected).toBe(false);
    expect(layout.hidden).toBe(false);
    expect(resultIds(win)).toEqual(['r2']);
    expect(win.document.querySelector('#result-count')!.textContent).toBe('1 of 3 resources');
    search(win, 'Brave 网页');
    await settle();
    expect(resultIds(win)).toEqual(['r1']);
    expect(fetch).toHaveBeenCalledTimes(1);
    win.document.querySelector<HTMLButtonElement>('#clear-search')!.click();
    expect(home.isConnected).toBe(true);
    expect(layout.hidden).toBe(true);
    expect(home.querySelector('#r1')).not.toBeNull();
    expect(win.location.search).toBe('');
  });

  test('restores the static listing, count and pagination after a search with no results', async () => {
    const fetch = mock(async () => Response.json(searchIndex));
    const win = setup('/directory/', { fetch });
    expect(fetch).not.toHaveBeenCalled();
    expect(resultIds(win)).toEqual(['r1']);
    const count = win.document.querySelector('#result-count')!;
    expect(count.textContent).toBe('3 resources');
    search(win, 'missing');
    await settle();
    expect(resultIds(win)).toEqual([]);
    expect(win.document.querySelector<HTMLElement>('#empty-state')!.hidden).toBe(false);
    expect(win.location.search).toBe('?q=missing');
    win.document.querySelector<HTMLButtonElement>('[data-reset]')!.click();
    expect(win.document.querySelector<HTMLInputElement>('#search')!.value).toBe('');
    expect(resultIds(win)).toEqual(['r1']);
    expect(count.textContent).toBe('3 resources');
    expect(win.document.querySelector<HTMLElement>('.pagination')!.hidden).toBe(false);
    expect(win.location.search).toBe('');
    const next = win.document.querySelector('.pagination [rel=next]')!;
    expect(next.getAttribute('href')).toBe('/directory/page/2/');
    const click = new win.MouseEvent('click', { bubbles: true, cancelable: true });
    next.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(false);
  });

  test('restores a scoped search and carries query and sort through native navigation', async () => {
    const win = setup('/directory/packages/web-access-search/?q=pi&sort=downloads', { scope: 'web-access-search' });
    await settle();
    expect(resultIds(win)).toEqual(['r1']);
    expect(win.document.querySelector<HTMLInputElement>('#search')!.value).toBe('pi');
    expect(win.document.querySelector('[data-language]')!.getAttribute('href')).toBe('/zh/directory/packages/web-access-search/?q=pi&sort=downloads');
    expect(win.document.querySelector<HTMLAnchorElement>('aside a')!.href).toBe('https://example.com/directory/packages/web-access-search/?q=pi&sort=downloads');
    const link = win.document.querySelector<HTMLAnchorElement>('[data-category="packages"]')!;
    expect(link.pathname + link.search).toBe('/directory/packages/?q=pi&sort=downloads');
    const event = new win.MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  test('navigates to a mobile category with the current filters', async () => {
    const win = setup('/zh/directory/?q=pi&sort=stars');
    await settle();
    const select = win.document.querySelector<HTMLSelectElement>('#mobile-category')!;
    select.value = 'web-access-search';
    select.dispatchEvent(new win.Event('change'));
    expect(win.location.pathname + win.location.search).toBe('/zh/directory/packages/web-access-search/?q=pi&sort=stars');
  });

  test('submits a home search to the localized directory while retaining its sort', async () => {
    const win = setup('/zh/?q=pi&sort=stars');
    await settle();
    const event = new win.Event('submit', { cancelable: true, bubbles: true });
    win.document.querySelector('form')!.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(win.location.pathname + win.location.search).toBe('/zh/directory/?q=pi&sort=stars');
  });

  test.each([
    ['/?q=pi&category=web-access-search&sort=stars#r1', '/directory/packages/web-access-search/?q=pi&sort=stars#r1'],
    ['/zh/?category=built-on-pi-durable', '/zh/directory/durable/'],
  ])('redirects legacy category links without loading the index for %s', (path, destination) => {
    const fetch = mock(async () => Response.json(searchIndex));
    const win = setup(path, { fetch });
    expect(win.location.pathname + win.location.search + win.location.hash).toBe(destination);
    expect(fetch).not.toHaveBeenCalled();
  });

  test('preserves old resource fragments that no longer appear on the home page', async () => {
    const win = setup('/zh/#r2');
    await settle();
    expect(win.location.pathname + win.location.hash).toBe('/zh/directory/#r2');
    const fetch = mock(async () => Response.json(searchIndex));
    const featured = setup('/#r1', { fetch });
    expect(featured.location.pathname).toBe('/');
    expect(fetch).not.toHaveBeenCalled();
  });

  test('locates old resource fragments by their current page instead of their source index', async () => {
    const lastPackage = packages.at(-1)!.id;
    const home = setup(`/#${lastPackage}`, { fetch: mixedIndex });
    const directory = setup('/zh/directory/page/2/#r2', { fetch: mixedIndex });
    await settle();
    expect(home.location.pathname + home.location.hash).toBe(`/directory/page/2/#${lastPackage}`);
    expect(directory.location.pathname + directory.location.hash).toBe('/zh/directory/#r2');
  });

  test('keeps the static page when a pending search is cleared', async () => {
    let complete!: (response: Response) => void;
    const pending = new Promise<Response>(resolve => { complete = resolve; });
    const fetch = mock(() => pending);
    const win = setup('/directory/', { fetch });
    const staticRow = win.document.querySelector('#r1')!;
    search(win, 'Brave');
    search(win, 'workflow');
    expect(fetch).toHaveBeenCalledTimes(1);
    search(win, '');
    complete(Response.json(searchIndex));
    await settle();
    expect(resultIds(win)).toEqual(['r1']);
    expect(win.document.querySelector('#r1')).toBe(staticRow);
    expect(win.location.search).toBe('');
    expect(win.document.querySelector<HTMLElement>('#search-error')!.hidden).toBe(true);
  });

  test('offers retry on index failure and renders the original query after retry', async () => {
    const fetch = mock(async () => Response.json(searchIndex)).mockResolvedValueOnce(new Response(null, { status: 503 }));
    const win = setup('/directory/?q=workflow', { fetch });
    await settle();
    const error = win.document.querySelector<HTMLElement>('#search-error')!;
    expect(error.hidden).toBe(false);
    expect(win.document.querySelector<HTMLElement>('#empty-state')!.hidden).toBe(true);
    win.document.querySelector<HTMLButtonElement>('[data-retry]')!.click();
    await settle();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(error.hidden).toBe(true);
    expect(resultIds(win)).toEqual(['r2']);
    expect(win.location.search).toBe('?q=workflow');
  });

  test('interleaves default global matches before pagination without changing scoped or explicit sorts', async () => {
    const all = setup('/directory/?q=pi', { fetch: mixedIndex });
    const scoped = setup('/directory/packages/?q=pi', { scope: 'packages', fetch: mixedIndex });
    const sorted = setup('/directory/?q=pi&sort=downloads', { fetch: mixedIndex });
    await settle();
    const ids = packages.map(item => item.id);
    expect(resultIds(scoped)).toEqual(ids);
    expect(resultIds(sorted)).toEqual(ids);
    const first = resultIds(all);
    expect(first).toHaveLength(PAGE_SIZE);
    all.document.querySelector<HTMLAnchorElement>('.pagination [rel=next]')!.click();
    await settle();
    expect([...first, ...resultIds(all)]).toEqual([...ids.slice(0, PAGE_SIZE / 2), 'r2', ...ids.slice(PAGE_SIZE / 2)]);
  });

  test('sorts the complete index and restores search and sort through history', async () => {
    const win = setup('/directory/?sort=stars');
    await settle();
    expect(resultIds(win)).toEqual(['r2', 'r1', 'r3']);
    const sortSelect = win.document.querySelector<HTMLSelectElement>('#sort-select')!;
    expect(sortSelect.value).toBe('stars');
    expect(win.document.querySelector<HTMLAnchorElement>('[data-language]')!.href).toBe('https://example.com/zh/directory/?sort=stars');
    sortSelect.value = 'downloads';
    sortSelect.dispatchEvent(new win.Event('change'));
    await settle();
    expect(resultIds(win)).toEqual(['r3', 'r1', 'r2']);
    expect(win.location.search).toBe('?sort=downloads');

    win.history.replaceState(null, '', '/directory/?q=packages&sort=trend');
    win.dispatchEvent(new win.PopStateEvent('popstate'));
    await settle();
    expect(resultIds(win)).toEqual(['r3', 'r1']);
    expect(sortSelect.value).toBe('trend');
    expect(win.document.querySelector<HTMLInputElement>('#search')!.value).toBe('packages');
    win.document.querySelector<HTMLButtonElement>('#clear-search')!.click();
    sortSelect.value = 'newest';
    sortSelect.dispatchEvent(new win.Event('change'));
    await settle();
    expect(resultIds(win)).toEqual(['r2', 'r3', 'r1']);
    expect(win.location.search).toBe('?sort=newest');
  });

  test('paginates search results, preserving the page for language switches and resetting on a new query', async () => {
    const entries = Array.from({ length: PAGE_SIZE + 1 }, (_, index) => ({ ...searchIndex.entries[0], id: `tool-${index}`, index }));
    const fetch = async () => Response.json({ ...searchIndex, entries });
    const win = setup('/directory/?q=Brave&page=2', { fetch });
    await settle();
    expect(resultIds(win)).toEqual([`tool-${PAGE_SIZE}`]);
    expect(win.document.querySelector<HTMLAnchorElement>('[data-language]')!.href).toBe('https://example.com/zh/directory/?q=Brave&page=2');
    search(win, '网页');
    await settle();
    expect(resultIds(win)).toHaveLength(PAGE_SIZE);
    expect(resultIds(win)[0]).toBe('tool-0');
    expect(new URLSearchParams(win.location.search).has('page')).toBe(false);
    const next = win.document.querySelector<HTMLAnchorElement>('.pagination [rel=next]')!;
    expect(new URLSearchParams(next.search).get('page')).toBe('2');
    next.click();
    await settle();
    expect(resultIds(win)).toEqual([`tool-${PAGE_SIZE}`]);
    expect(win.document.querySelector('.pagination [aria-current=page]')!.textContent).toBe('2');
    expect(new URLSearchParams(win.location.search).get('page')).toBe('2');
    expect(win.document.activeElement.id).toBe('results-heading');
  });

  test('localizes counts and dynamically rendered cards while matching both languages', async () => {
    const win = setup('/zh/directory/?q=Brave');
    await settle();
    expect(win.document.querySelector('#result-count')!.textContent).toBe('1 / 3 项资源');
    expect(win.document.querySelector('.results #r1 [data-repo-link]')!.textContent).toBe('网页搜索');
    expect(win.document.querySelector<HTMLAnchorElement>('[data-language]')!.href).toBe('https://example.com/directory/?q=Brave');
  });

  test('corrects an out-of-range search page in both the URL and the language switch', async () => {
    const win = setup('/directory/?q=brave&page=999');
    await settle();
    expect(resultIds(win)).toEqual(['r1']);
    expect(win.location.search).toBe('?q=brave');
    expect(win.document.querySelector<HTMLAnchorElement>('[data-language]')!.href).toBe('https://example.com/zh/directory/?q=brave');
  });

  test.each(['guide-link', 'package-link', 'topic-link'])('%s preserves native navigation and the current filter', async className => {
    const events: RecordedEvent[] = [];
    const win = setup('/?q=Brave', { events });
    await settle();
    const link = win.document.querySelector<HTMLAnchorElement>(`.${className}`)!;
    const href = link.href;
    const event = new win.MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(link.href).toBe(href);
    expect(win.document.querySelector<HTMLInputElement>('#search')!.value).toBe('Brave');
    expect(resultIds(win)).toEqual(['r1']);
    expect(events).toEqual([]);
  });

  test('tracks nested clicks on cards inserted after initialization exactly once', async () => {
    const events: RecordedEvent[] = [];
    const win = setup('/directory/', { events });
    const copied: string[] = [];
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: async (value: string) => { copied.push(value); } } });
    search(win, 'workflow');
    await settle();
    win.document.querySelector<HTMLElement>('#r2 [data-copy-label]')!.click();
    await Promise.resolve();
    win.document.querySelector('#r2 [data-repo-link]')!.dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
    expect(copied).toEqual(['pi install npm:workflow']);
    expect(events).toEqual([
      { name: 'command_copied', properties: { package: 'workflow', locale: 'en', surface: 'directory' } },
      { name: 'repo_clicked', properties: { package: 'workflow', locale: 'en', surface: 'directory', destination: 'github' } },
    ]);
  });
  test('tracks a repository click without preventing native navigation', () => {
    const events: RecordedEvent[] = [];
    const win = setup('/', { events });
    const event = new win.MouseEvent('click', { bubbles: true, cancelable: true });
    win.document.querySelector('[data-repo-link]')!.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(events).toEqual([{ name: 'repo_clicked', properties: { package: '@scope/search', locale: 'en', surface: 'home', destination: 'github' } }]);
  });
  test('counts command copies only after the clipboard resolves', async () => {
    const events: RecordedEvent[] = [];
    const win = setup('/', { events });
    let finishCopy!: () => void;
    const pendingCopy = new Promise<void>(resolve => { finishCopy = resolve; });
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: () => pendingCopy } });
    const button = win.document.querySelector<HTMLButtonElement>('[data-copy]')!;
    button.click();
    expect(button.disabled).toBe(true);
    expect(events).toEqual([]);
    finishCopy();
    await pendingCopy;
    expect(events).toEqual([{ name: 'command_copied', properties: { package: '@scope/search', locale: 'en', surface: 'home' } }]);
    expect(button.disabled).toBe(false);
  });
  test('keeps successful copies, repository and guide clicks available while analytics loads', async () => {
    const win = setup();
    const browser = win as unknown as globalThis.Window;
    Reflect.deleteProperty(browser, 'plausible');
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } });
    win.document.querySelector<HTMLButtonElement>('[data-copy]')!.click();
    await Promise.resolve();
    const event = new win.MouseEvent('click', { bubbles: true, cancelable: true });
    win.document.querySelector('[data-repo-link]')!.dispatchEvent(event);
    win.document.querySelector('[data-guide]')!.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(event.defaultPrevented).toBe(false);
    expect(win.document.querySelector('[data-copy-label]')!.textContent).toBe('Copied');
    expect(browser.plausible?.q).toEqual([
      ['command_copied', { props: { package: '@scope/search', locale: 'en', surface: 'home' } }],
      ['repo_clicked', { props: { package: '@scope/search', locale: 'en', surface: 'home', destination: 'github' } }],
      ['guide_clicked', { props: { guide: 'jev', locale: 'en', placement: 'home_bento' } }],
    ]);
  });
  test('copies the exact command and announces success only after the clipboard write completes', async () => {
    const win = setup();
    const copied: string[] = [];
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: async (value: string) => { copied.push(value); } } });
    win.document.querySelector<HTMLButtonElement>('[data-copy]')!.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(copied).toEqual(['pi install npm:search']);
    expect(win.document.querySelector('[data-copy-label]')!.textContent).toBe('Copied');
    expect(win.document.querySelector('#copy-status')!.textContent).toContain('copied');
  });
  test('reports clipboard failure with a manual-copy instruction', async () => {
    const events: RecordedEvent[] = [];
    const win = setup('/', { events });
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('denied'); } } });
    win.document.querySelector<HTMLButtonElement>('[data-copy]')!.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(win.document.querySelector('[data-copy-label]')!.textContent).toBe('Copy');
    expect(win.document.querySelector('#copy-status')!.textContent).toContain('manually');
    expect(events).toEqual([]);
  });
  test('dismisses temporary copy feedback instead of leaving a permanent toast', async () => {
    const win = setup();
    const callbacks: Array<() => void> = [];
    win.setTimeout = callback => { callbacks.push(() => callback()); return setTimeout(() => {}, 0); };
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } });
    win.document.querySelector<HTMLButtonElement>('[data-copy]')!.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    callbacks.forEach(callback => callback());
    expect(win.document.querySelector('#copy-status')!.textContent).toBe('');
  });

  test('focuses search on slash or Cmd/Ctrl+K without hijacking input typing, and handles Escape', () => {
    const win = setup();
    const input = win.document.querySelector<HTMLInputElement>('#search')!;
    const otherInput = win.document.createElement('input');
    win.document.body.appendChild(otherInput);

    otherInput.focus();
    const inInputSlash = new win.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    otherInput.dispatchEvent(inInputSlash);
    expect(inInputSlash.defaultPrevented).toBe(false);
    expect(win.document.activeElement).toBe(otherInput);

    win.document.body.focus();
    const globalSlash = new win.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    win.document.dispatchEvent(globalSlash);
    expect(globalSlash.defaultPrevented).toBe(true);
    expect(win.document.activeElement).toBe(input);

    input.value = 'brave';
    input.dispatchEvent(new win.Event('input'));
    input.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(input.value).toBe('');
    expect(win.document.activeElement).toBe(input);

    input.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).not.toBe(input);

    for (const modifier of ['ctrlKey', 'metaKey']) {
      otherInput.focus();
      const shortcut = new win.KeyboardEvent('keydown', { key: 'k', [modifier]: true, bubbles: true, cancelable: true });
      win.document.dispatchEvent(shortcut);
      expect(shortcut.defaultPrevented).toBe(true);
      expect(win.document.activeElement).toBe(input);
    }
  });
});

describe('content page interactions', () => {
  function setupContent(surface: 'topic' | 'category' | 'detail', events: RecordedEvent[]) {
    const win = new Window({ url: `https://example.com/zh/topics/jev/` });
    windows.push(win);
    win.document.body.innerHTML = `
      <main data-interactions data-locale="zh" data-surface="${surface}">
        <button data-copy="pi install npm:pi-jev-model-router" data-package="pi-jev-model-router"><span data-copy-label>复制</span></button>
        <a data-repo-link data-package="pi-jev-model-router" data-destination="npm" href="https://www.npmjs.com/package/pi-jev-model-router">npm</a>
        <a class="package-link" href="/zh/packages/pi-web-access/">已发布详情</a>
        <a class="official-link" href="https://typesafe.ai/">TypeSafe 官网</a>
        <button data-copy="[![Pi Index](https://piindex.dev/badge/pi-web-access.svg)](https://piindex.dev/packages/pi-web-access/)"><span data-copy-label>复制徽章</span></button>
        <p id="copy-status" role="status"></p>
      </main>`;
    Object.assign(win, { plausible: recorder(events) });
    initializeInteractions(win.document as unknown as Document, win as unknown as globalThis.Window);
    return win;
  }

  test.each(['topic', 'category', 'detail'] as const)('%s copies and tracks resources without requiring a published detail page', async surface => {
    const events: RecordedEvent[] = [];
    const win = setupContent(surface, events);
    const copied: string[] = [];
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: async (value: string) => { copied.push(value); } } });
    win.document.querySelector<HTMLButtonElement>('[data-copy][data-package]')!.click();
    await Promise.resolve();
    const event = new win.MouseEvent('click', { bubbles: true, cancelable: true });
    win.document.querySelector('[data-repo-link]')!.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(copied).toEqual(['pi install npm:pi-jev-model-router']);
    expect(events).toEqual([
      { name: 'command_copied', properties: { package: 'pi-jev-model-router', locale: 'zh', surface } },
      { name: 'repo_clicked', properties: { package: 'pi-jev-model-router', locale: 'zh', surface, destination: 'npm' } },
    ]);
  });

  test('does not count internal navigation, the TypeSafe website, or badge snippets as package conversions', async () => {
    const events: RecordedEvent[] = [];
    const win = setupContent('topic', events);
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } });
    for (const selector of ['.package-link', '.official-link']) {
      const event = new win.MouseEvent('click', { bubbles: true, cancelable: true });
      win.document.querySelector(selector)!.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }
    win.document.querySelector<HTMLButtonElement>('[data-copy]:not([data-package])')!.click();
    await Promise.resolve();
    expect(events).toEqual([]);
    expect(win.document.querySelector<HTMLButtonElement>('[data-copy]:not([data-package]) [data-copy-label]')!.textContent).toBe('已复制');
  });

  test('does not track a failed copy on a topic page', async () => {
    const events: RecordedEvent[] = [];
    const win = setupContent('topic', events);
    Object.defineProperty(win.navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('denied'); } } });
    win.document.querySelector<HTMLButtonElement>('[data-copy][data-package]')!.click();
    await Promise.resolve();
    expect(events).toEqual([]);
    expect(win.document.querySelector('#copy-status')!.textContent).toContain('手动复制');
  });
});
