import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../../animations/variants.jsx';
import { BookOpen, Code2, Flag, Medal } from 'lucide-react';
import useReveal from '../../hooks/useReveal';
import { Section, SectionHeader } from '../common/Section';
import achievements from '../../assets/data/achievements.json';

const typeIconMap = {
  publication: BookOpen,
  hackathon: Flag,
  award: Medal,
  competitive: Code2,
};

const Achievements = () => {
  const reveal = useReveal();

  return (
    <Section>
      <SectionHeader
        number="05"
        title="Achievements"
        description="Publications, hackathons, awards, and competitive programming."
      />

      <motion.ul
        variants={staggerContainer}
        {...reveal}
        className="flex flex-wrap gap-6 list-none"
      >
        {achievements.map((item, index) => {
          const IconComponent = typeIconMap[item.type] || Medal;
          return (
            <motion.li
              key={item.id}
              variants={fadeInUp}
              className="grow basis-full sm:basis-[calc(50%-0.75rem)] lg:basis-[calc(33.333%-1rem)] flex flex-col gap-4 rounded-card border border-border bg-surface p-6 transition-colors duration-[var(--duration-base)] hover:border-border-strong"
            >
              <div className="flex items-center justify-between gap-3 font-mono text-meta tracking-wide text-muted">
                <span>
                  <span aria-hidden="true">{String(index + 1).padStart(2, '0')} / </span>
                  <span className="capitalize">{item.type}</span>
                </span>
                <IconComponent aria-hidden="true" className="w-5 h-5 text-accent-text shrink-0" />
              </div>
              <h3 className="text-lead font-bold text-text">{item.title}</h3>
              <p className="font-mono text-meta tracking-wide text-accent-text">
                {item.issuer}
                {item.year ? <span className="whitespace-nowrap">{` · ${item.year}`}</span> : ''}
              </p>
              {item.description && <p className="text-body text-muted">{item.description}</p>}
            </motion.li>
          );
        })}
      </motion.ul>
    </Section>
  );
};

export default Achievements;
