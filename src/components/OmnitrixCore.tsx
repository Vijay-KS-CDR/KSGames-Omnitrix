import React from 'react';

interface OmnitrixCoreProps {
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  className?: string;
}

export const OmnitrixCore: React.FC<OmnitrixCoreProps> = ({
  size = 'md',
  active = true,
  className = '',
}) => {
  const dims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-24 h-24' : 'w-14 h-14';

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full bg-[#222222] border-2 border-[#6E6E6E] shadow-[inset_0_0_12px_rgba(0,0,0,0.85)] ${dims} ${
        active ? 'animate-core-pulse' : ''
      } ${className}`}
    >
      {/* Rotating Armored Bezel Ticks */}
      <div
        className={`absolute inset-1 rounded-full border border-dashed border-[#AAAAAA]/60 ${
          active ? 'animate-omnitrix-spin' : ''
        }`}
      />
      <div className="absolute inset-2 rounded-full bg-[#181818] border border-[#373737] flex items-center justify-center overflow-hidden">
        {/* Classic Omnitrix Hourglass Core */}
        <svg viewBox="0 0 40 40" className="w-3/4 h-3/4">
          <polygon
            points="6,6 34,6 22,20 34,34 6,34 18,20"
            fill={active ? '#91FF16' : '#6E6E6E'}
          />
          <polygon
            points="6,6 18,20 6,34"
            fill="#222222"
          />
          <polygon
            points="34,6 22,20 34,34"
            fill="#222222"
          />
        </svg>
      </div>
    </div>
  );
};
