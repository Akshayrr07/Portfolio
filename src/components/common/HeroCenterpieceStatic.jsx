// Static centerpiece (SVG): layered plates and an orbital ring. Fallback for the 3D
// piece and the default for reduced motion, phones and no-WebGL. Colors are design tokens.
const HeroCenterpieceStatic = ({ className = '' }) => (
  <svg
    viewBox="0 0 200 200"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
    data-hero-centerpiece="static"
  >
    <rect x="46" y="46" width="108" height="108" rx="6" transform="rotate(-12 100 100)" stroke="var(--color-border-strong)" strokeWidth="1.5" />
    <rect x="46" y="46" width="108" height="108" rx="6" transform="rotate(0 100 100)" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.5" />
    <rect x="46" y="46" width="108" height="108" rx="6" transform="rotate(12 100 100)" stroke="var(--color-border-strong)" strokeWidth="1.5" />
    <rect x="70" y="70" width="60" height="60" rx="4" stroke="var(--color-accent-text)" strokeWidth="2.5" />
    <ellipse cx="100" cy="100" rx="88" ry="30" transform="rotate(-24 100 100)" stroke="var(--color-text)" strokeWidth="1.5" />
    <circle cx="162" cy="73" r="4" fill="var(--color-accent-text)" />
  </svg>
);

export default HeroCenterpieceStatic;
