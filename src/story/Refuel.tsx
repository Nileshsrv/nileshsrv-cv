import { monologue, sceneById } from '../content/story';
import { Chyron, SceneTitle } from './bits';
import { SpareTime } from './SpareTime';

/** 17:30 off the clock: scroll pours the chai and fills the word, then the spare-time cards. Animated in Story.tsx. */
export function Refuel() {
  const scene = sceneById('offclock');
  return (
    <section id="offclock" className="scene refuel" aria-labelledby="offclock-h">
      <div className="refuel__pin">
        <div className="wrap refuel__grid">
          <svg className="refuel__art" viewBox="-80 0 500 520" aria-hidden="true">
            <defs>
              <linearGradient id="tea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#e09a52" />
                <stop offset="1" stopColor="#8a4517" />
              </linearGradient>
              <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#6d7278" />
                <stop offset=".35" stopColor="#d6dade" />
                <stop offset=".6" stopColor="#9aa0a6" />
                <stop offset="1" stopColor="#50555a" />
              </linearGradient>
              <clipPath id="cupIn">
                <path d="M150 352 L270 352 L258 488 Q210 498 162 488 Z" />
              </clipPath>
            </defs>

            {/* stream: grows from the spout tip to the cup */}
            <rect className="refuel__stream" x="209" y="208" width="9" height="0" rx="4.5" fill="url(#tea)" />

            {/* kettle, pivots around its handle (60,175 in its own space) */}
            <g transform="translate(-105 -60)">
            <g className="refuel__kettle">
              <path d="M88 132 Q82 92 140 84 L196 84 Q250 92 244 132 L250 226 Q166 246 82 226 Z" fill="url(#steel)" />
              <path d="M244 150 Q290 150 312 112 L326 104 Q322 120 300 150 Q276 186 246 192 Z" fill="url(#steel)" />
              <path d="M100 98 Q160 74 232 98" stroke="#2a2d31" strokeWidth="6" fill="none" />
              <rect x="146" y="62" width="40" height="22" rx="6" fill="#2a2d31" />
              <path d="M88 140 Q40 150 46 190 Q52 222 92 210" stroke="#2a2d31" strokeWidth="14" fill="none" strokeLinecap="round" />
              <rect x="82" y="222" width="168" height="10" rx="5" fill="#2a2d31" />
            </g>
            </g>

            {/* glass */}
            <g className="refuel__cup">
              <g clipPath="url(#cupIn)">
                <rect className="refuel__liquid" x="140" y="352" width="140" height="146" fill="url(#tea)" />
                <rect className="refuel__foam" x="140" y="350" width="140" height="8" fill="#f3d3a8" opacity=".85" />
              </g>
              <path d="M146 346 L274 346 L260 492 Q210 504 160 492 Z" fill="rgba(241,236,226,.08)" stroke="#f1ece2" strokeWidth="4" strokeLinejoin="round" />
              <path d="M160 366 L168 470" stroke="rgba(255,255,255,.45)" strokeWidth="5" strokeLinecap="round" />
            </g>

            {/* steam */}
            <g className="refuel__steam" fill="none" stroke="rgba(241,236,226,.6)" strokeWidth="4" strokeLinecap="round">
              <path d="M186 330 q-14 -22 0 -44 q14 -22 0 -44" />
              <path d="M212 326 q-14 -22 0 -44 q14 -22 0 -44" />
              <path d="M238 330 q-14 -22 0 -44 q14 -22 0 -44" />
            </g>
          </svg>

          <div className="refuel__text">
            <SceneTitle scene={scene} id="offclock-h" />
            <p className="refuel__time mono">
              <span className="refuel__clock">17:30</span> · canteen · chai
            </p>
            <p className="refuel__word" aria-label="Refuel">
              <span className="refuel__outline" aria-hidden="true">Refuel</span>
              <span className="refuel__fill" aria-hidden="true">Refuel</span>
            </p>
            <p className="voice refuel__voice">{monologue.offclock.voice}</p>
          </div>
        </div>
        <Chyron scene={scene} />
      </div>
      <div className="wrap refuel__spare">
        <h2 className="refuel__head">{monologue.offclock.head}</h2>
        <SpareTime />
      </div>
    </section>
  );
}
