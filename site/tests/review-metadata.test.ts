import { describe, expect, test } from 'bun:test';
import { collectMetadata } from '../scripts/review/metadata';

const pkg = '@owner/tool', repo = 'Owner/Tools', sha = 'a'.repeat(40);
const registry = 'https://registry.npmjs.org/@owner%2Ftool';
const downloads = 'https://api.npmjs.org/downloads/range/last-month/@owner%2Ftool';
const search = 'https://registry.npmjs.org/-/v1/search?text=%40owner%2Ftool&size=20';
const project = `https://api.github.com/repos/${repo}`;
const source = `${project}/contents/packages/tool/package.json?ref=${sha}`;
const actions = `${project}/actions/runs?event=push&head_sha=${sha}&per_page=100`;
const repository = { url: 'git+https://github.com/owner/tools.git', directory: 'packages/tool' };
const release = { name: pkg, version: '1.0.0', gitHead: sha, repository, pi: { skills: ['./skills'] } };
const run = { event: 'push', head_sha: sha, status: 'completed', conclusion: 'success' };
const daily = Array.from({ length: 30 }, (_, index) => ({
  day: `2026-04-${String(index + 1).padStart(2, '0')}`, downloads: index < 23 ? 10 : 15,
}));
const packument = (overrides: Record<string, unknown> = {}) => ({
  name: pkg, 'dist-tags': { latest: release.version },
  versions: {
    '1.0.0': { ...release, ...overrides }, '0.9.0': {}, '0.8.0': { deprecated: 'obsolete' },
    '0.7.0-beta.1': {}, '1.1.0-rc.1': {},
  },
  time: {
    created: '2026-01-01T00:00:00Z', '0.7.0-beta.1': '2026-02-01T00:00:00Z',
    '0.8.0': '2026-03-01T00:00:00Z', '0.9.0': '2026-04-01T00:00:00Z',
    '1.0.0': '2026-05-01T00:00:00Z', '1.1.0-rc.1': '2026-06-01T00:00:00Z',
    modified: '2026-07-01T00:00:00Z',
  },
});

function fixture(overrides: Record<string, unknown> = {}) {
  const responses: Record<string, unknown> = {
    [registry]: packument(),
    [downloads]: { package: pkg, end: daily.at(-1)!.day, downloads: daily },
    [project]: { private: false, full_name: repo, archived: false, disabled: false, stargazers_count: 12 },
    [source]: release,
    [actions]: { workflow_runs: [run] },
    ...overrides,
  };
  const requests = new Map<string, RequestInit>();
  const fetch = async (url: string, init: RequestInit) => {
    requests.set(url, init);
    const value = responses[url];
    if (value === undefined) throw new Error('Unavailable');
    return value instanceof Response ? value : Response.json(value);
  };
  return { requests, collect: (name = pkg, slug = repo) => collectMetadata(name, slug, { fetch, token: 'test-token' }) };
}

describe('public review metadata', () => {
  test('matches only a narrowly scoped published extension for AI credit', async () => {
    const pi = { extensions: ['./index.ts'] };
    for (const extra of [{}, { scripts: { postinstall: 'script' } }, { dependencies: { other: '1' } }]) {
      const { collect } = fixture({ [registry]: packument({ pi, repository: repository.url, ...extra }) });
      const result = await collect();
      expect(result.simpleEntry).toBe(Object.keys(extra).length ? undefined : 'index.ts');
    }
  });

  test('uses exact release sources, stable publication dates and complete download windows', async () => {
    const { requests, collect } = fixture();
    expect(await collect()).toEqual({
      version: '1.0.0', gitHead: sha, repository: 'owner/tools', piEntry: true, deprecated: false,
      archived: false, first: '2026-04-01T00:00:00.000Z', latest: '2026-05-01T00:00:00.000Z',
      stars: 12, weekly: 105, monthly: 335, trend: 50, sourceMatched: true, ci: 'passed',
    });
    expect(new Set(requests.keys())).toEqual(new Set([registry, downloads, project, source, actions]));
    for (const [url, init] of requests) {
      expect(init.redirect).toBe('error');
      expect(init.signal).toBeInstanceOf(AbortSignal);
      expect(new Headers(init.headers).get('authorization')).toBe(url.startsWith(project) ? 'Bearer test-token' : null);
    }
  });

  test('falls back to the exact search result, including a real zero, with no invented trend', async () => {
    const { requests, collect } = fixture({
      [downloads]: new Response(null, { status: 403 }),
      [search]: { objects: [
        { package: { name: 'tool' }, downloads: { weekly: 999, monthly: 9999 } },
        { package: { name: pkg }, downloads: { weekly: 0, monthly: 8 } },
      ] },
    });
    expect(await collect()).toMatchObject({ weekly: 0, monthly: 8, trend: null });
    expect(new Headers(requests.get(search)?.headers).has('authorization')).toBe(false);
  });

  test('rejects unrelated search hits and does not count missing days as zero', async () => {
    const { collect } = fixture({
      [downloads]: { package: pkg, end: daily.at(-1)!.day, downloads: daily.filter((_, i) => i !== 20) },
      [search]: { objects: [{ package: { name: 'other' }, downloads: { weekly: 1, monthly: 2 } }] },
    });
    expect(await collect()).toMatchObject({ weekly: 105, monthly: null, trend: null });
  });

  test('flags deprecation, disabled repositories, mismatched source versions and failed checks', async () => {
    const { collect } = fixture({
      [registry]: packument({ deprecated: 'moved', pi: { skills: [] } }),
      [project]: { private: false, full_name: repo, archived: false, disabled: true, stargazers_count: 0 },
      [source]: { name: pkg, version: '0.9.0' },
      [actions]: { workflow_runs: [run, { ...run, conclusion: 'failure' }] },
    });
    expect(await collect()).toMatchObject({
      deprecated: true, piEntry: false, latest: '2026-04-01T00:00:00.000Z',
      archived: true, stars: 0, sourceMatched: false, ci: 'failed',
    });
  });

  test('reads only the root manifest when npm gives no directory and requires matching package names', async () => {
    const rootFile = `${project}/contents/package.json?ref=${sha}`;
    const { requests, collect } = fixture({
      [registry]: packument({ repository: 'github:owner/tools' }),
      [source]: release,
      [rootFile]: { name: 'different', version: '1.0.0' },
    });
    expect((await collect()).sourceMatched).toBe(false);
    expect(requests.has(source)).toBe(false);
    expect(new Headers(requests.get(rootFile)?.headers).get('accept')).toBe('application/vnd.github.raw+json');
  });

  test('never passes unrelated, incomplete or missing push checks', async () => {
    for (const value of [
      { workflow_runs: [{ ...run, event: 'pull_request' }, { ...run, head_sha: 'b'.repeat(40) }] },
      { workflow_runs: [{ ...run, status: 'in_progress', conclusion: null }] },
      { workflow_runs: [run], total_count: 101 }, { workflow_runs: [] }, undefined,
    ]) {
      expect((await fixture({ [actions]: value }).collect()).ci).toBe('unknown');
    }
  });

  test('rejects unsafe inputs before fetching, and never follows untrusted manifest paths or refs', async () => {
    const invalid = fixture();
    await invalid.collect('https://example.org/tool');
    await invalid.collect(pkg, 'owner/..');
    await invalid.collect(pkg, 'owner/repo?ref=other');
    expect(invalid.requests.size).toBe(0);
    const unsafePath = fixture({ [registry]: packument({ repository: { ...repository, directory: '../other' } }) });
    expect((await unsafePath.collect()).sourceMatched).toBeNull();
    expect([...unsafePath.requests.keys()]).not.toContainEqual(expect.stringContaining('/contents/'));
    for (const overrides of [{ gitHead: 'main' }, { repository: 'github:owner/other' }]) {
      const { requests, collect } = fixture({ [registry]: packument(overrides) });
      expect(await collect()).toMatchObject({ sourceMatched: null, ci: 'unknown' });
      expect(requests.size).toBe(3);
    }
  });

  test('ignores private project details and oversized bodies while retaining independent evidence', async () => {
    const { collect, requests } = fixture({
      [project]: { private: true, full_name: repo, stargazers_count: 1234 },
      [registry]: new Response(' '.repeat(4 * 1024 * 1024) + JSON.stringify(packument())),
    });
    expect(await collect()).toMatchObject({ version: null, stars: null, archived: null, weekly: 105, sourceMatched: null, ci: 'unknown' });
    expect(requests.size).toBe(3);
  });
});
