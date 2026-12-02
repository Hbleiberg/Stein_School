// Estimate how long each version takes: words on the cards at a speaking pace, plus the walks between stops
// (the same duration rule the page uses: 0.95 s + length / 4.4 m/s, held between 1.3 and 5.6 s; 5.4 s for the flight).
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', '05-stops.js'), 'utf8');
const { TOURS } = new Function(src + '\nreturn { TOURS };')();
const WPM = +(process.argv[2] || 150);
const words = h => h.replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').split(/\s+/).filter(w => /[A-Za-z0-9֐-׿]/.test(w)).length;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
for (const mode of ['full', 'quick']) {
  const T = TOURS[mode];
  let w = 0, walk = 0, rows = [];
  for (let i = 1; i < T.length; i++) {
    const s = T[i], a = T[i - 1];
    const pts = [[a.pos[0], a.pos[2]]].concat((s.via || []).map(v => v.length === 3 ? [v[0], v[2]] : v), [[s.pos[0], s.pos[2]]]);
    let len = 0; for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    const dur = (s.fly || a.fly) ? 5.4 : clamp(0.95 + len / 4.4, 1.3, 5.6);
    const n = words(s.title) * 0 + words(s.html);
    w += n; walk += dur + 0.5;   // + half a second for the card to fade out and in
    rows.push(String(i).padStart(2) + '  ' + s.id.padEnd(26) + String(n).padStart(4) + ' words   walk ' + len.toFixed(1).padStart(5) + ' m ' + dur.toFixed(1) + ' s');
  }
  console.log('\n' + mode.toUpperCase() + ': ' + (T.length - 1) + ' stops, ' + w + ' words');
  if (process.argv[3]) console.log(rows.join('\n'));
  for (const pace of [130, WPM, 170]) console.log('  at ' + pace + ' wpm: read ' + (w / pace).toFixed(2) + ' min + walk ' + (walk / 60).toFixed(2) + ' min = ' + (w / pace + walk / 60).toFixed(2) + ' min');
}
