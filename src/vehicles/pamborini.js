// Pamborini Leventador

// ---- Pamborini Leventador: an original low, sharp-edged wedge supercar. Sold at Yes Automotive of Ironton.
// The best car short of the Rugatti Telron: the Gorche's numbers scaled up. About 112 mph on pavement and 54 off it.
//   mu: tire grip [on the road, off it]
KINDS.pamborini = { w: 2.02, l: 4.6, v: 65.6, acc: 1.35, n: 'Pamborini Leventador', mu: [16.2, 15] };
function pamboriniMesh(c) {
  const q = new G(),
    W = new G(),
    Hl = new G(),
    f = tf(0, 0, 0, 0),
    o = new T.Group(),
    dark = '#121316',
    trim = '#2a2d32',
    glass = '#18222a',
    metal = '#a9afb6';
  // body: hard-creased cross-sections, tail to nose
  // each: z, sill half-width, crease half-width, crease height, shoulder half-width, shoulder height, deck half-width, deck height
  const ST = [
    [-2.26, 0.84, 0.94, 0.56, 0.88, 0.9, 0.42, 0.88],
    [-1.43, 0.94, 1.0, 0.52, 0.9, 0.95, 0.44, 0.93],
    [-0.75, 0.9, 0.95, 0.48, 0.84, 0.9, 0.44, 0.9],
    [0.3, 0.88, 0.92, 0.44, 0.82, 0.77, 0.44, 0.77],
    [1.0, 0.9, 0.95, 0.42, 0.87, 0.79, 0.44, 0.68],
    [1.43, 0.92, 0.98, 0.4, 0.88, 0.77, 0.42, 0.58],
    [2.0, 0.88, 0.92, 0.33, 0.8, 0.52, 0.36, 0.43],
    [2.3, 0.72, 0.76, 0.26, 0.64, 0.34, 0.2, 0.33],
  ];
  const P = ST.map(([z, a, b, bh, s, sh, d, dh]) => [
    [-a, 0.15, z],
    [-b, bh, z],
    [-s, sh, z],
    [-d, dh, z],
    [d, dh, z],
    [s, sh, z],
    [b, bh, z],
    [a, 0.15, z],
  ]);
  for (let i = 0; i < P.length - 1; i++)
    for (let j = 0; j < 7; j++) q.quad(P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1], c);
  for (const S of [P[0], P[P.length - 1]])
    for (let j = 0; j < 7; j++) q.tri([0, 0.3, S[0][2]], S[j], S[j + 1], S == P[0] ? dark : c);
  q.box(f, 0, 0.1, 0, 1.72, 0.08, 4.3, dark);
  // cabin: one long line from the nose over a short roof, then buttresses down to the tail
  {
    const wb = [0.74, 0.71, 1.16],
      rf = [0.5, 1.13, 0.2],
      rr = [0.5, 1.15, -0.42],
      br = [0.8, 0.9, -0.85],
      tl = [0.44, 0.94, -1.75],
      m = ([x, y, z], s) => [x * s, y, z];
    W.quad(m(wb, -1), m(wb, 1), m(rf, 1), m(rf, -1), glass);
    q.quad(m(rf, -1), m(rf, 1), m(rr, 1), m(rr, -1), c);
    q.quad(m(rr, -1), m(rr, 1), m(tl, 1), m(tl, -1), dark);
    for (const s of [-1, 1]) {
      W.tri(m(wb, s), m(rf, s), m(br, s), glass);
      W.tri(m(rf, s), m(rr, s), m(br, s), glass);
      q.quad(m(rr, s), m(br, s), [s * 0.8, 0.94, -1.6], m(tl, s), c);
      // roof rail along the top of the side glass
      q.quad([s * 0.515, 1.14, 0.22], [s * 0.515, 1.16, -0.44], [s * 0.545, 1.1, -0.45], [s * 0.545, 1.08, 0.2], dark);
      q.quad([s * 0.745, 0.72, 1.17], [s * 0.7, 0.72, 1.17], [s * 0.46, 1.14, 0.2], [s * 0.51, 1.14, 0.2], c);
    }
    // engine cover: body-color spine with black slats either side
    for (let i = 0; i < 5; i++) {
      const t = 0.14 + i * 0.17,
        y = lerp(rr[1], tl[1], t) + 0.015,
        z = lerp(rr[2], tl[2], t);
      for (const s of [-1, 1]) q.box(f, s * 0.26, y, z, 0.32, 0.025, 0.12, trim);
    }
    q.quad([-0.07, 1.17, -0.4], [0.07, 1.17, -0.4], [0.05, 1.0, -1.9], [-0.05, 1.0, -1.9], c);
    for (const s of [-1, 1])
      q.quad([s * 0.07, 1.17, -0.4], [s * 0.05, 1.0, -1.9], [s * 0.06, 0.88, -1.9], [s * 0.09, 1.1, -0.4], c);
  }
  // sides: a slashed intake behind the door, seams, sill blade, mirrors on thin stalks
  for (const s of [-1, 1]) {
    q.quad([s * 0.945, 0.42, 0.05], [s * 0.975, 0.4, -0.92], [s * 0.965, 0.66, -0.92], [s * 0.93, 0.5, -0.3], dark);
    q.quad([s * 0.95, 0.43, 0.02], [s * 0.985, 0.41, -0.9], [s * 0.985, 0.45, -0.9], [s * 0.95, 0.46, 0.02], c);
    q.quad([s * 0.93, 0.44, 0.96], [s * 0.93, 0.44, 0.93], [s * 0.845, 0.74, 0.8], [s * 0.845, 0.74, 0.83], dark);
    q.box(f, s * 0.93, 0.14, 0, 0.1, 0.07, 1.9, dark);
    q.box(f, s * 0.86, 0.8, 0.78, 0.16, 0.025, 0.04, dark);
    q.box(f, s * 0.98, 0.78, 0.77, 0.15, 0.1, 0.15, c);
  }
  // nose: black chin with two angled ducts, headlights as three short stacked dashes
  q.box(f, 0, 0.1, 2.24, 1.62, 0.04, 0.26, dark);
  for (const s of [-1, 1]) {
    q.quad([s * 0.24, 0.17, 2.31], [s * 0.7, 0.17, 2.31], [s * 0.62, 0.27, 2.31], [s * 0.34, 0.24, 2.31], dark);
    q.quad([s * 0.5, 0.5, 1.98], [s * 0.76, 0.545, 1.95], [s * 0.72, 0.43, 2.18], [s * 0.54, 0.42, 2.18], dark);
    for (let i = 0; i < 3; i++)
      Hl.box(f, s * (0.58 + i * 0.065), 0.465 + i * 0.013, 2.09, 0.04, 0.035, 0.16 - i * 0.02, '#f2f9ff');
  }
  for (const s of [-1, 1])
    q.quad([s * 0.12, 0.6, 1.4], [s * 0.34, 0.6, 1.4], [s * 0.28, 0.455, 1.96], [s * 0.16, 0.455, 1.96], dark);
  // tail: full-width slim lamp, mesh panel, finned diffuser, stacked pipes, split wing
  q.box(f, 0, 0.62, -2.27, 1.74, 0.2, 0.03, trim);
  Hl.box(f, 0, 0.83, -2.275, 1.66, 0.035, 0.03, '#ff2020');
  for (const s of [-1, 1]) {
    Hl.box(f, s * 0.8, 0.69, -2.29, 0.05, 0.14, 0.03, '#d01010');
    Hl.box(f, s * 0.71, 0.69, -2.29, 0.05, 0.14, 0.03, '#d01010');
    for (const y of [0.34, 0.47]) {
      q.box(f, s * 0.52, y, -2.29, 0.13, 0.1, 0.1, metal);
      q.box(f, s * 0.52, y + 0.02, -2.345, 0.09, 0.06, 0.01, '#050505');
    }
    q.box(f, s * 0.56, 0.86, -2.0, 0.05, 0.3, 0.16, dark);
    q.quad([s * 0.1, 1.14, -1.9], [s * 0.98, 1.2, -1.94], [s * 0.98, 1.24, -2.26], [s * 0.1, 1.18, -2.22], c);
    q.quad([s * 0.1, 1.12, -1.9], [s * 0.98, 1.18, -1.94], [s * 0.98, 1.2, -2.26], [s * 0.1, 1.14, -2.22], dark);
    q.box(f, s * 0.985, 1.08, -2.1, 0.025, 0.2, 0.36, c);
  }
  q.box(f, 0, 0.16, -2.2, 1.6, 0.1, 0.18, dark);
  for (let k = -3; k <= 3; k++) q.box(f, k * 0.2, 0.12, -2.27, 0.025, 0.17, 0.14, trim);
  // round wheels in flared arches
  for (const s of [-1, 1])
    for (const z of [-1.43, 1.43]) {
      const N = 22,
        R = 0.36,
        cy = 0.35,
        X = s * 1.0,
        out = s * 1.022,
        p = (r, a, x) => [x, cy + Math.cos(a) * r, z + Math.sin(a) * r];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * PI * 2,
          b = ((i + 1) / N) * PI * 2,
          m = (a + b) / 2;
        q.tri(p(0, a, X), p(R + 0.05, a, X), p(R + 0.05, b, X), dark);
        q.quad(p(R, a, s * 0.72), p(R, b, s * 0.72), p(R, b, out), p(R, a, out), '#1a1b1d');
        q.quad(p(R, a, out), p(R, b, out), p(0.27, b, out + s * 0.004), p(0.27, a, out + s * 0.004), '#1a1b1d');
        q.quad(
          p(0.27, a, out + s * 0.006),
          p(0.27, b, out + s * 0.006),
          p(0.245, b, out + s * 0.006),
          p(0.245, a, out + s * 0.006),
          metal,
        );
        if (Math.cos(m) > -0.55) {
          const F = s * 1.018;
          q.quad(p(R + 0.04, a, F), p(R + 0.04, b, F), p(R + 0.065, b, F), p(R + 0.065, a, F), c);
          q.quad(p(R + 0.065, a, F), p(R + 0.065, b, F), p(R + 0.1, b, s * 0.87), p(R + 0.1, a, s * 0.87), c);
        }
      }
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * PI * 2;
        q.quad(
          p(0.03, a - 1, out + s * 0.008),
          p(0.03, a + 1, out + s * 0.008),
          p(0.25, a + 0.2, out + s * 0.008),
          p(0.25, a + 0.06, out + s * 0.008),
          metal,
        );
      }
      q.box(tf(out + s * 0.004, cy, z, 0), 0, -0.035, 0, 0.02, 0.07, 0.07, '#e6b422');
    }
  o.add(q.mesh(mat), W.mesh(mat, 0), Hl.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0));
  try {
    sign(o, 'PAMBORINI', 0, 0.72, -2.3, PI, 0.9, 0.12, { bg: '#2a2d32', fg: '#e8e6e0', em: 0.15 });
  } catch (e) {}
  o.flamePos = [-1, 1].flatMap(s => [0.39, 0.52].map(y => [s * 0.52, y, -2.35]));
  return o;
}
