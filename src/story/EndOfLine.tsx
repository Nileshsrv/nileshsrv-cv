import { lazy, Suspense, useState } from 'react';
import { identity } from '../content/identity';
import { monologue, sceneById } from '../content/story';
import { Video } from './Video';
import { Chyron, SceneTitle } from './bits';
import { Doodle } from './Doodle';

const Terminal = lazy(() => import('../ui/Terminal'));

export function EndOfLine({ onPlain }: { onPlain: () => void }) {
  const scene = sceneById('endofline');
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
    window.setTimeout(() => setCopied('idle'), 2200);
  };

  return (
    <section id="endofline" className="scene endofline" aria-labelledby="end-h">
      <div className="endofline__bg">
        <Video name="city" />
        <div className="tint tint--night" />
      </div>
      <Chyron scene={scene} />
      <div className="wrap endofline__inner">
        <SceneTitle scene={scene} id="end-h" />
        <p className="endofline__big">
          <span>{monologue.endofline.head}</span>
          <span className="endofline__red">{monologue.endofline.sub}</span>
        </p>
        <a className="endofline__mail" href={`mailto:${identity.email}`}>
          {identity.email}
        </a>
        <div className="endofline__actions">
          <button type="button" className="pill pill--hot" onClick={copy}>
            {copied === 'ok' ? 'Copied ✓' : copied === 'fail' ? 'Copy failed' : 'Copy email'}
          </button>
          <a className="pill" href={identity.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          <a className="pill" href={identity.github.url} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a className="pill" href={identity.instagram.url} target="_blank" rel="noopener noreferrer">Instagram ↗</a>
          <a className="pill" href={identity.resume}>Résumé PDF</a>
          <button type="button" className="pill pill--ghost" onClick={onPlain}>Plain version</button>
        </div>
        <div className="endofline__term">
          <Suspense fallback={<div className="term term--loading mono">connecting…</div>}>
            <Terminal onExit={() => document.getElementById('wake')?.scrollIntoView()} autoFocus={false} />
          </Suspense>
        </div>
        <div className="endofline__doodle">
          <p className="voice endofline__leave">{monologue.endofline.doodle}</p>
          <Doodle />
        </div>
        <footer className="outro">
          <p className="voice">{monologue.endofline.outro}</p>
          <p className="mono outro__meta">
            {identity.name} · {identity.site} · video: Mixkit free license
          </p>
        </footer>
      </div>
    </section>
  );
}
