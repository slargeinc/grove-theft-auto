// The barge job: the wheel, and the inside-man crane

// ---- Loud: the pilothouse key, then the wheel
function bfFreeMove(dt) {
  const T0 = BG.T;
  if (BF.helm === MP.sid) {
    const v = BF.thr,
      dh = -(BF.steer || 0) * dt * 0.09 * clamp(Math.abs(v) / 3, 0, 1);
    T0.h += dh;
    const nx = T0.x + Math.sin(T0.h) * v * dt,
      nz = T0.z + Math.cos(T0.h) * v * dt,
      bow = bgWorld(0, v >= 0 ? 93 : -57, { x: nx, z: nz, h: T0.h });
    if (tri(bow[0], bow[1]) < -2.2) {
      T0.x = nx;
      T0.z = nz;
    } else {
      BF.thr = 0;
      if (!BF.agT || performance.now() - BF.agT > 4000) {
        BF.agT = performance.now();
        snd(60, 0.5, 'sine', 0.15);
        toast('The tow scrapes bottom. Back off into deeper water.', 2600);
      }
    }
  } else {
    const r = BF.remT;
    if (r && performance.now() - r.t < 4000) {
      T0.x = lerp(T0.x, r.x, Math.min(1, dt * 3));
      T0.z = lerp(T0.z, r.z, Math.min(1, dt * 3));
      T0.h += Math.atan2(Math.sin(r.h - T0.h), Math.cos(r.h - T0.h)) * Math.min(1, dt * 3);
    }
  }
}
function bfHelmStep(dt, fx, fy) {
  BF.thr = clamp((BF.thr || 0) + fy * dt * 4, -3, BG.v * 2.8);
  BF.steer = clamp(fx, -1, 1);
  const T0 = BG.T,
    [px, pz] = bgWorld(0, -42.5);
  S.x = px;
  S.z = pz;
  S.y = BGD + 5.2;
  const ca = T0.h + S.yaw,
    dist = 58;
  cp.set(T0.x - Math.sin(ca) * dist, BGD + 24 - S.pitch * 20, T0.z - Math.cos(ca) * dist);
  const k = Math.min(1, dt * 4);
  if (cam.position.distanceTo(cp) > 80) cam.position.copy(cp);
  else cam.position.lerp(cp, k);
  const [lx, lz] = bgWorld(0, 30);
  cam.lookAt(lx, BGD + 2, lz);
  S.lk = Math.max(0, (S.lk || 0) - dt);
  if (!S.lk) {
    S.yaw *= Math.exp(-dt * 2);
    S.pitch *= Math.exp(-dt * 2);
  }
  if (!bfHelmStep.t || performance.now() - bfHelmStep.t > 500) {
    bfHelmStep.t = performance.now();
    const e = $('spd');
    if (e) e.textContent = Math.round(Math.abs(BF.thr) * 2.237);
  }
}
function bfOffer2() {
  if (
    BF.ap == 'inside' &&
    S.mode == 'walk' &&
    FENCE.dumpA &&
    !BF.fireUsed &&
    Math.hypot(S.x - FENCE.dumpA[0], S.z - FENCE.dumpA[1]) < 2.4
  )
    return ['Set the dumpster on fire', bfFire];
  if (S.mode == 'helm')
    return [
      'Leave the wheel',
      () => {
        const [x, z] = bgWorld(0, -36.6);
        S.mode = 'walk';
        S.x = x;
        S.z = z;
        S.y = BGD;
        S.yaw = BG.T.h + PI;
        BF.thr = Math.max(0, BF.thr);
        toast('You step out of the pilothouse. The tow keeps drifting on.', 2600);
      },
    ];
  if (BF.ap == 'loud' && S.mode == 'walk') {
    for (const f of BG.foes)
      if (f.bkey && f.st == 'ko' && FOES.includes(f) && Math.hypot(f.x - S.x, f.z - S.z) < 2.2)
        return [
          'Take the pilothouse key',
          () => {
            BF.key = 1;
            f.bkey = 0;
            crewEv('bfk', 1);
            snd(1300, 0.1, 'square', 0.06);
            toast('A brass key on a lanyard: PILOT HOUSE. Up the stairs on the towboat.', 3600);
          },
        ];
    if (bfAboard() && bgPartAt(S.x, S.z) == 'T') {
      const [lx, lz] = bgLocal(S.x, S.z);
      if (Math.abs(lx) < 2.2 && lz > -37.8 && lz < -35)
        return [
          'Take the wheel',
          () => {
            if (!BF.key) {
              toast('The pilothouse is locked. One of the deckhands has the key.', 3000);
              return;
            }
            if (BF.helm && BF.helm !== MP.sid) {
              toast('Somebody in your crew already has the wheel.', 2400);
              return;
            }
            BF.helm = MP.sid;
            BG.free = 1;
            BG.helm = MP.sid;
            BF.thr = BG.holding ? 0 : BG.v * 2.8;
            S.mode = 'helm';
            crewEv('bfh', MP.sid);
            snd(500, 0.2);
            toast(
              BF.open
                ? 'You’ve got the wheel. W and S for the throttle, A and D to steer. Take it to the fence at the old coal dock.'
                : 'You’ve got the wheel. Somebody still has to find the box, but steer for the fence at the old coal dock.',
              5000,
            );
          },
        ];
    }
  }
  if (
    BF.ap == 'inside' &&
    S.mode == 'walk' &&
    FENCE.crane &&
    Math.hypot(S.x - FENCE.crane[0], S.z - FENCE.crane[1]) < 3
  ) {
    if (BF.crane) return null;
    return [
      'Run the crane',
      () => {
        if (bfDockUp()) {
          toast('The dock guards are still up. They’ll shut the crane down. Take them out first.', 3000);
          return;
        }
        if (!BG.holding) {
          toast('Wait for the Ella Mae to tie up at the dock.', 2600);
          return;
        }
        if (!BF.open) {
          toast('The inside man hasn’t found the box yet.', 3000);
          return;
        }
        const t = Date.now();
        crewEv('bfc', t);
        bfCraneGo(t, true);
      },
    ];
  }
  return null;
}
function bfNext2(ax, az) {
  if (BF.ap == 'loud') {
    if (S.mode == 'helm')
      return {
        x: FENCE.tx,
        z: FENCE.tz,
        t: BF.open
          ? 'Steer the tow to the fence at the old coal dock.'
          : 'Steer for the coal dock. Someone still has to find the box.',
      };
    if (BF.open && !BF.key) {
      const f = BG.foes.find(f => f.bkey && FOES.includes(f));
      if (f)
        return {
          x: f.x,
          z: f.z,
          t:
            f.st == 'ko'
              ? 'Take the pilothouse key off the knocked-out deckhand.'
              : 'One of the deckhands has the pilothouse key. Knock him out and take it.',
        };
    }
    if (BF.open && BF.key && !BF.helm) {
      const [x, z] = bgWorld(0, -37);
      return { x, z, t: 'Take the wheel: the pilothouse door is at the front of the towboat’s house.' };
    }
    if (BF.helm)
      return { x: FENCE.tx, z: FENCE.tz, t: 'Hold the deck while your crew steers the tow to the coal dock.' };
    if (!bfAboard() && !BF.open)
      return {
        x: BG.T.x,
        z: BG.T.z,
        t: 'Catch the barge and storm it. No need to jam anything: the whole deck crew knows you’re coming. The box is on the front barge, and one deckhand has the pilothouse key.',
      };
    if (!BF.open) {
      const [ax, az] = bgWorld(0, 60, BG.A);
      return { x: ax, z: az, t: 'Blast the container locks on the front barge until you find the box.' };
    }
    if (!BF.key) {
      const [x, z] = bgWorld(0, -37);
      return { x, z, t: 'Get the pilothouse key: one of the deckhands has it.' };
    }
    {
      const [x, z] = bgWorld(0, -37);
      return { x, z, t: 'Take the wheel: the pilothouse door is at the front of the towboat’s house.' };
    }
  }
  if (BF.ap == 'inside') {
    if (BF.ins === MP.sid && !BF.open) {
      const [x, z] = bgWorld(0, 60, BG.A);
      return {
        x,
        z,
        t: `Cut the container locks on the front barge until you find the box, before the coal dock. Don’t let a deckhand see you, and don’t lay a hand on one: that brings the law. ${BF.fireT > 0 ? 'The deckhands are watching the fire: go now!' : 'Your crew can set a fire on the dock to pull them to the rail.'}`,
      };
    }
    if (BF.ins === MP.sid && !BF.open) {
    }
    if (BF.crane) return { x: FENCE.x, z: FENCE.z, t: 'Hold them off until the crane sets the box on the truck.' };
    if (bfDockUp()) {
      const g = BF.dock.find(f => FOES.includes(f) && f.st != 'ko');
      return {
        x: g ? g.x : FENCE.x,
        z: g ? g.z : FENCE.z,
        t: 'Take out the coal dock guards before the Ella Mae gets there. Keep it quick: if a fight drags on, one radios it in.',
      };
    }
    if (!BF.open && !BF.fireUsed && FENCE.dumpA)
      return {
        x: FENCE.dumpA[0],
        z: FENCE.dumpA[1],
        t:
          Math.hypot(BG.A.x - FENCE.dumpA[0], BG.A.z - FENCE.dumpA[1]) < 170
            ? 'The Ella Mae is close. Set the dumpster on fire: the deckhands will crowd the rail to watch, and your inside man can cut the lock.'
            : 'Wait by the dumpster on the wharf. When the Ella Mae gets close, set it on fire to pull the deckhands to the rail.',
      };
    if (FENCE.crane)
      return {
        x: FENCE.crane[0],
        z: FENCE.crane[1],
        t: BG.holding
          ? BF.open
            ? 'The Ella Mae is tied up. Run the fence’s crane!'
            : 'Wait for the inside man to find the box.'
          : 'Get to the fence’s crane at the old coal dock. The Ella Mae stops there for a crew change.',
      };
  }
  return null;
}
// ---- Inside man: the fence's crane lifts the box off at the coal dock
function bfCraneGo(t, mine) {
  if (BF.crane) return;
  BF.crane = { t, k: BF.idx };
  BG.hold && (BG.hold.dur = Math.max(BG.hold.dur, (Date.now() - BG.t0) / 1000 - (BG.hold.s - BG.s0) / BG.v + 26));
  if (mine) bfAlarm('A deckhand saw the crane hook a box that isn’t coming off here.');
  else {
    BF.al = 1;
  }
  const c = BG.cm[BF.idx];
  if (c) {
    c.updateWorldMatrix(true, false);
    const p = new T.Vector3(),
      q = new T.Quaternion(),
      sc = new T.Vector3();
    c.matrixWorld.decompose(p, q, sc);
    c.parent.remove(c);
    c.position.copy(p);
    c.quaternion.copy(q);
    world.add(c);
    BF.crane.from = p.clone();
    BF.crane.cm = c;
  }
}
function bfCraneTick(dt) {
  const C = BF.crane;
  if (!C || !C.cm) return;
  const u = clamp((Date.now() - C.t) / 20000, 0, 1),
    a = C.from,
    b = FENCE.bed,
    ph = u < 0.3 ? u / 0.3 : u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
  const hx = u < 0.3 ? a.x : u < 0.7 ? lerp(a.x, b[0], (u - 0.3) / 0.4) : b[0],
    hz = u < 0.3 ? a.z : u < 0.7 ? lerp(a.z, b[2], (u - 0.3) / 0.4) : b[2],
    y0 = u < 0.7 ? a.y : b[1];
  C.cm.position.set(hx, lerp(y0, 13, ph), hz);
  if (u >= 1 && !C.done) {
    C.done = 1;
    snd(120, 0.4, 'square', 0.1);
    bfArrive();
  }
}
// admin: a go-fast boat in the nearest open water, with you at the wheel
function admBoatHere() {
  let best = null,
    bd = 1e9;
  for (let r = 4; r <= 90 && !best; r += 2)
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * PI * 2,
        x = S.x + Math.sin(a) * r,
        z = S.z + Math.cos(a) * r;
      if (!boatWet('cig', x, z) || hit(x, z, 2.2, 0)[2]) continue;
      let ok = true;
      for (const q of [-4.2, 4.2])
        if (!boatWet('cig', x + Math.sin(a) * q, z + Math.cos(a) * q)) {
          ok = false;
          break;
        }
      if (!ok) continue;
      if (r < bd) {
        bd = r;
        best = [x, z, a];
      }
    }
  if (!best) {
    toast('No open water close enough. Get nearer to the river.', 2600);
    return;
  }
  if (S.car) exitCar();
  const o = addCar('cig', '#c8202c', best[0], best[1], best[2], false);
  o.y = 0;
  o.fuel = 100;
  boatPose(o, 0);
  S.mode = 'drive';
  S.car = o;
  S.place = null;
  S.x = o.x;
  S.z = o.z;
  S.yaw = 0;
  S.pitch = 0;
  o.v = 0;
  hud();
  toast('Here’s a go-fast boat.', 1600);
}
