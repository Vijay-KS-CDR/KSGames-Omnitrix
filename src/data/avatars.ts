export interface AvatarReward {
  id: string;
  name: string;
  title: string;
  description: string;
  requiredTrophies: number;
  image: string;
  ringClass: string;
  bgClass: string;
  accentColor: string;
}

export const TROPHIES_PER_WIN = 40;

export const AVATAR_REWARDS: AvatarReward[] = [
  {
    id: 'grandpa_max',
    name: 'Grandpa Max',
    title: 'Free Starter Avatar',
    description: 'Plumber legend unlocked for free for every KSGames player.',
    requiredTrophies: 0,
    image: '/avatar/grandpa_max.png',
    ringClass: 'from-slate-300 via-slate-500 to-slate-600',
    bgClass: 'from-[#0A0A0C] to-[#0A0A0C]',
    accentColor: '#94A3B8',
  },
  {
    id: 'pikachu',
    name: 'Pikachu',
    title: '120 Trophies · 3 Wins',
    description: 'Electric icon unlocked once you earn 120 trophies in battle.',
    requiredTrophies: 120,
    image: '/avatar/pikachu.png',
    ringClass: 'from-yellow-300 via-amber-400 to-orange-500',
    bgClass: 'from-[#0A0A0C] to-[#0A0A0C]',
    accentColor: '#FACC15',
  },
  {
    id: 'chromastone',
    name: 'Chromastone',
    title: '280 Trophies · 7 Wins',
    description: 'Crystalsapien guardian unlocked at 280 trophies.',
    requiredTrophies: 280,
    image: '/avatar/chromastone.png',
    ringClass: 'from-fuchsia-400 via-purple-500 to-emerald-400',
    bgClass: 'from-[#0A0A0C] to-[#0A0A0C]',
    accentColor: '#E879F9',
  },
  {
    id: 'andrew_spiderman',
    name: 'Andrew Spider-Man',
    title: '500 Trophies Milestone',
    description: 'Amazing Spider-Man portrait unlocked upon reaching 500 trophies.',
    requiredTrophies: 500,
    image: '/avatar/andrew_spiderman.png',
    ringClass: 'from-[#FDE68A] via-[#EF4444] to-[#2563EB]',
    bgClass: 'from-[#0A0A0C] to-[#0A0A0C]',
    accentColor: '#FACC15',
  },
  {
    id: 'ultron',
    name: 'Ultron',
    title: '800 Trophies · 20 Wins',
    description: 'Supreme AI conqueror avatar reserved for 800-trophy grandmasters.',
    requiredTrophies: 800,
    image: '/avatar/ultron.png',
    ringClass: 'from-red-400 via-rose-600 to-slate-400',
    bgClass: 'from-[#0A0A0C] to-[#0A0A0C]',
    accentColor: '#F43F5E',
  },
];

export function getAvatarById(avatarId?: string | null): AvatarReward {
  return AVATAR_REWARDS.find((a) => a.id === avatarId) ?? AVATAR_REWARDS[0];
}
