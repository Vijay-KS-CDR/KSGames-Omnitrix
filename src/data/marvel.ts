export type MarvelStatKey =
  | 'power'
  | 'strength'
  | 'speed'
  | 'durability'
  | 'intelligence'
  | 'combat'
  | 'rank';

export interface MarvelCard {
  id: number;
  name: string;
  power: number;
  strength: number;
  speed: number;
  durability: number;
  intelligence: number;
  combat: number;
  total: number;
  rank: number; // lower wins (tie-aware)
  primaryColor: string;
  secondaryColor: string;
  image: string;
}

const RAW_MARVEL_CARDS: Omit<MarvelCard, 'total' | 'rank'>[] = [
  { id: 1,  name: 'Abomination',       power: 91, strength: 100, speed: 65, durability: 96, intelligence: 40, combat: 83,  primaryColor: '#4D7C0F', secondaryColor: '#BEF264', image: '/MCard/abomination.png' },
  { id: 2,  name: 'Ant-Man',           power: 82, strength: 70, speed: 78, durability: 76, intelligence: 88, combat: 75,  primaryColor: '#DC2626', secondaryColor: '#CBD5E1', image: '/MCard/ant_man.png' },
  { id: 3,  name: 'Apocalypse',        power: 98, strength: 100, speed: 85, durability: 100, intelligence: 95, combat: 96,  primaryColor: '#1D4ED8', secondaryColor: '#38BDF8', image: '/MCard/apoclypse.png' },
  { id: 4,  name: 'Beast',             power: 78, strength: 85, speed: 70, durability: 82, intelligence: 94, combat: 88,  primaryColor: '#2563EB', secondaryColor: '#93C5FD', image: '/MCard/Beast.png' },
  { id: 5,  name: 'Black Panther',     power: 85, strength: 78, speed: 88, durability: 88, intelligence: 92, combat: 96,  primaryColor: '#7C3AED', secondaryColor: '#C4B5FD', image: '/MCard/blackpanther.png' },
  { id: 6,  name: 'Black Widow',       power: 72, strength: 55, speed: 78, durability: 65, intelligence: 88, combat: 96,  primaryColor: '#DC2626', secondaryColor: '#94A3B8', image: '/MCard/blackwidow.jpg' },
  { id: 7,  name: 'Blade',             power: 84, strength: 82, speed: 85, durability: 88, intelligence: 78, combat: 98,  primaryColor: '#991B1B', secondaryColor: '#CBD5E1', image: '/MCard/Blade.png' },
  { id: 8,  name: 'Captain America',   power: 82, strength: 82, speed: 75, durability: 88, intelligence: 85, combat: 98,  primaryColor: '#2563EB', secondaryColor: '#EF4444', image: '/MCard/captainAmerica.png' },
  { id: 9,  name: 'Captain Marvel',    power: 99, strength: 95, speed: 95, durability: 98, intelligence: 88, combat: 85,  primaryColor: '#2563EB', secondaryColor: '#FACC15', image: '/MCard/captainMarvel.png' },
  { id: 10, name: 'Cyclops',           power: 88, strength: 72, speed: 78, durability: 78, intelligence: 85, combat: 90,  primaryColor: '#DC2626', secondaryColor: '#FACC15', image: '/MCard/Cyclops.png' },
  { id: 11, name: 'Daredevil',         power: 75, strength: 65, speed: 80, durability: 72, intelligence: 85, combat: 99,  primaryColor: '#B91C1C', secondaryColor: '#FCA5A5', image: '/MCard/daredevil.png' },
  { id: 12, name: 'Deadpool',          power: 87, strength: 85, speed: 82, durability: 95, intelligence: 75, combat: 94,  primaryColor: '#DC2626', secondaryColor: '#E2E8F0', image: '/MCard/Deadpool.png' },
  { id: 13, name: 'Doctor Octopus',    power: 88, strength: 75, speed: 65, durability: 85, intelligence: 96, combat: 90,  primaryColor: '#15803D', secondaryColor: '#FACC15', image: '/MCard/Doctor Octopus – Otto Octavius.png' },
  { id: 14, name: 'Drax',              power: 78, strength: 90, speed: 55, durability: 88, intelligence: 55, combat: 78,  primaryColor: '#16A34A', secondaryColor: '#EF4444', image: '/MCard/drax.png' },
  { id: 15, name: 'Ego',               power: 100, strength: 100, speed: 80, durability: 100, intelligence: 100, combat: 90,  primaryColor: '#7C3AED', secondaryColor: '#38BDF8', image: '/MCard/ego.png' },
  { id: 16, name: 'Electro',           power: 88, strength: 65, speed: 88, durability: 82, intelligence: 75, combat: 78,  primaryColor: '#0284C7', secondaryColor: '#FACC15', image: '/MCard/electro.png' },
  { id: 17, name: 'Falcon',            power: 75, strength: 65, speed: 82, durability: 72, intelligence: 82, combat: 85,  primaryColor: '#DC2626', secondaryColor: '#CBD5E1', image: '/MCard/falcon.png' },
  { id: 18, name: 'Gamora',            power: 82, strength: 82, speed: 88, durability: 85, intelligence: 78, combat: 99,  primaryColor: '#16A34A', secondaryColor: '#A855F7', image: '/MCard/gamora.png' },
  { id: 19, name: 'Ghost Rider',       power: 99, strength: 95, speed: 90, durability: 100, intelligence: 70, combat: 95,  primaryColor: '#EA580C', secondaryColor: '#FDE047', image: '/MCard/Ghost Rider.png' },
  { id: 20, name: 'Green Goblin',      power: 88, strength: 82, speed: 85, durability: 82, intelligence: 92, combat: 90,  primaryColor: '#16A34A', secondaryColor: '#9333EA', image: '/MCard/Green Goblin – Norman Osborn.png' },
  { id: 21, name: 'Groot',             power: 85, strength: 95, speed: 55, durability: 95, intelligence: 55, combat: 75,  primaryColor: '#65A30D', secondaryColor: '#D9F99D', image: '/MCard/groot.png' },
  { id: 22, name: 'Hawkeye',           power: 70, strength: 55, speed: 72, durability: 65, intelligence: 82, combat: 98,  primaryColor: '#9333EA', secondaryColor: '#D8B4FE', image: '/MCard/hawkeye.png' },
  { id: 23, name: 'Hela',              power: 98, strength: 95, speed: 92, durability: 98, intelligence: 88, combat: 98,  primaryColor: '#15803D', secondaryColor: '#4ADE80', image: '/MCard/hella.png' },
  { id: 24, name: 'High Evolutionary', power: 95, strength: 65, speed: 70, durability: 80, intelligence: 100, combat: 75,  primaryColor: '#9333EA', secondaryColor: '#FACC15', image: '/MCard/High Evolutionarys.png' },
  { id: 25, name: 'Hulk',              power: 97, strength: 100, speed: 72, durability: 100, intelligence: 65, combat: 90,  primaryColor: '#16A34A', secondaryColor: '#86EFAC', image: '/MCard/hulk.png' },
  { id: 26, name: 'Iron Man',          power: 95, strength: 82, speed: 88, durability: 92, intelligence: 100, combat: 94,  primaryColor: '#DC2626', secondaryColor: '#FACC15', image: '/MCard/ironman.png' },
  { id: 27, name: 'Juggernaut',        power: 94, strength: 100, speed: 55, durability: 100, intelligence: 45, combat: 92,  primaryColor: '#B91C1C', secondaryColor: '#F59E0B', image: '/MCard/jaggurnet.png' },
  { id: 28, name: 'Kang',              power: 97, strength: 75, speed: 85, durability: 90, intelligence: 100, combat: 95,  primaryColor: '#16A34A', secondaryColor: '#A855F7', image: '/MCard/Kang.png' },
  { id: 29, name: 'Killmonger',        power: 78, strength: 78, speed: 80, durability: 78, intelligence: 85, combat: 97,  primaryColor: '#CA8A04', secondaryColor: '#FDE047', image: '/MCard/Killmonger – Erik Stevens.png' },
  { id: 30, name: 'Doctor Doom',       power: 99, strength: 88, speed: 82, durability: 96, intelligence: 100, combat: 97,  primaryColor: '#15803D', secondaryColor: '#CBD5E1', image: '/MCard/dr_doom.png' },
  { id: 31, name: 'Lizard',            power: 82, strength: 90, speed: 65, durability: 88, intelligence: 65, combat: 82,  primaryColor: '#15803D', secondaryColor: '#86EFAC', image: '/MCard/lizard.png' },
  { id: 32, name: 'Loki',              power: 94, strength: 75, speed: 85, durability: 88, intelligence: 96, combat: 92,  primaryColor: '#16A34A', secondaryColor: '#FACC15', image: '/MCard/loki.png' },
  { id: 33, name: 'Magneto',           power: 98, strength: 75, speed: 82, durability: 92, intelligence: 95, combat: 90,  primaryColor: '#B91C1C', secondaryColor: '#A855F7', image: '/MCard/Magneto.png' },
  { id: 34, name: 'Malekith',          power: 92, strength: 90, speed: 78, durability: 95, intelligence: 85, combat: 90,  primaryColor: '#475569', secondaryColor: '#F87171', image: '/MCard/Malekith.png' },
  { id: 35, name: 'Mantis',            power: 75, strength: 45, speed: 65, durability: 60, intelligence: 78, combat: 70,  primaryColor: '#16A34A', secondaryColor: '#BEF264', image: '/MCard/mantis.png' },
  { id: 36, name: 'Moon Knight',       power: 78, strength: 75, speed: 78, durability: 82, intelligence: 78, combat: 96,  primaryColor: '#94A3B8', secondaryColor: '#F8FAFC', image: '/MCard/Moon Knight.png' },
  { id: 37, name: 'Mysterio',          power: 82, strength: 55, speed: 70, durability: 65, intelligence: 95, combat: 85,  primaryColor: '#16A34A', secondaryColor: '#38BDF8', image: '/MCard/mysterio.png' },
  { id: 38, name: 'Mystique',          power: 80, strength: 70, speed: 88, durability: 78, intelligence: 82, combat: 98,  primaryColor: '#2563EB', secondaryColor: '#FACC15', image: '/MCard/Mystique.png' },
  { id: 39, name: 'Namor',             power: 93, strength: 95, speed: 90, durability: 95, intelligence: 85, combat: 95,  primaryColor: '#0284C7', secondaryColor: '#FACC15', image: '/MCard/Namor.png' },
  { id: 40, name: 'Professor X',       power: 96, strength: 30, speed: 40, durability: 55, intelligence: 100, combat: 88,  primaryColor: '#2563EB', secondaryColor: '#FACC15', image: '/MCard/Professor X.png' },
  { id: 41, name: 'Punisher',          power: 72, strength: 70, speed: 72, durability: 75, intelligence: 85, combat: 98,  primaryColor: '#334155', secondaryColor: '#F8FAFC', image: '/MCard/punisher.png' },
  { id: 42, name: 'Quicksilver',       power: 88, strength: 65, speed: 100, durability: 72, intelligence: 75, combat: 90,  primaryColor: '#0EA5E9', secondaryColor: '#E2E8F0', image: '/MCard/Quicksilver.png' },
  { id: 43, name: 'Rocket Raccoon',    power: 82, strength: 45, speed: 78, durability: 65, intelligence: 98, combat: 90,  primaryColor: '#EA580C', secondaryColor: '#FDBA74', image: '/MCard/racoon.png' },
  { id: 44, name: 'Red Skull',         power: 72, strength: 70, speed: 65, durability: 75, intelligence: 88, combat: 92,  primaryColor: '#DC2626', secondaryColor: '#475569', image: '/MCard/Red Skull.png' },
  { id: 45, name: 'Ronan the Accuser', power: 90, strength: 95, speed: 65, durability: 95, intelligence: 78, combat: 90,  primaryColor: '#1D4ED8', secondaryColor: '#38BDF8', image: '/MCard/Ronan the Accuser.png' },
  { id: 46, name: 'Sandman',           power: 90, strength: 95, speed: 50, durability: 98, intelligence: 55, combat: 78,  primaryColor: '#CA8A04', secondaryColor: '#FDE047', image: '/MCard/sandman.png' },
  { id: 47, name: 'Scarlet Witch',     power: 100, strength: 55, speed: 85, durability: 88, intelligence: 95, combat: 88,  primaryColor: '#E11D48', secondaryColor: '#FDA4AF', image: '/MCard/scarlet_witch.png' },
  { id: 48, name: 'Sentry',            power: 100, strength: 100, speed: 95, durability: 100, intelligence: 90, combat: 92,  primaryColor: '#EAB308', secondaryColor: '#38BDF8', image: '/MCard/Sentry.png' },
  { id: 49, name: 'Shang-Chi',         power: 82, strength: 78, speed: 85, durability: 82, intelligence: 82, combat: 100, primaryColor: '#DC2626', secondaryColor: '#FACC15', image: '/MCard/shang-chi.png' },
  { id: 50, name: 'Spider-Man (Tom)',    power: 88, strength: 82, speed: 95, durability: 88, intelligence: 90, combat: 94,  primaryColor: '#EF4444', secondaryColor: '#3B82F6', image: '/MCard/spiderman.png' },
  { id: 51, name: 'Star-Lord',         power: 78, strength: 65, speed: 78, durability: 70, intelligence: 85, combat: 90,  primaryColor: '#B91C1C', secondaryColor: '#F59E0B', image: '/MCard/star_lord.png' },
  { id: 52, name: 'Storm',             power: 96, strength: 70, speed: 88, durability: 88, intelligence: 90, combat: 92,  primaryColor: '#0284C7', secondaryColor: '#E2E8F0', image: '/MCard/Storm.png' },
  { id: 53, name: 'Doctor Strange',    power: 98, strength: 50, speed: 78, durability: 82, intelligence: 100, combat: 96,  primaryColor: '#EA580C', secondaryColor: '#FACC15', image: '/MCard/strange.png' },
  { id: 54, name: 'Thanos',            power: 100, strength: 100, speed: 75, durability: 100, intelligence: 95, combat: 98,  primaryColor: '#7C3AED', secondaryColor: '#FACC15', image: '/MCard/thanos.png' },
  { id: 55, name: 'Thor',              power: 98, strength: 100, speed: 90, durability: 98, intelligence: 88, combat: 96,  primaryColor: '#0EA5E9', secondaryColor: '#CBD5E1', image: '/MCard/thor.png' },
  { id: 56, name: 'Ultron',            power: 97, strength: 90, speed: 85, durability: 98, intelligence: 100, combat: 90,  primaryColor: '#64748B', secondaryColor: '#EF4444', image: '/MCard/ultron.png' },
  { id: 57, name: 'Venom',             power: 92, strength: 95, speed: 85, durability: 95, intelligence: 80, combat: 88,  primaryColor: '#475569', secondaryColor: '#F8FAFC', image: '/MCard/venom.png' },
  { id: 58, name: 'Vision',            power: 98, strength: 90, speed: 85, durability: 98, intelligence: 95, combat: 88,  primaryColor: '#16A34A', secondaryColor: '#FACC15', image: '/MCard/vision.png' },
  { id: 59, name: 'Vulture',           power: 78, strength: 72, speed: 82, durability: 78, intelligence: 82, combat: 88,  primaryColor: '#15803D', secondaryColor: '#94A3B8', image: '/MCard/vulture.png' },
  { id: 60, name: 'Wasp',              power: 78, strength: 55, speed: 82, durability: 72, intelligence: 85, combat: 88,  primaryColor: '#EAB308', secondaryColor: '#38BDF8', image: '/MCard/wasp.png' },
  { id: 61, name: 'Winter Soldier',    power: 80, strength: 82, speed: 78, durability: 85, intelligence: 82, combat: 98,  primaryColor: '#475569', secondaryColor: '#EF4444', image: '/MCard/winter_soldier.png' },
  { id: 62, name: 'Wolverine',           power: 90, strength: 90, speed: 82, durability: 100, intelligence: 75, combat: 100, primaryColor: '#EAB308', secondaryColor: '#38BDF8', image: '/MCard/Wolwerine.png' },
  { id: 63, name: 'Spider-Man (Tobey)',  power: 87, strength: 88, speed: 82, durability: 92, intelligence: 82, combat: 94,  primaryColor: '#DC2626', secondaryColor: '#1D4ED8', image: '/MCard/spiderman_tobey.png' },
  { id: 64, name: 'Spider-Man (Andrew)', power: 87, strength: 80, speed: 98, durability: 85, intelligence: 88, combat: 93,  primaryColor: '#EF4444', secondaryColor: '#38BDF8', image: '/MCard/spiderman_andrew.png' },
];

const withTotals = RAW_MARVEL_CARDS.map((card) => ({
  ...card,
  total: Number(
    (card.power + card.strength + card.speed + card.durability + card.intelligence + card.combat).toFixed(1)
  ),
}));

const sortedTotals = [...withTotals].sort((a, b) => b.total - a.total);
const rankById = new Map(
  sortedTotals.map((card) => [
    card.id,
    sortedTotals.findIndex((c) => c.total === card.total) + 1,
  ])
);

export const MARVEL_CARDS: MarvelCard[] = withTotals.map((card) => ({
  ...card,
  rank: rankById.get(card.id) ?? 1,
}));

export const MARVEL_MAP = new Map<number, MarvelCard>(MARVEL_CARDS.map((c) => [c.id, c]));
