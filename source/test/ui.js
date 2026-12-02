// Interaction checks: keyboard, list drawer, drag-to-look, click-to-advance, the walk box under reduced motion, and the no-3D fallback.
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const PG = require('./page.js');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'shots');
const mod = (...p) => fs.readFileSync(path.join(__dirname, 'node_modules', ...p));
async function open(browser, opts) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 800 }, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.addInitScript(() => { window.__noAdapt = true; window.__lowShadow = true; });
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith('file:')) return route.continue();
    if (url.includes('three.min.js')) return opts.no3d ? route.abort() : route.fulfill({ contentType: 'application/javascript', body: mod('three', 'build', 'three.min.js') });
    return route.abort();
  });
  await page.goto(PG.url(opts.hash || ''));
  await page.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('no3d'), null, { timeout: 180000 });
  await page.waitForTimeout(500);
  return { page, errs };
}
const st = page => page.evaluate(() => ({ i: window.__tour.state.i, hash: location.hash, title: document.getElementById('title').textContent, moving: window.__tour.moving, out: document.getElementById('card').classList.contains('out') }));
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  let r = [];
  // 1. keyboard + walking transition
  let { page, errs } = await open(browser, {});
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => !window.__tour.moving && !document.getElementById('card').classList.contains('out'), null, { timeout: 120000 });
  r.push(['key right -> stop 1', await st(page)]);
  await page.keyboard.press('PageDown'); await page.keyboard.press('PageDown');   // second press interrupts the first walk
  await page.waitForFunction(() => !window.__tour.moving && !document.getElementById('card').classList.contains('out'), null, { timeout: 120000 });
  r.push(['two quick presses -> stop 3', await st(page)]);
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => !window.__tour.moving && !document.getElementById('card').classList.contains('out'), null, { timeout: 120000 });
  r.push(['key left -> stop 2', await st(page)]);
  // 2. list drawer and jump
  await page.click('#btn-list'); await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, 'ui-list.jpg'), type: 'jpeg', quality: 80 });
  await page.click('#list-body button[data-i="17"]');
  await page.waitForFunction(() => window.__tour.state.i === 17 && !document.getElementById('card').classList.contains('out') && !document.getElementById('veil').classList.contains('on'), null, { timeout: 60000 });
  r.push(['list jump -> 17', await st(page), await page.evaluate(() => document.getElementById('list').classList.contains('open'))]);
  // 3. drag to look, then click to advance
  const before = await page.evaluate(() => window.__tour.cam.yawOff);
  await page.mouse.move(900, 300); await page.mouse.down(); await page.mouse.move(1000, 320, { steps: 5 }); await page.mouse.up();
  const after = await page.evaluate(() => ({ yaw: window.__tour.cam.yawOff, i: window.__tour.state.i }));
  r.push(['drag look', before, after]);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'ui-look.jpg'), type: 'jpeg', quality: 80 });
  await page.mouse.click(900, 300);
  await page.waitForFunction(() => window.__tour.state.i === 18, null, { timeout: 5000 });
  r.push(['click scene -> 18', (await st(page)).i]);
  await page.waitForFunction(() => !window.__tour.moving && !document.getElementById('card').classList.contains('out'), null, { timeout: 180000 });
  // 4. map dot click, Home / End, buttons disabled at the ends
  await page.keyboard.press('End'); await page.waitForTimeout(900);
  r.push(['End', await st(page), await page.evaluate(() => [document.getElementById('btn-next').disabled, document.getElementById('btn-back').disabled])]);
  await page.keyboard.press('Home'); await page.waitForTimeout(900);
  r.push(['Home', await st(page), await page.evaluate(() => [document.getElementById('btn-next').disabled, document.getElementById('btn-back').disabled])]);
  await page.keyboard.press('m'); r.push(['map hidden', await page.evaluate(() => document.getElementById('map').classList.contains('hidden'))]);
  r.push(['errors', errs]);
  await page.close();
  // 5. deep link by hash
  ({ page, errs } = await open(browser, { hash: '#green-light' }));
  r.push(['hash start', await st(page), errs]);
  await page.close();
  // 6. reduced motion: the walk box is ticked by default and walks anyway; Space on the box unticks it without
  //    moving the tour, and unticked, a step is a cross-fade
  ({ page, errs } = await open(browser, { reduce: true }));
  r.push(['walk box at start (want true)', await page.evaluate(() => document.getElementById('walk').checked)]);
  await page.click('#btn-next'); await page.waitForTimeout(400);
  r.push(['reduced motion next walks (want moving: true)', await st(page)]);
  await page.waitForFunction(() => !window.__tour.moving && !document.getElementById('card').classList.contains('out'), null, { timeout: 120000 });
  await page.keyboard.press('Home');
  await page.waitForFunction(() => window.__tour.state.i === 0 && !window.__tour.moving && !document.getElementById('card').classList.contains('out'), null, { timeout: 120000 });
  r.push(['walk box back on the title card (want true)', await page.evaluate(() => document.getElementById('walk').checked)]);
  await page.focus('#walk'); await page.keyboard.press('Space'); await page.waitForTimeout(200);
  r.push(['Space on the box (want false, i 0, walk false)', await page.evaluate(() => [document.getElementById('walk').checked, window.__tour.state.i, window.__tour.walk])]);
  await page.screenshot({ path: path.join(OUT, 'ui-walk-off.jpg'), type: 'jpeg', quality: 80 });
  await page.click('#btn-next'); await page.waitForTimeout(100);
  const veil = await page.evaluate(() => document.getElementById('veil').classList.contains('on'));
  await page.waitForTimeout(800);
  r.push(['walk off next (want veil true, moving false, i 1)', veil, await st(page)]);
  await page.click('#btn-back'); await page.waitForTimeout(900);
  r.push(['box stays off on the way back (want false)', await page.evaluate(() => document.getElementById('walk').checked)]);
  await page.click('#walk'); await page.waitForTimeout(100);
  await page.click('#btn-next'); await page.waitForTimeout(400);
  r.push(['ticked again by a click: walks (want moving: true)', await st(page), errs]);
  await page.close();
  // 7. no 3D library: text, list and plan still work
  ({ page, errs } = await open(browser, { no3d: true }));
  await page.click('#btn-next'); await page.waitForTimeout(300);
  r.push(['no3d next', await st(page), await page.evaluate(() => document.body.className)]);
  await page.screenshot({ path: path.join(OUT, 'ui-no3d.jpg'), type: 'jpeg', quality: 80 });
  await page.close();
  for (const x of r) console.log(JSON.stringify(x));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
