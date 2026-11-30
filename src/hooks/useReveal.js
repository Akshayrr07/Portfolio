import { useReducedMotion } from 'framer-motion';

// Scroll-reveal props shared by the sections. Spread onto a motion element that
// uses variants from src/animations/variants.jsx. With reduced motion the props
// are empty, so content renders in its final state and nothing animates.
const useReveal = () => {
  const reduceMotion = useReducedMotion();
  return reduceMotion
    ? {}
    : { initial: 'hidden', whileInView: 'visible', viewport: { once: true, margin: '0px 0px -10% 0px' } };
};

export default useReveal;
