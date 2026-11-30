import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu as MenuIcon, X as XIcon } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import ThemeToggle from '../common/ThemeToggle.jsx';
import BrandMark from '../common/BrandMark.jsx';
import profile from '../../assets/data/profile.json';

// Brand text comes from profile.json; pass `brand` to override.
const DEFAULT_BRAND = {
  name: profile.name.toUpperCase(),
  role: profile.headline.toUpperCase(),
};

const MOBILE_MENU_TRANSITION_DURATION = 200;

// Section ids on the home page (see pages/Home.jsx), in document order.
const SECTION_IDS = ['home', 'about', 'experience', 'projects', 'skills', 'achievements', 'contact'];

const Navbar = ({ brand = DEFAULT_BRAND }) => {
  const reduceMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const navRef = useRef(null);
  const [activeSection, setActiveSection] = useState('');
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

    // Click or tap outside the nav closes the menu (focus stays where the user put it).
    const handlePointerDown = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  // Lock page scroll while the mobile menu is open; compensate the scrollbar so nothing shifts.
  useEffect(() => {
    if (!isOpen) return undefined;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousPadding = root.style.paddingRight;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    return () => {
      root.style.overflow = previousOverflow;
      root.style.paddingRight = previousPadding;
    };
  }, [isOpen]);

  // Scroll-spy: on the home page, the section crossing a band near the top of the
  // viewport is the active link. Falls back to location.hash until it reports.
  // Home is lazy-loaded, so the sections may not exist yet: retry briefly.
  const isHomePage = location.pathname === '/';
  useEffect(() => {
    if (!isHomePage || typeof IntersectionObserver === 'undefined') return undefined;

    let observer;
    let attempts = 0;
    let timer;
    const start = () => {
      const targets = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
      if (targets.length === 0 && attempts < 25) {
        attempts += 1;
        timer = window.setTimeout(start, 200);
        return;
      }
      observer = new IntersectionObserver(
        (entries) => {
          const hit = entries.filter((entry) => entry.isIntersecting).pop();
          if (hit) setActiveSection(hit.target.id);
        },
        { rootMargin: '-35% 0px -60% 0px', threshold: 0 },
      );
      targets.forEach((target) => observer.observe(target));
    };
    start();

    // The last section can be too short to reach the observer band: the page end means Contact.
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        setActiveSection('contact');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [isHomePage]);

  const navLinks = [
    { path: '/#home', label: 'Home' },
    { path: '/#about', label: 'About' },
    { path: '/#experience', label: 'Experience' },
    { path: '/#projects', label: 'Projects' },
    { path: '/#skills', label: 'Skills' },
    { path: '/#achievements', label: 'Achievements' },
    { path: '/#contact', label: 'Contact' },
  ];

  const getIsActive = (path) => {
    if (location.pathname !== '/') return false;
    const current = activeSection ? `#${activeSection}` : location.hash || '#home';
    return current === path.replace('/', '');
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
    'relative py-2 text-sm font-medium transition-colors duration-[var(--duration-fast)] outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm';

  return (
    <nav
      ref={navRef}
      aria-label="Primary"
      className="fixed inset-x-0 top-0 z-50 border-b border-border bg-bg pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)]"
    >
      <div className="w-full px-[var(--space-gutter)]">
      <div className="mx-auto w-full max-w-[1480px] py-3">
        <div className="w-full flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            className="flex min-h-11 items-center gap-3 py-1.5 group outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-control shrink-0"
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
                  <Link
                    key={link.path}
                    to={link.path}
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
                  </Link>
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
              className="lg:hidden max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-t border-border mt-3 pt-2"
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
      </div>
    </nav>
  );
};

export default Navbar;
