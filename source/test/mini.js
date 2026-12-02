// Fast checks that need no 3D: address hashes for both versions, the number tab, and each card starting at its top.
const { chromium } = require('playwright-core');
const path = require('path');
const PG = require('./page.js');
async function open(browser, hash, vp) {
  const page = await browser.newPage({ viewport: vp || { width: 375, height: 600 }, deviceScaleFactor: 2 });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await page.goto(PG.url(hash || ''));
  await page.waitForFunction(() => document.body.classList.contains('no3d'));
  await page.waitForTimeout(250);
  return { page, errs };
}
const st = page => page.evaluate(() => { const c = document.getElementById('cap'), s = document.querySelector('#card .scroll');
  return { mode: window.__tour.mode, i: window.__tour.state.i, hash: location.hash, title: document.getElementById('title').textContent, tab: c.hidden ? '(hidden)' : document.getElementById('cap-n').textContent,
    tabShown: getComputedStyle(c).display !== 'none', scrollTop: s.scrollTop, overflow: s.scrollHeight - s.clientHeight }; });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const out = [];
  for (const h of ['', '#start', '#title', '#quick-start', '#stein', '#quick-stein', '#quick-beach', '#quick-four-teachers', '#feast', '#nonsense']) {
    const { page, errs } = await open(browser, h);
    out.push(['open ' + (h || '(no hash)'), await st(page), errs]);
    await page.close();
  }
  // a long card on a short phone: scroll it, go on, and the next card must start at its top
  let { page, errs } = await open(browser, '#axiology', { width: 375, height: 560 });
  await page.evaluate(() => { document.querySelector('#card .scroll').scrollTop = 9999; });
  out.push(['axiology scrolled down', await st(page)]);
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(250);
  out.push(['next', await st(page)]);
  await page.evaluate(() => { document.querySelector('#card .scroll').scrollTop = 9999; });
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(250);
  out.push(['back', await st(page)]);
  await page.keyboard.press('Home'); await page.waitForTimeout(250);
  out.push(['Home', await st(page)]);
  await page.keyboard.press('q'); await page.waitForTimeout(250);
  out.push(['q', await st(page)]);
  for (let k = 0; k < 6; k++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120); }
  out.push(['six more', await st(page)]);
  // the tab itself is not a button: a click on it must not move the tour
  const before = (await st(page)).i;
  const b = await page.evaluate(() => { const r = document.getElementById('cap').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(b.x, b.y); await page.waitForTimeout(250);
  out.push(['click on the tab', before, (await st(page)).i, errs]);
  await page.close();
  for (const x of out) console.log(JSON.stringify(x));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
