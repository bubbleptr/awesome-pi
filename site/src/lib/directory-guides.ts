import { getPublishedSlugs, type RouteKind } from './published-routes';

// Category guides share their listing's slug. Only some topics have a dedicated listing.
const guides = [
  ...getPublishedSlugs('categories').map(slug => ({ kind: 'categories' as const, slug, category: slug })),
  ...getPublishedSlugs('topics').filter(slug => slug === 'pi-durable')
    .map(slug => ({ kind: 'topics' as const, slug, category: 'durable' })),
];

export function categoryForGuide(kind: RouteKind, slug: string): string | undefined {
  return guides.find(guide => guide.kind === kind && guide.slug === slug)?.category;
}

export function guideForCategory(category: string) {
  return guides.find(guide => guide.category === category);
}
