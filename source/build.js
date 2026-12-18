// Assemble the page from the sources in src/.
//   ../Stein_School.html   the published page, at the root of the repository (GitHub Pages serves it): the presentation
//                          with its own security policy, noindex, a note in the head and an empty favicon
//                          (src/paper.html, the paper the tour is drawn from, goes into its "Read the paper" dialog)
//   dist/open.html         the presentation alone, for the rendering and interaction tests
const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const out = (f, s) => fs.writeFileSync(path.join(__dirname, 'dist', f), s);
// dist/ holds the test build and shots/ the tests' screenshots; git ignores both
for (const d of ['dist', 'shots']) fs.mkdirSync(path.join(__dirname, d), { recursive: true });

const js = ['01-core.js', '02-art.js', '03-fittings.js', '04-world.js', '05-stops.js', '06-app.js'].map(src).join('\n');
const tpl = src('index.html'), css = src('style.css').trim(), paper = src('paper.html').trim();

const wrapped = "(function () {\n'use strict';\n" + js + "\n})();";
out('app.check.js', wrapped);
if (!tpl.includes('<!--PAPER-->')) throw new Error('index.html has lost its <!--PAPER--> place');
const open = tpl.replace('/*CSS*/', () => css).replace('/*JS*/', () => wrapped).replace('<!--PAPER-->', () => paper);
out('open.html', open);

// GitHub Pages sends no headers of its own, so the page states its own security policy, right after the charset,
// and asks not to be indexed.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-src 'none'";
const NOTE = `<!-- A Moveable Feast of Learning: a 3D walk-through of an imagined school. A generated file: it is replaced whole
     by a new build, never edited by hand. Its sources are in source/ (source/README.md); build with node source/build.js. -->`;
const head1 = '<meta charset="utf-8">\n', head2 = '<title>A Moveable Feast of Learning</title>\n';
if (!open.includes(head1) || !open.includes(head2)) throw new Error('the page head has changed: the published page was not written');
const site = open
  .replace(head1, () => head1 + '<meta http-equiv="Content-Security-Policy" content="' + CSP + '">\n')
  .replace(head2, () => '<meta name="robots" content="noindex, nofollow">\n' + head2 + NOTE + '\n<link rel="icon" href="data:,">\n');
fs.writeFileSync(path.join(__dirname, '..', 'Stein_School.html'), site);
console.log('Stein_School.html ' + (site.length / 1024).toFixed(1) + ' KB; dist/open.html ' + (open.length / 1024).toFixed(1) + ' KB');
