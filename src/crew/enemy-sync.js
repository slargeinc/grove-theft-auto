// Heist-setup enemies shared between crew members

// ---- crew sync for heist-setup enemies: the Village Hall guard, the Vertiv workers, the road crew, the marina guys,
// the mine security, the Pine Crest boys and the cable tech. One crew member's game runs each group (the one nearby
// with the lowest id), everyone else mirrors it, and everyone's hits go to that game.
const MSG = {
  vh: () => (VS.g ? [VS.g] : []),
  vt: () => VTS.w || [],
  wz: () => WZ.crew || [],
  mar: () => MAR.foes || [],
  zm: () => ZMINE.foes || [],
  ps: () => PSTASH.foes || [],
  cv: () => (CVAN.tech ? [CVAN.tech] : []),
};
const MSH = {};
function msHostSid(sg) {
  const c = MSH[sg],
    now = performance.now();
  if (c && now - c.t < 150) return c.sid;
  const L = (MSG[sg] || (() => []))().filter(f => f && FOES.includes(f));
  let sid = MP.sid;
  if (L.length && crewOn()) {
    const room = sg == 'vh',
      a = L[0].post || L[0],
      cand = [];
    if (room ? S.place == 'vhall' : S.mode != 'in' && Math.hypot(S.x - a.x, S.z - a.z) < 190) cand.push(MP.sid);
    for (const p of crewPeers()) {
      const g = p.presence && p.presence.g;
      if (!g) continue;
      if (room ? g.m == 'i' && g.pl == 'vhall' : g.m != 'i' && Math.hypot(g.x - a.x, g.z - a.z) < 190)
        cand.push(p.presence.sid);
    }
    cand.sort();
    sid = cand[0] || MP.sid;
  }
  MSH[sg] = { t: now, sid };
  return sid;
}
const msHost = sg => !crewOn() || msHostSid(sg) === MP.sid;
// on the game running them: the nearest crew member these enemies can go after (you included)
function msTarget(f, R) {
  let best = null,
    bd = 1e9;
  const here = R ? S.mode == 'in' && S.place == 'vhall' : S.mode == 'walk';
  if (here) {
    const x = R ? S.ix : S.x,
      z = R ? S.iz : S.z,
      d = Math.hypot(x - f.x, z - f.z);
    best = { me: 1, x, z };
    bd = d;
  }
  try {
    for (const p of crewPeers()) {
      const g = p.presence && p.presence.g,
        o = p.obj;
      if (!g) continue;
      let x, z;
      if (R) {
        if (!(g.m == 'i' && g.pl == 'vhall' && typeof g.ix == 'number')) continue;
        x = g.ix;
        z = g.iz;
      } else {
        if (g.m != 'w' || !o) continue;
        x = o.x;
        z = o.z;
      }
      let d = Math.hypot(x - f.x, z - f.z);
      if (f.aggro === p.presence.sid && performance.now() < (f.aggroT || 0)) d -= 8;
      if (d < bd) {
        bd = d;
        best = { me: 0, x, z, sid: p.presence.sid };
      }
    }
  } catch (e) {}
  return best;
}
function msHitPeer(f, sid, dmg) {
  f.hitN = (f.hitN | 0) + 1;
  f.hitT = sid;
  f.hitD = Math.round(dmg);
}
function msSend(o) {
  if (!crewOn() || !crewPeers().length) return;
  let out = null;
  for (const sg in MSG) {
    const L = MSG[sg]().filter(f => f && f.si != null);
    if (!L.length || !msHost(sg)) continue;
    (out = out || {})[sg] = L.map(f => {
      const ko = !FOES.includes(f) || f.st == 'ko';
      return [
        f.si,
        +f.x.toFixed(2),
        +f.z.toFixed(2),
        +f.h.toFixed(2),
        ko ? 'ko' : f.st,
        Math.max(0, Math.round(f.hp)),
        +f.m.arm.rotation.x.toFixed(2),
        f.m.bang.visible ? 1 : 0,
        f.hitN | 0,
        f.hitT || '',
        f.hitD | 0,
      ];
    });
  }
  if (out) o.ms = out;
}
function msMirror(f, dt) {
  f.msm = 1;
  let q = null;
  try {
    const sid = msHostSid(f.sg),
      p = sid && sid !== MP.sid ? peerBySid(sid) : null,
      sn = p && p.presence && p.presence.ms && p.presence.ms[f.sg];
    if (Array.isArray(sn)) q = sn.find(e => e && e[0] === f.si);
  } catch (e) {}
  // my car runs one over: tell the game running him
  if (
    !f.room &&
    f.st != 'ko' &&
    !f.noCar &&
    S.mode == 'drive' &&
    S.car &&
    Math.abs(S.car.v) > 5 &&
    Math.hypot(S.car.x - f.x, S.car.z - f.z) < KINDS[S.car.k].l * 0.42 + 0.5
  ) {
    crewEv('msk', `${f.sg}|${f.si}`);
    foeKO(f, true);
    return;
  }
  if (!q) {
    foePlace(f);
    return;
  }
  if (q[4] == 'ko') {
    if (f.st != 'ko') {
      f.koRemote = 1;
      foeKO(f);
    }
    return;
  }
  if (f.st == 'ko') return;
  const far = Math.hypot(q[1] - f.x, q[2] - f.z) > 4,
    k = far ? 1 : Math.min(1, dt * 10);
  f.x = lerp(f.x, q[1], k);
  f.z = lerp(f.z, q[2], k);
  f.h += Math.atan2(Math.sin(q[3] - f.h), Math.cos(q[3] - f.h)) * Math.min(1, dt * 10);
  if (f.room) f.y = 0;
  else f.y = ground(f.x, f.z, f.y + 0.6);
  f.st = q[4];
  if (f.hp !== q[5]) {
    f.hp = q[5];
    try {
      foeBar(f);
    } catch (e) {}
  }
  f.m.arm.rotation.x = lerp(f.m.arm.rotation.x, q[6], Math.min(1, dt * 14));
  f.m.bang.visible = !!q[7];
  if ((q[8] | 0) !== (f.lHit | 0)) {
    const first = f.lHit == null;
    f.lHit = q[8] | 0;
    if (!first && q[9] === MP.sid && q[10] > 0) {
      playerHurt(q[10]);
      snd(60, 0.18, 'sine', 0.22);
    }
  } else if (f.lHit == null) f.lHit = q[8] | 0;
  foePlace(f);
}
// a crewmate hit one of these on their screen: the game running the group applies it
function msFoeHit(f, dmg, stun) {
  if (!f || f.sg == null || f.si == null || !crewOn() || msHost(f.sg)) return;
  crewEv('msh', `${f.sg}|${f.si}|${Math.round(dmg)}|${MP.sid}|${stun ? 1 : 0}`);
}
function msEv(k, a) {
  const [sg, si, dmg, sid, stun] = String(a).split('|');
  if (!MSG[sg] || !msHost(sg)) return;
  const f = MSG[sg]().find(x => x && x.si === +si);
  if (!f || !FOES.includes(f) || f.st == 'ko') return;
  if (k == 'msk') {
    foeKO(f, true);
    return;
  }
  f.hp -= +dmg || 0;
  try {
    foeBar(f);
  } catch (e) {}
  if (f.hp <= 0) {
    foeKO(f, false);
    return;
  }
  f.aggro = sid;
  f.aggroT = performance.now() + 20000;
  if (+stun) {
    f.st = 'stun';
    f.t = 2.5;
  } else if (f.st == 'idle' || f.st == 'home' || f.st == 'patrol') f.st = 'chase';
}
