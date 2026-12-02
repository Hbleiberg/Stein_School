// Free walk: the third start button, walking by keys and by click, walls and doors, the Notes circles and their cards,
// being set down at a stop from the plan and the list, the address link, and leaving again. Prints ok / FAIL lines.
// usage: node free.js [--shots]   (screenshots go to ../shots/free-*.jpg)
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const PG = require('./page.js');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'shots');
const mod = (...p) => fs.readFileSync(path.join(__dirname, 'node_modules', ...p));
const FILES = { bc500: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-500-normal.woff2'], bc600: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-600-normal.woff2'],
  nr: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-normal.woff2'], nri: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-italic.woff2'] };
const u = k => 'url(https://fonts.gstatic.com/l/' + k + '.woff2) format("woff2")';
const CSS = [`@font-face{font-family:"Barlow Condensed";font-weight:500;src:${u('bc500')}}`, `@font-face{font-family:"Barlow Condensed";font-weight:600;src:${u('bc600')}}`,
  `@font-face{font-family:"Newsreader";font-style:normal;font-weight:200 800;src:${u('nr')}}`, `@font-face{font-family:"Newsreader";font-style:italic;font-weight:200 800;src:${u('nri')}}`].join('\n');
const results = []; let fails = 0;
const check = (name, ok, detail) => { if (!ok) fails++; results.push((ok ? 'ok   ' : 'FAIL ') + name + (detail !== undefined ? '  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : '')); };
async function open(browser, o) {
  o = o || {};
  const page = await browser.newPage({ viewport: o.vp || { width: 1400, height: 800 }, hasTouch: !!o.touch });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.addInitScript(() => { window.__noAdapt = true; window.__lowShadow = true; });
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith('file:')) return route.continue();
    if (url.includes('three.min.js')) return o.no3d ? route.abort() : route.fulfill({ contentType: 'application/javascript', body: mod('three', 'build', 'three.min.js') });
    if (url.includes('fonts.googleapis.com')) return route.fulfill({ contentType: 'text/css', body: CSS });
    const m = url.match(/fonts\.gstatic\.com\/l\/(\w+)\.woff2/);
    if (m && FILES[m[1]]) return route.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: mod(...FILES[m[1]]) });
    return route.abort();
  });
  await page.goto(PG.url(o.hash || ''));
  await page.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('no3d'), null, { timeout: 180000 });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  return { page, errs };
}
const st = page => page.evaluate(() => {
  const T = window.__tour, c = T.cam, vis = id => { const e = document.getElementById(id); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; };
  return { mode: T.mode, i: T.state.i, free: T.free, x: +c.pos.x.toFixed(2), y: +c.pos.y.toFixed(2), z: +c.pos.z.toFixed(2), hash: location.hash, body: document.body.className, dataMode: document.body.dataset.mode,
    title: document.getElementById('title').textContent, tab: document.getElementById('cap').hidden ? '' : document.getElementById('cap-n').textContent, out: document.getElementById('card').classList.contains('out'),
    count: document.getElementById('count').textContent, back: vis('btn-back'), next: vis('btn-next'), notes: vis('btn-notes'), exit: vis('btn-exit'), pressed: document.getElementById('btn-notes').getAttribute('aria-pressed'),
    veil: document.getElementById('veil').classList.contains('on') };
});
const shot = (page, name) => process.argv.includes('--shots') ? page.screenshot({ path: path.join(OUT, 'free-' + name + '.jpg'), type: 'jpeg', quality: 84 }) : null;
// The software renderer these tests use draws about a frame a second, and the walk moves by frames. So a key is
// really pressed and released (which is what is being tested), and while it is down the walk is run for `ms` of
// its own time through the page's test aid; drawn() then waits for the next frame to be on screen.
const drawn = async page => { const n = await page.evaluate(() => { window.__tour.redraw(); return window.__tour.drawn; }); await page.waitForFunction(k => window.__tour.drawn > k, n, { timeout: 60000 }); };
const run = (page, ms) => page.evaluate(sec => window.__tour.step(sec), ms / 1000);
const hold = async (page, key, ms) => { await page.keyboard.down(key); await run(page, ms); await page.keyboard.up(key); await run(page, 400); };
const settle = page => page.waitForFunction(() => !document.getElementById('veil').classList.contains('on') && !window.__tour.moving, null, { timeout: 60000 }).then(() => page.waitForTimeout(350)).then(() => run(page, 200));
// set the walker down anywhere, looking at a point (test only)
const put = (page, x, z, lx, lz) => page.evaluate(([x, z, lx, lz]) => { const c = window.__tour.cam; c.pos.x = x; c.pos.z = z; c.yaw = Math.atan2(lx - x, lz - z); c.yawOff = 0; c.pitch = c.pitchOff = 0; window.__tour.redraw(); }, [x, z, lx, lz]);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  let { page, errs } = await open(browser);

  // 1. the title screen offers it; starting it
  const starts = await page.evaluate(() => [...document.querySelectorAll('.start')].map(b => b.dataset.start + ':' + b.querySelector('.lbl').textContent + ' / ' + b.querySelector('small').textContent));
  check('three start buttons, the third is the free walk', starts.length === 3 && /^free:Free walk/.test(starts[2]), starts);
  let s = await st(page);
  check('before: tour controls, no walk controls', s.mode === 'full' && s.back && s.next && !s.notes && !s.exit, s);
  await page.click('#start-free'); await page.waitForTimeout(300);
  s = await st(page);
  check('started: mode free, at the gate, looking at the door', s.mode === 'free' && s.free.on && s.dataMode === 'free' && Math.abs(s.x - 1.1) < 0.01 && Math.abs(s.z - 32.8) < 0.01, s);
  check('Notes and End walk replace Back and Next', !s.back && !s.next && s.notes && s.exit && s.pressed === 'false' && s.count === 'Free walk', s);
  check('address says free walk', s.hash === '#free-walk', s.hash);
  check('the opening card explains the walk', !s.out && s.title === 'Explore on Your Own' && s.tab === '' && s.free.intro, s.title);
  await run(page, 2500); await drawn(page);
  check('eye height settles at 1.5 m, the scene centred, late-morning light', await page.evaluate(() => { const c = window.__tour.cam; return Math.abs(c.pos.y - 1.5) < 0.01 && c.shift === 0 && c.lift === 0 && Math.abs(c.t - 0.3) < 0.001; }));
  await shot(page, 'intro');
  await page.keyboard.down('KeyW'); await page.keyboard.down('ArrowLeft');
  const held = await page.evaluate(() => window.__tour.free.keys); await page.keyboard.up('KeyW'); await page.keyboard.up('ArrowLeft');
  check('keys down are held, keys up let go', held.join() === '1,5' && (await page.evaluate(() => window.__tour.free.keys)).length === 0, held);

  // 2. keys
  await hold(page, 'KeyW', 900);
  let a = await st(page);
  check('W walks forward (towards the door), and the opening card goes away', a.z < s.z - 1.5 && Math.abs(a.x - s.x) < 0.4 && a.out && !a.free.intro, { from: s.z, to: a.z, x: a.x });
  await hold(page, 'ArrowDown', 500);
  let b = await st(page);
  check('Down walks back', b.z > a.z + 0.6, { from: a.z, to: b.z });
  await hold(page, 'KeyD', 500);
  let c = await st(page);
  check('D steps to the right (east, when facing the school)', c.x > b.x + 0.5 && Math.abs(c.z - b.z) < 0.3, { from: b.x, to: c.x });
  await hold(page, 'KeyA', 500);
  check('A steps back to the left', (await st(page)).x < c.x - 0.5);
  const yaw0 = await page.evaluate(() => window.__tour.cam.yaw);
  await hold(page, 'ArrowLeft', 400);
  const yaw1 = await page.evaluate(() => window.__tour.cam.yaw);
  check('Left turns left', yaw1 > yaw0 + 0.3, { yaw0, yaw1 });
  await put(page, 0, 20, 0, 12);
  await page.keyboard.down('Shift'); await page.keyboard.down('KeyW'); await run(page, 600); await page.keyboard.up('KeyW'); await page.keyboard.up('Shift'); await run(page, 400);
  const fast = await st(page);
  await put(page, 0, 20, 0, 12); await hold(page, 'KeyW', 600);
  const slow = await st(page);
  check('Shift goes faster', (20 - fast.z) > (20 - slow.z) * 1.4, { fast: 20 - fast.z, slow: 20 - slow.z });

  // 3. walls: straight at the front wall beside the door, into a hedge, through the doorway, at the pond
  await put(page, 9.9, 14, 9.9, 12); await hold(page, 'KeyW', 1500);
  a = await st(page);
  check('the front wall stops the walker 30 cm short of its stone base (at z 12.21)', a.z > 12.5 && a.z < 12.7, a.z);
  await put(page, 0, 14, 0, 0); await hold(page, 'KeyW', 2200);
  a = await st(page);
  check('the open front door lets the walker in', a.z < 10.5 && Math.abs(a.x) < 1.2, { x: a.x, z: a.z });
  await put(page, 0, -22.5, 0, -30); await hold(page, 'KeyW', 1500);
  a = await st(page);
  check('the pond rim stops the walker (rim at z -23.64)', a.z < -22.6 && a.z > -23.4, a.z);
  await put(page, 26, 8, 20, -4); await hold(page, 'KeyW', 3000);
  a = await st(page);
  check('walking at a wall at a slant slides along it, not through it (the east wall outside, sills out to x 22.3)', a.x > 22.5 && a.x < 22.8 && a.z < 2 && a.z > -4, { x: a.x, z: a.z });
  await put(page, 8.5, -16.5, 13, -16.5); await hold(page, 'KeyW', 1500);
  a = await st(page);
  check('a classroom door lets the walker through (from the heart into the writing workshop)', a.x > 11.5 && Math.abs(a.z + 16.5) < 0.3, { x: a.x, z: a.z });
  await put(page, 25.5, -24, 30, -24); await hold(page, 'KeyW', 2000);
  a = await st(page);
  check('so does the playground gate', a.x > 30 && Math.abs(a.z + 24) < 0.3, { x: a.x, z: a.z });
  await put(page, 25.5, -30, 30, -30); await hold(page, 'KeyW', 2000);
  a = await st(page);
  check('…and its fence stops the walker 30 cm short of the pencils (at x 28.55)', a.x > 28.0 && a.x < 28.3, a.x);
  // the building's other doors: two kinds that stay shut, two that are rolled up overhead, and one that opens
  await put(page, -12.3, -17.5, -12.3, -20); await hold(page, 'KeyW', 1500);
  a = await st(page);
  check('a bathroom door stays shut (the walker stops 30 cm short of it, in the early childhood classroom)', a.z < -19.2 && a.z > -19.6 && Math.abs(a.x + 12.3) < 0.2, { x: a.x, z: a.z });
  await put(page, -3, 11.03, -5, 11.03); await hold(page, 'KeyW', 1500);
  a = await st(page);
  check('so does an office door (west of the entrance)', a.x > -4.6 && a.x < -4.2 && Math.abs(a.z - 11.03) < 0.2, { x: a.x, z: a.z });
  await put(page, 3.4, -17.5, 3.4, -24); await hold(page, 'KeyW', 1300);
  a = await st(page);
  await put(page, -2.4, -42.9, -2.4, -48); await hold(page, 'KeyW', 1300);
  b = await st(page);
  check('the raised garage doors are out of the way: out to the courtyard, and into the far room', a.z < -21 && Math.abs(a.x - 3.4) < 0.3 && b.z < -45.2 && Math.abs(b.x + 2.4) < 0.3, { heart: [a.x, a.z], far: [b.x, b.z] });
  await put(page, 13, -17.3, 22, -17.3); await run(page, 1500);
  const shut = await page.evaluate(() => window.__tour.door);
  await put(page, 19.8, -17.3, 23, -17.3); await hold(page, 'KeyW', 500);
  a = await st(page);
  const ajar = await page.evaluate(() => window.__tour.door);
  check('the door to the playground is shut from across the room, and opens as the walker comes up to it', shut === 0 && ajar > 0.9 && a.x > 20.8 && a.x < 22, { shut, ajar, x: a.x });
  await shot(page, 'door-open');
  await hold(page, 'KeyW', 1100);
  a = await st(page);
  check('…and lets the walker out onto the doorstep', a.x > 22.6 && Math.abs(a.z + 17.3) < 0.4, { x: a.x, z: a.z });
  // the walk to the playground's gate (the same curve as playWalk in 04-world.js): free ground all the way, then through the gate on foot
  const way = await page.evaluate(() => { const A = [23.4, -17.3], B = [28.42, -24], bad = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, q = 1 - t, x = q * q * q * A[0] + 3 * q * q * t * (A[0] + 2.3) + 3 * q * t * t * (B[0] - 2.4) + t * t * t * B[0], z = (q * q * q + 3 * q * q * t) * A[1] + (3 * q * t * t + t * t * t) * B[1];
      if (window.__tour.blocked(x, z)) bad.push([+x.toFixed(2), +z.toFixed(2)]); }
    return bad; });
  check('the walk from that door to the playground is free ground all the way', way.length === 0, way);
  await put(page, 26.6, -24, 31, -24); await hold(page, 'KeyW', 1500);
  a = await st(page);
  const closed = await page.evaluate(() => window.__tour.door);
  check('…it ends at the gate, which the walker goes through, and the door has shut behind them', a.x > 29.5 && Math.abs(a.z + 24) < 0.3 && closed === 0, { x: a.x, z: a.z, door: closed });
  await put(page, 24.6, -17.3, 20, -17.3); await hold(page, 'KeyW', 1500);
  a = await st(page);
  check('…and it opens again from outside, to come back in', a.x < 21.6 && Math.abs(a.z + 17.3) < 0.4, { x: a.x, z: a.z });
  const edge = await page.evaluate(() => [window.__tour.blocked(0, 60), window.__tour.blocked(70, 0), window.__tour.blocked(0, 30), window.__tour.blocked(16, -13)]);
  check('the world has an edge; the path and a classroom floor are free', edge[0] && edge[1] && !edge[2] && !edge[3], edge);
  const bad = await page.evaluate(() => window.__tour.STOPS.map((q, k) => [k, q.id, q.fly || !k ? false : window.__tour.blocked(q.pos[0], q.pos[2])]).filter(q => q[2]));
  check('every stop of the full version stands on free ground', bad.length === 0, bad);
  const plates = await page.evaluate(() => window.__tour.plates.map(p => ({ name: p.name, at: [p.x, p.z], shut: window.__tour.blocked(p.x + p.nx * 0.9, p.z + p.nz * 0.9) })));
  check('thirteen brass plates hang in the building, no name twice, and each can be walked up to and read (free ground 90 cm in front of it)',
    plates.length === 13 && new Set(plates.map(p => p.name)).size === 13 && plates.every(p => p.name.length > 5 && !p.shut), plates.filter(p => p.shut).concat([plates.length]));

  // 4. click to walk
  await put(page, 0, 30, 0, 12); await drawn(page);
  await page.mouse.click(700, 520);
  a = await st(page);
  check('a click on the path sets off towards it', a.free.going, a);
  await run(page, 8000);
  b = await st(page);
  check('…and arrives there (straight ahead, some metres on)', b.z < 27.5 && b.z > 14 && Math.abs(b.x) < 0.8, { x: b.x, z: b.z });
  await page.mouse.move(600, 300); await page.mouse.down(); await page.mouse.move(760, 330, { steps: 6 }); await page.mouse.up(); await run(page, 300);
  c = await st(page);
  check('a drag looks around and does not walk', Math.abs(c.x - b.x) < 0.01 && Math.abs(c.z - b.z) < 0.01 && !c.free.going && await page.evaluate(() => Math.abs(window.__tour.cam.yawOff) > 0.3), c);

  // 5. Notes: circles, the card in a circle, leaving it
  await page.click('#btn-notes'); await page.waitForTimeout(500);
  s = await st(page);
  const dots = await page.evaluate(() => [...document.querySelectorAll('#plan .tour[data-mode="full"] .stop')].filter(d => getComputedStyle(d.parentNode).display !== 'none').length);
  check('Notes on: 27 circles on the ground, the button lit, the plan shows them and the starting point', s.free.notes && s.free.marks === 27 && s.pressed === 'true' && /\bnotes\b/.test(s.body) && dots === 28, { marks: s.free.marks, pressed: s.pressed, dots });
  await put(page, 0.3, 27.5, 0.4, 20); await run(page, 100); await drawn(page);
  await shot(page, 'circle-ahead');
  check('away from any circle: no card', (await st(page)).out);
  await hold(page, 'KeyW', 1150);
  for (let k = 0; k < 8 && (await st(page)).free.near !== 1; k++) await hold(page, 'KeyW', 120);
  s = await st(page);
  check('walking into circle 1 shows stop 1 of the full version', s.free.near === 1 && !s.out && s.title === '27 rue de Fleurus' && s.tab === '1', { near: s.free.near, title: s.title, z: s.z });
  const body1 = await page.evaluate(() => document.getElementById('body').textContent.length);
  check('…with the full text, not the quick one', body1 === await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = window.__tour.STOPS[1].html; return d.textContent.length; }), body1);
  await drawn(page); await page.waitForTimeout(1500);
  await shot(page, 'note');
  await hold(page, 'KeyW', 900);
  s = await st(page);
  check('walking on out of the circle puts the card away', s.free.near === -1 && s.out, { near: s.free.near, z: s.z });
  // two circles that almost touch (stops 2 and 3): the nearer one wins, without flicker
  await put(page, 0, 10.3, 0, 0); await hold(page, 'ArrowLeft', 30);
  s = await st(page); const n2 = s.free.near;
  await put(page, -0.9, 10.4, -4, 8); await hold(page, 'ArrowLeft', 30);
  s = await st(page);
  check('neighbouring circles 2 and 3 each show their own card', n2 === 2 && s.free.near === 3 && s.title === 'Gertrude Stein', { n2, n3: s.free.near });

  // 6. set down at a stop from the plan and from the list
  await page.click('#plan .tour[data-mode="full"] .stop[data-i="10"]'); await settle(page);
  s = await st(page);
  check('a stop on the plan sets the walker down there, still on the free walk, card shown', s.mode === 'free' && s.free.near === 10 && Math.abs(s.x + 1.3) < 0.01 && Math.abs(s.z + 3.7) < 0.01 && s.title === 'How Do We Come to Know?', { x: s.x, z: s.z, near: s.free.near });
  await drawn(page); await page.waitForTimeout(400);
  await shot(page, 'at-10');
  await page.click('#btn-list'); await page.waitForTimeout(400);
  await page.click('#list-body button[data-i="17"]'); await settle(page);
  s = await st(page);
  check('a stop in the list does the same', s.mode === 'free' && s.free.near === 17 && Math.abs(s.x + 5.6) < 0.01 && !(await page.evaluate(() => document.getElementById('list').classList.contains('open'))), { x: s.x, z: s.z, near: s.free.near, title: s.title });
  await page.click('#btn-notes'); await page.waitForTimeout(300);
  s = await st(page);
  check('Notes off: circles and card gone, plan clear, still walking', !s.free.notes && s.out && s.pressed === 'false' && s.mode === 'free' && !/\bnotes\b/.test(s.body), s);
  await page.keyboard.press('n'); await page.waitForTimeout(300);
  check('N switches Notes too', (await st(page)).free.notes);

  // 7. leaving (from beside the door to the playground, which is open because the walker is there)
  await put(page, 20.6, -17.3, 23, -17.3); await run(page, 900);
  const wasOpen = await page.evaluate(() => window.__tour.door);
  await page.click('#btn-exit'); await settle(page);
  s = await st(page);
  check('ending the walk shuts the door to the playground', wasOpen === 1 && (await page.evaluate(() => window.__tour.door)) === 0, wasOpen);
  check('End walk: back on the title screen with the tour controls', s.mode === 'full' && !s.free.on && s.i === 0 && s.title === 'A Moveable Feast of Learning' && s.back && s.next && !s.notes && !s.exit && s.hash === '#start' && !/\bfree\b|\bnotes\b/.test(s.body) && s.dataMode === 'full', s);
  check('…where the three start buttons are again', (await page.$$('.start')).length === 3);
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => !window.__tour.moving && !document.getElementById('card').classList.contains('out'), null, { timeout: 120000 });
  s = await st(page);
  check('and the presentation runs as before', s.i === 1 && s.title === '27 rue de Fleurus' && s.mode === 'full', s.title);
  // from a stop: the list's view from above ends a walk; Home ends one
  await page.keyboard.press('Home'); await settle(page);
  await page.click('#start-free'); await page.waitForTimeout(600);
  await page.click('#btn-list'); await page.waitForTimeout(400);
  await page.click('#list-body button[data-i="28"]'); await settle(page);
  s = await st(page);
  check('the view from above, picked from the list, ends the walk and opens that stop', s.mode === 'full' && !s.free.on && s.i === 28 && s.y > 20 && s.next === true, { mode: s.mode, i: s.i, y: s.y });
  await page.keyboard.press('Home'); await settle(page);
  await page.click('#start-free'); await page.waitForTimeout(300); await hold(page, 'KeyW', 300);
  await page.keyboard.press('Home'); await settle(page);
  s = await st(page);
  check('Home ends a walk', s.mode === 'full' && s.i === 0 && s.title === 'A Moveable Feast of Learning', s);
  check('no page errors', errs.length === 0, errs);
  await page.close();

  // 8. the address link, and the walk on a phone
  ({ page, errs } = await open(browser, { hash: '#free-walk' }));
  await page.waitForTimeout(800);
  s = await st(page);
  check('#free-walk opens straight into the walk', s.mode === 'free' && s.free.on && s.title === 'Explore on Your Own', s);
  await page.evaluate(() => { location.hash = '#mission'; }); await settle(page);
  s = await st(page);
  check('a stop\'s address ends it', s.mode === 'full' && s.i === 12 && !s.free.on, s);
  check('no page errors (link)', errs.length === 0, errs);
  await page.close();
  ({ page, errs } = await open(browser, { vp: { width: 390, height: 780 }, touch: true }));
  const fit = await page.evaluate(() => { const b = document.getElementById('start-free').getBoundingClientRect(), c = document.getElementById('card').getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, bot: b.bottom, vw: innerWidth, vh: innerHeight, cardTop: c.top }; });
  check('phone: the free walk button is on the title card and on screen', fit.l >= 0 && fit.r <= fit.vw && fit.t >= fit.cardTop && fit.bot <= fit.vh, fit);
  await page.tap('#start-free'); await page.waitForTimeout(300); await run(page, 2500); await drawn(page); await page.waitForTimeout(300);
  await shot(page, 'phone-intro');
  const nav = await page.evaluate(() => { const r = document.getElementById('nav').getBoundingClientRect(), k = [...document.querySelectorAll('#nav .btn')].filter(b => !b.hidden).map(b => { const q = b.getBoundingClientRect(); return [b.id, Math.round(q.left), Math.round(q.right)]; }); return { l: r.left, r: r.right, vw: innerWidth, sw: document.documentElement.scrollWidth, k }; });
  check('phone: the walk\'s controls fit across the screen', nav.sw <= nav.vw && nav.k.every(q => q[1] >= 0 && q[2] <= nav.vw), nav);
  a = await st(page);
  await page.touchscreen.tap(195, 330);
  check('phone: a tap on the ground sets off', (await st(page)).free.going);
  await run(page, 8000);
  b = await st(page);
  check('phone: a tap on the ground walks there', b.z < a.z - 2, { from: a.z, to: b.z });
  await page.tap('#btn-notes'); await page.waitForTimeout(400);
  await page.evaluate(() => window.__tour.freeJump(14)); await settle(page);
  s = await st(page);
  check('phone: a card in a circle', s.free.near === 14 && !s.out && s.title === 'The Morning Salon', s.title);
  await drawn(page); await page.waitForTimeout(400);
  await shot(page, 'phone-note');
  check('no page errors (phone)', errs.length === 0, errs);
  await page.close();

  // 9. no 3D: nothing to walk in, so no button
  ({ page, errs } = await open(browser, { no3d: true, hash: '#free-walk' }));
  s = await page.evaluate(() => ({ shown: getComputedStyle(document.getElementById('start-free')).display !== 'none', mode: window.__tour.mode, title: document.getElementById('title').textContent, starts: [...document.querySelectorAll('.start')].filter(b => getComputedStyle(b).display !== 'none').length }));
  check('without 3D: the title screen, two start buttons, no free walk', !s.shown && s.mode === 'full' && s.starts === 2 && s.title === 'A Moveable Feast of Learning', s);
  await page.close();

  await browser.close();
  console.log(results.join('\n'));
  console.log(fails ? '\n' + fails + ' FAILED' : '\nall free walk checks passed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log(results.join('\n')); console.error(e); process.exit(1); });
