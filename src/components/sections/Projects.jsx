import { Section, SectionHeader } from '../common/Section';
import ProjectGrid from '../project/ProjectGrid';

const Projects = () => {
  return (
    <Section>
      <SectionHeader
        number="03"
        title="Featured Projects"
        description="Selected AI/ML and full-stack projects."
      />
      <ProjectGrid />
    </Section>
  );
};

export default Projects;
