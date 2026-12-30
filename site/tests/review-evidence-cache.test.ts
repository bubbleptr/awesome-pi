import { describe, expect, test } from 'bun:test';
import { githubEvidenceCache } from '../scripts/review/evidence-cache';

const env = { GITHUB_REPOSITORY: 'team/catalog', PR_NUMBER: '42', GITHUB_TOKEN: 'mock-token' };
const key = 'mock-model-secret';
const input = 'rule-v1 \n prompt and public source text';
const lines = [0, 8, 27, 65536];
const bot = { login: 'github-actions[bot]', type: 'Bot', id: 41898282 };
function comment(token: string, attempt = 1, context = env) {
  return {
    id: 10, user: bot,
    issue_url: 'https://api.github.com/repos/' + context.GITHUB_REPOSITORY + '/issues/' + context.PR_NUMBER,
    body: '<!-- pi-index:catalog-review -->\r\n<!-- run-id:5 attempt:' + attempt + ' -->\r\n\r\n'
      + '建议补证\r\n<!-- pi-index:evidence ' + token + ' -->',
  };
}

function fixture(...pages: unknown[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  const request = async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const page = pages.shift();
    if (page instanceof Error) throw page;
    return page instanceof Response ? page : Response.json(page);
  };
  return { calls, cache: githubEvidenceCache(key, env, request)!, request };
}

describe('PR evidence cache', () => {
  test('only saves bounded line references and reuses them from the latest owned comment', async () => {
    const token = fixture().cache.seal(input, lines);
    expect(token).toMatch(/^[a-zA-Z0-9.:_]+$/);
    expect(token).not.toContain(key);
    expect(token).not.toContain('source');
    const older = comment(fixture().cache.seal(input, [3]));
    const { calls, cache } = fixture(Response.json([older], {
      headers: { Link: '<https://other.example/>; rel="next"' },
    }), [comment(token, 2)]);
    expect(await cache.read(input)).toEqual(lines);
    expect(calls).toHaveLength(2);
    for (const [index, { url, init }] of calls.entries()) {
      expect(url).toBe(older.issue_url + '/comments?per_page=100&page=' + (index + 1));
      expect(init.method).toBe('GET');
      expect(init.redirect).toBe('error');
      expect(init.signal).toBeDefined();
      expect(new Headers(init.headers).get('Authorization')).toBe('Bearer ' + env.GITHUB_TOKEN);
      expect(JSON.stringify(init)).not.toContain(key);
    }
    for (const invalid of [[], [-1], [0.1], [65537], [NaN], Array(65).fill(1)]) {
      expect(() => cache.seal(input, invalid)).toThrow();
    }
  });

  test('rejects stale input, key rotation, cross-PR copies, forged and ambiguous markers', async () => {
    const token = fixture().cache.seal(input, lines);
    const valid = comment(token);
    const first = fixture([valid]);
    expect(await first.cache.read(input + ' changed')).toBeNull();
    expect(await githubEvidenceCache('other-key', env, fixture([valid]).request)!.read(input)).toBeNull();
    for (const other of [{ ...env, PR_NUMBER: '43' }, { ...env, GITHUB_REPOSITORY: 'other/catalog' }]) {
      const { request } = fixture([comment(token, 1, other)]);
      expect(await githubEvidenceCache(key, other, request)!.read(input)).toBeNull();
    }
    for (const row of [
      { ...valid, user: { ...bot, id: 55 } },
      { ...valid, issue_url: valid.issue_url + '0' },
      { ...valid, body: 'unrelated\n' + valid.body },
      { ...valid, body: valid.body + '\n<!-- pi-index:evidence ' + token + ' -->' },
      comment(token.replace('.27.', '.28.')),
      comment(token + '.0'),
    ]) expect(await fixture([row]).cache.read(input)).toBeNull();
    expect(await fixture([valid, comment('invalid', 2)]).cache.read(input)).toBeNull();
  });

  test('disables reuse outside the PR workflow and treats incomplete reads as misses', async () => {
    const { calls, request } = fixture();
    for (const override of [{ GITHUB_REPOSITORY: 'repo/..' }, { PR_NUMBER: '' }, { GITHUB_TOKEN: '' }]) {
      expect(githubEvidenceCache(key, { ...env, ...override }, request)).toBeUndefined();
    }
    expect(githubEvidenceCache('', env, request)).toBeUndefined();
    expect(calls).toHaveLength(0);
    for (const page of [new Response('denied', { status: 403 }), new Response('not JSON'), new Error(key), [null]]) {
      expect(await fixture(page).cache.read(input)).toBeNull();
    }
    const full = [comment(fixture().cache.seal(input, lines)), ...Array(99).fill({})];
    const limited = fixture(...Array(10).fill(full));
    expect(await limited.cache.read(input)).toBeNull();
    expect(limited.calls.length).toBeLessThan(10);
  });
});
