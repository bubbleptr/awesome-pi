import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';

const talkDirectory = new URL('./src/data/talks/', import.meta.url);
const mediaProxy = Object.fromEntries(readdirSync(talkDirectory).filter(file => file.endsWith('.json')).map(file => {
  const talk = JSON.parse(readFileSync(new URL(file, talkDirectory), 'utf8'));
  const video = new URL(talk.video);
  if (!/^[a-z0-9-]+$/.test(talk.slug) || video.origin !== 'https://video.twimg.com') {
    throw new Error(`Invalid talk media source: ${file}`);
  }
  return [`^/__talk-media/${talk.slug}\\.mp4$`, {
    target: video.origin,
    changeOrigin: true,
    rewrite: () => `${video.pathname}${video.search}`,
    configure: proxy => {
      proxy.on('proxyReq', request => {
        for (const header of ['cookie', 'authorization', 'referer', 'origin']) request.removeHeader(header);
      });
    },
  }];
}));

const statsSnapshot = JSON.parse(readFileSync(new URL('./src/data/stats.json', import.meta.url), 'utf8'));
const homeLastmod = new Date(statsSnapshot.generatedAt).toISOString();

const lastmodByPath = new Map([
  ['/', homeLastmod],
  ['/zh/', homeLastmod],
]);

let latestEditorialIso = '';
for (const kind of ['packages', 'categories', 'topics']) {
  const dir = new URL(`./src/data/${kind}/`, import.meta.url);
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const data = JSON.parse(readFileSync(new URL(file, dir), 'utf8'));
    const dates = data.resources.map(r => r.verification.date).filter(d => /^\d{4}-\d{2}-\d{2}/.test(d)).sort();
    const latest = dates.at(-1);
    if (latest) {
      const iso = new Date(`${latest}T00:00:00.000Z`).toISOString();
      if (iso > latestEditorialIso) latestEditorialIso = iso;
      lastmodByPath.set(`/${kind}/${data.slug}/`, iso);
      lastmodByPath.set(`/zh/${kind}/${data.slug}/`, iso);
    }
  }
}

let latestTalkIso = '';
for (const file of readdirSync(talkDirectory).filter(f => f.endsWith('.json'))) {
  const talk = JSON.parse(readFileSync(new URL(file, talkDirectory), 'utf8'));
  const iso = new Date(talk.uploadedAt).toISOString();
  if (iso > latestTalkIso) latestTalkIso = iso;
  lastmodByPath.set(`/talks/${talk.slug}/`, iso);
  lastmodByPath.set(`/zh/talks/${talk.slug}/`, iso);
}

const guidesLastmod = latestEditorialIso || homeLastmod;
const talksLastmod = latestTalkIso || homeLastmod;
const siteLastmod = [homeLastmod, guidesLastmod, talksLastmod].sort().at(-1);

lastmodByPath.set('/guides/', guidesLastmod);
lastmodByPath.set('/zh/guides/', guidesLastmod);
lastmodByPath.set('/talks/', talksLastmod);
lastmodByPath.set('/zh/talks/', talksLastmod);
lastmodByPath.set('/about/', siteLastmod);
lastmodByPath.set('/zh/about/', siteLastmod);
lastmodByPath.set('/methodology/', siteLastmod);
lastmodByPath.set('/zh/methodology/', siteLastmod);

export default defineConfig({
  site: 'https://piindex.dev',
  output: 'static',
  devToolbar: { enabled: false },
  vite: { server: { proxy: mediaProxy } },
  integrations: [
    sitemap({
      filter: page => !page.includes('catalog.json') && !page.includes('search-index.json') && !page.includes('llms.txt') && !page.endsWith('/404/') && !page.endsWith('/404.html'),
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          zh: 'zh-CN',
        },
      },
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        return {
          ...item,
          lastmod: lastmodByPath.get(pathname) ?? siteLastmod,
        };
      },
    }),
  ],
});
