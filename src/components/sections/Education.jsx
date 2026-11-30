import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../../animations/variants.jsx';
import { Calendar, GraduationCap, MapPin } from 'lucide-react';
import education from '../../assets/data/education.json';

const Education = () => {
  return (
    <section className="w-full flex flex-col justify-start items-center px-4 sm:px-8 lg:px-12 pt-12 sm:pt-16 pb-12 sm:pb-16 relative overflow-hidden">
      <div className="max-w-[1100px] w-full mx-auto flex flex-col justify-start items-center px-4 sm:px-6">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center flex flex-col items-center gap-3 w-full max-w-3xl"
          style={{ marginBottom: '48px' }}
        >
          <h2 className="font-sans font-extrabold text-4xl sm:text-5xl lg:text-[54px] tracking-tight text-neutral-900 dark:text-white leading-tight">
            Education
          </h2>
        </motion.div>

        <motion.ul
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="flex flex-col gap-6 w-full list-none p-0 m-0"
        >
          {education.map((item) => (
            <motion.li
              key={item.id}
              variants={fadeInUp}
              className="glass rounded-2xl border border-neutral-200/80 dark:border-white/10 flex items-start gap-5 shadow-sm hover:border-accent/40 transition-all duration-300"
              style={{ padding: '28px 32px' }}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center border border-neutral-200/80 dark:border-white/10 bg-white/80 dark:bg-[#111111]/90 shrink-0">
                <GraduationCap aria-hidden="true" className="w-6 h-6 text-accent" />
              </div>
              <div className="min-w-0 flex flex-col gap-1.5">
                <h3 className="text-lg sm:text-xl font-extrabold text-neutral-900 dark:text-white leading-snug">
                  {item.institution}
                </h3>
                <p className="text-sm sm:text-base font-semibold text-accent-text">{item.degree}</p>
                {item.result && (
                  <p className="text-sm text-neutral-700 dark:text-neutral-300">{item.result}</p>
                )}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 font-medium">
                  {item.dateRange && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar aria-hidden="true" className="w-4 h-4 shrink-0" />
                      {item.dateRange}
                    </span>
                  )}
                  {item.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin aria-hidden="true" className="w-4 h-4 shrink-0" />
                      {item.location}
                    </span>
                  )}
                </div>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
};

export default Education;
