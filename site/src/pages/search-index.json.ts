import { buildSearchIndex } from '../lib/directory-data';

export function GET(): Response {
  return Response.json(buildSearchIndex(), {
    headers: {
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
