import { useEffect, useRef, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import type { Project } from '../content/projects';
import { blobBase, fetchReadme, rawBase } from './github';
import { useDialog } from './useDialog';

function render(md: string, repo: string): string {
  const html = marked.parse(md, { async: false, gfm: true }) as string;
  const raw = rawBase(repo);
  const blob = blobBase(repo);
  const isRelative = (u: string) => !!u && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(u);
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'IMG') {
      const src = node.getAttribute('src') ?? '';
      if (isRelative(src)) node.setAttribute('src', raw + src.replace(/^\.?\//, ''));
      node.setAttribute('loading', 'lazy');
      node.setAttribute('decoding', 'async');
    }
    if (node.tagName === 'A') {
      const href = node.getAttribute('href') ?? '';
      if (isRelative(href)) node.setAttribute('href', blob + href.replace(/^\.?\//, ''));
      if (!href.startsWith('#')) {
        node.setAttribute('target', '_blank');
        node.setAttribute('rel', 'noopener noreferrer');
      }
    }
  });
  const clean = DOMPurify.sanitize(html, {
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe', 'object', 'embed', 'script'],
    FORBID_ATTR: ['style', 'onerror', 'onload'],
  });
  DOMPurify.removeHook('afterSanitizeAttributes');
  return clean;
}

export default function ReadmeDrawer({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ html: string; source: 'live' | 'snapshot' } | 'loading' | 'failed'>('loading');
  useDialog(ref, onClose);

  useEffect(() => {
    let alive = true;
    void fetchReadme(project.repoName!).then((r) => {
      if (!alive) return;
      setState(r ? { html: render(r.md, project.repoName!), source: r.source } : 'failed');
    });
    return () => {
      alive = false;
    };
  }, [project.repoName]);

  return (
    <div className="drawer-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className="drawer glass" role="dialog" aria-modal="true" aria-labelledby="readme-title" tabIndex={-1}>
        <div className="drawer__head">
          <div>
            <p className="silk">README · {typeof state === 'object' ? (state.source === 'live' ? 'live from GitHub' : 'build snapshot') : 'loading'}</p>
            <h3 id="readme-title">{project.name}</h3>
          </div>
          <button type="button" className="btn btn--icon" onClick={onClose} aria-label="Close README" data-autofocus>
            ✕
          </button>
        </div>
        <div className="drawer__body">
          {state === 'loading' && <p className="silk" role="status">Reading README…</p>}
          {state === 'failed' && (
            <div className="readme">
              <p role="status" className="silk">README unavailable right now. Curated summary:</p>
              {project.detail.map((d) => (
                <p key={d}>{d}</p>
              ))}
            </div>
          )}
          {typeof state === 'object' && <div className="readme" dangerouslySetInnerHTML={{ __html: state.html }} />}
        </div>
      </div>
    </div>
  );
}
