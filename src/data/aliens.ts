export interface AlienCard {
  id: number;
  name: string;
  power: number;
  speed: number;
  brain: number;
  transformTime: number; // seconds — lower wins
  rank: number;          // 1..53 — lower wins
  primaryColor: string;
  secondaryColor: string;
  image: string;
}

export const ALIEN_CARDS: AlienCard[] = [
  { id: 1,  name: 'Heatblast',              power: 72, speed: 50, brain: 40, transformTime: 2.3, rank: 24, primaryColor: '#f97316', secondaryColor: '#fde047', image: '/cards/heat_blast.png' },
  { id: 2,  name: 'Wildmutt',               power: 64, speed: 70, brain: 28, transformTime: 2.0, rank: 29, primaryColor: '#ea580c', secondaryColor: '#fdba74', image: '/cards/wild mutt.png' },
  { id: 3,  name: 'Diamondhead',            power: 76, speed: 38, brain: 48, transformTime: 2.7, rank: 19, primaryColor: '#06b6d4', secondaryColor: '#a5f3fc', image: '/cards/Diamondhead.png' },
  { id: 4,  name: 'XLR8',                   power: 34, speed: 88, brain: 40, transformTime: 1.2, rank: 14, primaryColor: '#2563eb', secondaryColor: '#67e8f9', image: '/cards/xlr8.png' },
  { id: 5,  name: 'Grey Matter',            power: 28, speed: 46, brain: 88, transformTime: 1.3, rank: 8,  primaryColor: '#64748b', secondaryColor: '#a3e635', image: '/cards/grey matter.png' },
  { id: 6,  name: 'Four Arms',              power: 83, speed: 42, brain: 35, transformTime: 3.2, rank: 36, primaryColor: '#dc2626', secondaryColor: '#fca5a5', image: '/cards/four arms.png' },
  { id: 7,  name: 'Stinkfly',               power: 46, speed: 76, brain: 40, transformTime: 2.1, rank: 22, primaryColor: '#65a30d', secondaryColor: '#bef264', image: '/cards/stink fly.png' },
  { id: 8,  name: 'Ripjaws',                power: 66, speed: 62, brain: 34, transformTime: 2.5, rank: 31, primaryColor: '#0d9488', secondaryColor: '#99f6e4', image: '/cards/rip jaws.png' },
  { id: 9,  name: 'Upgrade',                power: 44, speed: 44, brain: 76, transformTime: 1.8, rank: 11, primaryColor: '#16a34a', secondaryColor: '#4ade80', image: '/cards/upgrade.png' },
  { id: 10, name: 'Ghostfreak',             power: 52, speed: 56, brain: 56, transformTime: 2.4, rank: 21, primaryColor: '#7c3aed', secondaryColor: '#ddd6fe', image: '/cards/ghost freak.png' },
  { id: 11, name: 'Cannonbolt',             power: 70, speed: 64, brain: 28, transformTime: 2.4, rank: 26, primaryColor: '#eab308', secondaryColor: '#fef08a', image: '/cards/cannon bold.png' },
  { id: 12, name: 'Wildvine',               power: 54, speed: 48, brain: 60, transformTime: 2.6, rank: 25, primaryColor: '#15803d', secondaryColor: '#86efac', image: '/cards/wild wine.png' },
  { id: 13, name: 'Blitzwolfer',            power: 68, speed: 58, brain: 36, transformTime: 2.5, rank: 30, primaryColor: '#4f46e5', secondaryColor: '#a5b4fc', image: '/cards/blidzer wolf.png' },
  { id: 14, name: 'Snare-oh',               power: 56, speed: 44, brain: 60, transformTime: 2.8, rank: 27, primaryColor: '#ca8a04', secondaryColor: '#fde047', image: '/cards/snare oh.png' },
  { id: 15, name: 'Frankenstrike',          power: 62, speed: 34, brain: 66, transformTime: 3.0, rank: 28, primaryColor: '#1d4ed8', secondaryColor: '#93c5fd', image: '/cards/Frankenstrike i.png' },
  { id: 16, name: 'Upchuck',                power: 56, speed: 44, brain: 62, transformTime: 1.8, rank: 16, primaryColor: '#4d7c0f', secondaryColor: '#d9f99d', image: '/cards/upchuck.png' },
  { id: 17, name: 'Ditto',                  power: 38, speed: 58, brain: 66, transformTime: 1.5, rank: 10, primaryColor: '#0284c7', secondaryColor: '#bae6fd', image: '/cards/ditto.png' },
  { id: 18, name: 'Way Big',                power: 86, speed: 34, brain: 40, transformTime: 3.8, rank: 46, primaryColor: '#e11d48', secondaryColor: '#fda4af', image: '/cards/way big.png' },
  { id: 19, name: 'Eye Guy',                power: 54, speed: 46, brain: 62, transformTime: 2.7, rank: 23, primaryColor: '#d97706', secondaryColor: '#86efac', image: '/cards/eye guy.png' },
  { id: 20, name: 'Swampfire',              power: 70, speed: 46, brain: 46, transformTime: 2.6, rank: 20, primaryColor: '#16a34a', secondaryColor: '#fb923c', image: '/cards/swamp fire.png' },
  { id: 21, name: 'Echo Echo',              power: 42, speed: 54, brain: 66, transformTime: 1.5, rank: 9,  primaryColor: '#e2e8f0', secondaryColor: '#38bdf8', image: '/cards/echo echo.png' },
  { id: 22, name: 'Humungousaur',           power: 81, speed: 36, brain: 42, transformTime: 3.4, rank: 42, primaryColor: '#b45309', secondaryColor: '#fcd34d', image: '/cards/Humangasaur .png' },
  { id: 23, name: 'Jetray',                 power: 42, speed: 86, brain: 34, transformTime: 1.4, rank: 15, primaryColor: '#ef4444', secondaryColor: '#fde047', image: '/cards/jetray.png' },
  { id: 24, name: 'Big Chill',              power: 50, speed: 68, brain: 44, transformTime: 2.1, rank: 17, primaryColor: '#0ea5e9', secondaryColor: '#e0f2fe', image: '/cards/big chill.png' },
  { id: 25, name: 'Chromastone',            power: 74, speed: 42, brain: 46, transformTime: 2.9, rank: 33, primaryColor: '#9333ea', secondaryColor: '#f472b6', image: '/cards/Chromastone .png' },
  { id: 26, name: 'Brainstorm',             power: 38, speed: 36, brain: 86, transformTime: 2.5, rank: 12, primaryColor: '#ea580c', secondaryColor: '#fef08a', image: '/cards/Brainstorm.png' },
  { id: 27, name: 'Spidermonkey',           power: 44, speed: 74, brain: 44, transformTime: 1.7, rank: 13, primaryColor: '#3b82f6', secondaryColor: '#93c5fd', image: '/cards/spider monkey.png' },
  { id: 28, name: 'Goop',                   power: 52, speed: 40, brain: 70, transformTime: 1.9, rank: 18, primaryColor: '#84cc16', secondaryColor: '#ecfccb', image: '/cards/goob.png' },
  { id: 29, name: 'Lodestar',               power: 60, speed: 38, brain: 64, transformTime: 2.9, rank: 34, primaryColor: '#ca8a04', secondaryColor: '#cbd5e1', image: '/cards/loadster.png' },
  { id: 30, name: 'Rath',                   power: 78, speed: 56, brain: 28, transformTime: 2.4, rank: 37, primaryColor: '#f97316', secondaryColor: '#fed7aa', image: '/cards/rath.png' },
  { id: 31, name: 'Nanomech',               power: 32, speed: 78, brain: 54, transformTime: 1.2, rank: 4,  primaryColor: '#475569', secondaryColor: '#4ade80', image: '/cards/nanomech.png' },
  { id: 32, name: 'AmpFibian',              power: 48, speed: 62, brain: 52, transformTime: 2.0, rank: 7,  primaryColor: '#0284c7', secondaryColor: '#7dd3fc', image: '/cards/AmpFebian .png' },
  { id: 33, name: 'Fasttrack',              power: 48, speed: 84, brain: 30, transformTime: 1.3, rank: 6,  primaryColor: '#0f172a', secondaryColor: '#22d3ee', image: '/cards/fasttrack.png' },
  { id: 34, name: 'Clockwork',              power: 36, speed: 46, brain: 80, transformTime: 3.3, rank: 5,  primaryColor: '#d97706', secondaryColor: '#bef264', image: '/cards/clockwork.png' },
  { id: 35, name: 'Feedback',               power: 66, speed: 58, brain: 40, transformTime: 1.8, rank: 32, primaryColor: '#0ea5e9', secondaryColor: '#fde047', image: '/cards/feedback.png' },
  { id: 36, name: 'Gravattack',             power: 79, speed: 32, brain: 50, transformTime: 3.5, rank: 44, primaryColor: '#b45309', secondaryColor: '#f97316', image: '/cards/gravattack.png' },
  { id: 37, name: 'Shocksquatch',           power: 75, speed: 48, brain: 38, transformTime: 3.1, rank: 38, primaryColor: '#eab308', secondaryColor: '#fef08a', image: '/cards/Shocksquatch .png' },
  { id: 38, name: 'Crashhopper',            power: 58, speed: 76, brain: 28, transformTime: 1.8, rank: 3,  primaryColor: '#65a30d', secondaryColor: '#bef264', image: '/cards/crashhopper.png' },
  { id: 39, name: 'Ball Weevil',            power: 40, speed: 66, brain: 56, transformTime: 1.4, rank: 2,  primaryColor: '#eab308', secondaryColor: '#84cc16', image: '/cards/Ball Weevil .png' },
  { id: 40, name: 'Pesky Dust',             power: 34, speed: 72, brain: 58, transformTime: 1.5, rank: 1,  primaryColor: '#a855f7', secondaryColor: '#f9a8d4', image: '/cards/Pesky dusk.png' },
  { id: 41, name: 'Ultimate Humungousaur',  power: 85, speed: 34, brain: 42, transformTime: 3.6, rank: 49, primaryColor: '#15803d', secondaryColor: '#60a5fa', image: '/cards/ultimate_humungousaur.jpeg' },
  { id: 42, name: 'Ultimate Echo Echo',     power: 58, speed: 52, brain: 56, transformTime: 2.2, rank: 35, primaryColor: '#0284c7', secondaryColor: '#7dd3fc', image: '/cards/ultimate_echo_echo.jpeg' },
  { id: 43, name: 'Ultimate Wildmutt',      power: 72, speed: 66, brain: 28, transformTime: 2.5, rank: 40, primaryColor: '#9f1239', secondaryColor: '#fda4af', image: '/cards/ultimate_wildmutt.jpeg' },
  { id: 44, name: 'Ultimate Spidermonkey',  power: 64, speed: 62, brain: 38, transformTime: 2.3, rank: 39, primaryColor: '#4338ca', secondaryColor: '#a5b4fc', image: '/cards/ultimate_spidermonkey.jpeg' },
  { id: 45, name: 'Anodite Gwen',           power: 68, speed: 50, brain: 48, transformTime: 2.8, rank: 41, primaryColor: '#db2777', secondaryColor: '#f9a8d4', image: '/cards/anodite_gwen.jpeg' },
  { id: 46, name: 'Alien X',                power: 88, speed: 40, brain: 38, transformTime: 3.9, rank: 53, primaryColor: '#1e293b', secondaryColor: '#e2e8f0', image: '/cards/alien_x.jpeg' },
  { id: 47, name: 'Armodrillo',             power: 80, speed: 34, brain: 46, transformTime: 3.3, rank: 47, primaryColor: '#ca8a04', secondaryColor: '#fef08a', image: '/cards/armodrillo.jpeg' },
  { id: 48, name: 'Astrodactyl',            power: 52, speed: 78, brain: 34, transformTime: 1.7, rank: 43, primaryColor: '#ea580c', secondaryColor: '#4ade80', image: '/cards/astrodactyl.jpeg' },
  { id: 49, name: 'Atomix',                 power: 87, speed: 38, brain: 40, transformTime: 3.7, rank: 52, primaryColor: '#16a34a', secondaryColor: '#bef264', image: '/cards/atomix.jpeg' },
  { id: 50, name: 'Kickin Hawk',            power: 68, speed: 62, brain: 34, transformTime: 2.0, rank: 45, primaryColor: '#b45309', secondaryColor: '#4ade80', image: '/cards/kickin_hawk.jpeg' },
  { id: 51, name: 'Gax',                    power: 82, speed: 42, brain: 40, transformTime: 3.4, rank: 50, primaryColor: '#4d7c0f', secondaryColor: '#cbd5e1', image: '/cards/gax.jpeg' },
  { id: 52, name: 'Bullfrag',               power: 54, speed: 66, brain: 42, transformTime: 1.9, rank: 48, primaryColor: '#16a34a', secondaryColor: '#86efac', image: '/cards/bullfrag.jpeg' },
  { id: 53, name: 'Shocksquatch Prime',     power: 76, speed: 48, brain: 38, transformTime: 3.1, rank: 51, primaryColor: '#eab308', secondaryColor: '#fde047', image: '/cards/shocksquatch_prime.jpeg' },
];

export const ALIEN_MAP = new Map<number, AlienCard>(ALIEN_CARDS.map((c) => [c.id, c]));
