// The barge job: quiet runs, bombs, towing, getting paid

// ---- quiet runs: put a deckhand down and his radio calls for him a little later; answer it on his body or the pilothouse calls it in
const BF_RAD = 16,
  BF_RAD_R = 5,
  BF_RAD_HOLD = 5;
function bfRadOn() {
  return BF.on && BF.ap == 'quiet' && !BF.al;
}
function bfRadTick(dt) {
  const live = [];
  for (const f of BG.foes) {
    if (f.st == 'ko' && !f.radSeen) {
      f.radSeen = 1;
      if (bfRadOn()) {
        f.radT = BF_RAD;
        f.radD = 0;
        snd(1200, 0.08, 'square', 0.05);
        setTimeout(() => snd(900, 0.08, 'square', 0.05), 120);
        toast(
          '📻 Pilothouse: “Deck, you there? Check in.” The downed deckhand’s radio is calling. Answer it on his body.',
          4200,
        );
      }
    }
    if (f.radT == null) continue;
    if (!bfRadOn()) {
      f.radT = null;
      continue;
    }
    if (f.radD > 0) {
      f.radD -= dt;
      if (f.radD <= 0) {
        snd(1200, 0.08, 'square', 0.05);
        setTimeout(() => snd(900, 0.08, 'square', 0.05), 120);
        toast(
          '📻 Pilothouse: “Deck, you there? Check in.” A downed deckhand’s radio is calling. Answer it on his body.',
          4200,
        );
      }
      continue;
    }
    f.radT -= dt;
    live.push(f);
    if (f.radT <= (bfSlave() ? -3 : 0)) {
      f.radT = null;
      if (!bfSlave()) bfAlarm('Nobody answered a downed deckhand’s radio.');
    }
  }
  if (live.length) bfActHook();
  // answering takes a 5-second hold on the action button; let go or walk off and you start over
  const H = BF.radH;
  if (H) {
    const f = H.f;
    if (f.radT == null) {
      BF.radH = null;
    } else {
      const held = !!(keys.KeyE || BF.actDown || (PAD.on && (PAD.prev[0] || PAD.prev[3])));
      const ok = S.mode == 'walk' && Math.hypot(S.x - f.x, S.z - f.z) < BF_RAD_R;
      if (!held || !ok) {
        BF.radH = null;
        toast(
          ok ? 'You let go of the radio. Hold the button for 5 seconds to answer.' : 'Too far from his body to answer.',
          2200,
        );
      } else {
        H.t += dt;
        if (H.t >= BF_RAD_HOLD) {
          BF.radH = null;
          bfRadAnswer(f, true);
        }
      }
    }
  }
  bfRadBar(live);
}
function bfRadStart(f) {
  if (BF.radH && BF.radH.f === f) return;
  BF.radH = { f, t: 0 };
  snd(700, 0.06, 'square', 0.04);
}
// the touch/mouse action button: track whether it's still pressed
function bfActHook() {
  const b = $('act');
  if (b && !b.radHook) {
    b.radHook = 1;
    const dn = () => {
        BF.actDown = 1;
      },
      up = () => {
        BF.actDown = 0;
      };
    b.addEventListener('pointerdown', dn, true);
    for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, up);
    addEventListener('pointerup', up);
  }
}
function bfRadFirst() {
  let b = null;
  for (const f of BG.foes) if (f.radT != null && !(f.radD > 0) && (!b || f.radT < b.radT)) b = f;
  return b;
}
function bfRadNear() {
  if (S.mode != 'walk') return null;
  let b = null,
    bd = BF_RAD_R;
  for (const f of BG.foes) {
    if (f.radT == null || f.radD > 0) continue;
    const d = Math.hypot(S.x - f.x, S.z - f.z);
    if (d < bd && Math.abs(S.y - (f.y || BGD)) < 3) {
      bd = d;
      b = f;
    }
  }
  return b;
}
function bfRadAnswer(f, mine, nm) {
  f.radT = null;
  if (BF.radH && BF.radH.f === f) BF.radH = null;
  f.radD = 0;
  bfRadBar([]);
  if (mine) {
    const i = BG.foes.indexOf(f);
    if (crewOn() && i >= 0) crewEv('bfr', i);
    snd(900, 0.08, 'square', 0.05);
    toast('You key his radio and mumble: “All quiet back here.” “…Copy.”', 2600);
  } else toast(`${nm || 'A crew mate'} answered a downed deckhand’s radio.`, 2400);
}
// red countdown banner, like the lockup raid one
function bfRadBar(live) {
  let b = $('bfrad');
  const on = live.filter(f => f.radT != null);
  if (!on.length) {
    if (b) b.style.display = 'none';
    return;
  }
  if (!b) {
    b = document.createElement('div');
    b.id = 'bfrad';
    b.style.cssText =
      'position:fixed;top:calc(env(safe-area-inset-top,0px) + 126px);left:12px;width:min(320px,calc(100vw - 154px));z-index:12;background:#b3121bdd;color:#fff;border-radius:10px;padding:7px 10px;font:800 13px/1.25 system-ui,sans-serif;pointer-events:none;box-shadow:0 0 0 2px #ff5a5a66';
    document.body.appendChild(b);
  }
  const f = on.reduce((a, c) => (c.radT < a.radT ? c : a)),
    t = Math.max(0, Math.ceil(f.radT)),
    d = Math.round(Math.hypot(S.x - f.x, S.z - f.z));
  const H = BF.radH && BF.radH.f === f ? BF.radH : null;
  b.style.display = 'block';
  b.textContent =
    `📻 Downed deckhand’s radio · 0:${String(t).padStart(2, '0')} to answer · ${H ? 'answering… ' + '▮'.repeat(Math.floor(H.t)) + '▯'.repeat(BF_RAD_HOLD - Math.floor(H.t)) + ' keep holding' : d <= BF_RAD_R ? 'hold E for 5 s to answer' : d + ' m from his body'}` +
    (on.length > 1 ? ` · ${on.length} calling` : '');
  b.style.opacity = t <= 10 && ((performance.now() / 300) | 0) % 2 ? '.7' : '1';
}
// deckhands still standing on the front barge once it's cut loose
function bfFrontAlive() {
  return BG.foes.filter(
    f => FOES.includes(f) && f.st != 'ko' && (f.nst || '') != 'ko' && (bgPartAt(f.x, f.z) || f.bg.p) == 'A',
  );
}
function bfFrontLeft() {
  if (!BF.on || BF.al || !BG.A.det || BF.tow) return;
  const n = bfFrontAlive().length;
  if (!n) return;
  const boat = S.mode == 'drive' && S.car && isBoat(S.car);
  bfBig(
    `${n} deckhand${n > 1 ? 's are' : ' is'} still on the front barge.<div style="font-size:15px;font-weight:700">${boat ? 'Get aboard it and t' : 'T'}ake ${n > 1 ? 'them' : 'him'} out from behind with Assassinate before you tow it.</div>`,
    6000,
  );
  snd(660, 0.12, 'square', 0.05);
}
// ---- assassination: sneak up right behind a deckhand who hasn't noticed you and take him out without a sound reaching the others
function bfStabFoe() {
  if (!BF.on || BF.ap != 'quiet' || BF.al || S.mode != 'walk' || !bfAboard()) return null;
  let b = null,
    bd = 2.1;
  for (const f of BG.foes) {
    if (!FOES.includes(f) || f.st == 'ko' || (f.nst && f.nst != 'patrol') || (!f.nst && f.st != 'patrol')) continue;
    const dx = S.x - f.x,
      dz = S.z - f.z,
      d = Math.hypot(dx, dz);
    if (d >= bd || d < 0.2 || Math.abs(S.y - (f.y || BGD)) > 1.5) continue;
    // you have to be behind him (within about 60° of straight behind), and he can't be in the middle of spotting you
    const back = (dx * Math.sin(f.h) + dz * Math.cos(f.h)) / d;
    if (back > -0.5) continue;
    if (f.sus > 0 && f.susT === 0) continue;
    bd = d;
    b = f;
  }
  return b;
}
function bfStab(f) {
  if (bfStabFoe() !== f) return;
  S.yaw = Math.atan2(-(f.x - S.x), -(f.z - S.z));
  f.hp = 0;
  try {
    foeBar(f);
  } catch (e) {}
  foeKO(f);
  snd(120, 0.18, 'sawtooth', 0.09);
  setTimeout(() => snd(70, 0.35, 'triangle', 0.12), 90);
  setTimeout(() => snd(55, 0.25, 'sine', 0.1), 320);
  toast('You grab him from behind and put him down. Nobody heard it, but his radio will call for him.', 3200);
}
// ---- cameras, the jammer, the radio, and fights that run long
function bfInside() {
  return BF.on && BF.ap == 'inside' && BF.ins === MP.sid && !BF.blown && !BF.al;
}
function bfAboard() {
  return S.mode == 'walk' && S.y > BGD - 0.7 && bgOnDeck(S.x, S.z);
}
function bfTick(dt) {
  try {
    bfSpotTick(dt);
  } catch (e) {}
  if (!BF.on) return;
  try {
    bfDockTick(dt);
  } catch (e) {}
  bfRecv();
  try {
    bfRadTick(dt);
  } catch (e) {}
  if (BF.pend) {
    BF.pendT = (BF.pendT || 0) + dt;
    if (BF.pendT > 25) {
      BF.pendT = 0;
      if (S.wanted > 0) toast('The fence is waiting. Lose the cops to get paid.', 3000);
      else if (!crewMember() && bfHot()) toast('The fence is waiting until your whole crew loses the cops.', 3000);
    }
    if (!crewMember() && !bfHot()) bfWin();
  }
  BF.jamT = Math.max(0, BF.jamT - dt);
  BF.jamCD = Math.max(0, BF.jamCD - dt);
  for (const c of BG.cams) c.led.visible = BF.jamT <= 0;
  const on = bfAboard();
  if (on && !BF.aboard) {
    BF.aboard = 1;
    BF.chkT = 60;
  }
  if (!BF.al) {
    // cameras
    if (BF.ap == 'loud' && on) bfAlarm('You stormed the barge.');
    if (on && BF.jamT <= 0 && !bfInside()) {
      let seen = false;
      for (const c of BG.cams) {
        const F = bgF(c.p),
          [x, z] = bgWorld(c.x, c.z, F),
          yaw = c.yaw + F.h,
          dx = S.x - x,
          dz = S.z - z,
          d = Math.hypot(dx, dz);
        if (d > 36 || d < 1) continue;
        if ((dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d < 0.8) continue;
        seen = true;
        break;
      }
      BF.camT = seen ? BF.camT + dt : Math.max(0, BF.camT - dt);
      if (BF.camT > 0.7) bfAlarm('A deck camera caught you.');
    }
    // a fight nobody finishes: someone gets on the radio
    const fighting = BG.foes.some(
      f => FOES.includes(f) && ['chase', 'wind', 'recover', 'stun'].includes(bfSlave() ? f.nst : f.nst || f.st),
    );
    BF.fightT = fighting ? BF.fightT + dt : Math.max(0, BF.fightT - dt * 2);
    if (BF.fightT > 8) bfAlarm('A deckhand got on the radio.');
  }
  // the towed barge reached the fence
  if (BF.tow === MP.sid && BG.A.det && FENCE.on && !BF.towDone) {
    const [cx, cz] = bgWorld(0, 60, BG.A);
    if (Math.hypot(cx - FENCE.tx, cz - FENCE.tz) < 70) {
      bfArrive();
      bfTowDone(true);
    }
  }
  if (BF.helm === MP.sid && FENCE.on && BF.open && !BF.tie) {
    const [cx, cz] = bgWorld(0, 60, BG.A);
    if (Math.hypot(cx - FENCE.tx, cz - FENCE.tz) < 90) bfTieGo(true);
  }
  bfCraneTick(dt);
  if (BF.towing && (S.car !== BF.towing || !cars.includes(BF.towing))) {
    bfDropTow();
  }
}
// the front barge on its own: drifting, or on the end of a tow line
function bfMoveA(dt) {
  const A = BG.A;
  if (BF.towing && S.car === BF.towing) {
    const b = BF.towing,
      K = KINDS[b.k],
      fx = Math.sin(b.h),
      fz = Math.cos(b.h),
      bx = b.x - fx * (K.l / 2 + 7),
      bz = b.z - fz * (K.l / 2 + 7),
      [sx, sz] = bgWorld(0, 30, A),
      want = Math.atan2(bx - sx, bz - sz);
    // swing slowly, and never onto the bank: if the new pose would ground it, hold the old heading (or the old spot) instead
    const dh = clamp(
        Math.atan2(Math.sin(want - A.h), Math.cos(want - A.h)) * Math.min(1, dt * 0.7),
        -0.22 * dt,
        0.22 * dt,
      ),
      wet = (x, z, h) =>
        [
          [0, 33],
          [0, 60],
          [0, 88],
          [-5.5, 45],
          [5.5, 45],
          [-5.5, 80],
          [5.5, 80],
        ].every(([a, c]) => {
          const w = bgWorld(a, c, { x, z, h });
          return tri(w[0], w[1]) < -1.2;
        });
    let nh = A.h + dh,
      nx = bx - Math.sin(nh) * 90,
      nz = bz - Math.cos(nh) * 90;
    if (!wet(nx, nz, nh)) {
      nh = A.h;
      nx = bx - Math.sin(nh) * 90;
      nz = bz - Math.cos(nh) * 90;
    }
    if (wet(nx, nz, nh)) {
      A.h = nh;
      A.x = nx;
      A.z = nz;
    } else {
      b.v *= Math.exp(-dt * 3);
      if (!BF.gndT || performance.now() - BF.gndT > 4000) {
        BF.gndT = performance.now();
        toast('The barge is dragging on the bank. Pull it back out into open water.', 2600);
      }
    }
    A.v = 0;
    return;
  }
  const r = BF.remA;
  if (r && performance.now() - r.t < 3000) {
    A.x = lerp(A.x, r.x, Math.min(1, dt * 4));
    A.z = lerp(A.z, r.z, Math.min(1, dt * 4));
    A.h += Math.atan2(Math.sin(r.h - A.h), Math.cos(r.h - A.h)) * Math.min(1, dt * 4);
    return;
  }
  A.v *= Math.exp(-dt / 7);
  const nx = A.x + Math.sin(A.h) * A.v * dt,
    nz = A.z + Math.cos(A.h) * A.v * dt,
    [bx, bz] = bgWorld(0, 92, { x: nx, z: nz, h: A.h });
  if (tri(bx, bz) < -1.5) {
    A.x = nx;
    A.z = nz;
  } else A.v = 0;
}
// the barge is at the fence: the line comes off on its own so the boat can run
function bfTowDone(mine) {
  if (BF.towDone) return;
  BF.towDone = 1;
  if (BG.A) BG.A.v = 0;
  if (BF.towing) {
    BF.towing = null;
  }
  if (mine && crewOn()) crewEv('bfu', 1);
  snd(500, 0.1, 'square', 0.06);
  setTimeout(() => snd(760, 0.14, 'square', 0.06), 140);
  if (BF.on)
    bfBig(
      `The fence has the barge. The tow line’s off.<div style="font-size:15px;font-weight:700">${S.wanted > 0 ? 'Get out of here and lose the cops!' : 'Get clear of the dock and wait for your crew to lose the cops.'}</div>`,
      6500,
    );
}
function bfDropTow() {
  if (!BF.towing && BF.tow !== MP.sid) return;
  BF.towing = null;
  if (BF.tow === MP.sid) {
    BF.tow = '';
    crewEv('bft', '');
  }
  toast('You let go of the tow line.', 2000);
}
// ---- things to do: container locks, the coupling, the jammer, the radio, the tow line
function bfOffer() {
  if (!BF.on) return null;
  {
    const o = bfOffer2();
    if (o) return o;
  }
  {
    const f = bfStabFoe();
    if (f) return ['Assassinate', () => bfStab(f)];
  }
  {
    const f = bfRadNear();
    if (f) return [BF.radH && BF.radH.f === f ? 'Keep holding…' : 'Answer his radio (hold 5 s)', () => bfRadStart(f)];
  }
  if (BF.ap == 'quiet' && ((BH.jam && !crewMember()) || (crewMember() && CR.bh && CR.bh.jam))) {
    if (
      BF.jamT <= 0 &&
      BF.jamCD <= 0 &&
      S.mode == 'drive' &&
      isBoat(S.car) &&
      Math.hypot(S.x - BG.T.x, S.z - BG.T.z) < 110
    )
      return ['Jam the barge cameras', bfJamGame];
  }
  if (S.mode == 'drive' && isBoat(S.car)) {
    if (BF.ap == 'quiet' && BG.A.det && !BF.tow) {
      const [x, z] = bgWorld(0, 90, BG.A);
      if (Math.hypot(S.x - x, S.z - z) < 16)
        return [
          'Throw a tow line',
          () => {
            BF.tow = MP.sid;
            BF.towing = S.car;
            bfTowed();
            crewEv('bft', MP.sid);
            snd(500, 0.12);
            toast('Tow line’s on. Pull it down to the fence at the old coal dock.', 4000);
          },
        ];
    }
    if (BF.towing === S.car) return ['Drop the tow line', bfDropTow];
    return null;
  }
  if (!bfAboard()) return null;
  const p = bgPartAt(S.x, S.z),
    F = bgF(p),
    [lx, lz] = bgLocal(S.x, S.z, F);
  // the coupling between the two barges
  if (BF.ap == 'quiet' && !BG.A.det && Math.abs(lx) > 3.4 && Math.abs(lz - 30) < 2.2)
    return [
      'Cut the front barge loose',
      () => {
        if (!BF.open) {
          toast('Not yet. Find the right box first, so you know it’s on the front barge.', 3000);
          return;
        }
        bfDetach(true);
      },
    ];
  // container doors
  for (const o of BG_OBS) {
    if (!o.box || o.p != p) continue;
    for (const e of [-1, 1]) {
      if (Math.abs(lx - o.x) < 1.3 && Math.abs(lz - (o.z + e * 6.6)) < 1.1) {
        const id = BG.ids[o.k].id;
        if (BF.cut[o.k])
          return [
            `${id}: already open`,
            () =>
              toast(o.k == BF.idx ? `This is the one: ${BF_TY[BF.ty][0]}.` : 'Nothing worth taking in this one.', 2000),
          ];
        if (BF.bombT) return null;
        if (BF.ap == 'loud') return [`Stick a charge on ${id}`, () => bfBomb(o, e)];
        return [`Cut the lock on ${id}`, () => bfCutterGame(o.k)];
      }
    }
  }
  return overboardOffer();
}
// Loud: a blasting charge on the container doors; three seconds, then the lock's gone
function bfBomb(o, e, remote) {
  if (BF.bombT && !remote) return;
  if (!remote && crewOn()) crewEv('bfx', o.k + '|' + e);
  const grp = o.p == 'A' ? BG.mA : BG.m,
    q = new G(),
    f = tf(0, 0, 0, 0);
  q.box(f, 0, 0, 0, 0.34, 0.26, 0.12, '#c0392b');
  q.box(f, 0, 0.27, 0, 0.06, 0.06, 0.06, '#ffcf3a');
  const m = q.mesh(mat);
  const lz = o.z + e * (o.d + 0.07);
  if (grp) {
    m.position.set(o.x, BGD + 1.1, lz);
    grp.add(m);
  }
  BF.bombT = 1;
  snd(1400, 0.05, 'square', 0.06);
  toast(remote ? `${remote} set a charge. Get back!` : 'Charge set. Get back!', 1800);
  let n = 0;
  const beep = setInterval(() => {
    n++;
    snd(1500 + n * 120, 0.05, 'square', 0.06);
    if (n >= 5) clearInterval(beep);
  }, 500);
  setTimeout(() => {
    if (grp) grp.remove(m);
    BF.bombT = 0;
    snd(60, 0.6, 'sawtooth', 0.4);
    snd(110, 0.5, 'square', 0.25);
    const fl = document.createElement('div');
    fl.style.cssText =
      'position:fixed;inset:0;background:#ffd27a;opacity:.55;z-index:50;pointer-events:none;transition:opacity .5s';
    document.body.append(fl);
    setTimeout(() => (fl.style.opacity = 0), 40);
    setTimeout(() => fl.remove(), 600);
    if (grp) {
      const [wx, wz] = bgWorld(o.x, lz, bgF(o.p));
      const d = Math.hypot(S.x - wx, S.z - wz);
      if (d < 3.2 && S.mode == 'walk') {
        const hit = Math.round(30 * (1 - d / 3.2)) + 10;
        try {
          playerHurt(hit);
        } catch (x) {}
        toast('Too close! The blast knocks you back.', 2000);
      }
      if (!remote)
        for (const g of BG.foes)
          if (FOES.includes(g) && g.st != 'ko' && Math.hypot(g.x - wx, g.z - wz) < 3.5)
            try {
              foeKO(g);
            } catch (x) {}
    }
    if (!remote) bfOpened(o.k);
  }, 3000);
}
function bfDetach(mine) {
  if (BG.A.det) return;
  BG.A.det = 1;
  BG.A.v = 0;
  BF.det = 1;
  setTimeout(bfFrontLeft, 3800);
  if (mine) {
    crewEv('bfd', 1);
    snd(260, 0.3, 'square', 0.08);
    setTimeout(() => snd(180, 0.4, 'square', 0.08), 250);
    toast(
      'The couplings are off. Now get a boat on the front barge’s bow, throw a tow line, and pull it away from the tow.',
      5000,
    );
  }
}
// once a tow line is on, the front barge goes wherever the boat pulls it, and the Ella Mae stops dead
function bfTowed() {
  if (BF.towed) return;
  BF.towed = 1;
  BG.freeze = BG.s;
  BG.A.v = 0;
}
// the bolt cutters: stop the swinging needle in the green three times
function bfCutterGame(k) {
  if (
    bfInside() &&
    BG.foes.some(
      f =>
        FOES.includes(f) &&
        f.st != 'ko' &&
        !f.dis &&
        Math.hypot(f.x - S.x, f.z - S.z) < 7 &&
        bgSight(f.x, f.z, S.x, S.z),
    )
  ) {
    BF.blown = 1;
    crewEv('bfb', 1);
    bfAlarm('A deckhand caught the new guy cutting a lock.');
    return;
  }
  let hits = 0,
    w = 0.26,
    pos = 0,
    dir = 1,
    live = true,
    raf = 0;
  const id = BG.ids[k].id;
  $('menub').innerHTML =
    `<h2>Bolt cutters: ${id}</h2><p>Squeeze when the needle is in the green. Three good bites and the lock gives. Miss and the blades slip with a clang.</p><div style="position:relative;height:34px;border-radius:8px;background:#2a2c2f;margin:10px 0;overflow:hidden"><div id="bcz" style="position:absolute;top:0;bottom:0;background:#2e8b3e"></div><div id="bcn" style="position:absolute;top:-2px;bottom:-2px;width:4px;background:#ffd84a"></div></div><p id="bcm" style="margin:4px 0">0 / 3</p><div class="act"><button id="bcg" class="p">Squeeze</button><button id="bcx">Stop</button></div>`;
  const zone = () => {
    const z = $('bcz');
    z.style.left = (0.5 - w / 2) * 100 + '%';
    z.style.width = w * 100 + '%';
  };
  zone();
  const step = () => {
    if (!live) return;
    pos += (dir * 0.018 * (1 + hits * 0.35)) / 1.7;
    if (pos > 1) {
      pos = 1;
      dir = -1;
    }
    if (pos < 0) {
      pos = 0;
      dir = 1;
    }
    const n = $('bcn');
    if (n) n.style.left = pos * 100 + '%';
    raf = requestAnimationFrame(step);
  };
  step();
  const end = () => {
    live = false;
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', kd, true);
  };
  const go = () => {
    if (!live) return;
    if (Math.abs(pos - 0.5) < w / 2) {
      hits++;
      w *= 0.75;
      snd(300 + hits * 120, 0.1, 'square', 0.08);
      $('bcm').textContent = hits + ' / 3';
      zone();
      if (hits >= 3) {
        end();
        dlg('menu', false);
        bfOpened(k);
      }
    } else {
      end();
      dlg('menu', false);
      snd(1400, 0.15, 'square', 0.1);
      snd(900, 0.2, 'square', 0.08);
      toast('CLANG! The blades slip off the lock.', 2200);
      if (bfSlave()) crewEv('bcl', S.x.toFixed(1) + '|' + S.z.toFixed(1) + '|' + MP.sid);
      for (const f of BG.foes) {
        if (!FOES.includes(f) || f.st != 'patrol') continue;
        const d = Math.hypot(f.x - S.x, f.z - S.z);
        if (d < 2) {
          f.sus = 0;
          bgSusBar(f);
          f.st = 'chase';
          toast('Deckhand: “What the—” He’s coming at you. Put him down before he gets on the radio!', 3000);
        } else if (d < 8) {
          f.sus = Math.max(f.sus || 0, 0.6);
          f.sx = S.x;
          f.sz = S.z;
          f.susT = 0;
          bgSusBar(f);
        }
      }
    }
  };
  const kd = e => {
    if (e.code == 'Space' || e.code == 'KeyE') {
      e.preventDefault();
      e.stopPropagation();
      go();
    }
  };
  window.addEventListener('keydown', kd, true);
  $('bcg').onclick = go;
  $('bcx').onclick = () => {
    end();
    dlg('menu', false);
  };
  dlg('menu', true);
}
function bfBig(html, ms) {
  let e = $('bfbig');
  if (!e) {
    e = document.createElement('div');
    e.id = 'bfbig';
    e.style.cssText =
      'position:fixed;left:50%;top:186px;transform:translateX(-50%);z-index:40;max-width:min(460px,86vw);background:#14201aee;color:#fff;border-radius:12px;padding:10px 18px;text-align:center;font:700 17px system-ui;box-shadow:0 4px 18px #0008;pointer-events:none;transition:opacity .4s,top .2s';
    document.body.appendChild(e);
  }
  e.innerHTML = html;
  e.style.opacity = 1;
  e.style.display = 'block';
  // sit just under the instructions box, never on top of it
  const place = () => {
    const t = $('toast');
    let top = 186;
    if (t && +getComputedStyle(t).opacity > 0.05) {
      top = t.getBoundingClientRect().bottom + 12;
    }
    e.style.top = Math.round(top) + 'px';
  };
  place();
  clearInterval(e._iv);
  e._iv = setInterval(place, 120);
  clearTimeout(e._t);
  e._t = setTimeout(() => {
    e.style.opacity = 0;
    setTimeout(() => {
      e.style.display = 'none';
      clearInterval(e._iv);
    }, 450);
  }, ms || 6000);
}
function bfOpened(k, remote) {
  BF.cut[k] = 1;
  if (k == BF.idx) {
    BF.open = 1;
    if (BF.ap == 'loud' && BF.al && !BF.heat) bfHeat();
    if (!remote) {
      crewEv('bfo', k);
      snd(990, 0.2);
      setTimeout(() => snd(1320, 0.3), 160);
      bfBig(
        `<div style="font-size:26px;color:#ffd84a">${BF_TY[BF.ty][0].toUpperCase()}!</div>You found the box.`,
        6500,
      );
      toast(
        BF.ap == 'loud'
          ? `The doors blow open: ${BF_TY[BF.ty][0]}! This is the one. ${BF.key ? 'Get to the pilothouse and steer the tow to the fence.' : 'Now take the pilothouse key off the deckhand who has it, and steer the tow to the fence.'}`
          : BF.ap == 'inside'
            ? `The doors swing open: ${BF_TY[BF.ty][0]}! This is the one. Hold tight until the coal dock: your crew runs the crane.`
            : `The doors swing open: ${BF_TY[BF.ty][0]}! This is the one. Now cut the front barge loose at the coupling.`,
        6500,
      );
    }
  } else if (!remote) {
    crewEv('bfo', k);
    toast(BF_JUNK[k % BF_JUNK.length], 2600);
  }
}
// ---- getting paid
// every crew member gets the same cut whether it's a duo or a full crew of four; only the box (gold, cash, guns) changes it
function bfShare(n) {
  const base = 10000 + Math.random() * 2500;
  return Math.round((base * BF_TY[BF.ty][1]) / 10) * 10;
}
function bfArrive() {
  if (BF.arr) return;
  BF.arr = 1;
  if (crewMember()) crewEv('bfw', 1);
  else bfWin();
}
function bfHot() {
  return S.wanted > 0 || (crewOn() ? crewPeers() : []).some(p => p && p.presence && (p.presence.wn | 0) > 0);
}
function bfWin() {
  if (!BF.on) return;
  if (bfHot()) {
    if (!BF.pend) {
      BF.pend = 1;
      BF.pendT = 0;
      crewEv('bfq', 1);
      toast(
        'The fence has the box, but he won’t pay out with the law on you. Lose the cops, all of you, then you get your cut.',
        5500,
      );
    }
    return;
  }
  const crew = crewOn() ? crewPeers() : [],
    n = 1 + crew.length,
    per = bfShare(n),
    ty = BF.ty;
  crewEv('bfp', per + '|' + ty);
  bfBank(per);
  Object.assign(BH, {
    job: 0,
    boat: 0,
    sc: [0, 0, 0],
    cut: 0,
    hired: 0,
    jam: 0,
    last: Date.now(),
    done: (BH.done | 0) + 1,
  });
  bhSave();
  bfClean();
  hud();
  bfPayUI(per, ty, n);
}
// the payout goes to the server as its own counted, rate-limited bonus, so the cloud save keeps it
function bfBank(per) {
  S.money += per;
  did('big');
  S.bgN = (S.bgN | 0) + 1;
  S.bgA = per;
  try {
    localStorage.gtaBgPay = JSON.stringify({ n: S.bgN, a: per });
  } catch (e) {}
  save();
  hud();
}
// the camera jammer: keep the tuner on the drifting signal until it locks
function bfJamGame() {
  let pos = 0.5,
    tgt = 0.5,
    tv = 0,
    prog = 0,
    left = 20,
    live = true,
    raf = 0,
    last = performance.now(),
    band = 0.16;
  const held = {};
  $('menub').innerHTML =
    `<h2>Jam the barge cameras</h2><p>Keep your tuner on the cameras’ signal as it drifts. Hold A / D (or the arrows, or the buttons) to tune. Stay on it until the jam locks.</p><div style="position:relative;height:34px;border-radius:8px;background:#1d2630;margin:10px 0;overflow:hidden"><div id="jmz" style="position:absolute;top:0;bottom:0;background:#2e8b3e;opacity:.85"></div><div id="jmn" style="position:absolute;top:-2px;bottom:-2px;width:5px;margin-left:-2px;background:#ffd84a"></div></div><div style="height:10px;border-radius:5px;background:#2a2c2f;overflow:hidden"><div id="jmp" style="height:100%;width:0;background:#58b6ff"></div></div><p id="jmm" style="margin:6px 0">20 s</p><div class="act"><button id="jml">◀ Tune</button><button id="jmr">Tune ▶</button><button id="jmx">Stop</button></div>`;
  const end = () => {
    live = false;
    cancelAnimationFrame(raf);
    removeEventListener('keydown', kd, true);
    removeEventListener('keyup', ku, true);
  };
  const step = () => {
    if (!live) return;
    const now = performance.now(),
      dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    left -= dt;
    tv += (Math.random() - 0.5) * dt * 2.2;
    tv *= Math.pow(0.6, dt);
    tv = clamp(tv, -0.35, 0.35);
    tgt += tv * dt;
    if (tgt < band / 2) {
      tgt = band / 2;
      tv = Math.abs(tv);
    }
    if (tgt > 1 - band / 2) {
      tgt = 1 - band / 2;
      tv = -Math.abs(tv);
    }
    const d = (held.r ? 1 : 0) - (held.l ? 1 : 0);
    pos = clamp(pos + d * dt * 0.55, 0, 1);
    const on = Math.abs(pos - tgt) < band / 2;
    prog = clamp(prog + (on ? 0.2 : -0.1) * dt, 0, 1);
    const z = $('jmz'),
      n = $('jmn'),
      pb = $('jmp'),
      m = $('jmm');
    if (!z) {
      end();
      return;
    }
    z.style.left = (tgt - band / 2) * 100 + '%';
    z.style.width = band * 100 + '%';
    z.style.background = on ? '#3fbf55' : '#2e6b3e';
    n.style.left = pos * 100 + '%';
    pb.style.width = prog * 100 + '%';
    m.textContent = Math.max(0, Math.ceil(left)) + ' s' + (on ? '  ·  locking…' : '');
    if (prog >= 1) {
      end();
      dlg('menu', false);
      BF.jamT = 120;
      BF.jamCD = 180;
      crewEv('bfj', 1);
      snd(400, 0.4, 'sawtooth', 0.03);
      toast('The jam locks. The barge cameras are blind for two minutes.', 3000);
      return;
    }
    if (left <= 0) {
      end();
      dlg('menu', false);
      BF.jamCD = 15;
      snd(200, 0.3, 'square', 0.06);
      toast('The cameras shook off the jam. Try again in 15 seconds.', 2800);
      return;
    }
    raf = requestAnimationFrame(step);
  };
  const K = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
  const kd = e => {
    if (K[e.code]) {
      e.preventDefault();
      e.stopPropagation();
      held[K[e.code]] = 1;
    }
  };
  const ku = e => {
    if (K[e.code]) {
      e.preventDefault();
      e.stopPropagation();
      held[K[e.code]] = 0;
    }
  };
  addEventListener('keydown', kd, true);
  addEventListener('keyup', ku, true);
  for (const [id, k] of [
    ['jml', 'l'],
    ['jmr', 'r'],
  ]) {
    const b = $(id);
    b.onpointerdown = e => {
      e.preventDefault();
      held[k] = 1;
    };
    b.onpointerup =
      b.onpointerleave =
      b.onpointercancel =
        () => {
          held[k] = 0;
        };
  }
  $('jmx').onclick = () => {
    end();
    dlg('menu', false);
  };
  dlg('menu', true);
  step();
}
// on a Quiet run in a crew, the boat's driver stays at the wheel (they jam the cameras): only passengers climb onto the barge. On Loud anyone can board.
function bfDriverStays() {
  if (!BF.on || BF.ap != 'quiet' || !isBoat(S.car) || !crewOn() || !crewPeers().length) return false;
  const L = boatLanding(S.car);
  if (L && bgOnDeck(L[0], L[1])) {
    toast('You’re the driver. Keep the boat alongside so your crew can climb aboard.', 3200);
    return true;
  }
  return false;
}
// where a passenger lands when they step off a boat next to the barge
function bgBoardSpot(x, z) {
  if (!BG.on) return null;
  let best = null,
    bd = 1e9;
  for (let r = 0; r <= 10; r += 0.7)
    for (let k = 0; k < (r ? 28 : 1); k++) {
      const an = (k / 28) * PI * 2,
        X = x + Math.sin(an) * r,
        Z = z + Math.cos(an) * r;
      if (!bgOnDeck(X, Z)) continue;
      if (hit(X, Z, 0.35, BGD)[2]) continue;
      if (r < bd) {
        bd = r;
        best = [X, Z, BGD];
      }
    }
  return best;
}
// ---- Quiet run: the boat's driver can spot deckhands for the crew (Z, or the Spot button)
const SPOT_T = 60;
function bfCanSpot() {
  return (
    BF.on &&
    BF.ap == 'quiet' &&
    !BF.al &&
    BG.on &&
    S.mode == 'drive' &&
    isBoat(S.car) &&
    Math.hypot(S.x - BG.T.x, S.z - BG.T.z) < 180
  );
}
function bfSpotMark(f) {
  if (f.m.spot) return f.m.spot;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.beginPath();
  g.moveTo(6, 8);
  g.lineTo(58, 8);
  g.lineTo(32, 56);
  g.closePath();
  g.fill();
  g.fillStyle = '#ff3b2f';
  g.beginPath();
  g.moveTo(13, 13);
  g.lineTo(51, 13);
  g.lineTo(32, 47);
  g.closePath();
  g.fill();
  const sp = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(c),
      depthTest: false,
      depthWrite: false,
      transparent: true,
      sizeAttenuation: false,
      fog: false,
      toneMapped: false,
    }),
  );
  sp.scale.set(0.05, 0.05, 1);
  sp.position.y = 2.75;
  sp.renderOrder = 999;
  sp.visible = false;
  f.m.o.add(sp);
  f.m.spot = sp;
  return sp;
}
function bfSpotSet(i, remote) {
  const f = BG.foes[i];
  if (!f || !FOES.includes(f) || f.st == 'ko') return false;
  f.spotT = SPOT_T;
  bfSpotMark(f).visible = true;
  if (!remote) crewEv('bfm', i);
  return true;
}
function bfSpot() {
  if (!bfCanSpot()) return;
  const now = performance.now();
  if (now - (BF.spotLast || 0) < 350) return;
  BF.spotLast = now;
  let best = -1,
    bs = 1e9;
  const v = new T.Vector3();
  BG.foes.forEach((f, i) => {
    if (!FOES.includes(f) || f.st == 'ko') return;
    const d = Math.hypot(f.x - S.x, f.z - S.z);
    if (d > 50) return;
    v.set(f.x, (f.y || BGD) + 1, f.z).project(cam);
    if (v.z > 1 || Math.abs(v.x) > 0.22 || Math.abs(v.y) > 0.4) return;
    const sc = Math.abs(v.x) + Math.abs(v.y) * 0.5 + d / 2000;
    if (sc < bs) {
      bs = sc;
      best = i;
    }
  });
  if (best < 0) {
    toast('No deckhand in your sights. Point the camera right at one.', 1800);
    return;
  }
  const fresh = !(BG.foes[best].spotT > 0);
  if (bfSpotSet(best)) {
    snd(1300, 0.06, 'sine', 0.05);
    if (fresh) toast('Deckhand marked for your crew.', 1400);
  }
}
function bfSpotTick(dt) {
  for (const f of BG.foes) {
    if (!f.m || !f.m.spot) continue;
    if (f.spotT > 0) f.spotT -= dt;
    f.m.spot.visible = f.spotT > 0 && FOES.includes(f) && f.st != 'ko' && BF.on;
  }
  let b = $('spotb');
  const can = bfCanSpot();
  if (can && !b) {
    b = document.createElement('button');
    b.id = 'spotb';
    b.textContent = 'Spot deckhand (Z)';
    b.className = 'sm';
    b.style.cssText =
      'padding:10px 14px;border-radius:10px;border:0;background:#c0392b;color:#fff;font-weight:800;font-size:15px;box-shadow:0 2px 8px #0006';
    b.onclick = e => {
      e.preventDefault();
      bfSpot();
    };
    const br = $('br'),
      ac = $('act');
    if (br && ac) br.insertBefore(b, ac);
    else document.body.appendChild(b);
  }
  if (b) b.style.display = can && !PAD.on ? 'block' : 'none';
  if (can && !BF.spotHint) {
    BF.spotHint = 1;
    toast('You’re the driver: aim the camera at a deckhand and press Z to mark him for your crew.', 4200);
  }
}
function bfSpotDots(dot) {
  if (!bfCanSpot()) {
    const b = $('spotb');
    if (b) b.style.display = 'none';
  }
  if (!BF.on) return;
  const on = ((performance.now() / 300) | 0) % 2;
  for (const f of BG.foes)
    if (f.spotT > 0 && FOES.includes(f) && f.st != 'ko') {
      dot(f.x, f.z, '#14201a', 9);
      dot(f.x, f.z, on ? '#ff3b2f' : '#ffb3ad', 7);
    }
}
addEventListener('keydown', e => {
  if (e.code != 'KeyZ' || e.repeat) return;
  const a = document.activeElement;
  if (a && (a.tagName == 'INPUT' || a.tagName == 'TEXTAREA')) return;
  if (bfCanSpot()) {
    e.preventDefault();
    bfSpot();
  }
});
function bfPayUI(per, ty, n) {
  snd(660, 0.2);
  setTimeout(() => snd(990, 0.3), 180);
  $('heistb').innerHTML =
    `<h2>The barge job: done</h2><p>The fence’s crane swings the container off the barge and onto his truck. ${BF_TY[ty][0][0].toUpperCase() + BF_TY[ty][0].slice(1)}. He counts out the money on the wharf.</p><div class="row"><b>Your cut${n > 1 ? ` (each of the ${n} of you gets this)` : ''}</b><span>${money(per)}</span></div><p style="font-size:14px;opacity:.8">Jeremy says lay low. He’ll have another barge in ten minutes or so: talk to him to set it up again.</p><div class="act"><button id="bfx" class="p">Nice</button></div>`;
  dlg('heist', true);
  $('bfx').onclick = () => dlg('heist', false);
}
// ---- crew sync
function bfEv(k, a, nm, lead) {
  if (k == 'bfs' && !lead && !BF.on) {
    const [ap, idx, ty, t0, s0, ins, key] = String(a).split('|');
    bfBegin({ ap, idx: +idx, ty, t0: +t0, s0: +s0, ins: ins || '', key: +key || 0 });
    toast(`${nm} started the barge job. The go-fast boat is at the Boat Docks.`, 4500);
  }
  if (!BF.on) return;
  if (k == 'bfo') {
    bfOpened(+a, true);
    if (+a == BF.idx)
      bfBig(
        `${nm} found the box:<div style="font-size:26px;color:#ffd84a">${BF_TY[BF.ty][0].toUpperCase()}!</div>`,
        6500,
      );
    if (+a == BF.idx)
      toast(
        `${nm} found the box: ${BF_TY[BF.ty][0]}! ${BF.ap == 'loud' ? 'Get the pilothouse key and steer the tow to the fence.' : BF.ap == 'inside' ? 'Get the crane ready at the coal dock.' : 'Cut the front barge loose.'}`,
        5000,
      );
  } else if (k == 'bfu') {
    bfTowDone(false);
  } else if (k == 'bfd') {
    bfDetach(false);
    toast(`${nm} cut the front barge loose. Get a tow line on it.`, 3600);
  } else if (k == 'bft') {
    BF.tow = a || '';
    if (a) bfTowed();
    if (a && a !== MP.sid) {
      BF.towing = null;
      toast(`${nm} has the front barge on a tow line.`, 3000);
    }
  } else if (k == 'bfa') {
    if (!BF.al) {
      BF.al = 1;
      for (const o of BG.foes) if (FOES.includes(o) && o.st != 'ko') o.st = 'chase';
      if (+a) {
        toast('The alarm’s up! The Coast Guard is on the way.', 3600);
        bfHeat();
      } else toast(`${nm} stormed the barge. Find the box: once it’s open, the law will be on its way.`, 3600);
    } else if (+a) bfHeat();
  } else if (k == 'bfm') {
    bfSpotSet(+a, 1);
    if (!BF.spotTold) {
      BF.spotTold = 1;
      toast(`${nm} is marking deckhands from the boat. Marked ones show red, through walls and on your minimap.`, 3600);
    }
  } else if (k == 'bdh' && lead) {
    const [i, d, sid] = String(a).split('|');
    bfLeadHit(+i, +d || 0, sid);
  } else if (k == 'bdo' && lead) {
    const f = BG.foes[+a];
    if (f && FOES.includes(f) && f.st != 'ko') foeKO(f);
  } else if (k == 'bcl' && lead) {
    const [x, z, sid] = String(a).split('|');
    for (const f of BG.foes) {
      if (!FOES.includes(f) || f.st != 'patrol') continue;
      const d = Math.hypot(f.x - x, f.z - z);
      if (d < 2) {
        f.aggro = sid;
        f.aggroT = performance.now() + 20000;
      }
    }
  } else if (k == 'bfx') {
    const [kk, e] = String(a).split('|');
    const o = BG_OBS.find(b => String(b.k) === kk);
    if (o) bfBomb(o, +e, nm || 'A crew mate');
  } else if (k == 'bdg' && lead) {
    const [i, d, sid] = String(a).split('|');
    bfLeadDockHit(+i, +d || 0, sid);
  } else if (k == 'bdk') {
    const g = BF.dock && BF.dock[+a];
    if (g && FOES.includes(g) && g.st != 'ko') {
      g.koRemote = 1;
      foeKO(g);
    }
  } else if (k == 'bfz') {
    if (!BF.fireUsed) {
      BF.fireUsed = 1;
      bfDistract();
      toast(`${nm} set the dumpster on the wharf on fire. The deckhands are crowding the rail to watch.`, 3600);
    }
  } else if (k == 'bfj') {
    BF.jamT = 120;
    BF.jamCD = 180;
    toast(`${nm} jammed the barge cameras.`, 2400);
  } else if (k == 'bfr') {
    const f = BG.foes[+a];
    if (f && f.radT != null) bfRadAnswer(f, false, nm);
  } else if (k == 'bfk') {
    BF.key = 1;
    for (const f of BG.foes) f.bkey = 0;
    toast(`${nm} has the pilothouse key.`, 2600);
  } else if (k == 'bfh') {
    BF.helm = a || '';
    BG.free = 1;
    BG.helm = a || '';
    if (a && a !== MP.sid) toast(`${nm} has the wheel. Hang on.`, 2600);
  } else if (k == 'bfy') {
    bfTieGo(false);
  } else if (k == 'bfc') {
    bfCraneGo(+a, false);
    toast(`${nm} is running the crane!`, 2600);
  } else if (k == 'bfb') {
    BF.blown = 1;
  } else if (k == 'bfw' && lead) bfWin();
  else if (k == 'bfp' && !lead) {
    const [p, ty] = String(a).split('|');
    const per = Math.max(0, Math.min(13000, +p || 0));
    bfBank(per);
    bfClean();
    hud();
    bfPayUI(per, ty || 'gold', 2);
  } else if (k == 'bfq' && !lead) {
    if (!BF.pend) {
      BF.pend = 1;
      BF.pendT = 0;
      toast(
        'The fence has the box, but he won’t pay out with the law on you. Lose the cops, then you get your cut.',
        5500,
      );
    }
  } else if (k == 'bff' && (!lead || a == 'b' || a == 'k') && BF.on) {
    bfClean();
    toast(
      a == 'b' || a == 'k'
        ? `${nm} got ${a == 'k' ? 'knocked out' : 'busted'}. The barge job fell apart for the whole crew.${crewMember() ? '' : ' Your setups are still good: try it again another night.'}`
        : `The barge job fell apart. ${nm} will try again another night.`,
      5000,
    );
  }
}
function bfSend(o) {
  if (bfSyncOn() && !crewMember() && BG.on) {
    o.bgd = bfSnapFoes();
    if (BF.dock && BF.dock.some(g => FOES.includes(g) && g.st != 'ko')) o.dgd = bfSnapDock();
    o.cgd = BF.cg.map(c => [+c.x.toFixed(1), +c.z.toFixed(1), +c.h.toFixed(2), +(c.v || 0).toFixed(1)]);
  }
  if (BF.on && BF.helm === MP.sid) o.bgt = [+BG.T.x.toFixed(1), +BG.T.z.toFixed(1), +BG.T.h.toFixed(3)];
  if (BF.on && BF.tow === MP.sid && BG.A.det) o.bga = [+BG.A.x.toFixed(1), +BG.A.z.toFixed(1), +BG.A.h.toFixed(3)];
}
function bfRecv() {
  if (bfSlave()) {
    const L = leadPeer(),
      pr = L && L.presence;
    if (pr && Array.isArray(pr.bgd)) BF.snap = pr.bgd;
    if (pr && Array.isArray(pr.dgd)) BF.dsnap = pr.dgd;
    if (pr && Array.isArray(pr.cgd)) BF.cgs = { a: pr.cgd, t: performance.now() };
  }
  if (BF.on && BF.helm && BF.helm !== MP.sid) {
    const p = peerBySid(BF.helm),
      g = p && p.presence && p.presence.bgt;
    if (Array.isArray(g) && g.length == 3) BF.remT = { x: +g[0], z: +g[1], h: +g[2], t: performance.now() };
  }
  if (!BF.on || !BG.A.det || BF.tow === MP.sid || !BF.tow) return;
  const p = peerBySid(BF.tow),
    g = p && p.presence && p.presence.bga;
  if (Array.isArray(g) && g.length == 3) BF.remA = { x: +g[0], z: +g[1], h: +g[2], t: performance.now() };
}
// ---- what to do next
function bfNext() {
  if (!BF.on) return null;
  if (BF.towDone)
    return {
      x: FENCE.tx,
      z: FENCE.tz,
      t:
        S.wanted > 0
          ? 'The fence has the barge. Speed off and lose the cops to get paid.'
          : bfHot()
            ? 'The fence has the barge. Wait for your crew to lose the cops.'
            : 'The fence has the barge. Your cut is on the way.',
    };
  {
    const f = bfRadFirst();
    if (f)
      return {
        x: f.x,
        z: f.z,
        t: `📻 A downed deckhand’s radio is calling. Get within 5 m of his body and hold the action button for 5 seconds to answer (${Math.max(0, Math.ceil(f.radT))} s).`,
      };
  }
  if (BG.A.det && !BF.tow && !BF.al) {
    const L = bfFrontAlive();
    if (L.length) {
      const f = L.reduce((a, c) => (Math.hypot(c.x - S.x, c.z - S.z) < Math.hypot(a.x - S.x, a.z - S.z) ? c : a));
      return {
        x: f.x,
        z: f.z,
        t: `${L.length} deckhand${L.length > 1 ? 's are' : ' is'} still on the front barge. Sneak up behind ${L.length > 1 ? 'them' : 'him'} and Assassinate before you tow it.`,
      };
    }
  }
  const [ax, az] = bgWorld(0, 60, BG.A);
  {
    const n = bfNext2(ax, az);
    if (n) return n;
  }
  if (!bfAboard() && !BF.open)
    return {
      x: BG.T.x,
      z: BG.T.z,
      t:
        BF.jamT > 0
          ? 'Get aboard the barge. The cameras are jammed.'
          : 'Catch the barge. The boat’s driver jams its cameras from the wheel; then climb aboard from the boat. The box is on the front barge.',
    };
  if (!BF.open)
    return {
      x: ax,
      z: az,
      t: 'Find the right container on the front barge: cut the locks. If you drop a deckhand, answer his radio when it calls.',
    };
  if (!BG.A.det) {
    const [x, z] = bgWorld(4.75, 30);
    return { x, z, t: 'Cut the front barge loose at the coupling between the two barges.' };
  }
  if (!BF.tow) {
    const [x, z] = bgWorld(0, 90, BG.A);
    return { x, z, t: 'Bring a boat to the front barge’s bow and throw a tow line.' };
  }
  return {
    x: FENCE.tx,
    z: FENCE.tz,
    t: S.wanted
      ? 'Lose the law, then tow the barge to the fence at the old coal dock.'
      : 'Tow the barge to the fence at the old coal dock downriver.',
  };
}
