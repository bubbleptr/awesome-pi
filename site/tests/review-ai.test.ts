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
    status: 'completed',
    output: [{ type: 'reasoning' }, { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: JSON.stringify(data) }] }],
  });
}
const options = {
  key: 'mock-project-key', mode: 'listed',
  load: async () => source, request: async () => response(),
};
const run = (o: Parameters<typeof reviewWithAI>[3] = {}) => reviewWithAI(proposal, meta, catalog, { ...options, ...o });

describe('optional catalog AI review', () => {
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

  test('sends only selected public facts with a strict schema, and gives ordinary credit only', async () => {
    const requests: { url: string; init: RequestInit }[] = [];
    const result = await run({ request: async (url, init) => {
      requests.push({ url, init });
      return response();
    } });
    expect(requests).toHaveLength(1);
    const [{ url, init }] = requests;
    expect(url).toBe('https://api.openai.com/v1/responses');
    expect(init.redirect).toBe('error');
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer ' + options.key);
    const body = JSON.parse(String(init.body));
    expect(body.store).toBeFalse();
    expect(body.text.format).toMatchObject({ type: 'json_schema', strict: true });
    expect(body.max_output_tokens).toBe(1500);
    expect(body.tools).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain(options.key);
    expect(Object.keys(JSON.parse(body.input)).sort()).toEqual(['descriptions', 'entry', 'install', 'name', 'peers', 'readme', 'version']);
    expect(result.credit).toBeTrue();
    const now = new Date('2026-11-01');
    expect(score(proposal.resource, meta, { reviewed: result.credit, now })).toMatchObject({ tier: 'listed', total: 75, featured: false });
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

  test('errors, refusals and cut-off responses fail closed without echoing provider data or retrying', async () => {
    let attempts = 0;
    for (const answer of [
      new Response(options.key, { status: 429 }), new Response('broken json'),
      Response.json({ status: 'incomplete' }),
      Response.json({ status: 'completed', output: [{ type: 'message', role: 'assistant', content: [{ type: 'refusal' }] }] }),
      null,
    ]) {
      const result = await run({ request: async () => { attempts++; if (!answer) throw Error(options.key); return answer; } });
      expect(result.credit).toBeFalse();
      expect(result.summary).not.toContain(options.key);
    }
    expect(attempts).toBe(5);
  });
});
