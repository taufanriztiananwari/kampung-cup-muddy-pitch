// Human-played penalty at module level: aim with the mouse, shoot with Space.
import { freshMatchState } from '/home/hatch/workspace/makefun-soccer-game/game/src/state.js';
import { startMatch, startPenalty, penaltyInput, updateMatch } from '/home/hatch/workspace/makefun-soccer-game/game/src/match.js';

const s = freshMatchState(7, 'semiPro');
startMatch(s);
startPenalty(s);
let pen = s.penalty;
console.log('penalty screen:', s.screen, 'phase:', pen.phase, 'turn:', pen.turn);

// Human aims at the bottom-left corner with the mouse, then presses Space.
const input = {
  moveVector: () => null,
  mouseAimed: () => true,
  mouse: { x: 470, y: 380, left: false, right: false, leftPressed: false, rightPressed: false, lastMove: 0 },
  wasPressed: (c) => c === 'Space',
  isDown: () => false, wasReleased: () => false, endStep() {},
};
penaltyInput(s, input);
console.log('after Space: phase', pen.phase, 'result', pen.result, 'aim', pen.aimX, pen.aimY, 'keeperZone', pen.keeperZone);
// Run the flying phase to completion.
let kicks = 0;
for (let i = 0; i < 600 && s.screen === 'penalty'; i++) {
  updateMatch(s, 1 / 60);
  if (s.penalty.kicks.length > kicks) { kicks = s.penalty.kicks.length; console.log('kick resolved:', JSON.stringify(s.penalty.kicks[kicks - 1]), 'turn now', s.penalty.turn, 'round', s.penalty.round); }
}
console.log('final screen:', s.screen, 'kicks:', JSON.stringify(s.penalty?.kicks));
console.log(s.penalty && s.penalty.kicks.length >= 1 ? 'PENALTY HUMAN TEST: PASS (human aim+shoot resolved a kick)' : 'PENALTY HUMAN TEST: FAIL');
