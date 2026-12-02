// Close-ups of the number tab on the text plaque, at several pixel densities and widths.
// The 3D view is blocked so the page starts at once; the plaque, list and plan still work without it.
// usage: node cap.js [--out ../shots] [--tag name] [--cls capflat] [--stop 1] [--bg #8c8a84]
const { chromium } = require('playwright-core');
const sharp = require('sharp');
const fs = require('fs'), path = require('path');
const PG = require('./page.js');
const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(__dirname, arg('out', '../shots')), TAG = arg('tag', 'cap'), CLS = arg('cls', ''), STOP = +arg('stop', 1), BG = arg('bg', '#8c8a84');
const mod = (...p) => fs.readFileSync(path.join(__dirname, 'node_modules', ...p));
const FONT = {
  bc500: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-500-normal.woff2'],
  bc600: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-600-normal.woff2'],
  nr: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-normal.woff2'],
  nri: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-italic.woff2']
};
const u = k => 'url(https://fonts.gstatic.com/l/' + k + '.woff2) format("woff2")';
const CSS = [
  `@font-face{font-family:"Barlow Condensed";font-weight:500;src:${u('bc500')}}`,
  `@font-face{font-family:"Barlow Condensed";font-weight:600;src:${u('bc600')}}`,
  `@font-face{font-family:"Newsreader";font-style:normal;font-weight:200 800;src:${u('nr')}}`,
  `@font-face{font-family:"Newsreader";font-style:italic;font-weight:200 800;src:${u('nri')}}`
].join('\n');
// [name, width, height, device pixel ratio]
const CASES = (arg('cases', '') ? JSON.parse(arg('cases')) : [['phone3x', 375, 667, 3], ['phone2x', 390, 844, 2], ['desk1x', 1600, 900, 1], ['desk125', 1536, 864, 1.25], ['desk15', 1280, 720, 1.5], ['desk2x', 1440, 900, 2], ['odd1x', 1367, 771, 1]]);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const tiles = [];
  for (const [name, W, H, dpr] of CASES) {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
    page.on('pageerror', e => console.log('[pageerror]', e.message));
    await page.route('**/*', route => {
      const url = route.request().url();
      if (url.startsWith('file:')) return route.continue();
      if (url.includes('fonts.googleapis.com')) return route.fulfill({ contentType: 'text/css', body: CSS });
      const m = url.match(/fonts\.gstatic\.com\/l\/(\w+)\.woff2/);
      if (m && FONT[m[1]]) return route.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: mod(...FONT[m[1]]) });
      return route.abort();
    });
    await page.goto(PG.url());
    await page.waitForFunction(() => document.body.classList.contains('no3d'), null, { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(([c, bg, mode]) => { if (c) document.body.classList.add(c); document.body.style.background = bg; if (mode) window.__tour.setMode(mode); }, [CLS, BG, arg('mode', '')]);
    await page.evaluate(k => window.__tour.go(k, { now: true, force: true }), STOP);
    await page.waitForTimeout(350);
    const r = await page.evaluate(() => { const b = document.getElementById('cap').getBoundingClientRect(), c = document.getElementById('card').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, cardTop: c.top, cardLeft: c.left, cardW: c.width }; });
    const pad = 16, clip = { x: Math.floor(r.x - pad), y: Math.floor(r.y - pad), width: Math.ceil(r.w + 2 * pad), height: Math.ceil(r.h + pad + 22) };
    const raw = await page.screenshot({ clip, type: 'png' });
    const meta = await sharp(raw).metadata();
    const zoom = Math.max(1, Math.round(10 / dpr));
    const big = await sharp(raw).resize({ width: meta.width * zoom, kernel: 'nearest' }).png().toBuffer();
    fs.writeFileSync(path.join(OUT, `${TAG}-${name}.png`), big);
    tiles.push({ name, big, w: meta.width * zoom, h: meta.height * zoom });
    console.log(name, 'cap at', r.x.toFixed(2), r.y.toFixed(2), 'card top', r.cardTop.toFixed(2), 'left', r.cardLeft.toFixed(2), 'w', r.cardW.toFixed(2), '->', meta.width + 'x' + meta.height, 'x' + zoom);
    if (arg('full', '')) await page.screenshot({ path: path.join(OUT, `${TAG}-${name}-page.png`) });
    await page.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
