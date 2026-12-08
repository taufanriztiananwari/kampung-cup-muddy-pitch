// match.js — the match clock, halves, goals, restarts, golden-goal extra
// time, the penalty shootout, and the final result. Owns the state machine
// transitions between PLAY, GOAL, RESTART, HALF-TIME, EXTRA-TIME, PENALTY
// and ENDING (TITLE / COUNTDOWN / PAUSED are driven from main.js).
import {
  CENTRE, COUNTDOWN_LENGTH, DROP_BALL_AFTER, ET_LENGTH, GOAL, GOAL_FREEZE,
  HALF_LENGTH, HALFTIME_AUTO, PITCH, RESTART_FREEZE,
} from './config.js';
import { COMMENTARY, TEAMS } from './data.js';
import { checkGoal, checkOutOfBounds, resetBallToCentre } from './ball.js';
import { autoSwitch, nearestOutfield, resetFormation } from './players.js';
import {
  ballOwner, formatClock, matchMinutes, pushEvent, pushFeed, teamName,
} from './state.js';

export function startMatch(state) {
  state.score = [0, 0];
  state.half = 1;
  state.halfElapsed = 0;
  state.stats = { shots: [0, 0], possession: [0, 0], scorers: [] };
  state.feed = [];
  state.result = null;
  state.winner = null;
  state.goalInfo = null;
  state.penalty = null;
  state.particles.length = 0;
  state.stamina = 100;
  state.charging = false;
  state.charge = 0;
  state.lastInputT = -10;
  resetFormation(state, 0);
  pushFeed(state, COMMENTARY.kickoff);
  startCountdown(state);
}

export function startCountdown(state) {
  state.screen = 'countdown';
  state.phaseT = 0;
  state.countdownStep = 3;
  pushEvent(state, 'beep', { final: false });
}

function beginPlay(state) {
  state.screen = state.half === 3 ? 'extratime' : 'play';
  state.phaseT = 0;
  state.stillT = 0;
}

export function startSecondHalf(state) {
  state.half = 2;
  state.halfElapsed = 0;
  resetFormation(state, 1); // Eagles kick off the second half
  pushFeed(state, 'Second half underway!');
  startCountdown(state);
}

function startExtraTime(state) {
  state.half = 3;
  state.halfElapsed = 0;
  resetFormation(state, 0);
  pushFeed(state, COMMENTARY.goldenGoal);
  pushEvent(state, 'whistle', { count: 1 });
  startCountdown(state);
}

function finishMatch(state, result, winner) {
  state.screen = 'ending';
  state.result = result; // 'win' | 'lose' | 'draw'
  state.winner = winner;
  state.phaseT = 0;
  pushEvent(state, 'whistle', { count: 3, longLast: true });
  if (result === 'win') pushEvent(state, 'cheer', {});
}

// A goal was just scored by `team` (0 = Muddy Boots, 1 = Golden Eagles).
export function onGoal(state, team) {
  const scorer = state.ball.lastShooter !== null && state.ball.lastShooter !== undefined
    ? state.players[state.ball.lastShooter] : null;
  const scorerOk = scorer && scorer.team === team ? scorer : null;
  const minute = Math.floor(matchMinutes(state));
  state.score[team]++;
  if (scorerOk) {
    scorerOk.celebrate = 2;
    state.stats.scorers.push({ name: scorerOk.name, team, minute });
  }
  const line = COMMENTARY.goal[state.rng.int(0, COMMENTARY.goal.length - 1)]
    .replace('{scorer}', scorerOk ? scorerOk.name : 'The striker')
    .replace('{minute}', `${minute}'`)
    .replace('{team}', teamName(state, team))
    .replace('{score}', `${state.score[0]}-${state.score[1]}`);
  pushFeed(state, line);
  state.goalInfo = { team, scorer: scorerOk ? scorerOk.name : '', minute };
  state.screen = 'goal';
  state.phaseT = 0;
  state.crowdJump = 1.5;
  pushEvent(state, 'goal', { team });
  pushEvent(state, 'whistle', { count: 1 });
}

function lastTouchPlayer(state, team) {
  const ball = state.ball;
  let best = null;
  let bestD = Infinity;
  for (const p of state.players) {
    if (p.team !== team) continue;
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestD) { best = p; bestD = d; }
  }
  return best ? best.id : null;
}

export { lastTouchPlayer };

// Decide the restart after the ball leaves the field.
function doRestart(state, kind) {
  const ball = state.ball;
  const last = ball.lastTouch === null ? 0 : ball.lastTouch;
  let team;
  let label;
  if (kind === 'throw') {
    team = 1 - last; // throw goes to the team that did NOT touch it last
    label = COMMENTARY.throwIn.replace('{team}', teamName(state, team));
    ball.x = Math.max(PITCH.x + 30, Math.min(PITCH.x + PITCH.w - 30, ball.x));
    ball.y = ball.y < PITCH.y + PITCH.h / 2 ? PITCH.y + 4 : PITCH.y + PITCH.h - 4;
  } else {
    // Goal-line exit outside the posts.
    const leftSide = ball.x < PITCH.x + PITCH.w / 2;
    const attacking = leftSide ? 0 : 1; // team attacking that goal
    if (last === attacking) {
      team = attacking;
      label = COMMENTARY.corner.replace('{team}', teamName(state, team));
      ball.x = leftSide ? PITCH.x + 4 : PITCH.x + PITCH.w - 4;
      ball.y = ball.y < 360 ? PITCH.y + 4 : PITCH.y + PITCH.h - 4;
      kind = 'corner';
    } else {
      team = 1 - attacking;
      label = COMMENTARY.goalKick.replace('{team}', teamName(state, team));
      const keeper = state.players.find((p) => p.team === team && p.role === 'GK');
      ball.x = keeper ? keeper.x : CENTRE.x;
      ball.y = 360;
      kind = 'goalkick';
    }
  }
  ball.vx = 0;
  ball.vy = 0;
  ball.z = 0;
  ball.vz = 0;
  ball.passTarget = null;
  ball.owner = null;
  pushFeed(state, label);
  state.restart = { kind, team, timer: RESTART_FREEZE, auto: kind === 'corner' ? 'cross' : null };
  state.screen = 'restart';
  state.phaseT = 0;
}

function placeRestartBall(state) {
  const ball = state.ball;
  const r = state.restart;
  if (!r) return;
  if (r.kind === 'goalkick') {
    const keeper = state.players.find((p) => p.team === r.team && p.role === 'GK');
    if (keeper) {
      ball.owner = keeper.id;
      keeper.catchT = 0.8;
      ball.lastTouch = r.team;
    }
    return;
  }
  if (r.kind === 'corner') {
    // The taker crosses into the box automatically.
    const taker = nearestOutfield(state, r.team, ball.x, ball.y);
    if (!taker) return;
    const boxX = r.team === 0 ? PITCH.x + 220 : PITCH.x + PITCH.w - 220;
    const boxY = 360 + state.rng.range(-50, 50);
    const dx = boxX - ball.x;
    const dy = boxY - ball.y;
    const d = Math.hypot(dx, dy) || 1;
    ball.vx = (dx / d) * 420;
    ball.vy = (dy / d) * 420;
    ball.lastTouch = r.team;
    pushEvent(state, 'kick', { power: 0.7 });
    return;
  }
  // Throw-in: give it to the nearest player of the entitled team.
  const taker = nearestOutfield(state, r.team, ball.x, ball.y);
  if (taker) {
    taker.x = Math.max(PITCH.x + 20, Math.min(PITCH.x + PITCH.w - 20, ball.x + 20));
    taker.y = Math.max(PITCH.y + 20, Math.min(PITCH.y + PITCH.h - 20, ball.y));
    ball.owner = taker.id;
    ball.lastTouch = r.team;
  }
}

function dropBall(state) {
  const ball = state.ball;
  const team = ball.lastTouch === null ? 0 : ball.lastTouch;
  const near = nearestOutfield(state, team, ball.x, ball.y);
  if (near) {
    ball.owner = near.id;
    ball.lastTouch = team;
  } else {
    resetBallToCentre(state);
  }
  pushFeed(state, COMMENTARY.dropBall);
  pushEvent(state, 'whistle', { count: 1 });
  state.stillT = 0;
}

export function updateMatch(state, dt) {
  state.phaseT += dt;
  const screen = state.screen;

  if (screen === 'countdown') {
    const remaining = 3 - Math.floor(state.phaseT / (COUNTDOWN_LENGTH / 3));
    if (remaining !== state.countdownStep && remaining >= 1) {
      state.countdownStep = remaining;
      pushEvent(state, 'beep', { final: false });
    }
    if (state.phaseT >= COUNTDOWN_LENGTH) {
      pushEvent(state, 'beep', { final: true });
      beginPlay(state);
    }
    return;
  }

  if (screen === 'goal') {
    if (state.phaseT >= GOAL_FREEZE) {
      // Conceding team kicks off again. Golden goal ends the match at once.
      if (state.half === 3) {
        finishMatch(state, state.score[0] > state.score[1] ? 'win' : 'lose', state.score[0] > state.score[1] ? 0 : 1);
        return;
      }
      resetFormation(state, 1 - state.goalInfo.team);
      startCountdown(state);
    }
    return;
  }

  if (screen === 'restart') {
    if (state.phaseT >= RESTART_FREEZE) {
      const wasCorner = state.restart && state.restart.kind === 'corner';
      placeRestartBall(state);
      state.restart = null;
      beginPlay(state);
      if (wasCorner) pushEvent(state, 'kick', { power: 0.5 });
    }
    return;
  }

  if (screen === 'halftime') {
    if (state.phaseT >= HALFTIME_AUTO) startSecondHalf(state);
    return;
  }

  if (screen === 'play' || screen === 'extratime') {
    state.halfElapsed += dt;
    // Possession clock.
    const owner = ballOwner(state);
    if (owner) state.stats.possession[owner.team] += dt;

    const goalTeam = checkGoal(state);
    if (goalTeam !== null) {
      onGoal(state, goalTeam);
      return;
    }
    const out = checkOutOfBounds(state);
    if (out) {
      doRestart(state, out.kind);
      return;
    }

    // Anti-stall: a loose, still ball is dropped to the nearest player.
    const ball = state.ball;
    const speed = Math.hypot(ball.vx, ball.vy);
    if (ball.owner === null && speed < 8) {
      state.stillT += dt;
      if (state.stillT > DROP_BALL_AFTER) dropBall(state);
    } else {
      state.stillT = 0;
    }
    // Ball stuck behind a goal: restart at once instead of waiting.
    if (ball.owner === null && (ball.x < 55 || ball.x > 1225)) {
      doRestart(state, 'line');
      return;
    }

    const limit = screen === 'extratime' ? ET_LENGTH : HALF_LENGTH;
    if (state.halfElapsed >= limit) {
      if (screen === 'extratime') {
        // Still level after golden-goal time: penalties decide it.
        startPenalty(state);
        return;
      }
      if (state.half === 1) {
        state.screen = 'halftime';
        state.phaseT = 0;
        pushFeed(state, COMMENTARY.halfTime);
        pushEvent(state, 'whistle', { count: 2 });
      } else {
        if (state.score[0] !== state.score[1]) {
          finishMatch(state, state.score[0] > state.score[1] ? 'win' : 'lose',
            state.score[0] > state.score[1] ? 0 : 1);
        } else {
          startExtraTime(state);
        }
      }
    }
    return;
  }

  if (screen === 'penalty') {
    updatePenalty(state, dt);
  }
}

// ---- Penalty shootout: 3 kicks each, then sudden death. ----
export function startPenalty(state) {
  state.screen = 'penalty';
  state.phaseT = 0;
  state.penalty = {
    kicks: [], // {team, scored}
    turn: 0, // 0 = Muddy Boots shoot, 1 = Eagles shoot
    round: 1,
    phase: 'aim', // aim | flying | done
    aimX: 640,
    aimY: 300,
    power: 0.4,
    powerDir: 1,
    keeperZone: 1, // 0 left, 1 centre, 2 right
    result: null, // 'goal' | 'saved' | 'miss'
    timer: 0,
    decided: false,
  };
  pushFeed(state, COMMENTARY.penalty);
  pushEvent(state, 'whistle', { count: 1 });
}

function penaltyZone(x) {
  if (x < 560) return 0;
  if (x > 720) return 2;
  return 1;
}

function resolvePenaltyKick(state) {
  const pen = state.penalty;
  const shooterTeam = pen.turn;
  const keeperTeam = 1 - shooterTeam;
  // The keeper guesses a zone; better keepers guess right more often.
  const diff = { amateur: 0.25, semiPro: 0.35, pro: 0.45 }[state.difficulty];
  const keeperGuessesRight = state.rng.chance(diff);
  pen.keeperZone = keeperGuessesRight ? penaltyZone(pen.aimX) : state.rng.int(0, 2);
  const zone = penaltyZone(pen.aimX);
  const wide = (zone === 0 && pen.aimX < 470) || (zone === 2 && pen.aimX > 810);
  let scored = true;
  if (wide && pen.power > 0.85) {
    pen.result = 'miss';
    scored = false;
  } else if (keeperGuessesRight && pen.keeperZone === zone && pen.power < 0.85) {
    pen.result = 'saved';
    scored = false;
  } else {
    pen.result = 'goal';
  }
  pen.kicks.push({ team: shooterTeam, scored });
  pen.phase = 'flying';
  pen.timer = 0;
  pushEvent(state, scored ? 'cheer' : 'whistle', { count: 1 });
  if (scored) pushFeed(state, `${shooterTeam === 0 ? 'Udin' : 'Rian'} scores from the spot!`);
  else pushFeed(state, pen.result === 'saved' ? 'Saved by the keeper!' : 'Off target! Wide!');
  return scored;
}

function penaltyScore(state, team) {
  return state.penalty.kicks.filter((k) => k.team === team && k.scored).length;
}

function penaltyTaken(state, team) {
  return state.penalty.kicks.filter((k) => k.team === team).length;
}

function updatePenalty(state, dt) {
  const pen = state.penalty;
  if (!pen) return;
  pen.timer += dt;

  if (pen.phase === 'aim') {
    // Power bar oscillates; aim follows the mouse (player) or wanders (AI).
    pen.power += pen.powerDir * dt * 1.4;
    if (pen.power > 1) { pen.power = 1; pen.powerDir = -1; }
    if (pen.power < 0) { pen.power = 0; pen.powerDir = 1; }
    if (pen.turn === 1) {
      // Eagles shoot: the AI picks its spot.
      pen.aimX = 640 + Math.sin(pen.timer * 2.1) * 130;
      pen.aimY = 300 + Math.cos(pen.timer * 1.3) * 40;
      if (pen.timer > 1.6) resolvePenaltyKick(state);
    }
    return;
  }

  if (pen.phase === 'flying' && pen.timer > 1.4) {
    // Next kick, or the shootout is decided.
    const t0 = penaltyTaken(state, 0);
    const t1 = penaltyTaken(state, 1);
    const s0 = penaltyScore(state, 0);
    const s1 = penaltyScore(state, 1);
    let decided = false;
    let winner = null;
    // After three kicks each, the shootout only ends when BOTH teams have
    // taken the same number of kicks (m2): a 4-3 lead after 4-3 kicks
    // decides it, but 4-3 after 4 kicks vs 3 must let the trailing team
    // take its 4th kick first.
    if (t0 >= 3 && t1 >= 3 && t0 === t1) {
      if (s0 !== s1) { decided = true; winner = s0 > s1 ? 0 : 1; }
    } else if (t0 === 3 && t1 === 2) {
      if (s1 + 1 < s0) { decided = true; winner = 0; }
    } else if (t0 === 2 && t1 === 3) {
      if (s0 + 1 < s1) { decided = true; winner = 1; }
    }
    // Sudden death is covered by the equal-kicks branch above: after
    // 4-4, 5-5, ... the first pair with unequal scores decides it.
    if (decided) {
      finishMatch(state, winner === 0 ? 'win' : 'lose', winner);
      state.penalty.finalScore = [s0, s1];
      return;
    }
    pen.turn = pen.turn === 0 ? 1 : 0;
    pen.phase = 'aim';
    pen.timer = 0;
    pen.result = null;
    pen.aimX = 640;
    pen.aimY = 300;
  }
}

// Penalty input from main.js: move the aim, shoot with Space / click.
export function penaltyInput(state, input) {
  const pen = state.penalty;
  if (!pen || pen.phase !== 'aim' || pen.turn !== 0) return;
  const move = input.moveVector();
  if (move) {
    pen.aimX = Math.max(430, Math.min(850, pen.aimX + move.x * 320 * (1 / 60)));
    pen.aimY = Math.max(220, Math.min(400, pen.aimY + move.y * 320 * (1 / 60)));
  }
  const now = performance.now() / 1000;
  if (input.mouseAimed(now)) {
    pen.aimX = Math.max(430, Math.min(850, input.mouse.x));
    pen.aimY = Math.max(220, Math.min(400, input.mouse.y));
  }
  if (input.wasPressed('Space') || input.wasPressed('KeyJ') || input.mouse.leftPressed) {
    resolvePenaltyKick(state);
  }
}

export { formatClock };
