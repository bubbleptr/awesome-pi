import type { KubaiIconData } from 'kubai-icons/runtime';
import type { ResourceKind } from './catalog';

import badgeVerifiedLayered from 'kubai-icons/icons/badge-verified';
import cloudSyncLayered from 'kubai-icons/icons/cloud-sync';
import folderSearchLayered from 'kubai-icons/icons/folder-search';
import globeSearchLayered from 'kubai-icons/icons/globe-search';
import layoutDashboardLayered from 'kubai-icons/icons/layout-dashboard';
import networkLayered from 'kubai-icons/icons/network';
import paletteLayered from 'kubai-icons/icons/palette';
import plugLayered from 'kubai-icons/icons/plug';
import podcastLayered from 'kubai-icons/icons/podcast';
import routeLayered from 'kubai-icons/icons/route';

import bookOpenDuotone from 'kubai-icons/duotone/icons/book-open';
import cloudSyncDuotone from 'kubai-icons/duotone/icons/cloud-sync';
import codeDuotone from 'kubai-icons/duotone/icons/code';
import compassDuotone from 'kubai-icons/duotone/icons/compass';
import layersDuotone from 'kubai-icons/duotone/icons/layers';
import layoutGridDuotone from 'kubai-icons/duotone/icons/layout-grid';
import notebookDuotone from 'kubai-icons/duotone/icons/notebook';
import packageDuotone from 'kubai-icons/duotone/icons/package';
import paintbrushDuotone from 'kubai-icons/duotone/icons/paintbrush';
import podcastDuotone from 'kubai-icons/duotone/icons/podcast';
import slidersDuotone from 'kubai-icons/duotone/icons/sliders';
import sparklesDuotone from 'kubai-icons/duotone/icons/sparkles';
import terminalDuotone from 'kubai-icons/duotone/icons/terminal';
import usersDuotone from 'kubai-icons/duotone/icons/users';

import globeLine from 'kubai-icons/line/icons/globe';
import moonLine from 'kubai-icons/line/icons/moon';
import plusLine from 'kubai-icons/line/icons/plus';
import sunLine from 'kubai-icons/line/icons/sun';

// Deep-import only the icons Pi Index uses so Vite/Astro never pulls the 3,168-icon barrel.
export const layeredIcons = {
  'cloud-sync': cloudSyncLayered,
  route: routeLayered,
  network: networkLayered,
  'globe-search': globeSearchLayered,
  'layout-dashboard': layoutDashboardLayered,
  palette: paletteLayered,
  plug: plugLayered,
  podcast: podcastLayered,
  'badge-verified': badgeVerifiedLayered,
  'folder-search': folderSearchLayered,
} satisfies Record<string, KubaiIconData>;

export const duotoneIcons = {
  compass: compassDuotone,
  'book-open': bookOpenDuotone,
  podcast: podcastDuotone,
  'layout-grid': layoutGridDuotone,
  package: packageDuotone,
  paintbrush: paintbrushDuotone,
  code: codeDuotone,
  'cloud-sync': cloudSyncDuotone,
  terminal: terminalDuotone,
  layers: layersDuotone,
  users: usersDuotone,
  sliders: slidersDuotone,
  notebook: notebookDuotone,
  sparkles: sparklesDuotone,
} satisfies Record<string, KubaiIconData>;

export const lineIcons = {
  globe: globeLine,
  sun: sunLine,
  moon: moonLine,
  plus: plusLine,
} satisfies Record<string, KubaiIconData>;

export type LayeredIconName = keyof typeof layeredIcons;
export type DuotoneIconName = keyof typeof duotoneIcons;
export type LineIconName = keyof typeof lineIcons;
export type KubaiStyle = 'layered' | 'duotone' | 'line';
export type KubaiTone = 'emerald' | 'teal' | 'sky' | 'violet' | 'rose';

export function getKubaiIcon(style: 'layered', name: LayeredIconName): KubaiIconData;
export function getKubaiIcon(style: 'duotone', name: DuotoneIconName): KubaiIconData;
export function getKubaiIcon(style: 'line', name: LineIconName): KubaiIconData;
export function getKubaiIcon(style: KubaiStyle, name: string): KubaiIconData;
export function getKubaiIcon(style: KubaiStyle, name: string): KubaiIconData {
  if (style === 'layered') return layeredIcons[name as LayeredIconName];
  if (style === 'duotone') return duotoneIcons[name as DuotoneIconName];
  return lineIcons[name as LineIconName];
}

export function resolveKubaiIcon(key: string): KubaiIconData | undefined {
  const idx = key.indexOf(':');
  if (idx === -1) return undefined;
  const style = key.slice(0, idx) as KubaiStyle;
  const name = key.slice(idx + 1);
  if (style === 'layered') return layeredIcons[name as LayeredIconName];
  if (style === 'duotone') return duotoneIcons[name as DuotoneIconName];
  if (style === 'line') return lineIcons[name as LineIconName];
  return undefined;
}

const GUIDE_VISUALS: Record<string, { icon: LayeredIconName; tone: KubaiTone }> = {
  'pi-durable': { icon: 'cloud-sync', tone: 'emerald' },
  jev: { icon: 'route', tone: 'violet' },
  subagents: { icon: 'network', tone: 'violet' },
  'tintinweb-pi-subagents': { icon: 'network', tone: 'violet' },
  'web-access-search': { icon: 'globe-search', tone: 'sky' },
  'pi-web-access': { icon: 'globe-search', tone: 'sky' },
  'ui-enhancement': { icon: 'layout-dashboard', tone: 'teal' },
  themes: { icon: 'palette', tone: 'rose' },
  'pi-mcp-adapter': { icon: 'plug', tone: 'sky' },
};

export function guideVisual(slug: string): { icon: LayeredIconName; tone: KubaiTone } {
  return GUIDE_VISUALS[slug] ?? { icon: 'badge-verified', tone: 'emerald' };
}

const KIND_VISUALS: Record<ResourceKind | 'all', { icon: DuotoneIconName; tone: KubaiTone }> = {
  all: { icon: 'layout-grid', tone: 'emerald' },
  packages: { icon: 'package', tone: 'emerald' },
  themes: { icon: 'paintbrush', tone: 'rose' },
  integrations: { icon: 'code', tone: 'sky' },
  durable: { icon: 'cloud-sync', tone: 'emerald' },
  clients: { icon: 'terminal', tone: 'sky' },
  distributions: { icon: 'layers', tone: 'violet' },
  community: { icon: 'users', tone: 'rose' },
};

export function kindVisual(kind: ResourceKind | 'all'): { icon: DuotoneIconName; tone: KubaiTone } {
  return KIND_VISUALS[kind];
}
