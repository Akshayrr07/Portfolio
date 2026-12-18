import { lazy, Suspense, useEffect, useState } from 'react';
import HeroCenterpieceStatic from './HeroCenterpieceStatic';
import ErrorBoundary from './ErrorBoundary';

// Lazy 3D chunk: three.js is only fetched when 3D is allowed and the browser is idle.
const HeroCenterpiece3D = lazy(() => import('./HeroCenterpiece3D'));

// 3D is skipped (static SVG stays) for reduced motion, no WebGL, narrow or
// low-power devices and data-saver. Evaluated once on the client.
const canUse3D = () => {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.innerWidth < 768) return false;
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return false;
    if (navigator.connection?.saveData) return false;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
};

// Runs after first paint, when the main thread is idle (timer fallback for Safari).
const whenIdle = (cb) => {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(cb, { timeout: 2500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(cb, 400);
  return () => window.clearTimeout(id);
};

const HeroCenterpiece = ({ className = '' }) => {
  const [allowed] = useState(canUse3D);
  const [idle, setIdle] = useState(false);
  const staticMark = <HeroCenterpieceStatic className={className} />;

  useEffect(() => {
    if (!allowed) return undefined;
    return whenIdle(() => setIdle(true));
  }, [allowed]);

  if (!allowed || !idle) return staticMark;

  return (
    <ErrorBoundary fallback={staticMark}>
      <Suspense fallback={staticMark}>
        {/* The static SVG is the loading fallback; the 3D canvas fills the panel once ready */}
        <HeroCenterpiece3D />
      </Suspense>
    </ErrorBoundary>
  );
};

export default HeroCenterpiece;
