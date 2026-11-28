// Gobble Run — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Metres the turkey must cover to escape the farm for good. */
export const GOAL_DISTANCE = 1400;

/** One metre of escape is this many scrolled pixels. */
export const PIXELS_PER_METRE = 50;

export const TURKEY = {
  baseX: 260,
  minX: 120,
  maxX: 560,
  width: 64,
  height: 64,
  duckHeight: 38,
  moveSpeed: 280,
  jumpVelocity: -1050,
  gravity: 2200,
  /** Extra scroll speed while holding Right (the farmer falls back faster). */
  burstBonus: 130,
};

export const FARMER = {
  /** Gap in pixels behind the turkey when a run starts. */
  startGap: 130,
  /** Pixels the farmer gains on a stumble. */
  stumbleGain: 55,
  /** Pixels the farmer loses per second of clean running. */
  cleanFallBack: 6,
  /** Pixels the farmer gains per second while the turkey wades a puddle. */
  puddleGain: 10,
  /** Pixels the farmer loses when the turkey hides in a haystack. */
  hideLoss: 45,
  /** Caught when the gap closes to this many pixels. */
  catchGap: 8,
};

export const LIVES = 3;

/** Stages of the escape: the farmyard, the barn, then the kitchen. */
export const STAGES = [
  { name: 'The Farmyard', from: 0, speed: 300, interval: 1.25, knife: false, oven: false },
  { name: 'The Barn', from: 450, speed: 360, interval: 1.1, knife: true, oven: false },
  { name: 'The Kitchen', from: 950, speed: 430, interval: 0.95, knife: true, oven: true },
];

/** Obstacle shapes the spawner can pick (per stage flags above). */
export const OBSTACLES = {
  fence: { width: 34, height: 66, kind: 'fence' },
  haybale: { width: 58, height: 62, kind: 'haybale' },
  oven: { width: 84, height: 96, kind: 'oven' },
  puddle: { width: 90, height: 12, kind: 'puddle' },
  haystack: { width: 96, height: 84, kind: 'haystack' },
  knife: { width: 26, height: 44, kind: 'knife' },
};

export const PICKUPS = {
  corn: { size: 26, points: 10, kind: 'corn' },
  pie: { size: 30, points: 25, kind: 'pie' },
  feather: { size: 26, points: 50, kind: 'feather' },
};

/** Seconds of invulnerability after a stumble. */
export const INVULNERABLE_SECONDS = 1.5;

/** How long a fallen knife stays stuck in the ground as a low obstacle. */
export const KNIFE_STUCK_SECONDS = 1.4;

/** How long hiding in a haystack lasts, in seconds. */
export const HIDE_SECONDS = 1.6;

export const PALETTE = {
  skyTop: '#f7b267',
  skyMid: '#e07856',
  skyLow: '#7d4e57',
  sun: '#ffd166',
  cloud: '#ffe8c2',
  hillFar: '#8a9a5b',
  hillNear: '#6b7c4f',
  ground: '#8b5a2b',
  groundDark: '#6e4520',
  barn: '#a63d2f',
  barnRoof: '#7c2d22',
  fenceWood: '#a9805a',
  hay: '#e0b64f',
  hayDark: '#b98f2e',
  turkey: '#8a5230',
  turkeyDark: '#6e3f22',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#c1440e'],
  head: '#f3e3c8',
  beak: '#e8a33c',
  wattle: '#e5534b',
  leg: '#e8a33c',
  farmerShirt: '#d94f30',
  farmerOveralls: '#3b5b8c',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9a441',
  oven: '#4a4a55',
  ovenFire: '#ff7b24',
  knifeBlade: '#d7dde6',
  knifeHandle: '#5b3a1e',
  corn: '#f2c94c',
  pie: '#c97b2d',
  feather: '#ffd700',
  panel: '#2b1d12',
  text: '#fff3e0',
  muted: '#e8c9a0',
  danger: '#e5534b',
  good: '#7ec850',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-run.best';
