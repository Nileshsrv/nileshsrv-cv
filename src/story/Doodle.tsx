import { useCallback, useEffect, useRef, useState } from 'react';
import { identity } from '../content/identity';

type ThemeId = 'night' | 'chalk' | 'blueprint' | 'paper' | 'sunset';
type Tool = 'pen' | 'neon' | 'eraser';
interface Pt { x: number; y: number; p: number }
interface Stroke { tool: Tool; color: string; size: number; pts: Pt[] }

const THEMES: { id: ThemeId; name: string; colors: string[]; ui: 'dark' | 'light' }[] = [
  { id: 'night', name: 'Night shift', colors: ['#ff2b2b', '#39ff8f', '#ffb020', '#f1ece2', '#8f7bff'], ui: 'dark' },
  { id: 'chalk', name: 'Chalkboard', colors: ['#f6f4ee', '#f7e27c', '#ff9ecf', '#9fd3ff', '#b6f28f'], ui: 'dark' },
  { id: 'blueprint', name: 'Blueprint', colors: ['#ffffff', '#ffd166', '#7ae7ff', '#ff8fa3', '#0b1d3a'], ui: 'dark' },
  { id: 'paper', name: 'Notebook', colors: ['#111111', '#d92b2b', '#1d4ed8', '#15803d', '#ffb020'], ui: 'light' },
  { id: 'sunset', name: 'Sunset', colors: ['#1b0f2e', '#ffffff', '#fff3b0', '#ff2b6d', '#2b1055'], ui: 'light' },
];

function paintBg(ctx: CanvasRenderingContext2D, w: number, h: number, theme: ThemeId) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  if (theme === 'night') {
    ctx.fillStyle = '#070707';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(57,255,143,.13)';
    for (let x = 12; x < w; x += 24) for (let y = 12; y < h; y += 24) ctx.fillRect(x, y, 1.5, 1.5);
  } else if (theme === 'chalk') {
    ctx.fillStyle = '#21392d';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < (w * h) / 900; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, Math.random() * 30, 1);
    }
    ctx.strokeStyle = '#6b4a2b';
    ctx.lineWidth = 14;
    ctx.strokeRect(0, 0, w, h);
  } else if (theme === 'blueprint') {
    ctx.fillStyle = '#0d4a86';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 16) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 16) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.2)';
    for (let x = 0; x < w; x += 80) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 80) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke(); }
  } else if (theme === 'paper') {
    ctx.fillStyle = '#f6f1e6';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(29,78,216,.18)';
    ctx.lineWidth = 1;
    for (let y = 40; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(217,43,43,.45)';
    ctx.beginPath(); ctx.moveTo(56.5, 0); ctx.lineTo(56.5, h); ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2b1055');
    g.addColorStop(0.45, '#d53369');
    g.addColorStop(0.8, '#ff8a4c');
    g.addColorStop(1, '#ffd36e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = Math.min(w, h) * 0.22;
    const sg = ctx.createLinearGradient(0, h * 0.6 - r, 0, h * 0.6 + r);
    sg.addColorStop(0, '#fff3b0');
    sg.addColorStop(1, '#ff5f6d');
    ctx.fillStyle = sg;
    ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.arc(w / 2, h * 0.62, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function paintStroke(ctx: CanvasRenderingContext2D, s: Stroke, w: number, h: number, from = 0) {
  const pts = s.pts;
  if (!pts.length) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = s.tool === 'eraser' ? 'destination-out' : 'source-over';
  ctx.strokeStyle = s.tool === 'eraser' ? '#000' : s.color;
  ctx.fillStyle = ctx.strokeStyle;
  if (s.tool === 'neon') {
    ctx.shadowColor = s.color;
    ctx.shadowBlur = s.size * 1.6;
  }
  const W = (p: Pt) => s.size * (0.55 + 0.45 * (p.p || 0.5)) * (s.tool === 'eraser' ? 2 : 1);
  if (pts.length === 1) {
    const p = pts[0]!;
    ctx.beginPath(); ctx.arc(p.x * w, p.y * h, W(p) / 2, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = Math.max(1, from); i < pts.length; i++) {
    const a = pts[i - 1]!, b = pts[i]!;
    const prev = pts[i - 2] ?? a;
    ctx.beginPath();
    ctx.lineWidth = W(b);
    ctx.moveTo(((prev.x + a.x) / 2) * w, ((prev.y + a.y) / 2) * h);
    ctx.quadraticCurveTo(a.x * w, a.y * h, ((a.x + b.x) / 2) * w, ((a.y + b.y) / 2) * h);
    ctx.stroke();
    if (s.tool === 'neon') {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,.75)';
      ctx.lineWidth = Math.max(1, W(b) * 0.3);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

export function Doodle() {
  const box = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const live = useRef<Stroke | null>(null);
  const dims = useRef({ w: 0, h: 0, dpr: 1 });
  const [theme, setTheme] = useState<ThemeId>('night');
  const [tool, setTool] = useState<Tool>('neon');
  const [color, setColor] = useState(THEMES[0]!.colors[0]!);
  const [size, setSize] = useState(8);
  const [count, setCount] = useState(0);
  const [note, setNote] = useState('');
  const [flash, setFlash] = useState(false);
  const themeDef = THEMES.find((t) => t.id === theme)!;

  const redraw = useCallback(() => {
    const { w, h } = dims.current;
    const b = bg.current?.getContext('2d');
    const k = ink.current?.getContext('2d');
    if (!b || !k) return;
    paintBg(b, w, h, theme);
    k.clearRect(0, 0, w, h);
    strokes.current.forEach((s) => paintStroke(k, s, w, h));
  }, [theme]);

  // Size canvases to the box (and keep drawings, which are stored in 0..1 coordinates).
  useEffect(() => {
    const el = box.current!;
    const fit = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      dims.current = { w: r.width, h: r.height, dpr };
      for (const c of [bg.current!, ink.current!]) {
        c.width = Math.round(r.width * dpr);
        c.height = Math.round(r.height * dpr);
        c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      redraw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [redraw]);

  const pickTheme = (id: ThemeId) => {
    setTheme(id);
    setColor(THEMES.find((t) => t.id === id)!.colors[0]!);
    if (tool === 'eraser') setTool('pen');
  };

  const at = (e: React.PointerEvent): Pt => {
    const r = ink.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, p: e.pressure || 0.5 };
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = { tool, color, size, pts: [at(e)] };
    const { w, h } = dims.current;
    paintStroke(ink.current!.getContext('2d')!, live.current, w, h);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = live.current;
    if (!s) return;
    const evs = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    const r = ink.current!.getBoundingClientRect();
    const from = s.pts.length;
    for (const ev of evs) s.pts.push({ x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height, p: ev.pressure || 0.5 });
    const { w, h } = dims.current;
    paintStroke(ink.current!.getContext('2d')!, s, w, h, from);
  };
  const up = () => {
    if (!live.current) return;
    strokes.current.push(live.current);
    live.current = null;
    setCount(strokes.current.length);
  };

  const undo = () => {
    strokes.current.pop();
    setCount(strokes.current.length);
    redraw();
  };
  const clear = () => {
    strokes.current = [];
    setCount(0);
    redraw();
  };

  const say = (m: string) => {
    setNote(m);
    window.setTimeout(() => setNote(''), 2600);
  };

  /** Flattens background + ink + a small stamp into one PNG. */
  const snapshot = (): Promise<Blob> =>
    new Promise((resolve, reject) => {
      const { w, h, dpr } = dims.current;
      const c = document.createElement('canvas');
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      const x = c.getContext('2d')!;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintBg(x, w, h, theme);
      x.drawImage(ink.current!, 0, 0, w, h);
      x.font = '600 12px "JetBrains Mono Variable", monospace';
      x.textAlign = 'right';
      x.fillStyle = themeDef.ui === 'dark' ? 'rgba(241,236,226,.7)' : 'rgba(17,17,17,.65)';
      x.fillText(`doodled on ${identity.site} · ${new Date().toLocaleDateString('en-GB')}`, w - 14, h - 14);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('empty'))), 'image/png');
    });

  const shutter = () => {
    setFlash(true);
    window.setTimeout(() => setFlash(false), 450);
  };
  const fileName = () => `doodle-${identity.site.replace('.', '-')}-${Date.now()}.png`;

  const save = async () => {
    shutter();
    const blob = await snapshot();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName();
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    say('Saved to your downloads.');
  };

  const copy = async () => {
    shutter();
    try {
      if (!('ClipboardItem' in window)) throw new Error('no clipboard');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': snapshot() })]);
      say('Image copied. Paste it anywhere.');
    } catch {
      say('Your browser blocked copying the image. Use Snap to save it instead.');
    }
  };

  const share = async () => {
    shutter();
    const blob = await snapshot();
    const file = new File([blob], fileName(), { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'My doodle', text: `Doodled on ${identity.siteUrl}` });
        return;
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') return;
      }
    }
    await save();
    say('Sharing isn’t supported here, so I saved it instead.');
  };

  return (
    <section className={`doodle doodle--${themeDef.ui}`} aria-labelledby="doodle-h">
      <div className="doodle__head">
        <h3 id="doodle-h" className="doodle__title">Leave your mark</h3>
        <div className="doodle__themes" role="radiogroup" aria-label="Board theme">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={theme === t.id}
              className={`doodle__theme doodle__theme--${t.id}${theme === t.id ? ' is-on' : ''}`}
              onClick={() => pickTheme(t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <div ref={box} className={`doodle__board${flash ? ' is-flash' : ''}`} data-lenis-prevent data-native-cursor>
        <canvas ref={bg} className="doodle__bg" aria-hidden="true" />
        <canvas
          ref={ink}
          className={`doodle__ink doodle__ink--${tool}`}
          role="img"
          aria-label="Drawing canvas. Draw with a mouse, pen or finger."
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        />
        {count === 0 && <p className="doodle__empty mono" aria-hidden="true">draw anything ✎</p>}
        <span className="doodle__flash" aria-hidden="true" />
      </div>

      <div className="doodle__bar">
        <div className="doodle__group" role="radiogroup" aria-label="Tool">
          {(['pen', 'neon', 'eraser'] as Tool[]).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={tool === t} className={`doodle__tool${tool === t ? ' is-on' : ''}`} onClick={() => setTool(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="doodle__group" role="radiogroup" aria-label="Colour">
          {themeDef.colors.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c && tool !== 'eraser'}
              aria-label={`Colour ${c}`}
              className={`doodle__swatch${color === c && tool !== 'eraser' ? ' is-on' : ''}`}
              style={{ background: c }}
              onClick={() => {
                setColor(c);
                if (tool === 'eraser') setTool('pen');
              }}
            />
          ))}
          <label className="doodle__pick" aria-label="Custom colour">
            <input type="color" value={color} onChange={(e) => { setColor(e.target.value); if (tool === 'eraser') setTool('pen'); }} />
          </label>
        </div>
        <label className="doodle__size mono">
          size
          <input type="range" min={2} max={40} value={size} onChange={(e) => setSize(+e.target.value)} />
        </label>
        <div className="doodle__group">
          <button type="button" className="doodle__tool" onClick={undo} disabled={!count}>undo</button>
          <button type="button" className="doodle__tool" onClick={clear} disabled={!count}>clear</button>
        </div>
        <div className="doodle__group doodle__group--out">
          <button type="button" className="pill pill--hot" onClick={save}>📸 Snap</button>
          <button type="button" className="pill" onClick={copy}>Copy image</button>
          <button type="button" className="pill" onClick={share}>Share ↗</button>
        </div>
      </div>
      <p className="doodle__note mono" role="status" aria-live="polite">{note}</p>
    </section>
  );
}
