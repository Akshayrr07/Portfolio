import { motion, useReducedMotion } from 'framer-motion';
import { Mail } from 'lucide-react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import Button from '../common/Button';
import ArcReactor from '../common/ArcReactor';
import socialData from '../../assets/data/social.json';
import profileData from '../../assets/data/profile.json';
import { fadeInUp, staggerContainer } from '../../animations/variants';

// Hero content slots. Everything the hero renders comes from this shape; the
// defaults are read from profile.json, and `profile` can override them:
//   { name, title, summary, availability, stats: [{ value, label }], ctas: [{ label, href, variant }] }
const DEFAULT_PROFILE = {
  name: profileData.name.toUpperCase(),
  title: profileData.headline,
  summary: profileData.tagline,
  availability: [profileData.availability, profileData.location].filter(Boolean).join(' · '),
  stats: profileData.stats,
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
    <section className="w-full min-h-svh lg:min-h-[min(100svh,56rem)] flex flex-col justify-center items-center px-[var(--space-gutter)] pt-28 sm:pt-32 pb-12 lg:pb-16">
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

          {/* Reactor panel: spec-frame with corner ticks */}
          <motion.div
            variants={fadeInUp}
            {...motionProps}
            className="relative mx-auto w-full max-w-[22rem] aspect-square border border-border bg-surface rounded-card flex items-center justify-center"
          >
            <Tick className="-top-px -left-px border-t-2 border-l-2" />
            <Tick className="-top-px -right-px border-t-2 border-r-2" />
            <Tick className="-bottom-px -left-px border-b-2 border-l-2" />
            <Tick className="-bottom-px -right-px border-b-2 border-r-2" />
            <ArcReactor className="w-4/5 h-4/5" />
          </motion.div>
        </div>

        {stats.length > 0 && (
          <motion.dl
            data-bubble-avoid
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
