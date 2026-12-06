import { useEffect, useRef, useState } from 'react';
import { scenes, type SceneId } from '../content/story';
import { Conductor } from './Conductor';
import { scrollToId } from './gsap';

/** What the TT says at each stop. Narration only; facts come from the scenes themselves. */
const LINES: Record<SceneId, string[]> = {
  wake: [
    'Morning! I’m the TT on this line. I’ll walk you through his day.',
    'Move your cursor over his name. It follows you.',
  ],
  commute: ['Platform 2. Four lines, and that’s the whole intro.', 'Mind the gap, the doors open next.'],
  transit: ['Hold the rail, this car runs sideways.', 'Every station is something he built. The repo buttons are live.'],
  clockin: [
    'Badge in. That card is his internship.',
    'Play with the GNSS sim under the badge, then keep going for a refill.',
  ],
  signal: ['Research stop. The title stays blacked out until it’s public.', 'Those two cards are what he’s building next.'],
  dusk: ['Sun’s clocking out. Watch the windows light up.', 'Best view on the whole line, honestly.'],
  afterhours: ['After hours: the win log. Every [ OK ] really happened.', 'The marquee rides your scroll. Try going back up.'],
  endofline: ['Last stop. Type “help” in the terminal.', 'Or draw something on the doodle board and snap it. I’ll wait.'],
};

export function Guide({ active }: { active: SceneId }) {
  const [open, setOpen] = useState(true);
  const [tip, setTip] = useState(0);
  const [walking, setWalking] = useState(false);
  const [dir, setDir] = useState<1 | -1>(1);
  const [hidden, setHidden] = useState(false);
  const idle = useRef(0);
  const last = useRef(window.scrollY);

  // New stop: open the bubble with its first line, then tuck it away after a while.
  useEffect(() => {
    setTip(0);
    setOpen(true);
    const t = window.setTimeout(() => setOpen(false), 9000);
    return () => window.clearTimeout(t);
  }, [active]);

  // Walk while the page moves; face the direction of travel.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last.current) > 2) {
        setDir(y > last.current ? 1 : -1);
        setWalking(true);
        window.clearTimeout(idle.current);
        idle.current = window.setTimeout(() => setWalking(false), 180);
      }
      last.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const lines = LINES[active];
  const i = scenes.findIndex((s) => s.id === active);
  const next = scenes[i + 1];

  if (hidden) {
    return (
      <button type="button" className="guide-recall mono" onClick={() => setHidden(false)} aria-label="Bring the guide back">
        TT?
      </button>
    );
  }

  return (
    <aside className={`guide${open ? ' is-open' : ''}`} aria-label="Guide">
      <button
        type="button"
        className="guide__tt"
        style={{ ['--dir' as string]: dir }}
        onClick={() => {
          if (!open) setOpen(true);
          else setTip((t) => (t + 1) % lines.length);
        }}
        aria-label={open ? 'Next tip from the guide' : 'Ask the guide'}
        aria-expanded={open}
      >
        <Conductor className={`${walking ? 'is-walking' : ''}${open ? ' is-talking-soft' : ''}`} />
      </button>
      <div className="bubble guide__bubble" role="status" aria-live="polite" hidden={!open}>
        <p className="bubble__text" key={`${active}-${tip}`}>{lines[tip]}</p>
        <div className="guide__row">
          {next ? (
            <button type="button" className="guide__btn mono" onClick={() => scrollToId(next.id)}>
              Next stop: {next.title} ↓
            </button>
          ) : (
            <button type="button" className="guide__btn mono" onClick={() => scrollToId('wake')}>
              Ride again ↑
            </button>
          )}
          {lines.length > 1 && (
            <button type="button" className="guide__btn guide__btn--ghost mono" onClick={() => setTip((t) => (t + 1) % lines.length)}>
              more
            </button>
          )}
          <button type="button" className="guide__x" onClick={() => setHidden(true)} aria-label="Hide the guide">
            ×
          </button>
        </div>
      </div>
    </aside>
  );
}
