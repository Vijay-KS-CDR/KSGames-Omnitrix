export interface AlienCard {
  id: number;
  name: string;
  power: number;
  speed: number;
  brain: number;
  transformTime: number; // seconds — lower wins
  rank: number;          // 1..40 — lower wins
  primaryColor: string;
  secondaryColor: string;
  image: string;
}

export const ALIEN_CARDS: AlienCard[] = [
  { id: 1,  name: 'Heatblast',     power: 75,  speed: 45,  brain: 30,  transformTime: 2.4, rank: 7,  primaryColor: '#f97316', secondaryColor: '#fde047', image: '/cards/heat_blast.png' },
  { id: 2,  name: 'Wildmutt',      power: 65,  speed: 70,  brain: 15,  transformTime: 2.1, rank: 19, primaryColor: '#ea580c', secondaryColor: '#fdba74', image: '/cards/wild mutt.png' },
  { id: 3,  name: 'Diamondhead',   power: 80,  speed: 30,  brain: 40,  transformTime: 2.8, rank: 5,  primaryColor: '#06b6d4', secondaryColor: '#a5f3fc', image: '/cards/Diamondhead.png' },
  { id: 4,  name: 'XLR8',          power: 20,  speed: 100, brain: 30,  transformTime: 1.1, rank: 8,  primaryColor: '#2563eb', secondaryColor: '#67e8f9', image: '/cards/xlr8.png' },
  { id: 5,  name: 'Grey Matter',   power: 5,   speed: 45,  brain: 100, transformTime: 1.3, rank: 14, primaryColor: '#64748b', secondaryColor: '#a3e635', image: '/cards/grey matter.png' },
  { id: 6,  name: 'Four Arms',     power: 95,  speed: 35,  brain: 20,  transformTime: 3.4, rank: 4,  primaryColor: '#dc2626', secondaryColor: '#fca5a5', image: '/cards/four arms.png' },
  { id: 7,  name: 'Stinkfly',      power: 40,  speed: 80,  brain: 30,  transformTime: 2.3, rank: 24, primaryColor: '#65a30d', secondaryColor: '#bef264', image: '/cards/stink fly.png' },
  { id: 8,  name: 'Ripjaws',       power: 65,  speed: 60,  brain: 25,  transformTime: 2.7, rank: 26, primaryColor: '#0d9488', secondaryColor: '#99f6e4', image: '/cards/rip jaws.png' },
  { id: 9,  name: 'Upgrade',       power: 40,  speed: 35,  brain: 75,  transformTime: 1.8, rank: 12, primaryColor: '#16a34a', secondaryColor: '#4ade80', image: '/cards/upgrade.png' },
  { id: 10, name: 'Ghostfreak',    power: 45,  speed: 50,  brain: 55,  transformTime: 2.6, rank: 13, primaryColor: '#7c3aed', secondaryColor: '#ddd6fe', image: '/cards/ghost freak.png' },
  { id: 11, name: 'Cannonbolt',    power: 70,  speed: 65,  brain: 15,  transformTime: 2.5, rank: 11, primaryColor: '#eab308', secondaryColor: '#fef08a', image: '/cards/cannon bold.png' },
  { id: 12, name: 'Wildvine',      power: 50,  speed: 45,  brain: 55,  transformTime: 2.9, rank: 22, primaryColor: '#15803d', secondaryColor: '#86efac', image: '/cards/wild wine.png' },
  { id: 13, name: 'Blitzwolfer',   power: 70,  speed: 55,  brain: 25,  transformTime: 2.6, rank: 20, primaryColor: '#4f46e5', secondaryColor: '#a5b4fc', image: '/cards/blidzer wolf.png' },
  { id: 14, name: 'Snare-oh',      power: 55,  speed: 40,  brain: 55,  transformTime: 3.1, rank: 28, primaryColor: '#ca8a04', secondaryColor: '#fde047', image: '/cards/snare oh.png' },
  { id: 15, name: 'Frankenstrike', power: 60,  speed: 20,  brain: 70,  transformTime: 3.5, rank: 21, primaryColor: '#1d4ed8', secondaryColor: '#93c5fd', image: '/cards/Frankenstrike i.png' },
  { id: 16, name: 'Upchuck',       power: 55,  speed: 35,  brain: 60,  transformTime: 1.9, rank: 25, primaryColor: '#4d7c0f', secondaryColor: '#d9f99d', image: '/cards/upchuck.png' },
  { id: 17, name: 'Ditto',         power: 25,  speed: 55,  brain: 70,  transformTime: 1.6, rank: 34, primaryColor: '#0284c7', secondaryColor: '#bae6fd', image: '/cards/ditto.png' },
  { id: 18, name: 'Way Big',       power: 100, speed: 25,  brain: 25,  transformTime: 5.5, rank: 1,  primaryColor: '#e11d48', secondaryColor: '#fda4af', image: '/cards/way big.png' },
  { id: 19, name: 'Eye Guy',       power: 50,  speed: 40,  brain: 60,  transformTime: 3.0, rank: 23, primaryColor: '#d97706', secondaryColor: '#86efac', image: '/cards/eye guy.png' },
  { id: 20, name: 'Swampfire',     power: 70,  speed: 40,  brain: 40,  transformTime: 2.7, rank: 6,  primaryColor: '#16a34a', secondaryColor: '#fb923c', image: '/cards/swamp fire.png' },
  { id: 21, name: 'Echo Echo',     power: 35,  speed: 50,  brain: 65,  transformTime: 1.5, rank: 16, primaryColor: '#e2e8f0', secondaryColor: '#38bdf8', image: '/cards/echo echo.png' },
  { id: 22, name: 'Humungousaur',  power: 90,  speed: 25,  brain: 35,  transformTime: 4.4, rank: 3,  primaryColor: '#b45309', secondaryColor: '#fcd34d', image: '/cards/Humangasaur .png' },
  { id: 23, name: 'Jetray',        power: 35,  speed: 95,  brain: 20,  transformTime: 1.4, rank: 15, primaryColor: '#ef4444', secondaryColor: '#fde047', image: '/cards/jetray.png' },
  { id: 24, name: 'Big Chill',     power: 45,  speed: 70,  brain: 35,  transformTime: 2.2, rank: 10, primaryColor: '#0ea5e9', secondaryColor: '#e0f2fe', image: '/cards/big chill.png' },
  { id: 25, name: 'Chromastone',   power: 75,  speed: 35,  brain: 40,  transformTime: 3.2, rank: 9,  primaryColor: '#9333ea', secondaryColor: '#f472b6', image: '/cards/Chromastone .png' },
  { id: 26, name: 'Brainstorm',    power: 30,  speed: 25,  brain: 95,  transformTime: 2.8, rank: 18, primaryColor: '#ea580c', secondaryColor: '#fef08a', image: '/cards/Brainstorm.png' },
  { id: 27, name: 'Spidermonkey',  power: 35,  speed: 75,  brain: 40,  transformTime: 1.7, rank: 27, primaryColor: '#3b82f6', secondaryColor: '#93c5fd', image: '/cards/spider monkey.png' },
  { id: 28, name: 'Goop',          power: 50,  speed: 30,  brain: 70,  transformTime: 2.0, rank: 29, primaryColor: '#84cc16', secondaryColor: '#ecfccb', image: '/cards/goob.png' },
  { id: 29, name: 'Lodestar',      power: 60,  speed: 30,  brain: 60,  transformTime: 3.3, rank: 30, primaryColor: '#ca8a04', secondaryColor: '#cbd5e1', image: '/cards/loadster.png' },
  { id: 30, name: 'Rath',          power: 85,  speed: 55,  brain: 10,  transformTime: 2.5, rank: 17, primaryColor: '#f97316', secondaryColor: '#fed7aa', image: '/cards/rath.png' },
  { id: 31, name: 'Nanomech',      power: 15,  speed: 80,  brain: 55,  transformTime: 1.0, rank: 36, primaryColor: '#475569', secondaryColor: '#4ade80', image: '/cards/nanomech.png' },
  { id: 32, name: 'AmpFibian',     power: 40,  speed: 60,  brain: 50,  transformTime: 2.1, rank: 31, primaryColor: '#0284c7', secondaryColor: '#7dd3fc', image: '/cards/AmpFebian .png' },
  { id: 33, name: 'Fasttrack',     power: 45,  speed: 90,  brain: 15,  transformTime: 1.2, rank: 33, primaryColor: '#0f172a', secondaryColor: '#22d3ee', image: '/cards/fasttrack.png' },
  { id: 34, name: 'Clockwork',     power: 20,  speed: 45,  brain: 85,  transformTime: 4.1, rank: 37, primaryColor: '#d97706', secondaryColor: '#bef264', image: '/cards/clockwork.png' },
  { id: 35, name: 'Feedback',      power: 65,  speed: 55,  brain: 30,  transformTime: 1.8, rank: 2,  primaryColor: '#0ea5e9', secondaryColor: '#fde047', image: '/cards/feedback.png' },
  { id: 36, name: 'Gravattack',    power: 85,  speed: 20,  brain: 45,  transformTime: 4.8, rank: 38, primaryColor: '#b45309', secondaryColor: '#f97316', image: '/cards/gravattack.png' },
  { id: 37, name: 'Shocksquatch',  power: 80,  speed: 45,  brain: 25,  transformTime: 3.6, rank: 32, primaryColor: '#eab308', secondaryColor: '#fef08a', image: '/cards/Shocksquatch .png' },
  { id: 38, name: 'Crashhopper',   power: 55,  speed: 80,  brain: 15,  transformTime: 1.9, rank: 35, primaryColor: '#65a30d', secondaryColor: '#bef264', image: '/cards/crashhopper.png' },
  { id: 39, name: 'Ball Weevil',   power: 35,  speed: 65,  brain: 50,  transformTime: 1.4, rank: 39, primaryColor: '#eab308', secondaryColor: '#84cc16', image: '/cards/Ball Weevil .png' },
  { id: 40, name: 'Pesky Dust',    power: 20,  speed: 75,  brain: 55,  transformTime: 1.5, rank: 40, primaryColor: '#a855f7', secondaryColor: '#f9a8d4', image: '/cards/Pesky dusk.png' },
];

export const ALIEN_MAP = new Map<number, AlienCard>(ALIEN_CARDS.map((c) => [c.id, c]));
