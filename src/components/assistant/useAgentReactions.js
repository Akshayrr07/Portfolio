import { useCallback, useEffect, useRef, useState } from 'react';
import { EVENTS, MOODS } from './moodMachine.js';

const TARGETS = 'a[href],button,[role="button"],input,textarea,select,[data-agent-target]';
const SECTION_IDS = ['home', 'about', 'experience', 'projects', 'skills', 'achievements', 'contact'];
const BUBBLE_MS = 2500;
const HAPPY_MS = 900;
const WAVE_MS = 1300;

// Wires the character to what the visitor does. Delegated, passive document
// listeners; geometry is read inside rAF. Dispatches are rare (target changes,
// clicks), never per pointermove.
const useAgentReactions = ({ dispatch, mood, setOverride, pathname, reactions, enabled = true }) => {
  const [bubble, setBubble] = useState('');
  const bubbleTimer = useRef(0);
  const reactionsRef = useRef(reactions);
  useEffect(() => {
    reactionsRef.current = reactions;
  }, [reactions]);

  const showBubble = useCallback((text) => {
    if (!text) return;
    setBubble(text);
    window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => setBubble(''), BUBBLE_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(bubbleTimer.current), []);

  // Transient moods settle back on their own.
  useEffect(() => {
    if (mood !== MOODS.HAPPY && mood !== MOODS.WAVING) return undefined;
    const timer = window.setTimeout(() => dispatch({ type: EVENTS.SETTLE }), mood === MOODS.HAPPY ? HAPPY_MS : WAVE_MS);
    return () => window.clearTimeout(timer);
  }, [mood, dispatch]);

  // First load: wave once.
  useEffect(() => {
    dispatch({ type: EVENTS.GREET });
    showBubble(reactionsRef.current.greet);
  }, [dispatch, showBubble]);

  // Route changes (not the first render).
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (firstPath.current === pathname) return;
    firstPath.current = pathname;
    dispatch({ type: EVENTS.ROUTE });
  }, [pathname, dispatch]);

  // What the visitor points at, focuses and clicks.
  useEffect(() => {
    if (!enabled) return undefined;
    let current = null;
    let raf = 0;

    const lookAt = (el) => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        setOverride({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, 1200);
      });
    };

    const enter = (node) => {
      const el = node instanceof Element ? node.closest(TARGETS) : null;
      if (!el || el.closest('[data-assistant]')) {
        if (current) {
          current = null;
          dispatch({ type: EVENTS.TARGET_LEAVE });
        }
        return;
      }
      if (el === current) return;
      current = el;
      dispatch({ type: EVENTS.TARGET_ENTER });
      lookAt(el);
      if (el.closest('[data-agent-target="project"]')) showBubble(reactionsRef.current.project);
    };

    const onOver = (event) => enter(event.target);
    const onOut = (event) => {
      if (event.relatedTarget === null && current) {
        current = null;
        dispatch({ type: EVENTS.TARGET_LEAVE });
      }
    };
    const onFocusIn = (event) => {
      enter(event.target);
      const el = event.target;
      if (el instanceof Element && el.matches('input,textarea') && el.closest('#contact')) {
        showBubble(reactionsRef.current.contact);
      }
    };
    const onClick = (event) => {
      const el = event.target instanceof Element ? event.target : null;
      if (!el || el.closest('[data-assistant]')) return;
      const theme = el.closest('[aria-label*="theme" i],[data-theme-toggle]');
      dispatch({ type: theme ? EVENTS.THEME : EVENTS.CLICK });
      if (theme) showBubble(reactionsRef.current.theme);
    };

    const opts = { passive: true };
    document.addEventListener('pointerover', onOver, opts);
    document.addEventListener('pointerout', onOut, opts);
    document.addEventListener('focusin', onFocusIn, opts);
    document.addEventListener('click', onClick, opts);
    return () => {
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerout', onOut);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('click', onClick);
      window.cancelAnimationFrame(raf);
    };
  }, [enabled, dispatch, setOverride, showBubble]);

  // One-line hint when the visitor reaches a new section (home page only).
  useEffect(() => {
    if (pathname !== '/' || typeof IntersectionObserver === 'undefined') return undefined;
    let active = null;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.target.id === active) return;
          const first = active === null;
          active = entry.target.id;
          if (!first) showBubble(reactionsRef.current.sections?.[active]);
        });
      },
      { threshold: [0.55], rootMargin: '-10% 0px -35% 0px' },
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [pathname, showBubble]);

  return { bubble, showBubble };
};

export default useAgentReactions;
