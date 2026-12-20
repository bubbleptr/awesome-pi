import { describe, expect, test } from 'bun:test';
import { assess, type Proposal } from '../scripts/review/advisory';
import type { Evidence } from '../scripts/review/evidence';
import type { Metadata } from '../scripts/review/metadata';

const now = new Date('2026-12-20T12:00:00Z');
const doc: Evidence = {
  sha: 'a'.repeat(40), readmePath: 'docs/providers.md', truncated: true,
  readme: 'Start the local binary with pi --mode rpc.\nThe daemon runs on your device.',
  stars: 0, created: '2026-12-01', pushed: '2026-12-19', license: 'MIT', archived: false, ci: 'passed',
};
const client: Proposal = {
  repo: 'org/client', pkg: null,
  resource: { id: 'demo', kind: 'clients', name: 'Client', install: null, url: 'https://github.com/org/client',
    descriptions: { zh: ['桌面客户端'], en: ['Desktop app.'] }, categories: ['clients'], searchText: '' },
};
const pkg = { ...client, pkg: 'tasks', resource: { ...client.resource, kind: 'packages' as const, name: 'tasks',
  install: 'pi install npm:tasks' } };
const meta: Metadata = {
  gitHead: doc.sha, version: '1.0.0', piEntry: true, deprecated: false, sourceMatched: true, ci: 'passed',
  repository: pkg.repo, first: doc.created, latest: doc.pushed, stars: 3, archived: false,
  weekly: 0, monthly: null, trend: null,
};

describe('recommendations based on public evidence', () => {
  test('evaluates clients via RPC and keeps suggested listings separate from approval', () => {
    const result = assess(client, doc, null, [], undefined, now);
    expect(result).toMatchObject({ advice: '建议收录', total: 85 });
    expect(result.table).toContain('/blob/' + doc.sha + '/docs/providers.md#L1');
    expect(result).not.toHaveProperty('tier');
    expect(assess(client, { ...doc, stars: 900000 }, null, [], undefined, now)).toEqual(result);
    expect(assess(client, doc, null, [], '补充权限和数据处理说明', now).advice).toBe('建议补证');
  });

  test('unverified adapters and cloud data flows produce different concrete actions', () => {
    const tool = { ...client, resource: { ...client.resource, kind: 'packages' as const } };
    const run = (readme: string) => assess(tool, { ...doc, readme }, null, [], undefined, now);
    expect(run('Pi needs an adapter. Start with pi --mode rpc.')).toMatchObject({ advice: '建议补证', action: '提供 Pi 适配器实测' });
    expect(run('Install the Pi skill. Sign in via device authorization for our hosted service.'))
      .toMatchObject({ kind: '云服务', action: '说明数据外发和删除方式' });
    expect(run('Read about Pi.').advice).toBe('建议补证');
  });

  test('a strong release earns a recommendation only without contradictory evidence', () => {
    const release = { ...doc, readme: 'pi install npm:tasks\nWrites local project files.' };
    const run = (extra: Partial<Metadata> = {}, evidence = release) =>
      assess(pkg, evidence, { ...meta, ...extra }, [], undefined, now);
    expect(run()).toMatchObject({ total: 95, advice: '建议收录' });
    expect(run({ sourceMatched: false }).advice).toBe('暂缓收录');
    expect(run({ ci: 'unknown' }, { ...release, ci: 'failed' }).advice).toBe('暂缓收录');
    expect(run({ deprecated: true }).advice).toBe('暂缓收录');
    expect(run({}, { ...release, readme: 'pi install npm:tasks-extra' }).advice).toBe('建议补证');
    expect(assess(pkg, release, meta, [client.resource], undefined, now).advice).toBe('暂缓收录');
  });

  test('no project claim, popularity or missing upstream can substitute for evidence', () => {
    const boosted = { ...client, resource: { ...client.resource, descriptions: { en: [doc.readme], zh: [] } } };
    expect(assess(boosted, null, null, [], undefined, now)).toMatchObject({ total: 0, advice: '建议补证' });
    expect(assess(boosted, { ...doc, readme: '' }, null, [], undefined, now).advice).toBe('建议补证');
    expect(assess(client, { ...doc, archived: true }, null, [], undefined, now).advice).toBe('暂缓收录');
  });
});
