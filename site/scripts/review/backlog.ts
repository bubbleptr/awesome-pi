import { loadPublishedCatalog } from '../../src/lib/published-routes';
import { assess, inspect } from './advisory';
import { discover, DiscoveryError } from './discover';
import { git } from './inputs';
import { openPulls, printSummary, title, type PullRequest } from './queue';

const order = ['建议收录', '建议补证', '暂缓收录', '请修改投稿', '重试取证'];

export function submissions(all: PullRequest[]) {
  return all.filter(pr => !pr.isDraft && pr.baseRefName === 'main' &&
    pr.files?.nodes.some(file => file.path === 'README.md' || file.path === 'README.en.md'));
}

// No model, reviews, status writes or merge logic. Re-evaluate the original
// diff against today's catalog without changing the working tree or PR refs.
async function snapshot(repo: string, prs: PullRequest[]) {
  const catalog = loadPublishedCatalog().resources;
  const base = git('rev-parse', 'HEAD').trim();
  const rows: {
    link: string; advice: string; action: string; total: number | null;
    heat: string; source: string; details: string;
  }[] = [];
  for (const { number, headRefOid, title: name } of prs) {
    if (!Number.isSafeInteger(number) || number <= 0 || !/^[a-f0-9]{40}$/.test(headRefOid)) throw Error('Invalid PR reference');
    const link = '[#' + number + '](https://github.com/' + repo + '/pull/' + number + ') `' + title(name) + '`';
    try {
      // Avoid --depth here: it would shorten a local maintainer's main history.
      git('fetch', '--no-write-fetch-head', '--no-tags', '--no-recurse-submodules',
        'https://github.com/' + repo + '.git', headRefOid);
      const candidate = discover(base, headRefOid);
      const { evidence, meta } = await inspect(candidate);
      const { advice, action, total, table } = assess(candidate, evidence, meta, catalog);
      const source = evidence ? '[源码](https://github.com/' + candidate.repo + '/tree/' + evidence.sha + ')' : '—';
      const heat = (evidence?.stars ?? meta?.stars ?? '—') + ' / ' + (meta?.weekly ?? '—');
      const details = [table, ...candidate.issues.map(issue => '- ' + issue)].join('\n\n');
      rows.push({ link, advice, action, total, heat, source, details });
    } catch (error) {
      const invalid = error instanceof DiscoveryError;
      rows.push({ link, advice: invalid ? '请修改投稿' : '重试取证', action: invalid ? error.action : '获取提交失败',
        details: invalid ? error.message : '重新获取当前投稿引用后重试。', total: null, heat: '—', source: '—' });
    }
  }
  rows.sort((a, b) => order.indexOf(a.advice) - order.indexOf(b.advice) || (b.total ?? 0) - (a.total ?? 0));
  const summary = ['# 目录投稿批量复评', '',
    new Date().toISOString().slice(0, 10) + ' UTC · 基线 `' + base.slice(0, 8) + '` · ' + rows.length + ' 个非草稿投稿', '',
    '根据公开资料评估，未调用模型。资料分只供排序，不改变 PR 状态、正式审核分或合并资格。', '',
    order.map(label => label + ' ' + rows.filter(row => row.advice === label).length).join(' · '), '',
    '| 建议 | 资料分 | 项目 | 下一步 | Star / npm 周下载 | 固定提交 |',
    '| --- | ---: | --- | --- | ---: | --- |'];
  for (const row of rows) summary.push('| ' + [row.advice, row.total ?? '—', row.link, row.action, row.heat, row.source].join(' | ') + ' |');
  for (const row of rows) summary.push('', '### ' + row.link, '', row.details);
  return summary.join('\n') + '\n';
}

if (import.meta.main) {
  const repo = process.env.GITHUB_REPOSITORY ?? 'bubbleptr/awesome-pi';
  printSummary(await snapshot(repo, submissions(openPulls(repo))));
}
