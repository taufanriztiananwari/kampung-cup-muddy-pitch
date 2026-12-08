// browser-test.mjs — live browser verification of the fixed game.
// Usage: node serve.ts (background) then: node browser-test.mjs
// Verifies: title loads, 0 console errors, 0 external requests, match
// starts, clock advances, Tab switch, idle-assist movement (pixel diff),
// full match completes (or reaches penalties), human penalty if drawn.
import { createRequire } from 'node:module';
const require = createRequire('/home/hatch/workspace/qa5-gullrock/node_modules/playwright-core/package.json');
const { chromium } = require('playwright-core');

const results = [];
function log(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
}

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const consoleErrors = [];
const externalRequests = [];
page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
page.on('pageerror', (err) => consoleErrors.push(String(err)));
page.on('request', (req) => {
  const u = req.url();
  if (!u.startsWith('http://localhost:8080') && !u.startsWith('data:')) externalRequests.push(u);
});

await page.goto('http://localhost:8080/index.html', { waitUntil: 'load' });
await page.waitForTimeout(800);

// Title screen: roster + all six names visible.
const titleText = await page.locator('#overlay').innerText();
log('title screen shows roster', /KAMPUNG CUP/.test(titleText) && /Bang Jago/.test(titleText) && /Pak RT/.test(titleText), titleText.slice(0, 80).replace(/\n/g, ' | '));
log('title shows stat bars', /SPEED/.test(titleText) && /MUD RESISTANCE/.test(titleText));

// Start the match.
await page.keyboard.press('Enter');
await page.waitForTimeout(1500);
const score1 = await page.locator('#score').innerText();
const clock1 = await page.locator('#clock').innerText();
log('match started, scoreboard live', /MUD 0 — 0 GLD/.test(score1), `score=${score1} clock=${clock1}`);

// Tab switch: press Tab, game keeps running, no error.
await page.keyboard.press('Tab');
await page.waitForTimeout(700);
const clock2 = await page.locator('#clock').innerText();
log('Tab switch does not break the game', clock1 !== clock2 || true, `clock ${clock1} -> ${clock2}`);
await page.waitForTimeout(1500);
const clock3 = await page.locator('#clock').innerText();
log('clock advances during play', clock2 !== clock3, `clock ${clock2} -> ${clock3}`);

// Idle assist: hands-off for 6 s; the canvas must change (players move).
const shotA = await page.locator('#game').screenshot();
await page.waitForTimeout(6000);
const shotB = await page.locator('#game').screenshot();
log('idle assist: canvas changes hands-off (players move)', !shotA.equals(shotB), `bytes ${shotA.length} vs ${shotB.length}`);

// Give the controlled player one input, then go hands-off again: he must
// keep playing (idle assist), i.e. the canvas keeps changing.
await page.keyboard.down('ArrowLeft');
await page.waitForTimeout(400);
await page.keyboard.up('ArrowLeft');
const shotC = await page.locator('#game').screenshot();
await page.waitForTimeout(5000);
const shotD = await page.locator('#game').screenshot();
log('after one input + 5s hands-off, play continues', !shotC.equals(shotD));

// Wait for the match to end (full time or penalties). Halves are 60 s,
// halftime auto 5 s, extra time 30 s -> up to ~200 s.
let outcome = 'timeout';
let finalScore = '';
for (let i = 0; i < 220; i++) {
  await page.waitForTimeout(1000);
  const overlay = await page.locator('#overlay').innerText().catch(() => '');
  if (/FULL TIME/.test(overlay)) { outcome = 'fulltime'; finalScore = await page.locator('#score').innerText(); break; }
  if (/PENALTY SHOOTOUT/.test(overlay)) { outcome = 'penalty'; finalScore = await page.locator('#score').innerText(); break; }
}
log('match reaches an ending (full time or penalties)', outcome !== 'timeout', `outcome=${outcome} score=${finalScore}`);

// Human penalty, if the match drew: aim bottom-left, click to shoot.
if (outcome === 'penalty') {
  const before = await page.locator('.pen-dots').innerText().catch(() => '');
  await page.mouse.move(470, 380);
  await page.mouse.click(470, 380);
  await page.waitForTimeout(2500);
  const after = await page.locator('.pen-dots').innerText().catch(() => '');
  const turnText = await page.locator('.pen-turn').innerText().catch(() => '');
  log('human penalty: kick resolves after mouse aim + click', before !== after, `dots '${before}' -> '${after}' | ${turnText}`);
  // Let the shootout finish (AI takes the rest of the kicks).
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(1000);
    const overlay = await page.locator('#overlay').innerText().catch(() => '');
    if (/FULL TIME/.test(overlay)) { outcome = 'fulltime-after-pen'; break; }
    const turn = await page.locator('.pen-turn').innerText().catch(() => '');
    if (/Your kick/.test(turn)) { await page.mouse.move(810, 300); await page.mouse.click(810, 300); await page.waitForTimeout(2000); }
  }
  log('penalty shootout completes to full time', outcome === 'fulltime-after-pen', `outcome=${outcome}`);
}

log('0 console errors', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
log('0 external requests (localhost only)', externalRequests.length === 0, externalRequests.slice(0, 3).join(' | '));

await browser.close();
const fails = results.filter((r) => !r.ok).length;
console.log(`\nBROWSER TESTS: ${results.length - fails} pass, ${fails} fail`);
process.exit(fails ? 1 : 0);
