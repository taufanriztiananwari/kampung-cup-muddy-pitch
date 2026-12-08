// debug4: trace the first 12s of a match — owner, passes, shots, goals.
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

const s = freshMatchState(1000, 'semiPro');
startMatch(s);
const DT = 1 / 60;
let t = 0;
let lastOwner = null;
let playT0 = null;
while (t < 40) {
  if (s.screen !== 'paused' && s.screen !== 'ending') s.time += DT;
  const wasPlay = s.screen === 'play' || s.screen === 'extratime';
  if (wasPlay) {
    if (playT0 === null) playT0 = t;
    updatePlayers(s, DT, fakeInput);
    updateBall(s, DT);
  }
  updateMatch(s, DT);
  for (const ev of s.events) {
    if (ev.type === 'pass' || ev.type === 'kick' || ev.type === 'goal' || ev.type === 'save' || ev.type === 'catch' || ev.type === 'tackle') {
      const owner = s.ball.owner !== null ? s.players[s.ball.owner].name : 'loose';
      console.log(`t=${t.toFixed(2)} (play ${(playT0 !== null ? (t - playT0).toFixed(2) : '-')}) ev=${ev.type} owner=${owner} ball=(${s.ball.x.toFixed(0)},${s.ball.y.toFixed(0)}) score=${s.score}`);
    }
  }
  s.events.length = 0;
  if (s.screen === 'ending') break;
  t += DT;
}
console.log('final score', s.score, 'screen', s.screen);
