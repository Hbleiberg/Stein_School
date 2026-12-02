// Z-fighting lint. Two visible surfaces that lie in the same plane, face the same way and overlap will flicker or tear
// on a real graphics card even when the software renderer used for the test renders happens to draw them cleanly.
// This walks every triangle in the scene and reports such pairs (different colours or different textures only).
// usage: node coplanar.js [--eps 0.004] [--min 0.0004]
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const PG = require('./page.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const three = fs.readFileSync(path.join(__dirname, 'node_modules/three/build/three.min.js'));
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 700 } });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.addInitScript(() => { window.__noAdapt = true; window.__lowShadow = true; });
  await page.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:')) return r.continue(); if (u.includes('three.min.js')) return r.fulfill({ contentType: 'application/javascript', body: three }); return r.abort(); });
  await page.goto(PG.url());
  await page.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 180000 });
  const out = await page.evaluate(([EPS, MIN, COVER]) => {
    const world = window.__tour.world; world.updateMatrixWorld(true);
    const T = [];   // triangles: [ax,ay,az, bx,by,bz, cx,cy,cz, nx,ny,nz, d, surface, colourKey, meshIndex]
    const meshes = [];
    const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    let surface = 0;
    world.traverse(m => {
      if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
      const g = m.geometry, pos = g.attributes.position, col = g.attributes.color, idx = g.index, mi = meshes.length;
      const mat = m.material, textured = !!(mat && mat.map), kind = g.type === 'PlaneGeometry' || g.type === 'PlaneBufferGeometry' ? 'quad' : (col ? 'batch' : 'other');
      meshes.push({ kind, textured, tris: (idx ? idx.count : pos.count) / 3, visible: m.visible, transparent: !!(mat && mat.transparent), depthWrite: !mat || mat.depthWrite !== false,
        p: [m.position.x, m.position.y, m.position.z].map(x => +x.toFixed(3)), size: g.parameters ? [g.parameters.width, g.parameters.height] : null, ry: +m.rotation.y.toFixed(3), rx: +m.rotation.x.toFixed(3) });
      const count = idx ? idx.count : pos.count, mySurface = ++surface;
      for (let i = 0; i < count; i += 3) {
        const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
        a.fromBufferAttribute(pos, i0).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pos, i1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(pos, i2).applyMatrix4(m.matrixWorld);
        e1.subVectors(b, a); e2.subVectors(c, a); n.crossVectors(e1, e2); const len = n.length(); if (len < 1e-9) continue; n.multiplyScalar(1 / len);
        let ck = -1;
        if (kind === 'batch' && col) ck = (Math.round(col.getX(i0) * 63) << 12) | (Math.round(col.getY(i0) * 63) << 6) | Math.round(col.getZ(i0) * 63);
        T.push([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, n.x, n.y, n.z, n.dot(a), kind === 'batch' ? 0 : mySurface, ck, mi]);
      }
    });
    // bucket by facing and plane offset
    const B = new Map(), key = (t, k) => Math.round(t[9] * 200) + ',' + Math.round(t[10] * 200) + ',' + Math.round(t[11] * 200) + ',' + k;
    T.forEach((t, i) => { const k = key(t, Math.floor(t[12] / EPS)); let l = B.get(k); if (!l) B.set(k, l = []); l.push(i); });
    // overlap area of two triangles, both projected on the first one's plane
    function basis(t) { const nx = t[9], ny = t[10], nz = t[11]; let ux, uy, uz; if (Math.abs(ny) > 0.9) { ux = 1; uy = 0; uz = 0; } else { const l = Math.hypot(nz, nx); ux = nz / l; uy = 0; uz = -nx / l; }
      return [ux, uy, uz, ny * uz - nz * uy, nz * ux - nx * uz, nx * uy - ny * ux]; }
    function proj(t, bs) { const o = []; for (let k = 0; k < 9; k += 3) o.push([t[k] * bs[0] + t[k + 1] * bs[1] + t[k + 2] * bs[2], t[k] * bs[3] + t[k + 1] * bs[4] + t[k + 2] * bs[5]]); return o; }
    function area(p) { let s = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1]; } return s / 2; }
    function clip(subject, cl) {   // Sutherland-Hodgman; cl counter-clockwise
      let outp = subject;
      for (let i = 0; i < cl.length && outp.length; i++) {
        const A = cl[i], Bp = cl[(i + 1) % cl.length], inp = outp; outp = [];
        const inside = p => (Bp[0] - A[0]) * (p[1] - A[1]) - (Bp[1] - A[1]) * (p[0] - A[0]) >= -1e-9;
        for (let j = 0; j < inp.length; j++) {
          const P = inp[j], Q = inp[(j + 1) % inp.length], pi = inside(P), qi = inside(Q);
          if (pi) outp.push(P);
          if (pi !== qi) { const d1 = (Bp[0] - A[0]) * (P[1] - A[1]) - (Bp[1] - A[1]) * (P[0] - A[0]), d2 = (Bp[0] - A[0]) * (Q[1] - A[1]) - (Bp[1] - A[1]) * (Q[0] - A[0]), t = d1 / (d1 - d2); outp.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
        }
      }
      return outp;
    }
    const found = new Map();
    for (const [k, list] of B) {
      const parts = k.split(','), base = +parts[3], cand = list.slice();
      const nb = B.get(parts[0] + ',' + parts[1] + ',' + parts[2] + ',' + (base + 1)); if (nb) for (const x of nb) cand.push(x);   // the next offset bucket too
      for (let x = 0; x < list.length; x++) {
        const i = list[x], t = T[i], bs = basis(t); let P = proj(t, bs); if (area(P) < 0) P = P.reverse();
        const minx = Math.min(P[0][0], P[1][0], P[2][0]), maxx = Math.max(P[0][0], P[1][0], P[2][0]), miny = Math.min(P[0][1], P[1][1], P[2][1]), maxy = Math.max(P[0][1], P[1][1], P[2][1]);
        for (let y = 0; y < cand.length; y++) {
          const j = cand[y]; if (j <= i && y < list.length) continue;
          const u = T[j];
          if (t[13] === u[13] && t[14] === u[14] && t[15] === u[15]) continue;                        // same quad, or same colour in the same batch: cannot show
          if (t[13] && t[13] === u[13]) continue;
          if (t[9] * u[9] + t[10] * u[10] + t[11] * u[11] < 0.9999) continue;
          if (Math.abs(t[12] - u[12]) > EPS) continue;
          const Q = proj(u, bs);
          if (Math.max(Q[0][0], Q[1][0], Q[2][0]) <= minx + 1e-6 || Math.min(Q[0][0], Q[1][0], Q[2][0]) >= maxx - 1e-6 || Math.max(Q[0][1], Q[1][1], Q[2][1]) <= miny + 1e-6 || Math.min(Q[0][1], Q[1][1], Q[2][1]) >= maxy - 1e-6) continue;
          const ov = clip(Q, P), ar = Math.abs(ov.length >= 3 ? area(ov) : 0);
          if (ar < 1e-6) continue;
          const kk = Math.min(t[15], u[15]) + '|' + Math.max(t[15], u[15]) + '|' + [t[9], t[10], t[11]].map(q => Math.round(q * 10) / 10).join(' ') + '|' + (t[12] / 0.05 | 0) + '|' + (t[13] || t[14]) + '|' + (u[13] || u[14]);
          let f = found.get(kk);
          if (!f) found.set(kk, f = { meshes: [t[15], u[15]], n: [t[9], t[10], t[11]], normal: [t[9], t[10], t[11]].map(q => +q.toFixed(2)), gap: 0, area: 0, at: null, colours: [t[14], u[14]], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], samples: [] });
          f.area += ar; f.gap = Math.max(f.gap, Math.abs(t[12] - u[12]));
          let cx = 0, cy = 0; for (const q of ov) { cx += q[0] / ov.length; cy += q[1] / ov.length; }
          const w = [bs[0] * cx + bs[3] * cy + t[9] * t[12], bs[1] * cx + bs[4] * cy + t[10] * t[12], bs[2] * cx + bs[5] * cy + t[11] * t[12]];
          for (let q = 0; q < 3; q++) { f.lo[q] = Math.min(f.lo[q], w[q]); f.hi[q] = Math.max(f.hi[q], w[q]); }
          if (f.samples.length < 12 && ar > 2e-5) f.samples.push(w);
        }
      }
    }
    // Is the shared surface open to view? Step 2 mm off it and look along its normal at the closed shapes of the scene:
    // meeting the inside of a face first means that point is inside a solid (a wall the thing is fixed to, the floor
    // it stands on), so the surface cannot be seen. Faces that look down at floor level are under the floor.
    const ray = new THREE.Raycaster(), org = new THREE.Vector3(), dir = new THREE.Vector3(), fn = new THREE.Vector3();
    const solid = [], sides = new Map();
    world.traverse(m => { if (m.isMesh && m.visible && m.geometry && m.geometry.attributes.color && m.geometry.attributes.position && !(m.material && m.material.transparent)) { solid.push(m); if (!sides.has(m.material)) sides.set(m.material, m.material.side); } });
    for (const mat of sides.keys()) mat.side = THREE.DoubleSide;
    for (const f of found.values()) {
      if (f.area < MIN) continue;
      let open = 0;
      for (const w of f.samples) {
        if (f.n[1] < -0.9 && w[1] < 0.06) continue;
        dir.set(f.n[0], f.n[1], f.n[2]); org.set(w[0], w[1], w[2]).addScaledVector(dir, 0.002);
        ray.set(org, dir); ray.near = 0; ray.far = 60;
        const h = ray.intersectObjects(solid, false)[0];
        if (!h) { open++; continue; }
        fn.copy(h.face.normal).transformDirection(h.object.matrixWorld);
        if (fn.dot(dir) < 0 && h.distance > COVER) open++;      // the outside of something, and not lying right on top
      }
      f.open = open; f.sampled = f.samples.length;
    }
    for (const [mat, side] of sides) mat.side = side;
    const hex = k => k < 0 ? 'texture' : '#' + [(k >> 12) & 63, (k >> 6) & 63, k & 63].map(x => Math.round(x * 255 / 63).toString(16).padStart(2, '0')).join('');
    const res = [...found.values()].filter(f => f.area >= MIN).map(f => ({ open: f.open, sampled: f.sampled, a: f.meshes[0], b: f.meshes[1], normal: f.normal, gapMm: +(f.gap * 1000).toFixed(2), areaCm2: Math.round(f.area * 1e4), from: f.lo.map(q => +q.toFixed(2)), to: f.hi.map(q => +q.toFixed(2)), colours: f.colours.map(hex) }));
    res.sort((p, q) => q.areaCm2 - p.areaCm2);
    return { tris: T.length, meshes, res };
  }, [+arg('eps', 0.0012), +arg('min', 0.0004), +arg('cover', 0.03)]);
  console.log(out.tris + ' triangles in ' + out.meshes.length + ' meshes');
  const big = out.meshes.map((m, i) => [i, m]).filter(x => x[1].kind !== 'quad');
  console.log('non-quad meshes: ' + big.map(([i, m]) => i + ':' + m.kind + (m.textured ? '+tex' : '') + '(' + m.tris + (m.visible ? '' : ',hidden') + (m.transparent ? ',transparent' : '') + ')').join('  '));
  const desc = i => { const m = out.meshes[i]; return m.kind === 'quad' ? 'quad#' + i + ' at ' + JSON.stringify(m.p) + ' ' + JSON.stringify(m.size) + ' ry ' + m.ry + (m.rx ? ' rx ' + m.rx : '') : m.kind + '#' + i; };
  const all = out.res.length;
  out.res = out.res.filter(r => r.open > 0);
  console.log(all + ' overlapping coplanar pairs, ' + out.res.length + ' of them open to view');
  fs.writeFileSync(path.join(__dirname, '..', 'shots', 'coplanar.json'), JSON.stringify(out, null, 1));
  for (const r of out.res.slice(0, +arg('show', 80))) console.log(String(r.areaCm2).padStart(7) + ' cm2  open ' + r.open + '/' + r.sampled + '  gap ' + String(r.gapMm).padStart(4) + ' mm  n ' + JSON.stringify(r.normal) + '  ' + JSON.stringify(r.from) + '..' + JSON.stringify(r.to) + '  ' + desc(r.a) + (r.colours[0] !== 'texture' ? ' ' + r.colours[0] : '') + '  ×  ' + desc(r.b) + (r.colours[1] !== 'texture' ? ' ' + r.colours[1] : ''));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
