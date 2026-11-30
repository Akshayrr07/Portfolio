import profile from '../../assets/data/profile.json';

const Footer = () => {
  return (
    <footer className="w-full border-t border-border">
      <div className="max-w-7xl mx-auto px-[var(--space-gutter)] py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left font-mono text-meta tracking-wide text-muted">
        <p className="text-text">
          Designed & Developed by <span className="text-accent-text">{profile.name}</span>
        </p>
        <p>Built with React, Vite & Framer Motion</p>
        <p>© 2026 All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
