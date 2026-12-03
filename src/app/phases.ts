import { useEffect, useState, useSyncExternalStore } from 'react';

export type Phase = 'gate' | 'boot' | 'board';

/** localStorage that never throws (private mode, disabled storage, quota). */
export const store = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* no-op */
    }
  },
};

export const KEYS = {
  mode: 'nks.mode',
  sound: 'nks.sound',
  achievements: 'nks.achievements',
} as const;

function mediaStore(query: string) {
  return {
    subscribe(cb: () => void) {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    get: () => window.matchMedia(query).matches,
  };
}
const stores = new Map<string, ReturnType<typeof mediaStore>>();
export function useMedia(query: string): boolean {
  let s = stores.get(query);
  if (!s) {
    s = mediaStore(query);
    stores.set(query, s);
  }
  return useSyncExternalStore(s.subscribe, s.get, () => false);
}

export const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
export const useReducedMotion = () => useMedia(REDUCED_QUERY);
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED_QUERY).matches;
export const COMPACT_QUERY = '(max-width: 719px), (max-height: 500px)';
export const useCompact = () => useMedia(COMPACT_QUERY);

export function usePageVisible(): boolean {
  const [v, setV] = useState(() => !document.hidden);
  useEffect(() => {
    const on = () => setV(!document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return v;
}

/** Idle detector: true after `ms` with no input. Any input clears it at once. */
export function useIdle(ms: number, enabled: boolean): [boolean, () => void] {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (!enabled) {
      setIdle(false);
      return;
    }
    let t = window.setTimeout(() => setIdle(true), ms);
    const wake = () => {
      setIdle(false);
      window.clearTimeout(t);
      t = window.setTimeout(() => setIdle(true), ms);
    };
    const evs = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll', 'focusin'] as const;
    evs.forEach((e) => window.addEventListener(e, wake, { passive: true, capture: true }));
    return () => {
      window.clearTimeout(t);
      evs.forEach((e) => window.removeEventListener(e, wake, { capture: true }));
    };
  }, [ms, enabled]);
  return [idle, () => setIdle(false)];
}
