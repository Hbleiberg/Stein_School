/* ---------- small utilities ---------- */
const $ = s => document.querySelector(s);
const COARSE = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);   // a phone or tablet: lighter drawing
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
const TOMES = [0x8c2f3b, 0x2f5a40, 0x35468a, 0x7a4a2a, 0x6b2f5a, 0x2f6470];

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

let _c, _m, _e, _q, _v, _s, _a, _b, _d, _ab, _ad, _n, _w;
function initCore() {
  _c = new THREE.Color(); _m = new THREE.Matrix4(); _e = new THREE.Euler(); _q = new THREE.Quaternion();
  _v = new THREE.Vector3(); _s = new THREE.Vector3(); _a = new THREE.Vector3(); _b = new THREE.Vector3(); _d = new THREE.Vector3();
  _ab = new THREE.Vector3(); _ad = new THREE.Vector3(); _n = new THREE.Vector3(); _w = new THREE.Vector3();
}

// Colours are written as they look on screen (sRGB) and kept in linear light, which is what the lights work in.
// nrm: the unit shape's own normals, for round things; without it every triangle is flat. It is only given together
// with a matrix fresh from MX(), whose turn and scale (_q, _s) it borrows.
function tris(arr, m, color, b, nrm) {
  _c.set(color).convertSRGBToLinear();
  const r = _c.r, g = _c.g, bl = _c.b, P = b.p, N = b.n, K = b.c;
  for (let i = 0; i < arr.length; i += 9) {
    _a.set(arr[i], arr[i + 1], arr[i + 2]); _b.set(arr[i + 3], arr[i + 4], arr[i + 5]); _d.set(arr[i + 6], arr[i + 7], arr[i + 8]);
    if (m) { _a.applyMatrix4(m); _b.applyMatrix4(m); _d.applyMatrix4(m); }
    P.push(_a.x, _a.y, _a.z, _b.x, _b.y, _b.z, _d.x, _d.y, _d.z);
    if (nrm) for (let j = 0; j < 9; j += 3) { _n.set(nrm[i + j] / _s.x, nrm[i + j + 1] / _s.y, nrm[i + j + 2] / _s.z).applyQuaternion(_q).normalize(); N.push(_n.x, _n.y, _n.z); }
    else { _ab.subVectors(_b, _a); _ad.subVectors(_d, _a); _n.crossVectors(_ab, _ad).normalize(); N.push(_n.x, _n.y, _n.z, _n.x, _n.y, _n.z, _n.x, _n.y, _n.z); }
    K.push(r, g, bl, r, g, bl, r, g, bl);
  }
}
const UNIT = {}, UNIT_N = {};
function unit(key, make) {
  if (!UNIT[key]) {
    let g = make();
    if (g.index) { const ng = g.toNonIndexed(); g.dispose(); g = ng; }
    UNIT[key] = Array.from(g.attributes.position.array); UNIT_N[key] = Array.from(g.attributes.normal.array);
    g.dispose();
  }
  return UNIT[key];
}
const uBox = () => unit('box', () => { const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); return g; });
const uCyl = (seg, ratio) => unit('cyl' + seg + '_' + ratio, () => { const g = new THREE.CylinderGeometry(ratio, 1, 1, seg); g.translate(0, 0.5, 0); return g; });
const uIco = d => unit('ico' + d, () => new THREE.IcosahedronGeometry(1, d));
const uBall = d => unit('ball' + d, () => { const g = new THREE.IcosahedronGeometry(1, d); g.setAttribute('normal', g.attributes.position.clone()); return g; });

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
// Round unless told otherwise: o.seg is the least number of sides, raised until the outline reads as a circle.
// o.facet keeps the sides as given (a pencil, a lantern's four-sided cap); four sides are always kept.
function cyl(x, y, z, rb, h, color, o) {
  o = o || {};
  const seg = o.seg || 8, wide = Math.max(rb, o.top || 0), flat = o.facet || seg === 4, n = flat ? seg : Math.max(seg, wide > 0.8 ? 64 : wide > 0.3 ? 40 : wide > 0.09 ? 24 : wide > 0.03 ? 14 : 8);
  const ratio = o.top === undefined ? 1 : +(o.top / rb).toFixed(3);
  const u = uCyl(n, ratio);
  tris(u, MX(x, y, z, rb, h, rb, o.rot), color, o.b || S, flat ? null : UNIT_N['cyl' + n + '_' + ratio]);
}
// an ellipsoid; o.facet leaves it a cut stone of o.d subdivisions (ice, crumpled paper)
function ico(x, y, z, rx, ry, rz, color, o) {
  o = o || {};
  if (o.facet) { tris(uIco(o.d || 0), MX(x, y, z, rx, ry, rz, o.rot), color, o.b || S); return; }
  const r = Math.max(rx, ry, rz), d = r > 0.2 ? 5 : r > 0.1 ? 3 : r > 0.045 ? 2 : r > 0.012 ? 1 : 0, u = uBall(d);
  tris(u, MX(x, y, z, rx, ry, rz, o.rot), color, o.b || S, UNIT_N['ball' + d]);
}
// Foliage: a lumpy dark core in the solid batch (it blocks the way and throws the shadow) under a coat of single
// leaves that lie on it, each lit as the round crown is at that spot, lighter towards the top. The coat is in SN, so
// it neither widens what a walker bumps into nor freckles the ground with shadows.
// leaf: a leaf's length; n: how many. It has its own random numbers: the building's are not to be disturbed.
const LEAFR = rng(1874);
function leafCard(px, py, pz, nx, ny, nz, len, color, k) {
  // the leaf's plane leans off the surface by a random amount
  _n.set(nx, ny, nz); _w.set(nx + (LEAFR() - 0.5) * 1.1, ny + (LEAFR() - 0.5) * 1.1, nz + (LEAFR() - 0.5) * 1.1).normalize();
  _ab.set(LEAFR() - 0.5, LEAFR() - 0.5, LEAFR() - 0.5).cross(_w).normalize(); _ad.crossVectors(_w, _ab);
  const w = len * 0.27, h = len * 0.5;
  _c.set(color).convertSRGBToLinear().multiplyScalar(k);
  const c = [[-h, 0], [0, -w], [h, 0], [-h, 0], [h, 0], [0, w]];
  for (const q of c) { SN.p.push(px + _ab.x * q[0] + _ad.x * q[1], py + _ab.y * q[0] + _ad.y * q[1], pz + _ab.z * q[0] + _ad.z * q[1]); SN.n.push(_n.x, _n.y, _n.z); SN.c.push(_c.r, _c.g, _c.b); }
}
function foliage(x, y, z, rx, ry, rz, color, leaf, n) {
  const D = n < 200 ? 2 : rx > 1 ? 5 : 4;   // few leaves: a tree far off, whose core needs no detail either
  if (COARSE) { n = Math.round(n * 0.45); leaf *= 1.4; }
  const f1 = LEAFR() * 6, f2 = LEAFR() * 6, f3 = LEAFR() * 6;
  const lump = (a, b, c) => 0.9 + 0.045 * (Math.sin(a * 4.1 + f1) * Math.sin(b * 3.7 + f2) + Math.sin(c * 4.6 + f3) * Math.sin(a * 5.3 + f2));
  const u = uBall(D), P = new Array(u.length);
  for (let i = 0; i < u.length; i += 3) { const k = lump(u[i], u[i + 1], u[i + 2]); P[i] = u[i] * k; P[i + 1] = u[i + 1] * k; P[i + 2] = u[i + 2] * k; }
  _c.set(color).multiplyScalar(0.8);
  tris(P, MX(x, y, z, rx, ry, rz, 0), _c.getHex(), S, UNIT_N['ball' + D]);
  for (let i = 0; i < n; i++) {
    const v = 1 - 2 * (i + LEAFR()) / n, a = LEAFR() * TAU, s = Math.sqrt(1 - v * v), cx = Math.cos(a) * s, cz = Math.sin(a) * s, k = lump(cx, v, cz) + 0.01 + LEAFR() * 0.045;
    const nx = cx / rx, ny = v / ry, nz = cz / rz, l = Math.hypot(nx, ny, nz);
    leafCard(x + cx * rx * k, y + v * ry * k, z + cz * rz * k, nx / l, ny / l, nz / l, leaf * (0.75 + LEAFR() * 0.5), color, (0.78 + 0.3 * (v * 0.5 + 0.5)) * (0.82 + LEAFR() * 0.42));
  }
}
// a clipped hedge: leaves over the top and the sides of a box that stands on the ground
function hedgeCoat(x, z, w, h, d, color, leaf, n) {
  if (COARSE) { n = Math.round(n * 0.45); leaf *= 1.4; }
  const A = [w * d, h * d, h * d, h * w, h * w], sum = A.reduce((a, b) => a + b);
  A.forEach((ar, f) => {
    for (let i = 0; i < n * ar / sum; i++) {
      const u = LEAFR() - 0.5, v = LEAFR(), o = 0.004 + LEAFR() * 0.012, k = 0.78 + LEAFR() * 0.42, sg = f % 2 ? 1 : -1;
      if (f === 0) leafCard(x + (v - 0.5) * w, h + o, z + u * d, 0, 1, 0, leaf, color, k * 1.08);
      else if (f < 3) leafCard(x + sg * (w / 2 + o), v * h, z + u * d, sg, 0, 0, leaf, color, k * (0.75 + 0.3 * v));
      else leafCard(x + u * w, v * h, z + sg * (d / 2 + o), 0, 0, sg, leaf, color, k * (0.75 + 0.3 * v));
    }
  });
}
function quad3(p0, p1, p2, p3, color, b) {
  tris([p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], p0[0], p0[1], p0[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2]], null, color, b || S);
}
// local frame: front of every object faces local +z
function at(x, z, ry) { const c = Math.cos(ry), s = Math.sin(ry); return (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; }

/* ---------- canvas textures (redrawn once the web fonts arrive) ---------- */
const REDRAW = [];
let MAX_ANISO = 4, world = null;
// o.ss: draw at this many times the size, for what is looked at from close by (not on a phone or tablet, to save memory)
function canvasTex(w, h, draw, o) {
  o = o || {};
  const ss = COARSE ? 1 : o.ss || 1;
  const cv = document.createElement('canvas'); cv.width = Math.round(w * ss); cv.height = Math.round(h * ss);
  const t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = MAX_ANISO;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  const redraw = () => { const g = cv.getContext('2d'); g.setTransform(ss, 0, 0, ss, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; };
  redraw();
  if (!o.static) REDRAW.push(redraw);
  return t;
}
// A trace of unevenness over every lit surface, by its place in the world, so that a plain wall is plaster and not a
// flat fill. Painted lettering is a textured sheet the colour of the wall it lies on, so both take the same grain.
const NOISE3 = 'float h31(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }' +
  'float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);' +
  'return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }';
function worldShade(sh, body) {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(position, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + NOISE3).replace('#include <color_fragment>', '#include <color_fragment>\n' + body);
}
function grain(sh) { worldShade(sh, 'diffuseColor.rgb *= 0.955 + 0.06 * n3(vWP * 0.9 + 100.0) + 0.03 * n3(vWP * 9.0 + 200.0);'); }
// the lawn: patches, tufts and, close by, blades; each fades out before it is finer than a pixel
function lawn(sh) {
  worldShade(sh, 'float dG = length(vWP - cameraPosition); vec3 q = vec3(vWP.x, 0.0, vWP.z) + 400.0;' +
    'float g1 = n3(q * 0.16), g2 = n3(q * 1.3), g3 = mix(n3(q * 11.0), 0.5, smoothstep(12.0, 45.0, dG)), g4 = mix(n3(vec3(q.x * 60.0, 0.0, q.z * 34.0)), 0.5, smoothstep(5.0, 16.0, dG));' +
    'diffuseColor.rgb *= 0.62 + 0.3 * g1 + 0.18 * g2 + 0.22 * g3 + 0.22 * g4; diffuseColor.rg *= vec2(0.9 + 0.22 * g1, 1.0);');
}
const texMat = new Map();
function matFor(tex, o) {
  o = o || {};
  const key = tex.uuid + (o.basic ? 'b' : 'p') + (o.tint || '') + (o.shine || '') + (o.alpha ? 'a' : '');
  let m = texMat.get(key);
  if (!m) {
    m = o.basic ? new THREE.MeshBasicMaterial({ map: tex })
      : new THREE.MeshPhongMaterial({ map: tex, color: o.tint || 0xffffff, shininess: o.shine || 0, specular: o.shine ? 0x1c1c1c : 0x000000 });
    if (!o.basic) { if (o.tint) m.color.convertSRGBToLinear(); m.onBeforeCompile = grain; }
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
