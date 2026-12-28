// Rugatti Telron

// ---- Rugatti Telron: an original two-tone hypercar with a rounded, wide-hipped body. Sold at Yes Automotive of Ironton.
// The best vehicle in the game: about 125 mph on pavement and 64 off it.
//   mu: tire grip [on the road, off it]   tough: share of crash damage it takes
KINDS.rugatti = { w: 2.06, l: 4.6, v: 71, acc: 1.55, n: 'Rugatti Telron', mu: [17.4, 16], tough: 0.75 };
function rugattiMesh(c) {
  const q = new G(),
    W = new G(),
    Hl = new G(),
    f = tf(0, 0, 0, 0),
    o = new T.Group(),
    lum = [1, 3, 5].reduce((a, i) => a + parseInt(c.slice(i, i + 2), 16), 0) / 3,
    two = lum < 60 ? '#8f969e' : '#171a20', // the second tone: graphite, or silver on a dark car
    dark = '#101114',
    trim = '#2a2d32',
    glass = '#18222a',
    metal = '#b9bfc6';
  // smooth curve through a list of points
  const curve = (P, t) => {
    const n = P.length - 1,
      i = Math.min(n - 1, Math.floor(t * n)),
      u = t * n - i,
      a = P[Math.max(0, i - 1)],
      b = P[i],
      d = P[i + 1],
      e = P[Math.min(n, i + 2)];
    return b.map(
      (v, k) =>
        0.5 *
        (2 * v +
          (d[k] - a[k]) * u +
          (2 * a[k] - 5 * v + 4 * d[k] - e[k]) * u * u +
          (3 * v - a[k] - 3 * d[k] + e[k]) * u * u * u),
    );
  };
  // skin a shape: rows of half-sections (outside edge first, center last), mirrored left and right
  // seam: [row, y => z] bends one row of the skin along a line, so two colors can meet on a clean edge
  const loft = (rows, nz, nx, paint, seam) => {
    const g = [];
    const at = (t, j) => {
        const row = curve(rows, t),
          half = [];
        for (let k = 1; k < row.length; k += 2) half.push([row[k], row[k + 1]]);
        const [x, y] = curve(half, j / nx);
        return [Math.max(0, x), y, row[0]];
      },
      bend = Array.from({ length: nx + 1 }, (_, j) => {
        if (!seam) return 0;
        let lo = 0,
          hi = 1;
        for (let n = 0; n < 20; n++) {
          const m = (lo + hi) / 2,
            p = at(m, j);
          if (p[2] < seam[1](p[1])) lo = m;
          else hi = m;
        }
        return lo;
      });
    for (let i = 0; i <= nz; i++)
      g.push(
        bend.map((b, j) => {
          const s = seam && seam[0];
          return at(!seam ? i / nz : i <= s ? (b * i) / s : b + ((1 - b) * (i - s)) / (nz - s), j);
        }),
      );
    for (let i = 0; i < nz; i++)
      for (let j = 0; j < nx; j++) {
        const a = g[i][j],
          b = g[i + 1][j],
          d = g[i + 1][j + 1],
          e = g[i][j + 1],
          m = ([x, y, z]) => [-x, y, z],
          [B, k] = paint((i + 0.5) / nz, (j + 0.5) / nx, (a[2] + b[2]) / 2, (a[1] + e[1]) / 2);
        B.quad(a, e, d, b, k);
        B.quad(m(a), m(b), m(d), m(e), k);
      }
    return g;
  };
  // body, tail to nose: z, then sill, belly of the side, hip, deck, center as x,y pairs
  const body = loft(
    [
      [-2.24, 0.8, 0.24, 0.9, 0.5, 0.82, 0.8, 0.5, 0.88, 0, 0.9],
      [-1.95, 0.9, 0.16, 1.0, 0.5, 0.94, 0.88, 0.56, 0.95, 0, 0.96],
      [-1.4, 0.94, 0.15, 1.03, 0.5, 0.97, 0.92, 0.6, 0.98, 0, 1.0],
      [-0.7, 0.9, 0.15, 0.98, 0.48, 0.91, 0.85, 0.6, 0.93, 0, 0.94],
      [0.1, 0.88, 0.15, 0.94, 0.46, 0.87, 0.78, 0.6, 0.84, 0, 0.84],
      [0.8, 0.9, 0.15, 0.97, 0.46, 0.89, 0.79, 0.6, 0.8, 0, 0.78],
      [1.4, 0.93, 0.15, 1.02, 0.46, 0.92, 0.8, 0.58, 0.77, 0, 0.72],
      [1.95, 0.88, 0.15, 0.95, 0.42, 0.84, 0.66, 0.5, 0.65, 0, 0.62],
      [2.24, 0.7, 0.2, 0.75, 0.38, 0.66, 0.5, 0.4, 0.53, 0, 0.53],
    ],
    30,
    12,
    // two-tone: the second tone covers the tail, and its edge leans back as it climbs from the sill behind the door
    (u, v, z, y) => [q, u < 10 / 30 ? two : y < 0.27 ? dark : c],
    [10, y => -1.02 + (0.5 - y) * 0.9],
  );
  for (const [S, k] of [
    [body[0], trim],
    [body[30], c],
  ])
    for (let j = 0; j < 12; j++)
      for (const s of [-1, 1]) {
        const m = p => [p[0] * s, p[1], p[2]],
          t = [[0, 0.32, S[0][2]], m(S[j]), m(S[j + 1])];
        if (k == trim ? s > 0 : s < 0) q.tri(...t, k);
        else q.tri(t[0], t[2], t[1], k);
      }
  q.box(f, 0, 0.1, 0, 1.74, 0.08, 4.2, dark);
  // cabin: a rounded teardrop, glass all the way round the front
  loft(
    [
      [-1.75, 0.34, 0.9, 0.3, 0.95, 0.18, 0.985, 0, 0.99],
      [-1.2, 0.58, 0.9, 0.5, 1.02, 0.32, 1.1, 0, 1.12],
      [-0.65, 0.74, 0.84, 0.66, 1.04, 0.42, 1.18, 0, 1.2],
      [-0.1, 0.78, 0.78, 0.69, 1.02, 0.44, 1.2, 0, 1.23],
      [0.45, 0.75, 0.74, 0.65, 0.92, 0.42, 1.06, 0, 1.1],
      [0.9, 0.66, 0.74, 0.56, 0.82, 0.36, 0.89, 0, 0.92],
      [1.22, 0.5, 0.71, 0.4, 0.74, 0.25, 0.76, 0, 0.77],
    ],
    24,
    9,
    (u, v, z) => {
      if (z > 0.24) return v > 0.36 && v < 0.47 ? [q, c] : [W, glass]; // windshield, with slim pillars
      if (z > -0.72) return v < 0.4 ? [W, glass] : [q, c];
      return [q, two];
    },
  );
  // engine cover: louvers stepping down the back
  for (let i = 0; i < 6; i++)
    q.box(f, 0, 1.165 - i * 0.03 - i * i * 0.0028, -0.86 - i * 0.14, 0.56 - i * 0.045, 0.03, 0.07, trim);
  // sides: tall slim intake behind the door, seam, sill blade, mirrors
  for (const s of [-1, 1]) {
    q.box(f, s * 0.955, 0.36, -0.79, 0.07, 0.36, 0.17, dark);
    q.box(f, s * 0.972, 0.36, -0.68, 0.05, 0.36, 0.035, metal);
    q.box(f, s * 0.925, 0.3, 0.72, 0.075, 0.42, 0.014, dark);
    q.box(f, s * 0.945, 0.13, -0.05, 0.09, 0.07, 1.95, two);
    q.box(f, s * 0.86, 0.83, 0.66, 0.2, 0.025, 0.045, dark);
    q.box(f, s * 0.985, 0.8, 0.65, 0.16, 0.11, 0.13, c);
    q.box(f, s * 0.92, 0.62, -0.32, 0.03, 0.025, 0.17, metal);
  }
  // nose: one wide low mouth with upright vanes, a splitter, and thin curved running lights over round lamps
  q.box(f, 0, 0.22, 2.25, 0.98, 0.17, 0.06, dark);
  for (let i = -4; i <= 4; i++) q.box(f, i * 0.108, 0.225, 2.285, 0.016, 0.16, 0.02, metal);
  q.box(f, 0, 0.395, 2.255, 1.02, 0.022, 0.07, metal);
  q.box(f, 0, 0.1, 2.16, 1.6, 0.045, 0.34, two);
  for (const s of [-1, 1]) {
    q.box(tf(s * 0.7, 0, 2.06, s * 0.62), 0, 0.24, 0.1, 0.26, 0.15, 0.05, dark);
    const at = [
      [0.44, 0.575, 2.15],
      [0.57, 0.6, 2.095],
      [0.7, 0.625, 2.02],
      [0.8, 0.65, 1.91],
      [0.86, 0.68, 1.79],
    ].map(p => [p[0] * s, p[1], p[2]]);
    for (let i = 0; i < 4; i++) {
      const [a, b] = [at[i], at[i + 1]],
        up = (p, h, d = 0) => [p[0] + s * d * 0.6, p[1] + h, p[2] + d];
      const P = [up(a, -0.075, 0.035), up(b, -0.075, 0.035), up(b, 0.045, 0.012), up(a, 0.045, 0.012)],
        L1 = [up(a, 0.012, 0.03), up(b, 0.012, 0.03), up(b, 0.036, 0.024), up(a, 0.036, 0.024)];
      if (s < 0) {
        P.reverse();
        L1.reverse();
      }
      q.quad(...P, dark);
      Hl.quad(...L1, '#eaf6ff');
      if (i < 3)
        Hl.box(f, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.058, (a[2] + b[2]) / 2 + 0.03, 0.05, 0.045, 0.04, '#f6faff');
    }
  }
  // tail: twin upright arcs of light, a grille between them, three center pipes, diffuser, raised wing
  q.box(f, 0, 0.55, -2.25, 1.0, 0.24, 0.03, dark);
  for (let i = 0; i < 4; i++) q.box(f, 0, 0.575 + i * 0.055, -2.27, 0.96, 0.014, 0.02, trim);
  for (const s of [-1, 1])
    for (const [r, k] of [
      [0.15, '#ff2424'],
      [0.1, '#c01010'],
    ])
      for (let i = 0; i < 7; i++) {
        const a = -1.25 + i * 0.417;
        Hl.box(f, s * (0.58 + Math.cos(a) * r), 0.66 + Math.sin(a) * r, -2.262, 0.045, 0.05, 0.03, k);
      }
  for (const x of [-0.16, 0, 0.16]) {
    q.box(f, x, 0.36, -2.27, 0.13, 0.11, 0.12, metal);
    q.box(f, x, 0.378, -2.335, 0.09, 0.074, 0.01, '#050505');
  }
  q.box(f, 0, 0.15, -2.18, 1.56, 0.14, 0.2, dark);
  for (let k = -3; k <= 3; k++) q.box(f, k * 0.2, 0.11, -2.27, 0.025, 0.18, 0.14, trim);
  for (const s of [-1, 1]) q.box(f, s * 0.42, 0.9, -1.98, 0.05, 0.27, 0.13, metal);
  q.quad([-0.86, 1.19, -1.82], [-0.86, 1.23, -2.2], [0.86, 1.23, -2.2], [0.86, 1.19, -1.82], c);
  q.quad([-0.86, 1.15, -1.82], [0.86, 1.15, -1.82], [0.86, 1.2, -2.2], [-0.86, 1.2, -2.2], two);
  q.quad([-0.86, 1.2, -2.2], [0.86, 1.2, -2.2], [0.86, 1.23, -2.2], [-0.86, 1.23, -2.2], two);
  q.quad([0.86, 1.15, -1.82], [-0.86, 1.15, -1.82], [-0.86, 1.19, -1.82], [0.86, 1.19, -1.82], c);
  // wheels: ten thin twin spokes
  for (const s of [-1, 1])
    for (const z of [-1.4, 1.4]) {
      const N = 24,
        R = 0.37,
        cy = 0.36,
        X = s * 1.025,
        out = s * 1.045,
        p = (r, a, x) => [x, cy + Math.cos(a) * r, z + Math.sin(a) * r],
        rq = (r0, r1, a, b, x0, x1, k) => q.quad(p(r0, a, x0), p(r0, b, x0), p(r1, b, x1), p(r1, a, x1), k);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * PI * 2,
          b = ((i + 1) / N) * PI * 2;
        q.tri(p(0, a, X), p(R + 0.05, a, X), p(R + 0.05, b, X), dark);
        rq(R, R, a, b, s * 0.74, out, '#1a1b1d');
        rq(R, 0.285, a, b, out, out + s * 0.004, '#1a1b1d');
        rq(0.285, 0.262, a, b, out + s * 0.006, out + s * 0.006, metal);
        if (Math.cos((a + b) / 2) > -0.55) {
          const k = z < 0 ? two : c;
          rq(R + 0.04, R + 0.065, a, b, s * 1.036, s * 1.036, k);
          rq(R + 0.065, R + 0.11, a, b, s * 1.036, s * 0.9, k);
        }
      }
      for (let i = 0; i < 10; i++)
        for (const d of [-0.09, 0.09]) {
          const a = (i / 10) * PI * 2 + d;
          q.quad(
            p(0.05, a - 0.3, out + s * 0.008),
            p(0.05, a + 0.3, out + s * 0.008),
            p(0.265, a + 0.035, out + s * 0.008),
            p(0.265, a - 0.035, out + s * 0.008),
            metal,
          );
        }
      q.box(tf(out + s * 0.004, cy, z, 0), 0, -0.04, 0, 0.02, 0.08, 0.08, c);
    }
  o.add(q.mesh(mat), W.mesh(mat, 0), Hl.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0));
  try {
    sign(o, 'RUGATTI', 0, 0.845, -2.262, PI, 0.62, 0.09, { bg: '#171a20', fg: '#e8e6e0', em: 0.15 });
  } catch (e) {}
  o.flamePos = [-0.16, 0, 0.16].map(x => [x, 0.41, -2.35]);
  return o;
}
