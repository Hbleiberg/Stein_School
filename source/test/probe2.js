// Title card on small phones: is its scroll area scrolled, and does everything fit? (real fonts, no 3D)
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const PG = require('./page.js');
const mod = (...p) => fs.readFileSync(path.join(__dirname, 'node_modules', ...p));
const FONT = { bc500: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-500-normal.woff2'], bc600: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-600-normal.woff2'],
  nr: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-normal.woff2'], nri: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-italic.woff2'] };
const u = k => 'url(https://fonts.gstatic.com/l/' + k + '.woff2) format("woff2")';
const CSS = [`@font-face{font-family:"Barlow Condensed";font-weight:500;src:${u('bc500')}}`, `@font-face{font-family:"Barlow Condensed";font-weight:600;src:${u('bc600')}}`,
  `@font-face{font-family:"Newsreader";font-style:normal;font-weight:200 800;src:${u('nr')}}`, `@font-face{font-family:"Newsreader";font-style:italic;font-weight:200 800;src:${u('nri')}}`].join('\n');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [w, h, d, stop, mode] of JSON.parse(process.argv[2] || '[[320,568,2,0,"full"],[360,640,3,0,"full"],[375,667,3,0,"full"],[320,568,2,5,"quick"]]')) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d });
    await page.route('**/*', route => {
      const url = route.request().url();
      if (url.startsWith('file:')) return route.continue();
      if (url.includes('fonts.googleapis.com')) return route.fulfill({ contentType: 'text/css', body: CSS });
      const m = url.match(/fonts\.gstatic\.com\/l\/(\w+)\.woff2/);
      if (m && FONT[m[1]]) return route.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: mod(...FONT[m[1]]) });
      return route.abort();
    });
    await page.goto(PG.url());
    await page.waitForFunction(() => document.body.classList.contains('no3d'));
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(([k, m]) => { document.body.style.background = '#8fa7c0'; if (m !== 'full') window.__tour.setMode(m); if (k) window.__tour.go(k, { now: true, force: true }); }, [stop, mode]);
    await page.waitForTimeout(500);
    const info = await page.evaluate(() => { const c = document.getElementById('card').getBoundingClientRect(), s = document.querySelector('.plaque .scroll'), n = document.getElementById('nav').getBoundingClientRect(), nx = document.getElementById('btn-next').getBoundingClientRect();
      return { cardTop: +c.top.toFixed(1), cardH: +c.height.toFixed(1), scrollTop: s.scrollTop, scrollH: s.scrollHeight, clientH: s.clientHeight, navRight: +nx.right.toFixed(1), vw: innerWidth }; });
    console.log(w + 'x' + h, '@' + d, 'stop', stop, mode, JSON.stringify(info));
    await page.screenshot({ path: path.join(__dirname, '..', 'shots', `pb-${w}-${stop}.png`) });
    await page.close();
  }
  await browser.close();
})();
