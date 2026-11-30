import { useEffect, useRef } from 'react';

// Shared scroll-progress value (0 at top, 1 at the bottom of the page). Returned
// as a ref so animation loops can read it every frame without re-rendering.
// Passive listener only: it observes scroll and never alters it.
export const useScrollProgress = () => {
  const progress = useRef(0);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.current = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return progress;
};
