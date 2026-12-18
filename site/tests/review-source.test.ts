import { describe, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import type { Metadata } from '../scripts/review/metadata';
import { loadSource, simpleManifest } from '../scripts/review/source';

const repo = 'Owner/Tool', pkg = '@owner/tool', sha = 'a'.repeat(40), treeSha = 'b'.repeat(40);
const meta: Metadata = {
  version: '1.0.0', repository: 'owner/tool', gitHead: sha, sourceMatched: true, archived: false,
  piEntry: true, deprecated: false, first: null, latest: null, weekly: null, monthly: null, trend: null, stars: null, ci: 'unknown',
};
const base = `https://api.github.com/repos/${repo}`;
const commitUrl = `${base}/git/commits/${sha}`;
const treeUrl = `${base}/git/trees/${treeSha}?recursive=1`;
const entryPath = 'src/extension.ts';
const readme = '# 安装说明', entry = 'export default function activate(pi) {}';

function fixture(options: {
  manifest?: Record<string, unknown>; entry?: string | Buffer; readme?: string; symlink?: string;
} = {}) {
  const manifest = { name: pkg, version: meta.version, pi: { extensions: ['./' + entryPath] }, ...options.manifest };
  const responses: Record<string, unknown> = {
    [base]: { private: false, archived: false, disabled: false, full_name: repo },
    [commitUrl]: { sha, tree: { sha: treeSha } },
  };
  const tree: Record<string, unknown>[] = [{ path: 'src', type: 'tree', mode: '040000' }];
  function file(path: string, body: string | Buffer) {
    const bytes = Buffer.from(body);
    const id = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
    const url = `${base}/git/blobs/${id}`;
    const blob = { sha: id, encoding: 'base64', size: bytes.length, content: bytes.toString('base64') + '\n' };
    responses[url] = blob;
    tree.push({ path, mode: '100644', type: 'blob', sha: id, size: bytes.length, url: 'https://untrusted.invalid/' });
    return { url, blob };
  }
  file('package.json', JSON.stringify(manifest));
  file('README.md', options.readme ?? readme);
  const extension = file(entryPath, options.entry ?? entry);
  if (options.symlink) tree.find(node => node.path === options.symlink)!.mode = '120000';
  responses[treeUrl] = { sha: treeSha, tree, truncated: false };
  const requests = new Map<string, RequestInit>();
  async function fetch(url: string, init: RequestInit) {
    requests.set(url, init);
    if (!(url in responses)) throw new Error('Unexpected URL');
    const value = responses[url];
    return value instanceof Response ? value : Response.json(value);
  }
  const load = (changes: Partial<Metadata> = {}, slug = repo) =>
    loadSource(slug, pkg, { ...meta, ...changes }, { fetch, token: 'test-token' });
  return { requests, responses, extension, load };
}

describe('pinned public source evidence', () => {
  test('reads only verified GitHub blobs at the published commit and allows the Pi host and test scripts', async () => {
    const { requests, load } = fixture({ manifest: {
      peerDependencies: { '@earendil-works/pi-coding-agent': '*' }, scripts: { test: 'bun test' },
    } });
    expect(await load()).toEqual({ readme, entry, entryPath, simpleManifest: true });
    expect([...requests.keys()].slice(0, 3)).toEqual([base, commitUrl, treeUrl]);
    expect(requests.size).toBe(6);
    for (const [url, init] of requests) {
      expect(url.startsWith(base)).toBe(true);
      expect(new Headers(init.headers).get('authorization')).toBe('Bearer test-token');
      expect(init.redirect).toBe('error');
      expect(init.signal).toBeInstanceOf(AbortSignal);
    }
  });

  test('rejects unsafe repositories and unverified metadata before sending anything', async () => {
    const { requests, load } = fixture();
    for (const slug of ['owner/..', 'https://untrusted.invalid/a', 'owner/tool?ref=main', 'owner/%2e%2e']) {
      expect(await load({ repository: slug }, slug)).toBeNull();
    }
    for (const changes of [{ gitHead: 'main' }, { sourceMatched: false }, { archived: null }, { repository: 'other/tool' }]) {
      expect(await load(changes)).toBeNull();
    }
    expect(requests.size).toBe(0);
  });

  test('stops at unavailable, private or redirected repositories and incomplete Git responses', async () => {
    for (const response of [
      { private: true, full_name: repo, archived: false, disabled: false },
      new Response(null, { status: 302, headers: { Location: 'https://untrusted.invalid' } }),
      new Response(null, { status: 404 }), new Response('{}', { status: 206 }),
    ]) {
      const { load, requests, responses } = fixture();
      responses[base] = response;
      expect(await load()).toBeNull();
      expect(requests.size).toBe(1);
    }
    const { responses, load } = fixture();
    responses[treeUrl] = { ...responses[treeUrl] as object, truncated: true };
    expect(await load()).toBeNull();
  });

  test('skips workspaces, wrong releases, multiple extensions and unsafe entry paths', async () => {
    for (const manifest of [
      { workspaces: ['packages/*'] }, { name: 'different' }, { version: '0.9.0' },
      { pi: { extensions: [entryPath, 'extra.js'] } },
      ...['../tool.js', '/tmp/tool.ts', 'https://example.com/index.ts', 'src/%2e%2e/foo.ts', 'bin.sh', 'tool.d.ts']
        .map(path => ({ pi: { extensions: [path] } })),
    ]) {
      const { load, requests } = fixture({ manifest });
      expect(await load()).toBeNull();
      expect(requests.size).toBe(4);
    }
  });

  test('rejects symlinks, invalid UTF-8, binary data, mismatched bytes and oversized evidence', async () => {
    for (const symlink of ['package.json', 'README.md', 'src', entryPath]) expect(await fixture({ symlink }).load()).toBeNull();
    for (const body of [Buffer.from([0xff]), 'binary\0text', 'x'.repeat(8193)]) expect(await fixture({ entry: body }).load()).toBeNull();
    expect(await fixture({ readme: '字'.repeat(2049) }).load()).toBeNull();
    expect(await fixture({ readme: '字'.repeat(2048), entry: 'x'.repeat(8192) }).load()).not.toBeNull();
    const { extension, load } = fixture();
    extension.blob.content = Buffer.alloc(entry.length, 65).toString('base64');
    expect(await load()).toBeNull();
    const oversized = fixture();
    oversized.responses[oversized.extension.url] = new Response(' '.repeat(65536) + JSON.stringify(oversized.extension.blob));
    expect(await oversized.load()).toBeNull();
  });

  test('allows only the two Pi host peer names and rejects aliases', () => {
    const pi = { extensions: ['./extension.js'] };
    expect(simpleManifest({ pi })).toBe(true);
    expect(simpleManifest({ pi, peerDependencies: { '@mariozechner/pi-coding-agent': '>=0.35 <1' } })).toBe(true);
    expect(simpleManifest({ pi, peerDependencies: { '@earendil-works/pi-ai': '*' } })).toBe(false);
    expect(simpleManifest({ pi, peerDependencies: { '@earendil-works/pi-coding-agent': 'npm:another@1' } })).toBe(false);
    expect(simpleManifest({ pi: { extensions: ['index.ts', 'second.ts'] } })).toBe(false);
    expect(simpleManifest(null)).toBe(false);
  });

  test('withholds the simple manifest flag for additional installation or runtime surfaces', async () => {
    for (const manifest of [
      { scripts: { prepare: 'example' } }, { scripts: { postinstall: 'example' } }, { bin: 'tool.js' },
      { dependencies: { dep: '*' } }, { optionalDependencies: { dep: '*' } },
      { bundledDependencies: ['dep'] }, { bundleDependencies: true }, { pi: { extensions: [entryPath], skills: ['./skills'] } },
    ]) {
      expect((await fixture({ manifest }).load())?.simpleManifest).toBe(false);
    }
  });
});
