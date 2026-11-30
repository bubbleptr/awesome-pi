import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { loadPublishedCatalog } from '../src/lib/published-routes';
import { addedKey, readAddedSnapshot, type AddedSnapshot } from '../src/lib/added';

const addedFile = new URL('../src/data/added-dates.json', import.meta.url);
const repoRoot = new URL('../..', import.meta.url);

const catalog = loadPublishedCatalog();
const previous = readAddedSnapshot(addedFile);
const entries: Record<string, string> = { ...previous.entries };

const missing = catalog.resources.filter(resource => !entries[addedKey(resource)]);

if (missing.length > 0) {
  const exactHits = new Map<string, string>();
  const urlHits = new Map<string, string>();

  try {
    const gitLog = execFileSync(
      'git',
      ['log', '--reverse', '--format=COMMIT:%ad', '--date=short', '-p', '--', 'README.en.md'],
      { cwd: repoRoot, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );

    let currentDate = '';
    for (const line of gitLog.split('\n')) {
      if (line.startsWith('COMMIT:')) {
        currentDate = line.slice('COMMIT:'.length).trim();
        continue;
      }
      if (!currentDate || !line.startsWith('+') || line.startsWith('+++')) continue;
      for (const resource of missing) {
        const key = addedKey(resource);
        if (!exactHits.has(key) && line.includes(`[${resource.name}](${resource.url})`)) {
          exactHits.set(key, currentDate);
        }
        if (!urlHits.has(key) && line.includes(`(${resource.url})`)) {
          urlHits.set(key, currentDate);
        }
      }
    }
  } catch (error) {
    console.warn(`warning: unable to inspect git log for added dates: ${(error as Error).message}`);
  }

  const today = new Date().toISOString().slice(0, 10);
  for (const resource of missing) {
    const key = addedKey(resource);
    entries[key] = exactHits.get(key) ?? urlHits.get(key) ?? today;
  }
}

const sortedEntries = Object.fromEntries(
  Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)),
);
const snapshot: AddedSnapshot = {
  generatedAt: new Date().toISOString(),
  entries: sortedEntries,
};

mkdirSync(new URL('../src/data/', import.meta.url), { recursive: true });
writeFileSync(addedFile, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(
  `added-dates: ${Object.keys(sortedEntries).length} total entries (${missing.length} backfilled).`,
);
