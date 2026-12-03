import { useCallback, useEffect, useState } from 'react';

export type Route = { kind: 'home' } | { kind: 'plain' };

export const parseHash = (hash: string): Route => (hash.replace(/^#\/?/, '').toLowerCase() === 'plain' ? { kind: 'plain' } : { kind: 'home' });

export function useHashRoute(): [Route, (r: Route, replace?: boolean) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', on);
    window.addEventListener('popstate', on);
    return () => {
      window.removeEventListener('hashchange', on);
      window.removeEventListener('popstate', on);
    };
  }, []);
  const navigate = useCallback((r: Route, replace = false) => {
    const url = window.location.pathname + window.location.search + (r.kind === 'plain' ? '#plain' : '');
    if (replace) history.replaceState(null, '', url);
    else history.pushState(null, '', url);
    setRoute(r);
    window.scrollTo(0, 0);
  }, []);
  return [route, navigate];
}
