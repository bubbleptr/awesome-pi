type Input = {
  repo: string; pr: number; head: string; runId: number; attempt: number; body: string; token: string;
};
type Fetch = (url: string, options: RequestInit) => Promise<Response>;
type Version = Pick<Input, 'runId' | 'attempt'>;
const marker = '<!-- pi-index:catalog-review -->';
const positive = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n > 0;
const newer = (a: Version, b: Version) => a.runId > b.runId || (a.runId === b.runId && a.attempt > b.attempt);
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

// Only these errors may reach the public Actions log. Never include raw exceptions or API bodies.
export class CommentError extends Error {}

function ownedComment(row: unknown, issue: string) {
  // Check the immutable GitHub.com Actions account ID as well as its login and type.
  if (!object(row) || !object(row.user) || row.user.id !== 41898282 || row.user.type !== 'Bot'
    || row.user.login !== 'github-actions[bot]' || typeof row.body !== 'string'
    || typeof row.issue_url !== 'string' || row.issue_url.toLowerCase() !== issue.toLowerCase()) return null;
  const [prefix, version] = row.body.split(/\r?\n/, 2);
  if (prefix !== marker) return null;
  const match = version?.match(/^<!-- run-id:([1-9]\d*) attempt:([1-9]\d*) -->$/);
  if (!match) return null;
  const runId = Number(match[1]), attempt = Number(match[2]);
  if (!positive(row.id) || !positive(runId) || !positive(attempt)) throw new CommentError('Invalid catalog comment metadata.');
  return { id: row.id, runId, attempt, body: row.body.replaceAll('\r\n', '\n') };
}

function validTarget(repo: string, pr: number, token: string) {
  return typeof repo === 'string' && /^[a-z\d][a-z\d-]{0,38}\/[a-z\d][\w.-]{0,99}$/i.test(repo)
    && !/^[^/]*--|-\/|\.git$|\.$/i.test(repo) && positive(pr) && typeof token === 'string' && /^[\w.+~/-]+=*$/.test(token);
}

function comments(repo: string, pr: number, token: string, request: Fetch, signal: AbortSignal, text?: string) {
  const root = 'https://api.github.com/repos/' + repo;
  const issue = '/issues/' + pr;
  async function api(path: string, method = 'GET') {
    const failure = (reason: string) => new CommentError(`GitHub ${method} ${path} failed (${reason}).`);
    let response: Response;
    try {
      response = await request(root + path, {
        method, redirect: 'error', credentials: 'omit', signal,
        headers: {
          Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json',
          'User-Agent': 'awesome-pi-review', 'Content-Type': 'application/json',
        },
        body: method === 'GET' ? undefined : JSON.stringify({ body: text }),
      });
    } catch {
      throw failure(signal.aborted ? 'timeout' : 'request failed');
    }
    if (!response.ok || response.redirected) {
      const id = response.headers.get('x-github-request-id');
      const trace = id && /^[a-f0-9:]{1,80}$/i.test(id) && !id.includes(token) ? ', request ID ' + id : '';
      throw failure('HTTP ' + response.status + trace);
    }
    const data: unknown = method === 'GET' ? await response.json().catch(() => {
      throw failure(signal.aborted ? 'timeout' : 'invalid JSON');
    }) : null;
    return { data, link: response.headers.get('link') };
  }

  async function latest(maxPages: number) {
    let current: ReturnType<typeof ownedComment> = null;
    for (let page = 1; page <= maxPages; page++) {
      const { data, link } = await api(issue + '/comments?per_page=100&page=' + page);
      if (!Array.isArray(data) || data.length > 100 || !data.every(object)) throw new CommentError('Invalid GitHub comment list.');
      for (const row of data) {
        const candidate = ownedComment(row, root + issue);
        if (candidate && (!current || newer(candidate, current))) current = candidate;
      }
      // Never forward credentials to a URL supplied in the Link header.
      if (link ? !/;\s*rel\s*=\s*(?:"next"|next\b)/i.test(link) : data.length < 100) return current;
    }
    throw new CommentError('Catalog comment pagination limit exceeded.');
  }
  return { api, issue, latest };
}

export function catalogCommentReader(repo: string, pr: number, token: string, request: Fetch = fetch) {
  if (!validTarget(repo, pr, token)) return;
  // A cache lookup can miss, but must never select a stale comment from a partial scan.
  return async () => (await comments(repo, pr, token, request, AbortSignal.timeout(8000)).latest(3))?.body;
}

// The workflow serializes writes per PR. The marker also orders reruns and delayed jobs.
export async function upsertComment(input: Input, request: Fetch = fetch): Promise<'created' | 'updated' | 'skipped'> {
  const { repo, pr, head, runId, attempt, body, token } = input;
  if (!validTarget(repo, pr, token) || typeof head !== 'string' || !/^[a-f0-9]{40}$/.test(head)
    || !positive(runId) || !positive(attempt) || typeof body !== 'string' || !body.trim() || body.includes(token)
    || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(body)) throw new CommentError('Invalid catalog comment input.');
  const text = marker + '\n<!-- run-id:' + runId + ' attempt:' + attempt + ' -->\n\n' + body.replaceAll('\r\n', '\n');
  if (text.length > 65536) throw new CommentError('Catalog comment exceeds the GitHub length limit.');

  const { api, issue, latest } = comments(repo, pr, token, request, AbortSignal.timeout(30000), text);
  const current = await latest(100);
  if (current && (newer(current, input) || current.body === text)) return 'skipped';

  const { data: live } = await api('/pulls/' + pr);
  if (!object(live) || live.number !== pr || live.state !== 'open' || live.draft !== false
    || !object(live.base) || live.base.ref !== 'main' || !object(live.head) || live.head.sha !== head) return 'skipped';
  if (current) {
    await api('/issues/comments/' + current.id, 'PATCH');
    return 'updated';
  }
  await api(issue + '/comments', 'POST');
  return 'created';
}
