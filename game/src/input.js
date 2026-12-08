// input.js — keyboard + mouse state with edge-triggered presses.
// The game loop reads this each fixed step; edges are cleared at step end.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const released = new Set();
  const mouse = {
    x: 640, y: 360, left: false, right: false,
    leftPressed: false, rightPressed: false,
    lastMove: -100, // sim-time seconds of the last mouse move
  };

  const BLOCKED = new Set([
    'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab',
  ]);

  window.addEventListener('keydown', (e) => {
    if (BLOCKED.has(e.code)) e.preventDefault();
    if (!e.repeat) {
      if (!keys.has(e.code)) pressed.add(e.code);
      keys.add(e.code);
    }
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    released.add(e.code);
  });
  window.addEventListener('blur', () => {
    keys.clear();
    mouse.left = false;
    mouse.right = false;
  });

  function toLogical(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toLogical(e);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.lastMove = performance.now() / 1000;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toLogical(e);
    mouse.x = p.x;
    mouse.y = p.y;
    if (e.button === 0) { mouse.left = true; mouse.leftPressed = true; }
    if (e.button === 2) { mouse.right = true; mouse.rightPressed = true; }
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) mouse.left = false;
    if (e.button === 2) mouse.right = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  return {
    keys,
    pressed,
    released,
    mouse,
    isDown: (code) => keys.has(code),
    wasPressed: (code) => pressed.has(code),
    wasReleased: (code) => released.has(code),
    // Movement vector from WASD / arrow keys, normalized.
    moveVector() {
      let dx = 0;
      let dy = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
      if (dx === 0 && dy === 0) return null;
      const len = Math.hypot(dx, dy);
      return { x: dx / len, y: dy / len };
    },
    // True when the player recently aimed with the mouse (last 2.5 s).
    mouseAimed(nowSeconds) {
      return nowSeconds - mouse.lastMove < 2.5;
    },
    endStep() {
      pressed.clear();
      released.clear();
      mouse.leftPressed = false;
      mouse.rightPressed = false;
    },
  };
}
