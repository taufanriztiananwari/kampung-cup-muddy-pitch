// take-shots.mjs — captures the four real screenshots from the running game.
// Usage: node serve.ts (in another shell) then:
//   node take-shots.mjs
// It drives headless Chromium via playwright-core against the local dev
// server, waits for window.__shotReady, and saves 1280x720 JPEGs. If a
// shot comes out over the 256 KiB gate it is retaken at lower quality.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';

// playwright-core lives in another workspace project's node_modules on this
// machine; resolve it from there (dev tooling only, not part of the entry).
const require = createRequire('/home/hatch/workspace/qa5-gullrock/node_modules/playwright-core/package.json');
const { chromium } = require('playwright-core');

const shots = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8'));
const base = 'http://localhost:8080/index.html';
const MAX_BYTES = 262144;

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('console', (msg) => {
  if (msg.type() === 'error') console.log('console error:', msg.text());
});
page.on('pageerror', (err) => console.log('page error:', String(err)));
for (const shot of shots) {
  await page.goto(base + shot.query, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  await page.waitForTimeout(400);
  let quality = 82;
  let buf = await page.screenshot({ type: 'jpeg', quality });
  while (buf.length > MAX_BYTES && quality > 70) {
    quality -= 4;
    buf = await page.screenshot({ type: 'jpeg', quality });
  }
  writeFileSync(new URL('./screenshots/' + shot.name, import.meta.url), buf);
  console.log(shot.name, buf.length, 'bytes', 'quality', quality);
}
await browser.close();
console.log('done');
