import { useEffect, useRef } from 'react';

interface Props {
  name: string;
  className?: string;
}

/** Muted looping background clip. Plays only while on screen; poster only under reduced motion. */
export function Video({ name, className = '' }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          if (v.preload !== 'auto') v.preload = 'auto';
          void v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={`vid ${className}`}
      src={`/video/${name}.mp4`}
      poster={`/video/${name}.jpg`}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
    />
  );
}
