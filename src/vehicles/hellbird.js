// Competitor GRT Hellbird

// ---- Competitor GRT Hellbird: an original wide-body muscle coupe with a hellish bird painted on both doors. Sold at Yes Automotive of Ironton on South 3rd Street.
KINDS.hellbird = { w: 1.98, l: 4.95, v: 63.2, n: 'Competitor GRT Hellbird', acc: 1.3 };
// the door art: a snarling, flame-crested bird head in black paint with a glowing red eye. Drawn facing left (toward the nose on the car's right side); the left side uses a mirrored copy.
function hbDecalTex(flip) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 320;
  const g = cv.getContext('2d');
  if (flip) {
    g.translate(512, 0);
    g.scale(-1, 1);
  }
  const P = [
    [38, 150],
    [70, 128],
    [110, 110],
    [160, 98],
    [205, 92],
    [232, 66],
    [256, 92],
    [288, 28],
    [312, 84],
    [360, 14],
    [378, 82],
    [448, 36],
    [432, 108],
    [494, 100],
    [446, 150],
    [478, 186],
    [424, 194],
    [452, 238],
    [392, 228],
    [404, 290],
    [342, 252],
    [300, 272],
    [252, 242],
    [206, 232],
    [168, 226],
    [122, 218],
    [92, 208],
    [66, 200],
    [104, 190],
    [148, 184],
    [178, 170],
    [142, 166],
    [100, 166],
    [60, 180],
    [46, 166],
  ];
  const path = () => {
    g.beginPath();
    P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  };
  // outline-only art in black paint: the inside stays clear so the car's own color fills it, like a factory decal
  const K = '#0b0b0c';
  g.lineJoin = 'miter';
  g.miterLimit = 3;
  g.strokeStyle = K;
  g.fillStyle = K;
  path();
  g.lineWidth = 16;
  g.stroke();
  // the open mouth is a black cavity, the fangs stay body color with black edges
  g.beginPath();
  [
    [64, 180],
    [104, 168],
    [146, 168],
    [176, 172],
    [148, 184],
    [104, 190],
    [70, 198],
  ].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
  for (const [x, y, d] of [
    [96, 168, 1],
    [120, 168, 1],
    [144, 170, 1],
    [112, 188, -1],
    [136, 184, -1],
  ]) {
    g.beginPath();
    g.moveTo(x - 8, y);
    g.lineTo(x + 8, y);
    g.lineTo(x, y + 15 * d);
    g.closePath();
    g.fillStyle = '#000';
    g.globalCompositeOperation = 'destination-out';
    g.fill();
    g.globalCompositeOperation = 'source-over';
    g.lineWidth = 3;
    g.strokeStyle = K;
    g.stroke();
  }
  // a black mask sweeping back from the eye, and feather cuts
  g.fillStyle = K;
  g.beginPath();
  [
    [176, 140],
    [222, 116],
    [292, 100],
    [360, 104],
    [300, 128],
    [262, 150],
    [214, 156],
  ].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
  g.lineWidth = 9;
  for (const [a, b, c, d] of [
    [284, 152, 372, 128],
    [300, 184, 404, 172],
    [316, 216, 392, 216],
    [238, 196, 302, 218],
    [250, 70, 280, 112],
    [316, 56, 330, 100],
    [384, 52, 390, 98],
  ]) {
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(c, d);
    g.stroke();
  }
  // the eye: an angry red slit (it also glows on its own at night)
  g.shadowColor = '#ff2020';
  g.shadowBlur = 16;
  g.fillStyle = '#ff1c1c';
  g.beginPath();
  g.moveTo(200, 138);
  g.lineTo(254, 120);
  g.lineTo(240, 146);
  g.closePath();
  g.fill();
  g.shadowBlur = 0;
  const t = new T.CanvasTexture(cv);
  t.anisotropy = 4;
  return t;
}
let HB_TEX = null;
const HB_SIDE = 1; // 1 = the passenger side as seen in the game
function hellbirdMesh(c) {
  const q = new G(),
    W = new G(),
    Hl = new G(),
    f = tf(0, 0, 0, 0),
    o = new T.Group(),
    { w, l } = KINDS.hellbird,
    hw = w / 2,
    dark = '#141517',
    trim = '#26282c',
    chrome = '#c9ced4',
    glass = '#1c262e';
  const nz = l / 2,
    tz = -l / 2;
  // lower body: long, slab-sided, with flared arches
  q.box(f, 0, 0.2, 0, w * 0.95, 0.14, l * 0.98, trim);
  q.box(f, 0, 0.3, 0, w, 0.52, l * 0.97, c);
  for (const s of [-1, 1])
    for (const z of [l * 0.31, -l * 0.3]) {
      q.box(f, s * (hw - 0.01), 0.62, z, 0.08, 0.14, 1.04, c);
      q.box(f, s * (hw + 0.01), 0.4, z, 0.04, 0.3, 0.98, c);
    }
  // shoulder line, belt and the long hood with a raised power bulge and a black scoop
  for (const s of [-1, 1]) q.box(f, s * (hw + 0.003), 0.76, 0, 0.02, 0.02, l * 0.9, trim);
  q.box(f, 0, 0.82, 1.5, w * 0.94, 0.04, 1.85, c);
  q.box(f, 0, 0.86, 1.45, 0.74, 0.06, 1.45, c);
  q.box(f, 0, 0.9, 1.85, 0.46, 0.07, 0.42, dark);
  q.box(f, 0, 0.92, 1.62, 0.5, 0.02, 0.02, trim);
  // trunk deck with a ducktail spoiler
  q.box(f, 0, 0.82, -1.95, w * 0.94, 0.04, 0.98, c);
  q.box(f, 0, 0.86, -2.38, w * 0.9, 0.07, 0.14, c);
  q.box(f, 0, 0.93, -2.42, w * 0.86, 0.02, 0.1, dark);
  // greenhouse: rounded roof, raked windshield, short fastback rear glass
  const Z = [
    [-1.48, 0.84, 0.84],
    [-1.1, 1.12, 0.78],
    [-0.6, 1.3, 0.72],
    [0, 1.33, 0.72],
    [0.42, 1.28, 0.74],
    [0.98, 0.88, 0.84],
  ];
  for (let i = 0; i < Z.length - 1; i++) {
    const [a, ya, wa] = Z[i],
      [b, yb, wb] = Z[i + 1],
      rear = i == 0,
      front = i == Z.length - 2,
      top = !rear && !front;
    const LA = [-wa, 0.84, a],
      LB = [-wb, 0.84, b],
      RA = [wa, 0.84, a],
      RB = [wb, 0.84, b],
      TA = [-wa * 0.86, ya, a],
      TB = [-wb * 0.86, yb, b],
      UA = [wa * 0.86, ya, a],
      UB = [wb * 0.86, yb, b];
    top ? q.quad(TA, UA, UB, TB, c) : W.quad(TA, TB, UB, UA, glass);
    for (const [P1, P2, P3, P4] of [
      [LA, LB, TB, TA],
      [RB, RA, UA, UB],
    ])
      (i == 2 || i == 3 || i == 1 ? W : q).quad(P1, P2, P3, P4, i == 2 || i == 3 || i == 1 ? glass : c);
  }
  for (const s of [-1, 1]) q.box(f, s * 0.73, 0.86, -0.32, 0.05, 0.42, 0.06, dark);
  // nose: wide black grille with ringed headlights, splitter
  q.box(f, 0, 0.5, nz - 0.03, w * 0.9, 0.3, 0.08, dark);
  q.box(f, 0, 0.18, nz - 0.08, w * 0.94, 0.06, 0.3, dark);
  q.box(f, 0, 0.3, nz - 0.02, w * 0.7, 0.14, 0.06, dark);
  for (const s of [-1, 1])
    for (const x of [0.68, 0.44]) {
      Hl.box(f, s * x, 0.58, nz + 0.02, 0.15, 0.13, 0.03, '#eaf6ff');
      q.box(f, s * x, 0.555, nz + 0.01, 0.21, 0.18, 0.03, '#3a3f46');
    }
  Hl.box(f, 0, 0.8, nz - 0.01, w * 0.82, 0.02, 0.03, '#cfe9ff');
  // tail: full-width red light bar, diffuser, twin big exhausts
  Hl.box(f, 0, 0.68, tz - 0.005, w * 0.86, 0.1, 0.04, '#ff1e1e');
  Hl.box(f, 0, 0.7, tz - 0.02, w * 0.3, 0.06, 0.03, '#c01010');
  q.box(f, 0, 0.22, tz + 0.08, w * 0.8, 0.12, 0.2, dark);
  for (const x of [-0.58, 0.58]) {
    q.box(f, x, 0.27, tz - 0.02, 0.2, 0.14, 0.12, chrome);
    q.box(f, x, 0.27, tz - 0.08, 0.14, 0.09, 0.02, '#0c0c0c');
  }
  // mirrors, door seams, side scoop ahead of the rear wheel
  for (const s of [-1, 1]) {
    q.box(f, s * (hw + 0.06), 0.92, 0.72, 0.16, 0.1, 0.2, c);
    q.box(f, s * (hw + 0.004), 0.36, 0.62, 0.02, 0.42, 0.02, trim);
    q.box(f, s * (hw + 0.004), 0.36, -0.2, 0.02, 0.42, 0.02, trim);
  }
  // wheels: fat tyres, black 5-spoke rims, red calipers
  for (const x of [-1, 1])
    for (const z of [l * 0.31, -l * 0.3]) {
      const cx = x * (hw - 0.12);
      q.box(f, cx, 0.02, z, 0.34, 0.72, 0.62, '#121212');
      q.box(f, cx, 0.09, z, 0.34, 0.58, 0.72, '#121212');
      const rx = cx + x * 0.18;
      q.box(f, rx, 0.2, z, 0.02, 0.34, 0.34, '#34373c');
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        q.box(tf(rx, 0.37, z, 0), 0, Math.cos(a) * 0.12 - 0.03, Math.sin(a) * 0.12, 0.025, 0.08, 0.07, '#5a5e65');
      }
      q.box(f, rx + x * 0.005, 0.34, z, 0.03, 0.08, 0.08, '#8a8f96');
      q.box(f, cx + x * 0.13, 0.42, z + 0.14, 0.04, 0.14, 0.14, '#c81e1e');
    }
  o.add(q.mesh(mat), W.mesh(mat, 0), Hl.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0));
  // the bird: one decal on the left rear quarter panel, just ahead of the rear wheel, facing the nose
  try {
    const s = HB_SIDE;
    if (!HB_TEX) HB_TEX = hbDecalTex(s < 0);
    const tx = HB_TEX;
    const m = new T.Mesh(
      new T.PlaneGeometry(0.6, 0.375),
      new T.MeshLambertMaterial({
        map: tx,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
    m.position.set(s * (hw + 0.012), 0.535, -0.66);
    m.rotation.y = (s * Math.PI) / 2;
    m.renderOrder = 2;
    o.add(m);
    const e = new T.Mesh(
      new T.PlaneGeometry(0.05, 0.019),
      new T.MeshBasicMaterial({
        color: 0xff2424,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      }),
    );
    e.position.set(s > 0 ? -0.048 : 0.048, 0.044, 0.003);
    e.rotation.z = s > 0 ? 0.3 : -0.3;
    e.renderOrder = 3;
    m.add(e);
  } catch (e) {}
  return o;
}
