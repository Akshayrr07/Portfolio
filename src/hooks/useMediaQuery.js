import { useSyncExternalStore } from 'react';

// SSR-safe matchMedia subscription. Server snapshot is `false`.
const useMediaQuery = (query) => {
  const subscribe = (cb) => {
    if (typeof window === 'undefined' || !window.matchMedia) return () => {};
    const mql = window.matchMedia(query);
    mql.addEventListener('change', cb);
    return () => mql.removeEventListener('change', cb);
  };
  const getSnapshot = () =>
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false;
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
};

export default useMediaQuery;
