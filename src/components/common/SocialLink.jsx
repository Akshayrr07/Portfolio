import { Mail as MailIcon, ExternalLink as ExternalLinkIcon, FileText as ResumeIcon } from 'lucide-react';
import { FaGithub as GithubIcon, FaLinkedinIn as LinkedinIcon } from 'react-icons/fa6';
import { SiLeetcode as LeetcodeIcon } from 'react-icons/si';

const SocialLink = ({ platform, href, label }) => {
  const icons = {
    github: GithubIcon,
    linkedin: LinkedinIcon,
    leetcode: LeetcodeIcon,
    resume: ResumeIcon,
    email: MailIcon,
    external: ExternalLinkIcon,
  };

  const Icon = icons[platform] || ExternalLinkIcon;
  const isMailto = href?.startsWith('mailto:');

  return (
    <a
      href={href}
      target={isMailto ? undefined : '_blank'}
      rel={isMailto ? undefined : 'noopener noreferrer'}
      className="group inline-flex items-center gap-3 min-h-11 px-5 rounded-control border border-border bg-surface text-text hover:border-border-strong hover:text-accent-text transition-colors duration-[var(--duration-fast)] font-semibold text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Icon aria-hidden="true" className="w-[18px] h-[18px] text-muted group-hover:text-accent-text shrink-0 transition-colors duration-[var(--duration-fast)]" />
      <span>{label}</span>
    </a>
  );
};

export default SocialLink;
