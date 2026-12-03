// Live GitHub data with snapshot fallback. Curated copy in content/ always wins for descriptions.
const OWNER = 'Nileshsrv';

interface SnapRepo {
  name: string;
  pushed_at: string;
}

let snapshot: Promise<SnapRepo[]> | null = null;
function loadSnapshot(): Promise<SnapRepo[]> {
  snapshot ??= fetch('/repos.json')
    .then((r) => (r.ok ? r.json() : { repos: [] }))
    .then((j: { repos?: SnapRepo[] }) => j.repos ?? [])
    .catch(() => []);
  return snapshot;
}

const pushedCache = new Map<string, Promise<{ date: string; source: 'live' | 'snapshot' } | null>>();

export function lastUpdated(repo: string) {
  let p = pushedCache.get(repo);
  if (!p) {
    p = fetch(`https://api.github.com/repos/${OWNER}/${repo}`, { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { pushed_at?: string }) => {
        if (!j.pushed_at) throw new Error('no date');
        return { date: j.pushed_at, source: 'live' as const };
      })
      .catch(async () => {
        const snap = await loadSnapshot();
        const hit = snap.find((r) => r.name.toLowerCase() === repo.toLowerCase());
        return hit ? { date: hit.pushed_at, source: 'snapshot' as const } : null;
      });
    pushedCache.set(repo, p);
  }
  return p;
}

export type ReadmeResult = { md: string; source: 'live' | 'snapshot' } | null;

export async function fetchReadme(repo: string): Promise<ReadmeResult> {
  try {
    const r = await fetch(`https://api.github.com/repos/${OWNER}/${repo}/readme`, {
      headers: { Accept: 'application/vnd.github.raw' },
    });
    if (!r.ok) throw new Error(String(r.status));
    return { md: await r.text(), source: 'live' };
  } catch {
    try {
      const r = await fetch(`/readmes/${repo.toLowerCase()}.md`);
      const ct = r.headers.get('content-type') ?? '';
      if (!r.ok || ct.includes('text/html')) throw new Error('missing');
      return { md: await r.text(), source: 'snapshot' };
    } catch {
      return null;
    }
  }
}

export const rawBase = (repo: string) => `https://raw.githubusercontent.com/${OWNER}/${repo}/HEAD/`;
export const blobBase = (repo: string) => `https://github.com/${OWNER}/${repo}/blob/HEAD/`;

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
