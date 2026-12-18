import { createHash } from 'node:crypto';
import archive from '../data/curation.json';
import type { Resource } from './catalog';
import { parseUtcDay } from './card-format';

// Only the trusted base branch supplies attestations. An applicant's PR body,
// stars and self-reported test results never constitute a verification.
export type Verification = {
  fingerprint: string;
  version: string;
  gitHead: string;
  verifiedOn: string;
  review: string; // evidence of the Pi integration, added value, setup and boundaries
  behavior?: 'unit' | 'integration';
  checks?: string;
  reproduction?: string;
};

export function fingerprint(resource: Resource): string {
  const { kind, name, url, install, categories, descriptions: { en, zh } } = resource;
  return createHash('sha256').update(JSON.stringify([kind, name, url, install, categories, en, zh])).digest('hex');
}

function evidenceUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.startsWith('https://')) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password && !url.port && !/\s/.test(value);
  } catch { return false; }
}

// JSON imports widen literal union types. Validate the archive at build time
// so a malformed assertion cannot silently add points to the directory.
function isRecord(value: unknown): value is Verification {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<Verification>;
  return typeof data.fingerprint === 'string' && /^[a-f0-9]{64}$/.test(data.fingerprint)
    && typeof data.version === 'string' && typeof data.gitHead === 'string'
    && typeof data.verifiedOn === 'string' && evidenceUrl(data.review)
    && (data.behavior === undefined || data.behavior === 'unit' || data.behavior === 'integration')
    && (data.checks === undefined || evidenceUrl(data.checks))
    && (data.reproduction === undefined || evidenceUrl(data.reproduction));
}

const records = (archive as unknown[]).map(value => {
  if (!isRecord(value)) throw new Error('Invalid record in curation.json');
  return value;
});

export function verificationFor(resource: Resource, entries: Verification[] = records): Verification | null {
  const key = fingerprint(resource);
  const matches = entries.filter(record => record.fingerprint === key);
  if (matches.length !== 1) return null;
  const item = matches[0];
  if (!isRecord(item) || !/^\d+\.\d+\.\d+$/.test(item.version) || !/^[a-f0-9]{40}$/.test(item.gitHead)
    || parseUtcDay(item.verifiedOn) === null || item.verifiedOn > new Date().toISOString().slice(0, 10)) return null;
  return item;
}

// A verified integration, setup, comparison, limits, integration tests,
// passing checks and an independent reproduction already account for 80/100.
// Never infer an endorsement from the PR score or its current popularity alone.
export function featuredFor(resource: Resource, entries: Verification[] = records) {
  const proof = verificationFor(resource, entries);
  if (!proof || proof.behavior !== 'integration' || !evidenceUrl(proof.checks)
    || !evidenceUrl(proof.reproduction) || proof.reproduction === proof.checks) return null;
  return { version: proof.version, url: proof.reproduction };
}
