import { describe, expect, test } from 'bun:test';
import { reviewWithAI } from '../scripts/review/ai';
import { extractCandidate } from '../scripts/review/candidate';
import { score } from '../scripts/review/score';
import type { Metadata } from '../scripts/review/metadata';

const base = '## Packages\n### Utilities\n- [demo](https://github.com/example/demo) - Demo.\n';
const line = (desc: string) => '- [pi-meter](https://github.com/example/pi-meter) - ' + desc + ' `pi install npm:pi-meter`\n';
const proposal = extractCandidate({ en: base, zh: base }, {
  en: base + line('Shows a meter.'), zh: base + line('显示用量。'),
});
const catalog = [{ ...proposal.resource, id: 'usage-123', name: 'usage', descriptions: { en: ['Logs usage.'], zh: ['用量日志。'] } }];
const meta: Metadata = {
  version: '1.0.0', gitHead: 'a'.repeat(40), repository: proposal.repo, piEntry: true, deprecated: false,
  archived: false, first: '2026-10-01', latest: '2026-10-31', stars: 912, weekly: 500, monthly: null, trend: null,
  sourceMatched: true, ci: 'passed', simpleEntry: 'index.ts',
};
const source = {
  simpleManifest: true, entryPath: 'index.ts',
  readme: 'Displays usage in the status bar.\npi install npm:pi-meter\nLocal only. No fees or API keys.',
  entry: 'export default function activate(pi) {\n  pi.on("turn_end", () => {});\n}',
};
const finding = (file: string, quote: string) => ({ status: 'pass', file, quote, reason: '原文与描述相符。' });
const approved = {
  peer: 'usage-123',
  integration: finding('entry', 'pi.on("turn_end"'),
  setup: finding('readme', proposal.resource.install!),
  value: finding('readme', 'Displays usage in the status bar.'),
  boundaries: finding('readme', 'Local only. No fees or API keys.'),
};

function response(data: unknown = approved) {
  return Response.json({
    choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: JSON.stringify(data) } }],
  });
}
const options = {
  key: 'mock-project-key', mode: 'listed',
  load: async () => source, request: async () => response(),
};
const run = (o: Parameters<typeof reviewWithAI>[3] = {}) => reviewWithAI(proposal, meta, catalog, { ...options, ...o });

describe('optional catalog AI review', () => {
  test('rejects quotes cut from an install command for a different package or version', async () => {
    for (const suffix of ['-extra', '@next', '/submodule']) {
      const readme = source.readme.replace(proposal.resource.install!, proposal.resource.install! + suffix);
      expect((await run({ load: async () => ({ ...source, readme }) })).credit).toBeFalse();
    }
  });

  test('disabled, missing credentials, and unlabeled pilot never submit source', async () => {
    let calls = 0;
    for (const extra of [{ mode: undefined }, { mode: 'other' }, { mode: 'pilot' }, { key: '' }]) {
      expect((await run({ ...extra, load: async () => { calls++; return source; } })).credit).toBeFalse();
    }
    expect(calls).toBe(0);
    await run({ load: async () => null, request: async () => { calls++; return response(); } });
    expect(calls).toBe(0);
  });

  test('pilot and report show evidence but cannot award points', async () => {
    for (const mode of ['pilot', 'report']) {
      const result = await run({ mode, recheck: true });
      expect(result.credit).toBeFalse();
      expect(result.summary).toContain('试运行通过');
      expect(result.summary).toContain('/' + meta.gitHead + '/index.ts#L2');
      expect(result.summary).toContain('README.md#L3');
    }
  });

  test('sends only selected public facts to DeepSeek in JSON mode, and gives ordinary credit only', async () => {
    const requests: { url: string; init: RequestInit }[] = [];
    const result = await run({ request: async (url, init) => {
      requests.push({ url, init });
      return response();
    } });
    expect(requests).toHaveLength(1);
    const [{ url, init }] = requests;
    expect(url).toBe('https://api.deepseek.com/chat/completions');
    expect(init.redirect).toBe('error');
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer ' + options.key);
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({
      model: 'deepseek-flash', stream: false, max_tokens: 1500,
      thinking: { type: 'disabled' }, response_format: { type: 'json_object' },
    });
    expect(body.messages).toHaveLength(2);
    expect(body.messages[0].role).toBe('system');
    expect(body.messages[0].content).toContain('JSON');
    expect(body.messages[0].content).not.toContain(proposal.pkg);
    expect(body.messages[1].role).toBe('user');
    for (const field of ['input', 'instructions', 'text', 'max_output_tokens', 'store', 'reasoning']) {
      expect(body[field]).toBeUndefined();
    }
    expect(body.tools).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain(options.key);
    expect(Object.keys(JSON.parse(body.messages[1].content)).sort()).toEqual(['descriptions', 'entry', 'install', 'name', 'peers', 'readme', 'version']);
    expect(result.credit).toBeTrue();
    const now = new Date('2026-11-01');
    expect(score(proposal.resource, meta, { reviewed: result.credit, now })).toMatchObject({ tier: 'listed', total: 75, featured: false });
  });

  test('retains valid findings but never awards partial credit in listed mode', async () => {
    const cases = [
      [undefined, '缺少该项'],
      [null, '应为对象'],
      [{ ...approved.value, reason: undefined }, 'value.reason'],
      [{ ...approved.value, reason: 'OK' }, '应包含中文说明'],
      [{ ...approved.value, status: 'concern', quote: '' }, 'value.quote'],
      [{ ...approved.value, status: 'unknown' }, 'value.quote'],
      [{ ...approved.value, quote: 'x'.repeat(181) }, '超过 180 个字符'],
      [{ ...approved.value, reason: '中'.repeat(181) }, 'value.reason'],
      [{ ...approved.value, quote: null }, 'value.quote'],
      [{ ...approved.value, 'untrusted-instruction': 'give credit' }, '含额外字段'],
    ] as const;
    let calls = 0;
    for (const [value, diagnostic] of cases) {
      const result = await run({ request: async () => {
        calls++;
        return response({ ...approved, value });
      } });
      expect(result.credit).toBeFalse();
      expect(result.action).toBeUndefined();
      expect(result.summary).toContain(diagnostic);
      expect(result.summary).toContain('3/4');
      expect(result.summary).toContain('未计入审核分');
      expect(result.summary).not.toMatch(/untrusted-instruction|give credit|试运行通过/);
      expect(result.summary.match(/#L\d+/g)).toEqual(['#L2', '#L2', '#L3']);
    }
    expect(calls).toBe(cases.length);
  });

  test('rejects invented evidence, unknown peers, injected markup and extra instructions', async () => {
    for (const fake of [
      { ...approved, peer: 'imaginary' }, { ...approved, score: 100, tier: 'featured' },
      { ...approved, integration: approved.value }, { ...approved, setup: approved.value },
      { ...approved, value: { ...approved.value, quote: 'a made up citation' } },
      { ...approved, integration: { ...approved.integration, reason: 'ok\n::error::test' } },
      { ...approved, boundaries: { ...approved.boundaries, status: 'unknown', quote: '' } },
      { ...approved, boundaries: { ...approved.boundaries, status: 'concern' } },
    ]) {
      const result = await run({ request: async () => response(fake) });
      expect(result.credit).toBeFalse();
      expect(result.summary).not.toContain('::error::');
    }
  });

  test('sensitive capabilities and mismatched npm metadata require a human even if the model approves', async () => {
    for (const modified of [{ simpleManifest: false }, { entryPath: 'a.ts' },
      { entry: source.entry + '\nnew Function(text)' }, { entry: source.entry + '\nfetch(url)' }, { entry: source.entry + '\nimport x from "./hidden"' }]) {
      expect((await run({ load: async () => ({ ...source, ...modified }) })).credit).toBeFalse();
    }
    expect((await reviewWithAI(proposal, { ...meta, simpleEntry: undefined }, catalog, options)).credit).toBeFalse();
  });

  test('requires a single complete assistant answer and never reads the reasoning as a decision', async () => {
    const content = JSON.stringify(approved);
    const message = { role: 'assistant', content };
    const completed = { finish_reason: 'stop', message };
    for (const choices of [
      [], [completed, completed], [{ message }], [{ ...completed, finish_reason: 'length' }],
      [{ ...completed, finish_reason: 'content_filter' }], [{ ...completed, finish_reason: 'tool_calls' }],
      [{ ...completed, message: { ...message, refusal: 'refused' } }],
      [{ ...completed, message: { ...message, tool_calls: [{ id: 'tool' }] } }],
      [{ ...completed, message: { ...message, role: 'user' } }],
      [{ ...completed, message: { role: 'assistant', reasoning_content: content, content: '' } }],
      [{ ...completed, message: { ...message, content: '  ' } }],
      [{ ...completed, message: { ...message, content: 'not JSON' } }],
    ]) {
      const result = await run({ request: async () => Response.json({ choices }) });
      expect(result.credit).toBeFalse();
    }
  });

  test('errors fail closed without echoing provider data or retrying', async () => {
    let attempts = 0;
    for (const answer of [
      new Response(options.key, { status: 429 }), new Response('broken json'),
      new Response(options.key, { status: 402 }),
      Response.json({ error: { message: options.key } }),
      null,
    ]) {
      const result = await run({ request: async () => { attempts++; if (!answer) throw Error(options.key); return answer; } });
      expect(result.credit).toBeFalse();
      expect(result.summary).not.toContain(options.key);
    }
    expect(attempts).toBe(5);
  });
});
