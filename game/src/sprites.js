// sprites.js — illustrated character sprites for Kampung Cup (Putaran 3).
// The sprites are hand-drawn-style illustrations generated to match the
// in-game reference mockup, cut out from flat-magenta sheets with
// tools/split-sprites.py and stored as local PNGs under game/assets/.
// No external requests: every file is served from the same folder as the
// game. Loading is async; drawChibiTop falls back to the procedural
// figure until the images are ready, so live play never blocks on them.
// In shot mode main.js awaits loadSprites() before rendering, so the
// screenshots always show the illustrated sprites.

const FILES = {
  'rofiq': 'assets/rofiq.png',
  'aceng': 'assets/aceng.png',
  'cecep': 'assets/cecep.png',
  'udin-run': 'assets/udin-run.png',
  'bagas': 'assets/bagas.png',
  'dimas': 'assets/dimas.png',
  'eko': 'assets/eko.png',
  'rian': 'assets/rian.png',
  'jago-ready': 'assets/jago-ready.png',
  'fajar-ready': 'assets/fajar-ready.png',
  'udin-celebrate': 'assets/udin-celebrate.png',
  'fajar-down': 'assets/fajar-down.png',
  'pakrt': 'assets/pakrt.png',
  'jago-celebrate': 'assets/jago-celebrate.png',
  'rofiq-celebrate': 'assets/rofiq-celebrate.png',
  'aceng-celebrate': 'assets/aceng-celebrate.png',
  'cecep-celebrate': 'assets/cecep-celebrate.png',
};

const cache = new Map();
let loaded = false;
let loadPromise = null;

export function spritesReady() {
  return loaded;
}

export function getSprite(key) {
  return cache.get(key) || null;
}

// Load every sprite (local files only). Never rejects: a failed image
// simply stays out of the cache and the procedural fallback is used.
export function loadSprites() {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    if (typeof Image === 'undefined') {
      loaded = false;
      return cache;
    }
    await Promise.all(Object.entries(FILES).map(([key, src]) =>
      new Promise((resolve) => {
        const img = new Image();
        let settled = false;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          if (ok && img.naturalWidth > 0) cache.set(key, img);
          resolve();
        };
        const timer = setTimeout(() => done(false), 5000);
        img.onload = () => {
          clearTimeout(timer);
          img.decode().then(() => done(true)).catch(() => done(false));
        };
        img.onerror = () => {
          clearTimeout(timer);
          done(false);
        };
        img.src = src;
      })));
    loaded = cache.size > 0;
    return cache;
  })();
  return loadPromise;
}
