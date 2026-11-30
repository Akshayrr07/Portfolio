import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const safeDecode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

// Restores expected scroll behavior on client-side navigation:
// - a link to /#section (from any page, including the current one) scrolls to that section;
// - a link to a bare path starts at the top (also for "/" while already on "/");
// - Back/Forward to a page restores the scroll position it was left at;
// - native same-page anchors (POP on the same path, e.g. skip link, "On this page") stay with the browser.
const ScrollManager = () => {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const previousPathname = useRef(pathname);
  const positions = useRef(new Map());
  const currentKey = useRef(key);

  useEffect(() => {
    const remember = () => positions.current.set(currentKey.current, window.scrollY);
    // Capture on click, before the router swaps the page: later scroll events would see a clamped position.
    document.addEventListener('click', remember, true);
    return () => document.removeEventListener('click', remember, true);
  }, []);

  useEffect(() => {
    currentKey.current = key;
    const pathChanged = previousPathname.current !== pathname;
    previousPathname.current = pathname;

    // Same path via Back/Forward or a native anchor: the browser already handled it.
    if (!pathChanged && navigationType === 'POP') return undefined;

    const saved = positions.current.get(key);

    const frame = window.requestAnimationFrame(() => {
      if (navigationType === 'POP' && typeof saved === 'number') {
        window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
        return;
      }

      const target = hash ? document.getElementById(safeDecode(hash.slice(1))) : null;

      if (target) {
        target.scrollIntoView({ block: 'start' });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: pathChanged ? 'instant' : 'smooth' });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash, key, navigationType]);

  return null;
};

export default ScrollManager;
