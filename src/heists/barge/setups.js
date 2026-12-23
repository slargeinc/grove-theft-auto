// The barge job's setups and planning board

// ---- Jeremy's second job: the barge. Setup missions (the final night comes later). The crew leader owns the job; crew members help with setups.
const BH_COST = 2000,
  BH_COOL = 10 * 60e3,
  BH_FLAGS = ['boat', 'cut', 'hired', 'jam', 'mask', 'bomb', 'armor', 'truck', 'getaway'];
// the approach is picked when you take the job; each one has its own setups
const BH_REQ = {
    quiet: ['boat', 'sc', 'cut', 'jam', 'mask'],
    loud: ['boat', 'sc', 'bomb', 'getaway', 'mask'],
    inside: ['hired', 'sc', 'cut', 'truck', 'mask'],
  },
  BH_AP = { quiet: 'Quiet', loud: 'Loud', inside: 'Inside man' };
const bhHas = (s, k) => (k == 'sc' ? s.sc.every(Boolean) : !!s[k]);
const bhNeeds = (s, k) => !!(s && s.job && (BH_REQ[s.ap] || BH_REQ.quiet).includes(k) && !bhHas(s, k));
var BH = (() => {
  const d = {
    job: 0,
    ap: 'quiet',
    boat: 0,
    sc: [0, 0, 0],
    cut: 0,
    hired: 0,
    jam: 0,
    mask: 0,
    bomb: 0,
    armor: 0,
    truck: 0,
    getaway: 0,
    last: 0,
    n: 0,
    hn: '',
  };
  try {
    const v = JSON.parse(localStorage.gtaBH || '{}');
    Object.assign(d, v);
    if (!BH_REQ[d.ap]) d.ap = 'quiet';
    d.sc = Array.isArray(d.sc) ? [0, 1, 2].map(i => (d.sc[i] ? 1 : 0)) : [0, 0, 0];
  } catch (e) {}
  return d;
})();
try {
  if (!PKEYS.includes('gtaBH')) PKEYS.push('gtaBH');
} catch (e) {}
function bhSave() {
  try {
    localStorage.gtaBH = JSON.stringify(BH);
  } catch (e) {}
  try {
    MP.lastSent = '';
  } catch (e) {}
}
// the job as this player sees it: the crew leader's if you're a crew member
function bhS() {
  if (crewMember()) return CR.bh || null;
  return BH;
}
const bhReady = s => !!(s && s.job && (BH_REQ[s.ap] || BH_REQ.quiet).every(k => bhHas(s, k)));
const BH_MSG = {
  boat: 'brought in the fast boat.',
  sc0: 'got a photo of the pilothouse.',
  sc1: 'got a photo of a deckhand.',
  sc2: 'got a photo of the container stacks.',
  cut: 'stole the bolt cutters.',
  hired: 'got hired on as a deckhand.',
  jam: 'stole a camera jammer out of the cable van.',
  mask: 'bought the heist masks from Dan.',
  bomb: 'stole blasting charges from the Zoar Hill mine.',
  armor: 'cleaned out the Pine Crest armor stash.',
  truck: 'left a flatbed truck at the coal dock.',
  getaway: 'left the armored getaway SUV at the coal dock.',
};
function bhSet(k) {
  if (k == 'sc0' || k == 'sc1' || k == 'sc2') BH.sc[+k[2]] = 1;
  else if (BH_FLAGS.includes(k)) BH[k] = 1;
  bhSave();
}
function bhDo(k, msg) {
  if (crewMember()) {
    const s = CR.bh;
    if (s) {
      if (k[0] == 's' && k[1] == 'c') s.sc[+k[2]] = 1;
      else s[k] = 1;
    }
    crewEv('bh', k);
  } else {
    bhSet(k);
    if (crewLeader()) crewEv('bh', k);
  }
  if (msg) toast(msg, 3600);
  snd(880, 0.15);
  setTimeout(() => snd(1180, 0.2), 140);
  hud();
}
function bhSend(o) {
  if (crewLeader() && BH.job)
    o.bh = {
      a: BH.ap,
      b: BH.boat,
      s: BH.sc.join(''),
      c: BH.cut,
      h: BH.hired,
      m: BH.jam,
      k: BH.mask,
      x: BH.bomb,
      r: BH.armor,
      t: BH.truck,
      g: BH.getaway,
    };
}
function bhRecvLead() {
  const L = leadPeer(),
    b = L && L.presence && L.presence.bh;
  if (!b) {
    CR.bh = null;
    return;
  }
  const sc = String(b.s || '000')
    .split('')
    .slice(0, 3)
    .map(v => (v == '1' ? 1 : 0));
  const was = CR.bh;
  CR.bh = {
    job: 1,
    ap: BH_REQ[b.a] ? b.a : 'quiet',
    boat: b.b ? 1 : 0,
    sc,
    cut: b.c ? 1 : 0,
    hired: b.h ? 1 : 0,
    jam: b.m ? 1 : 0,
    mask: b.k ? 1 : 0,
    bomb: b.x ? 1 : 0,
    armor: b.r ? 1 : 0,
    truck: b.t ? 1 : 0,
    getaway: b.g ? 1 : 0,
  };
  if (was && was.ap == CR.bh.ap) {
    for (const k of BH_FLAGS) if (was[k] && !CR.bh[k]) CR.bh[k] = 1;
    was.sc.forEach((v, i) => {
      if (v) CR.bh.sc[i] = 1;
    });
  }
}
// ---- places
const BH_DAN = () => (DAN.sx != null ? [DAN.sx, DAN.sz] : null);
const BH_OFF = { x: -911.9, z: 267, r: Math.atan2(-0.753, -0.658) }; // the towing company's office trailer, at the top of the river lot
const MAR = { x: 0, z: -140, xs: 0, on: 0, boat: null, foes: [], ko: {}, took2: 0 };
function bhBuild() {
  try {
    bhBuild2();
  } catch (e) {
    console.warn('setups', e);
  }
  // the marina upriver: find where the east bank meets the water, run a dock out from it
  try {
    const z = MAR.z;
    let x = bargeAt(bargeNearS(-1354, z))[0];
    while (tri(x, z) < 0.25 && x < -900) x += 1;
    MAR.xs = x;
    const q = new G(),
      f = tf(0, 0, 0, 0),
      y = 0.62;
    for (let s = x + 2; s > x - 17; s -= 0.55)
      q.box(f, s, y, z, 0.48, 0.09, 2.4, Math.round(s * 3) % 3 ? '#8a6a45' : '#7d5f3d');
    for (let s = x; s > x - 17; s -= 3.6)
      for (const o of [-1.1, 1.1]) q.box(f, s, -2.6, z + o, 0.22, y + 2.7, 0.22, '#5b4630');
    (window.WALKS = window.WALKS || []).push((X, Z) =>
      Math.abs(Z - z) < 1.25 && X > x - 17.2 && X < x + 2.2 ? y + 0.09 : -1e9,
    );
    addOBB(x - 7.5, z, 0, 9.7, 1.25, -4, 0.3);
    // the shed and a sign
    const sx = x + 9,
      sz = z + 4,
      gy = ground(sx, sz);
    q.box(f, sx, gy - 0.1, sz, 4.2, 2.8, 3.2, '#6d7f86');
    q.box(f, sx, gy + 2.7, sz, 4.6, 0.2, 3.6, '#3a3f44');
    q.box(f, sx - 2.11, gy, sz, 0.06, 2, 1, '#3a2a1e');
    addOBB(sx, sz, 0, 2.1, 1.6, gy - 1, gy + 3);
    world.add(q.mesh(mat));
    sign(world, ['GROVE MARINA', 'PRIVATE DOCK'], sx - 2.16, gy + 2.1, sz - 0.9, -PI / 2, 1.6, 0.8, {
      bg: '#f2efe6',
      fg: '#1d3a5a',
    });
    MAR.on = 1;
  } catch (e) {
    console.warn('marina', e);
  }
  // the office trailer
  try {
    const o = BH_OFF,
      q = new G(),
      f0 = tf(o.x, 0, o.z, o.r),
      cg = [
        [-1.5, -4.5],
        [1.5, -4.5],
        [-1.5, 4.5],
        [1.5, 4.5],
        [0, 0],
      ].map(([a, b]) => {
        const p = f0(a, 0, b);
        return ground(p[0], p[2]);
      }),
      y = Math.max(...cg) + 0.15,
      y0 = Math.min(...cg) - 0.3,
      f = tf(o.x, y, o.z, o.r);
    q.box(f, 0, y0 - y, 0, 2.9, y - y0, 8.9, '#8a857a');
    q.box(f, 0, 0, 0, 3, 3, 9, '#e4e0d4');
    q.box(f, 2, y0 - y, 1.5, 1, y - y0, 1.3, '#9a958b');
    q.box(f, 0, 2.8, 0, 3.2, 0.12, 9.2, '#8f8b83');
    q.box(f, 1.52, 0, 1.5, 0.06, 2.1, 0.95, '#5a3f2a');
    for (const z of [-3, -1, 3.2]) q.box(f, 1.52, 1.2, z, 0.05, 0.8, 1.1, '#2a3a45');
    world.add(q.mesh(mat));
    addOBB(o.x, o.z, o.r, 1.5, 4.5, y0 - 1, y + 3);
    const p = f(1.6, 2.3, -1.4);
    sign(world, ['OHIO VALLEY TOWING', 'NOW HIRING DECKHANDS'], p[0], p[1], p[2], o.r + PI / 2, 3.4, 0.8, {
      bg: '#1d3a5a',
      fg: '#f2efe6',
    });
    const d = f(2.4, 0, 1.5);
    o.dx = d[0];
    o.dz = d[2];
  } catch (e) {
    console.warn('office', e);
  }
}
Object.assign(KINDS, { cig: { w: 2.5, l: 8.2, v: 37, n: 'go-fast boat', boat: 1, dr: 0.6 } });
SEATS.cig = SEATS.boat;
// the go-fast boat at the marina and the two marina guys who watch it, only while that setup is open
function bhMarinaTick() {
  const s = bhS(),
    want = MAR.on && bhNeeds(s, 'boat');
  if (!want) {
    MAR.ko = {};
    MAR.took2 = 0;
  }
  // crew sync: knockouts and the theft itself
  for (const f of MAR.foes)
    if (f.st == 'ko' && !f.koSent) {
      f.koSent = 1;
      MAR.ko[f.mi] = 1;
      if (!f.koRemote && crewOn()) crewEv('bmk', f.mi);
    }
  if (want && !MAR.boat && !MAR.took2 && Math.hypot(S.x - MAR.xs, S.z - MAR.z) > 150) {
    const o = addCar('cig', '#c8202c', MAR.xs - 14, MAR.z - 3.1, -PI / 2, false);
    o.y = 0;
    o.fuel = 100;
    o.bhFast = 1;
    boatPose(o, 0);
    MAR.boat = o;
  }
  if (
    want &&
    MAR.boat &&
    !MAR.foes.length &&
    !MAR.foesDone &&
    Math.hypot(S.x - MAR.xs, S.z - MAR.z) < 260 &&
    !MAR.took
  ) {
    MAR.foesDone = 1;
    const grp = {
      gang: { n: 'Marina guys', shirt: '#3f6b8a', hat: '#d8d2c4' },
      say: 'Marina guy: “Hey! This is a private dock. Beat it.”',
    };
    [
      [MAR.xs + 6, MAR.z + 1.5],
      [MAR.xs - 5, MAR.z],
    ].forEach(([x, z], i) => {
      if (MAR.ko[i]) return;
      const f = addFoe(x, z, { x, z }, grp, false);
      f.mi = i;
      f.sg = 'mar';
      f.si = i;
      f.hp = f.max = 75;
      f.loot = 0;
      givePipe(f);
      foeBar(f);
      MAR.foes.push(f);
    });
  }
  if ((!want || Math.hypot(S.x - MAR.xs, S.z - MAR.z) > 420) && (MAR.foes.length || MAR.foesDone)) {
    for (const f of MAR.foes) if (FOES.includes(f)) foeRemove(f);
    MAR.foes = [];
    MAR.foesDone = 0;
  }
  const o = MAR.boat;
  if (o && (!cars.includes(o) || o.wreck)) {
    if (cars.includes(o) && S.car !== o) {
      world.remove(o.m);
      if (o.m.wake) world.remove(o.m.wake);
      cars.splice(cars.indexOf(o), 1);
    }
    if (S.car !== o) {
      MAR.boat = null;
      if (MAR.took && crewOn()) crewEv('bmt', 0);
      MAR.took = 0;
      if (o.wreck && want) toast('The go-fast boat is wrecked. The marina will have another one tied up later.', 3600);
    }
  }
  if (!want && o && S.car !== o && cars.includes(o)) {
    world.remove(o.m);
    if (o.m.wake) world.remove(o.m.wake);
    cars.splice(cars.indexOf(o), 1);
    MAR.boat = null;
  }
  if (o && S.car === o && !MAR.took) {
    MAR.took = 1;
    if (crewOn()) crewEv('bmt', 1);
    S.hw = 1;
    S.hwMark = 1;
    setWanted(Math.max(1, S.wanted), '“Hey! Get off that boat!” The marina called it in.');
    try {
      bfCgSpawn();
    } catch (e) {}
    setTimeout(() => toast('Bring the go-fast boat down to the Boat Docks. Lose the sheriff on the way.', 3800), 2600);
  }
  if (o && S.car === o && s && !s.boat) {
    const [bx, bz] = BDOCK.P(12, 5);
    if (Math.hypot(o.x - bx, o.z - bz) < 22 && Math.abs(o.v) < 4) {
      if (S.wanted) {
        if (!MAR.nag || performance.now() - MAR.nag > 5000) {
          MAR.nag = performance.now();
          toast('Jeremy’s guy won’t take the boat with the sheriff after you. Lose them first.', 3200);
        }
      } else {
        boatExit(o);
        world.remove(o.m);
        if (o.m.wake) world.remove(o.m.wake);
        cars.splice(cars.indexOf(o), 1);
        MAR.boat = null;
        MAR.took = 0;
        bhDo(
          'boat',
          'Jeremy’s guy unties the go-fast boat and runs it to his boathouse. It’ll be waiting on the night.',
        );
      }
    }
  }
}
// ---- what to do next (shows on the minimap, the beam and the HUD)
function bhNext() {
  if (BF.on) return bfNext();
  const s = bhS();
  if (!s || !s.job) return djNext();
  const todo = (BH_REQ[s.ap] || BH_REQ.quiet).filter(k => !bhHas(s, k));
  let nk = todo[0];
  if (nk == 'sc' && !dusk() && todo.length > 1) nk = todo[1];
  if (nk == 'boat') {
    if (MAR.took2) {
      const [x, z] = BDOCK.P(12, 5);
      return { x, z, t: 'Your crew has the go-fast boat. Cover them and meet at the Boat Docks.' };
    }
    const o = MAR.boat;
    if (o && S.car === o) {
      const [x, z] = BDOCK.P(12, 5);
      return {
        x,
        z,
        t: S.wanted
          ? 'Lose the sheriff, then bring the go-fast boat to the Boat Docks.'
          : 'Bring the go-fast boat to the Boat Docks.',
      };
    }
    return {
      x: MAR.xs - 6,
      z: MAR.z,
      t: 'Steal the go-fast boat from the Grove Marina upriver. Take a boat from the Boat Docks, or drive up the bank.',
    };
  }
  const i = s.sc.indexOf(0);
  if (nk == 'sc') {
    if (!dusk()) {
      const e = crewHomeDoor();
      return e
        ? {
            x: e.ox,
            z: e.oz,
            t: 'The barge only comes through after dark. Scout it after 8 PM: sleep at home to skip ahead.',
          }
        : {
            x: BDOCK.P(20, 0)[0],
            z: BDOCK.P(20, 0)[1],
            t: 'The barge only comes through after dark. Scout it after 8 PM.',
          };
    }
    if (!BG.on)
      return {
        x: BDOCK.P(20, 0)[0],
        z: BDOCK.P(20, 0)[1],
        t: 'Head down to the river. The barge comes through after dark.',
      };
    const p = bhScoutPos(i);
    return { x: p[0], z: p[2], t: `Get close to the barge and photograph ${BH_SC[i]}. A boat gets you closest.` };
  }
  if (nk == 'cut')
    return WZ.box
      ? {
          x: WZ.box.x,
          z: WZ.box.z,
          t: 'Steal bolt cutters from the road crew’s job box on US 52. They’ll call the sheriff.',
        }
      : null;
  if (nk == 'hired')
    return {
      x: BH_OFF.dx,
      z: BH_OFF.dz,
      t:
        S.t >= 7 && S.t < 18
          ? 'Get hired on as a deckhand at the Ohio Valley Towing trailer by the Boat Docks.'
          : 'The towing office opens at 7 AM. Get hired on as a deckhand.',
    };
  if (nk && BH_SPOT[nk]) {
    const n = BH_SPOT[nk](s);
    if (n) return n;
  }
  {
    const e = crewHomeDoor();
    return e
      ? {
          x: e.ox,
          z: e.oz,
          t: crewMember()
            ? 'Every setup’s done. Meet at your crew leader’s house: they start the barge job from the planning board after 10 PM.'
            : night()
              ? 'Every setup’s done. Go home and open your planning board to start the barge job.'
              : 'Every setup’s done. After 10 PM, open the planning board at home to start the barge job.',
        }
      : null;
  }
}
// ---- scouting the barge: three photos from up close
const BH_SC = ['the pilothouse', 'a deckhand', 'the container stacks'];
function bhScoutPos(i) {
  if (i == 1) {
    const f = BG.foes.find(f => FOES.includes(f) && f.st != 'ko');
    if (f) return [f.x, f.y + 1.3, f.z];
  }
  const [x, z] = i == 0 ? bgWorld(0, -42.5) : bgWorld(0, 30);
  return [x, i == 0 ? BGD + 6.2 : BGD + 1.4, z];
}
function bhScoutOffer() {
  if (S.mode != 'walk' && S.mode != 'drive') return null;
  const s = bhS();
  if (!bhNeeds(s, 'sc') || !BG.on || !dusk()) return null;
  const i = s.sc.indexOf(0);
  if (i < 0) return null;
  const p = bhScoutPos(i),
    d = Math.hypot(p[0] - S.x, p[2] - S.z);
  if (d > 95) return null;
  const dir = new T.Vector3();
  cam.getWorldDirection(dir);
  const v = new T.Vector3(p[0] - cam.position.x, p[1] - cam.position.y, p[2] - cam.position.z).normalize();
  if (dir.dot(v) < (S.mode == 'drive' ? 0.88 : 0.93)) return null;
  return [
    `Photograph ${BH_SC[i]}`,
    () => {
      bhFlash();
      const left = s.sc.filter(v => !v).length - 1;
      bhDo(
        'sc' + i,
        left
          ? `Photo of ${BH_SC[i]}. ${left} more to go.`
          : 'That’s everything: the crew’s rounds, where the wheel is, and how the containers sit.',
      );
    },
  ];
}
function bhFlash() {
  snd(1500, 0.05, 'square', 0.08);
  const fl = document.createElement('div');
  fl.style.cssText =
    'position:fixed;inset:0;background:#fff;opacity:.85;z-index:50;pointer-events:none;transition:opacity .4s';
  document.body.append(fl);
  setTimeout(() => (fl.style.opacity = 0), 30);
  setTimeout(() => fl.remove(), 500);
}
let bhT = 0,
  bhToldBarge = 0;
let bhHint = '',
  bhHintT = 0;
// any time you're wanted and take to the river, the Coast Guard comes out (not just on the barge job)
function cgOpenWorld() {
  if (
    typeof BF == 'undefined' ||
    BF.cg.length ||
    bfSlave() ||
    !(S.wanted > 0) ||
    S.mode != 'drive' ||
    !S.car ||
    !isBoat(S.car) ||
    S.car.cg
  )
    return;
  const n = performance.now();
  if (cgOpenWorld.t && n - cgOpenWorld.t < 20000) return;
  cgOpenWorld.t = n;
  try {
    bargePath();
    bfCgSpawn();
    if (BF.cg.length) {
      toast('The Coast Guard is coming for you on the river!', 3000);
      snd(520, 0.2, 'square', 0.05);
    }
  } catch (e) {
    console.warn('cg', e);
  }
}
function bhTick(dt) {
  if (S.mode == 'title') return;
  try {
    djTick(dt);
  } catch (e) {
    console.warn('desco job', e);
  }
  try {
    impTick(dt);
  } catch (e) {
    console.warn('impound', e);
  }
  try {
    spkTick(dt);
  } catch (e) {
    console.warn('spikes', e);
  }
  try {
    cgOpenWorld();
  } catch (e) {}
  if (crewMember()) bhRecvLead();
  else CR.bh = null;
  try {
    bhMarinaTick();
  } catch (e) {
    console.warn('marina', e);
  }
  try {
    bhTick2();
  } catch (e) {
    console.warn('setups', e);
  }
  try {
    bfCgTick(dt);
  } catch (e) {}
  try {
    swimCheck(dt);
  } catch (e) {}
  {
    bhHintT -= dt;
    const n = !H.job && !S.hLoot && S.mode != 'in' ? bhNext() : null;
    if (n) {
      const near = Math.hypot(n.x - S.x, n.z - S.z) < 10;
      if (n.t !== bhHint || (near && bhHintT <= 0 && !open)) {
        if (n.t !== bhHint || near) {
          toast(n.t, 4500);
          bhHintT = 9;
        }
        bhHint = n.t;
      }
    } else bhHint = '';
  }
  if ((bhT -= dt) > 0) return;
  bhT = 2;
  const s = bhS();
  // a scouting run: after dark, while photos are missing, the barge comes through whenever you're near the river
  if (bhNeeds(s, 'sc') && dusk() && !BG.on && !BF.on) {
    bargePath();
    let near = 1e9;
    for (const p of BG.path) near = Math.min(near, Math.hypot(p[0] - S.x, p[1] - S.z));
    if (near < 600) {
      bargeStart(bargeNearS(S.x, S.z) - 380);
      if (!bhToldBarge) {
        bhToldBarge = 1;
        toast('The barge is coming down the river. Get close and photograph it. It’s on your minimap.', 4200);
      }
    }
  }
}
// ---- the setups you trigger by walking up to something
function bhOffer() {
  const s = bhS();
  if (!s || !s.job) return djOffer();
  if (bhNeeds(s, 'cut') && WZ.box && S.mode == 'walk' && Math.hypot(S.x - WZ.box.x, S.z - WZ.box.z) < 2.6)
    return [
      'Steal the bolt cutters',
      () => {
        snd(520, 0.12);
        S.hw = 1;
        S.hwMark = 1;
        setWanted(Math.max(1, S.wanted), '“Hey! Put those down!” The road crew called it in.');
        try {
          wzAngry();
        } catch (e) {}
        bhDo('cut', 'You grab the long-handled bolt cutters out of the job box.');
      },
    ];
  if (bhNeeds(s, 'hired') && S.mode == 'walk' && BH_OFF.dx != null && Math.hypot(S.x - BH_OFF.dx, S.z - BH_OFF.dz) < 3)
    return ['Ask about the deckhand job', bhInterview];
  {
    const o = bhOffer2(s);
    if (o) return o;
  }
  return bhScoutOffer();
}
const BH_QS = [
  [
    '“Ever worked on the river?”',
    ['Two seasons on a tow out of Huntington.', 'No, but I can swim.', 'I’ve seen it from the bridge.'],
    0,
  ],
  [
    '“A line’s about to part under load. What do you do?”',
    ['Grab it and pull.', 'Get clear and yell it out.', 'Film it for my cousin.'],
    1,
  ],
  ['“We drug test. That a problem?”', ['Define problem.', 'How much notice do I get?', 'No problem.'], 2],
];
function bhInterview() {
  if (!(S.t >= 7 && S.t < 18)) {
    toast('The trailer’s locked. The office opens at 7 AM.', 2600);
    return;
  }
  if (BH.ivT && Date.now() < BH.ivT) {
    toast(`“I said come back later.” Try again in ${Math.ceil((BH.ivT - Date.now()) / 60e3)} minutes.`, 2600);
    return;
  }
  let i = 0;
  const ask = () => {
    const [q, a] = BH_QS[i];
    $('menub').innerHTML =
      `<h2>Ohio Valley Towing</h2><p>A woman in a company fleece looks you over. ${i == 0 ? '“Here about the deckhand opening?”' : ''}</p><p>${q}</p><div class="act">${a.map((t, k) => `<button id="biq${k}">${t}</button>`).join('')}</div>`;
    a.forEach(
      (t, k) =>
        ($('biq' + k).onclick = () => {
          if (k !== BH_QS[i][2]) {
            BH.ivT = Date.now() + 3 * 60e3;
            bhSave();
            $('menub').innerHTML =
              `<h2>Ohio Valley Towing</h2><p>“Mm-hm. We’ll keep your application on file.”</p><p style="font-size:14px;opacity:.8">That went badly. You can try again in 3 minutes.</p><div class="act"><button id="bix" class="p">Leave</button></div>`;
            $('bix').onclick = () => dlg('menu', false);
            return;
          }
          i++;
          if (i < BH_QS.length) ask();
          else {
            $('menub').innerHTML =
              `<h2>Ohio Valley Towing</h2><p>“You’ll do. You’re on the Ella Mae’s night run. Here’s your vest and your ID. Don’t be late.”</p><div class="act"><button id="bix" class="p">Thanks</button></div>`;
            $('bix').onclick = () => dlg('menu', false);
            bhDo('hired', 'You’re hired. On the night, you’ll be the crew’s inside man on the barge.');
          }
        }),
    );
  };
  ask();
  dlg('menu', true);
}

// ---- Jeremy and the planning board
function bhPitch() {
  const wait = BH.last && Date.now() - BH.last < BH_COOL;
  const B = (id, t, p) => `<button id="${id}"${p ? ' class="p"' : ''}>${t}</button>`;
  if (BH.job) {
    const n = bhNext();
    $('menub').innerHTML =
      `<h2>Jeremy</h2><p>“${bhReady(BH) ? 'That’s every setup. Any night after ten, start it from your planning board. Bring your crew.' : 'How’s the barge prep coming? It’s all on your planning board.'}”</p>${n ? `<p><b>Next:</b> ${n.t}</p>` : ''}<div class="act">${B('bjx', 'Okay', 1)}</div>`;
    $('bjx').onclick = () => dlg('menu', false);
    dlg('menu', true);
    return;
  }
  $('menub').innerHTML =
    `<h2>Jeremy</h2>${wait ? `<p>“The barge? Not yet. Lay low ${Math.ceil((BH_COOL - (Date.now() - BH.last)) / 60e3)} more minutes.”</p>` : `<p>“You handled the Village Hall. Ready for real money?”</p><p>“Once a month a towboat called the Ella Mae pushes two barges of containers down the Ohio at night. One of those boxes isn’t what the manifest says: gold, cash or guns, depends on the month. A duo walks away with ten, twelve thousand apiece.”</p><p>“It costs ${money(BH_COST)} up front to set up. And this one isn’t a solo job. Bring a crew, at least two of you. First, tell me how you want to hit it, so I know what to line up.”</p>`}
  <div class="act">${wait ? '' : B('bgo', `I’m in (${money(BH_COST)})`, 1)}${B('bvh', 'Run the Village Hall instead')}${B('bjx', 'Not now')}</div>`;
  if (!wait)
    $('bgo').onclick = () => {
      if (S.money < BH_COST) {
        toast(`You need ${money(BH_COST)} to set it up.`, 2400);
        return;
      }
      bhApUI(
        ap => {
          if (S.money < BH_COST) {
            toast(`You need ${money(BH_COST)} to set it up.`, 2400);
            return;
          }
          S.money -= BH_COST;
          save();
          Object.assign(BH, {
            job: 1,
            ap,
            boat: 0,
            sc: [0, 0, 0],
            cut: 0,
            hired: 0,
            jam: 0,
            mask: 0,
            bomb: 0,
            armor: 0,
            truck: 0,
            getaway: 0,
            n: (BH.n | 0) + 1,
          });
          bhSave();
          hud();
          dlg('menu', false);
          snd(660, 0.2);
          toast(
            `The barge job is pinned to your planning board: ${BH_AP[ap]}. ${BH_REQ[ap].length} setups first.`,
            4200,
          );
        },
        () => bhPitch(),
      );
    };
  $('bvh').onclick = () => jeremyUI0();
  $('bjx').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
function bhBoard() {
  const s = bhS(),
    ck = v => (v ? '<b style="color:#2e8b3e">✓</b>' : '<b style="color:#b3202a">•</b>'),
    row = (v, t, w, d) =>
      `<div class="row"><b>${ck(v)} ${t}</b><span>${w}</span></div><p style="font-size:14px;margin:0 0 8px">${d}</p>`,
    n = bhReady(s) && !BF.on ? null : bhNext();
  $('menub').innerHTML =
    `<h2>The barge job</h2><p>The Ella Mae pushes two container barges down the Ohio on one night run. One container holds the score: gold, cash or weaponry. All or nothing, and it takes a crew of 2–4.</p>
  <p><b>Approach: ${BH_AP[s.ap] || 'Quiet'}</b>${crewMember() || BF.on ? '' : ' <button id="bap" style="width:auto;padding:2px 10px;margin-left:6px">Change</button>'}</p>
  ${(BH_REQ[s.ap] || BH_REQ.quiet)
    .map(k => {
      const r = BH_ROW[k],
        F = v => (typeof v == 'function' ? v(s) : v);
      return row(bhHas(s, k), F(r[0]), F(r[1]), F(r[2]));
    })
    .join('')}
  ${row(0, 'The night', 'After 10 PM', BH_APD[s.ap] || BH_APD.quiet)}${bhReady(s) ? (crewMember() ? '<p><b>Your crew leader starts the barge job from their planning board.</b></p>' : BF.on ? '<p><b>The job is on.</b></p>' : `<div class="act"><button id="bfgo" class="p">Start the barge job (${BH_AP[s.ap]})</button></div>${bfCanStart() ? `<p style="font-size:14px;opacity:.8">${bfCanStart()}</p>` : ''}`) : ''}
  ${n ? `<p><b>Next:</b> ${n.t}</p>` : ''}<div class="act"><button id="hx" class="p">Got it</button></div>`;
  $('hx').onclick = () => dlg('menu', false);
  {
    const b = $('bfgo');
    if (b) b.onclick = () => bfStart(s.ap || 'quiet');
  }
  {
    const b = $('bap');
    if (b)
      b.onclick = () =>
        bhApUI(
          ap => {
            if (ap !== BH.ap) {
              BH.ap = ap;
              bhSave();
              toast(`Approach changed to ${BH_AP[ap]}. Setups you already did still count where they apply.`, 3600);
            }
            bhBoard();
          },
          () => bhBoard(),
          BH.ap,
        );
  }
  dlg('menu', true);
}
function bhMarEv(k, a, nm) {
  if (k == 'bmk') {
    MAR.ko[a] = 1;
    const f = MAR.foes.find(f => f.mi == +a && f.st != 'ko');
    if (f) {
      f.koRemote = 1;
      foeKO(f);
    }
  } else if (k == 'bmt') {
    if (+a) {
      MAR.took2 = 1;
      const o = MAR.boat;
      if (o && S.car !== o && cars.includes(o)) {
        world.remove(o.m);
        if (o.m.wake) world.remove(o.m.wake);
        cars.splice(cars.indexOf(o), 1);
        MAR.boat = null;
      }
      toast(`${nm} stole the go-fast boat! The Coast Guard is after them.`, 3600);
    } else MAR.took2 = 0;
  }
}
// ---- picking the approach (Jeremy's pitch, and "Change" on the planning board)
const BH_APD = {
  quiet:
    'Jam the cameras from the boat, sneak aboard, cut locks until you find the box on the front barge, cut that barge loose and tow it to the fence at the old coal dock. Stay out of sight: get caught and it’s 3 stars.',
  loud: 'Storm the barge from the go-fast boat in body armor. Blast the container locks open, take the pilothouse key off a deckhand and steer the whole tow to the fence, then get away in an armored SUV. 3 stars from the start.',
  inside:
    'One of you rides along as the new deckhand and opens the box. The rest wait at the old coal dock with the truck and run the fence’s crane when the Ella Mae ties up. Starting the crane sets off the alarm: 3 stars.',
};
function bhApUI(pick, back, cur) {
  const B = ap =>
    `<div style="border-top:1px solid #0002;padding:8px 0"><div style="display:flex;align-items:center;gap:10px"><b style="flex:1;font-size:17px">${BH_AP[ap]}${cur == ap ? ' (current)' : ''}</b><button id="bap_${ap}" class="${cur == ap ? '' : 'p'}" style="width:auto;padding:0 16px">Pick</button></div><div style="font-size:14px;opacity:.85;margin:4px 0;white-space:normal">${BH_APD[ap]}</div><div style="font-size:13px;opacity:.7;white-space:normal"><b>Setups:</b> ${BH_REQ[
      ap
    ]
      .map(k => {
        const t = BH_ROW[k][0];
        return typeof t == 'function' ? t({ ap }) : t;
      })
      .join(' · ')}</div></div>`;
  $('menub').innerHTML =
    `<h2>How do you want to hit it?</h2><p>The approach decides which setups you need. You can change it later on the planning board; setups you’ve done still count where they apply.</p>${B('quiet')}${B('loud')}${B('inside')}<div class="act"><button id="bapx">Back</button></div>`;
  for (const ap of ['quiet', 'loud', 'inside']) $('bap_' + ap).onclick = () => pick(ap);
  $('bapx').onclick = () => (back ? back() : dlg('menu', false));
  dlg('menu', true);
}
const BH_ROW = {
  boat: [
    'Steal a fast boat',
    'Grove Marina, upriver',
    'A go-fast boat is tied up at the private dock. Two marina guys watch it, and they’ll call the sheriff. Bring it to the Boat Docks.',
  ],
  sc: [
    'Scout the barge',
    s => `${s.sc.filter(Boolean).length}/3 photos`,
    'After 8 PM the barge comes down the river. Get close (a boat from the Boat Docks is best) and photograph the pilothouse, a deckhand and the container stacks. Stay off the deck: the deckhands fight.',
  ],
  cut: [
    'Steal bolt cutters',
    'US 52 work zone',
    'For the container locks. The road crew keeps a pair in their job box. Taking them gets you 1 star.',
  ],
  hired: [
    'Get hired on',
    'Ohio Valley Towing, Boat Docks',
    'Pass the interview at the office trailer (7 AM to 6 PM). On the night, the inside man rides the barge with a pair of bolt cutters and the deck crew never looks twice at them.',
  ],
  jam: [
    'Steal a camera jammer',
    'Tri-State Cable van, Center Street',
    'A cable tech leaves his van on Center Street while he works. Pick the back door and take his signal jammer. If he sees you, he calls the sheriff (1 star).',
  ],
  bomb: [
    'Steal blasting charges',
    'Zoar Hill mine',
    'The mine keeps blasting charges in a locked shed at the top of Zoar Hill, with two security guards. On the night, one charge blows a container lock clean off. If a guard is still up, the alarm goes: 1 star.',
  ],
  armor: [
    'Raid the armor stash',
    'Pine Crest Drive trailer',
    'The Pine Crest boys keep body armor in a trailer at the top of Pine Crest Drive. Take it and your whole crew starts the night in a full vest. They’ll fight for it.',
  ],
  truck: [
    'Steal a flatbed truck',
    'Tri-County Towing, Marion Pike',
    'The fence’s crane needs a truck to load onto. Steal the rollback parked on Marion Pike and leave it at the old coal dock. Taking it gets you 1 star.',
  ],
  mask: [
    s => (s && s.ap == 'loud' ? 'Pick up masks and body armor' : 'Pick up heist masks'),
    'Dan Harmon, Family Dollar lot',
    s =>
      `Jeremy already paid Dan out of the setup money. Pick up ${s && s.ap == 'loud' ? 'masks and body armor' : 'masks'} for the whole crew; everyone wears ${s && s.ap == 'loud' ? 'them' : 'one'} on the night.`,
  ],
  getaway: [
    'Steal an armored getaway',
    'Pine Crest Drive trailer',
    'The Pine Crest boys keep an armored SUV at their trailer at the top of Pine Crest Drive. Take it off them and leave it at the old coal dock: it’s your ride out once the tow gets there.',
  ],
};
// ---- where each new setup is, and what the "Next" line says
const BH_SPOT = {
  jam: s =>
    CVAN.x != null
      ? {
          x: CVAN.bx,
          z: CVAN.bz,
          t: 'Steal the camera jammer from the Tri-State Cable van on Center Street. Pick the back door; don’t let the tech see you.',
        }
      : null,
  bomb: s =>
    ZMINE.x != null
      ? {
          x: ZMINE.dx,
          z: ZMINE.dz,
          t: 'Steal blasting charges from the mine shed at the top of Zoar Hill. Take out the guards first or they’ll set off the alarm.',
        }
      : null,
  armor: s =>
    PSTASH.x != null
      ? {
          x: PSTASH.dx,
          z: PSTASH.dz,
          t: 'Raid the Pine Crest boys’ trailer at the top of Pine Crest Drive and take their body armor.',
        }
      : null,
  truck: s => {
    const o = TRK2.car;
    if (o && S.car === o)
      return {
        x: FENCE.bed ? FENCE.bed[0] : FENCE.x,
        z: FENCE.bed ? FENCE.bed[2] : FENCE.z,
        t: S.wanted
          ? 'Lose the sheriff, then leave the flatbed at the old coal dock.'
          : 'Drive the flatbed to the old coal dock and park it by the wharf.',
      };
    return TRK2.x != null
      ? { x: TRK2.x, z: TRK2.z, t: 'Steal the Tri-County Towing flatbed parked on Marion Pike.' }
      : null;
  },
  mask: s => {
    const d = BH_DAN();
    return d
      ? {
          x: d[0],
          z: d[1],
          t: `Pick up the crew’s ${s.ap == 'loud' ? 'masks and body armor' : 'masks'} from Dan Harmon in the Family Dollar lot. Jeremy already paid.`,
        }
      : null;
  },
  getaway: s => {
    const o = GTW.car,
      p = bhGtwSpot();
    if (o && S.car === o && p)
      return { x: p[0], z: p[1], t: 'Drive the armored SUV to the old coal dock and park it by the fence’s crane.' };
    return PSTASH.x != null
      ? {
          x: PSTASH.cx,
          z: PSTASH.cz,
          t: 'Steal the Pine Crest boys’ armored SUV from their trailer at the top of Pine Crest Drive.',
        }
      : null;
  },
};
// ---- finding spots along the roads
function bhRoadNear(X, Z) {
  let b = null,
    bd = 1e9;
  for (const r of D.roads) {
    const p = r.p;
    if (!p) continue;
    for (let k = 0; k + 3 < p.length; k += 2) {
      const ax = p[k],
        az = p[k + 1],
        dx = p[k + 2] - ax,
        dz = p[k + 3] - az,
        L = dx * dx + dz * dz || 1,
        t = clamp(((X - ax) * dx + (Z - az) * dz) / L, 0, 1),
        x = ax + dx * t,
        z = az + dz * t,
        d = Math.hypot(X - x, Z - z);
      if (d < bd) {
        bd = d;
        b = { x, z, h: Math.atan2(dx, dz), w: r.w || 7 };
      }
    }
  }
  return b;
}
function bhRoadEnd(X, Z) {
  let b = null,
    bd = 1e9;
  for (const r of D.roads) {
    const p = r.p;
    if (!p || p.length < 4) continue;
    for (const [k, j] of [
      [0, 2],
      [p.length - 2, p.length - 4],
    ]) {
      const d = Math.hypot(p[k] - X, p[k + 1] - Z);
      if (d < bd) {
        bd = d;
        b = { x: p[k], z: p[k + 1], h: Math.atan2(p[k] - p[j], p[k + 1] - p[j + 1]) };
      }
    }
  }
  return b;
}
// a box building on a slope: a skirt down to the lowest corner
function bhPad(f0, hw, hd) {
  const cg = [
    [-hw, -hd],
    [hw, -hd],
    [-hw, hd],
    [hw, hd],
    [0, 0],
  ].map(([a, b]) => {
    const p = f0(a, 0, b);
    return ground(p[0], p[2]);
  });
  return [Math.max(...cg) + 0.12, Math.min(...cg) - 0.4];
}
const GTW = { car: null },
  CVAN = { x: null },
  ZMINE = { x: null, foes: [], done: 0 },
  PSTASH = { x: null, foes: [], done: 0 },
  TRK2 = { x: null, car: null, took: 0 };
Object.assign(KINDS, {
  flat: { w: 2.4, l: 8.6, v: 30, n: 'flatbed truck' },
  gsuv: { w: 2.25, l: 5.1, v: 44.3, od: 0.093, n: 'armored jeep', tough: 1 },
});
SEATS.flat = SEATS.pickup;
SEATS.gsuv = SEATS.suv;
// where the getaway SUV waits at the coal dock
function bhGtwSpot() {
  if (!FENCE.fr) return null;
  const p = FENCE.fr(15, 0, -15);
  return [p[0], p[2], FENCE.hd];
}
function bhBuild2() {
  // the cable van, parked on Center Street
  try {
    const r = bhRoadNear(-49, 124),
      c = Math.cos(r.h),
      sn = Math.sin(r.h),
      off = r.w / 2 + 1.5,
      x = r.x + c * off,
      z = r.z - sn * off,
      y = ground(x, z),
      K = KINDS.van,
      m = carMesh('van', '#f1f1ee');
    m.position.set(x, y, z);
    m.rotation.y = r.h;
    world.add(m);
    for (const sd of [-1, 1]) {
      const px = x + c * sd * (K.w / 2 + 0.03),
        pz = z - sn * sd * (K.w / 2 + 0.03);
      sign(world, ['TRI-STATE CABLE'], px, y + 1.25, pz, r.h + (sd * PI) / 2, 2.6, 0.42, {
        bg: '#1f5fa0',
        fg: '#ffffff',
      });
    }
    addOBB(x, z, r.h, K.w / 2, K.l / 2, y - 1, y + 2.6);
    Object.assign(CVAN, {
      x,
      z,
      h: r.h,
      bx: x - sn * (K.l / 2 + 0.9),
      bz: z - c * (K.l / 2 + 0.9),
      tx: x + sn * 7 + c * 1.8,
      tz: z + c * 7 - sn * 1.8,
    });
  } catch (e) {
    console.warn('van', e);
  }
  // the mine's blasting shed at the top of Zoar Hill
  try {
    const e = bhRoadEnd(1482, -551),
      fx = Math.sin(e.h),
      fz = Math.cos(e.h),
      x = e.x + fx * 14,
      z = e.z + fz * 14,
      r = e.h,
      f0 = tf(x, 0, z, r),
      [y, y0] = bhPad(f0, 3, 2.4),
      f = tf(x, y, z, r),
      q = new G();
    q.box(f, 0, y0 - y, 0, 6, y - y0, 4.8, '#7d7a73');
    q.box(f, 0, 0, 0, 5.6, 3, 4.4, '#a19d94');
    q.box(f, 0, 3, 0, 6, 0.2, 4.8, '#4a4d52');
    q.box(f, 0, 0, -2.21, 1.2, 2.2, 0.06, '#a3262a');
    q.box(f, 0.45, 1, -2.25, 0.12, 0.12, 0.04, '#d4a017');
    for (const [a, b, cc] of [
      [-5, -3, '#1d1d1f'],
      [-6.5, 0, '#26272a'],
      [5, -4, '#1d1d1f'],
    ]) {
      const p = f0(a, 0, b),
        gy = ground(p[0], p[2]);
      q.box(tf(p[0], gy - 0.3, p[2], r), 0, 0, 0, 2.6, 1.3, 2.2, cc);
    }
    for (let k = -6; k <= 6; k += 2) {
      const p = f0(k, 0, -8),
        gy = ground(p[0], p[2]);
      q.box(tf(p[0], gy - 0.2, p[2], r), 0, 0, 0, 0.1, 2.2, 0.1, '#8a8f94');
    }
    world.add(q.mesh(mat));
    addOBB(x, z, r, 2.8, 2.2, y0 - 1, y + 3.2);
    const sp = f(-1.9, 2.2, -2.25);
    sign(world, ['ZOAR HILL ZMINE', 'BLASTING SUPPLIES'], sp[0], sp[1], sp[2], r + PI, 2.6, 0.7, {
      bg: '#f2efe6',
      fg: '#1d1a18',
    });
    const sp2 = f(1.9, 2.2, -2.25);
    sign(world, ['DANGER', 'EXPLOSIVES'], sp2[0], sp2[1], sp2[2], r + PI, 1.6, 0.7, { bg: '#c0392b', fg: '#ffffff' });
    const d = f(0, 0, -3.2);
    Object.assign(ZMINE, { x, z, r, dx: d[0], dz: d[2], g: [f0(-4, 0, -6), f0(4, 0, -5)] });
  } catch (e) {
    console.warn('mine', e);
  }
  // the Pine Crest boys' trailer
  try {
    const e = bhRoadEnd(721, -384),
      fx = Math.sin(e.h),
      fz = Math.cos(e.h),
      x = e.x + fx * 13,
      z = e.z + fz * 13,
      r = e.h + PI / 2,
      f0 = tf(x, 0, z, r),
      [y, y0] = bhPad(f0, 1.6, 5),
      f = tf(x, y, z, r),
      q = new G();
    q.box(f, 0, y0 - y, 0, 2.9, y - y0, 9.4, '#6b675f');
    q.box(f, 0, 0, 0, 3, 2.9, 9.6, '#c9c2ae');
    q.box(f, 0, 1.3, 0, 3.02, 0.25, 9.62, '#7a5a3a');
    q.box(f, 0, 2.9, 0, 3.2, 0.12, 9.8, '#77736b');
    q.box(f, 1.52, 0, -1.5, 0.06, 2.05, 0.95, '#4a3424');
    for (const zz of [-3.6, 1.2, 3.4]) q.box(f, 1.52, 1.3, zz, 0.05, 0.7, 1, '#2a3a45');
    q.box(f, 2.6, 0, -2.6, 0.9, 0.55, 0.7, '#3d4a2a');
    q.box(f, 2.4, 0, 2.8, 0.6, 0.9, 0.6, '#2b2b2b');
    world.add(q.mesh(mat));
    addOBB(x, z, r, 1.6, 4.9, y0 - 1, y + 3.2);
    const d = f(2.3, 0, -1.5),
      cp = f0(6, 0, 7.5);
    Object.assign(PSTASH, {
      x,
      z,
      r,
      dx: d[0],
      dz: d[2],
      cx: cp[0],
      cz: cp[2],
      ch: r,
      g: [f0(4, 0, 0), f0(5, 0, -4), f0(3.5, 0, 4)],
    });
  } catch (e) {
    console.warn('stash', e);
  }
  // where Tri-County Towing leaves its rollback on Marion Pike
  try {
    const r = bhRoadNear(-646, 232),
      c = Math.cos(r.h),
      sn = Math.sin(r.h),
      off = r.w / 2 + 3.6;
    Object.assign(TRK2, { x: r.x + c * off, z: r.z - sn * off, h: r.h });
  } catch (e) {
    console.warn('flatbed', e);
  }
}
// ---- people at the new setups (only while that setup is open and you're near)
function bhGuards(P, want, dist, grp, pts, mk) {
  if (want && !P.foes.length && !P.spawned && dist < 230) {
    P.spawned = 1;
    pts.forEach((p, i) => {
      if (P.ko && P.ko[i]) return;
      const f = addFoe(p[0], p[2], { x: p[0], z: p[2] }, grp, !!mk.guard);
      f.gi = i;
      if (P.sg) {
        f.sg = P.sg;
        f.si = i;
      }
      f.loot = 0;
      if (mk.hp) f.hp = f.max = mk.hp;
      if (mk.pipe) givePipe(f);
      foeBar(f);
      P.foes.push(f);
    });
  }
  if ((!want || dist > 420) && (P.foes.length || P.spawned)) {
    for (const f of P.foes) if (FOES.includes(f)) foeRemove(f);
    P.foes = [];
    P.spawned = 0;
  }
}
function bhTick2() {
  const s = bhS();
  ZMINE.sg = 'zm';
  PSTASH.sg = 'ps';
  bhGuards(
    ZMINE,
    bhNeeds(s, 'bomb') && ZMINE.x != null,
    Math.hypot(S.x - ZMINE.x, S.z - ZMINE.z),
    {
      gang: { n: 'Mine security', shirt: '#2b3a2b', hat: '#f2c418' },
      say: 'Guard: “This is a restricted area. Turn around.”',
    },
    ZMINE.g || [],
    { guard: 1, hp: 90 },
  );
  bhGuards(
    PSTASH,
    (bhNeeds(s, 'armor') || bhNeeds(s, 'getaway')) && PSTASH.x != null,
    Math.hypot(S.x - PSTASH.x, S.z - PSTASH.z),
    { gang: { n: 'Pine Crest boys', shirt: '#5a2e2e', hat: '#1d1a18' }, say: '“You lost? Get off our hill.”' },
    PSTASH.g || [],
    { pipe: 1, hp: 80 },
  );
  // the cable tech, standing by the pole while the van's there
  {
    const want = bhNeeds(s, 'jam') && CVAN.x != null,
      d = Math.hypot(S.x - CVAN.x, S.z - CVAN.z);
    if (want && !CVAN.tech && !CVAN.spawned && d < 200) {
      CVAN.spawned = 1;
      const f = addFoe(
        CVAN.tx,
        CVAN.tz,
        { x: CVAN.tx, z: CVAN.tz },
        {
          gang: { n: 'Cable tech', shirt: '#1f5fa0', hat: '#f2f2f2' },
          say: 'Cable tech: “Hey! That’s company property!”',
        },
        false,
      );
      f.loot = 0;
      f.hp = f.max = 55;
      foeBar(f);
      f.sg = 'cv';
      f.si = 0;
      CVAN.tech = f;
    }
    if ((!want || d > 400) && CVAN.spawned) {
      if (CVAN.tech && FOES.includes(CVAN.tech)) foeRemove(CVAN.tech);
      CVAN.tech = null;
      CVAN.spawned = 0;
    }
  }
  // the flatbed: parked on Marion Pike while that setup is open
  {
    const want = bhNeeds(s, 'truck') && TRK2.x != null;
    let o = TRK2.car;
    if (want && !o && Math.hypot(S.x - TRK2.x, S.z - TRK2.z) > 150) {
      o = addCar('flat', '#e8e4da', TRK2.x, TRK2.z, TRK2.h, false);
      TRK2.car = o;
    }
    if (o && !cars.includes(o)) {
      TRK2.car = null;
      TRK2.took = 0;
      o = null;
    }
    if (o && !want && S.car !== o) {
      world.remove(o.m);
      cars.splice(cars.indexOf(o), 1);
      TRK2.car = null;
      o = null;
    }
    if (o && S.car === o && !TRK2.took) {
      TRK2.took = 1;
      S.hw = 1;
      S.hwMark = 1;
      setWanted(Math.max(1, S.wanted), 'Tri-County Towing called in their stolen flatbed.');
      setTimeout(() => toast('Take the flatbed to the old coal dock downriver and park it by the wharf.', 3800), 2400);
    }
    if (
      o &&
      S.car === o &&
      want &&
      FENCE.bed &&
      Math.hypot(o.x - FENCE.bed[0], o.z - FENCE.bed[2]) < 16 &&
      Math.abs(o.v) < 3
    ) {
      if (S.wanted) {
        if (!TRK2.nag || performance.now() - TRK2.nag > 5000) {
          TRK2.nag = performance.now();
          toast('The fence won’t take a hot truck. Lose the sheriff first.', 3000);
        }
      } else {
        exitCar();
        world.remove(o.m);
        cars.splice(cars.indexOf(o), 1);
        TRK2.car = null;
        TRK2.took = 0;
        bfBedBuild();
        bhDo('truck', 'You leave the flatbed under the fence’s crane. “That’ll do,” he says.');
      }
    }
  }
  // the armored getaway: parked at the Pine Crest trailer while that setup is open
  {
    const want = bhNeeds(s, 'getaway') && PSTASH.x != null;
    let o = GTW.car;
    if (want && !o && Math.hypot(S.x - PSTASH.cx, S.z - PSTASH.cz) > 150) {
      o = addCar('gsuv', '#2b2f33', PSTASH.cx, PSTASH.cz, PSTASH.ch, false);
      GTW.car = o;
    }
    if (o && !cars.includes(o)) {
      GTW.car = null;
      o = null;
    }
    if (o && !want && S.car !== o) {
      world.remove(o.m);
      cars.splice(cars.indexOf(o), 1);
      GTW.car = null;
      o = null;
    }
    if (o && S.car === o && !GTW.told) {
      GTW.told = 1;
      setTimeout(() => toast('Take the armored SUV to the old coal dock and park it by the crane.', 3800), 1200);
    }
    const gp = bhGtwSpot();
    if (o && S.car === o && want && gp && Math.hypot(o.x - gp[0], o.z - gp[1]) < 16 && Math.abs(o.v) < 3) {
      if (S.wanted) {
        if (!GTW.nag || performance.now() - GTW.nag > 5000) {
          GTW.nag = performance.now();
          toast('Lose the sheriff before you leave the getaway here.', 3000);
        }
      } else {
        exitCar();
        world.remove(o.m);
        cars.splice(cars.indexOf(o), 1);
        GTW.car = null;
        GTW.told = 0;
        bhDo(
          'getaway',
          'You leave the armored SUV by the coal dock, keys under the mat. It’ll be waiting on the night.',
        );
      }
    }
  }
  // the fence's flatbed stays at the dock once it's there
  if (!FENCE.bedOn && s && s.job && s.truck) bfBedBuild();
}
// ---- what you can do at the new setups
function bhOffer2(s) {
  if (S.mode != 'walk') return null;
  if (bhNeeds(s, 'jam') && CVAN.x != null && Math.hypot(S.x - CVAN.bx, S.z - CVAN.bz) < 2.4)
    return [
      'Pick the cable van’s back door',
      () =>
        lockpickUI(() => {
          const t = CVAN.tech,
            saw = t && FOES.includes(t) && t.st != 'ko' && Math.hypot(t.x - S.x, t.z - S.z) < 35;
          if (saw) {
            S.hw = 1;
            S.hwMark = 1;
            setWanted(Math.max(1, S.wanted), '“Hey! Get out of my van!” The cable tech called it in.');
          }
          snd(700, 0.1);
          bhDo(
            'jam',
            'Under a coil of cable: a grey box with a stubby antenna. The signal jammer. On the night, the boat’s driver uses it on the barge cameras.',
          );
        }),
    ];
  if (bhNeeds(s, 'bomb') && ZMINE.x != null && Math.hypot(S.x - ZMINE.dx, S.z - ZMINE.dz) < 2.6)
    return [
      'Take the blasting charges',
      () => {
        const up = ZMINE.foes.some(f => FOES.includes(f) && f.st != 'ko' && Math.hypot(f.x - S.x, f.z - S.z) < 45);
        if (up) {
          S.hw = 1;
          S.hwMark = 1;
          setWanted(Math.max(1, S.wanted), 'The mine’s alarm is going off!');
          snd(240, 0.4, 'sawtooth', 0.06);
        }
        snd(520, 0.12);
        bhDo(
          'bomb',
          'You stuff a box of blasting charges and caps in your jacket. On the night, one charge blows a container lock right off.',
        );
      },
    ];
  if (bhNeeds(s, 'armor') && PSTASH.x != null && Math.hypot(S.x - PSTASH.dx, S.z - PSTASH.dz) < 2.6)
    return [
      'Grab the body armor',
      () => {
        snd(520, 0.12);
        bhDo('armor', 'A duffel full of plate carriers. On the night, everyone in the crew starts in a full vest.');
      },
    ];
  return null;
}
// ---- Dan Harmon's heist masks
function bhDanRow() {
  const s = bhS();
  if (!bhNeeds(s, 'mask')) return '';
  const L = s.ap == 'loud';
  return `<div class="row"><b>${L ? 'Masks and body armor' : 'Heist masks'} for the crew<br><span style="font-weight:500;font-size:13px;opacity:.75">For the barge job. Jeremy already paid for ${L ? 'them' : 'these'} out of the setup money.</span></b><span>Paid</span><button id="dmask" class="q" style="width:auto;padding:0 12px">Take</button></div>`;
}
function bhDanBind() {
  const b = $('dmask');
  if (!b) return;
  b.onclick = () => {
    const L = (bhS() || {}).ap == 'loud';
    bhGiveMask();
    bhDo(
      'mask',
      L
        ? '“Jeremy’s order.” Dan hands over a bag of rubber robber masks and a stack of plate carriers. Everyone starts the night in a full vest.'
        : '“Jeremy’s order. Rubber robber masks, one size fits all. Every one of you is the same cartoon crook, so nobody can say who was who.” Dan hands over a bag of robber masks.',
    );
    danUI();
  };
}
function bhGiveMask() {
  try {
    if (!FIT.own.includes('hmask')) {
      FIT.own.push('hmask');
      fitSave();
    }
  } catch (e) {}
}
// someone stuck in the water (a ride ended mid-river, a bad landing): swim for shore after a moment
let wetT = 0;
function swimCheck(dt) {
  if (S.mode != 'walk' || S.place) {
    wetT = 0;
    return;
  }
  const g = ground(S.x, S.z, S.y + 1);
  if (g < -0.8 && !bgOnDeck(S.x, S.z)) {
    wetT += dt;
    if (wetT > 1) {
      wetT = 0;
      const sh = shoreNear(S.x, S.z);
      if (sh) {
        S.x = sh[0];
        S.z = sh[1];
        S.y = ground(sh[0], sh[1]);
        toast('You swam to shore.', 2200);
        snd(140, 0.4, 'sine', 0.08);
      }
    }
  } else wetT = 0;
}
