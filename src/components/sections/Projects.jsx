import { Section, SectionHeader } from '../common/Section';
import ProjectGrid from '../project/ProjectGrid';

const Projects = () => {
  return (
    <Section>
      <SectionHeader
        title="Featured"
        accent="projects"
        description="Selected AI/ML and full-stack projects."
      />
      <ProjectGrid />
    </Section>
  );
};

export default Projects;
