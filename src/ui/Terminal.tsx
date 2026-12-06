import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Starfield } from './Starfield';
import { identity, education, experience } from '../content/identity';
import { skills } from '../content/skills';

type Line = { kind: 'in' | 'out' | 'err'; body: ReactNode };

const HELP: Line[] = [
  { kind: 'out', body: 'commands: help · whoami · skills · contact · instagram · resume · clear · exit' },
];

function run(cmd: string): Line[] | 'clear' | 'exit' {
  switch (cmd) {
    case '':
      return [];
    case 'help':
    case '?':
      return HELP;
    case 'about':
      return [{ kind: 'err', body: 'about: deprecated. try whoami' }];
    case 'whoami':
      return [
        { kind: 'out', body: `${identity.name} — ${identity.tagline}` },
        { kind: 'out', body: identity.bio },
        { kind: 'out', body: `based: ${identity.based} · studying: ${identity.studying}` },
        ...experience.map((e) => ({ kind: 'out' as const, body: `now: ${e.role}, ${e.org} (${e.period})` })),
        ...education.map((e) => ({ kind: 'out' as const, body: `edu: ${e.what}, ${e.where} (${e.when})` })),
        { kind: 'out', body: `campus: ${identity.campus.join(' · ')}` },
      ];
    case 'skills':
      return skills.map((g) => ({ kind: 'out' as const, body: `${g.label.padEnd(20, ' ')} ${g.tools.join(', ')}` }));
    case 'contact':
      return [
        { kind: 'out', body: <>email    <a href={`mailto:${identity.email}`}>{identity.email}</a></> },
        { kind: 'out', body: <>linkedin <a href={identity.linkedin} target="_blank" rel="noopener noreferrer">{identity.linkedin.replace('https://www.', '')}</a></> },
        { kind: 'out', body: <>github   <a href={identity.github.url} target="_blank" rel="noopener noreferrer">github.com/{identity.github.handle}</a></> },
        { kind: 'out', body: <>insta    <a href={identity.instagram.url} target="_blank" rel="noopener noreferrer">@{identity.instagram.handle}</a></> },
      ];
    case 'instagram':
    case 'insta':
    case 'ig':
    case 'instagram.com/nileshsrv_0725':
    case '@nileshsrv_0725':
      window.open(identity.instagram.url, '_blank', 'noopener,noreferrer');
      return [{ kind: 'out', body: <>opening instagram → <a href={identity.instagram.url} target="_blank" rel="noopener noreferrer">@{identity.instagram.handle}</a></> }];
    case 'resume':
    case 'résumé':
      return [{ kind: 'out', body: <>résumé → <a href={identity.resume}>{identity.resume}</a></> }];
    case 'clear':
      return 'clear';
    case 'exit':
    case 'quit':
      return 'exit';
    default:
      return [{ kind: 'err', body: `command not found: ${cmd}. type help` }];
  }
}

export default function Terminal({ onExit, autoFocus = true }: { onExit: () => void; autoFocus?: boolean }) {
  const [lines, setLines] = useState<Line[]>([
    { kind: 'out', body: `UART0 @ 115200 · connected to ${identity.initials}-01` },
    ...HELP,
  ]);
  const [value, setValue] = useState('');
  const history = useRef<string[]>([]);
  const hIdx = useRef(-1);
  const logRef = useRef<HTMLDivElement>(null);
  const focused = useRef(false);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [lines]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = value.trim();
    const cmd = raw.toLowerCase();
    setValue('');
    if (raw) history.current.unshift(raw);
    hIdx.current = -1;
    const out = run(cmd);
    if (out === 'exit') return onExit();
    if (out === 'clear') return setLines([]);
    setLines((l) => [...l, { kind: 'in', body: raw }, ...out]);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const h = history.current;
      hIdx.current = Math.max(-1, Math.min(h.length - 1, hIdx.current + (e.key === 'ArrowUp' ? 1 : -1)));
      setValue(hIdx.current < 0 ? '' : h[hIdx.current]!);
    }
  };

  return (
    <div className="term term--galaxy" onClick={(e) => (e.target as HTMLElement).tagName !== 'A' && logRef.current?.parentElement?.querySelector('input')?.focus()}>
      <Starfield />
      <div className="term__bar silk" aria-hidden="true">
        <span>/dev/ttyUSB0</span>
        <span>115200 8N1</span>
      </div>
      <div ref={logRef} className="term__log" role="log" aria-live="polite" aria-label="Terminal output">
        {lines.map((l, i) => (
          <div key={i} className={`term__line term__line--${l.kind}`}>
            {l.kind === 'in' && <span className="term__prompt" aria-hidden="true">&gt; </span>}
            {l.body}
          </div>
        ))}
      </div>
      <form className="term__form" onSubmit={submit}>
        <label htmlFor="uart-in" className="term__prompt">&gt;</label>
        <input
          id="uart-in"
          className="term__input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKey}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Serial command. Type help for commands."
          ref={(el) => {
            // Desktop only: focusing on touch would pop the keyboard over the panel.
            if (el && autoFocus && !focused.current && window.matchMedia('(pointer: fine)').matches) {
              focused.current = true;
              el.focus({ preventScroll: true });
            }
          }}
        />
      </form>
    </div>
  );
}
