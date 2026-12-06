import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '../styles/story.css';
import { scenes, type SceneId } from '../content/story';
import { gsap, ScrollTrigger, SplitText, startLenis, stopLenis, reduced, holdScroll, scrollToId } from './gsap';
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
import { Refuel } from './Refuel';
import { Dusk } from './Dusk';
import { Ticket, type Journey } from './Ticket';
import { Guide } from './Guide';

const TICKET_KEY = 'nks.ticket';
let introSeen = false;
/** True once the visitor is past the intro and the ticket prompt. Survives StrictMode remounts. */
let begun = false;

function ticketSeen() {
  try {
    return !!sessionStorage.getItem(TICKET_KEY);
  } catch {
    return true;
  }
}

export default function Story({ onPlain }: { onPlain: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<SceneId>('wake');
  const [init] = useState(() => {
    const hash = !!window.location.hash;
    const intro = !introSeen && !reduced() && !hash;
    const ticket = !begun && !hash && !ticketSeen();
    if (!intro && !ticket) begun = true;
    return { intro, ticket };
  });
  const [intro, setIntro] = useState(init.intro);
  const [ticket, setTicket] = useState(init.ticket);
  const [introLeaving, setIntroLeaving] = useState(false);
  const [go, setGo] = useState(begun);
  const showTicket = ticket && (!intro || introLeaving);

  const begin = () => {
    if (begun) return;
    begun = true;
    setGo(true);
    window.dispatchEvent(new Event('story:begin'));
  };

  const pick = (j: Journey) => {
    try {
      sessionStorage.setItem(TICKET_KEY, j);
    } catch {
      /* private mode */
    }
    setTicket(false);
    if (j === 'express') return onPlain();
    begin();
    if (j === 'last') window.setTimeout(() => scrollToId('endofline'), 400);
  };

  // Freeze the page while the TT is asking.
  useEffect(() => {
    if (!showTicket) return;
    holdScroll(true);
    return () => holdScroll(false);
  }, [showTicket]);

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
          if (begun) play();
          else window.addEventListener('story:begin', play, { once: true });

          // Name follows the cursor: nearby letters lean, lift and stretch toward it.
          const nameEl = el.querySelector<HTMLElement>('.wake__name')!;
          const wakeEl = el.querySelector<HTMLElement>('.wake')!;
          const chars = split.chars as HTMLElement[];
          let follow = false;
          reveal.eventCallback('onComplete', () => {
            nameEl.classList.add('is-live');
            follow = true;
          });
          const q = chars.map((c) => ({
            x: gsap.quickTo(c, 'x', { duration: 0.6, ease: 'power3' }),
            y: gsap.quickTo(c, 'y', { duration: 0.6, ease: 'power3' }),
            r: gsap.quickTo(c, 'rotation', { duration: 0.6, ease: 'power3' }),
            s: gsap.quickTo(c, 'scaleY', { duration: 0.6, ease: 'power3' }),
          }));
          const onName = (e: PointerEvent) => {
            if (!follow || e.pointerType === 'touch') return;
            chars.forEach((c, i) => {
              const r = c.getBoundingClientRect();
              const cx = r.left + r.width / 2 - (gsap.getProperty(c, 'x') as number);
              const cy = r.top + r.height / 2 - (gsap.getProperty(c, 'y') as number);
              const dx = e.clientX - cx, dy = e.clientY - cy;
              const k = Math.max(0, 1 - Math.hypot(dx, dy) / 260) ** 2;
              q[i]!.x(Math.max(-14, Math.min(14, dx * k * 0.12)));
              q[i]!.y(-k * 12);
              q[i]!.r(Math.max(-5, Math.min(5, dx * k * 0.03)));
              q[i]!.s(1 + k * 0.1);
              c.classList.toggle('is-near', k > 0.3);
            });
          };
          const offName = () =>
            chars.forEach((c, i) => {
              q[i]!.x(0); q[i]!.y(0); q[i]!.r(0); q[i]!.s(1);
              c.classList.remove('is-near');
            });
          wakeEl.addEventListener('pointermove', onName);
          wakeEl.addEventListener('pointerleave', offName);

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

          // ── 10:30 REFUEL: kettle tilts, pours, the word fills with tea ──
          const fillEl = el.querySelector<HTMLElement>('.refuel__fill')!;
          const setH = () => fillEl.style.setProperty('--h', `${fillEl.offsetHeight}px`);
          setH();
          const clock = el.querySelector<HTMLElement>('.refuel__clock')!;
          const mins = { m: 0 };
          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: { trigger: '.refuel', start: 'top top', end: '+=170%', scrub: 0.6, pin: '.refuel__pin', onRefresh: setH },
            })
            .fromTo('.refuel__kettle', { rotation: 0 }, { rotation: 35, svgOrigin: '60 175', duration: 1, ease: 'power2.inOut' })
            .fromTo('.refuel__stream', { attr: { height: 0, y: 208 } }, { attr: { height: 276, y: 208 }, duration: 0.35 })
            .fromTo('.refuel__liquid', { attr: { y: 498, height: 0 } }, { attr: { y: 352, height: 146 }, duration: 2 })
            .fromTo('.refuel__foam', { attr: { y: 494 } }, { attr: { y: 350 }, duration: 2 }, '<')
            .fromTo(fillEl, { '--fill': 0 }, { '--fill': 1, duration: 2 }, '<')
            .fromTo(mins, { m: 0 }, { m: 12, duration: 2, onUpdate: () => { clock.textContent = `10:${String(30 + Math.round(mins.m)).padStart(2, '0')}`; } }, '<')
            .to('.refuel__stream', { attr: { y: 484, height: 0 }, duration: 0.3 })
            .to('.refuel__kettle', { rotation: 0, svgOrigin: '60 175', duration: 0.8, ease: 'power2.inOut' }, '<')
            .fromTo('.refuel__steam path', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.6 }, '<');

          // ── 18:52 DUSK: sky scrubs to night, sun sets, windows light up ──
          const dclock = el.querySelector<HTMLElement>('.dusk__clock')!;
          const dm = { m: 0 };
          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: { trigger: '.dusk', start: 'top top', end: '+=230%', scrub: 0.8, pin: '.dusk__pin' },
            })
            .fromTo('.dusk__sun', { yPercent: -85 }, { yPercent: 108, duration: 3.3 }, 0)
            .to('.dusk__sky--set', { opacity: 1, duration: 1.3 }, 0.3)
            .to('.dusk__sky--late', { opacity: 1, duration: 1.3 }, 1.5)
            .to('.dusk__sky--night', { opacity: 1, duration: 1.2 }, 2.7)
            .to('.dusk__stars', { opacity: 1, duration: 1 }, 3)
            .fromTo('.dusk__back', { fill: '#b5577a' }, { fill: '#1a1030', duration: 3.6 }, 0.2)
            .fromTo('.dusk__front', { fill: '#5b2546' }, { fill: '#08060d', duration: 3.6 }, 0.2)
            .to('.dusk__text', { color: '#f1ece2', duration: 1.2 }, 1.1)
            .fromTo('.dusk__windows rect', { opacity: 0 }, { opacity: 1, duration: 0.05, stagger: { amount: 1.8, from: 'random' } }, 2)
            .fromTo(dm, { m: 0 }, { m: 102, duration: 4, onUpdate: () => {
              const t = 17 * 60 + 58 + Math.round(dm.m);
              dclock.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
            } }, 0);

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

          return () => {
            window.removeEventListener('story:begin', play);
            wakeEl.removeEventListener('pointermove', onName);
            wakeEl.removeEventListener('pointerleave', offName);
            nameEl.classList.remove('is-live');
            split.revert();
          };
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
          onLeaving={() => {
            setIntroLeaving(true);
            if (!ticket) begin();
          }}
          onDone={() => {
            introSeen = true;
            setIntro(false);
          }}
        />
      )}
      {showTicket && <Ticket onPick={pick} />}
      <Hud active={active} onPlain={onPlain} />
      {go && <Guide active={active} />}
      <Cursor />
      <main id="main">
        <Wake />
        <Commute />
        <Transit />
        <ClockIn />
        <Refuel />
        <Signal />
        <Dusk />
        <AfterHours />
        <EndOfLine onPlain={onPlain} />
      </main>
      <div className="grain" aria-hidden="true" />
      <div className="scanlines" aria-hidden="true" />
    </div>
  );
}
