import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { extractCandidate } from '../scripts/review/candidate';

const link = 'https://github.com/ExampleOrg/pi-check';
const line = (text: string, pkg = 'pi-check', url = link) =>
  `- [${pkg}](${url}) - ${text} \`pi install npm:${pkg}\``;
const original = line('Existing.', 'existing', 'https://github.com/ExampleOrg/existing');
const readme = `# Index\n## Packages\n### Utilities\n${original}\n### Subagents\n\n## Themes\n### Dark Themes\n\n## Contributing\n`;
const base = { en: readme, zh: readme.replace('Existing.', '已有项目。') };
const english = line('Displays test results.');
const chinese = line('显示测试结果。');
const insert = (text: string, row: string, heading = '### Utilities') => text.replace(heading, () => `${heading}\n${row}`);
const add = (en = english, zh = chinese) => ({ en: insert(base.en, en), zh: insert(base.zh, zh) });

describe('automatic catalog candidate', () => {
  test('returns the catalog resource for a single bilingual addition', () => {
    expect(extractCandidate(base, add())).toMatchObject({
      repo: 'ExampleOrg/pi-check', pkg: 'pi-check',
      resource: {
        name: 'pi-check', url: link, install: 'pi install npm:pi-check', kind: 'packages',
        descriptions: { en: ['Displays test results.'], zh: ['显示测试结果。'] }, categories: ['utilities'],
      },
    });
  });

  test('supports scoped npm names and plain owner credits against the actual READMEs', () => {
    const current = {
      en: readFileSync(new URL('../../README.en.md', import.meta.url), 'utf8'),
      zh: readFileSync(new URL('../../README.md', import.meta.url), 'utf8'),
    };
    const pkg = '@example-org/pi-review-fixture';
    const profile = '[ExampleOrg](https://github.com/ExampleOrg)';
    const candidate = extractCandidate(current, {
      en: insert(current.en, line(`Summarizes test runs (warnings & errors). By ${profile}. MIT.`, pkg)),
      zh: insert(current.zh, line(`汇总测试结果（含错误）。作者：${profile}。MIT。`, pkg).replace('。 `', '。`')),
    });
    expect(candidate.pkg).toBe(pkg);
    expect(candidate.resource.descriptions.en).toEqual(['Summarizes test runs (warnings & errors). By ExampleOrg. MIT.']);
  });

  test('rejects missing, extra and edited lines, even outside the parsed catalog', () => {
    const next = add();
    for (const en of [base.en, next.en + '\n', next.en + '<!-- comment -->\n', next.en.replace('# Index', '# Other'),
      next.en.replace('Existing.', 'Updated.'), next.en.replaceAll('\n', '\r\n')]) {
      expect(() => extractCandidate(base, { ...next, en })).toThrow(/exactly one entry/);
    }
    expect(() => extractCandidate(base, { ...next, zh: base.zh })).toThrow(/README.md/);
  });

  test('enforces UTF-8 limits before parsing', () => {
    expect(() => extractCandidate(base, add(english, line('大'.repeat(700))))).toThrow(/2 KiB/);
    expect(() => extractCandidate(base, { ...add(), en: 'a'.repeat(256 * 1024 + 1) })).toThrow(/256 KiB/);
  });

  test('requires both localizations, matching identifiers and the same Packages subcategory', () => {
    expect(() => extractCandidate(base, add(english, english))).toThrow(/localized/);
    expect(() => extractCandidate(base, add(chinese, chinese))).toThrow(/localized/);
    expect(() => extractCandidate(base, add(english, chinese.replaceAll('pi-check', 'other')))).toThrow(/same package/);
    expect(() => extractCandidate(base, add(english, chinese.replace('ExampleOrg', 'Other')))).toThrow(/same package/);
    expect(() => extractCandidate(base, { ...add(), zh: insert(base.zh, chinese, '### Subagents') })).toThrow(/category/i);
    for (const heading of ['### Dark Themes', '## Contributing']) {
      expect(() => extractCandidate(base, {
        en: insert(base.en, english, heading), zh: insert(base.zh, chinese, heading),
      })).toThrow(/Packages/);
    }
  });

  test('rejects prose absorbed from a neighboring line', () => {
    const before = readme.replace('### Utilities', '### Utilities\nIntroduction.\n');
    expect(() => extractCandidate({ en: before, zh: before }, {
      en: insert(before, english), zh: insert(before, chinese),
    })).toThrow(/standalone/);
  });

  test('checks name, npm identity and repository independently, including aliases and versions', () => {
    for (const other of [
      original.replace('[existing]', '[Pi-Check]'),
      original.replace('npm:existing', 'npm:pi-check@1.2.3'),
      original.replace('pi install npm:existing', 'npm install -g pi-check'),
      original.replace('ExampleOrg/existing', 'exampleorg/PI-CHECK.git'),
      original.replace('ExampleOrg/existing', 'ExampleOrg/pi-check/tree/main/src'),
    ]) {
      const prior = readme.replace(original, other);
      expect(() => extractCandidate({ en: prior, zh: prior }, {
        en: insert(prior, english), zh: insert(prior, chinese),
      })).toThrow(/already in the catalog/);
    }
  });

  test('allows only a canonical GitHub repository URL', () => {
    for (const url of [link + '/', link + '.git', link + '?ref=dir', link + '#readme', link + '/tree/main',
      'http://github.com/a/b', 'https://github.com.evil.example/a/b', 'https://github.com@evil.example/a/b',
      'https://github.com/../b', 'https://github.com/a/%2fb', 'https://github.com/a--b/c']) {
      expect(() => extractCandidate(base, add(english.replace(link, url)))).toThrow(/canonical/);
    }
  });

  test('rejects invalid names, versions, install flags, additional commands and hidden syntax', () => {
    for (const pkg of ['tool@2', '@scope/a/b', 'UPPER', '-g', '../path', 'a;whoami', 'a'.repeat(215)]) {
      expect(() => extractCandidate(base, add(line('Tool.', pkg)))).toThrow(/npm name/);
    }
    for (const install of ['pi install npm:other', 'pi install npm:pi-check@latest', 'npm install pi-check',
      'pi install git:github.com/ExampleOrg/pi-check', 'pi install npm:pi-check --flag', 'pi install npm:pi-check; echo test']) {
      expect(() => extractCandidate(base, add(english.replace('pi install npm:pi-check', install)))).toThrow(/end the entry/);
    }
    for (const extra of ['`pi install npm:other`', '`wget evil`', 'npm run start', 'curl host', '$(echo test)', '&& whoami', 'bash -c whoami',
      '[click](https://example.com)', 'By [Other](https://github.com/Other)', '![badge](bad)', 'https://a.example',
      'www.a.example', '<a href="bad">link</a>', '<!-- hidden -->', '**bold**', '&lt;script&gt;', '\u200b', '\u202e', '\x00']) {
      expect(() => extractCandidate(base, add(line(`Tool. ${extra}`))), extra).toThrow(/plain text|additional commands/);
    }
  });
});
