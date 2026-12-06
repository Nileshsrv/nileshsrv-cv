import { useEffect, useRef } from 'react';

const ARCH_BLUE = '23, 147, 209';
const LIFE = 280; // ms a trail point lives

/**
 * Plain Arch-style arrow pointer plus a crackling lightning trail.
 * Fine pointers only; the native cursor comes back over text fields and the doodle canvas.
 */
export function Cursor() {
  const arrow = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = arrow.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pts: { x: number; y: number; t: number }[] = [];
    let raf = 0;
    let running = false;
    let native = false;

    document.documentElement.classList.add('has-arch-cursor');

    const size = () => {
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    const bolt = (ax: number, ay: number, bx: number, by: number, amp: number) => {
      const dx = bx - ax, dy = by - ay;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const steps = Math.max(1, Math.round(len / 9));
      ctx.moveTo(ax, ay);
      for (let i = 1; i < steps; i++) {
        const k = i / steps, j = (Math.random() - 0.5) * amp;
        ctx.lineTo(ax + dx * k + nx * j, ay + dy * k + ny * j);
      }
      ctx.lineTo(bx, by);
    };

    const frame = () => {
      const now = performance.now();
      while (pts.length && now - pts[0]!.t > LIFE) pts.shift();
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (pts.length < 2 || native) {
        running = false;
        return;
      }
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1]!, b = pts[i]!;
        const life = 1 - (now - b.t) / LIFE;
        if (life <= 0) continue;
        const amp = 10 * life;
        // glow
        ctx.beginPath();
        bolt(a.x, a.y, b.x, b.y, amp);
        ctx.strokeStyle = `rgba(${ARCH_BLUE}, ${0.28 * life})`;
        ctx.lineWidth = 7 * life + 1;
        ctx.stroke();
        // core
        ctx.beginPath();
        bolt(a.x, a.y, b.x, b.y, amp);
        ctx.strokeStyle = `rgba(200, 240, 255, ${0.95 * life})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        // occasional fork
        if (Math.random() < 0.08 * life) {
          ctx.beginPath();
          const ang = Math.random() * Math.PI * 2, r = 14 + Math.random() * 22;
          bolt(b.x, b.y, b.x + Math.cos(ang) * r, b.y + Math.sin(ang) * r, 6);
          ctx.strokeStyle = `rgba(${ARCH_BLUE}, ${0.7 * life})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(frame);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      const t = e.target as HTMLElement | null;
      native = !!t?.closest('input, textarea, select, [data-native-cursor]');
      el.classList.toggle('is-off', native);
      el.classList.toggle('is-hot', !native && !!t?.closest('a, button, label, [role="button"], summary'));
      el.style.opacity = '1';
      if (still || native) return;
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (pts.length > 40) pts.shift();
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };
    const leave = () => (el.style.opacity = '0');
    const down = () => el.classList.add('is-down');
    const up = () => el.classList.remove('is-down');

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('mouseleave', leave);
    window.addEventListener('resize', size);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-arch-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('mouseleave', leave);
      window.removeEventListener('resize', size);
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} className="bolt-trail" aria-hidden="true" />
      <div ref={arrow} className="arch-cursor" aria-hidden="true">
        <svg viewBox="0 0 20 26" width="20" height="26">
          <path d="M1.5 1.5 V20.5 L6.4 15.9 L9.9 23.8 L13.2 22.4 L9.8 14.7 H16.6 Z" />
        </svg>
      </div>
    </>
  );
}
