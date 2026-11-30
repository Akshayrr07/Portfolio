import { motion } from 'framer-motion';
import { fadeInUp } from '../../animations/variants.jsx';
import useReveal from '../../hooks/useReveal';

// Shared section frame: full-bleed hairline on top, token gutters and rhythm,
// one max-width column. `tight` shortens the vertical padding for the stacked
// sub-blocks of #achievements. Renders a div: the page-level <section> with the
// id and aria-label lives in pages/Home.jsx.
export const Section = ({ children, width = 'max-w-7xl', bordered = true, tight = false, className = '' }) => (
  <div
    className={`w-full px-[var(--space-gutter)] ${tight ? 'py-[var(--space-12)] sm:py-[var(--space-16)]' : 'py-[var(--space-section)]'} ${bordered ? 'border-t border-border' : ''} ${className}`}
  >
    <div className={`${width} w-full mx-auto`}>{children}</div>
  </div>
);

// Numbered section header: mono index with a hairline rule, then the heading.
// `number` is a string such as "02" (or "05.1" for sub-blocks); it is decorative.
export const SectionHeader = ({ number, title, description, as: Heading = 'h2' }) => {
  const reveal = useReveal();
  return (
    <motion.header variants={fadeInUp} {...reveal} className="flex flex-col gap-4 mb-10 sm:mb-14 max-w-3xl">
      {number && (
        <p aria-hidden="true" className="flex items-center gap-4 font-mono text-meta tracking-wide text-muted">
          <span>{number}</span>
          <span className="h-px w-16 bg-border-strong" />
        </p>
      )}
      <Heading className="font-sans font-bold text-heading tracking-tight text-text">{title}</Heading>
      {description && <p className="text-lead text-muted max-w-2xl">{description}</p>}
    </motion.header>
  );
};

export default Section;
