const RAW_MARVEL_CARDS = [
  { id: 1 , name: 'Abomination',         power: 91.0, strength: 99.3, speed: 64.9, durability: 96.1, intelligence: 40.0, combat: 83.0 },
  { id: 2 , name: 'Ant-Man',             power: 81.8, strength: 70.2, speed: 78.3, durability: 76.0, intelligence: 87.8, combat: 75.1 },
  { id: 3 , name: 'Apocalypse',          power: 98.0, strength: 99.9, speed: 85.0, durability: 99.9, intelligence: 95.0, combat: 96.0 },
  { id: 4 , name: 'Beast',               power: 78.0, strength: 85.1, speed: 70.0, durability: 82.2, intelligence: 94.0, combat: 88.2 },
  { id: 5 , name: 'Black Panther',       power: 85.0, strength: 78.0, speed: 88.1, durability: 87.9, intelligence: 92.0, combat: 95.9 },
  { id: 6 , name: 'Black Widow',         power: 71.9, strength: 54.9, speed: 77.6, durability: 65.1, intelligence: 87.7, combat: 96.3 },
  { id: 7 , name: 'Blade',               power: 84.0, strength: 82.2, speed: 85.4, durability: 87.8, intelligence: 78.0, combat: 97.9 },
  { id: 8 , name: 'Captain America',     power: 82.1, strength: 82.3, speed: 75.1, durability: 88.3, intelligence: 84.9, combat: 98.2 },
  { id: 9 , name: 'Captain Marvel',      power: 99.1, strength: 95.1, speed: 95.1, durability: 97.9, intelligence: 87.9, combat: 85.0 },
  { id: 10, name: 'Cyclops',             power: 88.2, strength: 72.0, speed: 78.2, durability: 77.9, intelligence: 84.8, combat: 89.6 },
  { id: 11, name: 'Daredevil',           power: 75.0, strength: 65.2, speed: 79.9, durability: 72.1, intelligence: 85.3, combat: 99.1 },
  { id: 12, name: 'Deadpool',            power: 86.9, strength: 85.0, speed: 81.8, durability: 95.2, intelligence: 75.1, combat: 94.2 },
  { id: 13, name: 'Doctor Octopus',      power: 87.9, strength: 75.2, speed: 65.1, durability: 85.2, intelligence: 96.1, combat: 90.4 },
  { id: 14, name: 'Drax',                power: 77.7, strength: 90.3, speed: 54.9, durability: 87.6, intelligence: 54.9, combat: 77.9 },
  { id: 15, name: 'Ego',                 power: 99.9, strength: 99.7, speed: 80.0, durability: 99.8, intelligence: 99.1, combat: 90.0 },
  { id: 16, name: 'Electro',             power: 88.3, strength: 64.9, speed: 88.3, durability: 82.3, intelligence: 75.2, combat: 78.0 },
  { id: 17, name: 'Falcon',              power: 75.1, strength: 65.3, speed: 81.7, durability: 71.9, intelligence: 82.3, combat: 85.1 },
  { id: 18, name: 'Gamora',              power: 82.0, strength: 81.8, speed: 88.2, durability: 85.1, intelligence: 78.1, combat: 99.0 },
  { id: 19, name: 'Ghost Rider',         power: 98.9, strength: 95.2, speed: 89.9, durability: 99.6, intelligence: 70.0, combat: 95.1 },
  { id: 20, name: 'Green Goblin',        power: 88.1, strength: 81.9, speed: 84.7, durability: 82.0, intelligence: 92.1, combat: 90.3 },
  { id: 21, name: 'Groot',               power: 85.1, strength: 95.4, speed: 55.1, durability: 95.3, intelligence: 55.1, combat: 74.9 },
  { id: 22, name: 'Hawkeye',             power: 70.0, strength: 54.8, speed: 71.9, durability: 65.2, intelligence: 81.7, combat: 98.4 },
  { id: 23, name: 'Hela',                power: 97.9, strength: 95.0, speed: 92.0, durability: 98.1, intelligence: 88.1, combat: 98.0 },
  { id: 24, name: 'High Evolutionary',   power: 95.1, strength: 65.1, speed: 70.1, durability: 80.0, intelligence: 99.6, combat: 75.0 },
  { id: 25, name: 'Hulk',                power: 96.9, strength: 99.5, speed: 72.0, durability: 99.4, intelligence: 65.0, combat: 89.8 },
  { id: 26, name: 'Iron Man',            power: 95.0, strength: 82.0, speed: 88.0, durability: 92.0, intelligence: 100.0, combat: 94.0 },
  { id: 27, name: 'Juggernaut',          power: 94.1, strength: 99.4, speed: 55.0, durability: 99.3, intelligence: 45.0, combat: 92.2 },
  { id: 28, name: 'Kang',                power: 97.1, strength: 75.0, speed: 85.2, durability: 90.0, intelligence: 99.5, combat: 94.9 },
  { id: 29, name: 'Killmonger',          power: 78.1, strength: 77.9, speed: 80.1, durability: 78.0, intelligence: 85.2, combat: 97.1 },
  { id: 30, name: 'Doctor Doom',         power: 99.0, strength: 88.0, speed: 82.0, durability: 96.0, intelligence: 99.8, combat: 97.0 },
  { id: 31, name: 'Lizard',              power: 82.2, strength: 89.8, speed: 65.2, durability: 88.4, intelligence: 65.1, combat: 82.0 },
  { id: 32, name: 'Loki',                power: 94.0, strength: 74.9, speed: 85.3, durability: 88.1, intelligence: 96.0, combat: 92.1 },
  { id: 33, name: 'Magneto',             power: 97.8, strength: 75.1, speed: 81.9, durability: 92.1, intelligence: 95.2, combat: 89.9 },
  { id: 34, name: 'Malekith',            power: 92.1, strength: 90.2, speed: 78.0, durability: 94.9, intelligence: 85.1, combat: 90.2 },
  { id: 35, name: 'Mantis',              power: 74.9, strength: 45.1, speed: 65.3, durability: 60.0, intelligence: 77.8, combat: 70.0 },
  { id: 36, name: 'Moon Knight',         power: 77.9, strength: 74.8, speed: 77.8, durability: 81.8, intelligence: 78.2, combat: 95.8 },
  { id: 37, name: 'Mysterio',            power: 81.7, strength: 55.2, speed: 69.9, durability: 64.9, intelligence: 95.3, combat: 84.9 },
  { id: 38, name: 'Mystique',            power: 80.1, strength: 70.1, speed: 87.8, durability: 78.1, intelligence: 82.2, combat: 98.3 },
  { id: 39, name: 'Namor',               power: 93.0, strength: 94.9, speed: 90.1, durability: 95.0, intelligence: 85.0, combat: 95.0 },
  { id: 40, name: 'Professor X',         power: 96.1, strength: 30.0, speed: 40.0, durability: 55.0, intelligence: 99.4, combat: 87.7 },
  { id: 41, name: 'Punisher',            power: 72.0, strength: 69.9, speed: 72.1, durability: 75.0, intelligence: 84.7, combat: 97.7 },
  { id: 42, name: 'Quicksilver',         power: 87.8, strength: 65.0, speed: 100.0, durability: 72.0, intelligence: 74.9, combat: 90.5 },
  { id: 43, name: 'Rocket Raccoon',      power: 82.3, strength: 45.0, speed: 78.4, durability: 65.0, intelligence: 98.0, combat: 90.6 },
  { id: 44, name: 'Red Skull',           power: 72.1, strength: 69.8, speed: 64.8, durability: 75.1, intelligence: 88.3, combat: 91.8 },
  { id: 45, name: 'Ronan the Accuser',   power: 90.1, strength: 95.3, speed: 65.0, durability: 94.8, intelligence: 77.9, combat: 89.7 },
  { id: 46, name: 'Sandman',             power: 89.9, strength: 94.7, speed: 50.0, durability: 98.3, intelligence: 55.0, combat: 78.1 },
  { id: 47, name: 'Scarlet Witch',       power: 99.7, strength: 55.0, speed: 84.6, durability: 87.7, intelligence: 94.8, combat: 87.9 },
  { id: 48, name: 'Sentry',              power: 100.0, strength: 100.0, speed: 95.0, durability: 100.0, intelligence: 90.0, combat: 92.0 },
  { id: 49, name: 'Shang-Chi',           power: 81.9, strength: 78.1, speed: 85.5, durability: 82.1, intelligence: 82.1, combat: 99.9 },
  { id: 50, name: 'Spider-Man (Tom)',    power: 88.0, strength: 82.1, speed: 94.9, durability: 88.0, intelligence: 90.1, combat: 94.1 },
  { id: 51, name: 'Star-Lord',           power: 77.8, strength: 64.8, speed: 77.7, durability: 70.0, intelligence: 85.4, combat: 89.5 },
  { id: 52, name: 'Storm',               power: 96.0, strength: 70.0, speed: 87.9, durability: 88.2, intelligence: 89.9, combat: 91.9 },
  { id: 53, name: 'Doctor Strange',      power: 98.3, strength: 50.0, speed: 77.9, durability: 81.9, intelligence: 99.3, combat: 96.2 },
  { id: 54, name: 'Thanos',              power: 99.8, strength: 99.6, speed: 75.0, durability: 99.7, intelligence: 95.1, combat: 98.1 },
  { id: 55, name: 'Thor',                power: 98.1, strength: 99.8, speed: 90.0, durability: 98.0, intelligence: 88.0, combat: 96.1 },
  { id: 56, name: 'Ultron',              power: 97.0, strength: 90.0, speed: 85.1, durability: 98.2, intelligence: 99.2, combat: 90.1 },
  { id: 57, name: 'Venom',               power: 92.0, strength: 94.8, speed: 84.8, durability: 95.1, intelligence: 80.0, combat: 88.1 },
  { id: 58, name: 'Vision',              power: 98.2, strength: 90.1, speed: 84.9, durability: 97.8, intelligence: 94.9, combat: 88.0 },
  { id: 59, name: 'Vulture',             power: 78.2, strength: 72.1, speed: 82.3, durability: 78.2, intelligence: 81.8, combat: 87.8 },
  { id: 60, name: 'Wasp',                power: 78.3, strength: 55.1, speed: 82.4, durability: 72.2, intelligence: 84.6, combat: 88.4 },
  { id: 61, name: 'Winter Soldier',      power: 80.0, strength: 81.7, speed: 78.1, durability: 84.9, intelligence: 81.9, combat: 97.8 },
  { id: 62, name: 'Wolverine',           power: 90.0, strength: 89.9, speed: 82.1, durability: 99.5, intelligence: 75.0, combat: 100.0 },
  { id: 63, name: 'Spider-Man (Tobey)',  power: 87.1, strength: 88.1, speed: 82.2, durability: 91.9, intelligence: 82.0, combat: 93.9 },
  { id: 64, name: 'Spider-Man (Andrew)', power: 87.0, strength: 80.0, speed: 98.0, durability: 85.0, intelligence: 88.2, combat: 93.0 },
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
