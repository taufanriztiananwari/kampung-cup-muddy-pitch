// state.js — the single source of truth: one MatchState object.
// Every module reads and writes only through this object.
import {
  BALL_R, CENTRE, HALF_LENGTH, MINUTES_PER_SECOND, STAMINA_MAX,
} from './config.js';
import { SQUADS, TEAMS } from './data.js';
import { makeRng } from './random.js';

export function freshMatchState(seed, difficulty) {
  const rng = makeRng(seed);
  const players = [];
  SQUADS.forEach((squad, team) => {
    squad.forEach((s) => {
      players.push({
        id: players.length,
        team,
        role: s.role,
        name: s.name,
        nick: s.nick || '',
        num: s.num,
        captain: !!s.captain,
        star: !!s.star,
        stats: s.stats,
        look: s.look,
        x: s.hx, y: s.hy, hx: s.hx, hy: s.hy,
        vx: 0, vy: 0, face: team === 0 ? Math.PI : 0, // face the goal you attack
        down: 0, dive: 0, diveY: 0, stagger: 0, shootCd: 0, aiShotCd: 0,
        tackleCd: 0, aiCd: 0, decideT: 0,
        target: null, catchT: 0, parryCd: 0, celebrate: 0,
        bob: rng.range(0, Math.PI * 2),
      });
    });
  });
  return {
    seed,
    rng,
    screen: 'title',
    prevScreen: 'title',
    difficulty,
    half: 1, // 1, 2, or 3 (extra time)
    halfElapsed: 0,
    score: [0, 0],
    players,
    ball: {
      x: CENTRE.x, y: CENTRE.y, vx: 0, vy: 0, z: 0, vz: 0,
      owner: null, lastTouch: null, lastShooter: null, passTarget: null, trail: [],
    },
    controlledId: 4, // Udin, the Muddy Boots striker
    phaseT: 0,
    countdownStep: 3,
    banner: null,
    feed: [],
    stats: { shots: [0, 0], possession: [0, 0], scorers: [] },
    particles: [],
    shake: 0,
    crowdJump: 0,
    crowdLevel: 0.25,
    restart: null,
    stillT: 0,
    kickoffTeam: 0,
    goalInfo: null,
    penalty: null,
    stamina: STAMINA_MAX,
    charging: false,
    charge: 0,
    lastInputT: -10, // sim seconds of the last human input; AI assists while idle
    lastManualSwitchT: -10, // sim seconds of the last manual Tab/Q switch
    events: [],
    muted: false,
    time: 0,
    result: null,
    winner: null,
    shotMode: false,
  };
}

export function playerById(state, id) {
  return state.players[id];
}

export function teamPlayers(state, team) {
  return state.players.filter((p) => p.team === team);
}

export function ballOwner(state) {
  return state.ball.owner === null ? null : state.players[state.ball.owner];
}

// Current match minutes as a float (0..45 first half, 45..90 second, 90..112.5 ET).
export function matchMinutes(state) {
  if (state.half === 1) return state.halfElapsed * MINUTES_PER_SECOND;
  if (state.half === 2) return 45 + state.halfElapsed * MINUTES_PER_SECOND;
  return 90 + state.halfElapsed * MINUTES_PER_SECOND;
}

export function formatClock(state) {
  const m = matchMinutes(state);
  const minutes = Math.floor(m);
  const seconds = Math.floor((m - minutes) * 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function halfLabel(state) {
  if (state.screen === 'penalty') return 'PENALTIES';
  if (state.half === 1) return '1ST HALF';
  if (state.half === 2) return '2ND HALF';
  return 'EXTRA TIME';
}

export function pushFeed(state, text) {
  state.feed.push(text);
  if (state.feed.length > 4) state.feed.shift();
}

export function pushEvent(state, type, data) {
  state.events.push({ type, ...(data || {}) });
}

export function scoreText(state) {
  return `${TEAMS[0].short} ${state.score[0]} — ${state.score[1]} ${TEAMS[1].short}`;
}

export function teamName(state, team) {
  return TEAMS[team].name;
}

export { BALL_R, HALF_LENGTH };
