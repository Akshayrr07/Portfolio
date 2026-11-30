import { motion } from 'framer-motion';
import { fadeInUp } from '../../animations/variants';
import ProjectGrid from '../project/ProjectGrid';

const Projects = () => {
  return (
    <section className="w-full min-h-screen flex flex-col justify-start items-center px-[var(--space-gutter)] pt-32 sm:pt-40 pb-24 sm:pb-32">
      <div className="max-w-7xl w-full mx-auto flex flex-col justify-start items-start">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="flex flex-col items-start gap-4 w-full max-w-3xl"
          style={{ marginBottom: '48px' }}
        >
          <h2 className="font-sans font-bold text-heading tracking-tight text-text">
            Featured Projects
          </h2>
          <p className="text-lead text-muted max-w-2xl">
            A collection of AI/ML, Full Stack, and Production-ready applications built using modern technologies.
          </p>
        </motion.div>
        
        <ProjectGrid />
      </div>
    </section>
  );
};

export default Projects;
