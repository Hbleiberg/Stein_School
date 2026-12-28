/* ---------- time of day: the tour runs from a morning arrival to dusk ---------- */
const KEYS = [
  { t: 0.00, az: 38, el: 24, sun: 0xffd9ab, si: 0.62, hs: 0xd8e5ff, hg: 0xcdb89c, hi: 0.60, top: 0x79aee8, hor: 0xffe6ca, cl: 0xfff1e2, glow: 0, star: 0 },
  { t: 0.28, az: 62, el: 46, sun: 0xfff0d8, si: 0.60, hs: 0xe2ecff, hg: 0xd0bea2, hi: 0.62, top: 0x5ba2ea, hor: 0xdcecfb, cl: 0xffffff, glow: 0, star: 0 },
  { t: 0.50, az: 98, el: 60, sun: 0xfff8ee, si: 0.58, hs: 0xe6efff, hg: 0xd2c2a8, hi: 0.64, top: 0x4b99e8, hor: 0xd4e8fb, cl: 0xffffff, glow: 0, star: 0 },
  { t: 0.70, az: 134, el: 40, sun: 0xffe6bd, si: 0.60, hs: 0xe0e6fb, hg: 0xd2bc9c, hi: 0.60, top: 0x5a9be0, hor: 0xf3e4cd, cl: 0xfff3e0, glow: 0, star: 0 },
  { t: 0.84, az: 158, el: 18, sun: 0xffb673, si: 0.62, hs: 0xcfc6ea, hg: 0xcfa37c, hi: 0.52, top: 0x5876c4, hor: 0xffc48c, cl: 0xffd0a8, glow: 0.3, star: 0 },
  { t: 0.93, az: 168, el: 9, sun: 0xff8f5a, si: 0.30, hs: 0x8f93cf, hg: 0x6b5670, hi: 0.47, top: 0x2a3b86, hor: 0xf29a78, cl: 0xd98f8a, glow: 0.8, star: 0.35 },
  { t: 1.00, az: 174, el: 6, sun: 0x7d86d8, si: 0.13, hs: 0x6577cc, hg: 0x30375e, hi: 0.58, top: 0x0b1438, hor: 0x4a4585, cl: 0x3a3f7a, glow: 1, star: 1 }
];

/* ---------- state ---------- */
// Walk between stops (and let the stops' small things move): on by default, even where the system asks for reduced
// motion, because that setting belongs to whichever computer drives the projector, not to the audience. The title
// card's checkbox turns it off, and a step is then a quick fade.
let walk = true;
const state = { i: 0, glow: 0 };
let MODE = 'full', TOUR = STOPS, listMode = 'full';   // which version is being walked, and which one the list shows
let has3d = false, renderer, scene, camera, hemi, sun, fill, skyMesh, skyMat, stars, sunDir, tr = null, dirty = true, clock = 0;
let matSolid, matGlow, matWinLit, matWinDark, matGlass, matRoof, solidMesh;
let cam = null, view = { W: 1, H: 1, wide: true, baseX: 0, baseY: 0 }, lastT = -1, lastShadow = '';
const perf = { n: 0, sum: 0, level: 0, drawn: 0 };
// Free walk: the visitor moves the camera. EYE is the walker's eye height, FREE_T the time of day it is walked at.
// keys holds what is held down: 1 forward, 2 back, 3 step left, 4 step right, 5 turn left, 6 turn right.
const EYE = 1.5, FREE_T = 0.3, MOVE = { KeyW: 1, ArrowUp: 1, KeyS: 2, ArrowDown: 2, KeyA: 3, KeyD: 4, ArrowLeft: 5, ArrowRight: 6 };
const free = { on: false, notes: false, keys: [], run: false, vx: 0, vz: 0, goal: null, stall: 0, grid: null, near: -1, marks: null, group: null, ring: null, intro: false, check: false, jump: null };
const el = { card: $('#card'), cap: $('#cap'), capN: $('#cap-n'), scroll: $('#card .scroll'), place: $('#place'), title: $('#title'), body: $('#body'), back: $('#btn-back'), next: $('#btn-next'),
  count: $('#count'), notes: $('#btn-notes'), exit: $('#btn-exit'), list: $('#list'), listBody: $('#list-body'), map: $('#map'), plan: $('#plan'), veil: $('#veil'), canvas: $('#scene'),
  paper: $('#paper'), paperBtn: $('#btn-paper') };

/* ---------- 3D set-up ---------- */
// Shadow edges: the average of a square of 4 by 4 shadow texels centred on the point, its edge texels weighted by how
// much of them the square covers. three.js's own soft filter leaves a saw-tooth along a slanting edge.
function softShadows() {
  const ch = THREE.ShaderChunk, at = ch.shadowmap_pars_fragment, a = at.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), b = at.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
  if (a < 0 || b < a) return;   // another version of the library: keep its filter
  ch.shadowmap_pars_fragment = at.slice(0, a) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
    vec2 st = shadowCoord.xy * shadowMapSize - 0.5, sb = floor( st ), sf = st - sb;
    float sum = 0.0;
    for ( int i = -2; i <= 2; i ++ ) for ( int j = -2; j <= 2; j ++ ) {
      float wx = i == -2 ? 1.0 - sf.x : ( i == 2 ? sf.x : 1.0 ), wy = j == -2 ? 1.0 - sf.y : ( j == 2 ? sf.y : 1.0 );
      sum += wx * wy * texture2DCompare( shadowMap, ( sb + vec2( float( i ), float( j ) ) + 0.5 ) / shadowMapSize, shadowCoord.z );
    }
    shadow = sum / 16.0;
  ` + at.slice(b);
}
// Contact shading (ambient occlusion): after the picture is drawn, the depth of everything solid is drawn again to a
// texture, the corners and the feet of the furniture are found from it at half size, and the picture is darkened there.
// It runs only on a mouse-driven computer with WebGL 2, and is the first thing after sharpness to go when frames are slow.
const AO = { on: false };
function initAO() {
  if (!renderer.capabilities.isWebGL2 || COARSE || window.__noContact) return;
  const near = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
  AO.depth = new THREE.WebGLRenderTarget(4, 4, near); AO.depth.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  AO.a = new THREE.WebGLRenderTarget(4, 4, Object.assign({ depthBuffer: false }, near)); AO.b = AO.a.clone();
  const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const head = 'varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 inv; uniform vec2 px;' +
    // a depth belongs to the middle of its pixel: read between two, a slanting wall comes out in stripes
    'vec3 at(vec2 uv){ uv = (floor(uv / px) + 0.5) * px; float d = texture2D(tDepth, uv).x; vec4 p = inv * vec4(vec3(uv, d) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }';
  const mk = (fs, u, o) => new THREE.ShaderMaterial(Object.assign({ vertexShader: vs, fragmentShader: head + fs, depthTest: false, depthWrite: false,
    uniforms: Object.assign({ tDepth: { value: AO.depth.depthTexture }, inv: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() } }, u) }, o));
  // c: the middle of one whole pixel. A half-size pixel's own middle lies on the line between four of them.
  AO.find = mk('uniform float focal; void main(){ vec2 c = (floor(gl_FragCoord.xy) * 2.0 + 0.5) * px; if (texture2D(tDepth, c).x > 0.99999) { gl_FragColor = vec4(1.0); return; } vec3 P = at(c); float z = -P.z;' +
    // the surface's direction, from whichever neighbour on each side is nearer in depth
    'vec3 l = P - at(c - vec2(px.x, 0.0)), r = at(c + vec2(px.x, 0.0)) - P, b = P - at(c - vec2(0.0, px.y)), t = at(c + vec2(0.0, px.y)) - P;' +
    'vec3 N = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));' +
    'float R = 0.55, rad = min(focal * R / z, 0.16), turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), sum = 0.0; vec2 asp = vec2(px.x / px.y, 1.0);' +
    'for (int i = 0; i < 14; i++) { float k = (float(i) + 0.5) / 14.0, a = turn + float(i) * 2.3999632; vec3 v = at(c + vec2(cos(a), sin(a)) * asp * rad * k) - P;' +
    'float d2 = dot(v, v), f = max(0.0, 1.0 - d2 / (R * R)); sum += f * max(0.0, dot(v, N) / sqrt(d2 + 1e-5) - 0.12 - 0.004 * z); }' +
    'float ao = clamp(1.0 - 1.9 * sum / 14.0, 0.0, 1.0); gl_FragColor = vec4(mix(ao, 1.0, smoothstep(35.0, 80.0, z)), 0.0, 0.0, 1.0); }', { focal: { value: 1 } });
  const blur = 'uniform sampler2D tAO; uniform vec2 dir; float soft(){ float z0 = at(vUv).z, s = 0.0, w = 0.0; for (int i = -3; i <= 3; i++) { vec2 uv = vUv + dir * float(i); float k = exp(-abs(at(uv).z - z0) * 9.0 / (1.0 + 0.12 * abs(z0))) * (1.0 - abs(float(i)) * 0.2); s += texture2D(tAO, uv).x * k; w += k; } return s / w; }';
  AO.blur = mk(blur + 'void main(){ gl_FragColor = vec4(soft(), 0.0, 0.0, 1.0); }', { tAO: { value: AO.a.texture }, dir: { value: new THREE.Vector2() } });
  AO.lay = mk(blur + 'uniform vec3 deep; void main(){ gl_FragColor = vec4(mix(deep, vec3(1.0), texture2D(tDepth, vUv).x > 0.99999 ? 1.0 : soft()), 1.0); }',
    { tAO: { value: AO.b.texture }, dir: { value: new THREE.Vector2() }, deep: { value: new THREE.Color(0.30, 0.25, 0.24) } }, { blending: THREE.MultiplyBlending, transparent: true });
  AO.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), AO.find); AO.quad.frustumCulled = false;
  AO.scene = new THREE.Scene(); AO.scene.add(AO.quad); AO.cam = new THREE.Camera(); AO.size = new THREE.Vector2();
  AO.flat = new THREE.MeshBasicMaterial({ colorWrite: false });
  AO.on = true;
}
function shadeContacts() {
  const s = renderer.getDrawingBufferSize(AO.size), w = s.x, h = s.y, hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
  if (AO.depth.width !== w || AO.depth.height !== h) { AO.depth.setSize(w, h); AO.a.setSize(hw, hh); AO.b.setSize(hw, hh); }
  for (const m of [AO.find, AO.blur, AO.lay]) { m.uniforms.inv.value.copy(camera.projectionMatrixInverse); m.uniforms.px.value.set(1 / w, 1 / h); }
  AO.find.uniforms.focal.value = camera.projectionMatrix.elements[5] / 2;
  AO.blur.uniforms.dir.value.set(1 / hw, 0); AO.lay.uniforms.dir.value.set(0, 1 / hh);
  // layer 1 holds what has no depth of its own to give: glass, glows, stars
  camera.layers.set(0); scene.overrideMaterial = AO.flat; const sky = skyMesh.visible; skyMesh.visible = false;
  renderer.setRenderTarget(AO.depth); renderer.render(scene, camera);
  scene.overrideMaterial = null; camera.layers.enable(1); skyMesh.visible = sky;
  const pass = (m, to) => { AO.quad.material = m; renderer.setRenderTarget(to); renderer.render(AO.scene, AO.cam); };
  pass(AO.find, AO.a); pass(AO.blur, AO.b);
  renderer.autoClear = false; pass(AO.lay, null); renderer.autoClear = true;
}
function draw() { renderer.render(scene, camera); if (AO.on) shadeContacts(); }

function init3d() {
  initCore(); softShadows();
  renderer = new THREE.WebGLRenderer({ canvas: el.canvas, antialias: true, powerPreference: 'high-performance' });
  MAX_ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xdfe9f2, 110, 620);
  camera = new THREE.PerspectiveCamera(50, 1, 0.15, 1600);
  sunDir = new THREE.Vector3(0.5, 0.7, 0.5);
  camera.layers.enable(1);
  cam = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, yawOff: 0, pitchOff: 0, shift: 1, lift: 1, t: 0, look: null };

  matSolid = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 0, specular: 0x000000 }); matSolid.onBeforeCompile = grain;
  matGlow = new THREE.MeshBasicMaterial({ vertexColors: true });
  matWinLit = new THREE.MeshBasicMaterial({ color: 0x5a6b82 }); matWinDark = new THREE.MeshBasicMaterial({ color: 0x4d5c72 });
  matGlass = new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: 0.5, shininess: 60, specular: 0x333333, depthWrite: false });

  hemi = new THREE.HemisphereLight(0xffffff, 0xccbba0, 0.6); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffffff, 0.6); sun.castShadow = true;
  const sm = (!COARSE && renderer.capabilities.maxTextureSize >= 4096 && !window.__lowShadow) ? 4096 : 2048;
  sun.shadow.mapSize.set(sm, sm); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.06;   // enough for the four-texel filter on walls the sun only grazes
  scene.add(sun); scene.add(sun.target);
  fill = new THREE.DirectionalLight(0xffffff, 0.16); scene.add(fill);

  buildWorld(scene);
  solidMesh = S.mesh(matSolid, true, true); world.add(solidMesh); world.add(SN.mesh(matSolid, false, true)); world.add(G.mesh(matGlow)); world.add(WL.mesh(matWinLit)); world.add(WD.mesh(matWinDark));
  const glass = GL.mesh(matGlass); glass.renderOrder = 2; glass.layers.set(1); world.add(glass);
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.Float32BufferAttribute(ROOF.p, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(ROOF.uv, 2));
  matRoof = new THREE.MeshBasicMaterial({ map: texGlass(), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const roof = new THREE.Mesh(rg, matRoof); roof.renderOrder = 1; roof.layers.set(1); world.add(roof);
  DYN.gala = GA.mesh(matSolid, true, true); DYN.galaGlow = GAG.mesh(matGlow); world.add(DYN.gala); world.add(DYN.galaGlow);

  // the lawn: a square around the school inside eight far ones. As one huge square its depth is too coarse right
  // under the camera on some renderers, and the grass then shows through a floor three centimetres above it.
  const gx = [-1600, -150, 150, 1600], gz = [-1600, -170, 130, 1600], gp = [];
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) gp.push(gx[i], 0, gz[k], gx[i], 0, gz[k + 1], gx[i + 1], 0, gz[k + 1], gx[i], 0, gz[k], gx[i + 1], 0, gz[k + 1], gx[i + 1], 0, gz[k]);
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, new THREE.MeshPhongMaterial({ color: C.grass, shininess: 0, specular: 0x000000 }));
  ground.material.color.convertSRGBToLinear(); ground.material.onBeforeCompile = lawn;
  ground.position.y = -0.03; ground.receiveShadow = true; scene.add(ground);

  // sky with its clouds, and stars
  skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, cl: { value: new THREE.Color() }, sunAmt: { value: 1 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform vec3 cl; uniform float sunAmt; varying vec3 vD;' + NOISE3 +
      'float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n3(vec3(p, 3.7 + float(i))); p = mat2(1.62, 1.18, -1.18, 1.62) * p; a *= 0.5; } return s; }' +
      'void main(){ vec3 d = normalize(vD); vec3 c = mix(hor, top, pow(max(d.y, 0.0), 0.5)); if (d.y < 0.0) c = mix(hor, hor * 0.8, min(1.0, -d.y * 5.0));' +
      'float s = max(dot(d, sunDir), 0.0); c += sunCol * (pow(s, 260.0) * 0.8 + pow(s, 10.0) * 0.2) * sunAmt;' +
      // clouds: a flat layer overhead, thinning towards the horizon; the side away from the sun is a little darker
      'if (d.y > 0.015) { vec2 p = d.xz / (d.y + 0.16) * 1.15 + 7.3; float n = fbm(p), k = smoothstep(0.46, 0.68, n) * smoothstep(0.015, 0.2, d.y);' +
      'float lit = clamp(0.5 + 2.6 * (n - fbm(p + normalize(sunDir.xz + 1e-4) * 0.2)), 0.0, 1.0); vec3 cc = mix(mix(cl, top, 0.34) * 0.94, cl, lit); c = mix(c, cc + sunCol * pow(s, 10.0) * 0.12 * sunAmt, k * 0.92); }' +
      'gl_FragColor = vec4(c, 1.0); }'
  });
  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat); skyMesh.frustumCulled = false; skyMesh.renderOrder = 10;   // last of the solid things, so that only the sky that shows is worked out
  scene.add(skyMesh);
  const sp = [], r = rng(88);
  for (let i = 0; i < 420; i++) { const a = r() * TAU, e = Math.asin(0.07 + r() * 0.93); sp.push(Math.cos(a) * Math.cos(e) * 860, Math.sin(e) * 860, Math.sin(a) * Math.cos(e) * 860); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  stars.frustumCulled = false; stars.renderOrder = -9; stars.layers.set(1); scene.add(stars);
  // water that mirrors the courtyard, its green reflection, the toy boats
  const RT = renderer.capabilities.isWebGL2 && !COARSE ? THREE.WebGLMultisampleRenderTarget : THREE.WebGLRenderTarget, big = RT !== THREE.WebGLRenderTarget;
  const rt = new RT(big ? 1600 : 1024, big ? 900 : 576, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });
  rt.texture.encoding = THREE.sRGBEncoding;   // kept as it looks on screen: the water's own shader below works in those terms
  const wm = new THREE.ShaderMaterial({
    uniforms: { tex: { value: rt.texture }, tm: { value: new THREE.Matrix4() }, base: { value: new THREE.Color(0x3a7d9c) }, time: { value: 0 }, amt: { value: 0.75 } },
    vertexShader: 'uniform mat4 tm; varying vec4 vP; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vP = tm * w; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform sampler2D tex; uniform vec3 base; uniform float time; uniform float amt; varying vec4 vP; varying vec3 vW;' +
      'void main(){ vec2 uv = vP.xy / vP.w; float dist = length(cameraPosition - vW); float k = clamp(5.0 / dist, 0.08, 1.0);' +
      'uv.x += (sin(vW.z * 1.7 + time * 1.3) * 0.0045 + sin(vW.x * 2.3 - time * 0.9) * 0.002) * k; uv.y += sin(vW.z * 2.1 - time * 1.1 + vW.x) * 0.003 * k;' +
      'vec3 r = texture2D(tex, clamp(uv, 0.002, 0.998)).rgb; vec3 V = (cameraPosition - vW) / dist; float f = 0.3 + 0.7 * pow(1.0 - clamp(V.y, 0.0, 1.0), 2.5);' +
      'gl_FragColor = vec4(mix(base, r, f * amt), 1.0); }'
  });
  const wg = new THREE.PlaneGeometry(6, 17); wg.rotateX(-HP);
  const water = new THREE.Mesh(wg, wm); water.position.set(0, 0.3, -32.5); world.add(water);
  DYN.refl = { rt, mat: wm, mesh: water, vcam: (() => { const v = new THREE.PerspectiveCamera(); v.layers.enable(1); return v; })(), box: new THREE.Box3(new THREE.Vector3(-3, 0.2, -41), new THREE.Vector3(3, 0.5, -24)),
    frustum: new THREE.Frustum(), pm: new THREE.Matrix4(), plane: new THREE.Plane(), clip: new THREE.Vector4(), q: new THREE.Vector4(), n: new THREE.Vector3(0, 1, 0), o: new THREE.Vector3(0, 0.3, 0) };
  const stm = new THREE.MeshBasicMaterial({ map: texStreak(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3 });
  const stg = new THREE.PlaneGeometry(1.5, 13); stg.rotateX(-HP);
  const streak = new THREE.Mesh(stg, stm); streak.position.set(0, 0.306, -34.4); streak.renderOrder = 3; streak.layers.set(1); world.add(streak); DYN.streak = stm; DYN.streakMesh = streak;
  const sails = [[0xf7f3ea, 0xe2574c], [0xf2b33d, 0xf7f3ea], [0x3d8fd1, 0xf7f3ea], [0xf7f3ea, 0x56b36a], [0xe2574c, 0xf2b33d], [0xf7f3ea, 0x9b6cc9], [0xef8a3c, 0xf7f3ea]];
  const hulls = [0x25406e, 0x8c3b32, 0x2f5d50, 0xc49a3a, 0x1f2a44, 0x7a2f4a, 0x39566b], lanes = [-2.2, -1.4, -0.6, 0.5, 1.3, 2.1, -0.1];
  for (let i = 0; i < 7; i++) {
    const b = new Batch(); sailboatModel(b, hulls[i], sails[i][0], sails[i][1]);
    const m = b.mesh(matSolid, false, false); world.add(m);
    DYN.boats.push({ m, x: lanes[i], d0: (i * 2.31 + (i % 2) * 1.1) % 15.2, v: 0.085 + (i % 3) * 0.02, ph: i * 1.7 });
  }
  // lamps: off by day, warm at dusk
  const LAMPS = [[0, 3.1, -9, 0xffc48a, 1.0, 26], [0, 3.1, -51, 0xffc48a, 1.0, 22], [0, 2.5, -22.2, 0xffb870, 0.9, 13], [-5.6, 3.0, -32, 0xffc070, 0.5, 13], [5.6, 3.0, -32, 0xffc070, 0.5, 13],
    [-16.4, 2.7, -38, 0xffc48a, 0.8, 14], [0, 3.0, 13.8, 0xffc48a, 0.7, 13], [-16.4, 2.8, -13, 0xffc48a, 0.7, 15], [16.4, 2.8, -13, 0xffc48a, 0.7, 15], [16.4, 2.7, -38, 0xffc48a, 0.7, 14], [(PLAY[0] + PLAY[2]) / 2, 3.6, (PLAY[1] + PLAY[3]) / 2, 0xffc48a, 0.9, 24]];
  for (const L of LAMPS) { const l = new THREE.PointLight(L[3], 0, L[5], 2); l.color.convertSRGBToLinear(); l.position.set(L[0], L[1], L[2]); scene.add(l); DYN.lamps.push({ l, base: L[4] }); }
  DYN.green = new THREE.PointLight(0x4dffaa, 0, 17, 2); DYN.green.color.convertSRGBToLinear(); DYN.green.position.set(0, 2.6, -41.5); scene.add(DYN.green);
  const hW = texHalo('255,214,150'), hG = texHalo('90,255,175');
  for (const h of DYN.halos) {
    h.s = new THREE.Sprite(new THREE.SpriteMaterial({ map: h.kind === 'green' ? hG : hW, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    h.s.position.set(h.p[0], h.p[1], h.p[2]); h.s.scale.setScalar(h.size); h.s.renderOrder = 4; h.s.layers.set(1); world.add(h.s);
  }
  for (const k of KEYS) { k.c = {}; for (const n of ['sun', 'hs', 'hg', 'top', 'hor', 'cl']) k.c[n] = new THREE.Color(k[n]); for (const n of ['sun', 'hs', 'hg']) k.c[n + 'L'] = k.c[n].clone().convertSRGBToLinear(); }   // lights shine in linear light; the sky is painted as it looks
  initAO();
  has3d = true;
}

const PANE = { day: null, lit: null, dayD: null, nightD: null, w0: null, w1: null, g0: null, g1: null };
function setTime(t) {
  if (Math.abs(t - lastT) < 1e-5) return;
  lastT = t;
  if (!PANE.day) { PANE.day = new THREE.Color(0x5a6b82); PANE.lit = new THREE.Color(0xffd27a); PANE.dayD = new THREE.Color(0x4d5c72); PANE.nightD = new THREE.Color(0x1b2136); PANE.w0 = new THREE.Color(0x3a7d9c); PANE.w1 = new THREE.Color(0x0f2548); PANE.g0 = new THREE.Color(0xffffff); PANE.g1 = new THREE.Color(0xa4bcf2); for (const n of ['day', 'lit', 'dayD', 'nightD', 'g1']) PANE[n].convertSRGBToLinear(); }
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1], k = clamp((t - a.t) / (b.t - a.t), 0, 1), L = p => lerp(a[p], b[p], k);
  const az = L('az') * PI / 180, e = L('el') * PI / 180, glow = L('glow');
  sunDir.set(Math.cos(e) * Math.cos(az), Math.sin(e), Math.cos(e) * Math.sin(az));
  sun.color.copy(a.c.sunL).lerp(b.c.sunL, k); sun.intensity = L('si') * (1.15 - 0.25 * glow);
  hemi.color.copy(a.c.hsL).lerp(b.c.hsL, k); hemi.groundColor.copy(a.c.hgL).lerp(b.c.hgL, k); hemi.intensity = L('hi') * (0.92 - 0.2 * glow);
  fill.color.copy(hemi.color); fill.intensity = 0.17 * (1 - 0.4 * glow); fill.position.set(-sunDir.x, 0.75, -sunDir.z);
  skyMat.uniforms.top.value.copy(a.c.top).lerp(b.c.top, k); skyMat.uniforms.hor.value.copy(a.c.hor).lerp(b.c.hor, k);
  skyMat.uniforms.sunDir.value.copy(sunDir); skyMat.uniforms.sunCol.value.copy(a.c.sun).lerp(b.c.sun, k); skyMat.uniforms.sunAmt.value = 1 - glow * 0.75;
  scene.fog.color.copy(skyMat.uniforms.hor.value);
  skyMat.uniforms.cl.value.copy(a.c.cl).lerp(b.c.cl, k);
  stars.material.opacity = L('star');
  matGlow.color.setScalar(0.84 + 0.16 * glow).convertSRGBToLinear();
  matWinLit.color.copy(PANE.day).lerp(PANE.lit, glow); matWinDark.color.copy(PANE.dayD).lerp(PANE.nightD, glow);
  matRoof.color.copy(PANE.g0).lerp(PANE.g1, glow); matRoof.opacity = 1 - 0.5 * glow;   // by night the glass is a cool sheen over the lit room, not a white sheet
  DYN.refl.mat.uniforms.base.value.copy(PANE.w0).lerp(PANE.w1, glow); DYN.refl.mat.uniforms.amt.value = 0.72 + 0.2 * glow; DYN.streak.opacity = 0.22 + 0.4 * glow;
  renderer.setClearColor(skyMat.uniforms.hor.value);
  for (const q of DYN.lamps) q.l.intensity = q.base * glow;
  DYN.green.intensity = 0.15 + 0.8 * glow;
  state.glow = glow;
  setHalos();
  lastShadow = '';
}
function setHalos() {
  const galaOn = DYN.gala.visible;
  for (const h of DYN.halos) h.s.material.opacity = h.kind === 'green' ? (0.5 + 0.5 * state.glow) * (h.k || 1) : (h.gala && !galaOn ? 0 : state.glow * 0.9);
}

/* ---------- camera ---------- */
const wrap = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
function pose(s) { const dx = s.look[0] - s.pos[0], dy = s.look[1] - s.pos[1], dz = s.look[2] - s.pos[2]; return { yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }; }
function shiftOf(s) { return s.shift === undefined ? 1 : s.shift; }
const galaOn = s => s.t >= 0.9;   // the gala is set out for the dusk stops

function placeAt(i) {
  const s = TOUR[i], p = pose(s);
  cam.pos.set(s.pos[0], s.pos[1], s.pos[2]); cam.yaw = p.yaw; cam.pitch = p.pitch; cam.yawOff = cam.pitchOff = 0; cam.shift = shiftOf(s); cam.lift = 1; cam.t = s.t; cam.look = null;
  cam.sh = s.sh || null;
  DYN.gala.visible = DYN.galaGlow.visible = galaOn(s); setHalos(); lastShadow = '';
  dirty = true;
}
function makeTransition(a, b) {
  const A = TOUR[a], B = TOUR[b], fwd = b > a, V = THREE.Vector3;
  const via = ((fwd ? B.via : A.via) || []).slice(); if (!fwd) via.reverse();
  const pts = [cam.pos.clone()];
  via.forEach((v, k) => pts.push(v.length === 3 ? new V(v[0], v[1], v[2]) : new V(v[0], lerp(A.pos[1], B.pos[1], (k + 1) / (via.length + 1)), v[1])));
  pts.push(new V(B.pos[0], B.pos[1], B.pos[2]));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), len = curve.getLength(), fly = !!(A.fly || B.fly), pb = pose(B);
  const y0 = cam.yaw + cam.yawOff, p0 = clamp(cam.pitch + cam.pitchOff, -1.3, 1.3), N = 40, wT = fly ? 0 : clamp((len - 2.5) / 3.5, 0, 1);
  const yaws = new Float32Array(N), pits = new Float32Array(N), tans = [], tan = new V();
  let prev = y0;
  for (let i = 0; i < N; i++) { const q = i / (N - 1), u = q * q * q * (q * (6 * q - 15) + 10); curve.getTangentAt(clamp(u, 0, 1), tan); prev = prev + wrap(Math.atan2(tan.x, tan.z) - prev); tans.push(prev); }
  const ref = lerp(y0, tans[N - 1], wT), y1 = ref + wrap(pb.yaw - ref);
  for (let i = 0; i < N; i++) {
    const q = i / (N - 1), A_ = sstep(0, 0.3, q) * wT, B_ = lerp(smooth(q), sstep(0.55, 0.98, q), wT);
    yaws[i] = lerp(lerp(y0, tans[i], A_), y1, B_); pits[i] = lerp(lerp(p0, -0.03, A_), pb.pitch, B_);
  }
  cam.yaw = y0; cam.pitch = p0; cam.yawOff = cam.pitchOff = 0;
  const la = new V(), dir = new V(Math.sin(y0) * Math.cos(p0), Math.sin(p0), Math.cos(y0) * Math.cos(p0));
  la.copy(cam.pos).addScaledVector(dir, 30);
  return { a, b, curve, len, fly, dur: fly ? 5.4 : clamp(0.95 + len / 4.4, 1.3, 5.6), q: 0, yaws, pits, N, y1, p1: pb.pitch,
    t0: cam.t, t1: B.t, s0: cam.shift, s1: shiftOf(B), shA: cam.sh || null, shB: B.sh || null, lookA: la, lookB: new V(B.look[0], B.look[1], B.look[2]), shown: false };
}
function stepTransition(dt) {
  tr.q = Math.min(1, tr.q + dt / tr.dur);
  // u is held at 1: on the last frame of a walk that lasts a whole number of frames, q is a hair short of 1 and the
  // easing rounds to a hair over it, and the curve throws when asked for a point past its end (test/frames.js)
  const q = tr.q, u = clamp(q * q * q * (q * (6 * q - 15) + 10), 0, 1), e = smooth(q);
  tr.curve.getPointAt(u, cam.pos);
  if (tr.fly) { cam.look = cam.look || new THREE.Vector3(); cam.look.lerpVectors(tr.lookA, tr.lookB, e); }
  else {
    if (tr.len > 2) cam.pos.y += Math.sin(u * tr.len * TAU / 1.45) * 0.02 * sstep(0, 0.18, q) * (1 - sstep(0.82, 1, q));
    const f = q * (tr.N - 1), i0 = Math.floor(f), i1 = Math.min(tr.N - 1, i0 + 1), k = f - i0;
    cam.yaw = lerp(tr.yaws[i0], tr.yaws[i1], k); cam.pitch = lerp(tr.pits[i0], tr.pits[i1], k);
  }
  cam.t = lerp(tr.t0, tr.t1, e); cam.shift = lerp(tr.s0, tr.s1, e); cam.shE = e;
  if (!tr.shown && q >= 0.58) { tr.shown = true; showCard(tr.b); }
  if (q >= 1) endTransition();
}
function endTransition() {
  if (!tr) return;
  const b = tr.b; tr = null; cam.shE = undefined;
  placeAt(b); showCard(b);
}
function liveFocus() { return [cam.pos.x + Math.sin(cam.yaw) * 9, cam.pos.z + Math.cos(cam.yaw) * 9, 27]; }
function shadowFocus() {
  let f;
  if (tr) { const A = tr.shA || liveFocus(), B = tr.shB || liveFocus(), e = cam.shE || 0; f = [lerp(A[0], B[0], e), lerp(A[1], B[1], e), lerp(A[2], B[2], e)]; }
  else f = cam.sh || liveFocus();
  const S = f[2], texel = 2 * S / sun.shadow.mapSize.x;
  // snap the shadow frame to whole texels so edges do not crawl while walking
  _a.set(0, 1, 0); _b.crossVectors(_a, sunDir).normalize(); _d.crossVectors(sunDir, _b).normalize();
  _n.set(f[0], 0, f[1]);
  const fx = _n.dot(_b), fy = _n.dot(_d);
  _n.addScaledVector(_b, Math.round(fx / texel) * texel - fx).addScaledVector(_d, Math.round(fy / texel) * texel - fy);
  const key = _n.x.toFixed(3) + ',' + _n.z.toFixed(3) + ',' + S.toFixed(2) + ',' + sunDir.x.toFixed(4) + ',' + sunDir.y.toFixed(4);
  if (key === lastShadow) return;
  lastShadow = key;
  sun.target.position.copy(_n); sun.position.copy(_n).addScaledVector(sunDir, 240); sun.target.updateMatrixWorld();
  const c = sun.shadow.camera; c.left = -S; c.right = S; c.top = S; c.bottom = -S; c.near = 20; c.far = 560; c.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate = true;
}
const _look = { v: null };
function updateCamera() {
  camera.position.copy(cam.pos);
  if (cam.look) camera.lookAt(cam.look);
  else {
    const y = cam.yaw + cam.yawOff, p = clamp(cam.pitch + cam.pitchOff, -1.35, 1.35), cp = Math.cos(p);
    _look.v = _look.v || new THREE.Vector3();
    camera.lookAt(_look.v.set(cam.pos.x + Math.sin(y) * cp, cam.pos.y + Math.sin(p), cam.pos.z + Math.cos(y) * cp));
  }
  const sx = view.wide ? cam.shift * view.baseX : 0, sy = view.wide ? 0 : view.baseY * cam.lift;   // room for the card: beside it on a wide screen, above it on a narrow one
  camera.setViewOffset(view.W, view.H, -sx, sy, view.W, view.H);
  setTime(cam.t);
  shadowFocus();
  skyMesh.position.copy(cam.pos); stars.position.copy(cam.pos);
  camera.updateMatrixWorld(true);
}
// planar reflection for the pond: render the scene from a mirrored camera, clipped at the waterline
const _f = { fwd: null, tgt: null };
function reflect() {
  const R = DYN.refl, c = camera, h = 0.3;
  R.pm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); R.frustum.setFromProjectionMatrix(R.pm);
  R.seen = c.position.y > h + 0.05 && R.frustum.intersectsBox(R.box);   // is the water in view? (free walk keeps the boats sailing only then)
  if (!R.seen) return;
  _f.fwd = _f.fwd || new THREE.Vector3(); _f.tgt = _f.tgt || new THREE.Vector3();
  const v = R.vcam;
  _f.fwd.set(0, 0, -1).applyQuaternion(c.quaternion);
  _f.tgt.copy(c.position).add(_f.fwd); _f.tgt.y = 2 * h - _f.tgt.y;
  v.position.set(c.position.x, 2 * h - c.position.y, c.position.z);
  v.up.set(0, 1, 0).applyQuaternion(c.quaternion); v.up.y = -v.up.y;
  v.lookAt(_f.tgt); v.updateMatrixWorld(true);
  v.projectionMatrix.copy(c.projectionMatrix);
  R.mat.uniforms.tm.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
  // oblique near plane at the waterline (Lengyel), so nothing below the surface is mirrored
  R.plane.setFromNormalAndCoplanarPoint(R.n, R.o).applyMatrix4(v.matrixWorldInverse);
  R.clip.set(R.plane.normal.x, R.plane.normal.y, R.plane.normal.z, R.plane.constant);
  const e = v.projectionMatrix.elements;
  R.q.set((Math.sign(R.clip.x) + e[8]) / e[0], (Math.sign(R.clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
  R.clip.multiplyScalar(2 / R.clip.dot(R.q));
  e[2] = R.clip.x; e[6] = R.clip.y; e[10] = R.clip.z + 1 - 0.003; e[14] = R.clip.w;
  v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
  R.mesh.visible = false; DYN.streakMesh.visible = false;
  renderer.setRenderTarget(R.rt); renderer.render(scene, v); renderer.setRenderTarget(null);
  R.mesh.visible = true; DYN.streakMesh.visible = true;
}
function animate(dt) {
  clock += dt; DYN.refl.mat.uniforms.time.value = clock;
  for (const b of DYN.boats) {
    const d = (b.d0 + clock * b.v) % 15.2, s = sstep(0, 0.9, d) * (1 - sstep(14.3, 15.2, d)) * 1.5;
    b.m.position.set(b.x + Math.sin(clock * 0.25 + b.ph) * 0.22, 0.3 + Math.sin(clock * 1.3 + b.ph) * 0.012, -24.9 - d);
    b.m.rotation.set(0, Math.sin(clock * 0.4 + b.ph) * 0.12, Math.sin(clock * 0.9 + b.ph) * 0.05);
    b.m.scale.setScalar(Math.max(0.001, s));
  }
  for (const h of DYN.halos) if (h.main) h.s.scale.setScalar(h.size * (1 + Math.sin(clock * 1.6) * 0.06));
}
function resize() {
  const W = window.innerWidth, H = window.innerHeight;
  view.W = W; view.H = H; view.wide = W >= 860 && W > H * 1.05;
  document.body.classList.toggle('narrow', !view.wide);
  const r = el.card.getBoundingClientRect();
  view.baseX = view.wide ? Math.min(W * 0.24, (r.right + 16) / 2) * 0.92 : 0;
  view.baseY = view.wide ? 0 : Math.min(H * 0.22, r.height * 0.5);
  if (!has3d) return;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  camera.fov = clamp(2 * Math.atan(Math.tan(39 * PI / 180) / camera.aspect) * 180 / PI, 50, 82);
  dirty = true;
}
let prevNow = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - prevNow) / 1000 || 0.016), raw = (now - prevNow) / 1000; prevNow = now;
  let need = dirty; dirty = false;
  if (tr) { stepTransition(dt); need = true; if (!window.__noAdapt) adapt(raw); }
  if (free.on && stepFree(dt)) { need = true; if (!window.__noAdapt) adapt(raw); }
  if ((free.on ? DYN.refl.seen : TOUR[state.i].live || tr) && walk) { animate(dt); need = true; }
  if (need) { updateCamera(); reflect(); draw(); marker(); perf.drawn++; }
}
// keep the walk smooth on slower machines: first drop resolution, then the contact shading, then shadow detail
function adapt(dt) {
  if (dt > 0.5) return;
  perf.sum += dt; perf.n++;
  if (perf.n < 36) return;
  const avg = perf.sum / perf.n; perf.n = 0; perf.sum = 0;
  if (avg < 0.03) return;
  if (perf.level === 0 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); renderer.setSize(view.W, view.H, false); perf.level = 1; }
  else if (perf.level <= 1 && AO.on) { AO.on = false; perf.level = 2; }
  else if (perf.level <= 2 && sun.shadow.mapSize.x > 2048) { sun.shadow.mapSize.set(2048, 2048); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } lastShadow = ''; perf.level = 3; }
}

// Where a person cannot be: every solid between shin and head height, marked on a grid of 10 cm cells
// (nx by nz of them, from x0, z0). Used by the path test below and by the free walk.
function solidCells(x0, z0, nx, nz) {
  const g = solidMesh.geometry.attributes.position.array, cell = 0.1, grid = new Uint8Array(nx * nz);
  for (let i = 0; i < g.length; i += 9) {
    const ymin = Math.min(g[i + 1], g[i + 4], g[i + 7]), ymax = Math.max(g[i + 1], g[i + 4], g[i + 7]);
    if (ymax < 0.35 || ymin > 1.75) continue;
    const ax = Math.floor((Math.min(g[i], g[i + 3], g[i + 6]) - x0) / cell), bx = Math.floor((Math.max(g[i], g[i + 3], g[i + 6]) - x0) / cell);
    const az = Math.floor((Math.min(g[i + 2], g[i + 5], g[i + 8]) - z0) / cell), bz = Math.floor((Math.max(g[i + 2], g[i + 5], g[i + 8]) - z0) / cell);
    for (let x = Math.max(0, ax); x <= Math.min(nx - 1, bx); x++) for (let z = Math.max(0, az); z <= Math.min(nz - 1, bz); z++) grid[z * nx + x] = 1;
  }
  return grid;
}
// test aid: does any walk between neighbouring stops pass through walls or furniture?
function checkPaths(mode) {
  const T = TOURS[mode || MODE];
  const cell = 0.1, x0 = -30, z0 = -64, nx = 600, nz = 1100, grid = solidCells(x0, z0, nx, nz), V = THREE.Vector3;
  const hits = [], rad = 3;
  for (let a = 0; a < T.length - 1; a++) {
    const A = T[a], B = T[a + 1], via = B.via || [], pts = [new V(A.pos[0], A.pos[1], A.pos[2])];
    via.forEach((v, k) => pts.push(v.length === 3 ? new V(v[0], v[1], v[2]) : new V(v[0], lerp(A.pos[1], B.pos[1], (k + 1) / (via.length + 1)), v[1])));
    pts.push(new V(B.pos[0], B.pos[1], B.pos[2]));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), q = new V();
    let worst = null, n = 0;
    for (let k = 0; k <= 300; k++) {
      curve.getPointAt(k / 300, q);
      if (q.y > 2.2) continue;
      const cx = Math.floor((q.x - x0) / cell), cz = Math.floor((q.z - z0) / cell);
      let hit = false;
      for (let dx = -rad; dx <= rad && !hit; dx++) for (let dz = -rad; dz <= rad; dz++) if (dx * dx + dz * dz <= rad * rad && grid[(cz + dz) * nx + cx + dx]) { hit = true; break; }
      if (hit) { n++; if (!worst) worst = [+(k / 300).toFixed(2), +q.x.toFixed(2), +q.z.toFixed(2)]; }
    }
    if (n) hits.push({ from: A.id, to: B.id, samples: n, first: worst });
  }
  return hits;
}

/* ---------- free walk ----------
   The walker is a point at eye height that may not come nearer than 30 cm to anything solid: the grid below is
   solidCells() grown by that much, so one cell says whether a spot is free. Outside the grid is the edge of the world. */
const GX = -50, GZ = -80, GNX = 1060, GNZ = 1300;
function buildGrid() {
  const occ = solidCells(GX, GZ, GNX, GNZ), out = new Uint8Array(GNX * GNZ), disc = [];
  for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) if (dx * dx + dz * dz <= 9) disc.push(dz * GNX + dx);
  for (let z = 3; z < GNZ - 3; z++) for (let x = 3, k = z * GNX + 3; x < GNX - 3; x++, k++) if (occ[k]) for (let j = 0; j < disc.length; j++) out[k + disc[j]] = 1;
  return out;
}
function inWorld(x, z) { return x > GX + 0.4 && z > GZ + 0.4 && x < GX + GNX / 10 - 0.4 && z < GZ + GNZ / 10 - 0.4; }
function blocked(x, z) { return !inWorld(x, z) || free.grid[Math.floor((z - GZ) * 10) * GNX + Math.floor((x - GX) * 10)] === 1; }
// one frame's step, in pieces short enough not to skip a wall; a blocked step slides along what blocks it
function freeMove(dx, dz) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.06)), sx = dx / n, sz = dz / n, p = cam.pos;
  for (let i = 0; i < n; i++) {
    if (!blocked(p.x + sx, p.z + sz)) { p.x += sx; p.z += sz; }
    else if (blocked(p.x, p.z)) { if (!inWorld(p.x + sx, p.z + sz)) break; p.x += sx; p.z += sz; }   // set down inside something: may walk out of it
    else if (!blocked(p.x + sx, p.z)) p.x += sx;
    else if (!blocked(p.x, p.z + sz)) p.z += sz;
    else break;
  }
}
// The door to the playground opens for a walker who comes near, and shuts behind them. Says whether it moved.
function swingDoor(dt) {
  const d = DYN.door, want = free.on && Math.hypot(cam.pos.x - d.x, cam.pos.z - d.z) < 3 ? 1 : 0;
  if (d.open === want) return false;
  d.open = want ? Math.min(1, d.open + dt * 2.6) : Math.max(0, d.open - dt * 1.5);
  const e = smooth(d.open);
  for (const p of d.parts) p.g.rotation.y = p.s * (HP - e * (HP + 0.12));   // from shut across the doorway to a little past square, outwards
  return true;
}
// the stop whose circle the walker stands in, or -1. A circle is kept until the walker is clearly out of it or
// clearly nearer to another one, so that two circles side by side do not flicker.
function nearStop() {
  const d = k => Math.hypot(STOPS[k].pos[0] - cam.pos.x, STOPS[k].pos[2] - cam.pos.z);
  let best = -1, bd = 1e9;
  for (let k = 1; k < STOPS.length; k++) if (free.marks[k]) { const q = d(k); if (q < bd) { bd = q; best = k; } }
  if (free.near > 0) { const dc = d(free.near); if (dc < 0.95 && bd > dc - 0.12) return free.near; }
  return bd < 0.62 ? best : -1;
}
function setNear(k) {
  if (k === free.near) return;
  free.near = k;
  if (k > 0) { showNote(k); free.ring.position.set(STOPS[k].pos[0], 0.056, STOPS[k].pos[2]); } else hideCard();
  if (free.ring) free.ring.visible = k > 0;
  el.plan.querySelectorAll('.tour[data-mode="full"] .stop').forEach(c => c.classList.toggle('on', +c.dataset.i === k));
  dirty = true;
}
function buildMarks() {
  const geo = new THREE.PlaneGeometry(0.84, 0.84), rg = new THREE.PlaneGeometry(1.36, 1.36); geo.rotateX(-HP); rg.rotateX(-HP);
  free.group = new THREE.Group();
  free.marks = STOPS.map((s, k) => {
    if (!k || s.fly) return null;
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texMark(k), transparent: true, depthWrite: false }));
    m.position.set(s.pos[0], 0.05, s.pos[2]); m.renderOrder = 3; free.group.add(m);
    return m;
  });
  free.ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: texRing(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  free.ring.renderOrder = 4; free.ring.visible = false; free.group.add(free.ring);
  world.add(free.group);
}
function toggleNotes(on) {
  on = on === undefined ? !free.notes : !!on;
  if (on === free.notes || (on && !free.on)) return;
  free.notes = on;
  el.notes.setAttribute('aria-pressed', on ? 'true' : 'false'); document.body.classList.toggle('notes', on);
  if (on && !free.marks) buildMarks();
  if (free.group) free.group.visible = on;
  if (on) { free.check = true; if (free.intro) { free.intro = false; hideCard(); } } else setNear(-1);
  dirty = true;
}
function stepFree(dt) {
  const K = free.keys, yaw = cam.yaw + cam.yawOff, sp = free.run ? 6 : 3.2, turn = (K[5] ? 1 : 0) - (K[6] ? 1 : 0);
  let f = (K[1] ? 1 : 0) - (K[2] ? 1 : 0), s = (K[4] ? 1 : 0) - (K[3] ? 1 : 0), tx = 0, tz = 0, ch = free.check;
  free.check = false;
  if (turn) { cam.yaw += turn * 1.7 * dt; ch = true; }
  if (f || s) {
    const n = Math.hypot(f, s); f /= n; s /= n; free.goal = null;
    tx = (Math.sin(yaw) * f - Math.cos(yaw) * s) * sp; tz = (Math.cos(yaw) * f + Math.sin(yaw) * s) * sp;
  } else if (free.goal) {
    const dx = free.goal.x - cam.pos.x, dz = free.goal.z - cam.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.12) free.goal = null; else { const v = Math.min(sp, d * 4 + 0.5); tx = dx / d * v; tz = dz / d * v; }
  }
  if (free.intro && (f || s || turn || free.goal)) { free.intro = false; hideCard(); }
  const e = Math.min(1, dt * 9);
  free.vx += (tx - free.vx) * e; free.vz += (tz - free.vz) * e;
  if (Math.abs(free.vx) + Math.abs(free.vz) > 0.02) {
    const ox = cam.pos.x, oz = cam.pos.z;
    freeMove(free.vx * dt, free.vz * dt);
    const went = Math.hypot(cam.pos.x - ox, cam.pos.z - oz);
    if (went > 1e-6) ch = true;
    if (free.goal) { free.stall = went < 0.2 * Math.hypot(free.vx, free.vz) * dt ? free.stall + dt : 0; if (free.stall > 0.3) free.goal = null; }   // against a wall: stop trying
  } else free.vx = free.vz = 0;
  // settle into the walk after the title or a jump: eye height, the scene centred, the light of late morning
  if (Math.abs(cam.pos.y - EYE) > 0.002) { cam.pos.y += (EYE - cam.pos.y) * Math.min(1, dt * 5); ch = true; } else cam.pos.y = EYE;
  if (cam.shift > 0.002 || cam.lift > 0.002) { const q = 1 - Math.min(1, dt * 5); cam.shift *= q; cam.lift *= q; ch = true; } else cam.shift = cam.lift = 0;
  if (Math.abs(cam.t - FREE_T) > 0.0005) { cam.t += (FREE_T - cam.t) * Math.min(1, dt * 2.5); ch = true; } else cam.t = FREE_T;
  if (swingDoor(dt)) ch = true;
  if (!ch) return false;
  // shadows: one wide frame that follows the walker in 8 m steps, so the shadow map is redrawn now and then, not every frame
  const gx = Math.round(cam.pos.x / 8) * 8, gz = Math.round(cam.pos.z / 8) * 8;
  if (!cam.sh || cam.sh[0] !== gx || cam.sh[1] !== gz) cam.sh = [gx, gz, 40];
  if (free.notes) {
    setNear(nearStop());
    for (const m of free.marks) if (m) m.rotation.y = Math.atan2(cam.pos.x - m.position.x, cam.pos.z - m.position.z);   // each number reads the right way up from where the walker is
  }
  return true;
}
// a click or tap on the scene: walk to that spot on the ground (towards the horizon, a few steps that way)
function freeClick(px, py) {
  const v = new THREE.Vector3(px / view.W * 2 - 1, 1 - py / view.H * 2, 0.5).unproject(camera).sub(camera.position), h = Math.hypot(v.x, v.z);
  if (h < 1e-6) return;
  const d = Math.min(18, v.y < -1e-4 ? camera.position.y / -v.y * h : 8);
  free.goal = { x: cam.pos.x + v.x / h * d, z: cam.pos.z + v.z / h * d }; free.stall = 0;
}
function startFree(o) {
  if (!has3d || free.on) return;
  if (tr) { tr = null; cam.shE = undefined; }
  if (cam.pos.y > 3) placeAt(0);   // from the view above the school: start at the gate
  state.i = 0;
  free.on = true; free.keys = []; free.run = false; free.vx = free.vz = 0; free.goal = null; free.near = -1; free.check = true;
  if (!free.grid) free.grid = buildGrid();
  cam.yaw += cam.yawOff; cam.yawOff = 0; cam.look = null; cam.sh = null;
  DYN.gala.visible = DYN.galaGlow.visible = false; setHalos();
  document.body.classList.add('free'); document.body.dataset.mode = 'free';
  el.back.hidden = el.next.hidden = true; el.notes.hidden = el.exit.hidden = false;
  el.count.textContent = TOUR_INFO.free.name;
  el.plan.querySelectorAll('.stop').forEach(c => { c.classList.remove('on'); c.classList.remove('seen'); });
  el.listBody.querySelectorAll('[aria-current]').forEach(b => b.removeAttribute('aria-current'));
  try { history.replaceState(null, '', '#free-walk'); } catch (e) { /* sandboxed frames may refuse */ }
  el.card.dataset.kind = 'stop'; el.cap.hidden = true; el.capN.textContent = '';
  el.place.textContent = FREE.place; el.title.textContent = FREE.title; el.body.innerHTML = FREE.html; el.scroll.scrollTop = 0;
  el.card.classList.remove('out'); free.intro = true;
  if (o && o.notes) toggleNotes(true);
  dirty = true;
}
// leaving puts the page's own controls back; where the tour goes next is the caller's business (go)
function exitFree() {
  if (!free.on) return;
  toggleNotes(false);
  free.on = false; free.keys = []; free.goal = null; free.intro = false; free.jump = null;
  swingDoor(9);   // the door to the playground shuts
  document.body.classList.remove('free'); document.body.dataset.mode = MODE;
  el.back.hidden = el.next.hidden = false; el.notes.hidden = el.exit.hidden = true;
}
// set the walker down where a stop stands, looking the way the stop looks
function freeJump(s) {
  free.jump = s; free.goal = null;
  el.veil.classList.add('on');
  setTimeout(() => {
    if (!free.on || free.jump !== s) return;
    const p = pose(s);
    cam.pos.set(s.pos[0], EYE, s.pos[2]); cam.yaw = p.yaw; cam.pitch = p.pitch; cam.yawOff = cam.pitchOff = 0; free.vx = free.vz = 0; free.check = true; free.jump = null;
    if (free.intro) { free.intro = false; hideCard(); }
    el.veil.classList.remove('on'); dirty = true;
  }, 230);
}

/* ---------- the card, the map, the list ---------- */
function showCard(i) {
  const s = TOUR[i];
  el.card.dataset.kind = s.kind || 'stop';
  el.cap.hidden = i === 0; el.capN.textContent = i === 0 ? '' : String(i);
  el.place.textContent = s.place; el.title.textContent = s.title;
  el.body.innerHTML = s.html + (s.kind === 'title' ? startButtons() : '');
  el.scroll.scrollTop = 0;   // a long card scrolls on a small screen; the next card starts at its top
  el.card.classList.remove('out');
}
// free walk with Notes on: the full version's card for the stop the walker stands at
function showNote(k) {
  const s = STOPS[k];
  el.card.dataset.kind = 'stop'; el.cap.hidden = false; el.capN.textContent = String(k);
  el.place.textContent = s.place; el.title.textContent = s.title; el.body.innerHTML = s.html; el.scroll.scrollTop = 0;
  el.card.classList.remove('out');
}
// the starting screen offers both versions, and the free walk; the highlighted version is what → starts
function startButtons() {
  let h = '<div class="starts" role="group" aria-label="Choose a version">';
  for (const m of ['full', 'quick']) {
    h += '<button type="button" class="btn start" id="start-' + m + '" data-start="' + m + '"' + (m === MODE ? ' aria-current="true"' : '') + '><span class="lamp" aria-hidden="true"></span><span class="lbl">' +
      TOUR_INFO[m].name + '</span><small>' + (TOURS[m].length - 1) + ' stops · ' + TOUR_INFO[m].time + '</small></button>';
  }
  h += '<button type="button" class="btn start" id="start-free" data-start="free"><span class="lbl">' + TOUR_INFO.free.name + '</span><small>' + TOUR_INFO.free.time + '</small></button>';
  h += '</div><label class="walk"><input type="checkbox" id="walk"' + (walk ? ' checked' : '') + '>Walk between stops</label>';
  return h + '<p class="hint">Press → to start the highlighted version. Drag to look around.</p>';
}
function hideCard() { el.card.classList.add('out'); }
function chrome(i) {
  el.back.disabled = i === 0; el.next.disabled = i === TOUR.length - 1;
  el.count.textContent = (MODE === 'quick' ? 'Quick ' : '') + i + ' / ' + (TOUR.length - 1);
  el.plan.querySelectorAll('.tour[data-mode="' + MODE + '"] .stop').forEach(c => { const k = +c.dataset.i; c.classList.toggle('on', k === i); c.classList.toggle('seen', k < i); });
  el.listBody.querySelectorAll('button').forEach(b => { if (listMode === MODE && +b.dataset.i === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  try { history.replaceState(null, '', '#' + TOUR[i].id); } catch (e) { /* sandboxed frames may refuse */ }
  if (!has3d) markerAt(TOUR[i].pos[0], TOUR[i].pos[2], pose(TOUR[i]).yaw);
}
function setMode(m) {
  if (m === MODE || !TOURS[m]) return;
  if (tr && has3d) { const b = tr.b; tr = null; cam.shE = undefined; placeAt(b); }
  MODE = m; TOUR = TOURS[m]; document.body.dataset.mode = m;
}
// from the starting screen: choose a version and walk to its first stop
function startTour(m) { setMode(m); state.i = 0; go(1); }
function go(i, o) {
  o = o || {};
  if (free.on) { exitFree(); o.force = o.jump = true; }   // any step of the tour ends a free walk
  i = clamp(i, 0, TOUR.length - 1);
  if (i === state.i && !o.force) return;
  const from = state.i;
  if (tr) { tr = null; cam.shE = undefined; placeAt(from); }
  state.i = i; chrome(i);
  if (!has3d) { showCard(i); return; }
  if (o.now) { placeAt(i); showCard(i); return; }
  hideCard();
  if (!walk || o.jump || Math.abs(i - from) !== 1) {
    el.veil.classList.add('on');
    setTimeout(() => { if (state.i !== i) return; if (!free.on) { placeAt(i); showCard(i); } el.veil.classList.remove('on'); }, 230);
    return;
  }
  DYN.gala.visible = DYN.galaGlow.visible = galaOn(TOUR[i]) || galaOn(TOUR[from]); setHalos();
  tr = makeTransition(from, i);
}
const next = () => go(state.i + 1), prev = () => go(state.i - 1);

const NS = 'http://www.w3.org/2000/svg';
function svg(tag, attrs, parent) { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
// the plan is turned so the walk reads left to right: map X = north, map Y = east (drawn at 10 units per metre)
const K = 10, MAPZ = 24.5;
function buildMap() {
  const p = el.plan, X = z => -Math.min(z, MAPZ) * K, Y = x => x * K;
  svg('rect', { x: X(12), y: Y(-22), width: 70 * K, height: 44 * K, class: 'slab' }, p);
  for (const b of BLOCKS) svg('rect', { x: X(b[3]), y: Y(b[0]), width: (b[3] - b[1]) * K, height: (b[2] - b[0]) * K, class: 'wing' }, p);
  svg('rect', { x: X(-24), y: Y(-3), width: 17 * K, height: 6 * K, class: 'water' }, p);
  for (const w of WALL_SPEC) {
    const gaps = w[4].filter(o => !(o.y0 > 0)).map(o => [o.at - o.w / 2, o.at + o.w / 2]).sort((a, b) => a[0] - b[0]);
    let cur = w[2];
    const seg = (a, b) => { if (b - a < 0.05) return; if (w[0] === 'x') svg('line', { x1: X(w[1]), y1: Y(a), x2: X(w[1]), y2: Y(b), class: 'wall' }, p); else svg('line', { x1: X(a), y1: Y(w[1]), x2: X(b), y2: Y(w[1]), class: 'wall' }, p); };
    for (const g of gaps) { seg(cur, g[0]); cur = g[1]; }
    seg(cur, w[3]);
  }
  for (const s of [-1, 1]) for (const z of COLS) svg('rect', { x: X(z) - 3.5, y: Y(s * 7) - 3.5, width: 7, height: 7, class: 'col' }, p);
  for (const g of LIFTS) svg('rect', { x: X(g[3]), y: Y(g[0]), width: (g[3] - g[1]) * K, height: (g[2] - g[0]) * K, class: 'lift' }, p);   // a raised garage door, as plans draw one: a dashed outline
  svg('path', { d: 'M' + X(PDOOR) + ' ' + Y(22.5) + 'v9m-5 -6l5 7l5 -7', class: 'wayout' }, p);   // the way out to the playground, which lies off the plan
  for (const mode of ['full', 'quick']) {
    const T = TOURS[mode], g = svg('g', { class: 'tour', 'data-mode': mode }, p);
    let d = '';
    T.forEach((s, i) => { if (s.fly) return; for (const v of (s.via || [])) d += 'L' + X(v.length === 3 ? v[2] : v[1]) + ' ' + Y(v[0]); d += (i ? 'L' : 'M') + X(s.pos[2]) + ' ' + Y(s.pos[0]); });
    svg('path', { d, class: 'route' }, g);
    T.forEach((s, i) => {
      if (s.fly) return;
      const c = svg('circle', { cx: X(s.pos[2]), cy: Y(s.pos[0]), r: 9.5, class: 'stop', 'data-i': i }, g);
      svg('title', {}, c).textContent = (i ? i + '. ' : '') + s.title;
      c.addEventListener('click', () => { if (free.on) { if (mode === 'full') freeJump(s); } else if (mode === MODE) go(i); });
    });
  }
  // the names go over the route and the dots, one word to a line, each with a dark edge that keeps it clear of both
  for (const r of ROOMS) {
    const w = r[0].toUpperCase().split(' '), t = svg('text', { class: 'room' }, p);
    w.forEach((q, i) => { svg('tspan', { x: X(r[2]), y: Y(r[1]) + 10 + (i - (w.length - 1) / 2) * 28 }, t).textContent = q; });
  }
  const m = svg('g', { id: 'me' }, p);
  svg('path', { d: 'M36 0 L-12 -24 L-12 24 Z', class: 'cone' }, m); svg('circle', { r: 12.5, class: 'dot' }, m);
}
function markerAt(x, z, yaw) { const m = document.getElementById('me'); if (m) m.setAttribute('transform', 'translate(' + (-clamp(z, -59.3, MAPZ) * K).toFixed(1) + ' ' + (clamp(x, -22.6, 22.6) * K).toFixed(1) + ') rotate(' + (Math.atan2(Math.sin(yaw), -Math.cos(yaw)) * 180 / PI).toFixed(1) + ')'); }
function marker() { markerAt(cam.pos.x, cam.pos.z, cam.yaw + cam.yawOff); document.getElementById('me').style.opacity = cam.pos.y > 6 ? 0 : 1; }
function buildList(mode) {
  listMode = mode;
  const T = TOURS[mode], item = (s, i) => '<li><button type="button" data-i="' + i + '"><span class="n">' + (i || '·') + '</span><span class="t">' + s.title + '</span><span class="p">' + (i ? s.place : 'Start') + '</span></button></li>';
  let html = '';
  if (mode === 'full') SECTIONS.forEach((name, k) => { html += '<h3>' + name + '</h3><ol>'; T.forEach((s, i) => { if (s.sec === k) html += item(s, i); }); html += '</ol>'; });
  else { html += '<h3>' + (T.length - 1) + ' stops · ' + TOUR_INFO[mode].time + '</h3><ol>'; T.forEach((s, i) => { html += item(s, i); }); html += '</ol>'; }
  el.listBody.innerHTML = html; el.listBody.scrollTop = 0;
  const open = el.list.classList.contains('open');
  el.list.querySelectorAll('button').forEach(b => { b.tabIndex = open ? 0 : -1; });
  el.list.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === mode ? 'true' : 'false'));
  if (mode === MODE) { const c = el.listBody.querySelector('[data-i="' + state.i + '"]'); if (c) c.setAttribute('aria-current', 'step'); }
}
function toggleList(on) {
  const open = on === undefined ? !el.list.classList.contains('open') : on;
  el.list.classList.toggle('open', open); el.list.setAttribute('aria-hidden', open ? 'false' : 'true'); $('#btn-list').setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open && listMode !== MODE) buildList(MODE);
  el.list.querySelectorAll('button').forEach(b => { b.tabIndex = open ? 0 : -1; });
  if (open) { const c = el.listBody.querySelector('[aria-current]'); if (c) c.scrollIntoView({ block: 'center' }); }
}
// the paper the tour is drawn from, in a modal dialog over the tour; it keeps its place between openings
function openPaper() {
  if (el.paper.open) return;
  toggleList(false); free.keys = []; free.run = false;
  if (el.paper.showModal) el.paper.showModal(); else el.paper.setAttribute('open', '');   // no <dialog> support: shown, not modal
  $('#paper-close').focus();
}
function closePaper() {
  if (!el.paper.open) return;
  if (el.paper.close) el.paper.close(); else el.paper.removeAttribute('open');
}
function toggleMap() { const hid = el.map.classList.toggle('hidden'); $('#btn-map').setAttribute('aria-pressed', hid ? 'false' : 'true'); }
function fullscreen() {
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    else { const r = document.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => {}); }
  } catch (e) { /* not allowed here */ }
}

/* ---------- input ---------- */
function wire() {
  el.next.addEventListener('click', next); el.back.addEventListener('click', prev);
  el.body.addEventListener('click', e => { const b = e.target.closest('[data-start]'); if (b) { if (b.dataset.start === 'free') startFree(); else startTour(b.dataset.start); } });
  el.notes.addEventListener('click', () => toggleNotes()); el.exit.addEventListener('click', () => go(0));
  el.body.addEventListener('change', e => { if (e.target.id === 'walk') { walk = e.target.checked; dirty = true; } });
  el.listBody.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const s = TOURS[listMode][+b.dataset.i];
    if (free.on && s.kind !== 'title' && !s.fly) freeJump(s);   // on a free walk the list sets the walker down at a stop; the title and the view from above end the walk
    else if (listMode !== MODE) { exitFree(); setMode(listMode); go(+b.dataset.i, { force: true, jump: true }); } else go(+b.dataset.i);
    toggleList(false);
  });
  el.list.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) buildList(b.dataset.tab); });
  $('#btn-list').addEventListener('click', () => toggleList()); $('#list-close').addEventListener('click', () => toggleList(false));
  $('#btn-map').addEventListener('click', toggleMap);
  el.paperBtn.addEventListener('click', openPaper); $('#paper-close').addEventListener('click', closePaper);
  el.paper.addEventListener('click', e => { if (e.target === el.paper) closePaper(); });   // a click on the backdrop
  el.paper.addEventListener('close', () => el.paperBtn.focus());
  const fs = $('#btn-full');
  if (!document.documentElement.requestFullscreen || document.fullscreenEnabled === false) fs.hidden = true;
  fs.addEventListener('click', fullscreen);
  document.addEventListener('fullscreenchange', () => { fs.setAttribute('aria-pressed', document.fullscreenElement ? 'true' : 'false'); });
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (el.paper.open) { if (e.key === 'Escape' && !el.paper.showModal) closePaper(); return; }   // the paper's own keys: scrolling, and Escape closes it
    const tag = e.target && e.target.tagName, onCtl = tag === 'BUTTON' || tag === 'A' || tag === 'INPUT';   // Space on the walk box ticks it
    if (free.on) {
      const k = MOVE[e.code] || MOVE[e.key];
      free.run = e.shiftKey;
      if (k) free.keys[k] = true;
      else switch (e.key) {
        case 'n': case 'N': toggleNotes(); break;
        case 'Home': go(0); break;
        case 'f': case 'F': fullscreen(); break;
        case 'm': case 'M': toggleMap(); break;
        case 'c': case 'C': case 'l': case 'L': toggleList(); break;
        case 'Escape': toggleList(false); break;
        default: return;
      }
      e.preventDefault();
      return;
    }
    switch (e.key) {
      case 'ArrowRight': case 'PageDown': next(); break;
      case ' ': case 'Enter': if (onCtl) return; next(); break;
      case 'ArrowLeft': case 'PageUp': case 'Backspace': prev(); break;
      case 'Home': go(0); break;
      case 'End': go(TOUR.length - 1); break;
      case 'q': case 'Q': if (state.i !== 0) return; startTour('quick'); break;
      case 'f': case 'F': fullscreen(); break;
      case 'm': case 'M': toggleMap(); break;
      case 'c': case 'C': case 'l': case 'L': toggleList(); break;
      case 'Escape': toggleList(false); break;
      default: return;
    }
    e.preventDefault();
  });
  window.addEventListener('keyup', e => { const k = MOVE[e.code] || MOVE[e.key]; if (k) free.keys[k] = false; free.run = e.shiftKey; });
  window.addEventListener('blur', () => { free.keys = []; free.run = false; });
  let drag = null;
  el.canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false }; try { el.canvas.setPointerCapture(e.pointerId); } catch (er) { /* fine */ } window.focus(); });
  el.canvas.addEventListener('pointermove', e => {
    if (!drag || !has3d) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
    drag.moved = true; el.canvas.classList.add('grabbing');
    if (!tr) { cam.yawOff += (e.clientX - drag.lx) * 0.0042; cam.pitchOff = clamp(cam.pitchOff + (e.clientY - drag.ly) * 0.0036, -1.1, 1.1); dirty = true; }
    drag.lx = e.clientX; drag.ly = e.clientY;
  });
  const up = e => { if (drag && !drag.moved && e.type === 'pointerup') { if (el.list.classList.contains('open')) toggleList(false); else if (free.on) freeClick(e.clientX, e.clientY); else next(); } drag = null; el.canvas.classList.remove('grabbing'); };
  el.canvas.addEventListener('pointerup', up); el.canvas.addEventListener('pointercancel', up);
  window.addEventListener('resize', resize);
  window.addEventListener('hashchange', () => {
    if (location.hash === '#free-walk') { startFree(); return; }
    const f = findHash();
    if (!f) return;
    if (f.m !== MODE) { exitFree(); setMode(f.m); go(f.k, { force: true, jump: true }); } else if (f.k !== state.i || free.on) go(f.k);
  });
}

function findHash() {
  for (const m of ['full', 'quick']) { const k = TOURS[m].findIndex(s => '#' + s.id === location.hash); if (k >= 0) return { m, k }; }
  return null;
}

/* ---------- start ---------- */
function start(saved) {
  const f = findHash(), wantFree = location.hash === '#free-walk' || !!(!f && saved && saved.free);
  let i = 0;
  if (f) { setMode(f.m); i = f.k; }
  else if (saved && saved.i >= 0 && !wantFree) { if (TOURS[saved.mode]) setMode(saved.mode); i = Math.min(saved.i | 0, TOUR.length - 1); }
  if (saved && saved.walk === false) walk = false;
  document.body.dataset.mode = MODE;
  buildMap(); buildList(MODE); wire();
  state.i = i; showCard(i); chrome(i); toggleList(false);
  if (window.innerWidth < 620) toggleMap();
  resize();
  try { window.focus(); } catch (e) { /* not focusable here */ }
  const begin = () => {
    try { if (!window.THREE) throw new Error('3D library did not load'); init3d(); }
    catch (err) { has3d = false; document.body.classList.add('no3d'); if (window.console) console.warn('3D view unavailable:', err); chrome(i); return; }
    resize(); placeAt(state.i); animate(0); updateCamera(); reflect(); draw(); marker();
    document.body.classList.add('ready');
    requestAnimationFrame(frame);
    if (wantFree) startFree({ notes: !!(saved && saved.notes) });
    const redraw = () => { REDRAW.forEach(f => f()); resize(); dirty = true; };
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('600 40px "Barlow Condensed"'), document.fonts.load('700 40px "Frank Ruhl Libre"', 'אבג'), document.fonts.load('500 40px "Frank Ruhl Libre"', 'אבג'),
        document.fonts.load('italic 500 40px "Newsreader"'), document.fonts.load('400 40px "Newsreader"')]).then(redraw, redraw);
      if (document.fonts.ready) document.fonts.ready.then(redraw);
    }
  };
  requestAnimationFrame(() => setTimeout(begin, 0));
  window.__tour = { go, STOPS, TOURS, state, checkPaths, setMode, startTour, get tour() { return TOUR; }, get mode() { return free.on ? 'free' : MODE; }, startFree, toggleNotes, freeJump: k => freeJump(STOPS[k]), blocked: (x, z) => blocked(x, z), get door() { return DYN.door ? DYN.door.open : -1; }, get plates() { return PLATES; }, get free() { return { on: free.on, notes: free.notes, near: free.near, intro: free.intro, going: !!free.goal, keys: free.keys.map((v, k) => v ? k : 0).filter(k => k), marks: free.marks ? free.marks.filter(m => m).length : 0 }; },
    // test aids: the walk run for some seconds in steps of a sixtieth, without waiting for frames (the tests' software renderer draws about one a second), and the count of frames drawn
    step: sec => { for (let t = 0; free.on && t < sec; t += 1 / 60) stepFree(1 / 60); dirty = true; }, get drawn() { return perf.drawn; }, get cam() { return cam; }, get moving() { return !!tr; }, get walk() { return walk; }, get world() { return world; }, redraw: () => { dirty = true; } };
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ i: state.i, mode: MODE, walk, free: free.on, notes: free.notes }));
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
