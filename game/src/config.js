// config.js — every tuning number for Kampung Cup lives in this one file.
// No logic here: gameplay modules read these values, QA tunes only here.
export const VIEW = { W: 1280, H: 720 };

export const PITCH = { x: 90, y: 100, w: 1100, h: 520 };
export const CENTRE = { x: 640, y: 360, r: 75 };
export const GOAL = { y0: 300, y1: 420, depth: 30, postR: 5 };
export const PENALTY_BOX = { depth: 150, y0: 220, y1: 500 };
export const GOAL_AREA = { depth: 70, y0: 280, y1: 440 };
export const PENALTY_SPOT = { leftX: 195, rightX: 1085, y: 360 };
export const CORNER_R = 12;

export const PLAYER_R = 13;
export const KEEPER_R = 14;
export const BALL_R = 7;
export const WALK_SPEED = 175;
export const SPRINT_SPEED = 265;
export const DRIBBLE_FACTOR = 0.95;
export const KEEPER_LINE_SPEED = 200;
export const DIVE_SPEED = 320;

export const STAMINA_MAX = 100;
export const STAMINA_DRAIN = 30;
export const STAMINA_REGEN = 18;
export const CHARGE_TIME = 0.9;
export const SHOT_BASE_SPEED = 480;
export const SHOT_POWER_SPEED = 420;
export const PASS_SPEED = 400;
export const TACKLE_RANGE = 30;

export const FRICTION_GRASS = 0.9;
export const FRICTION_MUD = 1.6;
export const BALL_STOP_SPEED = 8;
export const POSSESSION_RANGE = 18;
export const POSSESSION_MAX_SPEED = 300;

export const HALF_LENGTH = 60; // real seconds per half
export const ET_LENGTH = 30; // real seconds of golden-goal extra time
export const MINUTES_PER_SECOND = 0.75; // 1 real second = 0.75 match minutes
export const GOAL_FREEZE = 1.5;
export const RESTART_FREEZE = 0.8;
export const COUNTDOWN_LENGTH = 1.2;
export const HALFTIME_AUTO = 5;
export const DROP_BALL_AFTER = 3; // seconds a loose still ball waits

// Fixed mud patches and the puddle (constants, not rng — staging is stable).
export const MUD_PATCHES = [
  { x: 640, y: 360, rx: 95, ry: 42 },
  { x: 430, y: 300, rx: 70, ry: 30 },
  { x: 850, y: 430, rx: 75, ry: 32 },
  { x: 210, y: 360, rx: 60, ry: 55 },
  { x: 1070, y: 360, rx: 60, ry: 55 },
];
export const PUDDLE = { x: 640, y: 360, rx: 55, ry: 26 };

export const DIFFICULTY = {
  amateur: {
    label: 'Amateur', aiSpeed: 0.8, reaction: 0.45, tackleCd: 2.0,
    tackleFront: 0.35, tackleSide: 0.2, keeperSave: 60, keeperCatch: 420,
    oppError: 8, oppRange: 300,
  },
  semiPro: {
    label: 'Semi-Pro', aiSpeed: 1.0, reaction: 0.25, tackleCd: 1.2,
    tackleFront: 0.55, tackleSide: 0.35, keeperSave: 75, keeperCatch: 520,
    oppError: 5, oppRange: 330,
  },
  pro: {
    label: 'Pro', aiSpeed: 1.15, reaction: 0.12, tackleCd: 1.0,
    tackleFront: 0.6, tackleSide: 0.4, keeperSave: 85, keeperCatch: 600,
    oppError: 3.5, oppRange: 360,
  },
};

export const PALETTE = {
  grassLight: '#3fae4a',
  grassDark: '#2f8f3a',
  mud: '#7a5a34',
  puddle: '#5a7fa8',
  line: '#f5f5f0',
  hudBg: 'rgba(16,20,24,0.82)',
  gold: '#f5c542',
  night: '#0d1526',
  stand: '#1a2233',
};

export const FLOODLIGHTS = [
  { x: 60, y: 60 }, { x: 1220, y: 60 }, { x: 60, y: 660 }, { x: 1220, y: 660 },
];
