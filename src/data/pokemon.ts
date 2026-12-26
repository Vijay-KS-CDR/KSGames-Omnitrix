export type PokemonStatKey =
  | 'hp'
  | 'attack'
  | 'defense'
  | 'spAttack'
  | 'spDefense'
  | 'speed'
  | 'rank';

export interface PokemonCard {
  id: number;
  name: string;
  dex: number;
  rank: number; // 1..19 — lower wins
  hp: number;
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  speed: number;
  total: number;
  primaryColor: string;
  secondaryColor: string;
  image: string;
}

export const POKEMON_CARDS: PokemonCard[] = [
  { id: 1,  name: 'Venusaur',  dex: 3,    rank: 13, hp: 80,  attack: 82,  defense: 83,  spAttack: 100, spDefense: 100, speed: 80,  total: 525, primaryColor: '#22c55e', secondaryColor: '#f472b6', image: '/pokcards/venusaur.png' },
  { id: 2,  name: 'Charizard', dex: 6,    rank: 11, hp: 78,  attack: 84,  defense: 78,  spAttack: 109, spDefense: 85,  speed: 100, total: 534, primaryColor: '#f97316', secondaryColor: '#fde047', image: '/pokcards/charizard.png' },
  { id: 3,  name: 'Blastoise', dex: 9,    rank: 12, hp: 79,  attack: 83,  defense: 100, spAttack: 85,  spDefense: 105, speed: 78,  total: 530, primaryColor: '#2563eb', secondaryColor: '#93c5fd', image: '/pokcards/blastoise.png' },
  { id: 4,  name: 'Pikachu',   dex: 25,   rank: 19, hp: 35,  attack: 55,  defense: 40,  spAttack: 50,  spDefense: 50,  speed: 90,  total: 320, primaryColor: '#facc15', secondaryColor: '#fef08a', image: '/pokcards/pikachu.png' },
  { id: 5,  name: 'Arcanine',  dex: 59,   rank: 8,  hp: 90,  attack: 110, defense: 80,  spAttack: 100, spDefense: 80,  speed: 95,  total: 555, primaryColor: '#ea580c', secondaryColor: '#fde68a', image: '/pokcards/arcanine.png' },
  { id: 6,  name: 'Alakazam',  dex: 65,   rank: 16, hp: 55,  attack: 50,  defense: 45,  spAttack: 135, spDefense: 95,  speed: 120, total: 500, primaryColor: '#eab308', secondaryColor: '#c084fc', image: '/pokcards/alakazam.png' },
  { id: 7,  name: 'Machamp',   dex: 68,   rank: 15, hp: 90,  attack: 130, defense: 80,  spAttack: 65,  spDefense: 85,  speed: 55,  total: 505, primaryColor: '#64748b', secondaryColor: '#cbd5e1', image: '/pokcards/machamp.png' },
  { id: 8,  name: 'Gengar',    dex: 94,   rank: 16, hp: 60,  attack: 65,  defense: 60,  spAttack: 130, spDefense: 75,  speed: 110, total: 500, primaryColor: '#7c3aed', secondaryColor: '#e879f9', image: '/pokcards/gengar.png' },
  { id: 9,  name: 'Gyarados',  dex: 130,  rank: 9,  hp: 95,  attack: 125, defense: 79,  spAttack: 60,  spDefense: 100, speed: 81,  total: 540, primaryColor: '#0284c7', secondaryColor: '#7dd3fc', image: '/pokcards/gyarados.png' },
  { id: 10, name: 'Lapras',    dex: 131,  rank: 10, hp: 130, attack: 85,  defense: 80,  spAttack: 85,  spDefense: 95,  speed: 60,  total: 535, primaryColor: '#0ea5e9', secondaryColor: '#bae6fd', image: '/pokcards/lapras.png' },
  { id: 11, name: 'Eevee',     dex: 133,  rank: 18, hp: 55,  attack: 55,  defense: 50,  spAttack: 45,  spDefense: 65,  speed: 55,  total: 325, primaryColor: '#b45309', secondaryColor: '#fde68a', image: '/pokcards/eevee.png' },
  { id: 12, name: 'Snorlax',   dex: 143,  rank: 9,  hp: 160, attack: 110, defense: 65,  spAttack: 65,  spDefense: 110, speed: 30,  total: 540, primaryColor: '#0f766e', secondaryColor: '#e2e8f0', image: '/pokcards/snorlax.png' },
  { id: 13, name: 'Articuno',  dex: 144,  rank: 7,  hp: 90,  attack: 85,  defense: 100, spAttack: 95,  spDefense: 125, speed: 85,  total: 580, primaryColor: '#38bdf8', secondaryColor: '#e0f2fe', image: '/pokcards/articuno.png' },
  { id: 14, name: 'Zapdos',    dex: 145,  rank: 7,  hp: 90,  attack: 90,  defense: 85,  spAttack: 125, spDefense: 90,  speed: 100, total: 580, primaryColor: '#eab308', secondaryColor: '#fef08a', image: '/pokcards/zapdos.png' },
  { id: 15, name: 'Moltres',   dex: 146,  rank: 7,  hp: 90,  attack: 100, defense: 90,  spAttack: 125, spDefense: 85,  speed: 90,  total: 580, primaryColor: '#f97316', secondaryColor: '#fca5a5', image: '/pokcards/moltres.png' },
  { id: 16, name: 'Dragonite', dex: 149,  rank: 6,  hp: 91,  attack: 134, defense: 95,  spAttack: 100, spDefense: 100, speed: 80,  total: 600, primaryColor: '#f59e0b', secondaryColor: '#5eead4', image: '/pokcards/dragonite.png' },
  { id: 17, name: 'Mewtwo',    dex: 150,  rank: 3,  hp: 106, attack: 110, defense: 90,  spAttack: 154, spDefense: 90,  speed: 130, total: 680, primaryColor: '#a855f7', secondaryColor: '#e9d5ff', image: '/pokcards/mewtwo.png' },
  { id: 18, name: 'Mew',       dex: 151,  rank: 6,  hp: 100, attack: 100, defense: 100, spAttack: 100, spDefense: 100, speed: 100, total: 600, primaryColor: '#f472b6', secondaryColor: '#fbcfe8', image: '/pokcards/mew.png' },
  { id: 19, name: 'Espeon',    dex: 196,  rank: 13, hp: 65,  attack: 65,  defense: 60,  spAttack: 130, spDefense: 95,  speed: 110, total: 525, primaryColor: '#c084fc', secondaryColor: '#f5d0fe', image: '/pokcards/espeon.png' },
  { id: 20, name: 'Umbreon',   dex: 197,  rank: 13, hp: 95,  attack: 65,  defense: 110, spAttack: 60,  spDefense: 130, speed: 65,  total: 525, primaryColor: '#334155', secondaryColor: '#facc15', image: '/pokcards/umbreon.png' },
  { id: 21, name: 'Scizor',    dex: 212,  rank: 16, hp: 70,  attack: 130, defense: 100, spAttack: 55,  spDefense: 80,  speed: 65,  total: 500, primaryColor: '#dc2626', secondaryColor: '#fca5a5', image: '/pokcards/scizor.png' },
  { id: 22, name: 'Raikou',    dex: 243,  rank: 7,  hp: 90,  attack: 85,  defense: 75,  spAttack: 115, spDefense: 100, speed: 115, total: 580, primaryColor: '#eab308', secondaryColor: '#a855f7', image: '/pokcards/raikou.png' },
  { id: 23, name: 'Entei',     dex: 244,  rank: 7,  hp: 115, attack: 115, defense: 85,  spAttack: 90,  spDefense: 75,  speed: 100, total: 580, primaryColor: '#b91c1c', secondaryColor: '#fdba74', image: '/pokcards/entei.png' },
  { id: 24, name: 'Suicune',   dex: 245,  rank: 7,  hp: 100, attack: 75,  defense: 115, spAttack: 90,  spDefense: 115, speed: 85,  total: 580, primaryColor: '#06b6d4', secondaryColor: '#c084fc', image: '/pokcards/suicune.png' },
  { id: 25, name: 'Tyranitar', dex: 248,  rank: 6,  hp: 100, attack: 134, defense: 110, spAttack: 95,  spDefense: 100, speed: 61,  total: 600, primaryColor: '#4d7c0f', secondaryColor: '#93c5fd', image: '/pokcards/tyranitar.png' },
  { id: 26, name: 'Lugia',     dex: 249,  rank: 3,  hp: 106, attack: 90,  defense: 130, spAttack: 90,  spDefense: 154, speed: 110, total: 680, primaryColor: '#3b82f6', secondaryColor: '#e2e8f0', image: '/pokcards/lugia.png' },
  { id: 27, name: 'Ho-Oh',     dex: 250,  rank: 3,  hp: 106, attack: 130, defense: 90,  spAttack: 110, spDefense: 154, speed: 90,  total: 680, primaryColor: '#ef4444', secondaryColor: '#fde047', image: '/pokcards/ho_oh.png' },
  { id: 28, name: 'Sceptile',  dex: 254,  rank: 12, hp: 70,  attack: 85,  defense: 65,  spAttack: 105, spDefense: 85,  speed: 120, total: 530, primaryColor: '#16a34a', secondaryColor: '#fde047', image: '/pokcards/sceptile.png' },
  { id: 29, name: 'Blaziken',  dex: 257,  rank: 12, hp: 80,  attack: 120, defense: 70,  spAttack: 110, spDefense: 70,  speed: 80,  total: 530, primaryColor: '#dc2626', secondaryColor: '#fbbf24', image: '/pokcards/blaziken.png' },
  { id: 30, name: 'Swampert',  dex: 260,  rank: 10, hp: 100, attack: 110, defense: 90,  spAttack: 85,  spDefense: 90,  speed: 60,  total: 535, primaryColor: '#0284c7', secondaryColor: '#fb923c', image: '/pokcards/swampert.png' },
  { id: 31, name: 'Gardevoir', dex: 282,  rank: 14, hp: 68,  attack: 65,  defense: 65,  spAttack: 125, spDefense: 115, speed: 80,  total: 518, primaryColor: '#10b981', secondaryColor: '#f9a8d4', image: '/pokcards/gardevoir.png' },
  { id: 32, name: 'Salamence', dex: 373,  rank: 6,  hp: 95,  attack: 135, defense: 80,  spAttack: 110, spDefense: 80,  speed: 100, total: 600, primaryColor: '#0284c7', secondaryColor: '#f87171', image: '/pokcards/salamence.png' },
  { id: 33, name: 'Metagross', dex: 376,  rank: 6,  hp: 80,  attack: 135, defense: 130, spAttack: 95,  spDefense: 90,  speed: 70,  total: 600, primaryColor: '#3b82f6', secondaryColor: '#cbd5e1', image: '/pokcards/metagross.png' },
  { id: 34, name: 'Latias',    dex: 380,  rank: 6,  hp: 80,  attack: 80,  defense: 90,  spAttack: 110, spDefense: 130, speed: 110, total: 600, primaryColor: '#ef4444', secondaryColor: '#fecdd3', image: '/pokcards/latias.png' },
  { id: 35, name: 'Latios',    dex: 381,  rank: 6,  hp: 80,  attack: 90,  defense: 80,  spAttack: 130, spDefense: 110, speed: 110, total: 600, primaryColor: '#2563eb', secondaryColor: '#bae6fd', image: '/pokcards/latios.png' },
  { id: 36, name: 'Kyogre',    dex: 382,  rank: 4,  hp: 100, attack: 100, defense: 90,  spAttack: 150, spDefense: 140, speed: 90,  total: 670, primaryColor: '#1d4ed8', secondaryColor: '#f43f5e', image: '/pokcards/kyogre.png' },
  { id: 37, name: 'Groudon',   dex: 383,  rank: 4,  hp: 100, attack: 150, defense: 140, spAttack: 100, spDefense: 90,  speed: 90,  total: 670, primaryColor: '#b91c1c', secondaryColor: '#facc15', image: '/pokcards/groudon.png' },
  { id: 38, name: 'Rayquaza',  dex: 384,  rank: 3,  hp: 105, attack: 150, defense: 90,  spAttack: 150, spDefense: 90,  speed: 95,  total: 680, primaryColor: '#16a34a', secondaryColor: '#facc15', image: '/pokcards/rayquaza.png' },
  { id: 39, name: 'Deoxys',    dex: 386,  rank: 6,  hp: 50,  attack: 150, defense: 50,  spAttack: 150, spDefense: 50,  speed: 150, total: 600, primaryColor: '#ea580c', secondaryColor: '#2dd4bf', image: '/pokcards/deoxys.png' },
  { id: 40, name: 'Infernape', dex: 392,  rank: 11, hp: 76,  attack: 104, defense: 71,  spAttack: 104, spDefense: 71,  speed: 108, total: 534, primaryColor: '#f97316', secondaryColor: '#fef08a', image: '/pokcards/infernape.png' },
  { id: 41, name: 'Garchomp',  dex: 445,  rank: 6,  hp: 108, attack: 130, defense: 95,  spAttack: 80,  spDefense: 85,  speed: 102, total: 600, primaryColor: '#1d4ed8', secondaryColor: '#f87171', image: '/pokcards/garchomp.png' },
  { id: 42, name: 'Lucario',   dex: 448,  rank: 13, hp: 70,  attack: 110, defense: 70,  spAttack: 115, spDefense: 70,  speed: 90,  total: 525, primaryColor: '#0284c7', secondaryColor: '#fde047', image: '/pokcards/lucario.png' },
  { id: 43, name: 'Dialga',    dex: 483,  rank: 3,  hp: 100, attack: 120, defense: 120, spAttack: 150, spDefense: 100, speed: 90,  total: 680, primaryColor: '#1d4ed8', secondaryColor: '#67e8f9', image: '/pokcards/dialga.png' },
  { id: 44, name: 'Palkia',    dex: 484,  rank: 3,  hp: 90,  attack: 120, defense: 100, spAttack: 150, spDefense: 120, speed: 100, total: 680, primaryColor: '#c026d3', secondaryColor: '#f9a8d4', image: '/pokcards/palkia.png' },
  { id: 45, name: 'Giratina',  dex: 487,  rank: 3,  hp: 150, attack: 100, defense: 120, spAttack: 100, spDefense: 120, speed: 90,  total: 680, primaryColor: '#475569', secondaryColor: '#fbbf24', image: '/pokcards/giratina.png' },
  { id: 46, name: 'Darkrai',   dex: 491,  rank: 6,  hp: 70,  attack: 90,  defense: 90,  spAttack: 135, spDefense: 90,  speed: 125, total: 600, primaryColor: '#1e293b', secondaryColor: '#ef4444', image: '/pokcards/darkrai.png' },
  { id: 47, name: 'Arceus',    dex: 493,  rank: 1,  hp: 120, attack: 120, defense: 120, spAttack: 120, spDefense: 120, speed: 120, total: 720, primaryColor: '#facc15', secondaryColor: '#fef9c3', image: '/pokcards/arceus.png' },
  { id: 48, name: 'Reshiram',  dex: 643,  rank: 3,  hp: 100, attack: 120, defense: 100, spAttack: 150, spDefense: 120, speed: 90,  total: 680, primaryColor: '#e2e8f0', secondaryColor: '#fb923c', image: '/pokcards/reshiram.png' },
  { id: 49, name: 'Zekrom',    dex: 644,  rank: 3,  hp: 100, attack: 150, defense: 120, spAttack: 120, spDefense: 100, speed: 90,  total: 680, primaryColor: '#334155', secondaryColor: '#38bdf8', image: '/pokcards/zekrom.png' },
  { id: 50, name: 'Greninja',  dex: 658,  rank: 12, hp: 72,  attack: 95,  defense: 67,  spAttack: 103, spDefense: 71,  speed: 122, total: 530, primaryColor: '#1d4ed8', secondaryColor: '#f472b6', image: '/pokcards/greninja.png' },
  { id: 51, name: 'Sylveon',   dex: 700,  rank: 13, hp: 95,  attack: 65,  defense: 65,  spAttack: 110, spDefense: 130, speed: 60,  total: 525, primaryColor: '#f472b6', secondaryColor: '#bae6fd', image: '/pokcards/sylveon.png' },
  { id: 52, name: 'Xerneas',   dex: 716,  rank: 3,  hp: 126, attack: 131, defense: 95,  spAttack: 131, spDefense: 98,  speed: 99,  total: 680, primaryColor: '#0284c7', secondaryColor: '#f472b6', image: '/pokcards/xerneas.png' },
  { id: 53, name: 'Yveltal',   dex: 717,  rank: 3,  hp: 126, attack: 131, defense: 95,  spAttack: 131, spDefense: 98,  speed: 99,  total: 680, primaryColor: '#dc2626', secondaryColor: '#64748b', image: '/pokcards/yveltal.png' },
  { id: 54, name: 'Mimikyu',   dex: 778,  rank: 17, hp: 55,  attack: 90,  defense: 80,  spAttack: 50,  spDefense: 105, speed: 96,  total: 476, primaryColor: '#ca8a04', secondaryColor: '#c084fc', image: '/pokcards/mimikyu.png' },
  { id: 55, name: 'Solgaleo',  dex: 791,  rank: 3,  hp: 137, attack: 137, defense: 107, spAttack: 113, spDefense: 89,  speed: 97,  total: 680, primaryColor: '#f59e0b', secondaryColor: '#e2e8f0', image: '/pokcards/solgaleo.png' },
  { id: 56, name: 'Lunala',    dex: 792,  rank: 3,  hp: 137, attack: 113, defense: 89,  spAttack: 137, spDefense: 107, speed: 97,  total: 680, primaryColor: '#4f46e5', secondaryColor: '#facc15', image: '/pokcards/lunala.png' },
  { id: 57, name: 'Zacian',    dex: 888,  rank: 5,  hp: 92,  attack: 120, defense: 115, spAttack: 80,  spDefense: 115, speed: 138, total: 660, primaryColor: '#0ea5e9', secondaryColor: '#f472b6', image: '/pokcards/zacian.png' },
  { id: 58, name: 'Eternatus', dex: 890,  rank: 2,  hp: 140, attack: 85,  defense: 95,  spAttack: 145, spDefense: 95,  speed: 130, total: 690, primaryColor: '#7c3aed', secondaryColor: '#f43f5e', image: '/pokcards/eternatus.png' },
  { id: 59, name: 'Koraidon',  dex: 1007, rank: 4,  hp: 100, attack: 135, defense: 115, spAttack: 85,  spDefense: 100, speed: 135, total: 670, primaryColor: '#ef4444', secondaryColor: '#38bdf8', image: '/pokcards/koraidon.png' },
  { id: 60, name: 'Miraidon',  dex: 1008, rank: 4,  hp: 100, attack: 85,  defense: 100, spAttack: 135, spDefense: 115, speed: 135, total: 670, primaryColor: '#6366f1', secondaryColor: '#22d3ee', image: '/pokcards/miraidon.png' },
];

export const POKEMON_MAP = new Map<number, PokemonCard>(POKEMON_CARDS.map((c) => [c.id, c]));
