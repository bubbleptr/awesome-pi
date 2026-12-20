import { describe, expect, test } from 'bun:test';
import { queueSummary, type PullRequest } from '../scripts/review/queue';
import { submissions } from '../scripts/review/backlog';

const repo = 'team/catalog';
const root = 'https://github.com/' + repo;
const run = root + '/actions/runs/42';
function pr(number: number, description: string | null, state = 'FAILURE', targetUrl: string | null = run): PullRequest {
  const context = { state, description, targetUrl };
  const commit = { oid: 'a'.repeat(40), status: { context } };
  return { number, title: 'Pi 工具', isDraft: false, headRefOid: commit.oid, commits: { nodes: [{ commit }] } };
}

describe('open catalog review queue', () => {
  test('only replays open non-draft directory changes against main', () => {
    const entry = { ...pr(1, null), baseRefName: 'main', files: { nodes: [{ path: 'README.en.md' }] } };
    expect(submissions([entry, { ...entry, isDraft: true }, { ...entry, baseRefName: 'dev' },
      { ...entry, files: { nodes: [{ path: 'docs/README.md' }] } }])).toEqual([entry]);
  });

  test('groups current and legacy decisions, then sorts by score and oldest PR', () => {
    const summary = queueSummary(repo, [
      pr(11, '建议补证 · 60/100 · 补充适配器实测 · 查看核验明细'),
      pr(9, '请修改投稿 · 分开提交多个项目 · 查看核验明细'),
      pr(8, '转人工审查 · 未打分 · 查看核验明细', 'FAILURE'),
      pr(7, '建议收录 · 78/100 · 查看核验明细'),
      pr(6, '精选推荐 · 100/100', 'SUCCESS'), pr(5, '暂缓收录 · 0/100'), pr(4, '普通收录 · 75/100', 'SUCCESS'),
      pr(3, '建议收录 · 78/100'), pr(2, '待核验 · 50/100', 'FAILURE'), pr(1, '建议收录 · 65/100'),
    ]);
    expect(summary).toContain('精选推荐 1 · 普通收录 1 · 建议收录 3 · 建议补证 1');
    expect(summary).toContain('建议与暂缓使用资料分，仅供排序。普通与精选使用正式审核分。');
    expect(summary.match(/#\d+/g)).toEqual(['#6', '#4', '#3', '#7', '#1', '#11', '#9', '#5', '#2', '#8']);
    expect(summary).toContain('| 建议补证 | 60 | 补充适配器实测 | [#11](' + root + '/pull/11)');
    expect(summary).toContain('| 请修改投稿 | — | 分开提交多个项目 |');
    expect(summary).toContain('| 暂缓收录 | 0 | — |');
    expect(summary).toContain('| 转人工审查 | — | — |');
    expect(summary).toContain('[明细](' + run + ')');
    expect(summary).not.toContain('查看核验明细');
  });

  test('never reuses a previous head, a draft result or a missing catalog context', () => {
    const proposal = pr(1, '普通收录 · 75/100', 'SUCCESS');
    const summary = queueSummary(repo, [
      { ...proposal, headRefOid: 'b'.repeat(40) },
      { ...proposal, number: 2, commits: { nodes: [] } },
      { ...proposal, number: 3, isDraft: true },
      { ...proposal, number: 4, commits: { nodes: [{ commit: { oid: proposal.headRefOid, status: null } }] } },
      { ...proposal, number: 5, commits: { nodes: [{ commit: { oid: proposal.headRefOid, status: { context: null } } }] } },
    ]);
    expect(summary).toContain('提交待确认 2 · 无状态 2 · 草稿 1');
    expect(summary).not.toContain('普通收录');
    expect(summary).not.toContain(run);
    expect(queueSummary(repo, [])).toContain('开放 PR 0');
  });

  test('requires the matching state and a report URL in this repository for every decision', () => {
    const summary = queueSummary(repo, [
      pr(1, '精选推荐 · 100/100', 'FAILURE'),
      pr(2, '普通收录 · 75/100', 'FAILURE'),
      pr(3, '建议收录 · 78/100', 'SUCCESS'),
      pr(4, '暂缓收录 · 20/100', 'SUCCESS'),
      pr(5, '普通收录 · 75/100', 'SUCCESS', 'https://github.com/other/catalog/actions/runs/42'),
      pr(6, '精选推荐 · 100/100', 'SUCCESS', null),
      pr(7, '建议补证 · 60/100', 'FAILURE', run + '?x=1'),
      pr(8, '请修改投稿 · 修改格式', 'FAILURE', run + ') [x](javascript:alert)'),
      pr(9, '待核验 · 50/100', 'FAILURE', run + '/..'),
      pr(10, '转人工审查 · 未打分', 'FAILURE', 'javascript:alert'),
    ]);
    expect(summary).toContain('未核实 10');
    expect(summary.match(/\| 未核实 \| — \| — \|/g)).toHaveLength(10);
    expect(summary).not.toContain('[明细]');
    expect(summary).not.toContain('javascript');
  });

  test('distinguishes unavailable results and never interpolates untrusted status text', () => {
    const summary = queueSummary(repo, [
      pr(1, '普通收录 · 75/100', 'ERROR'),
      pr(2, null, 'PENDING'),
      pr(3, '[未知](https://example.org)', 'SUCCESS'),
      pr(4, '建议补证 · 101/100 · 假分数'),
      { ...pr(5, '建议补证 · 60/100 · @user | [x]'),
        title: '工具`|\n\u202e[x](url) @user' },
    ]);
    expect(summary).toContain('核验未完成 1 · 核验中 1 · 未核实 1');
    expect(summary).toContain('| 建议补证 | — | — | [#4]');
    expect(summary).toContain(" `工具'｜ [x](url) @user` | [明细]");
    for (const bad of ['javascript', 'example.org', '普通收录', '假分数', '@user |']) {
      expect(summary).not.toContain(bad);
    }
    expect(() => queueSummary('team/catalog)\n', [])).toThrow();
  });
});
