// Boone Ridgeback HD

// ---- Boone Ridgeback HD: an original lifted crew-cab heavy-duty truck. Sold at Yes Automotive of Ironton.
// Balance: about 86 mph on pavement (the sports cars are still faster), about 70 mph on grass and dirt (the fastest thing off-road).
//   mu: tire grip [on the road, off it]   tough: share of crash damage it takes   cam, camy: chase camera distance and extra height
//   soft: how much of a landing you feel  hy: headlight height
KINDS.ridgeback = {
  w: 2.24,
  l: 6.3,
  v: 54.7,
  acc: 1,
  rd: 0,
  od: 0.0775,
  n: 'Boone Ridgeback HD',
  mu: [11, 13.5],
  tough: 0.65,
  soft: 0.45,
  cam: 9.6,
  camy: 1.3,
  hy: 1.4,
};
// one big lugged tire with a black beadlock wheel, centered on (x, y, z); s is the outward side
function rbTire(q, x, y, z, s, R, w) {
  const N = 20,
    p = (r, a, dx) => [x + dx, y + Math.cos(a) * r, z + Math.sin(a) * r],
    rub = '#17181a',
    lug = '#232527',
    rim = '#3a3e44',
    out = (s * w) / 2;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * PI * 2,
      b = ((i + 1) / N) * PI * 2,
      m = (a + b) / 2;
    q.quad(p(R - 0.05, a, -w / 2), p(R - 0.05, b, -w / 2), p(R - 0.05, b, w / 2), p(R - 0.05, a, w / 2), rub);
    // chevron tread blocks, left and right halves offset from each other
    for (const h of [-1, 1]) {
      const o = h > 0 ? 0 : PI / N,
        A = a + o,
        B = m + o,
        i0 = 0.02 * h,
        i1 = (h * w) / 2,
        k = 0.12;
      q.quad(p(R, A + k, i0), p(R, B + k, i0), p(R, B, i1), p(R, A, i1), lug);
      q.quad(p(R, A, i1), p(R, B, i1), p(R - 0.09, B, i1), p(R - 0.09, A, i1), lug);
      q.quad(p(R, A + k, i0), p(R, A, i1), p(R - 0.05, A, i1), p(R - 0.05, A + k, i0), rub);
      q.quad(p(R, B + k, i0), p(R, B, i1), p(R - 0.05, B, i1), p(R - 0.05, B + k, i0), rub);
    }
    for (const e of [-w / 2, w / 2]) q.quad(p(R - 0.05, a, e), p(R - 0.05, b, e), p(0.33, b, e), p(0.33, a, e), rub);
    // beadlock ring, then a dished center
    q.quad(
      p(0.35, a, out + s * 0.015),
      p(0.35, b, out + s * 0.015),
      p(0.28, b, out + s * 0.015),
      p(0.28, a, out + s * 0.015),
      i % 2 ? '#8b9097' : '#6d7279',
    );
    q.tri(p(0.28, a, out - s * 0.05), p(0.28, b, out - s * 0.05), [x + out - s * 0.05, y, z], '#101113');
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2,
      d = 0.1;
    q.quad(p(0.07, a - 0.6, out), p(0.07, a + 0.6, out), p(0.29, a + d, out), p(0.29, a - d, out), rim);
  }
  q.box(tf(x + out, y, z, 0), s * 0.02, -0.07, 0, 0.07, 0.14, 0.14, '#9aa0a7');
}
function ridgebackMesh(c) {
  const q = new G(),
    W = new G(),
    Hl = new G(),
    f = tf(0, 0, 0, 0),
    o = new T.Group(),
    dark = '#17181a',
    steel = '#2b2e32',
    trim = '#3a3d42',
    glass = '#1c262e',
    bw = 1,
    R = 0.62,
    ZF = 1.93,
    ZR = -1.93,
    RA = 0.76;
  // frame, axles, coil-overs and driveshaft: you can see right under it
  for (const s of [-1, 1]) q.box(f, s * 0.42, 0.78, -0.1, 0.12, 0.16, 5.5, dark);
  q.box(f, 0, 0.66, 0, 0.09, 0.09, 3.8, '#54585e');
  for (const z of [ZF, ZR]) {
    q.box(f, 0, 0.55, z, 1.75, 0.14, 0.16, steel);
    q.box(f, 0.12, 0.45, z, 0.36, 0.34, 0.36, '#3d4147');
    for (const s of [-1, 1]) {
      q.box(f, s * 0.6, 0.62, z - 0.16, 0.1, 0.56, 0.1, '#d6a21c');
      for (let k = 0; k < 4; k++) q.box(f, s * 0.6, 0.68 + k * 0.12, z - 0.16, 0.16, 0.035, 0.16, dark);
    }
  }
  for (const s of [-1, 1]) for (const z of [ZF, ZR]) rbTire(q, s * 0.93, R, z, s, R, 0.42);
  // body tub between and over the wheels, with real open arches
  q.box(f, 0, 0.98, 0, 1.42, 0.6, 5.7, dark);
  for (const s of [-1, 1]) {
    const x = s * (bw - 0.13);
    q.box(f, x, 0.96, 0, 0.26, 0.68, ZF - ZR - 2 * RA, c);
    q.box(f, x, 0.98, (ZF + RA + 2.86) / 2, 0.26, 0.6, 2.86 - ZF - RA, c);
    q.box(f, x, 0.98, (ZR - RA - 3.02) / 2, 0.26, 0.68, 3.02 + ZR - RA, c);
    for (const z of [ZF, ZR]) {
      // arch infill and a chunky bolted flare following the wheel
      const n = 10,
        pt = (r, i, X) => {
          const a = -PI / 2 + 0.08 + (i / n) * (PI - 0.16);
          return [X, R + Math.cos(a) * r, z + Math.sin(a) * r];
        },
        top = 1.64 - (z > 0 ? 0.03 : 0);
      for (let i = 0; i < n; i++) {
        const a = pt(RA, i, s * bw),
          b = pt(RA, i + 1, s * bw);
        q.quad(
          [a[0], Math.max(a[1], 0.96), a[2]],
          [b[0], Math.max(b[1], 0.96), b[2]],
          [b[0], top, b[2]],
          [a[0], top, a[2]],
          c,
        );
        if (Math.max(a[1], b[1]) < 0.9) continue;
        const X = s * (bw + 0.15);
        q.quad(pt(RA, i, s * 0.9), pt(RA, i + 1, s * 0.9), pt(RA, i + 1, X), pt(RA, i, X), dark);
        q.quad(pt(RA, i, X), pt(RA, i + 1, X), pt(RA + 0.1, i + 1, X), pt(RA + 0.1, i, X), steel);
        q.quad(
          pt(RA + 0.1, i, X),
          pt(RA + 0.1, i + 1, X),
          pt(RA + 0.17, i + 1, s * bw),
          pt(RA + 0.17, i, s * bw),
          steel,
        );
      }
    }
  }
  // hood: long, high, gently sloped, with a raised center and a black vent
  {
    const y0 = 1.72,
      y1 = 1.6,
      z0 = 1.12,
      z1 = 2.86;
    q.quad([-bw, y0 - 0.06, z0], [bw, y0 - 0.06, z0], [bw, y1 - 0.02, z1], [-bw, y1 - 0.02, z1], c);
    for (const s of [-1, 1])
      q.quad([s * bw, 1.5, z0], [s * bw, 1.5, z1], [s * bw, y1 - 0.02, z1], [s * bw, y0 - 0.06, z0], c);
    q.quad([-0.62, y0 + 0.02, z0], [0.62, y0 + 0.02, z0], [0.54, y1 + 0.05, z1], [-0.54, y1 + 0.05, z1], c);
    for (const s of [-1, 1]) {
      q.quad(
        [s * 0.62, y0 + 0.02, z0],
        [s * 0.54, y1 + 0.05, z1],
        [s * 0.66, y1 - 0.02, z1],
        [s * 0.74, y0 - 0.06, z0],
        c,
      );
      // twin black hood stripes
      q.quad(
        [s * 0.5, y0 + 0.027, z0],
        [s * 0.24, y0 + 0.027, z0],
        [s * 0.22, y1 + 0.057, z1],
        [s * 0.44, y1 + 0.057, z1],
        dark,
      );
    }
    q.quad([-0.54, y1 + 0.05, z1], [0.54, y1 + 0.05, z1], [0.6, 1.5, z1], [-0.6, 1.5, z1], c);
  }
  // face: a body-color brow over a black grille with two heavy bars, stacked square lamps on the corners
  q.box(f, 0, 1.0, 2.86, 1.98, 0.56, 0.1, dark);
  q.box(f, 0, 1.5, 2.87, 1.98, 0.1, 0.12, c);
  for (const y of [1.14, 1.32]) q.box(f, 0, y, 2.92, 1.18, 0.07, 0.05, trim);
  for (let i = -3; i <= 3; i++) q.box(f, i * 0.17, 1.06, 2.9, 0.025, 0.42, 0.04, '#24272a');
  for (const s of [-1, 1]) {
    q.box(f, s * 0.8, 1.06, 2.9, 0.34, 0.42, 0.05, '#2a2d31');
    Hl.box(f, s * 0.8, 1.29, 2.93, 0.27, 0.14, 0.03, '#f4faff');
    Hl.box(f, s * 0.8, 1.11, 2.93, 0.27, 0.12, 0.03, '#ffb347');
  }
  // steel winch bumper with angled ends, a low hoop, tow hooks and cube lights
  {
    const y0 = 0.74,
      y1 = 1.02,
      P = [
        [-1.12, 2.72],
        [-0.72, 3.12],
        [0.72, 3.12],
        [1.12, 2.72],
      ];
    for (let i = 0; i < 3; i++) {
      const [a, za] = P[i],
        [b, zb] = P[i + 1];
      q.quad([a, y0 + (i == 0 ? 0.14 : 0), za], [b, y0 + (i == 2 ? 0.14 : 0), zb], [b, y1, zb], [a, y1, za], steel);
      q.quad([a, y1, za], [b, y1, zb], [b, y1, 2.7], [a, y1, 2.7], trim);
    }
    q.box(f, 0, 0.8, 3.1, 0.62, 0.14, 0.06, '#0c0d0e');
    q.box(f, 0, 0.83, 3.13, 0.42, 0.07, 0.04, '#8d939a');
    for (const s of [-1, 1]) {
      q.box(f, s * 0.52, 0.7, 3.12, 0.07, 0.14, 0.1, '#c8281e');
      q.box(f, s * 0.46, 1.02, 3.0, 0.07, 0.2, 0.07, steel);
      Hl.box(f, s * 0.9, 0.87, 2.97, 0.13, 0.1, 0.06, '#fff3d0');
    }
    q.box(f, 0, 1.18, 3.0, 0.99, 0.07, 0.07, steel);
  }
  // crew cab
  {
    const b = 1.62,
      t = 2.36,
      wb = 0.97,
      wt = 0.83,
      A = 1.14,
      B = 0.5,
      C = -0.86,
      D = -1.04;
    W.quad([-wb, b + 0.04, A], [wb, b + 0.04, A], [wt, t - 0.03, B], [-wt, t - 0.03, B], glass);
    W.quad([-wb, b, D], [wb, b, D], [wt, t - 0.03, C], [-wt, t - 0.03, C], glass);
    q.quad([-wt - 0.02, t, B + 0.06], [wt + 0.02, t, B + 0.06], [wt + 0.02, t, C - 0.04], [-wt - 0.02, t, C - 0.04], c);
    q.quad([-wt - 0.02, t, B + 0.06], [wt + 0.02, t, B + 0.06], [wt, t - 0.07, B + 0.05], [-wt, t - 0.07, B + 0.05], c);
    for (const s of [-1, 1]) {
      const X = (y, e = 0) => s * (lerp(wb, wt, (y - b) / (t - b)) + e);
      q.quad(
        [X(t), t, B + 0.06],
        [X(t), t, C - 0.04],
        [X(t - 0.1), t - 0.1, C - 0.05],
        [X(t - 0.1), t - 0.1, B + 0.12],
        c,
      );
      W.quad([X(b), b, A], [X(b), b, D], [X(t - 0.08), t - 0.08, C], [X(t - 0.08), t - 0.08, B + 0.06], glass);
      // pillars
      q.quad(
        [X(b, 0.012), b, A],
        [X(b, 0.012), b, A - 0.12],
        [X(t, 0.012), t, B - 0.06],
        [X(t, 0.012), t, B + 0.06],
        c,
      );
      q.quad([X(b, 0.012), b, 0.06], [X(b, 0.012), b, -0.06], [X(t, 0.012), t, -0.06], [X(t, 0.012), t, 0.06], dark);
      q.quad([X(b, 0.012), b, D], [X(b, 0.012), b, D + 0.2], [X(t, 0.012), t, C + 0.14], [X(t, 0.012), t, C - 0.04], c);
      // door seams, handles, tow mirrors, running boards
      for (const z of [1.02, 0, -1.02]) q.box(f, s * (bw + 0.004), 1.0, z, 0.012, 0.62, 0.02, dark);
      for (const z of [0.16, -0.84]) q.box(f, s * (bw + 0.02), 1.46, z, 0.04, 0.045, 0.2, dark);
      q.box(f, s * (bw + 0.12), 1.7, 0.86, 0.26, 0.05, 0.06, dark);
      q.box(f, s * (bw + 0.24), 1.62, 0.86, 0.16, 0.36, 0.13, dark);
      q.box(f, s * (bw + 0.05), 0.7, 0, 0.24, 0.07, 2.1, steel);
      for (const z of [-0.8, 0.8]) q.box(f, s * (bw - 0.1), 0.72, z, 0.08, 0.28, 0.08, steel);
    }
    // roof rack with a light bar
    for (const s of [-1, 1]) {
      q.box(f, s * 0.72, t + 0.08, -0.18, 0.05, 0.05, 1.3, dark);
      for (const z of [-0.72, 0.36]) q.box(f, s * 0.72, t - 0.01, z, 0.06, 0.1, 0.08, dark);
    }
    for (let z = -0.8; z <= 0.45; z += 0.24) q.box(f, 0, t + 0.09, z, 1.46, 0.03, 0.05, dark);
    q.box(f, 0, t + 0.06, 0.52, 1.42, 0.13, 0.1, dark);
    for (let i = 0; i < 8; i++) Hl.box(f, -0.595 + i * 0.17, t + 0.085, 0.575, 0.13, 0.08, 0.02, '#fff6dc');
    // snorkel up the passenger-side pillar
    q.box(f, -(bw + 0.05), 1.42, 1.32, 0.1, 0.14, 0.42, dark);
    q.quad([-1.09, 1.5, 1.2], [-1.09, 1.5, 1.07], [-0.98, 2.42, 0.5], [-0.98, 2.42, 0.63], dark);
    q.quad([-0.99, 1.5, 1.2], [-1.09, 1.5, 1.2], [-0.98, 2.42, 0.63], [-0.88, 2.42, 0.63], dark);
    q.box(f, -0.93, 2.38, 0.6, 0.15, 0.2, 0.17, dark);
  }
  // bed: open box with a spare, a toolbox and a black sport bar
  {
    const z0 = -1.1,
      z1 = -3.02,
      zm = (z0 + z1) / 2,
      len = z0 - z1;
    for (const s of [-1, 1]) {
      q.box(f, s * (bw - 0.06), 1.5, zm, 0.12, 0.2, len, c, dark);
      q.box(f, s * 0.8, 1.66, -1.24, 0.08, 0.6, 0.1, dark);
      q.quad([s * 0.84, 2.2, -1.3], [s * 0.84, 2.08, -1.3], [s * 0.9, 1.68, -2.1], [s * 0.9, 1.68, -2.26], dark);
    }
    q.box(f, 0, 2.18, -1.24, 1.68, 0.09, 0.1, dark);
    q.box(f, 0, 1.56, z0 - 0.03, 1.9, 0.12, 0.08, c);
    q.box(f, 0, 0.98, z1 + 0.05, 1.98, 0.72, 0.1, c, dark);
    q.box(f, 0, 1.58, -1.52, 1.72, 0.18, 0.4, '#a9afb5');
    // spare lying flat in the bed
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * PI * 2,
        b = ((i + 1) / 14) * PI * 2,
        p = (r, k, y) => [Math.cos(k) * r, y, -2.35 + Math.sin(k) * r];
      q.quad(p(0.54, a, 1.58), p(0.54, b, 1.58), p(0.54, b, 1.8), p(0.54, a, 1.8), i % 2 ? '#17181a' : '#26282b');
      q.quad(p(0.54, a, 1.8), p(0.54, b, 1.8), p(0.28, b, 1.8), p(0.28, a, 1.8), '#1c1d1f');
      q.tri(p(0.28, a, 1.76), p(0.28, b, 1.76), [0, 1.76, -2.35], '#6d7279');
    }
    // tail lamps, rear bumper, hitch
    for (const s of [-1, 1]) {
      Hl.box(f, s * 0.9, 1.16, z1 - 0.01, 0.15, 0.36, 0.03, '#d01818');
      Hl.box(f, s * 0.9, 1.29, z1 - 0.02, 0.11, 0.08, 0.03, '#ffe9e0');
    }
    q.box(f, 0, 0.76, z1 - 0.02, 2.02, 0.2, 0.2, steel);
    q.box(f, 0, 0.68, z1 - 0.06, 0.14, 0.12, 0.2, dark);
  }
  // the ridgeline: a jagged run of hilltops in black along the bed and rear door
  for (const s of [-1, 1]) {
    const X = s * (bw + 0.008),
      P = [
        [0.55, 1.0],
        [0.2, 1.1],
        [0.02, 1.06],
        [-0.3, 1.25],
        [-0.46, 1.18],
        [-0.78, 1.4],
        [-0.95, 1.3],
        [-1.16, 1.46],
      ];
    for (let i = 0; i < P.length - 1; i++)
      q.quad([X, 0.98, P[i][0]], [X, 0.98, P[i + 1][0]], [X, P[i + 1][1], P[i + 1][0]], [X, P[i][1], P[i][0]], dark);
  }
  o.add(q.mesh(mat), W.mesh(mat, 0), Hl.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0));
  try {
    sign(o, 'RIDGEBACK', 0, 1.33, -3.035, PI, 1.2, 0.24, { bg: '#17181a', fg: '#e8e6e0', em: 0.15 });
  } catch (e) {}
  return o;
}
