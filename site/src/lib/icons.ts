import { lineStill, type KubaiIconData } from 'kubai-icons/runtime';

import arrowLeft from 'kubai-icons/line/icons/arrow-left';
import arrowRight from 'kubai-icons/line/icons/arrow-right';
import arrowUpRight from 'kubai-icons/line/icons/arrow-up-right';
import check from 'kubai-icons/line/icons/check';
import chevronRight from 'kubai-icons/line/icons/chevron-right';
import clock from 'kubai-icons/line/icons/clock';
import closedCaption from 'kubai-icons/line/icons/closed-caption';
import copy from 'kubai-icons/line/icons/copy';
import download from 'kubai-icons/line/icons/download';
import fullscreen from 'kubai-icons/line/icons/fullscreen';
import globe from 'kubai-icons/line/icons/globe';
import layoutGrid from 'kubai-icons/line/icons/layout-grid';
import moon from 'kubai-icons/line/icons/moon';
import play from 'kubai-icons/line/icons/play';
import plus from 'kubai-icons/line/icons/plus';
import search from 'kubai-icons/line/icons/search';
import shieldCheck from 'kubai-icons/line/icons/shield-check';
import star from 'kubai-icons/line/icons/star';
import sun from 'kubai-icons/line/icons/sun';
import xMark from 'kubai-icons/line/icons/x';

const kubaiSpriteIcons = {
  search,
  arrow: arrowUpRight,
  'arrow-right': arrowRight,
  'arrow-left': arrowLeft,
  copy,
  check,
  plus,
  globe,
  grid: layoutGrid,
  chevron: chevronRight,
  close: xMark,
  star,
  download,
  sun,
  moon,
  'shield-check': shieldCheck,
  clock,
  play,
  captions: closedCaption,
  fullscreen,
} satisfies Record<string, KubaiIconData>;

const GITHUB_PATH =
  'M9 19c-4.3 1.3-4.3-2-6-2m12 5v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 19 4.77 5.07 5.07 0 0 0 18.91 1S17.73.65 15 2.48a13.38 13.38 0 0 0-7 0C5.27.65 4.09 1 4.09 1A5.07 5.07 0 0 0 4 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 8 18.13V22';

export type IconName = keyof typeof kubaiSpriteIcons | 'github';

export type SpriteSymbol = {
  name: IconName;
  bodyHtml: string;
};

let cachedSprite: { defsHtml: string; symbols: SpriteSymbol[] } | undefined;

export function getSpriteData(): { defsHtml: string; symbols: SpriteSymbol[] } {
  if (cachedSprite) return cachedSprite;

  const defs: string[] = [];
  const symbols: SpriteSymbol[] = [];

  for (const [name, mod] of Object.entries(kubaiSpriteIcons) as [keyof typeof kubaiSpriteIcons, KubaiIconData][]) {
    const rawSvg = lineStill(mod.line!, { s: 1.85, color: 'currentColor', id: `ki-sp-${name}` });
    const inner = rawSvg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const bodyHtml = inner.replace(/<defs>([\s\S]*?)<\/defs>/g, (_match, content: string) => {
      if (content) defs.push(content);
      return '';
    });
    symbols.push({ name, bodyHtml });
  }

  symbols.push({
    name: 'github',
    bodyHtml: `<path d="${GITHUB_PATH}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>`,
  });

  cachedSprite = { defsHtml: defs.join(''), symbols };
  return cachedSprite;
}
