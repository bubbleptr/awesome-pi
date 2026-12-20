import type { Resource } from '../../src/lib/catalog';
import { parseUtcDay } from '../../src/lib/card-format';
import { featuredFor, verificationFor, type Verification } from '../../src/lib/curation';
import { statsFor, type StatsSnapshot } from '../../src/lib/stats';
import type { Metadata } from './metadata';

export function score(resource: Resource, meta: Metadata, options: {
  now?: Date; entries?: Verification[]; reviewed?: boolean;
} = {}) {
  const record = verificationFor(resource, options.entries);
  const proof = record && record.version === meta.version && record.gitHead === meta.gitHead ? record : null;
  const reviewed = !!proof || options.reviewed === true;
  const featured = !!proof && !!featuredFor(resource, options.entries);
  const today = parseUtcDay((options.now ?? new Date()).toISOString().slice(0, 10))!;
  const latest = parseUtcDay(meta.latest?.slice(0, 10));
  const first = parseUtcDay(meta.first?.slice(0, 10));
  const age = latest === null ? Infinity : (today - latest) / 86400000;
  const span = latest === null || first === null ? 0 : (latest - first) / 86400000;
  const sameRepo = 'https://github.com/' + meta.repository?.toLowerCase() === resource.url.toLowerCase();
  const matched = sameRepo && meta.sourceMatched === true && !!meta.gitHead;
  const validRelease = !!meta.version && /^\d+\.\d+\.\d+$/.test(meta.version) && meta.deprecated === false;
  const parts = {
    '用户价值 /20': (meta.piEntry && matched ? 10 : 0) + (reviewed ? 10 : 0),
    '版本与安装 /20': validRelease ? (matched ? 10 : 5) + (reviewed ? 10 : 5) : 0,
    '功能验证 /30': (proof?.behavior === 'integration' ? 10 : proof?.behavior === 'unit' ? 5 : 0)
      + (meta.ci === 'passed' ? (proof?.checks && proof.behavior ? 10 : 5) : 0) + (featured ? 10 : 0),
    '持续维护 /20': (age < 0 ? 0 : age <= 90 ? 10 : age <= 180 ? 5 : 0)
      + (age < 0 ? 0 : span >= 14 ? 10 : span >= 7 ? 5 : 0),
    '使用边界 /10': reviewed ? 10 : 0,
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  const blockers: string[] = [];
  if (!validRelease) blockers.push('核对 npm 最新稳定版本、包名与弃用状态。');
  if (!sameRepo) blockers.push('核对 npm repository 与项目 GitHub 地址。');
  if (!matched) blockers.push('需要 npm gitHead 对应提交中的同名、同版本 package.json。');
  if (meta.archived !== false) blockers.push('无法确认仓库公开可用且未被归档或禁用。');
  if (!meta.piEntry) blockers.push('需核实发布清单中实际的 Pi 扩展、技能、主题或提示词入口。');
  if (meta.ci !== 'passed') blockers.push(meta.ci === 'failed' ? '上游发布提交的 CI 失败，需复查影响。' : '未确认发布提交的上游 CI 已通过。');
  if (!reviewed) blockers.push('需独立核实 Pi 接入、功能增量、安装及权限和费用边界。');
  if (record && !proof) blockers.push('既有核验对应其他版本或提交，需重新核验。');
  if (total < 65) blockers.push('正式审核分不足 65 分，请补充上述缺失证据。');
  const tier: 'review' | 'featured' | 'listed' = blockers.length ? 'review' : featured && total >= 80 ? 'featured' : 'listed';
  return { total, parts, blockers, tier, proof, reviewed, featured };
}

export function percentile(value: number | null, peers: number[]) {
  if (value === null || peers.length < 10) return null;
  const points = peers.reduce((sum, x) => sum + (x < value ? 1 : x === value ? 0.5 : 0), 0);
  return (100 * points / peers.length).toFixed(1);
}

export function popularity(resources: Resource[], stats: StatsSnapshot, data: Metadata) {
  const stars = new Map<string, number>(), downloads = new Map<string, number>();
  for (const resource of resources) {
    if (resource.kind !== 'packages') continue;
    const item = statsFor(resource, stats);
    if (item.repo && item.stars !== null) stars.set(item.repo.toLowerCase(), item.stars);
    if (item.package && item.weekly !== null) downloads.set(item.package, item.weekly);
  }
  function label(value: number | null, samples: Map<string, number>) {
    const p = percentile(value, [...samples.values()]);
    return (value ?? '未知') + (p === null ? '' : ' · P' + p) + ' (n=' + samples.size + ')';
  }
  return 'GitHub Star ' + label(data.stars, stars) + ' · npm 周下载 ' + label(data.weekly, downloads)
    + ' · 月下载 ' + (data.monthly ?? '未知') + ' · 周环比 ' + (data.trend === null ? '未知' : data.trend + '%')
    + '\n\n同类对照使用目录统计快照 ' + stats.generatedAt.slice(0, 10) + '，缺值不计。热度仅供参考。';
}
