import React from 'react';
import { getAvatarById } from '../data/avatars';

interface AvatarBadgeProps {
  avatarId?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarBadgeProps['size']>, string> = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-14 h-14',
  xl: 'w-20 h-20',
};

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  avatarId,
  size = 'md',
  className = '',
}) => {
  const avatar = getAvatarById(avatarId);

  return (
    <div
      title={avatar.name}
      className={`rounded-full p-[2px] bg-gradient-to-br ${avatar.ringClass} shrink-0 shadow-md ${SIZE_CLASSES[size]} ${className}`}
    >
      <div className="w-full h-full rounded-full bg-[#0A0A0C] flex items-center justify-center overflow-hidden">
        <img
          src={avatar.image}
          alt={avatar.name}
          className="w-full h-full object-cover object-top"
          draggable={false}
        />
      </div>
    </div>
  );
};
