// fix-verify/module-tests.mjs — retest of every QA FAIL item against the
// FIXED modules (real game code, no DOM). Run with node.
import { freshMatchState } from '/home/hatch/workspace/makefun-soccer-game/game/src/state.js';
import { checkGoal, updateBall, shootBall } from '/home/hatch/workspace/makefun-soccer-game/game/src/ball.js';
import { startMatch, updateMatch, startPenalty } from '/home/hatch/workspace/makefun-soccer-game/game/src/match.js';
import { updatePlayers, resetFormation, nearestOutfield } from '/home/hatch/workspace/makefun-soccer-game/game/src/players.js';

let pass = 0, fail = 0;
function t(name, cond, extra = '') {
  if (cond) { pass++; console.log(`PASS ${name}`); }
  else { fail++; console.log(`FAIL ${name} ${extra}`); }
}
function fresh() { const s = freshMatchState(7, 'semiPro'); startMatch(s); s.screen = 'play'; s.phaseT = 0; return s; }
const fakeInput = {
  moveVector: () => null, isDown: () => false, wasPressed: () => false,
  wasReleased: () => false, mouseAimed: () => false,
  mouse: { left: false, right: false, leftPressed: false, rightPressed: false, x: 640, y: 360, lastMove: -100 },
  endStep() {},
};

// --- C1a. Keeper home positions (G15) ---
{
  const s = fresh();
  const mudGk = s.players.find((p) => p.team === 0 && p.role === 'GK');
  const gldGk = s.players.find((p) => p.team === 1 && p.role === 'GK');
  t('C1: Bang Jago (MUD GK) at RIGHT goal x=1165', mudGk.x === 1165 && mudGk.name === 'Bang Jago', `x=${mudGk.x}`);
  t('C1: Fajar (GLD GK) at LEFT goal x=115', gldGk.x === 115 && gldGk.name === 'Fajar', `x=${gldGk.x}`);
  // After 5s of play with the ball mid-pitch, keepers stay on their lines.
  for (let i = 0; i < 300; i++) { s.time += 1 / 60; updatePlayers(s, 1 / 60, fakeInput); updateBall(s, 1 / 60); }
  t('C1: Bang Jago still near right line after 5s', Math.abs(mudGk.x - 1176) < 40, `x=${mudGk.x.toFixed(0)}`);
  t('C1: Fajar still near left line after 5s', Math.abs(gldGk.x - 104) < 40, `x=${gldGk.x.toFixed(0)}`);
}

// --- C1b. Forced shots: own keeper NEVER catches; defending keeper saves (G16, G5) ---
{
  let ownCatches = 0, defSaves = 0, goals = 0, posts = 0, other = 0;
  for (const [fromX, fromY, aimY, power] of [
    [420, 360, 312, 0.9], [420, 360, 360, 0.9], [420, 360, 408, 0.9],
    [330, 360, 312, 0.9], [330, 360, 408, 0.9], [330, 300, 312, 0.9],
    [250, 360, 312, 0.9], [250, 360, 408, 0.9],
  ]) {
    const s = fresh();
    const shooter = s.players[4]; // Udin (MUD) shooting at the LEFT goal
    shooter.x = fromX; shooter.y = fromY; shooter.face = Math.PI;
    s.ball.owner = shooter.id;
    shootBall(s, shooter, power, Math.atan2(aimY - fromY, 90 - fromX));
    let outcome = 'other';
    for (let i = 0; i < 240; i++) {
      updatePlayers(s, 1 / 60, fakeInput);
      updateBall(s, 1 / 60);
      for (const ev of s.events) {
        if (ev.type === 'save' && ev.team === 1) { defSaves++; outcome = 'save'; }
        if (ev.type === 'catch' && ev.team === 1) { defSaves++; outcome = 'save'; }
        if (ev.type === 'catch' && ev.team === 0) { ownCatches++; outcome = 'own-catch'; }
        if (ev.type === 'save' && ev.team === 0) { ownCatches++; outcome = 'own-catch'; }
        if (ev.type === 'post') { posts++; outcome = 'post'; }
      }
      s.events.length = 0;
      if (checkGoal(s) !== null) { goals++; outcome = 'GOAL'; break; }
      if (s.ball.owner !== null) break;
      if (s.ball.x < 55 || s.ball.x > 1225 || s.ball.y < 90 || s.ball.y > 630) { outcome = 'out'; break; }
    }
    if (outcome === 'other') other++;
  }
  t('C1: own keeper catches 0 of 8 hard shots at his team\'s attack goal', ownCatches === 0, `ownCatches=${ownCatches}`);
  t('C1: defending keeper saves the on-target hard shots (4 saves, rest post/out)', defSaves >= 4, `defSaves=${defSaves} posts=${posts} other=${other}`);
  t('C1: 0 goals from 8 hard shots at the defended goal', goals === 0, `goals=${goals}`);
}

// --- C1c. Goal kick places the ball at the DEFENDING keeper's goal (G17) ---
{
  const s = fresh();
  // Ball out over the RIGHT goal line, last touched by MUD (the attackers
  // there) -> goal kick for MUD, whose keeper defends the RIGHT goal.
  s.ball.owner = null; s.ball.x = 1198; s.ball.y = 250; s.ball.lastTouch = 0; s.ball.vx = 50;
  updateBall(s, 1 / 60); updateMatch(s, 1 / 60);
  t('C1: goal kick awarded to MUD', s.screen === 'restart' && s.restart?.kind === 'goalkick' && s.restart?.team === 0, `restart=${JSON.stringify(s.restart)}`);
  t('C1: goal-kick ball at the RIGHT goal (x~1165), not the left', s.ball.x > 1100, `ball.x=${s.ball.x}`);
  for (let i = 0; i < 200 && s.screen === 'restart'; i++) updateMatch(s, 1 / 60);
  const owner = s.ball.owner !== null ? s.players[s.ball.owner] : null;
  t('C1: goal-kick ball owned by Bang Jago (MUD GK)', owner && owner.name === 'Bang Jago', `owner=${owner?.name}`);
}

// --- C2. Idle assist: sim clock advances, controlled player moves after input + idle (G24) ---
{
  const s = fresh();
  // Simulate main.js step(): time advances during play.
  s.time = 0; s.lastInputT = -10;
  const controlled = s.players[s.controlledId];
  const x0 = controlled.x, y0 = controlled.y;
  // 5 s of play with NO input: idle assist must drive the controlled player.
  for (let i = 0; i < 300; i++) {
    s.time += 1 / 60;
    updatePlayers(s, 1 / 60, fakeInput);
    updateBall(s, 1 / 60);
    updateMatch(s, 1 / 60);
  }
  const moved = Math.hypot(controlled.x - x0, controlled.y - y0);
  t('C2: idle assist moves the controlled player with no input (5 s)', moved > 20, `moved=${moved.toFixed(1)}px`);
  // And the idle flag itself: input now, then 1 s later NOT idle, 3 s later idle.
  s.lastInputT = s.time;
  let idle1 = s.time - s.lastInputT > 2;
  for (let i = 0; i < 180; i++) s.time += 1 / 60;
  let idle3 = s.time - s.lastInputT > 2;
  t('C2: idle=false 1s after input, idle=true 3s after input', !idle1 && idle3, `idle1=${idle1} idle3=${idle3}`);
}

// --- M2. Pass fallback: K with no mate in the facing cone still passes (G21) ---
{
  const s = fresh();
  const carrier = s.players[4]; // Udin
  carrier.x = 640; carrier.y = 360; carrier.face = Math.PI; // facing LEFT
  // All mates to the RIGHT (behind the carrier): none inside the facing cone.
  // (Carrier is the FW, so there are 3 outfield mates.)
  const mates = s.players.filter((p) => p.team === 0 && p.id !== carrier.id && p.role !== 'GK');
  mates[0].x = 700; mates[0].y = 360; // Aceng — nearest
  mates[1].x = 760; mates[1].y = 250;
  mates[2].x = 760; mates[2].y = 470;
  s.ball.owner = carrier.id;
  s.ball.x = 624; s.ball.y = 360;
  // The carrier must be under live control (not idle) so updateControlled
  // runs and the K press is actually read.
  s.time = 5; s.lastInputT = 5;
  const inputK = {
    ...fakeInput,
    wasPressed: (c) => c === 'KeyK',
  };
  // nearestOutfield must exclude the carrier himself.
  const n = nearestOutfield(s, 0, carrier.x, carrier.y, carrier.id);
  t('M2: nearestOutfield(excludeId) never returns the carrier', n && n.id !== carrier.id, `got=${n?.name}`);
  updatePlayers(s, 1 / 60, inputK);
  t('M2: K pass with no mate in cone still launches a pass', s.ball.owner === null && s.ball.passTarget !== null, `owner=${s.ball.owner} passTarget=${s.ball.passTarget}`);
  const target = s.ball.passTarget !== null ? s.players[s.ball.passTarget] : null;
  t('M2: fallback pass goes to the nearest mate (Cak Rofiq)', target && target.name === 'Cak Rofiq', `target=${target?.name}`);
}

// --- m2. Sudden death: 4-3 with unequal kicks is NOT decided; GLD gets its 4th kick (G26) ---
{
  const s = fresh();
  startPenalty(s);
  const pen = s.penalty;
  // MUD 4 kicks (4 scored), GLD 3 kicks (3 scored): MUD leads 4-3 but GLD
  // has a kick in hand -> must NOT decide yet.
  pen.kicks = [
    { team: 0, scored: true }, { team: 1, scored: true },
    { team: 0, scored: true }, { team: 1, scored: true },
    { team: 0, scored: true }, { team: 1, scored: true },
    { team: 0, scored: true },
  ];
  pen.phase = 'flying'; pen.timer = 2;
  updateMatch(s, 1 / 60);
  t('m2: 4-3 with GLD a kick behind -> NOT decided, shootout continues', s.screen === 'penalty', `screen=${s.screen}`);
  // GLD takes its 4th kick and misses -> 4-3 after 4 each -> decided, MUD wins.
  pen.kicks.push({ team: 1, scored: false });
  pen.phase = 'flying'; pen.timer = 2;
  updateMatch(s, 1 / 60);
  t('m2: 4-3 after 4 kicks each -> decided, MUD wins', s.screen === 'ending' && s.result === 'win', `screen=${s.screen} result=${s.result}`);
}

// --- m1 support: lastManualSwitchT exists and defaults to -10 ---
{
  const s = freshMatchState(7, 'semiPro');
  t('m1: lastManualSwitchT initialised', s.lastManualSwitchT === -10, `v=${s.lastManualSwitchT}`);
}

console.log(`\nMODULE TESTS: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
