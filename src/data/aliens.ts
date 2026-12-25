export interface AlienCard {
  id: number;
  name: string;
  power: number;
  speed: number;
  brain: number;
  transformTime: number; // seconds — lower wins
  rank: number;          // 1..60 — lower wins
  primaryColor: string;
  secondaryColor: string;
  image: string;
}

export const ALIEN_CARDS: AlienCard[] = [
  { id: 1,  name: 'Heatblast',              power: 82, speed: 70, brain: 65, transformTime: 2.0, rank: 41, primaryColor: '#f97316', secondaryColor: '#fde047', image: '/cards/heat_blast.png' },
  { id: 2,  name: 'Wildmutt',               power: 70, speed: 82, brain: 35, transformTime: 1.8, rank: 47, primaryColor: '#ea580c', secondaryColor: '#fdba74', image: '/cards/wild mutt.png' },
  { id: 3,  name: 'Diamondhead',            power: 88, speed: 65, brain: 70, transformTime: 2.3, rank: 12, primaryColor: '#06b6d4', secondaryColor: '#a5f3fc', image: '/cards/Diamondhead.png' },
  { id: 4,  name: 'XLR8',                   power: 55, speed: 100, brain: 65, transformTime: 1.5, rank: 24, primaryColor: '#2563eb', secondaryColor: '#67e8f9', image: '/cards/xlr8.png' },
  { id: 5,  name: 'Grey Matter',            power: 15, speed: 30, brain: 100, transformTime: 1.5, rank: 53,  primaryColor: '#64748b', secondaryColor: '#a3e635', image: '/cards/grey matter.png' },
  { id: 6,  name: 'Four Arms',              power: 95, speed: 60, brain: 55, transformTime: 2.0, rank: 16, primaryColor: '#dc2626', secondaryColor: '#fca5a5', image: '/cards/four arms.png' },
  { id: 7,  name: 'Stinkfly',               power: 55, speed: 82, brain: 65, transformTime: 2.0, rank: 45, primaryColor: '#65a30d', secondaryColor: '#bef264', image: '/cards/stink fly.png' },
  { id: 8,  name: 'Ripjaws',                power: 75, speed: 65, brain: 50, transformTime: 2.0, rank: 54, primaryColor: '#0d9488', secondaryColor: '#99f6e4', image: '/cards/rip jaws.png' },
  { id: 9,  name: 'Upgrade',                power: 65, speed: 55, brain: 95, transformTime: 2.5, rank: 27, primaryColor: '#16a34a', secondaryColor: '#4ade80', image: '/cards/upgrade.png' },
  { id: 10, name: 'Ghostfreak',             power: 75, speed: 75, brain: 80, transformTime: 3.0, rank: 22, primaryColor: '#7c3aed', secondaryColor: '#ddd6fe', image: '/cards/ghost freak.png' },
  { id: 11, name: 'Cannonbolt',             power: 85, speed: 75, brain: 55, transformTime: 2.0, rank: 29, primaryColor: '#eab308', secondaryColor: '#fef08a', image: '/cards/cannon bold.png' },
  { id: 12, name: 'Wildvine',               power: 70, speed: 65, brain: 75, transformTime: 2.2, rank: 35, primaryColor: '#15803d', secondaryColor: '#86efac', image: '/cards/wild wine.png' },
  { id: 13, name: 'Blitzwolfer',            power: 75, speed: 75, brain: 60, transformTime: 2.2, rank: 36, primaryColor: '#4f46e5', secondaryColor: '#a5b4fc', image: '/cards/blidzer wolf.png' },
  { id: 14, name: 'Snare-oh',               power: 65, speed: 55, brain: 65, transformTime: 2.3, rank: 46, primaryColor: '#ca8a04', secondaryColor: '#fde047', image: '/cards/snare oh.png' },
  { id: 15, name: 'Frankenstrike',          power: 85, speed: 55, brain: 80, transformTime: 2.8, rank: 17, primaryColor: '#1d4ed8', secondaryColor: '#93c5fd', image: '/cards/Frankenstrike i.png' },
  { id: 16, name: 'Upchuck',                power: 75, speed: 55, brain: 65, transformTime: 2.3, rank: 37, primaryColor: '#4d7c0f', secondaryColor: '#d9f99d', image: '/cards/upchuck.png' },
  { id: 17, name: 'Ditto',                  power: 55, speed: 75, brain: 70, transformTime: 2.0, rank: 48, primaryColor: '#0284c7', secondaryColor: '#bae6fd', image: '/cards/ditto.png' },
  { id: 18, name: 'Way Big',                power: 98, speed: 45, brain: 60, transformTime: 4.0, rank: 3, primaryColor: '#e11d48', secondaryColor: '#fda4af', image: '/cards/way big.png' },
  { id: 19, name: 'Eye Guy',                power: 75, speed: 65, brain: 75, transformTime: 2.5, rank: 31, primaryColor: '#d97706', secondaryColor: '#86efac', image: '/cards/eye guy.png' },
  { id: 20, name: 'Swampfire',              power: 88, speed: 65, brain: 75, transformTime: 2.5, rank: 9, primaryColor: '#16a34a', secondaryColor: '#fb923c', image: '/cards/swamp fire.png' },
  { id: 21, name: 'Echo Echo',              power: 75, speed: 65, brain: 75, transformTime: 2.3, rank: 49,  primaryColor: '#e2e8f0', secondaryColor: '#38bdf8', image: '/cards/echo echo.png' },
  { id: 22, name: 'Humungousaur',           power: 98, speed: 55, brain: 55, transformTime: 2.5, rank: 10, primaryColor: '#b45309', secondaryColor: '#fcd34d', image: '/cards/Humangasaur .png' },
  { id: 23, name: 'Jetray',                 power: 75, speed: 100, brain: 70, transformTime: 2.3, rank: 18, primaryColor: '#ef4444', secondaryColor: '#fde047', image: '/cards/jetray.png' },
  { id: 24, name: 'Big Chill',              power: 80, speed: 85, brain: 80, transformTime: 2.8, rank: 13, primaryColor: '#0ea5e9', secondaryColor: '#e0f2fe', image: '/cards/big chill.png' },
  { id: 25, name: 'Chromastone',            power: 90, speed: 65, brain: 80, transformTime: 2.8, rank: 8, primaryColor: '#9333ea', secondaryColor: '#f472b6', image: '/cards/Chromastone .png' },
  { id: 26, name: 'Brainstorm',             power: 65, speed: 50, brain: 100, transformTime: 3.0, rank: 21, primaryColor: '#ea580c', secondaryColor: '#fef08a', image: '/cards/Brainstorm.png' },
  { id: 27, name: 'Spidermonkey',           power: 65, speed: 88, brain: 70, transformTime: 2.0, rank: 30, primaryColor: '#3b82f6', secondaryColor: '#93c5fd', image: '/cards/spider monkey.png' },
  { id: 28, name: 'Goop',                   power: 75, speed: 60, brain: 75, transformTime: 2.8, rank: 44, primaryColor: '#84cc16', secondaryColor: '#ecfccb', image: '/cards/goob.png' },
  { id: 29, name: 'Lodestar',               power: 80, speed: 60, brain: 80, transformTime: 2.8, rank: 20, primaryColor: '#ca8a04', secondaryColor: '#cbd5e1', image: '/cards/loadster.png' },
  { id: 30, name: 'Rath',                   power: 90, speed: 75, brain: 45, transformTime: 2.0, rank: 26, primaryColor: '#f97316', secondaryColor: '#fed7aa', image: '/cards/rath.png' },
  { id: 31, name: 'Nanomech',               power: 45, speed: 90, brain: 85, transformTime: 2.8, rank: 50,  primaryColor: '#475569', secondaryColor: '#4ade80', image: '/cards/nanomech.png' },
  { id: 32, name: 'AmpFibian',              power: 80, speed: 85, brain: 85, transformTime: 2.8, rank: 19,  primaryColor: '#0284c7', secondaryColor: '#7dd3fc', image: '/cards/AmpFebian .png' },
  { id: 33, name: 'Fasttrack',              power: 65, speed: 90, brain: 60, transformTime: 1.5, rank: 39,  primaryColor: '#0f172a', secondaryColor: '#22d3ee', image: '/cards/fasttrack.png' },
  { id: 34, name: 'Clockwork',              power: 85, speed: 35, brain: 95, transformTime: 3.5, rank: 5,  primaryColor: '#d97706', secondaryColor: '#bef264', image: '/cards/clockwork.png' },
  { id: 35, name: 'Feedback',               power: 90, speed: 80, brain: 80, transformTime: 2.5, rank: 6, primaryColor: '#0ea5e9', secondaryColor: '#fde047', image: '/cards/feedback.png' },
  { id: 36, name: 'Gravattack',             power: 95, speed: 55, brain: 85, transformTime: 3.5, rank: 4, primaryColor: '#b45309', secondaryColor: '#f97316', image: '/cards/gravattack.png' },
  { id: 37, name: 'Shocksquatch',           power: 85, speed: 65, brain: 60, transformTime: 2.2, rank: 40, primaryColor: '#eab308', secondaryColor: '#fef08a', image: '/cards/Shocksquatch .png' },
  { id: 38, name: 'Crashhopper',            power: 75, speed: 90, brain: 55, transformTime: 1.8, rank: 38,  primaryColor: '#65a30d', secondaryColor: '#bef264', image: '/cards/crashhopper.png' },
  { id: 39, name: 'Ball Weevil',            power: 60, speed: 70, brain: 65, transformTime: 2.0, rank: 51,  primaryColor: '#eab308', secondaryColor: '#84cc16', image: '/cards/Ball Weevil .png' },
  { id: 40, name: 'Pesky Dust',             power: 45, speed: 65, brain: 85, transformTime: 2.5, rank: 52,  primaryColor: '#a855f7', secondaryColor: '#f9a8d4', image: '/cards/Pesky dusk.png' },
  { id: 41, name: 'Ultimate Humungousaur',  power: 100, speed: 60, brain: 60, transformTime: 4.0, rank: 7, primaryColor: '#15803d', secondaryColor: '#60a5fa', image: '/cards/ultimate_humungousaur.png' },
  { id: 42, name: 'Ultimate Echo Echo',     power: 90, speed: 70, brain: 85, transformTime: 4.0, rank: 11, primaryColor: '#0284c7', secondaryColor: '#7dd3fc', image: '/cards/ultimate_echo_echo.png' },
  { id: 43, name: 'Ultimate Wildmutt',      power: 85, speed: 90, brain: 45, transformTime: 4.0, rank: 25, primaryColor: '#9f1239', secondaryColor: '#fda4af', image: '/cards/ultimate_wildmutt.png' },
  { id: 44, name: 'Ultimate Spidermonkey',  power: 85, speed: 90, brain: 75, transformTime: 4.0, rank: 15, primaryColor: '#4338ca', secondaryColor: '#a5b4fc', image: '/cards/ultimate_spidermonkey.png' },
  { id: 45, name: 'Anodite Gwen',           power: 90, speed: 80, brain: 90, transformTime: 3.5, rank: 32, primaryColor: '#db2777', secondaryColor: '#f9a8d4', image: '/cards/anodite_gwen.png' },
  { id: 46, name: 'Alien X',                power: 100, speed: 95, brain: 100, transformTime: 5.0, rank: 1, primaryColor: '#1e293b', secondaryColor: '#e2e8f0', image: '/cards/alien_x.png' },
  { id: 47, name: 'Armodrillo',             power: 95, speed: 50, brain: 55, transformTime: 2.8, rank: 14, primaryColor: '#ca8a04', secondaryColor: '#fef08a', image: '/cards/armodrillo.png' },
  { id: 48, name: 'Astrodactyl',            power: 75, speed: 90, brain: 65, transformTime: 2.5, rank: 23, primaryColor: '#ea580c', secondaryColor: '#4ade80', image: '/cards/astrodactyl.png' },
  { id: 49, name: 'Atomix',                 power: 100, speed: 75, brain: 80, transformTime: 3.8, rank: 2, primaryColor: '#16a34a', secondaryColor: '#bef264', image: '/cards/atomix.png' },
  { id: 50, name: 'Kickin Hawk',            power: 75, speed: 85, brain: 60, transformTime: 1.8, rank: 34, primaryColor: '#b45309', secondaryColor: '#4ade80', image: '/cards/kickin_hawk.png' },
  { id: 51, name: 'Gax',                    power: 90, speed: 70, brain: 60, transformTime: 2.5, rank: 57, primaryColor: '#4d7c0f', secondaryColor: '#cbd5e1', image: '/cards/gax.png' },
  { id: 52, name: 'Bullfrag',               power: 75, speed: 75, brain: 65, transformTime: 2.0, rank: 33, primaryColor: '#16a34a', secondaryColor: '#86efac', image: '/cards/bullfrag.png' },
  { id: 53, name: 'Shocksquatch Prime',     power: 90, speed: 70, brain: 65, transformTime: 2.8, rank: 28, primaryColor: '#eab308', secondaryColor: '#fde047', image: '/cards/shocksquatch_prime.png' },
  { id: 54, name: 'Kevin Levin',            power: 90, speed: 60, brain: 75, transformTime: 2.5, rank: 58, primaryColor: '#334155', secondaryColor: '#94a3b8', image: '/cards/kevin_levin.png' },
  { id: 55, name: 'Rook Blonko',            power: 65, speed: 70, brain: 90, transformTime: 2.0, rank: 59, primaryColor: '#2563eb', secondaryColor: '#93c5fd', image: '/cards/rook_blonko.png' },
  { id: 56, name: 'Grandpa Max',            power: 45, speed: 50, brain: 90, transformTime: 2.0, rank: 60, primaryColor: '#dc2626', secondaryColor: '#fca5a5', image: '/cards/grandpa_max.png' },
  { id: 57, name: 'Bloxx',                  power: 75, speed: 65, brain: 70, transformTime: 2.5, rank: 43, primaryColor: '#2563eb', secondaryColor: '#facc15', image: '/cards/bloxx.png' },
  { id: 58, name: 'Buzzshock',              power: 60, speed: 90, brain: 75, transformTime: 2.0, rank: 55, primaryColor: '#16a34a', secondaryColor: '#bef264', image: '/cards/Buzzsockpng.png' },
  { id: 59, name: 'Arctiguana',             power: 75, speed: 65, brain: 65, transformTime: 2.0, rank: 42, primaryColor: '#0284c7', secondaryColor: '#7dd3fc', image: '/cards/arctiguana.png' },
  { id: 60, name: 'Spitter',                power: 65, speed: 50, brain: 50, transformTime: 2.0, rank: 56, primaryColor: '#65a30d', secondaryColor: '#d9f99d', image: '/cards/spitter.png' },
];

export const ALIEN_MAP = new Map<number, AlienCard>(ALIEN_CARDS.map((c) => [c.id, c]));
