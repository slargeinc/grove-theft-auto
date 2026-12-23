// The mansion on Valley View Drive (outside)

// ---- the mansion at the end of Valley View Drive: 3 stories, a paved drive and forecourt on its west side, a pool to the north, and a guest house east of the pool
const MAN = {
  x: 428,
  z: -602,
  W: 24,
  D: 15,
  rot: -0.28,
  L: 60.5,
  pad: [398, -640, 458, -578],
  gone: [
    [422, -572],
    [425, -552],
    [396, -549],
    [427, -532],
    [392, -519],
    [418, -492],
    [390, -503],
  ],
  drive: [
    [409.3, -580.5],
    [413, -584],
    [418, -586],
  ],
  court: [410, -592, 446, -578],
  pool: { x: 426, z: -622, w: 14, d: 7 },
  deck: [414, -633, 439, -610],
  guest: { x: 447, z: -622, w: 9, d: 7.5 },
};
// level the ground under the house, forecourt, pool and guest house, blending back into the hill around them
function manSculpt() {
  const [x0, z0, x1, z1] = MAN.pad,
    B = 14,
    sm = t => t * t * (3 - 2 * t);
  const i0 = Math.max(0, Math.floor((x0 - B - g.x0) / g.dx)),
    i1 = Math.min(g.nx - 1, Math.ceil((x1 + B - g.x0) / g.dx)),
    j0 = Math.max(0, Math.floor((z0 - B - g.z0) / g.dx)),
    j1 = Math.min(g.nz - 1, Math.ceil((z1 + B - g.z0) / g.dx));
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const x = g.x0 + i * g.dx,
        z = g.z0 + j * g.dx,
        d = Math.hypot(Math.max(0, x0 - x, x - x1), Math.max(0, z0 - z, z - z1)),
        w = 1 - sm(Math.min(1, d / B));
      if (w <= 0) continue;
      const k = j * g.nx + i;
      HT[k] = Math.round(lerp(HT[k] / 50, MAN.L, w) * 50);
    }
}
function manTreeOK(x, z) {
  const [x0, z0, x1, z1] = MAN.pad;
  if (x > x0 - 3 && x < x1 + 3 && z > z0 - 3 && z < z1 + 3) return false;
  for (let i = 0; i < MAN.drive.length - 1; i++) {
    const [a, b] = MAN.drive[i],
      [c, d] = MAN.drive[i + 1],
      dx = c - a,
      dz = d - b,
      L = dx * dx + dz * dz || 1,
      t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / L));
    if (Math.hypot(a + t * dx - x, b + t * dz - z) < 4) return false;
  }
  return true;
}
function manBuild() {
  const q = new G(),
    pv = new G(),
    deckc = '#e4ddcf',
    wall = '#efe9dd',
    trim = '#ffffff',
    roof = '#3e4247',
    win = '#2a3946',
    stone = '#b9b2a4',
    y = MAN.L;
  const R = (a, b, c, d) => [a, b, c, b, c, d, a, d];
  strip(pv, MAN.drive, 4.4, '#5a5c5e', 0.14);
  drape(pv, R(...MAN.court), '#5a5c5e', 0.12);
  drape(pv, R(...MAN.deck), deckc, 0.12);
  {
    const P = MAN.pool;
    drape(pv, R(P.x - P.w / 2, P.z - P.d / 2, P.x + P.w / 2, P.z + P.d / 2), '#3aa6d8', 0.16);
  }
  world.add(pv.mesh(areaMat, 0));
  // the house, after the real one: grey stucco, white trim, front (garage + doors) facing south, turned a little west
  const r = MAN.rot,
    F = tf(MAN.x, y - 0.3, MAN.z, r),
    B = (x, yy, z, w, h, d, c) => q.box(F, x, yy, z, w, h, d, c),
    P = (x, yy, z) => F(x, yy, z),
    hw = MAN.W / 2,
    hd = MAN.D / 2,
    E = 9.6,
    st = '#b9b5ad',
    st2 = '#a9a59d',
    wh = '#f4f3ef',
    gl = '#5d7f97',
    rf = '#5a5d61';
  B(0, 0, 0, MAN.W, E, MAN.D, st);
  for (const yy of [3.2, 6.4]) B(0, yy, 0, MAN.W + 0.06, 0.12, MAN.D + 0.06, st2);
  const mwin = (x, yy, z, w, h, face = 1) => {
    B(x, yy, z + face * 0.04, w + 0.24, h + 0.24, 0.06, wh);
    B(x, yy + 0.12, z + face * 0.08, w, h, 0.04, gl);
    const n = Math.max(1, Math.round(w / 0.9));
    for (let k = 1; k < n; k++) B(x - w / 2 + (k * w) / n, yy + 0.12, z + face * 0.1, 0.06, h, 0.03, wh);
  };
  const sw = (x, yy, z, w, h, face) => {
    B(x + face * 0.04, yy, z, 0.06, h + 0.24, w + 0.24, wh);
    B(x + face * 0.08, yy + 0.12, z, 0.04, h, w, gl);
  };
  // centre bay: stands forward, tall stacked windows with an arched top, big white garage door below
  B(0, 0, hd + 0.6, 6.4, E + 0.8, 1.2, st);
  B(0, 0, hd + 1.22, 4.8, 2.75, 0.06, wh);
  for (let k = 1; k < 4; k++) B(0, k * 0.68, hd + 1.26, 4.7, 0.04, 0.02, '#d9d7d1');
  B(0, 2.75, hd + 1.22, 5.2, 0.35, 0.08, wh);
  mwin(0, 3.7, hd + 1.2, 3.6, 1.9);
  mwin(0, 6.6, hd + 1.2, 3.6, 1.9);
  mwin(0, 9.1, hd + 1.2, 3.4, 1.2);
  B(0, 10.4, hd + 1.32, 2.6, 0.5, 0.04, gl);
  B(0, 10.4, hd + 1.28, 2.9, 0.62, 0.03, wh);
  B(0, 10.9, hd + 1.33, 1.6, 0.35, 0.04, gl);
  // west part: french doors at ground, wide windows above
  B(-6.4, 0, hd + 0.03, 2.4, 2.5, 0.06, wh);
  for (const x of [-7, -5.8]) B(x, 0.08, hd + 0.07, 1.05, 2.3, 0.04, '#9c6a3a');
  mwin(-6.4, 3.7, hd, 3.4, 1.8);
  mwin(-6.6, 6.9, hd, 2.8, 1.6);
  // east part: a side door, then the covered upper porch at the southeast corner
  B(3.9, 0, hd + 0.03, 1, 2.3, 0.06, wh);
  mwin(6.8, 0.9, hd, 1, 1.2);
  mwin(5.2, 3.7, hd, 1.6, 1.6);
  B(9.4, 3.2, hd + 1.6, 5, 0.25, 3.2, st2);
  for (const x of [7.1, 11.7]) B(x, 3.45, hd + 3, 0.3, 3, 0.3, st);
  B(9.4, 6.45, hd + 1.6, 5.4, 0.25, 3.6, st2);
  B(9.4, 3.45, hd + 3.1, 4.6, 1, 0.1, st);
  for (const x of [-hw + 2, -hw + 6]) for (const yy of [3.7, 6.9]) mwin(x, yy, -hd, 2.2, 1.6, -1);
  for (const x of [2, 6.5, 10]) for (const yy of [3.7, 6.9]) mwin(x, yy, -hd, 2, 1.6, -1);
  for (const z of [-3.5, 3]) for (const yy of [3.7, 6.9]) sw(hw, yy, z, 2, 1.6, 1);
  sw(-hw, 3.7, 3.2, 1.4, 1.6, -1);
  // outside staircase at the southeast corner, climbing to the upper porch
  for (let k = 0; k < 12; k++) {
    const t = k / 12;
    B(hw + 1.1, t * 3.2, hd + 5 - t * 4.6, 2, 3.2 / 12 + 0.02, 0.42, '#9b968c');
  }
  for (const s of [-1, 1])
    q.quad(
      P(hw + 1.1 + s * 1.05, 0, hd + 5.2),
      P(hw + 1.1 + s * 1.05, 0, hd + 0.4),
      P(hw + 1.1 + s * 1.05, 4.1, hd + 0.4),
      P(hw + 1.1 + s * 1.05, 0.9, hd + 5.2),
      '#c8c3b8',
    );
  B(hw + 1.1, 3.2, hd - 0.4, 2.2, 0.2, 1.8, '#9b968c');
  // the tall chimney stack on the west end
  B(-hw - 0.7, 0, -1.2, 1.8, 13.6, 2.6, st);
  B(-hw - 0.7, 13.6, -1.2, 2.1, 0.35, 2.9, wh);
  B(-hw - 0.7, 10.6, -1.2, 1.86, 0.12, 2.66, st2);
  // roofs: main gable running east-west, a tall front gable over the centre bay, lower roof over the east porch
  const ox = hw + 0.5,
    oz = hd + 0.5,
    rk = 12.4;
  B(0, E, 0, MAN.W + 0.8, 0.2, MAN.D + 0.8, wh);
  q.quad(P(-ox, E + 0.2, oz), P(ox, E + 0.2, oz), P(ox, rk, 0), P(-ox, rk, 0), rf);
  q.quad(P(ox, E + 0.2, -oz), P(-ox, E + 0.2, -oz), P(-ox, rk, 0), P(ox, rk, 0), rf);
  for (const s of [-1, 1]) q.tri(P(s * hw, E + 0.2, hd), P(s * hw, E + 0.2, -hd), P(s * hw, rk - 0.1, 0), st);
  const fz = hd + 1.4,
    fp = 13.4;
  q.quad(P(-3.6, E + 0.6, fz), P(0, fp, fz), P(0, fp, 0), P(-3.6, E + 0.6, 0), rf);
  q.quad(P(0, fp, fz), P(3.6, E + 0.6, fz), P(3.6, E + 0.6, 0), P(0, fp, 0), rf);
  q.tri(P(-3.2, E + 0.8, hd + 1.2), P(3.2, E + 0.8, hd + 1.2), P(0, fp - 0.3, hd + 1.2), st);
  for (let k = 0; k < 12; k++) {
    const t = k / 12,
      t2 = (k + 1) / 12,
      h = fp - E - 0.6;
    q.quad(
      P(-3.6 * (1 - t), E + 0.6 + h * t, fz + 0.02),
      P(-3.6 * (1 - t2), E + 0.6 + h * t2, fz + 0.02),
      P(-3.6 * (1 - t2), E + 0.75 + h * t2, fz + 0.02),
      P(-3.6 * (1 - t), E + 0.75 + h * t, fz + 0.02),
      wh,
    );
    q.quad(
      P(3.6 * (1 - t2), E + 0.6 + h * t2, fz + 0.02),
      P(3.6 * (1 - t), E + 0.6 + h * t, fz + 0.02),
      P(3.6 * (1 - t), E + 0.75 + h * t, fz + 0.02),
      P(3.6 * (1 - t2), E + 0.75 + h * t2, fz + 0.02),
      wh,
    );
  }
  q.quad(P(6.6, 6.7, hd + 3.6), P(12.2, 6.7, hd + 3.6), P(12.2, 7.9, hd), P(6.6, 7.9, hd), rf);
  // shrubs along the front, two tall evergreens by the stairs
  for (const [x, zz, s] of [
    [-10.5, hd + 1.2, 1.3],
    [-8.6, hd + 1.3, 1.1],
    [-11.6, hd - 2, 1.4],
    [8, hd + 0.9, 0.9],
    [hw + 2.9, hd + 3, 1.1],
  ]) {
    const [wx, , wz] = P(x, 0, zz),
      wy = tri(wx, wz);
    q.box(tf(wx, wy, wz, 0), 0, 0, 0, s * 1.6, s * 1.3, s * 1.6, '#8a4a3a');
  }
  for (const [x, zz] of [
    [hw + 3.6, hd - 1],
    [hw + 4.4, hd + 2.5],
  ]) {
    const [wx, , wz] = P(x, 0, zz),
      wy = tri(wx, wz);
    q.box(tf(wx, wy, wz, 0), 0, 0, 0, 1.1, 4.2, 1.1, '#2f5a33');
    q.box(tf(wx, wy, wz, 0), 0, 4.2, 0, 0.7, 1.4, 0.7, '#2f5a33');
  }
  // pool: a stone coping around the water, loungers on the deck
  {
    const P = MAN.pool,
      yy = tri(P.x, P.z);
    const C = tf(P.x, yy, P.z, 0);
    for (const s of [-1, 1]) {
      q.box(C, 0, 0, s * (P.d / 2 + 0.2), P.w + 0.8, 0.22, 0.4, stone);
      q.box(C, s * (P.w / 2 + 0.2), 0, 0, 0.4, 0.22, P.d, stone);
    }
    for (let i = 0; i < 4; i++) {
      const lx = P.x - 5 + i * 3.2,
        lz = P.z + P.d / 2 + 2,
        ly = tri(lx, lz);
      q.box(tf(lx, ly, lz, 0), 0, 0.25, 0, 0.8, 0.12, 1.9, '#f4f2ec');
      q.box(tf(lx, ly, lz, 0), 0, 0.37, -0.75, 0.8, 0.5, 0.12, '#f4f2ec');
    }
  }
  // guest house east of the pool
  {
    const Gh = MAN.guest,
      gy = tri(Gh.x, Gh.z) - 0.3,
      F2 = tf(Gh.x, gy, Gh.z, 0),
      B2 = (x, yy, z, w, h, d, c) => q.box(F2, x, yy, z, w, h, d, c),
      ghw = Gh.w / 2,
      ghd = Gh.d / 2;
    B2(0, 0, 0, Gh.w, 0.5, Gh.d, stone);
    B2(0, 0.5, 0, Gh.w, 3, Gh.d, wall);
    B2(0, 3.5, 0, Gh.w + 0.2, 0.18, Gh.d + 0.2, trim);
    B2(-ghw - 0.04, 0.6, 0, 0.06, 2.3, 1.1, trim);
    B2(-ghw - 0.07, 0.65, 0, 0.04, 2.2, 0.95, '#3a2a1c');
    for (const z of [-2.2, 2.2]) B2(-ghw - 0.05, 1.3, z, 0.05, 1.4, 1.2, win);
    for (const x of [-2.5, 0, 2.5]) for (const s of [-1, 1]) B2(x, 1.3, s * (ghd + 0.05), 1.2, 1.4, 0.05, win);
    const P = (x, yy, z) => F2(x, yy, z);
    q.quad(
      P(-ghw - 0.4, 3.68, ghd + 0.4),
      P(ghw + 0.4, 3.68, ghd + 0.4),
      P(ghw + 0.4, 5.4, 0),
      P(-ghw - 0.4, 5.4, 0),
      roof,
    );
    q.quad(
      P(ghw + 0.4, 3.68, -ghd - 0.4),
      P(-ghw - 0.4, 3.68, -ghd - 0.4),
      P(-ghw - 0.4, 5.4, 0),
      P(ghw + 0.4, 5.4, 0),
      roof,
    );
    for (const s of [-1, 1]) q.tri(P(s * ghw, 3.68, ghd), P(s * ghw, 3.68, -ghd), P(s * ghw, 5.3, 0), wall);
    addOBB(Gh.x, Gh.z, 0, ghw, ghd, gy - 2, gy + 6);
  }
  world.add(q.mesh(mat));
  addOBB(MAN.x, MAN.z, r, hw, hd, y - 3, y + 14);
  {
    const [a, , b] = P(0, 0, hd + 0.6);
    addOBB(a, b, r, 3.2, 0.6, y - 3, y + 11);
  }
  {
    const [a, , b] = P(-hw - 0.7, 0, -1.2);
    addOBB(a, b, r, 0.9, 1.3, y - 3, y + 14);
  }
}
