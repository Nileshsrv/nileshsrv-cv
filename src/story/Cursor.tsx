import { useEffect, useRef } from 'react';
import { gsap } from './gsap';

/** Decorative follower ring on fine pointers. The system cursor stays visible. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      const hot = (e.target as HTMLElement | null)?.closest('a, button, input, [role="button"]');
      el.classList.toggle('is-hot', !!hot);
    };
    window.addEventListener('pointermove', move, { passive: true });
    el.style.opacity = '1';
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return <div ref={ref} className="cursor" aria-hidden="true" />;
}
