import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { fingerprint } from '../../src/lib/curation';
import { loadPublishedCatalog } from '../../src/lib/published-routes';
import { loadStats } from '../../src/lib/stats';
import { assess, inspect, type Proposal } from './advisory';
import { adviseWithAI, alternatives, enabled, reviewWithAI } from './ai';
import { discover, DiscoveryError } from './discover';
import { githubEvidenceCache } from './evidence-cache';
import { jobOutputs, type Outcome } from './feedback';
import { loadSource } from './source';
import { extractCandidate } from './candidate';
import { generatedIssues, git, readProposal } from './inputs';
import { collectMetadata, type Metadata } from './metadata';
import { popularity, score } from './score';

type Review = { user: { id: number }; state: string; commit_id: string; body: string | null };

export function decisions(reviews: Review[]) {
  const latest = new Map<number, Review>();
  for (const review of reviews) {
    if (['APPROVED', 'DISMISSED', 'CHANGES_REQUESTED'].includes(review.state)) latest.set(review.user.id, review);
  }
  return [...latest.values()];
}

export function attested(reviews: Review[], trusted: number[], author: number, head: string, meta: Metadata) {
  if (!meta.gitHead || !meta.version || reviews.length >= 100) return false;
  const line = 'catalog-verified ' + meta.version + ' ' + meta.gitHead;
  const latest = decisions(reviews);
  if (latest.some(review => review.state === 'CHANGES_REQUESTED')) return false;
  return latest.some(review =>
    trusted.includes(review.user.id) && review.user.id !== author && review.state === 'APPROVED'
    && review.commit_id === head && review.body?.trim() === line);
}

async function readReviews(): Promise<Review[] | null> {
  const { PR_NUMBER, GITHUB_REPOSITORY, GITHUB_TOKEN } = process.env;
  if (!GITHUB_TOKEN || !/^\d+$/.test(PR_NUMBER ?? '')
    || !/^[\w.-]+\/[\w.-]+$/.test(GITHUB_REPOSITORY ?? '')) return null;
  try {
    const result = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/pulls/${PR_NUMBER}/reviews?per_page=100`, {
      headers: { Authorization: 'Bearer ' + GITHUB_TOKEN }, signal: AbortSignal.timeout(8000), redirect: 'error',
    });
    if (!result.ok) return null;
    const reviews = await result.json() as Review[];
    return Array.isArray(reviews) && reviews.length < 100 ? reviews : null;
  } catch { return null; }
}

function publish(summary: string, result: Outcome, digest = '') {
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
  else console.log(summary);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, jobOutputs(result, digest));
}

const key = process.env.CATALOG_DEEPSEEK_API_KEY;
const options = {
  mode: process.env.CATALOG_AI_MODE, recheck: process.env.CATALOG_RECHECK === 'true',
  key, cache: key ? githubEvidenceCache(key) : undefined,
};

export function advisoryOutcome(rating: ReturnType<typeof assess>, ai: { incomplete?: boolean; cache?: string } | null,
  issues: string[], points?: number) {
  const details = { tier: 'review', evidence: rating.total, points, issues } as const;
  if (ai?.incomplete) return { ...details, advice: '核验未完成', action: '请维护者重试 AI 核验' } as const;
  return { ...details, advice: rating.advice, action: rating.action, cache: ai?.cache };
}

// Advisory results have no approval digest or path to integration. Only fixed
// labels and numeric scores may reach workflow outputs and commit statuses.
async function advise(head: string, proposal: Proposal, issues: string[], strict?: {
  meta: Metadata; points: number; ai: Awaited<ReturnType<typeof reviewWithAI>> | null;
}) {
  const { repo, resource, pkg } = proposal;
  const catalog = loadPublishedCatalog().resources;
  const { meta, evidence } = await inspect(proposal, strict?.meta);
  const ai = strict?.ai ?? (evidence && !evidence.archived && enabled(options)
    ? await adviseWithAI(proposal, evidence, catalog, options) : null);
  const rating = assess(proposal, evidence, meta, catalog, ai?.action);
  const { kind, total, table } = rating;
  const result = advisoryOutcome(rating, ai, issues, strict?.points);
  const peers = alternatives(resource, catalog).slice(0, 3);
  const upstream = 'https://github.com/' + repo + (evidence ? '/tree/' + evidence.sha : '');
  const notes = [
    '## ' + result.advice + ' · 资料分 ' + total + '/100 · ' + kind,
    '**' + result.action + '** · [' + repo + '](' + upstream + ')' + (meta?.version ? ' · npm ' + meta.version : ''),
    table,
    '资料分衡量可查证的信息完整度，仅用于排序。未运行项目，不抵扣正式审核要求。',
    evidence?.truncated ? '文档较长，本次核对开头节选。缺少证据可能是因为相关信息位于节选之外。' : '',
    peers.length ? '同类项目 · ' + peers.map(p => '`' + p.name + '`').join('、') : '没有找到同类对照项。',
    meta ? popularity(catalog, loadStats(), meta) : 'GitHub Star ' + (evidence?.stars ?? '未知') + ' · 无 npm 下载指标。热度不计分。',
    ai?.summary || (enabled(options) ? '缺少可核实的公开材料，未请求模型。' : '本次未启用模型，依据公开资料评分。'),
    '### 合并前需要处理',
    issues.map(x => '- ' + x).join('\n'),
    strict ? '正式审核分 ' + strict.points + '/100。普通收录需至少 65 分并满足全部硬性条件。'
      : pkg ? '自动合并需在 Packages 对应分类新增同一个包名、仓库根地址、纯文本描述和安装命令。'
        : '此类项目支持独立评估，自动合并仅支持符合条件的 npm 扩展。',
    '投稿提交 `' + head + '`',
  ];
  publish(notes.filter(Boolean).join('\n\n'), result);
}

async function review(head: string) {
  const base = process.env.BASE_SHA ?? git('rev-parse', 'HEAD').trim();
  let input, proposal;
  try {
    input = readProposal(base, head);
    proposal = extractCandidate(input.baseText, input.next);
  } catch {
    const candidate = discover(base, head);
    return advise(head, candidate, candidate.issues);
  }
  const { next, files } = input;
  const { resource, pkg, repo } = proposal;
  const [meta, reviews] = await Promise.all([collectMetadata(pkg, repo), readReviews()]);
  const trusted = process.env.CATALOG_REVIEWER_IDS?.split(',').map(Number).filter(id => Number.isSafeInteger(id) && id > 0) ?? [];
  const author = Number(process.env.PR_AUTHOR);
  const reviewed = !!author && !!reviews && attested(reviews, trusted, author, head, meta);
  const resources = loadPublishedCatalog().resources;
  const initial = score(resource, meta, { reviewed });
  const blockers = generatedIssues(next, resource, files);
  if (!reviews && process.env.PR_NUMBER) blockers.push('未取得完整的 PR 审核记录，请人工复核。');
  if (reviews && decisions(reviews).some(r => r.state === 'CHANGES_REQUESTED')) blockers.push('仍有审核意见要求修改。');
  // Only the original strict path, with complete source, may earn credit.
  const eligible = !initial.reviewed && !blockers.length && score(resource, meta, { reviewed: true }).tier === 'listed';
  const source = eligible && enabled(options) && options.key ? await loadSource(repo, pkg, meta) : null;
  const ai = source ? await reviewWithAI(proposal, meta, resources, { ...options, load: async () => source }) : null;
  const rating = ai?.credit ? score(resource, meta, { reviewed: true }) : initial;
  blockers.push(...rating.blockers);
  if (blockers.length || rating.tier === 'review') {
    return advise(head, proposal, blockers, { meta, points: rating.total, ai });
  }
  const digest = reviews ? createHash('sha256').update(JSON.stringify(reviews.map(r =>
    [r.user.id, r.state, r.commit_id, r.body]))).digest('hex') : '';
  const tier = rating.tier;
  const result = tier === 'featured' ? '精选推荐' : '普通收录';
  const notes = [
    '## ' + result + ' · ' + rating.total + '/100',
    '`' + pkg + '` · npm ' + (meta.version ?? '未知') + ' · [源码](https://github.com/' + repo
      + (meta.gitHead ? '/tree/' + meta.gitHead : '') + ') · 上游 CI ' + meta.ci,
    '| 核验项 | 得分 |\n| --- | ---: |\n' + Object.entries(rating.parts).map(([k, v]) => '| ' + k + ' | ' + v + ' |').join('\n'),
    popularity(resources, loadStats(), meta),
    ...(ai?.summary ? [ai.summary] : []),
    ...(ai?.credit ? ['AI 静态核验增加 25 分。功能增量 10、安装说明 5、使用边界 10。未独立运行插件。'] : []),
    '### 下一步',
    '满足内容门槛。合并还取决于仓库开关、最新提交、站点与 MCP 检查，以及分支保护。',
    rating.featured ? '已核验版本的独立实测记录见目录卡片。' :
      '精选需至少 80 分，并有对应版本的集成测试、通过检查和独立实测记录。热度和自荐不计分。',
    'PR `' + head + '` · 发布提交 `' + (meta.gitHead ?? '未知') + '`\n\n条目指纹 `' + fingerprint(resource) + '`',
  ];
  publish(notes.join('\n\n'), { tier, points: rating.total, cache: ai?.cache }, digest);
}

if (import.meta.main) {
  try { await review(process.env.HEAD_SHA ?? process.argv[2] ?? ''); }
  catch (error) {
    if (!(error instanceof DiscoveryError)) {
      console.error('未能完成目录评估。请检查工作流依赖和 Git 数据。');
      process.exitCode = 1;
    } else {
      publish('## 请修改投稿\n\n' + error.message, {
        tier: 'review', advice: '请修改投稿', action: error.action, issues: [error.message],
      });
    }
  }
}
