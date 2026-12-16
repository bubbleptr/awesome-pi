import type { Catalog, Category, Locale } from './catalog';

export const PAGE_SIZE = 24;

type DirectoryCategory = Pick<Category, 'id' | 'kind'>;

// A kind with a single category has one listing, including for old ?category= links.
function hasSiblings(category: DirectoryCategory, categories: DirectoryCategory[]): boolean {
  return categories.some(other => other.kind === category.kind && other.id !== category.id);
}

function directorySlug(category: string, page: number, categories: DirectoryCategory[]): string {
  const segments: string[] = [];
  if (category !== 'all') {
    const child = categories.find(item => item.id === category);
    segments.push(child?.kind ?? category);
    if (child && hasSiblings(child, categories)) segments.push(child.id);
  }
  if (page > 1) segments.push('page', String(page));
  return segments.join('/');
}

export function directoryPath(locale: Locale, category = 'all', page = 1, categories: DirectoryCategory[] = []): string {
  const base = locale === 'zh' ? '/zh/directory/' : '/directory/';
  const slug = directorySlug(category, page, categories);
  return slug ? `${base}${slug}/` : base;
}

export function directoryPages(catalog: Catalog): { category: string; page: number }[] {
  // A resource can be in several subcategories but only counts once in its kind.
  const counts = new Map([['all', catalog.resources.length]]);
  for (const { kind } of catalog.resources) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  for (const category of catalog.categories) {
    if (hasSiblings(category, catalog.categories)) counts.set(category.id, category.count);
  }
  return [...counts].flatMap(([category, count]) =>
    Array.from({ length: Math.ceil(count / PAGE_SIZE) }, (_, index) => ({ category, page: index + 1 })),
  );
}

export function directoryStaticPaths(catalog: Catalog) {
  return directoryPages(catalog).map(props => ({
    params: { path: directorySlug(props.category, props.page, catalog.categories) || undefined },
    props,
  }));
}
