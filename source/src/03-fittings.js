/* ---------- walls, windows, roofs ---------- */
const H = 3.6, T = 0.3;

// ax 'x': runs along x at z = c.  ax 'z': runs along z at x = c.
function wall(ax, c, a, b, ops, o) {
  ops = (ops || []).slice().sort((p, q) => p.at - q.at); o = o || {};
  const top = (o.top || H) - (ax === 'z' ? 0.012 : 0), y0 = o.y0 === undefined ? -0.05 : o.y0, col = o.color || C.wall, th = o.t || T;
  const seg = (s, e, yb, yt) => {
    if (e - s < 0.02 || yt - yb < 0.02) return;
    const m = (s + e) / 2, L = e - s;
    if (ax === 'x') box(m, yb, c, L, yt - yb, th, col); else box(c, yb, m, th, yt - yb, L, col);
  };
  let cur = a;
  for (const op of ops) {
    const s = op.at - op.w / 2, e = op.at + op.w / 2;
    seg(cur, s, y0, top); if (op.y0 > 0) seg(s, e, y0, op.y0); seg(s, e, op.y1, top); cur = e;
  }
  seg(cur, b, y0, top);
  if (!o.noCap) { const m = (a + b) / 2, L = b - a + 0.1; if (ax === 'x') box(m, top, c, L, 0.07, th + 0.12, C.stone); else box(c, top, m, th + 0.12, 0.07, L, C.stone); }
}
function alongWall(ax, c) { return (u, y, wu, hh, dn, depth, col, b) => { if (ax === 'x') box(u, y, c + dn, wu, hh, depth, col, 0, b); else box(c + dn, y, u, depth, hh, wu, col, 0, b); }; }
// frame, glazing bars, sill and shutters for a real opening. side: which way is outdoors (+1 / -1 along the wall normal, 0 = interior)
function windowFit(ax, c, u, w, y0, y1, side, o) {
  o = o || {};
  const put = alongWall(ax, c), fc = o.frame || C.white, t = 0.07, hg = y1 - y0;
  put(u - w / 2 + t / 2, y0, t, hg, 0, 0.1, fc); put(u + w / 2 - t / 2, y0, t, hg, 0, 0.1, fc);
  put(u, y0, w, t, 0, 0.1, fc); put(u, y1 - t, w, t, 0, 0.1, fc);
  put(u, y0, 0.045, hg, 0, 0.06, fc); put(u, y0 + hg * 0.62, w, 0.045, 0, 0.06, fc);
  if (side) {
    put(u, y0 - 0.07, w + 0.24, 0.07, side * (T / 2 + 0.075), 0.15, C.stone);   // the sill starts at the wall face: its top is level with the opening's own ledge and must not lie over it
    if (!o.noShutter) for (const s of [-1, 1]) put(u + s * (w * 0.75 + 0.03), y0, w * 0.5, hg, side * (T / 2 + 0.03), 0.05, o.shutter || C.shutter);
  }
}
// a window on a block we never enter: dark by day, lit at dusk
function blindWin(ax, c, u, w, y0, y1, side, o) {
  o = o || {};
  const put = alongWall(ax, c), hg = y1 - y0, t = 0.06, f = side * (T / 2 + 0.02);
  put(u, y0 + 0.02, w - 0.04, hg - 0.04, side * (T / 2 + 0.008), 0.016, 0xffffff, R() < (o.lit === undefined ? 0.6 : o.lit) ? WL : WD);   // the pane sits inside the frame's outline, not edge to edge with it
  put(u - w / 2 + t / 2, y0, t, hg, f, 0.04, C.white); put(u + w / 2 - t / 2, y0, t, hg, f, 0.04, C.white);
  put(u, y0, w, t, f, 0.04, C.white); put(u, y1 - t, w, t, f, 0.04, C.white);
  put(u, y0, 0.04, hg, f, 0.035, C.white); put(u, y0 + hg * 0.62, w, 0.04, f, 0.035, C.white);
  put(u, y0 - 0.07, w + 0.24, 0.07, side * (T / 2 + 0.05), 0.2, C.stone);
  if (!o.noShutter) for (const s of [-1, 1]) put(u + s * (w * 0.75 + 0.03), y0, w * 0.5, hg, side * (T / 2 + 0.03), 0.05, C.shutter);
}
function dado(ax, c, a, b, side, color, hg) { alongWall(ax, c)((a + b) / 2, 0, b - a, hg || 1.15, side * (T / 2 + 0.012), 0.024, color); }
const BEAMS = [];   // the roof beams at ceiling height, [x1, x2, z]: what a hanging lamp can hang from
function beamsX(x1, x2, zs, o) { o = o || {}; for (const z of zs) { box((x1 + x2) / 2, (o.y || H) - 0.14, z, x2 - x1, 0.26, 0.2, o.color || C.beam); if (!o.y) BEAMS.push([x1, x2, z]); } }
function flatRoof(x1, z1, x2, z2) {
  const y = H + 0.07, mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
  box(mx, y, mz, x2 - x1 + 0.3, 0.14, z2 - z1 + 0.3, C.zinc);
  const n = Math.max(2, Math.floor((x2 - x1) / 1.3));
  for (let i = 1; i < n; i++) box(x1 + i * (x2 - x1) / n, y + 0.14, mz, 0.05, 0.04, z2 - z1 + 0.2, C.zincD);
}
function mansard(x1, z1, x2, z2, o) {
  o = o || {};
  const y = H + 0.07, hh = o.h || 1.7, i = Object.assign({ s: 1, n: 1, w: 1, e: 1 }, o.inset);
  box((x1 + x2) / 2, y, (z1 + z2) / 2, x2 - x1 + 0.34, 0.12, z2 - z1 + 0.34, C.stone);
  const yb = y + 0.12, yt = yb + hh, ax1 = x1 + i.w, ax2 = x2 - i.e, az1 = z1 + i.n, az2 = z2 - i.s;
  quad3([x1, yb, z2], [x2, yb, z2], [ax2, yt, az2], [ax1, yt, az2], C.zinc);
  quad3([x2, yb, z1], [x1, yb, z1], [ax1, yt, az1], [ax2, yt, az1], C.zinc);
  quad3([x1, yb, z1], [x1, yb, z2], [ax1, yt, az2], [ax1, yt, az1], C.zincD);
  quad3([x2, yb, z2], [x2, yb, z1], [ax2, yt, az1], [ax2, yt, az2], C.zincD);
  quad3([ax1, yt, az2], [ax2, yt, az2], [ax2, yt, az1], [ax1, yt, az1], C.zincD);
  return { yb, yt };
}
// A glasshouse roof over one bay: eaves along z at x1 and x2, a ridge down the middle, glazed gables at z1 and z2.
// The ironwork is ordinary lit geometry. The glass is collected in ROOF and drawn as one clear, two-sided sheet
// (06-app.js): pale enough to see the room through, with slanted glints so that it reads as glass from both sides.
// o.y: the height the glass starts at (the top of the walls by default); o.noEave: -1 or 1, the side whose eave plate
// a neighbouring bay draws; o.plainEnd: -1 or 1, the gable (north or south) that carries no finial.
const PITCH = 0.45;
let roofSeed = 0;
function glassGable(x1, x2, z1, z2, o) {
  o = o || {};
  const yg = o.y || H + 0.12, half = (x2 - x1) / 2, xm = (x1 + x2) / 2, rise = half * PITCH, th = Math.atan(PITCH), cs = Math.cos(th), sn = Math.sin(th);
  const len = z2 - z1, zm = (z1 + z2) / 2, sl = half / cs, col = o.color || C.white, yr = yg + rise;
  // a bar lying in a slope: s -1 the west slope, +1 the east one; f 0 at the eave, 1 at the ridge
  const inSlope = (s, f, z, along, h, d, b) => box(xm + s * half * (1 - f) - s * sn * h / 2, yg + rise * f - cs * h / 2, z, along, h, d, col, [0, 0, -s * th], b);
  const bays = Math.max(2, Math.round(len / 1.15));
  for (const s of [-1, 1]) {
    for (let i = 0; i <= bays; i++) {
      const end = i === 0 || i === bays, main = end || i % 3 === 0;
      inSlope(s, 0.5, end ? (i ? z2 - 0.04 : z1 + 0.04) : z1 + i * len / bays, sl, main ? 0.08 : 0.045, end ? 0.08 : (main ? 0.06 : 0.032), main ? S : SN);   // only the principal rafters throw a shadow: a hairline shadow breaks up into dots
    }
    inSlope(s, 0.52, zm, 0.045, 0.05, len - 0.1, SN);
    if (o.noEave !== s) box(xm + s * half, yg - 0.08, zm, 0.12, 0.11, len, col);
    const u0 = (roofSeed++ * 0.37) % 1, u1 = u0 + len / 22, xe = xm + s * half;
    glassQuad([xe, yg, z1], [xe, yg, z2], [xm, yr, z2], [xm, yr, z1], u0, u1);
  }
  box(xm, yr - 0.07, zm, 0.09, 0.12, len + 0.06, col);
  [z1 + 0.04, z2 - 0.04].forEach((zg, k) => {
    box(xm, yg - 0.05, zg, 2 * half, 0.08, 0.07, col);
    box(xm, yg, zg, 0.06, rise - 0.04, 0.06, col);
    for (const s of [-1, 1]) box(xm + s * half * 0.5, yg, zg, 0.045, rise * 0.5 - 0.03, 0.045, col);
    glassTri([x1, yg, zg], [x2, yg, zg], [xm, yr, zg]);
    if (o.plainEnd !== (k ? 1 : -1)) { cyl(xm, yr + 0.05, zg, 0.035, 0.34, col, { seg: 6, top: 0.008 }); ico(xm, yr + 0.1, zg, 0.06, 0.06, 0.06, col, { d: 1 }); }
  });
}
// two bays side by side under one valley
function glassPair(x1, x2, z1, z2, o) { const m = (x1 + x2) / 2; glassGable(x1, m, z1, z2, Object.assign({ noEave: 1 }, o)); glassGable(m, x2, z1, z2, o); }
/* ---------- doors ---------- */
// A closed door in a wall we never go through: architrave, panelled leaf, kick plate, lever, and a plaque over it.
// ax, c: the wall, as in wall(). u: the door's centre along it. side: the face it hangs on (+1 / -1 along the wall's
// normal). Every part starts at the wall and stands prouder than whatever lines the wall there (a dado, the gallery's
// cloth, a skirting), so that lining simply runs on behind the door.
// o.sign: the plaque's words, o.sw and o.sh its size, o.tex its canvas; o.skin: how far the lining stands off the
// wall at the plaque's height; o.hinge: -1 or 1, the end the lever is not at.
function closedDoor(ax, c, u, side, o) {
  o = o || {};
  const w = o.w || 0.9, h = o.h || 2.1, f = T / 2, put = alongWall(ax, c), col = o.color || C.blue, k = o.hinge || 1, pw = w - 0.26;
  const slab = (uu, y, wu, hh, d0, d1, cl, b) => put(uu, y, wu, hh, side * (f + (d0 + d1) / 2), d1 - d0, cl, b);   // from d0 to d1 off the wall's face
  for (const s of [-1, 1]) slab(u + s * (w / 2 + 0.035), 0, 0.07, h, 0, 0.066, C.white);
  slab(u, h, w + 0.14, 0.07, 0, 0.066, C.white);
  slab(u, 0.008, w, h - 0.008, 0, 0.054, col);
  // what lies on the leaf stands 6 mm or more off it, and no two of those pieces overlap (test/coplanar.js)
  slab(u, 0.3, pw, 0.62, 0.054, 0.06, C.blueD); slab(u, 1.08, pw, 0.84, 0.054, 0.06, C.blueD);
  slab(u, 0.03, w - 0.04, 0.16, 0.054, 0.06, C.brass);
  const hx = u - k * (w / 2 - 0.085);
  slab(hx, 0.96, 0.05, 0.15, 0.054, 0.062, C.brass); slab(hx, 1.03, 0.03, 0.03, 0.062, 0.09, C.brass); slab(hx + k * 0.045, 1.034, 0.14, 0.022, 0.09, 0.108, C.brass);
  if (o.sign) {
    const sw = o.sw || 1.1, sh = o.sh || 0.3, at2 = c + side * (f + (o.skin || 0)), y = h + 0.17 + sh / 2;
    if (ax === 'x') plaque(o.sign, u, y, at2, sw, sh, side > 0 ? 0 : PI, o.tex); else plaque(o.sign, at2, y, u, sw, sh, side > 0 ? HP : -HP, o.tex);
  }
}
// A glass garage door, rolled up: the door lies overhead on its tracks, inside the room, hung just under the roof
// beams. The wall runs along x at z = c; u, w, h are the opening's centre, width and height; side is +1 if the room
// is south of the wall and -1 if north of it. Nothing of it reaches below head height, and none of it is in the
// solid batch, so it neither stops a walker nor throws a lattice of hairline shadows.
// o.len: how far the tracks run into the room; o.straps: x of the hangers that carry the tracks' ends where no beam
// does, up to o.strapTop. The glass goes into the same clear sheet as the roofs.
function garageDoor(c, u, w, h, side, o) {
  o = o || {};
  const zf = c + side * T / 2, Z = d => zf + side * d, yt = H - 0.14, yb = yt - 0.06, col = o.color || C.blue, steel = C.zinc;
  const r = yt - 0.03 - (h + 0.06), dc = 0.04 + r, yc = h + 0.06, len = o.len || h + 0.7, half = w / 2 + 0.05, d1 = dc, n = Math.round(h / 0.6), m = Math.round(w);
  // a bar between two points of a plane x = const, each given as [distance into the room, height]
  const bar = (x, p, q, th, wd, cl) => {
    const dz = Z(q[0]) - Z(p[0]), dy = q[1] - p[1], a = Math.atan2(-dy, dz);
    box(x, (p[1] + q[1]) / 2 - Math.cos(a) * th / 2, (Z(p[0]) + Z(q[0])) / 2 - Math.sin(a) * th / 2, wd, th, Math.hypot(dz, dy), cl, [a, 0, 0], SN);
  };
  for (const s of [-1, 1]) {
    const x = u + s * (w / 2 + 0.08);
    box(x, 0, Z(0.04), 0.05, yc, 0.06, steel, 0, SN);                                   // up the jamb
    for (let i = 0; i < 3; i++) { const a0 = PI - i * HP / 3, a1 = PI - (i + 1) * HP / 3; bar(x, [dc + r * Math.cos(a0), yc + r * Math.sin(a0)], [dc + r * Math.cos(a1), yc + r * Math.sin(a1)], 0.06, 0.05, steel); }   // round the corner
    box(x, yb, Z((dc + len) / 2), 0.05, 0.06, len - dc, steel, 0, SN);                  // and back under the beams
    box(x, yb - 0.075, Z(len - 0.1), 0.012, 0.075, 0.09, steel, 0, SN);
    cyl(u + s * (half + 0.03) - 0.03, yb - 0.04, Z(len - 0.1), 0.065, 0.06, C.zincD, { rot: [0, 0, -HP], seg: 12, b: SN });
    cyl(u + s * 0.8 - 0.3, yb - 0.04, Z(len - 0.1), 0.042, 0.6, 0x4a4f58, { rot: [0, 0, -HP], seg: 10, b: SN });   // the springs that carry the door's weight
  }
  cyl(u - half - 0.1, yb - 0.04, Z(len - 0.1), 0.018, 2 * half + 0.2, 0xb9c0c8, { rot: [0, 0, -HP], seg: 8, b: SN });
  const reach = Math.max(half + 0.15, ...(o.straps || []).map(x => Math.abs(x - u) + 0.05));
  box(u, yb, Z(len - 0.025), 2 * reach, 0.05, 0.05, steel, 0, SN);
  for (const x of (o.straps || [])) box(x, yb + 0.05, Z(len - 0.025), 0.04, o.strapTop - yb - 0.05, 0.012, steel, 0, SN);
  // the door: n sections, each a row of panes
  for (let i = 0; i <= n; i++) box(u, yb + 0.004, Z(d1 + 0.035 + i * (h - 0.07) / n), 2 * half, 0.045, 0.07, col, 0, SN);
  for (let i = 0; i <= m; i++) box(u - half + 0.03 + i * (2 * half - 0.06) / m, yb + 0.004, Z(d1 + h / 2), 0.06, 0.045, h, col, 0, SN);
  box(u, yb - 0.012, Z(d1 + 0.02), 2 * half, 0.016, 0.03, C.ink, 0, SN);                 // the rubber along its foot
  for (const s of [-1, 1]) box(u + s * 0.16, yb - 0.03, Z(d1 + 0.045), 0.02, 0.034, 0.02, steel, 0, SN);   // its handle, on the lowest rail
  box(u, yb - 0.045, Z(d1 + 0.045), 0.36, 0.018, 0.024, steel, 0, SN);
  const u0 = (roofSeed++ * 0.37) % 1, yg = yb + 0.026, za = Z(d1), zb = Z(d1 + h);
  glassQuad([u - half, yg, za], [u + half, yg, za], [u + half, yg, zb], [u - half, yg, zb], u0, u0 + w / 22);
  // the switch on the wall beside it
  const bx = u + w / 2 + 0.42;
  box(bx, 1.2, Z(0.03), 0.11, 0.19, 0.06, 0x8b929b, 0, SN);
  box(bx, 1.315, Z(0.066), 0.04, 0.04, 0.012, 0x49c46b, 0, SN); box(bx, 1.235, Z(0.066), 0.04, 0.04, 0.012, 0xe2574c, 0, SN);
}
function dormer(x, z, y) { // faces south
  box(x, y, z, 0.95, 1.05, 1.1, C.plaster); box(x, y + 1.05, z, 1.15, 0.1, 1.25, C.zincD);
  box(x, y + 0.18, z + 0.56, 0.6, 0.72, 0.016, 0xffffff, 0, R() < 0.6 ? WL : WD);
}
function chimney(x, z, y) {
  box(x, y, z, 1.5, 1.2, 0.5, 0xc9a37f); box(x, y + 1.2, z, 1.62, 0.1, 0.62, C.stone);
  for (let i = -2; i <= 2; i++) cyl(x + i * 0.3, y + 1.3, z, 0.1, 0.36, C.terra, { seg: 6, top: 0.075 });
}

/* ---------- furniture ---------- */
function table(x, z, w, d, o) {
  o = o || {};
  const h = o.h || 0.74, col = o.color || C.wood, ry = o.ry || 0, b = o.b || S, L = at(x, z, ry);
  box(x, h - 0.05, z, w, 0.05, d, col, ry, b);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = L(sx * (w / 2 - 0.07), sz * (d / 2 - 0.07)); box(p[0], 0, p[1], 0.055, h - 0.05, 0.055, o.leg || col, ry, b); }
}
function roundTable(x, z, r, o) {
  o = o || {};
  const h = o.h || 0.74, col = o.color || C.wood, b = o.b || S;
  cyl(x, h - 0.05, z, r, 0.05, col, { seg: 16, b }); cyl(x, 0, z, 0.055, h - 0.05, o.leg || col, { seg: 6, b }); cyl(x, 0, z, r * 0.45, 0.035, o.leg || col, { seg: 10, b });
}
function chair(x, z, ry, o) {
  o = o || {};
  const s = o.s || 1, col = o.color || C.wood, b = o.b || S, L = at(x, z, ry), sh = 0.45 * s, w = 0.4 * s, e = w / 2 - 0.03;
  box(x, sh - 0.04, z, w, 0.04, w, col, ry, b);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = L(sx * e, sz * e); box(p[0], 0, p[1], 0.035, sz < 0 ? sh + 0.42 * s : sh - 0.04, 0.035, col, ry, b); }
  const p = L(0, -e); box(p[0], sh + 0.24 * s, p[1], w, 0.15 * s, 0.03, o.back || col, ry, b);
}
function stool(x, z, o) {
  o = o || {};
  const h = o.h || 0.46, col = o.color || C.woodL;
  cyl(x, h - 0.04, z, 0.17, 0.04, col, { seg: 10 });
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.4; box(x + Math.cos(a) * 0.11, 0, z + Math.sin(a) * 0.11, 0.03, h - 0.04, 0.03, col); }
}
// a floor cushion: the lower part of the ball is sunk below the floor so it sits flat, with its widest part almost touching the ground
function cushion(x, z, col, s) { s = s || 1; ico(x, 0.035 * s, z, 0.27 * s, 0.085 * s, 0.27 * s, col, { d: 1 }); }
// upholstery: a box with well-rounded edges, w by h by d; (x, z) is its middle and y its underside
const PADE = 0.38;
function pad(x, y, z, w, h, d, color, rot) {
  const u = unit('pad', () => {
    const g = new THREE.IcosahedronGeometry(1, 5), P = g.attributes.position, N = g.attributes.normal, k = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);
    for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i), n = [k(a, 2 - PADE), k(b, 2 - PADE), k(c, 2 - PADE)], l = Math.hypot(n[0], n[1], n[2]); P.setXYZ(i, k(a, PADE), k(b, PADE), k(c, PADE)); N.setXYZ(i, n[0] / l, n[1] / l, n[2] / l); }
    return g;
  });
  tris(u, MX(x, y + h / 2, z, w / 2, h / 2, d / 2, rot), color, S, UNIT_N.pad);
}
function armchair(x, z, ry, col) {
  const L = at(x, z, ry), dark = new THREE.Color(col).multiplyScalar(0.86).getHex();
  let p; box(x, 0.12, z, 0.7, 0.15, 0.72, dark, ry);
  p = L(0, 0.06); pad(p[0], 0.25, p[1], 0.58, 0.19, 0.68, col, ry);
  p = L(0, -0.31); pad(p[0], 0.14, p[1], 0.72, 0.84, 0.2, dark, [-0.09, ry, 0]);
  p = L(0, -0.225); pad(p[0], 0.4, p[1], 0.56, 0.5, 0.15, col, [-0.12, ry, 0]);
  for (const s of [-1, 1]) { p = L(s * 0.35, 0.02); pad(p[0], 0.12, p[1], 0.15, 0.5, 0.78, col, ry); p = L(s * 0.36, 0.02); pad(p[0], 0.5, p[1], 0.2, 0.13, 0.8, col, ry); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { p = L(sx * 0.29, sz * 0.3); cyl(p[0], 0, p[1], 0.02, 0.13, C.woodD, { top: 0.032 }); }
}
function bench(x, z, ry, col) {
  const L = at(x, z, ry); col = col || C.green; let p;
  for (const d of [-0.14, 0, 0.14]) { p = L(0, d); box(p[0], 0.43, p[1], 1.6, 0.035, 0.125, col, ry); }
  for (const h of [0.58, 0.73]) { p = L(0, -0.215); box(p[0], h, p[1], 1.6, 0.11, 0.03, col, ry); }
  // iron ends: two legs, the seat's bearer, a back post and an arm
  for (const s of [-1, 1]) {
    const q = (u, y, d) => { const c = L(s * 0.7 + u, d); return [c[0], y, c[1]]; };
    p = L(s * 0.7, 0); box(p[0], 0.395, p[1], 0.045, 0.03, 0.42, C.ink, ry);
    for (const d of [-0.17, 0.17]) { rod(q(0, 0.41, d), q(0, 0.012, d * 1.25), 0.02, C.ink); p = L(s * 0.7, d * 1.25); box(p[0], 0, p[1], 0.06, 0.014, 0.08, C.ink, ry); }
    p = L(s * 0.7, -0.245); box(p[0], 0.4, p[1], 0.04, 0.47, 0.025, C.ink, ry);
    tube([q(s * 0.075, 0.66, -0.23), q(s * 0.075, 0.67, -0.05), q(s * 0.075, 0.655, 0.14), q(s * 0.075, 0.6, 0.2), q(s * 0.075, 0.41, 0.19)], 0.015, C.ink);
  }
}
function floorLamp(x, z) {
  cyl(x, 0, z, 0.16, 0.03, C.ink, { seg: 10 }); cyl(x, 0.03, z, 0.018, 1.42, C.brass, { seg: 6 });
  cyl(x, 1.42, z, 0.22, 0.28, 0xfff0c4, { seg: 10, top: 0.13, b: G });
}
// The rooms show their timber beams under the glass, so a pendant hangs from a beam: z is one of the room's beam
// lines (beamsX). Beside a beam the cord ends in mid-air, which is what the check below reports (shot.js and ui.js list it).
function pendant(x, z, o) {
  o = o || {};
  const y = o.y || 2.5, col = o.color || C.green;
  if (!BEAMS.some(b => x >= b[0] && x <= b[1] && Math.abs(z - b[2]) < 0.09)) console.error('pendant at ' + x + ', ' + z + ': no roof beam above it');
  box(x, y + 0.22, z, 0.016, H - y - 0.3, 0.016, C.ink, 0, SN); cyl(x, y, z, 0.27, 0.22, col, { seg: 10, top: 0.06, b: SN });
  ico(x, y + 0.02, z, 0.09, 0.09, 0.09, 0xfff2c9, { b: G });
}
function plant(x, z, s) {
  s = s || 1;
  cyl(x, 0, z, 0.19 * s, 0.34 * s, C.terra, { seg: 8, top: 0.25 * s });
  cyl(x, 0.335 * s, z, 0.225 * s, 0.012, 0x4a3526);
  rr(0, 3);   // (once the crown's turn; still drawn, so that everything built after it stays where it was)
  foliage(x, 0.64 * s, z, 0.34 * s, 0.36 * s, 0.34 * s, C.leaf, 0.13 * s, 420);
  foliage(x + 0.13 * s, 0.86 * s, z - 0.06 * s, 0.22 * s, 0.24 * s, 0.22 * s, 0x6aa35f, 0.12 * s, 200);
}
// far: a tree only ever seen from a distance gets fewer, larger leaves
function tree(x, z, s, far) {
  s = s || 1;
  const th = rr(2.3, 3.2) * s, cols = [0x5f9b58, 0x6aa862, 0x548c52, 0x78b06a];
  cyl(x, 0, z, 0.17 * s, th, 0x6b5137, { seg: 6, top: 0.1 * s });
  for (let i = 0; i < 3; i++) { const r = rr(1.3, 1.9) * s; foliage(x + rr(-0.7, 0.7) * s, th + rr(0.3, 1.5) * s, z + rr(-0.7, 0.7) * s, r, r * rr(0.75, 0.95), r, pick(cols), far ? 0.6 : 0.25, far ? 190 : 1500); rr(0, 3); rr(0, 3); rr(0, 3); }
}
function orangeTree(x, z) {
  box(x, 0, z, 0.62, 0.56, 0.62, C.green);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { box(x + sx * 0.3, 0, z + sz * 0.3, 0.07, 0.66, 0.07, C.greenD); ico(x + sx * 0.3, 0.7, z + sz * 0.3, 0.05, 0.05, 0.05, C.greenD); }
  box(x, 0.56, z, 0.55, 0.012, 0.55, 0x4a3526); for (const q of [-1, 1]) { box(x, 0.54, z + q * 0.3, 0.53, 0.05, 0.045, C.greenD); box(x + q * 0.3, 0.54, z, 0.045, 0.05, 0.53, C.greenD); box(x + q * 0.3, 0.02, z, 0.045, 0.05, 0.53, C.greenD); }
  for (const q of [-1, 1]) for (const a of [-0.72, 0.72]) box(x + q * 0.312, 0.27, z, 0.012, 0.05, 0.66, C.greenD, [a, 0, 0]);   // the crossed boards of a Versailles box, on the sides without a plate
  cyl(x, 0.565, z, 0.05, 0.85, 0x6b5137, { seg: 10, top: 0.04 });
  rr(0, 3); foliage(x, 1.72, z, 0.46, 0.44, 0.46, 0x3f7d46, 0.12, 900);
  // seven oranges, evenly spread: equal steps of height and the golden angle between neighbours, each tree turned its own way
  const turn = rr(0, TAU); for (let i = 0; i < 13; i++) R();   // (each orange once drew two numbers: still drawn, so that everything built after stays where it was)
  for (let i = 0; i < 7; i++) { const v = 0.72 - 1.3 * i / 6, a = turn + i * 2.39996, c = Math.sqrt(1 - v * v); ico(x + Math.cos(a) * c * 0.45, 1.72 + v * 0.43, z + Math.sin(a) * c * 0.45, 0.05, 0.05, 0.05, 0xf08a2c); }
}
function lampPost(x, z, o) {
  o = o || {};
  const col = o.color || C.greenD, hgt = o.h || 2.5, k = o.big ? 1.35 : 1;
  cyl(x, 0, z, 0.15, 0.08, col, { seg: 16, top: 0.14 }); cyl(x, 0.08, z, 0.12, 0.22, col, { seg: 16, top: 0.055 }); cyl(x, 0.3, z, 0.045, hgt - 0.3, col, { seg: 12, top: 0.038 }); cyl(x, hgt - 0.42, z, 0.06, 0.035, col, { seg: 14 });
  box(x, hgt, z, 0.3 * k, 0.04, 0.3 * k, col); box(x, hgt + 0.04, z, 0.2 * k, 0.3 * k, 0.2 * k, o.glass || 0xffe7a8, 0, G);
  for (const p of [-1, 1]) for (const q of [-1, 1]) box(x + p * 0.115 * k, hgt + 0.04, z + q * 0.115 * k, 0.022 * k, 0.3 * k, 0.022 * k, col);
  box(x, hgt + 0.04 + 0.3 * k, z, 0.29 * k, 0.022, 0.29 * k, col); cyl(x, hgt + 0.062 + 0.3 * k, z, 0.2 * k, 0.13 * k, col, { seg: 4, top: 0.03, rot: PI / 4, facet: 1 }); ico(x, hgt + 0.09 + 0.43 * k, z, 0.028 * k, 0.034 * k, 0.028 * k, col);
}
// One book on a shelf: a box whose top shows its pages, with a band or a label on many a spine. (x, z) is its middle,
// f how far its spine lies in front of that. The markings have their own random numbers, and stand 5 mm proud.
const BOOKR = rng(1919);
function book(x, y, z, t, h, d, ry, color, b, L, lx, lf) {
  const u = uBox(), m = MX(x, y, z, t, h, d, ry); tris(u.slice(0, 36), m, color, b); tris(u.slice(54), m, color, b); tris(u.slice(36, 54), m, 0xe9dfc6, b);
  const k = BOOKR(), light = color === 0xd9cbb0 || color === 0xe4dccb || color === 0xf2b33d || color === 0xf07fa0, ink = light ? 0x5a3a2c : k < 0.6 ? 0xdcb765 : 0xf2ead6;
  const band = (v, hh, i) => { const w = t / 2 - i, p = L(lx - w, lf + 0.005), q = L(lx + w, lf + 0.005); quad3([p[0], y + v, p[1]], [q[0], y + v, q[1]], [q[0], y + v + hh, q[1]], [p[0], y + v + hh, p[1]], ink, b); };
  if (k < 0.3) { band(h * 0.8, 0.009, 0.002); band(h * 0.16, 0.009, 0.002); }
  else if (k < 0.55) band(h * 0.62, h * 0.17, 0.008);
  else if (k < 0.78) { band(h * 0.36, h * 0.42, t / 2 - 0.006); }
}
// One bin on a shelf: four thin sides, a paper label, and something showing over the rim. (lx, lz) is its middle in the
// shelf's frame L, w, h, d its size, room how much space there is over it, kind what is kept in it (see KINDS).
const KINDS = ['paint', 'paper', 'thread', 'wood', 'found', 'clay'], NATURAL = [0xcfa873, 0xe9dfc6, 0xb98a55, 0xdcc49a], BINR = rng(2727);
function bin(L, lx, lz, y, w, h, d, ry, color, b, kind, room) {
  const k = kind || KINDS[(BINR() * KINDS.length) | 0], P = (dx, dz) => L(lx + dx, lz + dz), r = (a, c) => a + BINR() * (c - a), of = A => A[(BINR() * A.length) | 0];
  if (BINR() < 0.45) color = of(NATURAL);
  let p; for (const s of [-1, 1]) { p = P(0, s * (d / 2 - 0.006)); box(p[0], y, p[1], w, h, 0.012, color, ry, b); p = P(s * (w / 2 - 0.006), 0); box(p[0], y, p[1], 0.012, h, d - 0.024, color, ry, b); }
  p = P(0, d / 2 + 0.003); box(p[0], y + h * 0.4, p[1], Math.min(0.1, w * 0.5), 0.045, 0.006, 0xfbf6e6, ry, b); p = P(0, d / 2 + 0.0085); box(p[0], y + h * 0.4 + 0.018, p[1], Math.min(0.07, w * 0.36), 0.008, 0.005, 0x25406e, ry, b);
  p = P(0, 0); box(p[0], y + h * 0.55, p[1], w - 0.03, 0.01, d - 0.03, 0x8a7355, ry, b);
  const top = y + h * 0.55 + 0.01, hi = h * 0.45 + Math.min(0.085, room - 0.015), n = Math.max(2, Math.round(w / 0.07));
  for (let i = 0; i < n; i++) {
    p = P((i - (n - 1) / 2) * (w - 0.07) / n, r(0, d * 0.3)); const [x, z] = p, c = of(BRIGHT);
    if (k === 'paint') { cyl(x, top, z, 0.026, hi * 0.8, c, { seg: 6, facet: 1, b }); cyl(x, top + hi * 0.8, z, 0.014, hi * 0.2, 0xf7f3ea, { seg: 5, facet: 1, b }); }
    else if (k === 'paper') cyl(x, top, z, 0.024, hi * r(0.75, 1), of([0xfbf6e6, 0xf3d9c8, 0xcfe3f2, 0xdcebc8, c]), { seg: 6, facet: 1, b });
    else if (k === 'thread') { const q = Math.min(0.05, hi / 2); ico(x, top + hi - q, z, q, q, q, c, { facet: 1, d: 1, b }); }
    else if (k === 'wood') box(x, top, z, r(0.02, 0.045), hi * r(0.7, 0.95), 0.03, of([0xd9b27c, 0xb98a55, 0xe4cda0, 0x8a5a2b]), [0, ry, r(-0.12, 0.12)], b);
    else if (k === 'found') { const q = r(0.024, 0.036); ico(x, top + hi - 0.045, z, q * 1.2, q, q, of([0xe9e2d2, 0x9aa3a8, 0xc98f6b, 0x7c8f6a, c]), { facet: 1, b }); }
    else { const q = Math.min(0.045, hi / 2); ico(x, top + hi - q, z, q, q * 0.9, q, of([0xc7673f, 0x8a8f98, 0xd9b26a, 0xb5553a]), { facet: 1, d: 1, b }); }
  }
}
// a pot: a label round its middle, and a lid or a bunch of brushes
function pot(x, y, z, h, color, b, room) {
  cyl(x, y, z, 0.075, h, color, { seg: 12, facet: 1, b }); cyl(x, y + h * 0.3, z, 0.078, h * 0.35, 0xfbf6e6, { seg: 12, facet: 1, b });
  if (BINR() < 0.5) cyl(x, y + h, z, 0.08, 0.018, 0xe4cda0, { seg: 12, facet: 1, b });
  else { cyl(x, y + h, z, 0.066, 0.002, 0x4a3a2c, { seg: 12, facet: 1, b }); for (let i = 0; i < 5; i++) brush(x + (BINR() - 0.5) * 0.07, y + h, z + (BINR() - 0.5) * 0.07, Math.min(0.13, room - 0.03), BRIGHT[(BINR() * 8) | 0], b); }
}
// a paintbrush standing bristles up
function brush(x, y, z, l, color, b) {
  const rot = [(BINR() - 0.5) * 0.4, 0, (BINR() - 0.5) * 0.4], k = f => [x - Math.sin(rot[2]) * l * f, y + l * f, z + Math.sin(rot[0]) * l * f];
  cyl(x, y, z, 0.004, l * 0.66, C.woodL, { seg: 4, rot, b }); let p = k(0.63); cyl(p[0], p[1], p[2], 0.0065, l * 0.13, 0xb9c0c8, { seg: 4, rot, b }); p = k(0.75); cyl(p[0], p[1], p[2], 0.0085, l * 0.25, color, { seg: 4, top: 0.003, rot, b });
}
function shelf(x, z, w, h, ry, o) {
  o = o || {};
  const d = o.d || 0.36, col = o.color || C.woodD, b = o.b || S, L = at(x, z, ry);
  const rows = o.rows || Math.max(2, Math.round(h / 0.42)), gap = (h - 0.06) / rows;
  let p = L(0, -d / 2 + 0.015); box(p[0], 0, p[1], w, h, 0.03, col, ry, b);
  for (const sx of [-1, 1]) { p = L(sx * (w / 2 - 0.02), 0); box(p[0], 0, p[1], 0.04, h, d, col, ry, b); }
  for (let i = 0; i <= rows; i++) box(x, i * gap, z, w - 0.06, 0.035, d, col, ry, b);
  if (o.fill === 'none') return;
  for (let r = 0; r < rows; r++) {
    const y = r * gap + 0.035, mh = gap - 0.06, x1 = w / 2 - 0.06;
    let lx = -w / 2 + 0.06;
    if (o.fill === 'bins') {
      while (lx < x1 - 0.2) {
        const bw = rr(0.24, 0.36);
        if (lx + bw > x1) break;
        p = L(lx + bw / 2, d / 2 - 0.17);
        if (R() < 0.82) { if (R() < 0.3) { const hh = Math.min(mh, 0.2); pot(p[0], y, p[1], hh, pick(BRIGHT), b, gap - 0.035 - hh); } else { const hh = Math.min(mh, rr(0.16, 0.26)); bin(L, lx + bw / 2, d / 2 - 0.17, y, bw - 0.04, hh, 0.26, ry, pick(o.pal || BRIGHT), b, o.kind, gap - 0.035 - hh); } }
        lx += bw;
      }
    } else {
      const pal = o.pal || BOOKS, uni = o.uniform;
      while (lx < x1 - 0.03) {
        if (!uni && R() < 0.05) {
          const g = rr(0.06, 0.22), hb = Math.min(mh, 0.2), a = Math.asin(clamp((g - 0.036) / hb, 0, 0.5));   // where a book is out, the next one leans on its neighbour
          if (a > 0.2 && lx + g < x1) { p = L(lx + hb * Math.sin(a) + 0.015, d / 2 - 0.12); box(p[0], y + 0.015 * Math.sin(a), p[1], 0.03, hb, 0.17, BOOKS[(BOOKR() * BOOKS.length) | 0], [0, ry, a], b); }
          lx += g; continue;
        }
        const sw = 0.56 + (r % 3) * 0.14, set = uni ? Math.floor((lx + w / 2) / sw) : 0, vol = uni ? Math.floor(((lx + w / 2) % sw) / 0.07) : 0, hs = (set * 37 + r * 53) % 11;   // sets, each of one color and height, some with a volume out
        const t = uni ? 0.07 : rr(0.03, 0.07), hh = Math.min(mh, uni ? mh * (0.66 + hs * 0.027) : rr(0.17, 0.31)), dd = uni ? 0.22 : rr(0.14, 0.21);
        if (lx + t > x1) break;
        p = L(lx + t / 2, d / 2 - 0.03 - dd / 2);
        if (uni) pick(pal);   // the draw is kept, so that what follows stays put
        if (uni && vol === (hs * 3) % 8 && hs % 3 === 1) { lx += t; continue; }
        if (uni) box(p[0], y, p[1], t - 0.008, hh, dd, new THREE.Color(pal[(r * 5 + set) % pal.length]).multiplyScalar(0.86 + ((vol * 29 + r * 7 + set * 3) % 8) * 0.045).getHex(), ry, b);
        else book(p[0], y, p[1], t - 0.004, hh, dd, ry, pick(pal), b, L, lx + t / 2, d / 2 - 0.03);
        if (uni) { const q2 = L(lx + t / 2, d / 2 - 0.028); box(q2[0], y + hh * 0.72, q2[1], t - 0.008, 0.025, 0.006, C.brass, ry, b); box(q2[0], y + hh * 0.2, q2[1], t - 0.008, 0.01, 0.006, C.brass, ry, b); box(q2[0], y + hh * 0.52, q2[1], t * 0.42, 0.018, 0.005, 0xc9ad6a, ry, b); }
        lx += t;
      }
    }
  }
}
function easel(x, z, ry, tex, o) {
  o = o || {};
  const L = at(x, z, ry), hh = o.h || 1.6, cw = o.w || 0.6, ch = o.ch || 0.76, lean = -0.16, col = C.woodL, yb = o.yb || 0.62;
  for (const sx of [-1, 1]) { const p = L(sx * 0.3, 0.14); box(p[0], 0, p[1], 0.04, hh, 0.04, col, [lean, ry, sx * 0.07]); }
  let p = L(0, -0.42); box(p[0], 0, p[1], 0.04, hh * 0.98, 0.04, col, [0.2, ry, 0]);
  p = L(0, 0.14 + 0.3 * Math.tan(lean)); box(p[0], 0.28, p[1], 0.66, 0.045, 0.022, col, [lean, ry, 0]);   // the stretcher between the legs
  { const yt = yb + ch * Math.cos(lean) - 0.02, zt = 0.14 + yb * Math.tan(lean) + 0.05 + ch * Math.sin(lean); p = L(0, zt); box(p[0], yt, p[1], 0.09, 0.035, 0.05, C.woodD, [lean, ry, 0]); }   // the clamp over the board
  const zt = 0.14 + yb * Math.tan(lean) + 0.05;
  p = L(0, zt + 0.02); box(p[0], yb - 0.03, p[1], cw + 0.1, 0.03, 0.09, col, ry);
  p = L(0, zt); box(p[0], yb, p[1], cw, ch, 0.025, C.white, [lean, ry, 0]);
  if (tex) {
    const yc = yb + (ch / 2) * Math.cos(lean) - 0.016 * Math.sin(lean), zc = zt + (ch / 2) * Math.sin(lean) + 0.016 * Math.cos(lean);
    p = L(0, zc); tq(tex, p[0], yc, p[1], cw - 0.04, ch - 0.04, ry, { rx: lean });
  }
}
// wall-mounted: (x,z) lies on the wall surface, ry is the way it faces
function plaque(text, x, y, z, w, h, ry, o) {
  const nx = Math.sin(ry), nz = Math.cos(ry);
  box(x + nx * 0.015, y - h / 2, z + nz * 0.015, w, h, 0.03, C.greenD, ry);
  return tq(texPlaque(text, o), x + nx * 0.034, y, z + nz * 0.034, w, h, ry);
}
// A dedication plate ("In honor of ...", texHonor): brass, fixed flat to a wall or to a planter's face. (x, z) lies on
// that surface, y is the plate's middle, w its width (it is three fifths as tall), ry the way it faces. It stands
// 2 cm proud and is not in the solid batch, so it never narrows a walker's way. PLATES lists every one hung, for
// test/free.js, which stands in front of each.
const PLATES = [];
function honorPlate(name, x, y, z, w, ry) {
  const h = w * 0.6, nx = Math.sin(ry), nz = Math.cos(ry);
  PLATES.push({ name, x, z, nx, nz });
  box(x + nx * 0.007, y - h / 2, z + nz * 0.007, w, h, 0.014, 0x8a6a2a, ry, SN);
  return tq(texHonor(name), x + nx * 0.02, y, z + nz * 0.02, w, h, ry, { shine: 26 });
}
function framed(tex, x, y, z, w, h, ry, o) {
  o = o || {};
  const nx = Math.sin(ry), nz = Math.cos(ry), t = o.t === undefined ? 0.045 : o.t;
  box(x + nx * 0.02, y - h / 2 - t, z + nz * 0.02, w + 2 * t, h + 2 * t, 0.04, o.frame || C.woodD, ry);
  return tq(tex, x + nx * 0.044, y, z + nz * 0.044, w, h, ry);
}
function typewriter(x, y, z, ry) {
  const L = at(x, z, ry), F = at(x, z, ry - HP), body = 0x2e4a48, dark = 0x1d2023;
  // the case from the side: [forward, up]
  const side = curveOf([[-0.15, 0.12], [-0.09, 0.145], [-0.02, 0.135], [0.03, 0.085], [0.15, 0.045]], 10).map(p => [p[0], p[1]]);
  cutout([[-0.16, 0.012]].concat(side, [[0.165, 0.012]]), F, y, 0, 0.27, dark);
  for (const s of [-1, 1]) cutout([[-0.17, 0.008]].concat(side.map(p => [p[0] * 1.06, p[1] + 0.022]), [[0.18, 0.008]]), F, y, s * 0.158, 0.046, body);
  let p = L(0, -0.155); box(p[0], y + 0.012, p[1], 0.27, 0.12, 0.03, body, ry);
  // four rows of keys and the space bar
  for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { p = L((k - 4.5) * 0.0245 + (r % 2) * 0.006, 0.135 - r * 0.03); const h = y + 0.062 + r * 0.0165; cyl(p[0], h, p[1], 0.0098, 0.008, k === 0 && r === 1 ? 0xc7463a : 0xf2ecdc, { seg: 6, facet: 1 }); }
  p = L(0, 0.158); box(p[0], y + 0.05, p[1], 0.15, 0.01, 0.012, 0xf2ecdc, ry);
  // the roller in its carriage, the lever that sends it back, two spools of ribbon
  let a = L(-0.2, -0.085), b = L(0.2, -0.085); rod([a[0], y + 0.185, a[1]], [b[0], y + 0.185, b[1]], 0.02, 0x15171a); for (const s of [-1, 1]) { a = L(s * 0.2, -0.085); b = L(s * 0.222, -0.085); rod([a[0], y + 0.185, a[1]], [b[0], y + 0.185, b[1]], 0.025, dark); }
  p = L(0, -0.125); box(p[0], y + 0.155, p[1], 0.38, 0.03, 0.025, 0xb9c0c8, ry); a = L(-0.19, -0.1); b = L(-0.23, 0.0); rod([a[0], y + 0.21, a[1]], [b[0], y + 0.225, b[1]], 0.005, 0xb9c0c8);
  for (const s of [-1, 1]) { p = L(s * 0.075, -0.03); cyl(p[0], y + 0.14, p[1], 0.035, 0.012, 0xb9c0c8, { seg: 14, facet: 1 }); cyl(p[0], y + 0.152, p[1], 0.012, 0.006, 0xc7463a, { seg: 8, facet: 1 }); }
  // the page
  p = L(0, -0.112); box(p[0], y + 0.19, p[1], 0.22, 0.26, 0.003, C.paper, [-0.2, ry, 0]);
  p = L(0, -0.112 - 0.13 * Math.sin(0.2) + 0.006 * Math.cos(0.2)); tq(TX.typed || (TX.typed = texTyped()), p[0], y + 0.19 + 0.13 * Math.cos(0.2) + 0.006 * Math.sin(0.2), p[1], 0.216, 0.255, ry, { rx: -0.2 });
}
function papers(x, y, z, n, ry, o) {
  o = o || {};
  const th = o.th || 0.004;
  for (let i = 0; i < n; i++) box(x + rr(-0.012, 0.012), y + i * th, z + rr(-0.012, 0.012), o.w || 0.22, th, o.d || 0.3, R() < 0.5 ? C.paper : 0xece5d3, (ry || 0) + rr(-0.09, 0.09));
}
function crumple(x, z) { ico(x, 0.045, z, 0.05, 0.045, 0.05, C.paper, { facet: 1, d: 1, rot: [rr(0, 3), rr(0, 3), rr(0, 3)] }); }
function pomegranate(x, y, z, s) { s = s || 1; ico(x, y + 0.065 * s, z, 0.068 * s, 0.065 * s, 0.068 * s, C.pom, { d: 2 }); cyl(x, y + 0.12 * s, z, 0.014 * s, 0.03 * s, 0x7d1a22, { seg: 5, top: 0.026 * s }); }
function vaseWithRose(x, y, z) {
  cyl(x, y, z, 0.055, 0.2, 0x9fc3d6, { seg: 8, top: 0.04, b: GL });
  cyl(x, y + 0.02, z, 0.008, 0.42, 0x2f7d46, { seg: 5 });
  // the bloom: a tight bud, and three rings of petals opening round it
  ico(x, y + 0.475, z, 0.024, 0.036, 0.024, 0xa81f30, { d: 1 }); ico(x, y + 0.437, z, 0.022, 0.014, 0.022, 0x2f7d46, { d: 1 });
  [[4, 0.02, 0.476, 0.026, 0.034, 0.1, 0xb82538], [5, 0.036, 0.468, 0.031, 0.034, 0.4, 0xcf2e3c], [6, 0.052, 0.455, 0.034, 0.032, 0.8, 0xdc4450]].forEach(([n, d, yy, w, h, t, c], r) => { for (let k = 0; k < n; k++) { const a = k / n * TAU + r * 0.5; ico(x + Math.sin(a) * d, y + yy, z + Math.cos(a) * d, w, h, 0.007, c, { d: 1, rot: [t, a, 0] }); } });
  for (const [h, a] of [[0.25, 0.9], [0.32, 3.7], [0.37, 5.4]]) ico(x + Math.sin(a) * 0.045, y + h + 0.02, z + Math.cos(a) * 0.045, 0.02, 0.003, 0.042, 0x3a9150, { d: 1, rot: [-0.4, a, 0] });
}
function candle(x, y, z, b) {
  cyl(x, y, z, 0.05, 0.02, C.brass, { seg: 8, b: b || S }); cyl(x, y + 0.02, z, 0.016, 0.16, C.brass, { seg: 6, b: b || S });
  cyl(x, y + 0.18, z, 0.035, 0.015, C.brass, { seg: 8, b: b || S }); cyl(x, y + 0.195, z, 0.012, 0.16, 0xfbf6e8, { seg: 6, b: b || S });
  ico(x, y + 0.385, z, 0.016, 0.034, 0.016, 0xffd36a, { b: b === GA ? GAG : G });
}
function sailboatModel(b, hull, sailA, sailB) {
  const f = (p, q, r, c) => tris([...p, ...q, ...r], null, c, b), two = (p, q, r, c) => { f(p, q, r, c); f(p, r, q, c); }, quad = (p, q, r, t, c) => { two(p, q, r, c); two(p, r, t, c); };
  // the hull: a cream strake over painted sides that meet at the keel, a planked deck, a flat stern
  const N = 12, st = i => { const t = -1 + 2 * i / N, w = t > -0.15 ? 0.08 * Math.sqrt(Math.max(0, 1 - Math.pow((t + 0.15) / 1.15, 2))) : 0.08 - 0.028 * Math.pow((t + 0.15) / 0.85, 2); return { z: 0.3 * t + 0.02, w, h: 0.05 + 0.018 * t * t, k: -0.035 + 0.045 * Math.pow(Math.max(0, t), 4) }; };
  for (let i = 0; i < N; i++) {
    const a = st(i), c = st(i + 1);
    for (const s of [-1, 1]) {
      quad([s * a.w, a.h, a.z], [s * c.w, c.h, c.z], [s * c.w * 0.97, c.h - 0.016, c.z], [s * a.w * 0.97, a.h - 0.016, a.z], 0xf3ead2);
      quad([s * a.w * 0.97, a.h - 0.016, a.z], [s * c.w * 0.97, c.h - 0.016, c.z], [s * c.w * 0.72, c.k * 0.35, c.z], [s * a.w * 0.72, a.k * 0.35, a.z], hull); quad([s * a.w * 0.72, a.k * 0.35, a.z], [s * c.w * 0.72, c.k * 0.35, c.z], [0, c.k, c.z], [0, a.k, a.z], hull);
      quad([0, a.h - 0.005, a.z], [0, c.h - 0.005, c.z], [s * c.w * 0.98, c.h - 0.005, c.z], [s * a.w * 0.98, a.h - 0.005, a.z], (i & 1) ? 0xc99a5e : 0xbf8f54);
    }
  }
  { const a = st(0); for (const s of [-1, 1]) { quad([0, a.h, a.z], [s * a.w, a.h, a.z], [s * a.w * 0.72, a.k * 0.35, a.z], [0, a.k, a.z], hull); } box(0, -0.02, a.z - 0.017, 0.008, 0.07, 0.024, 0x5a4630, 0, b); }
  cyl(0, 0.045, 0, 0.0085, 0.58, 0x8a6238, { seg: 8, top: 0.005, b }); two([0, 0.622, 0], [0, 0.594, 0], [0.05, 0.606, -0.03], sailB);
  rod([0, 0.128, 0], [0.305, 0.128, 0.112], 0.005, 0x8a6238, b);
  // sails that belly with the wind behind them
  const sail = (foot, clew, head, belly, col) => { const K = 6, row = i => { const s = i / K, m = v => 1 - v, A = foot.map((v, j) => v * m(s) + head[j] * s), B = clew.map((v, j) => v * m(s) + head[j] * s), q = u => A.map((v, j) => v * m(u) + B[j] * u - (j === 2 ? belly * m(s) * 4 * u * m(u) : 0)); return [A, q(0.33), q(0.67), B]; }; for (let i = 0; i < K; i++) { const p = row(i), q = row(i + 1); for (let j = 0; j < 3; j++) { two(p[j], p[j + 1], q[j + 1], i === 2 ? (col === 0xf7f3ea ? hull : 0xf7f3ea) : col); if (i < K - 1) two(p[j], q[j + 1], q[j], i === 2 ? (col === 0xf7f3ea ? hull : 0xf7f3ea) : col); } } };
  sail([0.012, 0.14, 0], [0.3, 0.14, 0.11], [0.008, 0.6, 0], 0.05, sailA); sail([-0.012, 0.12, -0.02], [-0.24, 0.14, 0.06], [-0.008, 0.52, -0.02], 0.045, sailB);
}

/* ---------- parts for bent and cut things: the playground's tubes, slide and spring riders ---------- */
// a round bar from p to q
function rod(p, q, r, color, b) {
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
  cyl(p[0], p[1], p[2], r, l, color, { b, rot: [Math.acos(clamp(dy / l, -1, 1)), Math.atan2(dx, dz), 0] });
}
// a bar bent through the points of P, its corners closed by balls
function tube(P, r, color, b) {
  for (let i = 1; i < P.length; i++) { rod(P[i - 1], P[i], r, color, b); if (i < P.length - 1) ico(P[i][0], P[i][1], P[i][2], r, r, r, color, { b }); }
}
// n points on a smooth curve through P (round again to the first when closed)
const curveOf = (P, n, closed) => new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], p[1], p[2] || 0)), !!closed).getPoints(n).map(v => [v.x, v.y, v.z]);
// a board, w wide and th thick, whose top follows the profile P of [z, y]; it runs along z, centred on x
function bentBoard(x, P, w, th, color) {
  const a = x - w / 2, b = x + w / 2;
  for (let i = 1; i < P.length; i++) {
    const [z0, y0] = P[i - 1], [z1, y1] = P[i];
    quad3([a, y0, z0], [a, y1, z1], [b, y1, z1], [b, y0, z0], color); quad3([a, y0 - th, z0], [b, y0 - th, z0], [b, y1 - th, z1], [a, y1 - th, z1], color);
    quad3([b, y0, z0], [b, y1, z1], [b, y1 - th, z1], [b, y0 - th, z0], color); quad3([a, y0, z0], [a, y0 - th, z0], [a, y1 - th, z1], [a, y1, z1], color);
  }
  const [z0, y0] = P[0], [z1, y1] = P[P.length - 1];
  quad3([a, y0, z0], [b, y0, z0], [b, y0 - th, z0], [a, y0 - th, z0], color); quad3([a, y1, z1], [a, y1 - th, z1], [b, y1 - th, z1], [b, y1, z1], color);
}
// a flat shape sawn from board: P is its outline as [forward, up], L the frame it stands in (at()), side how far it
// lies to the side of that frame's middle, th its thickness
function cutout(P, L, y, side, th, color) {
  if (THREE.ShapeUtils.area(P.map(p => ({ x: p[0], y: p[1] }))) < 0) P = P.slice().reverse();
  const pt = (p, d) => { const q = L(p[0], side + d * th / 2); return [q[0], y + p[1], q[1]]; }, out = [];
  THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), []).forEach(([i, j, k]) => out.push(...pt(P[i], 1), ...pt(P[j], 1), ...pt(P[k], 1), ...pt(P[i], -1), ...pt(P[k], -1), ...pt(P[j], -1)));
  tris(out, null, color, S);
  P.forEach((p, i) => { const q = P[(i + 1) % P.length]; quad3(pt(p, 1), pt(p, -1), pt(q, -1), pt(q, 1), color); });
}
