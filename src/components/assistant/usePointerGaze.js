import { useCallback, useEffect, useRef } from 'react';
import { computeGaze, rectCenter } from './gaze.js';

const FINE_HOVER = '(hover: hover) and (pointer: fine)';

// Drives the --gx / --gy / --tilt CSS variables on `targetRef` so the pupils
// follow the pointer. Everything lives in refs: no React state, no re-renders.
// One passive pointermove listener only stores coordinates and schedules a
// single rAF; the rect is cached and re-read inside the frame, never in the handler.
const usePointerGaze = ({ targetRef, enabled, maxOffset = 5 }) => {
  const s = useRef({
    x: null,
    y: null,
    left: false,
    override: null,
    overrideUntil: 0,
    nudge: 0,
    nudgeUntil: 0,
    dirty: true,
    raf: 0,
    timer: 0,
    last: '',
    lastPointerAt: 0,
    schedule: () => {},
  });

  const setOverride = useCallback((point, ms = 1500) => {
    const state = s.current;
    state.override = point;
    state.overrideUntil = point ? performance.now() + ms : 0;
    state.schedule();
    window.clearTimeout(state.timer);
    if (point) state.timer = window.setTimeout(() => state.schedule(), ms + 30);
  }, []);

  const look = useCallback((x, y, ms) => setOverride({ x, y }, ms), [setOverride]);

  useEffect(() => {
    const state = s.current;
    const el = targetRef.current;
    if (!enabled || !el) return undefined;

    let center = { x: 0, y: 0 };
    state.dirty = true;
    state.last = '';
    const hoverQuery = window.matchMedia(FINE_HOVER);

    const write = (gx, gy, tilt) => {
      const key = `${gx}|${gy}|${tilt}`;
      if (key === state.last) return;
      state.last = key;
      el.style.setProperty('--gx', gx);
      el.style.setProperty('--gy', gy);
      el.style.setProperty('--tilt', tilt);
    };

    const frame = () => {
      state.raf = 0;
      if (document.hidden) return;
      if (state.dirty) {
        center = rectCenter(el.getBoundingClientRect());
        state.dirty = false;
      }
      const now = performance.now();
      let target = null;
      if (state.override && now < state.overrideUntil) target = state.override;
      else if (now < state.nudgeUntil) target = { x: center.x, y: center.y + state.nudge * 120 };
      else if (!state.left && state.x != null) target = { x: state.x, y: state.y };

      if (!target) {
        write(0, 0, 0);
        return;
      }
      const gaze = computeGaze(target.x, target.y, center.x, center.y, maxOffset);
      write(gaze.x.toFixed(1), gaze.y.toFixed(1), gaze.tilt.toFixed(1));
    };

    const schedule = () => {
      if (!state.raf && !document.hidden) state.raf = window.requestAnimationFrame(frame);
    };
    state.schedule = schedule;

    const onMove = (event) => {
      if (!hoverQuery.matches) return;
      state.x = event.clientX;
      state.y = event.clientY;
      state.left = false;
      state.lastPointerAt = performance.now();
      schedule();
    };

    // Touch: look at the tap, then relax.
    const onDown = (event) => {
      if (hoverQuery.matches) return;
      setOverride({ x: event.clientX, y: event.clientY }, 1200);
    };

    let lastScrollY = window.scrollY;
    let nudgeTimer = 0;
    const onScroll = () => {
      state.dirty = true;
      if (hoverQuery.matches) return;
      const delta = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (delta === 0) return;
      state.nudge = delta > 0 ? 1 : -1;
      state.nudgeUntil = performance.now() + 400;
      schedule();
      window.clearTimeout(nudgeTimer);
      nudgeTimer = window.setTimeout(schedule, 430);
    };

    const onResize = () => {
      state.dirty = true;
      schedule();
    };

    const onOut = (event) => {
      if (event.relatedTarget === null) {
        state.left = true;
        schedule();
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(state.raf);
        state.raf = 0;
      } else {
        state.dirty = true;
        schedule();
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.documentElement.addEventListener('mouseout', onOut, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    schedule();

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.documentElement.removeEventListener('mouseout', onOut);
      document.removeEventListener('visibilitychange', onVisibility);
      window.cancelAnimationFrame(state.raf);
      window.clearTimeout(nudgeTimer);
      window.clearTimeout(state.timer);
      state.raf = 0;
      state.schedule = () => {};
      ['--gx', '--gy', '--tilt'].forEach((name) => el.style.removeProperty(name));
    };
  }, [enabled, maxOffset, targetRef, setOverride]);

  const lastPointerAt = useCallback(() => s.current.lastPointerAt, []);

  return { setOverride, look, lastPointerAt };
};

export default usePointerGaze;
