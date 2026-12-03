# nileshsrv.cv — "Night Shift"

Scroll-driven story portfolio for Nilesh Kumar Srivastava: one day on the line, seven scenes
(wake → platform → train → office → lab → after hours → rooftop).

Vite + React 19 + TypeScript, GSAP (ScrollTrigger, SplitText, ScrambleText), Lenis smooth scroll.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # prebuild snapshots GitHub repos + READMEs (never fails the build)
npm run preview
```

- Copy: `src/content/*.ts` (facts) and `src/content/story.ts` (scene list, narration, which projects ride the train).
- Scenes: `src/story/*.tsx`. All scroll animation lives in `src/story/Story.tsx`.
- Background video: `public/video/*.mp4` (Mixkit free license, see `public/video/CREDITS.md`).
- `#plain` is the accessible, no-animation version of the same content.
- `scripts/make-og.py` regenerates `public/og.jpg`.

Open items are marked `TODO(nilesh)` in `src/content/`.
