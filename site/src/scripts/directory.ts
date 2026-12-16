import { directoryOrder, directoryPath, PAGE_SIZE } from '../lib/directory-paths';
import { filterResources, readFilters, sortResources, writeFilters, type SortOrder } from '../lib/filter';
import { searchable, type SearchIndex } from '../lib/search-index';
import { initializeInteractions } from './interactions';
import { renderSearchCard } from './search-card';

async function fetchIndex(window: Window) {
  const response = await window.fetch('/search-index.json');
  if (!response.ok) throw new Error(`Search index unavailable (${response.status})`);
  const { entries, categories }: SearchIndex = await response.json();
  return { entries: entries.map(entry => searchable(entry, categories)), categories };
}

export function initializeDirectory(document: Document, window: Window, renderCard = renderSearchCard): void {
  const root = document.querySelector<HTMLElement>('[data-directory]');
  if (!root) return;
  initializeInteractions(document, window);

  const locale = root.dataset.locale === 'zh' ? 'zh' : 'en';
  const zh = locale === 'zh';
  const scope = root.dataset.scope ?? 'all';
  const referenceDate = root.dataset.referenceDate ?? '';
  const nav = root.querySelectorAll<HTMLElement>('.kind-tabs, .sidebar');
  const input = root.querySelector<HTMLInputElement>('#search');
  const layout = root.querySelector<HTMLElement>('.directory-layout');
  if (!input || !layout || !layout.querySelector('.results')) return;
  const select = root.querySelector<HTMLSelectElement>('#mobile-category')!;
  const sortSelect = root.querySelector<HTMLSelectElement>('#sort-select')!;
  const clear = root.querySelector<HTMLButtonElement>('#clear-search')!;
  const language = document.querySelector<HTMLAnchorElement>('[data-language]')!;
  const languagePath = new URL(language.href).pathname;
  const home = root.querySelector<HTMLElement>('[data-home-sections]');
  const list = layout.querySelector<HTMLElement>('.results .resource-list')!;
  const pager = layout.querySelector<HTMLElement>('.pagination')!;
  const heading = layout.querySelector<HTMLElement>('#results-heading')!;
  const count = layout.querySelector<HTMLElement>('#result-count')!;
  const empty = layout.querySelector<HTMLElement>('#empty-state')!;
  const error = layout.querySelector<HTMLElement>('#search-error')!;
  const options = [...select.options];
  // A search or custom sort replaces the static page, including its page number and examples.
  const pageLabels = [...root.querySelectorAll<HTMLElement>('[data-filtered-text]')].map(element => ({
    element, original: element.textContent, filtered: element.dataset.filteredText!,
  }));
  const staticPage = {
    rows: [...list.children], links: [...pager.children], heading: heading.textContent, count: count.textContent,
  };

  // Preserve direct links created by the original directory and by MCP.
  const legacyCategory = new URLSearchParams(window.location.search).get('category');
  const legacy = legacyCategory && options.find(o => o.value === legacyCategory || o.dataset.alias === legacyCategory);
  if (legacy && legacy.dataset.path) {
    const params = new URLSearchParams(window.location.search);
    params.delete('category');
    window.location.replace(legacy.dataset.path + (params.size ? `?${params}` : '') + window.location.hash);
    return;
  }

  let request: ReturnType<typeof fetchIndex> | undefined;
  function loadIndex() {
    return request ??= fetchIndex(window).catch(reason => {
      request = undefined;
      throw reason;
    });
  }

  let generation = 0;
  let page = 1;
  const query = (number = 1) => {
    const search = writeFilters({ q: input.value, category: 'all', sort: sortSelect.value as SortOrder });
    return number > 1 && search ? `${search}&page=${number}` : search;
  };

  function updateCategoryLinks(parent: HTMLElement) {
    for (const link of parent.querySelectorAll<HTMLAnchorElement>('a[data-category]')) {
      link.search = query();
    }
  }

  function renderPager(pages: number) {
    pager.replaceChildren();
    pager.hidden = pages < 2;
    if (pages < 2) return;
    const link = (number: number, label: string, rel?: string) => {
      const anchor = document.createElement('a');
      anchor.textContent = label;
      anchor.href = window.location.pathname + query(number);
      anchor.dataset.page = String(number);
      if (rel) anchor.rel = rel;
      if (page === number) anchor.setAttribute('aria-current', 'page');
      pager.append(anchor);
    };
    if (page > 1) link(page - 1, zh ? '上一页' : 'Previous', 'prev');
    for (let i = 1; i <= pages; i++) link(i, String(i));
    if (page < pages) link(page + 1, zh ? '下一页' : 'Next', 'next');
  }

  // Only a text query or a non-default sort needs the full index. With neither,
  // use the original static markup, including its ordinary, crawlable page links.
  const render = async (history?: 'replace' | 'push') => {
    const revision = ++generation;
    const search = query(page);
    const active = Boolean(search);
    for (const { element, original, filtered } of pageLabels) {
      element.textContent = active ? filtered : original;
    }
    if (history) {
      window.history[history === 'push' ? 'pushState' : 'replaceState'](null, '', window.location.pathname + search);
    }
    language.href = languagePath + search;
    clear.hidden = !input.value;
    if (home) {
      if (active) home.remove();
      else if (!home.isConnected) layout.before(home);
      layout.hidden = !active;
      select.parentElement!.hidden = !active;
      sortSelect.parentElement!.hidden = !active;
    }
    for (const parent of nav) updateCategoryLinks(parent);
    empty.hidden = error.hidden = true;
    if (!active) {
      list.removeAttribute('aria-busy');
      if (revision > 1) {
        list.replaceChildren(...staticPage.rows);
        pager.replaceChildren(...staticPage.links);
        pager.hidden = staticPage.links.length < 2;
        heading.textContent = staticPage.heading;
        count.textContent = staticPage.count;
      }
      return;
    }

    try {
      list.setAttribute('aria-busy', 'true');
      heading.textContent = zh ? '正在加载…' : 'Loading…';
      count.textContent = '';
      pager.hidden = true;
      const { entries, categories } = await loadIndex();
      if (revision !== generation) return;
      const sort = sortSelect.value as SortOrder;
      const filtered = filterResources(entries, { q: input.value, category: scope });
      const matches = scope === 'all' && sort === 'default' ? directoryOrder(filtered) : sortResources(filtered, sort);
      const pages = Math.ceil(matches.length / PAGE_SIZE);
      const lastPage = Math.max(1, pages);
      if (page > lastPage) {
        page = lastPage;
        window.history.replaceState(null, '', window.location.pathname + query(page));
        language.href = languagePath + query(page);
      }
      const slice = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
      list.replaceChildren(...slice.map(entry => renderCard(document, locale, entry, categories, referenceDate)));
      updateCategoryLinks(list);
      renderPager(pages);
      heading.textContent = input.value.trim()
        ? (zh ? '搜索结果' : 'Search results')
        : sortSelect.selectedOptions[0].textContent;
      count.textContent = zh ? `${matches.length} / ${entries.length} 项资源` : `${matches.length} of ${entries.length} resources`;
      empty.hidden = matches.length !== 0;
    } catch {
      if (revision !== generation) return;
      heading.textContent = '';
      list.replaceChildren();
      error.hidden = false;
    } finally {
      if (revision === generation) list.removeAttribute('aria-busy');
    }
  };

  const restore = () => {
    const filters = readFilters(window.location.search, []);
    input.value = filters.q;
    sortSelect.value = filters.sort ?? 'default';
    select.value = scope;
    const requested = Number(new URLSearchParams(window.location.search).get('page'));
    page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
    void render();
  };

  function update(history: 'replace' | 'push' = 'replace') {
    page = 1;
    void render(history);
  }

  const reset = () => {
    input.value = '';
    sortSelect.value = 'default';
    update();
    input.focus();
  };

  input.addEventListener('focus', () => { void loadIndex().catch(() => {}); });
  input.addEventListener('input', () => update());
  input.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    if (input.value) clear.click();
    else input.blur();
  });
  input.form?.addEventListener('submit', event => {
    event.preventDefault();
    if (home) window.location.assign(directoryPath(locale) + query());
    else update();
  });
  clear.addEventListener('click', () => {
    input.value = '';
    update();
    input.focus();
  });
  select.addEventListener('change', () => {
    const target = select.selectedOptions[0].dataset.path;
    if (target) window.location.assign(target + query());
  });
  sortSelect.addEventListener('change', () => update('push'));
  root.querySelector('[data-reset]')!.addEventListener('click', reset);
  root.querySelector('[data-retry]')!.addEventListener('click', () => { void render(); });
  pager.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const link = (event.target as Element).closest<HTMLElement>('a[data-page]');
    if (!link) return;
    event.preventDefault();
    page = Number(link.dataset.page);
    void render('push').then(() => {
      heading.focus();
      heading.scrollIntoView?.({ block: 'start' });
    });
  });
  document.addEventListener('keydown', event => {
    const slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
    const palette = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
    if (!slash && !palette) return;
    const target = event.target as HTMLElement;
    if (!palette && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
    event.preventDefault();
    input.focus();
    input.select();
  });
  window.addEventListener('popstate', restore);
  restore();

  // Resource fragments from the former home or an earlier listing may now be on another page.
  const id = window.location.hash.slice(1);
  if (scope === 'all' && !query() && id && !document.getElementById(id)) {
    void loadIndex().then(({ entries }) => {
      if (query() || window.location.hash.slice(1) !== id) return;
      const index = directoryOrder(entries).findIndex(entry => entry.id === id);
      if (index < 0) return;
      const path = directoryPath(locale, 'all', Math.floor(index / PAGE_SIZE) + 1);
      if (path !== window.location.pathname) window.location.replace(path + '#' + id);
    }).catch(() => {});
  }
}
