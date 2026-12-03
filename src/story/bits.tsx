import type { Scene } from '../content/story';
import type { Badge } from '../content/projects';

export function Chyron({ scene, tone = 'light' }: { scene: Scene; tone?: 'light' | 'dark' }) {
  return (
    <div className={`chyron chyron--${tone}`} aria-hidden="true">
      <span className="chyron__rec">● REC</span>
      <span>{scene.file}</span>
      <span>{scene.time}</span>
      <span>{scene.place}</span>
    </div>
  );
}

export function SceneTitle({ scene, id }: { scene: Scene; id: string }) {
  return (
    <h2 id={id} className="scene-title">
      <span className="scene-title__n mono">SCENE {scene.n}</span>
      <span className="scene-title__t" data-glitch={scene.title}>
        {scene.title}
      </span>
    </h2>
  );
}

const BADGE_TONE: Record<Badge, string> = {
  'OPEN SOURCE': 'green',
  PRIVATE: 'mute',
  FINALIST: 'amber',
  'PRE-FINAL': 'violet',
  SELECTED: 'red',
  'LIVE DEMO': 'green',
};

export function Tags({ badges }: { badges: Badge[] }) {
  if (!badges.length) return null;
  return (
    <ul className="tags" aria-label="Status">
      {badges.map((b) => (
        <li key={b} className={`tag tag--${BADGE_TONE[b]}`}>
          {b}
        </li>
      ))}
    </ul>
  );
}
