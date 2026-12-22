import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { attested } from '../scripts/review';
import { generatedIssues, dates, catalog } from '../scripts/review/inputs';
import { percentile, score } from '../scripts/review/score';
import type { Metadata } from '../scripts/review/metadata';
import { extractCandidate } from '../scripts/review/candidate';
import { featuredFor, fingerprint, verificationFor, type Verification } from '../src/lib/curation';
import { addedKey, loadAddedSnapshot } from '../src/lib/added';
import { buildPublicCatalog } from '../src/lib/public-catalog';

const pkg = 'pi-index-review-fixture';
const line = (description: string) =>
  '- [' + pkg + '](https://github.com/example/' + pkg + ') - ' + description + ' `pi install npm:' + pkg + '`';
const small = '## Packages\n### Utilities\n- [demo](https://github.com/example/demo) - Demo.\n';
function add(base: { en: string; zh: string }) {
  const insert = (body: string, text: string) => body.replace('### Utilities\n', '### Utilities\n' + line(text) + '\n');
  return { en: insert(base.en, 'Tests the catalog.'), zh: insert(base.zh, '验证目录。') };
}
const base = { zh: small, en: small };
const { resource, repo } = extractCandidate(base, add(base));
const now = new Date('2026-10-31T12:00:00Z');
const meta: Metadata = {
  version: '1.0.0', gitHead: 'a'.repeat(40), repository: repo, piEntry: true, deprecated: false, archived: false,
  first: '2026-10-17', latest: '2026-10-31', stars: 0, weekly: null, monthly: null, trend: null,
  sourceMatched: true, ci: 'passed',
};
const proof: Verification = {
  fingerprint: fingerprint(resource), version: meta.version!, gitHead: meta.gitHead!,
  verifiedOn: '2026-10-31', review: 'https://example.org/review', behavior: 'integration',
  checks: 'https://example.org/ci', reproduction: 'https://example.org/report',
};

describe('catalog scoring and independently verified recommendations', () => {
  test('new packages qualify at 65 when gates pass, regardless of adoption', () => {
    const result = score(resource, { ...meta, first: meta.latest }, { now, reviewed: true });
    expect(result).toMatchObject({ total: 65, tier: 'listed', blockers: [] });
    expect(score(resource, { ...meta, stars: 999999, weekly: 987654 }, { now }))
      .toMatchObject({ tier: 'review', total: 50 });
    expect(score(resource, { ...meta, latest: null, first: null }, { now, reviewed: true }))
      .toMatchObject({ total: 55, tier: 'review' });
  });

  test('80+ without reproduction stays an ordinary listing', () => {
    const entries = [{ ...proof, reproduction: undefined }];
    expect(score(resource, meta, { entries, now })).toMatchObject({ total: 90, tier: 'listed' });
    expect(featuredFor(resource, entries)).toBeNull();
    expect(featuredFor(resource, [proof])).toEqual({ version: '1.0.0', url: proof.reproduction! });
    expect(score(resource, meta, { entries: [proof], now })).toMatchObject({ total: 100, tier: 'featured' });
  });

  test('changed claims, malformed links, stale versions and failed checks cannot self-promote', () => {
    const revised = { ...resource, descriptions: { en: ['Changed.'], zh: ['变更。'] } };
    expect(verificationFor(revised, [proof])).toBeNull();
    expect(verificationFor(resource, [proof, proof])).toBeNull();
    for (const reproduction of ['javascript:alert(0)', 'http://example.org', proof.checks, 'https://x@y.com']) {
      expect(featuredFor(resource, [{ ...proof, reproduction }])).toBeNull();
    }
    for (const failure of [
      { version: '1.1.0' }, { version: '1.2.3-alpha' }, { gitHead: 'c'.repeat(40) },
      { ci: 'failed' as const }, { ci: 'unknown' as const }, { archived: true },
      { archived: null }, { deprecated: true }, { piEntry: false }, { sourceMatched: null }, { repository: 'other/repo' },
    ]) {
      expect(score(resource, { ...meta, ...failure }, { now, entries: [proof], reviewed: true }).tier).toBe('review');
    }
  });

  test('reports only meaningful percentiles and keeps the zero bucket', () => {
    const peers = [0, 0, 0, 1, 1, 2, 3, 4, 5, 5];
    expect(percentile(null, peers)).toBeNull();
    expect(percentile(0, peers)).toBe('15.0');
    expect(percentile(4, peers)).toBe('75.0');
    expect(percentile(4, peers.slice(1))).toBeNull();
  });

  test('only trusts exact, independent, current and approved reviewer statements', () => {
    const head = 'b'.repeat(40);
    const ok = { state: 'APPROVED', user: { id: 7 }, commit_id: head, body: 'catalog-verified 1.0.0 ' + meta.gitHead };
    const check = (reviews: typeof ok[]) => attested(reviews, [7, 9], 9, head, meta);
    expect(check([ok])).toBeTrue();
    for (const changed of [{ state: 'COMMENTED' }, { user: { id: 9 } }, { user: { id: 22 } },
      { commit_id: meta.gitHead! }, { body: 'LGTM' }, { body: 'catalog-verified 2.0.0 ' + meta.gitHead }]) {
      expect(check([{ ...ok, ...changed }])).toBeFalse();
    }
    expect(check([ok, { ...ok, state: 'DISMISSED' }])).toBeFalse();
    expect(check([ok, { ...ok, state: 'CHANGES_REQUESTED' }])).toBeFalse();
    expect(check([{ ...ok, state: 'CHANGES_REQUESTED' }, ok])).toBeTrue();
    expect(check(Array(100).fill(ok))).toBeFalse();
  });

  test('binds both generated files to the exact new entry, preserving existing rows', () => {
    const markdown = add({
      en: readFileSync(new URL('../../README.en.md', import.meta.url), 'utf8'),
      zh: readFileSync(new URL('../../README.md', import.meta.url), 'utf8'),
    });
    const old = loadAddedSnapshot();
    const generatedAt = new Date().toISOString();
    const added = { generatedAt, entries: { ...old.entries, [addedKey(resource)]: generatedAt.slice(0, 10) } };
    const snapshot = buildPublicCatalog({ markdown });
    const serialize = (obj: unknown) => JSON.stringify(obj, null, 2) + '\n';
    const files = new Map([[dates, serialize(added)], [catalog, serialize(snapshot)]]);
    expect(generatedIssues(markdown, resource, files)).toEqual([]);
    added.entries[addedKey(resource)] = Object.values(old.entries).sort()[0];
    files.set(dates, serialize(added));
    expect(generatedIssues(markdown, resource, files)).toEqual([]);
    added.entries[Object.keys(old.entries)[0]] = '2020-11-11';
    snapshot.packages[0].install = 'bad';
    files.set(dates, serialize(added));
    files.set(catalog, serialize(snapshot));
    expect(generatedIssues(markdown, resource, files)).toHaveLength(2);
    expect(generatedIssues(markdown, resource, new Map())).toHaveLength(2);
  });
});
