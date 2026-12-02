// Compare two sets of renders (same stops, two builds): mean and largest pixel difference per stop.
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const [a, b] = process.argv.slice(2), dir = path.join(__dirname, '..', 'shots');
(async () => {
  const A = fs.readdirSync(dir).filter(f => f.startsWith(a) && /\d\d-/.test(f.slice(a.length))).sort();
  let worst = 0, n = 0, rows = [];
  for (const f of A) {
    const g = b + f.slice(a.length);
    if (!fs.existsSync(path.join(dir, g))) { rows.push('missing ' + g); continue; }
    const x = await sharp(path.join(dir, f)).raw().toBuffer({ resolveWithObject: true }), y = await sharp(path.join(dir, g)).raw().toBuffer({ resolveWithObject: true });
    if (x.info.width !== y.info.width || x.info.height !== y.info.height) { rows.push('size differs ' + f); continue; }
    let sum = 0, max = 0, big = 0;
    for (let i = 0; i < x.data.length; i++) { const d = Math.abs(x.data[i] - y.data[i]); sum += d; if (d > max) max = d; if (d > 24) big++; }
    const mean = sum / x.data.length; n++; worst = Math.max(worst, mean);
    rows.push(f.slice(a.length).padEnd(28) + ' mean ' + mean.toFixed(3).padStart(7) + '  max ' + String(max).padStart(3) + '  values off by more than 24: ' + (100 * big / x.data.length).toFixed(3) + '%');
  }
  console.log(rows.join('\n')); console.log(n + ' compared; worst mean difference ' + worst.toFixed(3));
})();
