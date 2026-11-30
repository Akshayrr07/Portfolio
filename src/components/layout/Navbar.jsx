import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu as MenuIcon, X as XIcon } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import ThemeToggle from '../common/ThemeToggle.jsx';
import BrandMark from '../common/BrandMark.jsx';

// Brand text shown in the bar. Track B moves this into profile.json; pass
// `brand` from there (or edit this default) without touching the markup.
const DEFAULT_BRAND = { name: 'AKSHAY RR', role: 'FULL-STACK ENGINEER' };

const MOBILE_MENU_TRANSITION_DURATION = 200;

const Navbar = ({ brand = DEFAULT_BRAND }) => {
  const reduceMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const [pendingSection, setPendingSection] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const navLinks = [
    { path: '/#home', label: 'Home' },
    { path: '/#about', label: 'About' },
    { path: '/#skills', label: 'Skills' },
    { path: '/#projects', label: 'Projects' },
    { path: '/#certifications', label: 'Certifications' },
    { path: '/#experience', label: 'Experience' },
    { path: '/#contact', label: 'Contact' },
  ];

  const getIsActive = (path) => {
    if (location.pathname !== '/') return false;
    const hash = location.hash || '#home';
    return hash === path.replace('/', '');
  };

  const handleMobileSectionClick = (event, path) => {
    if (event.defaultPrevented || event.button > 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) {
      return;
    }

    event.preventDefault();
    const section = path.slice(path.indexOf('#') + 1);
    setIsOpen(false);
    setPendingSection(section);
    navigate(path);
  };

  const handleMobileMenuExit = () => {
    if (!pendingSection) return;

    const target = document.getElementById(pendingSection);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    setPendingSection('');
  };

  const linkBase =
    'relative py-1 text-sm font-medium transition-colors duration-[var(--duration-fast)] outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm';

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 top-0 z-50 border-b border-border bg-bg/95 backdrop-blur-sm"
    >
      <div className="mx-auto w-full max-w-[1480px] px-[var(--space-gutter)] py-3">
        <div className="w-full flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-3 group outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-control shrink-0"
          >
            <BrandMark className="w-9 h-8 shrink-0" strokeWidth={12} />
            <span className="flex flex-col justify-center">
              <span className="text-lg font-bold tracking-tight text-text group-hover:text-accent-text transition-colors duration-[var(--duration-fast)] leading-none">
                {brand.name}
              </span>
              {brand.role && (
                <span className="hidden sm:block font-mono text-meta tracking-[0.14em] text-muted uppercase leading-none mt-1">
                  {brand.role}
                </span>
              )}
            </span>
          </Link>

          {/* Section links (desktop) */}
          <div className="hidden lg:flex flex-1 justify-center items-center px-4">
            <div className="flex items-center gap-7">
              {navLinks.map((link) => {
                const isActive = getIsActive(link.path);
                return (
                  <a
                    key={link.path}
                    href={link.path}
                    aria-current={isActive ? 'location' : undefined}
                    className={`${linkBase} ${isActive ? 'text-text' : 'text-muted hover:text-text'}`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="activeNavUnderline"
                        className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-accent-text"
                        transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </a>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-end shrink-0">
            <ThemeToggle />
          </div>

          {/* Mobile controls */}
          <div className="flex lg:hidden items-center gap-3 shrink-0">
            <ThemeToggle />
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="min-h-11 min-w-11 p-2 flex items-center justify-center rounded-control border border-border bg-surface cursor-pointer text-text outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors hover:border-border-strong"
              aria-expanded={isOpen}
              aria-controls="mobile-navigation-menu"
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
            >
              {isOpen ? (
                <XIcon aria-hidden="true" className="w-5 h-5" />
              ) : (
                <MenuIcon aria-hidden="true" className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence onExitComplete={handleMobileMenuExit} initial={false}>
          {isOpen && (
            <motion.div
              id="mobile-navigation-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: reduceMotion ? 0 : MOBILE_MENU_TRANSITION_DURATION / 1000, ease: 'easeInOut' }}
              className="lg:hidden overflow-hidden border-t border-border mt-3 pt-2"
            >
              <div className="py-1 flex flex-col gap-1">
                {navLinks.map((link) => {
                  const isActive = getIsActive(link.path);
                  return (
                    <a
                      key={link.path}
                      href={link.path}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={(event) => handleMobileSectionClick(event, link.path)}
                      className={`min-h-11 min-w-11 px-3 py-2 flex items-center text-sm font-medium rounded-control border-l-2 outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors duration-[var(--duration-fast)] ${
                        isActive
                          ? 'text-text border-accent-text bg-surface'
                          : 'text-muted border-transparent hover:text-text hover:bg-surface'
                      }`}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

export default Navbar;
