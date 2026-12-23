// Jenny and her mobility scooter

// ---- Jenny, who rides her mobility scooter around town ----
let SC = null;
function scooterMesh() {
  const q = new G(),
    f = tf(0, 0, 0, 0),
    red = '#a8262b',
    blk = '#1b1b1b',
    skin = '#e8c3a2',
    hair = '#b59a5d',
    top = '#7c5d8c',
    pants = '#4d5866',
    shoe = '#d9d6cf';
  // scooter: deck, wheels, seat, tiller, basket, safety flag
  q.box(f, 0, 0.16, 0, 0.6, 0.12, 1.25, red);
  q.box(f, 0, 0.28, 0.48, 0.5, 0.1, 0.34, red);
  for (const [x, z] of [
    [-0.3, 0.42],
    [0.3, 0.42],
    [-0.3, -0.42],
    [0.3, -0.42],
  ])
    q.box(f, x, 0, z, 0.1, 0.26, 0.26, blk);
  q.box(f, 0, 0.28, -0.28, 0.1, 0.3, 0.1, '#333');
  q.box(f, 0, 0.58, -0.3, 0.52, 0.1, 0.46, '#2c2c2c');
  q.box(f, 0, 0.68, -0.52, 0.5, 0.5, 0.09, '#2c2c2c');
  for (const x of [-0.27, 0.27]) q.box(f, x, 0.78, -0.3, 0.06, 0.05, 0.4, '#2c2c2c');
  q.box(f, 0, 0.3, 0.56, 0.07, 0.72, 0.07, '#333');
  q.box(f, 0, 1, 0.52, 0.52, 0.05, 0.06, '#333');
  q.box(f, 0, 0.9, 0.6, 0.18, 0.12, 0.06, '#4d7fb8');
  q.box(f, 0, 0.55, 0.76, 0.42, 0.26, 0.3, '#7a7a72');
  q.box(f, 0, 0.8, 0.76, 0.44, 0.02, 0.32, '#5e5e58');
  q.box(f, 0.22, 0.3, -0.62, 0.025, 1.95, 0.025, '#cfcfcf');
  q.box(f, 0.31, 2.0, -0.62, 0.18, 0.14, 0.015, '#ff7a1a');
  // Jenny, seated
  q.box(f, -0.11, 0.63, -0.06, 0.18, 0.15, 0.48, pants);
  q.box(f, 0.11, 0.63, -0.06, 0.18, 0.15, 0.48, pants);
  q.box(f, -0.11, 0.3, 0.22, 0.16, 0.36, 0.16, pants);
  q.box(f, 0.11, 0.3, 0.22, 0.16, 0.36, 0.16, pants);
  q.box(f, -0.11, 0.28, 0.27, 0.16, 0.08, 0.26, shoe);
  q.box(f, 0.11, 0.28, 0.27, 0.16, 0.08, 0.26, shoe);
  q.box(f, 0, 0.66, -0.32, 0.5, 0.62, 0.3, top);
  for (const x of [-0.3, 0.3]) {
    q.box(f, x, 0.98, -0.18, 0.12, 0.13, 0.36, top);
    q.box(f, x, 0.97, 0.1, 0.1, 0.1, 0.42, top);
    q.box(f, x * 0.85, 0.98, 0.38, 0.1, 0.1, 0.1, skin);
  }
  q.box(f, 0, 1.28, -0.3, 0.13, 0.06, 0.12, skin);
  q.box(f, 0, 1.33, -0.3, 0.27, 0.29, 0.27, skin);
  // dirty blonde hair: top, back, sides down to the shoulders
  q.box(f, 0, 1.56, -0.31, 0.31, 0.11, 0.31, hair);
  q.box(f, 0, 1.12, -0.45, 0.32, 0.48, 0.08, hair);
  q.box(f, -0.155, 1.22, -0.33, 0.04, 0.36, 0.22, hair);
  q.box(f, 0.155, 1.22, -0.33, 0.04, 0.36, 0.22, hair);
  q.box(f, 0, 1.5, -0.17, 0.28, 0.07, 0.03, hair);
  // glasses: two frames, a bridge and arms
  for (const x of [-0.065, 0.065]) {
    q.box(f, x, 1.42, -0.162, 0.1, 0.07, 0.015, '#1d1d1d');
    q.box(f, x, 1.432, -0.158, 0.07, 0.046, 0.012, '#a9c6d8');
  }
  q.box(f, 0, 1.445, -0.162, 0.04, 0.015, 0.012, '#1d1d1d');
  for (const x of [-0.138, 0.138]) q.box(f, x, 1.44, -0.25, 0.012, 0.015, 0.17, '#1d1d1d');
  q.box(f, 0, 1.37, -0.162, 0.06, 0.018, 0.01, '#b8665b');
  return q.mesh(mat);
}
function scooterInit() {
  if (!D || !D.chains) return;
  const fz = ents.find(e => e.id == 'freez'),
    cx = fz ? fz.ox : 0,
    cz = fz ? fz.oz : 0;
  let best = null,
    bd = 1e9;
  for (const [i, c] of D.chains.entries()) {
    if (i == 0 || c.o || c.v > 15) continue;
    const n = c.p.length / 2;
    for (let j = 0; j < n; j++) {
      const d = Math.hypot(c.p[2 * j] - cx, c.p[2 * j + 1] - cz);
      if (d < bd) {
        bd = d;
        best = { c, j };
      }
    }
  }
  if (!best) return;
  const n = best.c.p.length / 2,
    m = scooterMesh();
  world.add(m);
  SC = {
    p: best.c.p,
    n,
    s: clamp(best.j + 4, 1, n - 2),
    dir: 1,
    v: 0,
    m,
    x: 0,
    z: 0,
    y: 1e9,
    h: 0,
    bub: null,
    bt: 0,
    hold: 0,
  };
}
function scooterTick(dt) {
  if (!SC) {
    if (ents.length) scooterInit();
    if (!SC) return;
  }
  const c = SC;
  const [x, z, dx, dz, l] = along(c.p, c.n, c.s),
    tx = dx * c.dir,
    tz = dz * c.dir,
    X = x - tz * 3.3,
    Z = z + tx * 3.3;
  let tgt = c.hold > 0 ? 0 : 3.4;
  c.hold = Math.max(0, c.hold - dt);
  const a = (S.x - X) * tx + (S.z - Z) * tz,
    b = Math.abs((S.x - X) * tz - (S.z - Z) * tx);
  if (S.mode != 'in' && S.mode != 'title' && a > 0 && a < 4 && b < 1.4) tgt = 0;
  c.v += clamp(tgt - c.v, -6 * dt, 1.5 * dt);
  c.s += (c.dir * c.v * dt) / l;
  if (c.s > c.n - 1.05 || c.s < 0.05) {
    c.dir *= -1;
    c.s = clamp(c.s, 0.05, c.n - 1.05);
  }
  c.x = X;
  c.z = Z;
  c.y = ground(X, Z, c.y);
  const h = Math.atan2(tx, tz);
  let d = h - c.h;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  c.h += d * Math.min(1, dt * 3);
  c.m.position.set(X, c.y + 0.02, Z);
  c.m.rotation.y = c.h;
  c.m.visible = Math.hypot(X - S.x, Z - S.z) < 700;
  if (c.bub) {
    c.bub.position.set(X, c.y + 2.35, Z);
    if ((c.bt -= dt) < 0) {
      world.remove(c.bub);
      c.bub = null;
    }
  }
}
function scooterSay() {
  const c = SC;
  if (!c) return;
  if (c.bub) world.remove(c.bub);
  c.bub = label('meh.', '#14201a');
  c.bub.position.set(c.x, c.y + 2.35, c.z);
  world.add(c.bub);
  c.bt = 3;
  c.hold = 2.5;
  toast('Jenny: “meh.”', 2200);
  snd(180, 0.12, 'triangle', 0.08);
}
function scooterNear(r) {
  return SC && Math.hypot(SC.x - S.x, SC.z - S.z) < r;
}
function scooterBump(o, quiet) {
  if (!SC) return false;
  const K = KINDS[o.k] || KINDS.sedan,
    dx = o.x - SC.x,
    dz = o.z - SC.z,
    d = Math.hypot(dx, dz) || 1,
    m = K.l * 0.32 + 0.75;
  if (d < m && Math.abs(SC.y - o.y) < 3) {
    o.x += (dx / d) * (m - d);
    o.z += (dz / d) * (m - d);
    if (!quiet && Math.abs(o.v) > 3 && !(SC.bt > 0)) scooterSay();
    return true;
  }
  return false;
}
