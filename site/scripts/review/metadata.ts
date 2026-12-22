import { npmPackage, registryRepo, weeklyTrend } from '../../src/lib/stats';
import { simpleManifest } from './source';

export type Metadata = {
  simpleEntry?: string;
  version: string | null; gitHead: string | null; repository: string | null;
  piEntry: boolean | null; deprecated: boolean | null; archived: boolean | null;
  first: string | null; latest: string | null;
  stars: number | null; weekly: number | null; monthly: number | null; trend: number | null;
  sourceMatched: boolean | null; ci: 'passed' | 'failed' | 'unknown';
};

type Fetch = (url: string, init: RequestInit) => Promise<Response>;
type Json = Record<string, unknown>;
const object = (value: unknown): value is Json => !!value && typeof value === 'object' && !Array.isArray(value);
const count = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const versionPattern = /^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/;
const maxBytes = 4 * 1024 * 1024;

// Limit decoded bytes as well as the advertised size, including for compressed responses.
export async function readJson(request: Fetch, url: string, extra: Record<string, string> = {}): Promise<Json | null> {
  try {
    const response = await request(url, {
      headers: { 'User-Agent': 'awesome-pi-review', ...extra },
      credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(8000),
    });
    if (!response.ok || !response.body || Number(response.headers.get('content-length')) > maxBytes) {
      await response.body?.cancel();
      return null;
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let text = '', bytes = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    const data: unknown = JSON.parse(text + decoder.decode());
    return object(data) ? data : null;
  } catch { return null; }
}

function releaseDates(versions: Json, time: unknown): string[] {
  if (!object(time)) return [];
  const dates: string[] = [];
  for (const [version, manifest] of Object.entries(versions)) {
    if (!versionPattern.test(version) || version.split('+')[0].includes('-') || !object(manifest) || manifest.deprecated) continue;
    const date = time[version];
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(date) && Number.isFinite(Date.parse(date))) {
      dates.push(new Date(date).toISOString());
    }
  }
  return dates.sort();
}

function downloads(data: Json | null, pkg: string): number[] {
  if (data?.package !== pkg || !Array.isArray(data.downloads) || typeof data.end !== 'string') return [];
  const end = Date.parse(data.end);
  const days: number[] = [];
  // A gap invalidates any window crossing it. Never fill missing days with zeroes.
  for (let i = 0; i < 30; i++) {
    const row = data.downloads.at(-1 - i);
    if (!object(row) || !count(row.downloads) || typeof row.day !== 'string' || Date.parse(row.day) !== end - i * 86400000) break;
    days.unshift(row.downloads);
  }
  return days;
}

async function downloadStats(request: Fetch, pkg: string) {
  const range = await readJson(request, `https://api.npmjs.org/downloads/range/last-month/${pkg.replace('/', '%2F')}`);
  const days = downloads(range, pkg);
  const sum = (n: number) => days.length >= n ? days.slice(-n).reduce((a, b) => a + b, 0) : null;
  const stats = { weekly: sum(7), monthly: sum(30), trend: weeklyTrend(days)?.trend ?? null };
  if (stats.monthly === null) {
    // npm search is fuzzy. Only the exact package can supply missing totals, never a trend.
    const search = await readJson(request, `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(pkg)}&size=20`);
    const match = Array.isArray(search?.objects) && search.objects.find(item => item?.package?.name === pkg);
    if (count(match?.downloads?.weekly)) stats.weekly ??= match.downloads.weekly;
    if (count(match?.downloads?.monthly)) stats.monthly = match.downloads.monthly;
  }
  return stats;
}

export function ciStatus(data: Json | null, sha: string): Metadata['ci'] {
  if (!Array.isArray(data?.workflow_runs)) return 'unknown';
  const runs = data.workflow_runs.filter(run => run?.event === 'push' && run.head_sha === sha);
  if (runs.some(run => ['failure', 'timed_out', 'startup_failure'].includes(run.conclusion))) return 'failed';
  if (!runs.length || (count(data.total_count) && data.total_count > runs.length)) return 'unknown';
  return runs.every(run => run.status === 'completed' && run.conclusion === 'success') ? 'passed' : 'unknown';
}

function sourceFile(repository: unknown): string | null {
  const directory = object(repository) ? repository.directory : undefined;
  if (directory === undefined || directory === '' || directory === '.') return 'package.json';
  if (typeof directory !== 'string' || directory.length > 256) return null;
  const parts = directory.replace(/^\.\//, '').split('/');
  if (parts.some(part => !/^[@\w.-]+$/.test(part) || part === '.' || part === '..')) return null;
  return parts.join('/') + '/package.json';
}

export async function collectMetadata(
  pkg: string, repo: string, { fetch: request = fetch, token = process.env.GITHUB_TOKEN }: { fetch?: Fetch; token?: string } = {},
): Promise<Metadata> {
  const result: Metadata = {
    version: null, gitHead: null, repository: null, piEntry: null, deprecated: null, archived: null,
    first: null, latest: null, stars: null, weekly: null, monthly: null, trend: null, sourceMatched: null, ci: 'unknown',
  };
  if (pkg.length > 214 || npmPackage(`npm install ${pkg}`) !== pkg ||
      !/^[a-z\d][a-z\d-]{0,38}\/[\w.-]{1,100}$/i.test(repo) || /\/\.{1,2}$/.test(repo)) return result;

  const github = (path = '', accept = 'application/vnd.github+json') =>
    readJson(request, `https://api.github.com/repos/${repo}${path}`, {
      Accept: accept, ...(token ? { Authorization: `Bearer ${token}` } : {}),
    });
  const name = pkg.replace('/', '%2F');
  const [registry, stats, project] = await Promise.all([
    readJson(request, `https://registry.npmjs.org/${name}`),
    downloadStats(request, pkg),
    github(),
  ]);

  Object.assign(result, stats);
  const isPublic = project?.private === false && typeof project.full_name === 'string' && project.full_name.toLowerCase() === repo.toLowerCase();
  if (isPublic) {
    result.stars = count(project.stargazers_count) ? project.stargazers_count : null;
    if (project.archived === true || project.disabled === true) result.archived = true;
    else if (project.archived === false && project.disabled === false) result.archived = false;
  }

  if (registry?.name !== pkg || !object(registry.versions)) return result;
  const dates = releaseDates(registry.versions, registry.time);
  result.first = dates[0] ?? null;
  result.latest = dates.at(-1) ?? null;
  const version = object(registry['dist-tags']) && registry['dist-tags'].latest;
  if (typeof version !== 'string' || !versionPattern.test(version)) return result;
  const manifest = registry.versions[version];
  if (!object(manifest) || manifest.name !== pkg || manifest.version !== version) return result;
  result.version = version;
  result.repository = registryRepo(manifest.repository);
  result.deprecated = Boolean(manifest.deprecated);
  const pi = manifest.pi;
  result.piEntry = object(pi) && ['extensions', 'skills', 'themes', 'prompts'].some(key => {
    const paths = pi[key];
    return Array.isArray(paths) && paths.some(path => typeof path === 'string' && path.trim());
  });
  if (simpleManifest(manifest) && object(pi) && Array.isArray(pi.extensions) && pi.extensions.length === 1
    && typeof pi.extensions[0] === 'string') result.simpleEntry = pi.extensions[0].replace(/^\.\//, '');
  const sha = manifest.gitHead;
  if (typeof sha !== 'string' || !/^[a-f\d]{40}$/i.test(sha)) return result;
  result.gitHead = sha;
  if (!isPublic || result.repository?.toLowerCase() !== repo.toLowerCase()) return result;

  // Only inspect the published commit and the declared package directory. Never guess a workspace.
  const file = sourceFile(manifest.repository);
  const [source, runs] = await Promise.all([
    file ? github(`/contents/${file}?ref=${sha}`, 'application/vnd.github.raw+json') : null,
    github(`/actions/runs?event=push&head_sha=${sha}&per_page=100`),
  ]);
  if (typeof source?.name === 'string' && typeof source.version === 'string') {
    result.sourceMatched = source.name === pkg && source.version === version;
  }
  result.ci = ciStatus(runs, sha);
  return result;
}
