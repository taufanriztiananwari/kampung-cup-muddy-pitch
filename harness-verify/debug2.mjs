// debug2: count attack events per match (tackles, passes, shots, carrier closest approach).
import { freshMatchState } from '/home/hatch/workspace/makefun-soccer-game/game/src/state.js';
import { startMatch, updateMatch, penaltyInput } from '/home/hatch/workspace/makefun-soccer-game/game/src/match.js';
import { updateBall } from '/home/hatch/workspace/makefun-soccer-game/game/src/ball.js';
import { updatePlayers } from '/home/hatch/workspace/makefun-soccer-game/game/src/players.js';

const fakeInput = {
  moveVector: () => null, isDown: () => false, wasPressed: () => false,
  wasReleased: () => false, mouseAimed: () => false,
  mouse: { left: false, right: false, leftPressed: false, rightPressed: false, x: 640, y: 360, lastMove: -100 },
  endStep() {},
};

for (const diff of ['amateur', 'semiPro', 'pro']) {
  let shots = 0, passes = 0, tackOk = 0, tackFail = 0, catches = 0, saves = 0;
  let closest = [1e9, 1e9]; // closest carrier-to-attack-goal distance per team
  for (let m = 0; m < 6; m++) {
    const s = freshMatchState(1000 + m * 17, diff);
    startMatch(s);
    const DT = 1 / 60;
    let t = 0;
    while (t < 600) {
      if (s.screen !== 'paused' && s.screen !== 'ending') s.time += DT;
      if (s.screen === 'play' || s.screen === 'extratime') {
        updatePlayers(s, DT, fakeInput);
        updateBall(s, DT);
        const owner = s.ball.owner !== null ? s.players[s.ball.owner] : null;
        if (owner) {
          const gx = owner.team === 0 ? 90 : 1190;
          const d = Math.hypot(gx - owner.x, 360 - owner.y);
          if (d < closest[owner.team]) closest[owner.team] = d;
        }
      }
      if (s.screen === 'penalty' && s.penalty && s.penalty.phase === 'aim' && s.penalty.turn === 0) {
        s.penalty.aimX = 520; s.penalty.aimY = 300; s.penalty.power = 0.5;
        penaltyInput(s, { moveVector: () => null, mouseAimed: () => false, wasPressed: (c) => c === 'Space', mouse: { leftPressed: false } });
      }
      updateMatch(s, DT);
      for (const ev of s.events) {
        if (ev.type === 'kick') shots++;
        if (ev.type === 'pass') passes++;
        if (ev.type === 'tackle') { if (ev.success) tackOk++; else tackFail++; }
        if (ev.type === 'catch') catches++;
        if (ev.type === 'save') saves++;
      }
      s.events.length = 0;
      if (s.screen === 'ending') break;
      t += DT;
    }
  }
  console.log(`${diff}: shots=${shots} passes=${passes} tackles ok=${tackOk} fail=${tackFail} catches=${catches} saves=${saves} closestCarrierToGoal MUD=${closest[0].toFixed(0)} GLD=${closest[1].toFixed(0)} (6 matches)`);
}
