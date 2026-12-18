import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { addedKey, loadAddedSnapshot } from '../../src/lib/added';
import type { Locale, Resource } from '../../src/lib/catalog';
import { parseUtcDay } from '../../src/lib/card-format';
import { buildPublicCatalog } from '../../src/lib/public-catalog';

const root = new URL('../../../', import.meta.url);
export const dates = 'site/src/data/added-dates.json';
export const catalog = 'mcp/catalog.snapshot.json';
export const paths = ['README.md', 'README.en.md', dates, catalog];

export function git(...args: string[]) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
}

// Never check out or run the proposed tree. Only read bounded regular blobs at
// fixed paths, even if the contributor has changed the workflow or .gitattributes.
export function readProposal(base: string, head: string) {
  if (![base, head].every(sha => /^[a-f0-9]{40}$/.test(sha)) || git('rev-parse', 'HEAD').trim() !== base) {
    throw new Error('Expected a trusted base checkout and full Git commit IDs.');
  }
  try { git('merge-base', '--is-ancestor', base, head); }
  catch { throw new Error('Merge the current base branch into the proposal or rebase and retry.'); }
  const changes = git('diff', '--no-ext-diff', '--no-textconv', '--no-renames', '--raw', '-z', base, head, '--').split('\0');
  const files = new Map<string, string>();
  for (let i = 0; i < changes.length - 1; i += 2) {
    const path = changes[i + 1];
    if (!paths.includes(path) || !/^:100644 100644 [a-f0-9]+ [a-f0-9]+ M$/.test(changes[i])) {
      throw new Error('Only the two READMEs and their two generated files may change. Split all other edits for manual review.');
    }
    const ref = head + ':' + path;
    const length = Number(git('cat-file', '-s', ref));
    const body = git('cat-file', 'blob', ref);
    if (Buffer.byteLength(body) !== length || body.includes('\uFFFD') || body.includes('\0')) throw new Error('Invalid text file.');
    files.set(path, body);
  }
  if (!files.has(paths[0]) || !files.has(paths[1])) throw new Error('Add the entry to both README.md and README.en.md.');
  const baseText = { zh: readFileSync(new URL(paths[0], root), 'utf8'), en: readFileSync(new URL(paths[1], root), 'utf8') };
  return { baseText, next: { zh: files.get(paths[0])!, en: files.get(paths[1])! }, files };
}

export function generatedIssues(markdown: Record<Locale, string>, resource: Resource, files: Map<string, string>) {
  const issues: string[] = [];
  const previous = loadAddedSnapshot();
  const key = addedKey(resource);
  const raw = files.get(dates);
  let valid = false;
  if (raw && raw.length < 256 * 1024) {
    try {
      const submitted = JSON.parse(raw);
      const day = submitted.entries[key];
      const timestamp = new Date(submitted.generatedAt);
      const expected = { generatedAt: timestamp.toISOString(), entries: { ...previous.entries, [key]: day } };
      valid = typeof day === 'string' && parseUtcDay(day) !== null && !Object.hasOwn(previous.entries, key)
        && day >= Object.values(previous.entries).sort()[0] && day <= expected.generatedAt.slice(0, 10) && timestamp.getTime() <= Date.now() + 300000
        && timestamp.getTime() >= Date.parse(previous.generatedAt) && isDeepStrictEqual(submitted, expected)
        && raw === JSON.stringify(submitted, null, 2) + '\n';
    } catch { /* leave invalid */ }
  }
  if (!valid) issues.push('收录日期缺失或影响其他记录。在 site 目录运行 bun run added 并检查差异。');

  const current = buildPublicCatalog({ markdown });
  const submitted = files.get(catalog);
  const serialize = () => JSON.stringify(current, null, 2) + '\n';
  if (submitted !== serialize()) {
    // Bulk stats may have advanced since the last MCP export. Also allow an
    // exact export that preserves every unrelated metric from the base file.
    const old = JSON.parse(readFileSync(new URL(catalog, root), 'utf8')) as typeof current;
    current.statsGeneratedAt = old.statsGeneratedAt;
    const byId = new Map(old.packages.map(item => [item.id, item]));
    for (const item of current.packages) {
      const prior = byId.get(item.id);
      if (!prior) continue;
      const { stars, weeklyDownloads, weeklyTrendPercent, repoUrl } = prior;
      Object.assign(item, { stars, weeklyDownloads, weeklyTrendPercent, repoUrl });
    }
    if (submitted !== serialize()) issues.push('MCP 快照与目录不一致。在 site 目录运行 bun run export-catalog。');
  }
  return issues;
}
