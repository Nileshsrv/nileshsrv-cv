import { useRef, useState } from 'react';
import { identity } from '../content/identity';
import { spareTime } from '../content/story';
import { gsap, reduced } from './gsap';

/* ─────────── Music: record + equalizer ─────────── */
function Music() {
  const [on, setOn] = useState(false);
  const m = spareTime.music;
  return (
    <article className={`spare spare--music${on ? ' is-on' : ''}`} aria-labelledby="sp-music">
      <div className="spare__stage" aria-hidden="true">
        <svg className="vinyl" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="96" fill="#0b0b0b" />
          {[86, 76, 66, 56, 46].map((r) => (
            <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="2" />
          ))}
          <path d="M40 60 A70 70 0 0 1 100 30" stroke="rgba(255,255,255,.18)" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="100" cy="100" r="30" fill="#ff2b2b" />
          <text x="100" y="97" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#050505">NKS</text>
          <text x="100" y="110" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#050505">SIDE A</text>
          <circle cx="100" cy="100" r="3" fill="#050505" />
        </svg>
        <svg className="tonearm" viewBox="0 0 80 160">
          <circle cx="60" cy="16" r="10" fill="#9aa0a6" />
          <path d="M60 16 L52 120 L36 138" stroke="#d6dade" strokeWidth="5" fill="none" strokeLinecap="round" />
          <rect x="26" y="132" width="16" height="10" rx="2" fill="#d6dade" />
        </svg>
        <div className="eq">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${(i * 137) % 700}ms` }} />
          ))}
        </div>
      </div>
      <div className="spare__body">
        <h3 id="sp-music" className="spare__t">{m.title}</h3>
        <p className="spare__l">{m.line}</p>
        <ul className="stack" aria-label="Instruments">
          {m.plays.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <div className="spare__btns">
          <button type="button" className="pill pill--hot" onClick={() => setOn((v) => !v)} aria-pressed={on}>
            {on ? '❚❚ Pause the jam' : '▶ Start a jam'}
          </button>
          {identity.spotify ? (
            <a className="pill" href={identity.spotify} target="_blank" rel="noopener noreferrer">Spotify ↗</a>
          ) : (
            <span className="pill pill--ghost" aria-disabled="true">Spotify · soon</span>
          )}
        </div>
      </div>
    </article>
  );
}

/* ─────────── Cricket: you are the fast bowler ─────────── */
type Ball = 'bowled' | 'dot' | 'edge' | 'one' | 'four' | 'six';
const BALLS: [Ball, number][] = [['bowled', 28], ['dot', 30], ['edge', 10], ['one', 17], ['four', 10], ['six', 5]];
const CALL: Record<Ball, string> = {
  bowled: 'BOWLED! Middle stump gone.',
  dot: 'Beaten outside off. Dot ball.',
  edge: 'Edged… caught behind!',
  one: 'Nudged for a single.',
  four: 'Driven for four.',
  six: 'Gone for six. Next one’s faster.',
};
function roll(): Ball {
  let r = Math.random() * 100;
  for (const [b, w] of BALLS) if ((r -= w) < 0) return b;
  return 'dot';
}

function Cricket() {
  const svg = useRef<SVGSVGElement>(null);
  const busy = useRef(false);
  const [score, setScore] = useState({ balls: 0, wkts: 0, runs: 0 });
  const [call, setCall] = useState('Your over. Six balls, see how many you get.');

  const bowl = () => {
    if (busy.current) return;
    const s = svg.current!;
    const q = (c: string) => s.querySelector(c)!;
    const out = roll();
    const runs = out === 'one' ? 1 : out === 'four' ? 4 : out === 'six' ? 6 : 0;
    const wicket = out === 'bowled' || out === 'edge';
    const settle = () => {
      setCall(CALL[out]);
      setScore((p) => {
        const n = { balls: p.balls + 1, wkts: p.wkts + (wicket ? 1 : 0), runs: p.runs + runs };
        if (n.balls === 6) {
          window.setTimeout(() => {
            setCall(`Over done: ${n.wkts}/${n.runs}. ${n.wkts >= 2 ? 'Captain’s happy.' : 'Go again.'}`);
            setScore({ balls: 0, wkts: 0, runs: 0 });
          }, 1100);
        }
        return n;
      });
    };
    if (reduced()) return settle();
    busy.current = true;
    setCall('Running in…');
    const tl = gsap.timeline({
      onComplete: () => {
        settle();
        gsap.delayedCall(0.5, () => {
          gsap.set([q('.ck__ball')], { attr: { cx: 52, cy: 66 }, opacity: 1 });
          gsap.set([q('.ck__stumps'), q('.ck__bails'), q('.ck__bat'), q('.ck__arm')], { clearProps: 'transform' });
          busy.current = false;
        });
      },
    });
    tl.fromTo(q('.ck__bowler'), { x: -26 }, { x: 0, duration: 0.35, ease: 'power1.in' })
      .to(q('.ck__arm'), { rotation: 360, svgOrigin: '46 84', duration: 0.28, ease: 'power2.in' })
      .to(q('.ck__ball'), { keyframes: [{ attr: { cx: 205, cy: 140 }, duration: 0.2, ease: 'none' }, { attr: { cx: 262, cy: 112 }, duration: 0.12, ease: 'none' }] }, '-=0.05');
    if (out === 'bowled') {
      tl.to(q('.ck__ball'), { attr: { cx: 282, cy: 118 }, duration: 0.06, ease: 'none' })
        .to(q('.ck__stumps'), { rotation: 28, svgOrigin: '282 144', duration: 0.25, ease: 'power3.out' })
        .to(q('.ck__bails'), { y: -34, x: 18, rotation: 160, svgOrigin: '282 100', duration: 0.4, ease: 'power2.out' }, '<');
    } else {
      tl.to(q('.ck__bat'), { rotation: out === 'dot' ? 20 : -70, svgOrigin: '262 82', duration: 0.14, ease: 'power3.out' }, '-=0.05');
      const to =
        out === 'dot' ? { cx: 286, cy: 138 } :
        out === 'edge' ? { cx: 314, cy: 96 } :
        out === 'one' ? { cx: 190, cy: 140 } :
        out === 'four' ? { cx: -10, cy: 140 } : { cx: -10, cy: -20 };
      const mid = out === 'six' ? { cx: 140, cy: 6 } : { cx: (262 + to.cx) / 2, cy: Math.min(to.cy, 112) - (out === 'edge' ? 6 : 0) };
      tl.to(q('.ck__ball'), { keyframes: [{ attr: mid, duration: 0.22, ease: 'power1.out' }, { attr: to, duration: 0.25, ease: 'power1.in' }] });
    }
  };

  return (
    <article className="spare spare--cricket" aria-labelledby="sp-cricket">
      <div className="spare__stage">
        <svg ref={svg} className="pitch" viewBox="0 0 320 160" aria-hidden="true">
          <rect x="0" y="144" width="320" height="16" fill="#2c6e3a" />
          <rect x="90" y="140" width="210" height="6" fill="#c7a46a" />
          <g className="ck__bowler" stroke="#f1ece2" strokeWidth="5" strokeLinecap="round" fill="none">
            <circle cx="46" cy="64" r="8" fill="#f1ece2" stroke="none" />
            <path d="M46 74 L44 106 L32 140 M44 106 L58 138" />
            <path className="ck__arm" d="M46 84 L46 58" />
            <path d="M46 84 L30 98" />
          </g>
          <circle className="ck__ball" cx="52" cy="66" r="4.5" fill="#ff2b2b" />
          <g className="ck__batter" stroke="#ffb020" strokeWidth="5" strokeLinecap="round" fill="none">
            <circle cx="262" cy="62" r="8" fill="#ffb020" stroke="none" />
            <path d="M262 72 L264 106 L254 140 M264 106 L272 140" />
            <path d="M262 82 L252 96" />
          </g>
          <path className="ck__bat" d="M262 82 L252 128" stroke="#e6cfa0" strokeWidth="7" strokeLinecap="round" />
          <g className="ck__stumps" fill="#f1ece2">
            <rect x="278" y="100" width="3" height="44" />
            <rect x="283" y="100" width="3" height="44" />
            <rect x="288" y="100" width="3" height="44" />
          </g>
          <rect className="ck__bails" x="277" y="97" width="15" height="3" fill="#ffb020" />
        </svg>
        <p className="scorecard mono" aria-live="polite">
          <span>BALL {score.balls}/6</span>
          <span>W {score.wkts}</span>
          <span>R {score.runs}</span>
        </p>
      </div>
      <div className="spare__body">
        <h3 id="sp-cricket" className="spare__t">{spareTime.cricket.title}</h3>
        <p className="spare__l">{spareTime.cricket.line}</p>
        <p className="spare__call mono" role="status">{call}</p>
        <div className="spare__btns">
          <button type="button" className="pill pill--hot" onClick={bowl}>Bowl it ⚡</button>
        </div>
      </div>
    </article>
  );
}

/* ─────────── Badminton: keep the rally going ─────────── */
function Badminton() {
  const svg = useRef<SVGSVGElement>(null);
  const side = useRef<1 | -1>(1); // 1: shuttle on the left
  const busy = useRef(false);
  const [rally, setRally] = useState(0);
  const [best, setBest] = useState(0);
  const [call, setCall] = useState('Tap to hit. Miss and the rally resets.');

  const hit = () => {
    if (busy.current) return;
    const s = svg.current!;
    const shuttle = s.querySelector('.bd__shuttle')!;
    const fromLeft = side.current === 1;
    const racket = s.querySelector(fromLeft ? '.bd__racket--l' : '.bd__racket--r')!;
    const net = rally > 2 && Math.random() < 0.18;
    const land = () => {
      if (net) {
        setCall(`Into the net. Rally of ${rally}.`);
        setBest((b) => Math.max(b, rally));
        setRally(0);
      } else {
        const n = rally + 1;
        setRally(n);
        setBest((b) => Math.max(b, n));
        setCall(n % 5 === 0 ? `${n} shots! Keep it up.` : n === 1 ? 'Clear to the back.' : 'Back over.');
        side.current = fromLeft ? -1 : 1;
      }
    };
    if (reduced()) return land();
    busy.current = true;
    const x0 = fromLeft ? 58 : 262, x1 = fromLeft ? 262 : 58;
    const tl = gsap.timeline({ onComplete: () => { land(); busy.current = false; } });
    tl.to(racket, { rotation: fromLeft ? 50 : -50, svgOrigin: fromLeft ? '40 96' : '280 96', duration: 0.1, yoyo: true, repeat: 1 });
    // The shuttle's translate is measured from the left racket (x = 58).
    const T = (x: number) => x - 58;
    if (net) {
      const netX = fromLeft ? 150 : 170;
      tl.to(shuttle, { keyframes: [{ x: T((x0 + netX) / 2), y: -40, duration: 0.25, ease: 'power1.out' }, { x: T(netX), y: 30, rotation: fromLeft ? 120 : -60, duration: 0.3, ease: 'power2.in' }] }, 0.05)
        .to(shuttle, { x: 0, y: 0, rotation: 0, duration: 0.01, delay: 0.5 });
      side.current = 1;
    } else {
      const smash = Math.random() < 0.4;
      const d = smash ? 0.16 : 0.3;
      tl.to(shuttle, {
        keyframes: [
          { x: T((x0 + x1) / 2), y: smash ? -20 : -70, duration: d, ease: 'power1.out' },
          { x: T(x1), y: 0, duration: d, ease: 'power1.in' },
        ],
        rotation: fromLeft ? 180 : 0,
      }, 0.05);
    }
  };

  // Shuttle position is kept as a translate from the left racket.
  return (
    <article className="spare spare--badminton" aria-labelledby="sp-bad">
      <div className="spare__stage">
        <svg ref={svg} className="court" viewBox="0 0 320 160" aria-hidden="true">
          <rect x="0" y="144" width="320" height="16" fill="#1d4ed8" />
          <rect x="10" y="143" width="300" height="2" fill="#f1ece2" />
          <rect x="158" y="92" width="4" height="52" fill="#f1ece2" />
          <path d="M160 92 L160 120" stroke="rgba(241,236,226,.5)" strokeWidth="18" strokeDasharray="2 3" />
          <g className="bd__racket bd__racket--l">
            <path d="M40 96 L52 72" stroke="#f1ece2" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="56" cy="62" rx="9" ry="13" transform="rotate(25 56 62)" fill="none" stroke="#39ff8f" strokeWidth="3" />
          </g>
          <g className="bd__racket bd__racket--r">
            <path d="M280 96 L268 72" stroke="#f1ece2" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="264" cy="62" rx="9" ry="13" transform="rotate(-25 264 62)" fill="none" stroke="#ffb020" strokeWidth="3" />
          </g>
          <g className="bd__shuttle">
            <path d="M58 66 L66 58 L70 62 L62 70 Z" fill="#f1ece2" />
            <circle cx="58" cy="68" r="3" fill="#ff2b2b" />
          </g>
        </svg>
        <p className="scorecard mono" aria-live="polite">
          <span>RALLY {rally}</span>
          <span>BEST {best}</span>
        </p>
      </div>
      <div className="spare__body">
        <h3 id="sp-bad" className="spare__t">{spareTime.badminton.title}</h3>
        <p className="spare__l">{spareTime.badminton.line}</p>
        <p className="spare__call mono" role="status">{call}</p>
        <div className="spare__btns">
          <button type="button" className="pill pill--hot" onClick={hit}>Hit it 🏸</button>
        </div>
      </div>
    </article>
  );
}

export function SpareTime() {
  return (
    <div className="spare-grid">
      <Music />
      <Cricket />
      <Badminton />
    </div>
  );
}
