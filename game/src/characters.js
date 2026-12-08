// characters.js — illustrated sprite characters for Kampung Cup (Putaran 3)
// with a procedural fallback. The roster portraits (drawChibiFront) and
// the title screen are unchanged: they already match the poster.
//   drawChibiTop   — illustrated sprite on the pitch (sprites.js), falling
//                    back to the procedural standing figure when the
//                    sprite is not loaded yet.
//   drawChibiFront — front-facing, for roster portraits (ui.js), the coach
//                    and the penalty scene (pitch.js)
// The reference posters (reference/karakter-*.png) are style only: nothing
// is traced or pasted from them.

import { getSprite } from './sprites.js';

const TAU = Math.PI * 2;

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

// ---- Standing chibi for the pitch (Putaran 2) ----
// The reference mockup shows the players as small full-body cartoon
// figures standing on the pitch (3/4 view): head, jersey, shorts, legs
// in a running stride, a soft shadow, and the name below the feet —
// NOT a top-down disc. This draws that figure procedurally from the
// same `look` definition as the roster portraits. The anchor (0, 0) is
// the ground point at the feet; the figure extends upward about 63
// units. The run cycle is driven by the distance the player actually
// moved between renders (kept in render-cache fields on the player
// object), so a frozen screenshot staging renders a neutral standing
// pose and stays deterministic.
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Head with the character's hair style and face, centred at (0, -50),
// radius 12.5. Same features as the roster portraits (drawChibiFront).
function drawHeadPitch(ctx, look) {
  const hy = -50;
  ctx.fillStyle = look.skin;
  circle(ctx, 0, hy, 12.5);
  // Hair cap over the top of the head.
  ctx.fillStyle = look.hair;
  ctx.beginPath();
  ctx.arc(0, hy - 1, 13, Math.PI, TAU);
  ctx.fill();
  if (look.style === 'spiky') {
    for (const dx of [-9, -3, 3, 9]) {
      ctx.beginPath();
      ctx.moveTo(dx - 3, hy - 11);
      ctx.lineTo(dx, hy - 18);
      ctx.lineTo(dx + 3, hy - 11);
      ctx.closePath();
      ctx.fill();
    }
  } else if (look.style === 'curly') {
    for (const [dx, dy] of [[-11, -8], [-6, -13], [0, -14], [6, -13], [11, -8], [-12, -2], [12, -2]]) {
      circle(ctx, dx, hy + dy, 4);
    }
  } else if (look.style === 'headband') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-12.5, hy - 6, 25, 4);
    ctx.fillRect(10, hy - 6, 6, 10);
  } else if (look.style === 'cap') {
    ctx.fillStyle = '#e8e0c8';
    ctx.beginPath();
    ctx.arc(0, hy - 2, 13.5, Math.PI, TAU);
    ctx.fill();
    ctx.fillRect(-13.5, hy - 4, 27, 4);
  }
  // Face: eyes + smile (+ determined brows for the spiky striker).
  ctx.fillStyle = '#1c1c1c';
  circle(ctx, -4.5, hy + 1, 1.6);
  circle(ctx, 4.5, hy + 1, 1.6);
  if (look.style === 'spiky') {
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-7.5, hy - 4);
    ctx.lineTo(-1.5, hy - 2);
    ctx.moveTo(7.5, hy - 4);
    ctx.lineTo(1.5, hy - 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#1c1c1c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, hy + 4, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

// The standing figure itself, in figure-local units (feet at origin,
// head top at about y = -63). `run` is the run-cycle phase, `amp` the
// stride amplitude (0 = standing), `celebrate` raises both arms.
function drawPitchFigure(ctx, look, run, amp, celebrate) {
  const swing = Math.sin(run) * 7 * amp;
  const bobY = -Math.abs(Math.cos(run)) * 1.8 * amp;
  ctx.save();
  ctx.translate(0, bobY);
  // Legs: skin lines from the hips to the ankles, striding with the run.
  ctx.strokeStyle = look.skin;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4.5, -16);
  ctx.lineTo(-5 + swing, -4);
  ctx.moveTo(4.5, -16);
  ctx.lineTo(5 - swing, -4);
  ctx.stroke();
  // Shoes (Aceng runs in blue flip-flops, like the poster).
  ctx.fillStyle = look.accessory === 'batik' ? '#5aa9e6' : '#2a2a2a';
  ctx.beginPath();
  ctx.ellipse(-5 + swing, -2, 5.5, 3, 0, 0, TAU);
  ctx.ellipse(5 - swing, -2, 5.5, 3, 0, 0, TAU);
  ctx.fill();
  // Shorts.
  ctx.fillStyle = look.shorts;
  roundRectPath(ctx, -11, -24, 22, 9, 3);
  ctx.fill();
  // Torso (jersey) with trim.
  ctx.fillStyle = look.jersey;
  roundRectPath(ctx, -13, -40, 26, 19, 7);
  ctx.fill();
  ctx.strokeStyle = look.trim;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Towel draped over the shoulders (Cak Rofiq).
  if (look.accessory === 'towel') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-12, -39, 6, 20);
    ctx.fillRect(6, -39, 6, 20);
  }
  // Batik vest over the shirt (Aceng).
  if (look.accessory === 'batik') {
    ctx.fillStyle = '#8a5a2a';
    ctx.fillRect(-13, -38, 7, 17);
    ctx.fillRect(6, -38, 7, 17);
    ctx.fillStyle = '#f5c542';
    for (const [dx, dy] of [[-9.5, -32], [-9.5, -25], [9.5, -32], [9.5, -25]]) {
      circle(ctx, dx, dy, 1.6);
    }
  }
  // Sleeves.
  ctx.fillStyle = look.jersey;
  circle(ctx, -13, -33, 5);
  circle(ctx, 13, -33, 5);
  // Arms: swing opposite to the legs on the same side; raised when celebrating.
  ctx.strokeStyle = look.skin;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (celebrate) {
    ctx.moveTo(-13, -34);
    ctx.lineTo(-21, -54);
    ctx.moveTo(13, -34);
    ctx.lineTo(21, -54);
  } else {
    ctx.moveTo(-13, -34);
    ctx.lineTo(-17 - swing * 0.7, -20);
    ctx.moveTo(13, -34);
    ctx.lineTo(17 + swing * 0.7, -20);
  }
  ctx.stroke();
  // Keeper gloves (Bang Jago, Fajar) — white hands.
  if (look.accessory === 'gloves') {
    ctx.fillStyle = '#ffffff';
    if (celebrate) {
      circle(ctx, -21, -54, 5.5);
      circle(ctx, 21, -54, 5.5);
    } else {
      circle(ctx, -17 - swing * 0.7, -20, 5.5);
      circle(ctx, 17 + swing * 0.7, -20, 5.5);
    }
  }
  // Head.
  drawHeadPitch(ctx, look);
  ctx.restore();
}

// Sprite key per player + situation (Putaran 3 — illustrated sprites).
// The run sprites face right; drawChibiTop flips them when the player
// faces left. Keepers use their ready stance; Fajar has a dedicated
// lying sprite for the sprawled save.
function spriteKeyFor(p) {
  if (p.down > 0 && p.name === 'Fajar') return 'fajar-down';
  if (p.celebrate > 0) {
    const cel = {
      Udin: 'udin-celebrate', 'Bang Jago': 'jago-celebrate',
      'Cak Rofiq': 'rofiq-celebrate', Aceng: 'aceng-celebrate',
      Cecep: 'cecep-celebrate',
    }[p.name];
    if (cel) return cel;
  }
  if (p.role === 'GK') return p.name === 'Bang Jago' ? 'jago-ready' : 'fajar-ready';
  return {
    'Cak Rofiq': 'rofiq', Aceng: 'aceng', Cecep: 'cecep', Udin: 'udin-run',
    Bagas: 'bagas', Dimas: 'dimas', Eko: 'eko', Rian: 'rian',
  }[p.name] || null;
}

// Player on the pitch: the illustrated sprite (Putaran 3), anchored at
// the player's ground position (feet at 0,0), flipped to face left or
// right, with the name on a dark pill below the feet. `controlled`
// draws the gold ring at the feet and the marker arrow above the head.
// Until the sprites are loaded the procedural figure (drawPitchFigure)
// is drawn instead, so live play never shows a missing player.
export function drawChibiTop(ctx, p, t, controlled) {
  const look = p.look;
  const s = (look.size || 1) * 1.12;
  // Render cache: run-cycle phase from the distance actually moved
  // between renders. Frozen in screenshot staging (no movement), so the
  // staged pose is a neutral stand and stays deterministic.
  if (p._rx === undefined) { p._rx = p.x; p._ry = p.y; p._run = 0; p._spd = 0; }
  const dx = p.x - p._rx;
  const dy = p.y - p._ry;
  const dist = Math.hypot(dx, dy);
  p._rx = p.x;
  p._ry = p.y;
  p._spd = p._spd * 0.75 + Math.min(dist, 12) * 0.25;
  if (dist > 0.01) p._run += dist * 0.16;
  const amp = Math.min(1, p._spd * 0.55);
  // Face left/right: flip the figure horizontally when facing left.
  const flip = Math.cos(p.face) < 0 ? -1 : 1;
  const baseH = 96 * (look.size || 1); // ~96 px outfield, ~110 px big players

  ctx.save();
  ctx.translate(p.x, p.y);

  if (p.down > 0) {
    // Sprawled on the ground (diving keeper / parried save).
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(4, 4, 26, 7, 0, 0, TAU);
    ctx.fill();
    const downImg = p.name === 'Fajar' ? getSprite('fajar-down') : null;
    if (downImg) {
      // Lying sprite: wide and short, centred on the ground point.
      const dh = 62;
      const dw = downImg.naturalWidth * (dh / downImg.naturalHeight);
      ctx.drawImage(downImg, -dw / 2, -dh / 2 + 4, dw, dh);
    } else {
      // Any other keeper lies down by rotating his ready sprite.
      const ready = getSprite(p.name === 'Bang Jago' ? 'jago-ready' : 'fajar-ready');
      ctx.save();
      ctx.rotate(1.35);
      if (ready) {
        const rw = ready.naturalWidth * (baseH / ready.naturalHeight);
        ctx.drawImage(ready, -rw / 2, -baseH, rw, baseH);
      } else {
        ctx.scale(s, s);
        drawPitchFigure(ctx, look, 0, 0, false);
      }
      ctx.restore();
    }
    ctx.restore();
    drawNameLabel(ctx, p.name, p.x, p.y + 26);
    return;
  }

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(2, 3, 15 * s, 4.5 * s, 0, 0, TAU);
  ctx.fill();

  // Controlled-player gold ring at the feet.
  if (controlled) {
    const pulse = 2 + Math.sin(t * 5) * 1.5;
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 3, 21 + pulse, 8 + pulse * 0.4, 0, 0, TAU);
    ctx.stroke();
  }

  // Run-cycle bob + lean, driven by the distance actually moved.
  const bobY = p.celebrate > 0
    ? -Math.abs(Math.sin(t * 5)) * 4
    : -Math.abs(Math.cos(p._run)) * 2.2 * amp;
  const rot = p.celebrate > 0 ? 0 : Math.sin(p._run) * 0.035 * amp;

  const key = spriteKeyFor(p);
  const img = key ? getSprite(key) : null;
  if (img) {
    // Marker arrow above the head for the controlled player.
    if (controlled) {
      ctx.fillStyle = '#f5c542';
      ctx.beginPath();
      ctx.moveTo(0, -baseH - 8);
      ctx.lineTo(-5, -baseH - 20);
      ctx.lineTo(5, -baseH - 20);
      ctx.closePath();
      ctx.fill();
    }
    const w = img.naturalWidth * (baseH / img.naturalHeight);
    ctx.save();
    ctx.translate(0, bobY);
    if (rot) ctx.rotate(rot);
    ctx.scale(flip, 1);
    ctx.drawImage(img, -w / 2, -baseH, w, baseH);
    ctx.restore();
  } else {
    // Procedural fallback until the sprite is loaded.
    ctx.save();
    ctx.scale(s * flip, s);
    if (controlled) {
      ctx.fillStyle = '#f5c542';
      ctx.beginPath();
      ctx.moveTo(0, -66);
      ctx.lineTo(-5, -78);
      ctx.lineTo(5, -78);
      ctx.closePath();
      ctx.fill();
    }
    drawPitchFigure(ctx, look, p._run, amp, p.celebrate > 0);
    ctx.restore();
  }
  ctx.restore();
  drawNameLabel(ctx, p.name, p.x, p.y + 14);
}

export function drawNameLabel(ctx, name, x, y) {
  const text = String(name).toUpperCase();
  ctx.save();
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(10,14,24,0.55)';
  ctx.fillRect(x - w / 2 - 4, y - 8, w + 8, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

// ---- Front-facing chibi (roster portraits, coach, penalty scene) ----
// Draws the character centred at (cx, cy); total height about 66 * s.
export function drawChibiFront(ctx, look, cx, cy, s, num) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(0, 30, 15, 4, 0, 0, TAU);
  ctx.fill();
  // Legs + shoes.
  ctx.fillStyle = look.skin;
  ctx.fillRect(-9, 12, 6, 12);
  ctx.fillRect(3, 12, 6, 12);
  ctx.fillStyle = '#2a2a2a';
  ctx.beginPath();
  ctx.ellipse(-6, 25, 5, 3, 0, 0, TAU);
  ctx.ellipse(6, 25, 5, 3, 0, 0, TAU);
  ctx.fill();
  // Shorts.
  ctx.fillStyle = look.shorts;
  ctx.fillRect(-12, 8, 24, 8);
  // Arms.
  ctx.fillStyle = look.skin;
  circle(ctx, -17, 0, 4.5);
  circle(ctx, 17, 0, 4.5);
  if (look.accessory === 'gloves') {
    ctx.fillStyle = '#ffffff';
    circle(ctx, -17, 0, 5.5);
    circle(ctx, 17, 0, 5.5);
  }
  // Torso (jersey).
  ctx.fillStyle = look.jersey;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = look.trim;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Towel draped over the shoulders.
  if (look.accessory === 'towel') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-16, -12, 8, 22);
    ctx.fillRect(8, -12, 8, 22);
  }
  // Batik vest over the shirt.
  if (look.accessory === 'batik') {
    ctx.fillStyle = '#8a5a2a';
    ctx.fillRect(-14, -10, 9, 22);
    ctx.fillRect(5, -10, 9, 22);
    ctx.fillStyle = '#f5c542';
    for (const [dx, dy] of [[-9.5, -4], [-9.5, 4], [9.5, -4], [9.5, 4]]) {
      circle(ctx, dx, dy, 1.6);
    }
  }
  // Shirt number.
  if (num !== undefined && num !== null && num !== 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), 0, 2);
  }
  // Head.
  const hy = -22;
  ctx.fillStyle = look.skin;
  circle(ctx, 0, hy, 13);
  // Hair: cap over the top of the head.
  ctx.fillStyle = look.hair;
  ctx.beginPath();
  ctx.arc(0, hy - 1, 13.5, Math.PI, TAU);
  ctx.fill();
  if (look.style === 'spiky') {
    for (const dx of [-9, -3, 3, 9]) {
      ctx.beginPath();
      ctx.moveTo(dx - 3, hy - 11);
      ctx.lineTo(dx, hy - 18);
      ctx.lineTo(dx + 3, hy - 11);
      ctx.closePath();
      ctx.fill();
    }
  } else if (look.style === 'curly') {
    for (const [dx, dy] of [[-11, -8], [-6, -13], [0, -14], [6, -13], [11, -8], [-12, -2], [12, -2]]) {
      circle(ctx, dx, hy + dy, 4);
    }
  } else if (look.style === 'headband') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-13, hy - 6, 26, 4);
    ctx.fillRect(11, hy - 6, 6, 10);
  } else if (look.style === 'cap') {
    ctx.fillStyle = '#e8e0c8';
    ctx.beginPath();
    ctx.arc(0, hy - 2, 14, Math.PI, TAU);
    ctx.fill();
    ctx.fillRect(-14, hy - 4, 28, 4);
  }
  // Face: eyes + smile (+ determined brows for the spiky striker).
  ctx.fillStyle = '#1c1c1c';
  circle(ctx, -5, hy + 1, 1.6);
  circle(ctx, 5, hy + 1, 1.6);
  if (look.style === 'spiky') {
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-8, hy - 4);
    ctx.lineTo(-2, hy - 2);
    ctx.moveTo(8, hy - 4);
    ctx.lineTo(2, hy - 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#1c1c1c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, hy + 4, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

// Cached data-URL portrait for the title roster (deterministic: the same
// look always draws the same pixels).
const portraitCache = new Map();
export function portraitURL(look, num) {
  const key = JSON.stringify([look, num]);
  const hit = portraitCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 144;
  c.height = 192;
  const g = c.getContext('2d');
  drawChibiFront(g, look, 72, 102, 1.35, num);
  const url = c.toDataURL('image/png');
  portraitCache.set(key, url);
  return url;
}
