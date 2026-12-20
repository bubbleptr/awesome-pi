import { describe, expect, spyOn, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { discover, DiscoveryError } from '../scripts/review/discover';
import * as inputs from '../scripts/review/inputs';

const { catalog, dates } = inputs;

const original = '## Clients & SDKs\n\n## Packages\n### Utilities\n- [old](https://github.com/org/old) - Existing.\n';
const entry = '- [Demo](https://github.com/org/demo) - Demo in Pi.';
const bilingual = (en: string, zh = en) => ({
  'README.en.md': original + en + '\n',
  'README.md': original + zh + '\n',
});

// Build an isolated history without ever checking out the proposed commit.
function fixture(files: Record<string, string>, mode?: 'stale' | 'symlink' | 'executable' | 'untrusted') {
  const dir = mkdtempSync(join(tmpdir(), 'catalog-discover-'));
  const run = (...args: string[]) => execFileSync('git', ['-c', 'user.name=Tester', '-c', 'user.email=test@example.org', ...args],
    { cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH, HOME: dir, GIT_CONFIG_NOSYSTEM: '1' } });
  const write = (files: Record<string, string>) => {
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), content);
    }
  };
  const commit = (parent?: string) => {
    run('add', '-A');
    return run('commit-tree', run('write-tree').trim(), '-m', 'test', ...(parent ? ['-p', parent] : [])).trim();
  };
  const fixtureGit = spyOn(inputs, 'git').mockImplementation(run);
  try {
    run('init', '-q');
    write({ 'README.md': original, 'README.en.md': original, [dates]: '{}', [catalog]: '{}' });
    const ancestor = commit();
    write(files);
    if (mode === 'symlink') {
      unlinkSync(join(dir, 'README.md'));
      symlinkSync('README.en.md', join(dir, 'README.md'));
    }
    if (mode === 'executable') chmodSync(join(dir, 'README.md'), 0o755);
    const head = commit(ancestor);
    let base = ancestor;
    if (mode === 'stale') {
      write(bilingual('- [another](https://github.com/org/another) - Already merged.'));
      base = commit(ancestor);
    }
    run('update-ref', 'HEAD', base);
    return discover(mode === 'untrusted' ? head : base, head);
  } finally {
    fixtureGit.mockRestore();
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('advisory-only catalog discovery', () => {
  test('accepts a translated README from the same repository without treating CLI tools as npm extensions', () => {
    const cli = entry + ' `npm install -g demo`';
    const result = fixture(bilingual(cli, cli.replace('/demo)', '/demo/blob/main/README.zh-CN.md)')));
    expect(result.repo).toBe('org/demo');
    expect(result.pkg).toBeNull();
    expect(result.issues.join(' ')).toContain('统一');
    expect(() => fixture(bilingual(entry.replace('github.com', 'example.org')))).toThrow('外部文章');
  });

  test('uses the merge base for stale PRs, retaining a scoped npm name, subdirectory and inline code', () => {
    const url = 'https://github.com/CraftOS-dev/Agent-App/tree/main/harness-plugins/pi';
    const row = '- [@craftos/agent-app-pi](' + url + ') - Run `/agent-app`. `pi install npm:@craftos/agent-app-pi`';
    const result = fixture(bilingual(row, row.replace('Run', '运行')), 'stale');
    expect(result).toMatchObject({
      stale: true, repo: 'CraftOS-dev/Agent-App', pkg: '@craftos/agent-app-pi',
      resource: { url, descriptions: { en: ['Run /agent-app.'], zh: ['运行 /agent-app.'] } },
    });
    for (const hint of ['同步', '子目录', '行内代码', 'bun run added', 'bun run export-catalog']) {
      expect(result.issues.join(' ')).toContain(hint);
    }
  });

  test('handles a non-npm client and keeps the missing translation empty', () => {
    const result = fixture({
      'README.en.md': original.replace('## Clients & SDKs\n',
        '## Clients & SDKs\n- [Amble](https://github.com/AmbleCode/Amble) - Runs `pi --mode rpc`. [Site](https://www.amblecode.com)\n'),
    });
    expect(result).toMatchObject({
      stale: false, pkg: null, repo: 'AmbleCode/Amble',
      resource: { kind: 'clients', descriptions: { zh: [], en: ['Runs pi --mode rpc. Site'] } },
    });
    expect(result.issues.join(' ')).toContain('README.md');
    expect(result.issues.join(' ')).not.toContain('npm');
  });

  test('keeps a Chinese-only proposal and distinguishes missing files from unverified files', () => {
    const result = fixture({ 'README.md': original + entry.replace('Demo in Pi.', '示例。') + '\n', [catalog]: '[]', [dates]: '[]' });
    expect(result.resource.descriptions.en).toEqual([]);
    expect(result.issues.join(' ')).toContain('README.en.md');
    expect(result.issues.join(' ')).not.toContain('缺少');
  });

  test('refuses untrusted commits, executable files, symbolic links and mixed edits', () => {
    expect(() => discover('HEAD', 'main')).toThrow(DiscoveryError);
    for (const mode of ['untrusted', 'executable', 'symlink'] as const) {
      expect(() => fixture(bilingual(entry), mode)).toThrow(DiscoveryError);
    }
    expect(() => fixture({ ...bilingual(entry), 'workflow.sh': 'echo ignored' })).toThrow('单独提交');
    expect(() => fixture(bilingual(entry + '\n- [other](https://github.com/org/new) - Other.'))).toThrow('只新增');
  });

  test('rejects inconsistent descriptions of the project identity or install without reflecting PR text', () => {
    expect(() => fixture(bilingual(entry, entry.replace('/demo', '/other')))).toThrow('统一中英文');
    expect(() => fixture(bilingual(entry + ' `pi install npm:demo`', entry))).toThrow('安装命令一致');
    expect(() => fixture({ ...bilingual(entry), 'README.md': original.replace('## Clients & SDKs', '## Clients & SDKs\n' + entry) }))
      .toThrow('中英文分类');
    expect(() => fixture(bilingual(entry.replace('/demo', '/demo/tree/main/../oops')))).toThrow('有效的 GitHub');
    expect(() => fixture(bilingual(entry + ' <script>'))).toThrow('隐藏字符');
    expect(() => fixture(bilingual(entry + 'x'.repeat(256 * 1024)))).toThrow('文件超出');
  });
});
