import type { Resource } from '../../src/lib/catalog';
import { githubRepo, npmPackage } from '../../src/lib/stats';
import { collectEvidence, type Evidence } from './evidence';
import { collectMetadata, type Metadata } from './metadata';

export type Proposal = { resource: Resource; repo: string; pkg: string | null };
export type Advice = '建议收录' | '建议补证' | '暂缓收录';

export async function inspect({ pkg, repo }: Proposal, known?: Metadata) {
  const meta = known ?? (pkg ? await collectMetadata(pkg, repo) : null);
  const pinned = meta?.repository?.toLowerCase() === repo.toLowerCase() ? meta.gitHead : null;
  return { meta, evidence: await collectEvidence(repo, pinned) };
}

// Match the complete unversioned command in its original line, even when
// the model's quotation omits a suffix such as "-extra" or "@next".
export function hasInstall(line: string, command: string) {
  const index = line.indexOf(command);
  return index >= 0 && (index === 0 || !/[\w.-]/.test(line[index - 1])) &&
    !/[\w./@-]/.test(line[index + command.length] ?? '');
}

// A ranking of public evidence, never an approval. Claims from the submission
// can flag limitations but cannot earn points. Popularity is displayed separately.
export function assess({ resource, repo, pkg }: Proposal, evidence: Evidence | null,
  meta: Metadata | null, catalog: Resource[], next?: string, now = new Date()) {
  const duplicate = catalog.find(item =>
    item.name.toLowerCase() === resource.name.toLowerCase() ||
    (!!pkg && npmPackage(item.install)?.toLowerCase() === pkg.toLowerCase()) ||
    githubRepo(item.url)?.toLowerCase() === repo.toLowerCase());
  const readme = evidence?.readme ?? '';
  const claims = resource.descriptions.en.join(' ') + ' ' + resource.descriptions.zh.join(' ');
  const service = !pkg && /cloud service|hosted (?:service|cloud)|device (?:authorization|token)|云服务/i.test(readme);
  const kind = pkg ? 'npm 扩展' : resource.kind === 'clients' ? '客户端与 SDK' :
    service ? '云服务' : resource.kind === 'themes' ? '主题' : '独立工具与集成';
  const valid = !!meta?.version && /^\d+\.\d+\.\d+$/.test(meta.version) && meta.deprecated === false;
  const matched = !!meta?.sourceMatched && !!meta.gitHead && meta.repository?.toLowerCase() === repo.toLowerCase();
  const checks = [meta?.ci, !pkg || evidence?.sha === meta?.gitHead ? evidence?.ci : null];
  const ci = checks.includes('failed') ? 'failed' : checks.includes('passed') ? 'passed' : 'unknown';
  const lines = readme.split('\n');
  const cite = (part: RegExp) => lines.findIndex(line => part.test(line)) + 1;
  const direct = cite(/\bpi (?:install |--mode rpc)|@(?:earendil-works|mariozechner)\/pi-coding-agent|\bpi\b.{0,45}\b(?:extension|skill|rpc)\b|\bpinned pi [`v]*\d+\./i);
  const mentioned = direct || cite(/\bpi\b/i);
  const adapter = /(?:requires?|needs?|depends on).{0,30}adapter|需适配器/i.test(claims + '\n' + readme);
  const install = pkg ? 'pi install npm:' + pkg : '';
  const command = pkg ? lines.findIndex(line => hasInstall(line, install)) + 1 :
    cite(/\b(?:pip install |npm (?:i|install) |pi --mode rpc|pi install git:|brew install |curl -|git clone )/i);
  const setup = command || (!pkg ? cite(/\b(?:how to install|install the|binary installed|download the|installers ship)\b|安装步骤/i) : 0);
  const controls = cite(/\b(?:opt[ -]out|revoke|data retention|no network|local only|read.only access|no telemetry)\b|撤销授权|仅本地|禁止联网/i);
  const boundaries = controls || cite(/\b(?:permissions?|credentials?|authorization|telemetry|privacy|network|writes?|stores?|daemon|access to)\b|权限|隐私|联网|凭据|写入/i);
  const integrated = !adapter && (pkg ? matched && meta?.piEntry : direct > 0);
  const latest = Date.parse((meta ? meta.latest : evidence?.pushed) ?? '');
  const start = Date.parse((meta ? meta.first : evidence?.created) ?? '');
  const age = (now.getTime() - latest) / 86400000;
  const recent = age >= 0 && age <= 90;
  const maintained = age >= 0 && latest - start >= 14 * 86400000;
  const origin = pkg ? matched : !!evidence?.license;
  const parts = [
    ['Pi 接入', integrated ? (matched ? 30 : 20) : mentioned || meta?.piEntry ? 10 : 0, 30,
      adapter ? '效果取决于适配器，需验证' : matched && meta?.piEntry ? '发布清单与源码对应，含 Pi 入口' :
        direct ? '上游说明列出 Pi 接入' : mentioned || meta?.piEntry ? '仅有接入线索' : '未找到接入证据', mentioned],
    ['安装或启动', ((pkg ? valid : !!setup) ? 10 : 0) + (command ? 10 : 0), 20,
      (pkg ? (valid ? '有稳定版本，' : '未确认稳定版本，') : '') + (setup ? '有安装或启动说明' : '缺少对应说明'), setup],
    ['来源与检查', (origin ? 10 : 0) + (ci === 'passed' ? 10 : 0), 20,
      (pkg ? matched ? '发布来源一致' : '未核实发布来源' : origin ? '有许可标识' : '未确认许可') + '，提交 CI ' + ci, 0],
    ['维护记录', (recent ? 10 : 0) + (maintained ? 10 : 0), 20,
      (recent ? '近 90 天有更新' : '未确认近期更新') + (maintained ? '，时间跨度至少 14 天' : '，长期维护记录不足'), 0],
    ['使用边界', controls ? 10 : boundaries ? 5 : 0, 10, controls ? '文档有具体控制说明' :
      boundaries ? '文档提到权限、数据或运行环境' : '未找到使用边界说明', boundaries],
  ] as const;
  const total = parts.reduce((n, row) => n + row[1], 0);
  const doc = evidence && readme ? 'https://github.com/' + repo + '/blob/' + evidence.sha + '/' + evidence.readmePath : '';
  const table = ['| 资料项 | 分数 | 依据 |', '|---|---:|---|', ...parts.map(([name, value, max, note, line]) =>
    '| ' + name + ' | ' + value + '/' + max + ' | ' + (line ? '[' + note + '](' + doc + '#L' + line + ')' : note) + ' |')].join('\n');

  function result(advice: Advice, action: string) {
    return { advice, action, kind, total, table, duplicate: !!duplicate };
  }
  if (duplicate) return result('暂缓收录', '核对同名项目或同仓库重复收录');
  if (meta?.deprecated || evidence?.archived || meta?.archived) return result('暂缓收录', '替换已弃用或归档的来源');
  if (meta?.sourceMatched === false || (meta?.repository && meta.repository.toLowerCase() !== repo.toLowerCase())) {
    return result('暂缓收录', '修正发布包与源码不一致');
  }
  if (ci === 'failed') return result('暂缓收录', '核查上游失败的检查');
  if (!evidence) return result('建议补证', '重试公开仓库取证');
  if (adapter) return result('建议补证', '提供 Pi 适配器实测');
  if (pkg && (!matched || !valid)) return result('建议补证', '提供稳定版本和对应源码');
  if (!integrated) return result('建议补证', '提供可复现的 Pi 接入示例');
  if (service && !/data retention|delete (?:your |the )?(?:data|memories)|数据保留|删除数据/i.test(readme)) {
    return result('建议补证', '说明数据外发和删除方式');
  }
  if (!setup) return result('建议补证', '补充可复现的安装步骤');
  if (next) return result('建议补证', next);
  if (total < 65) return result('建议补证', '补全低分项的上游证据');
  return result('建议收录', pkg ? '按扩展收录' : resource.kind === 'clients' ? '按客户端收录' : '按项目类型收录');
}
