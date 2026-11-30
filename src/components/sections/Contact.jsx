import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { fadeInUp } from '../../animations/variants.jsx';
import useReveal from '../../hooks/useReveal';
import Button from '../common/Button';
import SocialLink from '../common/SocialLink';
import { Section } from '../common/Section';
import { Ticks } from '../common/Tick';
import socialData from '../../assets/data/social.json';
import profile from '../../assets/data/profile.json';

const Contact = () => {
  const reveal = useReveal();

  return (
    <Section width="max-w-5xl">
      <motion.div
        variants={fadeInUp}
        {...reveal}
        className="relative rounded-card border border-border bg-surface p-6 sm:p-12 lg:p-16 flex flex-col gap-10"
      >
        <Ticks />

        <div className="grid lg:grid-cols-[1fr_16rem] gap-10 lg:gap-14 items-start">
          <div className="flex flex-col gap-10 min-w-0">
            <div className="flex flex-col gap-5 max-w-3xl">
              <p aria-hidden="true" className="flex items-center gap-4 font-mono text-meta tracking-wide text-muted">
                <span>06</span>
                <span className="h-px w-16 bg-border-strong" />
              </p>
              <h2 className="font-sans font-bold text-heading tracking-tight text-text">
                {profile.contact.heading}{' '}
                <span className="text-accent-text">{profile.contact.headingAccent}</span>
              </h2>
              <p className="text-lead text-muted">{profile.contact.description}</p>
            </div>

            {(socialData.email || socialData.linkedin) && (
              <div className="flex flex-wrap items-center gap-4">
                {socialData.email && (
                  <Button variant="primary" href={socialData.email}>
                    Email Me
                  </Button>
                )}
                {socialData.linkedin && (
                  <Button variant="outline" href={socialData.linkedin}>
                    LinkedIn
                  </Button>
                )}
              </div>
            )}
          </div>

          {socialData.resume && socialData.resumeThumbnail && (
            <a
              href={socialData.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="group w-full max-w-[16rem] mx-auto lg:mx-0 flex flex-col gap-4 rounded-card border border-border bg-bg p-4 hover:border-border-strong transition-colors duration-[var(--duration-fast)] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src={socialData.resumeThumbnail}
                alt="First page of Akshay RR's resume"
                width="497"
                height="702"
                loading="lazy"
                className="w-full h-auto rounded-control border border-border"
              />
              <span className="flex items-center justify-between gap-3">
                <span className="flex flex-col gap-1">
                  <span className="text-body font-semibold text-text group-hover:text-accent-text transition-colors duration-[var(--duration-fast)]">
                    Resume
                  </span>
                  <span className="font-mono text-meta text-muted">PDF, opens in a new tab</span>
                </span>
                <ExternalLink aria-hidden="true" className="w-4 h-4 text-muted group-hover:text-accent-text shrink-0" />
              </span>
            </a>
          )}
        </div>

        {(socialData.github || socialData.linkedin || socialData.leetcode || socialData.email) && (
          <div className="border-t border-border pt-8 flex flex-col gap-5">
            <p className="font-mono text-meta tracking-wide text-muted">Or connect via social platforms</p>
            <ul className="flex flex-wrap items-center gap-3 list-none">
              {socialData.github && <li><SocialLink platform="github" href={socialData.github} label="GitHub" /></li>}
              {socialData.linkedin && <li><SocialLink platform="linkedin" href={socialData.linkedin} label="LinkedIn" /></li>}
              {socialData.leetcode && <li><SocialLink platform="leetcode" href={socialData.leetcode} label="LeetCode" /></li>}
              {socialData.email && <li><SocialLink platform="email" href={socialData.email} label="Email" /></li>}
            </ul>
          </div>
        )}
      </motion.div>
    </Section>
  );
};

export default Contact;
