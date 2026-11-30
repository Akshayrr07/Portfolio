import Hero from '../components/sections/Hero';
import AboutSection from '../components/sections/About';
import SkillsSection from '../components/sections/Skills';
import ExperienceSection from '../components/sections/Experience';
import ProjectsSection from '../components/sections/Projects';
import AchievementsSection from '../components/sections/Achievements';
import EducationSection from '../components/sections/Education';
import CertificationsSection from '../components/sections/Certifications';
import ContactSection from '../components/sections/Contact';
import LapTrack from '../components/common/LapTrack';

const Home = () => {
  return (
    <div className="w-full flex flex-col">
      <LapTrack />
      <section id="home" aria-label="Home" className="home-section relative z-[1]">
        <Hero />
      </section>
      <section id="about" aria-label="About" className="home-section relative z-[1]">
        <AboutSection />
      </section>
      <section id="experience" aria-label="Experience" className="home-section relative z-[1]">
        <ExperienceSection />
      </section>
      <section id="projects" aria-label="Projects" className="home-section relative z-[1]">
        <ProjectsSection />
      </section>
      <section id="skills" aria-label="Skills" className="home-section relative z-[1]">
        <SkillsSection />
      </section>
      <section id="achievements" aria-label="Achievements, education and certifications" className="home-section relative z-[1]">
        <AchievementsSection />
        <EducationSection />
        <CertificationsSection />
      </section>
      <section id="contact" aria-label="Contact" className="home-section relative z-[1] pb-24">
        <ContactSection />
      </section>
    </div>
  );
};

export default Home;
