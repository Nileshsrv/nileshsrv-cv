import { lazy, Suspense, useEffect } from 'react';
import { KEYS, store } from './phases';
import { useHashRoute } from './router';
import Story from '../story/Story';

const PlainPage = lazy(() => import('../plain/PlainPage'));

export default function App() {
  const [route, navigate] = useHashRoute();

  useEffect(() => {
    if (!window.location.hash && store.get(KEYS.mode) === 'plain') navigate({ kind: 'plain' }, true);
  }, [navigate]);

  const toPlain = () => {
    store.set(KEYS.mode, 'plain');
    navigate({ kind: 'plain' });
  };
  const toStory = () => {
    store.set(KEYS.mode, 'story');
    navigate({ kind: 'home' });
  };

  if (route.kind === 'plain') {
    return (
      <Suspense fallback={<div style={{ minHeight: '100svh', background: '#050505' }} />}>
        <PlainPage onFieldManual={toStory} />
      </Suspense>
    );
  }
  return <Story onPlain={toPlain} />;
}
