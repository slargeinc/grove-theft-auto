// The Interceptor, the 4-star chase, the bag drop and the cargo plane

// ---- 4 stars: the sheriff's Interceptor, and one chase for a crew that robbed DESCO together
function interceptorMesh() {
  const g = carMesh('sport', '#15171b'),
    q = new G(),
    f = tf(0, 0, 0, 0);
  q.box(f, 0, 0.34, 0, 1.92, 0.09, 4.2, '#e9e9e6');
  q.box(f, 0, 1.44, -0.15, 1.2, 0.1, 0.36, '#333');
  // red and blue light bar like the sheriff's cars
  const lb = new G();
  lb.box(f, -0.32, 1.54, -0.15, 0.5, 0.16, 0.32, '#ff2a2a');
  lb.box(f, 0.32, 1.54, -0.15, 0.5, 0.16, 0.32, '#2a5bff');
  const L1 = lb.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0);
  g.add(q.mesh(mat, 0), L1);
  g.userData.lights = L1;
  // one side: CGPD over INTERCEPTOR; the other: Sgt. Murphy
  {
    const t = sign(g, ['CGPD', 'INTERCEPTOR'], 0, 0.58, 0, PI / 2, 1.9, 0.42, {
      bg: '#15171b',
      fg: '#f2f2f0',
      em: 0.3,
    });
    t.position.set(0.97, 0.58, 0);
    t.rotation.y = PI / 2;
  }
  {
    const t = sign(g, 'Chief Murphy', 0, 0.58, 0, -PI / 2, 1.9, 0.3, { bg: '#15171b', fg: '#f2f2f0', em: 0.3 });
    t.position.set(-0.97, 0.58, 0);
    t.rotation.y = -PI / 2;
  }
  // the chief's vanity plate on the back
  for (const e of [-1])
    sign(g, 'BILL', 0, 0.76, e * (KINDS.sport.l / 2 + 0.025), e > 0 ? 0 : PI, 0.52, 0.26, {
      bg: '#f4f3ee',
      fg: '#1d2f6b',
      bd: '#1d2f6b',
      em: 0.25,
    });
  return g;
}
function makeInterceptor(c) {
  if (!c || c.int) return;
  world.remove(c.m);
  c.m = interceptorMesh();
  world.add(c.m);
  c.int = 1;
  place(c);
  if (!S.intTold || Date.now() - S.intTold > 60000) {
    S.intTold = Date.now();
    toast('The sheriff’s Interceptor has joined the chase!', 3200);
    snd(820, 0.25, 'sawtooth', 0.06);
  }
}
// the crew leader's chase goes after whichever crew member with the DESCO bag is closest to each car
function bkChaseTargets() {
  if (!(crewOn() && crewLeader() && BK.cc)) return null;
  const T = [];
  if (S.wanted > 0 && S.mode != 'in') T.push({ x: S.x, z: S.z, y: S.y, me: 1 });
  for (const p of crewPeers()) {
    const pr = p.presence,
      o = p.obj;
    if (!pr || !o || !pr.bkp || (pr.wn | 0) <= 0 || !pr.g || pr.g.m == 'i') continue;
    T.push({ x: o.x, z: o.z, y: o.y || 0, sid: pr.sid });
  }
  return T;
}
function copSeesAt(c, x, z, y) {
  const dx = x - c.x,
    dz = z - c.z,
    d = Math.hypot(dx, dz);
  if (d < 15) return true;
  const R = c.block ? 40 : S.search ? 85 : 140;
  if (d > R) return false;
  const Y = (y || 0) + 1.2,
    n = Math.ceil(d / 1.5);
  for (let i = 1; i < n; i++) {
    const k = i / n;
    if (hit(c.x + dx * k, c.z + dz * k, 0.05, Y)[2]) return false;
  }
  return true;
}
// a crew member's game: no cops of its own, the leader's cars are the real ones (they can box you in and bust you)
function bkChaseSlave(dt) {
  const L = crewMember() && BK.cc && !BK.split ? leadPeer() : null,
    pr = L && L.presence;
  if (!pr || !pr.bkcc) {
    if (BK.slv) {
      BK.slv = 0;
      if (S.wanted > 0) {
        if (pr && (pr.wn | 0) == 0 && !BK.split) {
          clearCops();
          S.search = 0;
          hud();
          toast('Your crew lost the sheriff!', 3000);
        } else {
          for (const q of (BK.lastCp || []).slice(0, copWant())) if (!q[3]) copAt(+q[0], +q[1], +q[2] || 0);
          S.spotted = 1;
          S.seen = true;
          S.lsT = 0;
          S.lkx = S.x;
          S.lkz = S.z;
        }
      }
    }
    return false;
  }
  if (S.wanted <= 0) return false;
  BK.slv = 1;
  if (cops.length) {
    for (const c of cops) world.remove(c.m);
    cops.length = 0;
  }
  const w = Math.max(1, pr.wn | 0);
  if (S.wanted != w) {
    S.wanted = w;
    hud();
  }
  S.search = !!pr.sr;
  S.spotted = 1;
  S.lsT = 0;
  S.lkx = S.x;
  S.lkz = S.z;
  const G = GHM.get(pr.sid) || [];
  if (Array.isArray(pr.cp)) BK.lastCp = pr.cp;
  let near = 1e9,
    nc = null;
  for (const g of G) {
    const d = Math.hypot(g.x - S.x, g.z - S.z);
    if (d < near) {
      near = d;
      nc = g;
    }
  }
  const spd = S.car ? Math.abs(S.car.v) : 0;
  if (near < 7 && spd < 3 && S.mode != 'in' && S.mode != 'ride' && !(S.car && !S.car.wreck) && !bkGrace()) {
    S.bust = (S.bust || 0) + dt;
    if (S.bust > 2.2) {
      S.bust = 0;
      arrest();
      return true;
    }
  } else S.bust = 0;
  S.ramT = Math.max(0, (S.ramT || 0) - dt);
  if (S.car && nc && near < 3.4 && S.ramT <= 0) {
    S.ramT = 1.4;
    carHit(S.car, 7);
    const dx = S.car.x - nc.x,
      dz = S.car.z - nc.z,
      l = Math.hypot(dx, dz) || 1;
    S.car.x += (dx / l) * 0.6;
    S.car.z += (dz / l) * 0.6;
    S.car.v *= 0.7;
  }
  sirenOn(near < 160 ? 0.025 * (1 - near / 160) : 0);
  return true;
}
// ---- after DESCO: drop the bag with Jeremy's guy in Woodland Cemetery, then the crew's escape: a cargo plane with its back ramp down
// comes in low over the Boat Docks. Take the armored sedan off the ramp truck high enough and the plane swallows it: one shot.
const BKD = { x: -410.5, z: -628.5, h: 0.3 },
  BKP = { on: 0, m: null, cut: 0, ct: 0, lead: 60, shot: 0, air: 0, cx: 0, cz: 0, cy: 0, contact: null };
const BKP_H = 13; // how high above the ground at the foot of the ramp the car has to get
// Jeremy's guy: a man in a dark jacket leaning on a black sedan by the cemetery lane, there only while a bag needs dropping
function bkContact(on) {
  if (on && !BKP.contact) {
    const g = new T.Group(),
      p = person('#1d1f24', '#2a2320');
    p.position.set(0, 0, 0);
    p.rotation.y = BKD.h + PI;
    g.add(p);
    const car = carMesh('sedan', '#16181c');
    car.position.set(2.2, 0, -1.2);
    car.rotation.y = BKD.h;
    g.add(car);
    g.position.set(BKD.x, ground(BKD.x, BKD.z), BKD.z);
    world.add(g);
    BKP.contact = g;
  }
  if (!on && BKP.contact) {
    world.remove(BKP.contact);
    BKP.contact = null;
  }
}
function bkCarrying() {
  return BK.out && BK.loot > 0 && !BK.paid && !BK.lost;
}
// before the plane jump (made or missed) the DESCO chase is very hard to shake
function bkGrace() {
  return (S.bkGr || 0) > Date.now();
}
function bkGraceCops() {
  return (S.bkGr || 0) > Date.now() || (BK.gr || 0) > Date.now();
}
function bkHot() {
  try {
    return bkCarrying() && !BK.pmiss && !BK.won;
  } catch (e) {
    return false;
  }
}
function bkDropOffer() {
  if (!bkCarrying() || BK.drop) return null;
  const d = Math.hypot(S.x - BKD.x, S.z - BKD.z);
  if ((S.mode == 'walk' && d < 4.5) || (S.mode == 'drive' && S.car && Math.abs(S.car.v) < 4 && d < 7))
    return [
      'Hand the bag to Jeremy’s guy',
      () => {
        dsEvSend('bkg');
        bkDropped();
      },
    ];
  return null;
}
function bkDropped(nm) {
  if (BK.dropTold) return;
  BK.dropTold = 1;
  BK.drop = 1;
  try {
    dsBar();
  } catch (e) {}
  snd(660, 0.15);
  setTimeout(() => snd(990, 0.2), 150);
  toastSeq([
    `${nm ? nm + ' handed off the bag.' : 'Bag handed off.'} “Every cop in town is out. The roads are shut.”`,
    '“Only way out is the Boat Docks. A plane’s coming in low.”',
    '“Floor the armored car off the ramp truck into it. One shot.”',
  ]);
}
// a few short lines in a row; other messages wait until they're done
function toastSeq(L, each = 3200) {
  tLock = performance.now() + L.length * each;
  L.forEach((m, i) =>
    setTimeout(() => {
      toast(m, each + (i == L.length - 1 ? 900 : 0), 1);
      if (i) snd(880, 0.08);
    }, i * each),
  );
}
// the cargo plane: high wing, four props, T-tail, the back ramp hanging open. Local +z is the nose; the door is at the back.
function planeMesh() {
  const g = new T.Group(),
    q = new G(),
    f = tf(0, 0, 0, 0),
    B = '#8d949a',
    D = '#6f767c';
  q.box(f, 0, 0, 0, 4.6, 0.3, 26, D);
  q.box(f, 0, 3.9, 0, 4.6, 0.3, 26, B);
  for (const s of [-1, 1]) q.box(f, s * 2.15, 0.3, 0, 0.3, 3.6, 26, B);
  q.box(f, 0, 0.31, 0, 4, 0.02, 25.5, '#3a3d42');
  q.box(f, 0, 0.2, 13.6, 4.2, 3.6, 1.4, B);
  q.box(f, 0, 0.6, 14.6, 3.4, 2.6, 1.2, B);
  q.box(f, 0, 2.2, 15.1, 2.8, 1.2, 0.4, '#2a3640');
  q.box(f, 0, 4.2, 1.5, 40, 0.5, 4.4, B);
  for (const x of [-13, -6.5, 6.5, 13]) {
    q.box(f, x, 3.4, 3.2, 1.2, 1.1, 4.2, D);
    const pr = new T.Mesh(
      new T.CylinderGeometry(1.9, 1.9, 0.06, 14),
      new T.MeshBasicMaterial({ color: 0x44484d, transparent: true, opacity: 0.45 }),
    );
    pr.rotation.x = PI / 2;
    pr.position.set(x, 3.95, 5.4);
    g.add(pr);
  }
  q.box(f, 0, 4.2, -12, 0.5, 7, 3.4, B);
  q.box(f, 0, 10.8, -12.6, 13, 0.35, 2.8, B);
  for (const s of [-1, 1]) q.box(f, s * 2.4, 0, -2, 0.8, 0.9, 5, D);
  // the ramp, lowered, and a lit cargo hold
  const rp = new G();
  rp.box(tf(0, 0, 0, 0), 0, -0.15, -2.2, 4.2, 0.15, 4.4, '#5d6369');
  for (let k = 0; k < 6; k++) rp.box(tf(0, 0, 0, 0), 0, 0, -0.5 - k * 0.7, 4, 0.04, 0.12, '#3a3d42');
  const rm = rp.mesh(mat, 0);
  rm.position.set(0, 0.15, -13);
  rm.rotation.x = -0.42;
  g.add(rm);
  g.add(q.mesh(mat, 0));
  const L1 = new T.PointLight(0xffe2b0, 8, 16, 1.4);
  L1.position.set(0, 3, -6);
  g.add(L1);
  const tx = sign(g, 'ZOAR AIR CARGO', 0, 0, 0, 0, 7, 0.8, { bg: B, fg: '#14201a', em: 0.1 });
  tx.position.set(2.31, 2.6, 2);
  tx.rotation.y = PI / 2;
  const t2 = sign(g, 'ZOAR AIR CARGO', 0, 0, 0, 0, 7, 0.8, { bg: B, fg: '#14201a', em: 0.1 });
  t2.position.set(-2.31, 2.6, 2);
  t2.rotation.y = -PI / 2;
  return g;
}
function bkRampInfo() {
  if (RAMP.h == null) return null;
  const s = Math.sin(RAMP.h),
    c = Math.cos(RAMP.h);
  return {
    dx: s,
    dz: c,
    lx: RAMP.x + (s * RAMP.run) / 2,
    lz: RAMP.z + (c * RAMP.run) / 2,
    ly: (RAMP.g0 || ground(RAMP.x, RAMP.z)) + RAMP.rise,
    g0: RAMP.g0 || ground(RAMP.x, RAMP.z),
  };
}
function bkPlaneSet(R, sd, yd, pitch) {
  const m = BKP.m;
  if (!m) return;
  const h = RAMP.h;
  m.position.set(R.lx + R.dx * (sd + 13), yd, R.lz + R.dz * (sd + 13));
  m.rotation.set(0, h, 0);
  m.rotateX(-(pitch || 0));
  BKP.ds = sd;
  BKP.dy = yd;
}
function bkPlaneOff() {
  if (BKP.m) {
    world.remove(BKP.m);
    BKP.m = null;
  }
  BKP.on = 0;
}
function bkPlaneTick(dt) {
  bkContact(bkCarrying() && !BK.drop);
  if (BKP.cut) {
    bkCut(dt);
    return;
  }
  const R = bkRampInfo(),
    o = S.car;
  if (!R || !bkCarrying() || !BK.drop || BK.pmiss) {
    if (BKP.on && !BKP.leaving) bkPlaneOff();
    if (BKP.leaving) bkLeave(dt, R);
    return;
  }
  if (BKP.leaving) {
    bkLeave(dt, R);
    return;
  }
  const mine = S.mode == 'drive' && o && o.k == 'aegis';
  // the armored car is gone: no way onto the plane
  if (!BKP.wreckTold && DJC.o && (!cars.includes(DJC.o) || DJC.o.wreck) && !mine) {
    BKP.wreckTold = 1;
    dsEvSend('bkq');
    bkMiss('The armored car is wrecked. The plane can’t pick you up: lose the cops and Jeremy’s guy will pay you out.');
  }
  if (!mine) {
    bkPlaneGhost(R);
    return;
  }
  const sc = (o.x - R.lx) * R.dx + (o.z - R.lz) * R.dz,
    lat = Math.abs((o.x - R.lx) * R.dz - (o.z - R.lz) * R.dx);
  // the pass starts once you're lined up on the ramp and close
  if (!BKP.on && sc > -320 && sc < -5 && lat < 40) {
    BKP.on = 1;
    BKP.m = planeMesh();
    world.add(BKP.m);
    BKP.air = 0;
    toast('Here comes the plane! Floor it up the ramp!', 2600);
    snd(90, 1.2, 'sawtooth', 0.05);
  }
  if (!BKP.on) return;
  if (!o.air && sc < -360) {
    bkPlaneOff();
    return;
  }
  // the door leads the car and comes down to meet it at the top of its jump
  const lead = clamp(-sc * 0.32 + 12, 4, 70),
    thr = R.g0 + BKP_H;
  let sd = sc + lead,
    yd = thr + 1.2 + (lead - 4) * 0.32;
  if (sc > -1 && o.air) {
    BKP.air = 1;
  }
  if (BKP.air) {
    const k = clamp((o.y - R.ly) / (thr - R.ly), 0, 1);
    sd = sc + lerp(lead, 0, k);
    yd = Math.max(thr - 1, o.y + lerp(3, -0.2, k));
  }
  bkPlaneSet(R, sd, yd, 0);
  if (BKP.air && o.air && o.y >= thr && lat < 8) {
    bkCatch(R);
    return;
  }
  if (BKP.air && !o.air) {
    dsEvSend('bkq');
    bkMiss(
      'Not high enough! The plane pulls up and banks away. You’re on your own: lose the cops and Jeremy’s guy will pay you out.',
    );
    BKP.leaving = 1;
    BKP.lt = 0;
  }
}
function bkMiss(msg) {
  if (BK.pmiss) return;
  BK.pmiss = 1;
  toast(msg, 5000);
  snd(200, 0.4, 'sawtooth', 0.06);
  dsBar();
}
function bkLeave(dt, R) {
  BKP.lt = (BKP.lt || 0) + dt;
  if (!BKP.m || !R) {
    BKP.leaving = 0;
    return;
  }
  bkPlaneSet(R, BKP.ds + 60 * dt * (BKP.lt + 1), BKP.dy + 12 * dt * (1 + BKP.lt), 0.25);
  if (BKP.lt > 6) {
    BKP.leaving = 0;
    bkPlaneOff();
  }
}
// caught: the car rolls up into the hold, the plane climbs away, and everyone in the crew is clear
function bkCatch(R) {
  const o = S.car;
  BKP.cut = 1;
  BKP.ct = 0;
  BKP.R = R;
  BKP.o = o;
  BKP.cx = o.x;
  BKP.cz = o.z;
  BKP.cy = o.y;
  o.v = 0;
  S.mode = 'cut';
  snd(90, 1.4, 'sawtooth', 0.06);
  snd(1320, 0.3);
  try {
    clearCops();
  } catch (e) {}
  S.wanted = 0;
  S.search = 0;
  BK.cc = 0;
  hud();
  crewEv(
    'bkcut',
    `${(+BKP.ds || 0).toFixed(2)}|${(+BKP.dy || 0).toFixed(2)}|${o.x.toFixed(2)}|${o.y.toFixed(2)}|${o.z.toFixed(2)}`,
  );
  toast('You’re in! The ramp comes up behind you.', 3000);
}
function bkCut(dt) {
  const R = BKP.R,
    o = BKP.o,
    m = BKP.m;
  BKP.ct += dt;
  const t = BKP.ct;
  if (!R || !m || !o) {
    BKP.cut = 0;
    bkDone();
    return;
  }
  const sd = BKP.ds + t * (42 + t * 6),
    yd = BKP.dy + t * t * 3.2,
    pitch = Math.min(0.32, t * 0.12);
  m.position.set(R.lx + R.dx * (sd + 13), yd, R.lz + R.dz * (sd + 13));
  m.rotation.set(0, RAMP.h, 0);
  m.rotateX(-pitch);
  m.updateMatrixWorld(true);
  // the car settles into the hold
  const inT = Math.min(1, t / 0.8),
    hold = new T.Vector3(0, 0.35, -6 - inT * 2).applyMatrix4(m.matrixWorld);
  o.x = lerp(BKP.cx, hold.x, inT);
  o.z = lerp(BKP.cz, hold.z, inT);
  o.y = lerp(BKP.cy, hold.y, inT);
  o.m.position.set(o.x, o.y, o.z);
  o.m.rotation.set(-pitch, RAMP.h, 0);
  S.x = o.x;
  S.z = o.z;
  S.y = o.y;
  // camera: off to the side, watching it go
  const side = new T.Vector3(R.dz, 0, -R.dx);
  cam.position.set(R.lx + side.x * 38 - R.dx * 10, R.ly + 8, R.lz + side.z * 38 - R.dz * 10);
  cam.lookAt(m.position.x, m.position.y + 2, m.position.z);
  if (t > 5) {
    BKP.cut = 0;
    bkDone();
  }
}
function bkDone() {
  const o = BKP.o;
  bkPlaneOff();
  BKP.ghost = 0;
  if (o && o.tmp) world.remove(o.m);
  if (o && cars.includes(o)) {
    world.remove(o.m);
    cars.splice(cars.indexOf(o), 1);
  }
  if (DJC.o === o) DJC.o = null;
  S.car = null;
  S.mode = 'walk';
  // the whole crew meets at the Zoar church lot, spread out a little
  const a = Math.random() * PI * 2,
    r = crewOn() ? 1.5 + Math.random() * 2.5 : 0;
  S.x = DROP.x + Math.cos(a) * r;
  S.z = DROP.z + Math.sin(a) * r;
  S.y = ground(S.x, S.z);
  try {
    [S.x, S.z] = hit(S.x, S.z, 0.5, S.y);
  } catch (e) {}
  S.yaw = 0;
  S.pitch = 0;
  const nm = BKP.nm || null;
  BKP.nm = null;
  bkWin(nm);
}
// crewmates who aren't driving: the plane they see is the driver's, from presence
function bkPlaneGhost(R) {
  let pl = null;
  try {
    for (const p of crewPeers()) {
      const b = p.presence && p.presence.bpl;
      if (Array.isArray(b) && isFinite(b[0]) && isFinite(b[1])) {
        pl = b;
        break;
      }
    }
  } catch (e) {}
  if (pl) {
    if (!BKP.m) {
      BKP.m = planeMesh();
      world.add(BKP.m);
    }
    BKP.on = 1;
    BKP.ghost = 1;
    const sd = isFinite(BKP.ds) && BKP.ghostT ? lerp(BKP.ds, pl[0], 0.35) : pl[0],
      yd = isFinite(BKP.dy) && BKP.ghostT ? lerp(BKP.dy, pl[1], 0.35) : pl[1];
    BKP.ghostT = 1;
    bkPlaneSet(R, sd, yd, 0);
  } else if (BKP.ghost) {
    bkPlaneOff();
    BKP.ghost = 0;
    BKP.ghostT = 0;
  }
}
// a crewmate made the jump: everybody watches the armored car roll into the hold, then everybody ends up at the church
function bkCutRemote(nm, a) {
  if (BKP.cut || BK.won) return;
  const R = bkRampInfo();
  if (!R) {
    bkWin(nm);
    return;
  }
  const [ds, dy, x, y, z] = String(a).split('|').map(Number);
  if (![ds, dy, x, y, z].every(isFinite)) {
    bkWin(nm);
    return;
  }
  if (S.mode == 'ride') {
    try {
      rideOut(true);
    } catch (e) {}
  }
  if (S.mode == 'drive' && S.car) {
    S.car.v = 0;
    S.car = null;
  }
  if (S.place || S.mode == 'in') {
    try {
      leave();
    } catch (e) {}
    S.car = null;
  }
  if (!BKP.m) {
    BKP.m = planeMesh();
    world.add(BKP.m);
  }
  BKP.on = 1;
  BKP.ghost = 0;
  BKP.ghostT = 0;
  BKP.leaving = 0;
  bkPlaneSet(R, ds, dy, 0);
  const m = carMesh('aegis', '#2b3036');
  m.position.set(x, y, z);
  m.rotation.set(0, RAMP.h, 0);
  world.add(m);
  BKP.o = { x, y, z, m, tmp: 1 };
  BKP.cx = x;
  BKP.cy = y;
  BKP.cz = z;
  BKP.R = R;
  BKP.ct = 0;
  BKP.cut = 1;
  BKP.nm = nm;
  S.mode = 'cut';
  try {
    clearCops();
  } catch (e) {}
  S.wanted = 0;
  S.search = 0;
  BK.cc = 0;
  hud();
  toast(`${nm} made it! The armored car rolls up into the plane.`, 3000);
  snd(1320, 0.3);
}
// the success screen, on every crew member's game (the driver makes the jump, everybody gets their cut)
function bkWin(nm) {
  if (BK.won) return;
  BK.won = 1;
  BK.winShow = 1;
  BK.hack = 0;
  try {
    djDone();
  } catch (e) {}
  const lost = BK.lost || !(BK.loot > 0),
    amt = lost ? 0 : Math.round(BK.loot);
  try {
    clearCops();
  } catch (e) {}
  S.wanted = 0;
  S.search = 0;
  BK.cc = 0;
  BK.out = 0;
  BK.drop = 1;
  BK.pmiss = 0;
  BKP.leaving = 0;
  if (S.mode == 'ride') {
    try {
      rideOut(true);
    } catch (e) {}
  }
  if (amt > 0) {
    S.money += amt;
    did('big');
    S.bkN = (S.bkN | 0) + 1;
    S.bkA = amt;
    save();
  }
  BK.loot = 0;
  BK.paid = 1;
  if (dsLead()) BK.rob = 0;
  hud();
  dsBar();
  const crew = crewOn() ? [MP.nick, ...crewPeers().map(p => clean(nameOf(p)))] : [MP.nick];
  snd(660, 0.2);
  setTimeout(() => snd(880, 0.2), 180);
  setTimeout(() => snd(1320, 0.4), 360);
  $('heistb').innerHTML =
    `<div style="text-align:center"><div style="font:900 15px Overpass,Arial;letter-spacing:.2em;color:#8a6a2a">HEIST COMPLETE</div><h2 style="font-size:30px;margin:6px 0">The DESCO Job</h2>
  <p>${nm ? `${nm} got the armored car onto the plane.` : 'The armored car is in the plane’s belly.'} Zoar Air Cargo climbs out over the Ohio and the sheriff watches it go.</p>
  <div style="font:900 44px Overpass,Arial;color:#2e8b3e;margin:8px 0">${lost ? '$0' : money(amt)}</div><p style="margin-top:-6px;font-weight:700;opacity:.75">${lost ? 'You lost your share before the getaway.' : 'Your cut'}</p>
  <p style="font-size:14px;opacity:.8">Crew: ${crew.map(clean).join(', ')}. Every crew member who kept their share gets the same cut.</p></div><div class="act"><button id="bkwok" class="p">Nice</button></div>`;
  dlg('heist', true);
  $('bkwok').onclick = () => {
    BK.winShow = 0;
    dlg('heist', false);
  };
  setTimeout(() => {
    BK.won = 0;
  }, 4000);
}
