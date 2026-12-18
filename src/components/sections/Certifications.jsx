import { motion } from 'framer-motion';
import { Award, BadgeCheck, Code2 } from 'lucide-react';
import { fadeInUp, staggerContainer } from '../../animations/variants.jsx';
import useReveal from '../../hooks/useReveal';
import { Section, SectionHeader } from '../common/Section';
import data from '../../assets/data/certifications.json';

const iconMap = { Award, BadgeCheck, Code2 };

const Certifications = () => {
  const reveal = useReveal();

  return (
    <Section tight>
      <SectionHeader
        title="Certifications"
        as="h3"
        size="sub"
        description="Courses and certificates completed alongside my degree."
      />

      <motion.ul
        variants={staggerContainer}
        {...reveal}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 list-none"
      >
        {data.map((item) => {
          const IconComponent = iconMap[item.icon] || Award;
          return (
            <motion.li
              key={item.id}
              variants={fadeInUp}
              className="h-full flex flex-col gap-4 rounded-card border border-border bg-surface p-6 transition-colors duration-[var(--duration-base)] hover:border-border-strong"
            >
              <IconComponent aria-hidden="true" className="w-5 h-5 text-accent-text shrink-0" />
              <h4 className="text-body font-bold text-text">{item.title}</h4>
              <p className="text-meta text-accent-text">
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

export default Certifications;
