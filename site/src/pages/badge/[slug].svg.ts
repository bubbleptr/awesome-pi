import type { APIContext } from 'astro';
import { getPublishedRoute, getPublishedSlugs } from '../../lib/published-routes';

export function getStaticPaths() {
  return getPublishedSlugs('packages').filter(slug => getPublishedRoute(slug)?.status === 'active').map(slug => ({ params: { slug } }));
}

const escapeXml = (value: string) => value.replace(/[<>&"']/g, character => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[character]!);

export function GET({ params }: APIContext): Response {
  const route = params.slug ? getPublishedRoute(params.slug) : undefined;
  if (!route || route.status !== 'active') return new Response('Not found', { status: 404 });
  const name = escapeXml(route.canonicalName);
  const left = 24;
  const right = Math.max(80, route.canonicalName.length * 7 + 16);
  const width = left + right;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="Pi Index: ${name}"><title>Pi Index: ${name}</title><linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient><clipPath id="r"><rect width="${width}" height="20" rx="3"/></clipPath><g clip-path="url(#r)"><path fill="#555" d="M0 0h${left}v20H0z"/><path fill="#187a45" d="M${left} 0h${right}v20H${left}z"/><path fill="url(#s)" d="M0 0h${width}v20H0z"/></g><svg x="4" y="2" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <rect width="16" height="16" rx="4.5" fill="#effbf2"/>
    <circle cx="5.2" cy="3.5" r="1.5" fill="#009b59"/>
    <rect x="3.7" y="6" width="3" height="8" rx=".85" fill="#009b59"/>
    <g transform="translate(10.3 1.85) rotate(12)" fill="#83bc16">
      <rect width="3" height="3" rx=".8"/>
      <rect y="4.1" width="3" height="7.6" rx=".8"/>
    </g>
  </svg><g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11"><text x="${left + right / 2}" y="14">${name}</text></g></svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' } });
}
