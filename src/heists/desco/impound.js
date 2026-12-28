// The Coal Grove impound lot and its officer

// ---- Coal Grove vehicle impound: the gravel lot on the west corner of Pike Street and Riverside Drive.
// Chain-link all round, a sliding gate onto Riverside Drive, a cut in the back fence, a guard shack and one armed officer.
// Frame: a runs down Riverside Drive toward the river, b runs up Pike Street (away from Riverside).
const IMP = {
  o: [-402.5, 758.5],
  A: [-0.754, 0.656],
  N: [-0.656, -0.754],
  a0: 7,
  a1: 47,
  b0: 6,
  b1: 30,
  ga: [16.5, 23.5],
  gap: [36.9, 38.5],
  gate: 0,
  gm: null,
  g: null,
  al: 0,
  sus: 0,
  calmT: 0,
  wi: 1,
  wait: 0,
  y: 0,
};
IMP.r = Math.atan2(-IMP.A[1], IMP.A[0]);
const IP = (a, b) => [IMP.o[0] + IMP.A[0] * a + IMP.N[0] * b, IMP.o[1] + IMP.A[1] * a + IMP.N[1] * b];
function impAB(x, z) {
  const X = x - IMP.o[0],
    Z = z - IMP.o[1];
  return [X * IMP.A[0] + Z * IMP.A[1], X * IMP.N[0] + Z * IMP.N[1]];
}
function impClear(x, z, m) {
  const [a, b] = impAB(x, z);
  return a > IMP.a0 - m && a < IMP.a1 + m && b > IMP.b0 - 1 - m && b < IMP.b1 + m;
}
function impIn(x, z, m) {
  m = m || 0;
  const [a, b] = impAB(x, z);
  return a > IMP.a0 + m && a < IMP.a1 - m && b > IMP.b0 + m && b < IMP.b1 - m;
}
const impAng = (dx, dz) => Math.atan2(-dz, dx);
const IMP_WP = [
  [11, 13],
  [44, 12.5],
  [44, 27],
  [30, 27.5],
  [11, 22],
];
function impBuild() {
  const q = new G(),
    pv = new G(),
    ch = new G(),
    r = IMP.r,
    { a0, a1, b0, b1 } = IMP;
  IMP.c = IP((a0 + a1) / 2, (b0 + b1) / 2);
  IMP.y = tri(...IMP.c);
  // gravel lot and the apron out to Riverside Drive
  drape(pv, [...IP(a0, b0), ...IP(a1, b0), ...IP(a1, b1), ...IP(a0, b1)], '#8d887c', 0.06);
  drape(pv, [...IP(16, 2.2), ...IP(24, 2.2), ...IP(24, b0), ...IP(16, b0)], '#8e897e', 0.07);
  for (let i = 0; i < 14; i++) {
    const a = a0 + 2 + Math.random() * (a1 - a0 - 4),
      b = b0 + 2 + Math.random() * (b1 - b0 - 4);
    drape(
      pv,
      [...IP(a - 1.2, b - 0.8), ...IP(a + 1.4, b - 0.6), ...IP(a + 0.9, b + 1), ...IP(a - 1, b + 0.7)],
      Math.random() < 0.5 ? '#7b776c' : '#9d978a',
      0.075,
    );
  }
  world.add(pv.mesh(areaMat, 0));
  // a run of chain-link: posts every 2.5 m, top rail, three strands of barbed wire, see-through mesh, a collider
  const run = (A1, B1, A2, B2) => {
    const p1 = IP(A1, B1),
      p2 = IP(A2, B2),
      dx = p2[0] - p1[0],
      dz = p2[1] - p1[1],
      L = Math.hypot(dx, dz);
    if (L < 0.2) return;
    const an = impAng(dx, dz),
      n = Math.max(1, Math.round(L / 2.5));
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = p1[0] + dx * t,
        z = p1[1] + dz * t,
        y = tri(x, z);
      q.box(tf(x, y - 0.3, z, an), 0, 0, 0, 0.08, 2.65, 0.08, '#8d9297');
      q.box(tf(x, y, z, an), 0, 2.35, 0, 0.05, 0.42, 0.05, '#7d8287');
      if (prev) {
        const [px, py, pz] = prev;
        ch.quad([px, py + 0.05, pz], [x, y + 0.05, z], [x, y + 2.2, z], [px, py + 2.2, pz], '#b9bec3');
        for (const h of [2.2, 2.42, 2.6, 2.76])
          q.box(
            tf((px + x) / 2, (py + y) / 2, (pz + z) / 2, an),
            0,
            h,
            0,
            L / n,
            h == 2.2 ? 0.05 : 0.018,
            h == 2.2 ? 0.05 : 0.018,
            h == 2.2 ? '#8d9297' : '#5f6468',
          );
      }
      prev = [x, y, z];
    }
    const mx = (p1[0] + p2[0]) / 2,
      mz = (p1[1] + p2[1]) / 2,
      my = tri(mx, mz);
    addOBB(mx, mz, an, L / 2, 0.12, my - 1, my + 3);
  };
  // front along Riverside with the gate opening, the two sides, the back with the cut
  run(a0, b0, IMP.ga[0], b0);
  run(IMP.ga[1], b0, a1, b0);
  run(a0, b0, a0, b1);
  run(a1, b0, a1, b1);
  run(a0, b1, IMP.gap[0], b1);
  run(IMP.gap[1], b1, a1, b1);
  // the cut: a peeled-back flap of chain-link beside the opening
  {
    const [x0, z0] = IP(IMP.gap[0], b1),
      [x1, z1] = IP(IMP.gap[0] + 0.35, b1 + 0.95),
      y0 = tri(x0, z0),
      y1 = tri(x1, z1);
    ch.quad([x0, y0 + 0.05, z0], [x1, y1 + 0.05, z1], [x1, y1 + 1.5, z1], [x0, y0 + 1.5, z0], '#b9bec3');
  }
  world.add(q.mesh(mat), ch.mesh(L({ transparent: true, opacity: 0.38, depthWrite: false }), 0));
  // the gate: a framed chain-link panel that slides along the front fence
  {
    const g = new T.Group(),
      gq = new G(),
      gc = new G(),
      w = IMP.ga[1] - IMP.ga[0],
      f = tf(0, 0, 0, 0);
    gq.box(f, 0, 0.08, 0, w, 0.06, 0.06, '#8d9297');
    gq.box(f, 0, 2.15, 0, w, 0.06, 0.06, '#8d9297');
    for (const x of [-w / 2, 0, w / 2]) gq.box(f, x, 0.08, 0, 0.07, 2.13, 0.07, '#8d9297');
    gq.box(f, 0, 1.1, 0, w, 0.04, 0.04, '#8d9297');
    gq.box(f, -w / 2 + 0.25, 0.95, 0.06, 0.18, 0.28, 0.05, '#c9a227');
    gc.quad([-w / 2, 0.1, 0], [w / 2, 0.1, 0], [w / 2, 2.15, 0], [-w / 2, 2.15, 0], '#b9bec3');
    g.add(gq.mesh(mat), gc.mesh(L({ transparent: true, opacity: 0.38, depthWrite: false }), 0));
    const [gx, gz] = IP((IMP.ga[0] + IMP.ga[1]) / 2, b0);
    g.position.set(gx, tri(gx, gz), gz);
    g.rotation.y = r;
    world.add(g);
    IMP.gm = g;
    IMP.gp = [gx, gz];
  }
  // signs on the front fence: the big one right of the gate, a small one on the gate post
  {
    const [x, z] = IP(29, b0 - 0.08),
      y = tri(x, z);
    q.box(tf(x, y, z, r), 0, 0.9, 0, 3.6, 1.3, 0.06, '#efefea');
    sign(
      world,
      ['VEHICLE IMPOUND', 'Coal Grove Police · Authorized vehicles only'],
      x + IMP.N[0] * -0.06,
      y + 1.55,
      z + IMP.N[1] * -0.06,
      r + PI,
      3.4,
      1.15,
      { bg: '#f4f3ee', fg: '#14201a', bd: '#b3202a', em: 0.25 },
    );
  }
  {
    const [x, z] = IP(IMP.ga[0] - 1.1, b0 - 0.08),
      y = tri(x, z);
    sign(world, ['NO TRESPASSING'], x + IMP.N[0] * -0.06, y + 1.3, z + IMP.N[1] * -0.06, r + PI, 1.3, 0.42, {
      bg: '#b3202a',
      fg: '#fff',
      em: 0.25,
    });
  }
  // guard shack inside the gate
  {
    const [x, z] = IP(10.6, 10.5),
      y = tri(x, z),
      F = tf(x, y, z, r),
      sq = new G(),
      sg = new G();
    sq.box(F, 0, -0.3, 0, 2.6, 2.75, 2.4, '#e3e0d6');
    sq.box(F, 0, 2.45, 0, 3, 0.14, 2.8, '#4a4d52');
    sq.box(F, 1.31, 0, 0.2, 0.06, 2.05, 0.9, '#5a5e63');
    sg.box(F, 0, 1.05, -1.22, 1.8, 0.8, 0.04, '#3b4a55');
    sg.box(F, -1.32, 1.05, 0, 0.04, 0.8, 1.5, '#3b4a55');
    world.add(sq.mesh(mat), sg.mesh(L({ emissive: 0x101820 }), 0));
    sign(world, ['IMPOUND OFFICE'], ...F(0, 2.05, -1.24), r + PI, 1.6, 0.32, { bg: '#14325c', fg: '#fff', em: 0.3 });
    addOBB(x, z, r, 1.3, 1.2, y - 1, y + 3);
  }
  // a light pole in the middle
  {
    const [x, z] = IP(27, 19),
      y = tri(x, z),
      F = tf(x, y, z, r),
      lq = new G();
    lq.box(F, 0, 0, 0, 0.18, 6.5, 0.18, '#6b7075');
    lq.box(F, 0, 6.4, -0.5, 0.5, 0.18, 1.1, '#3a3d42');
    world.add(lq.mesh(mat));
    addOBB(x, z, r, 0.12, 0.12, y - 1, y + 7);
  }
  // parked cars: towed and waiting on their owners
  const pk = [
    ['sedan', '#7a2a24', 13, 25.6, 1],
    ['pickup', '#2f4a6b', 19.2, 25.4, 1],
    ['van', '#d7d3c8', 25.4, 25.2, 1],
    ['sedan', '#4a4f55', 41.5, 13.5, 0],
    ['suv', '#2d3a2c', 41.5, 20, 0],
  ];
  for (const [k, c, a, b, nose] of pk) {
    const [x, z] = IP(a, b),
      y = tri(x, z),
      h = nose ? Math.atan2(IMP.N[0], IMP.N[1]) : Math.atan2(IMP.A[0], IMP.A[1]),
      m = carMesh(k, c);
    m.position.set(x, y, z);
    m.rotation.y = h;
    world.add(m);
    addOBB(x, z, h, KINDS[k].w / 2, KINDS[k].l / 2, y - 1, y + 2.2);
  }
  // where Jeremy's armored sedan sits, nose toward the gate
  IMP.car = IP(30, 17);
  IMP.ch = Math.atan2(-IMP.A[0] * 0.45 - IMP.N[0], -IMP.A[1] * 0.45 - IMP.N[1]);
  DS.car = IMP.car;
}
// ---- a seized sports car anyone can steal. It sits by the cut in the back fence, nose toward the gate, and changes every 10 minutes
// (by the clock, so everyone finds the same one) as long as nobody's near. Take it and another is towed in 10 to 20 minutes later.
const IMP_SPORTS = [
  // kind, chance out of 100, colors
  ['sport', 35, ['#c8202c', '#f2c200', '#e8e6e0']],
  ['bnw', 25, ['#e8e6e0', '#b3202a', '#1b1d20']],
  ['kestrel', 23, ['#9aa0a6', '#f2c200', '#1f5fae']],
  ['hellbird', 12, ['#1b1d20', '#e2570f', '#5b2a86']],
  ['pamborini', 5, ['#e8e6e0', '#f2c200', '#c8202c']],
];
const IMP_SC = { o: null, w: -1, next: 0, told: 0, at: [36, 24.5] };
const impWin = () => Math.floor(Date.now() / 600e3);
function impSportPick(w) {
  const h = n => {
    let v = Math.imul(w ^ (n * 0x9e3779b1), 0x85ebca6b);
    v = Math.imul(v ^ (v >>> 13), 0xc2b2ae35);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  };
  let p = h(1) * 100;
  const S = IMP_SPORTS.find(e => (p -= e[1]) < 0) || IMP_SPORTS[0];
  return [S[0], S[2][Math.floor(h(2) * S[2].length)]];
}
function impSportDrop() {
  const o = IMP_SC.o;
  IMP_SC.o = null;
  if (!o || !cars.includes(o) || S.car === o) return;
  world.remove(o.m);
  cars.splice(cars.indexOf(o), 1);
}
// it's gone from the lot: the car itself stays with whoever took it
function impSportGone(remote) {
  if (IMP_SC.taken) return;
  IMP_SC.taken = 1;
  IMP_SC.next = impWin() + 2;
  if (remote) impSportDrop();
  else if (crewOn()) crewEv('bkim', 't');
}
function impSportTick(d0) {
  const C = IMP_SC,
    w = impWin(),
    [x, z] = IP(...C.at);
  if (C.o && !C.taken && (!cars.includes(C.o) || C.o.wreck || Math.hypot(C.o.x - x, C.o.z - z) > 3)) impSportGone();
  // swap or restock only while you're well away, and never pull a stolen one out from near you
  if (C.taken ? d0 > 240 && w >= C.next : !C.o || (d0 > 240 && w != C.w)) {
    if (C.o && C.taken && (S.car === C.o || Math.hypot(C.o.x - S.x, C.o.z - S.z) < 150)) return;
    impSportDrop();
    const [k, c] = impSportPick(w);
    C.o = addCar(k, c, x, z, Math.atan2(-IMP.N[0], -IMP.N[1]), 0);
    C.o.imp = 1;
    C.w = w;
    C.taken = 0;
    C.told = 0;
  }
  if (!C.taken && !C.told && d0 < 55 && S.mode != 'in' && !S.wanted) {
    C.told = 1;
    toast(`There’s a ${KINDS[C.o.k].n} locked up in the impound. It’s yours to drive if you can get it out.`, 4200);
  }
}
function impTreeOK(x, z) {
  return !impClear(x, z, 3);
}
// ---- the officer: walks a loop of the lot, looks around at each corner, sees in a cone, carries a pistol
function impSpawnGuard() {
  const [x, z] = IP(...IMP_WP[0]);
  const g = addFoe(x, z, { x, z }, { gang: { n: 'Coal Grove Police' }, yelled: 1 }, true, false, null);
  {
    const q = new G(),
      ff = tf(0, 0, 0, 0);
    q.box(ff, 0, -0.72, 0.18, 0.06, 0.12, 0.24, '#1a1a1a');
    q.box(ff, 0, -0.8, 0.12, 0.05, 0.12, 0.06, '#2a2a2a');
    g.m.arm.add(q.mesh(mat, 0));
    g.gun = 1;
  }
  g.st = 'patrol';
  g.imp = 1;
  g.hp = g.max = 110;
  g.noCar = 1;
  g.aim = 0;
  IMP.g = g;
  IMP.al = 0;
  IMP.sus = 0;
  IMP.wi = 1;
  IMP.wait = 0;
  foeBar(g);
  g.m.bang.visible = false;
  return g;
}
function impBarUI() {
  let b = $('impbar');
  const on = IMP.g && FOES.includes(IMP.g) && IMP.g.st != 'ko' && !IMP.al && IMP.sus > 0.02;
  if (!on) {
    if (b) b.style.display = 'none';
    return;
  }
  if (!b) {
    b = document.createElement('div');
    b.id = 'impbar';
    b.style.cssText =
      'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:6;background:rgba(20,32,26,.88);color:#fff;font:800 14px Overpass,Arial,sans-serif;padding:7px 14px;border-radius:10px;pointer-events:none;text-align:center;min-width:200px';
    document.body.append(b);
  }
  b.style.display = 'block';
  b.innerHTML = `The officer is noticing you<div style="height:7px;border-radius:4px;background:#444;margin-top:5px;overflow:hidden"><div style="height:100%;width:${Math.min(100, IMP.sus * 100)}%;background:#ff6a5a"></div></div>`;
}
function impAlert(msg, remote) {
  const g = IMP.g;
  if (IMP.al) return;
  IMP.al = 1;
  IMP.sus = 1;
  IMP.calmT = 0;
  if (g && FOES.includes(g) && g.st != 'ko') g.m.bang.visible = true;
  impBarUI();
  const near = Math.hypot(S.x - IMP.c[0], S.z - IMP.c[1]) < 45;
  if (near) {
    if (msg) toast(msg, 3200);
    snd(700, 0.25, 'sawtooth', 0.06);
    S.hw = 1;
    S.hwMark = 1;
    setWanted(Math.max(2, S.wanted), 'The impound officer radioed it in.');
  }
  if (!remote && crewOn()) crewEv('bkim', 'a');
}
function impKO(remote) {
  const g = IMP.g;
  if (g && FOES.includes(g) && g.st != 'ko') {
    g.koRemote = remote ? 1 : 0;
    foeKO(g);
  }
  IMP.sus = 0;
  impBarUI();
  if (!remote && crewOn()) crewEv('bkim', 'k');
}
// punching the officer: from behind while he doesn't know you're there drops him; from anywhere else it starts a fight
function impPunch(f, PX, PZ) {
  if (IMP.al) return false;
  const dx = PX - f.x,
    dz = PZ - f.z,
    d = Math.hypot(dx, dz) || 1;
  if ((dx * Math.sin(f.h) + dz * Math.cos(f.h)) / d < -0.15) {
    f.hp = 0;
    impKO();
    snd(90, 0.3, 'sine', 0.25);
    toast('You take the officer down from behind. He’s out cold.', 2800);
    return true;
  }
  impAlert('“Hey! Get on the ground!”');
  return false;
}
function impGateSet(v, remote) {
  if (IMP.gate == v || IMP.gate == 2) return;
  IMP.gate = v;
  const g = IMP.gm;
  if (g) {
    if (v == 1) {
      const w = IMP.ga[1] - IMP.ga[0],
        t0 = performance.now(),
        [x0, z0] = IMP.gp;
      const sl = now => {
        const k = Math.min(1, (now - t0) / 1400);
        g.position.x = x0 - IMP.A[0] * w * k * 0.95;
        g.position.z = z0 - IMP.A[1] * w * k * 0.95;
        if (k < 1) requestAnimationFrame(sl);
      };
      requestAnimationFrame(sl);
    }
    if (v == 2) {
      g.rotation.order = 'YXZ';
      g.rotation.x = -1.45;
      const [x, z] = IP((IMP.ga[0] + IMP.ga[1]) / 2, IMP.b0 - 1.2);
      g.position.set(x, tri(x, z) + 0.15, z);
    }
  }
  if (!remote && crewOn()) crewEv('bkim', v == 1 ? 'o' : 's');
}
function impGateReset() {
  IMP.gate = 0;
  const g = IMP.gm;
  if (g && IMP.gp) {
    g.rotation.set(0, IMP.r, 0);
    g.position.set(IMP.gp[0], tri(IMP.gp[0], IMP.gp[1]), IMP.gp[1]);
  }
}
function impOffer() {
  if (!IMP.gm || IMP.gate || S.mode != 'walk') return null;
  const [a, b] = impAB(S.x, S.z);
  if (a > IMP.ga[0] - 1 && a < IMP.ga[1] + 1 && Math.abs(b - IMP.b0) < 2.2)
    return [
      'Open the impound gate',
      () => {
        impGateSet(1);
        snd(220, 0.5, 'sawtooth', 0.05);
        const g = IMP.g;
        if (g && FOES.includes(g) && g.st != 'ko')
          impAlert('The gate rattles open and the officer turns round: “Hey! Get away from there!”');
        else toast('The gate rolls open.', 1800);
      },
    ];
  return null;
}
// solid gate: walkers stop at it, a car pushes up against it or, going fast enough, flattens it
function impGateBlock() {
  if (!IMP.gm || IMP.gate) return;
  const hit = (x, z, r) => {
    const [a, b] = impAB(x, z);
    return a > IMP.ga[0] - r && a < IMP.ga[1] + r && Math.abs(b - IMP.b0) < r;
  };
  if (S.mode == 'walk' && hit(S.x, S.z, 0.45)) {
    const [a, b] = impAB(S.x, S.z),
      nb = b < IMP.b0 ? IMP.b0 - 0.46 : IMP.b0 + 0.46,
      [x, z] = IP(a, nb);
    S.x = x;
    S.z = z;
  }
  if (S.mode == 'drive' && S.car && !isBoat(S.car)) {
    const o = S.car,
      K = KINDS[o.k];
    if (hit(o.x, o.z, K.l * 0.5)) {
      if (Math.abs(o.v) > 4) {
        impGateSet(2);
        snd(120, 0.4, 'square', 0.12);
        snd(300, 0.2, 'sawtooth', 0.08);
        S.shake = Math.min(0.35, (S.shake || 0) + 0.25);
        o.v *= 0.7;
        const g = IMP.g;
        if (g && FOES.includes(g) && g.st != 'ko' && (Math.hypot(g.x - o.x, g.z - o.z) < 24 || impSees(g, o.x, o.z)))
          impAlert('You smash through the impound gate. The officer’s on his radio!');
        else toast('You smash through the impound gate.', 2000);
      } else {
        const [a, b] = impAB(o.x, o.z),
          nb = b < IMP.b0 ? IMP.b0 - K.l * 0.5 - 0.05 : IMP.b0 + K.l * 0.5 + 0.05,
          [x, z] = IP(a, nb);
        o.x = x;
        o.z = z;
        o.v = 0;
        place(o);
      }
    }
  }
}
function impSees(g, x, z) {
  const dx = x - g.x,
    dz = z - g.z,
    d = Math.hypot(dx, dz) || 0.01;
  if (d > 16) return false;
  if ((dx * Math.sin(g.h) + dz * Math.cos(g.h)) / d < 0.55) return false;
  try {
    return losClear(g.x, g.z, x, z, g.y);
  } catch (e) {
    return true;
  }
}
function impShotFx(g, tx, ty, tz, hit) {
  const a = new T.Vector3(g.x + Math.sin(g.h) * 0.4, g.y + 1.35, g.z + Math.cos(g.h) * 0.4),
    b = new T.Vector3(
      tx + (hit ? 0 : (Math.random() - 0.5) * 1.4),
      ty + 1.2 + (hit ? 0 : Math.random() * 0.6),
      tz + (hit ? 0 : (Math.random() - 0.5) * 1.4),
    );
  const ln = new T.Line(new T.BufferGeometry().setFromPoints([a, b]), new T.LineBasicMaterial({ color: 0xffe27a }));
  world.add(ln);
  setTimeout(() => {
    world.remove(ln);
    ln.geometry.dispose();
  }, 70);
  snd(170, 0.09, 'square', 0.14);
  snd(1100, 0.03, 'sawtooth', 0.06);
}
// ---- crew: one game runs the officer (the crew member near the impound with the lowest id); everyone else mirrors him and sends their hits there
function impNearPeers() {
  const out = [];
  try {
    if (crewOn())
      for (const p of crewPeers()) {
        const g = p.presence && p.presence.g;
        if (!g || g.m == 'i' || !isFinite(g.x)) continue;
        if (Math.hypot(g.x - IMP.c[0], g.z - IMP.c[1]) < 240) out.push(p);
      }
  } catch (e) {}
  return out;
}
function impHostSid() {
  const s = impNearPeers().map(p => p.presence.sid);
  if (Math.hypot(S.x - IMP.c[0], S.z - IMP.c[1]) < 240 && S.mode != 'in') s.push(MP.sid);
  s.sort();
  return s[0] || null;
}
const impIsHost = () => !crewOn() || impHostSid() === MP.sid;
// everyone the officer might see or shoot at: you, and crewmates near the lot
function impTargets() {
  const T = [];
  const me = S.mode == 'drive' && S.car ? S.car : S.mode == 'walk' ? S : null;
  if (me)
    T.push({
      x: me.x,
      z: me.z,
      y: me.y || ground(me.x, me.z),
      sid: MP.sid || 'me',
      mv: S.mode == 'drive' && Math.abs(S.car.v) > 1,
      car: S.mode == 'drive',
    });
  try {
    if (crewOn())
      for (const p of crewPeers()) {
        const g = p.presence && p.presence.g,
          o = p.obj;
        if (!g || !o || g.m == 'i' || g.m == 'r') continue;
        if (Math.hypot(o.x - IMP.c[0], o.z - IMP.c[1]) > 80) continue;
        T.push({
          x: o.x,
          z: o.z,
          y: o.y || ground(o.x, o.z),
          sid: p.presence.sid,
          mv: g.m == 'd' && Math.hypot(g.vx || 0, g.vz || 0) > 1,
          car: g.m == 'd',
        });
      }
  } catch (e) {}
  return T;
}
function impSend(o) {
  const g = IMP.g;
  if (!g || !impIsHost() || !crewPeers().length) return;
  const ko = !FOES.includes(g) || g.st == 'ko';
  o.imp = [
    +g.x.toFixed(2),
    +g.z.toFixed(2),
    +g.h.toFixed(2),
    ko ? 2 : IMP.al ? 1 : 0,
    Math.max(0, Math.round(g.hp)),
    g.aim > 0 ? 1 : 0,
    IMP.shot | 0,
    IMP.shotT || '',
    IMP.shotHit | 0,
    +IMP.sus.toFixed(2),
  ];
}
function impMirror(dt) {
  const g = IMP.g;
  let sn = null;
  try {
    const sid = impHostSid(),
      p = sid && sid !== MP.sid ? peerBySid(sid) : null;
    sn = p && p.presence && p.presence.imp;
  } catch (e) {}
  if (g.st != 'ko' && g.st != 'patrol') g.st = 'patrol';
  if (!Array.isArray(sn)) {
    foePlace(g);
    impBarUI();
    return;
  }
  if (sn[3] == 2) {
    if (g.st != 'ko') {
      g.koRemote = 1;
      foeKO(g);
    }
    IMP.sus = 0;
    impBarUI();
    return;
  }
  if (g.st == 'ko') return;
  const far = Math.hypot(sn[0] - g.x, sn[1] - g.z) > 4,
    k = far ? 1 : Math.min(1, dt * 10);
  g.x = lerp(g.x, sn[0], k);
  g.z = lerp(g.z, sn[1], k);
  g.y = ground(g.x, g.z);
  g.h += Math.atan2(Math.sin(sn[2] - g.h), Math.cos(sn[2] - g.h)) * Math.min(1, dt * 10);
  if (sn[3] == 1 && !IMP.al) impAlert(null, 1);
  if (sn[3] == 0 && IMP.al) {
    IMP.al = 0;
  }
  IMP.sus = IMP.al ? 1 : sn[9] || 0;
  g.hp = sn[4];
  try {
    foeBar(g);
  } catch (e) {}
  g.m.bang.visible = !!IMP.al;
  g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, sn[5] ? 1.5 : IMP.al ? 0.3 : 0.2, Math.min(1, dt * 10));
  if ((sn[6] | 0) !== (IMP.lShot | 0)) {
    const first = IMP.lShot == null;
    IMP.lShot = sn[6] | 0;
    if (!first) {
      const t =
        sn[7] === MP.sid
          ? { x: (S.car && S.mode == 'drive' ? S.car : S).x, z: (S.car && S.mode == 'drive' ? S.car : S).z }
          : (() => {
              const pp = peerBySid(sn[7]),
                o = pp && pp.obj;
              return o ? { x: o.x, z: o.z } : { x: g.x + Math.sin(g.h) * 8, z: g.z + Math.cos(g.h) * 8 };
            })();
      impShotFx(g, t.x, ground(t.x, t.z), t.z, !!sn[8]);
      if (sn[7] === MP.sid && sn[8]) {
        if (S.mode == 'walk') playerHurt(9);
        else if (S.car && S.car.k != 'aegis') playerHurt(4);
      }
    }
  }
  foePlace(g);
  impBarUI();
}
// a crewmate hit the mirrored officer: the game running him applies it
function impFoeHit(f, dmg) {
  if (!f || !f.imp || impIsHost()) return;
  if (crewOn()) crewEv('bkim', 'h|' + Math.round(dmg));
}
function impHostHit(dmg) {
  const g = IMP.g;
  if (!g || !FOES.includes(g) || g.st == 'ko') return;
  g.hp -= dmg;
  try {
    foeBar(g);
  } catch (e) {}
  if (!IMP.al) impAlert('“Hey! You’re under arrest!”');
  if (g.hp <= 0) impKO();
}
function impTick(dt) {
  if (!IMP.c || S.mode == 'title') return;
  const d0 = Math.hypot(S.x - IMP.c[0], S.z - IMP.c[1]);
  impGateBlock();
  impSportTick(d0);
  if (!IMP.g && d0 < 170 && S.mode != 'in') impSpawnGuard();
  if (IMP.g && d0 > 240) {
    if (FOES.includes(IMP.g)) foeRemove(IMP.g);
    IMP.g = null;
    IMP.al = 0;
    IMP.sus = 0;
    IMP.lShot = null;
    impGateReset();
    impBarUI();
    return;
  }
  const g = IMP.g;
  if (!g || !FOES.includes(g)) {
    IMP.g = null;
    return;
  }
  // run him over and he's done (on anyone's game)
  if (
    g.st != 'ko' &&
    S.mode == 'drive' &&
    S.car &&
    Math.abs(S.car.v) > 5 &&
    Math.hypot(S.car.x - g.x, S.car.z - g.z) < KINDS[S.car.k].l * 0.42 + 0.6
  ) {
    impKO();
    return;
  }
  if (!impIsHost()) {
    impMirror(dt);
    return;
  }
  if (g.st == 'ko') {
    impBarUI();
    return;
  }
  if (g.st != 'patrol') {
    g.st = 'patrol';
    if (!IMP.al) impAlert('“Hey! You’re under arrest!”');
  }
  const TG = impTargets();
  if (!IMP.al) {
    if (IMP.wait > 0) {
      IMP.wait -= dt;
      g.h += Math.sin(performance.now() / 650) * dt * 1.4;
      g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, 0.2, Math.min(1, dt * 6));
    } else {
      const [ta, tb] = IMP_WP[IMP.wi],
        [tx, tz] = IP(ta, tb),
        ex = tx - g.x,
        ez = tz - g.z,
        e = Math.hypot(ex, ez);
      if (e < 0.4) {
        IMP.wi = (IMP.wi + 1) % IMP_WP.length;
        IMP.wait = 2.4;
      } else {
        const s = Math.min(e, 1.45 * dt);
        g.x += (ex / e) * s;
        g.z += (ez / e) * s;
        const want = Math.atan2(ex, ez);
        g.h += Math.atan2(Math.sin(want - g.h), Math.cos(want - g.h)) * Math.min(1, dt * 5);
      }
    }
    g.y = ground(g.x, g.z);
    // what he notices: anyone inside the fence (or right at it) in front of him
    let rate = 0;
    for (const t of TG) {
      const d = Math.hypot(t.x - g.x, t.z - g.z) || 0.01;
      if (!((impIn(t.x, t.z, -1.5) || d < 6) && impSees(g, t.x, t.z))) continue;
      if (t.mv && impIn(t.x, t.z, -1)) {
        impAlert('The officer sees the car moving: “Stop right there!”');
        break;
      }
      rate = Math.max(rate, d < 5 ? 1.6 : Math.max(0.35, 1.15 - d * 0.05));
    }
    if (!IMP.al) {
      IMP.sus = rate > 0 ? Math.min(1, IMP.sus + dt * rate) : Math.max(0, IMP.sus - dt * 0.3);
      if (IMP.sus >= 1) impAlert('The officer spots you: “Hey! Hands where I can see ’em!”');
    }
  } else {
    // alert: goes after whoever's nearest, shoots when he has a line, closes in on foot but stays near his lot
    let tg = null,
      d = 1e9;
    for (const t of TG) {
      const dd = Math.hypot(t.x - g.x, t.z - g.z);
      if (dd < d) {
        d = dd;
        tg = t;
      }
    }
    d = Math.max(d, 0.01);
    const px = tg ? tg.x : g.x + Math.sin(g.h),
      pz = tg ? tg.z : g.z + Math.cos(g.h),
      dx = px - g.x,
      dz = pz - g.z;
    const want = Math.atan2(dx, dz);
    if (tg) g.h += Math.atan2(Math.sin(want - g.h), Math.cos(want - g.h)) * Math.min(1, dt * 8);
    g.m.bang.visible = true;
    const see =
      tg &&
      d < 24 &&
      (() => {
        try {
          return losClear(g.x, g.z, px, pz, g.y);
        } catch (e) {
          return true;
        }
      })();
    if (see) {
      g.aim += dt;
      g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, 1.5, Math.min(1, dt * 10));
      IMP.calmT = 0;
      if (g.aim >= 1.4) {
        g.aim = 0;
        const hit = Math.random() < clamp(0.75 - d * 0.03, 0.25, 0.7);
        impShotFx(g, px, tg.y, pz, hit);
        IMP.shot = (IMP.shot | 0) + 1;
        IMP.shotT = tg.sid;
        IMP.shotHit = hit ? 1 : 0;
        if (hit && tg.sid === (MP.sid || 'me')) {
          if (S.mode == 'walk') playerHurt(9);
          else if (S.car && S.car.k != 'aegis') playerHurt(4);
        }
      }
    } else {
      g.aim = 0;
      g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, 0.3, Math.min(1, dt * 8));
      IMP.calmT += dt;
      if (tg && d > 3 && Math.hypot(g.x - IMP.c[0], g.z - IMP.c[1]) < 40) {
        const s = Math.min(d - 2, 2.9 * dt);
        g.x += (dx / d) * s;
        g.z += (dz / d) * s;
        [g.x, g.z] = hit(g.x, g.z, 0.35, g.y);
        g.y = ground(g.x, g.z);
      }
      if (IMP.calmT > 30 && d > 60) {
        IMP.al = 0;
        IMP.sus = 0;
        g.m.bang.visible = false;
        if (crewOn()) crewEv('bkim', 'c');
      }
    }
  }
  foePlace(g);
  impBarUI();
}
