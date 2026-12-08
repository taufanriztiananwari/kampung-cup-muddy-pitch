// debug one match: log screen transitions + state every 5 sim-seconds.
import { freshMatchState } from '/home/hatch/workspace/makefun-soccer-game/game/src/state.js';
import { startMatch, updateMatch } from '/home/hatch/workspace/makefun-soccer-game/game/src/match.js';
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
let lastScreen = s.screen;
let nextLog = 0;
while (t < 200) {
  if (s.screen !== 'paused' && s.screen !== 'ending') s.time += DT;
  if (s.screen === 'play' || s.screen === 'extratime') {
    updatePlayers(s, DT, fakeInput);
    updateBall(s, DT);
  }
  updateMatch(s, DT);
  s.events.length = 0;
  if (s.screen !== lastScreen) {
    console.log(`t=${t.toFixed(2)} screen ${lastScreen} -> ${s.screen} score=${s.score} half=${s.half} halfElapsed=${s.halfElapsed.toFixed(1)} ball=(${s.ball.x.toFixed(0)},${s.ball.y.toFixed(0)}) owner=${s.ball.owner}`);
    lastScreen = s.screen;
  }
  if (t >= nextLog) {
    console.log(`t=${t.toFixed(0)} screen=${s.screen} half=${s.half} halfElapsed=${s.halfElapsed.toFixed(1)} score=${s.score} ball=(${s.ball.x.toFixed(0)},${s.ball.y.toFixed(0)}) owner=${s.ball.owner} phaseT=${s.phaseT.toFixed(2)}`);
    nextLog += 10;
  }
  if (s.screen === 'ending') { console.log(`ENDED t=${t.toFixed(1)} result=${s.result}`); break; }
  t += DT;
}
console.log('final:', s.screen, 'score', s.score, 'half', s.half, 'halfElapsed', s.halfElapsed.toFixed(1));
console.log('players:', s.players.map((p) => `${p.name}(${p.team})@(${p.x.toFixed(0)},${p.y.toFixed(0)}) tgt=${p.target ? `(${p.target.x.toFixed(0)},${p.target.y.toFixed(0)})` : 'null'} down=${p.down.toFixed(2)} stag=${p.stagger.toFixed(2)}`).join(' | '));
