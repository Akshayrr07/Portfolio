import { useTheme } from '../../hooks/useTheme.jsx';
import { Sun as SunIcon, Moon as MoonIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="relative min-h-11 min-w-11 rounded-control border border-border bg-surface hover:border-border-strong transition-colors duration-[var(--duration-fast)] cursor-pointer overflow-hidden flex items-center justify-center focus-visible:ring-2 focus-visible:ring-ring outline-none p-2.5"
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={isDark}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={isDark ? 'dark' : 'light'}
          initial={{ y: 12, opacity: 0, rotate: 45 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: -12, opacity: 0, rotate: -45 }}
          transition={{ duration: 0.2 }}
          className="flex items-center justify-center"
        >
          {isDark ? (
            <SunIcon aria-hidden="true" className="w-5 h-5 text-text" />
          ) : (
            <MoonIcon aria-hidden="true" className="w-5 h-5 text-text" />
          )}
        </motion.div>
      </AnimatePresence>
    </button>
  );
};

export default ThemeToggle;
