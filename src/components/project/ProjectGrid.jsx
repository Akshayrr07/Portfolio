import { motion } from 'framer-motion';
import { staggerContainer } from '../../animations/variants';
import useReveal from '../../hooks/useReveal';
import ProjectCard from './ProjectCard';
import projectsData from '../../assets/data/projects.json';

const ProjectGrid = ({ category = null }) => {
  const reveal = useReveal();
  const filteredProjects = category
    ? projectsData.filter(p => p.category === category)
    : projectsData;

  return (
    <motion.div
      variants={staggerContainer}
      {...reveal}
      className={`grid grid-cols-1 ${filteredProjects.length === 3 ? '' : 'md:grid-cols-2'} lg:grid-cols-3 gap-6 items-stretch w-full`}
    >
      {filteredProjects.length > 0 ? (
        filteredProjects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))
      ) : (
        <div className="col-span-full py-16 text-center text-muted">
          No projects found in this category.
        </div>
      )}
    </motion.div>
  );
};

export default ProjectGrid;
