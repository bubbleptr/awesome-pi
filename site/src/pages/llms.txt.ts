import englishReadme from '../../../README.en.md?raw';
import chineseReadme from '../../../README.md?raw';
import { getEditorial } from '../lib/editorial';
import { CANONICAL_REPOSITORY, SITE } from '../lib/identity';
import { createPublishedCatalog, getPublishedSlugs, routePath } from '../lib/published-routes';
import { pageHeadline } from '../lib/structured-data';
import { talks, talkPath, timestamp } from '../lib/talks';

export function GET(): Response {
  const catalog = createPublishedCatalog({ en: englishReadme, zh: chineseReadme });

  const formatGuideLine = (kind: 'topics' | 'categories' | 'packages', slug: string) => {
    const editorial = getEditorial(kind, slug);
    const title = pageHeadline(editorial.title.en);
    const url = new URL(routePath(kind, slug, 'en'), SITE).href;
    const latestDate = editorial.resources
      .map(review => review.verification.date)
      .filter(date => /^\d{4}-\d{2}-\d{2}/.test(date))
      .sort()
      .at(-1);
    return `- [${title}](${url}): ${editorial.description.en}${latestDate ? ` (Reviewed ${latestDate})` : ''}`;
  };

  const lines: string[] = [
    '# Pi Index',
    '',
    `> Independent bilingual (English & Chinese) curated directory of ${catalog.resources.length} packages, themes, integrations, and ecosystem projects across ${catalog.categories.length} categories for Pi Coding Agent (pi.dev). Source-reviewed guides pin their exact version, commit, and data scope.`,
    '',
    `- Directory (EN): ${SITE}/directory/`,
    `- Directory (ZH): ${SITE}/zh/directory/`,
    `- Guides index: ${SITE}/guides/`,
    `- Talks index: ${SITE}/talks/`,
    `- Methodology: ${SITE}/methodology/`,
    `- About: ${SITE}/about/`,
    `- Machine-readable catalog JSON: ${SITE}/catalog.json`,
    `- Source repository: ${CANONICAL_REPOSITORY}`,
    '',
    '## Topics',
    ...getPublishedSlugs('topics').map(slug => formatGuideLine('topics', slug)),
    '',
    '## Selection Guides',
    ...getPublishedSlugs('categories').map(slug => formatGuideLine('categories', slug)),
    '',
    '## Package Guides',
    ...getPublishedSlugs('packages').map(slug => formatGuideLine('packages', slug)),
    '',
    '## Talks & Transcripts',
    ...talks.map(talk => {
      const url = new URL(talkPath('en', talk.slug), SITE).href;
      const summary = talk.summary.en[0]?.text ?? '';
      return `- [${talk.title.en}](${url}) (${talk.date}, ${timestamp(talk.duration)}): ${summary}`;
    }),
    '',
    '## Chinese Mirrors',
    `- All pages above have Chinese translations under \`${SITE}/zh/\`.`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
