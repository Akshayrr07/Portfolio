import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../animations/variants.jsx';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft as ArrowLeftIcon } from 'lucide-react';
import { FaGithub as GithubIcon } from 'react-icons/fa6';
import { ExternalLink as ExternalLinkIcon } from 'lucide-react';
import useReveal from '../hooks/useReveal';
import Button from '../components/common/Button';
import { Ticks } from '../components/common/Tick';
import { informativeStatus, isLink, normalizeHighlight } from '../components/project/projectFields';
import projectsData from '../assets/data/projects.json';

// Case-study template. It renders only the fields a project has (role, org,
// period, status, highlights, stack, links, outcome, image) and hides the rest,
// so a sparse entry still produces a clean page and a rich one fills every block.

const linkClasses =
  'inline-flex items-center gap-2.5 min-h-11 px-5 rounded-control border font-semibold text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg transition-colors duration-[var(--duration-fast)]';

const ProjectDetail = () => {
  const { id } = useParams();
  const reveal = useReveal();
  const project = projectsData.find((p) => p.id === id);

  if (!project) {
    return (
      <div className="w-full px-[var(--space-gutter)]">
      <motion.div
        variants={fadeInUp}
        {...reveal}
        className="w-full max-w-[1480px] mx-auto pt-32 sm:pt-40 pb-24"
      >
        <h1 className="font-sans font-bold text-heading tracking-tight text-text">Project not found</h1>
        <Button variant="outline" to="/#projects" className="mt-6">
          Back to Projects
        </Button>
      </motion.div>
      </div>
    );
  }

  const stack = project.stack ?? project.techStack ?? [];
  const github = [project.links?.github, project.github].find(isLink);
  const demo = [project.links?.demo, project.liveDemo].find(isLink);
  const highlights = (project.highlights ?? []).map(normalizeHighlight).filter(Boolean);
  const metrics = highlights.filter((item) => item.value);
  const bullets = highlights.filter((item) => !item.value);
  const outcome =
    project.outcome?.text && project.outcome.verified !== false ? project.outcome.text : null;
  const org = project.org ?? project.organization;

  const meta = [
    { key: 'role', label: 'Role', value: project.role },
    { key: 'org', label: 'Org', value: org },
    { key: 'period', label: 'Period', value: project.period },
    { key: 'status', label: 'Status', value: project.status },
  ].filter((item) => item.value);
  // A lone status cell would stretch the full width: show it inline in the header instead.
  const showMetaGrid = meta.some((item) => item.key !== 'status');
  const inlineStatus = showMetaGrid ? null : informativeStatus(project.status) ?? null;

  // In-page navigation lists only the blocks that exist.
  const toc = [
    metrics.length > 0 && { id: 'metrics', label: 'Metrics' },
    bullets.length > 0 && { id: 'highlights', label: 'Highlights' },
    stack.length > 0 && { id: 'stack', label: 'Tech Stack' },
  ].filter(Boolean);

  const hasBody = toc.length > 0;

  return (
    <div className="w-full px-[var(--space-gutter)]">
    <motion.div
      variants={staggerContainer}
      {...reveal}
      className="w-full max-w-[1480px] mx-auto pt-28 sm:pt-36 pb-[var(--space-section)]"
    >
      <motion.div variants={fadeInUp} className="mb-10">
        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 min-h-11 font-mono text-meta tracking-wide text-muted hover:text-text transition-colors duration-[var(--duration-fast)] outline-none rounded-control focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeftIcon className="w-4 h-4" aria-hidden="true" />
          Back to Projects
        </Link>
      </motion.div>

      <motion.header variants={fadeInUp} className="flex flex-col gap-6 max-w-4xl">
        {project.category && (
          <p className="font-mono text-meta tracking-[0.2em] text-accent-text uppercase">
            {project.category}
            {inlineStatus && <span className="text-muted">{` · ${inlineStatus}`}</span>}
          </p>
        )}
        <h1 className="font-sans font-bold text-display tracking-tight text-text break-words">{project.title}</h1>
        {project.description && <p className="text-lead text-muted max-w-3xl">{project.description}</p>}
        {outcome && <p className="border-l-2 border-accent-text pl-4 text-lead text-text">{outcome}</p>}

        {(github || demo) && (
          <div className="flex flex-wrap items-center gap-3">
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkClasses} bg-primary text-primary-ink border-primary hover:opacity-90`}
              >
                <GithubIcon className="w-[18px] h-[18px]" aria-hidden="true" />
                View on GitHub
              </a>
            )}
            {demo && (
              <a
                href={demo}
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkClasses} bg-transparent text-text border-border-strong hover:border-text hover:bg-surface`}
              >
                <ExternalLinkIcon className="w-[18px] h-[18px]" aria-hidden="true" />
                Live Demo
              </a>
            )}
          </div>
        )}
      </motion.header>

      {showMetaGrid && (
        <motion.dl
          variants={fadeInUp}
          className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] border-t border-l border-border"
        >
          {meta.map((item) => (
            <div key={item.key} className="border-b border-r border-border p-5 min-w-0">
              <dt className="font-mono text-meta tracking-wide text-muted">{item.label}</dt>
              <dd className="mt-2 text-body font-semibold text-text break-words">{item.value}</dd>
            </div>
          ))}
        </motion.dl>
      )}

      {project.image && (
        <motion.div
          variants={fadeInUp}
          className="relative mt-10 rounded-card border border-border bg-surface overflow-hidden"
        >
          <Ticks />
          <img src={project.image} alt={project.title} className="w-full max-h-[32rem] object-cover" />
        </motion.div>
      )}

      {hasBody && (
        <div className="mt-[var(--space-12)] sm:mt-[var(--space-16)] grid lg:grid-cols-[12rem_1fr] gap-x-12 gap-y-8">
          {toc.length > 1 && (
            <nav aria-label="On this page" className="hidden lg:block">
              <ul className="sticky top-28 flex flex-col border-l border-border list-none">
                {toc.map((item, index) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="flex items-center gap-3 min-h-11 pl-4 -ml-px border-l border-transparent font-mono text-meta tracking-wide text-muted hover:text-text hover:border-border-strong outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors duration-[var(--duration-fast)]"
                    >
                      <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className={`flex flex-col gap-[var(--space-16)] min-w-0 ${toc.length > 1 ? '' : 'lg:col-span-2'}`}>
            {metrics.length > 0 && (
              <motion.div variants={fadeInUp} id="metrics" className="scroll-mt-28">
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-border border border-border rounded-card overflow-hidden">
                  {metrics.map((metric, i) => (
                    <div key={`${metric.label}-${i}`} className="bg-surface p-5 min-w-0 flex flex-col-reverse justify-end">
                      {metric.label && <dt className="font-mono text-meta text-muted mt-1">{metric.label}</dt>}
                      <dd className="text-heading font-bold tracking-tight text-text break-words">{metric.value}</dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            )}

            {bullets.length > 0 && (
              <motion.div variants={fadeInUp} id="highlights" className="scroll-mt-28">
                <h2 id="highlights-heading" className="font-sans font-bold text-lead tracking-tight text-text mb-6">
                  Highlights
                </h2>
                <ul className="flex flex-col gap-4 list-none">
                  {bullets.map((item, i) => (
                    <li key={`${item.label}-${i}`} className="flex gap-3 text-body text-muted max-w-3xl">
                      <span aria-hidden="true" className="font-mono text-border-strong select-none">/</span>
                      <span className="min-w-0">{item.label}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {stack.length > 0 && (
              <motion.div variants={fadeInUp} id="stack" className="scroll-mt-28">
                <h2 id="stack-heading" className="font-sans font-bold text-lead tracking-tight text-text mb-6">
                  Tech Stack
                </h2>
                <ul className="flex flex-wrap gap-2 list-none">
                  {stack.map((tech) => (
                    <li
                      key={tech}
                      className="font-mono text-meta text-muted border border-border rounded-control px-3 py-1.5"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </motion.div>
    </div>
  );
};

export default ProjectDetail;
