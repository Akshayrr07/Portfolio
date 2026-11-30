import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../../animations/variants.jsx';
import useReveal from '../../hooks/useReveal';
import { Section, SectionHeader } from '../common/Section';
import skillsData from '../../assets/data/skills.json';
import {
  SiTypescript,
  SiPython,
  SiNextdotjs,
  SiReact,
  SiNestjs,
  SiGraphql,
  SiPrisma,
  SiFastapi,
  SiFlask,
  SiPostgresql,
  SiRedis,
  SiFirebase,
  SiDocker,
  SiGithubactions,
  SiRailway,
  SiVercel,
  SiRender,
  SiPytorch,
  SiOpencv,
  SiModelcontextprotocol,
  SiClaude,
  SiK6,
} from 'react-icons/si';

// Skills without an entry here render as text-only tags.
const skillIconMap = {
  TypeScript: SiTypescript,
  Python: SiPython,
  'Next.js': SiNextdotjs,
  React: SiReact,
  NestJS: SiNestjs,
  GraphQL: SiGraphql,
  Prisma: SiPrisma,
  FastAPI: SiFastapi,
  Flask: SiFlask,
  'PostgreSQL (RLS)': SiPostgresql,
  Redis: SiRedis,
  'Firebase (FCM)': SiFirebase,
  Docker: SiDocker,
  'GitHub Actions': SiGithubactions,
  Railway: SiRailway,
  Vercel: SiVercel,
  Render: SiRender,
  PyTorch: SiPytorch,
  OpenCV: SiOpencv,
  MCP: SiModelcontextprotocol,
  'Claude Code': SiClaude,
  k6: SiK6,
};

const Skills = () => {
  const reveal = useReveal();

  return (
    <Section>
      <SectionHeader
        number="04"
        title="Skills & Expertise"
        description="Technologies I have used, grouped by area."
      />

      <motion.div variants={staggerContainer} {...reveal} className="flex flex-col gap-12 sm:gap-16">
        {skillsData.groups.map((group, groupIndex) => (
          <motion.div
            key={group.name}
            variants={fadeInUp}
            className="grid lg:grid-cols-[14rem_1fr] gap-x-10 gap-y-5"
          >
            <h3 className="font-mono text-meta tracking-wide text-muted">
              <span aria-hidden="true">{String(groupIndex + 1).padStart(2, '0')} / </span>
              {group.name}
            </h3>

            <ul className="flex flex-wrap gap-px bg-border border border-border rounded-card overflow-hidden list-none">
              {group.items.map((skill) => {
                const IconComp = skillIconMap[skill.name];
                return (
                  <li
                    key={skill.name}
                    className="bg-surface p-5 flex flex-col gap-2 min-w-0 grow basis-full sm:basis-[calc(50%-1px)] xl:basis-[calc(33.333%-1px)]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {IconComp && (
                        <IconComp aria-hidden="true" className="w-5 h-5 text-accent-text shrink-0" />
                      )}
                      <span className="font-semibold text-text text-body break-words min-w-0">{skill.name}</span>
                    </div>
                    {skill.description && <p className="text-sm text-muted">{skill.description}</p>}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ))}
      </motion.div>
    </Section>
  );
};

export default Skills;
