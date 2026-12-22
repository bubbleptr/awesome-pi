import { describe, expect, test } from 'bun:test';
import { adviseWithAI, alternatives, type Options } from '../scripts/review/ai';
import type { Evidence } from '../scripts/review/evidence';
import type { Resource } from '../src/lib/catalog';

const resource: Resource = {
  id: 'desk', name: 'Desk', url: 'https://github.com/example/desk', install: null,
  kind: 'clients', categories: ['clients-sdks'], searchText: '',
  descriptions: { en: ['Desktop RPC client.'], zh: ['桌面 RPC 客户端。'] },
};
const proposal = { resource, repo: 'example/desk', pkg: null };
const catalog = [
  { ...resource, id: 'logs', name: 'Logs', descriptions: { en: ['View logs.'], zh: [] } },
  { ...resource, id: 'rpc', name: 'Remote', descriptions: { en: ['RPC client.'], zh: [] } },
];
const finding = (quote: string, reason: string, status = 'pass') => ({ status, file: 'readme', quote, reason });
const answer = {
  peer: 'rpc',
  integration: finding('Starts pi --mode rpc', '调用已安装的 Pi，以 RPC 模式启动。'),
  value: finding('Compare local sessions side by side.', '增加本地会话并排对比。'),
  setup: finding('Download the Linux binary.', '从发布页下载 Linux 程序。'),
  boundaries: finding('Local only, no network.', '会话保留在本地。'),
};
const evidence: Evidence = {
  sha: 'b'.repeat(40), readmePath: 'app/docs/providers.md', truncated: true,
  readme: ('x'.repeat(91) + '\r\n').repeat(136) + [
    answer.integration.quote, answer.value.quote, answer.setup.quote, answer.boundaries.quote,
    'Sends files to a cloud service.',
  ].join('\n'),
  archived: false, license: 'MIT', ci: 'passed', stars: 900, created: null, pushed: null,
};
const key = 'fake-project-secret';
function reply(data: unknown = answer, finish = 'stop') {
  return Response.json({ choices: [{ finish_reason: finish, message: { role: 'assistant', content: JSON.stringify(data) } }] });
}
const options = { key, mode: 'listed', request: async () => reply() };
const run = (overrides: Options, docs = evidence) => adviseWithAI(proposal, docs, catalog, { ...options, ...overrides });
async function runOnce(response: Response | null) {
  let calls = 0;
  const result = await run({ request: async () => { calls++; if (!response) throw Error(key); return response; } });
  expect(calls).toBe(1);
  return result;
}

describe('read-only AI advice', () => {
  test('uses same-kind alternatives and a pinned long document for a standalone client, without credit', async () => {
    const peers = alternatives(resource, [resource, { ...resource, id: 'plugin', kind: 'packages' }, ...catalog]);
    expect(peers.map(p => p.id)).toEqual(['rpc', 'logs']);
    const requests: { url: string; init: RequestInit }[] = [];
    const result = await run({ request: async (url, init) => { requests.push({ url, init }); return reply(); } });
    expect(Object.keys(result).sort()).toEqual(['concern', 'summary']);
    expect(result.concern).toBeFalse();
    expect(result.summary).toContain('节选');
    expect(result.summary).toContain('https://github.com/example/desk/blob/' + evidence.sha + '/app/docs/providers.md#L137');
    for (const item of [answer.integration, answer.setup, answer.value, answer.boundaries]) {
      expect(result.summary).toContain(item.quote);
      expect(result.summary).toContain(item.reason);
    }
    expect(requests).toHaveLength(1);
    const [{ url, init }] = requests;
    expect(url).toBe('https://api.deepseek.com/chat/completions');
    expect(init.redirect).toBe('error');
    expect(String(init.body)).not.toContain(key);
    const body = JSON.parse(String(init.body));
    expect(body.max_tokens).toBe(1500);
    expect(JSON.parse(body.messages[1].content)).toEqual({
      name: 'Desk', kind: 'clients', install: null, pkg: null, descriptions: resource.descriptions, peers,
      readmePath: evidence.readmePath, readme: evidence.readme, truncated: true,
    });
  });

  test('flags cloud risks, accepts nonstandard installs, and keeps missing comparisons explicit', async () => {
    const risk = finding('Sends files to a cloud service.', '文件发往云端，请说明保留期限。', 'concern');
    const result = await adviseWithAI({
      ...proposal, pkg: 'desk-cli', resource: { ...resource, kind: 'packages', install: 'npm install -g desk-cli' },
    }, { ...evidence, readmePath: 'README.md', truncated: false }, [], {
      ...options, mode: 'pilot', recheck: true, request: async () => reply({
        ...answer, boundaries: risk, value: finding('', '缺少可对照条目。', 'unknown'), peer: null,
      }),
    });
    expect(result.concern).toBeTrue();
    expect(result.action).toBe('补充权限和数据处理说明');
    expect(result.summary).toContain('功能增量 · 缺证据');
    expect(result.summary).toContain(risk.reason);
    expect(result.summary).toContain('README.md#L141');
  });

  test('does not spend without the right mode, label, key, safe document or input budget', async () => {
    let calls = 0;
    const request = async () => { calls++; return reply(); };
    for (const extra of [{ mode: 'off' }, { mode: 'pilot' }, { key: '' }]) await run({ ...extra, request });
    for (const extra of [{ sha: 'main' }, { readme: '' }, { readme: 'a'.repeat(24576) },
      { readmePath: '../providers.md' }, { readmePath: 'README.md)(link' }]) {
      expect((await run({ request }, { ...evidence, ...extra })).summary).toBeTruthy();
    }
    expect(calls).toBe(0);
  });

  test.each([
    ['value.file', { ...answer.value, file: 'entry', status: 'concern' }],
    ['value.quote', finding('invented citation', '虚构理由。', 'concern')],
    ['value.quote', finding(answer.value.quote + '\n' + answer.setup.quote, answer.value.reason)],
    ['value.reason', finding(answer.value.quote, 'Unverified difference.')],
    ['value.status', { ...answer.value, status: 'approve' }],
    ['value', undefined],
  ] as const)('discards only the finding with invalid or missing %s', async (path, value) => {
    const result = await runOnce(reply({ ...answer, value }));
    expect(result.concern).toBeFalse();
    expect(result.action).toBeUndefined();
    expect(result.summary).toContain(path);
    expect(result.summary).toContain('3/4');
    expect(result.summary).not.toMatch(/invented citation|虚构理由|Unverified difference/);
    expect(result.summary).not.toContain(answer.value.reason);
    expect(result.summary).not.toContain(answer.value.quote);
    expect(result.summary.match(/#L\d+/g)).toEqual(['#L137', '#L139', '#L140']);
    for (const item of [answer.integration, answer.setup, answer.boundaries]) {
      expect(result.summary).toContain(item.reason);
      expect(result.summary).toContain(item.quote);
    }
  });

  test('keeps a cited concern ahead of unknown and invalid findings, without echoing bad fields', async () => {
    const risk = finding('Sends files to a cloud service.', '需说明文件保留期限。', 'concern');
    const result = await runOnce(reply({
      ...answer, integration: finding('', '请补充接入示例。', 'unknown'),
      value: finding('invented citation', '虚构理由。', 'concern'),
      setup: finding(answer.setup.quote, '恶意文本\n::error::bad', 'concern'), boundaries: risk,
    }));
    expect(result.summary).toContain('value.quote');
    expect(result.summary).toContain('setup.reason');
    expect(result.summary).toContain('2/4');
    expect(result.summary).not.toMatch(/invented citation|虚构理由|恶意文本|::error::/);
    expect(result.summary).not.toContain(answer.setup.quote);
    expect(result.summary).toContain('请补充接入示例。');
    expect(result.summary).toContain(risk.reason);
    expect(result.summary).toContain(risk.quote);
    expect(result.summary.match(/#L\d+/g)).toEqual(['#L141']);
    expect(result.concern).toBeTrue();
    expect(result.action).toBe('补充权限和数据处理说明');
  });

  test('does not present an entirely invalid response as a successful reading', async () => {
    const result = await runOnce(reply({ peer: answer.peer }));
    expect(result.summary).toContain('0/4');
    expect(result.summary).not.toMatch(/### AI 阅读建议|查看原文/);
    expect(result.action).toBeUndefined();
  });

  test('rejects the entire answer for global errors without reflecting provider data or keys', async () => {
    const rejected = [
      reply({ ...answer, peer: 'other' }), reply({ ...answer, credit: true }),
      reply({ ...answer, setup: finding(answer.setup.quote, '密钥为' + key) }),
      reply(answer, 'length'), new Response(key, { status: 429 }), new Response('not JSON'), null,
    ];
    for (const response of rejected) {
      const result = await runOnce(response);
      expect(result.concern).toBeFalse();
      expect(result.action).toBeUndefined();
      expect(result.summary).toBeTruthy();
      expect(result.summary).not.toContain(answer.integration.reason);
      expect(result.summary).not.toContain(answer.integration.quote);
      expect(result.summary).not.toMatch(/查看原文|fake-project-secret|::error::|转人工/);
      if (response?.status === 429) expect(result.summary).toContain('HTTP 429');
    }
  });
});
