// The "Read the paper" button and its dialog: it opens over the tour, holds the whole paper, keeps the tour's keys
// from moving the tour while it is open, closes with Close, Escape or a click on the backdrop, and hands focus back.
// Checked on a laptop, on a 320-pixel phone and on a free walk. Needs no 3D.  Options: --shots saves pictures to shots/.
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const PG = require('./page.js');
const SHOTS = process.argv.includes('--shots');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const mod = (...p) => fs.readFileSync(path.join(__dirname, 'node_modules', ...p));
const FILES = { bc500: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-500-normal.woff2'], bc600: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-600-normal.woff2'],
  nr: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-normal.woff2'], nri: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-italic.woff2'] };
const u = k => 'url(https://fonts.gstatic.com/l/' + k + '.woff2) format("woff2")';
const CSS = [`@font-face{font-family:"Barlow Condensed";font-weight:500;src:${u('bc500')}}`, `@font-face{font-family:"Barlow Condensed";font-weight:600;src:${u('bc600')}}`,
  `@font-face{font-family:"Newsreader";font-style:normal;font-weight:200 800;src:${u('nr')}}`, `@font-face{font-family:"Newsreader";font-style:italic;font-weight:200 800;src:${u('nri')}}`].join('\n');
// as free.js opens the page: three.js and the fonts served from node_modules, nothing else from the network
async function open(browser, hash, vp, no3d) {
  const page = await browser.newPage({ viewport: vp, deviceScaleFactor: SHOTS ? 2 : 1 });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { window.__noAdapt = true; window.__lowShadow = true; });
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith('file:')) return route.continue();
    if (url.includes('three.min.js')) return no3d ? route.abort() : route.fulfill({ contentType: 'application/javascript', body: mod('three', 'build', 'three.min.js') });
    if (url.includes('fonts.googleapis.com')) return route.fulfill({ contentType: 'text/css', body: CSS });
    const m = url.match(/fonts\.gstatic\.com\/l\/(\w+)\.woff2/);
    if (m && FILES[m[1]]) return route.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: mod(...FILES[m[1]]) });
    return route.abort();
  });
  await page.goto(PG.url(hash || ''));
  await page.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('no3d'), null, { timeout: 180000 });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  return { page, errs };
}
const isOpen = page => page.evaluate(() => document.getElementById('paper').open);
const tourAt = page => page.evaluate(() => window.__tour.state.i);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  for (const [name, vp, no3d] of [['laptop', { width: 1280, height: 800 }], ['phone 375', { width: 375, height: 700 }], ['laptop without 3D', { width: 1280, height: 800 }, true], ['phone 320 without 3D', { width: 320, height: 640 }, true]]) {
    const { page, errs } = await open(browser, '#start', vp, no3d);
    const btn = page.locator('#btn-paper');
    ok(await btn.isVisible(), name + ': the button is shown');
    const clear = await page.evaluate(() => { const r = document.getElementById('btn-paper').getBoundingClientRect(), hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) return 'off the screen';
      for (const id of ['map', 'card', 'nav', 'no3d-note']) { const e = document.getElementById(id); if (e && getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden') && hit(r, e.getBoundingClientRect())) return 'over #' + id; }
      return ''; });
    ok(!clear, name + ': the button is on the screen and covers nothing' + (clear ? ' (' + clear + ')' : ''));
    await btn.click(); await page.waitForTimeout(150);
    ok(await isOpen(page), name + ': a click opens the paper');
    const c = await page.evaluate(() => { const a = document.querySelector('.paper-text');
      return { h: a.querySelectorAll('h2,h3,h4').length, table: a.querySelectorAll('tbody tr').length, refs: a.querySelectorAll('.refs p').length, last: a.textContent.trim().slice(-40),
        focus: document.activeElement && document.activeElement.id, scrolls: a.scrollHeight > a.clientHeight, wide: a.scrollWidth <= a.clientWidth + 1 }; });
    ok(c.h === 28 && c.table === 6 && c.refs === 14, name + ': all of it is there (' + c.h + ' headings, ' + c.table + ' values, ' + c.refs + ' references)');
    ok(c.focus === 'paper-close', name + ': focus is on Close');
    ok(c.scrolls && c.wide, name + ': it scrolls down, and nothing runs off its side');
    if (SHOTS) { await page.keyboard.press('Escape'); await page.waitForTimeout(150); await page.screenshot({ path: path.join(PG.ROOT, 'shots', 'paper-button-' + name.replace(/\W+/g, '') + '.png') }); await btn.click(); await page.waitForTimeout(150); }
    if (SHOTS) await page.screenshot({ path: path.join(PG.ROOT, 'shots', 'paper-' + name.replace(/\W+/g, '') + '.png') });
    await page.focus('.paper-text');
    const at = await tourAt(page);
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('PageDown'); await page.waitForTimeout(150);
    ok(await isOpen(page) && await tourAt(page) === at && await page.evaluate(() => document.querySelector('.paper-text').scrollTop > 0), name + ': the keys scroll the paper and do not move the tour');
    await page.keyboard.press('Escape'); await page.waitForTimeout(150);
    ok(!await isOpen(page), name + ': Escape closes it');
    ok(await page.evaluate(() => document.activeElement.id) === 'btn-paper', name + ': focus goes back to the button');
    await btn.click(); await page.waitForTimeout(100); await page.mouse.click(3, 3); await page.waitForTimeout(150);
    ok(!await isOpen(page), name + ': a click beside it closes it');
    await btn.click(); await page.waitForTimeout(100); await page.click('#paper-close'); await page.waitForTimeout(150);
    ok(!await isOpen(page), name + ': Close closes it');
    ok(errs.length === 0, name + ': no errors' + (errs.length ? ' (' + errs.join('; ') + ')' : ''));
    await page.close();
  }
  // on a free walk the walker must not keep walking, and the keys must scroll the paper, not walk
  const { page, errs } = await open(browser, '#free-walk', { width: 1280, height: 800 });
  if (await page.evaluate(() => window.__tour && window.__tour.free && window.__tour.free.on)) {
    await page.click('#btn-paper'); await page.waitForTimeout(150);
    const before = await page.evaluate(() => [window.__tour.free.keys.filter(Boolean).length, document.querySelector('.paper-text').scrollTop]);
    await page.keyboard.down('ArrowDown'); await page.waitForTimeout(200); await page.keyboard.up('ArrowDown');
    const keys = await page.evaluate(() => window.__tour.free.keys.filter(Boolean).length);
    ok(before[0] === 0 && keys === 0, 'free walk: the paper\'s keys do not walk');
    await page.keyboard.press('Escape');
    ok(errs.length === 0, 'free walk: no errors' + (errs.length ? ' (' + errs.join('; ') + ')' : ''));
  } else console.log('skip free walk: it needs the 3D view');
  await page.close();
  await browser.close();
  console.log(fails ? fails + ' failed' : 'all passed');
  process.exit(fails ? 1 : 0);
})();
