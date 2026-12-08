// players.js — player movement, controlled-player switching, tackles,
// and all AI: teammates, opponents, and both goalkeepers.
//
// Movement model: each AI decision (throttled by the difficulty reaction
// time) picks a target point and a speed; the player then steers toward
// that target every frame, so motion is smooth between decisions.
import {
  CENTRE, CHARGE_TIME, DIFFICULTY, DRIBBLE_FACTOR, DIVE_SPEED, GOAL, KEEPER_LINE_SPEED,
  PENALTY_BOX, PITCH, SPRINT_SPEED,
  STAMINA_DRAIN, STAMINA_MAX, STAMINA_REGEN, TACKLE_RANGE, WALK_SPEED,
} from './config.js';
import { passBall, shootBall, inMud } from './ball.js';
import { ballOwner, pushEvent, teamPlayers } from './state.js';

export function resetFormation(state, kickoffTeam) {
  for (const p of state.players) {
    p.x = p.hx;
    p.y = p.hy;
    p.vx = 0;
    p.vy = 0;
    p.down = 0;
    p.dive = 0;
    p.stagger = 0;
    p.celebrate = 0;
    p.target = null;
    p.targetSpeed = WALK_SPEED;
    // Face the goal you attack: team 0 attacks LEFT, team 1 attacks RIGHT.
    p.face = p.team === 0 ? Math.PI : 0;
  }
  // The kickoff striker stands next to the ball, on his own half of it:
  // team 0 (attacking left) on the right side of the spot, team 1 mirrored.
  const striker = state.players.find((p) => p.team === kickoffTeam && p.role === 'FW');
  if (striker) {
    striker.x = kickoffTeam === 0 ? 665 : 615;
    striker.y = 360;
  }
  // The kickoff taker starts with the ball at his feet (no loose-ball
  // race at the spot); the AI lays it off backward (see aiDecide).
  if (striker) {
    state.ball.owner = striker.id;
    state.ball.lastTouch = kickoffTeam;
  }
  state.ball.owner = null;
  state.ball.x = 640;
  state.ball.y = 360;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.z = 0;
  state.ball.vz = 0;
  state.ball.passTarget = null;
  state.ball.lastTouch = null;
  state.ball.lastShooter = null;
  state.ball.trail.length = 0;
  state.kickoffTeam = kickoffTeam;
  switchControlled(state, striker ? striker.id : 4);
}

export function switchControlled(state, id) {
  const p = state.players[id];
  if (!p || p.role === 'GK') return;
  state.controlledId = id;
}

export function nearestOutfield(state, team, x, y, excludeId = null) {
  let best = null;
  let bestD = Infinity;
  for (const p of state.players) {
    if (p.team !== team || p.role === 'GK' || p.id === excludeId) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { best = p; bestD = d; }
  }
  return best;
}

// --- Roster stat factors (see data.js): SPEED scales move speed,
// MUD RESISTANCE softens the mud slowdown, GRIT helps tackles/stamina. ---
export function speedFactor(p) {
  return 0.85 + 0.06 * (p.stats ? p.stats.speed : 3);
}

function mudFactor(p) {
  if (!p.stats || !inMud(p.x, p.y)) return 1;
  return 1 - (5 - p.stats.mud) * 0.06; // mud 5 -> no slowdown, mud 2 -> 0.82x
}

// Auto-switch: control follows the teammate nearest the ball (never the keeper).
export function autoSwitch(state) {
  const target = nearestOutfield(state, 0, state.ball.x, state.ball.y);
  if (target && target.id !== state.controlledId) {
    state.controlledId = target.id;
  }
}

function setTarget(p, x, y, speed) {
  p.target = { x, y };
  p.targetSpeed = speed;
}

function stepToward(state, p, dt) {
  if (!p.target) return;
  const dx = p.target.x - p.x;
  const dy = p.target.y - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) { p.target = null; return; }
  const step = Math.min(d, (p.targetSpeed || WALK_SPEED) * mudFactor(p) * dt);
  p.x += (dx / d) * step;
  p.y += (dy / d) * step;
  p.face = Math.atan2(dy, dx);
  p.x = Math.max(PITCH.x - 30, Math.min(PITCH.x + PITCH.w + 30, p.x));
  p.y = Math.max(PITCH.y - 20, Math.min(PITCH.y + PITCH.h + 20, p.y));
}

function attackGoalX(p) {
  return p.team === 0 ? PITCH.x : PITCH.x + PITCH.w;
}

function tryTackle(state, p, carrier) {
  const diff = DIFFICULTY[state.difficulty];
  if (p.tackleCd > 0 || p.stagger > 0) return;
  const d = Math.hypot(carrier.x - p.x, carrier.y - p.y);
  if (d > TACKLE_RANGE) return;
  p.tackleCd = diff.tackleCd;
  // A tackle from the front is easier than one from the side.
  // GRIT scales the chance: 0.85 + 0.06 * grit (grit 2 -> 0.97x, grit 5 -> 1.15x).
  const toCarrier = Math.atan2(carrier.y - p.y, carrier.x - p.x);
  const facingDiff = Math.abs(((toCarrier - carrier.face + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
  const chance = Math.min(0.95, (facingDiff < 1.1 ? diff.tackleFront : diff.tackleSide)
    * (0.85 + 0.06 * (p.stats ? p.stats.grit : 3)));
  if (state.rng.chance(chance)) {
    const ball = state.ball;
    ball.owner = null;
    ball.passTarget = null;
    const ang = Math.atan2(carrier.y - p.y, carrier.x - p.x);
    ball.vx = Math.cos(ang) * 180;
    ball.vy = Math.sin(ang) * 180;
    ball.lastTouch = p.team;
    pushEvent(state, 'tackle', { success: true });
  } else {
    p.stagger = 0.4;
    pushEvent(state, 'tackle', { success: false });
  }
}

function aiShootOrPass(state, p) {
  const diff = DIFFICULTY[state.difficulty];
  if (p.aiShotCd > 0) return false; // one shot per carrier run, then rethink
  const goalX = attackGoalX(p);
  const distGoal = Math.hypot(goalX - p.x, 360 - p.y);
  // Shoot when close. A defender only blocks the shot when he stands in
  // the shooting lane (between carrier and goal); a defender merely
  // nearby does not stop a shot. Close in, carriers shoot through
  // traffic rather than recycle the ball forever.
  if (distGoal < diff.oppRange) {
    const goalAngle = Math.atan2(360 - p.y, goalX - p.x);
    let blocked = false;
    for (const opp of state.players) {
      if (opp.team === p.team) continue;
      const dOpp = Math.hypot(opp.x - p.x, opp.y - p.y);
      if (dOpp > 70) continue;
      const aOpp = Math.atan2(opp.y - p.y, opp.x - p.x);
      const laneDiff = Math.abs(((aOpp - goalAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (laneDiff < 0.45) { blocked = true; break; }
    }
    const shootAnyway = distGoal < 170 || state.rng.chance(0.7);
    if (!blocked || shootAnyway) {
      const farPost = p.y < 360 ? GOAL.y1 - 12 : GOAL.y0 + 12;
      const base = Math.atan2(farPost - p.y, goalX - p.x);
      const err = (state.rng.range(-1, 1) * diff.oppError * Math.PI) / 180;
      shootBall(state, p, 0.6 + 0.4 * state.rng.next(), base + err);
      p.aiShotCd = 1.2;
      return true;
    }
  }
  // Pass when really pressed: only when a defender is about to tackle
  // (inside ~26 px). A hair-trigger pass just circulates the ball in
  // midfield and nobody ever reaches shooting range.
  let presser = null;
  let pressD = 26;
  for (const opp of state.players) {
    if (opp.team === p.team) continue;
    const d = Math.hypot(opp.x - p.x, opp.y - p.y);
    if (d < pressD) { presser = opp; pressD = d; }
  }
  if (presser) {
    let best = null;
    let bestScore = -Infinity;
    for (const mate of teamPlayers(state, p.team)) {
      if (mate.id === p.id || mate.role === 'GK') continue;
      let nearestOpp = Infinity;
      for (const opp of state.players) {
        if (opp.team === p.team) continue;
        nearestOpp = Math.min(nearestOpp, Math.hypot(opp.x - mate.x, opp.y - mate.y));
      }
      const toGoal = Math.hypot(attackGoalX(p) - mate.x, 360 - mate.y);
      const roleBonus = mate.role === 'FW' ? 70 : mate.role === 'MF' ? 25 : 0;
      const score = -toGoal + nearestOpp + roleBonus;
      if (score > bestScore) { best = mate; bestScore = score; }
    }
    if (best) { passBall(state, p, best); return true; }
  }
  return false;
}

function aiDecide(state, p) {
  const diff = DIFFICULTY[state.difficulty];
  const ball = state.ball;
  const owner = ballOwner(state);
  const speed = WALK_SPEED * diff.aiSpeed * speedFactor(p);
  const goalX = attackGoalX(p);
  const ownGoalX = p.team === 0 ? PITCH.x + PITCH.w : PITCH.x;

  if (owner && owner.id === p.id) {
    // Kickoff lay-off: right after a kickoff the taker passes backward
    // instead of running straight at goal, so matches are built up from
    // the back rather than decided by a kickoff rush. Only applies in
    // the first 2 s of play while the taker is still at the centre spot.
    if (state.phaseT < 2 && p.team === state.kickoffTeam
      && Math.hypot(p.x - CENTRE.x, p.y - CENTRE.y) < 80) {
      let back = null;
      let backD = -Infinity;
      for (const mate of teamPlayers(state, p.team)) {
        if (mate.id === p.id || mate.role === 'GK') continue;
        const toGoal = Math.hypot(attackGoalX(p) - mate.x, 360 - mate.y);
        if (toGoal > backD) { back = mate; backD = toGoal; }
      }
      if (back) { passBall(state, p, back); return; }
    }
    // I have the ball: shoot, pass, or dribble at goal.
    if (!aiShootOrPass(state, p)) {
      let ty = 360;
      let nearestOpp = null;
      let nearestD = 40;
      for (const opp of state.players) {
        if (opp.team === p.team) continue;
        const d = Math.hypot(opp.x - p.x, opp.y - p.y);
        if (d < nearestD) { nearestOpp = opp; nearestD = d; }
      }
      if (nearestOpp) ty += p.y < nearestOpp.y ? -50 : 50; // sidestep
      setTarget(p, goalX, ty, speed * DRIBBLE_FACTOR);
    }
    return;
  }

  if (owner && owner.team === p.team) {
    // Teammate has it: open up into space.
    const mate = owner;
    let tx = p.hx + (goalX - p.hx) * 0.25;
    let ty = p.hy;
    if (p.role === 'FW' && (p.team === 0 ? mate.x < 400 : mate.x > 880)) {
      tx = goalX - (p.team === 0 ? 120 : -120);
      ty = 360;
    }
    const dCarrier = Math.hypot(p.x - mate.x, p.y - mate.y);
    if (dCarrier < 110) {
      tx = p.x + (p.x - mate.x);
      ty = p.y + (p.y - mate.y);
    }
    setTarget(p, tx, ty, speed * 0.85);
    return;
  }

  if (owner && owner.team !== p.team) {
    // Defending: nearest presses, others mark goal-side.
    const mates = teamPlayers(state, p.team).filter((m) => m.role !== 'GK');
    let nearest = mates[0];
    let nearestD = Infinity;
    for (const m of mates) {
      const d = Math.hypot(m.x - owner.x, m.y - owner.y);
      if (d < nearestD) { nearest = m; nearestD = d; }
    }
    if (nearest.id === p.id) {
      setTarget(p, owner.x + (ownGoalX > owner.x ? 10 : -10), owner.y, speed);
      tryTackle(state, p, owner);
    } else {
      // Mark: sit between the nearest opponent and my goal.
      let mark = null;
      let markD = Infinity;
      for (const opp of state.players) {
        if (opp.team === p.team || opp.role === 'GK') continue;
        const d = Math.hypot(opp.x - p.x, opp.y - p.y);
        if (d < markD) { mark = opp; markD = d; }
      }
      if (mark) {
        setTarget(p, mark.x + (ownGoalX > mark.x ? 60 : -60), mark.y, speed * 0.9);
      } else {
        setTarget(p, p.hx, p.hy, speed * 0.8);
      }
    }
    return;
  }

  // Loose ball: nearest chases, the rest go home.
  const mates = teamPlayers(state, p.team).filter((m) => m.role !== 'GK');
  let nearest = mates[0];
  let nearestD = Infinity;
  for (const m of mates) {
    const d = Math.hypot(m.x - ball.x, m.y - ball.y);
    if (d < nearestD) { nearest = m; nearestD = d; }
  }
  if (nearest.id === p.id) {
    setTarget(p, ball.x + ball.vx * 0.3, ball.y + ball.vy * 0.3, speed);
  } else {
    setTarget(p, p.hx, p.hy, speed * 0.8);
  }
}

function updateKeeper(state, p, dt) {
  const diff = DIFFICULTY[state.difficulty];
  const ball = state.ball;
  // The keeper guards his OWN goal: team 0 (Muddy Boots) defends the
  // RIGHT goal, team 1 (Golden Eagles) defends the LEFT goal. (Before
  // this fix the sides were inverted: each keeper stood in the goal his
  // own team attacks, caught his own team's shots, and goal kicks
  // teleported across the pitch.)
  const lineX = p.team === 0 ? PITCH.x + PITCH.w - 14 : PITCH.x + 14;
  const owner = ballOwner(state);

  // Keeper distribution after a catch.
  if (owner && owner.id === p.id) {
    p.catchT -= dt;
    if (p.catchT <= 0) {
      const df = state.players.find((m) => m.team === p.team && m.role === 'DF');
      if (df) passBall(state, p, df);
      else {
        ball.owner = null;
        // Punt upfield, away from the goal you defend.
        ball.vx = p.team === 0 ? -220 : 220;
        ball.vy = 0;
      }
    }
    return;
  }

  // Dive at an incoming shot: predict where it crosses the goal line.
  // A shot at my goal travels toward my line: +x for team 0 (right
  // goal), -x for team 1 (left goal).
  // Dive at an incoming shot: predict where it crosses the goal line.
  // The dive only starts once the ball is within 200 px, so a well
  // placed far-post shot can beat the keeper — a keeper who always
  // arrived in time made every set shot unsavable-or-saved and killed
  // open-play goals.
  const towardMe = (p.team === 0 && ball.vx > 0) || (p.team === 1 && ball.vx < 0);
  const speed = Math.hypot(ball.vx, ball.vy);
  if (ball.owner === null && towardMe && speed > 250) {
    const distToLine = Math.abs(ball.x - lineX);
    if (distToLine < 200 && ball.vx !== 0) {
      const t = distToLine / Math.abs(ball.vx);
      const yAtLine = ball.y + ball.vy * t;
      if (Math.abs(yAtLine - p.y) < diff.keeperSave
        && yAtLine > GOAL.y0 - 20 && yAtLine < GOAL.y1 + 20) {
        p.dive = 0.5;
        // The keeper reads the shot but not perfectly: a ±22 px error
        // on the dive target means a well-placed shot sometimes beats
        // him even when he dives the right way. Without it the keeper
        // was position-perfect and stopped ~91% of shots on target.
        p.diveY = yAtLine + state.rng.range(-35, 35);
      }
    }
  }
  if (p.dive > 0) {
    p.dive -= dt;
    const dy = p.diveY - p.y;
    const step = Math.min(Math.abs(dy), DIVE_SPEED * dt);
    p.y += Math.sign(dy) * step;
    return;
  }

  // Shuffle along the line, tracking the ball; step out when it is close.
  let targetY = 360 + (ball.y - 360) * 0.5;
  targetY = Math.max(310, Math.min(410, targetY));
  let targetX = lineX;
  const inMyBox = p.team === 0
    ? ball.x > PITCH.x + PITCH.w - PENALTY_BOX.depth && ball.y > PENALTY_BOX.y0 && ball.y < PENALTY_BOX.y1
    : ball.x < PITCH.x + PENALTY_BOX.depth && ball.y > PENALTY_BOX.y0 && ball.y < PENALTY_BOX.y1;
  if (inMyBox) {
    const dist = Math.abs(ball.x - lineX);
    // Step out toward the pitch: -x for team 0 (right goal), +x for team 1.
    if (dist < 120) targetX = lineX + (p.team === 0 ? -26 : 26);
  }
  const lineSpeed = KEEPER_LINE_SPEED * speedFactor(p);
  const dy = targetY - p.y;
  p.y += Math.sign(dy) * Math.min(Math.abs(dy), lineSpeed * dt);
  const dx = targetX - p.x;
  p.x += Math.sign(dx) * Math.min(Math.abs(dx), lineSpeed * dt);
}

// Aim for a shot: the mouse cursor when recently moved, else the facing dir.
function aimAngle(state, input, from) {
  const now = performance.now() / 1000;
  if (input.mouseAimed(now)) {
    return Math.atan2(input.mouse.y - from.y, input.mouse.x - from.x);
  }
  return from.face;
}

// Controlled-player shooting and passing (keyboard + mouse).
function updateControlled(state, p, dt, input) {
  const ball = state.ball;
  const isCarrier = ball.owner === p.id;
  const move = input.moveVector();
  const sprinting = (input.isDown('ShiftLeft') || input.isDown('ShiftRight'))
    && state.stamina > 10 && move;
  const speed = (sprinting ? SPRINT_SPEED : WALK_SPEED)
    * (isCarrier ? DRIBBLE_FACTOR : 1) * speedFactor(p) * mudFactor(p);
  // GRIT slows the sprint drain: 1.15 - 0.06 * grit (grit 2 -> 1.03x, grit 5 -> 0.85x).
  if (sprinting) state.stamina = Math.max(0, state.stamina - STAMINA_DRAIN * (1.15 - 0.06 * (p.stats ? p.stats.grit : 3)) * dt);
  else state.stamina = Math.min(STAMINA_MAX, state.stamina + STAMINA_REGEN * dt);

  if (move) {
    p.x += move.x * speed * dt;
    p.y += move.y * speed * dt;
    p.face = Math.atan2(move.y, move.x);
    p.x = Math.max(PITCH.x - 30, Math.min(PITCH.x + PITCH.w + 30, p.x));
    p.y = Math.max(PITCH.y - 20, Math.min(PITCH.y + PITCH.h + 20, p.y));
  }

  if (!isCarrier) {
    state.charging = false;
    state.charge = 0;
    return;
  }
  if (p.shootCd > 0) return;

  // Charge a shot with Space / J / right mouse, release to shoot.
  const chargingKey = input.isDown('Space') || input.isDown('KeyJ') || input.mouse.right;
  if (chargingKey && !state.charging) {
    state.charging = true;
    state.charge = 0;
  }
  if (state.charging) {
    state.charge = Math.min(1, state.charge + dt / CHARGE_TIME);
    const releasedKey = input.wasReleased('Space') || input.wasReleased('KeyJ');
    const releasedMouse = !input.mouse.right && !input.isDown('Space') && !input.isDown('KeyJ');
    if ((releasedKey || releasedMouse) && state.charge > 0.05) {
      const power = Math.max(0.15, state.charge);
      const goalX = p.team === 0 ? PITCH.x : PITCH.x + PITCH.w;
      const farPost = p.y < 360 ? GOAL.y1 - 12 : GOAL.y0 + 12;
      const goalAngle = Math.atan2(farPost - p.y, goalX - p.x);
      const mouseAim = input.mouseAimed(performance.now() / 1000);
      const base = mouseAim ? aimAngle(state, input, p) : goalAngle;
      const err = state.rng.range(-1, 1) * (2 + 10 * power * power) * (Math.PI / 180);
      shootBall(state, p, power, base + err);
      state.charging = false;
      state.charge = 0;
    }
  }

  // Pass with K / X / left click, toward the aim direction.
  const passPressed = input.wasPressed('KeyK') || input.wasPressed('KeyX') || input.mouse.leftPressed;
  if (passPressed && !state.charging) {
    const angle = aimAngle(state, input, p);
    let best = null;
    let bestScore = -Infinity;
    for (const mate of teamPlayers(state, p.team)) {
      if (mate.id === p.id || mate.role === 'GK') continue;
      const dx = mate.x - p.x;
      const dy = mate.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const a = Math.atan2(dy, dx);
      const diffA = Math.abs(((a - angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const score = -diffA * 100 - d * 0.1;
      if (diffA < 0.9 && score > bestScore) { best = mate; bestScore = score; }
    }
    if (!best) best = nearestOutfield(state, p.team, p.x, p.y, p.id);
    // The fallback excludes the carrier himself: nearestOutfield with
    // excludeId can never return the carrier, so a pass always happens.
    if (best) passBall(state, p, best);
  }
}

export function updatePlayers(state, dt, input) {
  const controlled = state.players[state.controlledId];
  for (const p of state.players) {
    if (p.down > 0) p.down -= dt;
    if (p.stagger > 0) p.stagger -= dt;
    if (p.tackleCd > 0) p.tackleCd -= dt;
    if (p.parryCd > 0) p.parryCd -= dt;
    if (p.shootCd > 0) p.shootCd -= dt;
    if (p.aiShotCd > 0) p.aiShotCd -= dt;
    if (p.celebrate > 0) p.celebrate -= dt;
    p.bob += dt * 6;
  }

  const live = state.screen === 'play' || state.screen === 'extratime';
  // Idle assist: when the human has not touched the controls for 2 seconds,
  // the controlled player is driven by the AI like any teammate.
  const idle = state.time - (state.lastInputT ?? -10) > 2;
  for (const p of state.players) {
    if (p.down > 0 || p.stagger > 0) continue;
    if (p.role === 'GK') {
      if (live) updateKeeper(state, p, dt);
      continue;
    }
    if (live && controlled && p.id === controlled.id && !idle) {
      updateControlled(state, p, dt, input);
      continue;
    }
    if (!live) continue;
    // AI thinks on a staggered timer; steering runs every frame.
    p.decideT -= dt;
    if (p.decideT <= 0) {
      p.decideT = DIFFICULTY[state.difficulty].reaction;
      aiDecide(state, p);
    }
    if (!p.target) setTarget(p, p.hx, p.hy, WALK_SPEED * 0.8); // anti-idle
    stepToward(state, p, dt);
  }
}
