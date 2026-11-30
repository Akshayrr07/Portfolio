import { Link } from 'react-router-dom';
import { ArrowRight as ArrowRightIcon } from 'lucide-react';

// Magnetic pull for primary CTAs: the button leans up to 6px toward the pointer.
// Pointer-only; the CSS that applies it is gated on hover + no reduced motion.
const MAGNET_MAX = 6;
const pull = (event) => {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const nx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
  const ny = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
  el.style.setProperty('--mx', (Math.max(-1, Math.min(1, nx)) * MAGNET_MAX).toFixed(1));
  el.style.setProperty('--my', (Math.max(-1, Math.min(1, ny)) * MAGNET_MAX).toFixed(1));
};
const release = (event) => {
  event.currentTarget.style.removeProperty('--mx');
  event.currentTarget.style.removeProperty('--my');
};

const Button = ({ children, variant = 'primary', onClick, href, to, className = '', showIcon = true, size = 'default' }) => {
  const sizeClasses = size === 'large'
    ? 'min-w-[160px] sm:min-w-[180px] h-[56px] px-8 sm:px-10 rounded-card text-base sm:text-[16px]'
    : 'min-w-[140px] sm:min-w-[150px] h-[46px] sm:h-[48px] px-6 sm:px-7 rounded-control text-sm sm:text-[15px]';

  const baseClasses = `relative ${sizeClasses} cursor-pointer overflow-hidden flex items-center justify-center gap-2.5 font-semibold transition-[opacity,border-color,background-color] duration-[var(--duration-base)] active:scale-[0.98] no-underline group outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg`;

  const variants = {
    primary: 'bg-primary text-primary-ink font-bold border border-primary hover:opacity-90',
    outline: 'bg-transparent text-text border border-border-strong hover:border-text hover:bg-surface',
    glass: 'bg-surface text-text border border-border hover:border-border-strong',
  };

  const magnet = variant === 'primary' ? { onPointerMove: pull, onPointerLeave: release } : {};
  const classes = `${baseClasses} ${variants[variant]} ${variant === 'primary' ? 'agent-magnetic' : ''} ${className}`;

  const targetPath = to || (href && href.startsWith('/') ? href : null);

  if (targetPath) {
    return (
      <Link
        to={targetPath}
        className={classes}
        {...magnet}
      >
        <span>{children}</span>
        {showIcon && <ArrowRightIcon className="w-[18px] h-[18px] shrink-0 transition-transform duration-300 group-hover:translate-x-1" />}
      </Link>
    );
  }

  const Component = href ? 'a' : 'button';
  const isMailto = href?.startsWith('mailto:');
  const props = href
    ? { href, target: isMailto ? undefined : '_blank', rel: isMailto ? undefined : 'noopener noreferrer' }
    : { onClick };

  return (
    <Component
      {...props}
      {...magnet}
      className={classes}
    >
      <span>{children}</span>
      {showIcon && <ArrowRightIcon className="w-[18px] h-[18px] shrink-0 transition-transform duration-300 group-hover:translate-x-1" />}
    </Component>
  );
};

export default Button;
