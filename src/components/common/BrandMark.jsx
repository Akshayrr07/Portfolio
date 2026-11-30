import { motion, useReducedMotion } from 'framer-motion';

// RR monogram. Static by default; `draw` traces the accent stroke once on mount
// (skipped when the user prefers reduced motion). The mark itself is a
// placeholder pending the owner's logo decision.
const FIRST_R = 'M 28 90 V 30 H 48 C 58 30 66 36 66 45 C 66 54 58 60 48 60 H 28 M 46 60 L 66 90';
const SECOND_R = 'M 68 90 V 30 H 88 C 98 30 106 36 106 45 C 106 54 98 60 88 60 H 68 M 86 60 L 106 90';

const BrandMark = ({ className = '', strokeWidth = 10, draw = false }) => {
  const reduceMotion = useReducedMotion();
  const animate = draw && !reduceMotion;

  return (
    <svg
      className={className}
      viewBox="0 0 140 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={FIRST_R}
        className="stroke-text"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.path
        d={SECOND_R}
        className="stroke-accent-text"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animate ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      />
    </svg>
  );
};

export default BrandMark;
