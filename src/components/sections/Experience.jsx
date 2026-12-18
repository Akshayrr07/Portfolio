import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../../animations/variants.jsx';
import useReveal from '../../hooks/useReveal';
import { Section, SectionHeader } from '../common/Section';
import experienceData from '../../assets/data/experience.json';

// Editorial rows: hairline-separated, dates and company on the left, role detail on
// the right. Each company is one list item with one row per role.
const Experience = () => {
  const reveal = useReveal();

  return (
    <Section>
      <SectionHeader
        title="Where I've"
        accent="worked"
        description="Roles and internships, grouped by company."
      />

      <motion.ol variants={staggerContainer} {...reveal} className="list-none border-t border-border">
        {experienceData.map((company) => (
          <motion.li key={company.id} variants={fadeInUp} className="border-b border-border">
            {company.roles.map((role, roleIndex) => (
              <div
                key={roleIndex}
                className="grid md:grid-cols-[14rem_1fr] gap-x-10 gap-y-4 py-8 sm:py-10 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-border"
              >
                <div className="text-meta flex flex-col gap-1">
                  {roleIndex === 0 && (
                    <h3 className="font-serif italic font-normal text-heading text-text">{company.company}</h3>
                  )}
                  {roleIndex === 0 && company.location && <p className="text-muted">{company.location}</p>}
                  <p className="text-text">{role.dateRange}</p>
                  {role.type && <p className="text-accent-text">{role.type}</p>}
                </div>

                <div className="min-w-0 flex flex-col gap-5">
                  <h4 className="text-lead font-bold tracking-tight text-text">{role.title}</h4>

                  <ul className="flex flex-col gap-3 list-disc pl-5 marker:text-border-strong">
                    {role.highlights.map((point, index) => (
                      <li key={index} className="text-body text-muted">
                        {point}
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
          </motion.li>
        ))}
      </motion.ol>
    </Section>
  );
};

export default Experience;
