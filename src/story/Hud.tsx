import { scenes, type SceneId } from '../content/story';
import { identity } from '../content/identity';
import { scrollToId } from './gsap';

export function Hud({ active, onPlain }: { active: SceneId; onPlain: () => void }) {
  const s = scenes.find((x) => x.id === active) ?? scenes[0]!;
  return (
    <>
      <header className="hud">
        <a className="hud__mark mono" href="#wake" onClick={(e) => { e.preventDefault(); scrollToId('wake'); }} aria-label={`${identity.name}, back to top`}>
          NKS<span>_</span>
        </a>
        <p className="hud__clock mono" aria-live="off">
          <svg className="hud__arc" viewBox="0 0 36 19" aria-hidden="true">
            <path d="M3 17 A15 15 0 0 1 33 17" />
            <line x1="0" y1="17.5" x2="36" y2="17.5" />
            <circle className="hud__sun" cx="3" cy="17" r="2.8" />
          </svg>
          <span className="hud__time" data-hud-time>{s.time}</span>
          <span className="hud__place" data-hud-place>{s.place}</span>
        </p>
        <nav className="hud__nav" aria-label="Site">
          <button type="button" className="hud__link mono" onClick={onPlain}>Plain</button>
          <button type="button" className="hud__cta mono" onClick={() => scrollToId('endofline')}>Contact</button>
        </nav>
      </header>
      <nav className={`rail${active === 'transit' ? ' is-quiet' : ''}`} aria-label="Scenes">
        <ol>
          {scenes.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                className={`rail__stop${x.id === active ? ' is-on' : ''}`}
                onClick={() => scrollToId(x.id)}
                aria-current={x.id === active ? 'step' : undefined}
              >
                <i aria-hidden="true" />
                <span className="mono">{x.time} · {x.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
