// data.js — pure content data: teams, squads, ad boards, commentary lines.
// No logic here. All names are fictional and original to this game.
//
// Orientation (fixed once, used everywhere): Muddy Boots (team 0) attack
// the LEFT goal (x = 90) and defend the RIGHT goal (x = 1190); Golden
// Eagles (team 1) attack RIGHT and defend LEFT. Home positions (hx/hy)
// are measured from each team's OWN goal, so every player starts in the
// team's own half. See 03-catatan-perbaikan.md (C1) for the correction.
export const TEAMS = [
  {
    id: 0, name: 'Muddy Boots FC', short: 'MUD',
    color: '#ff7a1a', trim: '#ffffff', shorts: '#f5f5f0',
    attackX: 90, // Muddy Boots always attack the LEFT goal (x = 90)
    blurb: 'The village underdogs. Farmers, fishermen, one schoolteacher. Never won anything. Ever.',
  },
  {
    id: 1, name: 'Golden Eagles FC', short: 'GLD',
    color: '#1e2a5a', trim: '#f5c542', shorts: '#f5c542',
    attackX: 1190, // Golden Eagles always attack the RIGHT goal (x = 1190)
    blurb: 'Defending champions. Unbeaten in 7 years. City academy graduates.',
  },
];

// Stat bars, 0-5, read off the roster poster (reference/karakter-roster-poster.png).
// They feed gameplay: SPEED -> move speed, POWER -> shot speed,
// GRIT -> tackle chance + stamina, MUD -> slowdown on mud patches.
export const STAT_LABELS = ['SPEED', 'POWER', 'GRIT', 'MUD RESISTANCE'];

// Squads: 5 players per team — 1 keeper + 4 outfield (1-2-1 formation).
// hx/hy are kickoff home positions on the 1280x720 pitch, measured from
// the team's OWN goal (see the note above). `look` drives the procedural
// chibi rendering (characters.js): skin/hair/style/jersey/shorts/trim and
// one signature accessory per player.
export const SQUADS = [
  [
    { role: 'GK', name: 'Bang Jago', num: 1, hx: 1165, hy: 360,
      stats: { speed: 2, power: 4, grit: 4, mud: 3 },
      look: { skin: '#b97a4e', hair: '#1c1c1c', style: 'headband', jersey: '#f5c542', shorts: '#3a3f4a', trim: '#3a3f4a', size: 1.15, accessory: 'headband' } },
    { role: 'DF', name: 'Cak Rofiq', nick: 'The Wall', num: 4, hx: 950, hy: 360,
      stats: { speed: 2, power: 4, grit: 5, mud: 4 },
      look: { skin: '#a06a42', hair: '#1c1c1c', style: 'short', jersey: '#2f9e44', shorts: '#247a34', trim: '#ffffff', size: 1.15, accessory: 'towel' } },
    { role: 'MF', name: 'Aceng', nick: 'The Flash', num: 7, hx: 800, hy: 250,
      stats: { speed: 5, power: 2, grit: 2, mud: 3 },
      look: { skin: '#c98d5f', hair: '#1c1c1c', style: 'short', jersey: '#f5f0e0', shorts: '#2a4a8a', trim: '#8a5a2a', size: 1, accessory: 'batik' } },
    { role: 'MF', name: 'Cecep', nick: 'The Trickster', num: 8, hx: 800, hy: 470,
      stats: { speed: 4, power: 2, grit: 3, mud: 3 },
      look: { skin: '#d9a06a', hair: '#2a1a0e', style: 'curly', jersey: '#5aa9e6', shorts: '#2a2a3a', trim: '#ffffff', size: 1, accessory: 'curly' } },
    { role: 'FW', name: 'Udin', nick: 'The Engine', num: 9, hx: 680, hy: 360, captain: true,
      stats: { speed: 4, power: 3, grit: 4, mud: 4 },
      look: { skin: '#c98d5f', hair: '#1c1c1c', style: 'spiky', jersey: '#d43a2a', shorts: '#333a45', trim: '#ffffff', size: 1, accessory: 'spiky' } },
  ],
  [
    { role: 'GK', name: 'Fajar', num: 1, hx: 115, hy: 360,
      stats: { speed: 2, power: 4, grit: 4, mud: 3 },
      look: { skin: '#c98d5f', hair: '#1c1c1c', style: 'short', jersey: '#1e2a5a', shorts: '#1e2a5a', trim: '#f5c542', size: 1.15, accessory: 'gloves' } },
    { role: 'DF', name: 'Bagas', num: 3, hx: 330, hy: 360,
      stats: { speed: 3, power: 4, grit: 4, mud: 3 },
      look: { skin: '#b97a4e', hair: '#1c1c1c', style: 'short', jersey: '#1e2a5a', shorts: '#1e2a5a', trim: '#f5c542', size: 1.1, accessory: null } },
    { role: 'MF', name: 'Dimas', num: 6, hx: 480, hy: 250,
      stats: { speed: 4, power: 3, grit: 3, mud: 3 },
      look: { skin: '#c98d5f', hair: '#1c1c1c', style: 'short', jersey: '#1e2a5a', shorts: '#1e2a5a', trim: '#f5c542', size: 1, accessory: null } },
    { role: 'MF', name: 'Eko', num: 11, hx: 480, hy: 470,
      stats: { speed: 5, power: 3, grit: 3, mud: 3 },
      look: { skin: '#a06a42', hair: '#1c1c1c', style: 'spiky', jersey: '#1e2a5a', shorts: '#1e2a5a', trim: '#f5c542', size: 1, accessory: 'spiky' } },
    { role: 'FW', name: 'Rian', num: 10, hx: 600, hy: 360, star: true,
      stats: { speed: 4, power: 5, grit: 3, mud: 3 },
      look: { skin: '#d9a06a', hair: '#1c1c1c', style: 'headband', jersey: '#1e2a5a', shorts: '#1e2a5a', trim: '#f5c542', size: 1, accessory: 'headband' } },
  ],
];

// Pak RT — the Muddy Boots coach. NOT a player: he stands on the sideline
// (drawn by pitch.js) and appears on the title roster. Never on the pitch.
export const COACH = {
  name: 'Pak RT', nick: 'The Captain', role: 'Coach', num: 0,
  stats: { speed: 2, power: 3, grit: 5, mud: 5 },
  look: { skin: '#c98d5f', hair: '#8a8a8a', style: 'cap', jersey: '#f5c542', shorts: '#6a5a3a', trim: '#3a3f4a', size: 1.2, accessory: 'cap' },
};

export const ADS = [
  'KOPI KAMPUNG', 'MUDDY BOOTS FC', 'KAMPUNG CUP 2026',
  'TOKO BOLA PAK RT', 'SATE AYAM BU TINI', 'BENGKEL LAS JAYA',
];

export const COMMENTARY = {
  kickoff: 'KICK-OFF! The Kampung Cup final is underway!',
  goal: [
    'GOAL! {scorer} {minute} — {team} lead {score}!',
    'GOAL! {scorer} finds the net! {score}!',
    'GOAL! The village erupts! {scorer} {minute}!',
  ],
  save: [
    'What a save! The keeper flies across the goal!',
    'Saved! The crowd gasps — so close!',
    'The keeper gets a strong hand to it!',
  ],
  tackle: [
    'Crunching tackle in midfield!',
    'Won back! Brilliant challenge!',
  ],
  post: [
    'OFF THE POST! The village gasps!',
    'Clang! Off the woodwork!',
  ],
  throwIn: 'Throw-in — {team}.',
  corner: 'Corner — {team}.',
  goalKick: 'Goal kick — {team}.',
  dropBall: 'The referee restarts play — drop ball.',
  halfTime: 'Half-time! The whistle goes.',
  goldenGoal: 'GOLDEN GOAL! Next goal wins the Cup!',
  penalty: 'Penalties! Three kicks each. Nerves of steel needed.',
};

export const HOW_TO = [
  'WASD / Arrow keys — move your player (gold ring)',
  'SPACE (hold) — charge a shot, release to shoot',
  'K or X — pass to a teammate',
  'Left click — pass toward the mouse, Right click — shoot toward the mouse',
  'SHIFT — sprint (watch the stamina bar)',
  'TAB or Q — switch player',
  'P / ESC — pause, M — mute',
  'No offsides. No fouls. Just football.',
  'Muddy Boots always attack the LEFT goal.',
];
