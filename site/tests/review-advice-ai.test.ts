import { describe, expect, test } from 'bun:test';
import { adviseWithAI, alternatives, type Options } from '../scripts/review/ai';
import { assess, type Proposal } from '../scripts/review/advisory';
import { advisoryOutcome } from '../scripts/review';
import { jobOutputs } from '../scripts/review/feedback';
import type { Evidence } from '../scripts/review/evidence';
import type { Resource } from '../src/lib/catalog';

const resource: Resource = {
  id: 'router', name: 'router', url: 'https://github.com/example/router', install: null,
  kind: 'packages', categories: ['utilities'], searchText: '',
  descriptions: { en: ['Model provider with a prepaid balance and an API key.'], zh: ['付费模型服务。'] },
};
const proposal: Proposal = { resource, repo: 'example/router', pkg: null };
const catalog = ['z', 'a'].map(id => ({ ...resource, id, name: id, url: resource.url + id,
  descriptions: { en: ['Model provider.'], zh: [] } }));
const evidence: Evidence = {
  sha: 'b'.repeat(40), readmePath: 'README.md', truncated: false,
  readme: [
    'A model provider in pi.',
    'pi install git:github.com/example/router',
    'The live list shows prices and context lengths.',
    'Sign in with an API key.',
    'The service charges a prepaid balance.',
    'Messages and tool results go to the provider and its third-party suppliers. See privacy.',
    'It reads no files and adds no tools.',
  ].join('\n'),
  archived: false, license: 'MIT', ci: 'unknown', stars: 0, created: '2026-12-26', pushed: '2026-12-26',
};
const facts = {
  integration: 1, capability: 3, setup: 2, permissions: 7, data: 6, recipient: 6,
  credentials: 4, fees: 5, highAccess: 0, retention: 0, deletion: 0, conflict: 0, sensitive: 6,
};
const key = 'fake-project-secret';
function reply(value: unknown = facts, finish = 'stop') {
  return Response.json({ choices: [{ finish_reason: finish, message: { role: 'assistant', content: JSON.stringify(value) } }] });
}
const options = { key, mode: 'pilot', recheck: true, request: async () => reply() };
const run = (extra: Options = {}, docs = evidence, item = proposal) =>
  adviseWithAI(item, docs, catalog, { ...options, ...extra });
const now = new Date('2026-12-30T03:50:00Z');

describe('read-only AI evidence', () => {
  test('#153 uses the same peer and disclosed transfer, fee and credential facts even without a retention policy', async () => {
    const requests: RequestInit[] = [];
    const result = await run({ request: async (_, init) => { requests.push(init); return reply(); } });
    const [first] = alternatives(resource, catalog);
    expect(alternatives(resource, [...catalog].reverse())[0]).toEqual(first);
    expect(first.id).toBe('a');
    const body = JSON.parse(String(requests[0].body));
    expect(body.temperature).toBe(0);
    expect(requests[0].redirect).toBe('error');
    expect(requests[0].body).not.toContain(key);
    const input = JSON.parse(body.messages[1].content);
    expect(input.peer).toEqual(first);
    expect(input.peers).toBeUndefined();
    expect(result.incomplete).toBeFalsy();
    expect(result.action).toBeUndefined();
    expect(result.summary).toContain('保留');
    expect(result.summary).toContain('README.md#L6');
    expect(result).not.toHaveProperty('credit');
    expect(assess(proposal, evidence, null, catalog, result.action, now)).toMatchObject({ advice: '建议收录', total: 65 });
  });

  test('#158 keeps test-only credentials and costs separate from production even after CI turns green', async () => {
    const item = { ...proposal, resource: { ...resource, descriptions: { en: ['Standalone app.'], zh: [] } } };
    const docs = { ...evidence, readmePath: 'docs/pi.md', readme: [
      'A standalone app built on Pi packages, not a Pi extension.',
      'git clone https://github.com/example/gooko',
      'The test recovers a running agent.',
      'The test uses a stand-in with no account and no fees.',
      'The agent has full access to the account it runs as. Conversations stay local only.',
      'Each request is sent to the model provider you chose.',
    ].join('\n') };
    const result = await run({ request: async () => reply({
      ...facts, permissions: 5, highAccess: 5, credentials: 4, fees: 4,
    }) }, docs, item);
    expect(result.action).toBe('补充权限和数据处理说明');
    expect(result.summary).toContain('docs/pi.md#L5');
    for (const ci of ['unknown', 'passed'] as const) {
      expect(assess(item, { ...docs, ci }, null, catalog, result.action, now)).toMatchObject({
        advice: '建议补证', total: ci === 'passed' ? 80 : 70,
      });
    }
  });

  test('missing external disclosures cannot be replaced by unrelated lines or an omitted data finding', async () => {
    for (const change of [{ recipient: 0 }, { credentials: 3 }, { fees: 0 }, { fees: 3 },
      { data: 0, recipient: 0 }, { data: 2, recipient: 2 }]) {
      const result = await run({ request: async () => reply({ ...facts, ...change }) });
      expect(result.action).toBe('补充权限和数据处理说明');
    }
    const cloud = { ...evidence, readme: evidence.readme + '\nA hosted service.' };
    expect(assess(proposal, cloud, null, catalog, undefined, now).action).toBe('说明数据外发和删除方式');
  });

  test('free test access on the next line does not explain normal operating costs', async () => {
    const docs = { ...evidence, readme: evidence.readme + '\nFor tests only:\nNo account or fees required.' };
    const result = await run({ request: async () => reply({ ...facts, credentials: 9, fees: 9 }) }, docs);
    expect(result.action).toBe('补充权限和数据处理说明');
  });

  test('keeps live checks outside the signed input, but binds evidence to the actual materials', async () => {
    let hits = 0;
    const records = new Map<string, number[]>();
    const cache = {
      read: async (input: string) => records.get(input) ?? null,
      seal(input: string, lines: number[]) { records.set(input, lines); return 'v1.valid'; },
    };
    const request = async () => { hits++; return reply(); };
    const cold = await run({ cache, request });
    const warm = await run({ cache, request }, { ...evidence, ci: 'passed', stars: 100 });
    expect(hits).toBe(1);
    expect(cold.cache).toBe('v1.valid');
    expect(warm.cache).toBe(cold.cache);
    expect(warm.action).toBe(cold.action);
    expect(warm.summary).toContain('复用');
    await run({ cache, request }, { ...evidence, readme: evidence.readme + '\nMore.' });
    await run({ cache, request }, evidence, { ...proposal, resource: { ...resource, name: 'renamed' } });
    expect(hits).toBe(3);
    await run({ cache: { ...cache, read: async () => [999] }, request });
    expect(hits).toBe(4);
  });

  test('retries invalid JSON once and never turns repeated extraction failures into a valid reading', async () => {
    let calls = 0;
    const repaired = await run({ request: async () => ++calls === 1 ? new Response('bad') : reply() });
    expect(calls).toBe(2);
    expect(repaired.incomplete).toBeFalsy();
    for (const bad of [
      () => new Response('not JSON'), () => reply({ ...facts, setup: -1 }),
      () => reply({ ...facts, peer: 'z' }), () => reply({ ...facts, action: 'approve' }),
      () => reply({ ...facts, credentials: 999 }), () => reply({ ...facts, data: true }),
      () => reply({ ...facts, capability: undefined }), () => reply({ ...facts, integration: key }),
      () => reply({ ...facts, fees: '::error::' }), () => reply(facts, 'length'),
    ]) {
      let attempts = 0;
      const result = await run({ request: async () => { attempts++; return bad(); } });
      expect(attempts).toBeLessThanOrEqual(2);
      expect(result.incomplete).toBeTrue();
      expect(result.cache).toBeUndefined();
      expect(result.summary).not.toMatch(/fake-project-secret|::error::|查看原文/);
    }
  });

  test('an unavailable extraction cannot turn a qualifying score into a recommendation', async () => {
    const score = assess(proposal, evidence, null, catalog, undefined, now);
    const ai = await run({ request: async () => new Response('bad') });
    expect(score.advice).toBe('建议收录');
    const output = jobOutputs(advisoryOutcome(score, ai, []));
    expect(output).toContain('advice=核验未完成');
    expect(output).not.toContain('建议收录');
    expect(advisoryOutcome(score, null, []).advice).toBe('建议收录');
    expect(advisoryOutcome(score, { cache: 'v1.valid' }, [])).toMatchObject({ tier: 'review', cache: 'v1.valid' });
  });

  test('avoids off-mode, unsafe and oversized requests and does not retry authorization errors', async () => {
    let calls = 0;
    const request = async () => { calls++; return new Response(key, { status: 401 }); };
    for (const extra of [{ mode: 'off' }, { recheck: false }, { key: '' }]) await run({ ...extra, request });
    for (const extra of [{ sha: 'main' }, { readme: '' }, { readme: 'a'.repeat(24576) },
      { readmePath: '../providers.md' }, { readmePath: 'README.md)(link' }]) {
      expect((await run({ request }, { ...evidence, ...extra })).incomplete).toBeTrue();
    }
    expect(calls).toBe(0);
    const result = await run({ request });
    expect(result.incomplete).toBeTrue();
    expect(result.summary).not.toContain(key);
    expect(calls).toBe(1);
  });
});
