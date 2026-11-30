// Static arc reactor (SVG). Fallback for the 3D piece and the default for reduced
// motion, phones and no-WebGL. Colors come from design tokens, so it adapts to both themes.
const SEGMENTS = 12;
const COILS = 12;
const polar = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
};
const arc = (r, a0, a1) => {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

const ArcReactorStatic = ({ className = '' }) => {
  const step = 360 / SEGMENTS;
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-arc-reactor="static"
    >
      <circle cx="100" cy="100" r="92" stroke="var(--color-text)" strokeWidth="1.5" />
      <circle cx="100" cy="100" r="86" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="1 5" />
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <path
          key={`seg-${i}`}
          d={arc(74, i * step + 4, (i + 1) * step - 4)}
          stroke="var(--color-border-strong)"
          strokeWidth="9"
        />
      ))}
      {Array.from({ length: COILS }, (_, i) => {
        const [x, y] = polar(56, i * (360 / COILS) + 15);
        return (
          <rect
            key={`coil-${i}`}
            x={x - 5}
            y={y - 3}
            width="10"
            height="6"
            transform={`rotate(${i * (360 / COILS) + 15} ${x} ${y})`}
            stroke="var(--color-text)"
            strokeWidth="1.2"
            fill="var(--color-surface)"
          />
        );
      })}
      {Array.from({ length: 6 }, (_, i) => {
        const [x0, y0] = polar(26, i * 60);
        const [x1, y1] = polar(48, i * 60);
        return (
          <line key={`spoke-${i}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke="var(--color-border-strong)" strokeWidth="1.5" />
        );
      })}
      <circle cx="100" cy="100" r="30" stroke="var(--color-accent-text)" strokeWidth="3" />
      <path
        d="M 100 82 L 115.6 109 L 84.4 109 Z"
        stroke="var(--color-accent-text)"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="var(--color-surface)"
      />
    </svg>
  );
};

export default ArcReactorStatic;
