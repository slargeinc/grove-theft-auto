// Getaway drivers and aiding a fugitive

// ---- getaway drivers: picking up someone with stars is aiding a fugitive
// once the passenger's cops see who's driving, the driver gets the same stars. While they ride together there's ONE chase,
// run by the driver's game (that's where the car is): the passenger's own cops stand down and they see the driver's instead.
// The cops have to ram the car until it's wrecked before they can arrest anyone; bust the driver and the passengers go down too.
const AID = { n: 0, seen: {}, bz: 0, bzSeen: {} };
const copWant = () => S.wanted + (S.wanted >= 3 ? 1 : 0) + (S.wanted && bkHot() ? 2 : 0); // 1 star: 1 cop, 2: 2, 3: 4
function copAt(x, z, h) {
  const m = copMesh();
  world.add(m);
  const c = { k: 'sedan', m, x, z, y: ground(x, z), h: h || 0, v: 0, stuck: 0, rev: 0, cop: 1 };
  cops.push(c);
  place(c);
  return c;
}
// keep only the closest cops for one chase; the farther extras peel off
function copTrim() {
  const want = copWant(),
    L = cops.filter(c => !c.block).sort((a, b) => Math.hypot(a.x - S.x, a.z - S.z) - Math.hypot(b.x - S.x, b.z - S.z));
  for (const c of L.slice(want)) {
    world.remove(c.m);
    cops.splice(cops.indexOf(c), 1);
  }
}
const cpSnap = () =>
  cops
    .filter(c => !c.block)
    .slice(0, 8)
    .map(c => [+c.x.toFixed(1), +c.z.toFixed(1), +c.h.toFixed(2), 0]);
function myRiders() {
  const o = [];
  try {
    if (S.mode != 'drive' || !MP.peers) return o;
    for (const p of MP.peers.values()) {
      const g = p.presence && p.presence.g;
      if (g && g.m == 'r' && g.rd === MP.sid) o.push(p);
    }
  } catch (e) {}
  return o;
}
function rideHost() {
  try {
    return S.mode == 'ride' && S.ride ? peerBySid(S.ride.sid) : null;
  } catch (e) {
    return null;
  }
}
// the passenger hands the chase to the driver once the driver is wanted too
function rideDelegated() {
  const h = rideHost();
  return !!(h && h.presence && (h.presence.wn | 0) > 0 && S.wanted > 0);
}
function aidSend(o) {
  o.wn = S.wanted | 0;
  o.sr = S.search ? 1 : 0;
  if (!o.cp && cops.length && (myRiders().length || S.mode == 'ride'))
    o.cp = cops.slice(0, 8).map(c => [+c.x.toFixed(1), +c.z.toFixed(1), +c.h.toFixed(2), c.block ? 1 : 0]);
  if (AID.req && Date.now() - AID.req.at < 20000) o.af = AID.req;
  if (AID.bz && Date.now() - AID.bz.at < 20000) o.bz = AID.bz;
}
function aidTick(dt) {
  if (S.mode == 'title') return;
  const h = rideHost();
  if (h && AID.dl && Array.isArray(h.presence.cp)) AID.lastCp = h.presence.cp.filter(c => !c[3]);
  // split up: the passenger gets their own copy of the chase, starting from where the driver's cops are
  if (!h && AID.dl && S.wanted > 0) {
    AID.dl = 0;
    AID.handed = 0;
    const L = (AID.lastCp || [])
      .slice()
      .sort((a, b) => Math.hypot(a[0] - S.x, a[1] - S.z) - Math.hypot(b[0] - S.x, b[1] - S.z))
      .slice(0, copWant());
    for (const q of L) copAt(q[0], q[1], q[2]);
    S.spotted = 1;
    S.seen = true;
    S.lsT = 0;
    S.lkx = S.x;
    S.lkz = S.z;
    if (L.length) toast('You split up. The sheriff has a car on you too.', 2600);
  }
  if (h && rideDelegated() && !AID.handed && cops.length) {
    AID.handed = 1;
    AID.req = { n: ++AID.n, w: S.wanted, to: h.presence.sid, at: Date.now(), cp: cpSnap() };
    MP.lastSent = '';
  }
  if (!h) AID.handed = 0;
  // passenger: our cops just saw who's driving us -> tell the driver
  if (h && S.wanted > 0 && S.seen && (h.presence.wn | 0) < S.wanted && (!AID.req || Date.now() - AID.req.at > 4000)) {
    AID.req = { n: ++AID.n, w: S.wanted, to: h.presence.sid, at: Date.now() };
    MP.lastSent = '';
  }
  // passenger with a wanted driver: no chase of our own, our stars follow the driver's
  if (h && AID.dl && (h.presence.wn | 0) == 0 && S.wanted > 0) {
    AID.dl = 0;
    clearCops();
    snd(880, 0.2);
    toast(`You and ${clean(nameOf(h))} lost the sheriff together.`, 3200);
  }
  if (!h) AID.dl = 0;
  if (S.mode == 'drive' && S.wanted > 0 && myRiders().some(p => (p.presence.wn | 0) > 0)) copTrim();
  if (h && rideDelegated()) {
    AID.dl = 1;
    if (cops.length) {
      for (const c of cops) world.remove(c.m);
      cops.length = 0;
    }
    const w = h.presence.wn | 0;
    if (S.wanted != w) {
      S.wanted = w;
      hud();
    }
    S.search = !!h.presence.sr;
    S.spotted = 1;
    S.lkx = S.x;
    S.lkz = S.z;
    S.lsT = 0;
    S.bust = 0;
    if (!AID.told) {
      AID.told = 1;
      toast(
        `The sheriff saw who’s driving. ${clean(nameOf(h))} is wanted too. One chase now: stay in the car or split up.`,
        4200,
      );
    }
  } else AID.told = 0;
}
function aidRecv(p, pr) {
  const nm = clean(nameOf(p));
  // driver: a passenger's cops saw us driving them
  if (pr.af && pr.af.to === MP.sid && !AID.seen[pr.sid + ':' + pr.af.n]) {
    AID.seen[pr.sid + ':' + pr.af.n] = 1;
    const g = pr.g;
    if (S.mode == 'drive' && g && g.m == 'r' && g.rd === MP.sid) {
      const w = Math.max(1, Math.min(4, pr.af.w | 0));
      if (w > S.wanted) {
        S.crimeOther = 1;
        setWanted(w, `You’re driving a fugitive. The sheriff is after you too.`);
        S.spotted = 1;
        S.seen = true;
        S.lkx = S.x;
        S.lkz = S.z;
        S.lsT = 0;
      }
      const cp = Array.isArray(pr.af.cp) ? pr.af.cp : Array.isArray(pr.cp) ? pr.cp : [];
      for (const q of cp.slice(0, 8))
        if (!q[3] && isFinite(q[0] + q[1]) && !cops.some(c => Math.hypot(c.x - q[0], c.z - q[1]) < 8))
          copAt(+q[0], +q[1], +q[2] || 0);
      copTrim();
    }
  }
  // passenger: the driver got busted, and so did everyone in the car
  if (pr.bz && Array.isArray(pr.bz.to) && pr.bz.to.includes(MP.sid) && !AID.bzSeen[pr.sid + ':' + pr.bz.n]) {
    AID.bzSeen[pr.sid + ':' + pr.bz.n] = 1;
    if (S.mode == 'ride' && S.ride && S.ride.sid === pr.sid && S.wanted > 0) {
      rideOut(true);
      setTimeout(() => {
        toast(`The sheriff pulled ${nm} and everyone in the car.`, 3000);
        arrest();
      }, 50);
    }
  }
}

// you got busted: anyone riding with you is told
function aidTellRiders() {
  try {
    const rs = myRiders();
    if (rs.length) {
      AID.bz = { n: Date.now() % 1e9, to: rs.map(p => p.presence.sid), at: Date.now() };
      MP.lastSent = '';
    }
  } catch (e) {}
}
