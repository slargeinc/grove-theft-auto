// The ramp truck and the rail bridges

// ---- the ramp truck: a car hauler with its top deck jacked up into a 34-degree ramp, pointed across the creek mouth off Riverside Drive
const RAMP = { x: -997.3, z: 205.5, to: [-1035.8, 134.7], run: 9, rise: 6, w: 4.2 };
function rampBuild() {
  const R0 = RAMP,
    h = Math.atan2(R0.to[0] - R0.x, R0.to[1] - R0.z),
    c = Math.cos(h),
    s = Math.sin(h),
    L = (x, z) => [R0.x + x * c + z * s, R0.z - x * s + z * c],
    foot = L(0, -R0.run / 2),
    g0 = ground(foot[0], foot[1]) - 0.05;
  R0.h = h;
  R0.g0 = g0;
  const f = tf(R0.x, g0, R0.z, h),
    q = new G(),
    z0 = -R0.run / 2,
    z1 = R0.run / 2,
    yT = R0.rise,
    W = R0.w / 2,
    Y = z => ((z - z0) / R0.run) * yT;
  // the steel ramp deck with rungs and side rails
  q.quad(f(-W, Y(z0) + 0.06, z0), f(W, Y(z0) + 0.06, z0), f(W, yT + 0.06, z1), f(-W, yT + 0.06, z1), '#8d9196');
  for (let z = z0 + 0.4; z < z1; z += 0.6) q.box(f, 0, Y(z) + 0.04, z, W * 2 - 0.2, 0.06, 0.08, '#6d7176');
  for (const sx of [-1, 1]) {
    q.quad(f(sx * W, Y(z0), z0), f(sx * W, Y(z0) + 0.35, z0), f(sx * W, yT + 0.35, z1), f(sx * W, yT, z1), '#c8202c');
    for (let z = z0 + 1; z < z1; z += 2) q.box(f, sx * (W - 0.1), 0, z, 0.18, Y(z), 0.18, '#3a3f44');
  }
  q.box(f, 0, yT - 0.4, z1 - 0.1, W * 2, 0.45, 0.25, '#3a3f44');
  // the hauler: chassis, wheels, the jacks under the deck, and the cab out front
  q.box(f, 0, 0.55, -1, 2.4, 0.45, 12, '#2a2c2f');
  for (const z of [-5.5, -4.2, -2.9, 3.6]) for (const sx of [-1, 1]) q.box(f, sx * 1.15, 0, z, 0.4, 1, 1, '#1b1b1b');
  for (const sx of [-1, 1]) q.box(f, sx * 1.3, 1, z1 - 1.2, 0.35, yT - 1.2, 0.35, '#d9a21b');
  q.box(f, 0, 0.4, z1 + 2.4, 2.5, 2.9, 2.8, '#1f4e8a');
  q.box(f, 0, 2.2, z1 + 3.82, 2.2, 0.8, 0.05, '#27343c');
  q.box(f, 0, 3.3, z1 + 1.4, 2.3, 0.18, 0.6, '#c9ced3');
  for (const sx of [-1, 1]) q.box(f, sx * 1.15, 0, z1 + 2.6, 0.4, 1, 1, '#1b1b1b');
  world.add(q.mesh(mat));
  const cb = L(0, z1 + 2.4);
  addOBB(cb[0], cb[1], h, 1.3, 1.5, g0 - 1, g0 + 3.4);
  // drivable surface: climbs from the ground to the lip, then you're airborne
  (window.WALKS = window.WALKS || []).push((X, Z) => {
    const dx = X - R0.x,
      dz = Z - R0.z,
      lx = dx * c - dz * s,
      lz = dx * s + dz * c;
    return Math.abs(lx) < W && lz > z0 && lz < z1 ? g0 + Y(lz) + 0.06 : -1e9;
  });
}
// ---- rail bridges: wherever a track dips into water, carry it across on a level steel bridge between the banks
let RB = null;
function railBr() {
  if (RB) return RB;
  RB = [];
  const spans = p => {
    const pts = [];
    for (let i = 0; i < p.length - 2; i += 2) {
      const d = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]),
        n = Math.max(1, Math.ceil(d / 2));
      for (let k = 0; k < n; k++) {
        const x = p[i] + ((p[i + 2] - p[i]) * k) / n,
          z = p[i + 1] + ((p[i + 3] - p[i + 1]) * k) / n;
        pts.push([x, z, tri(x, z)]);
      }
    }
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][2] >= 0.3) continue;
      let a = i,
        b = i;
      while (b + 1 < pts.length && pts[b + 1][2] < 0.3) b++;
      i = b;
      let mL = -9,
        mR = -9;
      for (let k = Math.max(0, a - 25); k < a; k++) mL = Math.max(mL, pts[k][2]);
      for (let k = b + 1; k <= Math.min(pts.length - 1, b + 25); k++) mR = Math.max(mR, pts[k][2]);
      const H = Math.min(mL, mR) - 0.15;
      if (H < 0.8) continue;
      while (a > 0 && pts[a][2] < H) a--;
      while (b < pts.length - 1 && pts[b][2] < H) b++;
      const A = pts[a],
        B = pts[b];
      if (Math.hypot(B[0] - A[0], B[1] - A[1]) > 140) continue;
      const s = { ax: A[0], az: A[1], bx: B[0], bz: B[1], ya: A[2], yb: B[2] };
      if (!RB.some(r => Math.hypot((r.ax + r.bx) / 2 - (s.ax + s.bx) / 2, (r.az + r.bz) / 2 - (s.az + s.bz) / 2) < 4))
        RB.push(s);
    }
  };
  try {
    for (const p of D.rails) spans(p);
    spans(D.train);
  } catch (e) {
    console.warn('railbr', e);
  }
  return RB;
}
function railBrY(x, z) {
  for (const r of railBr()) {
    const [d, t] = segD(x, z, r.ax, r.az, r.bx, r.bz);
    if (d < 3.2 && t > 0 && t < 1) return lerp(r.ya, r.yb, t);
  }
  return -1e9;
}
function railBrBuild() {
  const q = new G();
  for (const r of railBr()) {
    const L = Math.hypot(r.bx - r.ax, r.bz - r.az),
      h = Math.atan2(r.bx - r.ax, r.bz - r.az),
      y = (r.ya + r.yb) / 2,
      f = tf((r.ax + r.bx) / 2, y, (r.az + r.bz) / 2, h);
    q.box(f, 0, -1.05, 0, 3.4, 0.9, L + 1, '#5a5f63');
    for (const sx of [-1, 1]) {
      q.box(f, sx * 1.75, -1.1, 0, 0.3, 2.2, L + 1, '#6b4a32');
      q.box(f, sx * 1.75, 1.05, 0, 0.22, 0.12, L + 1, '#6b4a32');
      for (let z = -L / 2; z <= L / 2; z += 3) q.box(f, sx * 1.75, -0.15, z, 0.18, 1.3, 0.18, '#6b4a32');
    }
    for (let z = -L / 2 + 6; z < L / 2 - 3; z += 11) {
      const p = f(0, 0, z),
        g0 = tri(p[0], p[2]);
      q.box(tf(p[0], g0 - 2, p[2], h), 0, 0, 0, 2.6, Math.max(0.5, y - 1.05 - g0 + 2), 1.4, '#a5a298');
    }
  }
  world.add(q.mesh(mat));
}
