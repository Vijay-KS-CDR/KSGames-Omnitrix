import type { FC } from 'react';

interface BrandEmblemProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-8 h-8',
  md: 'w-11 h-11',
  lg: 'w-16 h-16',
};

export const BrandEmblem: FC<BrandEmblemProps> = ({ size = 'md', className = '' }) => {
  return (
    <div
      className={`relative rounded-xl bg-gradient-to-br from-slate-200/80 via-slate-500/70 to-amber-300/70 p-[1.5px] shrink-0 shadow-[0_6px_20px_rgba(0,0,0,0.45)] ${SIZE_MAP[size]} ${className}`}
      aria-hidden="true"
    >
      <div className="w-full h-full rounded-[10.5px] bg-gradient-to-b from-[#1A2232] to-[#0D131F] flex items-center justify-center">
        <svg viewBox="0 0 48 48" className="w-[72%] h-[72%]">
          {/* Back angled card */}
          <rect
            x="10"
            y="8"
            width="20"
            height="28"
            rx="3.5"
            transform="rotate(-14 20 22)"
            fill="#1E293B"
            stroke="#94A3B8"
            strokeWidth="2.2"
          />
          {/* Front angled card */}
          <rect
            x="18"
            y="10"
            width="20"
            height="28"
            rx="3.5"
            transform="rotate(8 28 24)"
            fill="#0F172A"
            stroke="#FACC15"
            strokeWidth="2.4"
          />
          {/* Center diamond pip */}
          <polygon
            points="28,18 33,24 28,30 23,24"
            fill="#FACC15"
          />
        </svg>
      </div>
    </div>
  );
};
