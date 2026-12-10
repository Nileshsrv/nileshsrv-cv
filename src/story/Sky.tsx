/**
 * Ambient daylight. A very soft, blurred glow that follows the story's clock:
 * rises low-left at dawn, sits high and faint at midday, sets low-right, then a cool moon.
 * Screen-blended so it only lifts dark scenes; on light scenes it all but disappears.
 */
export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <div className="sky__sun" />
      <div className="sky__moon" />
    </div>
  );
}

const RISE = 6 * 60 + 10;
const SET = 18 * 60 + 55;
const FADE = 30;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Paint the sky and the HUD's sun/moon for a time of day in minutes. `hide` mutes the glow (scenes with their own sky). */
export function paintSky(m: number, hide = false) {
  const root = document.querySelector<HTMLElement>('.sky');
  const dot = document.querySelector<SVGCircleElement>('.hud__sun');
  const t = (m - RISE) / (SET - RISE);
  const day = clamp(t) === t;
  const tt = clamp(t);
  const lift = Math.sin(Math.PI * tt); // 0 at the horizon, 1 at noon
  const edge = 1 - lift;

  // fade the sun in after sunrise / out after sunset, and the moon the other way
  const sunVis = clamp((m - (RISE - FADE)) / FADE) * clamp((SET + FADE - m) / FADE);
  const moonVis = 1 - clamp((m - (RISE - FADE)) / (FADE * 2)) * clamp((SET + FADE * 2 - m) / (FADE * 2));

  if (root) {
    const hue = 16 + 32 * lift;
    const light = 56 + 30 * lift;
    root.style.setProperty('--sun-x', `${6 + 88 * tt}vw`);
    root.style.setProperty('--sun-y', `${100 - 82 * lift}vh`);
    root.style.setProperty('--sun-c', `hsl(${hue} 100% ${light}%)`);
    root.style.setProperty('--sun-o', hide ? '0' : String((0.04 + 0.2 * edge ** 1.6) * sunVis));
    root.style.setProperty('--moon-o', hide ? '0' : String(0.16 * moonVis));
  }

  if (dot) {
    // Day: the sun walks the arc. Night: the moon does.
    const nightLen = 24 * 60 - (SET - RISE);
    const nt = clamp(((m - SET + 24 * 60) % (24 * 60)) / nightLen);
    const a = Math.PI * (1 - (day ? tt : nt));
    dot.setAttribute('cx', (18 + 15 * Math.cos(a)).toFixed(2));
    dot.setAttribute('cy', (17 - 15 * Math.sin(a)).toFixed(2));
    dot.classList.toggle('is-moon', !day);
  }
}
