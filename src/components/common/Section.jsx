import { motion } from 'framer-motion';
import { fadeInUp } from '../../animations/variants.jsx';
import useReveal from '../../hooks/useReveal';

// Shared section frame: full-bleed hairline on top, token gutters and rhythm,
// one max-width column. `tight` shortens the vertical padding for the stacked
// sub-blocks of #achievements. Renders a div: the page-level <section> with the
// id and aria-label lives in pages/Home.jsx.
export const Section = ({ children, width = 'max-w-[1480px]', bordered = true, tight = false, className = '' }) => (
  <div
    className={`w-full px-[var(--space-gutter)] ${tight ? 'py-[var(--space-12)] sm:py-[var(--space-16)]' : 'py-[var(--space-section)]'} ${bordered ? 'border-t border-border' : ''} ${className}`}
  >
    <div className={`${width} w-full mx-auto`}>{children}</div>
  </div>
);

// Editorial section header: sentence-case heading with an optional serif-italic
// focal phrase (`accent`), then a description.
// `size="sub"` is the smaller block heading for sub-blocks (use with as="h3").
export const SectionHeader = ({ title, accent, description, as: Heading = 'h2', size = 'section' }) => {
  const reveal = useReveal();
  return (
    <motion.header variants={fadeInUp} {...reveal} className={`flex flex-col gap-4 max-w-3xl ${size === 'sub' ? 'mb-6 sm:mb-8' : 'mb-10 sm:mb-14'}`}>
      <Heading className={`font-sans font-bold tracking-tight text-text ${size === 'sub' ? 'text-lead' : 'text-heading'}`}>
        {title}
        {accent && <> <span className="font-serif italic font-normal text-accent-text">{accent}</span></>}
      </Heading>
      {description && <p className={`text-muted max-w-2xl ${size === 'sub' ? 'text-body' : 'text-lead'}`}>{description}</p>}
    </motion.header>
  );
};

export default Section;
