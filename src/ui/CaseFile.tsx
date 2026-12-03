import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import type { Badge, Project } from '../content/projects';
import { fmtDate, lastUpdated } from './github';

const ReadmeDrawer = lazy(() => import('./ReadmeDrawer'));

const BADGE_CLASS: Record<Badge, string> = {
  'OPEN SOURCE': 'badge--open',
  PRIVATE: 'badge--private',
  FINALIST: 'badge--final',
  'PRE-FINAL': 'badge--pre',
  SELECTED: 'badge--selected',
  'LIVE DEMO': 'badge--live',
};

export function Badges({ badges }: { badges: Badge[] }) {
  if (!badges.length) return null;
  return (
    <ul className="badges" aria-label="Status">
      {badges.map((b) => (
        <li key={b} className={`badge ${BADGE_CLASS[b]}`}>
          {b}
        </li>
      ))}
    </ul>
  );
}

interface Props {
  project: Project;
  highlight?: string[];
  startOpen?: boolean;
  onOpenCase: () => void;
}

export function CaseFile({ project: p, highlight = [], startOpen = false, onOpenCase }: Props) {
  const [open, setOpen] = useState(startOpen);
  const [readme, setReadme] = useState(false);
  const [updated, setUpdated] = useState<{ date: string; source: 'live' | 'snapshot' } | null>(null);
  const detailId = useId();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (startOpen) {
      setOpen(true);
      ref.current?.scrollIntoView({ block: 'start' });
      onOpenCase();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startOpen]);

  useEffect(() => {
    if (!open || !p.repoName) return;
    let alive = true;
    void lastUpdated(p.repoName).then((u) => alive && setUpdated(u));
    return () => {
      alive = false;
    };
  }, [open, p.repoName]);

  const toggle = () => {
    setOpen((o) => !o);
    if (!open) onOpenCase();
  };

  return (
    <article ref={ref} className={`case${open ? ' is-open' : ''}${startOpen ? ' is-focus' : ''}`} aria-labelledby={`${detailId}-h`}>
      <header className="case__head">
        <h3 id={`${detailId}-h`}>{p.name}</h3>
        <Badges badges={p.badges} />
      </header>
      <p className="case__what">{p.what}</p>
      <ul className="chips" aria-label="Stack">
        {p.stack.map((s) => (
          <li key={s} className={`chip${highlight.includes(s) ? ' is-hit' : ''}`}>
            {s}
          </li>
        ))}
      </ul>
      <button type="button" className="case__toggle btn btn--ghost" aria-expanded={open} aria-controls={detailId} onClick={toggle}>
        {open ? '− Close case file' : '+ Open case file'}
      </button>
      <div id={detailId} className="case__detail" hidden={!open}>
        {p.lines && (
          <ul className="case__lines">
            {p.lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        )}
        {p.detail.map((d) => (
          <p key={d}>{d}</p>
        ))}
        {!p.repo && p.badges.includes('PRIVATE') && <p className="silk">Private build · no public repository</p>}
        {(p.repo || p.live) && (
          <div className="case__links">
            {p.repo && (
              <a className="btn" href={p.repo} target="_blank" rel="noopener noreferrer">
                Repository ↗
              </a>
            )}
            {p.live && (
              <a className="btn" href={p.live} target="_blank" rel="noopener noreferrer">
                Live demo ↗
              </a>
            )}
            {p.readme && p.repoName && (
              <button type="button" className="btn btn--primary" onClick={() => setReadme(true)}>
                Read live README
              </button>
            )}
          </div>
        )}
        {updated && (
          <p className="silk case__updated">
            Last pushed {fmtDate(updated.date)} · {updated.source === 'live' ? 'live from GitHub' : 'build snapshot'}
          </p>
        )}
      </div>
      {readme && (
        <Suspense fallback={null}>
          <ReadmeDrawer project={p} onClose={() => setReadme(false)} />
        </Suspense>
      )}
    </article>
  );
}
