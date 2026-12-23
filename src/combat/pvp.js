// Player versus player

// ---- Player vs player punching: on/off switch, forced on while carrying drugs ----
S.pvp = (() => {
  try {
    return localStorage.gtaPvp == '1';
  } catch (e) {
    return false;
  }
})();
function heistSafe() {
  try {
    return !!(H.job || S.place == 'vhall' || S.hLoot > 0 || S.hw);
  } catch (e) {
    return false;
  }
}
function pvpOn() {
  return S.drugs > 0 || (!!S.pvp && !heistSafe());
}
function togglePvp() {
  if (heistSafe() && !(S.drugs > 0)) {
    toast('PvP is off while you’re on a heist. It comes back when the job is done.', 2800);
    return;
  }
  if (S.drugs > 0 && S.pvp == false) {
    toast('PvP stays on while you’re carrying drugs.', 2600);
    return;
  }
  if (S.drugs > 0 && S.pvp) {
    S.pvp = false;
    try {
      localStorage.gtaPvp = '0';
    } catch (e) {}
    toast('PvP will switch off once you stop carrying drugs.', 2800);
    pvpBtn();
    hud();
    return;
  }
  S.pvp = !S.pvp;
  try {
    localStorage.gtaPvp = S.pvp ? '1' : '0';
  } catch (e) {}
  MP.lastSent = '';
  toast(
    S.pvp
      ? 'PvP is on. Other players with PvP on can fight you.'
      : 'PvP is off. Players can’t punch you unless you carry drugs.',
    2800,
  );
  snd(S.pvp ? 520 : 330, 0.12);
  pvpBtn();
  hud();
}
function pvpBtn() {
  const b = $('pvpb');
  if (b)
    b.textContent = pvpOn()
      ? S.drugs > 0 && !S.pvp
        ? 'PvP: on (carrying drugs)'
        : 'PvP: on · tap to turn off'
      : heistSafe() && S.pvp
        ? 'PvP: paused during the heist'
        : 'PvP: off · tap to turn on';
}
(() => {
  const m = $('mutes');
  if (!m) return;
  const b = document.createElement('button');
  b.id = 'pvpb';
  b.type = 'button';
  b.style.cssText =
    'margin-top:12px;width:100%;min-height:46px;border-radius:9px;font-weight:800;background:#f3d9d9;color:#7a1214;box-shadow:inset 0 0 0 2px #7a1214';
  b.onclick = togglePvp;
  m.insertAdjacentElement('afterend', b);
  pvpBtn();
})();
addEventListener('keydown', e => {
  if (e.code == 'KeyP' && !e.repeat && S.mode != 'title' && !open) togglePvp();
});
let lastPvpNag = 0;
function pvpPunch() {
  if (!MP.room) return false;
  const fx = -Math.sin(S.yaw),
    fz = -Math.cos(S.yaw);
  let best = null,
    bd = wpn().range + 1.2;
  for (const p of MP.peers.values()) {
    const pr = p.presence,
      g = pr && pr.g,
      o = p.obj;
    if (!g || !o || g.m != 'w' || !pr.sid) continue;
    const dx = o.x - S.x,
      dz = o.z - S.z,
      d = Math.hypot(dx, dz);
    if (d < bd && Math.abs(o.y - S.y) < 1.8 && (dx * fx + dz * fz) / (d || 1) > 0.3) {
      bd = d;
      best = p;
    }
  }
  if (!best) return false;
  const nm = nameOf(best);
  if (!pvpOn()) {
    if (performance.now() - lastPvpNag > 2500) {
      lastPvpNag = performance.now();
      toast('Turn PvP on (P, or in the chat window) to fight other players.', 2600);
    }
    return true;
  }
  if (!best.presence.pv) {
    if (performance.now() - lastPvpNag > 2500) {
      lastPvpNag = performance.now();
      toast(`${nm} has PvP off.`, 2000);
    }
    return true;
  }
  MP.hitN = (MP.hitN || 0) + 1;
  MP.hit = { to: best.presence.sid, n: MP.hitN, at: Date.now(), w: S.weapon };
  MP.lastSent = '';
  try {
    mpSend();
  } catch (e) {}
  S.punchT = Math.max(0.6, wpn().cd);
  snd(wpn().sound || 120, 0.12, 'square', 0.1);
  return true;
}
function pvpSendExtra(o) {
  try {
    visitSend(o);
  } catch (e) {}
  try {
    aidSend(o);
  } catch (e) {}
  if (GP.n) o.gp = GP.n;
  try {
    crewSend(o);
  } catch (e) {}
  o.pv = pvpOn() ? 1 : 0;
  o.hp = Math.round(S.hp);
  o.w = S.weapon;
  o.dr = S.drugs > 0 ? 1 : 0;
  if (MP.hit) o.hit = MP.hit;
  if (MP.hc) o.hc = MP.hc;
  if (MP.hz) o.hz = MP.hz;
  if (MP.hj) o.hj = MP.hj;
  if (MP.drop) o.drop = MP.drop;
  if (MP.took) o.took = MP.took;
}
function pvpRecv(p, o, nm) {
  const pr = p.presence;
  if (!pr) return;
  try {
    visitRecv(p, pr);
  } catch (e) {
    console.warn('visit', e);
  }
  try {
    aidRecv(p, pr);
  } catch (e) {
    console.warn('aid', e);
  }
  try {
    heistRecv(p, pr);
  } catch (e) {}
  try {
    peerPopTick(o, pr, 1 / 60);
  } catch (e) {}
  try {
    crewRecv(p, pr);
  } catch (e) {
    console.warn('crew', e);
  }
  if (!o.pvS) {
    o.pvS = label('PvP', '#c0181b');
    o.pvS.scale.multiplyScalar(0.42);
    o.g.add(o.pvS);
    o.pbang = label('!', '#c0181b');
    o.pbang.scale.multiplyScalar(0.36);
    o.pbang.visible = false;
    o.g.add(o.pbang);
  }
  o.pvS.visible = !!pr.pv && !!pr.g && pr.g.m == 'w';
  o.pvS.position.y = o.lb.position.y + 0.58;
  o.pbang.position.y = o.lb.position.y - 0.5;
  const h = pr.hit;
  if (o.hitN === undefined) o.hitN = h ? h.n : null;
  else if (h && h.n !== o.hitN) {
    o.hitN = h.n;
    if (h.to == MP.sid) pvpIncoming(p, o, nm);
  }
  const d = pr.drop;
  if (d && d.id && d.id !== o.dropId) {
    o.dropId = d.id;
    pvpSpawnDrop(d, nm);
  }
  if (pr.took && pr.took !== o.took) {
    o.took = pr.took;
    pvpRemoveDrop(pr.took);
  }
  try {
    pvpVisual(p, o, pr);
  } catch (e) {}
}
function pvpIncoming(p, o, nm) {
  if (S.mode != 'walk' || !pvpOn() || crewHas(p)) return;
  o.pbang.visible = true;
  snd(330, 0.12, 'triangle', 0.06);
  setTimeout(() => {
    o.pbang.visible = false;
    if (S.mode != 'walk') return;
    const dx = o.x - S.x,
      dz = o.z - S.z,
      d = Math.hypot(dx, dz) || 1;
    if (d > 4.6) return;
    const facing = (dx * -Math.sin(S.yaw) + dz * -Math.cos(S.yaw)) / d > 0.3;
    if (isBlock() && facing) {
      snd(950, 0.06, 'square', 0.09);
      stamHit((p.presence.hit || {}).w || 'fists');
      if (!S.gb) toast(`Blocked ${nm}!`, 900);
      return;
    }
    S.koBy = nm;
    S.koT = performance.now();
    const hw = WEAPONS[(p.presence.hit || {}).w] || WEAPONS.fists;
    playerHurt((hw.dmg * 0.7 + Math.random() * 4) * FIGHT_HURT);
  }, 480);
}
function pvpSpawnDrop(d, nm) {
  if (LOOT.some(L => L.net == d.id)) return;
  const m = pkgMesh(),
    y = ground(d.x, d.z);
  m.position.set(d.x, y + 0.02, d.z);
  LOOT.push({ x: d.x, z: d.z, y, n: d.n, m, net: d.id, mx: d.mx && typeof d.mx == 'object' ? d.mx : null });
  if (Math.hypot(d.x - S.x, d.z - S.z) < 40)
    toast(`${nm} got knocked out and dropped ${d.n} package${d.n > 1 ? 's' : ''}!`, 3000);
}
function pvpRemoveDrop(id) {
  const i = LOOT.findIndex(L => L.net == id);
  if (i >= 0) {
    world.remove(LOOT[i].m);
    LOOT.splice(i, 1);
  }
}
function pvpKOdrop() {
  if (!S.koBy || performance.now() - S.koT > 1500) return null;
  const n = S.drugs;
  if (n > 0) {
    MP.drop = {
      id: Math.random().toString(36).slice(2, 10),
      x: +S.x.toFixed(1),
      z: +S.z.toFixed(1),
      n,
      mx: { w: DK.on.w, c: DK.on.c, m: DK.on.m },
      at: Date.now(),
    };
    MP.lastSent = '';
  }
  const by = S.koBy;
  S.koBy = null;
  return { by, n };
}
