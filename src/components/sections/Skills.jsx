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
        title="Skills &"
        accent="expertise"
        description="Technologies I have used, grouped by area."
      />

      <motion.div variants={staggerContainer} {...reveal} className="border-t border-border">
        {skillsData.groups.map((group) => (
          <motion.div
            key={group.name}
            variants={fadeInUp}
            className="grid lg:grid-cols-[14rem_1fr] gap-x-10 gap-y-4 border-b border-border py-8"
          >
            <h3 className="font-serif italic font-normal text-lead text-text">{group.name}</h3>

            <ul className="grid sm:grid-cols-2 gap-x-10 gap-y-5 list-none">
              {group.items.map((skill) => {
                const IconComp = skillIconMap[skill.name];
                return (
                  <li key={skill.name} className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-3 min-w-0">
                      {IconComp && (
                        <IconComp aria-hidden="true" className="w-4 h-4 text-accent-text shrink-0" />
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
