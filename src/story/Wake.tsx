import { identity } from '../content/identity';
import { monologue, sceneById } from '../content/story';
import { Video } from './Video';
import { Chyron } from './bits';

export function Wake() {
  const scene = sceneById('wake');
  return (
    <section id="wake" className="scene wake" aria-labelledby="wake-name">
      <div className="wake__media">
        <Video name="rain" />
        <div className="tint tint--green" />
      </div>
      <Chyron scene={scene} />
      <div className="wake__inner">
        <p className="kicker mono">
          <span className="kicker__dot" /> {identity.tagline}
        </p>
        <h1 id="wake-name" className="wake__name" aria-label={identity.name}>
          <span className="wake__line" aria-hidden="true">Nilesh</span>
          <span className="wake__line" aria-hidden="true">Kumar</span>
          <span className="wake__line wake__line--red" aria-hidden="true">Srivastava</span>
        </h1>
        <div className="wake__mono">
          {monologue.wake.map((l) => (
            <p key={l} className="voice">
              {l}
            </p>
          ))}
        </div>
        <p className="wake__sub mono">// {identity.subline}</p>
      </div>
      <div className="scrollcue mono" aria-hidden="true">
        <span>scroll to board the train</span>
        <span className="scrollcue__bar" />
      </div>
    </section>
  );
}
