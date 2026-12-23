// The hillside house off Town Hwy 262

// ---- the hillside house off Town Hwy 262: a long gravel drive up to a gravel yard, and a 2-story house with a walk-out garage level dug into the hill
const HH = {
  drive: [
    [1235.6, -198.3],
    [1236.6, -180],
    [1237, -150],
    [1237, -120],
    [1236, -100],
    [1231, -86],
  ],
  yard: { x: 1229, z: -71, r: 19, rz: 14 },
  house: { x: 1222.5, z: -80 },
  rot: 0.205,
  clr: { x: 1249.4, z: -210.3, r: 47 },
  W: 11,
  D: 9,
};
// reshape the hill around the house before the terrain is built: high ground behind and along the west wall, level with the first log floor
// (so the front door steps straight out onto it), sloping down to garage level on the east side and in front (the yard)
function hhPose() {
  const H = HH.house,
    r = HH.rot,
    hd = HH.D / 2,
    fx = Math.sin(r),
    fz = Math.cos(r);
  if (HH.y0 == null) HH.y0 = Math.min(tri(H.x + fx * hd, H.z + fz * hd), tri(H.x, H.z)) - 0.15;
  return { r, c: Math.cos(r), s: Math.sin(r) };
}
function hhSculpt() {
  const { c, s } = hhPose(),
    H = HH.house,
    hw = HH.W / 2,
    hd = HH.D / 2,
    lo = HH.y0,
    hi = HH.y0 + 2.8,
    R0 = 7,
    R1 = 18,
    sm = (a, b, v) => {
      const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
  const i0 = Math.max(0, Math.floor((H.x - 30 - g.x0) / g.dx)),
    i1 = Math.min(g.nx - 1, Math.ceil((H.x + 30 - g.x0) / g.dx)),
    j0 = Math.max(0, Math.floor((H.z - 30 - g.z0) / g.dx)),
    j1 = Math.min(g.nz - 1, Math.ceil((H.z + 30 - g.z0) / g.dx));
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const x = g.x0 + i * g.dx,
        z = g.z0 + j * g.dx,
        dx = x - H.x,
        dz = z - H.z,
        lx = dx * c - dz * s,
        lz = dx * s + dz * c;
      // distance outside the house's footprint
      const ox = Math.max(0, Math.abs(lx) - hw),
        oz = Math.max(0, Math.abs(lz) - hd),
        d = Math.hypot(ox, oz),
        w = 1 - sm(R0, R1, d);
      if (w <= 0) continue;
      const east = sm(1, hw + 1.5, lx),
        front = sm(hd - 3, hd + 1, lz),
        k = (1 - east) * (1 - front),
        target = lo + (hi - lo) * k,
        k0 = j * g.nx + i,
        cur = HT[k0] / 50;
      HT[k0] = Math.round(lerp(cur, target, w) * 50);
    }
}
// no trees on the yard, the drive or the house
function hhTreeOK(x, z) {
  const Y = HH.yard;
  if (((x - Y.x) / (Y.r + 3)) ** 2 + ((z - Y.z) / (Y.rz + 3)) ** 2 < 1) return false;
  if (Math.hypot(x - HH.house.x, z - HH.house.z) < 11) return false;
  for (let i = 0; i < HH.drive.length - 1; i++) {
    const [a, b] = HH.drive[i],
      [c, d] = HH.drive[i + 1],
      dx = c - a,
      dz = d - b,
      L = dx * dx + dz * dz || 1,
      t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / L));
    if (Math.hypot(a + t * dx - x, b + t * dz - z) < 4) return false;
  }
  try {
    if (Math.hypot(x - YSA.x, z - YSA.z) < YSA.clr) return false;
  } catch (e) {}
  return true;
}
function hhBuild() {
  const q = new G(),
    pv = new G(),
    gravel = '#b7ad99',
    trim = '#ece9e2',
    roof = '#4a4c50',
    win = '#2b3742',
    con = '#8c8a85';
  // gravel drive and yard
  strip(pv, HH.drive, 3.8, gravel, 0.16);
  {
    const P = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2,
        k = 1 + 0.06 * Math.sin(a * 3);
      P.push(HH.yard.x + Math.cos(a) * HH.yard.r * k, HH.yard.z + Math.sin(a) * HH.yard.rz * k);
    }
    drape(pv, P, gravel, 0.15);
  }
  world.add(pv.mesh(areaMat, 0));
  // wooden posts where the drive leaves the road, like the real one
  for (const [px, pz] of [
    [1232.2, -194],
    [1240.6, -191.5],
  ]) {
    const y = tri(px, pz);
    q.box(tf(px, y - 0.2, pz, 0), 0, 0, 0, 0.22, 1.6, 0.22, '#5b4634');
    q.box(tf(px, y - 0.2, pz, 0), 0, 1.25, 0.12, 0.18, 0.12, 0.02, '#ecebe6');
  }
  // the house: front (garage doors) faces the yard, downhill
  const H = HH.house,
    r = HH.rot,
    hw = HH.W / 2,
    hd = HH.D / 2;
  hhPose();
  const y0 = HH.y0,
    F = tf(H.x, y0, H.z, r),
    B = (x, y, z, w, h, d, c) => q.box(F, x, y, z, w, h, d, c);
  // walk-out level: block foundation on the sides and back, siding across the exposed front
  B(0, -2, 0, HH.W, 4.8, HH.D, con);
  for (let k = 1; k < 6; k++) B(0, k * 0.46, hd + 0.005, HH.W, 0.02, 0.01, '#7d7b77');
  for (const x of [-2.6, 2.6]) {
    B(x, 0, hd + 0.02, 2.6, 2.25, 0.06, trim);
    for (let k = 1; k < 4; k++) B(x, k * 0.56, hd + 0.06, 2.5, 0.03, 0.02, '#cfccc4');
  }
  B(0, 2.25, hd + 0.03, HH.W, 0.12, 0.05, trim);
  // two stories above
  // log walls: stacked round logs with dark chinking between them, shades varying log to log
  B(0, 2.8, 0, HH.W, 5.4, HH.D, '#2e1d10');
  const LOG = ['#6b4428', '#5c3920', '#76492a', '#634026', '#57361e', '#704629'];
  for (let i = 0, y = 2.82; y < 8.18; i++, y += 0.27) {
    const c = LOG[(i * 7 + 3) % LOG.length],
      c2 = LOG[(i * 5 + 1) % LOG.length];
    B(0, y, hd + 0.03, HH.W + 0.36, 0.23, 0.08, c);
    B(0, y, -hd - 0.03, HH.W + 0.36, 0.23, 0.08, c2);
    B(hw + 0.03, y, 0, 0.08, 0.23, HH.D + 0.36, c2);
    B(-hw - 0.03, y, 0, 0.08, 0.23, HH.D + 0.36, c);
    if (i % 3 == 0)
      for (const [x, z] of [
        [-3.1, hd + 0.075],
        [2.4, -hd - 0.075],
      ])
        B(x, y + 0.08, z, 0.07, 0.07, 0.01, '#2a1a0e');
  }
  B(0, 2.8, 0, HH.W + 0.4, 0.12, HH.D + 0.4, con);
  const winAt = (x, y, face) => {
    if (face == 'f' || face == 'b') {
      const z = (face == 'f' ? 1 : -1) * (hd + 0.09);
      B(x, y, z, 1.1, 1.3, 0.05, trim);
      B(x, y + 0.08, z + (face == 'f' ? 0.02 : -0.02), 0.94, 1.14, 0.04, win);
    } else {
      const xx = (face == 'r' ? 1 : -1) * (hw + 0.09);
      B(xx, y, 0 + x, 0.05, 1.3, 1.1, trim);
      B(xx + (face == 'r' ? 0.02 : -0.02), y + 0.08, x, 0.04, 1.14, 0.94, win);
    }
  };
  for (const x of [-3.6, -1.2, 1.2, 3.6]) {
    winAt(x, 3.6, 'f');
    winAt(x, 6.3, 'f');
  }
  for (const x of [-3.6, 3.6]) {
    winAt(x, 3.6, 'b');
    winAt(x, 6.3, 'b');
  }
  for (const x of [-2.2, 2.2]) {
    winAt(x, 3.6, 'l');
    winAt(x, 6.3, 'l');
    winAt(x, 3.6, 'r');
    winAt(x, 6.3, 'r');
  }
  // the front door is up the hill, on the back wall, with a small stoop
  B(0, 2.8, -hd - 0.09, 1.1, 2.2, 0.06, trim);
  B(0, 2.85, -hd - 0.12, 0.92, 2.05, 0.04, '#f4f2ec');
  B(0, 2.6, -hd - 1, 2.2, 0.22, 1.8, con);
  // gable roof, ridge running side to side
  const P = (x, y, z) => F(x, y, z),
    ry = 8.2,
    pk = 10.3,
    ox = hw + 0.45,
    oz = hd + 0.55;
  q.quad(P(-ox, ry, oz), P(ox, ry, oz), P(ox, pk, 0), P(-ox, pk, 0), roof);
  q.quad(P(ox, ry, -oz), P(-ox, ry, -oz), P(-ox, pk, 0), P(ox, pk, 0), roof);
  for (const s of [-1, 1])
    q.tri(P(s * (hw + 0.07), ry, hd), P(s * (hw + 0.07), ry, -hd), P(s * (hw + 0.07), pk - 0.15, 0), '#5c3920');
  world.add(q.mesh(mat));
  addOBB(H.x, H.z, r, hw, hd, y0 - 3, y0 + pk);
  // the family's vehicles, parked off the east side of the house and along the drive like in the photo
  {
    const c = Math.cos(r),
      sn = Math.sin(r),
      at = (lx, lz) => [H.x + lx * c + lz * sn, H.z - lx * sn + lz * c],
      nose = Math.atan2(-c, sn);
    for (const [k, col, lx, lz, h] of [
      ['pickup', '#7b1e1e', 10.5, -4.5, nose],
      ['van', '#e8e6e0', 10.8, 5.6, nose],
    ]) {
      const [x, z] = at(lx, lz);
      try {
        const o = addCar(k, col, x, z, h, 0);
        o.hh = 1;
      } catch (e) {}
    }
  }
}
