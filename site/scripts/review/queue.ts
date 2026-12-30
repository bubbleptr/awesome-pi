import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const query = `query($owner:String!, $name:String!, $endCursor:String) {
  repository(owner:$owner, name:$name) {
    pullRequests(states:OPEN, first:100, after:$endCursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        number title isDraft headRefOid baseRefName
        files(first:5) { nodes { path } }
        commits(last:1) { nodes { commit {
          oid status { context(name:"Pi Index / catalog") { state description targetUrl } }
        } } }
      }
    }
  }
}`;

type Context = { state: string; description: string | null; targetUrl: string | null };
export type PullRequest = {
  number: number; title: string; isDraft: boolean; headRefOid: string;
  baseRefName?: string; files?: { nodes: { path: string }[] };
  commits: { nodes: { commit: { oid: string; status: { context: Context | null } | null } }[] };
};

const approved = ['精选推荐', '普通收录'];
const review = ['建议收录', '建议补证', '请修改投稿', '暂缓收录', '待核验', '转人工审查'];
const manualReview = ['建议收录', '待核验', '转人工审查'];
// Older runs reported manual reviews as pending and all suggestions as failures.
const labelsByState = new Map([
  ['SUCCESS', [...approved, ...manualReview]],
  ['PENDING', ['建议补证', ...manualReview]],
  ['FAILURE', review],
]);
const priority = [...approved, ...review, '核验未完成', '核验中', '未核实', '提交待确认', '无状态', '草稿'];

function decision(pr: PullRequest, runs: string) {
  if (pr.isDraft) return { label: '草稿' };
  const commit = pr.commits.nodes[0]?.commit;
  if (!commit || commit.oid !== pr.headRefOid) return { label: '提交待确认' };
  const context = commit.status?.context;
  if (!context) return { label: '无状态' };
  const { state, description, targetUrl } = context;
  if (!targetUrl?.startsWith(runs) || !/^[1-9]\d*$/.test(targetUrl.slice(runs.length))) return { label: '未核实' };
  if (state === 'ERROR') return { label: '核验未完成', targetUrl };
  if (state === 'EXPECTED') return { label: '核验中', targetUrl };
  const [label, second = '', third = ''] = (description ?? '').split(' · ');
  if (!labelsByState.get(state)?.includes(label)) {
    return state === 'PENDING' ? { label: '核验中', targetUrl } : { label: '未核实' };
  }
  const score = /^(100|[1-9]?\d)\/100$/.test(second) ? parseInt(second, 10) : null;
  const reason = score !== null || second === '未打分' ? third : second;
  const action = reason !== '查看核验明细' && /^[\p{Unified_Ideograph}a-zA-Z0-9 ]{1,36}$/u.test(reason) ? reason : '';
  return { label, score, action, targetUrl };
}

// Keep untrusted titles in one inline code span inside one table cell.
export function title(text: string) {
  const clean = text.replace(/[\p{C}\s]+/gu, ' ').trim().replaceAll('`', "'").replaceAll('|', '｜');
  const chars = [...clean];
  return chars.length > 90 ? chars.slice(0, 89).join('') + '…' : clean;
}

export function queueSummary(repo: string, prs: PullRequest[]) {
  if (!/^[\w-]+\/[\w.-]+$/.test(repo) || prs.some(pr => !Number.isSafeInteger(pr.number) || pr.number <= 0)) {
    throw new Error('Invalid repository or PR number.');
  }
  const root = 'https://github.com/' + repo;
  const runs = root + '/actions/runs/';
  const rows = prs.map(pr => ({ pr, ...decision(pr, runs) })).sort((a, b) =>
    priority.indexOf(a.label) - priority.indexOf(b.label)
    || (b.score ?? -1) - (a.score ?? -1) || a.pr.number - b.pr.number);
  const counts = priority.map(label => {
    const count = rows.filter(row => row.label === label).length;
    return count ? label + ' ' + count : '';
  }).filter(Boolean);
  const lines = ['## Pi Index / catalog · 开放 PR ' + rows.length, '', counts.join(' · '), ''];
  if (rows.length) lines.push(
    '建议与暂缓使用资料分，仅供排序。普通与精选使用正式审核分。', '',
    '| 当前提交的结论 | 分数 / 100 | 原因或行动 | PR | 报告 |', '| --- | ---: | --- | --- | --- |',
  );
  for (const { pr, label, score, action, targetUrl } of rows) {
    const report = targetUrl ? '[明细](' + targetUrl + ')' : '—';
    const link = `[#${pr.number}](${root}/pull/${pr.number})`;
    lines.push(`| ${label} | ${score ?? '—'} | ${action || '—'} | ${link} \`${title(pr.title)}\` | ${report} |`);
  }
  return lines.join('\n') + '\n';
}

export function openPulls(repo: string): PullRequest[] {
  if (!/^[\w-]+\/[\w.-]+$/.test(repo)) throw new Error('Invalid repository.');
  const [owner, name] = repo.split('/');
  const output = execFileSync('gh', ['api', 'graphql', '--paginate', '-f', 'owner=' + owner, '-f', 'name=' + name,
    '-f', 'query=' + query, '--jq', '.data.repository.pullRequests.nodes[] | @json'], { encoding: 'utf8' });
  return output.split('\n').filter(Boolean).map(line => JSON.parse(line));
}

export function printSummary(summary: string) {
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  else process.stdout.write(summary);
}

if (import.meta.main) {
  const repo = process.env.GITHUB_REPOSITORY ?? 'bubbleptr/awesome-pi';
  printSummary(queueSummary(repo, openPulls(repo)));
}
