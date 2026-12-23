// BNW L30

// ---- BNW L30: an original late-80s European compact sports coupe. Boxy three-box body, sharp beltline creases,
// shark-nose front with a wide black grille and quad round headlights, flared arches, trunk lip spoiler, mesh-style alloys.
function bnwMesh(c) {
  const q = new G(),
    W = new G(),
    Hl = new G(),
    f = tf(0, 0, 0, 0),
    o = new T.Group(),
    { w, l } = KINDS.bnw,
    hw = w / 2,
    dark = '#121315',
    rub = '#1a1b1d',
    glass = '#1c2830',
    crease = new T.Color(c).multiplyScalar(0.78).getStyle();
  const Z0 = -l / 2,
    Z1 = l / 2,
    BL = 0.76,
    SILL = 0.27;
  // lower body, side profile split by two crisp creases: sill -> lower crease (slight tumble-in) -> beltline crease -> shoulder
  const XS = [
    [-hw + 0.05, SILL],
    [-hw, 0.47],
    [-hw + 0.01, BL - 0.06],
    [-hw + 0.05, BL],
    [hw - 0.05, BL],
    [hw - 0.01, BL - 0.06],
    [hw, 0.47],
    [hw - 0.05, SILL],
  ];
  const STN = [
    [Z0, 0.97, 0],
    [Z0 + 0.12, 1, 0],
    [Z1 - 0.3, 1, 0],
    [Z1 - 0.08, 0.985, 0.02],
  ]; // z, width scale, hood drop toward the nose
  const SEC = STN.map(([z, s, dr]) => XS.map(([x, y]) => [x * s, y > BL - 0.07 ? y - dr : y, z]));
  for (let i = 0; i < SEC.length - 1; i++)
    for (let j = 0; j < XS.length - 1; j++) {
      const k = j == 1 || j == 5 ? crease : j == 0 || j == 6 ? c : j == 3 ? (i == 0 ? c : c) : c;
      q.quad(SEC[i][j], SEC[i + 1][j], SEC[i + 1][j + 1], SEC[i][j + 1], k);
    }
  // rear panel and the forward-leaning shark-nose front face
  {
    const R = SEC[0];
    q.quad(R[0], R[7], R[4], R[3], c);
    q.quad(R[0], R[3], R[2], R[1], c);
    q.quad(R[7], R[6], R[5], R[4], c);
  }
  const NZ = Z1 - 0.08,
    NT = NZ + 0.07; // nose top sits ahead of its bottom: slight forward slope
  {
    const F = SEC[3].map(([x, y, z]) => [x, y, z + ((y - SILL) / (BL - SILL)) * (NT - NZ)]);
    q.quad(SEC[3][0], SEC[3][1], F[1], F[0], c);
    q.quad(SEC[3][7], F[7], F[6], SEC[3][6], c);
    for (let j = 1; j < 6; j++) if (j != 3) q.quad(SEC[3][j], SEC[3][j + 1], F[j + 1], F[j], c);
    q.quad(SEC[3][3], SEC[3][4], F[4], F[3], c);
    // front face panel (painted header strip above the grille)
    const yb = SILL,
      yt = BL - 0.02,
      zb = NZ + 0.002,
      zt = NT + 0.002;
    q.quad([hw - 0.06, yb, zb], [-hw + 0.06, yb, zb], [-hw + 0.06, yt, zt], [hw - 0.06, yt, zt], c);
  }
  const fz = y => NZ + 0.006 + ((y - SILL) / (BL - SILL)) * (NT - NZ); // z on the nose face at height y
  // wide black horizontal grille band with slats, quad round headlights set into it
  {
    const y0 = 0.47,
      y1 = 0.69;
    q.quad(
      [hw - 0.07, y0, fz(y0) + 0.004],
      [-hw + 0.07, y0, fz(y0) + 0.004],
      [-hw + 0.07, y1, fz(y1) + 0.004],
      [hw - 0.07, y1, fz(y1) + 0.004],
      dark,
    );
  }
  const lampG = new T.CylinderGeometry(0.085, 0.085, 0.04, 8),
    lampM = new T.MeshBasicMaterial({ color: 0xf6f9ff });
  for (const s of [-1, 1])
    for (const xo of [0.62, 0.43]) {
      const y = 0.58,
        x = ((s * xo * hw) / 0.88) * 0.88,
        z = fz(y) + 0.02;
      const L = new T.Mesh(lampG, lampM);
      L.rotation.x = PI / 2 - 0.12;
      L.position.set(x, y, z);
      o.add(L);
    }
  // front bumper: chunky black with a thin bright insert, amber indicators, chin spoiler
  q.box(f, 0, 0.3, Z1 + 0.02, w - 0.04, 0.15, 0.16, rub);
  for (const s of [-1, 1]) {
    q.box(f, s * (hw - 0.04), 0.3, Z1 - 0.12, 0.06, 0.15, 0.36, rub);
    Hl.box(f, s * (hw - 0.26), 0.32, Z1 + 0.105, 0.2, 0.06, 0.012, '#ff9a1f');
  }
  q.box(f, 0, 0.2, Z1 + 0.03, w - 0.2, 0.08, 0.12, dark);
  // hood: power-dome creases and a cowl strip ahead of the windshield

  // greenhouse: upright windshield, flat roof, short rear window over a long flat trunk
  const WB = [0.92, BL],
    WT = [0.36, 1.3],
    RT = [-0.62, 1.3],
    RB = [-1.12, BL + 0.02],
    xb = hw - 0.1,
    xt = hw - 0.2;
  const P = (s, zz, yy, x) => [s * x, yy, zz];
  W.quad(P(1, WB[0], WB[1], xb), P(-1, WB[0], WB[1], xb), P(-1, WT[0], WT[1], xt), P(1, WT[0], WT[1], xt), glass); // windshield
  q.quad(P(1, WT[0], WT[1], xt), P(-1, WT[0], WT[1], xt), P(-1, RT[0], RT[1], xt), P(1, RT[0], RT[1], xt), c); // roof
  W.quad(P(-1, RB[0], RB[1], xb), P(1, RB[0], RB[1], xb), P(1, RT[0], RT[1], xt), P(-1, RT[0], RT[1], xt), glass); // rear window
  for (const s of [-1, 1]) {
    const a = P(s, WB[0], WB[1], xb),
      b = P(s, WT[0], WT[1], xt),
      cc = P(s, RT[0], RT[1], xt),
      d = P(s, RB[0], RB[1], xb),
      m1 = P(s, -0.12, BL, xb),
      m2 = P(s, -0.12, 1.3, xt);
    const side = s > 0 ? [a, b, m2, m1] : [m1, m2, b, a],
      side2 = s > 0 ? [m1, m2, cc, d] : [d, cc, m2, m1];
    W.quad(...side, glass);
    W.quad(...side2, glass);
    // black window surround (shadow-line trim), slim pillars, B-pillar, rain gutter
    q.box(f, s * (xb + 0.005), BL - 0.005, -0.1, 0.02, 0.03, 2.06, dark);
    {
      const g = new G(),
        A = a,
        B = b;
      const mx = (A[0] + B[0]) / 2,
        my = (A[1] + B[1]) / 2,
        mz = (A[2] + B[2]) / 2,
        len = Math.hypot(B[1] - A[1], B[2] - A[2]),
        ang = Math.atan2(B[2] - A[2], B[1] - A[1]);
      g.box(tf(0, 0, 0, 0), 0, -len / 2, 0, 0.06, len, 0.06, dark);
      const m = g.mesh(mat);
      m.position.set(mx, my, mz);
      m.rotation.x = ang;
      o.add(m);
    }
    {
      const g = new G(),
        A = d,
        B = cc;
      const mx = (A[0] + B[0]) / 2,
        my = (A[1] + B[1]) / 2,
        mz = (A[2] + B[2]) / 2,
        len = Math.hypot(B[1] - A[1], B[2] - A[2]),
        ang = Math.atan2(B[2] - A[2], B[1] - A[1]);
      g.box(tf(0, 0, 0, 0), 0, -len / 2, 0, 0.09, len, 0.07, c);
      const m = g.mesh(mat);
      m.position.set(mx, my, mz);
      m.rotation.x = ang;
      o.add(m);
    }
    q.box(f, s * (xb - 0.035), BL, -0.12, 0.06, 0.54, 0.07, dark);
    // body-side detailing: beltline crease highlight, door shut lines, rubbing strip, handle, lock, mirror, side marker
    q.box(f, s * (hw + 0.012), 0.52, 0.05, 0.02, 0.05, l - 0.75, rub);
    q.box(f, s * (hw + 0.075), 0.82, 0.74, 0.11, 0.09, 0.15, dark);
    q.box(f, s * (hw + 0.02), 0.8, 0.76, 0.07, 0.03, 0.05, dark);
    // fuel door on the right rear quarter
  }
  // flat trunk lid with shut line and a small lip spoiler on the trailing edge
  q.box(f, 0, BL + 0.01, Z0 + 0.07, w - 0.2, 0.05, 0.14, c);
  q.box(f, 0, BL + 0.055, Z0 + 0.03, w - 0.22, 0.025, 0.12, c);
  // rear: full-width ribbed tail-lamp bands (red / amber / reverse), black centre panel, plate recess, bumper, twin exhaust
  {
    const y0 = 0.5,
      y1 = 0.7,
      zz = Z0 - 0.01;
    q.box(f, 0, y0, zz, w - 0.12, y1 - y0, 0.02, dark);
    for (const s of [-1, 1]) {
      Hl.box(f, s * (hw - 0.24), y0 + 0.11, zz - 0.012, 0.34, 0.09, 0.012, '#d01818');
      Hl.box(f, s * (hw - 0.24), y0 + 0.03, zz - 0.012, 0.34, 0.06, 0.012, '#ff8a14');
      Hl.box(f, s * (hw - 0.5), y0 + 0.03, zz - 0.012, 0.12, 0.06, 0.012, '#f2f2ee');
    }
    q.box(f, 0, y0 + 0.02, zz - 0.012, 0.42, 0.15, 0.012, '#1e2024');
    q.box(f, 0, y0 + 0.04, zz - 0.02, 0.32, 0.1, 0.008, '#e9e7df');
  }
  q.box(f, 0, 0.29, Z0 - 0.03, w - 0.04, 0.15, 0.16, rub);
  for (const s of [-1, 1]) q.box(f, s * (hw - 0.04), 0.29, Z0 + 0.14, 0.06, 0.15, 0.36, rub);
  for (const x of [-0.5, -0.37]) {
    const g = new G();
    g.box(tf(0, 0, 0, 0), 0, -0.035, 0, 0.075, 0.075, 0.22, '#9a9fa4');
    g.box(tf(0, 0, 0, 0), 0, -0.022, -0.11, 0.05, 0.05, 0.01, '#0c0c0c');
    const m = g.mesh(mat);
    m.position.set(x, 0.215, Z0 + 0.02);
    o.add(m);
  }
  q.box(f, 0, 0.16, 0, w - 0.16, 0.08, l - 0.4, dark);
  // flared wheel arches: dark wheel opening painted onto the side, with a raised flare lip standing proud of the body around it
  const WB2 = 1.3,
    R0 = 0.385,
    WY = 0.33;
  for (const s of [-1, 1])
    for (const z of [-WB2, WB2]) {
      const xw = s * (hw + 0.004),
        N = 6;
      for (let k = 0; k < N; k++) {
        const a0 = (PI * k) / N,
          a1 = (PI * (k + 1)) / N;
        q.tri(
          [xw, WY, z],
          [xw, WY + Math.sin(a0) * R0, z + Math.cos(a0) * R0],
          [xw, WY + Math.sin(a1) * R0, z + Math.cos(a1) * R0],
          '#0b0b0c',
        );
      }
      q.quad([xw, SILL - 0.02, z - R0], [xw, SILL - 0.02, z + R0], [xw, WY, z + R0], [xw, WY, z - R0], '#0b0b0c');
      const xi = s * (hw - 0.01),
        xo = s * (hw + 0.038),
        r1 = R0,
        r2 = R0 + 0.06;
      for (let k = 0; k < N; k++) {
        const a0 = (PI * k) / N,
          a1 = (PI * (k + 1)) / N,
          c0 = Math.cos(a0),
          s0 = Math.sin(a0),
          c1 = Math.cos(a1),
          s1 = Math.sin(a1),
          pt = (x, r, cc, ss) => [x, WY + ss * r, z + cc * r];
        q.quad(pt(xo, r1, c0, s0), pt(xo, r1, c1, s1), pt(xo, r2, c1, s1), pt(xo, r2, c0, s0), c); // flare face
        q.quad(pt(xi, r2, c0, s0), pt(xo, r2, c0, s0), pt(xo, r2, c1, s1), pt(xi, r2, c1, s1), crease); // flare top blending into the body
        q.quad(pt(xi, r1, c0, s0), pt(xo, r1, c0, s0), pt(xo, r1, c1, s1), pt(xi, r1, c1, s1), '#0b0b0c');
      } // inner lip
      // flare skirts down to the sill at both ends
      for (const e of [-1, 1])
        q.box(f, s * (hw + 0.014), SILL - 0.02, z + e * (R0 + 0.03), 0.05, WY - SILL + 0.02, 0.06, c);
    }
  // wheels in the game's blocky style: stacked-box tyres, square silver face with a simple cross-hatch, centre cap
  for (const x of [-1, 1])
    for (const z of [-WB2, WB2]) {
      const cx = x * (hw - 0.09);
      q.box(f, cx, 0.01, z, 0.24, 0.64, 0.5, '#141414');
      q.box(f, cx, 0.08, z, 0.24, 0.5, 0.64, '#141414');
      const rx = cx + x * 0.125;
      q.box(f, rx, 0.17, z, 0.02, 0.32, 0.32, '#c9ced3');
      for (const d of [-0.07, 0.07]) {
        q.box(f, rx + x * 0.012, 0.17, z + d, 0.012, 0.32, 0.03, '#7c8288');
        q.box(f, rx + x * 0.012, 0.33 + d - 0.015, z, 0.012, 0.03, 0.32, '#7c8288');
      }
      q.box(f, rx + x * 0.02, 0.29, z, 0.014, 0.08, 0.08, '#e2e5e8');
    }
  o.flamePos = [
    [-0.5, 0.215, Z0 - 0.1],
    [-0.37, 0.215, Z0 - 0.1],
  ];
  o.add(q.mesh(mat), W.mesh(mat, 0), Hl.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0));
  return o;
}
