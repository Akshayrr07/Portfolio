import { useCallback, useEffect, useRef, useState } from 'react';
import { createSoundEngine, shouldPlay } from './exitSound.js';

const STORAGE_KEY = 'rr.sound';
const ARM_AFTER_MS = 8000; // exit intent only counts after this long on the page

const readPref = () => {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'on' || value === 'off' ? value : null;
  } catch {
    return null;
  }
};

const writePref = (value) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // storage unavailable: the choice just lasts for this visit
  }
};

// Plays the synthesised "bye" chirp when the visitor leaves.
// Browsers keep an AudioContext suspended until a user gesture, so the engine
// is created on the first pointerdown/keydown. Without a prior gesture there is
// no sound (by design). Triggers: tab hidden (reliable), mouse leaving through
// the top edge (desktop exit intent), pagehide (best effort).
const useExitSound = ({ reduceMotion, onExit, onReturn }) => {
  const [pref, setPref] = useState(readPref);
  const soundOn = pref ? pref === 'on' : !reduceMotion;

  const soundRef = useRef(soundOn);
  const engineRef = useRef(null);
  const lastRef = useRef(null);
  const handlers = useRef({ onExit, onReturn });
  useEffect(() => {
    soundRef.current = soundOn;
    handlers.current = { onExit, onReturn };
  }, [soundOn, onExit, onReturn]);

  const ensureEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = createSoundEngine(window.AudioContext || window.webkitAudioContext);
    }
    engineRef.current?.resume();
    return engineRef.current;
  }, []);

  // Create and resume the context from the first real gesture.
  useEffect(() => {
    const arm = () => {
      ensureEngine();
      window.removeEventListener('pointerdown', arm);
      window.removeEventListener('keydown', arm);
    };
    window.addEventListener('pointerdown', arm, { passive: true });
    window.addEventListener('keydown', arm, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', arm);
      window.removeEventListener('keydown', arm);
    };
  }, [ensureEngine]);

  useEffect(() => {
    const startedAt = performance.now();
    let exitedByMouse = false;
    const hoverQuery = window.matchMedia('(hover: hover)');

    const canPlay = () => {
      const engine = engineRef.current;
      if (!soundRef.current || !engine || !engine.isRunning()) return false;
      if (navigator.userActivation && navigator.userActivation.hasBeenActive === false) return false;
      return true;
    };

    // Called synchronously from the event: no timers, hidden tabs throttle them.
    const bye = () => {
      const now = performance.now();
      if (!canPlay() || !shouldPlay(now, lastRef.current)) return false;
      lastRef.current = now;
      return engineRef.current.bye();
    };

    const onVisibility = () => {
      if (document.hidden) {
        bye();
        handlers.current.onExit?.();
      } else {
        exitedByMouse = false;
        handlers.current.onReturn?.();
        if (canPlay()) engineRef.current.wake();
      }
    };

    const onMouseOut = (event) => {
      if (event.relatedTarget !== null || event.clientY > 0 || !hoverQuery.matches) return;
      if (performance.now() - startedAt < ARM_AFTER_MS || exitedByMouse) return;
      exitedByMouse = true;
      bye();
      handlers.current.onExit?.();
    };

    const onMouseOver = () => {
      if (!exitedByMouse || document.hidden) return;
      exitedByMouse = false;
      handlers.current.onReturn?.();
    };

    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('mouseout', onMouseOut, { passive: true });
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    window.addEventListener('pagehide', bye);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('mouseout', onMouseOut);
      document.removeEventListener('mouseover', onMouseOver);
      window.removeEventListener('pagehide', bye);
    };
  }, []);

  const toggleSound = useCallback(() => {
    const next = soundRef.current ? 'off' : 'on';
    setPref(next);
    writePref(next);
    if (next === 'on') {
      const engine = ensureEngine();
      // Resume is async: blip once the context is running, as confirmation.
      engine?.resume().then(() => engine.blip());
    }
  }, [ensureEngine]);

  return { soundOn, toggleSound };
};

export default useExitSound;
