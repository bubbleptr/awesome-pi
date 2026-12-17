import type { Locale } from './catalog';

export function formatCount(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : 'en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 24 * 60 * 60 * 1000;

export function parseUtcDay(date: string | null | undefined): number | null {
  if (!date) return null;
  const match = ISO_DATE.exec(date.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const ms = Date.UTC(year, month, day);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month || check.getUTCDate() !== day) return null;
  return ms;
}

export function isRecentlyAdded(date: string | null, referenceDate: string, windowDays = 14): boolean {
  const targetMs = parseUtcDay(date);
  const refMs = parseUtcDay(referenceDate);
  if (targetMs === null || refMs === null) return false;
  const diffDays = Math.floor((refMs - targetMs) / DAY_MS);
  return diffDays >= 0 && diffDays <= windowDays;
}
