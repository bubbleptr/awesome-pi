import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { fingerprint } from '../../src/lib/curation';
import { loadPublishedCatalog } from '../../src/lib/published-routes';
import { loadStats } from '../../src/lib/stats';
import { reviewWithAI } from './ai';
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

function publish(summary: string, tier: string, points?: number, digest = '') {
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
  else console.log(summary);
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `tier=${tier}\npoints=${points ?? ''}\nreviews=${digest}\n`);
  }
}

async function review(head: string) {
  const base = process.env.BASE_SHA ?? git('rev-parse', 'HEAD').trim();
  const { baseText, next, files } = readProposal(base, head);
  const proposal = extractCandidate(baseText, next);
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
  // Only spend on otherwise eligible proposals. Human evidence takes precedence.
  const eligible = !initial.reviewed && !blockers.length && score(resource, meta, { reviewed: true }).tier === 'listed';
  const ai = eligible ? await reviewWithAI(proposal, meta, resources, {
    mode: process.env.CATALOG_AI_MODE, recheck: process.env.CATALOG_RECHECK === 'true',
    key: process.env.CATALOG_DEEPSEEK_API_KEY,
  }) : null;
  const rating = ai?.credit ? score(resource, meta, { reviewed: true }) : initial;
  blockers.push(...rating.blockers);
  const digest = reviews ? createHash('sha256').update(JSON.stringify(reviews.map(r =>
    [r.user.id, r.state, r.commit_id, r.body]))).digest('hex') : '';
  const tier = blockers.length ? 'review' : rating.tier;
  const result = tier === 'review' ? '待核验' : tier === 'featured' ? '精选推荐' : '普通收录';
  const notes = [
    '## ' + result + ' · ' + rating.total + '/100',
    '`' + pkg + '` · npm ' + (meta.version ?? '未知') + ' · [源码](https://github.com/' + repo
      + (meta.gitHead ? '/tree/' + meta.gitHead : '') + ') · 上游 CI ' + meta.ci,
    '| 核验项 | 得分 |\n| --- | ---: |\n' + Object.entries(rating.parts).map(([k, v]) => '| ' + k + ' | ' + v + ' |').join('\n'),
    popularity(resources, loadStats(), meta),
    ...(ai?.summary ? [ai.summary] : []),
    ...(ai?.credit ? ['AI 静态核验增加 25 分。功能增量 10、安装说明 5、使用边界 10。未独立运行插件。'] : []),
    '### ' + (blockers.length ? '需要处理' : '下一步'),
    blockers.length ? blockers.map(x => '- ' + x).join('\n') :
      '满足内容门槛。合并还取决于仓库开关、最新提交、站点与 MCP 检查，以及分支保护。',
    rating.featured ? '已核验版本的独立实测记录见目录卡片。' :
      '精选需至少 80 分，并有对应版本的集成测试、通过检查和独立实测记录。热度和自荐不计分。',
    'PR `' + head + '` · 发布提交 `' + (meta.gitHead ?? '未知') + '`\n\n条目指纹 `' + fingerprint(resource) + '`',
  ];
  publish(notes.join('\n\n'), tier, rating.total, digest);
}

if (import.meta.main) {
  try { await review(process.env.HEAD_SHA ?? process.argv[2] ?? ''); }
  catch (error) {
    // Parser diagnostics can contain contributor text. Never use those as
    // workflow outputs, annotations, executable commands or raw Markdown.
    const msg = error instanceof Error && !('status' in error) ? error.message : 'Could not read the proposal safely.';
    publish('## 转人工审查 · 未打分\n\n    ' + msg.slice(0, 350).replace(/[\p{C}\p{Zl}\p{Zp}]/gu, ' '), 'review');
  }
}
