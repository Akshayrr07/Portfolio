import { motion } from 'framer-motion';
import { Code2, Cpu, Layers, Zap, Trophy } from 'lucide-react';
import { fadeInUp, staggerContainer } from '../../animations/variants.jsx';
import useReveal from '../../hooks/useReveal';
import { Section, SectionHeader } from '../common/Section';
import { Ticks } from '../common/Tick';
import profile from '../../assets/data/profile.json';

const highlightIconMap = { Code2, Cpu, Layers, Zap, Trophy };

const About = () => {
  const reveal = useReveal();
  const highlights = profile.highlights.map((item) => ({ ...item, icon: highlightIconMap[item.icon] || Code2 }));

  return (
    <Section>
      <SectionHeader number="01" title="About Me" />

      <motion.div
        variants={staggerContainer}
        {...reveal}
        className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start"
      >
        {profile.photo && (
          <motion.figure
            variants={fadeInUp}
            className="lg:col-span-4 relative w-full max-w-xs mx-auto lg:mx-0 lg:max-w-none rounded-card border border-border bg-surface overflow-hidden aspect-[4/5] flex items-end justify-center"
          >
            <Ticks />
            <img
              src={profile.photo.src}
              alt={profile.photo.alt}
              width={profile.photo.width}
              height={profile.photo.height}
              loading="lazy"
              decoding="async"
              className="h-full w-auto max-w-full object-contain object-bottom"
            />
          </motion.figure>
        )}

        <motion.div
          variants={fadeInUp}
          className={`${profile.photo ? 'lg:col-span-8' : 'lg:col-span-7'} flex flex-col gap-6 max-w-2xl`}
        >
          {profile.summary.map((paragraph, index) => (
            <p key={index} className="text-lead text-muted">
              {paragraph}
            </p>
          ))}
        </motion.div>

        <motion.div
          variants={fadeInUp}
          className={`${profile.photo ? 'lg:col-span-12' : 'lg:col-span-5'} flex flex-col gap-5`}
        >
          <h3 className="font-mono text-meta tracking-wide text-muted">Quick Highlights</h3>
          <ul className="border-t border-border list-none sm:grid sm:grid-cols-2 sm:gap-x-10">
            {highlights.map((item, index) => {
              const IconComp = item.icon;
              return (
                <li key={index} className="flex items-center gap-4 border-b border-border py-4 min-w-0">
                  <span aria-hidden="true" className="font-mono text-meta text-muted w-6 shrink-0">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="w-10 h-10 rounded-control border border-border bg-surface flex items-center justify-center text-accent-text shrink-0">
                    <IconComp aria-hidden="true" className="w-5 h-5" />
                  </span>
                  <span className="text-body font-semibold text-text min-w-0 break-words">{item.label}</span>
                </li>
              );
            })}
          </ul>
        </motion.div>
      </motion.div>
    </Section>
  );
};

export default About;
