import type { Advice } from './advisory';
import { CommentError, upsertComment } from './comment';

export type Outcome = { cache?: string } & (
  | { tier: 'listed' | 'featured'; points: number }
  | { tier: 'review'; advice: Advice; action: string; evidence: number; points?: number; issues: string[] }
  | { tier: 'review'; advice: '核验未完成'; action: '请维护者重试 AI 核验'; evidence: number; points?: number; issues: string[] }
  | { tier: 'review'; advice: '请修改投稿'; action: string; issues: string[]; points?: never }
);

// The writer accepts only the evaluator's fixed labels and diagnostics. Never
// post a PR title, upstream Markdown, model reply or raw Actions summary.
const reviewLabels = {
  '建议收录': 'Recommended for inclusion',
  '暂缓收录': 'On hold',
  '建议补证': 'More evidence needed',
  '请修改投稿': 'Changes needed',
  '核验未完成': 'Verification incomplete',
};

const guidance: Record<string, string> = {
  '核对同名项目或同仓库重复收录': 'Check for an existing entry under this name or repository.',
  '替换已弃用或归档的来源': 'Link to an active repository and a supported release.',
  '修正发布包与源码不一致': 'Match the npm name and version to the release commit. For a monorepo, identify the package directory and build steps.',
  '核查上游失败的检查': 'Resolve the failing checks on the release commit.',
  '重试公开仓库取证': 'The repository could not be verified. Check public access and request a recheck.',
  '提供 Pi 适配器实测': 'Include the Pi adapter configuration and a reproducible test with expected and actual results.',
  '提供稳定版本和对应源码': 'Link a stable release to its exact source commit.',
  '提供可复现的 Pi 接入示例': 'Show how to connect this project to Pi and verify that it works.',
  '说明数据外发和删除方式': 'Link to documentation covering what leaves the device, where it goes and how users can delete it.',
  '补充可复现的安装步骤': 'Document prerequisites, installation or access steps and how to check the result.',
  '说明与已有项目的功能差异': 'Compare one concrete Pi workflow with an existing entry and link to an example.',
  '补充权限和数据处理说明': 'Document permissions, file or network access and any relevant limits or costs.',
  '补全低分项的上游证据': 'Link upstream evidence for the missing items in the report.',
  '按扩展收录': 'Consider listing this as a Pi extension.',
  '按客户端收录': 'Consider listing this as a Pi client.',
  '按项目类型收录': 'Keep this entry in the relevant project category.',
  '请同步最新主分支，保留其他收录记录后重新生成日期和快照。': 'Sync with `main`, preserve existing entries and regenerate the catalog files.',
  '请将双语条目的主链接统一为同一仓库地址。': 'Use the same repository URL in both READMEs.',
  '请在 README.md 补充中文条目。': 'Add the Chinese entry to `README.md`.',
  '请在 README.en.md 补充英文条目。': 'Add the English entry to `README.en.md`.',
  '缺少收录日期，请在 site 目录运行 bun run added。': 'Run `bun run added` in `site/` and commit the updated dates.',
  '缺少 MCP 快照，请在 site 目录运行 bun run export-catalog。': 'Run `bun run export-catalog` in `site/` and commit the MCP snapshot.',
  '请核对子目录与上游仓库的对应关系，并注明实际入口。': 'Identify the upstream package directory and entry point.',
  '请统一使用「- [名称](GitHub 仓库链接) - 简介」格式。': 'Use `- [Name](GitHub URL) - Description` for both entries.',
  '自动收录需用完整 npm 包名作为条目名称，并在行末注明对应的 pi install npm: 安装命令。': 'For automatic listing, use the full npm name and end with `pi install npm:PACKAGE`.',
  '描述中有行内代码或附加链接，如需自动收录，请改用纯文本并仅保留末尾的安装命令。': 'For automatic listing, use plain text in the description and keep only the final install command.',
  '文件超出审查大小限制，请拆分改动后重新提交。': 'Split the changes into smaller submissions.',
  '请使用有效的 UTF-8 文本文件，移除二进制内容。': 'Use UTF-8 text and remove binary data.',
  '每份 README 只新增同一条资源，请拆分其他新增或既有条目的修改。': 'Add one matching entry to each README. Split unrelated changes into separate PRs.',
  '请将条目缩短到 2 KiB 以内，移除隐藏字符、HTML、图片和非 HTTPS 链接。': 'Keep the entry within 2 KiB. Remove hidden characters, HTML, images and non-HTTPS links.',
  '请使用单行列表格式「- [名称](GitHub 仓库链接) - 简介」。': 'Use one line in the form `- [Name](GitHub URL) - Description`.',
  '外部资料缺少双语条目。请补齐另一份 README 并附原文来源。': 'Add the entry and original source to both READMEs.',
  '外部文章或网站无法按软件包评分。请注明来源、发布日期和可核对的 Pi 使用示例。': 'Provide the source, publication date and a verifiable Pi example.',
  '请将首个链接指向有效的 GitHub 仓库或该仓库的具体子目录。': 'Use a GitHub repository or directory as the first link.',
  '请检出受信任的基线，并提供完整的基线和投稿提交编号。': 'Maintainers should check the base and head commits.',
  '无法确定唯一的共同祖先，请同步主分支后重试。': 'Sync with `main` to establish a single merge base.',
  '请单独提交双语 README 和目录生成文件，移除其他文件、符号链接或权限变更。': 'Keep only the two READMEs and generated catalog files. Remove symlinks and mode changes.',
  '请先在 README 中新增一条 GitHub 项目。': 'Add a GitHub project entry to the README.',
  '请统一中英文条目的名称和完整仓库链接。': 'Match the name and full repository URL across languages.',
  '请把新条目放到已有的资源分类下，确保它是独立且唯一的列表项。': 'Add one unique list item under an existing category.',
  '无法读取投稿历史，请获取完整提交和共同祖先后重试。': 'Maintainers should fetch the full commit history and retry.',
  '请检查 Markdown 条目，确保中英文分类和安装命令一致，且没有重复条目。': 'Check Markdown, matching categories and install commands, and remove duplicates.',
  '收录日期缺失或影响其他记录。在 site 目录运行 bun run added 并检查差异。': 'Run `bun run added` in `site/` and check for unrelated changes.',
  'MCP 快照与目录不一致。在 site 目录运行 bun run export-catalog。': 'Regenerate the MCP snapshot with `bun run export-catalog` in `site/`.',
  '未取得完整的 PR 审核记录，请人工复核。': 'Maintainers should verify the review history.',
  '仍有审核意见要求修改。': 'Address the outstanding review requests.',
  '核对 npm 最新稳定版本、包名与弃用状态。': 'Check the latest stable npm version, name and deprecation status.',
  '核对 npm repository 与项目 GitHub 地址。': 'Match the npm repository field to the GitHub URL.',
  '需要 npm gitHead 对应提交中的同名、同版本 package.json。': 'Match `package.json` at the npm `gitHead` to the published name and version.',
  '无法确认仓库公开可用且未被归档或禁用。': 'Verify that the repository is public and active.',
  '需核实发布清单中实际的 Pi 扩展、技能、主题或提示词入口。': 'Identify the Pi entry point in the published manifest.',
  '上游发布提交的 CI 失败，需复查影响。': 'Check failing CI on the release commit.',
  '未确认发布提交的上游 CI 已通过。': 'Link passing CI for the release commit.',
  '需独立核实 Pi 接入、功能增量、安装及权限和费用边界。': 'Independent verification of Pi integration, added value, setup, permissions and costs is pending.',
  '既有核验对应其他版本或提交，需重新核验。': 'The verified version or commit has changed. A new check is needed.',
  '正式审核分不足 65 分，请补充上述缺失证据。': 'The review score is below 65. Supply the missing evidence above.',
};

export function jobOutputs(result: Outcome, reviews = '') {
  const points = result.points ?? ('evidence' in result ? result.evidence : '');
  const advice = result.tier === 'review'
    ? [result.advice, ...('evidence' in result ? [result.evidence + '/100'] : []), result.action].join(' · ') : '';
  // Keep each output on one physical line, separate from the full Actions summary.
  if (/[\r\n]/.test(advice)) throw Error('Invalid catalog advice.');
  return [
    'tier=' + result.tier, 'points=' + points, 'reviews=' + reviews,
    'advice=' + advice, 'feedback=' + JSON.stringify(result), '',
  ].join('\n');
}

function score(n: number) {
  if (!Number.isInteger(n) || n < 0 || n > 100) throw Error('Invalid catalog score.');
  return '**' + n + '/100**';
}

function instruction(text: string) {
  if (typeof text !== 'string' || !Object.hasOwn(guidance, text)) {
    return '请查看完整报告中的待处理项。 / Check the outstanding items in the full report.';
  }
  const zh = text.replace('- [名称](GitHub 仓库链接) - 简介', '`- [名称](GitHub 仓库链接) - 简介`');
  return zh + '  \n  ' + guidance[text];
}

function render(result: Outcome) {
  const sections: string[] = [];
  if (result.tier === 'review') {
    if (typeof result.advice !== 'string' || !Object.hasOwn(reviewLabels, result.advice) || !Array.isArray(result.issues)) {
      throw Error('Invalid catalog decision.');
    }
    sections.push('**' + result.advice + ' / ' + reviewLabels[result.advice] + '**');
    if (result.advice === '核验未完成') {
      sections.push('请维护者重试 AI 核验。投稿人无需重新提交。  \nA maintainer should retry the AI check. No resubmission is needed.');
      return sections.join('\n\n');
    }
    if (result.advice !== '请修改投稿') {
      const scores = ['资料分 / Evidence ' + score(result.evidence)];
      if (result.points !== undefined) scores.push('正式审核分 / Review ' + score(result.points));
      sections.push(scores.join(' · '));
    }
    const steps = result.advice === '请修改投稿' ? result.issues : [result.action, ...result.issues];
    sections.push([...new Set(steps.map(instruction))].map(line => '- ' + line).join('\n'));
    if ('evidence' in result) sections.push('资料分仅供排序。 / The evidence score only sets review priority.');
    sections.push('提交修改后会自动复评并更新此评论。 / Push changes to refresh this review.');
  } else {
    if (result.tier !== 'listed' && result.tier !== 'featured') throw Error('Invalid catalog decision.');
    sections.push(result.tier === 'listed' ? '**普通收录 / Meets listing criteria**' : '**精选推荐 / Meets featured criteria**');
    sections.push('正式审核分 / Review ' + score(result.points));
    sections.push('已达到收录门槛，合并仍取决于仓库设置及其他检查。  \nMerging depends on repository settings and remaining checks.');
  }
  return sections.join('\n\n');
}

export function feedbackBody(raw: string, checks: string, repo: string, head: string, runId: number) {
  const base = 'https://github.com/' + repo;
  const report = base + '/actions/runs/' + runId;
  const result: Outcome | undefined = checks === 'success' ? JSON.parse(raw) : undefined;
  const content = result !== undefined ? render(result) :
    '本次核验未完成，请维护者检查运行记录后重试。  \nThe check did not finish. A maintainer can inspect the run and retry.';
  const sections = ['### Pi Index · 目录审核 / Catalog review', content,
    '[`' + head.slice(0, 8) + '`](' + base + '/commit/' + head + ') · [完整报告 / Full report](' + report + ')'];
  if (typeof result?.cache === 'string' && /^[a-zA-Z0-9.:_]{1,1024}$/.test(result.cache)) {
    sections.push('<!-- pi-index:evidence ' + result.cache + ' -->');
  }
  return sections.join('\n\n');
}

if (import.meta.main) {
  const { GITHUB_REPOSITORY: repo = '', HEAD_SHA: head = '', PR_NUMBER, GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT,
    FEEDBACK = '', CHECKS = '', GH_TOKEN: token = '' } = process.env;
  const runId = Number(GITHUB_RUN_ID);
  try {
    const body = feedbackBody(FEEDBACK, CHECKS, repo, head, runId);
    const state = await upsertComment({ repo, pr: Number(PR_NUMBER), head, runId, attempt: Number(GITHUB_RUN_ATTEMPT), body, token });
    console.log('Catalog review comment ' + state + '.');
  } catch (error) {
    // JSON parsing errors may contain excerpts of the input. Only log controlled diagnostics.
    const detail = error instanceof CommentError ? error.message : 'Check the feedback job inputs and scoring output.';
    console.error('Could not publish catalog feedback. ' + detail);
    process.exitCode = 1;
  }
}
