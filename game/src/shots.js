// shots.js — deterministic screenshot staging for the four required shots.
// Each shot builds an explicit state through the same freshMatchState used
// by live play, freezes all animation, renders twice, then sets
// window.__shotReady so take-shots.mjs can capture the frame.
import { COMMENTARY } from './data.js';
import { spawnConfetti } from './effects.js';
import { resetFormation } from './players.js';
import { freshMatchState, pushFeed } from './state.js';

export function isShotMode() {
  return new URLSearchParams(window.location.search).has('shot');
}

export function shotName() {
  return new URLSearchParams(window.location.search).get('shot') || 'kickoff';
}

export function shotSeed() {
  const s = Number(new URLSearchParams(window.location.search).get('seed'));
  return Number.isFinite(s) ? s : 7;
}

// Shot 1 — kickoff: the whole pitch, both goals, both teams, the ball at
// the centre spot, scoreboard 0-0 and clock 00:00.
function stageKickoff(state) {
  state.screen = 'play';
  state.half = 1;
  state.halfElapsed = 0;
  resetFormation(state, 0);
  state.ball.owner = null;
  state.ball.x = 640;
  state.ball.y = 360;
  state.controlledId = 4; // Udin wears the gold ring
  pushFeed(state, COMMENTARY.kickoff);
  state.time = 1.3; // frozen crowd phase
}

// Shot 2 — a goal: ball inside the left net, confetti, GOAL! banner,
// the Eagles keeper sprawled after a failed dive, Udin celebrating.
function stageGoal(state) {
  state.screen = 'goal';
  state.half = 2;
  // 29.8667 real seconds of half 2 = 22.4 match minutes = 67:24 on the clock.
  state.halfElapsed = 29.8667;
  state.score = [2, 1];
  state.phaseT = 0.4;
  state.stats.shots = [9, 6];
  state.stats.possession = [65, 55];
  state.stats.scorers = [
    { name: 'Udin', team: 0, minute: 23 },
    { name: 'Rian', team: 1, minute: 51 },
    { name: 'Udin', team: 0, minute: 67 },
  ];
  resetFormation(state, 1);
  // Ball inside the left net.
  state.ball.owner = null;
  state.ball.x = 74;
  state.ball.y = 352;
  state.ball.vx = 0;
  state.ball.vy = 0;
  // Udin celebrates near the box; the Eagles keeper lies sprawled.
  // Udin is staged clear of Bagas (home 330,360) so his celebrate
  // sprite and name label are not hidden behind the defender.
  const udin = state.players[4];
  udin.x = 285;
  udin.y = 315;
  udin.celebrate = 2;
  udin.face = Math.PI;
  const keeper = state.players[5];
  keeper.x = 150;
  keeper.y = 390;
  keeper.down = 2;
  spawnConfetti(state, 640, 120, 90);
  spawnConfetti(state, 200, 100, 40);
  state.crowdJump = 1.5;
  state.shake = 0;
  pushFeed(state, 'GOAL! Udin 67\' — his second of the night!');
  pushFeed(state, 'GOAL! Udin 23\' — Muddy Boots lead 1-0!');
  pushFeed(state, 'Rian 51\' — Golden Eagles level it 1-1!');
  state.time = 1.3;
}

// Shot 3 — the title screen, Semi-Pro selected.
function stageTitle(state) {
  state.screen = 'title';
  state.difficulty = 'semiPro';
  resetFormation(state, 0);
  state.time = 1.3;
}

// Shot 4 — full time: Muddy Boots win the Cup 2-1, trophy, stats, confetti.
function stageFulltime(state) {
  state.screen = 'ending';
  state.result = 'win';
  state.winner = 0;
  state.half = 2;
  state.halfElapsed = 60;
  state.score = [2, 1];
  state.stats.shots = [9, 6];
  state.stats.possession = [65, 55];
  state.stats.scorers = [
    { name: 'Udin', team: 0, minute: 23 },
    { name: 'Rian', team: 1, minute: 51 },
    { name: 'Udin', team: 0, minute: 67 },
  ];
  resetFormation(state, 0);
  state.ball.x = 640;
  state.ball.y = 360;
  for (const p of state.players) {
    if (p.team === 0) p.celebrate = 2;
  }
  spawnConfetti(state, 640, 100, 110);
  spawnConfetti(state, 300, 80, 40);
  spawnConfetti(state, 980, 80, 40);
  state.crowdJump = 1.5;
  state.time = 1.3;
}

export function stageShot(name, state) {
  state.shotMode = true;
  if (name === 'goal') stageGoal(state);
  else if (name === 'title') stageTitle(state);
  else if (name === 'fulltime') stageFulltime(state);
  else stageKickoff(state);
  // Banner text for the goal shot (the DOM banner is driven from state).
  if (name === 'goal') {
    state.banner = {
      title: 'GOAL!',
      sub: "Udin 67' — his second of the night!",
      key: 'shot-goal',
      t: 0,
      dur: 999,
    };
  }
  return state;
}

export function freshShotState(name, seed) {
  const state = freshMatchState(seed, 'semiPro');
  return stageShot(name, state);
}
