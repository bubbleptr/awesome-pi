export type SortOrder = 'default' | 'newest' | 'stars' | 'downloads' | 'trend';
export type Filters = { q: string; category: string; sort?: SortOrder };
export type SearchableResource = { searchText: string; categories: string[]; kind: string };
export type SortableResource = {
  index: number;
  stars: number | null;
  downloads: number | null;
  trend: number | null;
  added?: string | null;
};

const VALID_SORTS = new Set<SortOrder>(['default', 'newest', 'stars', 'downloads', 'trend']);

function compareDescNullLast(a: number | null, b: number | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return b - a;
}

function compareDateDescNullLast(a: string | null | undefined, b: string | null | undefined): number {
  const left = a || null;
  const right = b || null;
  if (left === right) return 0;
  if (left === null) return 1;
  if (right === null) return -1;
  return right.localeCompare(left);
}

export function sortResources<T extends SortableResource>(resources: readonly T[], sort: SortOrder = 'default'): T[] {
  const copy = [...resources];
  if (sort === 'default') return copy.sort((a, b) => a.index - b.index);
  return copy.sort((a, b) => {
    if (sort === 'newest') {
      return compareDateDescNullLast(a.added, b.added) || a.index - b.index;
    }
    if (sort === 'stars') {
      return compareDescNullLast(a.stars, b.stars) || a.index - b.index;
    }
    if (sort === 'downloads') {
      return (
        compareDescNullLast(a.downloads, b.downloads) ||
        compareDescNullLast(a.stars, b.stars) ||
        a.index - b.index
      );
    }
    return (
      compareDescNullLast(a.trend, b.trend) ||
      compareDescNullLast(a.downloads, b.downloads) ||
      compareDescNullLast(a.stars, b.stars) ||
      a.index - b.index
    );
  });
}

export function matchesResource(resource: SearchableResource, filters: Filters): boolean {
  if (filters.category !== 'all' && resource.kind !== filters.category && !resource.categories.includes(filters.category)) return false;
  const haystack = resource.searchText.normalize('NFKC').toLowerCase();
  return filters.q.normalize('NFKC').trim().toLowerCase().split(/\s+/).every(term => haystack.includes(term));
}

export function filterResources<T extends SearchableResource>(resources: T[], filters: Filters): T[] {
  return resources.filter(resource => matchesResource(resource, filters));
}

export function readFilters(search: string, categories: string[]): Filters {
  const params = new URLSearchParams(search);
  const candidate = params.get('category') ?? 'all';
  const rawSort = params.get('sort') as SortOrder | null;
  const sort: SortOrder = rawSort && VALID_SORTS.has(rawSort) ? rawSort : 'default';
  return {
    q: (params.get('q') ?? '').trim(),
    category: ['all', 'packages', 'themes', 'integrations', 'durable', 'clients', 'distributions', 'community', ...categories].includes(candidate) ? candidate : 'all',
    sort,
  };
}

export function writeFilters(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.category !== 'all') params.set('category', filters.category);
  if (filters.sort && filters.sort !== 'default') params.set('sort', filters.sort);
  return params.size ? `?${params.toString()}` : '';
}
