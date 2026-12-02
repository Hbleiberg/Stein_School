// Render stops of the built page in headless Chrome (software GL) and save screenshots.
// usage: node shot.js [--stops 0,5,9 | all] [--w 1600] [--h 900] [--out ../shots] [--tag name] [--walk a:b:frames]
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const PG = require('./page.js');
const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const W = +arg('w', 1600), H = +arg('h', 900), OUT = path.resolve(__dirname, arg('out', '../shots')), TAG = arg('tag', '');
const mod = (...p) => fs.readFileSync(path.join(__dirname, 'node_modules', ...p));
const FILES = {
  bc500: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-500-normal.woff2'],
  bc600: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-600-normal.woff2'],
  frh400: ['@fontsource/frank-ruhl-libre', 'files', 'frank-ruhl-libre-hebrew-400-normal.woff2'],
  frh500: ['@fontsource/frank-ruhl-libre', 'files', 'frank-ruhl-libre-hebrew-500-normal.woff2'],
  frh700: ['@fontsource/frank-ruhl-libre', 'files', 'frank-ruhl-libre-hebrew-700-normal.woff2'],
  frl400: ['@fontsource/frank-ruhl-libre', 'files', 'frank-ruhl-libre-latin-400-normal.woff2'],
  nr: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-normal.woff2'],
  nri: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-italic.woff2']
};
const u = k => 'url(https://fonts.gstatic.com/l/' + k + '.woff2) format("woff2")';
const HEB = 'unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F';
const LAT = 'unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const CSS = [
  `@font-face{font-family:"Barlow Condensed";font-weight:500;src:${u('bc500')}}`,
  `@font-face{font-family:"Barlow Condensed";font-weight:600;src:${u('bc600')}}`,
  `@font-face{font-family:"Frank Ruhl Libre";font-weight:400;src:${u('frh400')};${HEB}}`,
  `@font-face{font-family:"Frank Ruhl Libre";font-weight:500;src:${u('frh500')};${HEB}}`,
  `@font-face{font-family:"Frank Ruhl Libre";font-weight:700;src:${u('frh700')};${HEB}}`,
  `@font-face{font-family:"Frank Ruhl Libre";font-weight:400;src:${u('frl400')};${LAT}}`,
  `@font-face{font-family:"Newsreader";font-style:normal;font-weight:200 800;src:${u('nr')};${LAT}}`,
  `@font-face{font-family:"Newsreader";font-style:italic;font-weight:200 800;src:${u('nri')};${LAT}}`
].join('\n');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +arg('dpr', 1), reducedMotion: arg('reduce', '') ? 'reduce' : 'no-preference' });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { errors.push(m.text()); console.log('[' + m.type() + ']', m.text().slice(0, 300)); } });
  page.on('pageerror', e => { errors.push(e.message); console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')); });
  await page.addInitScript(() => { window.__noAdapt = true; });
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith('file:')) return route.continue();
    if (url.includes('three.min.js')) return route.fulfill({ contentType: 'application/javascript', body: mod('three', 'build', 'three.min.js') });
    if (url.includes('fonts.googleapis.com')) return route.fulfill({ contentType: 'text/css', body: CSS });
    const m = url.match(/fonts\.gstatic\.com\/l\/(\w+)\.woff2/);
    if (m && FILES[m[1]]) return route.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: mod(...FILES[m[1]]) });
    return route.abort();
  });
  const t0 = Date.now();
  await page.goto(PG.url(arg('hash', '') ? '#' + arg('hash') : ''));
  await page.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('no3d'), null, { timeout: 180000 });
  console.log('ready in', Date.now() - t0, 'ms; 3d:', await page.evaluate(() => !document.body.classList.contains('no3d')));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);
  if (arg('mode', '')) await page.evaluate(m => window.__tour.setMode(m), arg('mode'));
  const n = await page.evaluate(() => window.__tour.tour.length);
  if (arg('check', '')) { console.log('PATH CHECK', JSON.stringify(await page.evaluate(() => ({ full: window.__tour.checkPaths('full'), quick: window.__tour.checkPaths('quick') })), null, 1)); }
  const walk = arg('walk', '');
  if (walk) {
    const [a, b, frames] = walk.split(':').map(Number);
    await page.evaluate(i => window.__tour.go(i, { now: true }), a);
    await page.waitForTimeout(400);
    await page.evaluate(i => window.__tour.go(i), b);
    for (let k = 0; k < frames; k++) { await page.waitForTimeout(+arg('gap', 350)); await page.screenshot({ path: path.join(OUT, `walk${TAG}-${a}-${b}-${String(k).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 }); }
  } else {
    const which = arg('stops', 'all');
    const list = which === 'all' ? [...Array(n).keys()] : which.split(',').map(Number);
    for (const i of list) {
      await page.evaluate(k => window.__tour.go(k, { now: true, force: true }), i);
      await page.waitForTimeout(+arg('wait', 500));
      const id = await page.evaluate(k => window.__tour.tour[k].id, i);
      await page.screenshot({ path: path.join(OUT, `${TAG}${String(i).padStart(2, '0')}-${id}.jpg`), type: 'jpeg', quality: 84 });
      console.log('shot', i, id);
    }
  }
  if (arg('info', '')) console.log(JSON.stringify(await page.evaluate(() => ({ dpr: devicePixelRatio, w: innerWidth, h: innerHeight })), null, 0));
  console.log('errors:', errors.length);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
