import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../animations/variants.jsx';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft as ArrowLeftIcon, ExternalLink as ExternalLinkIcon } from 'lucide-react';
import { FaGithub as GithubIcon } from 'react-icons/fa6';
import Button from '../components/common/Button';
import projectsData from '../assets/data/projects.json';

const ProjectDetail = () => {
  const { id } = useParams();
  const project = projectsData.find(p => p.id === id);

  if (!project) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        exit="hidden"
        variants={fadeInUp}
        className="container mx-auto px-4 py-20"
      >
        <h1 className="text-4xl font-bold">Project not found</h1>
        <Button variant="outline" to="/#projects" className="mt-4">
          Back to Projects
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      exit="hidden"
      className="container mx-auto px-4 pt-28 sm:pt-36 pb-24"
    >
      <motion.div variants={fadeInUp} className="mb-8">
        <Link to="/#projects" className="inline-flex items-center gap-2 text-neutral-500 dark:text-neutral-400 hover:text-accent-text transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg px-2">
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Projects
        </Link>
      </motion.div>

      <motion.div variants={fadeInUp} className="mb-12">
        <div className="relative h-[320px] sm:h-[400px] w-full overflow-hidden bg-gradient-to-br from-neutral-100 via-neutral-50 to-neutral-200 dark:from-neutral-900/90 dark:via-neutral-800/80 dark:to-neutral-900 rounded-3xl flex items-center justify-center mb-8 border border-neutral-200/60 dark:border-white/10 shadow-lg">
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center">
              <div className="absolute inset-0 bg-gradient-to-tr from-accent/15 via-transparent to-purple-500/15 pointer-events-none" />
              <span className="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest bg-accent/10 text-accent-text mb-3 border border-accent/20">
                {project.category || 'Project Preview'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white max-w-xl leading-tight">
                {project.title}
              </h2>
            </div>
          )}
        </div>
        
        <h1 className="text-5xl font-display font-bold mb-4 text-neutral-900 dark:text-white">{project.title}</h1>
        <p className="text-xl text-neutral-500 dark:text-neutral-400 mb-4">{project.category}</p>
        {(project.role || project.period) && (
          <p className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 mb-4">
            {[project.role, project.period].filter(Boolean).join(' · ')}
          </p>
        )}
        <p className="text-lg text-neutral-700 dark:text-neutral-300 leading-relaxed">{project.description}</p>
        {project.outcome?.text && (
          <p className="mt-4 text-base font-semibold text-accent-text">{project.outcome.text}</p>
        )}
      </motion.div>

      {project.highlights?.length > 0 && (
        <motion.div variants={fadeInUp} className="mb-12">
          <h2 className="text-3xl font-bold mb-6 text-neutral-900 dark:text-white">Highlights</h2>
          <ul className="list-disc pl-6 space-y-3 text-lg text-neutral-700 dark:text-neutral-300 leading-relaxed">
            {project.highlights.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
        </motion.div>
      )}

      <motion.div variants={fadeInUp} className="mb-12">
        <h2 className="text-3xl font-bold mb-6 text-neutral-900 dark:text-white">Tech Stack</h2>
        <div className="flex flex-wrap gap-3">
          {project.stack.map((tech, index) => (
            <span key={index} className="px-4 py-2 bg-accent/10 dark:bg-accent/20 text-accent-text rounded-full text-sm font-semibold">
              {tech}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div variants={fadeInUp} className="flex flex-wrap gap-6">
        {project.links?.github && (
          <a
            href={project.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-6 py-3 bg-accent text-neutral-950 rounded-xl font-semibold hover:bg-accent/90 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <GithubIcon className="w-5 h-5 text-neutral-950" />
            View on GitHub
          </a>
        )}
        {project.links?.demo && (
          <a
            href={project.links.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-6 py-3 bg-neutral-100 dark:bg-white/10 hover:bg-neutral-200 dark:hover:bg-white/20 border border-neutral-200 dark:border-white/10 text-neutral-900 dark:text-white rounded-xl font-semibold transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ExternalLinkIcon className="w-5 h-5 text-neutral-700 dark:text-white" />
            Live Demo
          </a>
        )}
      </motion.div>
    </motion.div>
  );
};

export default ProjectDetail;
