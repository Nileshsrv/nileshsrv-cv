import { useEffect, useRef } from 'react';

/** Twinkling, slowly drifting stars behind the terminal. Pauses off-screen and under reduced motion. */
export function Starfield({ count = 140 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, visible = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const stars = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() ** 3 * 1.6 + 0.35,
      p: Math.random() * Math.PI * 2,
      s: 0.6 + Math.random() * 1.8,
      v: 0.002 + Math.random() * 0.006,
      hue: [210, 260, 290, 190, 40][Math.floor(Math.random() * 5)]!,
    }));
    let shoot: { x: number; y: number; t: number } | null = null;

    const size = () => {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        if (!still) s.x = (s.x + s.v / 60) % 1;
        const a = still ? 0.8 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s.s + s.p));
        ctx.beginPath();
        ctx.fillStyle = `hsla(${s.hue}, 90%, 88%, ${a})`;
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.3) {
          ctx.fillStyle = `hsla(${s.hue}, 100%, 80%, ${a * 0.18})`;
          ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r * 4, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Occasional shooting star.
      if (!still) {
        if (!shoot && Math.random() < 0.003) shoot = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.4, t: 0 };
        if (shoot) {
          shoot.t += 1;
          const len = 90, k = shoot.t * 9;
          const g = ctx.createLinearGradient(shoot.x + k - len, shoot.y + k * 0.45 - len * 0.45, shoot.x + k, shoot.y + k * 0.45);
          g.addColorStop(0, 'rgba(255,255,255,0)');
          g.addColorStop(1, 'rgba(220,235,255,0.9)');
          ctx.strokeStyle = g; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(shoot.x + k - len, shoot.y + k * 0.45 - len * 0.45); ctx.lineTo(shoot.x + k, shoot.y + k * 0.45); ctx.stroke();
          if (shoot.t > 60) shoot = null;
        }
      }
    };
    const loop = (t: number) => { draw(t); if (visible && !still) raf = requestAnimationFrame(loop); };

    size();
    const ro = new ResizeObserver(() => { size(); draw(performance.now()); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    draw(0);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [count]);

  return <canvas ref={ref} className="starfield" aria-hidden="true" />;
}
