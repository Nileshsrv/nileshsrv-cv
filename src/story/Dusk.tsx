import { useMemo } from 'react';
import { monologue, sceneById } from '../content/story';
import { Starfield } from '../ui/Starfield';
import { Chyron, SceneTitle } from './bits';

/** Deterministic pseudo-random so the skyline is identical on every render. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

interface Building { x: number; w: number; h: number; windows: { x: number; y: number }[] }

function skyline(seed: number, count: number, minH: number, maxH: number, winChance: number): Building[] {
  const r = rng(seed);
  const out: Building[] = [];
  let x = -10;
  for (let i = 0; i < count && x < 1600; i++) {
    const w = 50 + r() * 90;
    const h = minH + r() * (maxH - minH);
    const windows: { x: number; y: number }[] = [];
    for (let wy = 400 - h + 14; wy < 392; wy += 16) {
      for (let wx = x + 8; wx < x + w - 12; wx += 14) if (r() < winChance) windows.push({ x: wx, y: wy });
    }
    out.push({ x, w, h, windows });
    x += w + r() * 6;
  }
  return out;
}

/** 18:52: the sky scrubs from afternoon to night as you scroll. Animated in Story.tsx. */
export function Dusk() {
  const scene = sceneById('dusk');
  const back = useMemo(() => skyline(7, 40, 120, 260, 0), []);
  const front = useMemo(() => skyline(42, 40, 60, 200, 0.42), []);

  return (
    <section id="dusk" className="scene dusk" aria-labelledby="dusk-h">
      <div className="dusk__pin">
        <div className="dusk__sky dusk__sky--day" />
        <div className="dusk__sky dusk__sky--set" />
        <div className="dusk__sky dusk__sky--late" />
        <div className="dusk__sky dusk__sky--night" />
        <div className="dusk__stars">
          <Starfield count={120} />
        </div>
        <div className="dusk__horizon">
          <div className="dusk__sun" />
        </div>
        <svg className="dusk__city" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g className="dusk__back">
            {back.map((b, i) => (
              <rect key={i} x={b.x} y={400 - b.h} width={b.w} height={b.h} />
            ))}
          </g>
          <g className="dusk__front">
            {front.map((b, i) => (
              <rect key={i} x={b.x} y={400 - b.h} width={b.w} height={b.h} />
            ))}
          </g>
          <g className="dusk__windows">
            {front.flatMap((b, i) => b.windows.map((w, j) => <rect key={`${i}-${j}`} x={w.x} y={w.y} width="6" height="8" />))}
          </g>
        </svg>
        <Chyron scene={scene} />
        <div className="wrap dusk__text">
          <SceneTitle scene={scene} id="dusk-h" />
          <p className="dusk__clock mono" aria-hidden="true">17:58</p>
          <p className="dusk__head">{monologue.dusk.head}</p>
          <p className="voice dusk__sub">{monologue.dusk.sub}</p>
        </div>
      </div>
    </section>
  );
}
