// Riding in another player's car

// ---- main loop
// ---- Riding together: passengers in another player's car ----
if (!MP.sid)
  MP.sid = typeof MP.me == 'string' && /^[a-z0-9]{6,14}$/.test(MP.me) ? MP.me : Math.random().toString(36).slice(2, 12);
// seat offsets as [side * car width, forward * car length]; driver sits on the +x side
const SEATS = {
  sedan: [
    [-0.24, 0.04],
    [0.24, -0.2],
    [-0.24, -0.2],
  ],
  suv: [
    [-0.25, 0.04],
    [0.25, -0.2],
    [-0.25, -0.2],
  ],
  van: [
    [-0.24, 0.12],
    [0.24, -0.15],
    [-0.24, -0.15],
  ],
  pickup: [
    [-0.24, 0.1],
    [0.24, -0.3],
    [-0.24, -0.3],
  ],
  ridgeback: [
    [-0.22, 0.05],
    [0.22, -0.09],
    [-0.22, -0.09],
  ],
  bus: [
    [-0.3, 0.33],
    [0.3, 0.15],
    [-0.3, 0.15],
  ],
  sport: [[-0.24, -0.02]],
  muscle: [[-0.24, -0.02]],
  kestrel: [[-0.24, -0.02]],
  pamborini: [[-0.2, 0]],
  rugatti: [[-0.19, 0]],
  // bikes: one passenger, right behind the rider
  moto: [[0, -0.18]],
  dirt: [[0, -0.18]],
};
const seatsOf = k => SEATS[k] || SEATS.sedan;
function seatPos(p, i) {
  const K = KINDS[p.k] || KINDS.sedan,
    q = seatsOf(p.k)[i] || seatsOf(p.k)[0],
    s = Math.sin(p.h),
    c = Math.cos(p.h),
    sd = q[0] * K.w,
    fw = q[1] * K.l;
  return [p.x + c * sd + s * fw, p.z - s * sd + c * fw];
}
function peerBySid(sid) {
  for (const p of MP.peers.values()) if (p.presence && p.presence.sid == sid) return p;
  return null;
}
function hostPose(sid) {
  if (sid == MP.sid) {
    if (S.mode == 'drive' && S.car) {
      const o = S.car;
      return { x: o.x, y: o.y, z: o.z, h: o.h, k: o.k, v: Math.abs(o.v) };
    }
    return null;
  }
  const p = peerBySid(sid),
    g = p && p.presence && p.presence.g;
  if (!p || !p.obj || !g || g.m != 'd' || !KINDS[g.k]) return null;
  const o = p.obj;
  return { x: o.x, y: o.y, z: o.z, h: o.h, k: g.k, v: Math.hypot(+g.vx || 0, +g.vz || 0), p };
}
function seatTaken(sid, i) {
  for (const p of MP.peers.values()) {
    const g = p.presence && p.presence.g;
    if (g && g.m == 'r' && g.rd == sid && (g.st | 0) == i) return p;
  }
  return null;
}
function freeSeat(sid, k) {
  const n = seatsOf(k).length;
  for (let i = 0; i < n; i++) if (!seatTaken(sid, i)) return i;
  return -1;
}
function rideOffer() {
  if (!MP.room) return null;
  for (const p of MP.peers.values()) {
    const g = p.presence && p.presence.g;
    if (!g || g.m != 'd' || !p.obj || !p.obj.car || !p.presence.sid) continue;
    if (Math.hypot(p.obj.x - S.x, p.obj.z - S.z) > 4.4) continue;
    const nm = nameOf(p),
      sp = Math.hypot(+g.vx || 0, +g.vz || 0);
    if (sp > 3) return [`${nm} is moving`, () => toast(`Wait for ${nm} to stop.`)];
    const i = freeSeat(p.presence.sid, g.k);
    if (i < 0) return [`${nm}'s car is full`, () => toast(`No empty seats in ${nm}'s ${KINDS[g.k].n}.`)];
    return [`Ride with ${nm}`, () => rideIn(p.presence.sid, i, nm)];
  }
  return null;
}
function rideIn(sid, i, nm) {
  if (S.wanted) {
  }
  S.mode = 'ride';
  S.ride = { sid, st: i, lost: 0, nm: nm || 'them' };
  S.yaw = 0;
  S.pitch = 0;
  S.lk = 0;
  MP.lastSent = '';
  snd(520, 0.08);
  const pg = peerBySid(sid),
    bike = pg && pg.presence.g && ['moto', 'dirt'].includes(pg.presence.g.k);
  toast(
    bike
      ? `You hopped on behind ${nm}. Tap Get out (or E) to leave.`
      : i == 0
        ? `You hopped in up front with ${nm}. Tap Get out (or E) to leave.`
        : `You hopped in the back with ${nm}. Tap Get out (or E) to leave.`,
    3500,
  );
  hud();
}
function rideOut(force, msg) {
  const r = S.ride;
  if (!r) return;
  const p = hostPose(r.sid),
    bail = !force && p && Math.abs(p.v) > 9 ? Math.abs(p.v) : 0;
  if (p) {
    const K = KINDS[p.k] || KINDS.sedan,
      q = seatsOf(p.k)[r.st] || [0.3, 0],
      sg = q[0] < 0 ? -1 : 1,
      [x, z] = seatPos(p, r.st),
      s = Math.sin(p.h),
      c = Math.cos(p.h),
      w = K.w / 2 + 0.8;
    [S.x, S.z] = hit(x + c * sg * w, z - s * sg * w, 0.35, p.y);
    S.y = ground(S.x, S.z, p.y + 1);
    S.yaw = p.h + PI;
  } else {
    [S.x, S.z] = hit(S.x + 1.5, S.z, 0.35, S.y);
    S.y = ground(S.x, S.z, S.y + 1);
  }
  const isB = p && KINDS[p.k] && KINDS[p.k].boat,
    BB = isB ? bgBoardSpot(S.x, S.z) : null;
  if (BB) {
    S.x = BB[0];
    S.z = BB[1];
    S.y = BB[2];
    S.yaw = p.h;
  } else if (isB || ground(S.x, S.z, S.y + 2) < -0.3) {
    const L = boatLanding({ x: S.x, z: S.z });
    if (L) {
      S.x = L[0];
      S.z = L[1];
      S.y = L[2];
    } else {
      const sh = shoreNear(S.x, S.z);
      if (sh) {
        S.x = sh[0];
        S.z = sh[1];
        S.y = ground(sh[0], sh[1]);
      }
      msg = (msg ? msg + ' ' : '') + 'You swam to shore.';
    }
  }
  S.mode = 'walk';
  S.ride = null;
  S.pitch = 0;
  MP.lastSent = '';
  if (msg) toast(msg, 3000);
  if (bail) {
    playerHurt(Math.min(45, Math.round((bail - 8) * 1.3)));
    toast('You bailed out at speed!', 2200);
  }
  hud();
}
function rideStep(dt) {
  const r = S.ride,
    p = hostPose(r.sid);
  if (!p) {
    const hp = peerBySid(r.sid);
    r.lost += dt;
    if (hp && hp.presence.g && hp.presence.g.m != 'd') {
      rideOut(true, `${r.nm} got out, so you did too.`);
      return;
    }
    if (r.lost > 3) {
      rideOut(true, `You lost your ride with ${r.nm}.`);
      return;
    }
    cam.position.set(S.x, S.y + 1.6, S.z);
    cam.rotation.set(S.pitch, S.yaw, 0);
    return;
  }
  r.lost = 0;
  const t = seatTaken(r.sid, r.st);
  if (t && String(t.presence.sid) < MP.sid) {
    const i = freeSeat(r.sid, p.k);
    if (i < 0) {
      rideOut(true, 'Someone else grabbed that seat.');
      return;
    }
    r.st = i;
    MP.lastSent = '';
  }
  if (r.st >= seatsOf(p.k).length) {
    rideOut(true, 'That car doesn’t have room for you.');
    return;
  }
  const [x, z] = seatPos(p, r.st);
  S.x = x;
  S.z = z;
  S.y = p.y + 0.35;
  S.rh = p.h;
  S.lk = Math.max(0, (S.lk || 0) - dt);
  if (!S.lk && p.v > 2) {
    S.yaw *= Math.exp(-dt * 3);
    S.pitch *= Math.exp(-dt * 3);
  }
  S.pitch = clamp(S.pitch, -0.9, 0.35);
  const dist = p.k == 'bus' ? 13 : (KINDS[p.k] && KINDS[p.k].cam) || 7.6,
    ca = p.h + S.yaw,
    hgt = 2.9 + ((KINDS[p.k] && KINDS[p.k].camy) || 0) - S.pitch * 6;
  cp.set(p.x - Math.sin(ca) * dist, 0, p.z - Math.cos(ca) * dist);
  cp.y = Math.max(p.y + hgt, ground(cp.x, cp.z, p.y + 3) + 1);
  const k = Math.min(1, dt * 9);
  if (cam.position.distanceTo(cp) > 40) cam.position.copy(cp);
  else cam.position.lerp(cp, k);
  cam.lookAt(p.x, p.y + 1.4, p.z);
}
// how other players draw someone who is riding
function rideDraw(p, o, g, nm) {
  if (g.m == 'r') {
    const hp = hostPose(g.rd);
    if (hp) {
      const q = seatPos(hp, g.st | 0);
      o.x = q[0];
      o.z = q[1];
      o.y = hp.y + 0.2;
      o.h = hp.h;
    }
  }
}
function rideDraw2(p, o, g, nm) {
  const r = g.m == 'r';
  o.g.children[0].visible = !o.car && !r;
  o.lb.position.y = o.car ? 3.2 : r ? 3.0 + 0.5 * ((g.st | 0) + 1) : 2.45;
  const mine = r && g.rd == MP.sid;
  if (mine && !o.withMe) {
    o.withMe = 1;
    if (S.mode == 'drive') {
      toast(`${nm} hopped in your car.`, 2500);
      snd(520, 0.08);
    }
  } else if (!mine && o.withMe) {
    o.withMe = 0;
    if (S.mode == 'drive') toast(`${nm} got out.`, 2000);
  }
}
