/* ---------- small utilities ---------- */
const $ = s => document.querySelector(s);
const PI = Math.PI, TAU = PI * 2, HP = PI / 2;
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let R = rng(1927);
const rr = (a, b) => a + (b - a) * R();
const pick = a => a[(R() * a.length) | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const sstep = (a, b, t) => smooth((t - a) / (b - a));
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

/* ---------- palette of the built world ---------- */
const C = {
  wall: 0xe7ddc9, plaster: 0xefe7d8, stone: 0xd6cab3, base: 0xc6b9a0, zinc: 0x8a97a5, zincD: 0x6c7987,
  wood: 0xb5875a, woodD: 0x7a5538, woodL: 0xd6b88c, beam: 0xa8805a, white: 0xf2eee4,
  blue: 0x1f3f95, blueD: 0x162d6c, shutter: 0x6f8296, green: 0x2a6a4a, greenD: 0x1e4f37,
  terra: 0xbf6a43, brass: 0xc9a24c, gravel: 0xd8ccb2, grass: 0x82aa6a, hedge: 0x4d7c4b, leaf: 0x5d9457,
  paper: 0xf5f0e2, ink: 0x2a2b33, red: 0xb23e38, pom: 0xa3242c, sage: 0xb7c3b0
};
const BOOKS = [0x8c3b32, 0x2f5d50, 0x25406e, 0xc49a3a, 0x6b4a3a, 0xd9cbb0, 0x39566b, 0xa35c36, 0x7a2f4a, 0x4c6b3a, 0xe4dccb, 0x1f2a44];
const BRIGHT = [0xe2574c, 0xf2b33d, 0x3d8fd1, 0x56b36a, 0xef8a3c, 0x9b6cc9, 0x2fb0a6, 0xf07fa0];
const TOMES = [0x6e2430, 0x5a2a22, 0x243a2c, 0x2a2f52, 0x6e2430, 0x4a2a1c];

/* ---------- merged static geometry (one draw call per batch) ---------- */
class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; }
  mesh(material, cast, receive) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const m = new THREE.Mesh(g, material);
    m.castShadow = !!cast; m.receiveShadow = !!receive;
    this.p = this.n = this.c = null;
    return m;
  }
}
const S = new Batch();      // lit solids
const SN = new Batch();     // lit solids that cast no shadow: hanging lamps, whose shadow lands far away and reads as belonging to whatever sits beside it
const G = new Batch();      // unlit glow (lamps, bulbs, flames)
const WL = new Batch();     // window panes that light up at dusk
const WD = new Batch();     // window panes that stay dark
const GL = new Batch();     // glass and water-like translucent solids
const GA = new Batch();     // gala furniture (appears at dusk)
const GAG = new Batch();    // gala glow

// roof glass: one textured, two-sided sheet (u runs along the roof, v from the eave up to the ridge)
const ROOF = { p: [], uv: [] };
function glassQuad(a, b, c, d, u0, u1) {
  ROOF.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
  ROOF.uv.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1);
}
function glassTri(a, b, c) { ROOF.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); ROOF.uv.push(0.02, 0, 0.3, 0, 0.16, 1); }

let _c, _m, _e, _q, _v, _s, _a, _b, _d, _ab, _ad, _n;
function initCore() {
  _c = new THREE.Color(); _m = new THREE.Matrix4(); _e = new THREE.Euler(); _q = new THREE.Quaternion();
  _v = new THREE.Vector3(); _s = new THREE.Vector3(); _a = new THREE.Vector3(); _b = new THREE.Vector3(); _d = new THREE.Vector3();
  _ab = new THREE.Vector3(); _ad = new THREE.Vector3(); _n = new THREE.Vector3();
}

function tris(arr, m, color, b) {
  _c.set(color);
  const r = _c.r, g = _c.g, bl = _c.b, P = b.p, N = b.n, K = b.c;
  for (let i = 0; i < arr.length; i += 9) {
    _a.set(arr[i], arr[i + 1], arr[i + 2]); _b.set(arr[i + 3], arr[i + 4], arr[i + 5]); _d.set(arr[i + 6], arr[i + 7], arr[i + 8]);
    if (m) { _a.applyMatrix4(m); _b.applyMatrix4(m); _d.applyMatrix4(m); }
    _ab.subVectors(_b, _a); _ad.subVectors(_d, _a); _n.crossVectors(_ab, _ad).normalize();
    P.push(_a.x, _a.y, _a.z, _b.x, _b.y, _b.z, _d.x, _d.y, _d.z);
    N.push(_n.x, _n.y, _n.z, _n.x, _n.y, _n.z, _n.x, _n.y, _n.z);
    K.push(r, g, bl, r, g, bl, r, g, bl);
  }
}
const UNIT = {};
function unit(key, make) {
  if (!UNIT[key]) {
    let g = make();
    if (g.index) { const ng = g.toNonIndexed(); g.dispose(); g = ng; }
    UNIT[key] = Array.from(g.attributes.position.array);
    g.dispose();
  }
  return UNIT[key];
}
const uBox = () => unit('box', () => { const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); return g; });
const uCyl = (seg, ratio) => unit('cyl' + seg + '_' + ratio, () => { const g = new THREE.CylinderGeometry(ratio, 1, 1, seg); g.translate(0, 0.5, 0); return g; });
const uIco = d => unit('ico' + d, () => new THREE.IcosahedronGeometry(1, d));

// rot: a number (turn about the vertical) or [lean forward/back, turn, lean sideways]
function MX(x, y, z, sx, sy, sz, rot) {
  if (typeof rot === 'number') _e.set(0, rot, 0, 'YXZ');
  else if (rot) _e.set(rot[0], rot[1], rot[2], 'YXZ');
  else _e.set(0, 0, 0, 'YXZ');
  _q.setFromEuler(_e);
  return _m.compose(_v.set(x, y, z), _q, _s.set(sx, sy, sz));
}
// box: (x,z) is the centre of the footprint, y the underside
function box(x, y, z, w, h, d, color, rot, b) { tris(uBox(), MX(x, y, z, w, h, d, rot), color, b || S); }
function cyl(x, y, z, rb, h, color, o) {
  o = o || {};
  const ratio = o.top === undefined ? 1 : +(o.top / rb).toFixed(3);
  tris(uCyl(o.seg || 8, ratio), MX(x, y, z, rb, h, rb, o.rot), color, o.b || S);
}
function ico(x, y, z, rx, ry, rz, color, o) { o = o || {}; tris(uIco(o.d || 0), MX(x, y, z, rx, ry, rz, o.rot), color, o.b || S); }
function quad3(p0, p1, p2, p3, color, b) {
  tris([p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], p0[0], p0[1], p0[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2]], null, color, b || S);
}
// local frame: front of every object faces local +z
function at(x, z, ry) { const c = Math.cos(ry), s = Math.sin(ry); return (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; }

/* ---------- canvas textures (redrawn once the web fonts arrive) ---------- */
const REDRAW = [];
let MAX_ANISO = 4, world = null;
function canvasTex(w, h, draw, o) {
  o = o || {};
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const t = new THREE.CanvasTexture(cv);
  t.anisotropy = MAX_ANISO;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  const redraw = () => { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; };
  redraw();
  if (!o.static) REDRAW.push(redraw);
  return t;
}
const texMat = new Map();
function matFor(tex, o) {
  o = o || {};
  const key = tex.uuid + (o.basic ? 'b' : 'p') + (o.tint || '') + (o.shine || '') + (o.alpha ? 'a' : '');
  let m = texMat.get(key);
  if (!m) {
    m = o.basic ? new THREE.MeshBasicMaterial({ map: tex })
      : new THREE.MeshPhongMaterial({ map: tex, color: o.tint || 0xffffff, shininess: o.shine || 0, specular: o.shine ? 0x1c1c1c : 0x000000 });
    if (o.alpha) { m.transparent = true; m.depthWrite = false; }
    texMat.set(key, m);
  }
  return m;
}
// textured rectangle; centre at (x,y,z); faces +z when ry = 0
function tq(tex, x, y, z, w, h, ry, o) {
  o = o || {};
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matFor(tex, o));
  m.position.set(x, y, z); m.rotation.set(o.rx || 0, ry || 0, o.rz || 0, 'YXZ');
  m.receiveShadow = !o.basic;
  (o.parent || world).add(m);
  return m;
}
function floorMesh(x1, z1, x2, z2, tex, tile, o) {
  o = o || {};
  const w = x2 - x1, d = z2 - z1, g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile);
  g.rotateX(-HP);
  const m = new THREE.Mesh(g, matFor(tex, { tint: o.tint, shine: o.shine }));
  m.position.set((x1 + x2) / 2, o.y || 0, (z1 + z2) / 2); m.receiveShadow = true;
  world.add(m);
  return m;
}
