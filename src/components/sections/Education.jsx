import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../../animations/variants.jsx';
import useReveal from '../../hooks/useReveal';
import { Section, SectionHeader } from '../common/Section';
import education from '../../assets/data/education.json';

const Education = () => {
  const reveal = useReveal();

  return (
    <Section tight>
      <SectionHeader title="Education" as="h3" size="sub" />

      <motion.ul variants={staggerContainer} {...reveal} className="border-t border-border list-none">
        {education.map((item) => (
          <motion.li
            key={item.id}
            variants={fadeInUp}
            className="grid md:grid-cols-[11rem_1fr] gap-x-8 gap-y-2 border-b border-border py-6"
          >
            <div className="font-mono text-meta tracking-wide text-muted flex flex-col gap-1.5">
              {item.dateRange && <p className="text-text">{item.dateRange}</p>}
              {item.location && <p>{item.location}</p>}
            </div>
            <div className="min-w-0 flex flex-col gap-1.5">
              <h4 className="text-body font-bold text-text">{item.institution}</h4>
              <p className="text-body font-semibold text-accent-text">{item.degree}</p>
              {item.result && <p className="text-body text-muted">{item.result}</p>}
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </Section>
  );
};

export default Education;
