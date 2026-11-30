import { lazy, Suspense } from 'react';
import BrandMark from './BrandMark';
import ErrorBoundary from './ErrorBoundary';

// Lazy 3D chunk: three.js is only fetched when 3D is allowed.
const RRMark3D = lazy(() => import('./RRMark3D'));

// 3D is skipped (static BrandMark stays) for reduced motion, no WebGL, narrow or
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

const RRMark = ({ className = '', strokeWidth = 8, draw = false }) => {
  const staticMark = <BrandMark className={className} strokeWidth={strokeWidth} draw={draw} />;
  if (!canUse3D()) return staticMark;

  return (
    <ErrorBoundary fallback={staticMark}>
      <Suspense fallback={staticMark}>
        {/* The static mark is the loading fallback; the 3D canvas fills the panel once ready */}
        <RRMark3D />
      </Suspense>
    </ErrorBoundary>
  );
};

export default RRMark;
