// effects.js — particles (confetti, mud spray), screen shake, crowd jumps.
// A fixed-size pool (< 200 particles) so the frame cost stays flat.
import { VIEW } from './config.js';

const CONFETTI_COLORS = ['#f5c542', '#ff7a1a', '#ffffff', '#3fae4a', '#5a7fa8', '#e84a5f'];
const MAX_PARTICLES = 200;

export function spawnConfetti(state, x, y, count) {
  for (let i = 0; i < count; i++) {
    if (state.particles.length >= MAX_PARTICLES) return;
    state.particles.push({
      kind: 'confetti',
      x, y,
      vx: state.rng.range(-160, 160),
      vy: state.rng.range(-260, -40),
      rot: state.rng.range(0, Math.PI * 2),
      vr: state.rng.range(-6, 6),
      life: state.rng.range(1.2, 2.2),
      maxLife: 2.2,
      color: CONFETTI_COLORS[state.rng.int(0, CONFETTI_COLORS.length - 1)],
      size: state.rng.range(4, 8),
    });
  }
}

export function spawnMud(state, x, y) {
  if (state.particles.length >= MAX_PARTICLES) return;
  state.particles.push({
    kind: 'mud',
    x, y,
    vx: state.rng.range(-40, 40),
    vy: state.rng.range(-60, -10),
    rot: 0, vr: 0,
    life: 0.5, maxLife: 0.5,
    color: '#6b4e2e',
    size: state.rng.range(2, 4),
  });
}

export function spawnSpark(state, x, y) {
  for (let i = 0; i < 6; i++) {
    if (state.particles.length >= MAX_PARTICLES) return;
    state.particles.push({
      kind: 'spark',
      x, y,
      vx: state.rng.range(-120, 120),
      vy: state.rng.range(-120, 120),
      rot: 0, vr: 0,
      life: 0.3, maxLife: 0.3,
      color: '#ffffff',
      size: 2,
    });
  }
}

export function addShake(state, magnitude) {
  state.shake = Math.max(state.shake, magnitude);
}

export function shakeOffset(state) {
  if (state.shake <= 0.1) return { x: 0, y: 0 };
  return {
    x: state.rng.range(-state.shake, state.shake),
    y: state.rng.range(-state.shake, state.shake),
  };
}

export function updateEffects(state, dt) {
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 22);
  if (state.crowdJump > 0) state.crowdJump -= dt;
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) { state.particles.splice(i, 1); continue; }
    if (p.kind === 'confetti') p.vy += 320 * dt; // flutter down
    if (p.kind === 'mud') p.vy += 200 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    if (p.y > VIEW.H) { p.y = VIEW.H; p.vy = 0; p.vx *= 0.9; }
  }
}

export function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.kind === 'confetti') ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    else ctx.beginPath(), ctx.arc(0, 0, p.size, 0, Math.PI * 2), ctx.fill();
    ctx.restore();
  }
}
