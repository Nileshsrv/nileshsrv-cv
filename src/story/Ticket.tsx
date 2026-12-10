import { useEffect, useRef, useState } from 'react';
import { Conductor } from './Conductor';
import { gsap, reduced } from './gsap';

export type Journey = 'ride' | 'express' | 'last';

const QUESTION = 'Tickets, please! What kind of journey are we taking today?';

const OPTIONS: { id: Journey; name: string; line: string; code: string }[] = [
  { id: 'ride', name: 'The full ride', line: 'Scroll the whole story: metro, office, sunset, night.', code: 'NKS · ALL STATIONS' },
  { id: 'express', name: 'Express', line: 'One plain page. Just the facts, no train.', code: 'NKS · NON-STOP' },
  { id: 'last', name: 'Last stop', line: 'Skip to contact, the terminal and the doodle board.', code: 'NKS · TERMINUS' },
];

/** Opening prompt: the TT asks what kind of journey the visitor wants. */
export function Ticket({ onPick }: { onPick: (j: Journey) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState(reduced() ? QUESTION.length : 0);
  const [punched, setPunched] = useState<Journey | null>(null);
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const still = reduced();
    const ctx = gsap.context(() => {
      if (still) return;
      gsap.from('.ticket__tt', { x: -120, opacity: 0, duration: 0.8, ease: 'back.out(1.4)' });
      gsap.from('.ticket__bubble', { scale: 0.6, opacity: 0, transformOrigin: '0% 100%', duration: 0.5, delay: 0.35, ease: 'back.out(2)' });
      gsap.fromTo('.ticket__stub', { y: 40, opacity: 0, rotation: () => gsap.utils.random(-6, 6) }, { y: 0, opacity: 1, rotation: 0, duration: 0.6, stagger: 0.1, delay: 1.1, ease: 'power3.out', clearProps: 'transform' });
      gsap.from('.ticket__hint', { opacity: 0, duration: 0.5, delay: 1.6 });
    }, el);
    let i = 0;
    const timer = still
      ? 0
      : window.setInterval(() => {
          i += 1;
          setTyped(i);
          if (i >= QUESTION.length) window.clearInterval(timer);
        }, 24);
    const t = window.setTimeout(() => first.current?.focus({ preventScroll: true }), still ? 0 : 1200);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && pick('ride');
    window.addEventListener('keydown', onKey);
    return () => {
      ctx.revert();
      window.clearInterval(timer);
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = (j: Journey) => {
    if (punched) return;
    setPunched(j);
    if (reduced()) return onPick(j);
    const el = ref.current!;
    gsap
      .timeline({ onComplete: () => onPick(j) })
      .to(el.querySelector('.tt__arm'), { rotation: 22, svgOrigin: '70 78', duration: 0.12, yoyo: true, repeat: 1 })
      .to(el, { opacity: 0, duration: 0.45, ease: 'power2.in' }, '+=0.35');
  };

  const talking = typed < QUESTION.length;

  return (
    <div ref={ref} className="ticket" role="dialog" aria-modal="true" aria-labelledby="ticket-q">
      <div className="ticket__stage">
        <div className="ticket__who">
          <Conductor className={`ticket__tt${talking ? ' is-talking' : ''}`} />
          <div className="bubble ticket__bubble">
            <p id="ticket-q" className="bubble__text" aria-label={QUESTION}>
              <span aria-hidden="true">{QUESTION.slice(0, typed)}</span>
              {talking && <span className="bubble__caret" aria-hidden="true" />}
            </p>
            <span className="bubble__who mono">— TT, Line 1</span>
          </div>
        </div>
        <ul className="ticket__opts" role="list">
          {OPTIONS.map((o, i) => (
            <li key={o.id}>
              <button
                ref={i === 0 ? first : undefined}
                type="button"
                className={`ticket__stub ticket__stub--${o.id}${punched === o.id ? ' is-punched' : ''}`}
                onClick={() => pick(o.id)}
              >
                <span className="ticket__code mono">{o.code}</span>
                <span className="ticket__name">{o.name}</span>
                <span className="ticket__line">{o.line}</span>
                <span className="ticket__hole" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <p className="ticket__hint mono">You can switch any time from the top bar</p>
      </div>
    </div>
  );
}
