import { motion, useReducedMotion } from 'framer-motion';
import { Mail } from 'lucide-react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import Button from '../common/Button';
import BrandMark from '../common/BrandMark';
import socialData from '../../assets/data/social.json';
import { fadeInUp, staggerContainer } from '../../animations/variants';

// Hero content slots. Everything the hero renders comes from this shape, so it
// can be rewired to profile.json (Track B) by passing `profile`:
//   { name, title, summary, availability, stats: [{ value, label }], ctas: [{ label, href, variant }] }
// The defaults below are the copy the hero shipped with before the redesign;
// they are not new content and are replaced once profile.json lands.
const DEFAULT_PROFILE = {
  name: 'AKSHAY RR',
  title: 'Full-Stack Engineer',
  summary:
    'I build fast, scalable web applications using React, Node.js, and modern cloud technologies—transforming ideas into polished digital experiences.',
  availability: 'Available for new opportunities',
  stats: [
    { value: '2+', label: 'Years Learning' },
    { value: '10+', label: 'Projects Completed' },
    { value: '5+', label: 'Certifications' },
    { value: 'Passionate', label: 'Problem Solver' },
  ],
  ctas: [
    { label: 'View Projects', href: '/#projects', variant: 'primary' },
    { label: 'Contact Me', href: '/#contact', variant: 'outline' },
  ],
};

const socialClasses =
  'w-11 h-11 rounded-control border border-border bg-surface text-muted hover:text-text hover:border-border-strong transition-colors duration-[var(--duration-fast)] flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring';

// Corner ticks give the mark panel a drafting / spec-sheet feel without art.
const Tick = ({ className }) => (
  <span aria-hidden="true" className={`absolute w-3 h-3 border-border-strong ${className}`} />
);

const Hero = ({ profile = DEFAULT_PROFILE }) => {
  const reduceMotion = useReducedMotion();
  const { name, title, summary, availability, stats = [], ctas = [] } = profile;
  const motionProps = reduceMotion ? {} : { initial: 'hidden', animate: 'visible' };

  return (
    <section className="w-full min-h-screen flex flex-col justify-center items-center px-[var(--space-gutter)] pt-28 sm:pt-32 pb-12 lg:pb-16">
      <div className="max-w-[1480px] w-full mx-auto">
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-12 lg:gap-16 items-center w-full">
          <motion.div
            variants={staggerContainer}
            {...motionProps}
            className="flex flex-col items-start gap-6 sm:gap-8"
          >
            {availability && (
              <motion.p
                variants={fadeInUp}
                className="inline-flex items-center gap-2.5 font-mono text-meta tracking-wide text-muted"
              >
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-accent" />
                {availability}
              </motion.p>
            )}

            <motion.h1
              variants={fadeInUp}
              className="font-sans font-bold text-display tracking-tight text-text"
            >
              {name}
            </motion.h1>

            {title && (
              <motion.p
                variants={fadeInUp}
                className="font-mono text-meta tracking-[0.2em] text-accent-text uppercase"
              >
                {title}
              </motion.p>
            )}

            {summary && (
              <motion.p variants={fadeInUp} className="text-lead text-muted max-w-[34rem]">
                {summary}
              </motion.p>
            )}

            {ctas.length > 0 && (
              <motion.div variants={fadeInUp} className="flex flex-wrap items-center gap-4">
                {ctas.map((cta) => (
                  <Button key={cta.href} variant={cta.variant ?? 'primary'} href={cta.href}>
                    {cta.label}
                  </Button>
                ))}
              </motion.div>
            )}

            <motion.div variants={fadeInUp} className="flex items-center gap-3">
              {socialData.github && (
                <a
                  href={socialData.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={socialClasses}
                  aria-label="GitHub"
                >
                  <FaGithub className="w-[18px] h-[18px]" aria-hidden="true" />
                </a>
              )}
              {socialData.linkedin && (
                <a
                  href={socialData.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={socialClasses}
                  aria-label="LinkedIn"
                >
                  <FaLinkedinIn className="w-[18px] h-[18px]" aria-hidden="true" />
                </a>
              )}
              {socialData.email && (
                <a href={socialData.email} className={socialClasses} aria-label="Email">
                  <Mail className="w-[18px] h-[18px]" aria-hidden="true" />
                </a>
              )}
            </motion.div>
          </motion.div>

          {/* Mark panel: spec-frame with corner ticks; the accent stroke draws once */}
          <motion.div
            variants={fadeInUp}
            {...motionProps}
            className="relative mx-auto w-full max-w-[22rem] aspect-square border border-border bg-surface rounded-card flex items-center justify-center"
          >
            <Tick className="-top-px -left-px border-t-2 border-l-2" />
            <Tick className="-top-px -right-px border-t-2 border-r-2" />
            <Tick className="-bottom-px -left-px border-b-2 border-l-2" />
            <Tick className="-bottom-px -right-px border-b-2 border-r-2" />
            <BrandMark className="w-3/5 h-3/5" strokeWidth={8} draw />
          </motion.div>
        </div>

        {stats.length > 0 && (
          <motion.dl
            variants={fadeInUp}
            {...motionProps}
            className="mt-12 lg:mt-16 grid grid-cols-2 lg:grid-cols-4 border-t border-l border-border"
          >
            {stats.map((stat, index) => (
              <div key={`${stat.label}-${index}`} className="border-b border-r border-border p-5 sm:p-6 min-w-0">
                <dt className="font-mono text-meta tracking-wide text-muted">
                  <span aria-hidden="true">{String(index + 1).padStart(2, '0')} / </span>
                  {stat.label}
                </dt>
                <dd className="mt-2 text-heading font-bold tracking-tight text-text break-words">
                  {stat.value}
                </dd>
              </div>
            ))}
          </motion.dl>
        )}
      </div>
    </section>
  );
};

export default Hero;
