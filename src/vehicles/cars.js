// Vehicle types (KINDS), car models, traffic, pedestrians and the train

// ---- vehicles
const KINDS = {
  sedan: { w: 1.8, l: 4.5, v: 42, n: 'sedan' },
  pickup: { w: 2, l: 5.4, v: 38, n: 'pickup' },
  van: { w: 2, l: 5, v: 34, n: 'van' },
  bus: { w: 2.5, l: 10, v: 26, n: 'school bus' },
  sport: { w: 1.9, l: 4.4, v: 58, n: 'sports car' },
  muscle: { w: 1.95, l: 4.8, v: 54, n: 'muscle car' },
  suv: { w: 2, l: 4.9, v: 42, n: 'SUV' },
  kestrel: { w: 1.92, l: 4.45, v: 62, n: 'Gorche 611', acc: 1.15 },
  bnw: { w: 1.76, l: 4.35, v: 58.72, n: 'BNW L30', acc: 1.214 },
  moto: { w: 0.8, l: 2.1, v: 56, n: 'motorcycle', od: 1 },
  dirt: { w: 0.8, l: 2, v: 40, n: 'dirt bike', rd: 0.05, od: 0.05 },
};
function carMesh(k, c) {
  if (k == 'aegis') return aegisMesh(c);
  if (KINDS[k] && KINDS[k].boat) return boatMesh(k, c);
  if (k == 'moto' || k == 'dirt') return bikeMesh(k, c);
  if (k == 'kestrel') return kestrelMesh(c);
  if (k == 'bnw') return bnwMesh(c);
  if (k == 'hellbird') return hellbirdMesh(c);
  if (k == 'ridgeback') return ridgebackMesh(c);
  if (k == 'pamborini') return pamboriniMesh(c);
  if (k == 'rugatti') return rugattiMesh(c);
  const q = new G(),
    W = new G(),
    f = tf(0, 0, 0, 0),
    { w, l } = KINDS[k],
    o = new T.Group();
  if (k == 'flat') {
    q.box(f, 0, 0.35, 0, w * 0.8, 0.5, l, '#2b2b2b');
    q.box(f, 0, 0.6, l / 2 - 1.3, w, 1.9, 2.4, c);
    W.box(f, 0, 1.55, l / 2 - 0.08, w * 0.9, 0.75, 0.06, '#27343c');
    for (const s of [-1, 1]) W.box(f, (s * w) / 2, 1.55, l / 2 - 1.2, 0.05, 0.65, 1.6, '#27343c');
    q.box(f, 0, 1.05, -1.25, w, 0.22, l - 2.6, '#9aa0a6');
    for (const s of [-1, 1]) q.box(f, s * (w / 2 - 0.05), 1.27, -1.25, 0.08, 0.12, l - 2.6, '#d4a017');
    q.box(f, 0, 2.5, l / 2 - 1.3, 1.2, 0.14, 0.3, '#f2a01c');
    q.box(f, 0, 0.35, l / 2, w, 0.22, 0.14, '#777');
  } else if (k == 'gsuv') {
    const dk = '#1a1c1e',
      cf = -0.3 + l * 0.3;
    q.box(f, 0, 0.5, 0, w, 0.8, l, c);
    q.box(f, 0, 1.3, -0.3, w * 0.97, 1.05, l * 0.6, c);
    q.box(f, 0, 2.35, -0.3, w * 0.9, 0.07, l * 0.52, dk);
    for (const z of [-1, 1]) q.box(f, 0, 2.35, -0.3 + z * l * 0.25, w * 0.9, 0.18, 0.06, dk);
    W.box(f, 0, 1.62, cf + 0.01, w * 0.8, 0.2, 0.05, '#1a2228');
    for (const sd of [-1, 1]) {
      W.box(f, sd * (w * 0.485 + 0.01), 1.66, -0.3, 0.04, 0.16, l * 0.46, '#1a2228');
      q.box(f, sd * (w / 2 + 0.03), 0.62, 0, 0.05, 0.6, l * 0.86, '#2a2e31');
      for (const z of [-1, 1]) q.box(f, sd * (w / 2 + 0.06), 0.88, z * l * 0.31, 0.14, 0.12, 1, dk);
    }
    q.box(f, 0, 0.38, l / 2 + 0.18, w * 0.92, 0.6, 0.14, dk);
    q.box(f, 0, 0.98, l / 2 + 0.12, w * 0.62, 0.08, 0.1, dk);
    for (const sd of [-1, 1]) q.box(f, sd * w * 0.33, 1, l / 2 + 0.01, 0.24, 0.15, 0.04, '#f2f2e0');
    q.box(f, 0, 0.75, -l / 2 - 0.12, 0.62, 0.62, 0.22, '#1b1b1b');
    q.box(f, 0, 0.38, -l / 2, w, 0.22, 0.14, dk);
    for (const x of [-1, 1])
      for (const z of [-1, 1]) q.box(f, x * (w / 2 - 0.06), -0.06, z * l * 0.31, 0.36, 0.86, 0.86, '#1b1b1b');
  } else if (k == 'bus') {
    q.box(f, 0, 0.5, -0.5, w, 2.4, l - 1.6, c);
    q.box(f, 0, 0.5, l / 2 - 0.7, w * 0.85, 1.1, 1.6, c);
    for (const s of [-1, 1]) q.box(f, (s * w) / 2, 1.1, -0.5, 0.04, 0.12, l - 1.8, '#222');
    for (let z = -l / 2 + 1; z < l / 2 - 2; z += 1.2) W.box(f, 0, 1.75, z, w + 0.06, 0.7, 0.9, '#33424c');
    W.box(f, 0, 1.6, l / 2 - 1.28, w * 0.85, 1, 0.06, '#33424c');
  } else {
    q.box(f, 0, 0.38, 0, w, 0.62, l, c);
    const cb = {
      sedan: [-0.25, 2.3, 0.62],
      sport: [-0.4, 1.9, 0.5],
      pickup: [0.35, 1.9, 0.75],
      van: [-0.4, 3.7, 0.95],
      muscle: [-0.45, 2, 0.52],
      suv: [-0.3, 3, 0.85],
      gsuv: [-0.3, 3, 0.85],
    }[k];
    q.box(f, 0, 1, cb[0], w * 0.88, cb[2], cb[1], c);
    W.box(f, 0, 1.06, cb[0], w * 0.9, cb[2] * 0.72, cb[1] * 0.82, '#27343c');
    W.box(f, 0, 1.05, cb[0], w * 0.78, cb[2] * 0.75, cb[1] + 0.04, '#27343c');
    if (k == 'pickup') {
      q.box(f, 0, 1, -1.65, w, 0.35, 1.9, c, '#2b2b2b');
    }
    q.box(f, 0, 0.35, l / 2, w, 0.22, 0.14, '#777');
    q.box(f, 0, 0.35, -l / 2, w, 0.22, 0.14, '#777');
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      q.box(f, x * (w / 2 - 0.1), 0, z * l * 0.31, 0.26, 0.66, 0.66, '#1b1b1b');
      q.box(f, x * (w / 2 + 0.03), 0.2, z * l * 0.31, 0.04, 0.28, 0.28, '#aaa');
    }
  const H = new G();
  for (const x of [-1, 1]) {
    H.box(f, x * w * 0.36, 0.68, l / 2 + 0.02, 0.34, 0.18, 0.06, '#fff6d8');
    H.box(f, x * w * 0.38, 0.7, -l / 2 - 0.02, 0.3, 0.16, 0.06, '#c01818');
  }
  o.add(q.mesh(mat), W.mesh(mat, 0), H.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0));
  return o;
}
function addCar(k, c, x, z, h, mine) {
  const m = carMesh(k, c);
  world.add(m);
  const o = { k, m, x, z, h, y: ground(x, z), v: 0, st: 0, fuel: mine ? 55 : 40 + rnd() * 50, mine };
  if (typeof c == 'string' && c)
    o.hex = /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : '#' + new T.Color(c).getHexString();
  cars.push(o);
  place(o);
  return o;
}
function place(o) {
  if (KINDS[o.k] && KINDS[o.k].boat) {
    boatPose(o, 0);
    return;
  }
  const K = KINDS[o.k],
    s = Math.sin(o.h),
    c = Math.cos(o.h),
    a = K.l * 0.35,
    F = ground(o.x + s * a, o.z + c * a, o.y + 0.8),
    B = ground(o.x - s * a, o.z - c * a, o.y + 0.8),
    Lh = ground(o.x + c * 0.8, o.z - s * 0.8, o.y + 0.8),
    Rh = ground(o.x - c * 0.8, o.z + s * 0.8, o.y + 0.8);
  o.y = (F + B) / 2 + 0.06;
  o.m.position.set(o.x, o.y, o.z);
  o.m.rotation.set(-Math.atan2(F - B, 2 * a), o.h, Math.atan2(Lh - Rh, 1.6), 'YXZ');
}

// vehicle air physics: the car keeps its vertical momentum, so cresting a hill fast, leaving a ramp or driving off the overpass launches it
function airPlace(o, dt) {
  const K = KINDS[o.k],
    s = Math.sin(o.h),
    c = Math.cos(o.h),
    a = K.l * 0.35,
    yq = o.y + 0.8,
    F = ground(o.x + s * a, o.z + c * a, yq),
    B = ground(o.x - s * a, o.z - c * a, yq),
    Lh = ground(o.x + c * 0.8, o.z - s * 0.8, yq),
    Rh = ground(o.x - c * 0.8, o.z + s * 0.8, yq),
    gy = (F + B) / 2 + 0.06,
    G = 15,
    sp = Math.abs(o.v);
  if (o.vy == null || o.lx == null || Math.hypot(o.x - o.lx, o.z - o.lz) > 30) {
    o.vy = 0;
    o.air = 0;
    o.y = gy;
    o.pt = null;
  }
  o.lx = o.x;
  o.lz = o.z;
  const tp = -Math.atan2(F - B, 2 * a),
    tr = Math.atan2(Lh - Rh, 1.6);
  if (o.pt == null) {
    o.pt = tp;
    o.rl = tr;
  }
  if (o.air) {
    o.vy = Math.max(-45, o.vy - G * dt);
    const ny = o.y + o.vy * dt;
    o.airT = (o.airT || 0) + dt;
    if (ny <= gy) {
      const imp = -o.vy * (K.soft || 1);
      o.air = 0;
      o.y = gy;
      o.vy = 0;
      if (imp > 6) {
        S.shake = Math.min(0.6, (S.shake || 0) + imp / 40);
        snd(60, 0.25, 'square', Math.min(0.2, imp / 80));
        snd(140, 0.12, 'sawtooth', 0.06);
      }
    } else o.y = ny;
    o.pt = lerp(
      o.pt,
      clamp(-Math.atan2(o.vy, Math.max(sp, 4)) * 0.75, -0.7, 0.7) * Math.sign(o.v || 1),
      Math.min(1, dt * 2.5),
    );
    o.rl = lerp(o.rl, 0, Math.min(1, dt * 2));
  } else {
    const pred = o.y + o.vy * dt - G * dt * dt * 0.5;
    if (gy < o.y - 1.2 || (sp > 8 && gy < pred - 0.07)) {
      o.air = 1;
      o.airT = 0;
      o.y = pred;
      o.vy -= G * dt;
    } else {
      const nvy = clamp((gy - o.y) / Math.max(dt, 1e-3), -sp * 0.7 - 2, sp * 0.6 + 0.5);
      o.vy = lerp(o.vy, nvy, Math.min(1, dt * 18));
      o.y = gy;
    }
    o.pt = lerp(o.pt, tp, Math.min(1, dt * 12));
    o.rl = lerp(o.rl, tr, Math.min(1, dt * 12));
  }
  o.m.position.set(o.x, o.y, o.z);
  o.m.rotation.set(o.pt, o.h, o.rl, 'YXZ');
}
function person(shirt, hair) {
  const q = new G(),
    f = tf(0, 0, 0, 0);
  q.box(f, -0.11, 0, 0, 0.18, 0.82, 0.2, '#3b4658');
  q.box(f, 0.11, 0, 0, 0.18, 0.82, 0.2, '#3b4658');
  q.box(f, 0, 0.8, 0, 0.48, 0.62, 0.28, shirt);
  q.box(f, -0.31, 0.82, 0, 0.13, 0.58, 0.18, shirt);
  q.box(f, 0.31, 0.82, 0, 0.13, 0.58, 0.18, shirt);
  q.box(f, 0, 1.45, 0, 0.26, 0.28, 0.26, ['#e7bd9b', '#c98f67', '#8a5a3c'][(rnd() * 3) | 0]);
  q.box(f, 0, 1.67, -0.04, 0.29, 0.1, 0.3, hair);
  q.box(f, 0, 1.5, -0.13, 0.28, 0.2, 0.08, hair);
  for (const e of [-0.06, 0.06]) q.box(f, e, 1.6, 0.131, 0.035, 0.035, 0.01, '#222');
  return q.mesh(mat);
}
const PK = ['#b3202a', '#22456e', '#e8e6e0', '#2c2f33', '#7b8288', '#3c5a3c', '#8a6a3a'],
  walkers = [];
function populate() {
  const F = ents.find(e => e.id == 'freez');
  S.x = F.ox;
  S.z = F.oz + 0.2;
  S.yaw = Math.atan2(F.nx, F.nz);
  const pk = PK;
  let own = null;
  try {
    own = JSON.parse(localStorage.gtaCar || 'null');
  } catch (e) {}
  const lots = [
    [
      F.ox - 14,
      F.oz + 2,
      PI,
      own && KINDS[own.k] ? own.k : 'sedan',
      own && /^#[0-9a-f]{6}$/i.test(own.c) ? own.c : '#b3202a',
      1,
    ],
  ];
  for (const e of ents)
    if (e.id != 'freez' && e.id != 'pantry') {
      const k = ['sedan', 'pickup', 'van'][(rnd() * 3) | 0],
        c = pk[(rnd() * 7) | 0];
      for (const [o, sd] of [
        [6, -7],
        [6, 7],
        [4, -6],
        [4, 6],
        [9, -8],
        [9, 8],
      ]) {
        const X = e.ox + e.nx * o - e.nz * sd,
          Z = e.oz + e.nz * o + e.nx * sd,
          n = nearRoad(X, Z);
        if (n && n[1] < 1.8) continue;
        lots.push([X, Z, Math.atan2(-e.nx, -e.nz), k, c]);
        break;
      }
    }
  lots.push([-8, -135, PI / 2, 'bus', '#f0b41c'], [-60, 655, 0, 'bus', '#f0b41c'], [-225, -120, 0, 'sport', '#e8e6e0']);
  for (const a of D.areas)
    if (a.k == 'parking' && a.p[0] > -900) {
      const v = a.p,
        x = (v[0] + v[4 % v.length]) / 2,
        z = (v[1] + v[5 % v.length]) / 2;
      lots.push([x, z, rnd() * 6, ['sedan', 'pickup', 'van'][(rnd() * 3) | 0], pk[(rnd() * 7) | 0]]);
    }
  for (const [x, z, h, k, c, m] of lots) {
    if (!m && Math.hypot(x - DAN.x, z - DAN.z) < 9) continue;
    let X = x,
      Z = z;
    for (let i = 0; i < 10; i++) {
      const q = hit(X, Z, 2.4, tri(X, Z));
      if (!q[2]) break;
      [X, Z] = q;
    }
    addCar(k, c, X, Z, h, m);
  }
  for (const [i, [k, price, col]] of SALE.entries()) stock(i, k, price, col);
  for (const [i, c] of D.chains.entries()) {
    const pts = c.p,
      n = pts.length / 2,
      N = Math.max(1, Math.round((n * 8) / (c.v > 20 ? 330 : i == 0 ? 260 : 500)));
    for (let j = 0; j < N; j++) {
      const dir = c.o || rnd() < 0.5 ? 1 : -1,
        k = ['sedan', 'pickup', 'van', 'sedan'][(rnd() * 4) | 0],
        m = carMesh(k, pk[(rnd() * 7) | 0]);
      world.add(m);
      traffic.push({
        p: pts,
        n,
        s: rnd() * (n - 1),
        dir,
        v: 0,
        vm: c.v * (0.85 + rnd() * 0.25),
        m,
        o: c.o,
        lane: c.o ? (rnd() < 0.5 ? -1.8 : 1.8) : 2.1,
        y: 1e9,
        k,
        x: 0,
        z: 0,
      });
    }
  }
  const walk = D.chains.slice(3);
  for (let i = 0; i < 16; i++) {
    const c = i < 8 ? D.chains[0] : walk[i % walk.length],
      n = c.p.length / 2,
      m = person(pk[(rnd() * 7) | 0], ['#3a2a1e', '#1d1a18', '#a3793f', '#999'][(rnd() * 4) | 0]);
    world.add(m);
    let s = rnd() * (n - 1);
    if (i < 8) {
      for (let t = 0; t < 40; t++) {
        s = rnd() * (n - 1);
        if (Math.abs(c.p[(s | 0) * 2] - 30) < 200) break;
      }
    }
    peds.push({
      p: c.p,
      n,
      s,
      dir: rnd() < 0.5 ? 1 : -1,
      side: rnd() < 0.5 ? 1 : -1,
      m,
      t: rnd() * 9,
      off: i < 8 ? 6.2 : 4.6,
    });
  }
  extraLife(pk);
  trainPath = D.train;
  for (let i = 0; i < 22; i++) {
    const q = new G(),
      f = tf(0, 0, 0, 0),
      loco = i < 2,
      c = loco ? '#22262b' : ['#6b3a2c', '#4d4a46', '#70502e', '#3d4a55'][i % 4];
    q.box(f, 0, 1, 0, 2.8, loco ? 3 : i % 3 ? 2.6 : 3.2, 14, c);
    q.box(f, 0, 0.35, 0, 2.2, 0.6, 12, '#2a2a2a');
    if (loco) q.box(f, 0, 4, -4, 2.8, 0.6, 4, c);
    const m = q.mesh(mat);
    world.add(m);
    train.push(m);
  }
}
// a few more cars, walkers and people standing around talking, on top of the originals.
// Uses its own randomness, so everything else in town stays exactly where it was.
function extraLife(pk) {
  const R = Math.random,
    any = L => L[(R() * L.length) | 0],
    HAIR = ['#3a2a1e', '#1d1a18', '#a3793f', '#999'],
    slow = D.chains.filter(c => c.v <= 20 && c.p.length > 40);
  for (let i = 0; i < 6; i++) {
    const c = i < 2 || !slow.length ? D.chains[0] : any(slow),
      n = c.p.length / 2,
      k = any(['suv', 'suv', 'muscle', 'sedan', 'pickup']),
      m = carMesh(k, any(pk));
    world.add(m);
    traffic.push({
      p: c.p,
      n,
      s: R() * (n - 1),
      dir: c.o || (R() < 0.5 ? 1 : -1),
      v: 0,
      vm: c.v * (0.85 + R() * 0.25),
      m,
      o: c.o,
      lane: c.o ? (R() < 0.5 ? -1.8 : 1.8) : 2.1,
      y: 1e9,
      k,
      x: 0,
      z: 0,
    });
  }
  const near = D.chains.slice(3).filter(c => Math.hypot(c.p[0], c.p[1]) < 700);
  for (let i = 0; i < 5; i++) {
    const c = i < 2 || !near.length ? D.chains[0] : any(near),
      n = c.p.length / 2,
      m = person(any(pk), any(HAIR));
    let s = R() * (n - 1);
    for (let t = 0; t < 40 && Math.abs(c.p[(s | 0) * 2]) > 320; t++) s = R() * (n - 1);
    world.add(m);
    peds.push({
      p: c.p,
      n,
      s,
      dir: R() < 0.5 ? 1 : -1,
      side: R() < 0.5 ? 1 : -1,
      m,
      t: R() * 9,
      off: i < 2 ? 6.2 : 4.6,
    });
  }
  // two pairs talking outside the Freez-Ett and Subway
  for (const id of ['freez', 'subway']) {
    const e = ents.find(q => q.id == id);
    if (!e) continue;
    const cx = e.ox + e.nx * 1.2 - e.nz * 4.2,
      cz = e.oz + e.nz * 1.2 + e.nx * 4.2;
    if (hit(cx, cz, 1.2, tri(cx, cz))[2]) continue;
    for (const s of [-1, 1]) {
      const m = person(any(pk), any(HAIR));
      world.add(m);
      peds.push({ at: [cx + e.nz * 0.6 * s, cz - e.nx * 0.6 * s, Math.atan2(-e.nz * s, e.nx * s)], m, t: R() * 9 });
    }
  }
}
const OUCH = [
    'Hey! Watch where you’re going!',
    'Are you crazy?!',
    'I’m telling your mother.',
    'My hip!',
    'Learn to drive!',
    'That’s it, I’m calling the sheriff.',
  ],
  GRR = [
    'Hey! That’s my car!',
    'Get out of my truck!',
    'Somebody stop that kid!',
    'I just filled that tank!',
    'Unbelievable.',
  ];
function knock(a, dt) {
  const k = a.kd;
  k.t += dt;
  if (!k.down) {
    k.vy -= 20 * dt;
    a.kx += k.vx * dt;
    a.kz += k.vz * dt;
    a.ky += k.vy * dt;
    a.m.rotation.x += k.spin * dt;
    a.m.rotation.z += k.roll * dt;
    const gy = ground(a.kx, a.kz, a.ky + 2);
    [a.kx, a.kz] = hit(a.kx, a.kz, 0.3, a.ky);
    if (a.ky <= gy) {
      a.ky = gy;
      if (k.vy < -3 && k.b < 2) {
        k.b++;
        k.vy *= -0.35;
        k.vx *= 0.45;
        k.vz *= 0.45;
        k.spin *= 0.5;
        k.roll *= 0.5;
      } else {
        k.down = 1;
        k.td = k.t;
        k.rx = a.m.rotation.x;
        k.rz = a.m.rotation.z;
      }
    }
  } else {
    const tl = k.t - k.td;
    if (tl < 0.25) {
      const f = tl / 0.25;
      a.m.rotation.x = lerp(k.rx, -PI / 2, f);
      a.m.rotation.z = lerp(k.rz, 0, f);
    } else if (tl > 3.2) {
      const f = clamp((tl - 3.2) / 0.9, 0, 1);
      a.m.rotation.x = lerp(-PI / 2, 0, f);
      if (f >= 1) {
        a.m.rotation.set(0, a.m.rotation.y, 0);
        a.kd = null;
        a.rb = 1.5;
        a.bx = a.kx;
        a.bz = a.kz;
        if (Math.hypot(a.kx - S.x, a.kz - S.z) < 60) toast('“' + OUCH[(rnd() * OUCH.length) | 0] + '”', 2600);
        return;
      }
    }
  }
  a.x = a.kx;
  a.z = a.kz;
  a.m.position.set(a.kx, a.ky + (k.down ? 0.14 : 0), a.kz);
}
function bumpPeds(o) {
  const K = KINDS[o.k],
    s1 = Math.sin(o.h),
    c1 = Math.cos(o.h);
  for (const a of peds) {
    if (a.kd || a.x == null || Math.abs(a.x - o.x) > 8 || Math.abs(a.z - o.z) > 8) continue;
    const dx = a.x - o.x,
      dz = a.z - o.z,
      lx = dx * c1 - dz * s1,
      lz = dx * s1 + dz * c1;
    if (Math.abs(lx) > K.w / 2 + 0.35 || Math.abs(lz) > K.l / 2 + 0.35) continue;
    const v = o.v;
    if (Math.abs(v) < 1.5) {
      continue;
    }
    const side = Math.sign(lx || 1),
      sp = Math.abs(v);
    a.kd = {
      t: 0,
      vx: s1 * v * 0.75 + c1 * side * sp * 0.18,
      vz: c1 * v * 0.75 - s1 * side * sp * 0.18,
      vy: 2.5 + sp * 0.22,
      spin: -(4 + sp * 0.25) * Math.sign(v),
      roll: (rnd() - 0.5) * 6,
      b: 0,
      down: 0,
    };
    a.kx = a.x;
    a.kz = a.z;
    a.ky = a.m.position.y;
    a.m.rotation.y = Math.atan2(-s1, -c1) * Math.sign(v);
    if (!S.wanted && Math.random() < 0.5) setTimeout(() => setWanted(1, 'Someone called it in.'), 1500);
    o.v *= 0.82;
    snd(95, 0.22, 'square', 0.14);
    snd(160, 0.12, 'sine', 0.1);
  }
}
function steal(c) {
  const i = traffic.indexOf(c);
  if (i < 0) return;
  traffic.splice(i, 1);
  const o = { k: c.k, m: c.m, x: c.x, z: c.z, h: c.m.rotation.y, y: c.y, v: 0, st: 0, fuel: 35 + rnd() * 55 };
  cars.push(o);
  place(o);
  const s1 = Math.sin(o.h),
    c1 = Math.cos(o.h),
    dw = person(PK[(rnd() * 7) | 0], '#3a2a1e'),
    wx = o.x - c1 * (KINDS[o.k].w / 2 + 0.8),
    wz = o.z + s1 * (KINDS[o.k].w / 2 + 0.8);
  world.add(dw);
  walkers.push({ m: dw, x: wx, z: wz, vx: -c1 * 1.6, vz: s1 * 1.6, t: 0 });
  toast('“' + GRR[(rnd() * GRR.length) | 0] + '”', 2600);
  snd(330, 0.35, 'square', 0.06);
  // a replacement shows up somewhere else on that road
  const m = carMesh(c.k, PK[(rnd() * 7) | 0]);
  world.add(m);
  let sN = rnd() * (c.n - 1);
  for (let t = 0; t < 30; t++) {
    const q = along(c.p, c.n, sN);
    if (Math.hypot(q[0] - S.x, q[1] - S.z) > 250) break;
    sN = rnd() * (c.n - 1);
  }
  traffic.push({ ...c, m, s: sN, v: 0, y: 1e9, x: 0, z: 0 });
  S.mode = 'drive';
  S.car = o;
  S.yaw = 0;
  S.pitch = 0;
  hud();
}
function along(p, n, s) {
  const i = clamp(Math.floor(s), 0, n - 2),
    f = s - i,
    x = lerp(p[2 * i], p[2 * i + 2], f),
    z = lerp(p[2 * i + 1], p[2 * i + 3], f),
    dx = p[2 * i + 2] - p[2 * i],
    dz = p[2 * i + 3] - p[2 * i + 1],
    l = Math.hypot(dx, dz) || 1;
  return [x, z, dx / l, dz / l, l];
}
let trS = 0,
  TRO = 0; // the train's place on its loop comes from the real clock (TRO: admin/test offset)
function npc(dt) {
  scooterTick(dt);
  smokeTick(dt);
  crimeTick(dt);
  for (const c of traffic) {
    const [x, z, dx, dz, l] = along(c.p, c.n, c.s),
      tx = dx * c.dir,
      tz = dz * c.dir,
      X = x - tz * c.lane,
      Z = z + tx * c.lane;
    let tgt = c.vm;
    const ob = (ox, oz, rad) => {
      const a = (ox - X) * tx + (oz - Z) * tz,
        b = Math.abs((ox - X) * tz - (oz - Z) * tx);
      if (a > 0 && a < rad && b < 2.1) tgt = Math.min(tgt, Math.max(0, (a - 6) * 1.2));
    };
    if (Math.hypot(X - S.x, Z - S.z) < 60) {
      if (S.mode != 'in') ob(S.x, S.z, 26);
    }
    for (const d of traffic) if (d != c && d.p == c.p && d.dir == c.dir) ob(d.x, d.z, 24);
    c.v += clamp(tgt - c.v, -14 * dt, 5 * dt);
    c.s += (c.dir * c.v * dt) / l;
    if (c.s > c.n - 1.01 || c.s < 0.01) {
      c.s = c.dir > 0 ? 0.02 : c.n - 1.02;
      c.y = 1e9;
      if (!c.o && c.n < 150) {
        c.dir *= -1;
        c.s = c.dir > 0 ? 0.02 : c.n - 1.02;
      }
    }
    c.x = X;
    c.z = Z;
    c.y = ground(X, Z, c.y);
    c.m.position.set(X, c.y + 0.12, Z);
    const h = Math.atan2(tx, tz);
    let d = h - c.m.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    c.m.rotation.y += d * Math.min(1, dt * 8);
    c.m.visible = Math.hypot(X - S.x, Z - S.z) < 900;
  }
  for (let i = walkers.length - 1; i >= 0; i--) {
    const w = walkers[i];
    w.t += dt;
    w.x += w.vx * dt;
    w.z += w.vz * dt;
    w.m.position.set(w.x, ground(w.x, w.z, tri(w.x, w.z) + 3) + Math.abs(Math.sin(w.t * 7)) * 0.06, w.z);
    w.m.rotation.y = Math.atan2(w.vx, w.vz);
    if (w.t > 12) {
      world.remove(w.m);
      walkers.splice(i, 1);
    }
  }
  for (const a of peds) {
    if (a.kd) {
      knock(a, dt);
      continue;
    }
    a.t += dt;
    if (a.at) {
      // standing and talking: small shifts of weight, then a walk back if they got bumped
      if (a.rb > 0) a.rb -= dt;
      const f = a.rb > 0 ? clamp(1 - a.rb / 1.5, 0, 1) : 1;
      a.x = f < 1 ? lerp(a.bx, a.at[0], f) : a.at[0];
      a.z = f < 1 ? lerp(a.bz, a.at[1], f) : a.at[1];
      a.m.position.set(a.x, ground(a.x, a.z, tri(a.x, a.z) + 3) + 0.04, a.z);
      a.m.rotation.y = a.at[2] + Math.sin(a.t * 0.7) * 0.12;
      a.m.rotation.z = Math.sin(a.t * 1.3) * 0.025;
      a.m.visible = Math.hypot(a.x - S.x, a.z - S.z) < 250;
      continue;
    }
    const [x, z, dx, dz, l] = along(a.p, a.n, a.s),
      o = a.off * a.side;
    let X = x - dz * o,
      Z = z + dx * o;
    a.s += (a.dir * 1.3 * dt) / l;
    if (a.s > a.n - 1.05 || a.s < 0.05) {
      a.dir *= -1;
      a.s = clamp(a.s, 0.06, a.n - 1.06);
    }
    if (a.rb > 0) {
      a.rb -= dt;
      const f = clamp(1 - a.rb / 1.5, 0, 1);
      X = lerp(a.bx, X, f);
      Z = lerp(a.bz, Z, f);
    }
    a.x = X;
    a.z = Z;
    a.m.position.set(X, ground(X, Z, tri(X, Z) + 7) + 0.04 + Math.abs(Math.sin(a.t * 5)) * 0.05, Z);
    a.m.rotation.y = Math.atan2(dx * a.dir, dz * a.dir);
    a.m.rotation.z = Math.sin(a.t * 5) * 0.04;
    a.m.visible = Math.hypot(X - S.x, Z - S.z) < 250;
  }
  const n = trainPath.length / 2,
    tot = n + 60,
    trP = tot + 120,
    trOld = trS;
  trS = (((((Date.now() / 1000) * 13) / 8 + TRO) % trP) + trP) % trP;
  if (trS < trOld - trP / 2) trainPass++;
  train.forEach((m, i) => {
    const s = trS - (i * 15) / 8;
    m.visible = s > 1 && s < n - 2;
    if (m.visible) {
      const [x, z, dx, dz] = along(trainPath, n, s);
      m.position.set(x, Math.max(tri(x, z), railBrY(x, z)) + 0.2, z);
      m.rotation.y = Math.atan2(dx, dz);
    }
  });
}
