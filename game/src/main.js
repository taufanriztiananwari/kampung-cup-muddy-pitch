// main.js — boot, the fixed-step game loop, the screen state machine,
// and the wiring between input, simulation, rendering, audio and UI.
import { createAudio } from './audio.js';
import { updateBall } from './ball.js';
import { DIFFICULTY, VIEW } from './config.js';
import { COMMENTARY } from './data.js';
import { addShake, spawnConfetti, spawnMud, spawnSpark, updateEffects } from './effects.js';
import { createInput } from './input.js';
import { penaltyInput, startMatch, startSecondHalf, updateMatch } from './match.js';
import { renderPitch } from './pitch.js';
import { autoSwitch, resetFormation, updatePlayers } from './players.js';
import { loadSprites } from './sprites.js';
import { freshMatchState } from './state.js';
import { freshShotState, isShotMode, shotName, shotSeed } from './shots.js';
import { createUI } from './ui.js';

const DT = 1 / 60;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function setupCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW.W * dpr;
  canvas.height = VIEW.H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
setupCanvas();

const audio = createAudio();
const input = createInput(canvas);
const seed = (Date.now() % 2147483647) || 7;

let state;
let ui;
let lastCountdownStep = 0;
let switchT = 0;
let crowdT = 0;
let prevScreen = 'title';

// ---- UI actions (buttons + keys) ----
function goTitle() {
  state.screen = 'title';
  state.banner = null;
  state.particles.length = 0;
  resetFormation(state, 0);
  audio.setMusicLevel(0.12);
}

const actions = {
  start() {
    audio.ensure();
    audio.click();
    audio.setMusicLevel(0.05);
    startMatch(state);
  },
  difficulty(value) {
    if (DIFFICULTY[value]) {
      state.difficulty = value;
      audio.ensure();
      audio.click();
    }
  },
  resume() {
    audio.click();
    state.screen = state.prevScreen || 'play';
    state.banner = null;
  },
  restart() {
    audio.click();
    audio.setMusicLevel(0.05);
    startMatch(state);
  },
  quit() {
    audio.click();
    goTitle();
  },
  'play-again': () => actions.start(),
  'change-difficulty': () => actions.quit(),
  'second-half': () => {
    audio.click();
    startSecondHalf(state);
  },
  mute: () => {
    audio.ensure();
    state.muted = audio.toggleMuted();
  },
};

function drainEvents() {
  for (const ev of state.events) {
    if (ev.type === 'kick') audio.kick(ev.power);
    else if (ev.type === 'pass') audio.pass();
    else if (ev.type === 'post') {
      audio.bounce();
      spawnSpark(state, ev.x, ev.y);
      state.feed.push(COMMENTARY.post[state.rng.int(0, COMMENTARY.post.length - 1)]);
      if (state.feed.length > 4) state.feed.shift();
    } else if (ev.type === 'save') {
      audio.bounce();
      const line = COMMENTARY.save[state.rng.int(0, COMMENTARY.save.length - 1)];
      state.feed.push(line);
      if (state.feed.length > 4) state.feed.shift();
    } else if (ev.type === 'tackle') audio.tackle(ev.success);
    else if (ev.type === 'goal') {
      audio.cheer();
      audio.horn();
      const gx = ev.team === 0 ? 100 : 1180;
      spawnConfetti(state, gx, 360, 90);
      spawnConfetti(state, 640, 120, 50);
      addShake(state, 7);
      const g = state.goalInfo;
      ui.showBanner('GOAL!', g && g.scorer ? `${g.scorer} ${g.minute}'` : '', 1.5);
    } else if (ev.type === 'whistle') audio.whistle(ev.count, ev.longLast);
    else if (ev.type === 'beep') audio.beep(ev.final);
    else if (ev.type === 'cheer') audio.cheer();
  }
  state.events.length = 0;
}

function cycleControlled() {
  const ball = state.ball;
  const mates = state.players
    .filter((p) => p.team === 0 && p.role !== 'GK')
    .sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
  if (mates.length === 0) return;
  const idx = mates.findIndex((p) => p.id === state.controlledId);
  const next = mates[(idx + 1) % mates.length];
  state.controlledId = next.id;
  state.lastManualSwitchT = state.time; // auto-switch holds off briefly (m1)
}

function togglePause() {
  if (state.screen === 'paused') {
    actions.resume();
    return;
  }
  if (['play', 'goal', 'restart', 'extratime'].includes(state.screen)) {
    state.prevScreen = state.screen;
    state.screen = 'paused';
    state.banner = null;
    audio.click();
  }
}

function step(dt) {
  // The sim clock drives the idle-assist check (players.js), so it must
  // advance whenever the game is not frozen — not only on the title
  // screen. Before this fix it froze during play, so after the first
  // input `idle` was false forever and the controlled player froze (C2).
  if (state.screen !== 'paused' && state.screen !== 'ending') state.time += dt;

  // Global keys.
  if (input.wasPressed('KeyM')) actions.mute();
  if (input.wasPressed('KeyP') || input.wasPressed('Escape')) togglePause();
  if (input.wasPressed('Enter')) {
    if (state.screen === 'title') actions.start();
    else if (state.screen === 'ending') actions.start();
    else if (state.screen === 'halftime') actions['second-half']();
  }
  if ((input.wasPressed('Tab') || input.wasPressed('KeyQ'))
    && (state.screen === 'play' || state.screen === 'extratime')) {
    cycleControlled();
  }

  const screen = state.screen;

  if (screen === 'title') {
    updateEffects(state, dt);
  } else if (screen === 'paused' || screen === 'ending') {
    // Frozen: overlays only.
  } else if (screen === 'penalty') {
    penaltyInput(state, input);
    updateMatch(state, dt);
    updateEffects(state, dt);
  } else {
    if (screen === 'play' || screen === 'extratime') {
      // Any gameplay input counts as the human playing; otherwise the
      // controlled player is driven by the AI (idle assist).
      const anyInput = input.moveVector() || input.isDown('Space') || input.isDown('KeyJ')
        || input.isDown('KeyK') || input.isDown('KeyX') || input.mouse.left || input.mouse.right;
      if (anyInput) state.lastInputT = state.time;
      updatePlayers(state, dt, input);
      updateBall(state, dt);
      // Auto-switch control toward the ball twice a second — but never
      // within 0.6 s of a manual Tab/Q switch, or the switch flickers
      // straight back (m1).
      switchT += dt;
      if (switchT > 0.5) {
        switchT = 0;
        if (state.time - (state.lastManualSwitchT ?? -10) > 0.6) autoSwitch(state);
      }
      // Mud spray when the controlled player sprints through mud.
      const controlled = state.players[state.controlledId];
      if (controlled && input.isDown('ShiftLeft') && state.rng.chance(0.2)) {
        spawnMud(state, controlled.x, controlled.y + 8);
      }
    }
    updateMatch(state, dt);
    updateEffects(state, dt);

    // Countdown numbers as a big banner.
    if (state.screen === 'countdown' && state.countdownStep !== lastCountdownStep) {
      lastCountdownStep = state.countdownStep;
      ui.showBanner(String(state.countdownStep), 'KICK-OFF!', 0.45);
    }
    // Small banner for restarts, from the feed line.
    if (state.screen === 'restart' && prevScreen !== 'restart') {
      ui.showBanner(state.feed[state.feed.length - 1] || 'Restart', '', 0.8);
    }
  }

  // Crowd ambience follows the ball's danger level.
  crowdT += dt;
  if (crowdT > 0.25) {
    crowdT = 0;
    const dLeft = Math.abs(state.ball.x - 90);
    const dRight = Math.abs(state.ball.x - 1190);
    const near = Math.min(dLeft, dRight);
    audio.setCrowd(Math.max(0, 1 - near / 500));
  }

  if (state.banner) {
    state.banner.t += dt;
    if (state.banner.t >= state.banner.dur) state.banner = null;
  }

  prevScreen = state.screen;
  drainEvents();
  input.endStep();
}

function render() {
  renderPitch(ctx, state, state.time);
  ui.render();
}

// ---- Shot mode: stage, render twice, signal readiness. ----
// The illustrated sprites are awaited first, so screenshots always show
// them (never the procedural fallback). Live play starts loading them in
// the background instead (see below).
if (isShotMode()) {
  state = freshShotState(shotName(), shotSeed());
  ui = createUI(state, actions);
  await loadSprites();
  render();
  render();
  window.__shotReady = true;
} else {
  loadSprites(); // background: figures swap in when ready
  state = freshMatchState(seed, 'semiPro');
  state.muted = audio.muted;
  ui = createUI(state, actions);
  resetFormation(state, 0);
  window.addEventListener('keydown', () => audio.ensure());

  let last = performance.now();
  let acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min((now - last) / 1000, 0.25);
    last = now;
    while (acc >= DT) {
      step(DT);
      acc -= DT;
    }
    render();
  }
  requestAnimationFrame(frame);
}
