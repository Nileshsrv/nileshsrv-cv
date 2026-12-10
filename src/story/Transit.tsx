import { lazy, Suspense, useEffect, useState } from 'react';
import { monologue, sceneById, stations, archive } from '../content/story';
import { projects, type Project } from '../content/projects';
import { blockById } from '../content/blocks';
import { Video } from './Video';
import { Chyron, SceneTitle, Tags } from './bits';

const ReadmeDrawer = lazy(() => import('../ui/ReadmeDrawer'));

const byId = (id: string) => projects.find((p) => p.id === id)!;
const LINE_TONES = ['red', 'green', 'amber', 'violet'] as const;

function Station({ p, i, onReadme }: { p: Project; i: number; onReadme: (p: Project) => void }) {
  const code = String(i + 1).padStart(2, '0');
  const tone = LINE_TONES[i % LINE_TONES.length];
  return (
    <article className={`station station--${tone}`} aria-labelledby={`stn-${p.id}`}>
      <span className="station__ghost" aria-hidden="true">{code}</span>
      <header className="station__sign mono">
        <span className="station__code">STN {code}</span>
        <span className="station__line">{blockById(p.block).title}</span>
      </header>
      <h3 id={`stn-${p.id}`} className="station__name">{p.name}</h3>
      <Tags badges={p.badges} />
      <p className="station__what">{p.what}</p>
      <ul className="stack" aria-label="Stack">
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <div className="station__links">
        {p.repo && (
          <a className="pill" href={p.repo} target="_blank" rel="noopener noreferrer">
            Repo ↗
          </a>
        )}
        {p.live && (
          <a className="pill pill--hot" href={p.live} target="_blank" rel="noopener noreferrer">
            Live demo ↗
          </a>
        )}
        {p.readme && (
          <button type="button" className="pill" onClick={() => onReadme(p)}>
            Read README
          </button>
        )}
        {!p.repo && <span className="pill pill--ghost mono">private build</span>}
      </div>
    </article>
  );
}

export function Transit() {
  const scene = sceneById('transit');
  const [readme, setReadme] = useState<Project | null>(null);
  const [at, setAt] = useState(-1);
  const list = stations.map(byId);

  // Story.tsx fires this as each station slides into the middle of the window.
  useEffect(() => {
    const on = (e: Event) => setAt((e as CustomEvent<{ i: number }>).detail.i);
    window.addEventListener('nks:station', on);
    return () => window.removeEventListener('nks:station', on);
  }, []);

  return (
    <>
      <section id="transit" className="scene transit" aria-labelledby="transit-h">
        <div className="transit__pin">
          <div className="transit__bg">
            <Video name="transit" />
            <div className="tint tint--dark" />
          </div>
          <Chyron scene={scene} />
          <div className="linemap" aria-hidden="true">
            <span className="linemap__label mono">
              LINE 1{at >= 0 && list[at] ? <span className="linemap__now"> · {list[at]!.name.split(':')[0]}</span> : null}
            </span>
            <div className="linemap__rail">
              <span className="linemap__fill" />
              {list.map((p, i) => (
                <span key={p.id} className={`linemap__stop${i === at ? ' is-at' : ''}${i < at ? ' is-past' : ''}`} title={p.name}>
                  <i />
                  <em className="mono">{String(i + 1).padStart(2, '0')}</em>
                </span>
              ))}
            </div>
          </div>
          <div className="transit__track">
            <div className="transit__intro">
              <SceneTitle scene={scene} id="transit-h" />
              <p className="transit__head">{monologue.transit.head}</p>
              <p className="voice">{monologue.transit.sub}</p>
              <span className="transit__arrow mono" aria-hidden="true">→ → →</span>
            </div>
            {list.map((p, i) => (
              <Station key={p.id} p={p} i={i} onReadme={setReadme} />
            ))}
            <div className="transit__end">
              <p className="mono">TERMINUS</p>
              <p className="transit__endline">Doors open on the right.</p>
            </div>
          </div>
          <div className="doors" aria-hidden="true">
            <div className="door door--l">
              <span className="door__window" />
              <span className="door__stripe" />
            </div>
            <div className="door door--r">
              <span className="door__window" />
              <span className="door__stripe" />
            </div>
            <p className="doors__text mono">{monologue.commute.doors}</p>
          </div>
        </div>
      </section>

      <section className="archive" aria-labelledby="archive-h">
        <div className="wrap">
          <h2 id="archive-h" className="archive__h">
            <span className="mono">Other stops</span> on the line
          </h2>
          <ul className="archive__list">
            {archive.map(byId).map((p) => (
              <li key={p.id} className="archive__row">
                <span className="archive__name">{p.name}</span>
                <span className="archive__what">
                  {p.what}
                  {p.lines && (
                    <span className="archive__lines">
                      {p.lines.map((l) => (
                        <span key={l}>{l}</span>
                      ))}
                    </span>
                  )}
                </span>
                <span className="archive__meta mono">
                  <Tags badges={p.badges} />
                  {p.stack.join(' · ')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {readme && (
        <Suspense fallback={null}>
          <ReadmeDrawer project={readme} onClose={() => setReadme(null)} />
        </Suspense>
      )}
    </>
  );
}
