import { readFileSync } from 'node:fs';
import type { Resource } from './catalog';
import { parseUtcDay } from './card-format';
export { isRecentlyAdded } from './card-format';

export type AddedSnapshot = {
  generatedAt: string;
  entries: Record<string, string>;
};

export function addedKey(resource: Pick<Resource, 'name' | 'url'>): string {
  return `${resource.name}|${resource.url}`;
}

export function emptyAddedSnapshot(): AddedSnapshot {
  return { generatedAt: '', entries: {} };
}

export function parseAddedSnapshot(raw: string): AddedSnapshot {
  const parsed = JSON.parse(raw) as Partial<AddedSnapshot>;
  return {
    generatedAt: typeof parsed.generatedAt === 'string' ? parsed.generatedAt : '',
    entries: parsed.entries && typeof parsed.entries === 'object' ? parsed.entries : {},
  };
}

export function readAddedSnapshot(path: string | URL): AddedSnapshot {
  let raw: string;
  try { raw = readFileSync(path, 'utf8'); }
  catch (error) {
    if ((error as { code?: string }).code === 'ENOENT') return emptyAddedSnapshot();
    throw error;
  }
  return parseAddedSnapshot(raw);
}

export function loadAddedSnapshot(): AddedSnapshot {
  return readAddedSnapshot(new URL('../data/added-dates.json', import.meta.url));
}

export function addedDateFor(resource: Pick<Resource, 'name' | 'url'>, snapshot: AddedSnapshot): string | null {
  const value = snapshot.entries[addedKey(resource)];
  return parseUtcDay(value) !== null ? value : null;
}

export function latestAddedDate(snapshot: AddedSnapshot): string {
  let latest = '';
  for (const date of Object.values(snapshot.entries)) {
    if (parseUtcDay(date) !== null && date > latest) latest = date;
  }
  if (latest) return latest;
  const fallback = snapshot.generatedAt.slice(0, 10);
  return parseUtcDay(fallback) !== null ? fallback : '';
}
