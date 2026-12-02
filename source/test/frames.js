// The walks between stops, driven frame by frame with the clock in the test's hands: the page's own code, at exact
// frame rates. A walk that lasts a whole number of frames ends on a frame whose progress is a hair short of 1, and
// the easing can then round to a hair over 1: the curve the camera follows throws when asked for a point past its
// end, so that last step must be held at 1 (stepTransition in 06-app.js). This looks for script errors on the way
// and checks that every walk arrives.
// usage: node frames.js [--tours full,quick] [--from 0] [--to 99] [--clocks exact,ms,tenth,50hz,120hz] [--w 480] [--h 300]
//   clocks: how the frame times are rounded. exact: n/60 s as it comes; ms: to whole milliseconds, as Safari gives
//   them; tenth: to tenths of a millisecond, as Chrome does; 50hz and 120hz: other screens.
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const PG = require('./page.js');
const three = fs.readFileSync(path.join(__dirname, 'node_modules/three/build/three.min.js'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const TOURS = arg('tours', 'full,quick').split(','), FROM = +arg('from', 0), TO = +arg('to', 99), CLOCKS = arg('clocks', 'exact,ms,tenth,50hz,120hz').split(',');
let fails = 0;
const check = (name, ok, info) => { if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (info === undefined ? '' : '  ' + JSON.stringify(info))); };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: +arg('w', 480), height: +arg('h', 300) } });   // small: nothing here is looked at
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => {
    window.__noAdapt = true; window.__lowShadow = true;
    // the page draws on the browser's frames until the test takes the clock; from then on a frame comes only when pumped
    const real = window.requestAnimationFrame.bind(window), queue = [];
    let manual = false, n = 0, model = '', base = 0, last = 0;
    window.requestAnimationFrame = cb => manual ? queue.push(cb) : real(cb);
    const at = k => { const hz = model === '50hz' ? 50 : model === '120hz' ? 120 : 60, t = base + k * 1000 / hz; return last = model === 'ms' ? Math.round(t) : model === 'tenth' ? Math.round(t * 10) / 10 : t; };
    // Nothing is looked at here, so once the test has the clock the drawing itself is switched off: the page does all
    // its own work each frame and the software renderer, which takes half a second a frame, does none.
    const still = () => { for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (C) for (const f of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) if (C.prototype[f]) C.prototype[f] = function () {}; };
    // each clock starts on a whole second, later than any time the page has seen (a real page is a few seconds old)
    window.__clock = m => { if (!manual) still(); manual = true; if (m !== model) { model = m; n = 0; base = (Math.ceil(Math.max(last, performance.now()) / 1000) + 1) * 1000; } };
    // run frames until the walk is over (or `most` have gone by); a throw inside a frame is caught and returned
    window.__pump = most => {
      let thrown = null, k = 0;
      for (; k < most; k++) {
        const run = queue.splice(0), t = at(++n);
        for (const cb of run) { try { cb(t); } catch (e) { thrown = thrown || (e && e.message) + ' | ' + String(e && e.stack).split('\n').slice(1, 4).join(' | '); } }
        if (k > 2 && !window.__tour.moving) break;
      }
      return { frames: k + 1, thrown };
    };
  });
  await page.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:')) return r.continue(); if (u.includes('three.min.js')) return r.fulfill({ contentType: 'application/javascript', body: three }); return r.abort(); });
  await page.goto(PG.url(''));
  await page.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 180000 });
  await page.waitForTimeout(600);
  check('3D is running', await page.evaluate(() => !!window.__tour.cam));
  await page.evaluate(() => { window.__clock('exact'); });
  await page.waitForTimeout(300);   // the browser's last frame of its own comes and queues the next with the test
  let walks = 0, threw = 0, lost = 0, frames = 0;
  for (const clock of CLOCKS) for (const mode of TOURS) {
    const n = await page.evaluate(m => { window.__tour.setMode(m); return window.__tour.tour.length; }, mode);
    const bad = [];
    for (let a = Math.max(0, FROM); a < Math.min(n - 1, TO); a++) {
      const r = await page.evaluate(([a, clock]) => {
        const T = window.__tour;
        window.__clock(clock);
        T.go(a, { now: true, force: true }); window.__pump(4);
        T.go(a + 1);
        const p = window.__pump(900), s = T.tour[a + 1], c = T.cam;
        return { frames: p.frames, thrown: p.thrown, moving: T.moving, i: T.state.i, off: Math.hypot(c.pos.x - s.pos[0], c.pos.y - s.pos[1], c.pos.z - s.pos[2]) };
      }, [a, clock]);
      walks++; frames += r.frames;
      if (r.thrown) { threw++; bad.push([a + '→' + (a + 1), r.frames + ' frames', r.thrown]); }
      else if (r.moving || r.i !== a + 1 || r.off > 1e-6) { lost++; bad.push([a + '→' + (a + 1), 'did not arrive', r]); }
    }
    check('the ' + mode + ' version, every walk to the next stop, frame times ' + clock + ': each arrives and no frame throws', bad.length === 0, bad.slice(0, 6));
  }
  check('no script errors reached the page', errs.length === 0, errs.slice(0, 4));
  console.log('info  ' + walks + ' walks, ' + frames + ' frames; ' + threw + ' threw, ' + lost + ' did not arrive');
  console.log(fails ? '\n' + fails + ' FAILED' : '\nall frame checks passed');
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
