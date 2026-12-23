// The barge job: deckhands and boats shared with the crew

// ---- crew sync: the crew leader's game runs the deckhands and the Coast Guard; everyone else mirrors it
const BF_STC = { idle: 0, patrol: 0, chase: 1, wind: 2, recover: 3, stun: 4, ko: 5, home: 6 },
  BF_STN = ['patrol', 'chase', 'wind', 'recover', 'stun', 'ko', 'home'];
function bfSyncOn() {
  return BF.on && crewOn() && crewPeers().length > 0;
}
function bfSlave() {
  return bfSyncOn() && crewMember();
}
function bfSnapFoes() {
  return BG.foes.map(f => {
    const ko = !FOES.includes(f) || f.st == 'ko',
      P = bgPartAt(f.x, f.z) || f.bg.p,
      FF = bgF(P),
      l = bgLocal(f.x, f.z, FF);
    return [
      P == 'A' ? 1 : 0,
      +l[0].toFixed(2),
      +l[1].toFixed(2),
      +(f.h - FF.h).toFixed(2),
      ko ? 5 : BF_STC[f.nst || f.st] || 0,
      Math.max(0, Math.round(f.hp)),
      f.tgtSid || '',
      f.strike | 0,
      f.dis ? 1 : 0,
    ];
  });
}
// a crew member's game: pose, state and health come from the leader; this player's own eyes still decide if a deckhand sees them
function bfSlaveFoe(f, b, F, dt) {
  if (!bfSlave()) return false;
  const sn = BF.snap,
    i = BG.foes.indexOf(f),
    q = sn && sn[i];
  if (!q) return true;
  const FF = bgF(q[0] ? 'A' : 'T'),
    w = bgWorld(q[1], q[2], FF),
    st = BF_STN[q[4]] || 'patrol';
  f.nst = st;
  if (st == 'ko') {
    if (f.st != 'ko') {
      f.remoteKO = 1;
      foeKO(f);
    }
    return true;
  }
  if (f.st == 'ko') return true;
  const far = Math.hypot(w[0] - f.x, w[1] - f.z) > 6,
    k = far ? 1 : Math.min(1, dt * 10);
  f.x = lerp(f.x, w[0], k);
  f.z = lerp(f.z, w[1], k);
  f.y = BGD;
  const hh = q[3] + FF.h;
  f.h += Math.atan2(Math.sin(hh - f.h), Math.cos(hh - f.h)) * Math.min(1, dt * 10);
  f.st = 'patrol';
  f.m.bang.visible = st == 'wind';
  f.m.arm.rotation.x = lerp(f.m.arm.rotation.x, st == 'wind' ? 1.4 : 0, Math.min(1, dt * 12));
  if (Math.abs((f.hp | 0) - q[5]) > 0) {
    f.hp = q[5];
    foeBar(f);
  }
  f.dis = q[8] ? f.dis || {} : null;
  // a swing aimed at me lands in my game
  const sk = q[7] | 0;
  if (f.lastStrike == null) f.lastStrike = sk;
  if (sk > f.lastStrike) {
    f.lastStrike = sk;
    if (q[6] === MP.sid && S.mode == 'walk' && Math.hypot(S.x - f.x, S.z - f.z) < 2.6) {
      if (isBlock()) snd(300, 0.1, 'square', 0.08);
      else
        try {
          playerHurt(f.dmg || 14);
        } catch (e) {}
    }
  }
  // quiet runs: the alert bar fills from what this deckhand can see of me
  if (!BF.al && st == 'patrol') {
    let seen = false,
      pd = 99;
    if (S.mode == 'walk' && Math.abs(S.y - BGD) < 2.5 && !bfInside() && !f.dis) {
      const px = S.x - f.x,
        pz = S.z - f.z;
      pd = Math.hypot(px, pz);
      if (pd < 11) {
        const fa = Math.cos(Math.atan2(px, pz) - f.h);
        seen = ((pd < 3 && fa > -0.5) || fa > 0.35) && bgSight(f.x, f.z, S.x, S.z);
      }
    }
    if (seen) {
      const rate = pd < 1.8 ? 1.6 : 0.15 + 0.55 * clamp(1 - (pd - 3) / 8, 0, 1) + (pd < 3 ? 0.3 : 0);
      f.sus = (f.sus || 0) + rate * dt;
      f.susT = 0;
    } else if (f.sus) {
      f.susT = (f.susT || 0) + dt;
      if (f.susT > 1) f.sus = Math.max(0, f.sus - 0.3 * dt);
    }
    bgSusBar(f);
    if (f.sus >= 1) {
      f.sus = 0;
      bgSusBar(f);
      bargeAlarm(f);
    }
  } else if (f.sus) {
    f.sus = 0;
    bgSusBar(f);
  }
  foePlace(f);
  return true;
}
// hits and knockouts in a crew member's game go to the leader, who owns the deckhands' health
function bfFoeHit(f, dmg) {
  if (f.bg && bfInside()) {
    BF.blown = 1;
    crewEv('bfb', 1);
    bfAlarm('The new deckhand just jumped one of the crew.');
  }
  if (!bfSlave()) return;
  if (f.dgi != null) {
    crewEv('bdg', f.dgi + '|' + Math.round(dmg) + '|' + MP.sid);
    return;
  }
  if (!f.bg) return;
  const i = BG.foes.indexOf(f);
  if (i >= 0) crewEv('bdh', i + '|' + Math.round(dmg) + '|' + MP.sid);
}
function bfFoeKO(f) {
  if (!bfSlave() || f.remoteKO || !f.bg) return;
  const i = BG.foes.indexOf(f);
  if (i >= 0) crewEv('bdo', i);
}
function bfLeadHit(i, dmg, sid) {
  const f = BG.foes[i];
  if (!f || !FOES.includes(f) || f.st == 'ko') return;
  f.hp -= dmg;
  foeBar(f);
  if (f.hp <= 0) {
    foeKO(f);
    return;
  }
  f.aggro = sid;
  f.aggroT = performance.now() + 20000;
  if (f.st == 'patrol' || f.st == 'idle') {
    f.sus = 0;
    bgSusBar(f);
  }
}
// ---- the coal dock guards (inside man), run by the leader's game the same way
function bfLeadDockHit(i, dmg, sid) {
  const g = BF.dock && BF.dock[i];
  if (!g || !FOES.includes(g) || g.st == 'ko') return;
  g.hp -= dmg;
  foeBar(g);
  if (g.hp <= 0) {
    foeKO(g);
    return;
  }
  g.aggro = sid;
  g.aggroT = performance.now() + 20000;
  if (g.st == 'idle' || g.st == 'home') {
    g.st = 'patrol';
    g.peer = sid;
  }
}
// the leader's game: a dock guard goes after a crew mate who walks up on him or hits him
function bfDockLead(dt) {
  const now = performance.now();
  for (const g of BF.dock) {
    if (!FOES.includes(g) || g.st == 'ko') {
      g.nst = null;
      continue;
    }
    if (g.st != 'patrol') {
      g.peer = null;
      g.nst = null;
      g.tgtSid = g.st == 'idle' || g.st == 'home' ? '' : MP.sid;
      if (g.st == 'idle' || g.st == 'home') {
        let best = null,
          bd = 12;
        for (const p of crewPeers()) {
          const o = p.obj,
            sid = p.presence && p.presence.sid;
          if (!o || o.car || o.x == null || !sid) continue;
          const d = Math.hypot(o.x - g.x, o.z - g.z);
          if (d < bd && Math.abs((o.y || 0) - g.y) < 4) {
            bd = d;
            best = sid;
          }
        }
        if (g.aggro && now < g.aggroT) best = g.aggro;
        if (best) {
          g.st = 'patrol';
          g.peer = best;
          if (!g.g.yelled) {
            g.g.yelled = 1;
            snd(200, 0.2, 'sawtooth', 0.05);
          }
        }
      }
      if (g.st != 'patrol') continue;
    }
    const p = g.peer && peerBySid(g.peer),
      o = p && p.obj;
    if (!o || o.car || o.x == null || Math.hypot(o.x - g.x, o.z - g.z) > 28) {
      g.peer = null;
      g.nst = null;
      g.pw = 0;
      g.pr = 0;
      g.st = 'home';
      g.m.bang.visible = false;
      continue;
    }
    const dx = o.x - g.x,
      dz = o.z - g.z,
      d = Math.hypot(dx, dz) || 0.01;
    g.h = Math.atan2(dx, dz);
    g.tgtSid = g.peer;
    if (d < 1.9) {
      if (!(g.pw > 0) && !(g.pr > 0)) g.pw = g.wind || 0.55;
      if (g.pw > 0) {
        g.pw -= dt;
        g.nst = 'wind';
        if (g.pw <= 0) {
          g.pw = 0;
          g.pr = g.rec || 1;
          g.strike = (g.strike | 0) + 1;
          snd(160, 0.08, 'square', 0.04);
        }
      } else if (g.pr > 0) {
        g.pr -= dt;
        g.nst = 'recover';
      }
    } else {
      g.pw = 0;
      g.pr = 0;
      g.nst = 'chase';
      const st = Math.min(d - 1.5, (g.spd || 4.4) * dt);
      if (st > 0) {
        g.x += (dx / d) * st;
        g.z += (dz / d) * st;
      }
    }
    g.m.bang.visible = g.nst == 'wind';
    g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, g.nst == 'wind' ? 1.4 : 0, Math.min(1, dt * 12));
  }
}
function bfSnapDock() {
  return BF.dock.map(g => {
    const ko = !FOES.includes(g) || g.st == 'ko',
      st = g.st == 'patrol' ? g.nst || 'chase' : g.st;
    return [
      +g.x.toFixed(2),
      +g.z.toFixed(2),
      +(g.y || 0).toFixed(2),
      +g.h.toFixed(2),
      ko ? 5 : st == 'idle' || st == 'home' ? (st == 'home' ? 6 : 0) : BF_STC[st] || 1,
      Math.max(0, Math.round(g.hp)),
      g.tgtSid || '',
      g.strike | 0,
    ];
  });
}
// a crew member's game mirrors the leader's dock guards
function bfDockSlave(dt) {
  const sn = BF.dsnap;
  if (!sn) return;
  BF.dock.forEach((g, i) => {
    const q = sn[i];
    if (!q || !FOES.includes(g)) return;
    if (q[4] == 5) {
      if (g.st != 'ko') {
        g.koRemote = 1;
        g.koSent = 1;
        foeKO(g);
      }
      return;
    }
    if (g.st == 'ko') return;
    const st = BF_STN[q[4]] || 'patrol',
      far = Math.hypot(q[0] - g.x, q[1] - g.z) > 6,
      k = far ? 1 : Math.min(1, dt * 10);
    g.x = lerp(g.x, q[0], k);
    g.z = lerp(g.z, q[1], k);
    g.y = q[2];
    g.h += Math.atan2(Math.sin(q[3] - g.h), Math.cos(q[3] - g.h)) * Math.min(1, dt * 10);
    g.st = 'patrol';
    g.m.bang.visible = st == 'wind';
    g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, st == 'wind' ? 1.4 : 0, Math.min(1, dt * 12));
    if ((g.hp | 0) != q[5]) {
      g.hp = q[5];
      foeBar(g);
    }
    const sk = q[7] | 0;
    if (g.lastStrike == null) g.lastStrike = sk;
    if (sk > g.lastStrike) {
      g.lastStrike = sk;
      if (q[6] === MP.sid && S.mode == 'walk' && Math.hypot(S.x - g.x, S.z - g.z) < 2.6) {
        if (isBlock()) snd(300, 0.1, 'square', 0.08);
        else
          try {
            playerHurt(g.dmg || 14);
          } catch (e) {}
      }
    }
  });
}
// ---- the Coast Guard, mirrored the same way
function bfCgMake(x, z, h) {
  const o = addCar('cgb', '#f2f2f0', x, z, h, false);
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
  return o;
}
function bfCgSlave(dt) {
  const C = BF.cgs;
  if (!C) return;
  const a = C.a || [];
  if (!a.length && BF.cg.length && performance.now() - C.t < 3000) {
    for (const c of BF.cg) bfCgRemove(c);
    BF.cg = [];
    return;
  }
  while (BF.cg.length < a.length) {
    const q = a[BF.cg.length];
    BF.cg.push(bfCgMake(q[0], q[1], q[2]));
  }
  while (BF.cg.length > a.length) bfCgRemove(BF.cg.pop());
  let close = false;
  BF.cg.forEach((c, i) => {
    const q = a[i];
    if (c === S.car) return;
    const far = Math.hypot(q[0] - c.x, q[1] - c.z) > 30,
      k = far ? 1 : Math.min(1, dt * 6);
    c.x = lerp(c.x, q[0], k);
    c.z = lerp(c.z, q[1], k);
    c.h += Math.atan2(Math.sin(q[2] - c.h), Math.cos(q[2] - c.h)) * Math.min(1, dt * 6);
    c.v = q[3];
    boatPose(c, dt);
    if (c.lb) c.lb.visible = ((performance.now() / 250) | 0) % 2 == 0;
    if (Math.hypot(S.x - c.x, S.z - c.z) < 9) close = true;
  });
  const slow = S.wanted > 0 && !bfOnBarge() && (S.mode == 'walk' || (S.car && Math.abs(S.car.v) < 3));
  BF.cgHold = close && slow ? (BF.cgHold || 0) + dt : 0;
  if (BF.cgHold > 3) {
    BF.cgHold = 0;
    try {
      arrest();
    } catch (e) {}
  }
}
