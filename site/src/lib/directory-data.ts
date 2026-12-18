import englishReadme from '../../../README.en.md?raw';
import chineseReadme from '../../../README.md?raw';
import { addedDateFor, latestAddedDate, loadAddedSnapshot, parseAddedSnapshot } from './added';
import type { Resource } from './catalog';
import { featuredFor } from './curation';
import { sortResources } from './filter';
import { createPublishedCatalog, packagePath } from './published-routes';
import type { SearchEntry, SearchIndex } from './search-index';
import { loadStats, parseSnapshot, statsFor } from './stats';

export const catalog = createPublishedCatalog({ en: englishReadme, zh: chineseReadme });

// Vite inlines the files for the Astro build. Direct Bun imports read the same snapshots from disk.
const snapshots = import.meta.env.SSR
  ? import.meta.glob<string>(['../data/stats.json', '../data/added-dates.json'], { query: '?raw', import: 'default', eager: true })
  : null;
export const stats = snapshots ? parseSnapshot(snapshots['../data/stats.json'] ?? '{}') : loadStats();
export const addedSnapshot = snapshots ? parseAddedSnapshot(snapshots['../data/added-dates.json'] ?? '{}') : loadAddedSnapshot();
export const addedReferenceDate = latestAddedDate(addedSnapshot);

export function searchEntry(resource: Resource, index = catalog.resources.indexOf(resource)): SearchEntry {
  const { id, name, url, install, kind, categories, descriptions } = resource;
  const { stars, weekly, trend } = statsFor(resource, stats);
  const featured = featuredFor(resource);
  return {
    id, name, url, install, kind, categories, descriptions,
    index, stars, downloads: weekly, trend,
    added: addedDateFor(resource, addedSnapshot),
    guide: packagePath(resource, 'en') ?? null,
    ...(featured ? { featured } : {}),
  };
}

export function buildSearchIndex(): SearchIndex {
  return { entries: catalog.resources.map(searchEntry), categories: catalog.categories };
}

type HomeSection = { id: 'newest' | 'popular' | 'themes' | 'clients'; resources: Resource[] };

export function homeSections(): HomeSection[] {
  const { entries } = buildSearchIndex();
  const used = new Set<number>();
  function take(candidates: SearchEntry[], limit: number): Resource[] {
    return candidates.filter(entry => !used.has(entry.index)).slice(0, limit).map(entry => {
      used.add(entry.index);
      return catalog.resources[entry.index];
    });
  }

  const packages = entries.filter(entry => entry.kind === 'packages' && entry.downloads !== null);
  const popular = take(sortResources(packages, 'downloads'), 6);

  // Keep at least three candidates for each smaller section, even after a batch of new entries.
  const byDate = sortResources(entries, 'newest');
  const reserved = ['themes', 'clients'].flatMap(kind => byDate.filter(entry => entry.kind === kind).slice(-3));
  const newest = take(byDate.filter(entry => entry.added !== null && !reserved.includes(entry)), 6);

  const byStars = sortResources(entries, 'stars');
  const themes = byStars.filter(entry => entry.kind === 'themes');
  const featured = take([
    ...themes.filter(entry => entry.categories.includes('featured-themes')),
    ...themes.filter(entry => !entry.categories.includes('featured-themes')),
  ], 3);
  const clients = take(byStars.filter(entry => entry.kind === 'clients'), 3);

  return [
    { id: 'newest', resources: newest },
    { id: 'popular', resources: popular },
    { id: 'themes', resources: featured },
    { id: 'clients', resources: clients },
  ];
}
