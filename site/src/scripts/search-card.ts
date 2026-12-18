import type { Category, Locale } from '../lib/catalog';
import { resourceCard } from '../lib/resource-card';
import type { SearchEntry } from '../lib/search-index';

function setAttributes(element: Element, attrs: Record<string, string | number | undefined>): void {
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== undefined) element.setAttribute(key, String(value));
  }
}

export function renderSearchCard(
  document: Document, locale: Locale, entry: SearchEntry, categories: Category[], referenceDate: string,
): HTMLElement {
  const template = document.querySelector<HTMLTemplateElement>('#search-card')!;
  const row = document.importNode(template.content.firstElementChild!, true) as HTMLElement;
  const find = (selector: string) => row.querySelector<HTMLElement>(selector)!;
  const card = resourceCard(entry, locale, categories, referenceDate);
  setAttributes(row, card.article);
  const title = find('h3 a');
  setAttributes(title, card.heading);
  if (card.guide) {
    title.textContent = card.name;
    find('.resource-guide-links .package-link').setAttribute('href', card.guide);
    setAttributes(find('.resource-guide-links a:last-child'), card.project);
  } else {
    title.prepend(card.name);
    find('.resource-guide-links').remove();
  }

  if (card.stars) find('.stat-stars').append(card.stars);
  else find('.stat-stars').remove();
  if (card.downloads) {
    const trend = find('.trend');
    trend.before(card.downloads);
    if (card.trend) {
      trend.className = card.trend.class;
      trend.textContent = card.trend.label;
    } else trend.remove();
  } else find('.stat-downloads').remove();
  if (!card.stars && !card.downloads) find('.resource-stats').remove();

  const featured = find('.resource-featured');
  if (card.featured) {
    featured.setAttribute('href', card.featured.href);
    find('.resource-featured strong').textContent = card.featured.badge;
    find('.resource-featured span').textContent = card.featured.label;
  } else featured.remove();

  const description = find('.description-text');
  description.textContent = card.description;
  if (!card.long) {
    find('.description-details').remove();
    find('.resource-description').classList.remove('description-collapsible');
    description.removeAttribute('class');
  }
  if (card.addedTitle) find('.resource-new').title = card.addedTitle;
  else find('.resource-new').remove();
  const tags = find('.resource-categories');
  for (const tag of card.tags) {
    const link = document.createElement('a');
    setAttributes(link, tag.attrs);
    link.textContent = tag.label;
    tags.append(link);
  }
  if (card.install) {
    find('.install-instructions').remove();
    find('code').textContent = card.install;
    setAttributes(find('.copy-button'), card.copy);
  } else {
    find('.install-command').remove();
    setAttributes(find('.install-instructions'), card.project);
  }
  return row;
}
