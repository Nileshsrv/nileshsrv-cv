import { useEffect } from 'react';
import { spareTime } from '../content/story';
import '../styles/plain.css';
import { identity, experience, research, education } from '../content/identity';
import { blocks } from '../content/blocks';
import { projectsFor } from '../content/projects';
import { unlocks, beyondTheLab } from '../content/achievements';
import { skills } from '../content/skills';
import { Badges } from '../ui/CaseFile';

/** Conventional, fully accessible page built from the same content files. No game layer. */
export default function PlainPage({ onFieldManual }: { onFieldManual: () => void }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const projectBlocks = blocks.filter((b) => projectsFor(b.id).length > 0);

  return (
    <div className="plain grid-bg">
      <a className="skip-link" href="#plain-main" onClick={(e) => {
        e.preventDefault();
        document.getElementById('plain-main')?.focus();
      }}>
        Skip to content
      </a>
      <header className="plain__header">
        <div className="plain__wrap plain__top">
          <span className="silk">{identity.site}</span>
          <button type="button" className="btn" onClick={onFieldManual}>
            Switch to story mode
          </button>
        </div>
        <div className="plain__wrap plain__hero">
          <h1>{identity.name}</h1>
          <p className="plain__tag">{identity.tagline}</p>
          <p className="caption plain__sub">{identity.subline}</p>
          <p>{identity.bio}</p>
          <p className="plain__meta">
            {identity.based} · {identity.studying}
          </p>
          <nav aria-label="Sections" className="plain__nav">
            <ul>
              {[
                ['experience', 'Experience'],
                ['research', 'Research'],
                ['projects', 'Projects'],
                ['achievements', 'Achievements'],
                ['skills', 'Skills'],
                ['education', 'Education'],
                ['contact', 'Contact'],
              ].map(([id, label]) => (
                <li key={id}>
                  <a href={`#plain`} onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(`p-${id}`)?.scrollIntoView();
                  }}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="plain-main" tabIndex={-1} className="plain__wrap">
        <section id="p-experience" aria-labelledby="h-exp">
          <h2 id="h-exp">Experience</h2>
          {experience.map((e) => (
            <article key={e.org} className="plain__card">
              <h3>{e.role}</h3>
              <p className="plain__meta">
                {e.org} · {e.period}
              </p>
              <p>{e.summary}</p>
              <ul>
                {e.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section id="p-research" aria-labelledby="h-res">
          <h2 id="h-res">Research</h2>
          <article className="plain__card">
            <h3>Paper selected · {research.venue}</h3>
            <p className="plain__meta">
              {research.dates} · {research.place}
            </p>
            <p>{research.note}</p>
          </article>
        </section>

        <section id="p-projects" aria-labelledby="h-proj">
          <h2 id="h-proj">Projects</h2>
          {projectBlocks.map((b) => (
            <section key={b.id} aria-labelledby={`h-${b.id}`} className="plain__group">
              <h3 id={`h-${b.id}`}>
                {b.title[0]}{b.title.slice(1).toLowerCase()} <span className="plain__meta">— {b.hook}</span>
              </h3>
              <div className="plain__grid">
                {projectsFor(b.id).map((p) => (
                  <article key={p.id} className="plain__card">
                    <h4>{p.name}</h4>
                    <Badges badges={p.badges} />
                    <p>{p.what}</p>
                    {p.lines && (
                      <ul>
                        {p.lines.map((l) => (
                          <li key={l}>{l}</li>
                        ))}
                      </ul>
                    )}
                    <p className="plain__meta">{p.stack.join(' · ')}</p>
                    {(p.repo || p.live) && (
                      <p className="plain__links">
                        {p.repo && <a href={p.repo} rel="noopener">Repository<span className="sr-only"> for {p.name}</span></a>}
                        {p.live && <a href={p.live} rel="noopener">Live demo<span className="sr-only"> for {p.name}</span></a>}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </section>

        <section id="p-achievements" aria-labelledby="h-ach">
          <h2 id="h-ach">Achievements</h2>
          <ul className="plain__list">
            {unlocks.map((u) => (
              <li key={u.title}>
                <strong>{u.title}</strong>
                {u.note ? ` — ${u.note}` : ''}
              </li>
            ))}
          </ul>
          <h3>Beyond the lab</h3>
          <ul className="plain__list">
            {beyondTheLab.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </section>

        <section id="p-skills" aria-labelledby="h-sk">
          <h2 id="h-sk">Skills</h2>
          <dl className="plain__skills">
            {skills.map((g) => (
              <div key={g.id}>
                <dt>{g.label}</dt>
                <dd>{g.tools.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="p-education" aria-labelledby="h-edu">
          <h2 id="h-edu">Education</h2>
          <ul className="plain__list">
            {education.map((e) => (
              <li key={e.what}>
                <strong>{e.what}</strong>, {e.where} ({e.when})
              </li>
            ))}
          </ul>
          <p className="plain__meta">Campus: {identity.campus.join(' · ')}</p>
        </section>

        <section id="p-spare" aria-labelledby="h-spare">
          <h2 id="h-spare">Off the clock</h2>
          <ul className="plain__list">
            <li>Music: {spareTime.music.line} Plays {spareTime.music.plays.join(', ').toLowerCase()}.</li>
            <li>Cricket: {spareTime.cricket.line}</li>
            <li>Badminton.</li>
            <li>Adventure: {spareTime.travel.line}</li>
          </ul>
        </section>

        <section id="p-contact" aria-labelledby="h-con">
          <h2 id="h-con">Contact</h2>
          <ul className="plain__list">
            <li>
              Email: <a href={`mailto:${identity.email}`}>{identity.email}</a>
            </li>
            <li>
              LinkedIn: <a href={identity.linkedin} rel="me noopener">nilesh-kumar-srivastava</a>
            </li>
            <li>
              GitHub: <a href={identity.github.url} rel="me noopener">{identity.github.handle}</a>
            </li>
            <li>
              Instagram: <a href={identity.instagram.url} target="_blank" rel="me noopener noreferrer">@{identity.instagram.handle}</a>
            </li>
            <li>
              <a href={identity.resume}>Résumé (PDF)</a>
            </li>
          </ul>
        </section>
      </main>
      <footer className="plain__wrap plain__footer">
        <p className="plain__meta">
          {identity.name} · {identity.site}
        </p>
        <button type="button" className="btn" onClick={onFieldManual}>
          Switch to story mode
        </button>
      </footer>
    </div>
  );
}
