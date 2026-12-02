// The published page, served over HTTP from the repository's root as it will be on GitHub Pages
// (there: python3 -m http.server <port>): does it open and run under its own Content-Security-Policy, with nothing refused?
// usage: node site.js <port> [path]      path defaults to /Stein_School.html
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const three = fs.readFileSync(path.join(__dirname, 'node_modules/three/build/three.min.js'));
const mod = (...p) => fs.readFileSync(path.join(__dirname, 'node_modules', ...p));
const FONT = { bc500: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-500-normal.woff2'], bc600: ['@fontsource/barlow-condensed', 'files', 'barlow-condensed-latin-600-normal.woff2'],
  nr: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-normal.woff2'], nri: ['@fontsource-variable/newsreader', 'files', 'newsreader-latin-standard-italic.woff2'] };
const u = k => 'url(https://fonts.gstatic.com/l/' + k + '.woff2) format("woff2")';
const CSS = [`@font-face{font-family:"Barlow Condensed";font-weight:500;src:${u('bc500')}}`, `@font-face{font-family:"Barlow Condensed";font-weight:600;src:${u('bc600')}}`,
  `@font-face{font-family:"Newsreader";font-style:normal;font-weight:200 800;src:${u('nr')}}`, `@font-face{font-family:"Newsreader";font-style:italic;font-weight:200 800;src:${u('nri')}}`].join('\n');
const URL = 'http://localhost:' + (process.argv[2] || 8080) + (process.argv[3] || '/Stein_School.html');
let fails = 0; const out = [];
const check = (name, ok, detail) => { if (!ok) fails++; out.push((ok ? 'ok   ' : 'FAIL ') + name + (detail !== undefined ? '  ' + JSON.stringify(detail) : '')); };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  for (const [name, w, h] of [['desktop 1280', 1280, 800], ['about 800 wide', 800, 900], ['phone', 390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    const errs = [], refused = [], asked = [];
    page.on('pageerror', e => errs.push(e.message));
    page.on('console', m => { if (/Content Security Policy|Refused to/i.test(m.text())) refused.push(m.text().slice(0, 160)); });
    await page.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); window.__noAdapt = true; window.__lowShadow = true; });
    await page.route('**/*', route => {
      const url = route.request().url();
      if (url.startsWith('http://localhost')) return route.continue();
      asked.push(url.replace(/\?.*/, '').slice(0, 70));
      if (url.includes('cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')) return route.fulfill({ contentType: 'application/javascript', body: three });
      if (url.includes('fonts.googleapis.com')) return route.fulfill({ contentType: 'text/css', body: CSS });
      const m = url.match(/fonts\.gstatic\.com\/l\/(\w+)\.woff2/);
      if (m && FONT[m[1]]) return route.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: mod(...FONT[m[1]]) });
      return route.abort();
    });
    const resp = await page.goto(URL);
    check(name + ': served', resp.status() === 200, resp.status());
    const meta = await page.evaluate(() => ({ csp: !!document.querySelector('meta[http-equiv="Content-Security-Policy"]'), cspSecond: document.head.children[1].getAttribute('http-equiv'), robots: (document.querySelector('meta[name=robots]') || {}).content, lock: !!document.getElementById('lock') || !!document.getElementById('pw') || document.body.classList.contains('locked'), text: document.body.innerText.replace(/\s+/g, ' ').trim() }));
    check(name + ': policy is the second tag in the head, page asks not to be indexed, no password asked', meta.csp && meta.cspSecond === 'Content-Security-Policy' && meta.robots === 'noindex, nofollow' && !meta.lock, meta);
    await page.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('no3d'), null, { timeout: 180000 });
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
    const st = await page.evaluate(() => ({ ready: document.body.classList.contains('ready'), no3d: document.body.classList.contains('no3d'), title: document.getElementById('title').textContent,
      fonts: [document.fonts.check('600 20px "Barlow Condensed"'), document.fonts.check('400 20px "Newsreader"')], three: typeof THREE !== 'undefined' && THREE.REVISION, csp: window.__csp.slice() }));
    check(name + ': 3D running, fonts loaded', st.ready && !st.no3d && st.title === 'A Moveable Feast of Learning' && st.fonts[0] && st.fonts[1] && st.three === '128', st);
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => !window.__tour.moving && !document.getElementById('card').classList.contains('out'), null, { timeout: 120000 });
    await page.keyboard.press('f'); await page.waitForTimeout(300); await page.keyboard.press('Escape'); await page.keyboard.press('m'); await page.keyboard.press('m'); await page.keyboard.press('l'); await page.waitForTimeout(300); await page.keyboard.press('Escape');
    const st2 = await page.evaluate(() => ({ i: window.__tour.state.i, title: document.getElementById('title').textContent, csp: window.__csp.slice() }));
    check(name + ': walks to stop 1; map, list and full-screen keys used', st2.i === 1 && st2.title === '27 rue de Fleurus', st2);
    check(name + ': nothing refused by the policy, no page errors', st2.csp.length === 0 && refused.length === 0 && errs.length === 0, { csp: st2.csp, refused, errs });
    check(name + ': only the expected outside hosts were asked for', asked.every(a => /^https:\/\/(cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js|fonts\.googleapis\.com\/css2|fonts\.gstatic\.com\/)/.test(a)), [...new Set(asked)]);
    if (name.startsWith('desktop')) {
      // control: the policy really is in force, and the listener really sees a refusal
      await page.evaluate(() => { const s = document.createElement('script'); s.src = 'https://example.com/x.js'; document.head.appendChild(s); try { fetch('https://example.com/y').catch(() => {}); } catch (e) {} });
      await page.waitForTimeout(400);
      const ctl = await page.evaluate(() => window.__csp.slice());
      check('control: an outside script and an outside request are refused', ctl.some(x => /script-src/.test(x) && /example\.com/.test(x)) && ctl.some(x => /connect-src/.test(x)), ctl);
      await page.screenshot({ path: path.join(ROOT, 'shots', 'site-desktop.jpg'), type: 'jpeg', quality: 80 });
    }
    await ctx.close();
  }
  await browser.close();
  console.log(out.join('\n')); console.log(fails ? fails + ' FAILED' : 'all site checks passed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log(out.join('\n')); console.error(e); process.exit(1); });
