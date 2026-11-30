import { useEffect, useRef } from 'react';
import { useScrollProgress } from '../../hooks/useScrollProgress.js';

// 2px page-progress bar. Reads the shared scroll-progress ref and writes a
// scaleX through rAF, so scrolling never causes a React render.
const ScrollProgress = () => {
  const progress = useScrollProgress();
  const barRef = useRef(null);

  useEffect(() => {
    let raf = 0;
    const paint = () => {
      raf = 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.current})`;
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(paint);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.cancelAnimationFrame(raf);
    };
  }, [progress]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[51] h-0.5 print:hidden">
      <div ref={barRef} className="h-full origin-left bg-accent" style={{ transform: 'scaleX(0)' }} />
    </div>
  );
};

export default ScrollProgress;
