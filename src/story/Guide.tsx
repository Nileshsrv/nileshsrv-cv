import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { identity, experience } from '../content/identity';
import { projects } from '../content/projects';
import { scenes, type SceneId } from '../content/story';
import { Conductor } from './Conductor';
import { gsap, reduced, scrollToId } from './gsap';

/** What the TT says when you reach each stop. Narration only; facts come from the scenes themselves. */
const ARRIVE: Record<SceneId, string> = {
  wake: 'Morning! I’m the TT on this line. I punch a hole in your ticket at every stop. Click me any time.',
  commute: 'Platform 2, sun’s just coming up. Four lines, that’s the whole intro.',
  transit: 'Hold the rail, this car runs sideways. I’ll call out each station.',
  clockin: 'Badge in. That card is his internship. The GNSS sim under it actually works.',
  signal: 'Research stop, and finals season: Code Conquest at IIT Madras, EcoCircuit at IIT Bombay.',
  offclock: 'Chai break. Down below: bowl an over, keep a rally going.',
  dusk: 'Line 1 ends here, but he keeps walking. Fitting: in Code Conquest his bot sends rovers out to explore the map too.',
  afterhours: 'After hours. Every [ OK ] in that log really happened.',
  endofline: 'Last stop. Type “help” in the terminal, or leave your mark on the platform wall.',
};

const STATION_TAIL = ['Doors open on the left.', 'Mind the gap.', 'Please hold the handrail.'];

type Say = { text: ReactNode; actions?: { label: string; run: () => void }[]; mood?: 'announce' | 'ask' | 'cheer' };

const walle = projects.find((p) => p.id === 'walle-eve');
const xp = experience[0];

const QUESTIONS: { q: string; a: () => Say }[] = [
  {
    q: 'Who is he?',
    a: () => ({
      text: `${identity.name}. First-year B.Tech at ${identity.studying}${xp ? `, ${xp.role} at ${xp.org}` : ''}. Builds things that work outside a browser tab.`,
      actions: [{ label: 'Show me his builds', run: () => scrollToId('transit') }],
    }),
  },
  {
    q: 'Something I can try?',
    a: () => ({
      text: 'I can’t pick favourites on duty. But WALL-E & EVE has a live demo, and the GNSS sim at the office stop runs right here.',
      actions: [
        ...(walle?.live ? [{ label: 'Open the live demo ↗', run: () => window.open(walle.live, '_blank', 'noopener,noreferrer') }] : []),
        { label: 'Go to the GNSS sim', run: () => scrollToId('clockin') },
      ],
    }),
  },
  {
    q: 'What’s he into?',
    a: () => ({
      text: 'Off the clock: singing and jamming on tabla, basic keyboard and a guitar he’s still learning. Fast bowling, badminton, and budget trips to places nobody mapped for him.',
      actions: [{ label: 'Take me there', run: () => scrollToId('offclock') }],
    }),
  },
  {
    q: 'How do I reach him?',
    a: () => ({
      text: <>Email’s quickest: <b>{identity.email}</b>. LinkedIn, GitHub and Instagram are at the last stop.</>,
      actions: [
        { label: 'Copy email', run: () => void navigator.clipboard?.writeText(identity.email).catch(() => {}) },
        { label: 'Last stop', run: () => scrollToId('endofline') },
      ],
    }),
  },
];

const PUNCH_KEY = 'nks.punches';

function loadPunches(): SceneId[] {
  try {
    return JSON.parse(sessionStorage.getItem(PUNCH_KEY) ?? '[]') as SceneId[];
  } catch {
    return [];
  }
}

export function Guide({ active }: { active: SceneId }) {
  const [say, setSay] = useState<Say | null>(null);
  const [walking, setWalking] = useState(false);
  const [dir, setDir] = useState<1 | -1>(1);
  const [hidden, setHidden] = useState(false);
  const [punched, setPunched] = useState<SceneId[]>(loadPunches);
  const [justPunched, setJustPunched] = useState(false);
  const root = useRef<HTMLElement>(null);
  const hideT = useRef(0);
  const lastY = useRef(window.scrollY);
  const lastT = useRef(performance.now());
  const lastQuip = useRef(0);
  const asked = useRef(false);

  const speak = useCallback((s: Say | null, ms = 7000) => {
    setSay(s);
    window.clearTimeout(hideT.current);
    if (s && ms) hideT.current = window.setTimeout(() => setSay(null), ms);
  }, []);

  // New stop: punch the ticket (first visit only) and say the arrival line.
  useEffect(() => {
    const first = !punched.includes(active);
    if (first) {
      const next = [...punched, active];
      setPunched(next);
      try {
        sessionStorage.setItem(PUNCH_KEY, JSON.stringify(next));
      } catch {
        /* private mode */
      }
      setJustPunched(true);
      window.setTimeout(() => setJustPunched(false), 700);
      if (next.length === scenes.length) {
        speak({ text: 'That’s every hole punched. Full ride! You’re officially a regular on Line 1. 🎫', mood: 'cheer' }, 9000);
        if (!reduced() && root.current) confetti(root.current);
        return;
      }
      speak({ text: ARRIVE[active] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // Station calls on the train (only while actually riding it).
  const activeRef = useRef(active);
  activeRef.current = active;
  useEffect(() => {
    const on = (e: Event) => {
      if (activeRef.current !== 'transit') return;
      const { name, i, last } = (e as CustomEvent<{ name: string; i: number; last: boolean }>).detail;
      if (!name) return;
      const tail = last ? 'Last station on Line 1. Please take all your belongings.' : STATION_TAIL[i % STATION_TAIL.length];
      speak({ text: <><span className="guide__chime" aria-hidden="true">♪ </span>{last ? 'This is' : 'Next station:'} <b>{name.split(':')[0]}</b>. {tail}</>, mood: 'announce' }, 3800);
    };
    window.addEventListener('nks:station', on);
    return () => window.removeEventListener('nks:station', on);
  }, [speak]);

  // Walk while the page moves, face the direction of travel, and comment on reckless scrolling.
  useEffect(() => {
    let stop = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const now = performance.now();
      const dy = y - lastY.current;
      const v = Math.abs(dy) / Math.max(16, now - lastT.current); // px per ms
      if (Math.abs(dy) > 2) {
        setDir(dy > 0 ? 1 : -1);
        setWalking(true);
        window.clearTimeout(stop);
        stop = window.setTimeout(() => setWalking(false), 180);
      }
      if (v > 9 && now - lastQuip.current > 40000) {
        lastQuip.current = now;
        speak({ text: 'Whoa, easy! Mind the gap. The good stuff is in the stations.' }, 3500);
      }
      lastY.current = y;
      lastT.current = now;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(stop);
    };
  }, [speak]);

  // If nobody has clicked him after a while, he offers help once.
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (!asked.current) speak({ text: 'Lost? Click me and ask. I know every stop on this line.' }, 6000);
    }, 45000);
    return () => window.clearTimeout(t);
  }, [speak]);

  const openAsk = () => {
    asked.current = true;
    speak(
      {
        text: `Ticket: ${punched.length}/${scenes.length} stops punched. What do you want to know?`,
        mood: 'ask',
      },
      0,
    );
  };

  const i = scenes.findIndex((s) => s.id === active);
  const next = scenes[i + 1];

  if (hidden) {
    return (
      <button type="button" className="guide-recall mono" onClick={() => setHidden(false)} aria-label="Bring the TT back">
        TT
      </button>
    );
  }

  return (
    <aside ref={root} className={`guide${say ? ' is-open' : ''}`} aria-label="Ticket examiner">
      <button
        type="button"
        className={`guide__tt${justPunched ? ' is-punching' : ''}`}
        style={{ ['--dir' as string]: dir }}
        onClick={() => (say?.mood === 'ask' ? speak(null) : openAsk())}
        aria-label="Ask the ticket examiner"
        aria-expanded={say?.mood === 'ask'}
      >
        <Conductor className={walking ? 'is-walking' : say ? 'is-talking' : ''} />
        <span className="guide__count mono" aria-hidden="true">
          {punched.length}/{scenes.length}
        </span>
      </button>
      {say && (
        <div className={`bubble guide__bubble guide__bubble--${say.mood ?? 'tip'}`} role="status" aria-live="polite">
          <p className="bubble__text">{say.text}</p>
          {say.mood === 'ask' && (
            <>
              <div className="guide__ticket" aria-label={`${punched.length} of ${scenes.length} stops visited`}>
                {scenes.map((s) => (
                  <span key={s.id} className={punched.includes(s.id) ? 'is-punched' : ''} title={s.title} />
                ))}
              </div>
              <div className="guide__qs">
                {QUESTIONS.map((x) => (
                  <button key={x.q} type="button" className="guide__q" onClick={() => speak({ ...x.a(), mood: 'ask' }, 0)}>
                    {x.q}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="guide__row">
            {say.actions?.map((a) => (
              <button key={a.label} type="button" className="guide__btn mono" onClick={a.run}>
                {a.label}
              </button>
            ))}
            {!say.actions?.length && say.mood !== 'announce' && (
              next ? (
                <button type="button" className="guide__btn mono" onClick={() => scrollToId(next.id)}>
                  Next stop: {next.title} ↓
                </button>
              ) : (
                <button type="button" className="guide__btn mono" onClick={() => scrollToId('wake')}>
                  Ride again ↑
                </button>
              )
            )}
            <button type="button" className="guide__x" onClick={() => (say.mood === 'ask' ? speak(null) : setHidden(true))} aria-label={say.mood === 'ask' ? 'Close' : 'Hide the TT'}>
              ×
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}

/** A small burst of ticket confetti from the TT. */
function confetti(host: HTMLElement) {
  const colors = ['#ff2b2b', '#39ff8f', '#ffb020', '#f1ece2', '#a77bff'];
  for (let k = 0; k < 36; k++) {
    const bit = document.createElement('i');
    bit.className = 'guide__confetti';
    bit.style.background = colors[k % colors.length]!;
    host.appendChild(bit);
    gsap.fromTo(
      bit,
      { x: 0, y: 0, rotation: 0, opacity: 1 },
      {
        x: gsap.utils.random(-260, 40),
        y: gsap.utils.random(-320, -80),
        rotation: gsap.utils.random(-540, 540),
        opacity: 0,
        duration: gsap.utils.random(1.1, 1.8),
        ease: 'power2.out',
        onComplete: () => bit.remove(),
      },
    );
  }
}
