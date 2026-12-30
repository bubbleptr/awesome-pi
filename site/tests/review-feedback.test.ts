import { describe, expect, test } from 'bun:test';
import { feedbackBody, jobOutputs, type Outcome } from '../scripts/review/feedback';

const head = 'b'.repeat(40);
const run = (outcome: unknown, checks = 'success') =>
  feedbackBody(JSON.stringify(outcome), checks, 'example/catalog', head, 123);
const request = {
  tier: 'review', advice: '建议补证', evidence: 85, action: '说明与已有项目的功能差异',
  issues: ['缺少收录日期，请在 site 目录运行 bun run added。', '缺少 MCP 快照，请在 site 目录运行 bun run export-catalog。'],
} satisfies Outcome;

describe('catalog feedback sent to the PR author', () => {
  test('preserves existing job outputs and sends the writer one structured line without the review digest', () => {
    const lines = jobOutputs(request).trimEnd().split('\n');
    expect(lines.slice(0, 4)).toEqual([
      'tier=review', 'points=85', 'reviews=', 'advice=建议补证 · 85/100 · 说明与已有项目的功能差异',
    ]);
    expect(lines).toHaveLength(5);
    const body = feedbackBody(lines[4].slice('feedback='.length), 'success', 'example/catalog', head, 123);
    for (const term of ['建议补证', 'More evidence needed', '85/100', request.action, 'Compare one concrete Pi workflow',
      'bun run added', 'bun run export-catalog', '更新此评论', '/example/catalog/commit/' + head, '/example/catalog/actions/runs/123']) {
      expect(body).toContain(term);
    }
    expect(body).not.toContain('正式审核分');
    const listed = jobOutputs({ tier: 'listed', points: 75 }, 'digest');
    expect(listed).toContain('reviews=digest\nadvice=\n');
    expect(listed.split('feedback=')[1]).not.toContain('digest');
  });

  test('keeps evidence, review and approval decisions distinct', () => {
    const advisory = { ...request, advice: '建议收录', action: '按扩展收录', points: 50 } satisfies Outcome;
    expect(jobOutputs(advisory)).toContain('points=50\nreviews=\nadvice=建议收录 · 85/100');
    expect(run(advisory)).toContain('资料分 / Evidence **85/100** · 正式审核分 / Review **50/100**');
    expect(run(advisory)).not.toContain('达到收录门槛');
    for (const [tier, label] of [['listed', '普通收录'], ['featured', '精选推荐']]) {
      const body = run({ tier, points: 90 });
      expect(body).toContain(label);
      expect(body).toContain('正式审核分 / Review **90/100**');
      expect(body).not.toMatch(/资料分|已合并/);
    }
  });

  test('uses concrete actions for stalled, unscored and unsuccessful checks', () => {
    expect(run({ ...request, advice: '暂缓收录', action: '修正发布包与源码不一致' })).toContain('package directory');
    const invalid = { tier: 'review', advice: '请修改投稿', action: '检查投稿格式和差异',
      issues: ['请使用单行列表格式「- [名称](GitHub 仓库链接) - 简介」。'] } satisfies Outcome;
    expect(jobOutputs(invalid)).toContain('points=\nreviews=\nadvice=请修改投稿 · 检查投稿格式和差异\n');
    expect(run(invalid)).toContain('`- [Name](GitHub URL) - Description`');
    expect(run(invalid)).not.toContain('/100');
    const failure = run({ tier: 'listed', points: 80 }, 'failure');
    expect(failure).toContain('核验未完成');
    expect(failure).not.toMatch(/普通收录|\/100/);
  });

  test('asks maintainers to retry an incomplete AI check even with strong evidence', () => {
    const outcome = { ...request, advice: '核验未完成', action: '请维护者重试 AI 核验' } satisfies Outcome;
    const body = run(outcome);
    expect(body).toContain('核验未完成');
    expect(body).toContain('请维护者重试 AI 核验');
    expect(body).toContain('无需重新提交');
    expect(body).toContain('A maintainer');
    expect(body).not.toMatch(/建议收录|补证|Push changes|bun run added/);
  });

  test('publishes one bounded evidence marker only on successful reports', () => {
    const cache = 'v1:123.45_abc';
    const output = jobOutputs({ ...request, cache }).split('feedback=')[1];
    const body = feedbackBody(output, 'success', 'example/catalog', head, 123);
    expect(body.split('\n').at(-1)).toBe('<!-- pi-index:evidence ' + cache + ' -->');
    expect(feedbackBody(output, 'failure', 'example/catalog', head, 123)).not.toContain(cache);
    for (const invalid of ['a'.repeat(1025), 'hidden --> @someone', 'extra\nline', '', ['a'], true]) {
      expect(run({ ...request, cache: invalid })).toBe(run(request));
    }
  });

  test('never reflects arbitrary prose, Markdown, mentions or unsupported outcomes', () => {
    const text = '@someone [go](https://example.net) <!-- tag -->';
    const body = run({ ...request, action: text, issues: [text, '__proto__', 'constructor'], summary: text });
    expect(body).not.toMatch(/someone|example\.net|tag|__proto__|constructor/);
    expect(body.match(/Check the outstanding items/g)).toHaveLength(1);
    expect(() => jobOutputs({ ...request, action: 'a\ntier=featured' })).toThrow();
    for (const bad of [{ ...request, advice: '普通收录' }, { tier: 'unknown', points: 100 },
      { ...request, evidence: '85' }, { tier: 'listed', points: 101 }]) {
      expect(() => run(bad)).toThrow();
    }
  });
});
