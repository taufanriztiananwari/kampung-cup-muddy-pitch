// pitch.js — draws everything on the canvas: the floodlit village pitch,
// stands and crowd, goals with nets, players, the ball, and effects.
// The static pitch layer is pre-rendered once to an offscreen canvas;
// only players, ball, crowd dots and particles are drawn per frame.
import {
  CENTRE, CORNER_R, FLOODLIGHTS, GOAL, GOAL_AREA, MUD_PATCHES,
  PALETTE, PENALTY_BOX, PENALTY_SPOT, PITCH, PUDDLE, VIEW,
} from './config.js';
import { ADS, COACH } from './data.js';
import { drawChibiFront, drawChibiTop, drawNameLabel } from './characters.js';
import { getSprite } from './sprites.js';
import { mulberry32 } from './random.js';
import { drawParticles, shakeOffset } from './effects.js';

const BALL_R = 7;

let staticLayer = null;
let crowdDots = null;

function buildCrowd() {
  // Fixed crowd layout from a fixed seed — identical in every run.
  // Each spectator is a tiny person (head + shoulders), not a dot, so the
  // stands read as a crowd instead of confetti at small sizes.
  const rng = mulberry32(7);
  const dots = [];
  const skins = ['#c98d5f', '#d9a06a', '#a06a42', '#e8b98a'];
  for (let i = 0; i < 260; i++) {
    const top = i < 130;
    dots.push({
      x: 40 + rng() * 1200,
      y: top ? 12 + rng() * 62 : 638 + rng() * 62,
      c: ['#e84a5f', '#f5c542', '#5a7fa8', '#ffffff', '#ff7a1a', '#3fae4a'][Math.floor(rng() * 6)],
      skin: skins[Math.floor(rng() * skins.length)],
      phase: rng() * Math.PI * 2,
      top,
    });
  }
  return dots;
}

function drawStatic(ctx) {
  // Night sky beyond the stands.
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);

  // Stands: dark bands top and bottom with seat rows.
  ctx.fillStyle = PALETTE.stand;
  ctx.fillRect(0, 0, VIEW.W, 88);
  ctx.fillRect(0, 632, VIEW.W, 88);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 14; y < 84; y += 14) ctx.fillRect(0, y, VIEW.W, 2);
  for (let y = 646; y < 716; y += 14) ctx.fillRect(0, y, VIEW.W, 2);

  // Bunting strung along both stands.
  const flagColors = ['#e84a5f', '#f5c542', '#3fae4a', '#5a7fa8', '#ff7a1a'];
  for (let i = 0; i < 5; i++) {
    const x0 = 60 + i * 250;
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(x0, 88);
    ctx.lineTo(x0 + 22, 88);
    ctx.lineTo(x0 + 11, 102);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x0, 632);
    ctx.lineTo(x0 + 22, 632);
    ctx.lineTo(x0 + 11, 618);
    ctx.closePath();
    ctx.fill();
  }

  // Mowing stripes.
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.grassLight : PALETTE.grassDark;
    ctx.fillRect(PITCH.x + (i * PITCH.w) / 10, PITCH.y, PITCH.w / 10, PITCH.h);
  }

  // Mud patches and the puddle.
  for (const m of MUD_PATCHES) {
    ctx.fillStyle = PALETTE.mud;
    ctx.beginPath();
    ctx.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.ellipse(m.x + 8, m.y + 5, m.rx * 0.6, m.ry * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.puddle;
  ctx.beginPath();
  ctx.ellipse(PUDDLE.x, PUDDLE.y, PUDDLE.rx, PUDDLE.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(PUDDLE.x - 10, PUDDLE.y - 6, PUDDLE.rx * 0.45, PUDDLE.ry * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pitch lines.
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath();
  ctx.moveTo(CENTRE.x, PITCH.y);
  ctx.lineTo(CENTRE.x, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, CENTRE.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.line;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, 4, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes, goal areas, spots, arcs.
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(
      side === 0 ? gx : gx - PENALTY_BOX.depth,
      PENALTY_BOX.y0, PENALTY_BOX.depth, PENALTY_BOX.y1 - PENALTY_BOX.y0,
    );
    ctx.strokeRect(
      side === 0 ? gx : gx - GOAL_AREA.depth,
      GOAL_AREA.y0, GOAL_AREA.depth, GOAL_AREA.y1 - GOAL_AREA.y0,
    );
    const spotX = side === 0 ? PENALTY_SPOT.leftX : PENALTY_SPOT.rightX;
    ctx.beginPath();
    ctx.arc(spotX, PENALTY_SPOT.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(spotX, PENALTY_SPOT.y, 52, side === 0 ? -1.1 : Math.PI - 1.1, side === 0 ? 1.1 : Math.PI + 1.1);
    ctx.stroke();
  }

  // Corner arcs.
  for (const [cx, cy, a0, a1] of [
    [PITCH.x, PITCH.y, 0, Math.PI / 2],
    [PITCH.x + PITCH.w, PITCH.y, Math.PI / 2, Math.PI],
    [PITCH.x + PITCH.w, PITCH.y + PITCH.h, Math.PI, Math.PI * 1.5],
    [PITCH.x, PITCH.y + PITCH.h, Math.PI * 1.5, Math.PI * 2],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, CORNER_R, a0, a1);
    ctx.stroke();
  }

  // Corner flags.
  ctx.fillStyle = '#f5c542';
  for (const [cx, cy] of [
    [PITCH.x, PITCH.y], [PITCH.x + PITCH.w, PITCH.y],
    [PITCH.x, PITCH.y + PITCH.h], [PITCH.x + PITCH.w, PITCH.y + PITCH.h],
  ]) {
    ctx.fillRect(cx - 1, cy - 16, 2, 16);
    ctx.beginPath();
    ctx.moveTo(cx + 1, cy - 16);
    ctx.lineTo(cx + 12, cy - 12);
    ctx.lineTo(cx + 1, cy - 8);
    ctx.closePath();
    ctx.fill();
  }

  // Goals: net box behind each line, mesh, posts, crossbar glow.
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const out = side === 0 ? -GOAL.depth : GOAL.depth;
    ctx.fillStyle = 'rgba(245,245,240,0.10)';
    ctx.fillRect(
      side === 0 ? gx + out : gx,
      GOAL.y0, GOAL.depth, GOAL.y1 - GOAL.y0,
    );
    ctx.strokeStyle = 'rgba(245,245,240,0.55)';
    ctx.lineWidth = 1;
    for (let y = GOAL.y0; y <= GOAL.y1; y += 12) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + out, y);
      ctx.stroke();
    }
    for (let x = 0; x <= GOAL.depth; x += 10) {
      ctx.beginPath();
      ctx.moveTo(gx + (side === 0 ? -x : x), GOAL.y0);
      ctx.lineTo(gx + (side === 0 ? -x : x), GOAL.y1);
      ctx.stroke();
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(
      side === 0 ? gx - GOAL.depth : gx,
      GOAL.y0, GOAL.depth, GOAL.y1 - GOAL.y0,
    );
    ctx.fillStyle = '#ffffff';
    for (const py of [GOAL.y0, GOAL.y1]) {
      ctx.beginPath();
      ctx.arc(gx, py, GOAL.postR + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Ad boards along both touchlines. The top row splits into two clusters
  // left and right of the centre scoreboard, so no board hides behind it.
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 6; i++) {
    const x = PITCH.x + 90 + i * 185;
    ctx.fillStyle = i % 2 === 0 ? '#101418' : '#f5c542';
    ctx.fillRect(x, PITCH.y + PITCH.h + 1, 170, 8);
    ctx.fillStyle = i % 2 === 0 ? '#f5c542' : '#101418';
    ctx.fillText(ADS[(i + 3) % ADS.length], x + 85, PITCH.y + PITCH.h + 5);
  }
  // Top ad boards: two measured clusters left and right of the HUD
  // (scoreboard x 361..919, stamina bar x 530..750, HUD bottom y 93).
  // Each board is sized to its label (text width + padding) with an
  // even gap, so no two labels can touch — the old fixed 100 px boards
  // were narrower than labels like 'KAMPUNG CUP 2026' and the texts
  // overlapped, and a single centred row runs under the stamina bar.
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  {
    const gap = 12;
    const pad = 8;
    const by = PITCH.y - 11;
    const bh = 10;
    const widths = ADS.map((label) => ctx.measureText(label).width + pad * 2);
    // Left cluster (first 3 boards), right-aligned to x = 520.
    const leftTotal = widths[0] + widths[1] + widths[2] + gap * 2;
    let bx = 520 - leftTotal;
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#101418' : '#f5c542';
      ctx.fillRect(bx, by, widths[i], bh);
      ctx.fillStyle = i % 2 === 0 ? '#f5c542' : '#101418';
      ctx.fillText(ADS[i], bx + widths[i] / 2, by + 5);
      bx += widths[i] + gap;
    }
    // Right cluster (last 3 boards), left-aligned at x = 760.
    bx = 760;
    for (let i = 3; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#101418' : '#f5c542';
      ctx.fillRect(bx, by, widths[i], bh);
      ctx.fillStyle = i % 2 === 0 ? '#f5c542' : '#101418';
      ctx.fillText(ADS[i], bx + widths[i] / 2, by + 5);
      bx += widths[i] + gap;
    }
  }
}

function drawCrowd(ctx, state, t) {
  for (const dot of crowdDots) {
    const jump = state.crowdJump > 0 ? Math.abs(Math.sin(t * 9 + dot.phase)) * 7 : 0;
    const sway = Math.sin(t * 1.6 + dot.phase) * 1.2;
    const x = dot.x + sway;
    const y = dot.y - jump;
    // Tiny person: coloured shoulders + skin head.
    ctx.fillStyle = dot.c;
    ctx.beginPath();
    ctx.arc(x, y + 2, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dot.skin;
    ctx.beginPath();
    ctx.arc(x, y - 2.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Players are procedural chibi characters (characters.js): body, head,
// hair, jersey and one signature accessory each, plus the name below.
function drawPlayer(ctx, state, p, t) {
  drawChibiTop(ctx, p, t, state.controlledId === p.id && p.team === 0);
}

// Pak RT, the Muddy Boots coach, stands on the bottom sideline pointing
// at the pitch. He is never a player (see data.js COACH). Putaran 3: the
// illustrated sprite (already pointing) replaces the procedural figure;
// the procedural figure stays as fallback until the sprite is loaded.
function drawCoach(ctx, state, t) {
  const x = 640;
  const y = 652;
  const img = getSprite('pakrt');
  if (img) {
    const h = 100;
    const w = img.naturalWidth * (h / img.naturalHeight);
    ctx.save();
    ctx.translate(x, y);
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
  } else {
    const s = 1.05;
    const wave = Math.sin(t * 2) * 2;
    ctx.save();
    ctx.translate(x, y);
    // Pointing arm toward the pitch.
    ctx.strokeStyle = COACH.look.skin;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16 * s, -8 * s);
    ctx.lineTo(30 * s, -26 * s + wave);
    ctx.stroke();
    drawChibiFront(ctx, COACH.look, 0, 0, s, 0);
    ctx.restore();
  }
  drawNameLabel(ctx, 'PAK RT · COACH', x, y + 36);
}

function drawBall(ctx, state) {
  const ball = state.ball;
  // Trail for fast balls.
  for (let i = 0; i < ball.trail.length; i++) {
    const tp = ball.trail[i];
    ctx.fillStyle = `rgba(255,255,255,${0.08 + (i / ball.trail.length) * 0.25})`;
    ctx.beginPath();
    ctx.arc(tp.x, tp.y, BALL_R * (0.4 + (i / ball.trail.length) * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  // A soft glow when the ball sits inside a net, so it reads clearly
  // against the mesh instead of disappearing into it.
  const inNet = ball.y > GOAL.y0 && ball.y < GOAL.y1
    && (ball.x < PITCH.x || ball.x > PITCH.x + PITCH.w);
  if (inNet) {
    const g = ctx.createRadialGradient(ball.x, ball.y, 2, ball.x, ball.y, 22);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  // Shadow shrinks as the ball rises (z = chip height).
  const shadowScale = Math.max(0.4, 1 - ball.z / 120);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 2, ball.y + 4, BALL_R * shadowScale, BALL_R * 0.55 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  const by = ball.y - ball.z;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x, by, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#101418';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#101418';
  ctx.beginPath();
  ctx.arc(ball.x - 2, by - 1, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawFloodlights(ctx) {
  for (const f of FLOODLIGHTS) {
    const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, 260);
    g.addColorStop(0, 'rgba(255,244,200,0.20)');
    g.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(f.x - 260, f.y - 260, 520, 520);
    ctx.fillStyle = '#f5f5f0';
    ctx.fillRect(f.x - 14, f.y - 6, 28, 12);
    ctx.fillStyle = '#101418';
    ctx.fillRect(f.x - 2, f.y + 6, 4, 26);
  }
}

function drawChargeBar(ctx, state) {
  if (!state.charging) return;
  const p = state.players[state.controlledId];
  if (!p) return;
  const w = 60;
  const h = 8;
  const x = p.x - w / 2;
  const y = p.y - 96 * (p.look.size || 1) - 26; // above the head of the sprite figure
  ctx.fillStyle = 'rgba(16,20,24,0.8)';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = state.charge > 0.8 ? '#e84a5f' : '#f5c542';
  ctx.fillRect(x, y, w * state.charge, h);
}

// Penalty shootout scene: a big goal, shooter, keeper, aim and power bar.
function drawPenaltyScene(ctx, state, t) {
  const pen = state.penalty;
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.grassLight : PALETTE.grassDark;
    ctx.fillRect((i * VIEW.W) / 10, 180, VIEW.W / 10, 540);
  }
  // Big goal.
  const gx0 = 440;
  const gx1 = 840;
  const gy0 = 200;
  const gy1 = 380;
  ctx.fillStyle = 'rgba(245,245,240,0.10)';
  ctx.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
  ctx.strokeStyle = 'rgba(245,245,240,0.55)';
  ctx.lineWidth = 1;
  for (let y = gy0; y <= gy1; y += 16) {
    ctx.beginPath(); ctx.moveTo(gx0, y); ctx.lineTo(gx1, y); ctx.stroke();
  }
  for (let x = gx0; x <= gx1; x += 16) {
    ctx.beginPath(); ctx.moveTo(x, gy0); ctx.lineTo(x, gy1); ctx.stroke();
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
  // Keeper: dives to his guessed zone when the kick is taken.
  const keeper = state.players[pen.turn === 0 ? 5 : 0];
  const keeperX = pen.phase === 'flying'
    ? 640 + (pen.keeperZone - 1) * 150
    : 640 + Math.sin(t * 2) * 40;
  const keeperY = 330;
  drawChibiFront(ctx, keeper.look, keeperX, keeperY, 1.5, keeper.num);
  drawNameLabel(ctx, keeper.name, keeperX, keeperY + 52);
  // Shooter + ball at the spot.
  const shooter = pen.turn === 0 ? state.players[4] : state.players[9];
  drawChibiFront(ctx, shooter.look, 640, 560, 1.5, shooter.num);
  drawNameLabel(ctx, shooter.name, 640, 560 - 58); // above the head: the power bar sits below
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(640, 520, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#101418';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Ball flight: from the spot toward the aim point.
  if (pen.phase === 'flying') {
    const f = Math.min(1, pen.timer / 0.5);
    const bx = 640 + (pen.aimX - 640) * f;
    const by = 520 + (pen.aimY - 520) * f;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(bx, by, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#101418';
    ctx.stroke();
  }
  // Aim crosshair.
  if (pen.phase === 'aim') {
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pen.aimX, pen.aimY, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pen.aimX - 18, pen.aimY);
    ctx.lineTo(pen.aimX + 18, pen.aimY);
    ctx.moveTo(pen.aimX, pen.aimY - 18);
    ctx.lineTo(pen.aimX, pen.aimY + 18);
    ctx.stroke();
  }
  // Power bar.
  const bw = 300;
  const bx = 640 - bw / 2;
  const by = 620;
  ctx.fillStyle = 'rgba(16,20,24,0.85)';
  ctx.fillRect(bx - 2, by - 2, bw + 4, 18);
  ctx.fillStyle = pen.power > 0.85 ? '#e84a5f' : '#f5c542';
  ctx.fillRect(bx, by, bw * pen.power, 14);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('POWER', 640, by + 32);
  drawCrowd(ctx, state, t);
}

export function renderPitch(ctx, state, t) {
  if (!staticLayer) {
    staticLayer = document.createElement('canvas');
    staticLayer.width = VIEW.W;
    staticLayer.height = VIEW.H;
    drawStatic(staticLayer.getContext('2d'));
    crowdDots = buildCrowd();
  }
  ctx.save();
  const off = shakeOffset(state);
  ctx.translate(off.x, off.y);

  if (state.screen === 'penalty') {
    drawPenaltyScene(ctx, state, t);
    drawParticles(ctx, state);
    ctx.restore();
    return;
  }

  ctx.drawImage(staticLayer, 0, 0);
  drawFloodlights(ctx);
  drawCrowd(ctx, state, t);
  drawCoach(ctx, state, t);
  // Painter's order: players lower on the screen (larger y) are drawn
  // last, so their full-body figures overlap the ones behind them.
  const sorted = [...state.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, state, p, t);
  drawBall(ctx, state);
  drawChargeBar(ctx, state);
  drawParticles(ctx, state);
  ctx.restore();
}
