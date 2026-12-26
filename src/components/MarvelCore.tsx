import React from 'react';

interface MarvelCoreProps {
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-7 h-7',
  md: 'w-10 h-10',
  lg: 'w-16 h-16',
};

export const MarvelCore: React.FC<MarvelCoreProps> = ({
  size = 'md',
  active = false,
  className = '',
}) => {
  return (
    <div
      className={`relative rounded-full flex items-center justify-center shrink-0 ${SIZE_MAP[size]} ${className}`}
      style={{
        filter: active
          ? 'drop-shadow(0 0 10px rgba(56, 189, 248, 0.6))'
          : 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.55))',
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        {/* Outer Stark titanium ring */}
        <circle cx="32" cy="32" r="30" fill="#0B1220" stroke="#38BDF8" strokeWidth="2.5" />
        <circle
          cx="32"
          cy="32"
          r="24"
          fill="none"
          stroke="#DC2626"
          strokeWidth="2.5"
          strokeDasharray="9 5"
          className={active ? 'animate-omnitrix-spin origin-center' : ''}
        />
        {/* Inner Arc-Reactor triangular core */}
        <polygon
          points="32,16 46,41 18,41"
          fill="rgba(56, 189, 248, 0.16)"
          stroke="#38BDF8"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle
          cx="32"
          cy="32"
          r="5.5"
          fill={active ? '#E0F2FE' : '#94A3B8'}
          stroke="#38BDF8"
          strokeWidth="1.5"
          className={active ? 'animate-pulse' : ''}
        />
      </svg>
    </div>
  );
};
