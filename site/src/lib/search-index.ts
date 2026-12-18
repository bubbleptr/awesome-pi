import type { Category, Resource } from './catalog';
import { categoryLabel } from './i18n';

export type SearchEntry = Omit<Resource, 'searchText'> & {
  index: number;
  stars: number | null;
  downloads: number | null;
  trend: number | null;
  added: string | null;
  guide: string | null;
  featured?: { version: string; url: string };
};

export type SearchIndex = { entries: SearchEntry[]; categories: Category[] };

/** Reuse the bilingual card data instead of transferring a second copy for search. */
export function searchable(entry: SearchEntry, categories: Category[]): SearchEntry & { searchText: string } {
  const labels = entry.categories.flatMap(id => {
    const name = categories.find(category => category.id === id)?.name ?? id;
    return [name, categoryLabel(name, 'zh')];
  });
  const searchText = [
    entry.name, ...entry.descriptions.en, ...entry.descriptions.zh,
    ...labels, entry.kind, entry.install,
  ].join(' ');
  return { ...entry, searchText };
}
