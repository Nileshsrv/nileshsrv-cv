import { useMemo } from 'react';
import { monologue, sceneById } from '../content/story';
import { Starfield } from '../ui/Starfield';
import { Chyron, SceneTitle } from './bits';

/** Deterministic pseudo-random so the ridges are identical on every render. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** A soft mountain ridge from x = -200 to 1800, peaks between `top` and `top + amp`. */
function ridge(seed: number, top: number, amp: number, step: number) {
  const r = rng(seed);
  let d = `M -200 600 L -200 ${top + amp}`;
  let px = -200;
  let py = top + amp;
  for (let x = -200 + step; x <= 1800 + step; x += step) {
    const y = top + r() * amp;
    const cx = (px + x) / 2;
    d += ` Q ${cx + (r() - 0.5) * step * 0.4} ${Math.min(py, y) - r() * amp * 0.35} ${x} ${y}`;
    px = x;
    py = y;
  }
  return `${d} L ${px} 600 Z`;
}

/** The trail he walks, left to right across the front hills, ending at camp. */
export const TRAIL = 'M 150 528 C 260 516, 310 492, 430 498 S 640 466, 760 478 S 980 444, 1090 450 S 1290 418, 1380 424';

/** Map pins dropped along the trail (fraction of the trail, label). */
export const PINS: [number, string][] = [
  [0.16, 'unmarked trail'],
  [0.42, 'no signal'],
  [0.66, '₹ under budget'],
  [0.86, 'wrong turn, on purpose'],
];

/** 18:52 off the map. Scroll walks him up the trail as the sun sets and camp lights up. Animated in Story.tsx. */
export function Dusk() {
  const scene = sceneById('dusk');
  const far = useMemo(() => ridge(11, 250, 90, 260), []);
  const mid = useMemo(() => ridge(23, 330, 80, 200), []);
  const near = useMemo(() => ridge(37, 410, 60, 170), []);

  return (
    <section id="dusk" className="scene offmap" aria-labelledby="dusk-h">
      <div className="offmap__pin">
        <div className="offmap__sky offmap__sky--gold" />
        <div className="offmap__sky offmap__sky--late" />
        <div className="offmap__sky offmap__sky--night" />
        <div className="offmap__stars">
          <Starfield count={140} />
        </div>

        <div className="offmap__art">
          <svg viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <defs>
              <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="#fff3c4" />
                <stop offset="0.45" stopColor="#ffb35c" />
                <stop offset="1" stopColor="#ff6a3d" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="#ffcf6b" stopOpacity="0.9" />
                <stop offset="1" stopColor="#ff6a3d" stopOpacity="0" />
              </radialGradient>
              <mask id="trailReveal">
                <path className="offmap__reveal" d={TRAIL} fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
              </mask>
            </defs>

            <g className="offmap__sun">
              <circle cx="1150" cy="190" r="190" fill="url(#sunGlow)" opacity="0.6" />
              <circle cx="1150" cy="190" r="74" fill="#ffe08a" />
            </g>

            <path className="offmap__ridge offmap__ridge--far" d={far} />
            <path className="offmap__ridge offmap__ridge--mid" d={mid} />
            <path className="offmap__ridge offmap__ridge--near" d={near} />

            {/* the hill the trail runs along */}
            <path className="offmap__hill" d={`${TRAIL} L 1820 436 L 1820 600 L -220 600 L -220 570 Z`} transform="translate(0 14)" />

            {/* trail: dashed, revealed as he walks */}
            <path id="offmap-trail" d={TRAIL} fill="none" stroke="none" />
            <path className="offmap__trail" d={TRAIL} mask="url(#trailReveal)" />

            {/* camp at the end of the trail */}
            <g className="offmap__camp" transform="translate(1420 438)">
              <circle className="offmap__fireglow" cx="-6" cy="-6" r="70" fill="url(#fireGlow)" />
              <path className="offmap__tent" d="M -96 0 L -58 -54 L -20 0 Z" />
              <path d="M -58 -54 L -58 0" stroke="#1b1230" strokeWidth="2" />
              <g className="offmap__fire">
                <path d="M -12 0 Q -6 -26 0 -34 Q 6 -22 10 0 Z" fill="#ff8a3d" />
                <path d="M -6 0 Q -2 -16 1 -22 Q 4 -12 6 0 Z" fill="#ffd36b" />
              </g>
              <path d="M -18 2 L 18 -2 M -16 -3 L 16 3" stroke="#3a2416" strokeWidth="4" strokeLinecap="round" />
            </g>

            {/* pins */}
            {PINS.map(([, label], i) => (
              <g key={label} className="offmap__pin-mark" data-i={i}>
                <path d="M 0 0 C -10 -14 -12 -20 -12 -26 A 12 12 0 1 1 12 -26 C 12 -20 10 -14 0 0 Z" />
                <circle cx="0" cy="-26" r="4.5" fill="#0b0710" />
                <text x="0" y="-46" textAnchor="middle">{label}</text>
              </g>
            ))}

            {/* the explorer: backpack, cap, walking stick */}
            <g className="offmap__walker">
              <g transform="translate(-24 -96) scale(1.5)">
                <rect x="1" y="16" width="15" height="23" rx="4" fill="#ff2b2b" stroke="#0b0710" strokeWidth="1.5" />
                <circle cx="20" cy="8" r="7" fill="#f1ece2" />
                <path d="M 12 4 Q 20 -3 28 4 Z" fill="#ffb020" />
                <path d="M 26 4 L 31 5" stroke="#ffb020" strokeWidth="3" strokeLinecap="round" />
                <path d="M 20 15 L 18 40" stroke="#f1ece2" strokeWidth="8" strokeLinecap="round" />
                <path d="M 19 22 L 30 31" stroke="#f1ece2" strokeWidth="4" strokeLinecap="round" />
                <path d="M 31 26 L 36 64" stroke="#ffb020" strokeWidth="2.5" strokeLinecap="round" />
                <g className="offmap__legs" stroke="#f1ece2" strokeWidth="6" strokeLinecap="round">
                  <path className="offmap__leg offmap__leg--a" d="M 18 40 L 14 63" />
                  <path className="offmap__leg offmap__leg--b" d="M 18 40 L 24 63" />
                </g>
              </g>
            </g>
          </svg>
        </div>

        <Chyron scene={scene} />
        <div className="wrap offmap__text">
          <SceneTitle scene={scene} id="dusk-h" />
          <p className="offmap__clock mono" aria-hidden="true">18:52</p>
          <p className="offmap__head">{monologue.dusk.head}</p>
          <p className="voice offmap__sub">{monologue.dusk.sub}</p>
        </div>
      </div>
    </section>
  );
}
