import { useId, type FC } from 'react';

interface PokeballCoreProps {
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-7 h-7',
  md: 'w-10 h-10',
  lg: 'w-16 h-16',
};

export const PokeballCore: FC<PokeballCoreProps> = ({
  size = 'md',
  active = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const topGradId = `pkTop-${uid}`;
  const bottomGradId = `pkBottom-${uid}`;
  const steelGradId = `pkSteel-${uid}`;

  return (
    <div
      className={`relative rounded-full flex items-center justify-center shrink-0 ${SIZE_MAP[size]} ${className}`}
      style={{
        filter: active
          ? 'drop-shadow(0 0 10px rgba(239, 68, 68, 0.55))'
          : 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.55))',
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <defs>
          <linearGradient id={topGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="65%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
          <linearGradient id={bottomGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="75%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id={steelGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="50%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>

        {/* Outer metallic bevel ring */}
        <circle cx="32" cy="32" r="30.5" fill="#0F172A" stroke={`url(#${steelGradId})`} strokeWidth="2.5" />

        {/* Top red half */}
        <path d="M5 32 A27 27 0 0 1 59 32 Z" fill={`url(#${topGradId})`} />
        {/* Bottom white half */}
        <path d="M5 32 A27 27 0 0 0 59 32 Z" fill={`url(#${bottomGradId})`} />

        {/* Gloss highlight */}
        <ellipse
          cx="23"
          cy="18"
          rx="9"
          ry="4.5"
          transform="rotate(-22 23 18)"
          fill="rgba(255,255,255,0.32)"
        />

        {/* Center band */}
        <rect x="4" y="28.5" width="56" height="7" fill="#0F172A" />

        {/* Center button */}
        <circle cx="32" cy="32" r="10.5" fill="#0F172A" stroke={`url(#${steelGradId})`} strokeWidth="2" />
        <circle
          cx="32"
          cy="32"
          r="5.5"
          fill={active ? '#FEF08A' : '#CBD5E1'}
          stroke={active ? '#EF4444' : '#475569'}
          strokeWidth="1.4"
          className={active ? 'animate-pulse' : ''}
        />
      </svg>
    </div>
  );
};
