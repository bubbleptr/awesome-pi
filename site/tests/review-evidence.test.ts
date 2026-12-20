import { describe, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { collectEvidence } from '../scripts/review/evidence';

const repo = 'Owner/Tool', base = 'https://api.github.com/repos/' + repo;
const head = 'a'.repeat(40), tree = 'b'.repeat(40);
const ref = '/git/ref/heads/release/main', commit = '/git/commits/' + head;
const runs = '/actions/runs?event=push&head_sha=' + head + '&per_page=100';
const date = '2026-06-01T00:00:00Z', limit = 13 * 1024;

function fixture(text: string | Buffer = '# Test\n') {
  const project = {
    full_name: repo.toLowerCase(), private: false, visibility: 'public', archived: false, disabled: false,
    default_branch: 'release/main', stargazers_count: 0, pushed_at: date, created_at: date, license: { spdx_id: 'MIT' },
  };
  const data: Record<string, unknown> = {
    '': project,
    [ref]: { ref: 'refs/heads/release/main', object: { sha: head, type: 'commit' } },
    [commit]: { sha: head, tree: { sha: tree } },
    [runs]: { workflow_runs: [{ event: 'push', head_sha: head, status: 'completed', conclusion: 'success' }] },
  };
  function file(path: string, body: string | Buffer) {
    const bytes = Buffer.from(body);
    const sha = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
    const blob = { sha, size: bytes.length, encoding: 'base64', content: bytes.toString('base64') + '\n' };
    data['/git/blobs/' + sha] = blob;
    return { node: { path, type: 'blob', mode: '100644', size: bytes.length, sha }, blob };
  }
  const { node, blob } = file('README.md', text);
  const root = { sha: tree, truncated: false, tree: [node] as Record<string, unknown>[] };
  data['/git/trees/' + tree] = root;
  const requests = new Map<string, RequestInit>();
  async function fetch(url: string, init: RequestInit) {
    requests.set(url, init);
    const value = data[url.slice(base.length)];
    if (value === undefined) throw new Error('Unavailable');
    return value instanceof Response ? value : Response.json(value);
  }
  const load = (sha: string | null = head, slug = repo) => collectEvidence(slug, sha, { fetch, token: 'test' });
  return { data, root, project, node, blob, requests, load, file };
}

describe('public GitHub evidence', () => {
  test('uses the exact pinned commit for docs and push CI, with bounded requests to one host', async () => {
    const { requests, load } = fixture();
    expect(await load()).toEqual({
      sha: head, readmePath: 'README.md', readme: '# Test\n', truncated: false, archived: false,
      ci: 'passed', pushed: date, created: date, stars: 0, license: 'MIT',
    });
    expect(requests.has(base + ref)).toBe(false);
    for (const [url, init] of requests) {
      expect(url.startsWith(base)).toBe(true);
      expect(new Headers(init.headers).get('authorization')).toBe('Bearer test');
      expect(init.signal).toBeInstanceOf(AbortSignal);
      expect(init.redirect).toBe('error');
      expect(init.credentials).toBe('omit');
    }
  });

  test('resolves the default branch once and retains metadata when docs and CI are missing', async () => {
    const { load, root, project, data, requests } = fixture();
    root.tree = [];
    project.disabled = true;
    project.license.spdx_id = 'NOASSERTION';
    delete data[runs];
    expect(await load(null)).toMatchObject({
      sha: head, readme: '', readmePath: '', truncated: false, ci: 'unknown', archived: true, license: null,
    });
    expect([...requests.keys()].slice(0, 3)).toEqual([base, base + ref, base + commit]);
  });

  test('refuses unsafe names and refs, inaccessible projects, redirects and commit mismatches', async () => {
    const { requests, load, project, data } = fixture();
    for (const name of ['owner/..', 'owner/tool?ref=main', 'a%2fb/c', 'https://example.org/r']) {
      expect(await load(head, name)).toBeNull();
    }
    for (const sha of ['', 'main', 'a'.repeat(39), head + '/tree']) expect(await load(sha)).toBeNull();
    expect(requests.size).toBe(0);
    for (const response of [
      { ...project, private: true }, { ...project, visibility: 'internal' }, { ...project, full_name: 'a/b' },
      { ...project, default_branch: '../private' }, new Response(null, { status: 301 }), new Response(null, { status: 404 }),
    ]) {
      data[''] = response;
      expect(await load(null)).toBeNull();
    }
    expect([...requests.keys()]).toEqual([base]);
    data[''] = project;
    data[ref] = { ref: 'refs/heads/other', object: { sha: head, type: 'commit' } };
    expect(await load(null)).toBeNull();
    data[commit] = { sha: tree, tree: { sha: tree } };
    expect(await load()).toBeNull();
  });

  test('drops symlinks, broken trees, tampered blobs, excessive sizes and non-text content', async () => {
    for (const issue of ['symlink', 'truncated', 'hash', 'size', 'oversized']) {
      const { node, blob, root, load } = fixture();
      if (issue === 'symlink') node.mode = '120000';
      if (issue === 'truncated') root.truncated = true;
      if (issue === 'hash') blob.content = Buffer.alloc(blob.size).toString('base64');
      if (issue === 'size') blob.size++;
      if (issue === 'oversized') node.size = 1024 * 1024 + 1;
      expect(await load()).toMatchObject({ readme: '', ci: 'passed' });
    }
    for (const text of [Buffer.from([255]), 'binary\0', 'version https://git-lfs.github.com/spec/v1']) {
      expect((await fixture(text).load())?.readme).toBe('');
    }
  });

  test('preserves original line numbers, complete UTF-8 characters and a byte cap', async () => {
    const lines = '\n第一行\r\n\r\n';
    expect(await fixture(lines + '字'.repeat(limit)).load()).toMatchObject({ readme: lines, truncated: true });
    expect((await fixture('字'.repeat(limit)).load())?.readme).toBe('字'.repeat(Math.floor(limit / 3)));
    expect((await fixture('a'.repeat(limit)).load())?.truncated).toBe(false);
  });

  test('prefers a linked local provider guide with Pi instructions at the same commit', async () => {
    const { data, root, load, file } = fixture('[Providers](./app/docs/providers.md#pi)');
    const app = 'c'.repeat(40), docs = 'd'.repeat(40);
    const folder = (path: string, sha: string) => ({ path, sha, mode: '040000', type: 'tree' });
    root.tree.push(folder('app', app));
    data['/git/trees/' + app] = { sha: app, tree: [folder('docs', docs)], truncated: false };
    const prefix = ('x'.repeat(90) + '\n').repeat(136) + 'Use `pi --mode rpc`.\n';
    const guide = file('providers.md', prefix + 'x'.repeat(4096));
    data['/git/trees/' + docs] = { sha: docs, tree: [guide.node], truncated: false };
    expect(await load()).toMatchObject({ readmePath: 'app/docs/providers.md', readme: prefix, truncated: true });
    guide.node.mode = '120000';
    expect((await load())?.readmePath).toBe('README.md');
  });

  test('keeps the README for unsafe links, unrelated content and already documented Pi support', async () => {
    for (const path of ['../pi.md', '/pi.md', 'https://external.com/pi.md', 'docs/%2e%2e/pi.md', 'guide.md']) {
      const { root, load, file, requests } = fixture('[Guide](' + path + ')');
      root.tree.push(file(path, 'pi install npm:test').node);
      expect((await load())?.readmePath).toBe('README.md');
      expect(requests.size).toBe(5);
    }
    for (const [main, guide] of [['Pi extension', 'pi install npm:test'], ['Tool', 'No integrations']]) {
      const { root, load, file } = fixture(main + '\n[Guide](pi.md)');
      root.tree.push(file('pi.md', guide).node);
      expect((await load())?.readmePath).toBe('README.md');
    }
  });
});
