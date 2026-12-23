import { createHash } from 'node:crypto';
import { ciStatus, readJson } from './metadata';

export type Evidence = {
  sha: string; readme: string; readmePath: string; truncated: boolean;
  stars: number | null; pushed: string | null; created: string | null;
  license: string | null; archived: boolean; ci: 'passed' | 'failed' | 'unknown';
};

type Fetch = Parameters<typeof readJson>[0];
type Github = (path: string) => ReturnType<typeof readJson>;
type Excerpt = Pick<Evidence, 'readme' | 'readmePath' | 'truncated'>;
const isSha = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const iso = (value: unknown) => typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value) && Number.isFinite(Date.parse(value)) ? value : null;
const limit = 13 * 1024;

// Resolve one directory at a time. Contents may follow symlinks and a recursive Git tree can be enormous.
async function directory(github: Github, sha: string) {
  const data = await github('/git/trees/' + sha);
  if (data?.sha !== sha || data.truncated !== false || !Array.isArray(data.tree)) return [];
  return data.tree.filter(object);
}

async function excerpt(github: Github, file: Record<string, unknown> | undefined, readmePath: string): Promise<Excerpt | null> {
  if (file?.type !== 'blob' || (file.mode !== '100644' && file.mode !== '100755') || !isSha(file.sha) ||
    typeof file.size !== 'number' || file.size < 1 || file.size > 1024 * 1024) return null;
  const blob = await github('/git/blobs/' + file.sha);
  if (blob?.sha !== file.sha || blob.truncated || blob.size !== file.size || blob.encoding !== 'base64' || typeof blob.content !== 'string') return null;
  const encoded = blob.content.replace(/\r?\n/g, '');
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.length !== file.size || bytes.toString('base64') !== encoded ||
    createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex') !== file.sha) return null;
  const truncated = bytes.length > limit;
  // Retain line numbers for citations. Never append an ellipsis or cut a UTF-8 character.
  const end = truncated ? bytes.lastIndexOf(10, limit - 1) + 1 || limit : bytes.length;
  const readme = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, end), { stream: truncated });
  if (!readme.trim() || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/.test(readme) || readme.startsWith('version https://git-lfs.github.com/spec/')) return null;
  return { readme, readmePath, truncated };
}

async function documentation(github: Github, tree: string) {
  const root = await directory(github, tree);
  const file = root.find(node => node.path === 'README.md') ??
    root.find(node => typeof node.path === 'string' && /^readme(?:\.(?:md|mdx|markdown|rst|txt))?$/i.test(node.path));
  if (!file || typeof file.path !== 'string') return null;
  const main = await excerpt(github, file, file.path);
  const pi = /\bpi (?:--mode rpc|install|coding agent|extension|integration|rpc|plugin|(?:is an? )?(?:[\w-]+ )?provider)\b|\.pi\/agent\/|@(?:earendil-works|mariozechner)\/pi-/i;
  if (!main || pi.test(main.readme)) return main;

  // Follow at most one local, explicitly linked integration guide. No URLs or path traversal.
  const link = /\]\((?:\.\/)?((?:[\w-]+\/){0,4}(?:pi|providers|integrations)\.md)(?:#[\w-]+)?\)/gi;
  const paths = [...main.readme.matchAll(link)].map(match => match[1]);
  const path = paths.find(p => /(^|\/)pi\.md$/i.test(p)) ?? paths[0];
  if (!path || path.length > 256) return main;
  const parts = path.split('/');
  const name = parts.pop();
  let nodes = root;
  for (const part of parts) {
    const node = nodes.find(item => item.path === part);
    if (node?.type !== 'tree' || node.mode !== '040000' || !isSha(node.sha)) return main;
    nodes = await directory(github, node.sha);
  }
  const guide = await excerpt(github, nodes.find(node => node.path === name), path).catch(() => null);
  return guide && pi.test(guide.readme) ? guide : main;
}

export async function collectEvidence(
  repo: string, pinned: string | null,
  { fetch: request = fetch, token = process.env.GITHUB_TOKEN }: { fetch?: Fetch; token?: string } = {},
): Promise<Evidence | null> {
  if (!/^[a-z\d][a-z\d-]{0,38}\/[a-z\d][\w.-]{0,99}$/i.test(repo) || /^[^/]*--|-\/|\.git$|\.$/i.test(repo) ||
    (pinned !== null && !isSha(pinned))) return null;
  const github: Github = path => readJson(request, `https://api.github.com/repos/${repo}${path}`, {
    Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });
  const project = await github('');
  if (project?.private !== false || project.visibility !== 'public' || typeof project.archived !== 'boolean' ||
    typeof project.disabled !== 'boolean' || typeof project.full_name !== 'string' || project.full_name.toLowerCase() !== repo.toLowerCase()) return null;

  let sha = pinned;
  if (!sha) {
    const branch = project.default_branch;
    if (typeof branch !== 'string' || branch.length > 255 || !/^[\w-][\w.-]*(?:\/[\w-][\w.-]*)*$/.test(branch) || branch.includes('..')) return null;
    const ref = await github('/git/ref/heads/' + branch);
    if (ref?.ref !== 'refs/heads/' + branch || !object(ref.object) || ref.object.type !== 'commit' || !isSha(ref.object.sha)) return null;
    sha = ref.object.sha;
  }
  const commit = await github('/git/commits/' + sha);
  if (commit?.sha !== sha || !object(commit.tree) || !isSha(commit.tree.sha)) return null;
  const [doc, runs] = await Promise.all([
    documentation(github, commit.tree.sha).catch(() => null),
    github(`/actions/runs?event=push&head_sha=${sha}&per_page=100`),
  ]);
  const license = object(project.license) && project.license.spdx_id;
  const stars = project.stargazers_count;
  return {
    sha, ...(doc ?? { readme: '', readmePath: '', truncated: false }),
    stars: typeof stars === 'number' && Number.isSafeInteger(stars) && stars >= 0 ? stars : null,
    pushed: iso(project.pushed_at), created: iso(project.created_at), archived: project.archived || project.disabled,
    license: typeof license === 'string' && /^[\w.+-]{1,64}$/.test(license) && license !== 'NOASSERTION' ? license : null,
    ci: ciStatus(runs, sha),
  };
}
