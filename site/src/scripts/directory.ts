import { matchesResource, readFilters, sortResources, writeFilters, type Filters, type SortOrder } from '../lib/filter';
import { text } from '../lib/i18n';
import { initializeInteractions } from './interactions';

function parseMetric(value: string | undefined): number | null {
  if (value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const element = target as { tagName?: string; isContentEditable?: boolean };
  if (element.isContentEditable) return true;
  const tag = element.tagName?.toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export function initializeDirectory(document: Document, window: Window): void {
  const root = document.querySelector<HTMLElement>('[data-directory]');
  if (!root) return;
  const locale = root.dataset.locale === 'zh' ? 'zh' : 'en';
  const t = text[locale];
  const input = document.querySelector<HTMLInputElement>('#search')!;
  const select = document.querySelector<HTMLSelectElement>('#mobile-category')!;
  const sortSelect = document.querySelector<HTMLSelectElement>('#sort-select');
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-category]')];
  const kindTabs = [...document.querySelectorAll<HTMLAnchorElement>('[data-kind-tab]')];
  const sidebar = document.querySelector<HTMLElement>('aside[data-sidebar]');
  const sidebarGroups = [...document.querySelectorAll<HTMLElement>('[data-sidebar-group]')];
  const layout = document.querySelector<HTMLElement>('.directory-layout');
  const resourceList = document.querySelector<HTMLElement>('.resource-list');

  const rows = [...document.querySelectorAll<HTMLElement>('[data-resource]')].map((element, index) => ({
    element,
    index,
    kind: element.dataset.kind!,
    categories: (element.dataset.categories ?? '').split(' ').filter(Boolean),
    searchText: `${element.dataset.search ?? ''} ${element.dataset.kind ?? ''} ${element.textContent ?? ''}`,
    stars: parseMetric(element.dataset.stars),
    downloads: parseMetric(element.dataset.downloads),
    trend: parseMetric(element.dataset.trend),
    added: element.dataset.added || null,
  }));

  const categoryToKind = new Map<string, string>();
  for (const row of rows) {
    categoryToKind.set(row.kind, row.kind);
    for (const category of row.categories) {
      if (!categoryToKind.has(category)) categoryToKind.set(category, row.kind);
    }
  }
  for (const tab of kindTabs) {
    const kind = tab.dataset.kindTab;
    if (kind && kind !== 'all') categoryToKind.set(kind, kind);
  }

  const categories = [...new Set([
    ...links.map(link => link.dataset.category!).filter(Boolean),
    ...rows.flatMap(row => row.categories),
  ])];
  let filters = readFilters(window.location.search, categories);
  const languageLink = document.querySelector<HTMLAnchorElement>('[data-language]')!;
  const languagePath = new URL(languageLink.href).pathname;
  const count = document.querySelector<HTMLElement>('#result-count')!;
  const empty = document.querySelector<HTMLElement>('#empty-state')!;
  const heading = document.querySelector<HTMLElement>('#results-heading')!;
  const clear = document.querySelector<HTMLButtonElement>('#clear-search')!;

  const sidebarKinds = new Set(sidebarGroups.map(group => group.dataset.sidebarGroup!).filter(Boolean));

  function render(history: 'replace' | 'push' | false = false): void {
    const sort: SortOrder = filters.sort ?? 'default';
    if (resourceList) {
      const sorted = sortResources(rows, sort);
      const currentChildren = [...resourceList.children];
      const orderChanged = sorted.length === currentChildren.length
        ? sorted.some((row, idx) => currentChildren[idx] !== row.element)
        : true;
      if (orderChanged) {
        for (const row of sorted) resourceList.appendChild(row.element);
      }
    }

    let visible = 0;
    for (const row of rows) {
      row.element.hidden = !matchesResource(row, filters);
      if (!row.element.hidden) visible++;
    }

    input.value = filters.q;
    clear.hidden = !filters.q;
    if (sortSelect) sortSelect.value = sort;
    const filtered = filters.category !== 'all' || filters.q.length > 0;
    count.textContent = filtered
      ? (locale === 'zh' ? `${visible} / ${rows.length} 项资源` : `${visible} of ${rows.length} resources`)
      : (locale === 'zh' ? `${rows.length} 项资源` : `${rows.length} resources`);
    empty.hidden = visible !== 0;

    const activeKind = filters.category === 'all' ? 'all' : (categoryToKind.get(filters.category) ?? filters.category);
    const hasExactCategoryLink = links.some(link => link.dataset.category === filters.category);

    const hasSelectOption = [...select.options].some(option => option.value === filters.category);
    select.value = hasSelectOption ? filters.category : activeKind;

    heading.textContent = t.all;
    for (const link of links) {
      const linkCategory = link.dataset.category!;
      const kindTab = link.dataset.kindTab;
      const isLeafAliasMatch = !hasExactCategoryLink && kindTab !== undefined && kindTab === activeKind;
      const active = linkCategory === filters.category || isLeafAliasMatch;
      const parentActive = !active && kindTab !== undefined && kindTab !== 'all' && kindTab === activeKind;

      if (active) {
        link.setAttribute('aria-current', 'true');
        heading.textContent = link.dataset.label ?? link.textContent?.trim() ?? t.all;
      } else {
        link.removeAttribute('aria-current');
      }

      if (kindTab !== undefined) {
        if (parentActive) link.setAttribute('data-parent-active', 'true');
        else link.removeAttribute('data-parent-active');
      }

      link.href = `${window.location.pathname}${writeFilters({ ...filters, category: linkCategory })}`;
    }

    if (sidebar && layout) {
      const showSidebar = activeKind === 'all' || sidebarKinds.has(activeKind);
      sidebar.hidden = !showSidebar;
      layout.dataset.sidebarState = showSidebar ? 'visible' : 'hidden';
      for (const group of sidebarGroups) {
        const groupKind = group.dataset.sidebarGroup;
        group.hidden = activeKind !== 'all' && groupKind !== activeKind;
      }
    }

    const query = writeFilters(filters);
    languageLink.href = `${languagePath}${query}`;
    if (history) window.history[history === 'push' ? 'pushState' : 'replaceState'](null, '', `${window.location.pathname}${query}${window.location.hash}`);
  }

  function update(next: Filters, history: 'replace' | 'push' = 'replace') { filters = next; render(history); }

  input.addEventListener('input', () => {
    const start = input.selectionStart;
    const end = input.selectionEnd;
    update({ ...filters, q: input.value });
    if (start !== null && end !== null) {
      try { input.setSelectionRange(start, end); } catch { /* Search inputs do not expose selection in every browser. */ }
    }
  });
  input.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (input.value) {
      event.preventDefault();
      update({ ...filters, q: '' });
    } else {
      input.blur();
    }
  });
  clear.addEventListener('click', () => { update({ ...filters, q: '' }); input.focus(); });
  select.addEventListener('change', () => update({ ...filters, category: select.value }, 'push'));
  sortSelect?.addEventListener('change', () => update({ ...filters, sort: sortSelect.value as SortOrder }, 'push'));

  for (const link of links) link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    update({ ...filters, category: link.dataset.category! }, 'push');
  });

  document.querySelectorAll<HTMLButtonElement>('[data-reset]').forEach(button => {
    button.addEventListener('click', () => { update({ q: '', category: 'all', sort: 'default' }, 'push'); input.focus(); });
  });

  document.addEventListener('keydown', event => {
    const isSlash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
    const isPalette = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
    if (isPalette) {
      event.preventDefault();
      input.focus();
      input.select();
      return;
    }
    if (isSlash && !isEditableElement(event.target)) {
      event.preventDefault();
      input.focus();
      input.select();
    }
  });

  window.addEventListener('popstate', () => { filters = readFilters(window.location.search, categories); render(); });

  initializeInteractions(document, window);
  render();
}
