import { useEffect, useState } from 'react';

// The sector (section id) crossing a thin band near the middle of the viewport.
// One IntersectionObserver; state only changes on a boundary. `null` before the
// first sector (the hero / start line).
const useActiveSector = (ids) => {
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const home = document.getElementById('home');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          setActive(e.target.id === 'home' ? null : e.target.id);
        });
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    if (home) io.observe(home);
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);

  return active;
};

export default useActiveSector;
