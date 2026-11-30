import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../../animations/variants.jsx';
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
  return (
    <section className="w-full min-h-screen flex flex-col justify-start items-center px-4 sm:px-8 lg:px-12 pt-36 sm:pt-44 lg:pt-48 pb-24 sm:pb-32 relative overflow-hidden">
      {/* Background Lighting Spotlights - Soft & Blended Natural Ambient Glow */}
      <div className="absolute top-1/4 right-1/4 w-[550px] h-[550px] bg-accent/[0.06] dark:bg-accent/[0.08] rounded-full blur-[180px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-accent/[0.04] rounded-full blur-[150px] pointer-events-none -z-10" />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#d1d5db_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none -z-10 opacity-50" />

      {/* Main Container - Generous Margins & Centered Layout */}
      <div className="max-w-[1240px] w-full mx-auto flex flex-col justify-start items-center px-4 sm:px-8 lg:px-12">
        {/* Section Heading Group */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center flex flex-col items-center gap-2.5 sm:gap-3 w-full max-w-3xl mb-10 sm:mb-12"
        >
          <h2 className="font-sans font-extrabold text-4xl sm:text-5xl lg:text-[54px] tracking-tight text-neutral-900 dark:text-white leading-tight">
            Skills & Expertise
          </h2>
          <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed font-normal max-w-xl">
            Technologies I have used, grouped by area.
          </p>
        </motion.div>
        
        {/* Skills Categories Group - 76px Vertical Gap Between Categories */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="flex flex-col gap-[76px] w-full"
        >
          {skillsData.groups.map((group) => (
            <motion.div key={group.name} variants={fadeInUp} className="w-full">
              <h3 className="text-2xl sm:text-[26px] lg:text-[28px] font-black tracking-tight mb-6 text-neutral-900 dark:text-white flex items-center gap-3.5">
                <span className="w-2.5 h-2.5 rounded-full bg-accent shrink-0 inline-block" />
                <span>{group.name}</span>
              </h3>

              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 list-none p-0 m-0">
                {group.items.map((skill) => {
                  const IconComp = skillIconMap[skill.name];
                  return (
                    <motion.li
                      key={skill.name}
                      whileHover={{ y: -4, scale: 1.02 }}
                      className="glass bg-white/80 dark:bg-[#141414]/90 backdrop-blur-md rounded-2xl px-4 sm:px-5 py-4 w-full border border-neutral-200/60 dark:border-white/10 flex flex-col gap-2 transition-all duration-250 ease-out hover:border-accent/60 hover:shadow-[0_0_20px_rgba(37,211,102,0.22)] group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {IconComp && (
                          <IconComp aria-hidden="true" className="w-5 h-5 text-accent/90 group-hover:text-accent group-hover:scale-110 transition-transform duration-250 shrink-0" />
                        )}
                        <span className="font-bold text-neutral-800 dark:text-neutral-200 text-[14px] sm:text-[15px] group-hover:text-neutral-900 dark:group-hover:text-white transition-colors duration-250">
                          {skill.name}
                        </span>
                      </div>
                      {skill.description && (
                        <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                          {skill.description}
                        </p>
                      )}
                    </motion.li>
                  );
                })}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;
