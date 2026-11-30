import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { FaGithub as GithubIcon } from 'react-icons/fa6';
import { Link } from 'react-router-dom';
import { fadeInUp } from '../../animations/variants.jsx';

// Project card (metrics-first, with a metadata strip).
//
// Reads today's projects.json shape (title, description, category, status,
// techStack, github, liveDemo, image) plus the planned optional fields
// (role, org, period, highlights[], stack[], links{github, demo}, outcome{text, verified}).
// Every optional field is hidden when absent; nothing is invented. Metrics are
// only shown when the data supplies them: highlights as { value, label } objects,
// or an outcome that is not flagged unverified.

const isLink = (value) => typeof value === 'string' && value.trim() !== '' && value !== '#';

const normalizeHighlight = (item) => {
  if (typeof item === 'string') return item.trim() ? { label: item } : null;
  if (item && (item.label || item.value)) return item;
  return null;
};

const ProjectCard = ({ project, index }) => {
  const stack = project.stack ?? project.techStack ?? [];
  const github = [project.links?.github, project.github].find(isLink);
  const demo = [project.links?.demo, project.liveDemo].find(isLink);
  const highlights = (project.highlights ?? []).map(normalizeHighlight).filter(Boolean);
  const metrics = highlights.filter((item) => item.value).slice(0, 3);
  const bullets = highlights.filter((item) => !item.value).slice(0, 3);
  const outcome =
    project.outcome?.text && project.outcome.verified !== false ? project.outcome.text : null;
  const org = project.org ?? project.organization;

  // Metadata strip: only entries that exist, in a fixed order.
  const meta = [
    { key: 'role', label: 'Role', value: project.role },
    { key: 'org', label: 'Org', value: org },
    { key: 'period', label: 'Period', value: project.period },
    { key: 'status', label: 'Status', value: project.status },
  ].filter((item) => item.value);

  const visibleStack = stack.slice(0, 4);
  const extraStack = stack.length - visibleStack.length;

  return (
    <motion.article
      variants={fadeInUp}
      className="group relative h-full flex flex-col rounded-card border border-border bg-surface transition-colors duration-[var(--duration-base)] hover:border-border-strong focus-within:border-border-strong overflow-hidden"
    >
      {project.image && (
        <img
          src={project.image}
          alt=""
          loading="lazy"
          className="w-full aspect-video object-cover border-b border-border"
        />
      )}

      <div className="flex flex-col flex-1 gap-5 p-6 sm:p-7">
        {/* Header: index + category */}
        <div className="flex items-center justify-between gap-3 font-mono text-meta tracking-wide text-muted">
          <span>
            {typeof index === 'number' && (
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')} / </span>
            )}
            {project.category || 'Project'}
          </span>
        </div>

        {/* Title is the single stretched link to the detail page */}
        <h3 className="text-heading font-bold tracking-tight text-text">
          <Link
            to={`/projects/${project.id}`}
            className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:rounded-card group-hover:text-accent-text transition-colors duration-[var(--duration-fast)]"
          >
            {project.title}
          </Link>
        </h3>

        {metrics.length > 0 && (
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-border border border-border rounded-control overflow-hidden">
            {metrics.map((metric, i) => (
              <div key={`${metric.label}-${i}`} className="bg-surface p-3 min-w-0 flex flex-col-reverse justify-end">
                {metric.label && (
                  <dt className="font-mono text-meta text-muted mt-1">{metric.label}</dt>
                )}
                <dd className="text-lead font-bold text-text break-words">{metric.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {outcome && (
          <p className="border-l-2 border-accent-text pl-3 text-body text-text">{outcome}</p>
        )}

        {project.description && (
          <p className="text-body text-muted line-clamp-3">{project.description}</p>
        )}

        {bullets.length > 0 && (
          <ul className="flex flex-col gap-1.5 text-sm text-muted list-disc pl-5">
            {bullets.map((item, i) => (
              <li key={`${item.label}-${i}`}>{item.label}</li>
            ))}
          </ul>
        )}

        {visibleStack.length > 0 && (
          <ul className="flex flex-wrap gap-2 mt-auto" aria-label="Tech stack">
            {visibleStack.map((tech) => (
              <li
                key={tech}
                className="font-mono text-meta text-muted border border-border rounded-control px-2.5 py-1"
              >
                {tech}
              </li>
            ))}
            {extraStack > 0 && (
              <li className="font-mono text-meta text-muted border border-dashed border-border rounded-control px-2.5 py-1">
                +{extraStack}
              </li>
            )}
          </ul>
        )}
      </div>

      {/* Metadata strip */}
      {(meta.length > 0 || github || demo) && (
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-border bg-surface-2 px-6 sm:px-7 py-3">
          {meta.length > 0 && (
            <dl className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-meta">
              {meta.map((item) => (
                <div key={item.key} className="flex gap-1.5">
                  <dt className="text-muted">{item.label}</dt>
                  <dd className="text-text">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {(github || demo) && (
            <div className="relative z-10 flex items-center gap-2 ml-auto">
              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-control text-muted hover:text-text outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`${project.title} on GitHub`}
                >
                  <GithubIcon className="w-[18px] h-[18px]" aria-hidden="true" />
                </a>
              )}
              {demo && (
                <a
                  href={demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-control text-muted hover:text-text outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`${project.title} live demo`}
                >
                  <ArrowUpRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </motion.article>
  );
};

export default ProjectCard;
