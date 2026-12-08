// debug3: forced shots at the left goal (Fajar) and right goal (Bang Jago).
// Count goal / catch / parry / post / wide. Also log keeper movement.
import { freshMatchState } from '/home/hatch/workspace/makefun-soccer-game/game/src/state.js';
import { startMatch, updateMatch } from '/home/hatch/workspace/makefun-soccer-game/game/src/match.js';
import { updateBall, checkGoal } from '/home/hatch/workspace/makefun-soccer-game/game/src/ball.js';
import { updatePlayers } from '/home/hatch/workspace/makefun-soccer-game/game/src/players.js';
import { shootBall } from '/home/hatch/workspace/makefun-soccer-game/game/src/ball.js';

const fakeInput = {
  moveVector: () => null, isDown: () => false, wasPressed: () => false,
  wasReleased: () => false, mouseAimed: () => false,
  mouse: { left: false, right: false, leftPressed: false, rightPressed: false, x: 640, y: 360, lastMove: -100 },
  endStep() {},
};

function forcedShot(diff, fromX, fromY, aimY, power) {
  const s = freshMatchState(7, diff);
  startMatch(s);
  s.screen = 'play';
  s.phaseT = 0;
  const shooter = s.players[4]; // Udin (MUD FW)
  shooter.x = fromX; shooter.y = fromY; shooter.face = Math.PI;
  s.ball.owner = shooter.id;
  s.ball.x = fromX - 16; s.ball.y = fromY;
  const angle = Math.atan2(aimY - fromY, 90 - fromX);
  shootBall(s, shooter, power, angle);
  const keeper = s.players[5]; // Fajar
  const kx0 = keeper.x, ky0 = keeper.y;
  let outcome = 'wide/out';
  for (let i = 0; i < 240; i++) {
    updatePlayers(s, 1 / 60, fakeInput);
    updateBall(s, 1 / 60);
    if (s.events.some((e) => e.type === 'save')) { outcome = 'parry'; break; }
    if (s.ball.owner === keeper.id) { outcome = 'catch'; break; }
    if (s.events.some((e) => e.type === 'post')) { outcome = 'post'; break; }
    const g = checkGoal(s);
    if (g !== null) { outcome = 'GOAL team=' + g; break; }
    if (s.ball.x < 60 || s.ball.x > 1220 || s.ball.y < 90 || s.ball.y > 630) { outcome = 'out'; break; }
    s.events.length = 0;
  }
  return { outcome, keeperFrom: `(${kx0.toFixed(0)},${ky0.toFixed(0)})`, keeperTo: `(${keeper.x.toFixed(0)},${keeper.y.toFixed(0)})`, dive: keeper.dive.toFixed(2) };
}

for (const diff of ['amateur', 'semiPro', 'pro']) {
  const counts = {};
  for (const [fx, fy, ay] of [[420, 360, 312], [420, 360, 360], [420, 360, 408], [330, 360, 312], [330, 360, 408], [330, 300, 312], [250, 360, 312], [250, 360, 408]]) {
    for (const power of [0.6, 0.9]) {
      const r = forcedShot(diff, fx, fy, ay, power);
      const k = r.outcome.startsWith('GOAL') ? 'GOAL' : r.outcome;
      counts[k] = (counts[k] || 0) + 1;
      console.log(`${diff} from=(${fx},${fy}) aimY=${ay} power=${power}: ${r.outcome} keeper ${r.keeperFrom}->${r.keeperTo} dive=${r.dive}`);
    }
  }
  console.log(`${diff} totals: ${JSON.stringify(counts)}\n`);
}
