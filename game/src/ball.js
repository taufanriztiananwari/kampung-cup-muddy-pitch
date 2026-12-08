// ball.js — ball physics, dribbling, possession, post bounces, goal checks.
// The ball never reads input or audio directly; it reports through events.
import {
  BALL_R, CENTRE, DIFFICULTY, FRICTION_GRASS, FRICTION_MUD, GOAL, MUD_PATCHES,
  PASS_SPEED, PITCH, POSSESSION_MAX_SPEED, POSSESSION_RANGE,
  PUDDLE, SHOT_BASE_SPEED, SHOT_POWER_SPEED,
} from './config.js';
import { pushEvent } from './state.js';

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}

// True when a point sits on a mud patch or in the puddle (slows players
// and the ball). Exported: players.js needs the same test for the
// MUD RESISTANCE stat.
export function inMud(x, y) {
  for (const m of MUD_PATCHES) {
    const dx = (x - m.x) / m.rx;
    const dy = (y - m.y) / m.ry;
    if (dx * dx + dy * dy < 1) return true;
  }
  const dx = (x - PUDDLE.x) / PUDDLE.rx;
  const dy = (y - PUDDLE.y) / PUDDLE.ry;
  return dx * dx + dy * dy < 1;
}

// Launch the ball from a player's foot. Power 0..1, angle in radians.
// The shooter's POWER stat scales the shot: 0.85 + 0.06 * power
// (power 2 -> 0.97x, power 5 -> 1.15x).
export function shootBall(state, player, power, angle) {
  const ball = state.ball;
  const powerFactor = 0.85 + 0.06 * (player.stats ? player.stats.power : 3);
  const speed = (SHOT_BASE_SPEED + SHOT_POWER_SPEED * power) * powerFactor;
  ball.owner = null;
  ball.passTarget = null;
  ball.vx = Math.cos(angle) * speed;
  ball.vy = Math.sin(angle) * speed;
  ball.lastTouch = player.team;
  ball.lastShooter = player.id;
  ball.z = 0;
  ball.vz = power > 0.7 ? 90 + 60 * power : 0; // hard shots lift off briefly
  player.shootCd = 0.35;
  state.stats.shots[player.team]++;
  pushEvent(state, 'kick', { power });
}

export function passBall(state, from, target) {
  const ball = state.ball;
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  ball.owner = null;
  ball.passTarget = target.id;
  ball.vx = (dx / dist) * PASS_SPEED;
  ball.vy = (dy / dist) * PASS_SPEED;
  ball.lastTouch = from.team;
  ball.z = 0;
  ball.vz = 0;
  pushEvent(state, 'pass', {});
}

// A free ball that reaches its pass target slows and is trapped.
function checkPassArrival(state) {
  const ball = state.ball;
  if (ball.passTarget === null || ball.owner !== null) return;
  const target = state.players[ball.passTarget];
  if (!target) { ball.passTarget = null; return; }
  const d = Math.hypot(ball.x - target.x, ball.y - target.y);
  if (d < 28) {
    ball.vx *= 0.25;
    ball.vy *= 0.25;
    ball.owner = target.id;
    ball.passTarget = null;
    ball.lastTouch = target.team;
    target.catchT = 0;
  }
}

function bounceOffPost(state) {
  const ball = state.ball;
  const posts = [
    { x: PITCH.x, y: GOAL.y0 }, { x: PITCH.x, y: GOAL.y1 },
    { x: PITCH.x + PITCH.w, y: GOAL.y0 }, { x: PITCH.x + PITCH.w, y: GOAL.y1 },
  ];
  for (const post of posts) {
    const dx = ball.x - post.x;
    const dy = ball.y - post.y;
    const d = Math.hypot(dx, dy);
    const min = BALL_R + GOAL.postR;
    if (d < min && d > 0.01) {
      const nx = dx / d;
      const ny = dy / d;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) {
        ball.vx -= 2 * dot * nx * 0.65;
        ball.vy -= 2 * dot * ny * 0.65;
        ball.vx *= 0.65;
        ball.vy *= 0.65;
        ball.x = post.x + nx * (min + 0.5);
        ball.y = post.y + ny * (min + 0.5);
        pushEvent(state, 'post', { x: post.x, y: post.y });
      }
    }
  }
}

// Keeper catch / parry when the ball reaches the goalkeeper.
function keeperContact(state) {
  const ball = state.ball;
  // The keeper is the only one who can play an airborne ball. The
  // threshold is 45, not 20: with the shot chip (vz up to 150) the ball
  // peaks at z = 43, so a 20 threshold let every hard shot from 150-800 px
  // sail over a perfectly positioned keeper (verified: 6/6 power-0.9
  // shots from 330-420 px scored untouched). 45 keeps the chip visible
  // while letting the keeper challenge every shot the game can produce.
  if (ball.owner !== null || ball.z > 45) return;
  for (const keeper of state.players) {
    if (keeper.role !== 'GK') continue;
    const d = Math.hypot(ball.x - keeper.x, ball.y - keeper.y);
    if (d > 15 || keeper.down > 0) continue;
    const speed = ballSpeed(ball);
    const diff = DIFFICULTY[state.difficulty];
    // movingAtGoal is true when the ball travels TOWARD the goal this
    // keeper defends: team 0 defends the RIGHT goal (vx > 0), team 1
    // defends the LEFT goal (vx < 0). This sign was already right — the
    // inversion lived in the keeper's position (players.js), not here.
    // A ball moving away from the goal is collected, never parried.
    const movingAtGoal = (keeper.team === 0 && ball.vx > 0) || (keeper.team === 1 && ball.vx < 0);
    if (speed < diff.keeperCatch || !movingAtGoal) {
      ball.owner = keeper.id;
      ball.lastTouch = keeper.team;
      ball.vx = 0;
      ball.vy = 0;
      keeper.catchT = 0.6; // keeper holds, then distributes
      pushEvent(state, 'catch', { team: keeper.team });
      return;
    }
    if (keeper.parryCd <= 0 && movingAtGoal) {
      // Parry: ball bounces back out with a random deflection.
      // The save knocks the ball down (z = 0) so play can resume at once.
      ball.vx = -ball.vx * 0.45;
      ball.vy = ball.vy * 0.45 + state.rng.range(-140, 140);
      ball.z = 0;
      ball.vz = 0;
      ball.lastTouch = keeper.team;
      keeper.down = 0.8; // keeper sprawls on the ground
      keeper.parryCd = 1.2;
      pushEvent(state, 'save', { team: keeper.team });
      return;
    }
  }
}

export function updateBall(state, dt) {
  const ball = state.ball;
  // Dribbling: the ball rides 16 px ahead of its carrier.
  if (ball.owner !== null) {
    const carrier = state.players[ball.owner];
    if (!carrier) { ball.owner = null; return; }
    ball.x = carrier.x + Math.cos(carrier.face) * 16;
    ball.y = carrier.y + Math.sin(carrier.face) * 16;
    ball.vx = 0;
    ball.vy = 0;
    ball.z = 0;
    ball.vz = 0;
    ball.trail.length = 0;
    return;
  }

  const k = inMud(ball.x, ball.y) ? FRICTION_MUD : FRICTION_GRASS;
  const decay = Math.exp(-k * dt);
  ball.vx *= decay;
  ball.vy *= decay;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const speed = ballSpeed(ball);
  if (speed < 8) { ball.vx = 0; ball.vy = 0; }

  // Chip height: gravity pulls the ball back down.
  if (ball.z > 0 || ball.vz > 0) {
    ball.vz -= 260 * dt;
    ball.z += ball.vz * dt;
    if (ball.z <= 0) { ball.z = 0; ball.vz = 0; }
  }

  // Motion trail for fast balls.
  if (speed > 300) {
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 8) ball.trail.shift();
  } else if (ball.trail.length > 0) {
    ball.trail.shift();
  }

  bounceOffPost(state);
  checkPassArrival(state);
  keeperContact(state);

  // Free-ball possession: a slow ball near a foot is trapped.
  if (ball.owner === null && ball.z === 0 && speed < POSSESSION_MAX_SPEED) {
    let best = null;
    let bestD = POSSESSION_RANGE;
    for (const p of state.players) {
      if (p.down > 0) continue;
      const d = Math.hypot(ball.x - p.x, ball.y - p.y);
      if (d < bestD) { best = p; bestD = d; }
    }
    if (best) {
      ball.owner = best.id;
      ball.lastTouch = best.team;
      ball.passTarget = null;
    }
  }
}

// True goal: ball centre fully past the goal line BETWEEN the posts, loose.
export function checkGoal(state) {
  const ball = state.ball;
  if (ball.owner !== null) return null;
  if (ball.y > GOAL.y0 && ball.y < GOAL.y1) {
    if (ball.x < PITCH.x - BALL_R) return 0; // into the left goal: Muddy Boots score
    if (ball.x > PITCH.x + PITCH.w + BALL_R) return 1; // right goal: Eagles score
  }
  return null;
}

// Where the ball left the field, if it did: throw / corner / goalKick.
export function checkOutOfBounds(state) {
  const ball = state.ball;
  if (ball.owner !== null) return null;
  if (ball.y < PITCH.y || ball.y > PITCH.y + PITCH.h) return { kind: 'throw' };
  if (ball.x < PITCH.x || ball.x > PITCH.x + PITCH.w) {
    const pastLine = ball.x < PITCH.x - BALL_R || ball.x > PITCH.x + PITCH.w + BALL_R;
    if (!pastLine) return null;
    if (ball.y > GOAL.y0 && ball.y < GOAL.y1) return null; // goal — handled elsewhere
    return { kind: 'line' };
  }
  return null;
}

export function resetBallToCentre(state) {
  const ball = state.ball;
  ball.x = CENTRE.x;
  ball.y = CENTRE.y;
  ball.vx = 0;
  ball.vy = 0;
  ball.z = 0;
  ball.vz = 0;
  ball.owner = null;
  ball.passTarget = null;
  ball.lastTouch = null;
  ball.lastShooter = null;
  ball.trail.length = 0;
}
