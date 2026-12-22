import { createCatalog, parseReadme, type Resource } from '../../src/lib/catalog';
import { npmPackage } from '../../src/lib/stats';
import { catalog, dates, git, paths } from './inputs';

type Discovery = { resource: Resource; repo: string; pkg: string | null; stale: boolean; issues: string[] };
export class DiscoveryError extends Error {
  // Only pass literal diagnostics here. Both values are shown on GitHub.
  constructor(message: string, readonly action = '检查投稿格式和差异') { super(message); }
}
const sha = /^[a-f0-9]{40}$/;

function blob(commit: string, path: string) {
  const ref = commit + ':' + path;
  const bytes = Number(git('cat-file', '-s', ref));
  if (!Number.isSafeInteger(bytes) || bytes > (path === catalog ? 1024 : 256) * 1024) {
    throw new DiscoveryError('文件超出审查大小限制，请拆分改动后重新提交。');
  }
  const body = git('cat-file', 'blob', ref);
  if (Buffer.byteLength(body) !== bytes || /[\0\uFFFD]/.test(body)) {
    throw new DiscoveryError('请使用有效的 UTF-8 文本文件，移除二进制内容。');
  }
  return body;
}

function inserted(before: string, after: string) {
  const original = before.split('\n').filter(line => line.trim());
  const proposed = after.split('\n').filter(line => line.trim());
  const index = proposed.findIndex((line, i) => line !== original[i]);
  const [line] = proposed.splice(index, 1);
  if (index < 0 || original.length !== proposed.length || original.some((value, i) => value !== proposed[i])) {
    throw new DiscoveryError('每份 README 只新增同一条资源，请拆分其他新增或既有条目的修改。', '拆分多个条目或其他改动');
  }
  if (Buffer.byteLength(line) > 2048 || /[\p{C}\p{Default_Ignorable_Code_Point}<>]|!\[|\]\((?!https:\/\/)/u.test(line)) {
    throw new DiscoveryError('请将条目缩短到 2 KiB 以内，移除隐藏字符、HTML、图片和非 HTTPS 链接。');
  }
  const match = /^[-*+] +(?:🔥 +)?\[([^\]]+)\]\(([^)]+)\) +/.exec(line);
  if (!match || /[|`\[\\]/.test(match[1])) throw new DiscoveryError('请使用单行列表格式「- [名称](GitHub 仓库链接) - 简介」。');
  return { line, name: match[1], url: match[2] };
}

function repository(url: string, bilingual: boolean) {
  const repo = /^https:\/\/github\.com\/([a-z0-9-]{1,39}\/[a-z0-9][\w.-]{0,99})(?:\/(?:tree|blob)(?:\/[\w.-]+)+)?\/?$/i.exec(url)?.[1];
  if (!repo && new URL(url).hostname !== 'github.com') {
    // Never use a contributor-provided arbitrary host as a fetch target.
    if (!bilingual) throw new DiscoveryError('外部资料缺少双语条目。请补齐另一份 README 并附原文来源。', '补齐双语条目和资料来源');
    throw new DiscoveryError('外部文章或网站无法按软件包评分。请注明来源、发布日期和可核对的 Pi 使用示例。', '补充外部资料的来源和实例');
  }
  if (!repo || /^-|-$|--/.test(repo.split('/')[0]) || /(?:\.git|\.)$/i.test(repo) || /\/\.{1,2}(?:\/|$)/.test(url)) {
    throw new DiscoveryError('请将首个链接指向有效的 GitHub 仓库或该仓库的具体子目录。');
  }
  return repo;
}

// Advisory only. The common ancestor identifies the original submission even if
// main has advanced. Automatic approval always requires the separate strict path.
export function discover(base: string, head: string): Discovery {
  try {
    if (!sha.test(base) || !sha.test(head) || git('rev-parse', 'HEAD').trim() !== base || git('cat-file', '-t', head).trim() !== 'commit') {
      throw new DiscoveryError('请检出受信任的基线，并提供完整的基线和投稿提交编号。');
    }
    const ancestor = git('merge-base', '--all', base, head).trim();
    if (!sha.test(ancestor)) throw new DiscoveryError('无法确定唯一的共同祖先，请同步主分支后重试。');
    const stale = ancestor !== base;
    const issues: string[] = stale ? ['请同步最新主分支，保留其他收录记录后重新生成日期和快照。'] : [];
    const changes = git('diff', '--no-ext-diff', '--no-textconv', '--no-renames', '--ignore-submodules=none',
      '--raw', '-z', ancestor, head, '--').split('\0');
    const files = new Map<string, string>();
    for (let i = 0; i < changes.length - 1; i += 2) {
      const path = changes[i + 1];
      if (!paths.includes(path) || !/^:100644 100644 [a-f0-9]+ [a-f0-9]+ M$/.test(changes[i])) {
        throw new DiscoveryError('请单独提交双语 README 和目录生成文件，移除其他文件、符号链接或权限变更。', '拆分目录之外的改动');
      }
      files.set(path, blob(head, path));
    }
    const zh = files.get('README.md');
    let en = files.get('README.en.md');
    if (zh === undefined && en === undefined) throw new DiscoveryError('请先在 README 中新增一条 GitHub 项目。');
    const entries = paths.slice(0, 2).filter(path => files.has(path)).map(path => {
      const before = blob(ancestor, path);
      return { ...inserted(before, files.get(path)!), before };
    });
    const first = entries[0];
    const repo = repository(first.url, !!en && !!zh);
    const other = entries[1];
    if (other && en && (first.name !== other.name || first.url !== other.url)) {
      // Normalize only a link to translated docs in the same repository, never
      // different identities or arbitrary paths, and only in the advisory copy.
      const translated = /\/blob\/[\w.-]+\/README(?:\.[\w-]+)?\.md$/i;
      if (first.name !== other.name || repository(other.url, true) !== repo ||
        ![first.url, other.url].every(url => url === 'https://github.com/' + repo || translated.test(url))) {
        throw new DiscoveryError('请统一中英文条目的名称和完整仓库链接。', '统一双语名称和链接');
      }
      en = en.replace(other.line, () => other.line.replace(other.url, () => first.url));
      issues.push('请将双语条目的主链接统一为同一仓库地址。');
    }
    // A missing translation must stay empty in the evidence passed to reviewers.
    const listing = createCatalog({ en: en ?? zh!, zh: zh ?? en! });
    const resource = listing.resources.find(r => r.name === first.name && r.url === first.url);
    if (!resource || resource.categories.length !== 1 || listing.recordCount !== parseReadme(first.before).length + 1) {
      throw new DiscoveryError('请把新条目放到已有的资源分类下，确保它是独立且唯一的列表项。');
    }
    if (!zh) { resource.descriptions.zh = []; issues.push('请在 README.md 补充中文条目。'); }
    if (!en) { resource.descriptions.en = []; issues.push('请在 README.en.md 补充英文条目。'); }
    if (!files.has(dates)) issues.push('缺少收录日期，请在 site 目录运行 bun run added。');
    if (!files.has(catalog)) issues.push('缺少 MCP 快照，请在 site 目录运行 bun run export-catalog。');
    const pkg = resource.kind === 'packages' && resource.install?.startsWith('pi install npm:') ? npmPackage(resource.install) : null;
    if (new URL(resource.url).pathname.split('/').filter(Boolean).length > 2) {
      issues.push('请核对子目录与上游仓库的对应关系，并注明实际入口。');
    }
    if (entries.some(row => !row.line.startsWith('- [' + row.name + '](' + row.url + ') - '))) {
      issues.push('请统一使用「- [名称](GitHub 仓库链接) - 简介」格式。');
    }
    if (pkg && (resource.name !== pkg || entries.some(row => !row.line.endsWith('`pi install npm:' + pkg + '`')))) {
      issues.push('自动收录需用完整 npm 包名作为条目名称，并在行末注明对应的 pi install npm: 安装命令。');
    }
    if (pkg && entries.some(entry => /[`\[]|:\/\//.test(entry.line.slice(entry.line.indexOf(') ') + 2).replace('`' + resource.install + '`', '')))) {
      issues.push('描述中有行内代码或附加链接，如需自动收录，请改用纯文本并仅保留末尾的安装命令。');
    }
    return { resource, repo, pkg, stale, issues };
  } catch (error) {
    if (error instanceof DiscoveryError) throw error;
    if (error instanceof Error && 'status' in error) {
      throw new DiscoveryError('无法读取投稿历史，请获取完整提交和共同祖先后重试。', '获取完整投稿历史后重试');
    }
    throw new DiscoveryError('请检查 Markdown 条目，确保中英文分类和安装命令一致，且没有重复条目。');
  }
}
