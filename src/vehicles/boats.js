// The river lot, docks and boats

// ---- the river lot off Riverside Drive (where the Hollow Boys boss deals) and a boat ramp + dock into the river
const RLOT = { x: -1057.4, z: 238.5, ux: -0.555, uz: -0.832, nx: 0.832, nz: -0.555 };
const rlP = (a, s) => [RLOT.x + RLOT.ux * a + RLOT.nx * s, RLOT.z + RLOT.uz * a + RLOT.nz * s];
function riverBuild() {
  const L = new G();
  // parking stripes: two rows of ten spots facing a middle aisle
  for (const [s0, s1] of [
    [8.4, 13.4],
    [18.6, 23.6],
  ])
    for (let k = 0; k <= 10; k++) {
      const a = -14 + k * 2.8,
        p = [...rlP(a - 0.06, s0), ...rlP(a + 0.06, s0), ...rlP(a + 0.06, s1), ...rlP(a - 0.06, s1)];
      drape(L, p, '#ecebe4', 0.1);
    }
  for (const s of [13.4, 18.6]) {
    const p = [...rlP(-14, s - 0.06), ...rlP(14, s - 0.06), ...rlP(14, s + 0.06), ...rlP(-14, s + 0.06)];
    drape(L, p, '#e8c547', 0.1);
  }
  // gravel track from the road down to the ramp
  drape(L, [-1051.3, 244.9, -1054.6, 249.9, -1062.1, 254.6, -1059.4, 249.6], '#8f877a', 0.06);
  world.add(L.mesh(areaMat, 0));
  // concrete boat ramp sloping into the water
  const wx = -0.83,
    wz = 0.557,
    px = 0.557,
    pz = 0.83,
    T0 = [-1059.6, 250.6],
    len = 17,
    hw = 2.7,
    y0 = ground(T0[0], T0[1]) + 0.05,
    y1 = -1.4,
    q = new G(),
    Q = (s, o) => [T0[0] + wx * s + px * o, T0[1] + wz * s + pz * o];
  const yL = s => y0 + (y1 - y0) * (s / len),
    Y = (p, s) => Math.max(tri(p[0], p[1]) + 0.12, yL(s));
  for (let s = 0; s < len; s += 1) {
    const a = Q(s, -hw),
      b = Q(s, hw),
      c = Q(s + 1, hw),
      d = Q(s + 1, -hw);
    q.quad(
      [d[0], Y(d, s + 1), d[1]],
      [c[0], Y(c, s + 1), c[1]],
      [b[0], Y(b, s), b[1]],
      [a[0], Y(a, s), a[1]],
      s % 2 ? '#aaa69d' : '#a29e95',
    );
  }
  for (const o of [-hw, hw]) {
    for (let s = 0; s < len; s += 1) {
      const m = Q(s + 0.5, o);
      q.box(tf(m[0], Y(m, s + 0.5) - 0.22, m[1], Math.atan2(wx, wz)), 0, 0, 0, 0.25, 0.4, 1.02, '#8f8b83');
    }
  }
  // wooden dock alongside the ramp
  const D0 = 4.6,
    dy = 0.55,
    f = tf(T0[0] + px * D0, 0, T0[1] + pz * D0, Math.atan2(wx, wz));
  for (let s = 1.5; s < 22; s += 0.55) q.box(f, 0, dy, s, 2.4, 0.09, 0.48, ((s * 7) | 0) % 3 ? '#8a6a45' : '#7d5f3d');
  for (const s of [3.3, 7, 10.7, 14.4, 18.1, 21.6])
    for (const o of [-1.1, 1.1]) q.box(f, o, -2.4, s, 0.22, dy + 2.55, 0.22, '#5b4630');
  for (const s of [8, 15.5, 21]) q.box(f, 1.05, dy + 0.09, s, 0.14, 0.12, 0.4, '#3a3a3a');
  world.add(q.mesh(mat));
}
// ---- boats: drive on the Ohio. Two tied up at the river lot dock off Riverside Drive (steal them like any parked car)
Object.assign(KINDS, {
  boat: { w: 2.3, l: 6.4, v: 31, n: 'speedboat', boat: 1, dr: 0.55 },
  jon: { w: 1.7, l: 4.6, v: 17, n: 'fishing boat', boat: 1, dr: 0.3 },
});
Object.assign(SEATS, {
  boat: [
    [0.15, -0.06],
    [-0.2, -0.06],
    [-0.2, -0.28],
    [0.2, -0.28],
  ],
  jon: [
    [0, 0.05],
    [0, -0.2],
  ],
});
function boatMesh(k, c) {
  const o = new T.Group(),
    q = new G(),
    f = tf(0, 0, 0, 0),
    jon = k == 'jon',
    K = KINDS[k],
    L2 = K.l / 2,
    W2 = K.w / 2;
  // hull stations from stern to bow: [z, half width, keel y, gunwale y]
  const st = jon
    ? [
        [-L2, W2, -0.18, 0.55],
        [L2 * 0.45, W2, -0.18, 0.55],
        [L2 * 0.8, W2 * 0.86, -0.05, 0.62],
        [L2, W2 * 0.62, 0.25, 0.7],
      ]
    : [
        [-L2, W2, -0.34, 0.75],
        [-L2 * 0.3, W2, -0.34, 0.76],
        [L2 * 0.38, W2 * 0.92, -0.28, 0.8],
        [L2 * 0.75, W2 * 0.6, -0.08, 0.9],
        [L2, 0, 0.45, 1.05],
      ];
  const hullC = jon ? c : '#f1f0ec',
    low = jon ? c : '#dcd9d2',
    top = jon ? c : c,
    bot = jon ? '#7d8388' : '#b9b5ab';
  const P = (s, side, lvl) => {
    const [z, hw, ky, gy] = s;
    if (lvl == 0) return [side * hw, gy, z];
    if (lvl == 1) return [side * hw * 0.98, (gy + ky) * 0.5 + 0.08, z];
    if (lvl == 2) return [side * hw * 0.84, ky + 0.12, z];
    return [0, ky, z];
  };
  for (let i = 0; i < st.length - 1; i++) {
    const a = st[i],
      b = st[i + 1];
    for (const sd of [-1, 1]) {
      q.quad(f(...P(a, sd, 0)), f(...P(b, sd, 0)), f(...P(b, sd, 1)), f(...P(a, sd, 1)), top);
      q.quad(f(...P(a, sd, 1)), f(...P(b, sd, 1)), f(...P(b, sd, 2)), f(...P(a, sd, 2)), hullC);
      q.quad(f(...P(a, sd, 2)), f(...P(b, sd, 2)), f(...P(b, sd, 3)), f(...P(a, sd, 3)), bot);
    }
  }
  {
    const s = st[0];
    for (const sd of [-1, 1]) {
      q.quad(f(...P(s, sd, 0)), f(...P(s, sd, 1)), f(...P(s, sd, 2)), f(...P(s, sd, 3)), low);
    }
    q.quad(f(...P(s, -1, 0)), f(...P(s, 1, 0)), f(...P(s, 1, 3)), f(...P(s, -1, 3)), low);
  }
  // floor, and the covered bow deck
  const fz = jon ? L2 * 0.8 : L2 * 0.38,
    fi = jon ? 2 : 2;
  q.box(f, 0, jon ? 0.02 : 0.18, (-L2 + fz) / 2, K.w - 0.24, 0.06, fz + L2 - 0.1, jon ? '#8a9096' : '#cfc8b8');
  for (let i = fi; i < st.length - 1; i++) {
    const a = st[i],
      b = st[i + 1];
    q.quad(f(...P(a, -1, 0)), f(...P(a, 1, 0)), f(...P(b, 1, 0)), f(...P(b, -1, 0)), jon ? c : '#f1f0ec');
  }
  {
    const s = st[fi];
    q.quad(
      f(...P(s, -1, 0)),
      f(...P(s, 1, 0)),
      f(s[1] * 0.9, jon ? 0.08 : 0.22, s[0]),
      f(-s[1] * 0.9, jon ? 0.08 : 0.22, s[0]),
      jon ? c : '#e4e1da',
    );
  }
  if (!jon) {
    q.box(f, 0.42, 0.2, 0.05, 0.62, 0.82, 0.7, c);
    q.box(f, 0.42, 0.95, 0.42, 0.56, 0.08, 0.3, '#2a2d30');
    q.box(f, 0, 1.02, 0.56, 1.9, 0.36, 0.05, '#7fa6b8');
    q.box(f, 0, 0.2, -0.62, 1.7, 0.45, 0.55, '#efe9dc');
    q.box(f, 0, 0.65, -0.86, 1.7, 0.4, 0.1, '#efe9dc');
    q.box(f, 0, 0.2, -L2 + 0.45, K.w - 0.3, 0.5, 0.7, '#efe9dc');
    for (const sd of [-1, 1]) q.box(f, sd * (W2 - 0.05), 0.76, -L2 * 0.5, 0.06, 0.06, L2 * 0.9, '#c9ced3');
    q.box(f, 0, -0.4, -L2 - 0.2, 0.2, 1.2, 0.26, '#1d1f22');
    q.box(f, 0, 0.72, -L2 - 0.26, 0.4, 0.38, 0.46, '#1d1f22');
    q.box(f, 0, 1.1, -L2 - 0.26, 0.36, 0.05, 0.4, c);
    q.box(f, 0, 0.65, -L2 + 0.02, 0.6, 0.3, 0.08, '#7c8288');
  } else {
    q.box(f, 0, 0.02, -L2 + 0.55, K.w - 0.2, 0.42, 0.35, '#8a9096');
    q.box(f, 0, 0.02, 0.5, K.w - 0.2, 0.36, 0.3, '#8a9096');
    q.box(f, 0, -0.3, -L2 - 0.18, 0.26, 1, 0.26, '#26323a');
    q.box(f, 0, 0.55, -L2 - 0.22, 0.38, 0.38, 0.46, '#26323a');
    q.box(f, -0.05, 0.72, -L2 + 0.15, 0.06, 0.06, 0.6, '#26323a');
  }
  q.box(f, 0, jon ? 0.45 : 0.6, L2 - 0.05, 0.06, 0.12, 0.06, '#3a3a3a');
  o.add(q.mesh(mat));
  // the driver (only shown while someone's at the wheel)
  const r = new G(),
    y = jon ? 0.38 : 0.62,
    dz = jon ? -L2 + 0.55 : -0.62,
    dx = jon ? 0 : 0.42;
  r.box(f, 0, y, -0.05, 0.42, 0.6, 0.26, '#2b4a7a');
  r.box(f, 0, y + 0.6, 0.03, 0.26, 0.28, 0.26, '#e7bd9b');
  r.box(f, 0, y + 0.84, 0.03, 0.3, 0.2, 0.3, '#202020');
  for (const s of [-1, 1]) {
    r.box(f, s * 0.24, y + 0.3, 0.25, 0.1, 0.1, 0.5, '#2b4a7a');
    r.box(f, s * 0.17, y - 0.22, 0.1, 0.12, 0.18, 0.4, '#3b4658');
    r.box(f, s * 0.2, y - 0.55, 0.25, 0.12, 0.4, 0.12, '#3b4658');
  }
  const rm = r.mesh(mat);
  rm.userData.y = y;
  rm.position.set(dx, 0, dz);
  o.add(rm);
  o.rider = rm;
  // a white wake that shows at speed
  const wk = new T.Mesh(
    new T.PlaneGeometry(K.w * 3.2, 7),
    new T.MeshBasicMaterial({
      map: wakeTex(),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -8,
    }),
  );
  wk.rotation.order = 'YXZ';
  wk.rotation.x = -PI / 2;
  o.wake = wk;
  return o;
}
let WAKE_T = null;
function wakeTex() {
  if (WAKE_T) return WAKE_T;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const x = c.getContext('2d');
  for (let y = 0; y < 256; y++) {
    const t = 1 - y / 255,
      a = Math.pow(1 - t, 1.6),
      sp = 0.12 + t * 0.36;
    x.fillStyle = `rgba(255,255,255,${a * 0.85})`;
    for (const s of [-1, 1]) x.fillRect(64 + s * sp * 128 - 5, y, 10, 1);
    x.fillStyle = `rgba(240,248,250,${a * 0.45})`;
    x.fillRect(64 - (0.1 + t * 0.12) * 128, y, (0.2 + t * 0.24) * 128, 1);
  }
  WAKE_T = new T.CanvasTexture(c);
  return WAKE_T;
}
const isBoat = o => !!(o && KINDS[o.k] && KINDS[o.k].boat);
// the water surface is y=0; deeper than the boat's draft is open water
const boatWet = (k, x, z) => tri(x, z) < -(KINDS[k].dr || 0.5);
function boatPose(o, dt) {
  const K = KINDS[o.k],
    t = performance.now() * 0.001,
    sp = Math.abs(o.v || 0) / K.v;
  o.y = 0;
  o.m.position.set(o.x, Math.sin(t * 1.7 + o.x) * 0.04 - sp * 0.05, o.z);
  o.m.rotation.set(
    -sp * 0.09 + Math.sin(t * 1.3 + o.z) * 0.012,
    o.h,
    clamp(-(o.w || 0) * 0.1, -0.16, 0.16) + Math.sin(t * 1.1) * 0.015,
    'YXZ',
  );
  if (o.m && o.m.wake) {
    const wk = o.m.wake,
      op = clamp((Math.abs(o.v || 0) - 3) / 14, 0, 0.55);
    if (op > 0 && !wk.parent) world.add(wk);
    wk.visible = op > 0;
    wk.material.opacity = op;
    wk.scale.y = 0.5 + sp * 1.4;
    const bk = K.l / 2 + 3.2 + sp * 2.4;
    wk.position.set(o.x - Math.sin(o.h) * bk, 0.06, o.z - Math.cos(o.h) * bk);
    wk.rotation.y = o.h;
  }
}
function boatStep(o, dt, fx, fy) {
  const K = KINDS[o.k],
    KV = K.v,
    th = o.wreck ? 0 : fy;
  const ac = th > 0 ? (o.v < 0 ? 14 : KV * 0.26 * (1 - o.v / KV)) : th < 0 ? (o.v > 0 ? -10 : -4) : 0;
  o.v += ac * Math.abs(th) * dt;
  o.v -= o.v * (0.03 + (th ? 0 : 0.4)) * dt;
  o.v = clamp(o.v, -6, typeof BF != 'undefined' && BF.towing === o ? 18 : KV);
  if (Math.abs(o.v) < 0.1 && !th) o.v = 0;
  const tg = clamp(o.wreck ? 0 : fx, -1, 1),
    eff = clamp(Math.abs(o.v) / 5, 0, 1) * (1.25 - (0.45 * Math.abs(o.v)) / KV) * Math.sign(o.v || 1),
    wt = -tg * (o.k == 'jon' ? 1.2 : 1) * eff;
  o.w = lerp(o.w || 0, wt, Math.min(1, dt * 3));
  o.h += o.w * dt;
  o.sl = (o.sl || 0) - o.w * o.v * 0.3 * dt;
  o.sl *= Math.exp(-dt * (keys.Space ? 0.9 : 2.4));
  const s = Math.sin(o.h),
    c = Math.cos(o.h),
    ox = o.x,
    oz = o.z;
  o.x = clamp(o.x + (s * o.v + c * o.sl) * dt, g.x0 + 30, g.x0 + (g.nx - 1) * g.dx - 30);
  o.z = clamp(o.z + (c * o.v - s * o.sl) * dt, g.z0 + 30, g.z0 + (g.nz - 1) * g.dx - 30);
  let bump = false;
  const a = K.l * 0.42,
    dry = (x, z) => {
      const s2 = Math.sin(o.h),
        c2 = Math.cos(o.h);
      let n = 0;
      for (const [q, u] of [
        [a, 0],
        [-a, 0],
        [0, K.w / 2],
        [0, -K.w / 2],
        [a * 0.6, K.w * 0.4],
        [a * 0.6, -K.w * 0.4],
      ])
        n += Math.max(0, tri(x + s2 * q + c2 * u, z + c2 * q - s2 * u) + (K.dr || 0.5));
      return n;
    },
    d1 = dry(o.x, o.z);
  if (d1 > 0 && d1 >= dry(ox, oz) - 1e-4) {
    bump = true;
    o.x = ox;
    o.z = oz;
  }
  for (const q of [a * 0.7, -a * 0.7]) {
    const X = o.x + s * q,
      Z = o.z + c * q,
      [hx, hz, hh] = hit(X, Z, K.w / 2, 0);
    if (hh) {
      o.x += hx - X;
      o.z += hz - Z;
      bump = true;
    }
  }
  for (const p of cars) {
    if (p == o || p.x == null) continue;
    const pen = carPen(o, K, p);
    if (pen && Math.abs((p.y || 0) - o.y) < 3) {
      o.x += pen[0];
      o.z += pen[1];
      bump = true;
      if (isBoat(p)) p.v *= 0.5;
    }
  }
  S.crT = Math.max(0, (S.crT || 0) - dt);
  if (bump && Math.abs(o.v) > 9 && !S.crT) {
    S.crT = 0.6;
    carHit(o, (Math.abs(o.v) - 9) * 1.2 + 2);
  }
  if (bump) {
    if (Math.abs(o.v) > 4) snd(60, 0.25, 'triangle', 0.12);
    o.v *= Math.exp(-dt * 10);
    o.sl *= Math.exp(-dt * 12);
  }
  boatPose(o, dt);
}
// getting out: step onto a dock or the bank if one is right there; otherwise swim for the nearest shore
function boatLanding(o) {
  let best = null,
    bd = 1e9;
  for (let r = 1.6; r <= 7; r += 0.6)
    for (let k = 0; k < 32; k++) {
      const an = (k / 32) * PI * 2,
        X = o.x + Math.sin(an) * r,
        Z = o.z + Math.cos(an) * r,
        gy = ground(X, Z, 2);
      if (gy < -0.25 || hit(X, Z, 0.35, gy)[2]) continue;
      const d = Math.hypot(X - o.x, Z - o.z) + (gy > 2 ? 1.5 : 0);
      if (d < bd) {
        bd = d;
        best = [X, Z, gy];
      }
    }
  return best;
}
function boatExit(o) {
  const p = boatLanding(o);
  o.v = 0;
  o.sl = 0;
  o.w = 0;
  S.hbT = 0;
  S.mode = 'walk';
  S.car = null;
  S.pitch = 0;
  if (p) {
    S.x = p[0];
    S.z = p[1];
    S.y = p[2];
    S.yaw = Math.atan2(o.x - p[0], o.z - p[1]) + PI;
  } else {
    const sh = shoreNear(o.x, o.z);
    if (sh) {
      S.x = sh[0];
      S.z = sh[1];
      S.y = ground(sh[0], sh[1]);
    }
    toast('You jumped in and swam to shore. The boat is still out there.', 3200);
    snd(140, 0.4, 'sine', 0.08);
  }
  boatPose(o, 0);
  hud();
}
// the dock at the river lot: walkable deck, and a solid hull boats bump into
const BDOCK = (() => {
  const wx = -0.83,
    wz = 0.557,
    px = 0.557,
    pz = 0.83,
    T0 = [-1059.6, 250.6],
    D0 = 4.6;
  return {
    wx,
    wz,
    px,
    pz,
    T0,
    D0,
    r: Math.atan2(wx, wz),
    P: (s, o) => [T0[0] + px * (D0 + o) + wx * s, T0[1] + pz * (D0 + o) + wz * s],
  };
})();
(window.WALKS = window.WALKS || []).push((x, z) => {
  const D = BDOCK,
    dx = x - D.T0[0],
    dz = z - D.T0[1],
    s = dx * D.wx + dz * D.wz,
    o = dx * D.px + dz * D.pz - D.D0;
  return s > 1.2 && s < 22.3 && Math.abs(o) < 1.25 ? 0.64 : -1e9;
});
const BSLOT = [
  { k: 'boat', c: '#1f5fa8', s: 15.2, o: 1.6 },
  { k: 'jon', c: '#7a8a62', s: 20.2, o: -1.6 },
];
function boatsInit() {
  const D = BDOCK,
    [cx, cz] = D.P(11.75, 0);
  addOBB(cx, cz, D.r, 1.25, 10.3, -4, 0.3);
  for (const sl of BSLOT) boatSpawn(sl);
}
function boatSpawn(sl) {
  const D = BDOCK,
    [x, z] = D.P(sl.s, sl.o + (Math.sign(sl.o) * KINDS[sl.k].w) / 2),
    o = addCar(sl.k, sl.c, x, z, D.r, false);
  o.y = 0;
  o.fuel = 100;
  o.slot = sl;
  sl.o2 = o;
  boatPose(o, 0);
  return o;
}
let bsT = 0;
function boatsTick(dt) {
  for (const c of cars) if (isBoat(c) && c !== S.car) boatPose(c, dt);
  if ((bsT -= dt) > 0) return;
  bsT = 4;
  for (const sl of BSLOT) {
    const o = sl.o2,
      D = BDOCK,
      [x, z] = D.P(sl.s, sl.o + (Math.sign(sl.o) * KINDS[sl.k].w) / 2);
    if (o && cars.includes(o) && !o.wreck && Math.hypot(o.x - x, o.z - z) < 30) continue;
    if (Math.hypot(S.x - x, S.z - z) < 90) continue;
    if (o && cars.includes(o) && o !== S.car && !o.mine && Math.hypot(S.x - o.x, S.z - o.z) > 90) {
      world.remove(o.m);
      if (o.m.wake) world.remove(o.m.wake);
      cars.splice(cars.indexOf(o), 1);
    } else if (o && cars.includes(o) && !o.wreck) continue;
    boatSpawn(sl);
  }
}
