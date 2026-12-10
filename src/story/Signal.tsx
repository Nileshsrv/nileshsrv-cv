import { research } from '../content/identity';
import { finalsSeason } from '../content/achievements';
import { frontier, monologue, sceneById } from '../content/story';
import { projects } from '../content/projects';
import { Chyron, SceneTitle, Tags } from './bits';

export function Signal() {
  const scene = sceneById('signal');
  const items = frontier.map((id) => projects.find((p) => p.id === id)!);
  return (
    <section id="signal" className="scene signal" aria-labelledby="signal-h">
      <Chyron scene={scene} tone="dark" />
      <div className="wrap">
        <SceneTitle scene={scene} id="signal-h" />
        <p className="signal__head">{monologue.signal.head}</p>
        <article className="paper" aria-labelledby="paper-h">
          <p className="paper__stamp mono">SELECTED</p>
          <h3 id="paper-h" className="paper__venue">{research.venue}</h3>
          <p className="paper__when mono">
            {research.dates} · {research.place}
          </p>
          <div className="paper__title">
            <span className="mono paper__label">TITLE</span>
            <span className="redact" role="img" aria-label="Title withheld">
              <span className="redact__bar" style={{ width: '78%' }} />
              <span className="redact__bar" style={{ width: '54%' }} />
            </span>
          </div>
          <p className="paper__note">{research.note}</p>
        </article>
        <div className="signal__grid">
          {items.map((p) => (
            <article key={p.id} className="frontier-card" aria-labelledby={`fr-${p.id}`}>
              <Tags badges={p.badges} />
              <h3 id={`fr-${p.id}`}>{p.name}</h3>
              <p>{p.what}</p>
              {p.detail.slice(1).map((d) => (
                <p key={d} className="frontier-card__more">
                  {d}
                </p>
              ))}
            </article>
          ))}
        </div>

        <h3 className="finals__h">Finals season</h3>
        <div className="finals">
          {finalsSeason.map((f) => (
            <article key={f.event} className="pass" aria-labelledby={`pass-${f.event}`}>
              <div className="pass__main">
                <p className="pass__fest mono">{f.fest} · {f.where}</p>
                <h4 id={`pass-${f.event}`} className="pass__event">
                  {f.url ? (
                    <a href={f.url} target="_blank" rel="noopener noreferrer">{f.event} <span aria-hidden="true">↗</span></a>
                  ) : (
                    f.event
                  )}
                </h4>
                <p className="pass__line">{f.line}</p>
                {f.stat && <p className="pass__stat mono">{f.stat}</p>}
              </div>
              <div className="pass__stub mono" aria-hidden="true">
                <span>FROM</span>
                <b>PRELIMS</b>
                <span>TO</span>
                <b>FINALS</b>
                <i className="pass__stamp">QUALIFIED</i>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
