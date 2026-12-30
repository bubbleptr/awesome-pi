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
const facts = {
  integration: -2, capability: 1, setup: 2, permissions: 3,
  data: 0, recipient: 0, credentials: 3, fees: 3, highAccess: 0,
  retention: 0, deletion: 0, conflict: 0, sensitive: 0,
};

function response(data: unknown = facts) {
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
  test('checks the entire install command on the cited line, including package and version', async () => {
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
      model: 'deepseek-flash', stream: false, temperature: 0,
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
    const input = JSON.parse(body.messages[1].content);
    expect(Object.keys(input).sort()).toEqual(['descriptions', 'entry', 'install', 'name', 'peer', 'readme', 'version']);
    expect(input.peer.id).toBe(catalog[0].id);
    expect(input.entry).toMatch(/-2[^\n]*pi\.on/);
    expect(input.readme).toMatch(/2[^\n]*pi install npm:pi-meter/);
    expect(result.credit).toBeTrue();
    const now = new Date('2026-11-01');
    expect(score(proposal.resource, meta, { reviewed: result.credit, now })).toMatchObject({ tier: 'listed', total: 75, featured: false });
  });

  test('missing evidence stays missing without another model call or partial credit', async () => {
    for (const field of ['integration', 'capability', 'setup', 'permissions']) {
      let calls = 0;
      const result = await run({ request: async () => {
        calls++;
        return response({ ...facts, [field]: 0 });
      } });
      expect(calls).toBe(1);
      expect(result.incomplete).not.toBeTrue();
      expect(result.credit).toBeFalse();
    }
    expect((await reviewWithAI(proposal, meta, [], options)).credit).toBeFalse();
  });

  test('does not credit evidence from the wrong source or reported risks', async () => {
    for (const extra of [{ integration: 1 }, { setup: -2 }, { setup: 1 }, { sensitive: -2 }, { conflict: 1 }]) {
      const result = await run({ request: async () => response({ ...facts, ...extra }) });
      expect(result.credit).toBeFalse();
    }
  });

  test('a declaration, install-only capability or undeclared paid access cannot establish formal credit', async () => {
    for (const extra of [{ integration: -1 }, { capability: 2 }]) {
      expect((await run({ request: async () => response({ ...facts, ...extra }) })).credit).toBeFalse();
    }
    const readme = source.readme.replace('Local only. No fees or API keys.', 'Network access. A paid API key is required.');
    expect((await run({ load: async () => ({ ...source, readme }) })).credit).toBeFalse();
  });

  test('reuses signed source locations but reruns the manifest gate on every attempt', async () => {
    let calls = 0;
    const records = new Map<string, number[]>();
    const cache = {
      read: async (input: string) => records.get(input) ?? null,
      seal(input: string, lines: number[]) { records.set(input, lines); return 'v1.valid'; },
    };
    const request = async () => { calls++; return response(); };
    expect((await run({ cache, request })).credit).toBeTrue();
    expect((await run({ cache, request, load: async () => ({ ...source, simpleManifest: false }) })).credit).toBeFalse();
    expect(calls).toBe(1);
    const changed = { ...meta, gitHead: 'd'.repeat(40) };
    await reviewWithAI(proposal, changed, catalog, { ...options, cache, request });
    expect(calls).toBe(2);
  });

  test('rejects forged line references and model decisions even after a retry', async () => {
    for (const extra of [
      { capability: undefined }, { capability: null }, { capability: '1' }, { capability: 1.5 },
      { capability: 4 }, { capability: -4 }, { peer: 'imaginary' }, { score: 100, tier: 'featured' },
      { integration: { status: 'pass', reason: 'ok\n::error::test' } },
      { permissions: options.key },
    ]) {
      let calls = 0;
      const result = await run({ request: async () => {
        calls++;
        return response({ ...facts, ...extra });
      } });
      expect(calls).toBe(2);
      expect(result.incomplete).toBeTrue();
      expect(result.credit).toBeFalse();
      expect(result.cache).toBeUndefined();
      expect(result.summary).not.toMatch(/imaginary|featured|::error::|mock-project-key/);
    }
  });

  test('can recover from one malformed response using the same source and comparison', async () => {
    const bodies: string[] = [];
    const result = await run({ request: async (_url, init) => {
      bodies.push(String(init.body));
      return bodies.length === 1 ? new Response('broken json') : response();
    } });
    expect(bodies).toHaveLength(2);
    expect(bodies[1]).toEqual(bodies[0]);
    expect(result.incomplete).not.toBeTrue();
    expect(result.credit).toBeTrue();
  });

  test('sensitive capabilities and mismatched npm metadata still require a human with complete evidence', async () => {
    for (const modified of [{ simpleManifest: false }, { entryPath: 'a.ts' },
      { entry: source.entry + '\nnew Function(text)' }, { entry: source.entry + '\nfetch(url)' }, { entry: source.entry + '\nimport x from "./hidden"' }]) {
      expect((await run({ load: async () => ({ ...source, ...modified }) })).credit).toBeFalse();
    }
    expect((await reviewWithAI(proposal, { ...meta, simpleEntry: undefined }, catalog, options)).credit).toBeFalse();
  });

  test('requires a single complete assistant answer and never reads the reasoning as a decision', async () => {
    const content = JSON.stringify(facts);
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
      expect(result.incomplete).toBeTrue();
    }
  });

  test('does not retry client errors or echo provider diagnostics', async () => {
    for (const status of [401, 402, 429]) {
      let attempts = 0;
      const result = await run({ request: async () => {
        attempts++;
        return new Response(options.key, { status });
      } });
      expect(attempts).toBe(1);
      expect(result.incomplete).toBeTrue();
      expect(result.credit).toBeFalse();
      expect(result.summary).not.toContain(options.key);
    }
  });

  test('fails closed without leaking secrets on malformed responses and network errors', async () => {
    for (const request of [
      async () => new Response('broken json'),
      async () => Response.json({ error: { message: options.key } }),
      async () => { throw Error(options.key); },
    ]) {
      const result = await run({ request });
      expect(result.incomplete).toBeTrue();
      expect(result.credit).toBeFalse();
      expect(result.summary).not.toContain(options.key);
    }
  });
});
