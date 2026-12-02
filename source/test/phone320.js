const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [w, h, d, stop] of [[320, 568, 2, 0], [320, 568, 2, 3], [360, 640, 3, 0]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d });
    await page.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
    await page.goto('file://' + path.join(__dirname, '..', 'dist', 'open.html'));
    await page.waitForFunction(() => document.body.classList.contains('no3d'));
    await page.evaluate(k => { document.body.style.background = '#8fa7c0'; window.__tour.setMode('quick'); window.__tour.go(k, { now: true, force: true }); }, stop);
    await page.waitForTimeout(500);
    const info = await page.evaluate(() => { const c = document.getElementById('card').getBoundingClientRect(); return { top: c.top, left: c.left, w: c.width, h: c.height, sw: document.documentElement.scrollWidth, cls: document.body.className }; });
    console.log(w, h, d, stop, JSON.stringify(info));
    await page.screenshot({ path: path.join(__dirname, '..', 'shots', `ph-${w}-${stop}.png`) });
    await page.close();
  }
  await browser.close();
})();
