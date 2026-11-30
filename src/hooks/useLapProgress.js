import { useEffect } from 'react';
import { useScroll, useSpring } from 'framer-motion';
import { lengthAt, angleBetween, clamp01 } from '../components/common/lapMath.js';

// Drives the car marker and the accent trail from page scroll progress.
// useScroll + useSpring supply the smoothed value; one rAF-coalesced paint per
// change does a single getPointAtLength, one transform write and one
// strokeDashoffset write. Path length is cached and re-measured through the
// ResizeObserver (viewport / geometry changes). The loop pauses while the tab
// is hidden. Reduced motion: no spring, no rAF; the car stays parked.
// `onProgress(p)` is called with the painted progress (for the HUD).
const useLapProgress = ({ pathRef, trailRef, carRef, boxRef, geometryKey, reduced, onProgress }) => {
  const { scrollYProgress } = useScroll();
  const spring = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.0005 });

  useEffect(() => {
    const path = pathRef.current;
    const trail = trailRef.current;
    const car = carRef.current;
    if (!path || !trail || !car) return undefined;

    let total = path.getTotalLength();
    let current = reduced ? 0 : clamp01(scrollYProgress.get());
    let raf = 0;
    let paused = false;

    const paint = () => {
      raf = 0;
      const { at, tangentFrom } = lengthAt(current, total);
      const pA = path.getPointAtLength(tangentFrom);
      const a = angleBetween(pA, path.getPointAtLength(tangentFrom + 2));
      const p0 = at === tangentFrom ? pA : path.getPointAtLength(at);
      car.setAttribute('transform', `translate(${p0.x.toFixed(2)} ${p0.y.toFixed(2)}) rotate(${a.toFixed(1)})`);
      trail.style.strokeDashoffset = String(1 - current);
      if (onProgress) onProgress(current);
    };
    const schedule = () => {
      if (!raf && !paused) raf = window.requestAnimationFrame(paint);
    };

    const unsubscribe = reduced
      ? () => {}
      : spring.on('change', (v) => {
          current = clamp01(v);
          schedule();
        });
    if (!reduced) {
      spring.jump(clamp01(scrollYProgress.get()));
      current = spring.get();
    }

    const onVisibility = () => {
      paused = document.hidden;
      if (paused) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      } else {
        schedule();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const measure = () => {
      total = path.getTotalLength();
      schedule();
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && boxRef.current) ro.observe(boxRef.current);
    window.addEventListener('resize', measure, { passive: true });

    schedule();
    return () => {
      unsubscribe();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', measure);
      if (ro) ro.disconnect();
      window.cancelAnimationFrame(raf);
    };
  }, [pathRef, trailRef, carRef, boxRef, geometryKey, reduced, onProgress, scrollYProgress, spring]);
};

export default useLapProgress;
