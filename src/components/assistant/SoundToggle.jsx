import { Volume2 as VolumeOnIcon, VolumeX as VolumeOffIcon } from 'lucide-react';

// Mute switch for the exit sound. `compact` is the small launcher-side variant:
// 28px visual, 44px hit area.
const SoundToggle = ({ on, onToggle, compact = false, className = '' }) => {
  const Icon = on ? VolumeOnIcon : VolumeOffIcon;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      onClick={onToggle}
      className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-muted outline-none transition-colors hover:text-text focus-visible:ring-2 focus-visible:ring-ring ${
        compact ? 'rounded-pill' : 'rounded-control'
      } ${className}`}
    >
      <span
        className={
          compact
            ? 'inline-flex h-7 w-7 items-center justify-center rounded-pill border border-border-strong bg-surface'
            : 'inline-flex'
        }
      >
        <Icon className={compact ? 'h-4 w-4' : 'h-5 w-5'} aria-hidden="true" />
      </span>
    </button>
  );
};

export default SoundToggle;
