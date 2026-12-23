import { YAML } from 'bun';
import { describe, expect, test } from 'bun:test';
import { upsertComment } from '../scripts/review/comment';

const input = {
  repo: 'team/awesome-pi', pr: 123, head: 'a'.repeat(40), runId: 10, attempt: 2,
  body: '## Pi Index\n\n建议补证', token: 'fake-private-token',
};
const root = 'https://api.github.com/repos/' + input.repo;
const issue = root + '/issues/123', comments = issue + '/comments', pull = root + '/pulls/123';
const live = { number: 123, state: 'open', draft: false, base: { ref: 'main' }, head: { sha: input.head } };
const bot = { login: 'github-actions[bot]', type: 'Bot', id: 41898282 };
function comment(run = 10, attempt = 2, id = 45) {
  const body = '<!-- pi-index:catalog-review -->\n<!-- run-id:' + run + ' attempt:' + attempt + ' -->\n\n' + input.body;
  return { id, body, issue_url: issue, user: bot };
}

function fixture(...responses: unknown[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  async function request(url: string, init: RequestInit) {
    calls.push({ url, init });
    const next = responses.shift();
    if (next instanceof Error) throw next;
    return next instanceof Response ? next : Response.json(next);
  }
  return { calls, run: (extra: Partial<typeof input> = {}) => upsertComment({ ...input, ...extra }, request) };
}

describe('catalog PR feedback', () => {
  test('grants the comment writer PR access and keeps the evaluator read-only', async () => {
    const file = Bun.file(new URL('../../.github/workflows/catalog-review.yml', import.meta.url));
    const { jobs } = YAML.parse(await file.text()) as { jobs: Record<string, { permissions: Record<string, string> }> };
    expect(jobs.feedback.permissions).toEqual({ contents: 'read', 'pull-requests': 'write' });
    expect(jobs.score.permissions).toEqual({ contents: 'read', 'pull-requests': 'read' });
  });

  test('creates one marked comment, ignoring copies, other bots, other PRs and unrelated comments', async () => {
    const copied = comment(12);
    const { calls, run } = fixture([
      { ...copied, user: { ...bot, type: 'User' } },
      { ...copied, user: { ...bot, id: 99 } },
      { ...copied, user: { ...bot, login: 'another[bot]' } },
      { ...copied, issue_url: root + '/issues/124' },
      { ...copied, body: 'Quoted\n' + copied.body },
    ], live, {});
    expect(await run()).toBe('created');
    expect(calls.map(c => c.url)).toEqual([comments + '?per_page=100&page=1', pull, comments]);
    expect(calls.map(c => c.init.method)).toEqual(['GET', 'GET', 'POST']);
    expect(JSON.parse(String(calls[2].init.body))).toEqual({ body: comment().body });
    for (const { init } of calls) {
      expect(new Headers(init.headers).get('Authorization')).toBe('Bearer ' + input.token);
      expect(init.redirect).toBe('error');
      expect(init.credentials).toBe('omit');
      expect(init.signal).toBeInstanceOf(AbortSignal);
    }
  });

  test('scans all pages on GitHub, then rechecks the PR and patches only the newest matching comment', async () => {
    const first = Response.json([comment(9, 9, 33)], { headers: { Link: '<https://other.example/>; rel="next"' } });
    const { calls, run } = fixture(first, [comment(10, 1)], live, {});
    expect(await run()).toBe('updated');
    expect(calls.map(c => c.url)).toEqual([
      comments + '?per_page=100&page=1', comments + '?per_page=100&page=2', pull, root + '/issues/comments/45',
    ]);
    expect(calls[3].init.method).toBe('PATCH');
    expect(JSON.parse(String(calls[3].init.body))).toEqual({ body: comment().body });
  });

  test('skips identical deliveries, older runs and older attempts even when the last page wins', async () => {
    const full = [comment(9), ...Array(99).fill({ body: 'unrelated' })];
    const crlf = { ...comment(), body: comment().body.replaceAll('\n', '\r\n') };
    for (const existing of [comment(), crlf, comment(11, 1), comment(10, 3)]) {
      const { run, calls } = fixture(full, [existing]);
      expect(await run()).toBe('skipped');
      expect(calls.map(c => c.init.method)).toEqual(['GET', 'GET']);
    }
  });

  test('neither creates nor updates after a draft, branch, state or head change', async () => {
    for (const changes of [{ number: 124 }, { state: 'closed' }, { draft: true }, { base: { ref: 'dev' } },
      { head: { sha: 'b'.repeat(40) } }, { head: null }]) {
      for (const prior of [[], [comment(9)]]) {
        const { run, calls } = fixture(prior, { ...live, ...changes });
        expect(await run()).toBe('skipped');
        expect(calls.map(c => c.init.method)).toEqual(['GET', 'GET']);
      }
    }
  });

  test('rejects invalid inputs before making requests', async () => {
    const { run, calls } = fixture();
    for (const extra of [
      { repo: 'team/..' }, { repo: 'team/repo?query' }, { pr: 1.5 }, { head: 'main' },
      { runId: Number.MAX_SAFE_INTEGER + 1 }, { attempt: 0 }, { body: ' ' }, { body: 'a'.repeat(65536) },
      { token: '' }, { token: 'bad\nheader' }, { body: input.token },
    ]) expect(await run(extra).catch(error => error.message)).toMatch(/catalog comment/i);
    expect(calls).toHaveLength(0);
  });

  test('distinguishes GitHub failures without exposing credentials, responses or arbitrary headers', async () => {
    const secret = 'upstream response ' + input.token;
    const denied = (id: string) => new Response(secret, {
      status: 403, statusText: secret, headers: { 'x-github-request-id': id },
    });
    const id = 'A012:9AC3:21DD:1AB3:67509FEB';
    const cases: [unknown[], string][] = [
      [[denied(secret)], 'GET /issues/123/comments?per_page=100&page=1 failed (HTTP 403)'],
      [[[], denied(id)], 'GET /pulls/123 failed (HTTP 403, request ID ' + id + ')'],
      [[[], live, denied(id)], 'POST /issues/123/comments failed (HTTP 403, request ID ' + id + ')'],
      [[[comment(9)], live, new Response(secret, { status: 429 })], 'PATCH /issues/comments/45 failed (HTTP 429)'],
      [[new Response(secret, { status: 302 })], 'HTTP 302'],
      [[new Response(secret)], 'invalid JSON'],
      [[{ message: secret }], 'Invalid GitHub comment list'],
      [[[null]], 'Invalid GitHub comment list'],
      [[Array(100).fill({}), new Error(secret)], 'page=2 failed (request failed)'],
      [[[], live, new Error(secret)], 'POST /issues/123/comments failed (request failed)'],
    ];
    for (const [responses, expected] of cases) {
      const { calls, run } = fixture(...responses);
      const message = await run().catch(error => error.message);
      expect(message).toContain(expected);
      expect(message).not.toContain(input.token);
      expect(message).not.toContain('upstream response');
      expect(calls).toHaveLength(responses.length);
    }
  });
});
