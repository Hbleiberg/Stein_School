// Print the colour of each device-pixel row down a column through the number tab, to find seams.
const { chromium } = require('playwright-core');
const sharp = require('sharp');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  const dpr = +arg('dpr', 1.25), W = +arg('w', 1536), H = +arg('h', 864), dx = +arg('dx', 39);
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
  await page.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await page.goto('file://' + path.join(ROOT, 'dist', 'open.html'));
  await page.waitForFunction(() => document.body.classList.contains('no3d'));
  await page.evaluate(() => { document.body.style.background = '#8c8a84'; window.__tour.go(1, { now: true, force: true }); });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => { const b = document.getElementById('cap').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });
  const clip = { x: Math.floor(r.x) - 4, y: Math.floor(r.y) - 4, width: 90, height: 64 };
  const raw = await page.screenshot({ clip, type: 'png' });
  const { data, info } = await sharp(raw).raw().toBuffer({ resolveWithObject: true });
  const col = Math.round((r.x - clip.x + dx) * dpr);
  console.log('dpr', dpr, 'cap', r, 'image', info.width, info.height, 'column', col);
  let prev = '';
  for (let y = 0; y < info.height; y++) {
    const o = (y * info.width + col) * info.channels, c = [data[o], data[o + 1], data[o + 2]].join(',');
    if (c !== prev) console.log(String(y).padStart(3), ((y / dpr) + clip.y - (r.y + r.h)).toFixed(2).padStart(7), c);
    prev = c;
  }
  await browser.close();
})();
