const RAW_MARVEL_CARDS = [
  { id: 1,  name: 'Abomination',       power: 91, strength: 100, speed: 65, durability: 96, intelligence: 40, combat: 83 },
  { id: 2,  name: 'Ant-Man',           power: 82, strength: 70, speed: 78, durability: 76, intelligence: 88, combat: 75 },
  { id: 3,  name: 'Apocalypse',        power: 98, strength: 100, speed: 85, durability: 100, intelligence: 95, combat: 96 },
  { id: 4,  name: 'Beast',             power: 78, strength: 85, speed: 70, durability: 82, intelligence: 94, combat: 88 },
  { id: 5,  name: 'Black Panther',     power: 85, strength: 78, speed: 88, durability: 88, intelligence: 92, combat: 96 },
  { id: 6,  name: 'Black Widow',       power: 72, strength: 55, speed: 78, durability: 65, intelligence: 88, combat: 96 },
  { id: 7,  name: 'Blade',             power: 84, strength: 82, speed: 85, durability: 88, intelligence: 78, combat: 98 },
  { id: 8,  name: 'Captain America',   power: 82, strength: 82, speed: 75, durability: 88, intelligence: 85, combat: 98 },
  { id: 9,  name: 'Captain Marvel',    power: 99, strength: 95, speed: 95, durability: 98, intelligence: 88, combat: 85 },
  { id: 10, name: 'Cyclops',           power: 88, strength: 72, speed: 78, durability: 78, intelligence: 85, combat: 90 },
  { id: 11, name: 'Daredevil',         power: 75, strength: 65, speed: 80, durability: 72, intelligence: 85, combat: 99 },
  { id: 12, name: 'Deadpool',          power: 87, strength: 85, speed: 82, durability: 95, intelligence: 75, combat: 94 },
  { id: 13, name: 'Doctor Octopus',    power: 88, strength: 75, speed: 65, durability: 85, intelligence: 96, combat: 90 },
  { id: 14, name: 'Drax',              power: 78, strength: 90, speed: 55, durability: 88, intelligence: 55, combat: 78 },
  { id: 15, name: 'Ego',               power: 100, strength: 100, speed: 80, durability: 100, intelligence: 100, combat: 90 },
  { id: 16, name: 'Electro',           power: 88, strength: 65, speed: 88, durability: 82, intelligence: 75, combat: 78 },
  { id: 17, name: 'Falcon',            power: 75, strength: 65, speed: 82, durability: 72, intelligence: 82, combat: 85 },
  { id: 18, name: 'Gamora',            power: 82, strength: 82, speed: 88, durability: 85, intelligence: 78, combat: 99 },
  { id: 19, name: 'Ghost Rider',       power: 99, strength: 95, speed: 90, durability: 100, intelligence: 70, combat: 95 },
  { id: 20, name: 'Green Goblin',      power: 88, strength: 82, speed: 85, durability: 82, intelligence: 92, combat: 90 },
  { id: 21, name: 'Groot',             power: 85, strength: 95, speed: 55, durability: 95, intelligence: 55, combat: 75 },
  { id: 22, name: 'Hawkeye',           power: 70, strength: 55, speed: 72, durability: 65, intelligence: 82, combat: 98 },
  { id: 23, name: 'Hela',              power: 98, strength: 95, speed: 92, durability: 98, intelligence: 88, combat: 98 },
  { id: 24, name: 'High Evolutionary', power: 95, strength: 65, speed: 70, durability: 80, intelligence: 100, combat: 75 },
  { id: 25, name: 'Hulk',              power: 97, strength: 100, speed: 72, durability: 100, intelligence: 65, combat: 90 },
  { id: 26, name: 'Iron Man',          power: 95, strength: 82, speed: 88, durability: 92, intelligence: 100, combat: 94 },
  { id: 27, name: 'Juggernaut',        power: 94, strength: 100, speed: 55, durability: 100, intelligence: 45, combat: 92 },
  { id: 28, name: 'Kang',              power: 97, strength: 75, speed: 85, durability: 90, intelligence: 100, combat: 95 },
  { id: 29, name: 'Killmonger',        power: 78, strength: 78, speed: 80, durability: 78, intelligence: 85, combat: 97 },
  { id: 30, name: 'Doctor Doom',       power: 99, strength: 88, speed: 82, durability: 96, intelligence: 100, combat: 97 },
  { id: 31, name: 'Lizard',            power: 82, strength: 90, speed: 65, durability: 88, intelligence: 65, combat: 82 },
  { id: 32, name: 'Loki',              power: 94, strength: 75, speed: 85, durability: 88, intelligence: 96, combat: 92 },
  { id: 33, name: 'Magneto',           power: 98, strength: 75, speed: 82, durability: 92, intelligence: 95, combat: 90 },
  { id: 34, name: 'Malekith',          power: 92, strength: 90, speed: 78, durability: 95, intelligence: 85, combat: 90 },
  { id: 35, name: 'Mantis',            power: 75, strength: 45, speed: 65, durability: 60, intelligence: 78, combat: 70 },
  { id: 36, name: 'Moon Knight',       power: 78, strength: 75, speed: 78, durability: 82, intelligence: 78, combat: 96 },
  { id: 37, name: 'Mysterio',          power: 82, strength: 55, speed: 70, durability: 65, intelligence: 95, combat: 85 },
  { id: 38, name: 'Mystique',          power: 80, strength: 70, speed: 88, durability: 78, intelligence: 82, combat: 98 },
  { id: 39, name: 'Namor',             power: 93, strength: 95, speed: 90, durability: 95, intelligence: 85, combat: 95 },
  { id: 40, name: 'Professor X',       power: 96, strength: 30, speed: 40, durability: 55, intelligence: 100, combat: 88 },
  { id: 41, name: 'Punisher',          power: 72, strength: 70, speed: 72, durability: 75, intelligence: 85, combat: 98 },
  { id: 42, name: 'Quicksilver',       power: 88, strength: 65, speed: 100, durability: 72, intelligence: 75, combat: 90 },
  { id: 43, name: 'Rocket Raccoon',    power: 82, strength: 45, speed: 78, durability: 65, intelligence: 98, combat: 90 },
  { id: 44, name: 'Red Skull',         power: 72, strength: 70, speed: 65, durability: 75, intelligence: 88, combat: 92 },
  { id: 45, name: 'Ronan the Accuser', power: 90, strength: 95, speed: 65, durability: 95, intelligence: 78, combat: 90 },
  { id: 46, name: 'Sandman',           power: 90, strength: 95, speed: 50, durability: 98, intelligence: 55, combat: 78 },
  { id: 47, name: 'Scarlet Witch',     power: 100, strength: 55, speed: 85, durability: 88, intelligence: 95, combat: 88 },
  { id: 48, name: 'Sentry',            power: 100, strength: 100, speed: 95, durability: 100, intelligence: 90, combat: 92 },
  { id: 49, name: 'Shang-Chi',         power: 82, strength: 78, speed: 85, durability: 82, intelligence: 82, combat: 100 },
  { id: 50, name: 'Spider-Man (Tom)',  power: 88, strength: 82, speed: 95, durability: 88, intelligence: 90, combat: 94 },
  { id: 51, name: 'Star-Lord',         power: 78, strength: 65, speed: 78, durability: 70, intelligence: 85, combat: 90 },
  { id: 52, name: 'Storm',             power: 96, strength: 70, speed: 88, durability: 88, intelligence: 90, combat: 92 },
  { id: 53, name: 'Doctor Strange',    power: 98, strength: 50, speed: 78, durability: 82, intelligence: 100, combat: 96 },
  { id: 54, name: 'Thanos',            power: 100, strength: 100, speed: 75, durability: 100, intelligence: 95, combat: 98 },
  { id: 55, name: 'Thor',              power: 98, strength: 100, speed: 90, durability: 98, intelligence: 88, combat: 96 },
  { id: 56, name: 'Ultron',            power: 97, strength: 90, speed: 85, durability: 98, intelligence: 100, combat: 90 },
  { id: 57, name: 'Venom',             power: 92, strength: 95, speed: 85, durability: 95, intelligence: 80, combat: 88 },
  { id: 58, name: 'Vision',            power: 98, strength: 90, speed: 85, durability: 98, intelligence: 95, combat: 88 },
  { id: 59, name: 'Vulture',           power: 78, strength: 72, speed: 82, durability: 78, intelligence: 82, combat: 88 },
  { id: 60, name: 'Wasp',              power: 78, strength: 55, speed: 82, durability: 72, intelligence: 85, combat: 88 },
  { id: 61, name: 'Winter Soldier',    power: 80, strength: 82, speed: 78, durability: 85, intelligence: 82, combat: 98 },
  { id: 62, name: 'Wolverine',           power: 90, strength: 90, speed: 82, durability: 100, intelligence: 75, combat: 100 },
  { id: 63, name: 'Spider-Man (Tobey)',  power: 87, strength: 88, speed: 82, durability: 92, intelligence: 82, combat: 94 },
  { id: 64, name: 'Spider-Man (Andrew)', power: 87, strength: 80, speed: 98, durability: 85, intelligence: 88, combat: 93 },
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

export const MARVEL_CARDS = withTotals.map((card) => ({
  ...card,
  rank: rankById.get(card.id) ?? 1,
}));

export const MARVEL_CARD_MAP = new Map(MARVEL_CARDS.map((c) => [c.id, c]));
