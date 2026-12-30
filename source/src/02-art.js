/* ---------- drawings: signs, children's work, floors ---------- */
const FL = '"Barlow Condensed","Arial Narrow",Arial,sans-serif';
const FS = '"Newsreader",Georgia,"Times New Roman",serif';
const FH = '"Frank Ruhl Libre","Times New Roman",serif';
const WALLCSS = '#e7ddc9';
const CRAYON = ['#7a3fa0', '#d9552c', '#1f6fb5', '#2f8f57', '#c2334a', '#8a5a2b', '#e09a1f', '#22808a'];

function rrect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function track(g, px) { try { g.letterSpacing = px + 'px'; } catch (e) { /* older browsers: no tracking */ } }
function fit(g, text, maxW, weight, size, fam) {
  let s = size;
  for (; s > 8; s -= 2) { g.font = weight + ' ' + s + 'px ' + fam; if (g.measureText(text).width <= maxW) break; }
  g.font = weight + ' ' + s + 'px ' + fam;
  return s;
}
// a small figure for a poster: a head on round shoulders, feet at `foot`
function figure(g, x, y, r, foot) {
  const w = r * 1.18, top = y + r * 1.12;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(x - w, foot); g.lineTo(x - w, top + w * 0.8); g.quadraticCurveTo(x - w, top, x - w * 0.2, top); g.lineTo(x + w * 0.2, top); g.quadraticCurveTo(x + w, top, x + w, top + w * 0.8); g.lineTo(x + w, foot); g.closePath(); g.fill();
}
function textLines(g, r, x, y, w, n, lh, color, thick) {
  g.fillStyle = color;
  for (let i = 0; i < n; i++) g.fillRect(x, y + i * lh, w * (i === n - 1 ? 0.35 + r() * 0.4 : 0.82 + r() * 0.18), thick || 3);
}

// Paris street plaque: blue enamel, white capitals, green frame
function texPlaque(main, o) {
  o = o || {};
  const w = o.w || 640, h = o.h || 256;
  return canvasTex(w, h, g => {
    g.fillStyle = '#1c5f3f'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0c1d4a'; rrect(g, 9, 9, w - 18, h - 18, 6); g.fill();
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2349a8'); gr.addColorStop(1, '#17357f');
    g.fillStyle = gr; rrect(g, 13, 13, w - 26, h - 26, 5); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; rrect(g, 21, 21, w - 42, h - 42, 3); g.stroke();
    g.fillStyle = '#fbf8ef'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const size0 = o.size || h * (o.he ? 0.3 : 0.42);
    track(g, size0 * 0.07);
    fit(g, main, w - 84, 600, size0, FL);
    g.fillText(main, w / 2, o.he ? h * 0.33 : h * 0.53);
    track(g, 0);
    if (o.he) { fit(g, o.he, w - 90, 500, h * 0.3, FH); g.fillText(o.he, w / 2, h * 0.69); }
  }, { ss: 1.5 });
}
// A dedication plate: brushed brass, an engraved line round it, a screw in each corner, "In honor of" over the name.
// Every plate is cut in one size of letter, the largest at which the longest of the names (HONORS, 05-stops.js) fits.
function texHonor(name) {
  const w = 640, h = 384;
  return canvasTex(w, h, g => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#e2c476'); gr.addColorStop(0.5, '#cca955'); gr.addColorStop(1, '#b58f3f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(41);   // its own numbers: the building's are not to be disturbed
    for (let i = 0; i < 320; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,247,216,.09)' : 'rgba(96,66,14,.07)'; g.fillRect(r() * w - 80, r() * h, 80 + r() * 300, 1 + r() * 1.4); }
    g.fillStyle = 'rgba(255,249,224,.55)'; g.fillRect(0, 0, w, 4); g.fillRect(0, 0, 4, h);
    g.fillStyle = 'rgba(70,46,8,.45)'; g.fillRect(0, h - 4, w, 4); g.fillRect(w - 4, 0, 4, h);
    g.lineWidth = 2.5;
    g.strokeStyle = 'rgba(255,246,210,.6)'; rrect(g, 20, 21.5, w - 40, h - 40, 4); g.stroke();
    g.strokeStyle = 'rgba(62,42,10,.82)'; rrect(g, 20, 20, w - 40, h - 40, 4); g.stroke();
    for (const [sx, sy] of [[46, 46], [w - 46, 46], [46, h - 46], [w - 46, h - 46]]) {
      const sg = g.createRadialGradient(sx - 3, sy - 3, 1, sx, sy, 10); sg.addColorStop(0, '#f5e3a8'); sg.addColorStop(1, '#8a6923');
      g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, 9, 0, TAU); g.fill();
      const a = r() * PI, cx = Math.cos(a) * 6.5, cy = Math.sin(a) * 6.5;
      g.strokeStyle = 'rgba(56,38,8,.85)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(sx - cx, sy - cy); g.lineTo(sx + cx, sy + cy); g.stroke();
    }
    // cut letters: dark, with a line of light along their lower edge
    g.textAlign = 'center'; g.textBaseline = 'middle'; track(g, 0);
    const cut = (t, y) => { g.fillStyle = 'rgba(255,246,210,.62)'; g.fillText(t, w / 2, y + 2); g.fillStyle = '#2d200f'; g.fillText(t, w / 2, y); };
    g.font = 'italic 500 48px ' + FS; cut('In honor of', h * 0.33);
    g.fillStyle = 'rgba(62,42,10,.7)'; g.fillRect(w / 2 - 70, h * 0.47, 140, 2); g.fillStyle = 'rgba(255,246,210,.5)'; g.fillRect(w / 2 - 70, h * 0.47 + 2, 140, 1.5);
    let size = 84;
    for (const n of HONORS.trees.concat(HONORS.rooms, HONORS.offices, [HONORS.hall])) size = fit(g, n, w - 120, 600, size, FS);
    g.font = '600 ' + size + 'px ' + FS; cut(name, h * 0.65);
  });
}
// painted lettering on plaster
function texLetters(lines, o) {
  o = o || {};
  const w = o.w || 1024, h = o.h || 256;
  return canvasTex(w, h, g => {
    g.fillStyle = o.bg || WALLCSS; g.fillRect(0, 0, w, h);
    g.fillStyle = o.color || '#1d2f6b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((ln, i) => {
      const fam = ln.he ? FH : (ln.serif ? FS : FL), wt = ln.weight || 600, size = ln.size || (h / n) * 0.7;
      track(g, ln.he || ln.serif ? 0 : size * (o.track === undefined ? 0.08 : o.track));
      fit(g, ln.t, w * 0.94, wt, size, fam);
      if (ln.color) g.fillStyle = ln.color;
      g.fillText(ln.t, w / 2, h * (i + 0.5) / n + (ln.dy || 0));
    });
    track(g, 0);
  }, { ss: 2 });
}
// children's paintings: sun, house, tree, people, in poster paint
function texKidArt(seed, w, h) {
  return canvasTex(w, h, g => {
    const r = rng(seed), bg = ['#fbf7ec', '#eef5fb', '#fdf1dc', '#f1f7ea'][(r() * 4) | 0];
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
    const col = () => CRAYON[(r() * CRAYON.length) | 0], k = (r() * 4) | 0;
    g.fillStyle = col(); g.fillRect(0, h * 0.8, w, h * 0.2);
    g.fillStyle = '#f2b72e'; g.beginPath(); g.arc(w * (0.2 + r() * 0.6), h * 0.22, w * 0.11, 0, TAU); g.fill();
    if (k === 0) { g.fillStyle = col(); g.fillRect(w * 0.3, h * 0.45, w * 0.4, h * 0.36); g.fillStyle = col(); g.beginPath(); g.moveTo(w * 0.24, h * 0.46); g.lineTo(w * 0.5, h * 0.24); g.lineTo(w * 0.76, h * 0.46); g.fill(); }
    else if (k === 1) { g.strokeStyle = '#8a5a2b'; g.lineWidth = w * 0.07; g.beginPath(); g.moveTo(w * 0.5, h * 0.82); g.lineTo(w * 0.5, h * 0.5); g.stroke(); g.fillStyle = '#2f8f57'; g.beginPath(); g.arc(w * 0.5, h * 0.42, w * 0.24, 0, TAU); g.fill(); }
    else if (k === 2) { for (let i = 0; i < 3; i++) { const x = w * (0.25 + i * 0.25); g.strokeStyle = col(); g.lineWidth = w * 0.035; g.beginPath(); g.arc(x, h * 0.5, w * 0.07, 0, TAU); g.moveTo(x, h * 0.57); g.lineTo(x, h * 0.74); g.moveTo(x - w * 0.07, h * 0.63); g.lineTo(x + w * 0.07, h * 0.63); g.stroke(); } }
    else { g.lineWidth = w * 0.06; for (let i = 0; i < 5; i++) { g.strokeStyle = col(); g.beginPath(); g.arc(w * 0.5, h * 0.8, w * (0.42 - i * 0.065), PI, TAU); g.stroke(); } }
  }, { static: true, ss: 2.5 });
}
// one child's self-portrait, in the child's own materials: paint, crayon, cut paper or pencil
const SELVES = [   // name, medium, skin, hair, hairstyle, shirt, background, eyes, mouth, extras
  ['Noa', 'crayon', '#c98f63', '#3a2417', 'long', '#7a3fa0', '#fdf1c9', 0, 0, 'b'], ['Eitan', 'paint', '#8d5a3b', '#1f1815', 'short', '#e09a1f', '#cfe3ee', 1, 1, 'k'], ['Ruby', 'cut', '#f0c9a4', '#c2622a', 'braids', '#2f8f57', '#f8dfd6', 0, 2, 'f'], ['Sam', 'pencil', '#eee9dd', '#6b6b70', 'spikes', '#b9b7b0', '#fbfaf5', 2, 0, 'g'], ['Talia', 'paint', '#6b4028', '#17120f', 'puffs', '#e2574c', '#dff0d8', 1, 1, ''], ['Leo', 'crayon', '#f0c9a4', '#d9a62e', 'short', '#1f6fb5', '#e9ddf2', 0, 3, 't'], ['Miri', 'cut', '#a8714b', '#2b1f1a', 'bun', '#f2b33d', '#cfe3ee', 2, 0, 'g'], ['Jonah', 'paint', '#e3b08a', '#5a3a22', 'curly', '#22808a', '#faeac6', 0, 4, 'k'], ['Ada', 'pencil', '#ece7db', '#4f4f55', 'bob', '#a9a7a2', '#fbfaf5', 1, 5, 'f'],
  ['Amos', 'cut', '#c98f63', '#23170f', 'curly', '#c2334a', '#dff0d8', 1, 2, ''], ['Hila', 'paint', '#f0c9a4', '#23170f', 'bob', '#7a4f9c', '#f8dfd6', 2, 0, 'b'], ['Desmond', 'crayon', '#5f3a25', '#17120f', 'afro', '#e09a1f', '#cfe3ee', 0, 1, ''], ['Yael', 'crayon', '#d9a27a', '#8a4a22', 'side', '#2f8f57', '#fdf1c9', 1, 3, 'f'], null, ['Max', 'paint', '#f0c9a4', '#c2622a', 'spikes', '#17357f', '#dff0d8', 0, 5, 'p'], ['Shira', 'cut', '#8d5a3b', '#17120f', 'braids', '#e2574c', '#faeac6', 2, 1, 'h'], ['Ben', 'pencil', '#e2ddd0', '#3f3f45', 'curly', '#c2c0b9', '#fbfaf5', 0, 0, 'k'], ['Lena', 'paint', '#e3b08a', '#d9a62e', 'long', '#3d8fd1', '#e9ddf2', 1, 2, ''],
  ['Omri', 'paint', '#a8714b', '#2b1f1a', 'short', '#c2452f', '#faeac6', 2, 4, 'a'], ['Pearl', 'crayon', '#8d5a3b', '#23170f', 'puffs', '#d64f8a', '#cfe3ee', 0, 0, 't'], ['Asher', 'cut', '#f0c9a4', '#5a3a22', 'short', '#1f7f86', '#fdf1c9', 1, 5, 'gk'], ['Dalia', 'pencil', '#f0ebdf', '#55555b', 'long', '#aeaca6', '#fbfaf5', 0, 1, 'h'], ['Cy', 'crayon', '#c98f63', '#3a2417', 'afro', '#56b36a', '#f8dfd6', 1, 2, ''], ['Rivka', 'cut', '#e3b08a', '#7a3a1c', 'bob', '#25406e', '#dff0d8', 0, 3, 'f'], ['Gil', 'crayon', '#f0c9a4', '#23170f', 'spikes', '#e09a1f', '#e9ddf2', 2, 2, 'p'], ['Zoe', 'paint', '#5f3a25', '#17120f', 'bun', '#f2b33d', '#cfe3ee', 1, 0, 'b'], ['Ari', 'cut', '#d9a27a', '#4a2a1c', 'side', '#c2334a', '#faeac6', 0, 4, 'g']];
function drawSelf(g, S) {
  const [name, med, skin, hair, style, shirt, bg, eyes, mouth, ex] = S, has = c => ex.includes(c), line = med === 'pencil' ? '#3a3a40' : '#2a2b33'; let turn = 0;
  const fill = (path, c) => { g.save(); path(); if (med === 'cut') { g.shadowColor = 'rgba(40,30,20,.45)'; g.shadowBlur = 5; g.shadowOffsetX = 3; g.shadowOffsetY = 4; g.fillStyle = c; g.fill(); } else if (med === 'paint') { g.fillStyle = c; g.fill(); g.clip(); g.globalAlpha = 0.13; g.strokeStyle = '#fff'; g.lineWidth = 5; for (let k = -90; k < 90; k += 17) { g.beginPath(); g.moveTo(-90, k); g.quadraticCurveTo(0, k + 16, 90, k - 5); g.stroke(); } }
    else { g.fillStyle = med === 'pencil' ? '#fbfaf5' : '#fffdf6'; g.fill(); if (med === 'crayon') { g.globalAlpha = 0.72; g.fillStyle = c; g.fill(); g.globalAlpha = 1; } g.save(); g.clip(); g.strokeStyle = c; g.lineWidth = med === 'pencil' ? 1.6 : 4.2; g.globalAlpha = 0.9; const a = [0.7, -0.6, 0.35, -0.9][turn++ % 4], st = med === 'pencil' ? 3.4 : 4.6; g.rotate(a); for (let k = -170; k < 170; k += st) { g.beginPath(); g.moveTo(-170, k); g.lineTo(170, k + (Math.round(k) % 3) * 0.8); g.stroke(); } g.restore(); path(); g.strokeStyle = med === 'pencil' ? line : c; g.lineWidth = med === 'pencil' ? 1.8 : 3; g.stroke(); } g.restore(); };
  const E = (x, y, a, b) => () => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); }, P = pts => () => { g.beginPath(); pts.forEach((p, i) => i ? (p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p)) : g.moveTo(...p)); g.closePath(); };
  g.save(); g.beginPath(); g.rect(-80, -92, 160, 158); g.clip(); g.lineCap = g.lineJoin = 'round'; g.fillStyle = bg; g.fillRect(-80, -92, 160, 158);
  if (style === 'long') fill(P([[-42, -20], [-48, -76, 0, -72], [48, -76, 42, -20], [54, 24, 44, 46], [-44, 46], [-54, 24, -42, -20]]), hair);
  if (style === 'afro') fill(E(0, -26, 62, 55), hair);
  if (style === 'curly') for (let k = 0; k < 9; k++) { const a = PI * 0.93 + k / 8 * PI * 1.14; fill(E(Math.cos(a) * 40, -14 + Math.sin(a) * 40, 14, 14), hair); }
  if (style === 'bun') fill(E(0, -66, 20, 17), hair);
  if (style === 'puffs') for (const q of [-1, 1]) fill(E(q * 45, -46, 21, 21), hair);
  if (style === 'braids') for (const q of [-1, 1]) for (let k = 0; k < 4; k++) fill(E(q * (43 + k), 2 + k * 15, 9, 10), hair);
  if (style === 'side') fill(P([[24, -52], [78, -62, 66, -4], [58, 18, 50, 8], [58, -26, 28, -38]]), hair);
  if (style === 'spikes') fill(P([[-40, -14], [-54, -46], [-36, -40], [-36, -72], [-18, -52], [-6, -84], [6, -54], [28, -78], [28, -48], [52, -56], [40, -14]]), hair);
  if (style === 'bob') fill(P([[-46, 24], [-54, -72, 0, -64], [54, -72, 46, 24]]), hair);
  fill(P([[-60, 78], [-56, 40, -16, 37], [16, 37], [56, 40, 60, 78]]), shirt); fill(P([[-11, 24], [11, 24], [13, 42], [0, 51, -13, 42]]), skin); for (const q of [-1, 1]) fill(E(q * 37, -4, 7, 10), skin);
  fill(E(0, -7, 37, 43), skin);
  if (style === 'bob' || style === 'bun' || style === 'long') fill(P([[-38, -10], [-42, -58, 0, -56], [42, -58, 38, -10], [26, -28, 0, -29], [-26, -28, -38, -10]]), hair); else if (style !== 'spikes') fill(P([[-37, -16], [-38, -58, 0, -55], [38, -58, 37, -16], [22, -40, -4, -36], [-24, -34, -37, -16]]), hair);
  if (has('k')) fill(P([[-25, -47], [-16, -65, 0, -64], [16, -65, 25, -47], [0, -55, -25, -47]]), med === 'pencil' ? '#77777c' : '#1f6fb5');
  if (has('h')) { fill(P([[-36, -36], [-34, -78, 0, -76], [34, -78, 36, -36]]), med === 'pencil' ? '#8d8d92' : '#1f7f86'); fill(P([[-52, -34], [52, -34], [50, -42], [-50, -42]]), med === 'pencil' ? '#6a6a70' : '#17357f'); }
  if (has('b')) { const c = med === 'pencil' ? '#77777c' : '#d64f8a'; fill(P([[20, -52], [4, -66], [6, -42]]), c); fill(P([[20, -52], [38, -64], [36, -38]]), c); }
  g.strokeStyle = g.fillStyle = line; g.lineWidth = 2.6;
  for (const q of [-1, 1]) { g.beginPath(); if (eyes === 0) { g.arc(q * 14, -9, 4, 0, TAU); g.fill(); } else if (eyes === 1) { g.fillStyle = '#fff'; g.ellipse(q * 14, -9, 8, 7, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = med === 'pencil' ? '#55555b' : ['#4a2f1c', '#2f6f4a', '#2f6fa8'][name.length % 3]; g.beginPath(); g.arc(q * 14, -8.5, 4.4, 0, TAU); g.fill(); g.fillStyle = line; } else { g.arc(q * 14, -11, 6, 0.2, PI - 0.2); g.stroke(); for (let k = -1; k < 2; k++) { g.beginPath(); g.moveTo(q * 14 + k * 4, -5); g.lineTo(q * 14 + k * 5.6, -1); g.stroke(); } } g.beginPath(); g.moveTo(q * 8, -21); g.quadraticCurveTo(q * 14, -25 - (name.length % 2) * 3, q * 21, -20); g.stroke(); }
  g.beginPath(); g.moveTo(1, -4); g.quadraticCurveTo(6, 6, -2, 6); g.stroke(); const lip = med === 'pencil' ? '#3a3a40' : '#a8303f'; g.strokeStyle = lip; g.lineWidth = 3;
  g.beginPath(); if (mouth === 0) { g.arc(0, 9, 13, 0.3, PI - 0.3); g.stroke(); } else if (mouth === 1) { g.moveTo(-15, 13); g.quadraticCurveTo(0, 36, 15, 13); g.closePath(); g.fillStyle = lip; g.fill(); g.fillStyle = '#fff'; g.fillRect(-9, 13.5, 18, 4.5); } else if (mouth === 2) { g.moveTo(-10, 18); g.quadraticCurveTo(2, 22, 13, 14); g.stroke(); } else if (mouth === 3) { g.moveTo(-15, 12); g.quadraticCurveTo(0, 33, 15, 12); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.fillStyle = '#7a1f2b'; g.fillRect(1, 13, 5, 6); } else if (mouth === 4) { g.fillStyle = lip; g.ellipse(0, 19, 6, 7, 0, 0, TAU); g.fill(); } else { g.moveTo(-10, 18); g.lineTo(11, 18); g.stroke(); }
  if (has('f')) { g.fillStyle = med === 'pencil' ? '#77777c' : '#b8693a'; for (const q of [-1, 1]) for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(q * (17 + (k * 5) % 9), 2 + (k % 2) * 5, 1.7, 0, TAU); g.fill(); } }
  if (has('g')) { g.strokeStyle = med === 'pencil' ? '#2a2a30' : ['#c2334a', '#17357f', '#1c7a4f'][name.length % 3]; g.lineWidth = 3.4; for (const q of [-1, 1]) { g.beginPath(); g.arc(q * 14.5, -8.5, 11.5, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(-3, -9); g.lineTo(3, -9); g.stroke(); }
  if (has('p')) { g.save(); g.translate(21, 9); g.rotate(-0.6); g.fillStyle = '#e9bd8d'; rrect(g, -10, -4, 20, 8, 4); g.fill(); g.strokeStyle = '#b98552'; g.lineWidth = 1; g.stroke(); g.restore(); }
  if (has('a')) { g.strokeStyle = '#1f6fb5'; g.lineWidth = 4; g.beginPath(); g.arc(38, -6, 9, -1.9, 1.6); g.stroke(); }
  g.restore();
}
// the portrait wall: every child's face under "in the image of God"
function texPortraitWall() {
  return canvasTex(2048, 1024, (g, w, h) => {
    const r = rng(77), pens = ['#17357f', '#c2334a', '#1c7a4f', '#7a3fa0'];
    g.fillStyle = '#f1eadb'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d2f6b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 150px ' + FH; g.fillText('בְּצֶלֶם אֱלֹהִים', w / 2, 132);
    track(g, 9); g.font = '600 44px ' + FL; g.fillStyle = '#4a5a8c';
    g.fillText("B'TZELEM ELOHIM  ·  IN THE IMAGE OF GOD", w / 2, 250); track(g, 0);
    const cols = 9, rows = 3, cw = 206, ch = 226, x0 = (w - cols * cw) / 2, y0 = 318;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const cx = x0 + (i + 0.5) * cw, cy = y0 + (j + 0.5) * ch;
      g.save(); g.translate(cx, cy); g.rotate((r() - 0.5) * 0.07);
      g.fillStyle = 'rgba(60,45,20,.18)'; g.fillRect(-82, -92, 172, 196);
      g.fillStyle = ['#fffdf6', '#fbf5e6', '#f6fbff'][(r() * 3) | 0]; g.fillRect(-86, -98, 172, 196);
      const n = j * cols + i, S = SELVES[n];
      if (S) { drawSelf(g, S); g.fillStyle = pens[(n * 5) % 4]; g.font = 'italic 600 27px ' + FS; g.fillText(S[0], 0, 83); g.fillStyle = '#c2452f'; g.beginPath(); g.arc(0, -90, 6, 0, TAU); g.fill(); }
      else { g.fillStyle = '#c99a3c'; g.fillRect(-86, -98, 172, 196); const m = g.createLinearGradient(-70, -84, 70, 60); m.addColorStop(0, '#dbe9f0'); m.addColorStop(0.42, '#a9c2cf'); m.addColorStop(0.5, '#f4fafc'); m.addColorStop(0.58, '#b4cbd6'); m.addColorStop(1, '#8fabb9'); g.fillStyle = m; g.fillRect(-72, -84, 144, 146); g.fillStyle = '#3a2a10'; g.font = 'italic 600 29px ' + FS; g.fillText('and you', 0, 80); }   // a looking glass in the middle of them
      g.restore();
    }
  }, { ss: 1.5 });
}
function texRose() {
  return canvasTex(256, 320, (g, w, h) => {
    g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#2f8f57'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 300); g.quadraticCurveTo(110, 220, 128, 150); g.stroke();
    g.fillStyle = '#3aa565';
    for (const [x, y, a, d] of [[118, 240, -0.6, -1], [130, 205, 0.7, 1]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(d * 28, 0, 30, 12, 0, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = '#f6c9cc'; g.beginPath(); g.arc(128, 104, 66, 0, TAU); g.fill();
    g.strokeStyle = '#cf2e3c'; g.lineWidth = 11; g.beginPath();
    for (let t = 0; t < 21; t += 0.2) { const rad = 4 + t * 2.9, x = 128 + Math.cos(t) * rad, y = 104 + Math.sin(t) * rad * 0.94; if (t === 0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
  }, { static: true, ss: 2 });
}
function texLeaf() {
  return canvasTex(256, 320, (g, w, h) => {
    g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
    g.save(); g.translate(128, 165); g.rotate(-0.25);
    g.fillStyle = '#4f9a4c'; g.beginPath(); g.moveTo(0, 120); g.bezierCurveTo(-110, 50, -80, -90, 0, -128); g.bezierCurveTo(80, -90, 110, 50, 0, 120); g.fill();
    g.strokeStyle = '#2c6b35'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 142); g.lineTo(0, -110); g.stroke();
    g.lineWidth = 3.5; for (let i = 0; i < 5; i++) { const y = 80 - i * 40; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, y); g.lineTo(s * (58 - i * 6), y - 34); g.stroke(); } }
    g.restore();
  }, { static: true, ss: 2 });
}
function drawPage(g, x, y, w, h, stage, r) {
  g.fillStyle = 'rgba(60,40,10,.22)'; g.fillRect(x + 4, y + 5, w, h);
  g.fillStyle = stage === 2 ? '#fffdf7' : '#f7f2e4'; g.fillRect(x, y, w, h);
  let ty = y + h * 0.1;
  if (stage === 2) { g.fillStyle = CRAYON[(r() * CRAYON.length) | 0]; g.beginPath(); g.arc(x + w / 2, y + h * 0.2, h * 0.1, 0, TAU); g.fill(); ty = y + h * 0.36; }
  const lh = h * 0.062, n = Math.floor((y + h * 0.92 - ty) / lh);
  for (let i = 0; i < n; i++) {
    const lw = w * (0.5 + r() * 0.32), lx = x + w * 0.1, ly = ty + i * lh;
    g.fillStyle = '#54545c'; g.fillRect(lx, ly, lw, Math.max(2, h * 0.012));
    const edits = stage === 0 ? 0.5 : stage === 1 ? 0.2 : 0;
    if (r() < edits) { g.strokeStyle = '#c23a33'; g.lineWidth = Math.max(2, h * 0.012); g.beginPath(); g.moveTo(lx + lw * r() * 0.4, ly + 1); g.lineTo(lx + lw * (0.6 + r() * 0.4), ly + 1); g.stroke(); }
    if (r() < edits * 0.5) { g.strokeStyle = '#2b62b8'; g.lineWidth = 2; g.beginPath(); g.moveTo(lx + lw + 4, ly - 3); g.lineTo(lx + lw + w * 0.12, ly - 7); g.stroke(); }
  }
  g.fillStyle = '#c2452f'; g.beginPath(); g.arc(x + w / 2, y + 7, 5, 0, TAU); g.fill();
}
// the drafts wall: each child's work from first draft to final piece
// Eight pieces of writing on their way: [first draft, revision, final piece, the word struck from the first two, what is
// drawn on the last, the reader's question in the margin]
const DRAFTS = [
  ['My dog is nice.', 'My dog is always waiting.', 'My dog waits by the door before the bus comes.', ['nice', 'always'], 'dog', 'nice how?'],
  ['The rose is pretty.', 'The rose is very red inside.', 'The rose is darker where the petals hold on to each other.', ['pretty', 'very'], 'rose', 'look again'],
  ['הַיָּם גָּדוֹל.', 'הַיָּם כָּחֹל וְגָדוֹל.', 'הַיָּם לוֹחֵשׁ לִי בַּלַּיְלָה.', ['גָּדוֹל', 'וְגָדוֹל'], 'sea', 'מָה הוּא אוֹמֵר?'],
  ['It was raining a lot.', 'It rained and I got really wet.', 'The rain came sideways and my left sock knew first.', ['a lot', 'really'], 'rain', 'where were you?'],
  ['I like Shabbat.', 'On Shabbat we sing nice songs.', 'On Shabbat my grandfather sings the wrong tune on purpose.', ['like', 'nice'], 'candles', 'who is singing?'],
  ['I was scared.', 'I was so scared on the diving board.', 'I climbed back down the diving board and nobody laughed.', ['scared', 'so'], 'board', 'what happened?'],
  ['סָבְתָא טוֹבָה.', 'סָבְתָא שֶׁלִּי טוֹבָה וְאוֹפָה.', 'סָבְתָא שָׁרָה כְּשֶׁהִיא אוֹפָה חַלָּה.', ['טוֹבָה', 'טוֹבָה'], 'challah', 'מָה הִיא עוֹשָׂה?'],
  ['My brother is annoying.', 'My brother is loud all the time.', 'My brother hums when he thinks no one is home.', ['annoying', 'all the time'], 'notes', 'when?']];
const isHe = t => /[א-ת]/.test(t);
// words set line by line in a box w wide; a word (or run of words) in struck gets a red line through it. Returns the last baseline.
function writeLines(g, text, x, y, w, px, struck, color, floor) {
  const he = isHe(text); g.textAlign = he ? 'right' : 'left'; g.direction = he ? 'rtl' : 'ltr'; g.textBaseline = 'alphabetic';
  let L; do { g.font = (he ? '500 ' : 'italic 500 ') + px + 'px ' + (he ? FH : FS); L = []; let l = ''; text.split(' ').forEach(q => { const t = l ? l + ' ' + q : q; if (l && g.measureText(t).width > w) { L.push(l); l = q; } else l = t; }); L.push(l); } while (floor && y + (L.length - 1) * px * 1.3 > floor && --px > 10);   // small enough to end above floor
  L.forEach((t, i) => { const by = y + i * px * 1.3, x0 = he ? x + w : x; g.fillStyle = color || '#3a3a44'; g.fillText(t, x0, by);
    const k = struck ? t.indexOf(struck) : -1; if (k >= 0) { const a = g.measureText(t.slice(0, k)).width, b = g.measureText(struck).width, s = he ? -1 : 1; g.strokeStyle = '#c23a33'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + s * (a - 2), by - px * 0.22); g.lineTo(x0 + s * (a + b + 2), by - px * 0.34); g.stroke(); } });
  g.direction = 'ltr';
  return y + (L.length - 1) * px * 1.3;
}
// the little picture on a final piece, centred on (x, y), about 60 across
function drawVignette(g, kind, x, y) {
  const dot = (a, b, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x + a, y + b, r, 0, TAU); g.fill(); }, line = (P, f, t) => { g.strokeStyle = f; g.lineWidth = t; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(x + p[0], y + p[1]) : g.moveTo(x + p[0], y + p[1])); g.stroke(); }, oval = (a, b, c, d, f, t) => { g.fillStyle = f; g.beginPath(); g.ellipse(x + a, y + b, c, d, t || 0, 0, TAU); g.fill(); };
  g.lineCap = g.lineJoin = 'round';
  if (kind === 'dog') { g.fillStyle = '#17357f'; g.fillRect(x + 14, y - 26, 24, 46); dot(33, -2, 2, '#f2b33d'); oval(-12, 8, 15, 10, '#9a6a3c'); dot(-26, -5, 8, '#9a6a3c'); oval(-31, -6, 3, 7, '#6b4226', 0.4); line([[-20, 14], [-20, 20]], '#9a6a3c', 4); line([[-5, 14], [-5, 20]], '#9a6a3c', 4); line([[3, 4], [9, -5]], '#9a6a3c', 4); }
  else if (kind === 'rose') { line([[0, 24], [0, 0]], '#2f7a4d', 4); oval(8, 14, 9, 4, '#2f7a4d', -0.5); dot(0, -8, 17, '#c2334a'); dot(1, -9, 11, '#de5566'); dot(-1, -8, 6, '#8f1d33'); }
  else if (kind === 'sea') { g.fillStyle = '#17357f'; g.fillRect(x - 38, y - 26, 76, 48); dot(18, -13, 7, '#f6e7b4'); for (let k = 0; k < 3; k++) line(Array.from({ length: 12 }, (_, i) => [-34 + i * 6.2, 4 + k * 7 + Math.sin(i * 1.6 + k) * 2.5]), '#8cc9ee', 2.5); }
  else if (kind === 'rain') { for (let k = 0; k < 9; k++) line([[-36 + (k * 17) % 70, -24 + (k * 11) % 34], [-26 + (k * 17) % 70, -20 + (k * 11) % 34]], '#5aa6e0', 2.5); line([[2, -4], [2, 14], [18, 17]], '#d9574a', 10); line([[-2, 0], [6, 0]], '#fff', 2.5); }
  else if (kind === 'candles') { for (const s of [-1, 1]) { g.fillStyle = '#e9e2cf'; g.fillRect(x + s * 14 - 4, y - 10, 8, 26); g.fillStyle = '#c9952c'; g.fillRect(x + s * 14 - 8, y + 16, 16, 6); oval(s * 14, -18, 4, 8, '#f2a53d'); } }
  else if (kind === 'board') { g.fillStyle = '#7fb6de'; g.fillRect(x - 38, y + 10, 76, 13); line([[24, 20], [24, -20], [-12, -20]], '#5b5f6b', 5); dot(-6, -36, 4.5, '#c98f6b'); line([[-6, -31], [-6, -23]], '#d9574a', 5); }
  else if (kind === 'challah') { oval(0, 14, 36, 6, '#d8cbb0'); for (let k = 0; k < 5; k++) oval(-24 + k * 12, 2 - (k % 2) * 3, 11, 13 - Math.abs(k - 2) * 2, k % 2 ? '#c98a43' : '#b5762f', k % 2 ? 0.6 : -0.6); }
  else { for (const [a, b, f] of [[-22, 6, '#2f8f57'], [2, -4, '#d9574a'], [24, 8, '#17357f']]) { oval(a, b, 7, 5, f, -0.3); line([[a + 6, b - 2], [a + 6, b - 24], [a + 14, b - 19]], f, 3); } }
}
function texDraftWall() {
  return canvasTex(2048, 512, (g, w, h) => {
    const r = rng(41);
    g.fillStyle = '#c8a678'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,80,40,.16)' : 'rgba(255,235,200,.14)'; g.fillRect(r() * w, r() * h, 3, 3); }
    g.fillStyle = '#17357f'; g.fillRect(0, 0, w, 62);
    g.fillStyle = '#fbf8ef'; g.textAlign = 'center'; g.textBaseline = 'middle'; track(g, 7); g.font = '600 38px ' + FL;
    g.fillText('FIRST DRAFT   →   REVISION   →   FINAL PIECE', w / 2, 33); track(g, 0);
    const page = (x, y, pw, ph, a, f, draw) => { g.save(); g.translate(x + pw / 2, y + ph / 2); g.rotate(a); g.fillStyle = 'rgba(60,40,10,.25)'; g.fillRect(-pw / 2 + 4, -ph / 2 + 5, pw, ph); g.fillStyle = f; g.fillRect(-pw / 2, -ph / 2, pw, ph); g.translate(-pw / 2, -ph / 2); draw(); g.fillStyle = '#c2452f'; g.beginPath(); g.arc(pw / 2, 6, 4.5, 0, TAU); g.fill(); g.restore(); };
    const rule = (pw, ph) => { g.fillStyle = 'rgba(70,120,190,.28)'; for (let q = 30; q < ph - 6; q += 18) g.fillRect(6, q, pw - 12, 1.2); };
    DRAFTS.forEach((d, i) => {
      const x = 22 + (i % 4) * 508, y = 74 + (i >> 2) * 218, col = CRAYON[(i * 3 + 1) % CRAYON.length], he = isHe(d[0]), tilt = () => (r() - 0.5) * 0.05;
      page(x, y + 8, 134, 178, tilt(), '#f7f2e4', () => { rule(134, 178); const e = writeLines(g, d[0], 12, 45, 110, 22, d[3][0]); writeLines(g, d[5], 16, Math.min(e + 52, 152), 108, 17, null, '#2b62b8'); });
      page(x + 152, y + 8, 134, 178, tilt(), '#faf6ea', () => { rule(134, 178); writeLines(g, d[1], 12, 45, 110, 21, d[3][1]); });
      for (const q of [139, 291]) { g.strokeStyle = '#3d3020'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + q, y + 97); g.lineTo(x + q + 9, y + 97); g.stroke(); g.fillStyle = '#3d3020'; g.beginPath(); g.moveTo(x + q + 13, y + 97); g.lineTo(x + q + 6, y + 91); g.lineTo(x + q + 6, y + 103); g.fill(); }
      page(x + 306, y, 180, 200, 0, col, () => { g.fillStyle = '#fffdf7'; g.fillRect(8, 8, 164, 184); drawVignette(g, d[4], 90, 52); writeLines(g, d[2], 18, 108, 146, he ? 26 : 23, null, '#23232b', 184); });
    });
  }, { ss: 1.75 });
}
// documentation panels: photographs, transcribed conversations, teacher observations
// one-eighth above the waterline
function texIceberg() {
  return canvasTex(640, 800, (g, w, h) => {
    const wl = h * 0.24, D = d => wl + d * 0.8;   // the ice ends well above the words under it
    g.fillStyle = '#dcebf7'; g.fillRect(0, 0, w, wl);
    const gr = g.createLinearGradient(0, wl, 0, h); gr.addColorStop(0, '#3b7dba'); gr.addColorStop(1, '#0e2a5e');
    g.fillStyle = gr; g.fillRect(0, wl, w, h - wl);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(250, wl); g.lineTo(290, wl - 70); g.lineTo(326, wl - 112); g.lineTo(352, wl - 60); g.lineTo(392, wl); g.closePath(); g.fill();
    g.fillStyle = '#c9dcee'; g.beginPath(); g.moveTo(326, wl - 112); g.lineTo(352, wl - 60); g.lineTo(392, wl); g.lineTo(330, wl); g.closePath(); g.fill();
    g.fillStyle = 'rgba(214,234,250,.86)'; g.beginPath(); g.moveTo(206, wl); g.lineTo(150, D(150)); g.lineTo(196, D(330)); g.lineTo(268, D(470)); g.lineTo(336, D(540));
    g.lineTo(420, D(430)); g.lineTo(486, D(250)); g.lineTo(470, D(110)); g.lineTo(430, wl); g.closePath(); g.fill();
    g.fillStyle = 'rgba(170,205,235,.75)'; g.beginPath(); g.moveTo(336, wl); g.lineTo(336, D(540)); g.lineTo(420, D(430)); g.lineTo(486, D(250)); g.lineTo(470, D(110)); g.lineTo(430, wl); g.closePath(); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(0, wl); g.lineTo(w, wl); g.stroke(); g.setLineDash([]);
    g.textAlign = 'center'; g.textBaseline = 'middle'; track(g, 5);
    g.fillStyle = '#17357f'; g.font = '600 34px ' + FL; g.fillText('WHAT A CHILD SHOWS', w / 2, 40);
    g.fillStyle = '#ffffff'; g.font = '600 40px ' + FL; g.fillText('WHAT A CHILD KNOWS', w / 2, h - 96); track(g, 0);
    g.font = 'italic 400 27px ' + FS; g.fillStyle = '#dbe8f7'; g.fillText('curiosity · intuition · questions not yet asked', w / 2, h - 46);
  }, { ss: 2 });
}
// each letter with a word that begins with it, and the thing itself; vav is for vered, the rose
const ALEFBET = [['אוֹר', 'light'], ['בַּיִת', 'house'], ['גֶּשֶׁם', 'rain'], ['דָּג', 'fish'], ['הַר', 'hill'], ['וֶרֶד', 'rose'], ['זַיִת', 'olive'], ['חַלּוֹן', 'window'], ['טִפָּה', 'drop'], ['יָם', 'sea'], ['כּוֹכָב', 'star'],
  ['לֵב', 'heart'], ['מַפְתֵּחַ', 'key'], ['נֵר', 'candle'], ['סֵפֶר', 'book'], ['עֵץ', 'tree'], ['פֶּרַח', 'flower'], ['צִפּוֹר', 'bird'], ['קֶשֶׁת', 'bow'], ['רִמּוֹן', 'pom'], ['שֶׁמֶשׁ', 'sun'], ['תַּפּוּחַ', 'apple']];
function drawSmall(g, k, x, y) {   // about 34 across
  const dot = (a, b, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x + a, y + b, r, 0, TAU); g.fill(); }, oval = (a, b, c, d, f, t) => { g.fillStyle = f; g.beginPath(); g.ellipse(x + a, y + b, c, d, t || 0, 0, TAU); g.fill(); }, rect = (a, b, c, d, f) => { g.fillStyle = f; g.fillRect(x + a, y + b, c, d); };
  const poly = (P, f) => { g.fillStyle = f; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(x + p[0], y + p[1]) : g.moveTo(x + p[0], y + p[1])); g.fill(); }, line = (P, f, t) => { g.strokeStyle = f; g.lineWidth = t; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(x + p[0], y + p[1]) : g.moveTo(x + p[0], y + p[1])); g.stroke(); };
  const rays = (n, a, b, f, t) => { for (let i = 0; i < n; i++) { const q = i / n * TAU; line([[Math.cos(q) * a, Math.sin(q) * a], [Math.cos(q) * b, Math.sin(q) * b]], f, t); } };
  g.lineCap = g.lineJoin = 'round';
  if (k === 'light') { dot(0, -3, 9, '#f2b33d'); rect(-4, 6, 8, 6, '#6e727c'); rays(8, 12, 16, '#f2b33d', 2); }
  else if (k === 'house') { rect(-11, -3, 22, 16, '#c7673f'); poly([[-15, -3], [0, -16], [15, -3]], '#7a3b2a'); rect(-3, 4, 6, 9, '#fbf6e6'); }
  else if (k === 'rain') { oval(-5, -6, 9, 6, '#9fb4c6'); oval(5, -7, 10, 7, '#9fb4c6'); for (const a of [-8, 0, 8]) line([[a, 3], [a - 3, 12]], '#3d8fd1', 2.5); }
  else if (k === 'fish') { oval(-2, 0, 12, 7, '#ef8a3c'); poly([[8, 0], [17, -7], [17, 7]], '#ef8a3c'); dot(-8, -2, 1.6, '#23232b'); }
  else if (k === 'hill') { poly([[-17, 12], [-4, -13], [9, 12]], '#6e8f5a'); poly([[-2, 12], [8, -4], [17, 12]], '#4c6b3a'); poly([[-8, -5], [-4, -13], [0, -5]], '#fff'); }
  else if (k === 'rose') { line([[0, 15], [0, 0]], '#2f7a4d', 2.5); oval(5, 9, 5, 2.5, '#2f7a4d', -0.5); dot(0, -5, 10, '#c2334a'); dot(0, -5, 6, '#de5566'); dot(0, -5, 3, '#8f1d33'); }
  else if (k === 'olive') { line([[-13, 10], [12, -10]], '#6b5137', 2); for (const [a, b] of [[-6, -2], [3, -9], [2, 8], [10, 1]]) oval(a, b, 6, 2.6, '#6a8f4f', 0.7); oval(-3, 9, 4, 5, '#5c6b2f'); }
  else if (k === 'window') { rect(-11, -14, 22, 27, '#7a5134'); for (const a of [-8, 1]) for (const b of [-11, 1]) rect(a, b, 7, 9, '#a9d5ee'); }
  else if (k === 'drop') { poly([[0, -15], [9, 3], [-9, 3]], '#3d8fd1'); dot(0, 4, 9.2, '#3d8fd1'); dot(-3, 4, 2.4, '#cfe6f4'); }
  else if (k === 'sea') { for (const b of [-7, 1, 9]) line(Array.from({ length: 12 }, (_, i) => [-16 + i * 2.9, b + Math.sin(i * 1.3) * 2.6]), '#1f6fb5', 3); }
  else if (k === 'star') poly(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU - HP, q = i % 2 ? 6 : 15; return [Math.cos(a) * q, Math.sin(a) * q]; }), '#e0a52a');
  else if (k === 'heart') { dot(-6, -4, 7, '#d9412f'); dot(6, -4, 7, '#d9412f'); poly([[-12.5, -1], [12.5, -1], [0, 14]], '#d9412f'); }
  else if (k === 'key') { g.strokeStyle = '#c9952c'; g.lineWidth = 3.5; g.beginPath(); g.arc(x - 9, y, 6, 0, TAU); g.stroke(); line([[-3, 0], [15, 0], [15, 6]], '#c9952c', 3.5); line([[9, 0], [9, 5]], '#c9952c', 3.5); }
  else if (k === 'candle') { rect(-4, -3, 8, 15, '#e9e2cf'); oval(0, -9, 3.5, 6, '#f2a53d'); rect(-8, 12, 16, 3, '#c9952c'); }
  else if (k === 'book') { poly([[0, -8], [-16, -11], [-16, 9], [0, 12]], '#fbf6e6'); poly([[0, -8], [16, -11], [16, 9], [0, 12]], '#efe6cf'); line([[-16, -11], [0, -8], [16, -11], [16, 9], [0, 12], [-16, 9], [-16, -11]], '#17357f', 2); line([[0, -8], [0, 12]], '#17357f', 2); }
  else if (k === 'tree') { rect(-2.5, 3, 5, 12, '#7a5134'); dot(0, -5, 11, '#3f7d46'); }
  else if (k === 'flower') { for (let i = 0; i < 6; i++) dot(Math.cos(i / 6 * TAU) * 8, Math.sin(i / 6 * TAU) * 8, 5, '#9b6cc9'); dot(0, 0, 4.5, '#f2b33d'); }
  else if (k === 'bird') { oval(0, 1, 11, 7, '#3d8fd1'); dot(-9, -5, 5, '#3d8fd1'); poly([[-13, -6], [-19, -4], [-13, -3]], '#f2b33d'); poly([[9, 0], [18, -6], [16, 4]], '#25406e'); oval(2, 0, 6, 3.5, '#25406e', 0.3); }
  else if (k === 'bow') { ['#d9412f', '#f2b33d', '#2f8f57', '#1f6fb5'].forEach((f, i) => { g.strokeStyle = f; g.lineWidth = 3; g.beginPath(); g.arc(x, y + 9, 16 - i * 3.2, PI, TAU); g.stroke(); }); }
  else if (k === 'pom') { dot(0, 2, 11, '#b5284a'); poly([[-4, -8], [-5, -15], [0, -11], [5, -15], [4, -8]], '#b5284a'); for (const [a, b] of [[-3, 1], [2, 4], [3, -1]]) dot(a, b, 1.6, '#f3a5b5'); }
  else if (k === 'sun') { dot(0, 0, 8.5, '#f2b33d'); rays(10, 11, 16, '#ef8a3c', 2.6); }
  else { dot(-4, 2, 9, '#d9412f'); dot(4, 2, 9, '#d9412f'); line([[0, -6], [2, -14]], '#6b5137', 2.4); oval(7, -11, 5, 2.4, '#2f8f57', -0.4); }
}
function texAlefBet() {
  const letters = 'אבגדהוזחטיכלמנסעפצקרשת';
  return canvasTex(2048, 128, (g, w, h) => {
    g.fillStyle = WALLCSS; g.fillRect(0, 0, w, h);
    const n = letters.length, cw = w / n;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      const x = w - (i + 0.5) * cw, col = ['#17357f', '#1c7a4f', '#b23e38', '#a9741a'][i % 4]; // right to left
      g.fillStyle = col; rrect(g, x - cw * 0.45, 3, cw * 0.9, h - 6, 8); g.fill();
      g.fillStyle = '#fbf6e6'; rrect(g, x - cw * 0.45 + 4, 70, cw * 0.9 - 8, h - 77, 5); g.fill();
      g.fillStyle = '#fbf8ef'; g.font = '700 66px ' + FH; g.fillText(letters[i], x, 41);
      drawSmall(g, ALEFBET[i][1], x + 21, 96); g.textAlign = 'center'; g.fillStyle = col; fit(g, ALEFBET[i][0], 35, 700, 22, FH); g.fillText(ALEFBET[i][0], x - 18, 97);
    }
  }, { ss: 1.75 });
}
// the schedule the boy Gatsby wrote for himself, as Fitzgerald gives it (1925)
function texSchedule() {
  return canvasTex(300, 400, (g, w, h) => {
    const r = rng(3); g.fillStyle = '#efe4c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(120,90,40,.06)'; g.fillRect(r() * w, r() * h, 6, 6); }
    g.fillStyle = '#3a342a'; g.textAlign = 'center'; g.textBaseline = 'middle'; track(g, 5); g.font = '600 32px ' + FL; g.fillText('SCHEDULE', w / 2, 38); track(g, 0);
    [['Rise from bed', '6.00 A.M.'], ['Dumbbell exercise', '6.15–6.30'], ['and wall-scaling', ''], ['Study electricity, etc.', '7.15–8.15'], ['Work', '8.30–4.30 P.M.'], ['Baseball and sports', '4.30–5.00'], ['Practice elocution, poise', '5.00–6.00'], ['and how to attain it', ''], ['Study needed inventions', '7.00–9.00']].forEach(([a, b], i) => { const y = 84 + i * 33; g.textAlign = 'left'; g.font = 'italic 500 18.5px ' + FS; g.fillText(a, a.startsWith('and') ? 34 : 22, y); g.textAlign = 'right'; g.font = '500 16px ' + FS; g.fillText(b, w - 20, y); if (b) { g.fillStyle = 'rgba(58,52,42,.25)'; g.fillRect(22, y + 14, w - 42, 1); g.fillStyle = '#3a342a'; } });
  }, { ss: 2 });
}
function texChalk(text, w, h) {
  return canvasTex(w, h, g => {
    const r = rng(text.length * 7);
    g.fillStyle = '#2f4a3c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(r() * w, r() * h, 60 + r() * 160, 10 + r() * 22); }
    g.fillStyle = '#f3efe2'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fit(g, text, w * 0.88, 'italic 500', h * 0.3, FS); g.fillText(text, w / 2, h / 2);
  }, { ss: 2 });
}
// a page of text with commentary around it
function texOpenBook() {
  return canvasTex(256, 176, (g, w, h) => {
    const r = rng(15);
    g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(80,60,30,.25)'; g.fillRect(w / 2 - 2, 0, 4, h);
    for (const ox of [10, w / 2 + 8]) {
      textLines(g, r, ox + 34, 44, 50, 9, 10, '#3a3229', 4);
      textLines(g, r, ox, 14, 110, 2, 9, '#6a5f50', 3);
      textLines(g, r, ox, 40, 28, 12, 9, '#6a5f50', 3);
      textLines(g, r, ox + 90, 40, 22, 12, 9, '#6a5f50', 3);
      textLines(g, r, ox, 152, 110, 2, 9, '#6a5f50', 3);
    }
  }, { static: true, ss: 2 });
}
function texChallahCover() {
  return canvasTex(256, 160, (g, w, h) => {
    g.fillStyle = '#fbf9f2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1f3f95'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40);
    g.fillStyle = '#1f3f95'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 74px ' + FH; g.fillText('שַׁבָּת', w / 2, h / 2 + 6);
  }, { ss: 2 });
}
function texLibraryCard() {
  return canvasTex(256, 160, (g, w, h) => {
    const r = rng(2);
    g.fillStyle = '#f7efd9'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#17357f'; g.fillRect(0, 0, w, 44);
    g.fillStyle = '#fbf8ef'; g.textAlign = 'center'; g.textBaseline = 'middle'; track(g, 5); g.font = '600 28px ' + FL; g.fillText('LIBRARY CARD', w / 2, 23); track(g, 0);
    textLines(g, r, 22, 70, w - 44, 5, 17, '#6a6252', 4);
  }, { ss: 2 });
}
// the faculty salon: how a teacher is hired, in the four steps of the stop's card
function texCorkboard() {
  return canvasTex(1480, 740, (g, w, h) => {
    const r = rng(23); g.fillStyle = '#c59f6f'; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 4200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(110,70,30,.18)' : 'rgba(255,230,190,.15)'; g.fillRect(r() * w, r() * h, 3, 3); }
    const pin = (x, y) => { g.fillStyle = 'rgba(60,35,15,.3)'; g.beginPath(); g.arc(x + 3, y + 4, 9, 0, TAU); g.fill(); g.fillStyle = '#c2334a'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); };
    const sheet = (x, y, a, b, t, f) => { g.save(); g.translate(x + a / 2, y + b / 2); g.rotate(t); g.fillStyle = 'rgba(60,35,15,.28)'; g.fillRect(-a / 2 + 5, -b / 2 + 7, a, b); g.fillStyle = f || '#fdfbf4'; g.fillRect(-a / 2, -b / 2, a, b); g.translate(-a / 2, -b / 2); };
    g.fillStyle = '#17357f'; g.fillRect(40, 34, 860, 92); g.fillStyle = '#fbf8ef'; g.textAlign = 'center'; g.textBaseline = 'middle'; track(g, 6); g.font = '600 60px ' + FL; g.fillText('HOW WE MEET A TEACHER', 470, 83); track(g, 0);
    [['Teach', 'a Morning Salon, with real children'], ['Share', 'something you made or studied out of love'], ['Respond', 'to a real piece of student writing']].forEach(([a, b], k) => {
      sheet(40 + k * 292, 168 + (k % 2) * 14, 272, 520, [-0.012, 0.01, -0.008][k]);
      g.fillStyle = ['#dcebd2', '#f7e2c4', '#d6e6f2'][k]; g.fillRect(14, 14, 244, 236);
      if (k === 0) { g.fillStyle = '#b98f5e'; g.beginPath(); g.ellipse(136, 206, 104, 30, 0, 0, TAU); g.fill(); kid(g, 136, 176, 1.75, '#17357f', '#c98f63', '#2b1f1a', [[-24, -50], [24, -50]]); for (const [x, q] of [[48, 0], [224, 1], [94, 2], [180, 4]]) kid(g, x, q > 1 ? 244 : 226, 1.05, ...KIDS[q]); }
      if (k === 1) { g.fillStyle = '#c7673f'; g.beginPath(); g.moveTo(52, 126); g.bezierCurveTo(56, 210, 86, 220, 108, 220); g.bezierCurveTo(134, 220, 158, 208, 162, 126); g.fill(); g.fillStyle = '#8f4527'; g.beginPath(); g.ellipse(107, 126, 55, 13, 0, 0, TAU); g.fill(); g.strokeStyle = '#f2d9b0'; g.lineWidth = 6; g.beginPath(); for (let x = 60; x <= 156; x += 4) g.lineTo(x, 164 + Math.sin(x * 0.2) * 7); g.stroke();
        g.strokeStyle = '#17357f'; g.lineWidth = 7; g.fillStyle = '#17357f'; for (const [x, y] of [[182, 116], [224, 104]]) { g.beginPath(); g.ellipse(x, y, 14, 10, -0.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + 11, y - 3); g.lineTo(x + 11, y - 68); g.stroke(); } g.lineWidth = 12; g.beginPath(); g.moveTo(193, 48); g.lineTo(235, 36); g.stroke(); }
      if (k === 2) { g.save(); g.translate(136, 134); g.rotate(-0.05); g.fillStyle = '#fffdf6'; g.fillRect(-92, -104, 184, 208); g.strokeStyle = '#c9d8ea'; g.lineWidth = 1.5; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(-84, -64 + q * 30); g.lineTo(84, -64 + q * 30); g.stroke(); } g.fillStyle = '#3a3a44'; g.textAlign = 'left'; g.font = 'italic 500 23px ' + FS; ['My dog is old.', 'He sleeps by the', 'door in case I', 'come home.'].forEach((t, q) => g.fillText(t, -80, -74 + q * 30)); g.fillStyle = '#1c7a4f'; g.font = 'italic 600 22px ' + FS; g.fillText('“in case”! Tell me', -80, 62); g.fillText('about those words.', -80, 87); g.restore(); }
      g.textAlign = 'center'; g.fillStyle = '#c2452f'; g.beginPath(); g.arc(136, 286, 25, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = '600 35px ' + FL; g.fillText(k + 1, 136, 288); g.fillStyle = '#17357f'; g.font = '600 52px ' + FS; g.fillText(a, 136, 346);
      g.fillStyle = '#23232b'; g.font = 'italic 500 31px ' + FS; const L = []; let l = ''; b.split(' ').forEach(q => { const t = l ? l + ' ' + q : q; if (g.measureText(t).width > 236) { L.push(l); l = q; } else l = t; }); L.push(l); L.forEach((t, q) => g.fillText(t, 136, 398 + q * 38)); g.restore(); pin(176 + k * 292, 178 + (k % 2) * 14);
    });
    sheet(934, 34, 506, 654, 0, '#17357f'); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; rrect(g, 14, 14, 478, 626, 6); g.stroke(); g.textAlign = 'center'; g.fillStyle = '#fbf8ef'; track(g, 6); g.font = '600 74px ' + FL; g.fillText('ONE TRUE', 253, 88); g.fillText('QUESTION', 253, 160); track(g, 0); g.fillStyle = '#58d69b'; g.fillRect(203, 212, 100, 5);
    g.fillStyle = '#fbf8ef'; g.font = 'italic 500 44px ' + FS; ['“Tell me one true', 'sentence about a time', 'you failed a student,', 'and what you learned.”'].forEach((t, q) => g.fillText(t, 253, 282 + q * 60)); g.fillStyle = '#f7e27a'; g.font = '500 31px ' + FS; g.fillText('We answer it, too.', 253, 580); g.restore();
  }, { ss: 1.4 });
}
// free walk: the numbered circle that lies on the floor at a stop (a round street plaque), and the green ring
// around the one the visitor is standing in
function texMark(n) {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#1c5f3f'; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.fill();
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2349a8'); gr.addColorStop(1, '#17357f');
    g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 56, 0, TAU); g.fill();
    g.strokeStyle = '#fbf8ef'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 49, 0, TAU); g.stroke();
    g.fillStyle = '#fbf8ef'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fit(g, String(n), 62, 600, 62, FL); g.fillText(String(n), 64, 68);
  }, { ss: 2 });
}
function texRing() {
  return canvasTex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(64, 64, 36, 64, 64, 64);
    gr.addColorStop(0, 'rgba(75,227,160,0)'); gr.addColorStop(0.4, 'rgba(75,227,160,.95)'); gr.addColorStop(0.62, 'rgba(75,227,160,.45)'); gr.addColorStop(1, 'rgba(75,227,160,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, { static: true });
}
function texHalo(rgb) {
  return canvasTex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(0.18, 'rgba(' + rgb + ',.55)'); gr.addColorStop(0.5, 'rgba(' + rgb + ',.14)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, { static: true });
}
function texStreak() {
  return canvasTex(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(70,255,170,.9)'); gr.addColorStop(0.5, 'rgba(70,255,170,.3)'); gr.addColorStop(1, 'rgba(70,255,170,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  }, { static: true });
}
// roof glass: a pale aqua tint the room shows through, crossed by the slanted glints that say "glass"
function texGlass() {
  return canvasTex(1024, 256, (g, w, h) => {
    const r = rng(31), lean = 0.6;
    g.fillStyle = 'rgba(168,222,236,.2)'; g.fillRect(0, 0, w, h);
    g.save(); g.setTransform(1, 0, -lean, 1, lean * h, 0);
    const band = (x, bw, a) => {
      for (const dx of [-w, 0, w]) {
        const gr = g.createLinearGradient(x + dx, 0, x + dx + bw, 0);
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.12, 'rgba(255,255,255,' + a.toFixed(2) + ')'); gr.addColorStop(0.55, 'rgba(255,255,255,' + (a * 0.55).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(x + dx, 0, bw, h);
      }
    };
    for (let i = 0; i < 7; i++) { const x = (i + r() * 0.7) * w / 7, bw = 26 + r() * 46, a = 0.3 + r() * 0.22; band(x, bw, a); band(x + bw + 9 + r() * 8, 7 + r() * 7, a * 0.9); }
    g.restore();
  }, { repeat: true, static: true });
}
/* ---------- floors ---------- */
function texChevron(base) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = rng(5), W = 64, p = 16, tones = [];
    for (let i = 0; i < 64; i++) tones.push(-14 + r() * 28);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let c = 0; c < 4; c++) for (let k = -6; k < h / p + 6; k++) {
      const up = c % 2 === 0, x0 = c * W, x1 = x0 + W, ya = k * p + (up ? W : 0), yb = k * p + (up ? 0 : W);
      const t = tones[c * 16 + (((k % 16) + 16) % 16)];
      g.fillStyle = 'rgba(' + (t > 0 ? '255,235,200,' + (t / 90) : '50,25,5,' + (-t / 80)) + ')';
      g.beginPath(); g.moveTo(x0, ya); g.lineTo(x1, yb); g.lineTo(x1, yb + p); g.lineTo(x0, ya + p); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(70,40,15,.3)'; g.lineWidth = 1; g.stroke();
    }
  }, { repeat: true, static: true });
}
function texPlanks(base) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = rng(8);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) {
      const y = row * 32; let x = -r() * 120;
      while (x < w) {
        const len = 90 + r() * 110, t = -12 + r() * 24;
        g.fillStyle = 'rgba(' + (t > 0 ? '255,240,210,' + (t / 110) : '60,30,5,' + (-t / 110)) + ')';
        g.fillRect(x, y, len, 32); g.fillRect(x + w, y, len, 32); g.fillRect(x - w, y, len, 32);
        g.fillStyle = 'rgba(70,45,20,.3)'; g.fillRect(x + len - 1, y, 1.5, 32); g.fillRect(x + len - 1 - w, y, 1.5, 32);
        x += len;
      }
      g.fillStyle = 'rgba(70,45,20,.3)'; g.fillRect(0, y, w, 1.5);
    }
  }, { repeat: true, static: true });
}
function texSpeckle(base, n) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = rng(12);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,70,40,.13)' : 'rgba(255,250,235,.2)'; const s = 1 + r() * 3; g.fillRect(r() * w, r() * h, s, s); }
  }, { repeat: true, static: true });
}
function texPavers() {
  return canvasTex(256, 256, (g, w, h) => {
    const r = rng(14);
    g.fillStyle = '#b7ab94'; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) {
      const x = i * 128 + (j % 2) * 64, y = j * 64, t = r() * 0.12;
      g.fillStyle = 'rgba(232,223,204,' + (0.86 + t) + ')';
      g.fillRect(x + 2, y + 2, 124, 60); g.fillRect(x + 2 - w, y + 2, 124, 60);
    }
  }, { repeat: true, static: true });
}

// The hopscotch court's marks, read by a child who hops in from the gate: a number and its Hebrew letter in each
// square, and "home" at the end. rows: how many squares lie side by side in each; u: the pitch of the squares in metres.
function texHopscotch(rows, u, w, len) {
  const k = 200;
  return canvasTex(w * k, len * k, g => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#22243a';
    let n = 0;
    rows.forEach((m, i) => {
      const y = (len - (i + 0.5) * u) * k;
      for (let j = 0; j < m; j++, n++) {
        const x = (w / 2 + (j - (m - 1) / 2) * u) * k;
        g.font = '600 74px ' + FL; g.fillText(String(n + 1), x - 21, y + 3);
        g.font = '700 58px ' + FH; g.fillText('אבגדהוזח'[n], x + 25, y);
      }
    });
    g.font = '600 60px ' + FL; g.fillText('HOME', w / 2 * k, (len - rows.length * u - 0.62) * k);
  });
}

// covers for the books that stand face out: [title, ground, ink, what is drawn on it]
const COVERS = [['A ROSE', '#f3e3c8', '#8c2f39', 'rose'], ['THE ICEBERG', '#1f4f82', '#f4f7fa', 'berg'], ['THE GREEN LIGHT', '#1a2747', '#8df0c0', 'lamp'], ['SMALL BOATS', '#8fc9e0', '#17357f', 'boat'],
  ['תֵּבַת נֹחַ', '#f2b33d', '#5a2a22', 'ark'], ['MOON WALK', '#3a2f63', '#f6e7b4', 'moon'], ['אָלֶף', '#d9574a', '#fff6e2', 'alef'], ['LEAF BY LEAF', '#dcebc8', '#2a6a4a', 'leaf']];
function texCover(n) {
  const [title, bg, ink, kind] = COVERS[n % COVERS.length];
  return canvasTex(200, 270, (g, w, h) => {
    const c = w / 2, dot = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, poly = (P, f) => { g.fillStyle = f; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
    const leaf = (x, y, a, l, f) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.35, -l / 2, 0, -l); g.quadraticCurveTo(-l * 0.35, -l / 2, 0, 0); g.fill(); g.restore(); };
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (kind === 'rose') { g.strokeStyle = '#2f7a4d'; g.lineWidth = 6; g.beginPath(); g.moveTo(c, 235); g.quadraticCurveTo(c - 8, 190, c, 150); g.stroke(); leaf(c - 2, 205, 1.1, 42, '#2f7a4d'); leaf(c - 2, 190, -1.1, 38, '#2f7a4d'); dot(c, 130, 38, '#c2334a'); dot(c + 3, 126, 26, '#de5566'); dot(c - 2, 128, 14, '#a82439'); }
    else if (kind === 'berg') { g.fillStyle = '#a9d5ee'; g.fillRect(0, 0, w, 122); poly([[c - 30, 122], [c - 4, 84], [c + 26, 122]], '#ffffff'); poly([[c - 52, 124], [c + 50, 124], [c + 34, 190], [c, 238], [c - 40, 182]], '#cfe6f4'); }
    else if (kind === 'lamp') { const r = g.createRadialGradient(c, 130, 6, c, 130, 90); r.addColorStop(0, 'rgba(120,255,190,.9)'); r.addColorStop(1, 'rgba(120,255,190,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = '#0e1730'; g.fillRect(c - 3, 150, 6, 90); g.fillRect(0, 236, w, 34); poly([[c - 20, 112], [c, 92], [c + 20, 112]], '#0e1730'); g.fillStyle = '#c9ffe4'; g.fillRect(c - 13, 112, 26, 38); }
    else if (kind === 'boat') { dot(150, 100, 17, '#fff3c4'); g.fillStyle = '#2f7fb8'; g.fillRect(0, 205, w, 65); for (const [x, y, k, f] of [[72, 208, 1, '#e2574c'], [142, 222, 0.7, '#f2b33d']]) { poly([[x, y - 78 * k], [x, y - 14 * k], [x + 40 * k, y - 14 * k]], '#fffaf0'); poly([[x - 5 * k, y - 62 * k], [x - 5 * k, y - 14 * k], [x - 30 * k, y - 14 * k]], f); poly([[x - 36 * k, y - 8 * k], [x + 44 * k, y - 8 * k], [x + 28 * k, y + 12 * k], [x - 22 * k, y + 12 * k]], '#6b4a3a'); } }
    else if (kind === 'ark') { ['#d9552c', '#f7e27a', '#2f8f57', '#1f6fb5'].forEach((f, i) => { g.strokeStyle = f; g.lineWidth = 8; g.beginPath(); g.arc(c, 190, 86 - i * 9, PI, TAU); g.stroke(); }); g.fillStyle = '#1f6fb5'; g.fillRect(0, 222, w, 48); poly([[c - 62, 188], [c + 62, 188], [c + 42, 230], [c - 42, 230]], '#7a4a2c'); g.fillStyle = '#fff2d4'; g.fillRect(c - 28, 164, 56, 24); poly([[c - 36, 164], [c, 142], [c + 36, 164]], '#8c3b32'); }
    else if (kind === 'moon') { dot(c, 150, 48, '#f6e7b4'); dot(c + 20, 138, 42, bg); const r = rng(8); for (let i = 0; i < 22; i++) dot(r() * w, 66 + r() * 190, 1 + r() * 1.8, '#f6e7b4'); poly([[0, 270], [0, 236], [60, 218], [130, 240], [w, 222], [w, 270]], '#231b42'); }
    else if (kind === 'alef') { g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 170px ' + FH; g.fillText('א', c, 168); }
    else { g.strokeStyle = '#2a6a4a'; g.lineWidth = 5; g.beginPath(); g.moveTo(c, 244); g.lineTo(c, 96); g.stroke(); for (let i = 0; i < 5; i++) { const f = i % 2 ? '#5d9457' : '#3f7d46'; leaf(c, 232 - i * 27, 0.95, 52 - i * 5, f); leaf(c, 232 - i * 27, -0.95, 52 - i * 5, f); } leaf(c, 100, 0, 30, '#5d9457'); }
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; const he = /[א-ת]/.test(title); track(g, he ? 0 : 1.5); fit(g, title, w - 30, he ? 700 : 600, 38, he ? FH : FL); g.fillText(title, c, 40); track(g, 0);
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, 0, 9, h); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(9, 0, 2, h);
  }, { ss: 1.5 });
}
// the story rug: rings, a border of points, and an open flower in the middle
function texRug() {
  return canvasTex(720, 720, (g, w) => {
    const c = w / 2, ring = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill(); };
    ring(358, '#28605c'); ring(344, '#f0e2c0'); ring(334, '#2f6f6a');
    for (let i = 0; i < 36; i++) { g.save(); g.translate(c, c); g.rotate(i / 36 * TAU); g.fillStyle = i % 2 ? '#f2b33d' : '#e07a5f'; g.beginPath(); g.moveTo(-22, -282); g.lineTo(0, -324); g.lineTo(22, -282); g.fill(); g.restore(); }
    ring(276, '#f0e2c0'); ring(268, '#3f8a82'); ring(170, '#f0e2c0'); ring(163, '#2f6f6a');
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.fillStyle = i % 2 ? '#f0e2c0' : '#f2b33d'; g.beginPath(); g.arc(c + Math.cos(a) * 219, c + Math.sin(a) * 219, i % 2 ? 7 : 11, 0, TAU); g.fill(); }
    for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) { g.save(); g.translate(c, c); g.rotate((i + k / 2) / 8 * TAU); g.fillStyle = k ? '#e07a5f' : '#5aa69c'; const l = k ? 108 : 146; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(38, -l * 0.6, 0, -l); g.quadraticCurveTo(-38, -l * 0.6, 0, 0); g.fill(); g.restore(); }
    ring(30, '#f2b33d'); ring(16, '#f0e2c0');
  });
}
// a subject on the bookcases' cornice, in gilt: English on the left, Hebrew on the right
function texSubject(en, he, light) {
  return canvasTex(980, 112, (g, w, h) => {
    g.fillStyle = light ? '#f7f0df' : '#4a3122'; g.fillRect(0, 0, w, h); g.strokeStyle = light ? '#17357f' : '#c9a24c'; g.lineWidth = 3; rrect(g, 6, 6, w - 12, h - 12, 8); g.stroke();
    g.fillStyle = light ? '#17357f' : '#f6dfa0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    track(g, 6); g.font = '600 86px ' + FL; g.fillText(en, w * 0.27, h * 0.54); track(g, 0); g.font = '700 78px ' + FH; g.fillText(he, w * 0.74, h * 0.52);
    g.beginPath(); g.arc(w / 2, h / 2, 5, 0, TAU); g.fill();
  });
}
// the atelier's own pictures, one hand each
function texStudio(n) {
  return canvasTex(256, 320, (g, w, h) => {
    const r = rng(900 + n), c = w / 2, fill = (f, x, y, a, b) => { g.fillStyle = f; g.fillRect(x, y, a, b); }, dot = (x, y, q, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); };
    const oval = (x, y, a, b, t, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); }, poly = (P, f) => { g.fillStyle = f; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
    const line = (P, f, t) => { g.strokeStyle = f; g.lineWidth = t; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
    g.lineCap = g.lineJoin = 'round';
    if (n === 0) { fill('#f6e3b8', 0, 0, w, h); fill('#8fb7c9', 0, 236, w, 84); [[86, 96], [168, 72], [128, 150]].forEach(([x, y], i) => { line([[x, y], [c, 250]], '#5d8a4a', 7); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; oval(x + Math.cos(a) * 33, y + Math.sin(a) * 33, 19, 8, a, k % 2 ? '#e8a22c' : '#f2bf3f'); } dot(x, y, 23, i ? '#6b4226' : '#7d4d2b'); }); poly([[92, 218], [164, 218], [154, 290], [102, 290]], '#c7673f'); }   // sunflowers
    else if (n === 1) { fill('#fbf5e6', 0, 0, w, h); const K = ['#e2574c', '#3d8fd1', '#f2b33d', '#2f8f57', '#17357f', '#ef8a3c']; for (let i = 0; i < 9; i++) { const x = 44 + (i % 3) * 84, y = 56 + ((i / 3) | 0) * 104, f = K[(i * 5 + 1) % 6]; g.save(); g.translate(x, y); g.rotate(r() * 1.4 - 0.7); fill(K[(i * 5 + 3) % 6], -36, -44, 72, 88); g.fillStyle = f; for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(k * 11, -Math.abs(k) * -7 - 6, 8, 30 - Math.abs(k) * 5, k * 0.34, 0, TAU); g.fill(); } g.restore(); } }   // paper cut-outs
    else if (n === 2) { fill('#1b2a5c', 0, 0, w, h); for (let i = 0; i < 6; i++) { const x = 30 + r() * 196, y = 28 + r() * 120; for (let k = 3; k; k--) { g.strokeStyle = ['#f6e08a', '#8fb7e6', '#4f79c4'][k - 1]; g.lineWidth = 5; g.beginPath(); g.arc(x, y, k * 8, r() * 6, 5 + r() * 6); g.stroke(); } dot(x, y, 5, '#fff2b0'); } poly([[0, 230], [70, 190], [150, 226], [w, 180], [w, h], [0, h]], '#24406b'); for (let i = 0; i < 6; i++) { fill('#101a3a', 14 + i * 40, 250 - (i % 3) * 12, 32, 80); fill('#f2b33d', 24 + i * 40, 264, 9, 11); } }   // the city at night
    else if (n === 3) { fill('#e9d9c4', 0, 0, w, h); poly([[52, 90], [130, 40], [204, 92], [196, 214], [128, 262], [58, 206]], '#e8a87c'); poly([[130, 40], [204, 92], [196, 214], [128, 262]], '#5aa6c9'); poly([[46, 96], [60, 40], [130, 22], [206, 46], [212, 100], [130, 66]], '#5a3322'); poly([[124, 110], [150, 178], [118, 184]], '#c7673f'); oval(92, 128, 17, 10, 0, '#fff'); oval(166, 122, 13, 17, 0.2, '#fff'); dot(94, 128, 6, '#17357f'); dot(166, 124, 6, '#17357f'); line([[98, 218], [128, 226], [160, 212]], '#a12a35', 8); poly([[60, 320], [80, 262], [176, 262], [204, 320]], '#d9574a'); }   // a face from two sides
    else if (n === 4) { fill('#cfe8f2', 0, 0, w, 170); fill('#2f7fb8', 0, 170, w, 150); for (let i = 0; i < 8; i++) line([[r() * 200, 190 + i * 15], [30 + r() * 220, 190 + i * 15]], '#79b6dc', 5); for (const [x, y, k, f] of [[88, 188, 1.25, '#e2574c'], [186, 214, 0.85, '#f2b33d']]) { poly([[x, y - 104 * k], [x, y - 12 * k], [x + 50 * k, y - 12 * k]], '#fffaf0'); poly([[x - 6 * k, y - 84 * k], [x - 6 * k, y - 12 * k], [x - 38 * k, y - 12 * k]], f); poly([[x - 44 * k, y - 6 * k], [x + 54 * k, y - 6 * k], [x + 34 * k, y + 18 * k], [x - 28 * k, y + 18 * k]], '#6b3a2a'); } dot(210, 48, 24, '#f7c948'); }   // boats
    else if (n === 5) { fill('#d6ead0', 0, 0, w, h); line([[c, 320], [c, 160]], '#7a5134', 20); for (const s of [-1, 1]) { line([[c, 220], [c + s * 60, 140]], '#7a5134', 11); line([[c, 180], [c + s * 34, 90]], '#7a5134', 9); } for (let i = 0; i < 70; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 96; oval(c + Math.cos(a) * q, 112 + Math.sin(a) * q * 0.85, 13, 7, r() * 3, ['#2f8f57', '#6aa84f', '#3f7d46', '#a8c256'][i % 4]); } for (let i = 0; i < 9; i++) dot(50 + r() * 156, 60 + r() * 110, 8, '#b5284a'); }   // a pomegranate tree
    else if (n === 6) { fill('#f0c9a0', 0, 0, w, h); fill('#b5503c', 0, 240, w, 80); oval(c, 206, 70, 62, 0, '#3a3540'); dot(c, 112, 46, '#3a3540'); poly([[88, 90], [92, 42], [122, 72]], '#3a3540'); poly([[168, 90], [164, 42], [134, 72]], '#3a3540'); for (const s of [-1, 1]) { oval(c + s * 18, 108, 10, 12, 0, '#c7e07a'); oval(c + s * 18, 108, 3, 10, 0, '#1a1a1a'); for (let k = -1; k < 2; k++) line([[c + s * 16, 130], [c + s * 70, 128 + k * 10]], '#f7f3ea', 2.5); } poly([[c - 6, 124], [c + 6, 124], [c, 132]], '#f07fa0'); line([[192, 236], [226, 200], [214, 158]], '#3a3540', 15); }   // the studio cat
    else if (n === 7) { fill('#fdf6e6', 0, 0, w, h); for (let i = 0; i < 9; i++) { const x = 32 + i * 24, y = i === 4 ? 96 : 122; if (i !== 4) { g.strokeStyle = '#c9952c'; g.lineWidth = 9; } line([[x, y], [x, 158]], '#c9952c', 9); fill(['#e2574c', '#3d8fd1', '#56b36a'][i % 3], x - 5, y - 32, 10, 30); oval(x, y - 42, 6, 11, 0, '#f2a53d'); } line([[32, 158], [224, 158]], '#c9952c', 11); line([[c, 158], [c, 262]], '#c9952c', 13); line([[84, 268], [172, 268]], '#c9952c', 16); }   // a chanukiah
    else { fill('#f7f0e0', 0, 0, w, h); const K = ['#e2574c', '#17357f', '#f2b33d', '#2fb0a6']; for (let i = 0; i < 26; i++) { g.strokeStyle = K[i % 4]; g.lineWidth = 5 + r() * 12; g.beginPath(); g.moveTo(r() * w, r() * h); g.bezierCurveTo(r() * w, r() * h, r() * w, r() * h, r() * w, r() * h); g.stroke(); } for (let i = 0; i < 40; i++) dot(r() * w, r() * h, 2 + r() * 6, K[i % 4]); }   // big arm movements
  }, { static: true, ss: 1.5 });
}
// the parted sea as the film sees it: the backdrop alone, or (film) the tablet's picture of the whole set
function texSea(film) {
  return canvasTex(480, 240, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#3b3f7a'); s.addColorStop(0.5, '#d9805a'); s.addColorStop(0.8, '#f6cf8a'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(w / 2, 140, 34, 0, TAU); g.fill();
    for (const [y, f, k] of [[150, '#a5586a', 3], [176, '#7c4258', 7]]) { g.fillStyle = f; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 24) g.lineTo(x, y - 22 * Math.abs(Math.sin(x * 0.011 * k + k))); g.lineTo(w, h); g.fill(); }
    g.fillStyle = '#e2bd84'; g.fillRect(0, 196, w, 44);
    if (film) {
      for (const d of [0, 1]) for (let i = 0; i < 4; i++) { g.fillStyle = ['#8cc9ee', '#5aa6e0', '#3d8fd1', '#1f6fb5'][i]; const e = 176 - i * 42, y = 92 - i * 24; g.beginPath(); g.moveTo(d ? w : 0, h); g.lineTo(d ? w : 0, y); g.quadraticCurveTo(d ? w - e * 0.7 : e * 0.7, y - 8, d ? w - e : e, y + 34); g.lineTo(d ? w - e * 0.86 : e * 0.86, h); g.fill(); }
      for (let i = 0; i < 6; i++) { const x = 206 + i * 14, y = 204 + (i % 2) * 12; g.fillStyle = CRAYON[i % CRAYON.length]; g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x + 8, y + 10); g.lineTo(x - 8, y + 10); g.fill(); g.fillStyle = '#e8c9a4'; g.beginPath(); g.arc(x, y - 24, 5, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(16,20,34,.8)'; g.fillRect(0, 0, w, 34); g.fillStyle = '#fff'; g.font = '600 22px ' + FL; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('FRAME 118', 14, 18); g.fillStyle = '#ff5b4d'; g.beginPath(); g.arc(w - 22, 17, 8, 0, TAU); g.fill();
    }
  }, { ss: 1.4 });
}
// six pencil frames of the film, on one long sheet
function texStoryboard() {
  return canvasTex(480, 200, (g, w, h) => {
    g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const x = 14 + (i % 3) * 156, y = 12 + (i > 2 ? 94 : 0), gap = [0, 6, 18, 34, 46, 0][i]; g.strokeStyle = '#3a3540'; g.lineWidth = 2; g.strokeRect(x, y, 140, 70);
      g.fillStyle = '#7fb6de'; for (const s of [0, 1]) { const e = 70 - gap; g.fillRect(s ? x + 140 - e : x + 1, y + (gap ? 18 : 42), e - 1, gap ? 51 : 27); }
      for (let k = 0; k < (i === 5 ? 7 : 4); k++) { const a = x + (i === 5 ? 22 + k * 16 : 58 + k * 8), b = y + (i === 5 ? 34 : 54); g.beginPath(); g.arc(a, b - 6, 3, 0, TAU); g.moveTo(a, b - 3); g.lineTo(a, b + 8); g.stroke(); }
      g.beginPath(); g.moveTo(x + 4, y + 78); g.lineTo(x + 70 + (i * 23) % 50, y + 78); g.stroke();
    }
  });
}
// a letter for one day of creation
function texDay(i) { return canvasTex(96, 72, (g, w, h) => { g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h); g.fillStyle = CRAYON[i % CRAYON.length]; g.fillRect(0, h - 9, w, 9); g.fillStyle = '#17357f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 52px ' + FH; g.fillText('אבגדהוז'[i], w / 2, 32); }, { ss: 1.5 }); }
// what falls off a brush: a drop cloth under an easel
function texDropCloth(seed) {
  return canvasTex(360, 330, (g, w, h) => {
    const r = rng(seed); g.fillStyle = '#e8dcc3'; g.beginPath(); for (let i = 0; i <= 200; i++) { const a = i / 200 * TAU, c = Math.cos(a), s = Math.sin(a), q = 0.94 + 0.018 * Math.sin(a * 7 + seed) + 0.014 * Math.sin(a * 11); g.lineTo(w / 2 + Math.sign(c) * Math.pow(Math.abs(c), 0.35) * w / 2 * q, h / 2 + Math.sign(s) * Math.pow(Math.abs(s), 0.35) * h / 2 * q); } g.fill();
    for (let i = 0; i < 75; i++) { const x = w / 2 + (r() + r() - 1) * w * 0.4, y = h / 2 + (r() + r() - 1) * h * 0.4, q = 1.5 + r() * r() * 11; g.fillStyle = CRAYON[(r() * CRAYON.length) | 0]; g.beginPath(); g.ellipse(x, y, q, q * (0.6 + r() * 0.4), r() * 3, 0, TAU); g.fill(); }
  }, { static: true });
}
// the splashback: white tiles, with every few of them painted by a child
function texTiles(nx, ny) {
  const u = 48;
  return canvasTex(nx * u, ny * u, (g, w, h) => {
    const r = rng(61); g.fillStyle = '#c9c6bc'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i * u, y = j * u, m = (i * 2 + j * 3) % 5 === 0; g.fillStyle = m ? '#fdfaf0' : ['#f4f3ee', '#efeee8', '#f8f7f3'][(r() * 3) | 0]; g.fillRect(x + 1.5, y + 1.5, u - 3, u - 3); if (!m) continue;
      const c = [x + u / 2, y + u / 2], k = (i + j * 2) % 5; g.fillStyle = g.strokeStyle = ['#1f5fa8', '#d9574a', '#2f8f57', '#e09a2c'][(i + j) % 4]; g.lineWidth = 3.5; g.beginPath();
      if (k === 0) { for (let q = 0; q < 6; q++) { const a = q / 6 * TAU; g.moveTo(c[0] + Math.cos(a) * 10 + 5, c[1] + Math.sin(a) * 10); g.arc(c[0] + Math.cos(a) * 10, c[1] + Math.sin(a) * 10, 5, 0, TAU); } g.fill(); }
      else if (k === 1) { g.ellipse(c[0] - 3, c[1], 12, 7, 0, 0, TAU); g.moveTo(c[0] + 7, c[1]); g.lineTo(c[0] + 17, c[1] - 7); g.lineTo(c[0] + 17, c[1] + 7); g.fill(); }
      else if (k === 2) { g.arc(c[0], c[1], 8, 0, TAU); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU; g.moveTo(c[0] + Math.cos(a) * 12, c[1] + Math.sin(a) * 12); g.lineTo(c[0] + Math.cos(a) * 17, c[1] + Math.sin(a) * 17); } g.stroke(); }
      else if (k === 3) { for (let q = 0; q < 3; q++) { g.moveTo(c[0] - 16, c[1] - 9 + q * 9); g.quadraticCurveTo(c[0] - 8, c[1] - 17 + q * 9, c[0], c[1] - 9 + q * 9); g.quadraticCurveTo(c[0] + 8, c[1] - 1 + q * 9, c[0] + 16, c[1] - 9 + q * 9); } g.stroke(); }
      else { g.moveTo(c[0], c[1] + 14); g.lineTo(c[0], c[1] - 14); for (let q = 0; q < 3; q++) for (const s of [-1, 1]) { g.moveTo(c[0], c[1] + 6 - q * 7); g.lineTo(c[0] + s * 10, c[1] - q * 7); } g.stroke(); }
    }
  });
}
// a weaving on the loom: finished below, bare warp above
function texWeaving() {
  return canvasTex(560, 460, (g, w, h) => {
    const r = rng(77), K = ['#17357f', '#f2ead6', '#c7673f', '#e09a2c', '#2f6f6a', '#8c2f39'], top = 150;
    g.strokeStyle = '#efe6d2'; g.lineWidth = 2.5; for (let x = 6; x < w; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, top + 10); g.stroke(); }
    for (let y = h; y > top; y -= 6) for (let x = 0; x < w; x += 10) {
      const v = (h - y) / 6, a = Math.abs(((x / 10 + 0.5) % 14) - 7), b = Math.abs((v % 14) - 7); let c = v < 5 || v > 46 ? 1 : a + b < 4 ? 3 : a + b < 6 ? 2 : a + b < 9 ? 0 : 4; if (((v / 14) | 0) % 2) c = [0, 1, 5, 3, 2][c];
      if (y < top + 26 && x > w * 0.62 - (top + 26 - y) * 5) continue; g.fillStyle = K[c]; g.fillRect(x, y - 6, 9.4, 5.4); if (r() < 0.3) { g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(x, y - 6, 9.4, 5.4); }
    }
  }, { ss: 1.3 });
}

// what the class has noticed, on cards under three headings (the stop's own words: saw, felt, knows; in Hebrew the past tense is the same for every child)
function texNoticed() {
  const COL = [['I SAW', 'רָאִיתִי', '#1f5fa8', ['frost on the gate', 'a bee inside the bell', 'two shoes, one lace', 'the moon at lunch', 'her hands, shaking']], ['I FELT', 'הִרְגַּשְׁתִּי', '#b23e38', ['my tooth move', 'left out, then not', 'the drum in my ribs', 'cold soup', 'brave for a minute']], ['I KNEW', 'יָדַעְתִּי', '#1c7a4f', ['which stair creaks', 'how Bubbe says my name', 'the smell before rain', 'when he is pretending', 'where the cat hides']]];
  return canvasTex(1104, 330, (g, w, h) => {
    const r = rng(33), P = ['#fdf3c4', '#dcebf5', '#f9dcd4', '#dff0d8']; g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h);
    COL.forEach(([en, he, f, C2], i) => {
      const x = 10 + i * 365, cw = 354; g.fillStyle = f; rrect(g, x, 10, cw, 58, 6); g.fill(); g.fillStyle = '#fffaf0'; g.textBaseline = 'middle'; g.textAlign = 'left'; track(g, 3); g.font = '600 38px ' + FL; g.fillText(en, x + 18, 41); track(g, 0); g.textAlign = 'right'; g.font = '700 34px ' + FH; g.fillText(he, x + cw - 16, 39);
      C2.forEach((t, k) => { g.save(); g.translate(x + (k < 4 ? 90 + (k % 2) * 176 : cw / 2), 112 + (k >> 1) * 82); g.rotate((r() - 0.5) * 0.06); g.fillStyle = 'rgba(60,40,10,.2)'; g.fillRect(-79, -29, 164, 66); g.fillStyle = P[(k + i) % 4]; g.fillRect(-82, -33, 164, 66); g.fillStyle = '#2b2b33'; g.textAlign = 'center'; g.font = 'italic 500 25px ' + FS;
        const W = t.split(' '); let a = '', n = 0; while (n < W.length && g.measureText(a + W[n]).width < 140) a += W[n++] + ' '; const b = W.slice(n).join(' '); if (b) { g.fillText(a.trim(), 0, -13); g.fillText(b, 0, 15); } else g.fillText(a.trim(), 0, 1); g.restore(); });
    });
  }, { ss: 1.6 });
}
// Stein's sentence, set in a ring as she had it printed, round the flower itself
function texRoseRing() {
  return canvasTex(360, 460, (g, w, h) => {
    g.fillStyle = '#fbf5e8'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, 196); g.fillStyle = '#8c2f39'; g.font = '600 31px ' + FL; g.textAlign = 'center'; g.textBaseline = 'middle';
    const t = 'ROSE IS A ROSE IS A ROSE IS A ROSE · ', W = [...t].map(c => g.measureText(c).width + 2.2), sum = W.reduce((a, b) => a + b); let q = 0;
    [...t].forEach((c, i) => { g.save(); g.rotate((q + W[i] / 2) / sum * TAU); g.fillText(c, 0, -138); g.restore(); q += W[i]; }); g.restore();
    g.save(); g.translate(w / 2, 200); g.scale(3.1, 3.1); drawVignette(g, 'rose', 0, 0); g.restore();
    g.fillStyle = '#17357f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 46px ' + FH; g.fillText('וֶרֶד', w / 2, 386); g.font = 'italic 500 24px ' + FS; g.fillText('Look again.', w / 2, 428);
  }, { ss: 1.5 });
}
// the covers of books made in this room, side by side as they stand on one ledge (n = 0 or 1); clear between them
const PUBLISHED = [['The Day the Bus Was Late', 'What the Rain Knew', 'סָבְתָא אוֹפָה', 'Twelve Snails', 'How to Lose a Tooth', 'My Brother Hums'], ['A Door in the Fence', 'הַיָּם שֶׁלִּי', 'Left Sock', 'Zaydie Sings', 'The Quiet Dog', 'Nobody Laughed']];
function texPublished(n) {
  const V = [['board', 'rain', 'challah', 'rose', 'notes', 'dog'], ['rose', 'sea', 'rain', 'candles', 'dog', 'board']][n], K = [['#d9574a', '#25406e'], ['#cfe3f2', '#25406e'], ['#f2b33d', '#5a2a22'], ['#dcebc8', '#2a6a4a'], ['#f3d9c8', '#8c2f39'], ['#fbf5e6', '#17357f']];
  return canvasTex(1440, 105, (g, w, h) => {
    PUBLISHED[n].forEach((t, i) => { const x = i * 240 + 82, [bg, ink] = K[(i + n * 2) % 6]; g.fillStyle = i % 6 === 0 && !n ? '#f6cdbf' : bg === '#d9574a' ? '#f6cdbf' : bg; g.fillRect(x, 0, 76, h); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(isHe(t) ? x + 72 : x, 0, 4, h); g.save(); g.translate(x + 39, 72); g.scale(0.78, 0.78); drawVignette(g, V[i], 0, 0); g.restore();
      const he = isHe(t); g.fillStyle = ink; g.font = '600 ' + (he ? 16 : 14.5) + 'px ' + (he ? FH : FL); g.textAlign = 'center'; g.textBaseline = 'middle'; const Q = t.split(' '), L = ['']; Q.forEach(q => { const a = (L[L.length - 1] + ' ' + q).trim(); if (g.measureText(a).width > 64) L.push(q); else L[L.length - 1] = a; }); L.forEach((l, k) => g.fillText(l, x + 40, 11 + k * 14)); });
  }, { ss: 2 });
}
// four writers' pages on one table, seen from above; clear between them. Each page faces its own chair.
function texTablePages(n) {
  return canvasTex(500, 480, (g, w, h) => {
    const r = rng(500 + n);
    for (let i = 0; i < 4; i++) { const d = DRAFTS[(i * 3 + n) % 8]; g.save(); g.translate(w / 2 + (i % 2 ? 1 : -1) * 120, i > 1 ? 368 : 112); g.rotate((i > 1 ? 0 : PI) + (r() - 0.5) * 0.3);
      g.fillStyle = 'rgba(50,30,10,.18)'; g.fillRect(-41, -53, 86, 112); g.fillStyle = i === n % 4 ? '#fdf3c4' : '#fffdf6'; g.fillRect(-43, -56, 86, 112); g.fillStyle = 'rgba(70,120,190,.35)'; for (let q = -40; q < 52; q += 11) g.fillRect(-39, q, 78, 1);
      writeLines(g, d[(i + n) % 2], -36, -28, 72, 14, d[3][(i + n) % 2]); g.restore(); }
  }, { ss: 1.6 });
}
// the page in the typewriter
function texTyped() {
  return canvasTex(176, 208, (g, w, h) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2b30'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = '13px "Courier New",Courier,monospace';
    ['All you have to do', 'is write one true', 'sentence.', '', 'The rain came', 'sideways and my', 'left sock knew'].forEach((t, i) => g.fillText(t, 18, 34 + i * 23)); }, { ss: 1.6 });
}

// ---- the early childhood classroom ----
// a leaf with its veins, pointing up, centred on (x, y); k: 0 pointed, 1 round, 2 long, 3 oak
function drawLeaf(g, x, y, r, a, f, vein, k) {
  g.save(); g.translate(x, y); g.rotate(a); g.lineCap = g.lineJoin = 'round'; g.fillStyle = f; g.beginPath();
  const w = [0.62, 0.8, 0.36, 0.6][k || 0];
  if (k === 3) { g.moveTo(0, r); for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const q = s > 0 ? i : 3 - i, v = r * (0.62 - q * 0.42), b = w * r * [0.75, 1.1, 0.95, 0.5][q]; g.quadraticCurveTo(s * b * 1.25, v, s * (q === 3 ? 0 : b * 0.45), v - s * r * 0.21); } g.lineTo(0, r); }
  else { g.moveTo(0, r); g.bezierCurveTo(-w * r * 1.35, r * 0.45, -w * r, -r * 0.6, 0, -r); g.bezierCurveTo(w * r, -r * 0.6, w * r * 1.35, r * 0.45, 0, r); }
  g.fill(); g.strokeStyle = vein; g.lineWidth = r * 0.06; g.beginPath(); g.moveTo(0, r * 1.25); g.lineTo(0, -r * 0.8); g.stroke(); g.lineWidth = r * 0.035;
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const v = r * (0.6 - i * 0.34); g.beginPath(); g.moveTo(0, v); g.lineTo(s * w * r * [0.5, 0.62, 0.55, 0.36][i], v - r * 0.24); g.stroke(); }
  g.restore();
}
// the rug: a wreath of leaves round the seats, and a clearing for whatever is being looked at
function texRug() {
  return canvasTex(1024, 1024, (g, w) => {
    const c = w / 2, ring = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(c, c, r * c, 0, TAU); g.fill(); }, L = ['#f2b33d', '#7cc47f', '#ef8a5a', '#a9d5ee'];
    ring(1, '#23498a'); g.fillStyle = '#23498a'; g.fillRect(0, 0, w, w); ring(0.985, '#2f5fa8'); ring(0.835, '#f0d58c'); ring(0.82, '#4a80c8'); ring(0.375, '#2f5fa8'); ring(0.36, '#f0d58c');
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; drawLeaf(g, c + Math.cos(a) * c * 0.91, c + Math.sin(a) * c * 0.91, 31, a + PI + (i % 2 ? 0.35 : -0.35), L[i % 4], '#23498a', i % 4); }
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU - 0.26; drawLeaf(g, c + Math.cos(a) * c * 0.5, c + Math.sin(a) * c * 0.5, 24, a + HP, '#5f93d8', '#4a80c8', i % 3); }
    g.strokeStyle = '#d9b45c'; g.lineWidth = 3; for (const r of [0.33, 0.24]) { g.beginPath(); g.arc(c, c, r * c, 0, TAU); g.stroke(); }
  }, { ss: 1.5 });
}
// the morning's questions, on the big chalkboard
function texQuestions() {
  return canvasTex(680, 256, (g, w, h) => {
    const r = rng(77); g.fillStyle = '#21382f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.008 + r() * 0.014) + ')'; g.fillRect(r() * w - 60, r() * h, 120 + r() * 160, 8 + r() * 22); }
    g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#f4f1e6'; g.font = 'italic 500 62px ' + FS; g.fillText('What do you notice?', w / 2, 56);
    g.fillStyle = '#f7e27a'; g.font = 'italic 500 34px ' + FS; g.fillText('And now?', 150, 128); g.fillStyle = '#a9d5ee'; g.fillText('What does it make you wonder?', w / 2, 212);
    g.fillStyle = '#f2b8c6'; g.font = '600 42px ' + FH; g.direction = 'rtl'; g.fillText('מָה רוֹאִים?', 512, 128); g.direction = 'ltr';
    drawLeaf(g, 330, 132, 30, 0.5, 'rgba(140,200,130,.85)', '#21382f', 0);
  }, { ss: 1.75 });
}
// what the children saw in the leaf: a drawing and the words they gave the teacher to write under it
const SEEN = [['It has roads.', 0, '#4f9a4c'], ['It is a boat.', 1, '#d9782f'], ['עָלֶה', 2, '#7b9c3a'], ['One side is softer.', 3, '#b5533c'], ['It has a tail.', 0, '#2f8f6f'], ['A bug was here.', 1, '#8aa83a']];
function texSeen(i) {
  return canvasTex(140, 176, (g, w, h) => {
    const [t, k, f] = SEEN[i % 6], r = rng(610 + i); g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h);
    if (i % 6 === 1) { g.fillStyle = '#a9d5ee'; g.fillRect(0, 98, w, 44); g.strokeStyle = '#1f6fb5'; g.lineWidth = 3; g.beginPath(); for (let q = 0; q <= 14; q++) g.lineTo(q * 10, 98 + (q % 2) * 5); g.stroke(); g.strokeStyle = '#6b4226'; g.beginPath(); g.moveTo(70, 90); g.lineTo(70, 30); g.stroke(); g.fillStyle = '#d9412f'; g.beginPath(); g.moveTo(73, 32); g.lineTo(104, 66); g.lineTo(73, 74); g.fill(); drawLeaf(g, 70, 94, 40, HP, f, '#6b4226', 2); }
    else { drawLeaf(g, 70, 70, 50, (r() - 0.5) * 0.7, f, '#2c4a2a', k); g.strokeStyle = f; g.lineWidth = 1.6; for (let q = 0; q < 26; q++) { const a = r() * TAU, d = 40 + r() * 16; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(70 + Math.cos(a) * d * 0.7, 70 + Math.sin(a) * d); g.lineTo(76 + Math.cos(a) * d * 0.7, 64 + Math.sin(a) * d); g.stroke(); } g.globalAlpha = 1; if (i % 6 === 5) { g.fillStyle = '#fdf9ee'; for (const [a, b] of [[58, 60], [84, 78], [66, 92]]) { g.beginPath(); g.arc(a, b, 6, 0, TAU); g.fill(); } } }
    const he = isHe(t); g.fillStyle = '#2b2b33'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = (he ? '600 26px ' : 'italic 500 18px ') + (he ? FH : FS); g.fillText(t, w / 2, 157);
  }, { ss: 2 });
}
// the names over the hooks, each with its picture, for those who do not read yet
const HOOKS = [['Ari', 'sun'], ['Noa', 'fish'], ['Leo', 'star'], ['Maya', 'flower'], ['Ezra', 'tree'], ['Tali', 'drop'], ['Sam', 'key'], ['Shira', 'bird'], ['Ben', 'apple'], ['Lila', 'heart']];
function texHooks() {
  return canvasTex(2000, 60, (g, w, h) => {
    g.fillStyle = '#e3c493'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; g.textAlign = 'left';
    HOOKS.forEach(([t, k], i) => { const x = i * 200 + 22; g.fillStyle = '#fffaf0'; rrect(g, x, 6, 156, 48, 8); g.fill(); g.save(); g.translate(x + 30, 30); g.scale(1.15, 1.15); drawSmall(g, k, 0, 0); g.restore(); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#17357f'; g.font = '600 32px ' + FL; g.fillText(t, x + 62, 32); });
  }, { ss: 1.4 });
}
// a tree whose leaves are the children's hands
function texHandTree() {
  return canvasTex(720, 400, (g, w, h) => {
    const r = rng(88); g.fillStyle = '#eef4f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#a9c98a'; g.beginPath(); g.moveTo(0, 352); g.quadraticCurveTo(w / 2, 316, w, 352); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.strokeStyle = '#7a5134'; g.lineCap = 'round'; const br = (x, y, a, l, t) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.lineWidth = t; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (t > 6) for (const s of [-1, 1]) br(X, Y, a + s * (0.42 + r() * 0.2), l * 0.76, t * 0.62); }; br(w / 2, 345, -HP, 92, 34);
    const hand = (x, y, a, f, k) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.fillStyle = g.strokeStyle = f; g.beginPath(); g.ellipse(0, 0, 11, 12, 0, 0, TAU); g.fill(); g.lineWidth = 6; for (const [p, q, l] of [[-8, -8, -0.3], [-3, -11, -0.1], [3, -11, 0.1], [8, -8, 0.3]]) { g.beginPath(); g.moveTo(p, q); g.lineTo(p + Math.sin(l) * 15, q - Math.cos(l) * 15); g.stroke(); } g.beginPath(); g.moveTo(9, 3); g.lineTo(20, -4); g.stroke(); g.restore(); };
    const F = ['#4f9a4c', '#7cc47f', '#f2b33d', '#ef8a3c', '#d9574a', '#2f8f6f']; for (let i = 0; i < 46; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / 46); hand(w / 2 + Math.cos(a) * d * 268, 146 + Math.sin(a) * d * 112, (r() - 0.5) * 1.6, F[i % 6], 0.95 + r() * 0.3); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; g.font = '600 30px ' + FL; track(g, 3); g.fillText('OUR TREE', 150, 376); track(g, 0); g.font = '700 32px ' + FH; g.fillText('הָעֵץ שֶׁלָּנוּ', w - 150, 374);
  }, { ss: 1.6 });
}
// the board that says what kind of day it is
function texToday() {
  return canvasTex(560, 360, (g, w, h) => {
    g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#17357f'; g.fillRect(0, 0, w, 66); g.textBaseline = 'middle'; g.fillStyle = '#fbf8ef'; g.textAlign = 'left'; track(g, 4); g.font = '600 38px ' + FL; g.fillText('TODAY', 26, 35); track(g, 0); g.textAlign = 'right'; g.font = '700 38px ' + FH; g.fillText('הַיּוֹם', w - 26, 32);
    const D = [['א', '#d9574a'], ['ב', '#ef8a3c'], ['ג', '#f2b33d'], ['ד', '#56b36a'], ['ה', '#3d8fd1'], ['ו', '#7a6cc9'], ['שַׁבָּת', '#17357f']]; g.textAlign = 'center';
    D.forEach(([t, f], i) => { const x = w - 46 - i * 78; g.fillStyle = f; g.globalAlpha = i === 2 ? 1 : 0.32; rrect(g, x - 34, 82, 68, 62, 8); g.fill(); g.globalAlpha = 1; if (i === 2) { g.strokeStyle = '#17357f'; g.lineWidth = 5; g.stroke(); } g.fillStyle = i === 2 ? '#17357f' : '#4a4a55'; g.font = '700 ' + (i === 6 ? 24 : 38) + 'px ' + FH; g.fillText(t, x, 113); });
    const card = (x, k, a, b) => { g.fillStyle = '#e8f1f5'; rrect(g, x, 164, 250, 176, 10); g.fill(); g.save(); g.translate(x + 66, 252); g.scale(2.5, 2.5); if (k === 'leaf') drawLeaf(g, 0, -2, 19, 0.3, '#4f9a4c', '#2c6b35', 0); else drawSmall(g, k, 0, 0); g.restore(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; g.font = '700 36px ' + FH; g.fillText(a, x + 178, 226); g.font = 'italic 500 29px ' + FS; g.fillText(b, x + 178, 278); };
    card(20, 'sun', 'שֶׁמֶשׁ', 'sunny'); card(290, 'leaf', 'עָלֶה', 'a leaf');
  }, { ss: 1.6 });
}

// ---- the Salon, on a Friday ----
// the mural behind the table: everyone going out to the fields to meet Shabbat, as they did in Tzfat. The line is the
// refrain of Lekha Dodi; no holy name is written anywhere in the room.
function texWelcome() {
  return canvasTex(1480, 400, (g, w, h) => {
    const r = rng(613), poly = (P, f) => { g.fillStyle = f; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); }, dot = (x, y, q, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); };
    g.fillStyle = '#3b2f6b'; g.fillRect(0, 0, w, h);
    [[70, '#5a3d86'], [130, '#8f4a86'], [182, '#c95f78'], [226, '#e98562'], [262, '#f5b05a']].forEach(([y, f], i) => { g.fillStyle = f; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 20) g.lineTo(x, y + Math.sin(x / 150 + i * 1.7) * 9 - 26 * Math.exp(-Math.pow((x - w / 2) / 330, 2))); g.lineTo(w, h); g.fill(); });
    for (const [q, f] of [[122, 'rgba(255,214,130,.35)'], [96, 'rgba(255,222,140,.55)'], [70, '#ffe3a0']]) dot(w / 2, 300, q, f);
    for (const [x, y] of [[196, 46], [262, 84], [140, 96]]) poly(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU - HP, q = i % 2 ? 4 : 11; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), '#fff3cf');
    const hill = (y, a, l, p, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 10) g.lineTo(x, y + Math.sin(x / l + p) * a); g.lineTo(w, h); g.fill(); };
    hill(282, 26, 190, 0.6, '#8b5a8c');
    // the town on its hill
    for (let i = 0; i < 26; i++) { const row = i % 3, x = 1090 + (i * 41) % 330, y = 268 - row * 24 - 34 * Math.sin(clamp((x - 1070) / 370, 0, 1) * PI), bw = 28 + r() * 14, bh = 26 + r() * 12; g.fillStyle = ['#f3dcc0', '#e8c5a6', '#fbeed8', '#d9ad96'][i % 4]; g.fillRect(x, y, bw, bh + 40); if (i % 4 === 1) { g.fillStyle = '#3d6fa8'; g.beginPath(); g.arc(x + bw / 2, y + 1, bw * 0.4, PI, TAU); g.fill(); } g.fillStyle = i % 5 === 2 ? '#3d6fa8' : '#f8c35c'; g.fillRect(x + bw * 0.36, y + 11, 7, 10); }
    hill(316, 20, 210, 2.4, '#6f7f4f'); for (let i = 0; i < 9; i++) { const x = [60, 96, 330, 420, 452, 980, 1016, 1052, 1440][i], y = 316 + Math.sin(x / 210 + 2.4) * 20, q = 34 + (i % 3) * 12; g.fillStyle = '#33553f'; g.beginPath(); g.ellipse(x, y - q * 0.75, 9, q, 0, 0, TAU); g.fill(); }
    hill(350, 12, 260, 0.2, '#93a355');
    // the procession, in white, hand in hand, toward the light from both sides
    const SK = ['#8d5a3b', '#e8b98f', '#c98f6b', '#5d3a27', '#f0c9a4'], HR = ['#2b1d16', '#6b4226', '#d9a441', '#1d1714', '#a5552f'];
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = w / 2 + s * (150 + i * 58), y = 372 + Math.sin(i * 1.7) * 3, k = i % 3 === 1 ? 1.28 : 0.95, sk = SK[(i * 2 + (s > 0 ? 1 : 0)) % 5];
      g.strokeStyle = sk; g.lineWidth = 5; g.lineCap = 'round'; if (i < 6) { const kn = (i + 1) % 3 === 1 ? 1.28 : 0.95; g.beginPath(); g.moveTo(x + s * 8 * k, y - 34 * k); g.quadraticCurveTo(x + s * 29, y - 12, x + s * (58 - 8 * kn), y - 34 * kn); g.stroke(); }
      g.strokeStyle = '#4a3a34'; g.lineWidth = 5; for (const q of [-5, 5]) { g.beginPath(); g.moveTo(x + q * k, y - 10); g.lineTo(x + q * k - s * 2, y + 6); g.stroke(); }
      poly([[x - 8 * k, y - 40 * k], [x + 8 * k, y - 40 * k], [x + 15 * k, y - 6], [x - 15 * k, y - 6]], ['#fffaf0', '#f3ecff', '#fff1dc'][i % 3]); dot(x, y - 50 * k, 10.5 * k, sk); g.fillStyle = HR[(i + (s > 0 ? 2 : 0)) % 5]; g.beginPath(); g.arc(x, y - 52 * k, 11 * k, PI, TAU); g.fill();
      if (i % 2) { g.fillStyle = ['#2f6fb0', '#b23e38', '#1c7a4f'][i % 3]; g.beginPath(); g.arc(x, y - 58 * k, 7 * k, PI, TAU); g.fill(); } else { g.fillStyle = HR[(i + (s > 0 ? 2 : 0)) % 5]; g.fillRect(x - 11 * k, y - 52 * k, 4 * k, 14 * k); g.fillRect(x + 7 * k, y - 52 * k, 4 * k, 14 * k); } }
    for (let i = 0; i < 150; i++) { const x = r() * w, y = 392 + r() * 10, q = 12 + r() * 14; g.strokeStyle = i % 3 ? '#e3b84f' : '#c99434'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - q); g.stroke(); if (i % 9 === 0) dot(x + 6, y - q * 0.6, 4, '#d9412f'); }
    for (const [x, y, s] of [[498, 118, 1], [1010, 92, -1]]) { g.save(); g.translate(x, y); g.scale(s, 1); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(0, 0, 22, 8, 0.1, 0, TAU); g.fill(); dot(20, -5, 7, '#fffaf0'); poly([[-4, -2], [-22, -30], [10, -4]], '#fffaf0'); poly([[2, -2], [2, -34], [14, -3]], '#efe6dc'); poly([[-18, 0], [-36, -6], [-34, 8]], '#fffaf0'); poly([[26, -6], [34, -3], [26, -2]], '#f2a53d'); g.restore(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#fff6df'; g.font = '700 104px ' + FH; g.fillText('קַבָּלַת שַׁבָּת', w / 2, 74); g.font = '600 33px ' + FH; g.fillText('לְכָה דוֹדִי לִקְרַאת כַּלָּה, פְּנֵי שַׁבָּת נְקַבְּלָה', w / 2, 164); g.direction = 'ltr';
  }, { ss: 1.4 });
}
// the front of the tablecloth: folds, and a border stitched with pomegranates
function texCloth() {
  return canvasTex(1000, 300, (g, w, h) => {
    g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20; i++) { const x = 20 + i * 51, q = g.createLinearGradient(x - 16, 0, x + 16, 0); q.addColorStop(0, 'rgba(120,110,140,0)'); q.addColorStop(0.5, 'rgba(120,110,140,.13)'); q.addColorStop(1, 'rgba(120,110,140,0)'); g.fillStyle = q; g.fillRect(x - 16, 0, 32, h); }
    g.fillStyle = '#2f5fa8'; g.fillRect(0, 196, w, 5); g.fillRect(0, 276, w, 9); for (let i = 0; i < 13; i++) { const x = 40 + i * 76.7; g.save(); g.translate(x, 240); g.scale(1.5, 1.5); if (i % 2) drawLeaf(g, 0, 0, 14, 0.4, '#6a8f4f', '#fbf8f0', 2); else drawSmall(g, 'pom', 0, 0); g.restore(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#17357f'; g.font = '700 74px ' + FH; g.fillText('שַׁבָּת שָׁלוֹם', w / 2, 104); g.direction = 'ltr';
  }, { ss: 1.4 });
}
// the carpet under the table
function texSalonRug() {
  return canvasTex(928, 512, (g, w, h) => {
    const r = rng(29), B = (i, f) => { g.fillStyle = f; g.fillRect(i, i, w - 2 * i, h - 2 * i); }; B(0, '#6d2028'); B(10, '#d9a441'); B(16, '#8e2f33'); B(66, '#d9a441'); B(71, '#7a2530');
    const mo = (x, y, k, f) => { g.fillStyle = f; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.ellipse(x + Math.cos(a) * 12 * k, y + Math.sin(a) * 12 * k, 9 * k, 4.4 * k, a, 0, TAU); g.fill(); } g.fillStyle = '#f0d58c'; g.beginPath(); g.arc(x, y, 5 * k, 0, TAU); g.fill(); };
    for (let x = 41; x < w; x += 70.5) { mo(x, 41, 1, '#2f5fa8'); mo(x, h - 41, 1, '#2f5fa8'); } for (let y = 113; y < h - 60; y += 71.5) { mo(41, y, 1, '#2f5fa8'); mo(w - 41, y, 1, '#2f5fa8'); }
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) mo(134 + i * 110 + (j % 2) * 0, 128 + j * 86, 0.8, (i + j) % 2 ? '#c2574a' : '#b8862f');
    for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,230,200,.05)'; g.fillRect(r() * w, r() * h, 8, 1.5); }
  }, { ss: 1.3 });
}
// Friday's pictures, by many hands
function texFridayArt(i, w, h) {
  return canvasTex(w, h, (g) => {
    const r = rng(1800 + i), k = i % 11, pick2 = a => a[Math.floor(r() * a.length)], bg = pick2([['#fdf6e3', '#17357f'], ['#dcebf5', '#8c2f39'], ['#f9dcd4', '#25406e'], ['#26376b', '#f6e7b4'], ['#fbe3a6', '#7a3b2a'], ['#e3efd9', '#2c4a2a']]), C2 = pick2(['#d9412f', '#2f8f57', '#9b6cc9', '#1f6fb5', '#ef8a3c']);
    g.fillStyle = bg[0]; g.fillRect(0, 0, w, h); const z = Math.min(w, h) / 100; g.translate(w / 2, h / 2); g.scale(z, z); g.rotate((r() - 0.5) * 0.08); g.lineCap = g.lineJoin = 'round';
    const dot = (x, y, q, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }, line = (P, f, t) => { g.strokeStyle = f; g.lineWidth = t; g.beginPath(); P.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }, poly = (P, f) => { g.fillStyle = f; g.beginPath(); P.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); };
    if (k === 0) { for (const s of [-1, 1]) { g.fillStyle = C2; g.fillRect(s * 18 - 6, -8, 12, 34); g.fillStyle = '#c9952c'; g.fillRect(s * 18 - 12, 26, 24, 7); for (let q = 0; q < 7; q++) { const a = -HP + (q - 3) * 0.45; line([[s * 18 + Math.cos(a) * 14, -20 + Math.sin(a) * 14], [s * 18 + Math.cos(a) * 20, -20 + Math.sin(a) * 20]], '#f2a53d', 2.5); } g.fillStyle = '#f2a53d'; g.beginPath(); g.ellipse(s * 18, -19, 5, 10, 0, 0, TAU); g.fill(); } }
    else if (k === 1) { g.scale(1.15, 1.15); drawVignette(g, 'challah', 0, 0); }
    else if (k === 2) { poly([[-20, -28], [20, -28], [13, 2], [-13, 2]], '#b9c0c8'); line([[0, 2], [0, 24]], '#b9c0c8', 6); line([[-15, 27], [15, 27]], '#b9c0c8', 6); g.fillStyle = '#7a2350'; g.beginPath(); g.ellipse(0, -28, 20, 5, 0, 0, TAU); g.fill(); for (const x of [-9, 0, 9]) dot(x, -13, 3, C2); }
    else if (k === 3) { g.fillStyle = bg[1]; g.beginPath(); g.ellipse(0, 4, 26, 13, -0.15, 0, TAU); g.fill(); dot(24, -8, 9, bg[1]); poly([[-6, 2], [-20, -32], [14, -4]], C2); poly([[-20, 6], [-42, -2], [-38, 16]], bg[1]); poly([[32, -9], [41, -6], [32, -4]], '#f2a53d'); dot(26, -10, 1.8, bg[0]); line([[40, -5], [47, 6]], '#2f8f57', 2); dot(46, 2, 3, '#2f8f57'); }
    else if (k === 4) { ['#5a3d86', '#c95f78', '#ef8a5a', '#f6c15a'].forEach((f, j) => { g.fillStyle = f; g.fillRect(-90, -60 + j * 22, 180, 80); }); dot(0, 14, 20, '#ffe3a0'); poly([[-90, 60], [-90, 22], [-30, 10], [30, 28], [90, 12], [90, 60]], '#3f5a45'); for (const x of [-38, -24, 26, 40]) { g.fillStyle = '#fbeed8'; g.fillRect(x - 6, 6, 12, 14); } }
    else if (k === 5) { for (const a of [0, PI]) { g.strokeStyle = a ? C2 : bg[1]; g.lineWidth = 6; g.beginPath(); for (let j = 0; j < 4; j++) { const q = a + j * TAU / 3 - HP; g.lineTo(Math.cos(q) * 34, Math.sin(q) * 34); } g.stroke(); } }
    else if (k === 6) { g.fillStyle = '#8a5a34'; g.fillRect(-42, 10, 84, 7); for (const x of [-32, 0, 32]) { dot(x, -14, 8, pick2(['#8d5a3b', '#e8b98f', '#c98f6b', '#5d3a27'])); poly([[x - 9, 10], [x - 6, -6], [x + 6, -6], [x + 9, 10]], pick2(['#d9574a', '#3d8fd1', '#2f8f57', '#9b6cc9'])); line([[x - 3, -11], [x, -9.5], [x + 3, -11]], '#7a2a22', 1.5); } for (const x of [-16, 16]) { line([[x, 9], [x, 0]], '#fffaf0', 3.5); dot(x, -4, 2.4, '#f2a53d'); } line([[-36, 18], [-36, 38]], '#8a5a34', 5); line([[36, 18], [36, 38]], '#8a5a34', 5); }
    else if (k === 7) { poly([[-12, 6], [12, 6], [9, 36], [-9, 36]], '#3d8fd1'); for (let j = 0; j < 6; j++) { const a = -HP + (j - 2.5) * 0.36, l = 28 + (j % 2) * 12, x = Math.cos(a) * l, y = 6 + Math.sin(a) * l; line([[0, 8], [x, y]], '#2f8f57', 2.5); for (let q = 0; q < 5; q++) dot(x + Math.cos(q * 1.257) * 5, y + Math.sin(q * 1.257) * 5, 4, ['#d9574a', '#f2b33d', '#9b6cc9'][j % 3]); dot(x, y, 3, '#fff3cf'); } }
    else if (k === 8) { for (let j = 0; j < 10; j++) { const row = j < 4 ? 0 : j < 7 ? 1 : j < 9 ? 2 : 3, col = j - [0, 4, 7, 9][row]; dot((col - (3 - row) / 2) * 15, -12 + row * 13, 8.4, j % 3 ? '#6f3f93' : '#8a58b0'); } line([[0, -20], [2, -34]], '#6b4226', 4); drawLeaf(g, 17, -29, 12, 1.2, '#4f9a4c', '#2c6b35', 1); }
    else if (k === 9) { g.fillStyle = bg[1]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.font = '700 46px ' + FH; g.fillText('שַׁבָּת', 0, -8); g.direction = 'ltr'; ['#d9574a', '#f2b33d', '#2f8f57', '#3d8fd1', '#9b6cc9'].forEach((f, j) => dot(-32 + j * 16, 30, 5, f)); }
    else { g.fillStyle = C2; g.fillRect(-13, -4, 26, 32); g.fillStyle = '#7a3b2a'; g.beginPath(); g.moveTo(-20, -4); g.lineTo(0, -26); g.lineTo(20, -4); g.fill(); g.fillStyle = '#ffe3a0'; g.fillRect(-7, 3, 14, 12); for (const x of [-3, 3]) line([[x, 14], [x, 9]], '#8c5a2f', 1.8); poly(Array.from({ length: 10 }, (_, j) => { const a = j / 10 * TAU - HP, q = j % 2 ? 3 : 8; return [34 + Math.cos(a) * q, -30 + Math.sin(a) * q]; }), '#f2b33d'); }
  }, { ss: 1.6 });
}
// the board that says who is hosting, and what they have brought: the three things the stop's card names
function texHosts() {
  return canvasTex(360, 440, (g, w, h) => {
    g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#17357f'; g.fillRect(0, 0, w, 122); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fbf8ef'; track(g, 2); g.font = '600 32px ' + FL; g.fillText('THIS WEEK’S HOSTS', w / 2, 29); track(g, 0); g.direction = 'rtl'; g.font = '700 29px ' + FH; g.fillText('הַכִּתָּה הַמְאָרַחַת', w / 2, 67); g.direction = 'ltr'; g.fillStyle = '#f7e27a'; g.font = 'italic 500 25px ' + FS; g.fillText('Second grade', w / 2, 103);
    [['From the atelier', 'clay birds that nearly fly', 'bird'], ['One true sentence', 'read aloud, by seven of us', 'book'], ['Green Light update', 'our garden has worms!', 'light']].forEach(([a, b, k], i) => { const y = 180 + i * 98; g.fillStyle = ['#e8f1f5', '#fdf3c4', '#dff0d8'][i]; rrect(g, 16, y - 42, w - 32, 86, 8); g.fill(); g.save(); g.translate(56, y); g.scale(1.6, 1.6); drawSmall(g, k, 0, 0); g.restore(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; g.font = '600 27px ' + FL; g.fillText(a, 100, y - 15); g.fillStyle = '#3a3a44'; g.font = 'italic 500 20px ' + FS; g.fillText(b, 100, y + 17); });
  }, { ss: 1.6 });
}
// the piano's keys seen from above, bass to the left, and the song on its stand
function texKeys() {
  return canvasTex(832, 90, (g, w, h) => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h); g.fillStyle = '#a9a59b'; for (let i = 1; i < 52; i++) g.fillRect(i * 16 - 0.8, 0, 1.6, h); g.fillStyle = '#1b1a1c'; for (let i = 0; i < 51; i++) if (![1, 4].includes(i % 7)) g.fillRect(i * 16 + 11, 0, 10, 56); }, { ss: 1.6 });
}
function texSong() {
  return canvasTex(300, 200, (g, w, h) => {
    const r = rng(8); g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(80,60,30,.25)'; g.fillRect(w / 2 - 1, 0, 2, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; g.direction = 'rtl'; g.font = '700 22px ' + FH; g.fillText('לְכָה דוֹדִי', 75, 20); g.direction = 'ltr';
    for (const ox of [12, 162]) for (let s = 0; s < 4; s++) { const y = 42 + s * 40; g.fillStyle = '#55555e'; for (let q = 0; q < 5; q++) g.fillRect(ox, y + q * 5, 126, 0.9); for (let k = 0; k < 8; k++) { const x = ox + 14 + k * 14.5, v = y + 2 + Math.floor(r() * 7) * 2.5; g.fillStyle = '#23232b'; g.beginPath(); g.ellipse(x, v, 3.2, 2.3, -0.3, 0, TAU); g.fill(); g.fillRect(x + 2.4, v - 13, 1, 13); } }
  }, { ss: 1.8 });
}

// ---- the entrance gallery ----
// Stein's wall: eight invented pictures in the manners that hung on hers. None copies a real painting.
function texModern(i, w, h) {
  return canvasTex(w, h, g => {
    const S2 = Math.min(w, h) / 100, r = rng(270 + i); g.lineCap = g.lineJoin = 'round';
    const poly = (P, f) => { g.fillStyle = f; g.beginPath(); P.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); }, line = (P, f, t) => { g.strokeStyle = f; g.lineWidth = t; g.beginPath(); P.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }, oval = (x, y, a, b, f, t) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, t || 0, 0, TAU); g.fill(); };
    const bg = f => { g.fillStyle = f; g.fillRect(0, 0, w, h); }, mid = () => { g.translate(w / 2, h / 2); g.scale(S2, S2); };
    if (i === 0) { bg('#8a7a5c'); mid(); poly([[-60, -80], [0, -80], [-14, 80], [-60, 80]], '#9c8a66'); poly([[10, -80], [60, -80], [60, 20]], '#6f6248'); // a sitter, in facets
      poly([[-38, 64], [-30, 4], [-6, -8], [16, -6], [38, 14], [44, 64]], '#3a2f2a'); poly([[-6, -8], [16, -6], [6, 34]], '#e0d3b8'); poly([[-16, -48], [2, -56], [2, -4], [-12, -14]], '#d9a982'); poly([[2, -56], [20, -46], [16, -16], [2, -4]], '#b97f5c'); poly([[-18, -42], [-10, -60], [8, -64], [22, -52], [20, -38], [4, -50]], '#2b1f1a'); line([[-9, -34], [-3, -35]], '#2b1f1a', 2.4); line([[7, -35], [14, -33]], '#2b1f1a', 2.4); line([[2, -34], [5, -23], [0, -21]], '#7a4a34', 1.8); line([[-4, -14], [8, -14]], '#7d2f2a', 2.2); poly([[-30, 40], [-4, 34], [16, 44], [-2, 54]], '#d9a982'); }
    else if (i === 1) { bg('#d8c39a'); mid(); poly([[-90, 24], [90, 14], [90, 90], [-90, 90]], '#7a5134'); poly([[-60, -60], [-20, -66], [-14, 30], [-56, 34]], '#a9b7a0'); // guitar, bottle, newspaper
      oval(6, 24, 27, 23, '#c7853c'); oval(16, -10, 19, 17, '#d99a4c'); oval(10, 8, 8.5, 8.5, '#3a2417'); line([[20, -22], [36, -66]], '#5a3a24', 6); for (const k of [-2, 0, 2]) line([[2 + k, 34], [34 + k, -62]], '#f0e2c0', 0.8); poly([[-46, 36], [-46, -14], [-41, -24], [-41, -42], [-33, -42], [-33, -24], [-28, -14], [-28, 36]], '#2f5a48'); poly([[-46, 0], [-28, 0], [-28, 18], [-46, 18]], '#e9dfc4'); poly([[-20, 44], [30, 40], [36, 60], [-16, 64]], '#efe6cf'); for (let k = 0; k < 3; k++) line([[-10, 49 + k * 4], [26, 46 + k * 4]], '#6a6252', 1.2); }
    else if (i === 2) { bg('#4b6a86'); mid(); poly([[-90, 14], [90, 8], [90, 80], [-90, 80]], '#a86a3a'); poly([[-50, 10], [40, 4], [58, 44], [-34, 52]], '#f1e8d6'); oval(0, 22, 40, 11, '#dfe6ea'); for (const [x, y, f] of [[-20, 10, '#c9412f'], [0, 6, '#d9882f'], [20, 9, '#7f9a3a'], [-9, -7, '#d9a22f'], [11, -8, '#b8322a']]) { oval(x, y, 11.5, 11, f); oval(x - 3, y - 4, 3.6, 2.8, 'rgba(255,240,200,.5)'); line([[x, y - 10], [x + 2, y - 14]], '#3a2417', 1.6); } oval(48, 32, 11, 10.5, '#c9412f'); }
    else if (i === 3) { bg('#1f4f8f'); mid(); poly([[-90, 26], [90, 34], [90, 90], [-90, 90]], '#2f7a4d'); for (let k = 0; k < 4; k++) { const a = -0.5 + k * 0.33, x = -51 + k * 34, y = 4 + (k % 2) * 8, f = '#e2683f'; g.save(); g.translate(x, y); g.rotate(a * 0.35); oval(0, -26, 6, 7, f); line([[0, -18], [2, 6]], f, 9); line([[2, 6], [-9, 22], [-6, 36]], f, 6); line([[2, 6], [13, 20], [20, 33]], f, 6); line([[0, -14], [-17, -6 - (k % 2) * 6]], f, 5); line([[0, -14], [17, -10 + (k % 2) * 6]], f, 5); g.restore(); } }
    else if (i === 4) { bg('#c23f4b'); mid(); poly([[-30, -44], [32, -44], [32, 26], [-30, 26]], '#8ccbe0'); poly([[-30, 2], [32, 2], [32, 26], [-30, 26]], '#2f74a8'); poly([[-10, 8], [-10, -16], [8, 8]], '#fbf6e6'); poly([[-16, 10], [12, 10], [7, 17], [-11, 17]], '#d99a2b'); oval(20, -32, 6, 6, '#f6d35c'); for (const x of [-30, 1, 32]) line([[x, -44], [x, 26]], '#f1e4cb', 4); line([[-30, -44], [32, -44]], '#f1e4cb', 4); line([[-34, 27], [36, 27]], '#f1e4cb', 5); poly([[-60, -60], [-32, -60], [-38, 60], [-60, 60]], '#2a7f73'); poly([[60, -60], [34, -60], [40, 60], [60, 60]], '#2a7f73'); for (let k = 0; k < 6; k++) { oval(-49, -44 + k * 18, 3, 3, '#f2c14e'); oval(50, -44 + k * 18, 3, 3, '#f2c14e'); } }
    else if (i === 5) { bg('#e9d6bd'); mid(); g.save(); g.beginPath(); g.moveTo(-26, 60); g.lineTo(-20, -8); g.lineTo(20, -8); g.lineTo(26, 60); g.clip(); const F = ['#c9563f', '#2f6f8f', '#e0b04a', '#f4ead6']; for (let a = -4; a < 5; a++) for (let b = -2; b < 8; b++) poly([[a * 13, b * 11 - 11], [a * 13 + 6.5, b * 11], [a * 13, b * 11 + 11], [a * 13 - 6.5, b * 11]], F[(a + b * 2 + 24) % 4]); g.restore(); oval(0, -26, 12, 15, '#e3b08a'); poly([[-19, -36], [0, -54], [19, -36], [9, -33], [-9, -33]], '#23232b'); poly([[-15, -10], [-8, -4], [0, -11], [8, -4], [15, -10], [9, -14], [-9, -14]], '#fbf6e6'); line([[-6, -28], [-3, -28]], '#23232b', 2); line([[3, -28], [6, -28]], '#23232b', 2); line([[-3, -18], [3, -18]], '#9c3a34', 1.8); }
    else if (i === 6) { bg('#e8b98a'); mid(); oval(26, -26, 10, 10, '#f3e2a8'); for (let k = 0; k < 11; k++) { const x = -80 + k * 15, y = -6 + ((k * 7) % 5) * 5; poly([[x, 80], [x, y], [x + 14, y - 3], [x + 14, 80]], ['#d8c8ae', '#b9a68a', '#8fa3ad', '#c98f6b'][k % 4]); poly([[x - 1, y], [x + 3, y - 11], [x + 11, y - 13], [x + 15, y - 3]], k % 2 ? '#5b6f80' : '#7a5a4c'); if (k % 3 === 0) poly([[x + 5, y - 9], [x + 5, y - 19], [x + 9, y - 19], [x + 9, y - 9]], '#a5553a'); for (let q = 0; q < 4; q++) poly([[x + 4, y + 8 + q * 13], [x + 9, y + 7 + q * 13], [x + 9, y + 14 + q * 13], [x + 4, y + 15 + q * 13]], '#4a5663'); } }
    else { bg('#23395d'); mid(); poly([[-90, 30], [90, 22], [90, 90], [-90, 90]], '#d99a2b'); poly([[-10, 6], [12, 6], [17, 42], [-15, 42]], '#e9dfc4'); poly([[2, 6], [12, 6], [17, 42], [4, 42]], '#bfae8a'); for (const [x, y, q] of [[-18, -18, 12], [16, -24, 14], [0, -6, 9]]) { line([[1, 10], [x, y]], '#3f7d46', 2.6); oval(x, y, q, q, '#c2334a'); oval(x + 1, y - 1, q * 0.66, q * 0.6, '#e2687a'); oval(x, y, q * 0.3, q * 0.3, '#8f1d33'); } oval(22, 2, 10, 4, '#3f7d46', -0.5); oval(-22, 2, 9, 4, '#4f9a4c', 0.5); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }, { static: true, ss: 2 });
}
// a museum label: who, when, and the one thing they taught
function texLabel(name, years, line, he) {
  return canvasTex(340, 220, (g, w, h) => { g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#17357f'; g.fillRect(0, 0, 9, h); g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '600 31px ' + FL; g.fillText(name, 28, 38); g.fillStyle = '#7a705c'; g.font = '500 21px ' + FS; g.fillText(years, 28, 72); writeLines(g, line, 28, 122, 292, 29, null, '#23232b', 200); }, { ss: 1.6 });
}
// the carpet from the front door: a border of roses, and the welcome that is said to more than one guest
function texRunner() {
  return canvasTex(300, 1260, (g, w, h) => {
    const B = (i, f) => { g.fillStyle = f; g.fillRect(i, i, w - 2 * i, h - 2 * i); }; B(0, '#6d2028'); B(9, '#d9a441'); B(13, '#8e2f33'); B(48, '#d9a441'); B(51, '#a83c3d');
    const rose = (x, y, k) => { for (const a of [0.6, 2.5]) drawLeaf(g, x + Math.cos(a) * 11 * k, y + Math.sin(a) * 11 * k, 7 * k, a + HP, '#5f8f5a', '#3f6f45', 1); g.fillStyle = '#e8a0a0'; g.beginPath(); g.arc(x, y, 8.5 * k, 0, TAU); g.fill(); g.fillStyle = '#d0605f'; g.beginPath(); g.arc(x, y, 5.6 * k, 0, TAU); g.fill(); g.fillStyle = '#f3d9b8'; g.beginPath(); g.arc(x, y, 2.4 * k, 0, TAU); g.fill(); };
    for (let y = 31; y < h; y += 59.9) { rose(31, y, 1); rose(w - 31, y, 1); } for (const x of [91, 150, 209]) { rose(x, 31, 1); rose(x, h - 31, 1); }
    for (let k = 0; k < 7; k++) { const y = 150 + k * 128; g.fillStyle = '#973438'; g.beginPath(); g.moveTo(150, y - 52); g.lineTo(216, y); g.lineTo(150, y + 52); g.lineTo(84, y); g.fill(); g.strokeStyle = '#d9a441'; g.lineWidth = 2; g.stroke(); rose(150, y, 1.7); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f6e3b8'; g.direction = 'rtl'; g.font = '700 31px ' + FH; g.fillText('בְּרוּכִים הַבָּאִים', w / 2, h - 144); g.direction = 'ltr'; track(g, 7); g.font = '600 25px ' + FL; g.fillText('WELCOME', w / 2, h - 98); track(g, 0);
  }, { ss: 1.5 });
}
// one ending, forty-seven times
function texEndings() {
  return canvasTex(880, 480, (g, w, h) => {
    const r = rng(47); g.fillStyle = '#c8a678'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1100; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,80,40,.16)' : 'rgba(255,235,200,.14)'; g.fillRect(r() * w, r() * h, 3, 3); }
    g.fillStyle = '#17357f'; g.fillRect(0, 0, w, 62); g.fillStyle = '#fbf8ef'; g.textAlign = 'center'; g.textBaseline = 'middle'; track(g, 3); g.font = '600 32px ' + FL; g.fillText('ONE ENDING, FORTY-SEVEN TIMES', w / 2, 33); track(g, 0);
    for (let i = 0; i < 47; i++) { const x = 44 + (i % 12) * 72, y = 116 + Math.floor(i / 12) * 100, last = i === 46; g.save(); g.translate(x, y); g.rotate(last ? 0 : (r() - 0.5) * 0.14); g.fillStyle = 'rgba(60,40,10,.25)'; g.fillRect(-26, -38, 57, 82); g.fillStyle = last ? '#fffdf6' : ['#f7f2e4', '#f3ecd8', '#faf6ea'][i % 3]; g.fillRect(-28, -41, 57, 82); const n = last ? 6 : 3 + Math.floor(r() * 6); for (let k = 0; k < n; k++) { const l = 26 + r() * 18; g.fillStyle = '#55555e'; g.fillRect(-22, -27 + k * 9, l, 2.4); if (!last && r() < 0.42) { g.strokeStyle = '#c23a33'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-24, -24 + k * 9); g.lineTo(-22 + l, -28 + k * 9); g.stroke(); } } if (!last && i % 5 === 1) { g.strokeStyle = '#c23a33'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-24, -34); g.lineTo(25, 34); g.stroke(); } g.fillStyle = last ? '#1c7a4f' : '#c2452f'; g.beginPath(); g.arc(0, -36, last ? 4.5 : 3, 0, TAU); g.fill(); g.restore(); }
  }, { ss: 1.7 });
}
// the green light at the end of the dock, from across the bay
function texBay() {
  return canvasTex(330, 220, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#141b3f'); gr.addColorStop(0.55, '#2c4a7c'); gr.addColorStop(0.56, '#1b2f5c'); gr.addColorStop(1, '#0d1734'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(22); g.fillStyle = '#fff6d8'; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * 96, 1.6, 1.6);
    g.fillStyle = '#101936'; g.beginPath(); g.moveTo(0, 122); g.lineTo(0, 112); for (let x = 0; x <= w; x += 15) g.lineTo(x, 112 - Math.abs(Math.sin(x * 0.05)) * 10); g.lineTo(w, 122); g.fill(); g.fillStyle = '#f2c86a'; for (const x of [60, 66, 74, 262, 270]) g.fillRect(x, 108, 3, 4);
    const q = g.createRadialGradient(188, 110, 1, 188, 110, 46); q.addColorStop(0, 'rgba(130,255,190,.95)'); q.addColorStop(0.2, 'rgba(70,230,150,.5)'); q.addColorStop(1, 'rgba(70,230,150,0)'); g.fillStyle = q; g.fillRect(140, 62, 96, 96); g.fillStyle = '#d8ffe9'; g.beginPath(); g.arc(188, 110, 3.6, 0, TAU); g.fill();
    for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(110,245,180,' + (0.5 - k * 0.045) + ')'; const l = 5 + k * 3 + r() * 6; g.fillRect(188 - l / 2 + (r() - 0.5) * 5, 128 + k * 9, l, 2.4); }
    g.fillStyle = '#070d20'; g.fillRect(26, 146, 5, 60); g.fillRect(58, 146, 5, 60); g.fillRect(0, 142, 92, 6); g.beginPath(); g.arc(72, 100, 6, 0, TAU); g.fill(); g.fillRect(66, 106, 12, 22); g.fillRect(67, 126, 4, 17); g.fillRect(73, 126, 4, 17); g.strokeStyle = '#070d20'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(76, 110); g.lineTo(98, 106); g.stroke();
  }, { ss: 2 });
}
// Beach's shop: a door, a window full of books, and the hanging sign
function texShop() {
  return canvasTex(420, 330, (g, w, h) => {
    const r = rng(1919); g.fillStyle = '#d9cbb0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,100,70,.25)'; g.lineWidth = 1.5; for (let y = 20; y < 70; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = '#b9ad97'; g.fillRect(0, 296, w, 34); g.fillStyle = '#25406e'; g.fillRect(24, 62, 372, 236);
    g.fillStyle = '#f3ead2'; g.fillRect(34, 70, 352, 36); g.fillStyle = '#25406e'; g.textAlign = 'center'; g.textBaseline = 'middle'; track(g, 2); g.font = '600 27px ' + FL; g.fillText('SHAKESPEARE AND COMPANY', w / 2, 89); track(g, 0);
    g.fillStyle = '#f8dc9a'; g.fillRect(40, 118, 212, 142); for (let q = 0; q < 3; q++) { let x = 46; while (x < 238) { const bw = 7 + r() * 9, bh = 24 + r() * 12; g.fillStyle = ['#8c2f39', '#25406e', '#2f6f4f', '#d99a2b', '#7a5134', '#fbf6e6', '#3d6fa8'][Math.floor(r() * 7)]; g.fillRect(x, 160 + q * 47 - bh, bw, bh); x += bw + 1.5; } g.fillStyle = '#7a5134'; g.fillRect(40, 160 + q * 47, 212, 5); } g.fillStyle = '#25406e'; g.fillRect(143, 118, 5, 142);
    g.fillStyle = '#1b3058'; g.fillRect(270, 118, 112, 180); g.fillStyle = '#f8dc9a'; g.fillRect(282, 130, 88, 92); g.fillStyle = '#1b3058'; g.fillRect(324, 130, 4, 92); g.fillStyle = '#c9952c'; g.beginPath(); g.arc(280, 236, 4, 0, TAU); g.fill(); g.save(); g.translate(326, 176); g.rotate(-0.05); g.fillStyle = '#fffdf6'; g.fillRect(-32, -13, 64, 26); g.fillStyle = '#b23e38'; g.font = '600 21px ' + FL; g.fillText('OPEN', 0, 1); g.restore();
    for (const [x, f] of [[56, '#8c2f39'], [90, '#2f6f4f']]) { g.fillStyle = '#7a5134'; g.fillRect(x - 16, 274, 30, 22); for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? f : '#fbf6e6'; g.fillRect(x - 13 + k * 6.5, 264, 5, 12); } }
  }, { ss: 1.9 });
}
// where the four could be found: a sketch, not a survey
function texParis() {
  return canvasTex(500, 440, (g, w, h) => {
    g.fillStyle = '#f3ead2'; g.fillRect(0, 0, w, h); g.fillStyle = '#17357f'; g.fillRect(0, 0, w, 54); g.fillStyle = '#fbf8ef'; g.textAlign = 'center'; g.textBaseline = 'middle'; track(g, 4); g.font = '600 29px ' + FL; g.fillText('FOUR ADDRESSES IN PARIS', w / 2, 29); track(g, 0);
    g.save(); g.beginPath(); g.rect(0, 54, w, h); g.clip(); g.strokeStyle = '#e2d4b2'; g.lineWidth = 5; for (const P of [[[0, 130], [200, 90], [500, 150]], [[72, 54], [150, 230], [120, 440]], [[330, 54], [300, 240], [330, 440]], [[0, 330], [240, 300], [500, 350]], [[200, 440], [260, 260], [430, 60]], [[420, 440], [390, 250], [500, 210]]]) { g.beginPath(); g.moveTo(...P[0]); g.quadraticCurveTo(...P[1], ...P[2]); g.stroke(); }
    g.strokeStyle = '#8fbfda'; g.lineWidth = 24; g.beginPath(); g.moveTo(-10, 300); g.bezierCurveTo(60, 120, 170, 170, 260, 196); g.bezierCurveTo(340, 220, 400, 230, 510, 330); g.stroke(); g.fillStyle = '#f3ead2'; g.beginPath(); g.ellipse(338, 220, 22, 6, 0.28, 0, TAU); g.fill();
    g.fillStyle = '#b7cf9a'; rrect(g, 236, 296, 62, 56, 8); g.fill(); g.fillStyle = '#5c7a45'; g.font = 'italic 500 13px ' + FS; g.fillText('Luxembourg', 267, 324); g.fillStyle = '#4d86a8'; g.save(); g.translate(150, 172); g.rotate(0.12); g.font = 'italic 500 17px ' + FS; g.fillText('la Seine', 0, 0); g.restore();
    [[92, 104, '#1c7a4f', 'Fitzgerald', '14 rue de Tilsitt', 1], [212, 318, '#b23e38', 'Stein', '27 rue de Fleurus', -1], [306, 276, '#25406e', 'Beach', '12 rue de l’Odéon', 1], [256, 384, '#a9741a', 'Hemingway', '113 rue N.-D.-des-Champs', 1]].forEach(([x, y, f, n, a, s]) => { g.fillStyle = f; g.beginPath(); g.arc(x, y - 13, 9.5, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 8.4, y - 9); g.lineTo(x, y + 4); g.lineTo(x + 8.4, y - 9); g.fill(); g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(x, y - 13, 3.6, 0, TAU); g.fill(); g.textAlign = s > 0 ? 'left' : 'right'; g.font = '600 21px ' + FL; g.fillStyle = f; g.fillText(n, x + s * 16, y - 18); g.fillStyle = '#3a342a'; g.font = '500 16px ' + FS; g.fillText(a, x + s * 16, y + 1); });
    g.restore();
  }, { ss: 1.8 });
}
// the pomegranate and the saying about Rabbi Meir (Hagigah 15b)
function texPeel() {
  return canvasTex(440, 440, (g, w, h) => {
    g.fillStyle = '#fbf5e8'; g.fillRect(0, 0, w, h); const oval = (x, y, a, b, f, t) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, t || 0, 0, TAU); g.fill(); };
    const crown = (x, y, k, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x - 13 * k, y + 8 * k); [[-20, -20], [-8, -8], [0, -24], [8, -8], [20, -20], [13, 8]].forEach(p => g.lineTo(x + p[0] * k, y + p[1] * k)); g.fill(); };
    crown(140, 62, 1, '#8e1e27'); oval(140, 134, 74, 70, '#b5284a'); oval(116, 108, 18, 24, 'rgba(255,220,220,.35)', 0.5); crown(296, 74, 0.95, '#8e1e27'); oval(296, 142, 70, 66, '#a3223f'); oval(296, 142, 61, 57, '#f6dfb4'); for (let c = 0; c < 6; c++) { const a = c / 6 * TAU + 0.3; for (let k = 0; k < 7; k++) { const d = 18 + (k % 3) * 13, b = a + ((k * 5) % 7 - 3) * 0.1; oval(296 + Math.cos(b) * d, 142 + Math.sin(b) * d * 0.93, 6.2, 5, k % 2 ? '#c2334a' : '#d9485a', b); } }
    for (const [x, y] of [[214, 214], [232, 222], [198, 226]]) oval(x, y, 7, 5.4, '#c2334a', x);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; g.direction = 'rtl'; g.font = '700 32px ' + FH; g.fillText('רַבִּי מֵאִיר רִמּוֹן מָצָא,', w / 2, 264); g.fillText('תּוֹכוֹ אָכַל, קְלִפָּתוֹ זָרַק', w / 2, 306); g.direction = 'ltr'; g.fillStyle = '#3a342a'; g.font = 'italic 500 21px ' + FS; g.fillText('Rabbi Meir found a pomegranate.', w / 2, 352); g.fillText('He ate the fruit and threw away the peel.', w / 2, 378); g.fillStyle = '#7a705c'; g.font = '500 16px ' + FS; g.fillText('Talmud, Hagigah 15b', w / 2, 412);
  }, { ss: 1.8 });
}

// ---- the courtyard ----
// a child, simply: hair, face, coat, and arms where they are wanted
function kid(g, x, y, k, coat, skin, hair, arms) {
  g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; g.strokeStyle = '#3a3d47'; g.lineWidth = 5; for (const q of [-5, 5]) { g.beginPath(); g.moveTo(q, -20); g.lineTo(q, -1); g.stroke(); }
  g.fillStyle = coat; g.beginPath(); g.moveTo(-9, -46); g.lineTo(9, -46); g.lineTo(14, -14); g.lineTo(-14, -14); g.fill(); g.strokeStyle = coat; g.lineWidth = 6; (arms || [[-19, -26], [19, -26]]).forEach((a, i) => { g.beginPath(); g.moveTo(i ? 8 : -8, -42); g.lineTo(a[0], a[1]); g.stroke(); });
  g.fillStyle = hair; g.beginPath(); g.arc(0, -61, 14, 0, TAU); g.fill(); g.fillStyle = skin; g.beginPath(); g.ellipse(0, -57, 11, 11.5, 0, 0, TAU); g.fill(); g.fillStyle = '#2b2b33'; for (const q of [-4, 4]) { g.beginPath(); g.arc(q, -58, 1.5, 0, TAU); g.fill(); } g.strokeStyle = '#a3473a'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -55, 4, 0.3, PI - 0.3); g.stroke(); g.restore();
}
const KIDS = [['#c2452f', '#e3b08a', '#3a2417'], ['#2f6fa8', '#8d5a3b', '#1f1815'], ['#d99a2b', '#f0c9a4', '#a8642c'], ['#2f8f57', '#c98f63', '#2b1f1a'], ['#7a4f9c', '#f0c9a4', '#5a3a22'], ['#1f7f86', '#a8714b', '#17120f']];
// the documentation wall: one question, followed for a day
function texDoc(i, heading) {
  return canvasTex(712, 488, (g, w, h) => {
    g.fillStyle = '#fdfbf4'; g.fillRect(0, 0, w, h); g.fillStyle = '#17357f'; g.fillRect(0, 0, w, 56); g.fillStyle = '#fbf8ef'; g.textAlign = 'left'; g.textBaseline = 'middle'; track(g, 4); g.font = '600 31px ' + FL; g.fillText(heading, 24, 30); track(g, 0);
    if (i === 0) { g.fillStyle = '#1c7a4f'; g.font = '600 38px ' + FS; g.fillText('Where did the puddle go?', 24, 94); [['9:10', 'We draw around it.', 74], ['11:30', 'It got smaller!', 44], ['2:15', 'Only the chalk is left.', 0]].forEach(([t, c, p], k) => { const x = 24 + k * 226, y = 126; g.save(); g.beginPath(); g.rect(x, y, 212, 236); g.clip(); g.fillStyle = '#d8d2c4'; g.fillRect(x, y, 212, 236); g.strokeStyle = '#c2baa8'; g.lineWidth = 2; for (let q = 0; q < 5; q++) { g.beginPath(); g.moveTo(x, y + 88 + q * 38); g.lineTo(x + 212, y + 82 + q * 38); g.stroke(); }
        if (p) { g.fillStyle = '#7fb2d4'; g.beginPath(); g.ellipse(x + 106, y + 178, p, p * 0.46, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x + 92, y + 172, p * 0.4, p * 0.12, 0, 0, TAU); g.fill(); } g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x + 106, y + 178, 82, 40, 0, 0, TAU); g.stroke(); if (k) { g.strokeStyle = '#f2b33d'; g.beginPath(); g.ellipse(x + 106, y + 178, 54, 26, 0, 0, TAU); g.stroke(); }
        kid(g, x + 46, y + 134, 1.12, ...KIDS[k], k ? null : [[-19, -26], [22, -12]]); kid(g, x + 158, y + 134, 1.12, ...KIDS[k + 3], k === 2 ? [[-20, -64], [20, -64]] : [[-20, -20], [19, -26]]); if (k === 1) kid(g, x + 103, y + 122, 1, ...KIDS[0]); g.restore(); g.fillStyle = '#b23e38'; g.font = '600 27px ' + FL; g.fillText(t, x, 386); g.fillStyle = '#23232b'; g.font = 'italic 500 23px ' + FS; g.fillText(c, x, 414); }); g.fillStyle = '#7a705c'; g.font = '500 20px ' + FS; g.fillText('Kindergarten, the morning after the rain', 24, 458); }
    if (i === 1) [['The sun drank it.', 0, 0], ['No. It went down the cracks.', 1, 1], ['Then why is the cloud bigger?', 2, 0], ['How could we find out?', -1, 1]].forEach(([t, k, r], n) => { const y = 74 + n * 102, x = r ? 176 : 96, W = 440; if (k < 0) { g.fillStyle = '#17357f'; g.beginPath(); g.arc(660, y + 42, 26, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = '600 18px ' + FL; g.textAlign = 'center'; g.fillText('TEACHER', 660, y + 82); g.font = '600 34px ' + FL; g.fillText('?', 660, y + 44); g.textAlign = 'left'; g.fillStyle = '#17357f'; g.font = '600 16px ' + FL; g.fillText('TEACHER', 634, y + 82); } else kid(g, r ? 660 : 50, y + 90, 1.12, ...KIDS[k]); g.fillStyle = k < 0 ? '#dfe7f6' : ['#f7e2c4', '#d6e6f2', '#dcebd2'][k]; rrect(g, x, y + 6, W, 72, 18); g.fill(); g.beginPath(); if (r) { g.moveTo(x + W - 4, y + 34); g.lineTo(x + W + 18, y + 44); g.lineTo(x + W - 4, y + 56); } else { g.moveTo(x + 4, y + 34); g.lineTo(x - 18, y + 44); g.lineTo(x + 4, y + 56); } g.fill(); g.fillStyle = '#23232b'; g.font = 'italic 500 31px ' + FS; g.fillText(t, x + 22, y + 43); });
    if (i === 2) {   // it has to make sense to someone who sees only this board: the question, the test, day by day, and what came of it
      g.fillStyle = '#1c7a4f'; g.font = '600 38px ' + FS; g.fillText('Where did the puddle go?', 24, 92);
      g.fillStyle = '#fffdf6'; g.fillRect(24, 122, 336, 346); g.strokeStyle = '#c9d8ea'; g.lineWidth = 1.5; for (let q = 0; q < 9; q++) { g.beginPath(); g.moveTo(24, 163 + q * 36); g.lineTo(360, 163 + q * 36); g.stroke(); }
      g.fillStyle = '#2a3a6e'; g.font = 'italic 500 27px ' + FS; ['M. thinks the puddle', '“went up into the air.”', 'So we filled two cups and', 'put a lid on one.', '', 'She doesn’t know the word', '“evaporation” yet. She', 'knows what it means.'].forEach((t, q) => g.fillText(t, 38, 150 + q * 36));
      g.fillStyle = '#e9f1f7'; g.fillRect(378, 122, 316, 346); g.textAlign = 'center'; g.fillStyle = '#17357f'; g.font = '600 24px ' + FL; g.fillText('NO LID', 500, 142); g.fillText('LID', 622, 142);
      [['MON', 60], ['TUE', 36], ['WED', 12]].forEach(([t, l0], q) => { const b = 236 + q * 90; g.fillStyle = '#17357f'; g.font = '600 24px ' + FL; g.fillText(t, 412, b - 32); for (const [x, lid] of [[500, 0], [622, 1]]) { const l = lid ? 60 : l0; g.fillStyle = '#6fb0d8'; g.fillRect(x - 29, b - l, 58, l); g.strokeStyle = '#4a5663'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 31, b - 68); g.lineTo(x - 29, b); g.lineTo(x + 29, b); g.lineTo(x + 31, b - 68); g.stroke(); if (lid) { g.fillStyle = '#c2452f'; g.fillRect(x - 36, b - 74, 72, 8); } } });
      g.fillStyle = '#b23e38'; g.font = 'italic 600 22px ' + FS; g.fillText('Almost gone!', 500, 446); g.fillText('Still full!', 622, 446); g.textAlign = 'left';
    }
  }, { ss: 1.7 });
}
// the middot wall: moments the teachers saw, and the question the school asks
function texMiddot() {
  return canvasTex(1200, 600, (g, w, h) => {
    const r = rng(9); g.fillStyle = '#efe6d4'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#17357f'; g.font = '700 104px ' + FH; g.fillText('מִדּוֹת', 200, 82); g.fillStyle = '#1c7a4f'; g.font = '600 66px ' + FH; g.fillText('אֹמֶץ לֵב', 520, 80); track(g, 6); g.font = '600 48px ' + FL; g.fillText('COURAGE OF HEART', 896, 82); track(g, 0);
    [['Tried the hard one', 'a third time'], ['Said sorry first'], ['Read aloud with', 'shaky hands'], ['Asked for help'], ['Sat with', 'someone new'], ['Told the truth', 'about the paint']].forEach((T, i) => {
      g.save(); g.translate(106 + i * 197.6, 320 + (i % 2) * 14); g.rotate((r() - 0.5) * 0.05); g.fillStyle = 'rgba(60,40,10,.2)'; g.fillRect(-84, -146, 178, 304); g.fillStyle = '#fffdf6'; g.fillRect(-89, -152, 178, 304); g.fillStyle = ['#dbe9f4', '#f8e6c8', '#e2efd9', '#f4dcd6', '#e6e0f0', '#d8ecea'][i]; g.fillRect(-78, -141, 156, 190);
      const K = (x, k, a) => kid(g, x, 42, 1.75, ...KIDS[k], a);
      if (i === 0) { K(0, 0, [[-16, -76], [16, -76]]); g.fillStyle = '#8a5a33'; for (const [x, y] of [[-24, -124], [2, -124], [-11, -138]]) g.fillRect(x, y, 23, 12); }
      if (i === 1) { K(-36, 1, [[-14, -26], [19, -34]]); K(38, 2, [[-19, -34], [14, -26]]); }
      if (i === 2) { K(0, 3, [[-9, -28], [9, -28]]); g.fillStyle = '#b23e38'; g.beginPath(); g.moveTo(-34, -30); g.lineTo(0, -22); g.lineTo(34, -30); g.lineTo(34, 2); g.lineTo(0, 10); g.lineTo(-34, 2); g.fill(); g.strokeStyle = '#fbf6e6'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 10); g.stroke(); }
      if (i === 3) K(0, 4, [[-18, -26], [13, -84]]);
      if (i === 4) { K(-34, 5); K(36, 0); g.fillStyle = '#8a5a33'; g.fillRect(-74, 14, 148, 11); }
      if (i === 5) { K(-16, 2, [[-18, -26], [22, -30]]); g.fillStyle = '#2f6fa8'; g.beginPath(); g.ellipse(44, 40, 30, 8, 0, 0, TAU); g.fill(); g.fillStyle = '#d8d2c4'; g.save(); g.translate(38, 24); g.rotate(1.2); g.fillRect(-13, -14, 26, 28); g.restore(); }
      g.fillStyle = '#23232b'; g.font = '600 24px ' + FS; T.forEach((t, k) => g.fillText(t, 0, 84 + k * 29 + (T.length > 1 ? 0 : 14))); g.fillStyle = '#c2452f'; g.beginPath(); g.arc(0, -145, 7, 0, TAU); g.fill(); g.restore();
    });
    g.fillStyle = '#17357f'; g.font = 'italic 500 42px ' + FS; g.fillText('How do we do the next thing well?', w / 2, 548);
  }, { ss: 1.7 });
}
// this year's Green Lights: what each child is reaching for, and today's small step
function texLights() {
  return canvasTex(1140, 640, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#152450'); gr.addColorStop(1, '#1f3f70'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(77); g.fillStyle = '#fff6d8'; for (let i = 0; i < 90; i++) g.fillRect(r() * w, r() * h, 2, 2);
    const glow = (x, y, k) => { const q = g.createRadialGradient(x, y, 1, x, y, k); q.addColorStop(0, 'rgba(150,255,205,.95)'); q.addColorStop(0.3, 'rgba(80,235,160,.45)'); q.addColorStop(1, 'rgba(80,235,160,0)'); g.fillStyle = q; g.fillRect(x - k, y - k, 2 * k, 2 * k); };
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c9ffe4'; track(g, 7); g.font = '600 62px ' + FL; g.fillText('OUR GREEN LIGHTS', w / 2, 60); track(g, 0); for (const x of [250, w - 250]) { glow(x, 58, 60); g.fillStyle = '#e6fff3'; g.beginPath(); g.arc(x, 58, 9, 0, TAU); g.fill(); }
    [['Pre-K', 'Write my name in Hebrew', 'Today: the lamed'], ['Kindergarten', 'Tie my own shoes', 'Today: one loop'], ['First grade', 'Read to my grandmother', 'Today: page three'], ['Second grade', 'Put my face in the water', 'Today: my chin'], ['Third grade', 'Make up with a friend', 'Today: say hello'], ['Third grade', 'Play a whole song', 'Today: the left hand'], ['Fourth grade', 'Run a food drive', 'Today: ask six families'], ['Fifth grade', 'Chant a Torah portion', 'Today: one more verse']].forEach(([a, b, c], i) => {
      const x = 28 + (i % 4) * 274, y = 112 + Math.floor(i / 4) * 254; g.fillStyle = ['#fffdf6', '#f3fbf4', '#fdf6e6'][i % 3]; rrect(g, x, y, 262, 234, 8); g.fill(); g.fillStyle = '#1c7a4f'; rrect(g, x, y, 262, 40, 8); g.fill(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '600 24px ' + FL; g.fillText(a, x + 42, y + 22); g.fillStyle = '#7dffc0'; g.beginPath(); g.arc(x + 23, y + 20, 8, 0, TAU); g.fill();
      writeLines(g, b, x + 18, y + 76, 228, 34, null, '#17357f', y + 160); g.fillStyle = 'rgba(28,122,79,.3)'; g.fillRect(x + 18, y + 170, 226, 2); g.fillStyle = '#4a4336'; g.font = 'italic 500 23px ' + FS; g.fillText(c, x + 18, y + 200); });
  }, { ss: 1.6 });
}
// Stein's sentence, set in a ring as she liked it (Sacred Emily, 1913)
function texRing() {
  return canvasTex(440, 440, (g, w, h) => {
    g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#17357f'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.translate(w / 2, h / 2); g.lineWidth = 3; for (const q of [204, 142]) { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); }
    const T = 'ROSE IS A ROSE IS A ROSE IS A '; g.fillStyle = '#b23e38'; g.font = '600 46px ' + FL; g.textAlign = 'center'; g.textBaseline = 'middle'; const W = [...T].map(c => g.measureText(c).width + 8), sum = W.reduce((a, b) => a + b, 0); let d = 0; [...T].forEach((c, i) => { const a = (d + W[i] / 2) / sum * TAU; d += W[i]; g.save(); g.rotate(a); g.fillText(c, 0, -172); g.restore(); });
    for (let k = 0; k < 4; k++) drawLeaf(g, Math.cos(k * HP + 0.8) * 88, Math.sin(k * HP + 0.8) * 88, 34, k * HP + 0.8 + HP, '#4f8f55', '#2f6a3c', 1); for (const [q, n, f] of [[70, 7, '#b8323f'], [48, 6, '#cf4a55'], [27, 5, '#e2747a']]) for (let k = 0; k < n; k++) { const a = k / n * TAU + q; g.fillStyle = f; g.beginPath(); g.ellipse(Math.cos(a) * q * 0.62, Math.sin(a) * q * 0.62, q * 0.52, q * 0.44, a, 0, TAU); g.fill(); g.strokeStyle = 'rgba(110,20,30,.35)'; g.lineWidth = 2; g.stroke(); } g.fillStyle = '#8f1d33'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0);
  }, { ss: 1.8 });
}
// Micah 4:4, for the arbor
function texVine() {
  return canvasTex(720, 440, (g, w, h) => {
    g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#17357f'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); const L = (x, y, k, a) => drawLeaf(g, x, y, k, a, '#5f9a55', '#2f6a3c', 1);
    g.strokeStyle = '#6b4a2b'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(30, 92); g.bezierCurveTo(180, 30, 300, 130, 420, 72); g.bezierCurveTo(520, 30, 600, 100, 690, 60); g.stroke(); for (const [x, y, a] of [[90, 58, 0.4], [170, 90, 2.4], [262, 66, 0.3], [470, 84, 2.8], [560, 50, 0.2], [646, 92, 2.2]]) L(x, y, 27, a);
    for (const X of [214, 372, 612]) for (let k = 0; k < 10; k++) { const row = k < 4 ? 0 : k < 7 ? 1 : k < 9 ? 2 : 3, c = k - [0, 4, 7, 9][row], n = 4 - row; g.fillStyle = k % 2 ? '#6d3f8f' : '#83529f'; g.beginPath(); g.arc(X + (c - (n - 1) / 2) * 15, 100 + row * 14, 8.5, 0, TAU); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; g.direction = 'rtl'; g.font = '700 54px ' + FH; g.fillText('וְיָשְׁבוּ אִישׁ תַּחַת גַּפְנוֹ', w / 2, 212); g.fillText('וְתַחַת תְּאֵנָתוֹ', w / 2, 280); g.direction = 'ltr'; g.fillStyle = '#3a342a'; g.font = 'italic 500 31px ' + FS; g.fillText('Everyone under their own vine and fig tree', w / 2, 346); g.fillStyle = '#7a705c'; g.font = '500 23px ' + FS; g.fillText('Micah 4:4', w / 2, 388);
  }, { ss: 1.7 });
}
// work in progress beside finished work: the same leaf, twice
function texTry(k) {
  return canvasTex(260, 330, (g, w, h) => { g.fillStyle = '#fdfaf0'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.save(); g.translate(w / 2, 142);
    if (!k) { g.strokeStyle = '#4f8f55'; g.lineWidth = 6; g.beginPath(); g.moveTo(4, -100); g.bezierCurveTo(86, -40, 52, 40, -2, 56); g.bezierCurveTo(-74, 34, -60, -52, 12, -96); g.stroke(); g.beginPath(); g.moveTo(8, -52); g.bezierCurveTo(-8, 0, 8, 50, -6, 108); g.stroke(); g.lineWidth = 4; for (const [p, q] of [[[2, 0], [34, -22]], [[2, 16], [-34, -8]]]) { g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } }
    else { g.rotate(0.5); g.fillStyle = '#6aa35f'; g.beginPath(); g.moveTo(0, -112); g.bezierCurveTo(72, -56, 66, 44, 0, 92); g.bezierCurveTo(-66, 44, -72, -56, 0, -112); g.fill(); g.fillStyle = 'rgba(242,190,70,.45)'; g.beginPath(); g.moveTo(0, -112); g.bezierCurveTo(72, -56, 66, 44, 0, 92); g.fill(); g.strokeStyle = '#2f6a3c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -104); g.lineTo(0, 118); g.stroke(); g.lineWidth = 2; for (let i = 0; i < 7; i++) for (const q of [-1, 1]) { const y = 66 - i * 23, l = 40 * Math.sin((i + 1.4) / 8.6 * PI) + 6; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(q * l * 0.6, y - 9, q * l, y - 24); g.stroke(); } }
    g.restore(); g.fillStyle = '#17357f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 32px ' + FL; g.fillText(k ? 'FOURTH TRY' : 'FIRST TRY', w / 2, 296); }, { ss: 1.6 });
}
// the five qualities of the stop's card, one poster each
function texQuality(i) {
  return canvasTex(420, 560, (g, w, h) => {
    const bg = ['#f3d9b1', '#f2c9b8', '#cfe3ee', '#d9e6c8', '#e3d8ec'][i]; g.fillStyle = '#fdfbf4'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(18, 18, w - 36, 392); g.lineCap = g.lineJoin = 'round';
    const poly = (P, f) => { g.fillStyle = f; g.beginPath(); P.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); }, line = (P, f, t) => { g.strokeStyle = f; g.lineWidth = t; g.beginPath(); P.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }, disc = (x, y, q, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); };
    if (i === 0) { g.save(); g.translate(150, 262); g.rotate(-0.3); poly([[-9, 0], [-7, -150], [7, -150], [9, 0]], '#c2452f'); poly([[-9, -150], [9, -150], [10, -176], [-10, -176]], '#b9bec6'); g.fillStyle = '#17357f'; g.beginPath(); g.moveTo(-10, -176); g.bezierCurveTo(-20, -204, -4, -214, 2, -232); g.bezierCurveTo(12, -210, 18, -200, 10, -176); g.fill(); g.restore();
      g.save(); g.translate(270, 262); g.rotate(0.3); poly([[-11, 0], [-11, -170], [11, -170], [11, 0]], '#e0a52c'); poly([[-11, -170], [11, -170], [0, -206]], '#f1dcb4'); poly([[-4, -194], [4, -194], [0, -206]], '#23232b'); g.restore();
      for (const q of [-1, 1]) { g.fillStyle = '#17357f'; g.beginPath(); g.moveTo(210, 262); g.bezierCurveTo(210 + q * 50, 226, 210 + q * 110, 232, 210 + q * 158, 248); g.lineTo(210 + q * 158, 370); g.bezierCurveTo(210 + q * 110, 354, 210 + q * 50, 350, 210, 384); g.fill(); g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(210, 254); g.bezierCurveTo(210 + q * 50, 218, 210 + q * 105, 224, 210 + q * 146, 238); g.lineTo(210 + q * 146, 352); g.bezierCurveTo(210 + q * 105, 338, 210 + q * 50, 334, 210, 368); g.fill(); for (let k = 0; k < 4; k++) line([[210 + q * 30, 262 + k * 22], [210 + q * (118 - k % 2 * 24), 258 + k * 22]], '#b9b2a2', 4); } line([[210, 254], [210, 368]], '#cfc8b6', 3); }
    if (i === 1) { poly([[108, 214], [262, 214], [248, 348], [122, 348]], '#c2452f'); g.fillStyle = '#7d2a1c'; g.beginPath(); g.ellipse(185, 214, 77, 17, 0, 0, TAU); g.fill(); g.strokeStyle = '#c2452f'; g.lineWidth = 17; g.beginPath(); g.ellipse(268, 274, 32, 36, 0, -1.4, 1.5); g.stroke(); g.fillStyle = '#fbf6e6'; g.beginPath(); g.ellipse(185, 366, 112, 14, 0, 0, TAU); g.fill();
      for (const x of [150, 184]) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 186); g.bezierCurveTo(x - 24, 164, x + 20, 146, x - 4, 118); g.stroke(); } g.fillStyle = '#fffdf6'; rrect(g, 214, 56, 156, 104, 26); g.fill(); poly([[238, 150], [226, 192], [280, 154]], '#fffdf6'); g.fillStyle = '#c2334a'; g.beginPath(); g.moveTo(292, 138); g.bezierCurveTo(244, 108, 262, 72, 292, 92); g.bezierCurveTo(322, 72, 340, 108, 292, 138); g.fill(); }
    if (i === 2) { g.fillStyle = '#2f6fa8'; g.fillRect(18, 168, w - 36, 242); poly([[158, 168], [196, 74], [226, 104], [254, 168]], '#ffffff'); poly([[196, 74], [206, 168], [158, 168]], '#dfeaf2'); poly([[100, 168], [312, 168], [336, 232], [272, 340], [222, 388], [160, 334], [88, 240]], '#9cc7e2'); poly([[100, 168], [190, 168], [214, 384], [160, 334], [88, 240]], '#7fb1d3'); line([[18, 168], [402, 168]], '#e9f4fa', 5);
      line([[318, 336], [366, 386]], '#7a4a24', 20); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(274, 290, 58, 0, TAU); g.fill(); g.strokeStyle = '#17357f'; g.lineWidth = 12; g.stroke(); g.fillStyle = '#17357f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 78px ' + FS; g.fillText('?', 274, 294); }
    if (i === 3) { poly([[118, 66], [302, 66], [302, 356], [118, 356]], '#fbf6e6'); poly([[134, 82], [286, 82], [286, 356], [134, 356]], '#f7d35c'); poly([[134, 356], [286, 356], [350, 410], [70, 410]], 'rgba(247,211,92,.6)'); poly([[286, 82], [366, 58], [366, 392], [286, 356]], '#17357f'); poly([[300, 104], [352, 90], [352, 204], [300, 206]], '#2a4d9f'); poly([[300, 226], [352, 226], [352, 358], [300, 338]], '#2a4d9f'); disc(302, 226, 0, bg); disc(298, 222, 6, '#d9b44a');
      kid(g, 208, 352, 2.5, '#1c7a4f', '#c98f63', '#2b1f1a', [[-30, -40], [32, -60]]); }
    if (i === 4) { disc(152, 214, 106, '#e8a92c'); disc(268, 214, 106, '#2f6fa8'); g.save(); g.beginPath(); g.arc(152, 214, 106, 0, TAU); g.clip(); disc(268, 214, 106, '#1c7a4f'); g.restore(); disc(106, 214, 25, '#fff3c4'); for (let k = 0; k < 10; k++) { const a = k * TAU / 10; line([[106 + Math.cos(a) * 34, 214 + Math.sin(a) * 34], [106 + Math.cos(a) * 45, 214 + Math.sin(a) * 45]], '#fff3c4', 6); } disc(316, 214, 31, '#fff3c4'); disc(330, 204, 27, '#2f6fa8'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 62px ' + FS; g.fillText('&', 210, 216); }
    g.fillStyle = '#17357f'; g.textAlign = 'center'; g.textBaseline = 'middle'; const T = [['Makers', 'and learners'], ['Truth-tellers', 'with warmth'], ['Iceberg-', 'readers'], ['Hosts'], ['People who can', 'hold two ideas']][i]; T.forEach((t, k) => { fit(g, t, 372, 600, 54, FS); g.fillText(t, w / 2, 486 + (k - (T.length - 1) / 2) * 56); });
  }, { ss: 1.4 });
}
// the teachers, drawn by their students
function texMyTeacher(i) {
  return canvasTex(330, 430, (g, w, h) => {
    const [line, coat, skin, hair, sky] = [['She waits while I think.', '#7a4f9c', '#e3b08a', '#a8642c', '#dcebf5'], ['He asks good questions.', '#2f8f57', '#8d5a3b', '#1f1815', '#fbeec6'], ['She says sorry, too.', '#c2452f', '#c98f63', '#2b1f1a', '#e4f0da'], ['He sings when we clean up.', '#2f6fa8', '#f0c9a4', '#6d6a66', '#f8dfd6']][i], r = rng(700 + i);
    g.fillStyle = '#fdfbf4'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.strokeStyle = sky; g.lineWidth = 13; for (let k = 0; k < 24; k++) { g.beginPath(); g.moveTo(18 + r() * 14, 24 + k * 12); g.lineTo(w - 18 - r() * 14, 22 + k * 12 + r() * 6); g.stroke(); } g.strokeStyle = '#7dbb63'; g.lineWidth = 6; for (let k = 0; k < 44; k++) { const x = 16 + k * 6.9; g.beginPath(); g.moveTo(x, 324); g.lineTo(x + r() * 8 - 4, 296 + r() * 10); g.stroke(); }
    const child = [[70, 1], [262, 0], [70, 4], [262, 2]][i]; kid(g, i % 2 ? 128 : 202, 318, 3.5, coat, skin, hair, [[[-22, -20], [21, -24]], [[-20, -24], [23, -62]], [[-26, -30], [18, -40]], [[-24, -62], [24, -62]]][i]); kid(g, child[0], 320, 1.75, ...KIDS[child[1]], i === 3 ? [[-20, -62], [20, -62]] : null);
    if (i === 1) { g.fillStyle = '#17357f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 70px ' + FS; g.fillText('?', 238, 90); } if (i === 3) { g.strokeStyle = g.fillStyle = '#c2334a'; g.lineWidth = 5; for (const [x, y] of [[214, 74], [262, 116], [44, 80]]) { g.beginPath(); g.ellipse(x, y, 9, 7, -0.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + 8, y - 2); g.lineTo(x + 8, y - 36); g.lineTo(x + 20, y - 28); g.stroke(); } } if (i === 0) { g.fillStyle = '#fff'; for (const [x, y, q] of [[88, 170, 6], [82, 146, 10], [74, 98, 30]]) { g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); } g.fillStyle = '#8a93a8'; for (const q of [-12, 0, 12]) { g.beginPath(); g.arc(74 + q, 98, 3.6, 0, TAU); g.fill(); } } if (i === 2) { g.fillStyle = '#c2334a'; g.beginPath(); g.moveTo(90, 122); g.bezierCurveTo(46, 92, 62, 56, 90, 78); g.bezierCurveTo(118, 56, 134, 92, 90, 122); g.fill(); }
    g.fillStyle = '#23232b'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, line, 300, 'italic 500', 34, FS); g.fillText(line, w / 2, 378);
  }, { ss: 1.6 });
}
// Rabbi Hanina, Ta'anit 7a
function texMostOfAll() {
  return canvasTex(760, 640, (g, w, h) => {
    g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#17357f'; g.lineWidth = 6; g.strokeRect(20, 20, w - 40, h - 40); g.lineWidth = 2; g.strokeRect(32, 32, w - 64, h - 64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#17357f';
    ['הַרְבֵּה לָמַדְתִּי מֵרַבּוֹתַי,', 'וּמֵחֲבֵרַי יוֹתֵר מֵרַבּוֹתַי,'].forEach((t, k) => { fit(g, t, 640, 700, 60, FH); g.fillText(t, w / 2, 112 + k * 88); }); g.fillStyle = '#1c7a4f'; fit(g, 'וּמִתַּלְמִידַי יוֹתֵר מִכֻּלָּן', 660, 700, 72, FH); g.fillText('וּמִתַּלְמִידַי יוֹתֵר מִכֻּלָּן', w / 2, 294); g.direction = 'ltr';
    g.fillStyle = '#c99a3c'; g.fillRect(w / 2 - 60, 362, 120, 4); g.fillStyle = '#23232b'; g.font = 'italic 500 37px ' + FS; ['I have learned much from my teachers,', 'more from my friends,', 'and most of all from my students.'].forEach((t, k) => g.fillText(t, w / 2, 412 + k * 47)); g.fillStyle = '#7a705c'; g.font = '500 27px ' + FS; g.fillText('Rabbi Hanina, Ta’anit 7a', w / 2, 566);
  }, { ss: 1.5 });
}
function texQuilt() {
  return canvasTex(480, 480, (g, w) => { const F = ['#17357f', '#c2452f', '#e0a52c', '#1c7a4f', '#7a4f9c', '#2f8f9f'], tri = (a, b, c, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.fill(); }; g.fillStyle = '#17357f'; g.fillRect(0, 0, w, w);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const x = 24 + a * 144, y = 24 + b * 144, f = F[(a * 2 + b * 3 + 1) % 6], e = F[(a + b * 2 + 3) % 6], s = 48; g.fillStyle = '#f6ecd6'; g.fillRect(x + 2, y + 2, 140, 140); const X = k => x + k * s, Y = k => y + k * s; g.fillStyle = f; g.fillRect(X(1), Y(1), s, s); for (const [p, q, k] of [[1, 0, 0], [2, 1, 1], [1, 2, 2], [0, 1, 3]]) { const P = [[X(p), Y(q)], [X(p + 1), Y(q)], [X(p + 1), Y(q + 1)], [X(p), Y(q + 1)]], c = [X(p) + s / 2, Y(q) + s / 2]; tri(P[(k + 3) % 4], P[k], c, e); tri(P[(k + 1) % 4], P[(k + 2) % 4], c, e); } }
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.setLineDash([5, 5]); for (let k = 0; k <= 9; k++) { g.beginPath(); g.moveTo(24 + k * 48, 24); g.lineTo(24 + k * 48, 456); g.moveTo(24, 24 + k * 48); g.lineTo(456, 24 + k * 48); g.stroke(); } g.setLineDash([]);
  }, { ss: 1.3 });
}
// the chavruta room: four things to wrestle with, as the stop's card names them
const ASK = [['A Torah story', 'Who wrestled with Jacob?', '#2f6fa8', '#dbe8f4'], ['A book', 'Is the giant mean, or lonely?', '#c2452f', '#f8dfd6'], ['A person from history', 'Can a hero be wrong?', '#b57d1c', '#faeac6'], ['A science question', 'Why does ice float?', '#2f8f57', '#dff0d8']];
function wrapText(g, t, x, y, w, lh) { const L = []; let l = ''; t.split(' ').forEach(q => { const a = l ? l + ' ' + q : q; if (l && g.measureText(a).width > w) { L.push(l); l = q; } else l = a; }); L.push(l); L.forEach((a, k) => g.fillText(a, x, y + (k - (L.length - 1) / 2) * lh)); }
function texAsk(i) {
  return canvasTex(510, 210, (g, w, h) => { g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h); g.fillStyle = ASK[i][2]; g.fillRect(0, 0, w, 62); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; track(g, 2); g.font = '600 38px ' + FL; g.fillText(ASK[i][0].toUpperCase(), w / 2, 33); track(g, 0); g.fillStyle = '#23232b'; g.font = 'italic 500 48px ' + FS; wrapText(g, ASK[i][1], w / 2, 137, 470, 50); }, { ss: 1.5 });
}
function giant(g, x, y, k) { // sitting behind a hill, chin on hand
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#7a4f9c'; g.beginPath(); g.moveTo(-58, 60); g.quadraticCurveTo(-60, -6, -18, -12); g.lineTo(18, -12); g.quadraticCurveTo(60, -6, 58, 60); g.fill(); g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(0, -44, 35, 0, TAU); g.fill(); g.fillStyle = '#d9a27a'; g.beginPath(); g.ellipse(0, -36, 28, 29, 0, 0, TAU); g.fill(); g.fillStyle = '#23232b'; for (const q of [-10, 10]) { g.beginPath(); g.arc(q, -40, 3.4, 0, TAU); g.fill(); } g.lineCap = 'round'; g.strokeStyle = '#23232b'; g.lineWidth = 3; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 5, -52); g.lineTo(q * 16, -48); g.stroke(); } g.strokeStyle = '#8f4535'; g.beginPath(); g.arc(0, -13, 9, PI + 0.5, TAU - 0.5); g.stroke(); g.fillStyle = '#8fc0de'; g.beginPath(); g.ellipse(13, -28, 3, 5, 0, 0, TAU); g.fill(); g.restore();
}
function hero(g, i, x, y, k) { // one figure and one thing to know it by
  const line = (P, f, t) => { g.strokeStyle = f; g.lineWidth = t; g.beginPath(); P.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = g.lineJoin = 'round';
  kid(g, 0, 0, 1, ['#2f6fa8', '#c2452f', '#7a4f9c', '#3f5a4a'][i], ['#b97f5c', '#a8714b', '#c98f63', '#f0c9a4'][i], ['#4a3a30', '#23170f', '#8a4a22', '#b9b2a6'][i], [[[-22, -24], [22, -40]], [[-20, -24], [21, -62]], [[-16, -30], [17, -32]], [[-19, -26], [21, -34]]][i]);
  if (i === 0) { g.fillStyle = '#4a3a30'; g.beginPath(); g.moveTo(-9, -52); g.quadraticCurveTo(0, -30, 9, -52); g.quadraticCurveTo(0, -46, -9, -52); g.fill(); line([[24, 0], [24, -66]], '#7a4a24', 3.6); g.strokeStyle = '#7a4a24'; g.beginPath(); g.arc(20, -66, 4, PI, TAU); g.stroke(); }
  if (i === 1) { g.fillStyle = '#e0b04a'; g.beginPath(); g.arc(25, -71, 11, 0, TAU); g.fill(); g.fillStyle = '#fbf1d8'; g.beginPath(); g.arc(25, -71, 8, 0, TAU); g.fill(); g.fillStyle = '#b9bec6'; for (let q = 0; q < 6; q++) { g.beginPath(); g.arc(25 + Math.cos(q * 1.047) * 9.6, -71 + Math.sin(q * 1.047) * 9.6, 1.7, 0, TAU); g.fill(); } }
  if (i === 2) { g.fillStyle = '#e0a52c'; g.beginPath(); g.moveTo(-12, -70); [[-12, -80], [-6, -74], [0, -83], [6, -74], [12, -80], [12, -70]].forEach(p => g.lineTo(...p)); g.fill(); g.strokeStyle = '#b57d1c'; g.lineWidth = 3; g.beginPath(); g.moveTo(-9, -40); g.bezierCurveTo(-13, -22, 13, -22, 10, -42); g.stroke(); line([[-11, -40], [12, -42]], '#b57d1c', 2.6); for (let q = 0; q < 5; q++) line([[-7 + q * 3.6, -40], [-5 + q * 2.6, -28]], '#fff6da', 0.9); }
  if (i === 3) { g.fillStyle = '#fbf6e6'; g.beginPath(); g.moveTo(-5, -46); g.lineTo(5, -46); g.lineTo(0, -32); g.fill(); g.fillStyle = '#fffdf6'; g.fillRect(17, -46, 20, 25); for (let q = 0; q < 5; q++) line([[20, -42 + q * 4], [34 - (q % 2) * 4, -42 + q * 4]], '#7a705c', 1); line([[23, -35], [37, -61]], '#17357f', 2); g.fillStyle = '#17357f'; g.beginPath(); g.moveTo(29, -46); g.quadraticCurveTo(29, -62, 41, -70); g.quadraticCurveTo(42, -56, 29, -46); g.fill(); }
  g.restore();
}
function texPair(i) {
  return canvasTex(400, 520, (g, w, h) => {
    const [t, q, c, bg] = ASK[i]; g.fillStyle = '#fdfbf4'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(16, 16, w - 32, 316); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#b98f5e'; g.fillRect(16, 292, w - 32, 40);
    const bub = (x, y, s, d) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, 34, 28, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 10, y + 20); g.lineTo(x + d * 14, y + 46); g.lineTo(x + 12, y + 20); g.fill(); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 42px ' + FS; g.fillText(s, x, y + 2); }; bub(74, 74, '?', -0.4); bub(w - 74, 62, '!', 0.4);
    kid(g, 78, 312, 2.35, ...KIDS[[1, 0, 3, 4][i]], [[-17, -24], [23, -34]]); kid(g, w - 78, 312, 2.35, ...KIDS[[2, 5, 4, 3][i]], [[-23, -34], [17, -24]]); g.save(); g.translate(200, 0);
    if (i === 0) { for (const s of [-1, 1]) { g.fillStyle = '#7a4a24'; g.fillRect(s * 44 - 6, 150, 12, 140); g.beginPath(); g.arc(s * 44, 146, 10, 0, TAU); g.arc(s * 44, 294, 10, 0, TAU); g.fill(); } g.fillStyle = '#fbf1d8'; g.fillRect(-42, 164, 84, 112); g.strokeStyle = '#4a4136'; g.lineWidth = 4; for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 5, 178 + k * 14); g.lineTo(s * (34 - (k * 5 % 9)), 178 + k * 14); g.stroke(); } }
    if (i === 1) { g.fillStyle = '#17357f'; g.fillRect(-60, 166, 120, 104); g.fillStyle = '#cfe3ee'; g.fillRect(-54, 160, 52, 102); g.fillRect(2, 160, 52, 102); g.save(); g.beginPath(); g.rect(-54, 160, 108, 102); g.clip(); giant(g, 0, 224, 0.95); g.fillStyle = '#7dbb63'; g.beginPath(); g.ellipse(-10, 270, 90, 26, 0, 0, TAU); g.fill(); g.restore(); g.fillStyle = 'rgba(40,40,60,.35)'; g.fillRect(-1.5, 160, 3, 102); }
    if (i === 2) { g.fillStyle = '#7a4a24'; g.fillRect(-52, 148, 104, 132); g.fillStyle = '#fbf1d8'; g.fillRect(-43, 157, 86, 114); g.save(); g.beginPath(); g.rect(-43, 157, 86, 114); g.clip(); hero(g, 3, -6, 290, 1.55); g.restore(); }
    if (i === 3) { g.fillStyle = 'rgba(255,255,255,.65)'; g.fillRect(-44, 160, 88, 126); g.fillStyle = '#7fb9da'; g.fillRect(-40, 196, 80, 86); g.fillStyle = '#fff'; for (const [x, y, a] of [[-16, 194, 0.2], [18, 190, -0.3]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-14, -14, 28, 28); g.restore(); } g.strokeStyle = '#5a7f95'; g.lineWidth = 5; g.beginPath(); g.moveTo(-46, 156); g.lineTo(-42, 286); g.lineTo(42, 286); g.lineTo(46, 156); g.stroke(); }
    g.restore(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; track(g, 1); fit(g, t.toUpperCase(), 360, 600, 42, FL); g.fillText(t.toUpperCase(), w / 2, 372); track(g, 0); g.fillStyle = '#23232b'; g.font = 'italic 500 40px ' + FS; wrapText(g, q, w / 2, 448, 350, 44);
  }, { ss: 1.4 });
}
// Genesis 32:25, with partners' notes in the margin
function texWrestle() {
  return canvasTex(780, 540, (g, w, h) => {
    g.fillStyle = '#f8f1de'; g.fillRect(0, 0, w, h); const s = g.createLinearGradient(w / 2 - 40, 0, w / 2 + 40, 0); s.addColorStop(0, 'rgba(80,60,30,0)'); s.addColorStop(0.5, 'rgba(80,60,30,.35)'); s.addColorStop(1, 'rgba(80,60,30,0)'); g.fillStyle = s; g.fillRect(w / 2 - 40, 0, 80, h);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; g.direction = 'rtl'; g.font = '700 30px ' + FH; g.fillText('בְּרֵאשִׁית ל״ב', 585, 44); g.fillStyle = '#23232b'; g.font = '700 47px ' + FH; ['וַיִּוָּתֵר יַעֲקֹב', 'לְבַדּוֹ, וַיֵּאָבֵק', 'אִישׁ עִמּוֹ עַד', 'עֲלוֹת הַשָּׁחַר.'].forEach((t, k) => g.fillText(t, 585, 116 + k * 72)); g.direction = 'ltr';
    g.fillStyle = '#17357f'; g.font = '600 26px ' + FS; g.fillText('Genesis 32:25', 195, 44); g.fillStyle = '#23232b'; g.font = '500 34px ' + FS; ['Jacob was left alone,', 'and a man wrestled', 'with him until', 'the break of dawn.'].forEach((t, k) => g.fillText(t, 195, 106 + k * 45));
    g.save(); g.translate(195, 390); g.rotate(-0.04); g.fillStyle = '#f7e27a'; g.fillRect(-140, -74, 280, 148); g.fillStyle = '#2f5a40'; g.font = 'italic 500 29px ' + FS; ['If he was alone,', 'who was the man?', 'Maybe himself!'].forEach((t, k) => g.fillText(t, 0, -42 + k * 42)); g.restore(); g.strokeStyle = '#c2334a'; g.lineWidth = 5; g.beginPath(); g.ellipse(600, 262, 62, 32, 0, 0, TAU); g.stroke(); g.save(); g.translate(585, 458); g.rotate(0.03); g.fillStyle = '#cfe6f5'; g.fillRect(-140, -46, 280, 92); g.fillStyle = '#17357f'; g.font = 'italic 500 29px ' + FS; g.fillText('Did he win?', 0, -18); g.fillText('He left with a limp.', 0, 20); g.restore();
  }, { ss: 1.4 });
}
function texGiant() {
  return canvasTex(780, 495, (g, w, h) => {
    g.fillStyle = '#cfe3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#f7d98a'; g.beginPath(); g.arc(664, 86, 40, 0, TAU); g.fill(); giant(g, 230, 262, 2.1); g.fillStyle = '#7dbb63'; g.beginPath(); g.moveTo(0, 350); g.quadraticCurveTo(230, 290, 470, 360); g.quadraticCurveTo(640, 400, 780, 340); g.lineTo(780, 495); g.lineTo(0, 495); g.fill(); [['#c2452f', 520], ['#e0a52c', 590], ['#2f6fa8', 662]].forEach(([c, x], k) => { const y = 368 - (k % 2) * 8; g.fillStyle = '#fbf6e6'; g.fillRect(x, y - 46, 52, 46); g.fillStyle = c; g.beginPath(); g.moveTo(x - 7, y - 46); g.lineTo(x + 26, y - 78); g.lineTo(x + 59, y - 46); g.fill(); g.fillStyle = '#4a5663'; g.fillRect(x + 20, y - 26, 13, 26); }); kid(g, 470, 384, 0.7, ...KIDS[0], [[-20, -62], [19, -26]]);
    g.fillStyle = '#23232b'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '500 33px ' + FS; g.fillText('Nobody in the village', 28, 412); g.fillText('ever waved back.', 28, 452); g.fillText('Until Tuesday.', 508, 446); const s = g.createLinearGradient(w / 2 - 34, 0, w / 2 + 34, 0); s.addColorStop(0, 'rgba(40,40,60,0)'); s.addColorStop(0.5, 'rgba(40,40,60,.35)'); s.addColorStop(1, 'rgba(40,40,60,0)'); g.fillStyle = s; g.fillRect(w / 2 - 34, 0, 68, h);
  }, { ss: 1.3 });
}
function texColumns() {
  return canvasTex(600, 440, (g, w, h) => {
    g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#23232b'; g.font = '600 36px ' + FS; g.fillText('My hero, both sides', w / 2, 40); g.fillStyle = '#1c7a4f'; g.fillRect(24, 74, 268, 48); g.fillStyle = '#b23e38'; g.fillRect(308, 74, 268, 48); g.fillStyle = '#fff'; track(g, 3); g.font = '600 32px ' + FL; g.fillText('GIFTS', 158, 99); g.fillText('FLAWS', 442, 99); track(g, 0); g.strokeStyle = '#c9d8ea'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(24, 176 + k * 46); g.lineTo(576, 176 + k * 46); g.stroke(); } g.fillStyle = '#2a3a6e'; g.textAlign = 'left'; g.font = 'italic 500 30px ' + FS; ['She was brave.', 'She never quit.', 'She told the truth.'].forEach((t, k) => g.fillText(t, 34, 158 + k * 46)); ['She did not listen', 'to her friends.', 'Do I still like her?', 'Yes. And also no.'].forEach((t, k) => g.fillText(t, 318, 158 + k * 46)); g.strokeStyle = '#8a93a8'; g.beginPath(); g.moveTo(300, 74); g.lineTo(300, 420); g.stroke();
  }, { ss: 1.4 });
}
// "These and these" (Eruvin 13b), and what partners say
function texDisagree() {
  return canvasTex(800, 640, (g, w, h) => {
    g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#17357f'; g.fillRect(0, 0, w, 178); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fbf8ef'; g.direction = 'rtl'; g.font = '700 84px ' + FH; g.fillText('אֵלּוּ וָאֵלּוּ', w / 2, 72); g.direction = 'ltr'; track(g, 4); g.font = '600 38px ' + FL; g.fillText('THESE AND THESE: HOW WE DISAGREE', w / 2, 144); track(g, 0);
    [['Show me where you see that.', '#dbe8f4', 0], ['I see it another way.', '#f8dfd6', 1], ['Say more about that.', '#faeac6', 0], ['You changed my mind!', '#dff0d8', 1]].forEach(([t, c, r], k) => { const y = 206 + k * 106, x = r ? 176 : 120; kid(g, r ? 736 : 64, y + 88, 1.12, ...KIDS[k + 1]); g.fillStyle = c; rrect(g, x, y, 504, 82, 24); g.fill(); g.beginPath(); if (r) { g.moveTo(676, y + 26); g.lineTo(704, y + 42); g.lineTo(676, y + 56); } else { g.moveTo(124, y + 26); g.lineTo(96, y + 42); g.lineTo(124, y + 56); } g.fill(); g.fillStyle = '#23232b'; g.font = 'italic 500 40px ' + FS; g.fillText(t, x + 252, y + 43); });
  }, { ss: 1.3 });
}
// what Rabbi Meir did, as a thing to do
function texKeep() {
  return canvasTex(800, 640, (g, w, h) => {
    const oval = (x, y, a, b, f, t) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, t || 0, 0, TAU); g.fill(); }; g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#dff0d8'; g.fillRect(24, 150, 368, 466); g.fillStyle = '#f8dfd6'; g.fillRect(408, 150, 368, 466); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; g.font = '600 56px ' + FS; g.fillText('Read like Rabbi Meir', w / 2, 54); g.fillStyle = '#7a705c'; g.font = 'italic 500 31px ' + FS; g.fillText('He ate the fruit and threw away the peel.', w / 2, 110);
    oval(208, 318, 108, 102, '#a3223f'); oval(208, 318, 96, 90, '#f6dfb4'); for (let c = 0; c < 6; c++) { const a = c / 6 * TAU + 0.3; for (let k = 0; k < 9; k++) { const d = 24 + (k % 3) * 23, b = a + ((k * 5) % 9 - 4) * 0.09; oval(208 + Math.cos(b) * d, 318 + Math.sin(b) * d * 0.94, 9.6, 7.6, k % 2 ? '#c2334a' : '#d9485a', b); } }
    for (const [x, y, r] of [[530, 330, -0.5], [646, 300, 0.5], [600, 392, 0.1]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#a3223f'; g.beginPath(); g.moveTo(-62, -18); g.quadraticCurveTo(0, 74, 62, -18); g.quadraticCurveTo(0, 24, -62, -18); g.fill(); g.strokeStyle = '#f0cf9c'; g.lineWidth = 7; g.beginPath(); g.moveTo(-56, -16); g.quadraticCurveTo(0, 26, 56, -16); g.stroke(); g.restore(); }
    track(g, 3); g.font = '600 46px ' + FL; g.fillStyle = '#1c7a4f'; g.fillText('THE FRUIT', 208, 188); g.fillStyle = '#b23e38'; g.fillText('THE PEEL', 592, 188); track(g, 0); g.fillStyle = '#23232b'; g.font = 'italic 500 40px ' + FS; g.fillText('What is worth', 208, 486); g.fillText('keeping?', 208, 532); g.fillText('What will you', 592, 486); g.fillText('leave behind?', 592, 532); g.fillStyle = '#7a705c'; g.font = '500 23px ' + FS; g.fillText('Hagigah 15b', 592, 588);
  }, { ss: 1.3 });
}
// Avot 1:6
function texFriend() {
  return canvasTex(800, 640, (g, w, h) => {
    g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#17357f'; g.lineWidth = 6; g.strokeRect(20, 20, w - 40, h - 40); g.lineWidth = 2; g.strokeRect(32, 32, w - 64, h - 64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    [['עֲשֵׂה לְךָ רַב,', '#17357f'], ['וּקְנֵה לְךָ חָבֵר,', '#c2452f'], ['וֶהֱוֵי דָן אֶת כָּל הָאָדָם לְכַף זְכוּת', '#17357f']].forEach(([t, c], k) => { g.fillStyle = c; fit(g, t, 690, 700, k < 2 ? 78 : 60, FH); g.fillText(t, w / 2, 104 + k * 94); }); g.direction = 'ltr'; g.fillStyle = '#c99a3c'; g.fillRect(w / 2 - 60, 364, 120, 4); g.fillStyle = '#23232b'; g.font = 'italic 500 41px ' + FS; ['Find yourself a teacher,', 'get yourself a friend,', 'and give everyone the benefit of the doubt.'].forEach((t, k) => { fit(g, t, 700, 'italic 500', 41, FS); g.fillText(t, w / 2, 412 + k * 50); }); g.fillStyle = '#7a705c'; g.font = '500 27px ' + FS; g.fillText('Pirkei Avot 1:6', w / 2, 574);
  }, { ss: 1.4 });
}
function texPairs() {
  return canvasTex(800, 640, (g, w, h) => {
    g.fillStyle = '#f3ead2'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c7a4f'; g.fillRect(0, 0, w, 92); g.fillStyle = '#fbf8ef'; g.textAlign = 'center'; g.textBaseline = 'middle'; track(g, 5); g.font = '600 58px ' + FL; g.fillText('TODAY’S PARTNERS', w / 2, 49); track(g, 0);
    for (let k = 0; k < 6; k++) { const x = 34 + (k % 3) * 248, y = 116 + Math.floor(k / 3) * 226; g.fillStyle = ['#dbe8f4', '#f8dfd6', '#faeac6', '#dff0d8', '#e9ddf2', '#d8eeee'][k]; rrect(g, x, y, 236, 206, 14); g.fill(); kid(g, x + 74, y + 184, 2.1, ...KIDS[k], [[-18, -24], [20, -32]]); kid(g, x + 162, y + 184, 2.1, ...KIDS[(k + 1 + (k > 2 ? 1 : 0)) % 6], [[-20, -32], [18, -24]]); }
    g.fillStyle = '#23232b'; g.font = 'italic 500 38px ' + FS; g.fillText('Somebody new every Monday', w / 2, 594);
  }, { ss: 1.3 });
}
// the fifth grade's heroes: a figure's gifts and flaws, both told honestly
function texHero(i) {
  return canvasTex(480, 640, (g, w, h) => {
    const [n, a, b, bg] = [['Moses', 'He stood up to Pharaoh for people who could not.', 'He lost his temper and struck the rock.', '#cfe3ee'], ['Miriam', 'She watched over her brother, and led the singing at the sea.', 'She spoke against her brother and his wife.', '#f8dfd6'], ['King David', 'He was brave, and he wrote songs we still sing.', 'He used his power to take what was not his.', '#e9ddf2'], ['Thomas Jefferson', 'He wrote that all men are created equal.', 'He enslaved hundreds of people.', '#e4e8d2']][i];
    g.fillStyle = '#fdfbf4'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(16, 16, w - 32, 226); g.save(); g.beginPath(); g.rect(16, 16, w - 32, 226); g.clip(); if (i < 2) { g.fillStyle = '#6fa9cc'; g.fillRect(16, 178, w - 32, 70); g.strokeStyle = '#fff'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); for (let x = 16; x <= w - 16; x += 8) g.lineTo(x, 190 + k * 18 + Math.sin(x * 0.07 + k) * 4); g.stroke(); } g.fillStyle = '#e3cf9f'; g.beginPath(); g.ellipse(w / 2, 246, 120, 26, 0, 0, TAU); g.fill(); } else { g.fillStyle = i === 2 ? '#c9b3dc' : '#b9c69a'; g.beginPath(); g.ellipse(w / 2, 256, 260, 52, 0, 0, TAU); g.fill(); } hero(g, i, w / 2, 236, 2.35); g.restore();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; fit(g, n, 440, 600, 50, FS); g.fillText(n, w / 2, 278); [['WE ADMIRE', a, '#1c7a4f', '#e6f3e0'], ['WE REJECT', b, '#b23e38', '#fbe6e0']].forEach(([t, s, c, f], k) => { const y = 314 + k * 158; g.fillStyle = f; g.fillRect(16, y, w - 32, 148); g.fillStyle = c; g.fillRect(16, y, 8, 148); track(g, 2); g.font = '600 30px ' + FL; g.fillText(t, w / 2, y + 24); track(g, 0); g.fillStyle = '#23232b'; g.font = '500 31px ' + FS; wrapText(g, s, w / 2, y + 90, 410, 35); });
  }, { ss: 1.4 });
}
// ----- the hall
// a rose as a child draws it, more closely each time (n from 0 to 4)
function drawRose(g, x, y, k, n) {
  g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; const leaf = (px, py, a, s, vein) => { g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = '#3aa565'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(24 * s, -20 * s, 54 * s, 0); g.quadraticCurveTo(24 * s, 20 * s, 0, 0); g.fill(); if (vein) { g.strokeStyle = '#1f6f42'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(48 * s, 0); for (let q = 1; q < 4; q++) for (const e of [-1, 1]) { g.moveTo(q * 11 * s, 0); g.lineTo((q * 11 + 8) * s, e * 8 * s); } g.stroke(); } g.restore(); };
  g.strokeStyle = '#2f8f57'; g.lineWidth = n < 2 ? 9 : 7; g.beginPath(); g.moveTo(0, 40); if (n) g.quadraticCurveTo(-14, 120, 4, 196); else g.lineTo(0, 196); g.stroke();
  if (n > 0) { leaf(-5, 112, -0.5, 1, n > 2); leaf(-7, 134, PI + 0.5, 0.95, n > 2); } if (n > 2) { g.fillStyle = '#7a4a2a'; for (const [ty, e] of [[78, 1], [96, -1], [152, 1], [170, -1]]) { const tx = -6 + Math.abs(ty - 118) * 0.06; g.beginPath(); g.moveTo(tx, ty - 6); g.lineTo(tx + e * 14, ty - 8); g.lineTo(tx, ty + 5); g.fill(); } }
  if (n < 2) { g.strokeStyle = '#cf2e3c'; g.lineWidth = 9; g.beginPath(); for (let k2 = 0; k2 < 26; k2++) { const a = k2 * 2.55, d = 40 + (k2 * 7 % 11); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.stroke(); }
  else if (n === 2) { g.fillStyle = '#f6c9cc'; g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.fill(); g.strokeStyle = '#cf2e3c'; g.lineWidth = 8; g.beginPath(); for (let t = 0; t < 19; t += 0.2) g.lineTo(Math.cos(t) * (3 + t * 2.8), Math.sin(t) * (3 + t * 2.7)); g.stroke(); }
  else { if (n > 3) for (let q = 0; q < 5; q++) { const a = 0.35 + q * 0.6; g.fillStyle = '#2f8f57'; g.beginPath(); g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); g.lineTo(Math.cos(a - 0.12) * 50, Math.sin(a - 0.12) * 50); g.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); g.lineTo(Math.cos(a + 0.12) * 50, Math.sin(a + 0.12) * 50); g.fill(); }
    [[6, 34, 31, '#dc4450'], [5, 21, 25, '#cf2e3c'], [4, 10, 17, '#b82538']].forEach(([m, d, s, c], r) => { for (let q = 0; q < m; q++) { const a = q / m * TAU + r * 0.55; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a); g.fillStyle = c; g.strokeStyle = '#7f1626'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, 0, s * 0.82, s, 0, 0, TAU); g.fill(); g.stroke(); if (n > 3) { g.strokeStyle = 'rgba(255,220,220,.55)'; g.beginPath(); g.arc(-s * 0.2, 0, s * 0.72, -0.8, 0.8); g.stroke(); } g.restore(); } });
    g.strokeStyle = '#7f1626'; g.lineWidth = 3; g.beginPath(); for (let t = 0; t < 9; t += 0.25) g.lineTo(Math.cos(t) * t * 1.3, Math.sin(t) * t * 1.3); g.stroke(); }
  g.restore();
}
function texRoseLook(n) {
  const T = [['Monday', 'It is red.'], ['Tuesday', 'It has leaves.'], ['Wednesday', 'It goes around and around.'], ['Thursday', 'It has thorns. Ouch.'], ['Friday', 'It is folded up inside.']][n];
  return canvasTex(300, 380, (g, w, h) => { g.fillStyle = '#fdfaf0'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; track(g, 2); g.font = '600 27px ' + FL; g.fillText(T[0].toUpperCase(), w / 2, 28); track(g, 0); drawRose(g, w / 2, 122, 0.95, n); g.fillStyle = '#23232b'; fit(g, T[1], 276, 'italic 500', 30, FS); g.fillText(T[1], w / 2, 348); }, { ss: 1.8 });
}
// the five-year-old's rose on the easel, with what was seen written beside it
function texRoseStudy() {
  return canvasTex(384, 480, (g, w, h) => { g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, w, h); drawRose(g, 178, 150, 1.42, 4); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; g.font = 'italic 600 29px ' + FS; const note = (t, x, y, a, b, c, d) => { g.fillText(t, x, y); g.strokeStyle = '#8a93a8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }; note('folded', 326, 48, 292, 58, 206, 132); note('thorn', 316, 402, 282, 396, 212, 368); note('leaf', 48, 262, 62, 278, 98, 296); g.fillStyle = '#c2334a'; g.font = 'italic 600 32px ' + FS; g.fillText('Mika, age 5', 82, 446); }, { ss: 2 });
}
// a compass for people who are searching: it lies in the floor with its north to the north wall
function texCompass() {
  return canvasTex(1024, 1024, (g, w) => {
    const c = w / 2, ring = (r, t, f) => { g.strokeStyle = f; g.lineWidth = t; g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); }; g.fillStyle = '#e9d3a6'; g.beginPath(); g.arc(c, c, 506, 0, TAU); g.fill(); ring(497, 18, '#17357f'); ring(478, 5, '#c99a3c'); ring(388, 6, '#17357f');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#17357f'; g.font = '600 62px ' + FL; const t = 'LOOK AGAIN  ·  ASK AGAIN  ·  BEGIN AGAIN  ·  ', W = [...t].map(q => g.measureText(q).width + 9), sum = W.reduce((a, b) => a + b); let q = 0; [...t].forEach((ch, i) => { g.save(); g.translate(c, c); g.rotate((q + W[i] / 2) / sum * TAU - 0.95); g.fillText(ch, 0, -433); g.restore(); q += W[i]; });
    const star = (n, off, R, r, a, b) => { for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const u = (k + off) / n * TAU - HP, v = u + s * PI / n * (n > 4 ? 1 : 0.5) ; g.fillStyle = s > 0 ? a : b; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(u) * R, c + Math.sin(u) * R); g.lineTo(c + Math.cos(v) * r, c + Math.sin(v) * r); g.fill(); } };
    star(8, 0.5, 200, 66, '#c99a3c', '#a87a2a'); star(4, 0.5, 236, 84, '#1c7a4f', '#2f9a68'); star(4, 0, 268, 92, '#17357f', '#3b63b8'); ring(34, 10, '#c99a3c'); g.fillStyle = '#c2334a'; g.beginPath(); g.arc(c, c, 27, 0, TAU); g.fill();
    [['N', 'צָפוֹן', 0, -1], ['E', 'מִזְרָח', 1, 0], ['S', 'דָּרוֹם', 0, 1], ['W', 'מַעֲרָב', -1, 0]].forEach(([a, b, x, y]) => { const px = c + x * 326, py = c + y * 326; g.fillStyle = '#17357f'; g.font = '600 64px ' + FL; g.fillText(a, px, py - 24); g.direction = 'rtl'; g.font = '700 40px ' + FH; g.fillText(b, px, py + 30); g.direction = 'ltr'; });
  }, { ss: 1.5 });
}
// the first draft of an ending, a middle one, and the last
function texDraft(k) {
  return canvasTex(300, 372, (g, w, h) => {
    g.fillStyle = '#fdfaf0'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#17357f'; g.font = '600 28px ' + FL; g.fillText('DRAFT ' + [1, 12, 47][k], 22, 30); g.fillStyle = '#23232b'; g.font = '500 ' + (k > 1 ? 31 : 26) + 'px ' + FS;
    const L = [['It was a really, really', 'very sad day and I was', 'extremely sad about it', 'and it rained a lot', 'and that was the end.'], ['It was a sad day.', 'I said goodbye to him', 'and I walked back', 'home. It rained and', 'I was very wet.'], ['I said goodbye.', 'Then I walked home', 'in the rain.']][k]; L.forEach((t, i) => g.fillText(t, 22, 84 + i * (k > 1 ? 48 : 44)));
    g.strokeStyle = '#c2334a'; g.lineWidth = 4; g.lineCap = 'round'; const cut = (x, y, x2) => { g.beginPath(); g.moveTo(x, y + 3); g.lineTo(x2, y - 3); g.stroke(); }; if (k === 0) { cut(84, 84, 262); cut(22, 128, 120); cut(22, 172, 250); cut(22, 260, 250); g.fillStyle = '#c2334a'; g.font = 'italic 600 28px ' + FS; g.fillText('What did you do?', 40, 322); } if (k === 1) { cut(22, 84, 200); cut(110, 260, 260 - 60); g.fillStyle = '#c2334a'; g.font = 'italic 600 28px ' + FS; g.fillText('Closer!', 120, 322); }
  }, { ss: 1.4 });
}
function texNoticed() {
  return canvasTex(640, 680, (g, w, h) => {
    g.fillStyle = '#fdf9ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c7a4f'; g.fillRect(0, 0, w, 112); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fbf8ef'; track(g, 2); g.font = '600 52px ' + FL; g.fillText('WHAT DID YOU NOTICE TODAY?', w / 2, 60); track(g, 0);
    [['My shadow got short at lunch.', '#f7e27a'], ['The pond has a skin.', '#cfe6f5'], ['Rain has a smell before it comes.', '#f8cfd0'], ['Ants share.', '#d3ecc8'], ['Pearl hums when she reads.', '#e4d6f2'], ['The bell is flat today.', '#fbd9ae']].forEach(([t, c], k) => { g.save(); g.translate(168 + (k % 2) * 304, 208 + Math.floor(k / 2) * 180); g.rotate([-0.05, 0.04, 0.03, -0.04, -0.02, 0.05][k]); g.fillStyle = 'rgba(60,45,20,.18)'; g.fillRect(-128, -72, 264, 156); g.fillStyle = c; g.fillRect(-134, -78, 268, 156); g.fillStyle = '#23232b'; g.font = 'italic 600 37px ' + FS; wrapText(g, t, 0, 0, 236, 41); g.restore(); });
  }, { ss: 1.4 });
}
// the chalkboard outside the front door
function texSandwich() {
  return canvasTex(400, 608, (g, w, h) => {
    g.fillStyle = '#26332e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f7e27a'; g.direction = 'rtl'; g.font = '700 78px ' + FH; g.fillText('שָׁלוֹם!', w / 2, 84); g.direction = 'ltr'; g.fillStyle = '#fbf8ef'; track(g, 2); g.font = '600 50px ' + FL; g.fillText('THIS WEEK', w / 2, 162); track(g, 0);
    g.font = 'italic 500 36px ' + FS; [['Every day', 'Morning Salon', '#cfe6f5'], ['Thursday', 'Borrow a book', '#f8cfd0'], ['Friday', 'Kabbalat Shabbat', '#d3ecc8']].forEach(([a, b, c], k) => { const y = 226 + k * 92; g.fillStyle = c; g.font = '600 31px ' + FL; g.fillText(a.toUpperCase(), w / 2, y); g.fillStyle = '#fbf8ef'; g.font = 'italic 500 38px ' + FS; g.fillText(b, w / 2, y + 38); });
    g.fillStyle = '#f7e27a'; g.font = 'italic 600 40px ' + FS; g.fillText('The door is open.', w / 2, 536);
  }, { ss: 1.4 });
}
// three posters for the column in the street
function texColonne() {
  return [['#1f3f95', '#f7e27a', ['SALON', 'du matin'], 'the door is open'], ['#b23e38', '#fbf8ef', ['UNE ROSE', 'est une rose'], 'est une rose'], ['#1e4f37', '#cdeccf', ['LA LUMIÈRE', 'verte'], 'reach, and reach again']].map(([bg, fg, t, sub], k) => canvasTex(280, 700, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.font = '700 48px ' + FL; g.fillText(t[0], w / 2, 92); g.font = 'italic 500 42px ' + FS; g.fillText(t[1], w / 2, 146); g.font = 'italic 500 27px ' + FS; g.fillText(sub, w / 2, h - 58);
    if (k === 0) { g.fillRect(w / 2 - 62, 260, 124, 270); g.fillStyle = '#e9a23b'; g.fillRect(w / 2 - 48, 276, 96, 254); g.fillStyle = bg; g.beginPath(); g.moveTo(w / 2 - 48, 276); g.lineTo(w / 2 - 6, 300); g.lineTo(w / 2 - 6, 540); g.lineTo(w / 2 - 48, 530); g.fill(); }
    else if (k === 1) drawRose(g, w / 2, 380, 1.5, 4);
    else { for (let i = 4; i; i--) { g.fillStyle = 'rgba(120,240,160,' + (0.12 + (4 - i) * 0.14) + ')'; g.beginPath(); g.arc(w / 2, 330, i * 28, 0, TAU); g.fill(); } g.fillStyle = '#eafff0'; g.beginPath(); g.arc(w / 2, 330, 18, 0, TAU); g.fill(); g.strokeStyle = fg; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); for (let x = 40; x <= w - 40; x += 5) g.lineTo(x, 500 + i * 26 + Math.sin(x / 16 + i) * 6); g.stroke(); } }
  }, { ss: 1.4 }));
}
