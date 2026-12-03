import { useLayoutEffect, useRef, useState } from 'react';
import '../styles/story.css';
import { scenes, type SceneId } from '../content/story';
import { gsap, ScrollTrigger, SplitText, startLenis, stopLenis, reduced } from './gsap';
import { Hud } from './Hud';
import { Intro } from './Intro';
import { Cursor } from './Cursor';
import { Wake } from './Wake';
import { Commute } from './Commute';
import { Transit } from './Transit';
import { ClockIn } from './ClockIn';
import { Signal } from './Signal';
import { AfterHours } from './AfterHours';
import { EndOfLine } from './EndOfLine';

let introSeen = false;

export default function Story({ onPlain }: { onPlain: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<SceneId>('wake');
  const [intro, setIntro] = useState(() => !introSeen && !reduced() && !window.location.hash);

  useLayoutEffect(() => {
    const el = root.current!;
    startLenis();
    // One matchMedia scoped to the story owns every animation, so a single revert undoes all of it.
    const mm = gsap.matchMedia(el);
    {

      // ── Feature cards: exactly as briefed ──
      // Fade in + slide up from 40px, 0.15s stagger, when the section top hits 80% of the viewport.
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo('.feature-card', { y: 40, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.15,
          scrollTrigger: { trigger: '.features', start: 'top 80%', toggleActions: 'play none none none' },
        });
      });

      mm.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          desktop: '(min-width: 820px)',
        },
        (c) => {
          const { motion, desktop } = c.conditions as { motion: boolean; desktop: boolean };
          if (!motion) return;

          // ── 01 WAKE: split name reveal + scroll-out ──
          const split = new SplitText('.wake__line', { type: 'chars', charsClass: 'ch' });
          const reveal = gsap.timeline({ paused: true });
          reveal
            .from(split.chars, { yPercent: 115, rotate: 6, duration: 1.1, ease: 'expo.out', stagger: 0.025 })
            .from('.wake .kicker, .wake__mono .voice, .wake__sub, .wake .chyron, .scrollcue', { opacity: 0, y: 16, duration: 0.7, stagger: 0.08, ease: 'power2.out' }, '-=0.7');
          const play = () => reveal.play();
          if (introSeen || !document.querySelector('.intro')) play();
          else window.addEventListener('intro:leaving', play, { once: true });

          gsap.to('.wake__inner', {
            yPercent: -18,
            opacity: 0,
            ease: 'none',
            scrollTrigger: { trigger: '.wake', start: 'top top', end: 'bottom top', scrub: true },
          });
          gsap.to('.wake__media', {
            scale: 1.25,
            ease: 'none',
            scrollTrigger: { trigger: '.wake', start: 'top top', end: 'bottom top', scrub: true },
          });

          // ── 02 COMMUTE: pinned, lines light up one by one ──
          const lines = gsap.utils.toArray<HTMLElement>('.commute__line');
          if (desktop) {
            const ctl = gsap.timeline({
              scrollTrigger: { trigger: '.commute', start: 'top top', end: `+=${lines.length * 55}%`, scrub: 0.6, pin: '.commute__pin' },
            });
            ctl.from('.commute__head', { opacity: 0.08, y: 30, duration: 1 });
            lines.forEach((l) => ctl.fromTo(l, { opacity: 0.1, x: -30 }, { opacity: 1, x: 0, duration: 1 }));
            ctl.fromTo('.commute__frame', { clipPath: 'inset(30% 20% 30% 20%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: lines.length, ease: 'none' }, 0);
          } else {
            // Phones: no pin (the column is taller than the screen); each line lights as it arrives.
            lines.forEach((l) =>
              gsap.fromTo(l, { opacity: 0.1, x: -20 }, { opacity: 1, x: 0, duration: 0.6, scrollTrigger: { trigger: l, start: 'top 85%' } }),
            );
          }

          // ── 03 TRANSIT: doors open, then the horizontal ride ──
          const track = el.querySelector<HTMLElement>('.transit__track')!;
          const dist = () => track.scrollWidth - window.innerWidth;
          const ttl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: '.transit',
              start: 'top top',
              end: () => `+=${dist() + window.innerHeight * 0.9}`,
              scrub: 0.8,
              pin: '.transit__pin',
              invalidateOnRefresh: true,
            },
          });
          ttl
            .to('.doors__text', { opacity: 0, duration: 0.15 })
            .to('.door--l', { xPercent: -101, duration: 0.6, ease: 'power2.in' }, '<')
            .to('.door--r', { xPercent: 101, duration: 0.6, ease: 'power2.in' }, '<')
            .to(track, { x: () => -dist(), duration: 3 })
            .fromTo('.linemap__fill', { scaleX: 0 }, { scaleX: 1, duration: 3 }, '<');
          gsap.utils.toArray<HTMLElement>('.station').forEach((card) => {
            gsap.from(card.querySelectorAll('.station__name, .station__what, .stack, .station__links'), {
              opacity: 0,
              y: 30,
              stagger: 0.06,
              duration: 0.6,
              scrollTrigger: { trigger: card, containerAnimation: ttl, start: 'left 85%', toggleActions: 'play none none reverse' },
            });
          });

          // ── 04 CLOCK IN ──
          gsap.from('.badge-card', { y: 60, opacity: 0, rotate: -2, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.badge-card', start: 'top 85%' } });
          gsap.fromTo('.clockin__frame', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'expo.inOut', scrollTrigger: { trigger: '.clockin__frame', start: 'top 80%' } });

          // ── 05 SIGNAL: redaction bars glitch in, paper slams ──
          gsap.from('.paper', { scale: 0.9, opacity: 0, duration: 0.9, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.paper', start: 'top 80%' } });
          gsap.from('.redact__bar', { scaleX: 0, transformOrigin: 'left', duration: 0.6, stagger: 0.15, ease: 'steps(8)', scrollTrigger: { trigger: '.paper', start: 'top 70%' } });
          gsap.from('.frontier-card', { y: 50, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.signal__grid', start: 'top 85%' } });

          // ── 06 AFTER HOURS: marquee rides the scroll, log types in ──
          gsap.fromTo('.marquee__row--a', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.afterhours', start: 'top bottom', end: 'bottom top', scrub: true } });
          gsap.fromTo('.marquee__row--b', { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.afterhours', start: 'top bottom', end: 'bottom top', scrub: true } });
          gsap.from('.log__row', { opacity: 0, x: -20, duration: 0.4, stagger: 0.05, ease: 'power2.out', scrollTrigger: { trigger: '.log', start: 'top 80%' } });

          // ── 07 END OF LINE ──
          gsap.from('.endofline__big span', { yPercent: 100, opacity: 0, duration: 1, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.endofline__big', start: 'top 85%' } });

          // Scene titles scramble when they arrive.
          gsap.utils.toArray<HTMLElement>('.scene-title__t').forEach((t) => {
            const text = t.textContent ?? '';
            gsap.to(t, { duration: 1, scrambleText: { text, chars: '01!<>-_\\/[]{}=+*^?#', speed: 0.6 }, scrollTrigger: { trigger: t, start: 'top 85%' } });
          });

          // Parallax on framed videos (desktop only).
          if (desktop) {
            gsap.utils.toArray<HTMLElement>('.frame .vid').forEach((v) => {
              gsap.fromTo(v, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: v.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
            });
          }

          return () => split.revert();
        },
      );
    }

    // Scene tracking for the HUD clock. Created after the pins so it measures their added scroll length.
    const track = gsap.context(() => {
      scenes.forEach((s) => {
        ScrollTrigger.create({
          trigger: `#${s.id}`,
          start: 'top 55%',
          end: 'bottom 55%',
          refreshPriority: -1,
          onToggle: (self) => self.isActive && setActive(s.id),
        });
      });
    }, el);
    ScrollTrigger.sort();

    // Fonts and videos change layout: refresh once they settle.
    const refresh = () => ScrollTrigger.refresh();
    void document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);

    return () => {
      window.removeEventListener('load', refresh);
      track.revert();
      mm.revert();
      stopLenis();
    };
  }, []);

  // HUD clock scrambles to the new time on scene change.
  useLayoutEffect(() => {
    if (reduced()) return;
    const s = scenes.find((x) => x.id === active)!;
    gsap.to('[data-hud-time]', { duration: 0.6, scrambleText: { text: s.time, chars: '0123456789', speed: 0.8 } });
    gsap.to('[data-hud-place]', { duration: 0.6, scrambleText: { text: s.place, chars: 'upperCase', speed: 0.6 } });
  }, [active]);

  return (
    <div ref={root} className="story">
      <a className="skip-link" href="#endofline">Skip to contact</a>
      {intro && (
        <Intro
          onDone={() => {
            introSeen = true;
            setIntro(false);
          }}
        />
      )}
      <Hud active={active} onPlain={onPlain} />
      <Cursor />
      <main id="main">
        <Wake />
        <Commute />
        <Transit />
        <ClockIn />
        <Signal />
        <AfterHours />
        <EndOfLine onPlain={onPlain} />
      </main>
      <div className="grain" aria-hidden="true" />
      <div className="scanlines" aria-hidden="true" />
    </div>
  );
}
