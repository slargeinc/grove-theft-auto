// Gorche 611

// ---- Gorche 611: an original Grove supercar with a smooth, rounded bubble roof. Built from lofted curves rather than boxes.
function kestrelMesh(c) {
  const q = new G(),
    W = new G(),
    Hl = new G(),
    f = tf(0, 0, 0, 0),
    o = new T.Group(),
    { w, l } = KINDS.kestrel,
    dark = '#16181b',
    trim = '#2a2d31',
    chrome = '#c9ced4';
  const lp = (a, b, t) => a + (b - a) * t,
    sm = t => t * t * (3 - 2 * t);
  // lower body: cross-sections from tail to nose
  const ST = [
    [-2.22, 0.84, 0.97, 0.82],
    [-2.05, 0.92, 0.99, 0.9],
    [-1.6, 0.96, 1, 0.93],
    [-0.9, 0.94, 0.96, 0.9],
    [0, 0.92, 0.92, 0.86],
    [0.9, 0.9, 0.86, 0.8],
    [1.55, 0.88, 0.76, 0.74],
    [2.0, 0.82, 0.64, 0.66],
    [2.22, 0.72, 0.55, 0.58],
  ];
  // each: z, half-width at the shoulder, belt-line height, half-width at the sill
  const sec = s => {
    const [z, hw, bh, sw] = s;
    return [
      [-sw, 0.24],
      [-hw, 0.52],
      [-hw * 0.97, bh - 0.08],
      [-hw * 0.86, bh],
      [hw * 0.86, bh],
      [hw * 0.97, bh - 0.08],
      [hw, 0.52],
      [sw, 0.24],
    ].map(([x, y]) => [x, y, z]);
  };
  const S = ST.map(sec);
  for (let i = 0; i < S.length - 1; i++)
    for (let j = 0; j < S[i].length - 1; j++)
      q.quad(S[i][j], S[i + 1][j], S[i + 1][j + 1], S[i][j + 1], j == 0 || j == 6 ? trim : c);
  for (const k of [0, S.length - 1]) {
    const P = S[k],
      cx = [0, (P[3][1] + P[0][1]) / 2, P[0][2]];
    for (let j = 0; j < P.length - 1; j++) q.tri(cx, P[j], P[j + 1], k == 0 ? trim : c);
  }
  q.box(f, 0, 0.18, 0, w * 0.86, 0.08, l * 0.9, dark);
  // the rounded bubble roof: elliptical arcs that swell from the windshield to the tail
  const N = 10,
    Z0 = -1.5,
    Z1 = 0.95,
    M = 12,
    arcs = [];
  for (let i = 0; i <= M; i++) {
    const t = i / M,
      z = lp(Z0, Z1, t),
      bump = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.08)), 0.55),
      hh = 0.5 * bump + 0.02,
      cw = 0.8 * (0.55 + 0.45 * Math.pow(Math.sin(Math.PI * t), 0.35)),
      base = lp(0.97, 0.86, sm(Math.max(0, (z + 0.9) / 1.85))),
      A = [];
    for (let j = 0; j <= N; j++) {
      const th = (Math.PI * j) / N;
      A.push([cw * Math.cos(th), base + hh * Math.sin(th), z]);
    }
    arcs.push(A);
  }
  for (let i = 0; i < M; i++)
    for (let j = 0; j < N; j++) {
      const t = (i + 0.5) / M,
        side = j < 2 || j >= N - 2,
        front = t > 0.66,
        rear = t < 0.16;
      (front || rear || side ? W : q).quad(
        arcs[i][j],
        arcs[i + 1][j],
        arcs[i + 1][j + 1],
        arcs[i][j + 1],
        front || rear || side ? '#1f2a32' : c,
      );
    }
  // window trim line and door seams
  for (const s of [-1, 1]) {
    q.box(f, s * 0.92, 0.7, -0.2, 0.02, 0.02, 1.7, dark);
    q.box(f, s * 0.93, 0.42, 0.4, 0.02, 0.38, 0.02, dark);
    q.box(f, s * 0.95, 0.42, -0.95, 0.02, 0.38, 0.02, dark);
    // side intakes behind the doors
    q.box(f, s * 0.95, 0.5, -1.25, 0.06, 0.28, 0.55, dark);
    q.box(f, s * 0.97, 0.56, -1.25, 0.02, 0.03, 0.5, trim);
    // mirrors
    q.box(f, s * 0.98, 0.92, 0.62, 0.16, 0.1, 0.2, c);
    q.box(f, s * 0.9, 0.88, 0.65, 0.12, 0.04, 0.06, dark);
  }
  // front: splitter, grille vents, slim LED headlights
  q.box(f, 0, 0.2, 2.2, w * 0.86, 0.05, 0.22, dark);
  for (const s of [-1, 1]) q.box(f, s * 0.52, 0.3, 2.17, 0.36, 0.14, 0.08, dark);
  q.box(f, 0, 0.28, 2.2, 0.5, 0.1, 0.06, dark);
  for (const s of [-1, 1]) {
    Hl.box(f, s * 0.58, 0.62, 2.06, 0.42, 0.045, 0.08, '#f4fbff');
    Hl.box(f, s * 0.36, 0.6, 2.11, 0.06, 0.07, 0.06, '#f4fbff');
  }
  // rear: full-width light bar, diffuser, quad exhaust, wing
  Hl.box(f, 0, 0.86, -2.235, w * 0.78, 0.06, 0.04, '#ff1e1e');
  for (const s of [-1, 1]) Hl.box(f, s * 0.74, 0.8, -2.2, 0.18, 0.14, 0.06, '#c01010');
  q.box(f, 0, 0.2, -2.18, w * 0.78, 0.12, 0.12, dark);
  for (let k = -2; k <= 2; k++) q.box(f, k * 0.2, 0.2, -2.24, 0.03, 0.16, 0.08, trim);
  for (const x of [-0.42, -0.28, 0.28, 0.42]) {
    q.box(f, x, 0.31, -2.27, 0.11, 0.11, 0.1, chrome);
    q.box(f, x, 0.33, -2.33, 0.07, 0.07, 0.02, dark);
  }
  for (const s of [-1, 1]) q.box(f, s * 0.6, 0.95, -2.0, 0.06, 0.25, 0.1, dark);
  q.box(f, 0, 1.2, -2.02, w * 0.9, 0.05, 0.36, c);
  for (const s of [-1, 1]) q.box(f, s * w * 0.45, 1.05, -2.02, 0.04, 0.22, 0.4, c);
  // wheels: tyres, 5-spoke rims, brake calipers
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const cx = x * (w / 2 - 0.1),
        cz = z * l * 0.31;
      q.box(f, cx, 0.01, cz, 0.3, 0.68, 0.6, '#141414');
      q.box(f, cx, 0.08, cz, 0.3, 0.54, 0.68, '#141414');
      const rx = cx + x * 0.16;
      q.box(f, rx, 0.2, cz, 0.02, 0.3, 0.3, chrome);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        q.box(tf(rx, 0.35, cz, 0), 0, Math.cos(a) * 0.11 - 0.03, Math.sin(a) * 0.11, 0.02, 0.06, 0.06, chrome);
      }
      q.box(f, rx - x * 0.005, 0.3, cz, 0.025, 0.1, 0.1, '#111');
      q.box(f, cx + x * 0.12, 0.38, cz + 0.12, 0.04, 0.12, 0.14, '#d42020');
      // arch shadow
      q.box(f, x * (w / 2 - 0.05), 0.42, cz, 0.12, 0.32, 0.86, dark);
    }
  o.add(q.mesh(mat), W.mesh(mat, 0), Hl.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0));
  return o;
}
