// Mission 2: the boss's drug deal by the river

// ---- mission 2: the Hollow Boys boss's drug deal on Pike Street, down by the river
const RV0 = { x: -1057.4, z: 238.5, hx: -1048.4, hz: 231.6 };
const RV = { on: 0, st: '', cars: [], foes: [] };
function rvClear() {
  for (const c of RV.cars) {
    world.remove(c.m);
    const i = cars.indexOf(c);
    if (i >= 0) cars.splice(i, 1);
  }
  for (const f of RV.foes) if (FOES.includes(f)) foeRemove(f);
  RV.on = 0;
  RV.st = '';
  RV.cars = [];
  RV.foes = [];
  RV.c = null;
  RV.b = null;
  RV.bf = null;
  RV.far = 0;
}
function rvCar(k, col, x, z, h) {
  const m = carMesh(k, col);
  world.add(m);
  const c = { k, m, x, z, h, y: ground(x, z), v: 0, hp: 100, hitT: 0, rv: 1 };
  place(c);
  RV.cars.push(c);
  return c;
}
function giveKnife(f) {
  f.wpn = 'knife';
  const q = new G(),
    ff = tf(0, 0, 0, 0);
  q.box(ff, 0, -0.72, 0.2, 0.06, 0.07, 0.16, '#2a1e16');
  q.box(ff, 0, -0.715, 0.42, 0.025, 0.05, 0.3, '#cfd3d6');
  f.m.arm.add(q.mesh(mat));
  return f;
}
function bossDress(f) {
  const q = new G(),
    ff = tf(0, 0, 0, 0);
  q.box(ff, 0, 0.84, 0, 0.56, 0.5, 0.36, '#3b4231');
  q.box(ff, 0, 1.2, 0, 0.5, 0.12, 0.34, '#3b4231');
  for (const x of [-0.13, 0.13]) q.box(ff, x, 0.9, 0.182, 0.1, 0.14, 0.012, '#2a2f23');
  q.box(ff, 0, 1.27, 0.155, 0.18, 0.03, 0.012, '#d4af37');
  q.box(ff, 0, 1.19, 0.158, 0.05, 0.07, 0.01, '#d4af37');
  f.m.o.add(q.mesh(mat));
  f.m.o.scale.setScalar(1.08);
  const t = label('Hollow Boys boss', '#6d1f2a');
  t.scale.multiplyScalar(0.42);
  t.position.y = 2.45;
  f.m.o.add(t);
  return f;
}
function rvBuild() {
  rvClear();
  const n = nearRoad(RV0.x, RV0.z);
  if (!n) return;
  const [ax, az, bx, bz] = n[0],
    dl = Math.hypot(bx - ax, bz - az) || 1,
    dx = (bx - ax) / dl,
    dz = (bz - az) / dl;
  let nx = -dz,
    nz = dx;
  if ((RV0.hx - RV0.x) * nx + (RV0.hz - RV0.z) * nz < 0) {
    nx = -nx;
    nz = -nz;
  }
  const hd = Math.atan2(dx, dz);
  const [cx, cz] = rlP(-2.8, 10.9),
    [bx2, bz2] = rlP(3.4, 16);
  RV.c = rvCar('muscle', '#1c1c22', cx, cz, Math.atan2(-RLOT.nx, -RLOT.nz));
  RV.b = rvCar('suv', '#6e7176', bx2, bz2, Math.atan2(RLOT.ux, RLOT.uz));
  RV.b.buy = 1;
  const grp = { gang: GANGS[0], yelled: 1, mission: 1 };
  RV.grp = grp;
  {
    const [x, z] = rlP(0.6, 14.4),
      f = addFoe(x, z, { x, z }, grp, false);
    f.st = 'patrol';
    f.h = Math.atan2(bx2 - x, bz2 - z);
    f.loot = 0;
    giveKnife(bossDress(f));
    foePlace(f);
    RV.boss0 = f;
    RV.foes.push(f);
  }
  for (const [a, sv] of [
    [-1.6, 15.6],
    [1.4, 12.4],
  ]) {
    const [x, z] = rlP(a, sv),
      f = addFoe(x, z, { x, z }, grp, false);
    f.noCar = 1;
    f.h = hd + Math.PI / 2;
    givePipe(f);
    foePlace(f);
    RV.foes.push(f);
    (RV.thugs = RV.thugs || []).push(f);
  }
  RV.thugs = RV.foes.slice(1);
  RV.on = 1;
  RV.st = 'wait';
  RV.far = 0;
}
function rvPath(c, minL, maxL) {
  if (!NAV) navBuild();
  const s = navNear(c.x, c.z);
  if (s < 0) return 0;
  for (let t = 0; t < 120; t++) {
    const a = Math.random() * PI * 2,
      r = minL + Math.random() * (maxL - minL),
      x = c.x + Math.sin(a) * r,
      z = c.z + Math.cos(a) * r,
      nr = nearRoad(x, z);
    if (!nr || nr[1] > 2) continue;
    const g = navNear(x, z);
    if (g < 0 || g == s) continue;
    const p = navPath(s, g);
    if (!p || p.length < 3) continue;
    c.path = p;
    c.pi = 1;
    return 1;
  }
  return 0;
}
function rvDrive(c, dt) {
  if (!c.path) return;
  if (c.pi >= c.path.length) {
    if (c.buy) {
      c.gone = 1;
      return;
    }
    rvPath(c, 700, 1100);
    return;
  }
  const n = c.path[c.pi],
    tx = NAV.P[2 * n],
    tz = NAV.P[2 * n + 1],
    dx = tx - c.x,
    dz = tz - c.z,
    d = Math.hypot(dx, dz),
    st = c.v * dt;
  if (d <= st) {
    c.x = tx;
    c.z = tz;
    c.pi++;
  } else {
    c.x += (dx / d) * st;
    c.z += (dz / d) * st;
  }
  const want = Math.atan2(dx, dz);
  c.h += Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h)) * Math.min(1, dt * 5);
}
function bossRam(o, p) {
  if (RV.st != 'flee' || p.hitT > 0 || p.hp <= 0) return;
  const rel = Math.hypot(Math.sin(o.h) * o.v - Math.sin(p.h) * p.v, Math.cos(o.h) * o.v - Math.cos(p.h) * p.v),
    dmg = clamp(rel * 2, 5, 30);
  p.hitT = 0.5;
  p.hp = Math.max(0, p.hp - dmg);
  snd(55, 0.35, 'square', 0.2);
  S.shake = Math.min(0.5, (S.shake || 0) + 0.2);
  if (p.hp <= 0) bossOut();
  else toast(`Boss’s car: ${Math.round(p.hp)}% left`, 1200);
}
function bossOut() {
  const c = RV.c;
  c.v = 0;
  c.path = null;
  wreck(c);
  RV.st = 'boss';
  const s = Math.sin(c.h),
    co = Math.cos(c.h),
    x = c.x + co * 2.2,
    z = c.z - s * 2.2;
  const f = addFoe(x, z, { x, z }, RV.grp, false);
  f.hp = f.max = 220;
  f.dmg = 20;
  f.spd = 4.6;
  f.wind = 0.5;
  f.loot = 0;
  f.noCar = 1;
  giveKnife(bossDress(f));
  f.st = 'chase';
  foeBar(f);
  RV.bf = f;
  RV.foes.push(f);
  f.onKO = () => {
    S.rchain = 1;
    RV.st = 'done';
    realSave();
    hud();
    snd(990, 0.2);
    setTimeout(() => snd(1320, 0.25), 140);
    toast('The Hollow Boys boss is done. You took his gold chain. Bring it to The Realist.', 4200);
  };
  toast('His car is wrecked! He’s getting out with a knife.', 3000);
  snd(200, 0.3, 'sawtooth', 0.06);
}
function rvTick(dt) {
  if (REAL.m != 3 || S.rchain) {
    if (RV.on && (RV.st == 'done' || REAL.m != 3) && Math.hypot(S.x - RV0.x, S.z - RV0.z) > 300) rvClear();
    return;
  }
  const d = Math.hypot(S.x - RV0.x, S.z - RV0.z);
  if (!RV.on) {
    if (d < 260 && S.mode != 'title') rvBuild();
    return;
  }
  for (const c of RV.cars) {
    c.hitT = Math.max(0, (c.hitT || 0) - dt);
    if (c.path && !c.gone) rvDrive(c, dt);
    c.y = ground(c.x, c.z);
    place(c);
  }
  if (RV.b && RV.b.gone) {
    world.remove(RV.b.m);
    RV.cars.splice(RV.cars.indexOf(RV.b), 1);
    RV.b = null;
  }
  if (RV.st == 'wait') {
    if (d < 40 && (S.mode == 'walk' || S.mode == 'drive')) {
      RV.st = 'fight';
      const b = RV.b;
      b.v = 14;
      rvPath(b, 500, 900);
      if (RV.boss0) {
        foeRemove(RV.boss0);
        RV.foes.splice(RV.foes.indexOf(RV.boss0), 1);
        RV.boss0 = null;
      }
      for (const f of RV.thugs) if (f.st != 'ko') f.st = 'chase';
      toast('Hollow Boys boss: “It’s a setup! Handle him!” He jumps in his car. The buyers peel out.', 4200);
      snd(200, 0.25, 'sawtooth', 0.06);
    } else if (d > 500) rvClear();
    return;
  }
  if (RV.st == 'fight') {
    if (RV.thugs.every(f => f.st == 'ko')) {
      RV.st = 'flee';
      const c = RV.c;
      c.v = 15;
      rvPath(c, 700, 1100);
      toast('The boss is getting away! Chase him down and ram his car until it’s wrecked.', 4200);
      snd(660, 0.15);
      setTimeout(() => snd(880, 0.2), 180);
    } else if (d > 500) rvClear();
    return;
  }
  if (RV.st == 'flee') {
    const c = RV.c,
      pd = Math.hypot(S.x - c.x, S.z - c.z);
    c.v = pd < 30 ? 18 : 15;
    // never sit still: if no getaway route was found, keep looking (wider each time) until he has one
    if (!c.path || c.pi >= c.path.length) {
      if (!rvPath(c, 700, 1100) && !rvPath(c, 300, 1500)) rvPath(c, 120, 2000);
    }
    RV.far = pd > 400 ? RV.far + dt : 0;
    if (RV.far > 10) {
      toast('The boss got away. Head back down to the river. He’ll be back to finish his deal.', 4200);
      rvClear();
    }
    return;
  }
  if (RV.st == 'boss') {
    if (Math.hypot(S.x - RV.c.x, S.z - RV.c.z) > 500) {
      toast('The boss slipped away. Head back down to the river.', 3600);
      rvClear();
    }
  }
}
function realTick(dt) {
  try {
    kpTick();
    kpDealTick(dt);
  } catch (e) {
    console.warn('kingpin', e);
  }
  rvTick(dt);
  m45Tick(dt);
  try {
    ratTick(dt);
  } catch (e) {
    console.warn('rat', e);
  }
  if (!REAL.told && realReady() && S.mode != 'title' && performance.now() > 15000) {
    REAL.told = 1;
    realSave();
    toast('The Realist has work for you. Swing by his place on Memorial Street.', 5200);
    snd(660, 0.15);
    setTimeout(() => snd(880, 0.2), 180);
  }
  {
    const ab = $('admb');
    if (ab) ab.style.display = isAdmin() ? '' : 'none';
  }
}
