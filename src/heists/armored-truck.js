// The armored truck on US 52

// ---- armored truck on US 52
let TRK = null,
  trkNext = 0;
function truckMesh() {
  const q = new G(),
    W = new G(),
    f = tf(0, 0, 0, 0),
    o = new T.Group(),
    w = 2.4,
    l = 6.4,
    c = '#d5d8dc';
  q.box(f, 0, 0.25, 0, w * 0.92, 0.32, l - 0.2, '#232323');
  q.box(f, 0, 0.5, -0.75, w, 2.45, l - 1.9, c);
  q.box(f, 0, 0.5, l / 2 - 0.95, w * 0.96, 1.25, 1.9, '#c3c7cc');
  q.box(f, 0, 1.75, l / 2 - 1.25, w * 0.92, 0.75, 1.2, '#c3c7cc');
  W.box(f, 0, 1.8, l / 2 - 0.62, w * 0.86, 0.6, 0.06, '#27343c');
  for (const s of [-1, 1]) {
    W.box(f, s * w * 0.48, 1.8, l / 2 - 1.25, 0.04, 0.55, 0.9, '#27343c');
    q.box(f, s * (w / 2 + 0.01), 1.45, -0.75, 0.03, 0.34, l - 2, '#1d5a3a');
    q.box(f, s * (w / 2 + 0.01), 2.4, -0.75, 0.03, 0.08, l - 2, '#1d5a3a');
  }
  q.box(f, 0, 0.65, -l / 2 + 0.12, 0.04, 2.1, 0.06, '#9aa0a6');
  q.box(f, 0, 0.6, -l / 2 + 0.1, w * 0.9, 0.08, 0.04, '#9aa0a6');
  q.box(f, 0.3, 1.6, -l / 2 + 0.08, 0.14, 0.14, 0.04, '#c9a227');
  for (const z of [l / 2 - 1.1, -l / 2 + 1.15, -l / 2 + 2.1])
    for (const s of [-1, 1]) q.box(f, s * (w / 2 - 0.12), 0, z, 0.32, 0.9, 0.9, '#151515');
  const H = new G();
  for (const x of [-1, 1]) {
    H.box(f, x * w * 0.36, 0.75, l / 2 + 0.02, 0.34, 0.18, 0.06, '#fff6d8');
    H.box(f, x * w * 0.38, 0.8, -l / 2 - 0.02, 0.3, 0.16, 0.06, '#c01818');
  }
  const L = new G();
  L.box(f, -0.35, 2.95, l / 2 - 1.6, 0.3, 0.12, 0.3, '#ffb000');
  L.box(f, 0.35, 2.95, l / 2 - 1.6, 0.3, 0.12, 0.3, '#ffb000');
  o.add(
    q.mesh(mat),
    W.mesh(mat, 0),
    H.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0),
    L.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0),
  );
  world.add(o);
  return o;
}
function truckSpawn() {
  const p = us52Path(),
    n = p.length / 2,
    fz = ents.find(e => e.id == 'freez');
  if (n < 4) return;
  let s = 1;
  for (let i = 1; i < n - 2; i++) {
    if (Math.hypot(p[2 * i] - fz.ox, p[2 * i + 1] - fz.oz) < 1100) {
      s = i;
      break;
    }
  }
  const m = truckMesh();
  TRK = {
    k: 'armored',
    m,
    p,
    n,
    s,
    dir: 1,
    v: 16,
    x: p[2 * s],
    z: p[2 * s + 1],
    y: 0,
    h: 0,
    hp: 100,
    st: 'drive',
    hitT: 0,
    lane: 2.6,
    t: 0,
    guards: [],
    far: 0,
  };
  const [x, z, dx, dz] = along(p, n, s);
  TRK.h = Math.atan2(dx, dz);
  TRK.x = x - dz * 2.6;
  TRK.z = z + dx * 2.6;
  TRK.y = ground(TRK.x, TRK.z);
  place(TRK);
  toast('An armored truck is heading south on US 52 past town. Ram it until it stops.', 5200);
  snd(660, 0.15);
  setTimeout(() => snd(880, 0.2), 180);
}
function truckRam(o, p) {
  if (p.hitT > 0 || p.st != 'drive') return;
  const rel = Math.hypot(Math.sin(o.h) * o.v - Math.sin(p.h) * p.v, Math.cos(o.h) * o.v - Math.cos(p.h) * p.v),
    dmg = clamp(rel * 2.2, 4, 40);
  p.hitT = 0.5;
  p.hp = Math.max(0, p.hp - dmg);
  snd(55, 0.35, 'square', 0.2);
  if (p.hp <= 0) truckDown();
  else toast(`Armored truck: ${Math.round(p.hp)}% left`, 1200);
}
function truckDown() {
  const t = TRK;
  t.st = 'down';
  t.v = 0;
  snd(38, 1, 'sawtooth', 0.2);
  for (let i = 0; i < 6; i++)
    setTimeout(() => {
      snd(980, 0.18, 'square', 0.05);
      setTimeout(() => snd(760, 0.18, 'square', 0.05), 200);
    }, i * 420);
  t.alarmT = 30;
  toast('The truck tripped a silent alarm. You have 30 seconds before the sheriff gets the call.', 4000);
  const s = Math.sin(t.h),
    c = Math.cos(t.h),
    rx = t.x - s * 4.4,
    rz = t.z - c * 4.4,
    grp = { truck: 1, yelled: 0 };
  for (const sd of [-1, 1]) {
    const x = t.x + c * sd * 2.2 - s * 1.5,
      z = t.z - s * sd * 2.2 - c * 1.5;
    const f = addFoe(x, z, { x: rx + c * sd * 1.2, z: rz - s * sd * 1.2 }, grp, true);
    f.st = 'chase';
    giveBaton(f);
    t.guards.push(f);
  }
  toast('Truck disabled! Deal with the guards, then crack the back doors.', 4200);
}
function truckRear() {
  const t = TRK,
    s = Math.sin(t.h),
    c = Math.cos(t.h);
  return [t.x - s * (KINDS.armored.l / 2 + 0.9), t.z - c * (KINDS.armored.l / 2 + 0.9)];
}
function crackTruck() {
  if (TRK.guards.some(f => f.st != 'ko' && Math.hypot(f.x - S.x, f.z - S.z) < 30)) {
    toast('Take care of the guards first.', 2400);
    return;
  }
  if (TRK.alarmT > 0) {
    TRK.alarmT = 0;
    setWanted(Math.max(2, S.wanted), 'The drill set off the alarm! The sheriff is on the way.');
  }
  meter('Cracking the armored truck', 'Drill the lock before backup shows up.', 0.65, (ok, el) => {
    TRK.st = 'looted';
    if (ok) {
      const cash = 1200 + Math.floor(Math.random() * 1001);
      S.hot = (S.hot || 0) + cash;
      did('truck');
      hud();
      el.style.color = '#2e8b3e';
      el.textContent = `The doors swing open: ${money(cash)} in cash bags! Now disappear.`;
      snd(990, 0.25);
      snd(1320, 0.3);
    } else {
      el.style.color = '#b3202a';
      el.textContent = 'The drill jammed and the lock held. Backup is coming. Get out of here!';
    }
    setWanted(3, '');
  });
}
function truckTick(dt) {
  const now = performance.now() / 1000;
  if (!trkNext) trkNext = now + 150;
  if (!TRK) {
    if (now > trkNext && S.mode != 'title' && D && D.chains) truckSpawn();
    return;
  }
  const t = TRK;
  t.hitT = Math.max(0, t.hitT - dt);
  if (t.st == 'drive') {
    let tgt = 18;
    const [x, z, dx, dz, l] = along(t.p, t.n, t.s),
      tx = dx * t.dir,
      tz = dz * t.dir;
    if (S.car && S.mode == 'drive') {
      const a = (S.car.x - t.x) * tx + (S.car.z - t.z) * tz,
        b = Math.abs((S.car.x - t.x) * tz - (S.car.z - t.z) * tx);
      if (a > 0 && a < 10 && b < 2.4) tgt = 0;
    }
    t.v += clamp(tgt - t.v, -9 * dt, 2.5 * dt);
    t.s += (t.dir * t.v * dt) / l;
    if (t.s > t.n - 1.2) {
      world.remove(t.m);
      TRK = null;
      trkNext = now + 420;
      return;
    }
    const X = x - tz * t.lane,
      Z = z + tx * t.lane;
    t.x = X;
    t.z = Z;
    const h = Math.atan2(tx, tz);
    let dh = h - t.h;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    t.h += dh * Math.min(1, dt * 4);
    place(t);
  } else {
    if (t.st == 'down' || t.st == 'looted') {
      if (Math.random() < dt * (t.st == 'down' ? 7 : 4))
        puff(t.x + Math.sin(t.h) * 2.6, t.y + 1.6, t.z + Math.cos(t.h) * 2.6, true);
    }
    t.far = Math.hypot(t.x - S.x, t.z - S.z) > 320 ? t.far + dt : 0;
    if (t.far > 20) {
      world.remove(t.m);
      for (const f of t.guards) if (FOES.includes(f)) foeRemove(f);
      TRK = null;
      trkNext = now + 420;
    }
  }
}
