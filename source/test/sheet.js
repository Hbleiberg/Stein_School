// contact sheet: node sheet.js <tag> <out> <i,j,k...> [cols] [cellW]
const sharp = require('sharp'), fs = require('fs'), path = require('path');
(async () => {
  const [tag, out, list, cols = 2, cw = 800] = process.argv.slice(2);
  const dir = path.join(__dirname, '..', 'shots'), ids = list.split(',').map(Number);
  const files = fs.readdirSync(dir).filter(f => f.startsWith(tag) && f.endsWith('.jpg'));
  const pick = ids.map(i => files.find(f => f.startsWith(tag + String(i).padStart(2, '0') + '-')));
  const meta = await sharp(path.join(dir, pick[0])).metadata(), ch = Math.round(cw * meta.height / meta.width), rows = Math.ceil(pick.length / cols);
  const comps = await Promise.all(pick.map(async (f, k) => ({ input: await sharp(path.join(dir, f)).resize(+cw, ch).toBuffer(), left: (k % cols) * cw, top: Math.floor(k / cols) * ch })));
  await sharp({ create: { width: cols * cw, height: rows * ch, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 82 }).toFile(path.join(dir, out));
  console.log(out, pick.join(' '));
})();
