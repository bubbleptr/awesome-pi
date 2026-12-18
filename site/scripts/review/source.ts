import { createHash } from 'node:crypto';
import type { Metadata } from './metadata';

export type Source = { readme: string; entry: string; entryPath: string; simpleManifest?: boolean };
type Fetch = (url: string, init: RequestInit) => Promise<Response>;
type Json = Record<string, unknown>;
const object = (value: unknown): value is Json => !!value && typeof value === 'object' && !Array.isArray(value);
const isSha = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);

function extensionPath(manifest: Json): string | null {
  if ('workspaces' in manifest || !object(manifest.pi) || !Array.isArray(manifest.pi.extensions) || manifest.pi.extensions.length !== 1) return null;
  if (object(manifest.repository) && manifest.repository.directory && manifest.repository.directory !== '.') return null;
  const path = manifest.pi.extensions[0];
  if (typeof path !== 'string' || path.length > 256 || !/^(?:\.\/)?(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.(?:ts|js)$/.test(path) || path.endsWith('.d.ts')) return null;
  return path.replace(/^\.\//, '');
}

// A narrow review gate for the declared package surface. It makes no guarantees about runtime behavior.
export function simpleManifest(manifest: unknown): boolean {
  if (!object(manifest) || !extensionPath(manifest) || !object(manifest.pi) || Object.keys(manifest.pi).length !== 1) return false;
  const hooks = ['preinstall', 'install', 'postinstall', 'prepublish', 'preprepare', 'prepare', 'postprepare', 'dependencies', 'prepack', 'postpack', 'pnpm:devPreinstall'];
  const scripts = manifest.scripts;
  if (scripts !== undefined && (!object(scripts) || hooks.some(key => key in scripts))) return false;
  if ('bin' in manifest || (object(manifest.directories) && 'bin' in manifest.directories)) return false;
  for (const key of ['dependencies', 'optionalDependencies', 'bundleDependencies', 'bundledDependencies']) {
    const value = manifest[key];
    if (value !== undefined && !((object(value) || Array.isArray(value)) && !Object.keys(value).length)) return false;
  }
  const peers = manifest.peerDependencies;
  return peers === undefined || (object(peers) && Object.entries(peers).every(([name, range]) =>
    ['@earendil-works/pi-coding-agent', '@mariozechner/pi-coding-agent'].includes(name) &&
    typeof range === 'string' && /^[a-z\d.*~^<>=| +\-]+$/i.test(range),
  ));
}

export async function loadSource(
  repo: string, pkg: string, meta: Metadata,
  { fetch: request = fetch, token = process.env.GITHUB_TOKEN }: { fetch?: Fetch; token?: string } = {},
): Promise<Source | null> {
  if (!/^[a-z\d][a-z\d-]{0,38}\/[a-z\d][\w.-]{0,99}$/i.test(repo) || /^[^/]*--|-\/|\.git$|\.$/i.test(repo)
    || pkg.length > 214 || !/^(?:@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/.test(pkg)
    || !isSha(meta.gitHead) || !meta.version || !meta.sourceMatched || !meta.piEntry || meta.archived !== false
    || meta.repository?.toLowerCase() !== repo.toLowerCase()) return null;

  const signal = AbortSignal.timeout(12000);
  async function github(path: string, limit = 128 * 1024): Promise<Json | null> {
    const response = await request(`https://api.github.com/repos/${repo}${path}`, {
      headers: { 'User-Agent': 'awesome-pi-review', Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      redirect: 'error', credentials: 'omit', signal,
    });
    if (response.status !== 200 || response.redirected || !response.body || Number(response.headers.get('content-length')) > limit) {
      await response.body?.cancel();
      return null;
    }
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    const data: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
    return object(data) && !data.truncated ? data : null;
  }

  try {
    const project = await github('');
    if (project?.private !== false || (project.visibility !== undefined && project.visibility !== 'public') || project.archived !== false || project.disabled !== false ||
      typeof project.full_name !== 'string' || project.full_name.toLowerCase() !== repo.toLowerCase()) return null;
    // Contents may dereference a symlink. Inspect the pinned Git tree and read only regular blobs by ID.
    const commit = await github(`/git/commits/${meta.gitHead}`);
    if (commit?.sha !== meta.gitHead || !object(commit.tree) || !isSha(commit.tree.sha)) return null;
    const tree = await github(`/git/trees/${commit.tree.sha}?recursive=1`, 1024 * 1024);
    if (tree?.sha !== commit.tree.sha || tree.truncated !== false || !Array.isArray(tree.tree)) return null;
    const files = new Map<string, Json>();
    for (const node of tree.tree) {
      if (!object(node) || typeof node.path !== 'string' || files.has(node.path)) return null;
      files.set(node.path, node);
    }
    if (files.has('pnpm-workspace.yaml') || files.has('lerna.json')) return null;

    async function read(path: string, limit: number): Promise<string | null> {
      const node = files.get(path);
      if (node?.type !== 'blob' || (node.mode !== '100644' && node.mode !== '100755') || !isSha(node.sha) ||
        typeof node.size !== 'number' || node.size <= 0 || node.size > limit) return null;
      const blob = await github(`/git/blobs/${node.sha}`, 2 * limit + 2048);
      if (blob?.sha !== node.sha || blob.size !== node.size || blob.encoding !== 'base64' || typeof blob.content !== 'string') return null;
      const encoded = blob.content.replace(/\r?\n/g, '');
      const bytes = Buffer.from(encoded, 'base64');
      if (bytes.length !== node.size || bytes.toString('base64') !== encoded ||
        createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex') !== node.sha) return null;
      const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      if (!text.trim() || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/.test(text) || text.startsWith('version https://git-lfs.github.com/spec/')) return null;
      return text;
    }

    const manifest: unknown = JSON.parse(await read('package.json', 32 * 1024) ?? 'null');
    if (!object(manifest) || manifest.name !== pkg || manifest.version !== meta.version) return null;
    const entryPath = extensionPath(manifest);
    if (!entryPath) return null;
    const parents = entryPath.split('/').slice(0, -1);
    for (let i = 1; i <= parents.length; i++) {
      if (files.get(parents.slice(0, i).join('/'))?.mode !== '040000') return null;
    }
    const [readme, entry] = await Promise.all([read('README.md', 6 * 1024), read(entryPath, 8 * 1024)]);
    if (!readme || !entry) return null;
    return { readme, entry, entryPath, simpleManifest: !files.has('binding.gyp') && simpleManifest(manifest) };
  } catch { return null; }
}
