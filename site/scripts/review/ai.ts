import type { Resource } from '../../src/lib/catalog';
import type { Proposal as AdviceProposal } from './advisory';
import type { Evidence } from './evidence';
import type { Metadata } from './metadata';
import { loadSource, type Source } from './source';
import type { EvidenceCache } from './evidence-cache';
import { evaluateFacts, fields, instructions, numbered, validateFacts, type Materials } from './facts';

const model = 'deepseek-flash';
type Proposal = { resource: Resource; pkg: string; repo: string };
type Advice = { summary: string; action?: string; incomplete?: boolean; cache?: string };
type Result = Advice & { credit: boolean };
export type Options = {
  mode?: string; recheck?: boolean; key?: string; cache?: EvidenceCache;
  load?: typeof loadSource; request?: (url: string, options: RequestInit) => Promise<Response>;
};

export function alternatives(resource: Resource, catalog: Resource[]) {
  const terms = resource.kind === 'packages' ? /[a-z0-9]{4,}/g : /[a-z0-9]{4,}|\b(?:rpc|sdk|cli|gui|tui|ssh|web|mcp|api)\b/g;
  const words = (text: string) => new Set(text.toLowerCase().match(terms) ?? []);
  const description = resource.descriptions.en.length ? resource.descriptions.en : resource.descriptions.zh;
  const tokens = words([resource.name, ...description].join(' '));
  return catalog.filter(r => r.kind === resource.kind && r.id !== resource.id)
    .map(r => {
      const hits = [...words(r.name + ' ' + r.descriptions.en.join(' '))].filter(w => tokens.has(w)).length;
      return { r, similarity: hits + (r.categories.includes(resource.categories[0]) ? 3 : 0) };
    })
    .filter(x => x.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity || (a.r.id < b.r.id ? -1 : a.r.id > b.r.id ? 1 : 0)).slice(0, 5)
    .map(({ r }) => ({ id: r.id, name: r.name.slice(0, 100), description: r.descriptions.en.join(' ').slice(0, 300) }));
}

// This conservative filter routes complex submissions to people. Passing it
// cannot establish what a published tarball or its dependencies will do.
function simpleSource(source: Source) {
  if (!source.simpleManifest) return false;
  const code = source.entry.replace(/^\s*import\s+type\s+[^;'"]+from\s+['"]@(?:earendil-works|mariozechner)\/pi-coding-agent['"];?\s*$/gm, '');
  if (/\b(?:Function|constructor|__proto__)\b/.test(code)) return false;
  return !/\b(?:import|from|require|fetch|axios|socket|WebSocket|process|Bun|Deno|globalThis|eval|exec|spawn|bash|shell|writeFile|readFile|token|password|secret|credentials|apiKey|api_key|env|registerTool|registerProvider)\b|https?:\/\/|\\[ux]/i.test(code);
}

function outputText(body: unknown): string | null {
  if (!body || typeof body !== 'object' || !('choices' in body) || 'error' in body
    || !Array.isArray(body.choices) || body.choices.length !== 1) return null;
  const choice = body.choices[0];
  const message = choice?.message;
  if (choice?.finish_reason !== 'stop' || message?.role !== 'assistant' || message.refusal || message.function_call
    || (message.tool_calls != null && (!Array.isArray(message.tool_calls) || message.tool_calls.length))) return null;
  return typeof message.content === 'string' && message.content.trim() ? message.content : null;
}

export function enabled({ mode, recheck }: Options) {
  return mode === 'listed' || mode === 'report' || (mode === 'pilot' && recheck === true);
}

function incomplete(summary: string): Advice {
  return { incomplete: true, summary: '核验未完成 · ' + summary };
}

async function extract(proposal: AdviceProposal, doc: Materials, catalog: Resource[], options: Options,
  version?: string | null, truncated = false): Promise<Advice> {
  const { key, request = fetch, cache } = options;
  if (!key) return incomplete('未配置 DeepSeek 审核密钥。');
  if (!/^[a-z0-9-]{1,39}\/[a-z0-9][\w.-]{0,99}$/i.test(doc.repo) || !/^[a-f0-9]{40}$/.test(doc.sha)
    || !/^(?:[\w-]+\/){0,4}[\w-][\w.-]*$/.test(doc.readmePath) || !doc.readme.join('').trim()) {
    return incomplete('缺少可核实的公开文档。');
  }
  const { name, kind, install, descriptions } = proposal.resource;
  const peer = alternatives(proposal.resource, catalog)[0] ?? null;
  const readme = numbered(doc.readme);
  const input = JSON.stringify(doc.entry
    ? { name, install, descriptions, version, peer, readme, entry: numbered(doc.entry, -1) }
    : { name, kind, install, descriptions, pkg: proposal.pkg, peer, readmePath: doc.readmePath, readme, truncated });
  if (Buffer.byteLength(input) > 24576) return incomplete('材料超过 DeepSeek 审核输入上限 24 KiB。');
  const body = JSON.stringify({
    model, temperature: 0, stream: false, max_tokens: 1500, thinking: { type: 'disabled' },
    response_format: { type: 'json_object' },
    messages: [{ role: 'system', content: instructions }, { role: 'user', content: input }],
  });

  // Bind only immutable extraction inputs. CI, popularity and scoring are evaluated anew.
  const identity = JSON.stringify(['facts-v1', doc.repo, doc.readmePath, doc.readme.length, doc.entryPath,
    doc.entry ? doc.sha : null, options.mode, body]);
  const previous = await cache?.read(identity);
  // Store entry references after the last README line so all persisted locations are nonnegative.
  const offset = doc.readme.length;
  const cached = previous?.length === fields.length && validateFacts(Object.fromEntries(fields.map((field, i) =>
    [field, previous[i] > offset ? offset - previous[i] : previous[i]])), doc);
  let facts = cached || null;
  let failure = '';
  for (let attempt = 0; !facts && attempt < 2; attempt++) {
    try {
      const response = await request('https://api.deepseek.com/chat/completions', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(45000),
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body,
      });
      if (!response.ok) {
        failure = 'DeepSeek 返回 HTTP ' + response.status + '。';
        if (response.status < 500) break;
        continue;
      }
      const raw = outputText(await response.json());
      facts = raw && !raw.includes(key) ? validateFacts(JSON.parse(raw), doc) : null;
      if (!facts) failure = '证据格式或引用行号无效。';
    } catch (error) {
      failure = error instanceof SyntaxError ? 'DeepSeek 返回的 JSON 无法解析。' : 'DeepSeek 请求未完成。';
    }
  }
  if (!facts) return incomplete(failure);
  const { action, summary } = evaluateFacts(facts, doc, peer?.id);
  const lines = fields.map(field => facts[field] < 0 ? offset - facts[field] : facts[field]);
  const record = cache?.seal(identity, lines);
  const header = [
    '### AI 证据提取 · ' + model + (cached ? ' · 复用已验证的行号' : ''),
    peer ? '固定对照项 `' + peer.id + '`' : '未找到同类对照项。',
    doc.entry ? '核对固定发布版本的说明和入口源码。' : '仅核对公开文档' + (truncated ? '节选' : '') + '，不计入正式审核分。',
    summary,
  ];
  return { summary: header.join('\n\n'), action, cache: record };
}

export async function adviseWithAI(proposal: AdviceProposal, evidence: Evidence,
  catalog: Resource[], options: Options): Promise<Advice> {
  if (!enabled(options)) return { summary: '' };
  const { sha, readmePath, readme, truncated } = evidence;
  return extract(proposal, {
    repo: proposal.repo, sha, readmePath, readme: readme.split('\n'), install: proposal.resource.install,
  }, catalog, options, undefined, truncated);
}

export async function reviewWithAI(proposal: Proposal, meta: Metadata, catalog: Resource[],
  options: Options): Promise<Result> {
  if (!enabled(options)) return { credit: false, summary: '' };
  if (!options.key) return { credit: false, ...incomplete('未配置 DeepSeek 审核密钥。') };
  const { repo, pkg, resource } = proposal;
  let source: Source | null;
  try { source = await (options.load ?? loadSource)(repo, pkg, meta); }
  catch { return { credit: false, ...incomplete('读取固定发布提交的源码失败。') }; }
  if (!source || !meta.gitHead) return { credit: false, ...incomplete('无法取得匹配发布提交的完整说明与单文件入口。') };
  const advice = await extract(proposal, {
    repo, sha: meta.gitHead, readmePath: 'README.md', readme: source.readme.split('\n'),
    entryPath: source.entryPath, entry: source.entry.split('\n'), install: resource.install,
  }, catalog, options, meta.version);
  if (advice.incomplete) return { ...advice, credit: false };
  const simple = meta.simpleEntry === source.entryPath && simpleSource(source);
  const credit = options.mode === 'listed' && !advice.action && simple;
  const note = advice.action ? '存在疑点或缺证，未计入审核分。'
    : !simple ? '清单、依赖或入口操作超出单文件静态核验范围，未计入审核分。'
    : credit ? '通过静态核验，仅参与普通收录。' : '试运行通过。仅展示建议，本次不加分。';
  return { ...advice, credit, summary: advice.summary + '\n\n' + note };
}
