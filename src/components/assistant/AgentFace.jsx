import { memo, useId } from 'react';

// "Bit": the guide's face. Pure SVG, token colours only. Gaze is driven from
// outside through the --gx / --gy / --tilt CSS variables set on this <svg>.

const EYES = [24, 40];
const stroke = { fill: 'none', stroke: 'var(--color-text)', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' };

const MOUTH = {
  idle: <path d="M26 45 Q32 48.5 38 45" {...stroke} />,
  tracking: <path d="M26 45 Q32 48.5 38 45" {...stroke} />,
  curious: <circle cx="32" cy="46" r="2.4" {...stroke} />,
  happy: <path d="M24 43 Q32 53 40 43" {...stroke} />,
  sleepy: <path d="M28 46 H36" {...stroke} />,
  waving: <path d="M25 44 Q32 51 39 44" {...stroke} />,
  bye: <path d="M27 45 Q32 49 37 45" {...stroke} />,
};

const ARC_EYES = {
  happy: 'M18.5 33 Q24 25.5 29.5 33 M34.5 33 Q40 25.5 45.5 33',
  bye: 'M18.5 31.5 Q24 36 29.5 31.5 M34.5 31.5 Q40 36 45.5 31.5',
};

const AgentFace = ({ mood = 'idle', size = 64, className = '', ref }) => {
  const clipId = `agent-eye-${useId().replace(/\W/g, '')}`;
  const arcs = ARC_EYES[mood];
  const curious = mood === 'curious';

  return (
    <svg
      ref={ref}
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`agent-face agent-${mood} pointer-events-none shrink-0 ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          {EYES.map((x) => (
            <circle key={x} cx={x} cy="31" r="7" />
          ))}
        </clipPath>
      </defs>

      <g className="agent-head">
        {/* antenna */}
        <path d="M32 11 V6" {...stroke} strokeWidth={2} />
        <circle className="agent-dot" cx="32" cy="4.5" r="3" fill="var(--color-accent)" />

        {/* head and face plate */}
        <rect x="8" y="11" width="48" height="45" rx="18" fill="var(--color-surface-2)" stroke="var(--color-text)" strokeWidth="2" />
        <rect x="13" y="17" width="38" height="33" rx="12" fill="var(--color-bg)" />

        {arcs ? (
          <path d={arcs} {...stroke} />
        ) : (
          <g className={curious ? 'agent-eyes agent-eyes-wide' : 'agent-eyes'}>
            {EYES.map((x) => (
              <g key={x}>
                <circle cx={x} cy="31" r="7" fill="var(--color-surface)" stroke="var(--color-border-strong)" strokeWidth="1.2" />
                <circle className="agent-pupil" cx={x} cy="31" r="3.2" fill="var(--color-text)" />
              </g>
            ))}
            <g clipPath={`url(#${clipId})`}>
              {EYES.map((x) => (
                <rect key={x} className="agent-lid" x={x - 7.5} y="23.5" width="15" height="15" fill="var(--color-surface-2)" />
              ))}
            </g>
          </g>
        )}

        {curious && <path d="M35 21.5 L45 19.5" {...stroke} strokeWidth={1.8} />}
        {MOUTH[mood] ?? MOUTH.idle}
      </g>

      {mood === 'waving' && (
        <g className="agent-hand">
          <rect x="55" y="30" width="6" height="12" rx="3" fill="var(--color-surface-2)" stroke="var(--color-text)" strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
};

export default memo(AgentFace);
