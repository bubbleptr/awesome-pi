import { isDeepStrictEqual } from 'node:util';
import { createCatalog, type Locale, type Resource } from '../../src/lib/catalog';

type Readmes = Record<Locale, string>;
const readmeLimit = 256 * 1024;
const entryLimit = 2048;

// Check the source as well as the parsed catalog. The catalog intentionally ignores
// edits to headings, prose, HTML and other material outside resource lists.
function insertedLine(base: string, next: string, locale: Locale): string {
  const file = locale === 'en' ? 'README.en.md' : 'README.md';
  if (Buffer.byteLength(base) > readmeLimit || Buffer.byteLength(next) > readmeLimit) {
    throw new Error(`${file} exceeds the 256 KiB automatic review limit`);
  }
  const before = base.split('\n');
  const after = next.split('\n');
  const index = after.findIndex((line, i) => line !== before[i]);
  if (after.length !== before.length + 1 || before.some((line, i) => line !== after[i < index ? i : i + 1])) {
    throw new Error(`${file} must add exactly one entry line and preserve every existing line`);
  }
  const line = after[index];
  if (Buffer.byteLength(line) > entryLimit) throw new Error(`${file} entry exceeds the 2 KiB automatic review limit`);
  return line;
}

function parseLine(line: string, locale: Locale) {
  const prefix = line.match(/^- \[([^\]]+)\]\(([^)]+)\) - /);
  if (!prefix) throw new Error(`${locale}: use "- [package](https://github.com/owner/repo) - description" followed by the install command`);
  const [, pkg, url] = prefix;
  if (pkg.length > 214 || !/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/.test(pkg) || ['node_modules', 'favicon.ico'].includes(pkg)) {
    throw new Error(`${locale}: use the exact lowercase npm name, including its scope, without versions or flags`);
  }
  const match = url.match(/^https:\/\/github\.com\/([a-zA-Z0-9-]{1,39})\/([a-zA-Z0-9][a-zA-Z0-9._-]{0,99})$/);
  if (!match || /^-|-$|--/.test(match[1]) || /(?:\.git|\.)$/i.test(match[2])) {
    throw new Error(`${locale}: use the canonical https://github.com/owner/repo URL`);
  }
  const [, owner, repository] = match;
  const command = '`pi install npm:' + pkg + '`';
  if (!line.endsWith(command)) throw new Error(`${locale}: end the entry with exactly ${command}`);

  // The only additional link permitted is a literal attribution to the repository owner.
  const body = line.slice(prefix[0].length, -command.length).trimEnd();
  const profile = `[${owner}](https://github.com/${owner})`;
  const plain = body.replace(locale === 'en' ? ` By ${profile}` : `作者：${profile}`, '');
  if (/[\p{C}\p{Default_Ignorable_Code_Point}]|[^\S ]/u.test(line)
    || /[^\p{L}\p{N} .,:;!?'"()/%+，。、：；？！“”‘’（）「」《》—–…-]/u.test(plain.replaceAll(' & ', ' '))
    || /:\/\/|\bwww\.|\b(?:https?|mailto|javascript|data):\S|\b[a-z0-9-]+\.[a-z]{2,}\b/i.test(plain)) {
    throw new Error(`${locale}: use plain text without markup, hidden characters or extra links; only a GitHub owner attribution is allowed`);
  }
  if (/\b(?:pi +install|(?:npm|pnpm|bun|yarn) +(?:i|install|add|exec|run)|curl|wget|npx|sudo|(?:rm|sh|bash|node|python3?) +-[a-z]+)\b/i.test(plain)) {
    throw new Error(`${locale}: remove additional commands from the description`);
  }
  if (!(locale === 'zh' ? /\p{Script=Han}/u : /[a-z]/i).test(plain)) {
    throw new Error(`${locale}: provide a localized description before the install command`);
  }
  return { pkg, repo: `${owner}/${repository}`, url, description: body.replace(profile, owner) };
}

function sameRepository(url: string, repo: string): boolean {
  const { hostname, pathname } = new URL(url);
  if (hostname !== 'github.com' && hostname !== 'www.github.com') return false;
  const path = pathname.split('/').slice(1, 3).join('/');
  return decodeURIComponent(path).replace(/\.git$/i, '').toLowerCase() === repo.toLowerCase();
}

function installedPackage(command: string | null): string | undefined {
  return command?.match(/^(?:pi install npm:|npm install (?:-g |--global )?)((?:@[^/]+\/)?[^@\s]+)/i)?.[1].toLowerCase();
}

export function extractCandidate(base: Readmes, next: Readmes): { resource: Resource; pkg: string; repo: string } {
  const en = parseLine(insertedLine(base.en, next.en, 'en'), 'en');
  const zh = parseLine(insertedLine(base.zh, next.zh, 'zh'), 'zh');
  const { pkg, repo } = en;
  if (zh.pkg !== pkg || zh.repo !== repo) throw new Error('Use the same package name and GitHub repository in both translations');

  const before = createCatalog(base);
  for (const item of before.resources) {
    if (item.name.toLowerCase() === pkg || installedPackage(item.install) === pkg || sameRepository(item.url, repo)) {
      throw new Error('A name, npm package or repository already in the catalog requires manual review');
    }
  }
  const after = createCatalog(next);
  const resource = after.resources.find(item => item.name === pkg);
  if (!resource || resource.kind !== 'packages' || resource.categories.length !== 1 || !resource.categories[0]) {
    throw new Error('Insert the entry in the same Packages subcategory in both READMEs');
  }
  if (resource.url !== en.url || resource.install !== `pi install npm:${pkg}`
    || !isDeepStrictEqual(resource.descriptions, { en: [en.description], zh: [zh.description] })
    || after.recordCount !== before.recordCount + 1
    || !isDeepStrictEqual(after.resources.filter(item => item !== resource), before.resources)) {
    throw new Error('The Markdown must parse as one standalone resource without changing existing entries');
  }
  return { resource, pkg, repo };
}
