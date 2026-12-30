import { createHmac, timingSafeEqual } from 'node:crypto';
import { catalogCommentReader } from './comment';

export type EvidenceCache = {
  read(input: string): Promise<number[] | null>;
  seal(input: string, lines: number[]): string;
};

type Env = Record<string, string | undefined>;
type Fetch = (url: string, options: RequestInit) => Promise<Response>;

export function githubEvidenceCache(key: string, env: Env = process.env, request: Fetch = fetch): EvidenceCache | undefined {
  const { GITHUB_REPOSITORY: repo = '', PR_NUMBER: pr = '', GITHUB_TOKEN: token = '' } = env;
  if (!key || !/^[1-9]\d*$/.test(pr)) return;
  const readComment = catalogCommentReader(repo, Number(pr), token, request);
  if (!readComment) return;

  // Bind references to this PR and the exact extraction inputs. A cached location is never an approval.
  const sign = (input: string, data: string) => createHmac('sha256', key)
    .update(JSON.stringify(['pi-index:evidence', repo, pr, input, data])).digest();
  function seal(input: string, lines: number[]) {
    if (!Array.isArray(lines) || !lines.length || lines.length > 64 ||
      ![...lines].every(n => Number.isInteger(n) && n >= 0 && n <= 65536)) throw Error('Invalid evidence references.');
    const data = 'v1.' + lines.join('.');
    return data + '.' + sign(input, data).toString('hex');
  }
  const read = async (input: string) => {
    const body = await readComment().catch(() => undefined);
    const markers = body?.split('\n').filter(line => line.startsWith('<!-- pi-index:evidence '));
    if (markers?.length !== 1) return null;
    const match = markers[0].match(/^<!-- pi-index:evidence (v1(?:\.\d{1,5}){1,64})\.([a-f0-9]{64}) -->$/);
    if (!match || !timingSafeEqual(sign(input, match[1]), Buffer.from(match[2], 'hex'))) return null;
    const lines = match[1].split('.').slice(1).map(Number);
    return lines.every(n => n <= 65536) ? lines : null;
  };
  return { read, seal };
}
