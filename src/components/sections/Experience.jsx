import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../../animations/variants.jsx';
import useReveal from '../../hooks/useReveal';
import { Section, SectionHeader } from '../common/Section';
import experienceData from '../../assets/data/experience.json';

// Timeline: a hairline rail with square markers (the first entry is filled with
// the accent). Each company is one list item with one block per role.
const Experience = () => {
  const reveal = useReveal();

  return (
    <Section>
      <SectionHeader
        number="02"
        title="Experience"
        description="Roles and internships, grouped by company."
      />

      <motion.ol
        variants={staggerContainer}
        {...reveal}
        className="relative list-none border-l border-border ml-1 flex flex-col gap-12 sm:gap-16"
      >
        {experienceData.map((company, companyIndex) => (
          <motion.li key={company.id} variants={fadeInUp} className="relative pl-6 sm:pl-10">
            <span
              aria-hidden="true"
              className={`absolute -left-[5px] top-2 w-[9px] h-[9px] border ${
                companyIndex === 0 ? 'bg-accent border-accent' : 'bg-bg border-border-strong'
              }`}
            />

            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <h3 className="text-heading font-bold tracking-tight text-text">{company.company}</h3>
              {company.location && (
                <p className="font-mono text-meta tracking-wide text-muted">{company.location}</p>
              )}
            </div>

            <div className="mt-8 flex flex-col gap-10">
              {company.roles.map((role, roleIndex) => (
                <div key={roleIndex} className="grid md:grid-cols-[11rem_1fr] gap-x-8 gap-y-3">
                  <div className="font-mono text-meta tracking-wide flex flex-col gap-1.5">
                    <p className="text-text">{role.dateRange}</p>
                    {role.type && <p className="text-accent-text uppercase">{role.type}</p>}
                  </div>

                  <div className="min-w-0 flex flex-col gap-5">
                    <h4 className="text-lead font-bold text-text">{role.title}</h4>

                    <ul className="flex flex-col gap-3 list-none">
                      {role.highlights.map((point, index) => (
                        <li key={index} className="flex gap-3 text-body text-muted">
                          <span aria-hidden="true" className="font-mono text-border-strong select-none">
                            /
                          </span>
                          <span className="min-w-0">{point}</span>
                        </li>
                      ))}
                    </ul>

                    {role.technologies?.length > 0 && (
                      <ul className="flex flex-wrap gap-2 list-none" aria-label="Technologies">
                        {role.technologies.map((tech, index) => (
                          <li
                            key={index}
                            className="font-mono text-meta text-muted border border-border rounded-control px-2.5 py-1"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.li>
        ))}
      </motion.ol>
    </Section>
  );
};

export default Experience;
