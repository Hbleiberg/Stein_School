/* ---------- the plan: walls, closed wings and columns (shared by the 3D shell and the map) ---------- */
const WIN = (zs, w) => zs.map(z => ({ at: z, w: w || 1.7, y0: 0.85, y1: 2.85 }));
const SIDE_WINS = WIN([-17.3, -13, -8.7]).concat(WIN([-41, -38, -35]));
const DOORS = [{ at: -16.5, w: 1.6, y1: 2.5 }, { at: -38, w: 1.5, y1: 2.5 }];
const PDOOR = -17.3;   // the door to the playground: the writing workshop's northern window bay, opened down to the floor
const LIFTS = [[-4.05, -19.44, 4.05, -16.44], [-3.05, -47.56, 3.05, -44.56]];   // where the two raised garage doors hang (x1, z1, x2, z2), for the plan
const WALL_SPEC = [
  ['x', 12, -22, 22, [{ at: 0, w: 2.4, y1: 3.1 }, { at: -3.4, w: 1.2, y0: 0.95, y1: 3.0 }, { at: 3.4, w: 1.2, y0: 0.95, y1: 3.0 }]],
  ['z', -22, -58, 12, SIDE_WINS], ['z', 22, -58, 12, SIDE_WINS.map(o => o.at === PDOOR ? { at: PDOOR, w: 1.7, y1: 2.85 } : o)],
  ['x', -58, -22, 22, [{ at: -6, w: 2, y0: 0.9, y1: 2.9 }, { at: 6, w: 2, y0: 0.9, y1: 2.9 }]],
  ['z', -5, 0, 12, []], ['z', 5, 0, 12, []],
  ['x', 0, -10, 10, [{ at: 0, w: 4, y1: 3.0 }]],
  ['z', -10, -58, 0, DOORS], ['z', 10, -58, 0, DOORS],
  ['x', -6, -22, -10, []], ['x', -6, 10, 22, []],
  ['x', -20, -22, 22, [{ at: 0, w: 8, y1: 3.0 }]],
  ['x', -32, -22, -10, []], ['x', -32, 10, 22, []],
  ['x', -44, -22, 22, [{ at: 0, w: 6, y1: 3.0 }, { at: -6.7, w: 2.2, y0: 0.45, y1: 2.9 }, { at: 6.7, w: 2.2, y0: 0.45, y1: 2.9 }]]
];
const BLOCKS = [[-22, 0, -5, 12], [5, 0, 22, 12], [-22, -6, -10, 0], [10, -6, 22, 0], [-22, -32, -10, -20], [10, -32, 22, -20], [-22, -58, -10, -44], [10, -58, 22, -44]];
const COLS = [-23, -29, -35, -41];

/* ---------- the school ---------- */
const DYN = { halos: [], lamps: [], boats: [], gala: null, galaGlow: null, door: null };
const TX = {};

function buildWorld(scene) {
  world = new THREE.Group(); scene.add(world);
  R = rng(1927);
  TX.chev = texChevron('#b98a55'); TX.chevD = texChevron('#a97c4b'); TX.plankL = texPlanks('#d9ba8b'); TX.plankM = texPlanks('#c09863');
  TX.gravel = texSpeckle('#d8ccb2', 2600); TX.pavers = texPavers();
  TX.iceberg = texIceberg(); TX.rose = texRose(); TX.leaf = texLeaf(); TX.book = texOpenBook(); TX.card = texLibraryCard();
  shell(); frontGarden(); gallery(); heart(); westClass(); eastClass(); courtyard(); chavruta(); salon(); faculty(); surroundings(); playground(); playWalk(); courtyardTrim(); facultyTrim(); chavrutaTrim(); hallTrim(); frontTrim(); roofTrim(); quarter();
}

function shell() {
  // floors
  floorMesh(-5, 0, 5, 12, TX.chev, 2.4, { shine: 24 });
  floorMesh(-10, -20, 10, 0, TX.chev, 2.4, { shine: 24 });
  floorMesh(-22, -20, -10, -6, TX.plankL, 1.6); floorMesh(10, -20, 22, -6, TX.plankL, 1.6);
  floorMesh(-22, -44, -10, -32, TX.plankM, 1.6); floorMesh(10, -44, 22, -32, TX.plankM, 1.6);
  floorMesh(-10, -58, 10, -44, TX.chevD, 2.4, { shine: 24 });
  floorMesh(-10, -24, 10, -20, TX.pavers, 1.6);
  floorMesh(-10, -42.3, -7.25, -24, TX.pavers, 1.6); floorMesh(7.25, -42.3, 10, -24, TX.pavers, 1.6);
  floorMesh(-10, -44, 10, -42.3, TX.pavers, 1.6);
  floorMesh(-7.25, -42.3, 7.25, -24, TX.gravel, 3);

  WALL_SPEC.forEach(w => wall(w[0], w[1], w[2], w[3], w[4]));
  wall('x', 12, -5.2, 5.2, [], { y0: H + 0.07, top: 5.0 });

  // real windows
  for (const z of [-17.3, -13, -8.7, -41, -38, -35]) { windowFit('z', -22, z, 1.7, 0.85, 2.85, -1); if (z !== PDOOR) windowFit('z', 22, z, 1.7, 0.85, 2.85, 1); }
  for (const s of [-1, 1]) {
    windowFit('x', 12, s * 3.4, 1.2, 0.95, 3.0, 1);
    windowFit('x', -58, s * 6, 2, 0.9, 2.9, -1);
    windowFit('x', -44, s * 6.7, 2.2, 0.45, 2.9, 1, { noShutter: true });
  }
  // windows on the wings we do not enter
  for (const s of [-1, 1]) {
    for (const x of [8.2, 11.6, 15.0, 18.4]) blindWin('x', 12, s * x, 1.2, 0.95, 3.0, 1);
    for (const x of [13, 16.5, 20]) blindWin('x', -58, s * x, 1.3, 0.9, 2.9, -1);
    for (const z of [9, 5.5, 2, -3, -23.5, -26.5, -29.5, -47.5, -51, -54.5]) blindWin('z', s * 22, z, 1.3, 0.85, 2.85, s);
  }
  // stone base course
  box(-11.8, 0, 12.18, 20.7, 0.45, 0.06, C.base); box(11.8, 0, 12.18, 20.7, 0.45, 0.06, C.base);
  box(-22.18, 0, -23, 0.06, 0.45, 70.4, C.base); box(0, 0, -58.18, 44.4, 0.45, 0.06, C.base);
  box(22.18, 0, -38.63, 0.06, 0.45, 39.14, C.base); box(22.18, 0, -1.67, 0.06, 0.45, 27.74, C.base);   // the east side's course stops either side of the playground door and its shutters

  // the front door: stone surround, blue leaves standing open, the number, the name
  for (const s of [-1, 1]) { box(s * 1.42, 0, 12.2, 0.36, 3.3, 0.16, C.stone); box(s * 5.05, 0, 12.2, 0.5, 4.99, 0.14, C.stone); }
  box(0, 3.1, 12.225, 3.5, 0.32, 0.15, C.stone); box(0, 3.42, 12.24, 3.9, 0.1, 0.3, C.base);   // the lintel starts at the wall face, clear of the doorway's own soffit
  for (const s of [-1, 1]) { box(s * 1.17, 0, 11.27, 1.18, 3.05, 0.06, C.blue, HP); box(s * 1.13, 1.05, 10.85, 0.04, 0.16, 0.04, C.brass); }
  tq(texLetters([{ t: 'THE STEIN SCHOOL' }], { w: 1024, h: 128, track: 0.16 }), 0, 4.28, 12.165, 7.0, 0.875, 0);
  plaque('27', 1.89, 2.2, 12.15, 0.56, 0.46, 0, { w: 320, h: 256, size: 150 });
  for (const s of [-1, 1]) {
    box(s * 2.02, 2.9, 12.3, 0.05, 0.05, 0.3, C.ink); box(s * 2.02, 2.62, 12.42, 0.2, 0.3, 0.2, 0xffe2a0, 0, G);
    box(s * 2.02, 2.92, 12.42, 0.26, 0.04, 0.26, C.ink); box(s * 2.02, 2.58, 12.42, 0.24, 0.04, 0.24, C.ink);
    DYN.halos.push({ p: [s * 2.02, 2.76, 12.5], size: 2.2, kind: 'warm' });
  }
  // roofs
  const mW = mansard(-22, 0, -5.2, 12, { inset: { e: 0.02 } }), mE = mansard(5.2, 0, 22, 12, { inset: { w: 0.02 } });
  for (const s of [-1, 1]) { for (const x of [9.9, 16.7]) dormer(s * x, 11.3, mW.yb); chimney(s * 13.4, 6, mW.yt); }
  void mE;
  flatRoof(-22, -6, -10, 0); flatRoof(10, -6, 22, 0); flatRoof(-22, -32, -10, -20); flatRoof(10, -32, 22, -20);
  flatRoof(-22, -58, -10, -44); flatRoof(10, -58, 22, -44);
  for (const s of [-1, 1]) { chimney(s * 16, -26, H + 0.21); chimney(s * 16, -51, H + 0.21); }
  // the timber beams of the rooms we walk through (their glass comes last, below)
  beamsX(-5, 5, [1.5, 4.5, 7.5, 10.5]);
  beamsX(-10, 10, [-1.4, -3.8, -6.2, -8.6, -11.0, -13.4, -15.8, -18.2]);
  for (const s of [-1, 1]) box(s * 2.6, H + 0.12, -10, 0.18, 0.18, 19.7, C.beam);
  beamsX(-22, -10, [-8.4, -11.3, -14.2, -17.1]); beamsX(10, 22, [-8.4, -11.3, -14.2, -17.1]);
  beamsX(-22, -10, [-35, -38, -41]); beamsX(10, 22, [-35, -38, -41]);
  beamsX(-10, 10, [-46.3, -49.2, -52.1, -55.0]);
  // Glass over every room; only the courtyard is open to the sky. The gables all run north to south, their valleys
  // carried by the beams below, and each stops short of a neighbouring wing's zinc roof or stands on a wall of its own.
  glassPair(-4.9, 4.9, 0.19, 11.83, { plainEnd: 1 });   // the gallery, low enough to stay behind the name over the door
  glassGable(-9.78, -2.75, -19.94, -0.19); glassGable(2.75, 9.78, -19.94, -0.19);   // the library and the atelier
  glassGable(-2.6, 2.6, -19.94, -0.19, { y: H + 0.38 });   // the aisle between them, raised on the two long beams
  for (const s of [-1, 1]) {
    glassPair(s * 16 - 5.9, s * 16 + 5.9, -19.83, -6.17);    // the classrooms
    glassPair(s * 16 - 5.9, s * 16 + 5.9, -43.83, -32.17);   // the faculty salon and the chavruta room
  }
  for (let i = 0; i < 3; i++) glassGable(-9.78 + i * 6.52, -9.78 + (i + 1) * 6.52, -57.94, -44.06, i < 2 ? { noEave: 1 } : {});   // the Salon
  // The two wide openings onto the courtyard close with glass garage doors, shown rolled up: each lies overhead inside
  // its room, under the beams. (They come after the roofs, whose glass takes its glints in the order it is built.)
  garageDoor(-20, 0, 8, 3.0, 1, { len: 4.05 });
  garageDoor(-44, 0, 6, 3.0, -1, { len: 3.6, straps: [-3.26, 3.26], strapTop: H + 0.04 });
}

function frontGarden() {
  floorMesh(-1.7, 12.15, 1.7, 48, TX.gravel, 3, { y: -0.015 });
  floorMesh(-6, 12.15, -1.7, 16, TX.gravel, 3, { y: -0.015 }); floorMesh(1.7, 12.15, 6, 16, TX.gravel, 3, { y: -0.015 });
  for (const s of [-1, 1]) {
    box(s * 2.25, 0, 25.2, 0.6, 0.55, 16.4, C.hedge); hedgeCoat(s * 2.25, 25.2, 0.6, 0.55, 16.4, C.hedge, 0.11, 3600);
    for (const z of [17.5, 23.5, 29.5, 37, 43]) tree(s * rr(6.4, 7.2), z + rr(-0.6, 0.6), 1.12);
    for (const z of [19.5, 30]) { lampPost(s * 2.95, z); DYN.halos.push({ p: [s * 2.95, 2.7, z], size: 2.6, kind: 'warm' }); }
    box(s * 2.3, 0, 34, 0.62, 2.2, 0.62, C.stone); box(s * 2.3, 2.2, 34, 0.76, 0.1, 0.76, C.base); ico(s * 2.3, 2.46, 34, 0.17, 0.17, 0.17, C.stone, { d: 1 });
    box(s * 14.3, 0, 34, 23.4, 0.7, 0.4, C.stone); box(s * 14.3, 0.7, 34, 23.5, 0.06, 0.48, C.base);
    box(s * 14.3, 1.5, 34, 23.4, 0.04, 0.04, C.greenD);
    for (let x = 3.1; x < 26; x += 0.55) box(s * x, 0.76, 34, 0.03, 0.78, 0.03, C.greenD);
    bench(s * 4.4, 26, -s * HP);
    for (let i = 0; i < 4; i++) plant(s * (3.6 + i * 0.5), 12.7 + (i % 2) * 0.5, 0.8 + (i % 2) * 0.25);
  }
}

function gallery() {
  const gx = 4.826;
  for (const s of [-1, 1]) { box(s * 4.838, 0.12, 6, 0.024, 3.3, 11.7, C.sage); box(s * 4.83, 0, 6, 0.04, 0.12, 11.7, C.white); }
  // paneling below, from the office doors to the end wall
  for (const s of [-1, 1]) { const f = s * (gx - 0.006), z0 = 0.17, z1 = 10.4, n = 9, w = (z1 - z0) / n; box(f, 0.12, (z0 + z1) / 2, 0.012, 0.59, z1 - z0, 0x8ea48b); box(s * (gx - 0.02), 0.71, (z0 + z1) / 2, 0.04, 0.035, z1 - z0, C.white); for (let k = 0; k <= n; k++) box(s * (gx - 0.0155), 0.12, z0 + 0.03 + k * (z1 - z0 - 0.06) / n, 0.007, 0.59, 0.05, 0xa3b79f); }
  // the carpet: an edge, and a top in short lengths (one long face can lose its depth when the eye stands level with its end)
  for (const q of [-1, 1]) { box(q * 1.128, 0.002, 6, 0.012, 0.022, 9.6, 0x6d2028); box(0, 0.002, 6 + q * 4.795, 2.244, 0.022, 0.012, 0x6d2028); }
  { const m = tq(texRunner(), 0, 0.018, 6, 2.244, 9.58, 0, { rx: -HP }); m.geometry.dispose(); m.geometry = new THREE.PlaneGeometry(2.244, 9.58, 2, 20); }
  const label = (s, z, y, t) => framed(texLabel(...t), s * gx, y, z, 0.36, 0.233, -s * HP, { frame: C.white, t: 0.008 });
  // over the way in to the school, and on the bare walls beside it
  tq(texLetters([{ t: 'A SEARCHING GENERATION' }], { w: 1024, h: 110 }), 0, 3.27, 0.162, 3.7, 0.397, 0);
  framed(texPeel(), -3.5, 2.02, 0.15, 1.5, 1.5, 0, { frame: C.woodD }); framed(texParis(), 3.2, 1.98, 0.15, 1.75, 1.54, 0, { frame: C.woodD });
  // a bench under each front window, and somewhere to leave an umbrella
  for (const s of [-1, 1]) { const x = s * 3.45, z = 11.665; box(x, 0.4, z, 1.36, 0.045, 0.34, C.wood); for (const q of [-1, 1]) box(x + q * 0.58, 0, z, 0.05, 0.4, 0.3, C.wood); box(x, 0.12, z, 1.11, 0.03, 0.24, C.wood); pad(x, 0.44, z, 1.28, 0.07, 0.32, s < 0 ? 0x2f6f6a : 0xb23e38); for (const q of [-1, 0, 1]) { const c = [0x25406e, 0xd99a2b, 0x8c2f39][q + 1]; if (s < 0 || q) { box(x + q * 0.34, 0.15, z, 0.22, 0.06, 0.18, c); } } }
  { const x = 2.42, z = 11.62; cyl(x, 0, z, 0.12, 0.46, 0x2f6f8f, { seg: 20, top: 0.135 }); for (const [a, c] of [[0.4, 0xe2574c], [2.5, 0x25406e], [4.6, 0xf2b33d]]) { const p = [x + Math.cos(a) * 0.05, 0.2, z + Math.sin(a) * 0.05], q = [x + Math.cos(a) * 0.1, 0.72, z + Math.sin(a) * 0.1]; rod(p, q, 0.026, c); tube([q, [q[0], 0.82, q[2]], [q[0] + 0.03, 0.86, q[2]], [q[0] + 0.06, 0.82, q[2]]], 0.009, 0x6b4226); } }
  // Stein: a wall crowded with paintings, and a rose
  const frames = [[6.8, 2.22, 0.7, 0.9], [7.75, 2.38, 0.95, 0.66], [8.75, 2.2, 0.8, 1.0], [9.65, 2.28, 0.6, 0.8], [6.75, 1.2, 0.8, 0.62], [9.1, 1.12, 0.72, 0.6], [9.9, 1.18, 0.5, 0.7], [7.85, 1.6, 0.62, 0.5]];
  frames.forEach((f, i) => framed(texModern([0, 1, 5, 4, 3, 2, 7, 6][i], Math.round(f[2] * 200), Math.round(f[3] * 200)), -gx, f[1], f[0], f[2], f[3], HP, { frame: i % 3 ? C.woodD : C.brass }));
  roundTable(-4.3, 7.42, 0.3, { h: 0.8, color: C.woodD }); vaseWithRose(-4.42, 0.8, 7.5);
  // her chair, turned to whoever comes in; the notebook she wrote in at night
  armchair(-4.2, 8.22, HP - 0.12, 0x7a4a2c); box(-4.2, 0.8, 7.36, 0.15, 0.022, 0.2, 0x25406e, 0.5); box(-4.2, 0.822, 7.36, 0.08, 0.003, 0.05, 0xfbf6e6, 0.5);
  label(-1, 6.08, 1.5, ['Gertrude Stein', '1874–1946', 'She taught people to see again.']);
  plaque('GERTRUDE STEIN', -gx, 3.02, 8.3, 1.75, 0.42, HP);
  // the front offices, in the wings either side: the first doors inside the entrance (closed; the wings are not built inside)
  for (const s of [-1, 1]) closedDoor('z', s * 5, 11.03, -s, { sign: 'OFFICE', sw: 0.96, sh: 0.32, tex: { w: 480, h: 160 }, skin: 0.024 });
  // a brass plate beside each office door; on the west wall it sits in the corner the paintings leave, so both hang at that height
  for (const s of [-1, 1]) honorPlate(HONORS.offices[s < 0 ? 0 : 1], s * gx, 1.76, 10.255, 0.4, -s * HP);
  // Hemingway: a desk, a typewriter, drafts on the floor, the iceberg
  table(4.42, 6.3, 1.3, 0.62, { ry: -HP, color: C.woodD });
  typewriter(4.4, 0.74, 6.2, -HP); papers(4.45, 0.74, 6.74, 14, -HP);
  cyl(4.62, 0.74, 5.82, 0.04, 0.1, C.shutter, { seg: 8 }); box(4.62, 0.8, 5.82, 0.008, 0.14, 0.008, 0xe0a52a); box(4.6, 0.8, 5.84, 0.008, 0.13, 0.008, 0x2a2b33, [0.2, 0, 0.1]);
  chair(3.62, 6.3, HP, { color: C.woodD });
  framed(TX.iceberg, gx, 2.02, 6.3, 0.84, 1.05, -HP);
  cyl(4.45, 0, 7.4, 0.14, 0.3, 0x55606e, { seg: 8, top: 0.17 });
  for (const [x, z] of [[4.3, 7.72], [3.95, 7.25], [4.55, 5.25], [3.7, 5.55], [4.42, 7.42]]) crumple(x, z);
  ico(4.45, 0.3, 7.4, 0.06, 0.05, 0.06, C.paper, { facet: 1, d: 1 });
  framed(texEndings(), gx, 1.9, 8.55, 2.2, 1.2, -HP, { frame: C.wood });
  label(1, 7.07, 1.62, ['Ernest Hemingway', '1899–1961', 'Write one true sentence. Then the next.']);
  { const x = 4.6, z = 6.86, y = 0.74; for (let k = 0; k < 3; k++) box(x - 0.29, y + k * 0.017, 6.02 - 0.3 + k * 0.004, 0.13, 0.016, 0.19, [0x1d1d20, 0x25406e, 0x1d1d20][k], 0.2 - k * 0.12); }   // his notebooks
  plaque('ERNEST HEMINGWAY', gx, 2.92, 6.3, 1.9, 0.42, -HP);
  // Fitzgerald: the green light, the boyhood schedule, a boat
  box(-4.45, 0, 3.9, 0.56, 0.1, 0.56, C.stone); box(-4.45, 0.1, 3.9, 0.46, 0.93, 0.46, C.plaster); box(-4.45, 1.03, 3.9, 0.52, 0.025, 0.52, C.stone); box(-4.45, 1.055, 3.9, 0.58, 0.045, 0.58, C.stone);
  // the lantern: posts, a light inside, a peaked cap and a ring to carry it by
  box(-4.45, 1.1, 3.9, 0.22, 0.03, 0.22, C.greenD); box(-4.45, 1.13, 3.9, 0.14, 0.2, 0.14, 0x58f0a6, 0, G); for (const p of [-1, 1]) for (const q of [-1, 1]) box(-4.45 + p * 0.088, 1.13, 3.9 + q * 0.088, 0.018, 0.2, 0.018, C.greenD);
  box(-4.45, 1.33, 3.9, 0.22, 0.02, 0.22, C.greenD); cyl(-4.45, 1.35, 3.9, 0.14, 0.085, C.greenD, { seg: 4, top: 0.03, rot: PI / 4, facet: 1 }); tube(Array.from({ length: 11 }, (_, i) => [-4.45, 1.475 + Math.sin(i / 10 * TAU) * 0.04, 3.9 + Math.cos(i / 10 * TAU) * 0.04]), 0.006, C.greenD);
  framed(texBay(), -gx, 2.1, 3.9, 0.96, 0.64, HP, { frame: C.woodD });
  label(-1, 2.24, 1.72, ['F. Scott Fitzgerald', '1896–1940', 'Hold two opposed ideas, and keep going.']);
  DYN.halos.push({ p: [-4.45, 1.23, 3.9], size: 0.9, kind: 'green', k: 0.6 });
  framed(texSchedule(), -gx, 1.88, 2.88, 0.72, 0.96, HP);
  box(-4.64, 1.55, 5.0, 0.34, 0.035, 0.8, C.woodD); for (const q of [-0.28, 0.28]) { box(-4.8, 1.38, 5.0 + q, 0.03, 0.17, 0.03, C.woodD); rod([-4.79, 1.4, 5.0 + q], [-4.56, 1.548, 5.0 + q], 0.011, C.woodD); }
  { const b = new Batch(); sailboatModel(b, 0x25406e, 0xf7f3ea, 0xe2574c); const m = b.mesh(matSolid, true, true); m.position.set(-4.64, 1.6, 5.0); m.scale.setScalar(1.15); world.add(m); }
  plaque('F. SCOTT FITZGERALD', -gx, 2.8, 3.9, 2.0, 0.42, HP);
  // Beach: books to lend
  shelf(4.67, 1.95, 2.0, 2.3, -HP, {});
  table(3.72, 3.5, 0.7, 0.5, { ry: -HP, color: C.wood });
  // the lending desk: a blue book, the card that goes with it, the box of borrowers, a lamp and a bundle going out
  box(3.62, 0.74, 3.42, 0.24, 0.05, 0.17, 0x2f6fa8, 0.3 - HP); box(3.62, 0.746, 3.42, 0.225, 0.038, 0.176, C.paper, 0.3 - HP); tq(TX.card, 3.6, 0.744, 3.66, 0.2, 0.13, 0.12 - HP, { rx: -HP });
  box(3.84, 0.74, 3.74, 0.12, 0.012, 0.18, C.woodL); for (const q of [-1, 1]) { box(3.84 + q * 0.055, 0.752, 3.74, 0.01, 0.07, 0.18, C.woodL); box(3.84, 0.752, 3.74 + q * 0.085, 0.1, 0.07, 0.01, C.woodL); } for (let k = 0; k < 9; k++) box(3.84, 0.752, 3.676 + k * 0.016, 0.092, k % 4 ? 0.085 : 0.1, 0.004, k % 4 ? C.paper : [0xe2574c, 0x3d8fd1, 0x56b36a][k / 4]);
  for (let k = 0; k < 4; k++) box(3.85, 0.74 + k * 0.032, 3.28, 0.15, 0.031, 0.21, [0x8c2f39, 0x2f6f4f, 0xd99a2b, 0x25406e][k], (k * 3 % 4 - 1.5) * 0.02); box(3.85, 0.7385, 3.28, 0.162, 0.1325, 0.006, 0xe9dfc4); box(3.85, 0.7375, 3.28, 0.006, 0.1335, 0.222, 0xe9dfc4);
  framed(texShop(), gx, 1.98, 4.5, 1.4, 1.1, -HP, { frame: C.woodD });
  label(1, 3.4, 1.62, ['Sylvia Beach', '1887–1962', 'Open the door. Lend the book.']);
  plaque('SYLVIA BEACH', gx, 2.74, 1.95, 1.6, 0.42, -HP);
  // the fruit and the peel
  roundTable(-3.5, 1.15, 0.42, { color: C.woodD });
  cyl(-3.5, 0.74, 1.15, 0.2, 0.07, 0xdcd0ba, { seg: 12, top: 0.3 });
  pomegranate(-3.58, 0.77, 1.1); pomegranate(-3.42, 0.77, 1.08); pomegranate(-3.5, 0.78, 1.26); pomegranate(-3.5, 0.86, 1.14, 0.9);
  // one of them cut open
  cyl(-3.3, 0.74, 1.44, 0.042, 0.022, C.pom, { seg: 20, top: 0.066 }); cyl(-3.3, 0.762, 1.44, 0.066, 0.028, C.pom, { seg: 20, top: 0.074 }); cyl(-3.3, 0.785, 1.44, 0.066, 0.01, 0xf6dfb4, { seg: 20 }); for (let k = 0; k < 14; k++) { const a = k * 2.4, d = 0.012 + (k % 4) * 0.014; ico(-3.3 + Math.cos(a) * d, 0.797, 1.44 + Math.sin(a) * d, 0.009, 0.008, 0.007, k % 2 ? 0xc2334a : 0xd9485a, { d: 1 }); }
  ico(-3.18, 0.762, 0.95, 0.066, 0.03, 0.066, 0xd9485a, { d: 1 }); ico(-3.18, 0.75, 0.95, 0.07, 0.03, 0.07, C.pom, { d: 1 });
  for (const [x, z, r] of [[-3.45, 1.5, 0.4], [-3.16, 1.32, 1.6], [-3.24, 1.2, 2.5]]) ico(x, 0.75, z, 0.05, 0.012, 0.028, 0x8e1e27, { rot: [0.2, r, 0.3] });
}

// What makes one library of nine bookcases: posts over the joints, a post in the corner, a cornice with the subjects
// on it, and the rolling ladder on its brass rail.
const SUBJECTS = [['STORIES', 'סִפּוּרִים'], ['POETRY', 'שִׁירָה'], ['TORAH', 'תּוֹרָה'], ['SCIENCE', 'מַדָּע'], ['HISTORY', 'הִיסְטוֹרְיָה'], ['ART', 'אָמָּנוּת']];
function bookcaseTrim() {
  const col = 0x8a6144, xf = -9.49, zf = -0.51;
  box(-9.44, 0, -0.475, 0.13, 3.0, 0.11, col);
  for (let i = 1; i < 6; i++) box(xf + 0.008, 0, -0.42 - i * 2.36, 0.035, 3.0, 0.11, col);
  for (const x of [-7.1, -4.8]) box(x, 0, zf - 0.008, 0.11, 3.0, 0.035, col);
  box(xf + 0.008, 0, -14.53, 0.035, 3.0, 0.07, col); box(-2.53, 0, zf - 0.008, 0.07, 3.0, 0.035, col);
  box(-9.645, 3.003, -7.4, 0.41, 0.2, 14.4, C.woodD); box(-9.625, 3.203, -7.4, 0.45, 0.035, 14.46, col);
  box(-5.95, 3.003, -0.36, 6.98, 0.05, 0.42, col);
  SUBJECTS.forEach((q, i) => tq(texSubject(q[0], q[1]), -9.434, 3.103, -1.6 - i * 2.36, 1.62, 0.185, HP));
  // the rail stands off the cases on brackets; the ladder hooks over it and rolls on two wheels
  const xr = -9.4, yr = 2.62, zl = -10.2, foot = -8.93, top = 2.86, xt = foot + (xr + 0.03 - foot) * top / yr;
  rod([xr, yr, -0.95], [xr, yr, -14.45], 0.016, C.brass);
  for (let i = 0; i <= 5; i++) rod([xf + 0.02, yr, -2.78 - i * 2.36 + (i === 5 ? 0.12 : 0)], [xr, yr, -2.78 - i * 2.36 + (i === 5 ? 0.12 : 0)], 0.012, C.brass);
  const a = Math.atan((foot - xt) / top), xAt = y => foot + (xt - foot) * y / top;
  for (const s of [-1, 1]) {
    const z = zl + s * 0.24; box(xAt(0.06), 0.06, z, 0.07, (top - 0.06) / Math.cos(a), 0.035, C.woodL, [0, 0, a]);
    cyl(foot, 0.05, z + s * 0.03 - 0.012, 0.05, 0.024, C.ink, { rot: [HP, 0, 0] });
    tube([[xAt(yr) + 0.02, yr + 0.05, z + s * 0.028], [xr, yr + 0.045, z + s * 0.028], [xr - 0.03, yr, z + s * 0.028]], 0.009, C.brass);
  }
  for (let k = 1; k < 10; k++) box(xAt(k * 0.28), k * 0.28, zl, 0.1, 0.025, 0.445, C.woodL);
}
// The same joinery for the six cases of materials, in pale wood, with things made here standing on top.
const MATERIALS = [['PAINT', 'צֶבַע'], ['PAPER', 'נְיָר'], ['THREAD', 'חוּט'], ['WOOD', 'עֵץ'], ['FOUND THINGS', 'מְצִיאוֹת'], ['CLAY', 'חֹמֶר']];
function materialsTrim() {
  const col = 0xc9a877, xf = 9.49;
  for (let i = 1; i < 6; i++) box(xf - 0.008, 0, -0.57 - i * 2.36, 0.035, 2.2, 0.11, col);
  box(xf - 0.008, 0, -14.68, 0.035, 2.2, 0.07, col);
  box(9.645, 2.203, -7.66, 0.41, 0.2, 14.14, C.woodL); box(9.625, 2.403, -7.66, 0.45, 0.03, 14.2, col);
  MATERIALS.forEach((q, i) => tq(texSubject(q[0], q[1], true), 9.434, 2.303, -1.75 - i * 2.36, 1.62, 0.185, -HP));
  const y = 2.433, X = 9.6;
  // a street of cardboard houses
  for (let i = 0; i < 6; i++) { const z = -4.1 - i * 0.29, h = 0.3 + (i * 5 % 4) * 0.08, c = [0xc9a06a, 0xb98a55, 0xd9b98a][i % 3]; box(X, y, z, 0.24, h, 0.25, c); cutout([[-0.14, 0], [0.14, 0], [0, 0.15]], at(X, z, 0), y + h, 0, 0.25, [0xd9574a, 0x3d8fd1, 0x2f8f57][i % 3]); for (const q of [-0.06, 0.06]) for (let k = 0; k < (h > 0.4 ? 2 : 1); k++) box(X - 0.122, y + 0.17 + k * 0.13, z + q, 0.005, 0.06, 0.05, 0xfbf6e6); box(X - 0.122, y, z, 0.005, 0.1, 0.05, 0x5a3a2c); }
  // pots
  [[-7.9, 0.13, 0.3, 0xc7673f], [-8.25, 0.1, 0.42, 0x3f6f8a], [-8.6, 0.14, 0.24, 0xd9b26a], [-12.4, 0.12, 0.36, 0x8a8f98], [-12.75, 0.14, 0.28, 0xb5553a], [-13.1, 0.09, 0.4, 0xe4dccb]].forEach(([z, r, h, c]) => { cyl(X, y, z, r * 0.6, h * 0.55, c, { top: r, seg: 24 }); cyl(X, y + h * 0.55, z, r, h * 0.3, c, { top: r * 0.5, seg: 24 }); cyl(X, y + h * 0.85, z, r * 0.5, h * 0.15, c, { top: r * 0.62, seg: 24 }); cyl(X, y + h * 0.5, z, r * 1.0, 0.018, 0xf4ecd8, { seg: 24 }); });
  // a papier-mache fish on a stand, and rolls of paper in a crate
  { const z = -10.3, L = at(X, z, -HP); cyl(X, y, z, 0.1, 0.02, C.woodD); cyl(X, y + 0.02, z, 0.01, 0.16, C.woodD); ico(X, y + 0.32, z, 0.1, 0.16, 0.34, 0x2fb0a6); cutout([[-0.28, 0], [-0.52, 0.17], [-0.46, 0], [-0.52, -0.17]], L, y + 0.32, 0, 0.03, 0xef8a3c); cutout([[0.1, 0.13], [-0.16, 0.13], [-0.18, 0.27]], L, y + 0.32, 0, 0.02, 0xef8a3c); ico(X - 0.082, y + 0.36, z + 0.17, 0.02, 0.032, 0.032, 0xfbf8f0); ico(X - 0.1, y + 0.362, z + 0.175, 0.01, 0.016, 0.016, C.ink); for (let k = 0; k < 4; k++) ico(X - 0.088, y + 0.31, z + 0.06 - k * 0.075, 0.012, 0.07 - k * 0.009, 0.018, 0xf2b33d); }
  { const z = -1.9; for (const s of [-1, 1]) { box(X, y, z + s * 0.24, 0.28, 0.16, 0.02, C.wood); box(X + s * 0.13, y, z, 0.02, 0.16, 0.46, C.wood); } for (let k = 0; k < 8; k++) cyl(X + (k % 2 ? 0.05 : -0.05), y, z - 0.18 + k * 0.05, 0.03, 0.42 + (k * 3 % 5) * 0.05, [0xfbf6e6, 0xe2574c, 0xcfe3f2, 0xf2b33d, 0xf3d9c8, 0x3d8fd1, 0xdcebc8, 0x9b6cc9][k], { seg: 12 }); }
}
function heart() {
  // ----- the lending library (west half)
  const lib = BOOKS.concat(BRIGHT);
  for (let i = 0; i < 6; i++) shelf(-9.67, -1.6 - i * 2.36, 2.3, 3.0, HP, { pal: lib });
  for (let i = 0; i < 3; i++) shelf(-8.25 + i * 2.3, -0.33, 2.3, 3.0, PI, { pal: lib });
  bookcaseTrim();
  cyl(-7.2, 0.002, -3.2, 1.8, 0.012, 0x28605c, { seg: 28 }); tq(texRug(), -7.2, 0.02, -3.2, 3.6, 3.6, 0, { rx: -HP, alpha: true });
  armchair(-8.55, -1.95, faceTo(-8.55, -1.95, -6.6, -4.4), 0xb5503c);
  cushion(-6.3, -2.3, 0xf2b33d, 1.2); cushion(-7.0, -4.5, 0xe2574c, 1.2); cushion(-8.3, -4.15, 0x3d8fd1, 1.2); cushion(-5.9, -3.7, 0x56b36a, 1.2);
  floorLamp(-9.12, -3.3);
  for (let i = 0; i < 7; i++) { pick(BRIGHT); rr(-0.15, 0.15); }   // (what stood in the old bin drew these: still drawn, so that everything built after stays where it was)
  const CV = COVERS.map((c, i) => texCover(i));
  // a book standing face out, leaning back a little; its cover on the front, or on both faces
  const faceOut = (x, y, z, ry, n, k, lean, both) => {
    const w = 0.2 * k, h = 0.27 * k, a = -(lean || 0), nx = Math.sin(ry), nz = Math.cos(ry);
    box(x, y, z, w, h, 0.022, 0xe9dfc6, [a, ry, 0]);
    for (const s of both ? [1, -1] : [1]) { const d = 0.0165 * s, zz = Math.sin(a) * h / 2 + Math.cos(a) * d, yy = Math.cos(a) * h / 2 - Math.sin(a) * d; tq(CV[n % CV.length], x + nx * zz, y + yy, z + nz * zz, w + 0.006, h + 0.006, s > 0 ? ry : ry + PI, { rx: s > 0 ? a : -a }); }
  };
  // the picture-book bin: two troughs on legs, the books facing the rug
  { const bx = -5.45, bz = -1.45, ry = faceTo(bx, bz, -7.0, -3.4), L = at(bx, bz, ry), put = (lx, lz, y, w, h, d, c, rx) => { const p = L(lx, lz); box(p[0], y, p[1], w, h, d, c, [rx || 0, ry, 0]); };
    for (const sx of [-1, 1]) { put(sx * 0.44, 0, 0.02, 0.03, 0.56, 0.56, C.woodL); }
    put(0, 0, 0.16, 0.86, 0.025, 0.52, C.woodL); put(0, 0.262, 0.16, 0.86, 0.16, 0.025, C.woodL); put(0, 0.0, 0.18, 0.86, 0.24, 0.02, C.woodL); put(0, -0.262, 0.16, 0.86, 0.42, 0.025, C.woodL);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) for (let q = 0; q < 2; q++) { const p = L((i - 1) * 0.275, (r ? -0.17 : 0.09) + q * 0.055); faceOut(p[0], 0.19 + r * 0.08, p[1], ry, i * 3 + r * 4 + q * 5 + 1, 1.25, 0.2); } }
  // beside the chair: a small table with a book left open and a cup
  roundTable(-9.02, -2.72, 0.2, { h: 0.5, color: C.woodL }); tq(TX.book, -9.05, 0.512, -2.7, 0.22, 0.16, HP + 0.5, { rx: -HP }); cyl(-8.93, 0.5, -2.82, 0.03, 0.075, 0x3d8fd1, { top: 0.036 }); cyl(-8.93, 0.576, -2.82, 0.03, 0.004, 0x6b3f2a);
  [-9.6, -12.6].forEach((z, row) => {
    shelf(-7, z + 0.19, 4.2, 1.15, 0, { rows: 3, pal: lib }); shelf(-7, z - 0.19, 4.2, 1.15, PI, { rows: 3, pal: lib });
    box(-7, 1.168, z, 4.3, 0.035, 0.82, C.wood);
    for (let i = 0; i < 4; i++) { pick(BRIGHT); const ry = rr(-0.3, 0.3), x = -8.6 + i * 0.95; faceOut(x, 1.203, z, ry, i * 3 + row * 4, 1.05, 0, true); box(x, 1.203, z, 0.12, 0.02, 0.1, C.woodD, ry); }
    // the end that faces the hall: a sign, and two ledges of books
    const xe = -4.9; box(xe + 0.012, 0.02, z, 0.03, 1.14, 0.7, C.wood);
    plaque(row ? 'CHAPTER BOOKS' : 'PICTURE BOOKS', xe + 0.027, 1.05, z, 0.62, 0.13, HP, { w: 720, h: 151 });
    for (let q = 0; q < 2; q++) { const y = 0.18 + q * 0.42; box(xe + 0.062, y - 0.025, z, 0.07, 0.025, 0.66, C.woodL); box(xe + 0.09, y, z, 0.014, 0.035, 0.66, C.woodL); for (const s of [-1, 1]) faceOut(xe + 0.066, y, z + s * 0.16, HP, row * 2 + q * 4 + (s > 0 ? 1 : 0) + 2, 1.15, 0.08); }
  });
  { const x = -5.32, z = -12.6; cyl(x, 1.203, z, 0.085, 0.025, C.woodD); cyl(x, 1.225, z, 0.012, 0.07, C.brass); ico(x, 1.4, z, 0.125, 0.125, 0.125, 0x3f7fb8);   // a globe
    for (const [a, t, r] of [[0.3, 0.35, 0.075], [0.55, -0.35, 0.06], [2.2, 0.45, 0.09], [2.7, -0.2, 0.05], [4.3, 0.3, 0.07], [4.6, -0.4, 0.055]]) { const c = Math.cos(t); ico(x + Math.cos(a) * c * 0.098, 1.4 + Math.sin(t) * 0.098, z + Math.sin(a) * c * 0.098, r * 0.55, r * 0.55, r * 0.55, 0x74a85c); }
    tube(Array.from({ length: 15 }, (_, i) => { const t = -HP + i / 14 * PI; return [x + Math.cos(t) * 0.142, 1.4 + Math.sin(t) * 0.142, z]; }), 0.006, C.brass); }
  // lending desk, under the mission
  box(-7.0, 0, -18.9, 3.0, 0.95, 0.7, C.woodD); box(-7.0, 0.95, -18.9, 3.14, 0.04, 0.84, C.wood);
  plaque("BORROW BEFORE YOU'RE READY", -7.0, 0.5, -18.55, 2.7, 0.46, 0, { w: 1024, h: 176 });
  box(-6.2, 0.99, -18.85, 0.3, 0.12, 0.2, C.woodL); for (let i = 0; i < 6; i++) box(-6.3 + i * 0.04, 1.02, -18.85, 0.012, 0.13, 0.17, C.paper);
  for (let i = 0; i < 4; i++) box(-7.9, 0.99 + i * 0.045, -18.9, 0.26, 0.04, 0.2, pick(BRIGHT), rr(-0.3, 0.3));
  // the desk's joinery, and what lies on it: the ledger, a card to fill in, a stamp on its pad, a bell
  box(-7, 0, -18.9, 3.06, 0.09, 0.76, 0x5f4230); for (const sx of [-1, 1]) { box(-7 + sx * 1.47, 0.09, -18.545, 0.1, 0.86, 0.03, 0x8a6144); for (const q of [-0.17, 0.17]) box(-7 + sx * 1.506, 0.2, -18.9 + q, 0.02, 0.64, 0.26, 0x8a6144); }
  box(-7, 0.79, -18.545, 2.84, 0.06, 0.022, 0x8a6144); box(-7, 0.15, -18.545, 2.84, 0.06, 0.022, 0x8a6144);
  box(-7.12, 0.99, -18.84, 0.44, 0.02, 0.31, 0x25406e, 0.08); tq(TX.book, -7.12, 1.015, -18.84, 0.42, 0.29, 0.08, { rx: -HP });
  tq(TX.card, -6.66, 0.996, -18.72, 0.2, 0.125, -0.2, { rx: -HP });
  box(-7.55, 0.99, -18.78, 0.13, 0.02, 0.09, C.ink); cyl(-7.55, 1.01, -18.78, 0.028, 0.025, C.woodD); cyl(-7.55, 1.035, -18.78, 0.012, 0.05, C.woodD); ico(-7.55, 1.1, -18.78, 0.022, 0.022, 0.022, C.woodD);
  cyl(-8.2, 0.99, -18.68, 0.05, 0.012, C.ink); ico(-8.2, 1.005, -18.68, 0.045, 0.04, 0.045, C.brass); cyl(-8.2, 1.043, -18.68, 0.008, 0.014, C.brass);
  // the trolley of returned books
  { const x = -4.85, z = -19.35, c = C.green, r = BOOKR; for (const sx of [-1, 1]) { box(x + sx * 0.4, 0.09, z, 0.03, 0.86, 0.36, c); for (const sz of [-1, 1]) cyl(x + sx * 0.36, 0.045, z + sz * 0.14 - 0.012, 0.045, 0.024, C.ink, { rot: [HP, 0, 0] }); rod([x + sx * 0.4, 0.98, z - 0.15], [x + sx * 0.4, 0.98, z + 0.15], 0.014, C.brass); }
    for (const y of [0.16, 0.52]) { box(x, y, z, 0.77, 0.025, 0.34, c); let lx = -0.36; const L = at(x, z, 0); while (lx < 0.2) { const t = 0.03 + r() * 0.035, h = 0.18 + r() * 0.09; book(x + lx + t / 2, y + 0.025, z + 0.04, t - 0.004, h, 0.18, 0, lib[(r() * lib.length) | 0], S, L, lx + t / 2, 0.13); lx += t; } } box(x, 0.9, z, 0.77, 0.025, 0.34, c); for (let i = 0; i < 3; i++) box(x - 0.15 + i * 0.012, 0.925 + i * 0.038, z, 0.25, 0.036, 0.18, lib[(i * 5 + 3) % lib.length], 0.2 - i * 0.17); }
  cyl(-5.8, 0.99, -18.9, 0.06, 0.02, C.brass, { seg: 8 }); cyl(-5.8, 1.01, -18.9, 0.012, 0.24, C.brass, { seg: 6 }); cyl(-5.8, 1.25, -18.9, 0.11, 0.13, 0xfff0c4, { seg: 8, top: 0.06, b: G });
  tq(texLetters([{ t: 'EVERY CHILD' }, { t: 'IS AN AUTHOR' }], { w: 1024, h: 512, track: 0.1 }), -7.2, 2.1, -19.838, 4.3, 2.15, 0);
  tq(texLetters([{ t: 'NOT LOST BUT SEARCHING' }], { w: 2048, h: 128, track: 0.2 }), 0, 3.25, -19.838, 5.6, 0.35, 0);   // low on the lintel, clear of the raised garage door's edge from every standpoint

  // ----- epistemology: the drafting table (47 drafts, two chairs, an iceberg)
  const ex = -4.3, ez = -5.9, er = 0.22, LE = at(ex, ez, er);
  table(ex, ez, 1.8, 0.9, { ry: er, color: C.woodL });
  let p = LE(-0.52, 0);
  for (let i = 0; i < 47; i++) box(p[0] + rr(-0.012, 0.012), 0.74 + i * 0.011, p[1] + rr(-0.012, 0.012), 0.22, 0.011, 0.3, i % 5 === 0 ? 0xe6dcc4 : C.paper, er + rr(-0.13, 0.13));
  p = LE(0.45, 0.02);
  // the iceberg in its tank: glass, water to the line, and one eighth of the ice above it
  { const bx = p[0], bz = p[1], LB = at(bx, bz, er);
    box(bx, 0.74, bz, 0.56, 0.02, 0.36, C.white, er);
    // [out along the tank, foot, radius at the foot, height, radius at the top, turn]
    [[0, 0.775, 0.03, 0.1, 0.105, 0.2, 0x9fcbe6], [0.005, 0.875, 0.105, 0.075, 0.132, 0.2, 0xbfe0f1], [0, 0.95, 0.132, 0.062, 0.085, 0.2, 0xdaeff8], [-0.095, 0.82, 0.02, 0.113, 0.062, 0.9, 0xafd6ec], [0.1, 0.84, 0.02, 0.102, 0.055, 0.5, 0xafd6ec], [-0.01, 1.012, 0.085, 0.03, 0.06, 0.2, 0xffffff], [-0.022, 1.042, 0.056, 0.055, 0.006, 0.6, 0xffffff], [0.04, 1.02, 0.036, 0.045, 0.005, 1.1, 0xf1faff]].forEach(([lx, y, r, h, top, t, c]) => { const q = LB(lx, 0); cyl(q[0], y, q[1], r, h, c, { top, seg: 6, facet: 1, rot: [0, er + t, 0] }); });
    box(bx, 0.762, bz, 0.5, 0.248, 0.3, 0x1f86c4, er, GL); box(bx, 0.764, bz, 0.485, 0.242, 0.285, 0x1f86c4, er, GL); box(bx, 0.762, bz, 0.52, 0.34, 0.32, 0xdff2fa, er, GL); box(bx, 0.761, bz, 0.48, 0.004, 0.28, 0x2f6fa8, er);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = LB(sx * 0.262, sz * 0.162); box(q[0], 0.76, q[1], 0.012, 0.35, 0.012, C.white, er); }
    for (const e of [-1, 1]) { let q = LB(0, e * 0.162); box(q[0], 1.1, q[1], 0.536, 0.012, 0.014, C.white, er); q = LB(e * 0.262, 0); box(q[0], 1.1, q[1], 0.014, 0.012, 0.31, C.white, er); }
    const q = LB(0, 0.168), t = LB(0, 0.1695); box(q[0], 1.006, q[1], 0.51, 0.004, 0.003, 0xffffff, er); tq(texLetters([{ t: 'ONE EIGHTH SHOWS' }], { w: 640, h: 76, bg: '#17357f', color: '#fbf8ef' }), LB(0, 0.2)[0], 0.775, LB(0, 0.2)[1], 0.42, 0.05, er); box(LB(0, 0.19)[0], 0.75, LB(0, 0.19)[1], 0.44, 0.052, 0.012, 0x17357f, er); }
  p = LE(-0.03, -0.24);
  { const fr = faceTo(p[0], p[1], 0.9, -3.5); box(p[0], 0.74, p[1], 0.27, 0.36, 0.02, C.woodD, [-0.16, fr, 0]);
    const q2 = at(p[0], p[1], fr)(0, 0.012 - 0.18 * Math.sin(0.16)); tq(canvasTex(128, 176, g => drawPage(g, 6, 6, 116, 164, 2, rng(4)), { static: true }), q2[0], 0.74 + 0.18 * Math.cos(0.16) + 0.002, q2[1], 0.22, 0.31, fr, { rx: -0.16 }); }
  p = LE(0, 0.78); chair(p[0], p[1], er + PI, { color: C.woodL }); p = LE(0, -0.78); chair(p[0], p[1], er, { color: C.woodL });

  // ----- ontology: the portrait wall, and a child's drawing of a rose
  box(3.4, 0, -4.62, 0.16, 2.4, 3.76, C.plaster); box(3.4, 2.4, -4.62, 0.24, 0.05, 3.84, C.wood);
  tq(texPortraitWall(), 3.314, 1.3, -4.62, 3.64, 1.82, -HP);
  easel(3.2, -2.0, faceTo(3.2, -2.0, -1.3, -1.3), texRoseStudy());
  roundTable(2.2, -3.3, 0.26, { h: 0.62, color: C.woodL }); vaseWithRose(2.2, 0.62, -3.3);
  // the back of it, toward the atelier: one rose, looked at five times
  for (let i = 0; i < 5; i++) { const z = -3.14 - i * 0.74; box(3.484, 1.0, z, 0.006, 0.8, 0.64, C.woodL); tq(texRoseLook(i), 3.4915, 1.4, z, 0.6, 0.76, HP); }
  box(3.485, 1.92, -4.62, 0.01, 0.28, 2.3, 0x17357f); tq(texLetters([{ t: 'ONE ROSE, FIVE LOOKS' }], { w: 1100, h: 120, bg: '#17357f', color: '#fbf8ef' }), 3.4945, 2.06, -4.62, 2.2, 0.24, HP);

  // ----- the atelier (east half)
  const ST = Array.from({ length: 9 }, (_, i) => texStudio(i));
  for (let i = 0; i < 6; i++) shelf(9.67, -1.75 - i * 2.36, 2.3, 2.2, -HP, { fill: 'bins', color: C.woodL, rows: 5, kind: KINDS[i] });
  materialsTrim();
  // the wet counter: cupboards, a sink between them, and tiles behind
  { const zf = -0.81, door = (x, w) => { box(x, 0.12, zf - 0.008, w, 0.68, 0.016, 0xf4f1e8); box(x, 0.17, zf - 0.019, w - 0.1, 0.58, 0.006, 0xe6e2d6); box(x + w / 2 - 0.025, 0.6, zf - 0.026, 0.016, 0.11, 0.02, C.brass); };
    box(5.45, 0.09, -0.5, 4.7, 0.77, 0.62, C.white); box(5.45, 0, -0.47, 4.7, 0.09, 0.54, 0x5a5148); box(5.42, 0.86, -0.5, 4.76, 0.04, 0.7, C.wood);
    box(9.14, 0.09, -0.5, 0.72, 0.77, 0.62, C.white); box(8.65, 0, -0.47, 1.7, 0.09, 0.54, 0x5a5148); box(9.165, 0.86, -0.5, 0.77, 0.04, 0.7, C.wood);
    for (let i = 0; i < 8; i++) door(3.395 + i * 0.587, 0.56); door(8.29, 0.92 - 0.02); door(9.14, 0.66);
    // the sink: a basin of glazed clay with two taps
    const sx = 8.29, W = 0.96; box(sx, 0.09, -0.5, W + 0.02, 0.46, 0.62, C.white); box(sx, 0.55, -0.5, W, 0.05, 0.66, 0xf3f1ea); box(sx, 0.6, -0.85, W, 0.32, 0.05, 0xfbfaf5); box(sx, 0.6, -0.2, W, 0.32, 0.06, 0xfbfaf5); for (const q of [-1, 1]) box(sx + q * (W / 2 - 0.025), 0.6, -0.5275, 0.05, 0.32, 0.595, 0xfbfaf5);
    cyl(sx, 0.601, -0.5, 0.035, 0.004, 0x8b929b); for (const q of [-0.2, 0.2]) { tube(curveOf([[sx + q, 0.92, -0.2], [sx + q, 1.16, -0.2], [sx + q, 1.22, -0.29], [sx + q, 1.13, -0.36]], 9), 0.012, C.brass); box(sx + q, 1.0, -0.225, 0.09, 0.014, 0.014, C.brass); }
    box(6.3, 0.9, -0.16, 6.46, 0.5, 0.02, 0xc9c6bc); tq(texTiles(52, 4), 6.3, 1.15, -0.1755, 6.44, 0.49, PI, { shine: 1 }); box(6.3, 1.4, -0.175, 6.5, 0.025, 0.05, C.wood);
    // a cloth, a cake of soap, and jars left to dry
    box(8.98, 0.905, -0.6, 0.11, 0.02, 0.07, 0xf2b8c6, 0.3); box(9.3, 0.9, -0.55, 0.24, 0.035, 0.18, 0x6fa8c9, 0.12); }
  for (let i = 0; i < 9; i++) {
    const c = pick(BRIGHT), x = i === 7 ? 7.62 : i === 8 ? 9.0 : 3.4 + i * 0.6; for (let k = 0; k < 12; k++) R();   // (twelve draws the old brushes made)
    cyl(x, 0.9, -0.36, 0.06, 0.15, 0xdcebf2, { seg: 12, facet: 1 }); cyl(x, 0.915, -0.36, 0.0625, 0.085, c, { seg: 12, facet: 1 }); cyl(x, 1.05, -0.36, 0.052, 0.002, c, { seg: 12, facet: 1 });
    for (let k = 0; k < 4; k++) brush(x + Math.cos(k * 1.7) * 0.025, 1.03, -0.36 + Math.sin(k * 1.7) * 0.025, 0.2, c, S);
    if (i < 7 && i % 2 === 0) { box(x + 0.3, 0.9, -0.52, 0.3, 0.014, 0.21, 0xf7f3ea, 0.2 - i * 0.07); for (let k = 0; k < 6; k++) { const p = at(x + 0.3, -0.52, 0.2 - i * 0.07)((k % 3 - 1) * 0.09, k > 2 ? 0.05 : -0.05); cyl(p[0], 0.914, p[1], 0.032, 0.004, BRIGHT[(k + i) % 8], { seg: 10, facet: 1 }); } }   // palettes
  }
  // the line of pictures over it, each on two pegs
  tube(Array.from({ length: 13 }, (_, i) => [2.95 + i * 0.5583, 2.47 - 0.06 * Math.sin((i % 6) / 6 * PI), -0.2]), 0.005, C.ink, SN);
  for (let i = 0; i < 6; i++) { const x = 3.9 + i * 0.96, ty = 2.41; tq(ST[i], x, ty - 0.375, -0.212, 0.6, 0.75, PI); box(x, ty - 0.75, -0.206, 0.6, 0.75, 0.004, C.paper, 0, SN); for (const q of [-0.2, 0.2]) box(x + q, ty - 0.03, -0.212, 0.018, 0.07, 0.022, C.woodL, 0, SN); }
  // table A: the seven days of creation in clay
  table(6.3, -12.8, 2.6, 1.2, { color: C.woodL, h: 0.68 }); box(6.3, 0.54, -12.8, 2.4, 0.09, 1.0, 0xc9a877);
  box(6.3, 0.68, -13.12, 2.34, 0.03, 0.4, C.wood);
  sevenDays(5.36, 0.71, -13.12, 0.315);
  { box(6.25, 0.68, -12.5, 1.5, 0.006, 0.52, 0xd8cbb0, 0.03);                             // a canvas mat
    const clay = 0xc7673f; cyl(5.72, 0.686, -12.5, 0.13, 0.02, 0x8b929b); cyl(5.72, 0.706, -12.5, 0.12, 0.018, 0x5c626b);   // a pot being coiled on its wheel
    for (let i = 0; i < 6; i++) cyl(5.72, 0.724 + i * 0.02, -12.5, [0.062, 0.076, 0.084, 0.086, 0.08, 0.07][i], 0.0205, i % 2 ? clay : 0xb95d38, { top: [0.076, 0.084, 0.086, 0.08, 0.07, 0.066][i], seg: 18, facet: 1 }); cyl(5.72, 0.8465, -12.5, 0.055, 0.002, 0x6e3520);
    tube(curveOf([[5.93, 0.698, -12.64], [6.0, 0.698, -12.5], [5.92, 0.698, -12.36], [6.02, 0.698, -12.3]], 9), 0.011, clay);   // the next coil
    pad(6.38, 0.686, -12.56, 0.24, 0.13, 0.18, 0x8a8f98, 0.3); pad(6.72, 0.686, -12.4, 0.15, 0.09, 0.13, 0xd9b26a, -0.4);
    const rp = at(6.32, -12.34, 1.75), a = rp(0, -0.13), b = rp(0, 0.13), a2 = rp(0, -0.19), b2 = rp(0, 0.19); rod([a[0], 0.712, a[1]], [b[0], 0.712, b[1]], 0.026, C.wood); rod([a2[0], 0.712, a2[1]], [b2[0], 0.712, b2[1]], 0.011, C.woodD);   // a rolling pin
    cyl(7.2, 0.68, -12.6, 0.055, 0.06, 0x3d8fd1, { top: 0.085, seg: 20, facet: 1 }); cyl(7.2, 0.736, -12.6, 0.076, 0.002, 0x9fcbe0, { seg: 20, facet: 1 });   // a bowl of water
    for (let i = 0; i < 4; i++) { const x = 7.1 + i * 0.045; rod([x, 0.69, -12.42], [x + 0.02, 0.69, -12.27], 0.006, C.woodL); ico(x + 0.021, 0.69, -12.262, 0.008, 0.005, 0.016, i % 2 ? 0xb9c0c8 : C.woodD, { facet: 1 }); } }
  for (const [x, z] of [[5.4, -13.85], [7.2, -13.85], [5.3, -11.85], [7.3, -11.85]]) stool(x, z);
  // table B: a stop-motion set of the parted sea
  table(6.0, -8.6, 2.4, 1.2, { color: C.woodL, h: 0.68 }); box(6.0, 0.54, -8.6, 2.2, 0.09, 1.0, 0xc9a877);
  partedSea(6.0, 0.68, -8.6);
  for (const [x, z] of [[5.0, -7.6], [7.0, -7.6], [4.45, -8.7], [7.55, -8.7]]) stool(x, z);
  [[8.2, -4.3, 5, -9, 6], [6.6, -2.7, 4.5, -8, 8], [8.75, -6.6, 5, -10, 7]].forEach(([x, z, fx, fz, n]) => { const ry = faceTo(x, z, fx, fz), L = at(x, z, ry); easel(x, z, ry, ST[n]);
    const c = L(0, 0.12); tq(texDropCloth(n), c[0], 0.008, c[1], 1.25, 1.15, ry, { rx: -HP, alpha: true });
    for (let k = 0; k < 4; k++) { const p = L(-0.24 + k * 0.07, 0.115); cyl(p[0], 0.62, p[1], 0.022, 0.035, [0xe2574c, 0xf2b33d, 0x3d8fd1, 0x56b36a][k], { seg: 8, facet: 1 }); } });
  // the painters' trolley
  { const x = 7.35, z = -4.6, ry = 0.5, L = at(x, z, ry); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = L(a * 0.24, b * 0.15); rod([p[0], 0.07, p[1]], [p[0], 0.8, p[1]], 0.012, C.blue); ico(p[0], 0.035, p[1], 0.035, 0.035, 0.035, C.ink, { facet: 1, d: 1 }); }
    for (const y of [0.2, 0.46, 0.72]) { box(x, y, z, 0.5, 0.016, 0.32, C.blue, ry); for (const s of [-1, 1]) { let p = L(0, s * 0.155); box(p[0], y + 0.016, p[1], 0.5, 0.045, 0.01, C.blue, ry); p = L(s * 0.245, 0); box(p[0], y + 0.016, p[1], 0.01, 0.045, 0.3, C.blue, ry); }
      for (let k = 0; k < 8; k++) { const p = L(-0.18 + (k % 4) * 0.12, k > 3 ? 0.07 : -0.07), h = y > 0.7 ? 0.14 : 0.11, c = BRIGHT[(k * 3 + Math.round(y * 10)) % 8]; cyl(p[0], y + 0.016, p[1], 0.036, h, c, { seg: 10, facet: 1 }); cyl(p[0], y + 0.016 + h, p[1], 0.016, 0.035, 0xf7f3ea, { seg: 8, facet: 1 }); } } }
  // the light table: gels on a glowing top, and drawers below
  box(6.8, 0.06, -19.05, 1.5, 0.6, 0.85, C.woodL); box(6.8, 0, -19.05, 1.38, 0.06, 0.73, 0x5a5148); box(6.8, 0.66, -19.05, 1.56, 0.045, 0.91, C.wood); box(6.8, 0.706, -19.05, 1.4, 0.014, 0.75, 0xfdf6d8, 0, G);
  for (let i = 0; i < 6; i++) { const x = 6.8 + (i % 3 - 1) * 0.47, y = i > 2 ? 0.36 : 0.12; box(x, y, -18.619, 0.44, 0.21, 0.014, 0xeee0c2); box(x, y + 0.1, -18.604, 0.1, 0.016, 0.018, C.brass); }
  for (let i = 0; i < 6; i++) box(6.3 + rr(0, 0.45), 0.73 + i * 0.006, -19.3 + rr(0, 0.5), rr(0.1, 0.2), 0.004, rr(0.1, 0.2), pick(BRIGHT), rr(0, 3), GL);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, p = at(7.15, -19.05, a)(0, 0.13); box(p[0], 0.73 + (k % 2) * 0.007, p[1], 0.075, 0.005, 0.16, BRIGHT[k % 2 ? 1 : 0], a, GL); } cyl(7.15, 0.746, -19.05, 0.05, 0.005, 0x3d8fd1, { b: GL });
  // the loom on the wall over it
  { const x = 6.8, y = 1.12, z = -19.8; tq(texWeaving(), x, y + 0.62, z + 0.014, 1.4, 1.15, 0, { alpha: true }); for (const s of [-1, 1]) box(x + s * 0.76, y, z, 0.07, 1.26, 0.05, C.wood); for (const q of [0, 1.2]) box(x, y + q, z, 1.45, 0.06, 0.05, C.wood);
    box(x, y + 0.88, z + 0.035, 1.6, 0.03, 0.02, C.woodL); for (let i = 0; i < 5; i++) { const q = x - 0.5 + i * 0.25; rod([q, y - 0.005, z], [q, y - 0.12, z], 0.003, C.ink); ico(q, y - 0.15, z, 0.045, 0.05, 0.045, [0x17357f, 0xc7673f, 0xe09a2c, 0x2f6f6a, 0x8c2f39][i], { facet: 1, d: 1 }); } }
  // the drying rack, with a painting on every shelf
  shelf(8.95, -19.5, 1.6, 1.9, 0, { fill: 'none', color: C.woodL, rows: 6, d: 0.5 });
  for (let i = 0; i < 6; i++) { const c = pick(['#fbf7ec', '#eef5fb', '#fdf1dc']), y = 0.042 + i * 0.307; for (const s of [-1, 1]) { const ry = s * 0.04 + (i % 3 - 1) * 0.05, x = 8.95 + s * 0.36, z = -19.44 + (i % 2) * 0.02; box(x, y, z, 0.6, 0.006, 0.42, c, ry); tq(ST[(i * 2 + (s > 0 ? 1 : 0)) % 9], x, y + 0.0105, z, 0.42, 0.58, ry + HP, { rx: -HP }); } }
  mobile(6.0, 3.4, -8.6);
  pendant(-7.2, -3.8, { y: 2.6, color: C.green });
  DYN.halos.push({ p: [-9.12, 1.56, -3.3], size: 1.8, kind: 'warm' });
  // signs
  plaque('THE LENDING LIBRARY', -6.0, 3.3, -0.5, 2.9, 0.46, PI, { w: 1024, h: 176 });
  plaque('THE ATELIER', 6.3, 3.0, -0.15, 2.2, 0.5, PI, { w: 720, h: 176 });
  // axiology: six signs over the aisle
  const VALS = [['TRUTH', 'אֱמֶת'], ['COURAGE', 'אֹמֶץ לֵב'], ['HOPE', 'תִּקְוָה'], ['HOSPITALITY', 'הַכְנָסַת אוֹרְחִים'], ['WONDER', 'בְּרָכוֹת'], ['WISE WRESTLING', 'מַחֲלֹקֶת לְשֵׁם שָׁמַיִם']];
  VALS.forEach((v, i) => {
    const row = i >> 1, z = [-8.6, -11.0, -13.4][row], x = (i % 2 ? 1 : -1) * [1.06, 3.55, 6.5][row], o = { he: v[1], w: 720, h: 320 };
    const front = plaque(v[0], x, 2.98, z, 1.86, 0.82, 0, o);
    tq(front.material.map, x, 2.98, z - 0.004, 1.86, 0.82, PI);
    for (const s of [-1, 1]) box(x + s * 0.72, 3.39, z + 0.015, 0.02, 0.08, 0.02, C.ink);
  });
  plaque('EARLY CHILDHOOD', -9.85, 2.8, -16.5, 1.6, 0.36, HP, { w: 720, h: 160 });
  plaque('WRITING WORKSHOP', 9.85, 2.8, -16.5, 1.7, 0.36, -HP, { w: 720, h: 160 });
  // a brass plate beside each of the two doorways, at eye level
  honorPlate(HONORS.rooms[0], -9.85, 1.5, -17.85, 0.5, HP); honorPlate(HONORS.rooms[1], 9.85, 1.5, -17.85, 0.5, -HP);
}
// Seven plates of clay, one for each day, with its letter on a card on either side of the table.
function sevenDays(x0, y, z, dx) {
  const sm = { facet: 1, d: 1 };
  for (let i = 0; i < 7; i++) {
    const x = x0 + i * dx, t = y + 0.02, day = texDay(i);
    cyl(x, y, z, 0.1, 0.02, 0xb9a58a, { top: 0.118, seg: 24, facet: 1 });
    for (const s of [-1, 1]) { const ry = s > 0 ? 0 : PI; box(x, y, z + s * 0.165, 0.064, 0.046, 0.005, 0xfbf6e6, [-0.35 * s, 0, 0]); const n = 0.0055; tq(day, x, y + 0.023 * Math.cos(0.35) + n * Math.sin(0.35), z + s * (0.165 - 0.023 * Math.sin(0.35) + n * Math.cos(0.35)), 0.062, 0.044, ry, { rx: -0.35 }); }
    if (i === 0) { cutout(curveOf([[0.004, 0], [0.085, 0.01], [0.09, 0.08], [0.05, 0.14], [0.004, 0.15]], 14).concat([[0.004, 0]]).slice(0, -1), at(x, z, 0), t, 0, 0.05, 0x1c2140); cutout(curveOf([[-0.004, 0], [-0.085, 0.01], [-0.09, 0.08], [-0.05, 0.14], [-0.004, 0.15]], 14), at(x, z, 0), t, 0, 0.05, 0xfbf3dc); for (const s of [-1, 1]) for (const [a, b] of [[0.03, 0.05], [0.06, 0.085], [0.03, 0.115]]) ico(x + a, t + b, z + s * 0.026, 0.006, 0.006, 0.004, 0xfff2b0, sm); }
    else if (i === 1) { for (let k = 0; k < 5; k++) ico(x + (k - 2) * 0.034, t + 0.014, z + (k % 2 ? 0.02 : -0.02), 0.04, 0.02, 0.06, k % 2 ? 0x3d8fd1 : 0x5aa6e0, sm); cyl(x, t + 0.02, z, 0.004, 0.11, 0xb9a58a); for (const [a, b, q] of [[-0.045, 0.13, 0.034], [0, 0.145, 0.045], [0.048, 0.128, 0.032]]) ico(x + a, t + b, z, q, q * 0.75, q * 0.8, 0xfbf8f0); }
    else if (i === 2) { ico(x, t + 0.004, z, 0.098, 0.035, 0.09, 0x6a9a4f); for (const [a, b, q] of [[-0.045, 0.01, 1], [0.03, -0.03, 1.25], [0.045, 0.045, 0.75]]) { cyl(x + a, t + 0.025, z + b, 0.008, 0.06 * q, 0x6b5137); ico(x + a, t + 0.03 + 0.075 * q, z + b, 0.03 * q, 0.034 * q, 0.03 * q, 0x3f7d46, sm); for (let k = 0; k < 3; k++) ico(x + a + Math.cos(k * 2.1) * 0.026 * q, t + 0.03 + 0.075 * q, z + b + Math.sin(k * 2.1) * 0.026 * q, 0.007, 0.007, 0.007, 0xd9412f, { facet: 1 }); } for (let k = 0; k < 7; k++) ico(x + Math.cos(k * 0.9) * 0.075, t + 0.025, z + Math.sin(k * 0.9) * 0.07, 0.008, 0.008, 0.008, BRIGHT[k % 8], { facet: 1 }); }
    else if (i === 3) { ico(x - 0.035, t + 0.065, z, 0.042, 0.042, 0.03, 0xf2b33d); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; rod([x - 0.035 + Math.cos(a) * 0.045, t + 0.065 + Math.sin(a) * 0.045, z], [x - 0.035 + Math.cos(a) * 0.064, t + 0.065 + Math.sin(a) * 0.064, z], 0.006, 0xef8a3c); } const M = []; for (let k = 0; k <= 8; k++) { const a = -1.9 + k / 8 * 3.8; M.push([0.05 + Math.cos(a) * 0.036, 0.062 + Math.sin(a) * 0.036]); } for (let k = 7; k > 0; k--) { const a = -1.9 + k / 8 * 3.8; M.push([0.036 + Math.cos(a) * 0.03, 0.062 + Math.sin(a) * 0.034]); } cutout(M, at(x, z, 0), t, 0, 0.018, 0xe9e6dc); for (const [a, b] of [[0.03, 0.125], [0.075, 0.12], [0.0, 0.14]]) { cyl(x + a, t, z - 0.03, 0.002, b, 0xb9a58a); ico(x + a, t + b, z - 0.03, 0.01, 0.01, 0.006, 0xf7e27a, { facet: 1 }); } }
    else if (i === 4) { for (let k = 0; k < 4; k++) ico(x + (k - 1.5) * 0.045, t + 0.008, z, 0.04, 0.016, 0.075, 0x3d8fd1, sm); for (const [a, b, c, s] of [[-0.03, 0.035, 0xef8a3c, 1], [0.045, -0.03, 0xf2b33d, -1]]) { ico(x + a, t + 0.045, z + b, 0.032, 0.018, 0.012, c); cutout([[-s * 0.026, 0], [-s * 0.052, 0.018], [-s * 0.052, -0.018]], at(x + a, z + b, 0), t + 0.045, 0, 0.007, c); } cyl(x + 0.02, t, z - 0.02, 0.003, 0.1, 0xb9a58a); ico(x + 0.02, t + 0.115, z - 0.02, 0.034, 0.016, 0.014, 0x9b6cc9); ico(x + 0.052, t + 0.128, z - 0.02, 0.012, 0.012, 0.011, 0x9b6cc9, sm); for (const s of [-1, 1]) ico(x + 0.012, t + 0.126, z - 0.02 + s * 0.026, 0.016, 0.004, 0.024, 0xb58fd9, { facet: 1, d: 1, rot: [-s * 0.4, 0, 0] }); }
    else if (i === 5) { for (const s of [-1, 1]) { cyl(x - 0.035 + s * 0.022, t, z, 0.018, 0.075, s < 0 ? 0xc7673f : 0x8a5a2b, { top: 0.01, seg: 10, facet: 1 }); ico(x - 0.035 + s * 0.022, t + 0.09, z, 0.016, 0.018, 0.016, s < 0 ? 0xe8c9a4 : 0xa87550, sm); } ico(x + 0.05, t + 0.045, z + 0.01, 0.034, 0.02, 0.018, 0xd9a05b); ico(x + 0.084, t + 0.06, z + 0.01, 0.015, 0.014, 0.013, 0xd9a05b, sm); ico(x + 0.077, t + 0.061, z + 0.01, 0.017, 0.021, 0.021, 0x8a5a2b, sm); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(x + 0.05 + a * 0.02, t, z + 0.01 + b * 0.01, 0.005, 0.035, 0xc98f4b); for (let k = 0; k < 3; k++) ico(x - 0.05 + k * 0.03, t + 0.006, z + 0.06, 0.012, 0.007, 0.007, 0x7c8f6a, { facet: 1 }); }
    else { for (const s of [-1, 1]) { cyl(x + s * 0.035, t, z, 0.02, 0.012, C.brass); cyl(x + s * 0.035, t + 0.012, z, 0.009, 0.075, 0xf7f3ea); ico(x + s * 0.035, t + 0.105, z, 0.008, 0.017, 0.008, 0xffd36a, { b: G }); } for (let k = 0; k < 4; k++) ico(x - 0.03 + k * 0.02, t + 0.014, z + 0.055, 0.019, 0.015, 0.019 - Math.abs(k - 1.5) * 0.004, k % 2 ? 0xc98a43 : 0xb5762f, sm); cyl(x, t, z - 0.055, 0.007, 0.03, 0xb9c0c8); cyl(x, t + 0.03, z - 0.055, 0.008, 0.03, 0xb9c0c8, { top: 0.018 }); }
  }
}
// The film: waves sawn from card in five planes, people in robes between them, two lamps, the camera on its legs,
// and the tablet that shows the frame. (cx, y, cz) is the middle of the set on the table top; the camera is to the north.
function partedSea(cx, y, cz) {
  box(cx, y, cz, 0.98, 0.025, 0.6, 0xd9b77e); const g = y + 0.025, zb = cz + 0.3;
  box(cx, y, zb + 0.012, 1.02, 0.5, 0.016, 0xb98a55); tq(texSea(), cx, y + 0.262, zb - 0.0005, 0.96, 0.47, PI);
  for (const s of [-1, 1]) { rod([cx + s * 0.4, y + 0.3, zb + 0.02], [cx + s * 0.4, y + 0.004, zb + 0.18], 0.007, C.woodD); }
  const K = [0x1f6fb5, 0x2f80c6, 0x3d8fd1, 0x5aa6e0, 0x8cc9ee];
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) {
    const z = cz + 0.2 - k * 0.1, h = 0.36 - k * 0.035 + (k % 2) * 0.02, e = 0.17 + k * 0.022, P = curveOf([[0.485, h - 0.05], [0.4, h], [0.29, h - 0.01], [e + 0.01, h - 0.07], [e - 0.035, h - 0.13], [e + 0.03, h - 0.1], [e + 0.05, h * 0.4], [e + 0.01, 0]], 26);
    cutout([[0.485, 0]].concat(P).map(p => [p[0] * s, p[1]]), at(cx, z, 0), g, 0, 0.012, K[k]);
    for (let q = 0; q < 8; q++) { const p = P[2 + q * 2], w = 0.013 + (q % 3) * 0.004; ico(cx + s * p[0], g + p[1], z - 0.004, w, w, w * 0.8, 0xfbf8f0, { facet: 1, d: 1 }); }   // cotton wool for foam
    if (k % 2) ico(cx + s * 0.37, g + 0.13 + k * 0.02, z - 0.012, 0.024, 0.013, 0.006, 0xef8a3c, { facet: 1, d: 1 });
  }
  for (let i = 0; i < 9; i++) { const lead = i === 8, x = lead ? cx + 0.01 : cx - 0.075 + (i % 3) * 0.075 + (i > 5 ? 0.01 : 0), z = lead ? cz - 0.25 : cz + 0.17 - ((i / 3) | 0) * 0.13, h = lead ? 0.085 : 0.055 + (i * 7 % 5) * 0.006, c = lead ? 0xf7f3ea : [0xe2574c, 0x9b6cc9, 0xf2b33d, 0x2fb0a6, 0x8c3b32, 0x56b36a, 0xef8a3c, 0x25406e][i];
    cyl(x, g, z, 0.024, h, c, { top: 0.009, seg: 10, facet: 1 }); ico(x, g + h + 0.009, z, 0.013, 0.014, 0.013, [0xe8c9a4, 0xa87550, 0xc99a6d][i % 3], { facet: 1, d: 1 }); ico(x, g + h + 0.014, z + 0.004, 0.015, 0.014, 0.014, lead ? 0xb9a58a : c, { facet: 1, d: 1 });
    if (lead) { rod([x + 0.014, g + 0.06, z - 0.004], [x + 0.045, g + 0.095, z - 0.012], 0.004, c); rod([x + 0.045, g, z - 0.014], [x + 0.045, g + 0.15, z - 0.014], 0.003, C.woodD); } }
  // the lamps
  for (const s of [-1, 1]) { const x = cx + s * 0.72, z = cz - 0.3, a = [x - s * 0.12, y + 0.46, z + 0.06], d = [cx - a[0], g + 0.1 - a[1], cz - a[2]], l = Math.hypot(...d), e = d.map((v, i) => a[i] + v / l * 0.1), f = d.map((v, i) => a[i] + v / l * 0.092);
    cyl(x, y, z, 0.065, 0.018, C.ink); tube([[x, y + 0.018, z], [x + s * 0.06, y + 0.26, z], a], 0.008, C.ink); const rot = [Math.acos(d[1] / l), Math.atan2(d[0], d[2]), 0]; cyl(a[0], a[1], a[2], 0.024, 0.1, s < 0 ? C.green : 0xc7463a, { top: 0.062, rot }); cyl(f[0], f[1], f[2], 0.05, 0.011, 0xffe6ab, { rot, b: G }); }
  // the camera
  const x = cx, z = cz - 1.3; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5, c = Math.cos(a), s = Math.sin(a); rod([x + c * 0.05, 1.0, z + s * 0.05], [x + c * 0.26, 0.02, z + s * 0.26], 0.012, C.ink); rod([x + c * 0.0564, 0.97, z + s * 0.0564], [x + c * 0.155, 0.51, z + s * 0.155], 0.017, 0x4a4f58); rod([x, 0.62, z], [x + c * 0.131, 0.62, z + s * 0.131], 0.006, 0x4a4f58); }
  cyl(x, 0.6, z, 0.013, 0.42, 0x8b929b); cyl(x, 0.98, z, 0.06, 0.035, C.ink); ico(x, 1.035, z, 0.032, 0.028, 0.032, 0x4a4f58); rod([x + 0.02, 1.024, z - 0.012], [x + 0.11, 0.955, z - 0.25], 0.008, C.ink);
  pad(x, 1.06, z, 0.22, 0.14, 0.12, 0x2e323b); box(x, 1.195, z, 0.075, 0.035, 0.07, 0x2e323b); box(x - 0.075, 1.2, z, 0.03, 0.012, 0.03, 0xb9c0c8); cyl(x + 0.075, 1.195, z, 0.012, 0.012, 0xe2574c);
  cyl(x, 1.13, z + 0.05, 0.052, 0.06, 0x111318, { seg: 20, rot: [HP, 0, 0] }); cyl(x, 1.13, z + 0.11, 0.056, 0.035, 0x23262d, { seg: 20, rot: [HP, 0, 0] }); cyl(x, 1.13, z + 0.146, 0.043, 0.002, 0x3a5f8a, { rot: [HP, 0, 0] });
  // the tablet, the storyboard and the slate
  { const tx = cx - 0.82, tz = cz + 0.12, ry = faceTo(tx, tz, cx - 0.3, cz - 2.4), L = at(tx, tz, ry), a = 0.3; box(tx, y + 0.004, tz, 0.36, 0.2, 0.014, 0x23262d, [-a, ry, 0]); const q = L(0, -0.1 * Math.sin(a) + 0.0085 * Math.cos(a)); tq(texSea(true), q[0], y + 0.004 + 0.1 * Math.cos(a) + 0.0085 * Math.sin(a), q[1], 0.33, 0.165, ry, { rx: -a, basic: true }); const p = L(0, -0.1); rod([p[0], y, p[1]], [tx, y + 0.1, tz], 0.006, C.ink); }
  tq(texStoryboard(), cx + 0.84, y + 0.006, cz + 0.14, 0.58, 0.24, PI + 0.12, { rx: -HP }); box(cx + 0.86, y, cz - 0.08, 0.17, 0.012, 0.012, 0xf2b33d, 0.5);
  { const x2 = cx - 0.86, z2 = cz - 0.12; box(x2, y, z2, 0.2, 0.012, 0.15, C.ink, 0.35); const L = at(x2, z2, 0.35); for (let i = 0; i < 5; i++) { const p = L(-0.08 + i * 0.04, 0.062); box(p[0], y + 0.012, p[1], 0.02, 0.005, 0.024, 0xf7f3ea, 0.35); } for (let i = 0; i < 2; i++) { const p = L(0, 0.01 - i * 0.04); box(p[0], y + 0.012, p[1], 0.14, 0.003, 0.004, 0xf7f3ea, 0.35); } }
}
// A mobile: three arms, each hung from the end of the one above, and leaves of painted tin.
function mobile(x, y, z) {
  const leaf = (px, py, pz, s, c, a) => ico(px, py, pz, s, s * 0.62, 0.006, c, { d: 1, rot: [0, a, 0.25] });
  const wire = (p, q) => rod(p, q, 0.004, C.ink, SN), arm = (p, q) => tube(curveOf([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 0.05, (p[2] + q[2]) / 2], q], 6), 0.007, C.ink, SN);
  wire([x, y, z], [x, 2.98, z]); arm([x - 0.7, 2.86, z - 0.1], [x + 0.5, 2.94, z + 0.08]);
  leaf(x - 0.82, 2.82, z - 0.12, 0.16, 0xd9412f, 0.2);
  wire([x + 0.5, 2.94, z + 0.08], [x + 0.5, 2.78, z + 0.08]); arm([x + 0.1, 2.68, z + 0.25], [x + 0.85, 2.76, z - 0.05]); leaf(x + 0.0, 2.65, z + 0.28, 0.12, 0xf2b33d, -0.5);
  wire([x + 0.85, 2.76, z - 0.05], [x + 0.85, 2.6, z - 0.05]); arm([x + 0.58, 2.52, z - 0.2], [x + 1.08, 2.57, z + 0.08]); leaf(x + 0.49, 2.5, z - 0.24, 0.1, 0x1f5fa8, 0.6); leaf(x + 1.16, 2.55, z + 0.12, 0.085, 0x23262d, 0.4);
  wire([x - 0.35, 2.915, z - 0.05], [x - 0.35, 2.62, z - 0.05]); leaf(x - 0.35, 2.56, z - 0.05, 0.09, 0x2f8f57, -0.3);
}

function westClass() {
  const col = 0xefd58c;
  dado('x', -20, -22, -10, 1, col); dado('z', -22, -20, -6, 1, col, 0.8); dado('z', -10, -20, -17.3, -1, col); dado('z', -10, -15.7, -6, -1, col);
  const cx = -16.4, cz = -12.2;
  cyl(cx, 0.002, cz, 2.35, 0.018, 0x23498a, { seg: 48 });
  { const m = tq(texRug(), cx, 0.026, cz, 1, 1, 0, { rx: -HP }); m.geometry = new THREE.CircleGeometry(2.33, 56); }
  // the piece of real work: one leaf in water, a lens to look at it through
  cyl(cx, 0, cz, 0.26, 0.44, C.white, { seg: 28 }); cyl(cx, 0.44, cz, 0.285, 0.022, C.wood, { seg: 28 }); cyl(cx, 0.462, cz, 0.05, 0.15, 0x9fc3d6, { seg: 16, top: 0.062, b: GL }); cyl(cx, 0.468, cz, 0.044, 0.08, 0x7fb4cf, { seg: 12, top: 0.05, b: GL });
  { const ry = faceTo(cx, cz, -12.2, -15.7), L = at(cx, cz, ry), lean = v => 0.03 + (v - 0.7) * 0.16, P = (u, v, z) => { const p = L(u + lean(v), z); return [p[0], v, p[1]]; };
    const edge = [[0, 0.72], [0.075, 0.755], [0.135, 0.82], [0.16, 0.9], [0.15, 0.99], [0.115, 1.08], [0.06, 1.17], [0, 1.27]];
    for (const s of [-1, 1]) { const E2 = edge.map(([u, v]) => [s * u + lean(v), v]); cutout(s > 0 ? E2 : E2.reverse(), L, 0, 0, 0.012, s > 0 ? 0x58a552 : 0x478f45); }
    { const a = L(0.012, 0), b2 = L(lean(0.72), 0), c = L(lean(1.25), 0); tube([[a[0], 0.475, a[1]], [b2[0], 0.72, b2[1]], [c[0], 1.25, c[1]]], 0.0085, 0x2c6b35); }
    for (const z of [-0.0075, 0.0075]) for (const s of [-1, 1]) [[0.78, 0.115], [0.87, 0.14], [0.97, 0.128], [1.07, 0.09]].forEach(([v, u]) => rod(P(0, v, z), P(s * u, v + 0.055, z), 0.0028, 0x9cc98a));
    let p = L(0.17, 0.1), q = L(0.17, 0.02); ico(p[0], 0.475, p[1], 0.05, 0.006, 0.05, 0xbfe0ee, { b: GL }); tube(Array.from({ length: 13 }, (_, i) => [p[0] + Math.cos(i / 12 * TAU) * 0.052, 0.473, p[1] + Math.sin(i / 12 * TAU) * 0.052]), 0.007, C.brass); q = L(0.1, 0.155); const t = L(0.0, 0.225); rod([q[0] + (p[0] - q[0]) * 0.15, 0.473, q[1] + (p[1] - q[1]) * 0.15], [t[0], 0.473, t[1]], 0.009, 0x6b4226); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.26, x = cx + Math.cos(a) * 1.6, z = cz + Math.sin(a) * 1.6; if (i === 8) stool(x, z, { h: 0.36, color: C.wood }); else cushion(x, z, BRIGHT[i % BRIGHT.length]); }
  const ART = SEEN.map((_, i) => texSeen(i));
  easel(-19.5, -8.9, faceTo(-19.5, -8.9, -13, -15), TX.leaf);
  for (let i = 0; i < 4; i++) shelf(-20.35 + i * 2.7, -6.33, 2.6, 1.2, PI, { fill: 'bins', color: C.woodL, rows: 3 });
  framed(texQuestions(), -16.3, 2.2, -6.15, 3.4, 1.28, PI, { frame: C.wood });
  [[-20.4, 2.15], [-18.9, 2.3], [-13.6, 2.25], [-12.1, 2.1]].forEach((q2, i) => framed(ART[i], q2[0], q2[1], -6.15, 0.7, 0.88, PI, { frame: C.white, t: 0.03 }));
  for (const [x, z] of [[-13.2, -9.0], [-19.6, -17.5]]) {
    table(x, z, 1.2, 0.72, { h: 0.5, color: C.woodL });
    chair(x - 0.3, z - 0.62, 0, { s: 0.62, color: 0xe2574c }); chair(x + 0.3, z - 0.62, 0, { s: 0.62, color: 0x3d8fd1 });
    chair(x - 0.3, z + 0.62, PI, { s: 0.62, color: 0xf2b33d }); chair(x + 0.3, z + 0.62, PI, { s: 0.62, color: 0x56b36a });
    // each child's drawing of the leaf, the right way up for the child, and the crayons in the middle
    [[-0.3, -0.18, PI + 0.15], [0.3, -0.18, PI - 0.2], [-0.3, 0.18, 0.2], [0.3, 0.18, -0.12]].forEach(([a, c, r], i) => { box(x + a, 0.5, z + c, 0.2, 0.004, 0.25, C.paper, r); tq(ART[(i + (x < -15 ? 2 : 0)) % 6], x + a, 0.509, z + c, 0.19, 0.239, r, { rx: -HP }); });
    cyl(x, 0.5, z, 0.05, 0.075, 0xf4efe2, { seg: 14 }); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, u = [x + Math.cos(a) * 0.03, 0.53, z + Math.sin(a) * 0.03], v = [x + Math.cos(a) * 0.05, 0.605, z + Math.sin(a) * 0.05]; rod(u, v, 0.008, BRIGHT[k]); cyl(v[0], v[1] - 0.003, v[2], 0.007, 0.016, BRIGHT[k], { seg: 6, top: 0.002, facet: 1 }); }
    for (const [a, c, k, t] of [[-0.47, 0.03, 1, 0.5], [0.13, 0.22, 4, 1.2], [0.48, -0.02, 6, 2]]) rod([x + a, 0.508, z + c], [x + a + Math.cos(t) * 0.07, 0.508, z + c + Math.sin(t) * 0.07], 0.008, BRIGHT[k % 8]);
  }
  for (let i = 0; i < 27; i++) rr(0, 1);   // (what the old heap of blocks drew; everything built later depends on it)
  // the block corner: a castle under construction
  { const X = -20.75, Z = -8.0, N = 0xd9b27c, N2 = 0xc99a5e, arch = (x, y, z, c) => cutout([[-0.2, 0], [-0.2, 0.2], [0.2, 0.2], [0.2, 0]].concat(Array.from({ length: 9 }, (_, i) => [Math.cos(i / 8 * PI) * 0.12, Math.sin(i / 8 * PI) * 0.12])), at(x, z, 0), y, 0, 0.12, c);
    for (const s of [-1, 1]) { const x = X + s * 0.42; box(x, 0, Z, 0.22, 0.22, 0.22, s < 0 ? 0xe2574c : 0x3d8fd1); cyl(x, 0.22, Z, 0.085, 0.3, N, { seg: 16 }); box(x, 0.52, Z, 0.24, 0.08, 0.24, N2); cyl(x, 0.6, Z, 0.125, 0.2, s < 0 ? 0x3d8fd1 : 0xe2574c, { seg: 18, top: 0.004 }); }
    arch(X, 0, Z, 0xf2b33d); box(X, 0.2, Z, 0.6, 0.07, 0.14, N); for (const s of [-1, 0, 1]) box(X + s * 0.2, 0.27, Z, 0.1, 0.1, 0.12, [0x56b36a, 0x9b6cc9, 0x56b36a][s + 1]);
    for (let k = 0; k < 4; k++) box(X - 0.55 + k * 0.32, 0, Z - 0.5 - (k % 2) * 0.05, 0.28, 0.09, 0.09, k % 2 ? N : N2, (k - 1.5) * 0.12);
    box(X + 0.66, 0, Z - 0.36, 0.12, 0.12, 0.12, 0x56b36a, 0.5); cyl(X + 0.4, 0, Z - 0.75, 0.06, 0.12, 0xf2b33d, { seg: 14 }); cyl(X - 0.72, 0, Z - 0.3, 0.05, 0.24, 0x9b6cc9, { seg: 14 }); }
  // over the shelves: a globe, jars of brushes, and beans the class is growing
  { const x = -19.4, z = -6.33; cyl(x, 1.2, z, 0.075, 0.02, C.woodD, { seg: 16 }); cyl(x, 1.22, z, 0.01, 0.05, C.brass); ico(x, 1.365, z, 0.105, 0.105, 0.105, 0x3d8fd1, { d: 3 }); for (const [a, v] of [[2.6, 0.3], [3.3, -0.2], [4.3, 0.25], [5.2, -0.3], [1.2, 0.1]]) ico(x + Math.cos(a) * 0.084, 1.365 + v * 0.2, z + Math.sin(a) * 0.084, 0.034, 0.042, 0.034, 0x56b36a, { d: 1 }); }
  for (let i = 0; i < 5; i++) { const x = -15.4 + i * 0.24, z = -6.33, t = 0.08 + (i * 3 % 5) * 0.03; cyl(x, 1.2, z, 0.05, 0.09, [0xe2574c, 0xf2b33d, 0x3d8fd1, 0x56b36a, 0x9b6cc9][i], { seg: 14, top: 0.062 }); cyl(x, 1.285, z, 0.054, 0.008, 0x4a3526, { seg: 12 }); rod([x, 1.29, z], [x + 0.012, 1.29 + t, z], 0.004, 0x4f9a4c); for (const s of [-1, 1]) ico(x + 0.012 + s * 0.028, 1.29 + t, z, 0.03, 0.01, 0.018, 0x6fb45f, { d: 1, rot: [0, 0, s * 0.45] }); }
  for (let i = 0; i < 2; i++) pot(-12.3 + i * 0.3, 1.2, -6.33, 0.14, [0xd9574a, 0x3d8fd1][i], S, 0.2);
  // the wonder table, under the windows: what came in from outside in somebody's pocket
  { const x = -21.42, z = -13.9, h = 0.52; table(x, z, 0.62, 1.9, { h, color: C.woodL });
    box(x, h, z - 0.52, 0.42, 0.012, 0.62, 0x2f6f8f); for (const s of [-1, 1]) { box(x + s * 0.215, h, z - 0.52, 0.014, 0.04, 0.62, C.wood); box(x, h, z - 0.52 + s * 0.317, 0.444, 0.04, 0.014, C.wood); }
    for (let k = 0; k < 9; k++) { const a = x - 0.13 + (k % 3) * 0.13, c = z - 0.72 + Math.floor(k / 3) * 0.2, u = k % 4; if (u === 0) { for (let q = 0; q < 4; q++) cyl(a, h + 0.014 + q * 0.018, c, 0.036 - q * 0.007, 0.024, q % 2 ? 0x8a5a34 : 0x6b4226, { seg: 8, top: 0.02 - q * 0.004, facet: 1 }); } else if (u === 1) ico(a, h + 0.03, c, 0.042, 0.022, 0.032, 0x8e939c, { d: 2 }); else if (u === 2) ico(a, h + 0.028, c, 0.034, 0.022, 0.044, 0xf3cdb8, { facet: 1, d: 1 }); else { cyl(a, h + 0.012, c, 0.02, 0.022, 0x9a6a3c, { seg: 10, top: 0.024 }); cyl(a, h + 0.034, c, 0.027, 0.014, 0x5e3e22, { seg: 10, top: 0.008 }); } }
    cyl(x, h, z + 0.12, 0.09, 0.2, 0xbfe0ee, { seg: 18, b: GL }); cyl(x, h + 0.004, z + 0.12, 0.08, 0.05, 0x5a4128, { seg: 16 }); foliage(x, h + 0.1, z + 0.12, 0.055, 0.05, 0.055, 0x5fa04f, 0.035, 40); cyl(x, h + 0.2, z + 0.12, 0.094, 0.014, C.wood, { seg: 18 });
    ico(x, h + 0.075, z + 0.58, 0.13, 0.07, 0.13, 0xa8804e, { facet: 1, d: 1 }); ico(x, h + 0.115, z + 0.58, 0.1, 0.045, 0.1, 0x7a5a34, { facet: 1, d: 1 }); for (let k = 0; k < 3; k++) ico(x + Math.cos(k * 2.1) * 0.036, h + 0.165, z + 0.58 + Math.sin(k * 2.1) * 0.036, 0.024, 0.032, 0.024, 0xa9d5dc, { d: 2 });
    plaque('PLEASE TOUCH', x + 0.29, h - 0.07, z, 0.5, 0.1, HP, { w: 560, h: 112 }); }
  // hooks, coats and boots along the east wall, and over them the tree of hands
  { const x = -10.32, n = 10, w = 0.62, z0 = -14.9, len = n * w, zc = z0 + len / 2, coats = [0xe2574c, 0x25406e, 0xf2b33d, 0x2f8f6f, 0x9b6cc9, 0x3d8fd1, 0xd9782f, 0xc2557a, 0x56b36a, 0x8c2f39];
    box(-10.18, 0.36, zc, 0.03, 0.86, len, 0xe3c493); box(x, 1.22, zc, 0.36, 0.03, len + 0.04, C.woodL); box(x, 0.33, zc, 0.38, 0.035, len + 0.04, C.woodL); box(x, 0, zc, 0.36, 0.03, len, C.woodL);
    for (let i = 0; i <= n; i++) { box(x, 0.03, z0 + i * w, 0.36, 0.3, 0.022, C.woodL); box(x + 0.03, 0.365, z0 + i * w, 0.28, 0.855, 0.022, C.woodL); }
    tq(texHooks(), -10.202, 1.13, zc, len, 0.186, -HP);
    for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * w, c = coats[i], L = at(-10.29, z, -HP); rod([-10.19, 1.0, z], [-10.27, 1.015, z], 0.009, C.brass); 
      if (i !== 3 && i !== 7) { cutout([[-0.055, 0.6], [-0.13, 0.56], [-0.2, 0.3], [-0.145, 0.28], [-0.12, 0.38], [-0.15, 0.02], [0.15, 0.02], [0.12, 0.38], [0.145, 0.28], [0.2, 0.3], [0.13, 0.56], [0.055, 0.6]], L, 0.4, 0, 0.07, c); const p = L(0, 0.037); box(p[0], 0.43, p[1], 0.012, 0.52, 0.005, 0xf6efdf, -HP); for (const v of [0.55, 0.67, 0.79]) { const q = L(0.03, 0.037); ico(q[0], v, q[1], 0.012, 0.012, 0.006, 0x3a2a20, { d: 1, rot: [0, -HP, 0] }); } }
      else pad(-10.31, 0.42, z, 0.28, 0.36, 0.14, c, HP);
      if (i % 3 !== 1) for (const s of [-1, 1]) { const bc = coats[(i + 4) % n]; box(-10.33, 0.03, z + s * 0.075, 0.18, 0.05, 0.085, bc); cyl(-10.29, 0.05, z + s * 0.075, 0.042, 0.13, bc, { seg: 12 }); } else pad(-10.32, 0.032, z, 0.3, 0.14, 0.24, c, HP); }
    for (const [i, c] of [[0.9, 0x3d8fd1], [3.4, 0xe2574c], [6.6, 0xf2b33d], [8.7, 0x56b36a]]) { const z = z0 + i * w; box(x, 1.25, z, 0.26, 0.15, 0.36, c); box(x - 0.133, 1.31, z, 0.006, 0.05, 0.13, 0xfbf6e6); }
    framed(texHandTree(), -10.15, 2.22, zc, 2.7, 1.5, -HP, { frame: C.wood }); }
  // the play kitchen, laid for Shabbat
  { const z = -19.6, teal = 0x4aa79c, y = 0.56; for (const [x, w] of [[-16.95, 0.7], [-16.2, 0.7], [-15.45, 0.7]]) { box(x, 0.04, z, w, 0.5, 0.4, 0xf3ead6); box(x, 0, z - 0.02, w - 0.04, 0.04, 0.34, 0x6b5137); }
    box(-16.2, 0.54, z, 2.28, 0.035, 0.44, C.woodL); box(-16.2, 0.575, z - 0.205, 2.24, 0.415, 0.03, 0xf3ead6); box(-16.2, 0.995, z - 0.13, 2.28, 0.028, 0.18, C.woodL); for (const s of [-1, 1]) box(-16.2 + s * 1.125, 0.575, z - 0.13, 0.03, 0.42, 0.18, C.woodL);
    box(-16.95, 0.1, z + 0.2, 0.56, 0.36, 0.02, 0x3a4048); box(-16.95, 0.16, z + 0.212, 0.4, 0.2, 0.006, 0xf2a53d); rod([-17.16, 0.43, z + 0.235], [-16.74, 0.43, z + 0.235], 0.01, 0xb9c0c8); for (const s of [-1, 1]) for (const c of [-1, 1]) cyl(-16.95 + s * 0.16, 0.575, z + 0.03 + c * 0.085, 0.066, 0.008, 0x2a2d33, { seg: 18 }); for (let k = 0; k < 4; k++) ico(-17.1 + k * 0.1, 0.505, z + 0.205, 0.02, 0.02, 0.014, 0xe2574c, { d: 1 });
    for (const x of [-16.2, -15.45]) for (const s of [-1, 1]) { box(x + s * 0.165, 0.08, z + 0.2, 0.31, 0.42, 0.02, teal); ico(x + s * 0.045, 0.32, z + 0.218, 0.014, 0.014, 0.014, C.brass, { d: 1 }); }
    cyl(-17.11, 0.583, z - 0.055, 0.075, 0.08, 0xe2574c, { seg: 18 }); cyl(-17.11, 0.663, z - 0.055, 0.079, 0.012, 0xb23e38, { seg: 18 }); ico(-17.11, 0.688, z - 0.055, 0.014, 0.014, 0.014, 0xfbf6e6, { d: 1 });
    box(-15.75, 0.5755, z + 0.02, 0.98, 0.006, 0.34, 0xfbf8f0); box(-15.75, 0.582, z + 0.16, 0.98, 0.003, 0.025, 0x3d6fc0);
    for (const s of [-1, 1]) { const x = -16.02 + s * 0.055; cyl(x, 0.582, z - 0.03, 0.03, 0.012, C.brass, { seg: 14 }); cyl(x, 0.594, z - 0.03, 0.009, 0.07, C.brass, { seg: 8 }); cyl(x, 0.664, z - 0.03, 0.018, 0.012, C.brass, { seg: 12 }); cyl(x, 0.676, z - 0.03, 0.0095, 0.09, 0xfffaf0, { seg: 10 }); ico(x, 0.785, z - 0.03, 0.009, 0.019, 0.009, 0xf2a53d, { d: 1 }); }
    cyl(-15.82, 0.582, z + 0.05, 0.026, 0.008, 0xc3c8d0, { seg: 14 }); cyl(-15.82, 0.59, z + 0.05, 0.007, 0.04, 0xc3c8d0, { seg: 8 }); cyl(-15.82, 0.63, z + 0.05, 0.018, 0.055, 0xc3c8d0, { seg: 14, top: 0.032 });
    for (const c of [-0.055, 0.055]) for (let k = 0; k < 5; k++) ico(-15.63 + k * 0.045, 0.608, z + 0.03 + c + (k % 2 ? 0.008 : -0.008), 0.034, 0.028 - Math.abs(k - 2) * 0.004, 0.036 - Math.abs(k - 2) * 0.006, k % 2 ? 0xc98a43 : 0xb5762f, { d: 2, rot: [0, k % 2 ? 0.6 : -0.6, 0] });
    for (let k = 0; k < 5; k++) { const x = -17.05 + k * 0.42, c = BRIGHT[(k * 3) % 8]; if (k % 2) for (let q = 0; q < 3; q++) cyl(x, 1.023 + q * 0.012, z - 0.13, 0.07, 0.01, q % 2 ? 0xfbf6e6 : c, { seg: 18, top: 0.08 }); else { cyl(x, 1.023, z - 0.13, 0.04, 0.08, c, { seg: 14 }); cyl(x + 0.11, 1.023, z - 0.13, 0.035, 0.07, 0xfbf6e6, { seg: 14 }); } }
    framed(texToday(), -16.2, 1.95, -19.85, 1.87, 1.2, 0, { frame: C.wood }); }
  plant(-10.9, -19.3, 1.2);
  pendant(-19.4, -17.1, { y: 2.6, color: 0xe2574c }); pendant(-20.0, -11.3, { y: 2.6, color: 0xf2b33d });
  closedDoor('x', -20, -12.3, 1, { sign: 'BATHROOM', sw: 1.15, sh: 0.32, tex: { w: 576, h: 160 } });   // closed: the block behind it is not built inside
}

function eastClass() {
  const col = 0xb9cdb0;
  dado('x', -20, 10, 22, 1, col); dado('z', 10, -20, -17.3, 1, col); dado('z', 10, -15.7, -6, 1, col);
  dado('z', 22, -20, PDOOR - 0.85, -1, col, 0.8); dado('z', 22, PDOOR + 0.85, -6, -1, col, 0.8);   // either side of the door to the playground
  // the board (0.525 to 2.875) and the frieze above it (2.91 to 3.56) hang in the same plane, so they must not overlap:
  // two surfaces sharing a plane tear into each other on a real graphics card (test/coplanar.js looks for that)
  tq(texDraftWall(), 16, 1.7, -6.166, 9.4, 2.35, PI);
  tq(texAlefBet(), 16, 3.235, -6.166, 10.4, 0.65, PI);
  let nt = 0; const TP = [texTablePages(0), texTablePages(1)];
  for (const [cx, cz] of [[14.7, -11.0], [19.0, -11.0], [14.7, -15.2], [19.0, -15.2]]) {
    table(cx, cz - 0.31, 1.25, 0.6, { h: 0.62, color: C.woodL }); table(cx, cz + 0.31, 1.25, 0.6, { h: 0.62, color: C.woodL });
    for (const s of [-1, 1]) {
      chair(cx + s * 0.3, cz - 0.9, 0, { s: 0.8, color: C.wood }); chair(cx + s * 0.3, cz + 0.9, PI, { s: 0.8, color: C.wood });
      for (let k = 0; k < 2; k++) rr(-0.15, 0.15);   // (two draws the old blank sheets made)
    }
    // what the writers have in front of them: their pages, a pencil each, a caddy to share, their notebooks
    tq(TP[nt % 2], cx, 0.6245, cz, 1.25, 1.2, 0, { rx: -HP, alpha: true });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = cx + sx * 0.3 - sz * 0.155, z = cz + sz * 0.33, a = (sx + sz * nt) * 0.2, L = at(x, z, a), p = L(0, -0.07), q = L(0, 0.05), t = L(0, 0.075), c = [0xe0a52a, 0xc7463a, 0x3d8fd1, 0x56b36a][(nt + sx + sz + 4) % 4], f = sz < 0 ? 1 : 0; rod([p[0], 0.631, p[1]], [q[0], 0.631, q[1]], 0.006, c); rod(f ? [q[0], 0.631, q[1]] : [p[0], 0.631, p[1]], f ? [t[0], 0.631, t[1]] : L(0, -0.085).reduce((o, v, i) => { o[i * 2] = v; return o; }, [0, 0.631, 0]), 0.0045, 0xe4cda0); }
    { const x = cx - 0.02, z = nt ? cz : cz - 0.02, bx = nt ? x : cx + 0.5; for (const s of [-1, 1]) { box(bx, 0.62, z + s * 0.055, 0.2, 0.075, 0.01, C.woodL); box(bx + s * 0.105, 0.62, z, 0.01, 0.075, 0.12, C.woodL); } box(bx, 0.62, z, 0.2, 0.012, 0.1, C.wood);
      for (let k = 0; k < 9; k++) { const a = [bx - 0.08 + k * 0.02, 0.632, z + (k % 3 - 1) * 0.03], b = [a[0] + (k * 7 % 5 - 2) * 0.006, 0.745 + (k * 5 % 4) * 0.012, a[2] + (k * 3 % 5 - 2) * 0.006]; rod(a, b, 0.005, BRIGHT[(k + nt) % 8]); cyl(b[0], b[1], b[2], 0.005, 0.014, 0xe4cda0, { seg: 5, top: 0.001, facet: 1 }); } }
    for (let k = 0; k < 3; k++) { const a = 0.2 + k * 0.16, x = cx - 0.5, c = [[0x23262d, 0x25406e, 0x8c2f39], [0x2f6f6a, 0x23262d, 0xd99a2b]][nt % 2][k]; box(x, 0.622 + k * 0.016, cz, 0.15, 0.015, 0.2, c, a); if (k === 2) box(x, 0.67, cz, 0.08, 0.005, 0.05, 0xfbf6e6, a); }
    nt++;
  }
  // alef, bet and gimel rolled in clay on the nearest table, the right way up for the stop
  { const Q = at(14.7, -11.0, PI), A = [[[[-0.05, 0.07], [0.05, -0.07]], [[0.045, 0.07], [0.035, 0.02], [0.012, -0.012]], [[-0.045, -0.07], [-0.04, -0.02], [-0.012, 0.014]]], [[[-0.045, 0.065], [0.03, 0.065], [0.036, 0.05], [0.036, -0.065]], [[-0.055, -0.068], [0.055, -0.068]]], [[[-0.02, 0.068], [0.014, 0.068], [0.018, 0.02], [0.03, -0.07]], [[0.022, -0.02], [-0.03, -0.068]]]];
    A.forEach((G2, i) => G2.forEach(P => tube(P.map(([a, b]) => { const p = Q(0.2 - i * 0.2 + a, -b); return [p[0], 0.636, p[1]]; }), 0.012, [0xc7673f, 0x3d8fd1, 0xd99a2b][i]))); }
  // the board's frame, and under it a long bench with cubbies for the writers' folders
  for (const s of [-1, 1]) box(16 + s * 4.72, 0.495, -6.175, 0.04, 2.41, 0.05, C.wood); box(16, 0.49, -6.175, 9.4, 0.035, 0.05, C.wood); box(16, 2.876, -6.175, 9.4, 0.03, 0.05, C.wood);
  { const x0 = 12.7, n = 6, w = 1.02, z = -6.37; for (let i = 0; i <= n; i++) box(x0 + i * w, 0, z, 0.03, 0.38, 0.4, C.woodL); box(x0 + n * w / 2, 0.38, z, n * w + 0.08, 0.035, 0.44, C.wood); box(x0 + n * w / 2, 0.03, z, n * w - 0.03, 0.025, 0.39, C.woodL); box(x0 + n * w / 2, 0, z + 0.18, n * w, 0.38, 0.015, 0xc9a877);
    for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w; if (i % 2) { for (const s of [-1, 1]) { box(x + s * 0.235, 0.056, z - 0.02, 0.4, 0.22, 0.3, [0x2f6f6a, 0xd99a2b, 0x25406e][(i >> 1) % 3]); box(x + s * 0.235, 0.14, z - 0.1735, 0.12, 0.05, 0.006, 0xfbf6e6); } } else { for (let k = 0; k < 13; k++) box(x - 0.42 + k * 0.068, 0.056, z - 0.03, 0.028, 0.24 + (k * 7 % 4) * 0.012, 0.28, BRIGHT[(k * 3 + i) % 8], [0, 0, k === 12 ? 0.18 : 0]); } }
    for (const [i, c] of [[0.8, 0xb23e38], [2.6, 0x2f6f6a], [4.9, 0xd99a2b]]) pad(x0 + i * w, 0.413, z, 0.62, 0.07, 0.36, c); }
  // the writing desk
  table(20.3, -7.9, 1.4, 0.7, { ry: -0.5, color: C.woodD }); typewriter(20.3, 0.74, -7.9, PI - 0.5); chair(19.9, -8.6, -0.5, { color: C.woodD });
  { const D = at(20.3, -7.9, PI - 0.5), ry = PI - 0.5, B = (lx, y, lz, w, h, d, c, r) => { const p = D(lx, lz); box(p[0], y, p[1], w, h, d, c, ry + (r || 0)); };
    B(0, 0.6, 0.3, 1.2, 0.09, 0.03, 0x5f4230); B(0, 0.635, 0.322, 0.09, 0.016, 0.02, C.brass);
    for (let k = 0; k < 14; k++) B(-0.42 + (k * 5 % 4 - 1.5) * 0.004, 0.74 + k * 0.005, 0.02, 0.21, 0.005, 0.28, k % 5 ? C.paper : 0xece5d3, 0.1 + (k * 3 % 5 - 2) * 0.03);
    let p = D(0.42, -0.12); cyl(p[0], 0.74, p[1], 0.045, 0.1, C.shutter, { seg: 14, facet: 1 }); for (let k = 0; k < 5; k++) rod([p[0], 0.75, p[1]], [p[0] + Math.cos(k * 1.3) * 0.035, 0.9, p[1] + Math.sin(k * 1.3) * 0.035], 0.005, BRIGHT[k]);
    p = D(-0.5, -0.2); const q = D(-0.42, -0.02), m = D(-0.56, -0.24); cyl(p[0], 0.74, p[1], 0.07, 0.02, C.brass); tube([[p[0], 0.76, p[1]], [m[0], 1.02, m[1]], [q[0], 1.16, q[1]]], 0.008, C.brass); cyl(q[0], 1.07, q[1], 0.095, 0.1, C.green, { top: 0.03, seg: 18 }); ico(q[0], 1.085, q[1], 0.035, 0.03, 0.035, 0xfff2c9, { b: G });
    p = D(0.95, 0.12); cyl(p[0], 0, p[1], 0.12, 0.28, 0xb98a55, { top: 0.15, seg: 16, facet: 1 }); for (let k = 0; k < 7; k++) ico(p[0] + Math.cos(k * 2.4) * 0.07, 0.29 + (k % 3) * 0.025, p[1] + Math.sin(k * 2.4) * 0.07, 0.05, 0.045, 0.05, C.paper, { facet: 1, d: 1, rot: [k, k * 2, 0] }); p = D(1.18, 0.42); ico(p[0], 0.045, p[1], 0.05, 0.045, 0.05, C.paper, { facet: 1, d: 1 }); }   // the basket of false starts
  { const x = 11.5, z = -8.0, ry = faceTo(x, z, 14, -15), L = at(x, z, ry); easel(x, z, ry, texChalk('One true sentence.', 384, 256), { w: 0.95, ch: 0.64, yb: 0.8 });
    for (let k = 0; k < 4; k++) { const p = L(-0.3 + k * 0.09, 0.105), q = L(-0.24 + k * 0.09, 0.11); rod([p[0], 0.806, p[1]], [q[0], 0.806, q[1]], 0.006, [0xffffff, 0xf2b8c6, 0xf7e27a, 0xffffff][k]); } const p = L(0.25, 0.108); box(p[0], 0.8, p[1], 0.11, 0.035, 0.04, 0x5a5148, ry); }
  // the west wall: what the class has noticed, and the chair where a finished piece is read aloud
  framed(texNoticed(), 10.15, 1.98, -11.0, 4.52, 1.35, HP, { frame: C.wood });
  { const cx = 10.98, cz = -11.3, red = 0xb23e38; cyl(11.55, 0.002, cz, 1.35, 0.01, 0x25406e, { seg: 28 }); cyl(11.55, 0.006, cz, 1.2, 0.012, 0xd99a2b, { seg: 28 }); cyl(11.55, 0.01, cz, 1.12, 0.014, 0x2f6f8f, { seg: 28 });
    for (const s of [-1, 1]) { box(cx - 0.24, 0.024, cz + s * 0.29, 0.06, 1.2, 0.06, C.wood); box(cx + 0.24, 0.024, cz + s * 0.29, 0.06, 0.66, 0.06, C.wood); box(cx + 0.01, 0.684, cz + s * 0.29, 0.6, 0.035, 0.085, C.wood); ico(cx - 0.24, 1.262, cz + s * 0.29, 0.042, 0.042, 0.042, C.brass); }
    box(cx, 0.38, cz, 0.5, 0.05, 0.52, C.wood); pad(cx + 0.02, 0.43, cz, 0.48, 0.09, 0.5, red); box(cx - 0.24, 0.62, cz, 0.03, 0.52, 0.52, 0x25406e); box(cx - 0.24, 1.14, cz, 0.045, 0.06, 0.52, C.wood);
    plaque('AUTHOR’S CHAIR', cx - 0.222, 0.98, cz, 0.44, 0.12, HP, { w: 528, h: 144 });
    for (const [x, z, c] of [[12.35, -10.75, 0xe2574c], [12.5, -11.5, 0x56b36a], [11.95, -12.15, 0xf2b33d], [11.9, -10.4, 0x9b6cc9]]) cushion(x, z, c); }
  shelf(16, -19.67, 5.0, 1.2, 0, { rows: 3, pal: BOOKS.concat(BRIGHT) });
  // over the shelf: the books written, bound and published in this room, on two ledges
  for (let n = 0; n < 2; n++) { const y = 2.12 - n * 0.5, z = -19.76; box(16, y - 0.03, z, 4.9, 0.03, 0.14, C.wood); box(16, y, z + 0.063, 4.9, 0.028, 0.014, C.wood); for (let i = 0; i < 6; i++) box(13.6 + (i + 0.5) * 0.8, y, z - 0.012, 0.25, 0.348, 0.024, 0xe9dfc6); const m = tq(texPublished(n), 16, y + 0.175, z + 0.005, 4.8, 0.35, 0), P = [], U = [], N = [];
    for (let i = 0; i < 6; i++) { const u0 = (i * 240 + 82) / 1440, u1 = (i * 240 + 158) / 1440; for (const [u, v] of [[u0, 0], [u1, 0], [u1, 1], [u0, 0], [u1, 1], [u0, 1]]) { P.push((u - 0.5) * 4.8, (v - 0.5) * 0.348, 0); U.push(u, v); N.push(0, 0, 1); } }   // only the covers: a clear sheet between them would show against the wall
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); m.geometry = g; }
  plaque('PUBLISHED IN THIS ROOM', 16, 2.8, -19.85, 2.5, 0.34, 0, { w: 1024, h: 140 });
  ['DRAFT', 'REVISE', 'PUBLISH'].forEach((t, i) => { const x = 14.1 + i * 0.5, c = [0xd99a2b, 0xb23e38, 0x1c7a4f][i]; box(x, 1.2, -19.68, 0.36, 0.014, 0.27, c); for (const s of [-1, 1]) box(x + s * 0.173, 1.214, -19.68, 0.014, 0.08, 0.27, c); box(x, 1.214, -19.808, 0.332, 0.08, 0.014, c); box(x, 1.214, -19.552, 0.332, 0.05, 0.014, c); for (let k = 0; k < 6 - i; k++) box(x, 1.216 + k * 0.006, -19.68, 0.22, 0.005, 0.22, k % 2 ? 0xece5d3 : C.paper, (k * 3 % 5 - 2) * 0.03); });
  for (let i = 0; i < 3; i++) pot(17.0 + i * 0.3, 1.2, -19.68, 0.14, [0x3d8fd1, 0xd9574a, 0x56b36a][i], S, 0.2);
  // a rail along the top of the green, and the rose between the windows
  box(10.18, 1.15, -18.65, 0.06, 0.035, 2.7, C.woodL); box(10.18, 1.15, -10.85, 0.06, 0.035, 9.7, C.woodL); box(11.02, 1.15, -19.82, 1.62, 0.035, 0.06, C.woodL); box(17.4, 1.15, -19.82, 9.1, 0.035, 0.06, C.woodL);
  box(21.82, 0.8, (-20 + PDOOR - 0.85) / 2, 0.06, 0.035, 1.85, C.woodL); box(21.82, 0.8, (PDOOR + 0.85 - 6) / 2, 0.06, 0.035, 10.45, C.woodL);
  framed(texRoseRing(), 21.85, 1.95, -10.85, 0.94, 1.2, -HP, { frame: C.wood });
  pendant(20.4, -14.2, { y: 2.6, color: C.green }); pendant(11.6, -11.3, { y: 2.6, color: C.blue });   // the first one hangs a beam south of the playground door, clear of the sign over it
  plant(21.2, -19.2, 1.2);
  closedDoor('x', -20, 12.3, 1, { sign: 'BATHROOM', sw: 1.15, sh: 0.32, tex: { w: 576, h: 160 }, hinge: -1 });
  gardenDoor();
}

function courtyard() {
  for (const s of [-1, 1]) {
    for (const z of COLS) {
      box(s * 7, 0, z, 0.42, 3.1, 0.42, C.stone); box(s * 7, 0, z, 0.56, 0.2, 0.56, C.base); box(s * 7, 2.96, z, 0.56, 0.14, 0.56, C.base);
      box(s * 8.5, 3.12, z, 3.0, 0.22, 0.2, C.beam);
    }
    box(s * 7, 3.1, -32, 0.3, 0.26, 18.8, C.beam);
    // six orange trees, each with a brass plate on its planter, on the face that looks towards the hall
    [-29, -35, -41].forEach((z, i) => { orangeTree(s * 5.5, z); honorPlate(HONORS.trees[(s < 0 ? 0 : 3) + i], s * 5.5, 0.3, z + 0.31, 0.44, 0); });
  }
  // the pond
  const rw = 0.36, rh = 0.42;
  box(0, 0, -24 + rw / 2, 6 + 2 * rw, rh, rw, C.stone); box(0, 0, -41 - rw / 2, 6 + 2 * rw, rh, rw, C.stone);
  box(-3 - rw / 2, 0, -32.5, rw, rh - 0.01, 17, C.stone); box(3 + rw / 2, 0, -32.5, rw, rh - 0.01, 17, C.stone);
  for (const [x, z] of [[-2.4, -25.2], [-2.1, -26.0], [2.5, -29.5], [2.2, -30.3], [-2.5, -36.4], [2.4, -38.8], [2.0, -39.4]]) { lily(x, z, rr(0.16, 0.24), rr(0, 3), R() < 0.5); }
  // the green light, across the water
  lampPost(0, -41.8, { h: 2.4, glass: 0x58f0a6, big: true });
  DYN.halos.push({ p: [0, 2.63, -41.8], size: 4.4, kind: 'green', k: 1, main: true });
  for (const [x, z, a] of [[6.3, -31.5, -HP], [6.35, -32.6, -HP + 0.3], [8.7, -21.9, -2.6], [8.0, -21.1, -2.9], [-8.7, -21.9, 2.6]]) chair(x, z, a, { color: C.green });
  // string lights over the water
  for (const z of [-25.5, -28.5, -31.5, -34.5, -37.5]) {
    let px = -7, py = 3.4;
    for (let i = 1; i <= 16; i++) {
      const u = i / 16, x = -7 + 14 * u, y = 3.4 - 0.5 * (1 - (2 * u - 1) * (2 * u - 1));
      const len = Math.hypot(x - px, y - py);
      box((x + px) / 2, (y + py) / 2, z, len, 0.012, 0.012, C.ink, [0, 0, Math.atan2(y - py, x - px)]);
      if (i < 16) { box(x, y - 0.03, z, 0.026, 0.035, 0.026, C.ink); ico(x, y - 0.075, z, 0.05, 0.062, 0.05, i % 3 ? 0xffe9a8 : 0xffd27a, { b: G }); }
      px = x; py = y;
    }
  }
  // documentation wall (west): what lies beneath the surface
  const wx = -9.85;
  [['PHOTOGRAPHS', -22.2], ['TRANSCRIBED CONVERSATIONS', -24.3], ['TEACHER OBSERVATIONS', -26.4]].forEach((d, i) => framed(texDoc(i, d[0]), wx, 1.98, d[1], 1.78, 1.22, HP, { frame: C.white, t: 0.03 }));
  shelf(-9.67, -24.3, 6.0, 0.95, HP, { rows: 2, pal: BRIGHT });
  framed(TX.iceberg, wx, 1.68, -29.7, 2.32, 2.9, HP, { frame: C.white, t: 0.04 });
  // middot wall (east)
  framed(texMiddot(), 9.85, 2.0, -26.6, 4.6, 2.3, -HP, { frame: C.wood, t: 0.05 });
  bench(9.38, -26.6, -HP, C.woodL); plant(9.3, -23.3, 1.3); plant(9.3, -29.9, 1.3);
  // welcome table
  table(-9.35, -33.4, 1.5, 0.7, { ry: HP, color: C.wood });
  box(-9.35, 0.741, -33.4, 0.74, 0.008, 1.54, 0xf7f3ea); box(-8.977, 0.55, -33.4, 0.008, 0.199, 1.54, 0xf7f3ea); box(-8.971, 0.575, -33.4, 0.005, 0.025, 1.54, 0x2f6fa8); box(-8.971, 0.61, -33.4, 0.005, 0.012, 1.54, 0x2f6fa8);
  for (let i = 0; i < 4; i++) tq(TX.card, -9.2, 0.753 + i * 0.002, -33.34 + i * 0.07, 0.24, 0.155, HP + 0.3 - i * 0.2, { rx: -HP });
  box(-9.42, 0.749, -33.98, 0.2, 0.1, 0.13, C.woodL); for (let i = 0; i < 5; i++) box(-9.48 + i * 0.03, 0.76, -33.98, 0.01, 0.12, 0.11, i === 2 ? 0x7dcf9f : C.paper);
  vaseWithRose(-9.52, 0.749, -32.78); cyl(-9.38, 0.749, -33.62, 0.09, 0.07, 0x2f6fa8, { seg: 22, top: 0.15 }); for (const [a, q, y] of [[0, 0.075, 0.83], [2.1, 0.075, 0.83], [4.2, 0.075, 0.83], [1, 0, 0.9]]) ico(-9.38 + Math.cos(a) * q, y, -33.62 + Math.sin(a) * q, 0.052, 0.05, 0.052, 0xf08a2c, { d: 2 });
  box(-9.14, 0.749, -33.98, 0.22, 0.02, 0.3, 0x8c2f39); box(-9.14, 0.769, -33.98, 0.2, 0.012, 0.28, C.paper); rod([-9.1, 0.79, -34.06], [-9.2, 0.79, -33.93], 0.006, 0x17357f);
  plaque('WELCOME', wx, 1.78, -33.4, 1.3, 0.4, HP, { w: 640, h: 200 });
  plaque('FACULTY SALON', wx, 2.8, -38, 1.5, 0.36, HP, { w: 720, h: 160 });
  plaque('CHAVRUTA', 9.85, 2.84, -38, 1.3, 0.56, -HP, { he: 'חַבְרוּתָא', w: 600, h: 256 });
  plaque('THE SALON', 0, 3.3, -43.85, 2.0, 0.42, 0, { w: 720, h: 150 });
  // brass plates beside the doorways, at eye level: the chavruta room, the faculty salon, and a larger one for the Salon
  honorPlate(HONORS.rooms[2], 9.85, 1.5, -39.3, 0.5, -HP); honorPlate(HONORS.rooms[3], wx, 1.5, -39.3, 0.5, HP);
  honorPlate(HONORS.hall, 4.24, 1.5, -43.85, 0.6, 0);
  // the gala: tables, cloths, candles (set out at dusk)
  for (const [x, z] of [[-6.2, -21.7], [-3.0, -21.5], [3.0, -21.5], [6.2, -21.7], [6.1, -26.0], [6.1, -38.2], [-6.1, -26.0], [-6.1, -32.0]]) {
    cyl(x, 0.22, z, 0.52, 0.52, 0xf7f3ea, { seg: 14, top: 0.46, b: GA }); cyl(x, 0.74, z, 0.46, 0.02, 0xffffff, { seg: 14, b: GA }); cyl(x, 0, z, 0.05, 0.3, C.ink, { seg: 6, b: GA });
    candle(x, 0.76, z, GA);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + x; cyl(x + Math.cos(a) * 0.27, 0.76, z + Math.sin(a) * 0.27, 0.085, 0.01, 0xe9e2d0, { seg: 10, b: GA }); }
    DYN.halos.push({ p: [x, 1.16, z], size: 1.5, kind: 'warm', gala: true });
  }
}

function chavruta() {
  const col = 0x9fb0cf;
  dado('x', -44, 10, 22, 1, col); dado('z', 22, -44, -32, -1, col, 0.8); dado('z', 10, -44, -38.75, 1, col); dado('z', 10, -37.25, -32, 1, col);
  for (const [x, z] of [[14.2, -36.3], [17.9, -36.3], [14.2, -40.0], [17.9, -40.0]]) {
    table(x, z, 1.3, 0.74, { color: C.wood });
    chair(x, z - 0.74, 0, { color: C.woodD }); chair(x, z + 0.74, PI, { color: C.woodD });   // what is on the tables: chavrutaTrim()
  }
  shelf(16.0, -32.33, 4.6, 2.5, PI, { uniform: true, pal: TOMES, rows: 6 });
  plaque('CHAVRUTA', 16, 3.06, -32.15, 2.0, 0.66, PI, { he: 'חַבְרוּתָא', w: 720, h: 256 });
  roundTable(20.2, -33.1, 0.36, { color: C.woodD, h: 0.7 });
  cyl(20.2, 0.7, -33.1, 0.1, 0.05, 0xdcd0ba, { seg: 12, top: 0.17 });
  pomegranate(20.14, 0.73, -33.14); pomegranate(20.28, 0.73, -33.08); pomegranate(20.2, 0.8, -33.1, 0.9);
  plant(11.0, -32.9, 1.2);
  pendant(14.2, -38, { y: 2.4, color: C.blue }); pendant(17.9, -38, { y: 2.4, color: C.blue });
}

function salon() {
  // the color of the hour, low round the walls
  { const col = 0xb7a3c9, rail = (ax, c, a, b2, sd) => { dado(ax, c, a, b2, sd, col, 0.8); alongWall(ax, c)((a + b2) / 2, 0.8, b2 - a, 0.035, sd * (T / 2 + 0.021), 0.042, C.woodL); };
    rail('x', -58, -9.8, 9.8, 1); rail('z', -10, -57.85, -44.15, 1); rail('z', 10, -57.85, -44.15, -1); rail('x', -44, -9.8, -3.75, -1); rail('x', -44, 3.75, 9.8, -1); }
  // the Shabbat table
  box(0, 0, -56.4, 2.5, 0.76, 0.95, 0xf7f3ea); box(0, 0.76, -56.4, 2.6, 0.015, 1.05, 0xffffff);
  tq(texCloth(), 0, 0.38, -55.918, 2.5, 0.75, 0);
  candle(-0.24, 0.775, -56.55); candle(0.24, 0.775, -56.55); cyl(0, 0.775, -56.55, 0.36, 0.006, 0xb9c0c8, { seg: 28 });
  { const x = 0.02, z = -56.16, c = 0xd7dbe0; cyl(x, 0.775, z, 0.085, 0.008, c, { seg: 22, top: 0.095 }); cyl(x, 0.783, z, 0.04, 0.012, c, { seg: 18, top: 0.014 }); cyl(x, 0.795, z, 0.01, 0.05, c, { seg: 10 }); ico(x, 0.82, z, 0.017, 0.012, 0.017, C.brass, { d: 1 }); cyl(x, 0.84, z, 0.026, 0.095, c, { seg: 18, top: 0.048 }); cyl(x, 0.931, z, 0.043, 0.009, 0x5a1838, { seg: 16 }); }
  // two loaves under their cover, the ends showing
  box(-0.8, 0.775, -56.35, 0.82, 0.02, 0.44, C.wood); box(-0.8, 0.79, -56.12, 0.82, 0.012, 0.02, C.woodD);
  for (const dz of [-0.095, 0.095]) for (const k of [0, 1, 7, 8]) { const u = (k - 4) / 4; ico(-0.8 + u * 0.31, 0.838 - Math.abs(u) * 0.008, -56.35 + dz + (k % 2 ? 0.012 : -0.012), 0.062, 0.05 - Math.abs(u) * 0.014, 0.075 - Math.abs(u) * 0.025, k % 2 ? 0xc98a43 : 0xb5762f, { d: 2, rot: [0, k % 2 ? 0.6 : -0.6, 0] }); }
  pad(-0.8, 0.798, -56.35, 0.5, 0.115, 0.41, 0xfbf9f2); tq(texChallahCover(), -0.8, 0.9165, -56.35, 0.4, 0.27, 0, { rx: -HP });
  // flowers somebody brought from home, a tzedakah box, a pile of songbooks
  cyl(0.8, 0.775, -56.5, 0.055, 0.2, 0x9fc3d6, { seg: 18, top: 0.07, b: GL }); cyl(0.8, 0.78, -56.5, 0.048, 0.11, 0x7fb4cf, { seg: 14, top: 0.055, b: GL });
  for (let k = 0; k < 9; k++) { const a = k * 2.4, d = 0.035 + (k % 3) * 0.045, x = 0.8 + Math.cos(a) * d * 1.7, z = -56.5 + Math.sin(a) * d * 1.4, y = 1.2 - d * 0.9 + (k % 2) * 0.03, c = [0xf2b33d, 0xe2574c, 0xfbf6ea, 0x9b6cc9, 0xf08fa8][k % 5]; rod([0.8 + Math.cos(a) * 0.02, 0.8, -56.5 + Math.sin(a) * 0.02], [x, y, z], 0.004, 0x2f7d46); for (let q = 0; q < 5; q++) ico(x + Math.cos(q * 1.257) * 0.024, y, z + Math.sin(q * 1.257) * 0.024, 0.021, 0.013, 0.021, c, { d: 1 }); ico(x, y + 0.009, z, 0.013, 0.011, 0.013, 0xf7e27a, { d: 1 }); if (k % 2) ico(x * 0.5 + 0.4, (y + 0.95) / 2, z * 0.5 - 28.25, 0.02, 0.045, 0.008, 0x4f9a4c, { d: 1, rot: [0, a, 0.5] }); }
  box(1.1, 0.775, -56.3, 0.15, 0.17, 0.11, 0x2f5fa8, -0.12); box(1.1, 0.945, -56.3, 0.165, 0.016, 0.125, C.brass, -0.12); box(1.1, 0.9612, -56.3, 0.06, 0.002, 0.012, C.ink, -0.12);
  tq(texLetters([{ t: 'צְדָקָה', he: true, weight: 700 }], { w: 256, h: 128 }), 1.1 - 0.057 * Math.sin(0.12), 0.862, -56.3 + 0.057 * Math.cos(0.12), 0.13, 0.065, -0.12);
  for (let k = 0; k < 5; k++) { box(0.47, 0.775 + k * 0.018, -56.22, 0.14, 0.017, 0.19, [0x25406e, 0x8c2f39][k % 2], (k * 3 % 5 - 2) * 0.05); }
  // over it, the welcome itself; and a string of paper lanterns
  framed(texWelcome(), 0, 2.07, -57.85, 7.4, 2.0, 0, { frame: C.wood, t: 0.05 });
  { const Y = u => 3.42 - 0.22 * (1 - (2 * u - 1) * (2 * u - 1)); tube(Array.from({ length: 15 }, (_, i) => [-4.2 + 8.4 * i / 14, Y(i / 14), -57.6]), 0.006, C.ink, SN); for (let i = 0; i <= 14; i++) { const u = i / 14, x = -4.2 + 8.4 * u, y = Y(u); ico(x, y - 0.1, -57.6, 0.085, 0.075, 0.085, BRIGHT[i % BRIGHT.length], { d: 2, b: SN }); for (const v of [-0.172, -0.034]) cyl(x, y + v, -57.6, 0.032, 0.012, C.ink, { seg: 10, b: SN }); } }
  box(0, 0.002, -55.6, 5.8, 0.014, 3.2, 0x6d2028); tq(texSalonRug(), 0, 0.022, -55.6, 5.78, 3.18, 0, { rx: -HP });
  // the reader's stand, with a true sentence waiting on it
  { const x = 2.45, z = -55.2, ry = 0; box(x, 0.016, z, 0.46, 0.04, 0.4, C.woodD); box(x, 0.056, z, 0.3, 0.03, 0.26, C.wood); cutout([[-0.1, 0], [-0.045, 0.3], [-0.045, 0.7], [-0.13, 0.9], [0.13, 0.9], [0.045, 0.7], [0.045, 0.3], [0.1, 0]], at(x, z, 0), 0.08, 0, 0.09, C.woodD);
    box(x, 1.0, z, 0.56, 0.03, 0.42, C.wood, [-0.35, 0, 0]); box(x, 0.9596, z - 0.198, 0.56, 0.03, 0.02, C.woodD, [-0.35, 0, 0]); }
  { const g = canvasTex(150, 200, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(70,120,190,.35)'; for (let q = 40; q < h; q += 20) g.fillRect(8, q, w - 16, 1); writeLines(g, DRAFTS[4][2], 14, 55, 124, 21); }, { ss: 1.6 }); box(2.45, 1.0265, -55.2097, 0.22, 0.006, 0.29, C.paper, [-0.35, 0, 0]); tq(g, 2.45, 1.0385, -55.2141, 0.215, 0.285, PI, { rx: -HP + 0.35 }); }
  // the hosting class's table and board, and on the other side what there is to eat afterward
  easel(4.35, -56.75, faceTo(4.35, -56.75, 3, -45.4), texHosts(), { w: 0.82, ch: 0.98, yb: 0.62, h: 1.7 });
  { const X = 6.7, z = -57.3; table(X, z, 1.9, 0.6, { color: C.wood }); box(X, 0.74, z, 1.5, 0.006, 0.4, 0x2f6f6a);
    for (let k = 0; k < 4; k++) { const x = X - 0.6 + k * 0.27, c = [0xc7673f, 0xe8dcc4, 0x8fa9b8, 0xd99a2b][k], L = at(x, z, -0.5 + k * 0.35), p = L(0, 0.055), t = L(0, -0.075); cyl(x, 0.746, z, 0.022, 0.05, c, { seg: 10, top: 0.01 }); ico(x, 0.83, z, 0.045, 0.042, 0.07, c, { d: 2, rot: [0, -0.5 + k * 0.35, 0] }); ico(p[0], 0.882, p[1], 0.028, 0.028, 0.028, c, { d: 2 }); const b2 = L(0, 0.092); rod([p[0], 0.88, p[1]], [b2[0], 0.876, b2[1]], 0.007, 0xf2a53d); ico(t[0], 0.845, t[1], 0.02, 0.008, 0.05, c, { d: 1, rot: [0.3, -0.5 + k * 0.35, 0] }); for (const s of [-1, 1]) { const w = L(s * 0.058, -0.01); ico(w[0], 0.86, w[1], 0.05, 0.01, 0.035, c, { d: 1, rot: [0, -0.5 + k * 0.35, s * 0.5] }); } }
    box(X + 0.6, 0.746, z, 0.16, 0.05, 0.16, C.greenD); cyl(X + 0.6, 0.796, z, 0.045, 0.1, 0x43e08a, { seg: 14, b: G }); cyl(X + 0.6, 0.896, z, 0.075, 0.06, C.greenD, { seg: 4, top: 0.01, facet: 1 }); }
  { const X = -6.7, z = -57.3, y = 0.752; table(X, z, 1.9, 0.6, { color: C.wood }); box(X, 0.735, z, 1.98, 0.016, 0.68, 0xfbf8f0); box(X, 0.6, z + 0.337, 1.98, 0.14, 0.008, 0xfbf8f0); box(X, 0.615, z + 0.343, 1.98, 0.022, 0.006, 0xc9952c);
    box(X - 0.55, y, z, 0.56, 0.018, 0.4, C.woodL); for (let k = 0; k < 11; k++) { const a = X - 0.72 + (k % 4) * 0.115 + (k > 7 ? 0.06 : 0), c = z - 0.09 + (Math.floor(k / 4) % 2) * 0.16 + (k > 7 ? 0.08 : 0), v = y + 0.045 + (k > 7 ? 0.055 : 0); ico(a, v, c, 0.05, 0.032, 0.045, k % 2 ? 0xc98a43 : 0xb5762f, { d: 2 }); ico(a, v + 0.026, c, 0.026, 0.016, 0.024, 0xd9a056, { d: 1 }); }
    cyl(X + 0.02, y, z - 0.06, 0.07, 0.17, 0x5a1f4a, { seg: 18, top: 0.05 }); cyl(X + 0.02, y + 0.17, z - 0.06, 0.05, 0.05, 0xcfe0e8, { seg: 18, top: 0.055 }); tube([[X + 0.06, y + 0.2, z - 0.06], [X + 0.13, y + 0.17, z - 0.06], [X + 0.13, y + 0.09, z - 0.06], [X + 0.065, y + 0.06, z - 0.06]], 0.008, 0xcfe0e8);
    for (let k = 0; k < 15; k++) { const x = X + 0.24 + (k % 5) * 0.078, c = z - 0.12 + Math.floor(k / 5) * 0.085; cyl(x, y, c, 0.02, 0.048, 0xf4f1ea, { seg: 12, top: 0.027 }); cyl(x, y + 0.04, c, 0.022, 0.0095, 0x5a1f4a, { seg: 10 }); }
    cyl(X + 0.8, y, z, 0.11, 0.012, 0xe8f0f4, { seg: 22, top: 0.13 }); for (let k = 0; k < 8; k++) { const a = k * TAU / 6; ico(k < 6 ? X + 0.8 + Math.cos(a) * 0.066 : X + 0.785 + (k - 6) * 0.04, y + (k < 6 ? 0.026 : 0.046), k < 6 ? z + Math.sin(a) * 0.066 : z, 0.028, 0.014, 0.028, k % 2 ? 0xd9a764 : 0x8a5a34, { d: 1 }); } }
  // the youngest sit on the floor, nearest the candles
  for (let i = 0; i < 9; i++) { const a = (-44 + 11 * i) * PI / 180; cushion(Math.sin(a) * 3.15, -56.4 + Math.cos(a) * 3.15, BRIGHT[(i * 3) % BRIGHT.length]); }
  // chairs gathered around
  const cols = [C.woodD, C.woodD, C.blue, C.woodD, C.green, C.woodD, 0xc9902a];
  [[4.2, 8], [5.5, 10], [6.8, 12]].forEach(([r, n], row) => {
    for (let i = 0; i < n; i++) { const a = (-56 + 112 * i / (n - 1)) * PI / 180, x = Math.sin(a) * r, z = -56.4 + Math.cos(a) * r; chair(x, z, faceTo(x, z, 0, -56.4), { color: cols[(i + row * 2) % cols.length] }); if ((i * 2 + row) % 3) { box(x, 0.45, z, 0.14, 0.014, 0.19, (i + row) % 2 ? 0x25406e : 0x8c2f39, a + (i % 3 - 1) * 0.2); box(x, 0.4645, z, 0.07, 0.002, 0.03, 0xe0c070, a + (i % 3 - 1) * 0.2); } }   // a songbook on most of the seats
  });
  // the piano: case, keyboard, music and pedals
  { const z = -50.5, K = 0x2b2420, K2 = 0x3a312b, g = 0x1c1816; box(-9.6, 0, z, 0.36, 1.2, 1.5, K); box(-9.59, 1.2, z, 0.42, 0.035, 1.56, K2); box(-9.24, 0.6, z, 0.4, 0.085, 1.5, K); for (const s of [-1, 1]) { box(-9.22, 0.685, z + s * 0.72, 0.4, 0.09, 0.06, K2); box(-9.1, 0.0, z + s * 0.69, 0.075, 0.6, 0.075, K2); box(-9.2, 0, z + s * 0.69, 0.4, 0.05, 0.09, K); }
    box(-9.18, 0.685, z, 0.24, 0.022, 1.38, 0xf7f3ea); tq(texKeys(), -9.18, 0.712, z, 1.376, 0.235, HP, { rx: -HP }); box(-9.045, 0.67, z, 0.022, 0.03, 1.38, K2); box(-9.34, 0.685, z, 0.06, 0.1, 1.38, K2); box(-9.4, 0.785, z, 0.05, 0.02, 0.7, K2);
    box(-9.415, 0.1, z, 0.012, 0.44, 1.2, K2); box(-9.415, 0.86, z, 0.012, 0.28, 1.3, K2); tq(texSong(), -9.352, 0.925, z, 0.36, 0.24, HP, { rx: -0.14 }); box(-9.372, 0.803, z, 0.006, 0.25, 0.37, C.paper, [0, 0, 0.14]);
    for (const c of [-0.09, 0, 0.09]) { box(-9.33, 0.05, z + c, 0.16, 0.012, 0.035, C.brass); }
    cyl(-9.6, 1.235, z - 0.5, 0.05, 0.13, 0xf4efe2, { seg: 14, top: 0.035 }); vaseWithRose(-9.6, 1.235, z + 0.52);
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(-8.45 + a * 0.13, 0, z + c * 0.36, 0.045, 0.42, 0.045, K2); box(-8.45, 0.42, z, 0.36, 0.05, 0.86, K); pad(-8.45, 0.468, z, 0.34, 0.07, 0.84, 0x6d2028); }
  // walls crowded with the children's work
  let k = 0;
  for (const s of [-1, 1]) for (let z = -45.6; z > -57; z -= 1.15) for (const y of [1.55, 2.6]) {
    if (s < 0 && y < 2 && z < -49.4 && z > -51.6) continue;
    const w = rr(0.6, 0.9), h = rr(0.6, 0.9);
    framed(texFridayArt((k * 7 + (s > 0 ? 3 : 0)) % 11 + 11 * k++, 128, Math.round(128 * h / w)), s * 9.85, y + rr(-0.12, 0.12), z + rr(-0.1, 0.1), w, h, -s * HP, { frame: k % 3 ? C.woodD : C.brass, t: 0.035 });
  }
  pendant(-5, -52.1, { y: 2.5, color: C.blue }); pendant(5, -52.1, { y: 2.5, color: C.blue });
}

function faculty() {
  const col = 0xe2bfa6;
  dado('x', -44, -22, -10, 1, col); dado('x', -32, -22, -10, -1, col); dado('z', -22, -44, -32, 1, col, 0.8); dado('z', -10, -44, -38.75, -1, col); dado('z', -10, -37.25, -32, -1, col);
  const cx = -16.4, cz = -38;   // under the room's middle beam, which the lamp over the table hangs from
  roundTable(cx, cz, 1.15, { color: C.wood });
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU + 0.5, x = cx + Math.cos(a) * 1.68, z = cz + Math.sin(a) * 1.68;
    chair(x, z, faceTo(x, z, cx, cz), { color: i === 5 ? C.green : C.woodD });   // the green one is the guest's
  }
  papers(cx + 0.02, 0.74, cz + 0.36, 12, 0.4);
  armchair(-20.5, -33.5, faceTo(-20.5, -33.5, -17, -37), 0x4a6b8a); armchair(-18.3, -33.1, faceTo(-18.3, -33.1, -17, -37), 0x4a6b8a);
  roundTable(-19.4, -34.3, 0.3, { h: 0.5, color: C.woodD }); floorLamp(-21.2, -32.75);
  DYN.halos.push({ p: [-21.2, 1.56, -32.75], size: 1.8, kind: 'warm' });
  shelf(-13.2, -32.33, 3.0, 1.3, PI, { rows: 3 });
  framed(texCorkboard(), -17.4, 1.82, -43.85, 3.7, 1.85, 0, { frame: C.wood, t: 0.05 });
  plant(-11.0, -43.2, 1.3);
  pendant(cx, cz, { y: 2.3, color: C.green });
}

function surroundings() {
  // trees around the school
  for (let i = 0; i < 16; i++) {
    tree(rr(-38, -27), -66 + i * 6.2 + rr(-1.5, 1.5), rr(0.95, 1.35), true);
    const x = rr(27, 38), z = -66 + i * 6.2 + rr(-1.5, 1.5);
    tree(z > PLAY[1] - 4 && z < PLAY[3] + 4 ? PLAY[2] + 3 + (x - 27) * 0.5 : x, z, rr(0.95, 1.35), true);   // beside the playground the east trees stand behind it
  }
  for (let i = 0; i < 10; i++) tree(-26 + i * 5.8 + rr(-1.2, 1.2), rr(-72, -63), rr(0.95, 1.35), true);
  for (let i = 0; i < 1526; i++) R();   // the first neighbourhood took this many random numbers; what is placed after it stays where it was
}

/* ---------- the playground, in the east yard (no stop: it is there to be seen from above, and through the classroom windows) ----------
   Placed for the last stop's view from above: east of x = 29 the ground clears the roof of the east wing, and this far
   north the whole of it stays inside the frame on a 4:3 screen. Everything is measured from its north-west corner. */
const PLAY = [28.6, -37, 42.2, -11];   // x1, z1, x2, z2
function playground() {
  const keep = R; R = rng(703);
  const X1 = PLAY[0], Z1 = PLAY[1], X2 = PLAY[2], Z2 = PLAY[3], mx = (X1 + X2) / 2, mz = (Z1 + Z2) / 2;
  const RED = 0xe2574c, YEL = 0xf2b33d, BLU = 0x3d8fd1, GRN = 0x56b36a;
  // the soft surface, and the games painted on it (each coat stands a little prouder, so no two share a plane)
  box(mx, -0.03, mz, X2 - X1 + 0.7, 0.05, Z2 - Z1 + 0.7, 0xe4c690);
  box(X1 + 10.6, 0, Z1 + 19.5, 3.6, 0.028, 5.8, 0x3f8a82);
  cyl(X1 + 6.8, 0, Z1 + 14.8, 1.75, 0.028, 0x4a80c8, { seg: 28 });
  [[-1, -1, RED], [1, -1, YEL], [-1, 1, BLU], [1, 1, GRN]].forEach(q => box(X1 + 11 + q[0] * 0.78, 0, Z1 + 11.2 + q[1] * 0.78, 1.44, 0.028, 1.44, q[2]));
  let hx = X1 + 1.5;
  [1, 1, 2, 1, 2, 1].forEach((n, i) => {
    if (n === 1) box(hx, 0, mz, 0.52, 0.028, 0.52, BRIGHT[i % BRIGHT.length]);
    else for (const s of [-1, 1]) box(hx, 0, mz + s * 0.28, 0.52, 0.028, 0.52, BRIGHT[(i + (s > 0 ? 3 : 5)) % BRIGHT.length]);
    hx += 0.56;
  });
  cyl(hx + 0.34, 0, mz, 0.55, 0.028, 0xf7f3ea, { seg: 16 });
  { const x0 = X1 + 1.5 - 0.28, w = 1.12, len = 4.6; tq(texHopscotch([1, 1, 2, 1, 2, 1], 0.56, w, len), x0 + len / 2, 0.034, mz, w, len, -HP, { rx: -HP, alpha: true }); }

  // a fence of coloured pencils, open at the gate that faces the school
  const pencil = (x, z, h, r, col) => { cyl(x, 0, z, r, h * 0.82, col, { seg: 6, facet: 1 }); cyl(x, h * 0.82, z, r, h * 0.14, 0xe8c9a4, { seg: 6, facet: 1, top: r * 0.36 }); cyl(x, h * 0.96, z, r * 0.36, h * 0.06, col, { seg: 6, facet: 1, top: 0.004 }); };
  let k = 0;
  for (let z = Z1; z <= Z2 + 0.01; z += 0.4) { if (Math.abs(z - mz) > 1.25) pencil(X1, z, 0.98, 0.055, BRIGHT[k++ % BRIGHT.length]); pencil(X2, z, 0.98, 0.055, BRIGHT[(k + 3) % BRIGHT.length]); }
  for (let x = X1 + 0.4; x < X2 - 0.01; x += 0.4) { pencil(x, Z1, 0.98, 0.055, BRIGHT[k++ % BRIGHT.length]); pencil(x, Z2, 0.98, 0.055, BRIGHT[(k + 5) % BRIGHT.length]); }
  for (const y of [0.3, 0.66]) {
    box(X2 + 0.05, y, mz, 0.03, 0.05, Z2 - Z1, C.white); box(mx, y, Z1 - 0.05, X2 - X1, 0.05, 0.03, C.white); box(mx, y, Z2 + 0.05, X2 - X1, 0.05, 0.03, C.white);
    for (const s of [-1, 1]) box(X1 - 0.05, y, mz + s * (1.25 + (Z2 - mz - 1.25) / 2), 0.03, 0.05, Z2 - mz - 1.25, C.white);
  }
  for (const s of [-1, 1]) pencil(X1, mz + s * 1.2, 2.75, 0.12, s < 0 ? RED : BLU);
  box(X1, 2.32, mz, 0.05, 0.05, 2.4, C.ink);
  { const sign = plaque('THE PLAYGROUND', X1 - 0.03, 2.06, mz, 2.0, 0.44, -HP, { w: 900, h: 200 }); tq(sign.material.map, X1 + 0.004, 2.06, mz, 2.0, 0.44, HP); }

  // swings: two belts for the big ones, a bucket for the small
  { const cx = X1 + 10.6, cz = Z1 + 19.5, top = 2.5;
    for (const sz of [-1, 1]) {
      const z = cz + sz * 2.2;
      for (const sx of [-1, 1]) { rod([cx + sx * 0.8, 0, z + sz * 0.12], [cx, top, z], 0.048, BLU); cyl(cx + sx * 0.8, 0, z + sz * 0.12, 0.1, 0.045, C.zinc); }
      rod([cx - 0.49, 0.96, z + sz * 0.075], [cx + 0.49, 0.96, z + sz * 0.075], 0.032, BLU);
    }
    rod([cx, top, cz - 2.34], [cx, top, cz + 2.34], 0.055, BLU);
    for (const s of [-1, 1]) ico(cx, top, cz + s * 2.34, 0.062, 0.062, 0.062, YEL);
    [[-1.35, 0.22, RED], [0, -0.1, YEL], [1.35, 0.36, GRN]].forEach((q, n) => {
      const a = q[1], len = 1.88, sn = Math.sin(a), cs = Math.cos(a), P = (d, w) => [cx + d * sn, top - d * cs, cz + q[0] + w];
      for (const s of [-1, 1]) { cyl(cx, top - 0.085, cz + q[0] + s * 0.23, 0.022, 0.05, C.zinc); rod(P(0.07, s * 0.23), P(len, s * 0.21), 0.009, C.ink); }
      if (n === 1) {
        const b = P(len + 0.17, 0); cyl(b[0], b[1], b[2], 0.15, 0.24, q[2], { top: 0.2, rot: [0, 0, a] }); const t = P(len - 0.073, 0); cyl(t[0], t[1], t[2], 0.17, 0.006, C.ink, { rot: [0, 0, a] });
      } else for (let i = 0; i < 7; i++) {   // the belt sags between its chains
        const u = (i + 0.5) / 7 * 2 - 1, p = P(len + 0.085 * (1 - u * u), u * 0.21); box(p[0], p[1], p[2], 0.17, 0.018, 0.068, q[2], [-u * 0.72, 0, a]);
      }
    }); }

  // the tower: a ladder at the back, a climbing wall to the east, and a slide that runs out level just above its mat
  { const cx = X1 + 9.4, cz = Z1 + 4.4, dk = 1.51;
    box(cx + 0.1, 0, Z1 + 5.85, 3.3, 0.028, 7.2, 0x3f8a82);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(cx + sx * 0.64, 0, cz + sz * 0.64, 0.1, 2.46, 0.1, C.woodL);
    box(cx, dk - 0.07, cz, 1.4, 0.07, 1.4, C.wood);
    for (const s of [-1, 1]) { box(cx, dk - 0.2, cz + s * 0.64, 1.18, 0.13, 0.06, C.woodL); box(cx + s * 0.64, dk - 0.2, cz, 0.06, 0.13, 1.18, C.woodL); box(cx + s * 0.44, 2.66, cz, 1.02, 0.045, 1.72, RED, [0, 0, -s * 0.53]); }
    box(cx, 2.9, cz, 0.09, 0.07, 1.78, RED);
    rod([cx, 2.95, cz], [cx, 3.5, cz], 0.016, C.white); cutout([[0, 0], [0.46, 0.13], [0, 0.26]], at(cx + 0.012, cz, 0), 3.22, 0, 0.012, YEL);
    // railings: bars to the west, and on either side of the ladder and of the slide; a single rail over the climbing wall
    rod([cx - 0.64, dk + 0.62, cz - 0.6], [cx - 0.64, dk + 0.62, cz + 0.6], 0.026, BLU); rod([cx - 0.64, dk + 0.08, cz - 0.6], [cx - 0.64, dk + 0.08, cz + 0.6], 0.02, BLU);
    for (let i = -2; i <= 2; i++) rod([cx - 0.64, dk + 0.08, cz + i * 0.2], [cx - 0.64, dk + 0.62, cz + i * 0.2], 0.016, BLU);
    for (const sz of [-1, 1]) for (const sx of [-1, 1]) { const z = cz + sz * 0.64, y = [dk + 0.1, dk + 0.36, dk + 0.62]; for (const h of y) rod([cx + sx * 0.6, h, z], [cx + sx * 0.39, h, z], 0.018, BLU); rod([cx + sx * 0.39, dk, z], [cx + sx * 0.39, dk + 0.66, z], 0.024, BLU); }
    rod([cx + 0.64, dk + 0.74, cz - 0.6], [cx + 0.64, dk + 0.74, cz + 0.6], 0.026, BLU);
    // the ladder
    for (const s of [-1, 1]) tube(curveOf([[cx + s * 0.27, 0.02, cz - 1.34], [cx + s * 0.27, 0.8, cz - 1.06], [cx + s * 0.27, 1.5, cz - 0.81], [cx + s * 0.27, 1.98, cz - 0.77], [cx + s * 0.27, 2.12, cz - 0.7], [cx + s * 0.3, 2.13, cz - 0.62]], 14), 0.024, YEL);
    for (let i = 1; i <= 5; i++) { const y = i * 0.265, z = cz - 1.34 + (y - 0.02) * 0.357; rod([cx - 0.27, y, z], [cx + 0.27, y, z], 0.02, YEL); }
    // the climbing wall and its holds
    { const a = 0.49, l = 1.67, x0 = cx + 1.5, H = [[0.25, -0.35], [0.2, 0.2], [0.55, -0.1], [0.6, 0.38], [0.85, -0.4], [0.95, 0.12], [1.2, -0.18], [1.25, 0.36], [1.48, -0.38], [1.5, 0.05]];
      box(x0, 0, cz, 0.05, l, 1.2, 0x8fc7c2, [0, 0, a]);
      H.forEach(([u, z], i) => ico(x0 - u * Math.sin(a) + 0.045 * Math.cos(a), u * Math.cos(a) + 0.045 * Math.sin(a), cz + z, 0.045, 0.062, 0.075, [RED, YEL, 0x9b6cc9, 0xef8a3c][i % 4], { rot: [0, 0, a] })); }
    // the slide
    { const P = curveOf([[0.66, dk], [0.92, dk - 0.02], [1.3, 1.27], [2.3, 0.72], [3.1, 0.35], [3.55, 0.255], [4.15, 0.235]], 30).map(p => [cz + p[0], p[1]]);
      bentBoard(cx, P, 0.62, 0.03, YEL);
      for (const s of [-1, 1]) { bentBoard(cx + s * 0.33, P.map(p => [p[0], p[1] + 0.15]), 0.04, 0.22, RED); tube(P.filter((p, i) => i % 2 === 0).map(p => [cx + s * 0.33, p[1] + 0.155, p[0]]), 0.027, RED); }
      for (const [z, y] of [[2.1, 0.8], [3.75, 0.215]]) { for (const s of [-1, 1]) rod([cx + s * 0.3, 0, cz + z], [cx + s * 0.3, y, cz + z], 0.028, C.zinc); if (z < 3) rod([cx - 0.3, 0.4, cz + z], [cx + 0.3, 0.4, cz + z], 0.02, C.zinc); } } }

  // a house to hide in
  { const cx = X1 + 2.9, cz = Z1 + 3.4, w = 0.9, col = YEL;
    box(cx - w, 0, cz, 0.06, 1.3, 2 * w, col); box(cx, 0, cz - w, 2 * w, 1.3, 0.06, col); box(cx, 0, cz + w, 2 * w, 1.3, 0.06, col);
    box(cx + w, 0, cz - 0.6, 0.06, 1.3, 0.6, col); box(cx + w, 0, cz + 0.6, 0.06, 1.3, 0.6, col); box(cx + w, 1.02, cz, 0.06, 0.28, 0.62, col);
    for (const sz of [-1, 1]) {
      box(cx, 1.58, cz + sz * 0.52, 2 * w + 0.3, 0.05, 1.3, BLU, [sz * 0.62, 0, 0]);   // each half falls away from the ridge, resting on the gables: tilted the other way the two make a V
      for (const sx of [-1, 1]) { const x = cx + sx * (w - 0.031); tris([x, 1.3, cz, x, 1.3, cz + sz * w, x, 1.94, cz], null, col, S); tris([x, 1.3, cz, x, 1.94, cz, x, 1.3, cz + sz * w], null, col, S); }
    }
    box(cx, 1.97, cz, 2 * w + 0.34, 0.06, 0.08, BLU);
    // the door's frame and number, as on the school's own front door; shuttered windows with flowers; a chimney
    const f = cx + w + 0.03;
    for (const s of [-1, 1]) { box(f + 0.012, -0.004, cz + s * 0.33, 0.034, 1.016, 0.07, C.white); box(f + 0.005, -0.004, cz + s * (w - 0.02), 0.08, 1.314, 0.11, C.white); }
    box(f + 0.012, 1.012, cz, 0.036, 0.075, 0.74, C.white);
    plaque('27', cx + w + 0.002, 1.5, cz, 0.34, 0.28, HP, { w: 320, h: 256, size: 150 });
    for (const [x, z, ry] of [[cx, cz + w + 0.03, 0], [cx - w - 0.03, cz, -HP], [cx, cz - w - 0.03, PI]]) {
      const L = at(x, z, ry), put = (lx, lz, y, bw, bh, bd, c) => { const p = L(lx, lz); box(p[0], y, p[1], bw, bh, bd, c, ry); };
      put(0, 0.006, 0.62, 0.52, 0.48, 0.02, 0x9cc6dc);
      put(0, 0.014, 0.57, 0.62, 0.05, 0.036, C.white); put(0, 0.014, 1.1, 0.62, 0.05, 0.036, C.white);
      for (const s of [-1, 1]) { put(s * 0.285, 0.014, 0.62, 0.05, 0.48, 0.036, C.white); put(s * 0.42, 0.012, 0.58, 0.2, 0.56, 0.026, BLU); }
      put(0, 0.013, 0.62, 0.03, 0.48, 0.028, C.white); put(0, 0.012, 0.85, 0.52, 0.03, 0.024, C.white);
      put(0, 0.085, 0.42, 0.66, 0.13, 0.15, RED);
      for (let i = 0; i < 7; i++) { const p = L((i - 3) * 0.09, 0.085 + (i % 2 ? 0.025 : -0.025)); ico(p[0], 0.56, p[1], 0.055, 0.05, 0.055, 0x4f9a55); ico(p[0], 0.615, p[1], 0.034, 0.03, 0.034, [0xf07fa0, C.white, 0xef8a3c][i % 3]); }
    }
    box(cx - 0.45, 1.6, cz - 0.42, 0.22, 0.52, 0.22, 0xc9694f); box(cx - 0.45, 2.12, cz - 0.42, 0.28, 0.05, 0.28, C.white); }

  // sand: a corner seat in each corner, a castle with its flag, a heap, a bucket and a spade
  { const cx = X1 + 3.6, cz = Z1 + 8.7, w = 1.7, sand = 0xe3cc98, y = 0.16;
    for (const s of [-1, 1]) { box(cx + s * w, 0, cz, 0.14, 0.27, 2 * w + 0.14, C.woodL); box(cx, 0, cz + s * w, 2 * w - 0.14, 0.265, 0.14, C.woodL); }
    box(cx, 0, cz, 2 * w - 0.14, y, 2 * w - 0.14, 0xf0deb0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const o = w + 0.09, i = w - 0.5, P = [[cx + sx * o, cz + sz * o], [cx + sx * o, cz + sz * i], [cx + sx * i, cz + sz * o]]; if (sx * sz < 0) P.reverse();
      const up = P.map(p => [p[0], 0.31, p[1]]), dn = P.map(p => [p[0], 0.275, p[1]]);
      tris([...up[0], ...up[1], ...up[2]].map(v => v), null, [RED, YEL, BLU, GRN][(sx + 1) + (sz + 1) / 2], S);
      for (let k = 0; k < 3; k++) { const n = (k + 1) % 3; quad3(up[k], dn[k], dn[n], up[n], [RED, YEL, BLU, GRN][(sx + 1) + (sz + 1) / 2]); }
    }
    for (const [x, z, r, h] of [[0.75, -0.85, 0.55, 0.13], [-0.9, 0.75, 0.42, 0.08], [0.35, 0.9, 0.36, 0.06]]) ico(cx + x, y - 0.01, cz + z, r, h, r * 0.85, 0xebd7a6);
    { const x = cx - 0.45, z = cz - 0.35, q = 0.3;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { cyl(x + sx * q, y, z + sz * q, 0.12, 0.27, sand, { top: 0.1 }); cyl(x + sx * q, y + 0.27, z + sz * q, 0.115, 0.15, sand, { top: 0.008 }); }
      for (const s of [-1, 1]) { box(x + s * q, y, z, 0.09, 0.17, 2 * q, sand); box(x, y, z + s * q, 2 * q, 0.165, 0.09, sand); }
      cyl(x, y, z, 0.17, 0.36, sand, { top: 0.14 }); cyl(x, y + 0.36, z, 0.16, 0.18, sand, { top: 0.008 });
      rod([x, y + 0.5, z], [x, y + 0.8, z], 0.007, C.woodD); cutout([[0, 0], [0.16, 0.045], [0, 0.09]], at(x + 0.005, z, 0), y + 0.7, 0, 0.008, RED);
      box(x, y, z + q + 0.05, 0.11, 0.1, 0.012, C.woodD); }
    { const x = cx + 0.8, z = cz + 0.35; cyl(x, y, z, 0.1, 0.2, RED, { top: 0.135 }); cyl(x, y + 0.2, z, 0.122, 0.004, 0xd3b67c); tube(curveOf([[x - 0.133, y + 0.19, z], [x - 0.1, y + 0.29, z + 0.03], [x, y + 0.335, z + 0.04], [x + 0.1, y + 0.29, z + 0.03], [x + 0.133, y + 0.19, z]], 10), 0.007, C.white); }
    rod([cx + 0.72, y + 0.028, cz - 0.02], [cx + 0.4, y + 0.028, cz - 0.02], 0.016, BLU); ico(cx + 0.3, y + 0.022, cz - 0.02, 0.12, 0.014, 0.075, BLU); rod([cx + 0.72, y + 0.028, cz - 0.075], [cx + 0.72, y + 0.028, cz + 0.035], 0.016, BLU); }

  // the roundabout: a striped deck, and four rails bent from its rim up to the post
  { const cx = X1 + 6.8, cz = Z1 + 14.8, N = 48;
    cyl(cx, 0.06, cz, 0.7, 0.14, C.ink, { top: 1.1 }); cyl(cx, 0.2, cz, 1.2, 0.07, RED);
    for (let i = 0; i < N; i++) if (Math.floor(i / 6) % 2) { const a = i / N * TAU, b = (i + 1) / N * TAU, y = 0.275, p = (r, t) => [cx + Math.cos(t) * r, y, cz + Math.sin(t) * r]; quad3(p(0.42, a), p(0.42, b), p(1.14, b), p(1.14, a), 0xf7efe0); }
    cyl(cx, 0.22, cz, 0.42, 0.06, YEL); cyl(cx, 0.28, cz, 0.06, 0.72, BLU); ico(cx, 1.0, cz, 0.085, 0.07, 0.085, YEL);
    for (let i = 0; i < 4; i++) { const a = i * HP + 0.4, p = (r, y) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]; tube(curveOf([p(1.06, 0.27), p(1.07, 0.6), p(1.02, 0.86), p(0.8, 0.95), p(0.4, 0.93), p(0.05, 0.92)], 14), 0.023, YEL); cyl(...p(1.06, 0.27), 0.045, 0.02, YEL); } }

  // a seesaw on a trestle, with half a tyre in the ground under each end
  { const cx = X1 + 4.4, cz = Z1 + 21.1, a = 0.17, cs = Math.cos(a), sn = Math.sin(a), up = (u, h) => [cx + u * cs - h * sn, 0.5 + u * sn + h * cs];
    for (const sz of [-1, 1]) { for (const s of [-1, 1]) rod([cx + s * 0.3, 0, cz + sz * 0.24], [cx, 0.49, cz + sz * 0.2], 0.034, C.greenD); }
    rod([cx, 0.47, cz - 0.27], [cx, 0.47, cz + 0.27], 0.04, C.zinc);
    { const p = up(0, 0.005); box(p[0], p[1], cz, 3.3, 0.05, 0.25, YEL, [0, 0, a]); }
    for (const s of [-1, 1]) {
      const c = s < 0 ? RED : BLU, p = up(s * 1.4, 0.055), h0 = up(s * 1.08, 0.055), h1 = up(s * 1.08, 0.3), b = up(s * 1.6, 0.055);
      box(p[0], p[1], cz, 0.36, 0.04, 0.31, c, [0, 0, a]); box(b[0], b[1], cz, 0.045, 0.17, 0.31, c, [0, 0, a]);
      rod([h0[0], h0[1], cz], [h1[0], h1[1], cz], 0.02, C.ink); rod([h1[0], h1[1], cz - 0.17], [h1[0], h1[1], cz + 0.17], 0.022, C.ink);
      tube(Array.from({ length: 11 }, (_, i) => { const t = i / 10 * PI; return [cx + s * 1.5, Math.sin(t) * 0.13, cz + Math.cos(t) * 0.2]; }), 0.06, C.ink);
    } }
  // two spring riders, a duck and a whale: two sawn boards with a seat between them
  [[7.9, 22.8, 0.5, 'duck'], [9.9, 23.7, -0.8, 'whale']].forEach(([dx, dz, ry, kind]) => {
    const x = X1 + dx, z = Z1 + dz, L = at(x, z, ry), duck = kind === 'duck', col = duck ? YEL : BLU, y0 = 0.4, bar = (lx, y, r, w, c) => { const p = L(lx, -w), q = L(lx, w); rod([p[0], y, p[1]], [q[0], y, q[1]], r, c); };
    cyl(x, 0, z, 0.2, 0.03, C.zinc);
    tube(Array.from({ length: 49 }, (_, i) => { const t = i / 48 * 5 * TAU; return [x + Math.cos(t) * 0.085, 0.04 + i / 48 * 0.36, z + Math.sin(t) * 0.085]; }), 0.015, C.zinc);
    box(x, 0.385, z, 0.44, 0.04, 0.3, C.zincD, ry);
    const P = duck ? [[-0.52, 0.4], [-0.36, 0.3], [-0.12, 0.28], [0.1, 0.31], [0.2, 0.46], [0.2, 0.62], [0.32, 0.73], [0.46, 0.68], [0.5, 0.55], [0.42, 0.43], [0.42, 0.24], [0.3, 0.06], [0.08, 0], [-0.2, 0.01], [-0.4, 0.13]]
      : [[-0.62, 0.52], [-0.55, 0.36], [-0.42, 0.24], [-0.22, 0.27], [0, 0.36], [0.24, 0.47], [0.44, 0.42], [0.55, 0.25], [0.5, 0.08], [0.3, 0], [0, 0], [-0.26, 0.03], [-0.46, 0.13], [-0.6, 0.27], [-0.74, 0.4]];
    const out = curveOf(P, 56, true).slice(0, -1);
    for (const s of [-1, 1]) {
      cutout(out, L, y0, s * 0.13, 0.035, col);
      const eye = L(duck ? 0.36 : 0.4, s * 0.15), e = duck ? 0.6 : 0.27;
      ico(eye[0], y0 + e, eye[1], 0.03, 0.03, 0.012, C.white, { rot: [0, ry, 0] }); const pu = L(duck ? 0.364 : 0.405, s * 0.161); ico(pu[0], y0 + e, pu[1], 0.016, 0.016, 0.006, C.ink, { rot: [0, ry, 0] });
      if (duck) cutout(curveOf([[-0.3, 0.2], [-0.05, 0.22], [0.12, 0.17], [0.02, 0.07], [-0.18, 0.08]], 24, true).slice(0, -1), L, y0, s * 0.153, 0.014, 0xef8a3c);
      else cutout(curveOf([[0.52, 0.16], [0.35, 0.15], [0.12, 0.11], [-0.12, 0.08], [0.05, 0.03], [0.32, 0.03], [0.48, 0.09]], 28, true).slice(0, -1), L, y0, s * 0.153, 0.014, C.white);
    }
    if (duck) cutout([[0.44, 0.63], [0.44, 0.52], [0.62, 0.53], [0.66, 0.565], [0.6, 0.6]], L, y0, 0, 0.2, 0xef8a3c);
    { const p = L(-0.13, 0); box(p[0], y0 + 0.24, p[1], 0.32, 0.045, 0.225, RED, ry); }
    bar(0.27, y0 + (duck ? 0.5 : 0.4), 0.02, 0.27, C.ink); bar(0.12, y0 + 0.05, 0.018, 0.25, C.ink);
    for (const s of [-1, 1]) { const p = L(0.27, s * 0.27); ico(p[0], y0 + (duck ? 0.5 : 0.4), p[1], 0.03, 0.03, 0.03, RED); }
  });
  for (const [x, z, c] of [[5.2, 18.4, RED], [8.3, 10.1, YEL], [12.3, 15.7, BLU]]) ico(X1 + x, 0.14, Z1 + z, 0.12, 0.12, 0.12, c, { d: 1 });

  // benches, lamps and strings of coloured lights
  bench(X1 + 0.75, Z1 + 6.4, HP); bench(X1 + 0.75, Z1 + 19.6, HP);
  for (const [x, z] of [[X1 + 0.5, Z1 + 0.5], [X2 - 0.5, Z1 + 0.5], [X1 + 0.5, Z2 - 0.5], [X2 - 0.5, Z2 - 0.5]]) { lampPost(x, z); DYN.halos.push({ p: [x, 2.7, z], size: 2.6, kind: 'warm' }); }
  [7.4, 15.8, 23.2].forEach((dz, row) => {
    const xa = X1 + 0.25, xb = X2 - 0.25, z = Z1 + dz;
    for (const x of [xa, xb]) cyl(x, 0, z, 0.05, 3.56, C.greenD, { seg: 6, top: 0.03 });
    let px = xa, py = 3.5;
    for (let i = 1; i <= 18; i++) {
      const u = i / 18, x = xa + (xb - xa) * u, y = 3.5 - 0.55 * (1 - (2 * u - 1) * (2 * u - 1));
      box((x + px) / 2, (y + py) / 2, z, Math.hypot(x - px, y - py), 0.012, 0.012, C.ink, [0, 0, Math.atan2(y - py, x - px)]);
      if (i < 18) ico(x, y - 0.07, z, 0.055, 0.07, 0.055, BRIGHT[(i + row * 3) % BRIGHT.length], { b: G });
      px = x; py = y;
    }
  });
  R = keep;
}

/* ---------- the door to the playground, and the walk from it to the playground's gate ----------
   Glazed double doors where the writing workshop's northern window was, between that window's shutters. They are
   the one part of the building that moves: on a free walk they swing outwards when the walker comes near and shut
   again behind them (swingDoor in 06-app.js). The leaves are kept apart from the merged geometry, so they are never
   in the walker's way; the doorway itself is an opening in the wall like any other (WALL_SPEC). */
function gardenDoor() {
  const z0 = PDOOR, w = 1.7, top = 2.85, t = 0.07, bar = 2.2, put = alongWall('z', 22), fc = C.white, X = 22 + T / 2;
  // the frame in the wall, with a fixed light over the transom; the old window's shutters, now to the ground
  put(z0 - w / 2 + t / 2, 0, t, top, 0, 0.1, fc); put(z0 + w / 2 - t / 2, 0, t, top, 0, 0.1, fc);
  put(z0, top - t, w, t, 0, 0.1, fc); put(z0, bar, w, 0.06, 0, 0.1, fc); put(z0, bar + 0.06, 0.045, top - t - bar - 0.06, 0, 0.06, fc);
  for (const s of [-1, 1]) put(z0 + s * (w * 0.75 + 0.03), 0.02, w * 0.5, top - 0.02, T / 2 + 0.03, 0.05, C.shutter);
  // threshold and doorstep (the threshold stands 8 mm over the floor it laps: test/coplanar.js), a lantern, the sign indoors
  box(22.03, -0.05, z0, 0.36, 0.058, w - 2 * t, C.stone);
  box(X + 0.71, -0.05, z0, 1.3, 0.05, 2.3, C.stone);
  box(X + 0.15, 3.33, z0, 0.3, 0.05, 0.05, C.ink); box(X + 0.27, 3.05, z0, 0.2, 0.28, 0.2, 0xffe2a0, 0, G);
  box(X + 0.27, 3.33, z0, 0.26, 0.04, 0.26, C.ink); box(X + 0.27, 3.01, z0, 0.24, 0.04, 0.24, C.ink);
  DYN.halos.push({ p: [X + 0.35, 3.19, z0], size: 2.2, kind: 'warm' });
  plaque('PLAYGROUND', 22 - T / 2, 3.2, z0, 1.512, 0.36, -HP, { w: 672, h: 160 });
  // glass: faint enough to see the playground through, there enough to show that the doors are shut
  const pane = new THREE.MeshPhongMaterial({ color: 0xdff1f8, transparent: true, opacity: 0.24, shininess: 90, specular: 0x777777, depthWrite: false, side: THREE.DoubleSide }); pane.color.convertSRGBToLinear();
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * t, top - t - bar - 0.06), pane);
  tp.position.set(22, (bar + 0.06 + top - t) / 2, z0); tp.rotation.y = HP; tp.renderOrder = 2; tp.layers.set(1); world.add(tp);
  // the two leaves: each is built lying along its own +x from the hinge, then stood in the doorway
  const lw = (w - 2 * t) / 2, lh = bar - 0.012, gw = lw - 0.16, g0 = 0.42, g1 = lh - 0.09;
  DYN.door = { x: 22, z: z0, open: 0, parts: [] };
  for (const s of [-1, 1]) {
    const b = new Batch();
    box(0.04, 0, 0, 0.08, lh, 0.045, C.blue, 0, b); box(lw - 0.04, 0, 0, 0.08, lh, 0.045, C.blue, 0, b);
    box(lw / 2, g1, 0, gw, 0.09, 0.045, C.blue, 0, b); box(lw / 2, 0, 0, gw, g0, 0.045, C.blue, 0, b);
    for (const y of [0.98, 1.54]) box(lw / 2, y, 0, gw, 0.035, 0.03, C.blue, 0, b);
    for (const f of [-1, 1]) { box(lw - 0.04, 1.0, f * 0.03, 0.03, 0.03, 0.03, C.brass, 0, b); box(lw - 0.075, 1.004, f * 0.05, 0.11, 0.022, 0.018, C.brass, 0, b); }
    const g = new THREE.Group(), gl = new THREE.Mesh(new THREE.PlaneGeometry(gw, g1 - g0), pane);
    gl.position.set(lw / 2, (g0 + g1) / 2, 0); gl.renderOrder = 2; gl.layers.set(1);
    g.add(b.mesh(matSolid, false, true)); g.add(gl);
    g.position.set(22.02, 0.012, z0 + s * (w / 2 - t)); g.rotation.y = s * HP;
    world.add(g);
    DYN.door.parts.push({ g, s });
  }
}
// A gravel walk from the doorstep to the playground's gate: one ribbon along a curve that leaves the door and
// reaches the gate square on, with a stone edge either side. It lies between the lawn and the doorstep.
function playWalk() {
  const A = [22 + T / 2 + 1.25, PDOOR], B = [PLAY[0] - 0.18, (PLAY[1] + PLAY[3]) / 2], P = [], wd = 1.6, y = -0.012, N = 26;
  for (let i = 0; i <= N; i++) {
    const t = i / N, q = 1 - t, a = q * q * q, b = 3 * q * q * t, c = 3 * q * t * t, d = t * t * t;
    P.push([a * A[0] + b * (A[0] + 2.3) + c * (B[0] - 2.4) + d * B[0], (a + b) * A[1] + (c + d) * B[1]]);
  }
  const L = [], Rt = [];
  P.forEach((p, i) => {
    const p0 = P[Math.max(0, i - 1)], p1 = P[Math.min(N, i + 1)], tx = p1[0] - p0[0], tz = p1[1] - p0[1], l = Math.hypot(tx, tz);
    L.push([p[0] - tz / l * wd / 2, p[1] + tx / l * wd / 2]); Rt.push([p[0] + tz / l * wd / 2, p[1] - tx / l * wd / 2]);
  });
  const pos = [], uv = [], nor = [], tri = (a, b, c) => { for (const q of [a, b, c]) { pos.push(q[0], y, q[1]); uv.push(q[0] / 3, q[1] / 3); nor.push(0, 1, 0); } };
  for (let i = 0; i < N; i++) { tri(L[i], Rt[i + 1], Rt[i]); tri(L[i], L[i + 1], Rt[i + 1]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, matFor(TX.gravel, {})); m.receiveShadow = true; world.add(m);
  for (const side of [L, Rt]) for (let i = 0; i < N; i++) {
    const a = side[i], b = side[i + 1], mx = (a[0] + b[0]) / 2;
    if (mx < A[0] + 0.2 || mx > PLAY[0] - 0.45) continue;   // none on the doorstep or on the playground's own ground
    box(mx, -0.03, (a[1] + b[1]) / 2, 0.1, 0.06, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.02, C.stone, Math.atan2(b[0] - a[0], b[1] - a[1]));
  }
}

/* ---------- the courtyard's finishing: built last, so that nothing else in the school shifts ---------- */
// a lily pad with its notch, floating a hair above the water, and a pointed flower
function lily(x, z, r, a, flower) {
  const P = [], n = 16; for (let i = 0; i < n; i++) { const u = a + 0.22 + i / n * (TAU - 0.44), v = a + 0.22 + (i + 1) / n * (TAU - 0.44); P.push(x, 0.312, z, x + Math.cos(v) * r, 0.316, z + Math.sin(v) * r, x + Math.cos(u) * r, 0.316, z + Math.sin(u) * r); }
  tris(P, null, 0x4f9a5c, S); tris(P.map((v, i) => i % 3 === 0 ? x + (v - x) * 0.5 : i % 3 === 1 ? 0.3185 : z + (v - z) * 0.5), null, 0x68ad69, S);
  if (!flower) return;
  const fx = x + Math.cos(a + PI) * r * 0.4, fz = z + Math.sin(a + PI) * r * 0.4;
  for (const [m, l, h, c] of [[8, 0.085, 0.045, 0xf2b8c6], [6, 0.055, 0.07, 0xfadbe2]]) for (let i = 0; i < m; i++) { const t = i / m * TAU + m, C1 = Math.cos(t), S1 = Math.sin(t), y = 0.324, p = [fx, y, fz], q = [fx + C1 * l * 0.6 - S1 * 0.02, y + h * 0.45, fz + S1 * l * 0.6 + C1 * 0.02], w = [fx + C1 * l * 0.6 + S1 * 0.02, y + h * 0.45, fz + S1 * l * 0.6 - C1 * 0.02], e = [fx + C1 * l, y + h, fz + S1 * l]; for (const T of [[p, q, w], [p, w, q], [q, e, w], [q, w, e]]) tris(T.flat(), null, c, S); }
  ico(fx, 0.345, fz, 0.016, 0.014, 0.016, 0xf2b33d);
}
function courtyardTrim() {
  const r = rng(4144);
  const leaf = (x, y, z, nx, ny, nz, size, c) => { const l = Math.hypot(nx, ny, nz); leafCard(x, y, z, nx / l, ny / l, nz / l, size * (0.75 + r() * 0.5), c || (r() < 0.3 ? 0x7bab52 : 0x5b9a4a), 0.72 + r() * 0.42); };
  // the coping: pale slabs, over the water's edge and flush outside (the walks pass close to the corners), and the last stop's title cut in the face towards the hall
  const slab = (x, z, w, d) => box(x, 0.42, z, w, 0.045, d, 0xe6dcc6);
  for (const z of [-23.835, -41.165]) for (let i = 0; i < 6; i++) slab(-2.8 + i * 1.12, z, 1.112, 0.39); for (const x of [-3.165, 3.165]) for (let i = 0; i < 15; i++) slab(x, -24.6 - i * 1.128, 0.39, 1.12);
  tq(texLetters([{ t: 'BOATS WITH THE CURRENT' }], { w: 1024, h: 100, bg: '#' + new THREE.Color(C.stone).getHexString() }), 0, 0.215, -23.633, 3.1, 0.303, 0);
  // the arbor: more rafters, two rails along them, and a grapevine over the top
  for (const s of [-1, 1]) {
    for (const z of [-26, -32, -38]) box(s * 8.5, 3.12, z, 3.0, 0.16, 0.12, C.beam); for (const x of [8.0, 9.1]) box(s * x, 3.345, -32, 0.07, 0.05, 18.8, C.beam);
    // the vine itself: a thick stem along the beam, leaves heaped over and hanging from it, and runners out along the rafters
    const run = (P, n, wide, size) => { tube(P, 0.016, 0x6b4a2b); for (let k = 0; k < n; k++) { const u = r() * (P.length - 1), q = Math.floor(u), t = u - q, a = P[q], c = P[q + 1], y = r(); leaf(a[0] + (c[0] - a[0]) * t + (r() - 0.5) * wide, a[1] + (c[1] - a[1]) * t + 0.02 + (y - 0.35) * wide * 0.4, a[2] + (c[2] - a[2]) * t + (r() - 0.5) * wide, (r() - 0.5) * 1.3, 0.75, (r() - 0.5) * 1.3, size); } };
    run(Array.from({ length: 19 }, (_, i) => [s * (7 + 0.1 * Math.sin(i * 1.7)), 3.4, -22.8 - i * 1.02]), COARSE ? 420 : 1150, 0.66, 0.19);
    for (const [z, l] of [[-23, 2.3], [-26, 1.2], [-29, 1.9], [-32, 1.0], [-35, 2.4], [-38, 1.3], [-41, 1.8]]) run(Array.from({ length: 6 }, (_, i) => [s * (7.1 + l * i / 5), 3.41 + 0.02 * Math.sin(i * 2), z + 0.07 * Math.sin(i * 2.2 + z)]), Math.round(l * (COARSE ? 30 : 74)), 0.27, 0.15);
    for (let i = 0; i < 9; i++) { const x = s * (6.78 + r() * 0.05), z = -24.2 - i * 1.97 + r() * 0.5; rod([x, 3.36, z], [x, 3.13, z], 0.006, 0x6b4a2b); for (let k = 0; k < 13; k++) { const row = k < 5 ? 0 : k < 9 ? 1 : k < 12 ? 2 : 3, a = k * 2.4; ico(x + Math.cos(a) * (0.05 - row * 0.014), 3.12 - row * 0.042, z + Math.sin(a) * (0.05 - row * 0.014), 0.027, 0.03, 0.027, i % 4 === 3 ? (k % 2 ? 0x9cbf5a : 0xaccb6c) : k % 2 ? 0x5f3580 : 0x74479a, { d: 0 }); } }
    for (const z of [-23, -35]) { const c = s * 7, P = []; for (let k = 0; k <= 32; k++) { const a = k * 0.275 + z; const m = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); P.push([c + Math.cos(a) / m * 0.24, 0.22 + k * 0.095, z + Math.sin(a) / m * 0.24]); } tube(P, 0.02, 0x6b4a2b); for (let k = 0; k < 90; k++) { const u = 2 + r() * 30, q = P[Math.floor(u)], n = [q[0] - c, q[2] - z], l = Math.hypot(...n); leaf(q[0] + n[0] / l * 0.03 + (r() - 0.5) * 0.12, q[1] + r() * 0.18, q[2] + n[1] / l * 0.03 + (r() - 0.5) * 0.12, n[0] / l + (r() - 0.5) * 0.5, 0.45, n[1] / l + (r() - 0.5) * 0.5, 0.12); } }
  }
  // the long shelf under the documentation: what the wall is made from
  [['DRAFTS', -22.1, 0x2f6fa8], ['STUDIO WORK', -23.5, 0xc2452f], ['NOTEBOOKS', -24.9, 0x2f8f57], ['LETTERS HOME', -26.3, 0xd99a2b]].forEach(([t, z, c]) => { box(-9.66, 0.9685, z, 0.28, 0.2, 0.62, c); box(-9.66, 1.1685, z, 0.3, 0.03, 0.64, 0xf3ead2); tq(texLetters([{ t }], { w: 360, h: 90, bg: '#fdf9ee' }), -9.514, 1.065, z, 0.44, 0.11, HP); });
  // this year's Green Lights, on the wall across from the welcome table
  framed(texLights(), 9.85, 1.85, -33.4, 3.56, 2.0, -HP, { frame: C.greenD, t: 0.05 });
  // beside the welcome: the same leaf, first try and fourth
  framed(texTry(0), -9.85, 1.62, -32.15, 0.6, 0.76, HP, { frame: C.woodL, t: 0.03 }); framed(texTry(1), -9.85, 1.62, -34.75, 0.6, 0.76, HP, { frame: C.woodL, t: 0.03 });
  // the corner by the faculty salon: the verse, over a trough of herbs for Havdalah
  framed(texVine(), -9.85, 1.88, -42.0, 1.9, 1.16, HP, { frame: C.woodD });
  { const x = -9.6, z = -42.0; box(x, 0.06, z, 0.4, 0.4, 2.3, C.wood); for (const q of [-1, 1]) { box(x, 0, z + q * 0.9, 0.36, 0.06, 0.1, C.woodD); box(x + q * 0.2, 0.42, z, 0.04, 0.06, 2.36, C.woodD); box(x, 0.42, z + q * 1.16, 0.36, 0.06, 0.04, C.woodD); } box(x, 0.45, z, 0.36, 0.012, 2.28, 0x4a3526);
    tq(texLetters([{ t: 'בְּשָׂמִים', he: 1, size: 60 }, { t: 'SPICES FOR HAVDALAH: SMELL GENTLY', size: 34 }], { w: 640, h: 150, bg: '#fdf9ee' }), x + 0.206, 0.25, z, 1.15, 0.27, HP);
    for (let i = 0; i < 26; i++) { const px = x + (r() - 0.5) * 0.26, pz = z - 0.76 + (r() - 0.5) * 0.66, t = [px + (r() - 0.5) * 0.12, 0.74 + r() * 0.16, pz + (r() - 0.5) * 0.12]; rod([px, 0.45, pz], t, 0.005, 0x7f9a72); for (let k = 0; k < 3; k++) ico(t[0], t[1] + k * 0.026, t[2], 0.014 - k * 0.003, 0.017, 0.014 - k * 0.003, k % 2 ? 0x8f74c2 : 0x7a5cb0, { d: 0 }); }
    for (const q of [-0.18, 0.02, 0.2]) foliage(x, 0.62, z + q, 0.13, 0.17, 0.12, 0x5f8468, 0.055, 150); for (const q of [0.52, 0.72, 0.92]) foliage(x, 0.55, z + q, 0.15, 0.11, 0.13, 0x7fbf5f, 0.085, 90); }
  // the other corner: roses, and Stein's ring
  framed(texRing(), 9.85, 1.88, -42.0, 1.16, 1.16, -HP, { frame: C.woodD });
  for (const z of [-40.95, -43.05]) { const x = 9.79; for (let k = 0; k < 4; k++) box(x, 0.3, z - 0.3 + k * 0.2, 0.02, 2.3, 0.025, C.white); for (let k = 0; k < 8; k++) box(x - 0.022, 0.5 + k * 0.28, z, 0.02, 0.025, 0.68, C.white); box(9.62, 0, z, 0.34, 0.34, 0.74, C.green); box(9.62, 0.34, z, 0.3, 0.012, 0.7, 0x4a3526);
    for (const p of [-0.2, 0, 0.2]) tube(Array.from({ length: 9 }, (_, k) => [x - 0.05, 0.35 + k * 0.26, z + p + 0.07 * Math.sin(k * 1.5 + p * 9)]), 0.01, 0x5a6b3a); for (let k = 0; k < (COARSE ? 90 : 230); k++) leaf(x - 0.05 - r() * 0.1, 0.42 + r() * 2.1, z + (r() - 0.5) * 0.72, -1, 0.3 * r(), (r() - 0.5) * 1.1, 0.12, 0x4a8a48); for (let k = 0; k < 13; k++) { const y = 0.6 + k * 0.155, w = z + Math.sin(k * 2.4) * 0.27, q = x - 0.18, c = [0xc2334a, 0xe0707f, 0xf0b4ba][k % 3]; ico(q, y, w, 0.045, 0.05, 0.05, c); ico(q - 0.02, y + 0.008, w, 0.033, 0.035, 0.034, 0xffffff & (c + 0x0c0c0c)); } }
  // boats to borrow, and the sticks that send them off
  { const x = 5.3, z = -23.55; for (const p of [-1, 1]) for (const q of [-1, 1]) box(x + p * 0.44, 0, z + q * 0.2, 0.05, 0.6, 0.05, C.woodL); for (const h of [0.2, 0.6]) box(x, h, z, 0.98, 0.035, 0.48, C.woodL); box(x, 0.41, z + 0.21, 0.83, 0.19, 0.02, C.blue); tq(texLetters([{ t: 'BORROW A BOAT' }], { w: 512, h: 104, bg: '#17357f', color: '#fbf8ef' }), x, 0.505, z + 0.226, 0.78, 0.158, 0);
    [[-0.24, 0xc2452f, 0xf7f3ea, 0xf2b33d, 0.9], [0.24, 0x2f6f4f, 0xf2b33d, 0xf7f3ea, 1.15]].forEach(([d, h, a, c, t]) => { const m = new Batch(); sailboatModel(m, h, a, c); const o = m.mesh(matSolid, true, true); o.position.set(x + d, 0.672, z); o.rotation.y = t; world.add(o); for (const q of [-0.1, 0.1]) box(x + d + Math.sin(t) * q, 0.635, z + Math.cos(t) * q, 0.12, 0.03, 0.02, C.woodD, t); });
    box(x, 0.235, z, 0.5, 0.13, 0.3, 0xc99a5e); for (let k = 0; k < 4; k++) rod([x - 0.42 + k * 0.035, 0.24, z - 0.27], [x - 0.3 + k * 0.09, 1.25, z - 0.3], 0.011, [0xc2452f, 0x2f6fa8, 0x2f8f57, 0xd99a2b][k]); }
}
function mug(x, y, z, a, color, full) {
  cyl(x, y, z, 0.034, 0.085, color, { seg: 16, top: 0.038 }); cyl(x, y + 0.083, z, 0.033, 0.004, full === false ? 0xe9dfc6 : 0x5a3a24, { seg: 14 });
  const c = Math.cos(a), s = Math.sin(a), P = [[0.034, 0.068], [0.06, 0.066], [0.066, 0.044], [0.056, 0.022], [0.032, 0.018]]; tube(P.map(p => [x + c * p[0], y + p[1], z + s * p[0]]), 0.0055, color);
}
// the faculty salon's walls and table; built last, like the courtyard's trim
function facultyTrim() {
  const cx = -16.4, cz = -38, r = rng(3838);
  // a rail along the top of the painted band
  { const rail = (ax, c, a, b, sd, y) => alongWall(ax, c)((a + b) / 2, y, b - a, 0.035, sd * (T / 2 + 0.021), 0.042, C.woodL); rail('x', -44, -21.8, -10.2, 1, 1.15); rail('x', -32, -21.8, -10.2, -1, 1.15); rail('z', -10, -43.8, -38.8, -1, 1.15); rail('z', -10, -37.2, -32.2, -1, 1.15); }
  // the round rug, and the table laid for a conversation: a notebook and a mug at every place
  [[2.35, 0x7d2f3a], [2.24, 0xe3c48f], [2.16, 0x2f4f7f], [1.5, 0xe3c48f], [1.44, 0x7d2f3a]].forEach(([q, c], k) => cyl(cx, 0.002, cz, q, 0.008 + k * 0.004, c, { seg: 64 }));
  cyl(cx, 0.63, cz, 0.98, 0.055, C.woodD, { seg: 48 }); cyl(cx, 0.035, cz, 0.3, 0.05, C.woodD, { seg: 32, top: 0.09 }); cyl(cx, 0.5, cz, 0.06, 0.13, C.woodD, { seg: 24, top: 0.2 });
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU + 0.5, x = cx + Math.cos(a) * 0.85, z = cz + Math.sin(a) * 0.85, ry = HP - a, L = at(x, z, ry), col = [0x2f6fa8, 0xc2452f, 0x2f8f57, 0xd99a2b, 0x7a4f9c, 0x17357f][i];
    if (i % 2) { box(x, 0.74, z, 0.17, 0.018, 0.23, col, ry); box(x, 0.744, z, 0.162, 0.01, 0.234, 0xf6f0e0, ry); const p = L(0.055, 0); box(p[0], 0.758, p[1], 0.008, 0.002, 0.23, 0x23232b, ry); }
    else { box(x, 0.74, z, 0.33, 0.006, 0.23, col, ry); for (const q of [-1, 1]) { const p = L(q * 0.08, 0); box(p[0], 0.746, p[1], 0.154, 0.008, 0.216, 0xfbf7ea, ry); for (let k = 0; k < 6; k++) { const l = L(q * 0.08 - (k % 3) * 0.006, -0.075 + k * 0.026); box(l[0], 0.754, l[1], 0.118 - (k % 3) * 0.012, 0.0012, 0.002, 0xa9b1c4, ry); } } }
    { const p = L(0.02, 0.0), q = L(0.13, 0.05), u = i % 2 ? 0.764 : 0.76; rod([p[0], u + 0.002, p[1]], [q[0], u + 0.002, q[1]], 0.004, 0xe0a52c); }
    { const p = L(-0.25, -0.06); mug(p[0], 0.74, p[1], a + 2.2 + i, [0xf4efe2, 0x8fb6cf, 0xc7673f, 0xf4efe2, 0x7fa37a, 0xe0b04a][i], i !== 5); }
  }
  // in the middle: a teapot, a plate of rugelach, a jar of flowers; and the student's page everyone has read
  { const x = cx - 0.3, z = cz - 0.12, c = 0x2f6f8f; cyl(x, 0.74, z, 0.12, 0.012, C.woodL, { seg: 28 }); ico(x, 0.83, z, 0.098, 0.082, 0.098, c, { d: 3 }); cyl(x, 0.9, z, 0.045, 0.014, 0xf4efe2, { seg: 20 }); ico(x, 0.926, z, 0.014, 0.014, 0.014, c, { d: 1 }); tube(curveOf([[x + 0.08, 0.81, z], [x + 0.13, 0.83, z], [x + 0.15, 0.885, z]], 8), 0.013, c); tube(curveOf([[x - 0.08, 0.88, z], [x - 0.15, 0.89, z], [x - 0.155, 0.82, z], [x - 0.085, 0.79, z]], 12), 0.008, c); }
  { const x = cx + 0.33, z = cz + 0.02; cyl(x, 0.74, z, 0.1, 0.012, 0xf4efe2, { seg: 28, top: 0.14 }); for (let k = 0; k < 9; k++) { const a = k < 6 ? k * TAU / 6 : k * 2.1, d = k < 6 ? 0.075 : 0.03, y = k < 6 ? 0.77 : 0.798; const u = -a + 0.7, L = at(x + Math.cos(a) * d, z + Math.sin(a) * d, u); for (const [q, w, h, c] of [[-0.021, 0.014, 0.0115, 0xc98a43], [0, 0.017, 0.0165, 0xb87a34], [0.021, 0.014, 0.0115, 0xc98a43], [-0.0115, 0.0035, 0.0155, 0x4a2a1c], [0.0115, 0.0035, 0.0155, 0x4a2a1c]]) { const p = L(q, 0); ico(p[0], y, p[1], w, h, h * 1.15, c, { d: 2, rot: [0, u, 0] }); } } }
  { const x = cx + 0.04, z = cz - 0.3; cyl(x, 0.74, z, 0.048, 0.14, 0x9fc3d6, { seg: 18, b: GL }); cyl(x, 0.744, z, 0.043, 0.08, 0x7fb4cf, { seg: 14, b: GL }); for (let k = 0; k < 8; k++) { const a = k * 2.4, d = 0.03 + (k % 3) * 0.032, p = [x + Math.cos(a) * d, 1.06 - d * 0.8 + (k % 2) * 0.03, z + Math.sin(a) * d]; rod([x + Math.cos(a) * 0.015, 0.75, z + Math.sin(a) * 0.015], p, 0.0035, 0x2f7d46); for (let q = 0; q < 6; q++) ico(p[0] + Math.cos(q * 1.047) * 0.021, p[1], p[2] + Math.sin(q * 1.047) * 0.021, 0.015, 0.007, 0.015, [0xfbf6ea, 0xf2b33d, 0xe2574c][k % 3], { d: 1 }); ico(p[0], p[1] + 0.005, p[2], 0.012, 0.009, 0.012, k % 3 === 1 ? 0x7a4a24 : 0xf2c14e, { d: 1 }); } }
  tq(canvasTex(220, 300, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(70,120,190,.35)'; for (let q = 42; q < h; q += 26) g.fillRect(8, q, w - 16, 1); g.fillStyle = '#3a3a44'; g.textBaseline = 'alphabetic'; g.font = 'italic 500 22px ' + FS; ['My dog is old.', 'He sleeps by the', 'door in case I', 'come home.'].forEach((t, k) => g.fillText(t, 20, 66 + k * 26)); g.fillStyle = '#1c7a4f'; g.font = 'italic 600 20px ' + FS; g.fillText('“in case”! Tell me', 20, 222); g.fillText('about those words.', 20, 248); }, { ss: 1.6 }), cx + 0.02, 0.795, cz + 0.36, 0.215, 0.293, 0.4, { rx: -HP });
  // the guest's card, at the green chair
  { const a = 5 / 6 * TAU + 0.5, L = at(cx + Math.cos(a) * 0.62, cz + Math.sin(a) * 0.62, HP - a), p = L(0, 0), f = L(0, 0.0125); box(p[0], 0.74, p[1], 0.17, 0.075, 0.018, 0xfdf9ee, HP - a); tq(texLetters([{ t: 'OUR GUEST' }], { w: 340, h: 150, bg: '#fdf9ee' }), f[0], 0.7775, f[1], 0.165, 0.07, HP - a); }
  // five things to look for, over the shelf and the armchairs
  tq(texLetters([{ t: 'FIVE THINGS WE LOOK FOR' }], { w: 1100, h: 110 }), -16.4, 3.02, -32.156, 3.3, 0.33, PI);
  for (let i = 0; i < 5; i++) framed(texQuality(i), -12.9 - i * 1.75, 2.12, -32.15, 0.96, 1.28, PI, { frame: C.woodL, t: 0.035 });
  // between the windows: the teachers, drawn by their students
  [-33.35, -36.5, -39.5, -42.75].forEach((z, i) => framed(texMyTeacher(i), -21.85, 1.86, z, 0.78, 1.016, HP, { frame: BRIGHT[[2, 1, 3, 4][i]], t: 0.03 }));
  framed(texMostOfAll(), -20.62, 1.98, -43.85, 1.72, 1.448, 0, { frame: C.woodD });
  // the armchairs' corner: a rug, two cups, a book left open
  box(-19.45, 0.002, -33.55, 3.3, 0.01, 2.2, 0x2f5a4a); box(-19.45, 0.002, -33.55, 3.1, 0.014, 2.0, 0xe3c48f); box(-19.45, 0.002, -33.55, 2.98, 0.018, 1.88, 0x3f7a62);
  mug(-19.52, 0.5, -34.42, 2, 0x8fb6cf); { const x = -19.33, z = -34.24, ry = 0.5, L = at(x, z, ry); box(x, 0.5, z, 0.27, 0.008, 0.19, 0x8c2f39, ry); for (const q of [-1, 1]) { const p = L(q * 0.065, 0); box(p[0], 0.508, p[1], 0.125, 0.012, 0.176, 0xfbf7ea, [0, ry, 0]); for (let k = 0; k < 6; k++) { const l = L(q * 0.065, -0.062 + k * 0.024); box(l[0], 0.52, l[1], 0.1, 0.0012, 0.003, 0x8a8478, ry); } } }
  pad(-20.44, 0.4, -33.56, 0.36, 0.3, 0.12, 0xe0b04a, [-0.35, faceTo(-20.5, -33.5, -17, -37), 0]);
  // along the top of the shelf: coffee, mugs, and what the books are for
  { const y = 1.318, z = -32.34; box(-12.35, y, z, 0.24, 0.02, 0.24, 0x2b2b30); box(-12.35, y + 0.02, z + 0.085, 0.22, 0.2, 0.07, 0x2b2b30); box(-12.35, y + 0.19, z, 0.24, 0.07, 0.24, 0x2b2b30); cyl(-12.35, y + 0.02, z - 0.03, 0.068, 0.12, 0xbcd0da, { seg: 20, top: 0.05, b: GL }); cyl(-12.35, y + 0.024, z - 0.03, 0.062, 0.07, 0x3a2417, { seg: 18, top: 0.056 }); box(-12.35, y + 0.222, z - 0.1215, 0.05, 0.012, 0.004, 0x58d69b);
    box(-13.0, y, z, 0.6, 0.014, 0.26, C.woodL); [0xf4efe2, 0xc7673f, 0x8fb6cf, 0xe0b04a, 0x7fa37a].forEach((c, k) => mug(-13.22 + k * 0.11, y + 0.014, z + (k % 2 ? 0.05 : -0.05), -HP + (k - 2) * 0.3, c, false));
    cyl(-13.6, y, z, 0.075, 0.13, 0x2f6fa8, { seg: 24 }); cyl(-13.6, y + 0.13, z, 0.079, 0.022, 0xd9b44a, { seg: 24 });
    box(-14.2, y, z - 0.08, 0.66, 0.15, 0.02, 0x17357f); tq(texLetters([{ t: 'BOOKS WE ARGUE ABOUT' }], { w: 620, h: 130, bg: '#17357f', color: '#fbf8ef' }), -14.2, y + 0.075, z - 0.0935, 0.63, 0.13, PI); }
  // what the teachers make: a quilt, a print, pots, a guitar
  tq(texLetters([{ t: 'TEACHERS MAKE THINGS, TOO' }], { w: 1100, h: 110 }), -12.85, 2.86, -43.844, 3.0, 0.3, 0);
  framed(texQuilt(), -13.6, 1.98, -43.85, 1.2, 1.2, 0, { frame: C.woodL, t: 0.03 }); framed(texModern(7, 128, 160), -12.35, 2.1, -43.85, 0.72, 0.9, 0, { frame: C.woodD, t: 0.03 }); framed(texModern(6, 160, 128), -11.3, 2.1, -43.85, 0.85, 0.68, 0, { frame: C.brass, t: 0.03 });
  { const X = -13.1, z = -43.6; box(X, 0.1, z, 2.2, 0.66, 0.42, C.wood); box(X, 0.76, z, 2.28, 0.035, 0.47, C.woodD); for (const q of [-1, 1]) { box(X + q * 1.0, 0, z, 0.07, 0.1, 0.36, C.woodD); box(X + q * 0.54, 0.16, z + 0.215, 1.02, 0.54, 0.018, C.woodL); cyl(X + q * 0.1, 0.43, z + 0.224, 0.016, 0.03, C.brass, { seg: 12, rot: [HP, 0, 0] }); }
    const y = 0.795; [[-0.85, 0.07, 0.24, 0x3f6f8f, 0.045], [-0.6, 0.055, 0.15, 0xc7673f, 0.075], [0.02, 0.07, 0.09, 0x7fa37a, 0.15]].forEach(([d, a, h, c, t]) => { cyl(X + d, y, z, a, h, c, { seg: 24, top: t }); cyl(X + d, y + h, z, t * 0.86, 0.003, 0x3a2a20, { seg: 20 }); cyl(X + d, y + h * 0.55, z, lerp(a, t, 0.55) + 0.003, 0.014, 0xf1e4cb, { seg: 24 }); }); for (let k = 0; k < 3; k++) rod([X - 0.85, y + 0.2, z], [X - 0.92 + k * 0.07, y + 0.52 - (k % 2) * 0.06, z + 0.02], 0.004, 0x8a6a3a);
    cyl(X + 0.68, y, z, 0.13, 0.13, 0xb98f5e, { seg: 24, top: 0.17 }); for (const [a, b, c, q] of [[-0.06, 0.02, 0xc2334a, 0.075], [0.06, -0.03, 0xe0b04a, 0.07], [0.02, 0.08, 0x2f8f9f, 0.065]]) { ico(X + 0.68 + a, y + 0.15, z + b, q, q, q, c, { d: 2 }); } rod([X + 0.6, y + 0.13, z], [X + 0.52, y + 0.37, z + 0.04], 0.005, C.woodL); rod([X + 0.74, y + 0.13, z], [X + 0.86, y + 0.35, z + 0.02], 0.005, C.woodL); }
  { const x = -14.95, l = 0.16, P = (s, o) => [x, 0.12 + s * Math.cos(l) + o * Math.sin(l), -43.52 - s * Math.sin(l) + o * Math.cos(l)], disc = (s, o, q, d, c) => { const p = P(s, o); cyl(p[0], p[1], p[2], q, d, c, { seg: 40, rot: [HP - l, 0, 0] }); };
    disc(0.2, 0, 0.2, 0.09, 0x8a4f26); disc(0.47, 0.004, 0.15, 0.082, 0x8a4f26); disc(0.2, 0.09, 0.193, 0.005, 0xd9a35c); disc(0.47, 0.086, 0.143, 0.0078, 0xd9a35c); disc(0.4, 0.093, 0.05, 0.005, 0x2b1c12); { const p = P(0.33, 0.04); box(p[0], p[1], p[2], 0.2, 0.12, 0.074, 0x8a4f26, [-l, 0, 0]); }
    { const p = P(0.45, 0.094); box(p[0], p[1], p[2], 0.05, 0.6, 0.02, 0x3a2417, [-l, 0, 0]); const q = P(1.05, 0.09); box(q[0], q[1], q[2], 0.075, 0.16, 0.018, 0x8a4f26, [-l, 0, 0]); const b = P(0.14, 0.095); box(b[0], b[1], b[2], 0.13, 0.022, 0.012, 0x3a2417, [-l, 0, 0]); } for (let k = 0; k < 6; k++) { const d = (k - 2.5) * 0.0075, a = P(0.15, 0.112), b = P(1.06, 0.112); rod([x + d, a[1], a[2]], [x + d, b[1], b[2]], 0.0011, 0xe8e2d2); } for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const p = P(1.08 + k * 0.045, 0.1); box(p[0] + s * 0.046, p[1], p[2], 0.022, 0.014, 0.012, C.brass, [-l, 0, 0]); }
    for (const s of [-1, 1]) { rod([x + s * 0.13, 0, -43.36], [x + s * 0.1, 0.13, -43.52], 0.01, 0x23232b); rod([x + s * 0.13, 0, -43.36], [x + s * 0.11, 0.42, -43.68], 0.01, 0x23232b); } rod([x - 0.13, 0.03, -43.37], [x + 0.13, 0.03, -43.37], 0.01, 0x23232b); }
  // by the door: the mail
  { const X = -10.33, z = -41.2, y0 = 0.75, W = 2.0, N = 5, M = 3, gh = 0.3; box(-10.19, y0 + 0.008, z, 0.04, M * gh + 0.012, W, C.wood); for (let k = 0; k <= M; k++) box(X, y0 + k * gh, z, 0.32, 0.028, W + 0.03, C.woodD); for (let k = 0; k <= N; k++) box(X + 0.004, y0, z - W / 2 + k * W / N, 0.3, M * gh + 0.02, 0.026, C.woodD);
    box(X + 0.02, 0, z, 0.26, y0, W - 0.1, C.wood); for (let a = 0; a < N; a++) for (let b = 0; b < M; b++) { const c = z - W / 2 + (a + 0.5) * W / N, n = (r() * 5) | 0; let y = y0 + b * gh + 0.028; for (let k = 0; k < n; k++) { const t = 0.006 + r() * 0.022; box(X + 0.03 - r() * 0.03, y, c, 0.22, t, 0.24 + r() * 0.06, r() < 0.3 ? BRIGHT[(r() * 8) | 0] : 0xf4eedd, (r() - 0.5) * 0.12); y += t + 0.001; } }
    tq(texLetters([{ t: 'MAIL, NOTES, AND DRAWINGS OF DRAGONS' }], { w: 1000, h: 90 }), -10.156, 1.87, z, 1.95, 0.175, -HP); }
  // and on the door's other side, two ideas to hold at once
  [['LOVE', 'THIS DRAFT.', '#1c7a4f'], ['ASK FOR', 'THE NEXT ONE.', '#17357f']].forEach(([a, b, c], k) => framed(texLetters([{ t: a, size: 120 }, { t: b, size: 92 }], { w: 560, h: 420, bg: c, color: '#fdf9ee' }), -10.15, 1.98, -35.35 + k * 1.3, 1.08, 0.81, -HP, { frame: C.woodL, t: 0.03 }));
  // herbs on the windowsills
  for (const [z, s] of [[-34.6, 1], [-38.45, 0.85], [-40.6, 1.1]]) { cyl(-21.72, 0.875, z, 0.05 * s, 0.1 * s, C.terra, { seg: 20, top: 0.066 * s }); foliage(-21.72, 0.875 + 0.17 * s, z, 0.085 * s, 0.1 * s, 0.085 * s, 0x5f9a55, 0.05, 90); }
}
// the chavruta room's tables and walls; built last, like the faculty salon's
function chavrutaTrim() {
  { const rail = (ax, c, a, b, sd, y) => alongWall(ax, c)((a + b) / 2, y, b - a, 0.035, sd * (T / 2 + 0.021), 0.042, C.woodL); rail('x', -44, 10.2, 21.8, 1, 1.15); rail('z', 10, -43.8, -38.8, 1, 1.15); rail('z', 10, -37.2, -32.2, 1, 1.15); }
  const TINT = [0x2f6fa8, 0xc2452f, 0xc9902a, 0x2f8f57], RUG = [0x3b6390, 0xa5493c, 0xb08838, 0x417a5a], SPOT = [[14.2, -40.0], [17.9, -40.0], [14.2, -36.3], [17.9, -36.3]];
  SPOT.forEach(([x, z], i) => {
    const c = TINT[i], dark = new THREE.Color(RUG[i]).multiplyScalar(0.62).getHex(), top = 0.74;
    box(x, 0.002, z, 2.1, 0.008, 2.5, dark); box(x, 0.002, z, 1.96, 0.012, 2.36, 0xe3c48f); box(x, 0.002, z, 1.88, 0.016, 2.28, RUG[i]);
    for (const s of [-1, 1]) { pad(x, 0.452, z + s * 0.74, 0.35, 0.045, 0.35, c);   // a cushion on each chair, a notebook and a pencil for each partner
      const nx = x + 0.1, nz = z + s * 0.23; box(nx, top, nz, 0.16, 0.014, 0.21, s > 0 ? c : 0x17357f, s * 0.08); box(nx, top + 0.014, nz, 0.148, 0.004, 0.198, 0xfbf7ea, s * 0.08); for (let k = 0; k < 5; k++) box(nx, top + 0.018, nz - 0.07 + k * 0.032, 0.11 - (k % 3) * 0.02, 0.0022, 0.002, 0x8f9ab5, s * 0.08); rod([nx + 0.03, top + 0.023, nz - 0.05], [nx + 0.09, top + 0.023, nz + 0.07], 0.004, 0xe0a52c); }
    const t = texAsk(i); box(x + 0.43, top, z, 0.35, 0.15, 0.022, 0xfdf9ee); tq(t, x + 0.43, top + 0.075, z + 0.0165, 0.34, 0.14, 0); tq(t, x + 0.43, top + 0.075, z - 0.0165, 0.34, 0.14, PI);
    framed(texPair(i), 21.85, 1.86, [-42.75, -39.5, -36.5, -33.35][i], 0.86, 1.12, -HP, { frame: c, t: 0.03 });
  });
  const spread = (tex, x, z, w, d, ry, c) => { box(x, 0.74, z, w + 0.03, 0.012, d + 0.03, c, ry); box(x, 0.752, z, w, 0.018, d, 0xf0e6cd, ry); tq(tex, x, 0.774, z, w, d, ry, { rx: -HP }); };
  spread(texWrestle(), 13.85, -40.0, 0.52, 0.36, PI + 0.05, 0x243a6e);
  spread(texGiant(), 17.55, -40.0, 0.52, 0.33, PI - 0.06, 0x8c2f39);
  // history: two columns on one page, and the books it came from
  box(13.86, 0.74, -36.3, 0.46, 0.004, 0.34, 0xfdf9ee, PI + 0.05); tq(texColumns(), 13.86, 0.7485, -36.3, 0.45, 0.33, PI + 0.05, { rx: -HP });
  [[0x35468a, 0.1], [0x8c2f3b, -0.12], [0x2f5a40, 0.3]].forEach(([c, a], k) => { box(13.86, 0.74 + k * 0.03, -36.02, 0.2, 0.028, 0.13, c, a); box(13.86, 0.744 + k * 0.03, -36.02, 0.192, 0.02, 0.134, 0xf0e6cd, a); });
  // science: ice in a bowl of water, and a magnifying glass
  { const x = 17.52, z = -36.3, y = 0.74; box(x, y, z, 0.5, 0.012, 0.36, 0xdfe6ea); cyl(x - 0.06, y + 0.012, z, 0.08, 0.13, 0xcfe4ee, { seg: 32, top: 0.13, b: GL }); cyl(x - 0.06, y + 0.018, z, 0.076, 0.085, 0x7fb9da, { seg: 32, top: 0.112, b: GL });
    [[-0.045, 0.02, 0.3], [0.03, -0.045, 0.9], [0.045, 0.04, 0.1]].forEach(([a, b, q]) => box(x - 0.06 + a, y + 0.078, z + b, 0.045, 0.045, 0.045, 0xf4fbff, [0.12, q, 0.1]));
    cyl(x + 0.15, y + 0.014, z - 0.05, 0.046, 0.01, 0x23232b, { seg: 28 }); cyl(x + 0.15, y + 0.0165, z - 0.05, 0.039, 0.011, 0xd6e8f0, { seg: 28 }); rod([x + 0.15, y + 0.02, z - 0.005], [x + 0.15, y + 0.02, z + 0.11], 0.009, C.wood); }
  // what each shelf holds
  ['מִדְרָשׁ', 'תַּלְמוּד', 'מִשְׁנָה', 'כְּתוּבִים', 'נְבִיאִים', 'תּוֹרָה'].forEach((t, k) => { const y = k * (2.44 / 6) + 0.0175 + (k ? 0 : 0.024); box(16, y - 0.04, -32.516, 0.52, 0.08, 0.012, C.brass); tq(texLetters([{ t, he: 1, weight: 700, size: 62 }], { w: 420, h: 60 * 1.05, bg: '#fdf9ee' }), 16, y, -32.5255, 0.5, 0.0715, PI); });
  // north wall: how to disagree, and what to do with a pomegranate
  framed(texDisagree(), 12.15, 2.02, -32.15, 1.8, 1.44, PI, { frame: C.woodL }); framed(texKeep(), 20.2, 2.02, -32.15, 1.8, 1.44, PI, { frame: C.woodL });
  { const x = 20.0, z = -33.27, y = 0.7, h = (a, b, t) => { cyl(a, y, b, 0.036, 0.04, C.pom, { seg: 28, top: 0.064 }); cyl(a, y + 0.036, b, 0.058, 0.007, 0xf3dcae, { seg: 28 }); for (let k = 0; k < 19; k++) { const q = k * 2.4 + t, d = 0.012 * Math.sqrt(k); ico(a + Math.cos(q) * d, y + 0.044, b + Math.sin(q) * d, 0.0062, 0.005, 0.0062, k % 3 ? 0xc2334a : 0xe0526a, { d: 1 }); } }; h(20.03, -33.31, 0); h(20.37, -33.31, 1); for (let k = 0; k < 7; k++) ico(x + 0.15 + (k * 7 % 5) * 0.026, y + 0.006, z - 0.1 + (k % 3) * 0.02, 0.0065, 0.0055, 0.0065, 0xc2334a, { d: 1 }); }
  // west wall, either side of the door: a mishna for partners, and today's pairs
  framed(texFriend(), 10.15, 1.98, -41.35, 1.9, 1.52, HP, { frame: C.woodD }); framed(texPairs(), 10.15, 1.98, -34.75, 1.9, 1.52, HP, { frame: C.woodL });
  // south wall: the fifth grade's heroes, both sides of each
  tq(texLetters([{ t: 'HEROES: WHAT WE ADMIRE, AND WHAT WE REJECT' }], { w: 1900, h: 120 }), 16, 3.05, -43.844, 5.7, 0.36, 0);
  for (let i = 0; i < 4; i++) framed(texHero(i), 12.4 + i * 2.4, 2.0, -43.85, 1.26, 1.68, 0, { frame: C.woodL, t: 0.035 });
  bench(13.6, -43.4, 0, C.woodL); bench(18.4, -43.4, 0, C.woodL);
  // two reading stands face to face, for partners who think better standing up
  for (const s of [-1, 1]) { const x = 20.6 + s * 0.36, z = -42.0, ry = -s * HP, L = at(x, z, ry), q = L(0, 0), e = [-0.35, ry, 0]; box(x, 0.002, z, 0.42, 0.04, 0.42, C.woodD, ry); box(x, 0.042, z, 0.07, 0.96, 0.07, C.wood, ry); box(q[0], 1.0, q[1], 0.5, 0.028, 0.38, C.wood, [0.35, ry, 0]); const f = L(0, 0.185); box(f[0], 0.945, f[1], 0.5, 0.04, 0.02, C.woodD, [0.35, ry, 0]);
    const b = L(0, 0.0); box(b[0], 1.0295, b[1], 0.34, 0.016, 0.24, s > 0 ? 0x35468a : 0x8c2f3b, [0.35, ry, 0]); const m = L(0, 0.0063); tq(TX.book, m[0], 1.0505, m[1], 0.32, 0.22, ry, { rx: -HP + 0.35 }); }
}
// the hall itself, down the middle: a compass in the floor, the drafts, and somewhere to sit; built last
function hallTrim() {
  tq(texCompass(), 0, 0.012, -5.9, 3.7, 3.7, 0, { rx: -HP, alpha: true });
  // the portrait wall's joinery, and a ledge of crayons
  for (const z of [-2.72, -6.52]) box(3.4, 0, z, 0.2, 2.395, 0.05, C.wood);
  box(3.4, 0, -4.62, 0.19, 0.1, 3.74, 0x17357f); box(3.27, 0.3, -4.62, 0.1, 0.025, 3.5, C.wood);
  for (let k = 0; k < 4; k++) { const z = -3.3 - k * 0.88, c = BRIGHT[(k * 3) % 8]; cyl(3.265, 0.325, z, 0.034, 0.08, c, { seg: 14, facet: 1 }); for (let q = 0; q < 5; q++) { const a = q * 1.26 + k; rod([3.265 + Math.cos(a) * 0.012, 0.335, z + Math.sin(a) * 0.012], [3.265 + Math.cos(a) * 0.026, 0.45 + (q % 2) * 0.012, z + Math.sin(a) * 0.026], 0.0065, BRIGHT[(q + k) % 8]); } }
  // the drafting table: the first draft, the twelfth and the last, laid out in front of the pile
  { const er = 0.22, L = at(-4.3, -5.9, er); [[-0.33, 0.3, 0], [-0.1, 0.32, 1], [0.125, 0.325, 2]].forEach(([a, b, k]) => { const q = L(a, b), ry = er + (k - 1) * -0.05; box(q[0], 0.74, q[1], 0.19, 0.003, 0.235, C.paper, ry); tq(texDraft(k), q[0], 0.7475, q[1], 0.186, 0.231, ry, { rx: -HP }); });
    let q = L(-0.52, 0); const top = 0.74 + 47 * 0.011; tq(texDraft(2), q[0], top + 0.006, q[1], 0.2, 0.27, er, { rx: -HP });
    q = L(-0.52, 0.02); box(q[0], top + 0.007, q[1], 0.2, 0.1, 0.012, 0x17357f, [-0.1, er, 0]); const f = L(-0.52, 0.0245); tq(texLetters([{ t: '47 DRAFTS' }], { w: 400, h: 190, bg: '#17357f', color: '#fbf8ef' }), f[0], top + 0.057, f[1], 0.19, 0.09, er, { rx: -0.1 });
    q = L(0.36, 0.37); const e = L(0.5, 0.3); rod([q[0], 0.747, q[1]], [e[0], 0.747, e[1]], 0.005, 0xe0a52c); q = L(0.62, 0.36); pad(q[0], 0.74, q[1], 0.05, 0.02, 0.028, 0xf0a0a8, 0.5); }
  // what the children noticed today, and a bench to notice from
  easel(3.05, -8.15, faceTo(3.05, -8.15, -0.6, -2.6), texNoticed(), { w: 0.96, ch: 1.02, h: 1.75 });
  bench(3.3, -11.0, -HP, C.woodL); plant(3.25, -9.75, 0.95); plant(3.25, -12.25, 0.95);
  stool(2.35, -2.35);
}
// the front of the school: a doorstep, a mezuzah, flowers, and what children leave outside a door; built last
function frontTrim() {
  const bud = (x, y, z, r, c) => ico(x, y, z, r, r * 0.8, r, c, { facet: 1, b: SN }), Q = rng(2727), ROSES = [0xd8455a, 0xf0a0b0, 0xf6e3c8, 0xc2334a, 0xf2b8c6], GAY = [0xe2574c, 0xf2b33d, 0xf7f3ea, 0xd64f8a, 0x7a5cc0];
  // the step, the mat, the mezuzah, and panels on the blue doors
  box(0, -0.03, 12.47, 3.7, 0.045, 0.96, C.stone); box(0, 0.015, 12.55, 1.5, 0.012, 0.6, 0x8a6a45); tq(texLetters([{ t: 'COME IN' }], { w: 700, h: 270, bg: '#a9835a', color: '#3a2a1c' }), 0, 0.0315, 12.55, 1.42, 0.53, 0, { rx: -HP });
  rod([1.226, 2.0, 12.235], [1.226, 2.25, 12.165], 0.017, 0xc9ced6); ico(1.226, 2.0, 12.235, 0.02, 0.02, 0.02, C.brass); ico(1.226, 2.25, 12.165, 0.02, 0.02, 0.02, C.brass);
  for (const s of [-1, 1]) for (const [y, h] of [[0.2, 0.7], [1.3, 0.95], [2.4, 0.5]]) for (const q of [-1, 1]) { const z = 11.27 + q * 0.27; box(s * 1.1365, y, z, 0.42, h, 0.008, 0x2f55b0, HP, SN); box(s * 1.1295, y + 0.045, z, 0.33, h - 0.09, 0.008, 0x17357f, HP, SN); }
  // slats on the shutters, a box of geraniums under every window
  for (const s of [-1, 1]) for (const u of [3.4, 8.2, 11.6, 15.0, 18.4]) {
    const x = s * u; for (const e of [-1, 1]) for (let k = 0; k < 13; k++) box(x + e * 0.93, 1.05 + k * 0.146, 12.211, 0.48, 0.05, 0.012, 0x7f8da0, 0, SN);
    box(x, 0.65, 12.275, 1.34, 0.2, 0.22, 0x17357f); box(x, 0.66, 12.39, 1.38, 0.03, 0.02, C.brass, 0, SN); foliage(x, 0.93, 12.34, 0.62, 0.1, 0.1, 0x4f9150, 0.075, 150);
    for (let k = 0; k < 18; k++) bud(x - 0.58 + k * 0.068, 0.94 + Q() * 0.13, 12.35 + Q() * 0.09, 0.036, [0xe2574c, 0xf0a0b0, 0xf7f3ea][(k + (u > 5 ? 1 : 0)) % 3]);
  }
  // the same along the sides and the back, with a bed of low shrubs under them (light work, for a visitor who walks round)
  const green = (P, ry, w) => { const [x, z] = P(0.275), [x2, z2] = P(0.39); box(x, 0.55, z, w, 0.2, 0.22, 0x17357f, ry, SN); box(x2, 0.56, z2, w + 0.04, 0.03, 0.02, C.brass, ry, SN); const c = Math.cos(ry), s = Math.sin(ry); for (let k = 0; k < 7; k++) { const u = (k - 3) * w / 7.4; ico(x + u * c, 0.8, z - u * s, 0.13, 0.1, 0.1, k % 2 ? 0x4f9150 : 0x5fa05a, { facet: 1, b: SN }); for (const e of [-1, 1]) bud(x + (u + e * 0.05) * c + s * 0.06, 0.88 + Q() * 0.05, z - (u + e * 0.05) * s + c * 0.06, 0.036, [0xe2574c, 0xf0a0b0, 0xf7f3ea][(k + (e > 0 ? 1 : 0)) % 3]); } };
  const bush = (x, z, k) => { const g = [0x4f8f4c, 0x5d9b50, 0x45804a][k % 3], m = COARSE ? 26 : 56; tris(uBall(2), MX(x, 0.17, z, 0.28, 0.28, 0.25, 0), new THREE.Color(g).multiplyScalar(0.8).getHex(), SN, UNIT_N.ball2); for (let i = 0; i < m; i++) { const v = 1 - 1.35 * (i + 0.5) / m, a = i * 2.4 + k, c = Math.sqrt(1 - v * v), nx = Math.cos(a) * c, nz = Math.sin(a) * c; leafCard(x + nx * 0.29, 0.17 + v * 0.29, z + nz * 0.26, nx, v, nz, COARSE ? 0.17 : 0.13, g, 0.8 + 0.3 * Q() + 0.15 * v); } if (k % 2) for (let q = 0; q < 4; q++) bud(x + Math.cos(q * 1.6 + k) * 0.19, 0.4, z + Math.sin(q * 1.6 + k) * 0.17, 0.045, [0xf7f3ea, 0xf0a0b0, 0x8a6cc9][Math.floor(k / 2) % 3]); };
  for (const s of [-1, 1]) {
    for (const z of [9, 5.5, 2, -3, -8.7, -13, -17.3, -23.5, -26.5, -29.5, -35, -38, -41, -47.5, -51, -54.5]) if (s < 0 || z !== PDOOR) green(d => [s * (22 + d), z], s * HP, 1.36);
    for (const [a, b] of s < 0 ? [[-57.6, 11.8]] : [[-57.6, -19.6], [-15.0, 11.8]]) { box(s * 22.6, -0.02, (a + b) / 2, 0.74, 0.08, b - a - 0.02, 0x5a4232, 0, SN); box(s * 23.0, -0.02, (a + b) / 2, 0.08, 0.12, b - a, C.stone, 0, SN); const n = Math.round((b - a) / 1.15); for (let k = 0; k < n; k++) bush(s * 22.6, a + (k + 0.5) * (b - a) / n, k); }
    for (const x of [6, 13, 16.5, 20]) green(d => [s * x, -58 - d], PI, x === 6 ? 2 : 1.36);
  }
  box(0, -0.02, -58.6, 43.98, 0.08, 0.74, 0x5a4232, 0, SN); box(0, -0.02, -59.0, 44, 0.12, 0.08, C.stone, 0, SN); for (let k = 0; k < 38; k++) bush(-21.4 + k * 1.157, -58.6, k);
  // climbing roses at the corners of the porch, and over its windows
  for (const s of [-1, 1]) [[4.8, 0.3], [4.86, 0.85], [4.78, 1.4], [4.86, 1.95], [4.8, 2.5], [4.74, 3.0], [4.45, 3.38], [3.95, 3.44], [3.45, 3.4], [2.95, 3.44], [2.55, 3.36]].forEach(([x, y], k, A) => {
    if (k) rod([s * A[k - 1][0], A[k - 1][1], 12.3], [s * x, y, 12.3], 0.018, 0x6b5137); foliage(s * x, y, 12.32, k > 5 ? 0.32 : 0.19, k > 5 ? 0.17 : 0.32, 0.1, 0x4f9150, 0.115, 70); for (let q = 0; q < 6; q++) bud(s * x + (k > 5 ? (q - 2.5) * 0.1 : ((q % 3) - 1) * 0.085), y + (k > 5 ? ((q % 3) - 1) * 0.07 : (q - 2.5) * 0.09) + Q() * 0.03, 12.395 + Q() * 0.02, 0.047, ROSES[(q + k) % 5]); });
  // lavender along the wings; it is low enough to step through, so that it is the wall that stops a walker
  for (const s of [-1, 1]) { box(s * 13.6, -0.02, 12.72, 14.6, 0.09, 0.98, 0x5a4232); box(s * 13.6, -0.02, 13.24, 14.7, 0.13, 0.08, C.stone); box(s * 6.27, -0.02, 12.74, 0.08, 0.13, 0.94, C.stone); box(s * 20.93, -0.02, 12.74, 0.08, 0.13, 0.94, C.stone);
    for (let k = 0; k < 27; k++) { const x = s * (6.65 + k * 0.535), z = 12.68 + (k % 2) * 0.16; ico(x, 0.17, z, 0.23, 0.17, 0.2, 0x7d9c84, { facet: 1, d: 1, b: SN, rot: [0, k, 0] }); ico(x + 0.09, 0.24, z + 0.05, 0.15, 0.13, 0.14, 0x8fae95, { facet: 1, d: 1, b: SN, rot: [0, k * 2, 0] });
      for (let q = 0; q < 8; q++) { const a = q * 0.79 + k, d = 0.06 + (q % 3) * 0.05; ico(x + Math.cos(a) * d, 0.4 + (q % 4) * 0.03, z + Math.sin(a) * d, 0.021, 0.115, 0.021, q % 2 ? 0x8a6cc9 : 0x6f55b0, { facet: 1, b: SN, rot: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] }); } } }
  // the walk: a stone edge, a ribbon of flowers under each hedge, and the hedges' ends clipped round
  for (const s of [-1, 1]) { box(s * 1.73, -0.03, 25.2, 0.07, 0.07, 16.4, C.stone); box(s * 1.86, -0.02, 25.2, 0.17, 0.09, 16.3, 0x3f7a45, 0, SN);
    for (let k = 0; k < 118; k++) bud(s * (1.83 + (k % 2) * 0.06), 0.1 + (k % 3) * 0.022, 17.2 + k * 0.137, 0.05, GAY[Math.floor(k / 4) % 5]);
    for (const z of [17.32, 33.08]) foliage(s * 2.25, 0.82, z, 0.36, 0.36, 0.36, 0x4c8a4c, 0.11, 420); }
  // two round beds of roses
  for (const s of [-1, 1]) { const X = s * 4.5, Z = 19.0; cyl(X, -0.02, Z, 1.18, 0.15, C.stone, { seg: 48 }); cyl(X, 0.13, Z, 1.06, 0.012, 0x5a4232, { seg: 48 });
    for (let k = 0; k < 8; k++) { const a = k / 7 * TAU, d = k === 7 ? 0 : 0.68, x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d, h = k === 7 ? 0.62 : 0.42; foliage(x, h, z, 0.31, 0.27, 0.31, 0x4a8a4a, 0.11, 130); for (let q = 0; q < 9; q++) { const b = q * 2.4 + k, e = 0.31 * Math.sqrt((q + 0.5) / 9), px = x + Math.cos(b) * e, pz = z + Math.sin(b) * e, py = h + 0.27 * Math.sqrt(1 - e * e / 0.12); ico(px, py, pz, 0.058, 0.042, 0.058, ROSES[(k + (s > 0 ? 0 : 2)) % 5], { facet: 1, b: SN }); ico(px, py + 0.026, pz, 0.03, 0.028, 0.03, 0xa81f30, { facet: 1, b: SN }); } }
    const sx = s * 3.42, sz = 20.05, ry = faceTo(sx, sz, 0.4, 24.5), L = at(sx, sz, ry); for (const e of [-1, 1]) { const p = L(e * 0.3, 0); box(p[0], 0, p[1], 0.03, 0.5, 0.03, C.greenD, ry); } plaque('ROSE IS A ROSE', L(0, 0.012)[0], 0.62, L(0, 0.012)[1], 0.86, 0.32, ry, { he: 'וֶרֶד', w: 720, h: 268 }); }
  // bicycles at their rack
  { const Z = 15.1; for (let k = 0; k < 4; k++) { const x = 3.72 + k * 0.6; tube([[x, 0, Z - 0.35], [x, 0.62, Z - 0.33], [x, 0.72, Z - 0.2], [x, 0.72, Z + 0.0], [x, 0.62, Z + 0.13], [x, 0, Z + 0.15]], 0.02, C.greenD); } for (const z of [Z - 0.35, Z + 0.15]) box(4.62, -0.01, z, 2.0, 0.03, 0.06, C.greenD);
    [[4.02, 0xe2574c, 1], [4.62, 0x1f8f95, 0.86], [5.22, 0xf2b33d, 0.94]].forEach(([x, c, k], i) => bicycle(x, Z + 0.12, HP + [0.06, -0.05, 0.08][i], k, c, i)); }
  // a small library on a post, for the street
  { const x = -4.55, z = 15.2, ry = faceTo(x, z, 0.4, 24), L = at(x, z, ry), put = (lx, lz, y, w, h, d, c, r) => { const p = L(lx, lz); box(p[0], y, p[1], w, h, d, c, r || ry); };
    put(0, 0, 0, 0.1, 0.92, 0.1, C.wood); put(0, 0, 0.92, 0.72, 0.035, 0.42, C.blue); put(0, -0.19, 0.955, 0.68, 0.52, 0.025, C.blue); for (const e of [-1, 1]) put(e * 0.33, 0, 0.955, 0.025, 0.52, 0.36, C.blue); put(0, 0.005, 1.2, 0.63, 0.02, 0.34, C.woodL); put(0, 0, 1.475, 0.72, 0.03, 0.42, C.blue);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 11; k++) { const h = 0.17 + (k * 7 % 4) * 0.012; put(-0.27 + k * 0.052, 0.0, r ? 1.22 : 0.955, 0.042, h, 0.2, BRIGHT[(k * 3 + r) % 8], ry); }
    for (const e of [-1, 1]) { const p = L(0, e * 0.135); box(p[0], 1.55, p[1], 0.8, 0.025, 0.34, 0xc2452f, [e * 0.5, ry, 0]); }
    const f = L(0, 0.215); plaque('TAKE A BOOK, LEAVE A BOOK', f[0], 0.74, f[1], 0.78, 0.2, ry, { w: 1024, h: 262 }); }
  // the chalkboard by the path
  { const x = 2.0, z = 14.7, ry = faceTo(x, z, 0.4, 24), L = at(x, z, ry), a = 0.2, h = 0.98, t = texSandwich(); for (const s of [1, -1]) { const p = L(0, s * 0.2); box(p[0], 0, p[1], 0.66, h, 0.024, C.wood, [-s * a, ry, 0]); const d = 0.0165, c = L(0, s * (0.2 - Math.sin(a) * h / 2 + Math.cos(a) * d)); tq(t, c[0], Math.cos(a) * h / 2 + Math.sin(a) * d, c[1], 0.58, 0.88, s > 0 ? ry : ry + PI, { rx: -a }); } }
  // the gate, standing open to the street, and a word on each pier
  for (const s of [-1, 1]) { const x = s * 1.96; for (const y of [0.18, 1.0, 1.72]) box(x, y, 35.15, 0.03, 0.04, 1.5, C.greenD); for (let k = 0; k < 11; k++) { const z = 34.42 + k * 0.146, top = 1.95 + 0.22 * Math.sin(k / 10 * PI); rod([x, 0.08, z], [x, top, z], 0.011, C.greenD); ico(x, top + 0.02, z, 0.017, 0.045, 0.017, C.brass, { facet: 1 }); } }
  plaque('GO IN PEACE', 2.3, 1.55, 33.69, 0.56, 0.36, PI, { he: 'צֵאתְכֶם לְשָׁלוֹם', w: 720, h: 460 }); plaque('GO IN PEACE', -2.3, 1.55, 33.69, 0.56, 0.36, PI, { he: 'צֵאתְכֶם לְשָׁלוֹם', w: 720, h: 460 });
  plaque('COME IN PEACE', 2.3, 1.55, 34.31, 0.56, 0.36, 0, { he: 'בּוֹאֲכֶם לְשָׁלוֹם', w: 720, h: 460 }); plaque('THE STEIN SCHOOL', -2.3, 1.55, 34.31, 0.56, 0.36, 0, { w: 720, h: 460 });
}
// a child's bicycle, k its size; it stands along ry's own x
function bicycle(x, z, ry, k, c, kind) {
  const L = at(x, z, ry), P = (u, y, d) => { const p = L(u * k, (d || 0) * k); return [p[0], y * k, p[1]]; }, R0 = 0.235;
  for (const u of [-0.4, 0.42]) { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, b = (i + 1.08) / 18 * TAU; rod(P(u + Math.cos(a) * R0, 0.25 + Math.sin(a) * R0), P(u + Math.cos(b) * R0, 0.25 + Math.sin(b) * R0), 0.017 * k, C.ink); } for (let i = 0; i < 4; i++) { const a = i / 4 * PI + 0.2; rod(P(u - Math.cos(a) * R0, 0.25 - Math.sin(a) * R0), P(u + Math.cos(a) * R0, 0.25 + Math.sin(a) * R0), 0.003, 0xb9c0c8); } rod(P(u, 0.25, -0.04), P(u, 0.25, 0.04), 0.014 * k, 0x8b929b); }
  for (const [a, b] of [[[-0.05, 0.24], [-0.16, 0.6]], [[-0.05, 0.24], [0.29, 0.58]], [[-0.15, 0.55], [0.28, 0.64]], [[-0.4, 0.25], [-0.15, 0.55]], [[-0.4, 0.25], [-0.05, 0.24]], [[0.27, 0.74], [0.42, 0.25]]]) rod(P(...a), P(...b), 0.016 * k, c);
  rod(P(-0.16, 0.6), P(-0.18, 0.68), 0.011 * k, 0x8b929b); { const p = P(-0.19, 0.67); pad(p[0], p[1], p[2], 0.2 * k, 0.045 * k, 0.11 * k, C.ink, ry); }
  rod(P(0.26, 0.76, -0.2), P(0.26, 0.76, 0.2), 0.011 * k, 0x8b929b); for (const e of [-1, 1]) rod(P(0.26, 0.76, e * 0.13), P(0.25, 0.76, e * 0.22), 0.018 * k, C.ink);
  rod(P(-0.05, 0.24, -0.07), P(-0.05, 0.24, 0.07), 0.012 * k, 0x8b929b); for (const e of [-1, 1]) { const q = P(-0.05 + e * 0.09, 0.2 - e * 0.05, e * 0.09); rod(P(-0.05, 0.24, e * 0.055), P(-0.05 + e * 0.09, 0.2 - e * 0.05, e * 0.055), 0.008 * k, 0x8b929b); box(q[0], q[1], q[2], 0.07 * k, 0.018, 0.06 * k, C.ink, ry); }
  if (kind === 0) { const p = P(0.41, 0.62); box(p[0], p[1], p[2], 0.17 * k, 0.13 * k, 0.24 * k, 0xc79a5a, ry); ico(p[0], p[1] + 0.15 * k, p[2], 0.05, 0.035, 0.05, 0xe2574c, { d: 1 }); }   // a basket
  if (kind === 1) for (const e of [-1, 1]) for (let i = 0; i < 4; i++) rod(P(0.25, 0.76, e * 0.225), P(0.24 - i * 0.02, 0.64, e * (0.225 + (i % 2) * 0.03)), 0.004, [0xe2574c, 0xf2b33d, 0xf7f3ea, 0xd64f8a][i]);   // streamers
  if (kind === 2) for (const e of [-1, 1]) { const a = P(-0.4, 0.25, e * 0.05), b = P(-0.42, 0.07, e * 0.17); rod(a, b, 0.008, 0x8b929b); cyl(b[0], 0.0, b[2], 0.012, 0.01, C.ink); const w = [Math.sin(ry), Math.cos(ry)]; rod([b[0] - w[0] * 0.012, 0.055, b[2] - w[1] * 0.012], [b[0] + w[0] * 0.012, 0.055, b[2] + w[1] * 0.012], 0.055, C.ink); }   // training wheels
}
// what is on the school's own roofs: seams in the zinc, a kitchen garden, a sukkah, and panels for the sun
function roofTrim() {
  const y0 = H + 0.21, yb = H + 0.19, yt = yb + 1.7, Q = rng(613);
  const seam = (a, b, n, wx, wz) => { const m = [(a[0] + b[0]) / 2]; void m; const p = (e, s, u) => [e[0] + wx * s + n[0] * u, e[1] + n[1] * u, e[2] + wz * s + n[2] * u]; quad3(p(a, -0.035, 0), p(a, 0, 0.06), p(b, 0, 0.06), p(b, -0.035, 0), C.zincD, SN); quad3(p(a, 0, 0.06), p(a, 0.035, 0), p(b, 0.035, 0), p(b, 0, 0.06), C.zincD, SN); };
  for (const s of [-1, 1]) {
    for (let k = 1; k < 17; k++) { const u = 5.25 + k * 0.985; if (Math.abs(u - 9.9) > 0.66 && Math.abs(u - 16.7) > 0.66 && u < 20.9) seam([s * u, yb, 12], [s * u, yt, 11], [0, 0.5, 0.86], 1, 0); }
    for (let k = 1; k < 11; k++) { const z = 0.6 + k * 1.0; if (z > 1.05) { if (s > 0) seam([22, yb, z], [21, yt, z], [0.86, 0.5, 0], 0, -1); else seam([-22, yb, z], [-21, yt, z], [-0.86, 0.5, 0], 0, 1); } }
    for (const z of [1, 11]) box(s * 13.1, yt - 0.03, z, 15.9, 0.1, 0.14, C.zincD, 0, SN); box(s * 21, yt - 0.03, 6, 0.14, 0.1, 10.2, C.zincD, 0, SN);
    for (const x of [8.4, 10.8, 16.0, 18.4]) for (const z of [3.6, 8.4]) { box(s * x, yt, z, 1.16, 0.14, 1.5, C.zincD, 0, SN); quad3([s * x - 0.5, yt + 0.16, z + 0.67], [s * x + 0.5, yt + 0.16, z + 0.67], [s * x + 0.5, yt + 0.16, z - 0.67], [s * x - 0.5, yt + 0.16, z - 0.67], 0xffffff, WL); }
  }
  // rails round the two roofs people use
  const rail = (x1, z1, x2, z2) => { for (const [a, b, c, d] of [[x1, z1, x2, z1], [x2, z1, x2, z2], [x2, z2, x1, z2], [x1, z2, x1, z1]]) { for (const h of [0.5, 0.95]) rod([a, y0 + h, b], [c, y0 + h, d], 0.022, C.greenD, SN); for (let k = 0; k < 6; k++) { const t = k / 6; rod([a + (c - a) * t, y0, b + (d - b) * t], [a + (c - a) * t, y0 + 1.0, b + (d - b) * t], 0.026, C.greenD, SN); } } };
  // the kitchen garden, over the west side of the courtyard
  { const X = -16, Z = -26; box(X, y0 + 0.02, Z, 10.4, 0.08, 10.4, 0xb99368); for (let k = 0; k < 20; k++) box(X, y0 + 0.103, Z - 4.94 + k * 0.52, 10.4, 0.006, 0.03, 0x9a764e, 0, SN); rail(X - 5.2, Z - 5.2, X + 5.2, Z + 5.2); const y = y0 + 0.1;
    [[-3.3, -3.4, 0x6fae4f], [0, -3.4, 0x9ac65a], [3.3, -3.4, 0x4f8f4a], [-3.3, 1.0, 0x8fbf6a], [-3.3, 3.5, 0x5d9b4e], [0, 3.5, 0x79b356]].forEach(([dx, dz, c], b) => { box(X + dx, y, Z + dz, 2.5, 0.42, 1.3, C.wood); box(X + dx, y + 0.42, Z + dz, 2.34, 0.02, 1.14, 0x4a3526, 0, SN);
      for (let k = 0; k < 15; k++) { const px = X + dx - 0.98 + (k % 5) * 0.49, pz = Z + dz - 0.36 + Math.floor(k / 5) * 0.36, r = 0.15 + Q() * 0.05; ico(px, y + 0.5, pz, r, r * (b % 2 ? 1.5 : 0.8), r, c, { facet: 1, d: 1, b: SN }); if (b % 3 === 1) ico(px + 0.1, y + 0.66, pz + 0.08, 0.05, 0.05, 0.05, 0xd8432f, { facet: 1, b: SN }); } });
    for (const [dx, dz] of [[3.0, 0.6], [3.9, 0.6]]) { box(X + dx, y, Z + dz, 0.5, 0.18, 0.5, C.woodD); for (let k = 0; k < 3; k++) box(X + dx, y + 0.18 + k * 0.24, Z + dz, 0.56 - k * 0.02, 0.22, 0.56 - k * 0.02, [0xf2c14e, 0xf7f3ea, 0x6fa8d6][k]); box(X + dx, y + 0.9, Z + dz, 0.64, 0.05, 0.64, C.zinc); }   // beehives
    box(X + 3.3, y, Z + 3.6, 2.0, 2.15, 1.5, C.plaster); box(X + 3.3, y + 2.15, Z + 3.6, 2.2, 0.1, 1.7, C.zinc); box(X + 2.29, y, Z + 3.6, 0.03, 1.95, 0.85, C.blue, 0, SN); }   // the head of the stair
  // the sukkah, on the roof behind the salon
  { const X = -16, Z = -51; box(X, y0 + 0.02, Z, 10.4, 0.08, 10.4, 0xb99368); rail(X - 5.2, Z - 5.2, X + 5.2, Z + 5.2); const y = y0 + 0.1, cx = X - 0.6, cz = Z + 2.7;
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(cx + a * 2.4, y, cz + b * 1.6, 0.1, 2.3, 0.1, C.woodL); for (const b of [-1, 1]) box(cx, y + 2.3, cz + b * 1.6, 5.1, 0.1, 0.1, C.woodL); for (const a of [-1, 1]) box(cx + a * 2.4, y + 2.4, cz, 0.1, 0.1, 3.5, C.woodL);
    for (let k = 0; k < 10; k++) { box(cx - 2.13 + k * 0.473, y + 0.1, cz - 1.6, 0.473, 2.1, 0.02, k % 2 ? 0xf7f3ea : 0x6fa8d6); if (k < 6) box(cx - 2.4, y + 0.1, cz - 1.3 + k * 0.52, 0.02, 2.1, 0.52, k % 2 ? 0xf2b33d : 0xf7f3ea); }
    for (let k = 0; k < 13; k++) { box(cx - 2.5 + k * 0.415, y + 2.52, cz, 0.05, 0.04, 3.9, 0x8a6a45, [0, Q() * 0.12 - 0.06, 0], SN); for (let q = 0; q < 4; q++) ico(cx - 2.5 + k * 0.415 + Q() * 0.1, y + 2.6, cz - 1.5 + q * 0.95 + Q() * 0.3, 0.13, 0.03, 0.42, q % 2 ? 0x5d9457 : 0x7fae5c, { facet: 1, b: SN, rot: [0, Q() - 0.5, 0] }); }
    box(cx, y + 0.7, cz, 3.2, 0.06, 0.9, 0xf7f3ea); for (const a of [-1, 1]) { box(cx + a * 1.4, y, cz, 0.08, 0.7, 0.7, C.wood); box(cx, y + 0.42, cz + a * 0.85, 3.0, 0.05, 0.3, C.wood); for (const e of [-1, 1]) box(cx + e * 1.3, y, cz + a * 0.85, 0.06, 0.42, 0.26, C.wood); }
    for (let k = 0; k < 7; k++) ico(cx - 1.8 + k * 0.6, y + 2.12, cz + (k % 2 ? 0.5 : -0.5), 0.09, 0.09, 0.09, [0xa3242c, 0xf2b33d, 0xef8a3c][k % 3], { facet: 1, d: 1, b: SN }); }
  // the sun's work, over the east side
  for (const Z of [-26, -51]) for (const dz of [-3.1, -1.6, 1.6, 3.1]) for (let k = 0; k < 4; k++) { const x = 14.2 + k * 2.05, z = Z + dz; box(x, y0 + 0.3, z, 1.9, 0.05, 1.15, 0x1d2f55, [0.5, 0, 0], SN); for (const e of [-1, 1]) box(x + e * 0.8, y0, z - 0.42, 0.05, 0.52, 0.05, C.zincD, 0, SN);
    for (let q = 0; q < 3; q++) box(x - 0.475 + q * 0.475, y0 + 0.306, z, 0.012, 0.05, 1.1, 0x8fa3c4, [0.5, 0, 0], SN); }
}
// One house of the quarter, a front w wide whose middle is (x, z), looking along ry; n floors above the street.
// o.fine: near enough for shutters, balconies, dormers and a shop; o.seen: how many upper floors show windows; o.end: the side (-1 or 1) that is a corner; o.cast: it throws a shadow (only the south side of the street does: the others would take the school's evening sun).
function maison(x, z, ry, w, dep, n, o) {
  const L = at(x, z, ry), Q = o.Q, h = 3.7 + n * 3.05, b = o.cast ? S : SN, col = [0xe6dbc5, 0xdfd2b9, 0xebe2cf, 0xd9ccb4, 0xe9dcc8][Math.floor(Q() * 5)], roof = [0x7d8a98, 0x717f8d, 0x8a97a5][Math.floor(Q() * 3)], mid = L(0, -dep / 2);
  const q = (lx, y, qw, qh, out, c, B) => { const p = L(lx - qw / 2, out), r = L(lx + qw / 2, out); quad3([p[0], y, p[1]], [r[0], y, r[1]], [r[0], y + qh, r[1]], [p[0], y + qh, p[1]], c, B || SN); };
  const bx = (lx, y, lz, bw, bh, bd, c, B) => { const p = L(lx, lz); box(p[0], y, p[1], bw, bh, bd, c, ry, B || SN); };
  box(mid[0], 0, mid[1], w, h, dep, col, ry, b); bx(0, h, -dep / 2, w, 0.34, dep + 0.7, C.stone, b);
  // the steep zinc roof
  const y1 = h + 0.34, y2 = y1 + 2.7, i = 1.0, P = (lx, y, lz) => { const p = L(lx, lz); return [p[0], y, p[1]]; }, e = w / 2, f = 0.1, r = -dep - 0.1;
  quad3(P(-e, y1, f), P(e, y1, f), P(e, y2, f - i), P(-e, y2, f - i), roof, b); quad3(P(e, y1, r), P(-e, y1, r), P(-e, y2, r + i), P(e, y2, r + i), roof, b); quad3(P(-e, y2, f - i), P(e, y2, f - i), P(e, y2, r + i), P(-e, y2, r + i), 0x93a0ad, b);
  quad3(P(e, y1, f), P(e, y1, r), P(e, y2, r + i), P(e, y2, f - i), col, b); quad3(P(-e, y1, r), P(-e, y1, f), P(-e, y2, f - i), P(-e, y2, r + i), col, b);
  { const s = Q() < 0.5 ? -1 : 1; bx(s * (e - 0.4), y2 - 0.6, -dep / 2, 0.62, 2.0, 2.6, 0xc9a37f, b); for (let k = 0; k < (o.fine ? 5 : 3); k++) { const p = L(s * (e - 0.4), -dep / 2 - 1.0 + k * (o.fine ? 0.5 : 1)); cyl(p[0], y2 + 1.4, p[1], 0.14, 0.5, C.terra, { facet: 1, seg: 5, top: 0.1, b: SN }); } }
  const m = Math.max(3, Math.round(w / 2.5)), g = w / m, lit = () => Q() < 0.42 ? WL : WD, sh = [0xb9c0c4, 0xaeb9b4, 0xc7c3b8][Math.floor(Q() * 3)];
  for (let k = 0; k < m; k++) { const lx = -e + (k + 0.5) * g;
    if (o.fine) { bx(lx, y1 + 0.35, -0.45, 1.05, 1.5, 1.0, C.plaster); bx(lx, y1 + 1.85, -0.42, 1.25, 0.12, 1.2, C.zincD); q(lx, y1 + 0.5, 0.68, 1.15, 0.1, 0xffffff, lit()); } else q(lx, y1 + 0.5, 0.8, 1.2, 0.12, 0xffffff, lit());
    for (let u = Math.max(0, n - (o.seen || n)); u < n; u++) { const y = 4.0 + u * 3.05; if (o.fine) { q(lx, y - 0.04, 1.32, 2.28, 0.05, 0xf4eee1); for (const s of [-1, 1]) q(lx + s * 0.86, y, 0.38, 2.16, 0.08, sh); } q(lx, y, 1.08, 2.14, 0.1, 0xffffff, lit()); if (o.fine) { q(lx, y, 0.06, 2.14, 0.14, 0xf4eee1); q(lx, y + 1.45, 1.08, 0.06, 0.14, 0xf4eee1); if (u !== 0 && u !== n - 1) for (const t of [0.12, 0.5, 0.88]) q(lx, y + t, 1.2, 0.05, 0.2, 0x3a3f48); } } }
  if (o.end) for (let u = Math.max(0, n - (o.seen || n)); u < n; u++) for (let k = 0; k < 4; k++) { const y = 4.0 + u * 3.05, zc = -1.8 - k * (dep - 3.6) / 3, X = o.end * (e + 0.08), a = P(X, y, zc + o.end * 0.52), c = P(X, y, zc - o.end * 0.52); quad3(a, c, [c[0], y + 2.1, c[2]], [a[0], y + 2.1, a[2]], 0xffffff, lit()); }
  if (!o.fine) { if (o.seen > 3) { for (let k = 0; k < m; k++) q(-e + (k + 0.5) * g, 0.9, 1.1, 2.2, 0.1, 0xffffff, lit()); bx(0, 3.55, 0.05, w - 0.06, 0.16, 0.3, C.stone); if (o.end) { const p = L(o.end * (e + 0.01), -dep / 2); box(p[0], 3.55, p[1], 0.3, 0.16, dep - 0.2, C.stone, ry, SN); for (let k = 0; k < 4; k++) { const zc = -1.8 - k * (dep - 3.6) / 3, X = o.end * (e + 0.08), a = P(X, 0.9, zc + o.end * 0.54), c = P(X, 0.9, zc - o.end * 0.54); quad3(a, c, [c[0], 3.1, c[2]], [a[0], 3.1, a[2]], 0xffffff, lit()); } } } return; }
  for (const u of [0, n - 1]) { const y = 3.86 + u * 3.05; bx(0, y, 0.38, w - 0.5, 0.12, 0.76, C.stone); bx(0, y + 0.98, 0.72, w - 0.5, 0.05, 0.05, 0x3a3f48); bx(0, y + 0.2, 0.72, w - 0.5, 0.04, 0.04, 0x3a3f48); for (let k = 0; k * 0.2 < w - 0.6; k++) q(-e + 0.3 + k * 0.2, y + 0.12, 0.035, 0.86, 0.72, 0x3a3f48); }
  // the street floor: a painted shop front under its awning, or a house door between tall windows
  if (o.shop) { const [c, a1, name] = o.shop, sw = w - 1.6; bx(0, 0, 0.1, sw, 3.5, 0.24, c, b); for (const s of [-1, 1]) q(s * (sw / 4 + 0.35), 0.75, sw / 2 - 1.1, 1.85, 0.26, 0xffffff, WL); q(0, 0.12, 0.95, 2.48, 0.26, 0xffffff, WL); for (const s of [-1, 1]) for (const t of [-1, 1]) q(s * (sw / 4 + 0.35) + t * (sw / 2 - 1.1) / 6, 0.75, 0.06, 1.85, 0.3, c);
    if (name) { const p = L(0, 0.235); tq(texLetters([{ t: name }], { w: 1024, h: 110, bg: '#' + c.toString(16).padStart(6, '0'), color: '#f7e9c2' }), p[0], 3.13, p[1], Math.min(sw, 6.2), Math.min(sw, 6.2) * 110 / 1024, ry); }
    const st = Math.round(sw / 0.6); for (let k = 0; k < st; k++) { const u0 = -sw / 2 + k * sw / st, u1 = u0 + sw / st, cc = k % 2 ? 0xf7f1e2 : a1; quad3(P(u0, 2.3, 1.75), P(u1, 2.3, 1.75), P(u1, 2.86, 0.24), P(u0, 2.86, 0.24), cc, SN); quad3(P(u1, 2.285, 1.75), P(u0, 2.285, 1.75), P(u0, 2.845, 0.24), P(u1, 2.845, 0.24), cc, SN); quad3(P(u0, 2.06, 1.76), P(u1, 2.06, 1.76), P(u1, 2.3, 1.76), P(u0, 2.3, 1.76), cc, SN); } }
  else for (let k = 0; k < m; k++) { const lx = -e + (k + 0.5) * g; if (k === Math.floor(m / 2)) { q(lx, 0, 1.7, 3.1, 0.05, 0xf4eee1); q(lx, 0, 1.4, 2.9, 0.1, [0x1e4f37, 0x1f3f95, 0x7a2f3a][Math.floor(Q() * 3)]); } else { q(lx, 0.85, 1.32, 2.3, 0.05, 0xf4eee1); q(lx, 0.92, 1.08, 2.14, 0.1, 0xffffff, lit()); } }
}
// The quarter round the school: four streets, their houses and shops, the roofs of Paris behind them, and the tower
function quarter() {
  const Q = rng(1903), ROAD = 0x8b8d92, WALK = 0xcfc7b6, SHOPS = [[0x1e4f37, 0x2a6a4a], [0x7a2f3a, 0xb23e38], [0x1f3f95, 0x3d6fc4], [0x8a5a2b, 0xe0a13c], [0x2f5d66, 0x3f9a9a], [0x5b3a6b, 0x9b6cc9]], X0 = -61, X1 = -54, X2 = 58, X3 = 65, Z0 = -90, Z1 = -82, Z2 = 51.5, Z3 = 60, FX = 250, ZN = -290, ZS = 190;
  const slab = (a, b, c, d, y, col) => box((a + c) / 2, -0.3, (b + d) / 2, c - a, 0.3 + y, d - b, col, 0, SN);
  // roads, and pavements a kerb higher
  slab(-FX, Z2, FX, Z3, 0.03, ROAD); slab(-FX, Z0, FX, Z1, 0.03, ROAD); for (const [a, b] of [[X0, X1], [X2, X3]]) { slab(a, Z1, b, Z2, 0.03, ROAD); slab(a, Z3, b, ZS, 0.03, ROAD); slab(a, ZN, b, Z0, 0.03, ROAD); }
  for (const [a, b] of [[-FX, X0], [X1, X2], [X3, FX]]) { slab(a, Z3, b, ZS, 0.15, WALK); slab(a, ZN, b, Z0, 0.15, WALK); } slab(-FX, Z1, X0, Z2, 0.15, WALK); slab(X3, Z1, FX, Z2, 0.15, WALK);
  slab(X1, 48, X2, Z2, 0.15, WALK); slab(X1, Z1, X2, Z1 + 2.2, 0.15, WALK); slab(X1, Z1 + 2.2, X1 + 3, 48, 0.15, WALK); slab(X2 - 2, Z1 + 2.2, X2, 48, 0.15, WALK);
  for (let k = 0; k < 9; k++) slab(-3.2 + k * 0.8 - 0.2, Z2 + 0.3, -3.2 + k * 0.8 + 0.2, Z3 - 0.3, 0.055, 0xf0ece2);   // the crossing at the gate
  for (let x = -48; x < 55; x += 6) if (Math.abs(x) > 5) slab(x, 55.68, x + 2.4, 55.82, 0.055, 0xf0ece2);
  // a street of houses: from u0 to u1, first those near enough to look at, then only roofs and top floors
  const NAMES = { S: ['LIBRAIRIE', 'FROMAGERIE', 'CHOCOLATIER', 'CAFÉ DE FLEURUS', 'BOULANGERIE', 'FLEURISTE', 'JOUETS'] };
  const row = (u0, u1, place, o) => { const N = Math.round((u1 - u0) / 14.6); let u = u0; for (let k = 0; k < N; k++) { const w = k === N - 1 ? u1 - u : (u1 - u0) / N + (Q() - 0.5) * 2.4, [x, z, ry, flip] = place(u + w / 2), first = k === 0, last = k === N - 1, s = SHOPS[Math.floor(Q() * 6)], n = 3 + Math.floor(Q() * 2.6);
    const nm = o.names && o.names[flip > 0 ? k : N - 1 - k]; maison(x, z, ry, w - 0.02, 12, n, { Q, fine: o.fine, cast: o.cast, seen: o.seen, end: (first ? -flip : last ? flip : 0), shop: o.fine && (nm || Q() < 0.55) ? [s[0], s[1], nm] : 0 }); u += w; } };
  const S1 = 66, N1 = -98, W1 = -66, E1 = 70;
  row(-50, 52, u => [u, S1, PI, -1], { fine: 1, names: NAMES.S, cast: 1 }); row(-50, 52, u => [u, N1, 0, 1], { fine: 1 }); row(-78, 47, u => [W1, u, HP, -1], { fine: 1 }); row(-78, 47, u => [E1, u, -HP, 1], { fine: 1 });
  for (let k = 0; k < 5; k++) { const d = k * 31, far = { seen: 2 };
    if (k) { row(-50, 52, u => [u, N1 - d, 0, 1], far); row(-78, 47, u => [W1 - d, u, HP, -1], far); row(-78, 47, u => [E1 + d, u, -HP, 1], far); }
    row(-240, -70, u => [u, N1 - d, 0, 1], { seen: k ? 2 : 4 }); row(74, 240, u => [u, N1 - d, 0, 1], { seen: k ? 2 : 4 }); }
  for (let k = 0; k < 3; k++) { const d = k * 31; if (k) row(-50, 52, u => [u, S1 + d, PI, -1], { seen: 2 }); row(-240, -70, u => [u, S1 + d, PI, -1], { seen: k ? 2 : 4 }); row(74, 240, u => [u, S1 + d, PI, -1], { seen: k ? 2 : 4 }); }
  // street trees and lamps
  const st = (x, z) => { cyl(x, 0.1, z, 0.13, 3.0, 0x6b5137, { facet: 1, seg: 6, top: 0.09, b: SN }); const r = 1.45 + Q() * 0.4; foliage(x, 4.1, z, r, r * 1.05, r, [0x5f9b58, 0x6aa862, 0x548c52][Math.floor(Q() * 3)], 0.6, 80); };
  for (let k = 0; k < 13; k++) { const x = -47 + k * 8; if (Math.abs(x - 1) > 4 && (x < 12 || x > 20)) st(x, 62.2); st(x, -92.4); if (k % 3 === 1) { lampPost(x + 4, 61.0, { h: 3.4, big: 1 }); lampPost(x + 4, -91.2, { h: 3.4, big: 1 }); } }
  for (let k = 0; k < 15; k++) { const z = -74 + k * 8.4; st(-62.8, z); st(66.6, z); if (k % 3 === 1) { lampPost(-61.8, z + 4.2, { h: 3.4, big: 1 }); lampPost(65.8, z + 4.2, { h: 3.4, big: 1 }); } }
  for (const s of [-1, 1]) lampPost(s * 6.6, 50.6, { h: 3.4, big: 1 });
  // the café's terrace, across the street from the gate
  for (let k = 0; k < 5; k++) { const x = -5.6 + k * 2.7, z = 63.2 + (k % 2) * 0.5; cyl(x, 0.15, z, 0.24, 0.03, 0x3a3f48, { seg: 16 }); cyl(x, 0.18, z, 0.03, 0.68, 0x3a3f48); cyl(x, 0.86, z, 0.36, 0.03, 0xf4eee1, { seg: 24 }); cyl(x + 0.1, 0.89, z, 0.04, 0.07, 0xf7f3ea); for (const s of [-1, 1]) { box(x + s * 0.66, 0.58, z, 0.4, 0.04, 0.4, 0xc79a5a); box(x + s * 0.85, 0.62, z, 0.03, 0.42, 0.4, 0xb23e38); for (const p of [-1, 1]) for (const t of [-1, 1]) box(x + s * 0.66 + p * 0.17, 0.15, z + t * 0.17, 0.03, 0.43, 0.03, 0xc79a5a); } }
  // a poster column, and the name of the street
  { const x = -9, z = 50.2; cyl(x, 0.15, z, 0.78, 0.3, C.greenD, { seg: 24 }); cyl(x, 0.45, z, 0.66, 2.6, 0xe9dfc6, { seg: 32 }); cyl(x, 3.05, z, 0.86, 0.18, C.greenD, { seg: 24 }); cyl(x, 3.23, z, 0.74, 0.62, C.greenD, { seg: 24, top: 0.12 }); ico(x, 3.95, z, 0.1, 0.16, 0.1, C.brass);
    const T = texColonne(); for (let k = 0; k < 3; k++) { const a = PI + (k - 1) * 1.15 + 0.5; tq(T[k], x + Math.sin(a) * 0.685, 1.75, z + Math.cos(a) * 0.685, 0.7, 1.75, a); } }
  { const x = 4.1, z = 49.6; cyl(x, 0.15, z, 0.045, 2.55, C.greenD); plaque('RUE DE FLEURUS', x, 2.45, z - 0.05, 1.15, 0.36, PI, { w: 900, h: 282 }); plaque('RUE DE FLEURUS', x, 2.45, z + 0.05, 1.15, 0.36, 0, { w: 900, h: 282 }); }
  tour(205, -372, 0.215);
}
// the tower, k its scale (it is 300 m high)
function tour(x, z, k) {
  const bar = (p, q, r, c) => { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz); box(p[0], p[1], p[2], r * 1.7, l, r * 1.7, c, [Math.acos(clamp(dy / l, -1, 1)), Math.atan2(dx, dz), 0], SN); };
  const prof = [[0, 60], [28, 46], [57, 34], [86, 25], [115, 18], [160, 11.5], [210, 7.5], [276, 4]], col = 0x84705c, P = (h, a, sx, sz) => [x + sx * a * k, h * k, z + sz * a * k];
  for (let i = 1; i < prof.length; i++) { const [h0, a0] = prof[i - 1], [h1, a1] = prof[i], low = h1 <= 115;
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { bar(P(h0, a0, sx, sz), P(h1, a1, sx, sz), (low ? 2.6 : 1.7) * k, col);
      if (low) { const b0 = a0 - 17 + h0 * 0.06, b1 = a1 - 17 + h1 * 0.06, c0 = Math.max(3, b0), c1 = Math.max(3, b1), I = (h, a, c, w) => [x + sx * (w ? c : a) * k, h * k, z + sz * (w ? a : c) * k];
        for (const w of [0, 1]) { bar(I(h0, a0, c0, w), I(h1, a1, c1, w), 1.8 * k, col); bar(P(h0, a0, sx, sz), I(h1, a1, c1, w), 1.1 * k, col); bar(I(h0, a0, c0, w), P(h1, a1, sx, sz), 1.1 * k, col); } }
      for (let q = 0; q < 3; q++) { const t = (q + 0.5) / 3, h = h0 + (h1 - h0) * t, a = (a0 + (a1 - a0) * t) * 1.02, p = P(h, a, sx, sz); box(p[0], p[1], p[2], 4 * k, 4 * k, 4 * k, 0xffd98a, 0, WL); } }
    if (!low) for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) { bar(P(h0, a0, ax, az), P(h1, a1, bx, bz), 1.0 * k, col); bar(P(h0, a0, bx, bz), P(h1, a1, ax, az), 1.0 * k, col); } }
  for (const [h, a, t] of [[54, 37, 7], [113, 21, 5], [274, 6.5, 6]]) box(x, h * k, z, a * 2 * k, t * k, a * 2 * k, col, 0, SN);
  for (const [ax, az] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { let p = 0; for (let i = 0; i <= 10; i++) { const t = i / 10 * PI, u = Math.cos(t) * 36, h = 14 + Math.sin(t) * 38, q = [x + (ax ? ax * 42 : u) * k, h * k, z + (az ? az * 42 : u) * k]; if (p) bar(p, q, 1.6 * k, col); p = q; } }
  cyl(x, 280 * k, z, 3.5 * k, 10 * k, col, { facet: 1, seg: 8, b: SN }); bar([x, 288 * k, z], [x, 322 * k, z], 0.9 * k, col);
  DYN.halos.push({ p: [x, 300 * k, z], size: 20, kind: 'warm' }, { p: [x, 60 * k, z], size: 46, kind: 'warm' });
}
