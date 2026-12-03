// Snapshots public GitHub repos for Nileshsrv into public/repos.json.
// Must NEVER fail the build: any error keeps the previous file and exits 0.
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'public', 'repos.json');
const URL = 'https://api.github.com/users/Nileshsrv/repos?per_page=100&sort=pushed';
// Only repos the curated content links to are kept (everything else, e.g.
// Checklist/Agri, never reaches the site). Lowercased names.
const ALLOW = new Set(['exoshock', 'mb-target-gps', 'walle-eve', 'thockflow', 'jio-saavn-extension', 'saavlay']);
const readmeDir = resolve(root, 'public', 'readmes');

async function keepPrevious(reason) {
  try {
    await readFile(out, 'utf8');
    console.warn(`[snapshot-repos] ${reason}; keeping previous public/repos.json`);
  } catch {
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, JSON.stringify({ fetchedAt: null, repos: [] }, null, 2) + '\n');
    console.warn(`[snapshot-repos] ${reason}; wrote empty public/repos.json`);
  }
}

try {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-snapshot' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(URL, { headers, signal: ctrl.signal });
  clearTimeout(t);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('unexpected payload');
  const repos = data
    .filter((r) => !r.private && ALLOW.has(String(r.name).toLowerCase()))
    .map((r) => ({
      name: r.name,
      description: r.description,
      language: r.language,
      pushed_at: r.pushed_at,
      html_url: r.html_url,
      homepage: r.homepage || null,
      topics: Array.isArray(r.topics) ? r.topics : [],
    }));
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, JSON.stringify({ fetchedAt: new Date().toISOString(), repos }, null, 2) + '\n');
  console.log(`[snapshot-repos] wrote ${repos.length} repos`);
  // README snapshots: best effort, each independent; failures keep old files.
  await mkdir(readmeDir, { recursive: true });
  for (const r of repos) {
    try {
      const c = new AbortController();
      const tt = setTimeout(() => c.abort(), 8000);
      const rr = await fetch(`https://api.github.com/repos/Nileshsrv/${r.name}/readme`, {
        headers: { ...headers, Accept: 'application/vnd.github.raw' },
        signal: c.signal,
      });
      clearTimeout(tt);
      if (!rr.ok) throw new Error(`HTTP ${rr.status}`);
      await writeFile(resolve(readmeDir, `${r.name.toLowerCase()}.md`), await rr.text());
    } catch (e) {
      console.warn(`[snapshot-repos] README ${r.name}: ${e instanceof Error ? e.message : e}; keeping previous`);
    }
  }
} catch (err) {
  await keepPrevious(err instanceof Error ? err.message : String(err)).catch(() => {});
}
process.exit(0);
