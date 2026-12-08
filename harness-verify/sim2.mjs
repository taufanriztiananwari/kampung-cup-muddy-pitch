// fix-verify/sim.mjs — headless balance simulation with the REAL modules.
// Mirrors main.js step(): time advances, players+ball update only in
// play/extratime, idle assist drives the controlled player (no input).
// Reports the QA targets: kickoff-goal share, goals/match, open-play
// goals, scorer roles, keeper catches/parries.
import { freshMatchState } from '/home/hatch/workspace/makefun-soccer-game/game/src/state.js';
import { startMatch, updateMatch, penaltyInput } from '/home/hatch/workspace/makefun-soccer-game/game/src/match.js';
import { updateBall } from '/home/hatch/workspace/makefun-soccer-game/game/src/ball.js';
import { updatePlayers } from '/home/hatch/workspace/makefun-soccer-game/game/src/players.js';
import { writeFileSync } from 'node:fs';

const fakeInput = {
  moveVector: () => null, isDown: () => false, wasPressed: () => false,
  wasReleased: () => false, mouseAimed: () => false,
  mouse: { left: false, right: false, leftPressed: false, rightPressed: false, x: 640, y: 360, lastMove: -100 },
  endStep() {},
};

function simMatch(seed, diff) {
  const s = freshMatchState(seed, diff);
  startMatch(s);
  const DT = 1 / 60;
  let t = 0;
  let lastScreen = s.screen;
  let playStartT = null;
  let goals = [];
  let catches = [0, 0];
  let saves = 0;
  let posts = 0;
  let prevScore = [0, 0];
  const maxT = 600;
  while (t < maxT) {
    if (s.screen !== 'paused' && s.screen !== 'ending') s.time += DT;
    if (s.screen === 'play' || s.screen === 'extratime') {
      updatePlayers(s, DT, fakeInput);
      updateBall(s, DT);
    }
    // No human in the sim: MUD's penalty kicks are taken by a fixed
    // "button press" (aim centre-left, moderate power) so shootouts end.
    if (s.screen === 'penalty' && s.penalty && s.penalty.phase === 'aim' && s.penalty.turn === 0) {
      s.penalty.aimX = 520;
      s.penalty.aimY = 300;
      s.penalty.power = 0.5;
      penaltyInput(s, {
        moveVector: () => null, mouseAimed: () => false,
        wasPressed: (c) => c === 'Space', mouse: { leftPressed: false },
      });
    }
    updateMatch(s, DT);
    for (const ev of s.events) {
      if (ev.type === 'catch') catches[ev.team]++;
      if (ev.type === 'save') saves++;
      if (ev.type === 'post') posts++;
    }
    s.events.length = 0;
    if ((s.screen === 'play' || s.screen === 'extratime') && lastScreen !== s.screen) {
      if (lastScreen === 'countdown') playStartT = t;
    }
    // Record a goal the moment the score changes (screen becomes 'goal'),
    // NOT when play resumes after the next kickoff — otherwise every
    // goal reads as 0 s after a kickoff by construction.
    if (s.score[0] !== prevScore[0] || s.score[1] !== prevScore[1]) {
      const scorer = s.stats.scorers[s.stats.scorers.length - 1];
      const sp = scorer ? s.players.find((p) => p.name === scorer.name) : null;
      goals.push({
        score: [...s.score],
        scorer: scorer ? `${scorer.name}(${scorer.team === 0 ? 'MUD' : 'GLD'}-${sp?.role})` : '?',
        sinceKickoff: playStartT !== null ? +(t - playStartT).toFixed(2) : null,
      });
      prevScore = [...s.score];
    }
    lastScreen = s.screen;
    if (s.screen === 'ending') break;
    t += DT;
  }
  return {
    seed, diff, score: s.score, result: s.result, wall: +t.toFixed(1),
    shots: s.stats.shots, goals, catches, saves, posts,
    pen: s.penalty?.finalScore || null,
  };
}

const out = [];
for (const diff of ['amateur', 'semiPro', 'pro']) {
  for (let i = 0; i < 6; i++) {
    const r = simMatch(2000 + i * 29, diff);
    out.push(r);
    console.log(`${diff} seed=${r.seed}: ${r.score[0]}-${r.score[1]} ${r.result} shots ${r.shots} catches MUD=${r.catches[0]} GLD=${r.catches[1]} parries=${r.saves} posts=${r.posts} pen=${JSON.stringify(r.pen)}`);
  }
}
const totalGoals = out.reduce((a, r) => a + r.score[0] + r.score[1], 0);
const koGoals = out.flatMap((r) => r.goals).filter((g) => g.sinceKickoff !== null && g.sinceKickoff < 3).length;
const openPlay = out.flatMap((r) => r.goals).filter((g) => g.sinceKickoff !== null && g.sinceKickoff > 5).length;
const byRole = {};
for (const g of out.flatMap((r) => r.goals)) {
  const role = g.scorer.match(/\((MUD|GLD)-(\w+)\)/)?.[2] || '?';
  byRole[role] = (byRole[role] || 0) + 1;
}
const mudWins = out.filter((r) => r.score[0] > r.score[1]).length;
const draws = out.filter((r) => r.score[0] === r.score[1]).length;
console.log(`\nSUMMARY 18 matches: MUD wins ${mudWins}, draws ${draws}, GLD wins ${18 - mudWins - draws}`);
console.log(`Total goals ${totalGoals} (${(totalGoals / 18).toFixed(1)}/match), kickoff goals (<3s) ${koGoals}/${totalGoals} (${totalGoals ? Math.round((koGoals / totalGoals) * 100) : 0}%), open-play goals (>5s) ${openPlay}`);
console.log(`Keeper catches total ${out.reduce((a, r) => a + r.catches[0] + r.catches[1], 0)}, parries total ${out.reduce((a, r) => a + r.saves, 0)}, posts ${out.reduce((a, r) => a + r.posts, 0)}`);
console.log(`Goals by role: ${JSON.stringify(byRole)} (DF share ${totalGoals ? Math.round(((byRole.DF || 0) / totalGoals) * 100) : 0}%)`);
console.log(`Goals by scorer: ${JSON.stringify(out.flatMap((r) => r.goals.map((g) => g.scorer)).reduce((m, n) => { m[n] = (m[n] || 0) + 1; return m; }, {}))}`);
writeFileSync('/tmp/fix-verify/sim.json', JSON.stringify(out, null, 2));
