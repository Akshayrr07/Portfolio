import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import lap from '../../assets/data/lap.json';
import useMediaQuery from '../../hooks/useMediaQuery';
import useActiveSector from '../../hooks/useActiveSector';
import useLapProgress from '../../hooks/useLapProgress';
import { formatHud, sectorIndex } from './lapMath';

// "Telemetry lap": a fixed, decorative circuit behind the page. An accent trail
// and a small car marker follow scroll progress; a mono HUD shows the sector.
// Desktop/tablet draw the full invented circuit on the right edge; mobile draws
// a slim vertical lap line inside the gutter. Everything is aria-hidden.
const CIRCUIT =
  'M290 20 C370 40 380 130 310 170 S150 210 90 250 S30 360 110 390 S320 400 350 470 S330 560 250 590 S70 600 60 680 S150 760 260 770 S380 830 330 900 S250 960 200 980';
const MOBILE_PAD = 8;

const Car = ({ scale }) => (
  <g transform={`scale(${scale})`}>
    <rect x="-9" y="-6.5" width="6" height="3" rx="0.8" fill="var(--color-text)" />
    <rect x="-9" y="3.5" width="6" height="3" rx="0.8" fill="var(--color-text)" />
    <rect x="4" y="-6" width="5" height="3" rx="0.8" fill="var(--color-text)" />
    <rect x="4" y="3" width="5" height="3" rx="0.8" fill="var(--color-text)" />
    <rect x="-14" y="-5" width="3" height="10" rx="0.6" fill="var(--color-accent-text)" />
    <rect x="12" y="-5.5" width="3" height="11" rx="0.6" fill="var(--color-accent-text)" />
    <path d="M-11 -2.8 L6 -1.4 L13 -0.7 L13 0.7 L6 1.4 L-11 2.8 Z" fill="var(--color-accent-text)" />
  </g>
);

const LapTrack = () => {
  const reduced = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 768px)');
  const mode = isDesktop ? 'desktop' : isTablet ? 'tablet' : 'mobile';
  const mobile = mode === 'mobile';

  const ids = useMemo(() => lap.sectors, []);
  const activeId = useActiveSector(ids);
  const idx = activeId ? sectorIndex(ids, activeId) : -1;

  const boxRef = useRef(null);
  const wrapRef = useRef(null);
  const pathRef = useRef(null);
  const trailRef = useRef(null);
  const carRef = useRef(null);
  const hudRef = useRef(null);
  const idxRef = useRef(idx);
  const progressRef = useRef(0);
  const lastText = useRef('');
  const [mobileH, setMobileH] = useState(600);

  const writeHud = useCallback(() => {
    const text = formatHud({ labels: lap, idx: idxRef.current, progress: progressRef.current, compact: mobile });
    if (hudRef.current && text !== lastText.current) {
      lastText.current = text;
      hudRef.current.textContent = text;
    }
  }, [mobile]);

  const onProgress = useCallback(
    (p) => {
      progressRef.current = p;
      writeHud();
    },
    [writeHud],
  );

  // Mobile geometry follows the measured height so the car is never distorted.
  useEffect(() => {
    if (!mobile || !boxRef.current || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => setMobileH(Math.max(120, Math.round(entry.contentRect.height))));
    ro.observe(boxRef.current);
    return () => ro.disconnect();
  }, [mobile]);

  useLapProgress({
    pathRef,
    trailRef,
    carRef,
    boxRef,
    geometryKey: `${mode}-${mobile ? mobileH : 0}`,
    reduced: !!reduced,
    onProgress,
  });

  // Sector change: refresh the HUD, flash the trail, and (reduced motion) draw
  // the trail up to the sector instead of animating it.
  useEffect(() => {
    idxRef.current = idx;
    if (reduced) {
      progressRef.current = idx < 0 ? 0 : (idx + 1) / ids.length;
      if (trailRef.current) trailRef.current.style.strokeDashoffset = String(1 - progressRef.current);
      lastText.current = '';
    }
    writeHud();
    if (!reduced && idx >= 0 && trailRef.current) {
      const el = trailRef.current;
      el.classList.remove('lap-flash');
      const raf = window.requestAnimationFrame(() => el.classList.add('lap-flash'));
      return () => window.cancelAnimationFrame(raf);
    }
    return undefined;
  }, [idx, reduced, ids.length, writeHud, mode]);

  // Show once the hero is mostly gone. Plain scrollY read, passive listener.
  useEffect(() => {
    const onScroll = () => {
      const on = window.scrollY > window.innerHeight * 0.5;
      if (wrapRef.current) wrapRef.current.dataset.on = on ? 'true' : 'false';
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const mobilePath = `M6 ${MOBILE_PAD} V${Math.max(MOBILE_PAD + 1, mobileH - MOBILE_PAD)}`;

  return (
    <div ref={wrapRef} data-on="false" data-mode={mode} className="lap-root print:hidden" aria-hidden="true">
      <div ref={boxRef} className={`lap-box lap-box-${mode}`}>
        {mobile ? (
          <svg key="m" className="lap-svg" viewBox={`0 0 12 ${mobileH}`} preserveAspectRatio="xMidYMid meet">
            <path ref={pathRef} d={mobilePath} className="lap-road" strokeWidth="3" />
            <path ref={trailRef} d={mobilePath} className="lap-trail" strokeWidth="2" pathLength="1" />
            <g ref={carRef}>
              <Car scale={0.75} />
            </g>
          </svg>
        ) : (
          <svg key="d" className="lap-svg" viewBox="0 0 400 1000" preserveAspectRatio="xMaxYMid meet">
            <path ref={pathRef} d={CIRCUIT} className="lap-road" strokeWidth="12" />
            <path ref={trailRef} d={CIRCUIT} className="lap-trail" strokeWidth="3" pathLength="1" />
            <g ref={carRef}>
              <Car scale={1.5} />
            </g>
          </svg>
        )}
      </div>
      <p className="lap-hud">
        <span ref={hudRef}>{lap.start}</span>
      </p>
    </div>
  );
};

export default LapTrack;
