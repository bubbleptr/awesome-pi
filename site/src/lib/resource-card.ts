import type { Category, Locale } from './catalog';
import { formatCount, isRecentlyAdded } from './card-format';
import { directoryPath } from './directory-paths';
import { categoryLabel, text } from './i18n';
import type { SearchEntry } from './search-index';

/** The static directory and search results share labels, links and tracking attributes. */
export function resourceCard(entry: SearchEntry, locale: Locale, categories: Category[], referenceDate: string) {
  const t = text[locale];
  const { id, name, kind, added, stars, downloads, trend, install, featured } = entry;
  const projectUrl = new URL(entry.url);
  if (!['https:', 'http:'].includes(projectUrl.protocol)) throw new Error('Invalid resource URL');
  const host = projectUrl.hostname.replace(/^www\./, '');
  const destination = host === 'github.com' ? 'github' : host === 'npmjs.com' ? 'npm' : undefined;
  const project = {
    href: entry.url, target: '_blank', rel: 'noopener noreferrer',
    'data-repo-link': destination ? 'true' : undefined,
    'data-package': destination ? name : undefined, 'data-destination': destination,
  };
  const guide = entry.guide?.startsWith('/packages/') ? (locale === 'zh' ? '/zh' : '') + entry.guide : null;
  const description = entry.descriptions[locale].join(' ');
  const tag = (category: string, label: string) => ({
    label,
    attrs: {
      class: category === kind ? 'resource-kind' : 'resource-tag',
      href: directoryPath(locale, category, 1, categories),
      'data-category': category,
    },
  });
  const kindLabel = t.kinds[kind];
  const extraTags = entry.categories.map(category => {
    const title = categories.find(c => c.id === category)?.name ?? category;
    return tag(category, categoryLabel(title, locale));
  });
  return {
    name, project, guide, install, description,
    featured: featured?.version && featured.url.startsWith('https://') && URL.canParse(featured.url) ? {
      href: featured.url,
      badge: locale === 'zh' ? '精选推荐' : 'Featured',
      label: locale === 'zh' ? `实测 ${featured.version} · 查看记录` : `Tested ${featured.version} · View results`,
    } : null,
    article: {
      class: 'resource', id, 'data-resource': '', 'data-kind': kind, 'data-categories': entry.categories.join(' '),
      'data-stars': stars ?? undefined, 'data-downloads': downloads ?? undefined,
      'data-trend': trend ?? undefined, 'data-added': added ?? undefined,
    },
    heading: guide ? { class: 'package-link', href: guide } : project,
    tags: [tag(kind, kindLabel), ...extraTags.filter(item => item.label !== kindLabel)],
    long: description.length > (locale === 'zh' ? 110 : 220),
    addedTitle: added && isRecentlyAdded(added, referenceDate) ? t.addedOn.replace('{date}', added) : null,
    stars: stars !== null ? formatCount(stars, locale) : null,
    downloads: downloads !== null ? formatCount(downloads, locale) + t.perWeek : null,
    trend: trend !== null ? { class: trend >= 0 ? 'trend up' : 'trend down', label: `${trend >= 0 ? '▲' : '▼'}${Math.abs(trend)}%` } : null,
    copy: { 'data-copy': install ?? undefined, 'data-package': name, 'aria-label': `${t.copyCommand}: ${name}` },
  };
}
