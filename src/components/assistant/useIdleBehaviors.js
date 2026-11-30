import { useEffect, useRef } from 'react';
import { EVENTS, MOODS } from './moodMachine.js';

const SLEEP_AFTER = 45000;
const TRACK_AFTER = 1500;
const rand = (min, max) => min + Math.random() * (max - min);

// Timers that make the character feel alive: blinking, looking around, going
// to sleep and waking up. Blink toggles a class on the face (no React state);
// the only dispatches are rare mood changes.
const useIdleBehaviors = ({ dispatch, mood, faceRef, lookAround, reduceMotion }) => {
  const moodRef = useRef(mood);
  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  // Blink + look-around (skipped entirely with reduced motion).
  useEffect(() => {
    if (reduceMotion) return undefined;
    let blinkTimer = 0;
    let lookTimer = 0;
    let lidTimer = 0;
    const face = faceRef.current;

    const blink = () => {
      blinkTimer = window.setTimeout(() => {
        const el = faceRef.current;
        if (el && !document.hidden && moodRef.current !== MOODS.SLEEPY) {
          el.classList.add('is-blinking');
          lidTimer = window.setTimeout(() => el.classList.remove('is-blinking'), 120);
        }
        blink();
      }, rand(2400, 5500));
    };

    const wander = () => {
      lookTimer = window.setTimeout(() => {
        if (!document.hidden && moodRef.current === MOODS.IDLE) {
          const rect = faceRef.current?.getBoundingClientRect();
          if (rect) {
            const angle = rand(0, Math.PI * 2);
            lookAround(rect.left + rect.width / 2 + Math.cos(angle) * 160, rect.top + rect.height / 2 + Math.sin(angle) * 160, 700);
          }
        }
        wander();
      }, rand(3000, 7000));
    };

    blink();
    wander();
    return () => {
      window.clearTimeout(blinkTimer);
      window.clearTimeout(lookTimer);
      window.clearTimeout(lidTimer);
      face?.classList.remove('is-blinking');
    };
  }, [reduceMotion, faceRef, lookAround]);

  // Sleep after inactivity, wake on input, and fall back to idle when the pointer rests.
  useEffect(() => {
    let sleepTimer = 0;
    let trackTimer = 0;
    let lastWake = 0;

    const armSleep = () => {
      window.clearTimeout(sleepTimer);
      sleepTimer = window.setTimeout(() => {
        if (!document.hidden) dispatch({ type: EVENTS.SLEEP_TIMEOUT });
      }, SLEEP_AFTER);
    };

    const onActivity = (event) => {
      armSleep();
      const now = performance.now();
      if (now - lastWake < 500) return;
      lastWake = now;
      const current = moodRef.current;
      if (current === MOODS.SLEEPY) {
        dispatch({ type: EVENTS.WAKE });
      } else if (event.type === 'pointermove') {
        if (current === MOODS.IDLE) dispatch({ type: EVENTS.POINTER });
        window.clearTimeout(trackTimer);
        trackTimer = window.setTimeout(() => dispatch({ type: EVENTS.TRACK_TIMEOUT }), TRACK_AFTER);
      }
    };

    armSleep();
    window.addEventListener('pointermove', onActivity, { passive: true });
    window.addEventListener('keydown', onActivity, { passive: true });
    window.addEventListener('scroll', onActivity, { passive: true });
    return () => {
      window.clearTimeout(sleepTimer);
      window.clearTimeout(trackTimer);
      window.removeEventListener('pointermove', onActivity);
      window.removeEventListener('keydown', onActivity);
      window.removeEventListener('scroll', onActivity);
    };
  }, [dispatch]);
};

export default useIdleBehaviors;
