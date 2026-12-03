import { useEffect, useRef, useState } from 'react';
import { gsap } from './gsap';

const LINES = ['> mount /dev/memory', '> replay --day 2026-12-03', '> rendering city…'];

/** ~1.8 s cold open. Any key or click skips. Not shown under reduced motion (caller decides). */
export function Intro({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const done = useRef(false);

  useEffect(() => {
    const el = ref.current!;
    const counter = { v: 0 };
    const finish = () => {
      if (done.current) return;
      done.current = true;
      tl.kill();
      gsap.to(el, { yPercent: -100, duration: 0.9, ease: 'expo.inOut', onComplete: onDone });
      onDoneEarly();
    };
    const onDoneEarly = () => window.dispatchEvent(new Event('intro:leaving'));
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(counter, { v: 100, duration: 1.6, ease: 'power2.inOut', onUpdate: () => setN(Math.round(counter.v)) });
    // Safety net: background tabs throttle animation frames, timers still fire.
    const safety = window.setTimeout(finish, 2600);
    const skip = () => finish();
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => {
      clearTimeout(safety);
      tl.kill();
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className="intro" role="status" aria-label="Loading">
      <div className="intro__log mono" aria-hidden="true">
        {LINES.map((l, i) => (
          <p key={l} style={{ opacity: n > i * 30 ? 1 : 0 }}>{l}</p>
        ))}
      </div>
      <p className="intro__count" aria-hidden="true">{String(n).padStart(3, '0')}</p>
      <p className="intro__skip mono" aria-hidden="true">click or press any key</p>
    </div>
  );
}
