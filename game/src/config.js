// Pocket Pitch Cup - shared configuration: pitch geometry, match timing, team kits.
export const CANVAS_WIDTH = 1152;
export const CANVAS_HEIGHT = 720;

export const PITCH = {
  left: 96,
  top: 92,
  right: 1056,
  bottom: 628,
  get width() { return this.right - this.left; },
  get height() { return this.bottom - this.top; },
  get midX() { return (this.left + this.right) / 2; },
  get midY() { return (this.top + this.bottom) / 2; },
};

export const GOAL = { width: 10, mouth: 118, depth: 26 };
export const MATCH_SECONDS = 180;
export const GOAL_CELEBRATION_SECONDS = 2.8;

export const TEAMS = [
  {
    id: 'home',
    name: 'CRIMSON COMETS',
    short: 'CRI',
    shirt: '#e5323e',
    shorts: '#ffffff',
    socks: '#e5323e',
    skinTones: ['#f2c79b', '#c6885a', '#8a5a34', '#f7d7ae'],
    attackDir: 1,
  },
  {
    id: 'away',
    name: 'AZURE WAVES',
    short: 'AZU',
    shirt: '#2277dd',
    shorts: '#102a4c',
    socks: '#2277dd',
    skinTones: ['#f7d7ae', '#8a5a34', '#f2c79b', '#c6885a'],
    attackDir: -1,
  },
];

// Formation in pitch-relative coordinates (x: 0 own goal .. 1 opponent goal, y: 0..1 top..bottom)
export const FORMATION = [
  { role: 'GK', x: 0.045, y: 0.50 },
  { role: 'DF', x: 0.22, y: 0.24 },
  { role: 'DF', x: 0.22, y: 0.76 },
  { role: 'MF', x: 0.42, y: 0.38 },
  { role: 'MF', x: 0.42, y: 0.64 },
  { role: 'FW', x: 0.62, y: 0.30 },
  { role: 'FW', x: 0.62, y: 0.70 },
];

export const PLAYER_SPEED = 148;
export const SPRINT_SPEED = 218;
export const AI_SPEED = 138;
export const BALL_FRICTION = 0.86;
