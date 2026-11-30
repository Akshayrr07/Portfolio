import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../../animations/variants.jsx';
import { BookOpen, Code2, Flag, Medal } from 'lucide-react';
import achievements from '../../assets/data/achievements.json';

const typeIconMap = {
  publication: BookOpen,
  hackathon: Flag,
  award: Medal,
  competitive: Code2,
};

const Achievements = () => {
  return (
    <section className="w-full flex flex-col justify-start items-center px-4 sm:px-8 lg:px-12 pt-36 sm:pt-44 lg:pt-48 pb-12 sm:pb-16 relative overflow-hidden">
      <div className="max-w-[1280px] w-full mx-auto flex flex-col justify-start items-center px-4 sm:px-6">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center flex flex-col items-center gap-3 w-full max-w-3xl"
          style={{ marginBottom: '64px' }}
        >
          <h2 className="font-sans font-extrabold text-4xl sm:text-5xl lg:text-[54px] tracking-tight text-neutral-900 dark:text-white leading-tight">
            Achievements
          </h2>
          <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed font-normal max-w-xl">
            Publications, hackathons, awards, and competitive programming.
          </p>
        </motion.div>

        <motion.ul
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 w-full list-none p-0 m-0"
        >
          {achievements.map((item) => {
            const IconComponent = typeIconMap[item.type] || Medal;
            return (
              <motion.li
                key={item.id}
                variants={fadeInUp}
                className="glass rounded-2xl border border-neutral-200/80 dark:border-white/10 h-full flex flex-col items-center text-center gap-3.5 shadow-sm hover:shadow-xl hover:shadow-accent/15 hover:border-accent/40 transition-all duration-300"
                style={{ padding: '32px 28px' }}
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center border border-neutral-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111111]/90 shadow-sm shrink-0">
                  <IconComponent aria-hidden="true" className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-neutral-900 dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm font-bold text-accent-text uppercase tracking-wider">
                  {item.issuer}{item.year ? ` · ${item.year}` : ''}
                </p>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed font-normal">
                  {item.description}
                </p>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>
    </section>
  );
};

export default Achievements;
