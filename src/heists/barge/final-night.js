// The barge job: starting it, the alarm and the Coast Guard

// ---- the barge job's final night: Quiet, Loud or Inside man
var BF = {
  ins: '',
  key: 0,
  helm: '',
  thr: 0,
  crane: 0,
  blown: 0,
  on: 0,
  ap: 'quiet',
  idx: 12,
  ty: 'gold',
  open: 0,
  det: 0,
  tow: '',
  towing: null,
  al: 0,
  jamT: 0,
  jamCD: 0,
  chkT: 0,
  chkDue: 0,
  fightT: 0,
  camT: 0,
  cg: [],
  aboard: 0,
  cut: {},
  boat: null,
  t0: 0,
  s0: 0,
};
const BF_TY = { gold: ['gold bars', 1], cash: ['stacks of cash', 0.9], guns: ['crates of guns', 0.81] };
const BF_JUNK = [
  'Washing machines. Wrong box.',
  'Car parts, packed in grease. Wrong box.',
  'Rolls of carpet. Wrong box.',
  'Cases of motor oil. Wrong box.',
  'Flat-pack furniture. Wrong box.',
  'Bags of fertilizer. Wrong box.',
  'Lawn mowers. Wrong box.',
  'Paper towels, a whole box of them. Wrong box.',
];
// ---- the fence: an old coal dock on the bank downriver
const FENCE = { x: 0, z: 1000, on: 0 };
function bfBuild() {
  try {
    const z = FENCE.z;
    let x = bargeAt(bargeNearS(-409, z))[0];
    while (tri(x, z) < 0.2 && x < 200) x += 1;
    const hd = bargeHead(bargeNearS(x, z)),
      c = Math.cos(hd),
      s = Math.sin(hd),
      y = 1.3;
    // the wharf runs along the bank, half over the water
    const cx = x - c * 3,
      cz = z + s * 3,
      f = tf(cx, 0, cz, hd),
      q = new G();
    q.box(f, 0, -3, 0, 9, y + 3, 34, '#8f8b83');
    q.box(f, 0, y - 0.05, 0, 9.2, 0.1, 34.2, '#a3a097');
    for (const k of [-15, -7.5, 0, 7.5, 15]) q.box(f, -4.2, y, k, 0.5, 0.5, 0.5, '#2a2c2f');
    (window.WALKS = window.WALKS || []).push((X, Z) => {
      const dx = X - cx,
        dz = Z - cz,
        lx = dx * c - dz * s,
        lz = dx * s + dz * c;
      return Math.abs(lx) < 4.6 && Math.abs(lz) < 17.1 ? y + 0.05 : -1e9;
    });
    addOBB(cx, cz, hd, 4.6, 17.1, -4, y - 0.4);
    FENCE.fr = f;
    FENCE.y = y;
    {
      const d = tf(cx, 0, cz, hd),
        q2 = new G();
      q2.box(d, 2.6, y, -12, 1.9, 1.3, 1.2, '#2f5b3a');
      q2.box(d, 2.6, y + 1.3, -12, 2, 0.08, 1.3, '#26472f');
      world.add(q2.mesh(mat));
      const dp = f(2.6, 0, -12);
      FENCE.dump = [dp[0], dp[2]];
      const da = f(2.6, 0, -13.4);
      FENCE.dumpA = [da[0], da[2]];
      addOBB(dp[0], dp[2], hd, 1, 0.65, y - 1, y + 1.5);
    }
    // the fence's truck and the fence himself
    // a flatbed rig parked along the wharf, and the fence's crane
    {
      const bp = f(10, 0, 0),
        by = ground(bp[0], bp[2]);
      FENCE.bed = [bp[0], by + 1, bp[2]];
      FENCE.bedB = () => {
        const fb = tf(bp[0], by, bp[2], hd),
          r = new G();
        r.box(fb, 0, 0.55, -1, 2.5, 0.45, 13.4, '#3b3f45');
        for (const z of [-6, -3.5, 4.5, 6.5])
          for (const sx of [-1, 1]) r.box(fb, sx * 1.1, 0, z, 0.35, 0.9, 0.9, '#1b1b1b');
        r.box(fb, 0, 0.55, 8.2, 2.5, 2.6, 2.6, '#e8e4da');
        r.box(fb, 0, 2.1, 9.2, 2.3, 0.7, 0.05, '#27343c');
        world.add(r.mesh(mat));
        addOBB(bp[0], bp[2], hd, 1.3, 8.5, by - 1, by + 3);
      };
      const cr = new G(),
        cp0 = f(2.6, 0, 11);
      for (const [dx, dz] of [
        [-0.6, -0.6],
        [0.6, -0.6],
        [-0.6, 0.6],
        [0.6, 0.6],
      ])
        cr.box(f, 2.6 + dx, y, 11 + dz, 0.22, 15, 0.22, '#d9a21b');
      for (let h = y + 1; h < y + 15; h += 1.5) cr.box(f, 2.6, h, 11, 1.4, 0.12, 1.4, '#d9a21b');
      cr.box(f, 2.6, y, 11, 2.6, 0.3, 2.6, '#5a5f63');
      cr.box(f, -6, y + 15, 11, 20, 0.9, 1, '#d9a21b');
      cr.box(f, 6.5, y + 14.2, 11, 3, 2, 2, '#5a5f63');
      cr.box(f, 2.6, y + 1, 9.3, 1.4, 1.9, 1.4, '#e9e6df');
      cr.box(f, 2.6, y + 1.8, 8.58, 1.1, 0.7, 0.05, '#27343c');
      world.add(cr.mesh(mat));
      addOBB(cp0[0], cp0[2], hd, 1, 1, y - 1, y + 16);
      const cb = f(2.6, 0, 8.2);
      FENCE.crane = [cb[0], cb[2]];
    }
    const p = person('#2b2b2b', '#1d1a18'),
      px = x + c * 5,
      pz = z - s * 5 + 2;
    p.position.set(px, ground(px, pz), pz);
    p.rotation.y = hd - PI / 2;
    const lb = label('The fence', '#14201a');
    lb.scale.multiplyScalar(0.42);
    lb.position.y = 2.2;
    p.add(lb);
    world.add(p);
    world.add(q.mesh(mat));
    const sp = f(-4.65, y + 1.4, 0);
    sign(world, ['LAWRENCE CO. COAL DOCK'], sp[0], sp[1], sp[2], hd - PI / 2, 4, 0.6, { bg: '#3a3f44', fg: '#f2efe6' });
    // where a towed barge has to end up: alongside the wharf
    FENCE.x = cx;
    FENCE.z = cz;
    FENCE.tx = x - c * 22;
    FENCE.tz = z + s * 22;
    FENCE.hd = hd;
    FENCE.on = 1;
  } catch (e) {
    console.warn('fence', e);
  }
}
// ---- Inside man: the coal dock's guards, and a fire to pull the deckhands to the rail
function bfDockGuards(on) {
  for (const g of BF.dock || []) if (FOES.includes(g)) foeRemove(g);
  BF.dock = [];
  if (!on || !FENCE.fr) return;
  const grp = {
    gang: { n: 'Coal dock security', shirt: '#3a3f44', hat: '#1d1a18' },
    say: 'Dock guard: “Dock’s closed tonight. Move along.”',
  };
  [
    [0, -6],
    [-2.5, 5],
    [7.5, -3],
  ].forEach(([a, b], i) => {
    const p = FENCE.fr(a, 0, b),
      f = addFoe(p[0], p[2], { x: p[0], z: p[2] }, grp, true);
    f.y = i < 2 ? FENCE.y + 0.05 : ground(p[0], p[2]);
    f.loot = 0;
    f.hp = f.max = 85;
    givePipe(f);
    foeBar(f);
    f.dgi = i;
    BF.dock.push(f);
  });
}
function bfDockUp() {
  return (BF.dock || []).some(f => FOES.includes(f) && f.st != 'ko');
}
function bfLoudKeyCheck() {
  if (!BF.on || BF.ap != 'loud' || BF.key) return;
  if (!BG.foes.some(f => f.bkey && FOES.includes(f))) {
    BF.key = 1;
    crewEv('bfk', 1);
    toast('The pilothouse key is hanging by the door. Take the wheel.', 3600);
  }
}
function bfDockTick(dt) {
  try {
    bfLoudKeyCheck();
  } catch (e) {}
  if (!BF.dock) return;
  if (bfSlave()) bfDockSlave(dt);
  else if (bfSyncOn()) bfDockLead(dt);
  for (const g of BF.dock)
    if (g.st == 'ko' && !g.koSent) {
      g.koSent = 1;
      if (!g.koRemote && crewOn()) crewEv('bdk', g.dgi);
    }
  if (!BF.al && !bfSlave()) {
    const fight = BF.dock.some(
      f => FOES.includes(f) && ['chase', 'wind', 'recover', 'stun'].includes(f.st == 'patrol' ? f.nst : f.st),
    );
    BF.dockT = fight ? BF.dockT + dt : Math.max(0, BF.dockT - dt * 2);
    if (BF.dockT > 8) bfAlarm('A dock guard got on his radio.');
  }
  if (BF.fireT > 0) {
    BF.fireT -= dt;
    bfFireFx(BF.fireT > 0 ? 1 : 0, dt);
  }
}
function bfFire() {
  if (Math.hypot(BG.A.x - FENCE.dumpA[0], BG.A.z - FENCE.dumpA[1]) > 170) {
    toast('Not yet. Wait until the Ella Mae is close enough to see the fire.', 2800);
    return;
  }
  BF.fireUsed = 1;
  crewEv('bfz', 1);
  bfDistract();
  snd(180, 0.5, 'sawtooth', 0.05);
  toast(
    'Whoomph. The dumpster goes up. The deckhands are crowding the rail to watch: your inside man has about 45 seconds.',
    4200,
  );
}
function bfDistract() {
  BF.fireT = 45;
  const now = performance.now();
  for (const f of BG.foes)
    if (FOES.includes(f) && f.st == 'patrol') f.dis = { fx: FENCE.dump[0], fz: FENCE.dump[1], until: now + 45000 };
}
function bfFireFx(on, dt) {
  if (!on) {
    if (BF.fireM) {
      world.remove(BF.fireM);
      BF.fireM = null;
    }
    return;
  }
  if (!BF.fireM) {
    const g = new T.Group();
    for (let i = 0; i < 7; i++) {
      const m = new T.Mesh(
        new T.BoxGeometry(0.5, 0.5, 0.5),
        new T.MeshBasicMaterial({ color: i % 2 ? '#ff8a1c' : '#ffd23a', transparent: true, opacity: 0.85 }),
      );
      m.position.set((Math.random() - 0.5) * 1.4, 0, (Math.random() - 0.5) * 0.8);
      g.add(m);
    }
    g.position.set(FENCE.dump[0], FENCE.y + 1.4, FENCE.dump[1]);
    world.add(g);
    BF.fireM = g;
  }
  const t = performance.now() / 1000;
  BF.fireM.children.forEach((m, i) => {
    const k = 0.6 + 0.5 * Math.abs(Math.sin(t * 6 + i * 1.7));
    m.scale.set(k, k * (1.2 + (i % 3) * 0.5), k);
    m.position.y = 0.3 * k + Math.sin(t * 4 + i) * 0.1;
  });
}
// the flatbed under the crane: it shows up once the crew leaves one there (or the inside-man night starts)
function bfBedBuild() {
  if (FENCE.bedOn || !FENCE.bedB) return;
  FENCE.bedOn = 1;
  FENCE.bedB();
}
// ---- starting the night: the crew leader picks the approach at the planning board
function bfCanStart() {
  if (crewMember()) return 'Only your crew leader can start it.';
  const s = bhS();
  if (!bhReady(s)) return 'Finish every setup first.';
  if (BF.on) return 'The job is already on.';
  if (!night()) return 'The barge only runs at night. Come back after 10 PM.';
  if (!(crewOn() && crewPeers().length >= 1) && !BH.solo)
    return 'This one takes a crew. Get at least one more person in your crew first (Menu › Crew).';
  return '';
}
function bfStart(ap, ins) {
  const w = bfCanStart();
  if (w) {
    toast(w, 3200);
    return;
  }
  if (ap == 'inside' && ins == null) {
    const ps = crewOn() ? crewPeers() : [];
    $('menub').innerHTML =
      `<h2>Inside man</h2><p>Who rides the barge as the new deckhand? They start aboard with bolt cutters and the deck crew never looks twice at them, but nobody knows which box it is: they have to cut locks on the front barge until they find it. Everyone else meets the barge at the coal dock, where the Ella Mae stops for a crew change, and runs the fence’s crane.</p><div class="act"><button id="bim" class="p">Me</button>${ps.map((p, i) => `<button id="bip${i}">${clean(nameOf(p))}</button>`).join('')}<button id="bix">Back</button></div>`;
    $('bim').onclick = () => bfStart('inside', MP.sid);
    ps.forEach((p, i) => ($('bip' + i).onclick = () => bfStart('inside', p.presence.sid)));
    $('bix').onclick = () => heistUI();
    dlg('menu', true);
    return;
  }
  const t0 = Date.now(),
    s0 =
      ap == 'inside'
        ? Math.max(0, bfDockPath().sd - 820)
        : Math.max(0, bargeNearS(BDOCK.P(20, 0)[0], BDOCK.P(20, 0)[1]) - 1100),
    idx = 12 + ((Math.random() * 12) | 0),
    ty = ['gold', 'cash', 'guns'][(Math.random() * 3) | 0],
    key = (Math.random() * 6) | 0;
  bfBegin({ ap, idx, ty, t0, s0, ins: ins || '', key });
  crewEv('bfs', [ap, idx, ty, t0, s0, ins || '', key].join('|'));
  dlg('menu', false);
  toast(
    ap == 'loud'
      ? 'The Ella Mae is coming down the river. Storm it: blast the locks on the front barge to find the box, take the pilothouse key off a deckhand, and steer the whole thing to the fence. The go-fast boat is at the Boat Docks; your armored SUV is waiting at the coal dock for the getaway.'
      : ap == 'inside'
        ? 'The Ella Mae is coming down the river. It stops at the old coal dock for a crew change: that’s when the fence’s crane takes the box.'
        : 'The Ella Mae is coming down the river. The go-fast boat is at the Boat Docks. Jeremy says the box you want is on the front barge.',
    6500,
  );
}
function bfBegin(o) {
  try {
    bfRadBar([]);
  } catch (e) {}
  Object.assign(BF, {
    towDone: 0,
    snap: null,
    dsnap: null,
    cgs: null,
    heat: 0,
    arr: 0,
    pend: 0,
    towed: 0,
    on: 1,
    ap: o.ap,
    idx: o.idx,
    ty: o.ty,
    t0: o.t0,
    s0: o.s0,
    ins: o.ins || '',
    key: 0,
    helm: '',
    thr: 0,
    crane: 0,
    blown: 0,
    open: 0,
    det: 0,
    tow: '',
    towing: null,
    al: 0,
    jamT: 0,
    jamCD: 0,
    chkT: 0,
    chkDue: 0,
    fightT: 0,
    camT: 0,
    cut: {},
    aboard: 0,
    remT: null,
    remA: null,
  });
  const ins = o.ap == 'inside',
    dp = ins ? bfDockPath() : null;
  bargeStart(o.s0, { t0: o.t0, crew: o.ap == 'loud' ? 6 : 5, path: dp, hold: ins ? { s: dp.sd, dur: 200 } : null });
  if (o.ap == 'loud') {
    const f = BG.foes[(o.key | 0) % BG.foes.length];
    if (f) {
      f.bkey = 1;
      f.hp = f.max = 110;
    }
  }
  {
    const s = bhS();
    if (s && s.mask) {
      bhGiveMask();
      try {
        BF.prevFace = FIT.wear.face || '';
        FIT.wear.face = 'hmask';
        MP.lastSent = '';
      } catch (e) {}
    }
    if (o.ap == 'loud' && s && (s.mask || s.armor)) {
      S.armor = ARMOR.amount;
      S.faN = (S.faN | 0) + 1;
      try {
        gearSave();
      } catch (e) {}
      toast('You strap on one of Dan’s plate carriers. Full armor.', 3000);
    }
    if (o.ap == 'loud' && s && s.getaway) {
      const gp = bhGtwSpot();
      if (gp && !(BF.gtw && cars.includes(BF.gtw))) {
        BF.gtw = addCar('gsuv', '#2b2f33', gp[0], gp[1], gp[2], false);
      }
    }
    BF.bombs = o.ap == 'loud' ? 999 : 0;
    if (ins) bfBedBuild();
  }
  BF.fireUsed = 0;
  BF.fireT = 0;
  BF.dockT = 0;
  bfDockGuards(ins);
  if (ins && BF.ins === MP.sid) {
    if (S.car) exitCar();
    if (S.mode == 'in' || S.place) {
      try {
        leave();
      } catch (e) {}
      try {
        for (const f of FOES.filter(f => f.room)) foeRemove(f);
        room.visible = false;
        room.clear();
        world.visible = sky.visible = sun.visible = hemi.visible = true;
      } catch (e) {}
    }
    const [x, z] = bgWorld(3.9, -34);
    S.mode = 'walk';
    S.place = null;
    S.x = x;
    S.z = z;
    S.y = BGD;
    toast(
      `You’re aboard as the new deckhand. The box is ${BG.ids[BF.idx].id} on the front barge. Cut its lock before the coal dock.`,
      6000,
    );
  }
  bfBoatSpawn();
}
// the inside-man run: the tow swings over to the coal dock for its crew change
function bfDockPath() {
  bargePath();
  const [mp] = BG.pMain || [BG.path];
  const sf = bargeNearS(FENCE.tx, FENCE.tz) - 60,
    hd = FENCE.hd,
    c = Math.cos(hd),
    s = Math.sin(hd),
    px = FENCE.x - c * 10.6 - Math.sin(hd) * 60,
    pz = FENCE.z + s * 10.6 - Math.cos(hd) * 60,
    [ax, az] = bargeAt(sf),
    ox = px - ax,
    oz = pz - az;
  let L = 0,
    bi = 0,
    bd = 1e9;
  const np = mp.map((p, i) => {
    if (i) L += Math.hypot(p[0] - mp[i - 1][0], p[1] - mp[i - 1][1]);
    const d = L - sf;
    if (Math.abs(d) < bd) {
      bd = Math.abs(d);
      bi = i;
    }
    const w = Math.abs(d) < 320 ? Math.pow(Math.cos((PI * d) / 640), 2) : 0;
    return [p[0] + ox * w, p[1] + oz * w];
  });
  let Ld = 0;
  for (let i = 1; i <= bi; i++) Ld += Math.hypot(np[i][0] - np[i - 1][0], np[i][1] - np[i - 1][1]);

  np.sd = Ld;
  return np;
}
function bfBoatSpawn() {
  if (BF.boat && cars.includes(BF.boat)) return;
  const [x, z] = BDOCK.P(23.9, 0),
    o = addCar('cig', '#c8202c', x, z, BDOCK.r + PI / 2, false);
  o.y = 0;
  o.fuel = 100;
  boatPose(o, 0);
  BF.boat = o;
}
function bfClean() {
  try {
    bfRadBar([]);
  } catch (e) {}
  try {
    if (BF.gtw && cars.includes(BF.gtw) && S.car !== BF.gtw) {
      world.remove(BF.gtw.m);
      cars.splice(cars.indexOf(BF.gtw), 1);
    }
    BF.gtw = null;
  } catch (e) {}
  try {
    for (const g of BF.dock || []) if (FOES.includes(g)) foeRemove(g);
    BF.dock = [];
    BF.fireT = 0;
    bfFireFx(0);
  } catch (e) {}
  if (BF.prevFace != null) {
    try {
      if (FIT.wear.face == 'hmask') {
        if (BF.prevFace) FIT.wear.face = BF.prevFace;
        else delete FIT.wear.face;
      }
      MP.lastSent = '';
    } catch (e) {}
    BF.prevFace = null;
  }
  if (BF.crane && BF.crane.cm) world.remove(BF.crane.cm);
  BF.crane = 0;
  bargeEnd(true);
  bgUsePath(null);
  if (S.mode == 'helm') {
    const [x, z] = bgWorld(0, -36.6);
    S.mode = 'walk';
    S.x = x;
    S.z = z;
  }
  BF.helm = '';
  BF.ins = '';
  for (const c of BF.cg) bfCgRemove(c);
  BF.cg = [];
  if (BF.boat && cars.includes(BF.boat) && S.car !== BF.boat) {
    world.remove(BF.boat.m);
    if (BF.boat.m.wake) world.remove(BF.boat.m.wake);
    cars.splice(cars.indexOf(BF.boat), 1);
  }
  BF.boat = null;
  BF.towing = null;
  BF.on = 0;
}
function bfFail(why) {
  if (!BF.on) return;
  bfClean();
  if (!crewMember()) crewEv('bff', 1);
  $('heistb').innerHTML =
    `<h2>The barge job fell apart</h2><p>${why}</p><p>Your setups are all still good. Start the barge job again from your planning board another night.</p><div class="act"><button id="bfx" class="p">Okay</button></div>`;
  dlg('heist', true);
  $('bfx').onclick = () => dlg('heist', false);
  hud();
}
function bfTowEnd() {
  if (!BF.on) return false;
  if (BG.A.det) return true;
  // the box is already off the barge (crane done, or delivered and waiting on the cops): let the Ella Mae go, the job's still on
  if (BF.arr || BF.pend || (BF.crane && BF.crane.done) || BF.helm) return true;
  bfFail('The Ella Mae made it past Coal Grove with the box still on board.');
  return false;
}
// ---- the alarm
// noHeat: Loud's boarding. The deck crew fights, but the law only comes once the box is found
function bfAlarm(why, noHeat) {
  if (!BF.on) return false;
  if (BF.al) return true;
  BF.al = 1;
  for (const o of BG.foes) if (FOES.includes(o) && o.st != 'ko') o.st = 'chase';
  BG_GRP.yelled = 1;
  snd(220, 0.25, 'sawtooth', 0.06);
  setTimeout(() => snd(180, 0.35, 'sawtooth', 0.06), 300);
  if (noHeat) {
    toast(`${why} The deck crew’s coming for you. Find the box: once it’s open, the law will be on its way.`, 4200);
    crewEv('bfa', 0);
  } else {
    bfHeat();
    toast(`${why} The alarm’s up: 3 stars, and the Coast Guard is on the way!`, 4200);
    crewEv('bfa', 1);
  }
  hud();
  return true;
}
function bfHeat() {
  if (BF.heat) return;
  BF.heat = 1;
  S.hw = 1;
  S.hwMark = 1;
  setWanted(Math.max(3, S.wanted), '');
  bfCgSpawn();
}
// ---- Coast Guard boats: they chase you on the water and box you in
Object.assign(KINDS, { cgb: { w: 2.5, l: 7.4, v: 29, n: 'Coast Guard boat', boat: 1, dr: 0.6 } });
SEATS.cgb = SEATS.boat;
function bfCgSpawn() {
  if (BF.cg.length) return;
  const sN = bargeNearS(S.x, S.z),
    ds = sN < 450 ? [400, 650] : sN > BG.len - 450 ? [-400, -650] : [-400, 400];
  for (const d of ds) {
    const [x, z] = bargeAt(clamp(sN + d, 10, BG.len - 10)),
      o = addCar('cgb', '#f2f2f0', x, z, bargeHead(sN) + (d > 0 ? PI : 0), false);
    o.y = 0;
    o.fuel = 100;
    o.cg = 1;
    o.v = 0;
    const q = new G(),
      f = tf(0, 0, 0, 0);
    q.box(f, 0, 0.12, -0.2, K_W(o) * 1.002, 0.28, KINDS.cgb.l * 0.98, '#e8611a');
    o.m.add(q.mesh(mat));
    const lb = new G();
    lb.box(f, -0.3, 1.45, 0.25, 0.5, 0.16, 0.3, '#ff2a2a');
    lb.box(f, 0.3, 1.45, 0.25, 0.5, 0.16, 0.3, '#2a5bff');
    const lm = lb.mesh(new T.MeshBasicMaterial({ vertexColors: true }), 0);
    o.m.add(lm);
    o.lb = lm;
    boatPose(o, 0);
    BF.cg.push(o);
  }
}
const K_W = o => KINDS[o.k].w;
function bfCgRemove(o) {
  if (o === S.car) exitCar();
  const i = cars.indexOf(o);
  if (i >= 0) {
    world.remove(o.m);
    if (o.m.wake) world.remove(o.m.wake);
    cars.splice(i, 1);
  }
}
function cgSiren() {
  if (typeof BF == 'undefined' || !BF.cg.length) return 0;
  let d = 1e9;
  for (const c of BF.cg) d = Math.min(d, Math.hypot(c.x - S.x, c.z - S.z));
  return d < 240 ? 0.028 * (1 - d / 240) * (S.mode == 'helm' ? 0.16 : bfOnBarge() ? 0.4 : 1) : 0;
}
function bfOnBarge() {
  return (
    S.mode == 'helm' || (typeof BF != 'undefined' && BF.on && S.mode == 'walk' && S.y > BGD - 1.5 && bgOnDeck(S.x, S.z))
  );
}
function cgSees() {
  if (!BF.cg.length) return false;
  for (const c of BF.cg) if (Math.hypot(c.x - S.x, c.z - S.z) < 160) return true;
  return false;
}
function bfCgTick(dt) {
  if (bfSlave()) {
    bfCgSlave(dt);
    return;
  }
  if (!BF.cg.length) return;
  const hot = BF.on && crewOn() ? bfHot() : S.wanted > 0;
  if ((!hot && !BF.on) || (!hot && BF.al && BF.cgT > 8)) {
    for (const c of BF.cg) bfCgRemove(c);
    BF.cg = [];
    return;
  }
  BF.cgT = (BF.cgT || 0) + (hot ? 0 : dt);
  let close = false;
  const tgs = [];
  if (S.wanted > 0 || !crewOn()) tgs.push([S.x, S.z, bfOnBarge(), S.mode == 'helm']);
  if (BF.on && crewOn())
    for (const p of crewPeers()) {
      const o = p && p.obj,
        pr = p && p.presence;
      if ((o && pr && (pr.wn | 0) > 0 && !o.car) || (o && pr && (pr.wn | 0) > 0))
        tgs.push([o.x, o.z, bfPeerOnDeck(o), false]);
    }
  if (!tgs.length) tgs.push([S.x, S.z, bfOnBarge(), S.mode == 'helm']);
  for (const c of BF.cg) {
    if (c === S.car) continue;
    let tg = tgs[0],
      bd = 1e9;
    for (const t of tgs) {
      const dd = Math.hypot(t[0] - c.x, t[1] - c.z);
      if (dd < bd) {
        bd = dd;
        tg = t;
      }
    }
    const tx = tg[0],
      tz = tg[1],
      dx = tx - c.x,
      dz = tz - c.z,
      d = Math.hypot(dx, dz),
      want = Math.atan2(dx, dz),
      K = KINDS.cgb;
    let dh = Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h));
    c.h += clamp(dh, -1.3 * dt, 1.3 * dt);
    const onB = tg[2],
      stand = tg[3] ? 65 : onB ? 30 : 0,
      sp = d > 40 + stand ? K.v : onB ? Math.max(0, (d - stand) * 0.5) : Math.max(2, d * 0.5);
    c.v = lerp(c.v || 0, sp, Math.min(1, dt * 0.8));
    const nx = c.x + Math.sin(c.h) * c.v * dt,
      nz = c.z + Math.cos(c.h) * c.v * dt;
    if (boatWet('cgb', nx + Math.sin(c.h) * 4, nz + Math.cos(c.h) * 4) && !hit(nx, nz, 1.2, 0)[2]) {
      c.x = nx;
      c.z = nz;
    } else {
      c.h += 1.4 * dt;
      c.v *= 0.6;
    }
    if (c.lb) c.lb.visible = ((performance.now() / 250) | 0) % 2 == 0;
    if (Math.hypot(S.x - c.x, S.z - c.z) < 9) close = true;
  }
  // boxed in: stopped (or on foot) right next to a Coast Guard boat
  const slow = S.wanted > 0 && !bfOnBarge() && (S.mode == 'walk' || (S.car && Math.abs(S.car.v) < 3));
  BF.cgHold = close && slow ? (BF.cgHold || 0) + dt : 0;
  if (BF.cgHold > 3) {
    BF.cgHold = 0;
    try {
      arrest();
    } catch (e) {}
  }
}
// ---- once the alarm's up (any approach), or a deckhand's been hit: he goes for a crew member who's on the barge

// only crew within about a third of the barge's length (48 m) draw a deckhand over
const BF_REACH = 48;
const bfPeerOnDeck = o => o && !o.car && o.x != null && bgOnDeck(o.x, o.z) && Math.abs((o.y || 0) - BGD) < 2;
// returns [ 'me' | peer object, that player's sid ] or null
function bfLoudTarget(f) {
  if (f.aggro && performance.now() > f.aggroT) f.aggro = null;
  if (!BF.al) {
    if (!f.aggro) return null;
    if (f.aggro === MP.sid) return bfAboard() ? ['me', MP.sid] : null;
    const p = peerBySid(f.aggro);
    return p && bfPeerOnDeck(p.obj) ? [p.obj, f.aggro] : null;
  }
  let best = null,
    bd = BF_REACH;
  if (bfAboard()) {
    const d = Math.hypot(S.x - f.x, S.z - f.z);
    if (d < bd) {
      bd = d;
      best = ['me', MP.sid];
    }
  }
  for (const p of crewOn() ? crewPeers() : []) {
    const o = p && p.obj,
      sid = p && p.presence && p.presence.sid;
    if (!sid || !bfPeerOnDeck(o)) continue;
    const d = Math.hypot(o.x - f.x, o.z - f.z);
    if (d < bd) {
      bd = d;
      best = [o, sid];
    }
  }
  return best;
}
// deckhands get around the containers by the side walkways and the gaps between the stacks
const BF_CROSS = [-51.5, -34, -29.3, -15, 0, 15, 29, 31, 45, 60, 75, 89.3];
function bfRoute(b, lx, lz) {
  const p = b.lp,
    W = 4.75,
    sd = v => (v >= 0 ? 1 : -1);
  if (Math.hypot(lx - p[0], lz - p[1]) < 4 || (Math.abs(p[0]) > 4.2 && Math.abs(lx) > 4.2 && sd(p[0]) == sd(lx)))
    return [lx, lz];
  if (Math.abs(p[0]) <= 4.2) {
    const onX = BF_CROSS.some(c => Math.abs(c - p[1]) < 0.6);
    if (onX) return [sd(lx) * W, p[1]];
    let c = BF_CROSS[0];
    for (const q of BF_CROSS) if (Math.abs(q - p[1]) < Math.abs(c - p[1])) c = q;
    return [p[0], c];
  }
  let c = BF_CROSS[0];
  for (const q of BF_CROSS) if (Math.abs(q - p[1]) + Math.abs(q - lz) < Math.abs(c - p[1]) + Math.abs(c - lz)) c = q;
  return Math.abs(p[1] - c) > 0.3 ? [p[0], c] : [sd(lx) * W, c];
}
// called for each deckhand every frame on the crew's host: true means this function moved him
function bfLoudCrew(f, b, F, dt) {
  f.peerT = null;
  f.nst = null;
  if (!BF.on || f.st == 'ko' || !(BF.al || f.aggro)) {
    f.leash = 0;
    f.tgtSid = f.st == 'ko' ? '' : f.st == 'patrol' || f.st == 'idle' ? '' : MP.sid;
    return false;
  }
  if (f.st == 'wind' || f.st == 'recover' || f.st == 'stun') {
    f.tgtSid = MP.sid;
    return false;
  }
  const T0 = bfLoudTarget(f);
  if (!T0) {
    f.leash = 0;
    f.tgtSid = '';
    return false;
  }
  f.leash = 1;
  const tg = T0[0],
    me = tg === 'me',
    tx = me ? S.x : tg.x,
    tz = me ? S.z : tg.z;
  f.tgtSid = T0[1];
  if (f.st == 'chase' && me && Math.hypot(tx - f.x, tz - f.z) < 7) return false;
  if (me && Math.hypot(tx - f.x, tz - f.z) < 4) {
    f.st = 'chase';
    f.dis = null;
    return false;
  }
  if (f.st != 'patrol') {
    f.st = 'patrol';
    const l0 = bgLocal(f.x, f.z, F);
    b.lp[0] = l0[0];
    b.lp[1] = l0[1];
  }
  f.dis = null;
  f.sus = 0;
  const [lx, lz] = bgLocal(tx, tz, F),
    wp = bfRoute(b, lx, lz),
    dx = wp[0] - b.lp[0],
    dz = wp[1] - b.lp[1],
    d = Math.hypot(dx, dz),
    stop = me ? 0 : 1.6,
    near = Math.hypot(tx - f.x, tz - f.z);
  // swinging at a crew mate: wind up, strike (their own game takes the hit), recover
  if (!me && near < 1.9) {
    if (!(f.pw > 0) && !(f.pr > 0)) f.pw = f.wind || 0.55;
    if (f.pw > 0) {
      f.pw -= dt;
      f.nst = 'wind';
      if (f.pw <= 0) {
        f.pw = 0;
        f.pr = f.rec || 1;
        f.strike = (f.strike | 0) + 1;
        snd(160, 0.08, 'square', 0.04);
      }
    } else if (f.pr > 0) {
      f.pr -= dt;
      f.nst = 'recover';
    }
  } else {
    f.pw = 0;
    f.pr = 0;
    f.nst = 'chase';
  }
  f.m.bang.visible = f.nst == 'wind';
  f.m.arm.rotation.x = lerp(f.m.arm.rotation.x, f.nst == 'wind' ? 1.4 : 0, Math.min(1, dt * 12));
  if (d > 0.05 && !(Math.hypot(lx - b.lp[0], lz - b.lp[1]) < stop)) {
    const st = Math.min(d, (f.spd || 4.4) * 1.3 * dt);
    b.lp[0] += (dx / d) * st;
    b.lp[1] += (dz / d) * st;
  }
  const w = bgWorld(b.lp[0], b.lp[1], F);
  f.x = w[0];
  f.z = w[1];
  f.y = BGD;
  f.h = near < 2.5 || d <= 0.05 ? Math.atan2(tx - f.x, tz - f.z) : Math.atan2(dx, dz) + F.h;
  f.peerT = me ? null : tg;
  return true;
}
