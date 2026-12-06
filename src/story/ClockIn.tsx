import { experience } from '../content/identity';
import { features, monologue, sceneById } from '../content/story';
import { GnssSim } from '../ui/GnssSim';
import { Video } from './Video';
import { Chyron, SceneTitle } from './bits';

export function ClockIn() {
  const scene = sceneById('clockin');
  const xp = experience[0]!;
  return (
    <section id="clockin" className="scene clockin" aria-labelledby="clockin-h">
      <Chyron scene={scene} tone="dark" />
      <div className="wrap clockin__grid">
        <figure className="frame frame--tall clockin__frame">
          <Video name="bench" />
          <figcaption className="probe mono" aria-hidden="true">
            <span>CH1 · 3V3 OK</span>
            <span>GNSS · DUTY-CYCLED</span>
            <span className="probe__cross" />
          </figcaption>
        </figure>
        <div className="clockin__text">
          <SceneTitle scene={scene} id="clockin-h" />
          <p className="clockin__head">{monologue.clockin.head}</p>
          <article className="badge-card">
            <header className="badge-card__top mono">
              <span>ACCESS · ENGINEERING</span>
              <span>{xp.period}</span>
            </header>
            <h3 className="badge-card__role">{xp.role}</h3>
            <p className="badge-card__org">{xp.org}</p>
            <p>{xp.summary}</p>
            <ul className="badge-card__pts">
              {xp.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </article>
        </div>
      </div>
      <div className="wrap">
        <GnssSim />
      </div>

      <div className="features" aria-labelledby="features-h">
        <div className="wrap">
          <h2 id="features-h" className="features__h">
            {monologue.clockin.features}
          </h2>
          <div className="features__grid">
            {features.map((f) => (
              <article key={f.n} className={`feature-card feature-card--${f.n}`}>
                <span className="feature-card__n mono">{f.n}</span>
                <h3 className="feature-card__t">{f.title}</h3>
                <p className="feature-card__l">{f.line}</p>
                <ul className="stack">
                  {f.tools.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
