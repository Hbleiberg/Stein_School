// The two versions: start buttons, walking the whole quick version, switching back to the full one, list tabs, deep links.
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const PG = require('./page.js');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'shots');
const three = fs.readFileSync(path.join(__dirname, 'node_modules/three/build/three.min.js'));
async function open(browser, hash) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 800 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { window.__noAdapt = true; window.__lowShadow = true; });
  await page.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:')) return r.continue(); if (u.includes('three.min.js')) return r.fulfill({ contentType: 'application/javascript', body: three }); return r.abort(); });
  await page.goto(PG.url(hash || ''));
  await page.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 180000 });
  await page.waitForTimeout(400);
  return { page, errs };
}
const st = page => page.evaluate(() => ({ mode: window.__tour.mode, i: window.__tour.state.i, n: window.__tour.tour.length - 1, hash: location.hash, title: document.getElementById('title').textContent, count: document.getElementById('count').textContent }));
const settle = page => page.waitForFunction(() => !window.__tour.moving && !document.getElementById('card').classList.contains('out') && !document.getElementById('veil').classList.contains('on'), null, { timeout: 240000 });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const out = [];
  let { page, errs } = await open(browser);
  out.push(['start', await st(page), await page.evaluate(() => [...document.querySelectorAll('.start')].map(b => b.textContent + (b.getAttribute('aria-current') ? ' [current]' : '')))]);
  // quick version, start to finish, by keyboard
  await page.click('#start-quick'); await settle(page);
  out.push(['clicked Quick version', await st(page)]);
  const seen = [];
  const total = (await st(page)).n;
  for (let k = 0; k < total; k++) { await page.keyboard.press('ArrowRight'); await settle(page); const s = await st(page); seen.push(s.i + ':' + s.title); }
  out.push(['quick walk', seen.join(' | ')]);
  out.push(['quick end', await st(page), await page.evaluate(() => document.getElementById('btn-next').disabled)]);
  // list shows the quick stops first; the Full tab switches version
  await page.click('#btn-list'); await page.waitForTimeout(400);
  out.push(['list (quick)', await page.evaluate(() => ({ items: document.querySelectorAll('#list-body button').length, tab: document.querySelector('[data-tab][aria-pressed="true"]').dataset.tab }))]);
  await page.screenshot({ path: path.join(OUT, 'q-list.jpg'), type: 'jpeg', quality: 80 });
  await page.click('#tab-full'); await page.waitForTimeout(200);
  out.push(['list (full tab)', await page.evaluate(() => document.querySelectorAll('#list-body button').length)]);
  await page.click('#list-body button[data-i="16"]'); await settle(page);
  out.push(['picked full stop 16', await st(page)]);
  // back to the start, then the full presentation
  await page.keyboard.press('Home'); await settle(page);
  out.push(['Home', await st(page), await page.evaluate(() => [...document.querySelectorAll('.start')].map(b => b.dataset.start + (b.getAttribute('aria-current') ? '*' : '')))]);
  await page.keyboard.press('q'); await settle(page);
  out.push(['q at start', await st(page)]);
  await page.keyboard.press('ArrowLeft'); await settle(page);
  await page.screenshot({ path: path.join(OUT, 'q-title.jpg'), type: 'jpeg', quality: 80 });
  await page.click('#start-full'); await settle(page);
  out.push(['clicked Full presentation', await st(page)]);
  await page.keyboard.press('ArrowRight'); await settle(page);
  out.push(['next in full', await st(page), errs]);
  await page.close();
  // deep links
  ({ page, errs } = await open(browser, '#quick-mission'));
  out.push(['#quick-mission', await st(page), errs]);
  await page.close();
  ({ page, errs } = await open(browser, '#quick-fitzgerald'));
  out.push(['#quick-fitzgerald', await st(page), errs]);
  await page.close();
  ({ page, errs } = await open(browser, '#mission'));
  out.push(['#mission', await st(page), errs]);
  await page.close();
  for (const x of out) console.log(JSON.stringify(x));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
