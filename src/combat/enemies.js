// Enemies, weapons, punching and getting knocked out

// ---- enemies (gang members and armored-truck guards)
const FOES = [],
  LOOT = [];
const GANGS = [
  { n: 'Hollow Boys', shirt: '#6d1f2a', hat: '#151515' },
  { n: 'Pike Kings', shirt: '#14706b', hat: '#efefef' },
  { n: 'Holmes Crew', shirt: '#24345e', hat: '#d4a017' },
];
function thugMesh(gc, guard) {
  const o = new T.Group(),
    q = new G(),
    f = tf(0, 0, 0, 0),
    skin = ['#e7bd9b', '#c98f67', '#8a5a3c'][(Math.random() * 3) | 0],
    pants = guard ? '#2b2f36' : '#22262e',
    shirt = guard ? '#5b6470' : gc.shirt;
  q.box(f, -0.11, 0, 0, 0.18, 0.82, 0.2, pants);
  q.box(f, 0.11, 0, 0, 0.18, 0.82, 0.2, pants);
  q.box(f, 0, 0.8, 0, 0.5, 0.64, 0.3, shirt);
  q.box(f, -0.32, 0.82, 0, 0.13, 0.58, 0.18, shirt);
  q.box(f, -0.32, 0.74, 0, 0.12, 0.1, 0.14, skin);
  q.box(f, 0, 1.45, 0, 0.26, 0.28, 0.26, skin);
  for (const e of [-0.06, 0.06]) q.box(f, e, 1.6, 0.131, 0.035, 0.035, 0.01, '#222');
  if (guard) {
    q.box(f, 0, 1.68, 0, 0.3, 0.08, 0.3, '#1d2733');
    q.box(f, 0, 1.68, 0.17, 0.3, 0.03, 0.12, '#1d2733');
    q.box(f, 0.12, 1.2, 0.155, 0.1, 0.1, 0.01, '#c9a227');
  } else {
    q.box(f, 0, 1.68, -0.01, 0.3, 0.1, 0.3, gc.hat);
    q.box(f, 0, 1.68, 0.17, 0.28, 0.03, 0.13, gc.hat);
  }
  o.add(q.mesh(mat));
  const ap = new T.Group();
  ap.position.set(0.32, 1.4, 0);
  const aq = new G();
  aq.box(f, 0, -0.58, 0, 0.13, 0.58, 0.18, shirt);
  aq.box(f, 0, -0.68, 0, 0.12, 0.1, 0.14, skin);
  ap.add(aq.mesh(mat));
  o.add(ap);
  const bang = label('!', '#c0181b');
  bang.scale.multiplyScalar(0.36);
  bang.position.y = 2.2;
  bang.visible = false;
  o.add(bang);
  const bc = document.createElement('canvas');
  bc.width = 64;
  bc.height = 10;
  const bt = new T.CanvasTexture(bc),
    bar = new T.Sprite(new T.SpriteMaterial({ map: bt, depthTest: false, transparent: true }));
  bar.scale.set(0.9, 0.14, 1);
  bar.position.y = 2.05;
  bar.visible = false;
  o.add(bar);
  world.add(o);
  return { o, arm: ap, bang, bar, bc, bt };
}
function foeBar(f) {
  const c = f.m.bc.getContext('2d'),
    k = clamp(f.hp / f.max, 0, 1);
  c.clearRect(0, 0, 64, 10);
  c.fillStyle = '#000a';
  c.fillRect(0, 0, 64, 10);
  c.fillStyle = k > 0.5 ? '#e2412f' : k > 0.25 ? '#f2b632' : '#ff7a1a';
  c.fillRect(1, 1, 62 * k, 8);
  f.m.bt.needsUpdate = true;
  f.m.bar.visible = k < 1 && f.st != 'ko';
}
function addFoe(x, z, post, grp, guard, inRoom, colors) {
  const f = {
    room: !!inRoom,
    x,
    z,
    y: inRoom ? 0 : ground(x, z),
    h: Math.random() * 6.3,
    post,
    g: grp,
    guard,
    hp: guard ? 80 : 60,
    max: guard ? 80 : 60,
    st: 'idle',
    t: 0,
    dmg: guard ? 16 : 12,
    spd: guard ? 4.6 : 4.2,
    wind: guard ? 0.48 : 0.58,
    rec: guard ? 0.9 : 1.15,
    loot: guard ? 0 : 1 + ((Math.random() * 2) | 0),
    m: thugMesh(colors || grp.gang || GANGS[0], guard),
  };
  if (inRoom) {
    world.remove(f.m.o);
    room.add(f.m.o);
  }
  FOES.push(f);
  foePlace(f);
  return f;
}
function foePlace(f) {
  f.m.o.position.set(f.x, f.y, f.z);
  if (f.st != 'ko') f.m.o.rotation.set(0, f.h, 0);
}
function foeRemove(f) {
  world.remove(f.m.o);
  room.remove(f.m.o);
  f.m.bt.dispose();
  const i = FOES.indexOf(f);
  if (i >= 0) FOES.splice(i, 1);
}
// fights hurt about 18% more, the same as having about 15% less health against gang members, the sheriff and other players
const FIGHT_HURT = 1.18;
function playerHurt(n) {
  S.stT = 0;
  if (S.armor > 0) {
    const a = Math.min(S.armor, n);
    S.armor -= a;
    n -= a;
    gearSave();
    if (S.armor <= 0) toast('Your body armor is shot.', 1800);
  }
  S.hp = Math.max(0, S.hp - n);
  S.hpT = 0;
  S.shake = Math.min(0.35, (S.shake || 0) + 0.22);
  HURT.style.transition = 'none';
  HURT.style.opacity = 0.75;
  requestAnimationFrame(() => {
    HURT.style.transition = 'opacity .45s';
    HURT.style.opacity = 0;
  });
  snd(95, 0.22, 'square', 0.16);
  snd(60, 0.3, 'sine', 0.25);
  hud();
  if (S.hp <= 0) knockedOut();
}
function knockedOut() {
  S.caughtT = performance.now();
  const dsF = (() => {
    try {
      return dsJobLive();
    } catch (e) {
      return false;
    }
  })();
  if (dsF) BK.failing = 1;
  try {
    dsLose('You got knocked out.');
  } catch (e) {}
  try {
    if (BF.on) {
      const m = crewMember();
      if (BF.towing || BF.tow === MP.sid) bfDropTow();
      bfClean();
      if (crewOn()) crewEv('bff', m ? 'k' : 1);
      setTimeout(
        () =>
          toast(
            m
              ? 'You went down, so the barge job fell apart for your whole crew.'
              : 'The barge job fell apart. Your setups are still good: try it again another night.',
            5000,
          ),
        3500,
      );
    }
  } catch (e) {}
  try {
    cornFail('You got knocked out.');
  } catch (e) {}
  if (S.mode == 'in') {
    for (const f of FOES.filter(f => f.room)) foeRemove(f);
    S.pendingWanted = 0;
    S.place = null;
    room.visible = false;
    room.clear();
    world.visible = sky.visible = sun.visible = hemi.visible = true;
    S.mode = 'walk';
  }
  const pk = pvpKOdrop(),
    lost = S.drugs,
    take = pk ? 0 : Math.min(S.money, 20 + Math.floor(Math.random() * 31));
  S.money -= take;
  S.hLoot = 0;
  S.hot = 0;
  try {
    if (H.dhot) {
      H.drill = 0;
      H.dhot = 0;
      heistSave();
    }
  } catch (e) {}
  if (TRK) TRK.alarmT = 0;
  S.drugs = 0;
  drugSave();
  save();
  S.hp = 60;
  S.hpT = 99;
  S.blockM = S.blockT = 0;
  for (const f of FOES) if (f.st != 'ko') f.st = 'home';
  S.x = -252;
  S.z = -108;
  S.y = ground(S.x, S.z);
  [S.x, S.z] = hit(S.x, S.z, 0.5, S.y);
  S.yaw = PI;
  S.pitch = 0;
  hud();
  $('heistb').innerHTML =
    `<h2>${S.drowned ? 'You drowned' : 'Knocked out'}</h2>${S.drowned ? `<p>The river got you. Somebody fished you out and left you on the bench outside the Village Hall, minus ${money(take)}${lost ? ` and ${lost} package${lost > 1 ? 's' : ''}` : ''}.</p>` : pk ? `<p>${pk.by} knocked you out${lost ? ` and you dropped ${lost} package${lost > 1 ? 's' : ''} where you fell` : ''}. You came to on the bench outside the Village Hall.</p>` : `<p>You came to on the bench outside the Village Hall. Somebody went through your pockets: ${money(take)}${lost ? ` and ${lost} package${lost > 1 ? 's' : ''}` : ''} gone.</p>`}<div class="act"><button id="hgo" class="p">Get up</button></div>`;
  dlg('heist', true);
  $('hgo').onclick = () => dlg('heist', false);
  if (dsF) bkFailMine('k');
}
function foeKO(f, byCar) {
  if (f.bg)
    try {
      bfFoeKO(f);
    } catch (e) {}
  if (f.onKO) {
    const k = f.onKO;
    f.onKO = null;
    k();
  }
  if (f.st != 'ko' && f.g && f.g.gang && !f.guard && !byCar) did('gang');
  f.st = 'ko';
  f.t = 0;
  f.m.bang.visible = false;
  f.m.bar.visible = false;
  f.m.arm.rotation.x = 0;
  f.m.o.rotation.set(-PI / 2, f.h, 0);
  f.m.o.position.y = f.y + 0.15;
  snd(70, 0.35, 'sine', 0.3);
  if (byCar && f.loot > 0 && !f.room && !S.carTip) {
    S.carTip = 1;
    toast('Run them over and the drugs get crushed. Fight them on foot to get the goods.', 3600);
  }
  if (f.loot > 0 && !f.room && !byCar) {
    const dt = dkRoll(),
      m = pkgMesh();
    const L = {
      x: f.x + 0.4,
      z: f.z + 0.3,
      y: ground(f.x + 0.4, f.z + 0.3, f.y + 1),
      n: f.loot,
      m,
      dt,
      rd: !!(REAL.m == 1 && f.g && f.g === realH()),
      gang: !!(f.g && f.g.gang && !f.g.mission && !f.guard),
    };
    m.position.set(L.x, L.y + 0.02, L.z);
    LOOT.push(L);
    if (!S.lootTip) {
      S.lootTip = 1;
      toast('They dropped something. Walk over and pick it up.', 3200);
    }
  }
}
// picking up a street gang's drugs draws one star, unless your face is covered by the shiesty mask from The Realist
function gangHeat(L) {
  if (!L || !L.gang || S.wanted) return;
  if (FIT.wear && FIT.wear.face && ITEMS[FIT.wear.face] && ITEMS[FIT.wear.face].mask) return;
  setWanted(
    1,
    'Somebody saw you grab their product. Cover your face with a shiesty, a gaiter or a heist mask and they can’t pin it on you.',
  );
}
function pkgMesh(col) {
  const q = new G(),
    f = tf(0, 0, 0, 0);
  q.box(f, 0, 0, 0, 0.42, 0.26, 0.3, col || '#8b6a43');
  q.box(f, 0, 0.255, 0, 0.43, 0.02, 0.08, '#e9e3cf');
  q.box(f, 0, 0, 0, 0.08, 0.27, 0.31, '#e9e3cf');
  const m = q.mesh(mat);
  world.add(m);
  return m;
}
// Weapons: everything about a swing lives here, so melee weapons can be added later as new entries
// (dmg: hit damage, counter: extra damage on a stunned or interrupted enemy, range in metres, cd: seconds between swings, cone: how centred the target must be, sound: hit pitch)
const WEAPONS = {
  none: { n: 'Nothing', dmg: 0, counter: 0, range: 2.5, cd: 0.3, cone: 0.45, sound: 120 },
  fists: { n: 'Fists', dmg: 20, counter: 12, range: 2.5, cd: 0.42, cone: 0.45, sound: 120 },
};
S.weapon = S.weapon || 'none';
const wFix = w => (w == 'none' || w == 'fists' || (S.owned || []).includes(w) ? w : 'none');
const wpn = () => WEAPONS[S.weapon] || WEAPONS.fists;
const fightSpace = () => (S.mode == 'in' ? 'room' : S.mode == 'walk' ? 'world' : null);
function roomPush(x, z) {
  x = clamp(x, -RM.w / 2 + 0.4, RM.w / 2 - 0.4);
  z = clamp(z, -RM.d / 2 + 0.6, RM.d / 2 - 0.4);
  for (const [ox, oz, w, d] of RM.obs) {
    const a = x - ox,
      b = z - oz,
      ex = w - Math.abs(a),
      ez = d - Math.abs(b);
    if (ex > 0 && ez > 0) {
      if (ex < ez) x = ox + Math.sign(a || 1) * w;
      else z = oz + Math.sign(b || 1) * d;
    }
  }
  return [x, z];
}
function punch() {
  const sp = fightSpace();
  if (!sp || open || S.punchT > 0 || isBlock()) return;
  if (S.weapon == 'none') {
    S.weapon = 'fists';
    gearSave();
    gearUI();
    toast('Fists up', 800);
  }
  const W = wpn(),
    inR = sp == 'room',
    PX = inR ? S.ix : S.x,
    PZ = inR ? S.iz : S.z;
  S.punchT = W.cd;
  fistT = 0.16;
  fistSide = S.weapon == 'fists' ? fistSide ^ 1 : 1;
  snd(240, 0.07, 'sawtooth', 0.04);
  S.energy = Math.max(0, S.energy - 0.3);
  const fx = -Math.sin(S.yaw),
    fz = -Math.cos(S.yaw);
  let best = null,
    bd = W.range;
  for (const f of FOES) {
    if (f.st == 'ko' || !!f.room !== inR) continue;
    const dx = f.x - PX,
      dz = f.z - PZ,
      d = Math.hypot(dx, dz);
    if (d < bd && (inR || Math.abs(f.y - S.y) < 1.6) && (dx * fx + dz * fz) / (d || 1) > W.cone) {
      bd = d;
      best = f;
    }
  }
  if (!best) {
    if (!inR && !pvpPunch()) pedPunch(W, PX, PZ);
    return;
  }
  if (best.imp && impPunch(best, PX, PZ)) {
    foeKO(best, false);
    return;
  }
  if (W.taser) {
    taserHit(best);
    return;
  }
  const f = best,
    inter = f.st == 'wind' && Math.random() < (f.guard ? 0.25 : 0.4),
    counter = inter || f.st == 'stun',
    dmg = W.dmg + (counter ? W.counter : 0);
  f.hp -= dmg;
  if (f.bg || f.dgi != null) bfFoeHit(f, dmg);
  if (f.bki != null)
    try {
      dsFoeHit(f, dmg);
    } catch (e) {}
  if (f.imp)
    try {
      impFoeHit(f, dmg);
    } catch (e) {}
  if (f.sg != null)
    try {
      msFoeHit(f, dmg);
    } catch (e) {}
  const d = bd || 1;
  const kb = W.kb || 0.45;
  f.x += ((f.x - PX) / d) * kb;
  f.z += ((f.z - PZ) / d) * kb;
  [f.x, f.z] = inR ? roomPush(f.x, f.z) : hit(f.x, f.z, 0.35, f.y);
  snd(counter ? W.sound + 30 : W.sound, 0.16, 'square', 0.14);
  snd(60, 0.18, 'sine', 0.22);
  if (counter) {
    toast('Counter!', 800);
  }
  if (f.st == 'idle' || f.st == 'home' || f.st == 'patrol') f.st = 'chase';
  if (f.hp <= 0) {
    foeKO(f, false);
    return;
  }
  if (inter) {
    f.st = 'stun';
    f.t = 0.55;
    f.m.bang.visible = false;
    f.m.arm.rotation.x = 0;
  }
  foeBar(f);
}
function foeTick(dt) {
  const onFoot = S.mode == 'walk',
    fx = -Math.sin(S.yaw),
    fz = -Math.cos(S.yaw);
  S.punchT = Math.max(0, S.punchT - dt);
  S.hpT += dt;
  if (S.hpT > 5 && S.hp < 100) {
    S.hp = Math.min(100, S.hp + dt * 4);
    if ((S.hp | 0) % 5 == 0) hud();
  }
  S.windNear = 0;
  for (let i = FOES.length - 1; i >= 0; i--) {
    if (!FOES[i]) continue;
    const f = FOES[i],
      R = !!f.room;
    if (f.sg != null && crewOn() && !msHost(f.sg)) {
      try {
        msMirror(f, dt);
      } catch (e) {}
      continue;
    }
    f.msm = 0;
    let PX = R ? S.ix : S.x,
      PZ = R ? S.iz : S.z,
      here = R ? S.mode == 'in' : onFoot,
      tg = null;
    if (f.sg != null && crewOn() && f.st != 'ko' && f.st != 'patrol') {
      tg = msTarget(f, R);
      if (tg && !tg.me) {
        PX = tg.x;
        PZ = tg.z;
        here = true;
      } else tg = null;
    }
    if (f.st == 'ko') {
      f.t += dt;
      if (!R && !f.bg && f.t > 40 && Math.hypot(f.x - S.x, f.z - S.z) > 40) foeRemove(f);
      continue;
    }
    if (f.st == 'patrol') {
      foePlace(f);
      continue;
    }
    const dx = PX - f.x,
      dz = PZ - f.z,
      d = Math.hypot(dx, dz) || 0.01,
      homeD = Math.hypot(f.x - f.post.x, f.z - f.post.z);
    if (
      !R &&
      !f.noCar &&
      S.mode == 'drive' &&
      S.car &&
      Math.abs(S.car.v) > 5 &&
      Math.hypot(S.car.x - f.x, S.car.z - f.z) < KINDS[S.car.k].l * 0.42 + 0.5
    ) {
      foeKO(f, true);
      continue;
    }
    if (f.st == 'idle') {
      if (here && d < 12 && (R || tg || Math.abs(S.y - f.y) < 4) && (R || losClear(f.x, f.z, PX, PZ, f.y))) {
        f.st = 'chase';
        if (!f.g.yelled) {
          f.g.yelled = 1;
          toast(
            f.g.say || (f.guard ? 'Guard: “Step away from the truck!”' : `${f.g.gang.n}: “Wrong street, buddy.”`),
            2400,
          );
          snd(200, 0.2, 'sawtooth', 0.05);
        }
      } else if (d < 25)
        f.h += Math.atan2(Math.sin(Math.atan2(dx, dz) - f.h), Math.cos(Math.atan2(dx, dz) - f.h)) * Math.min(1, dt * 2);
    } else if (f.st != 'home' && !R && (!(tg || onFoot) || d > (f.leash ? 220 : 28) || (!f.leash && homeD > 36))) {
      f.st = 'home';
      f.m.bang.visible = false;
    }
    let mv = 0,
      mx = 0,
      mz = 0;
    if (f.st == 'home') {
      const hx = f.post.x - f.x,
        hz = f.post.z - f.z,
        hd = Math.hypot(hx, hz);
      if (hd < 0.7) {
        f.st = 'idle';
        f.hp = f.max;
        foeBar(f);
      } else {
        mv = f.rush ? 4.3 : 2.6;
        mx = hx / hd;
        mz = hz / hd;
        f.h = Math.atan2(hx, hz);
      }
    } else if (f.st != 'idle') {
      f.h = Math.atan2(dx, dz);
    }
    if (f.st == 'chase') {
      if (d > 1.55) {
        mv = f.spd;
        mx = dx / d;
        mz = dz / d;
      } else {
        f.st = 'wind';
        f.t = f.wind;
        f.m.bang.visible = true;
        snd(330, 0.12, 'triangle', 0.06);
      }
    } else if (f.st == 'wind') {
      f.t -= dt;
      if (here && d < 3.2) S.windNear = 1;
      f.m.arm.rotation.x = lerp(f.m.arm.rotation.x, 1.4, Math.min(1, dt * 14));
      if (d > 1.9) {
        mv = f.spd * 0.6;
        mx = dx / d;
        mz = dz / d;
      }
      if (f.t <= 0) {
        f.m.bang.visible = false;
        f.m.arm.rotation.x = -1.55;
        if (tg && d < 2.4) {
          msHitPeer(f, tg.sid, (f.dmg + Math.random() * 6) * FIGHT_HURT);
          f.st = 'recover';
          f.t = f.rec + Math.random() * 0.5;
        } else if (here && d < 2.4) {
          const facing = (-dx * fx + -dz * fz) / d > 0.3;
          if (isBlock() && facing) {
            f.st = 'stun';
            f.t = 0.8;
            snd(950, 0.06, 'square', 0.09);
            snd(500, 0.08, 'square', 0.06);
            stamHit(f.wpn);
            if (!S.gb) toast('Blocked!', 700);
          } else {
            playerHurt((f.dmg + Math.random() * 6) * FIGHT_HURT);
            f.st = 'recover';
            f.t = f.rec + Math.random() * 0.5;
          }
        } else {
          f.st = 'recover';
          f.t = f.rec;
        }
      }
    } else if (f.st == 'recover' || f.st == 'stun') {
      f.t -= dt;
      f.m.arm.rotation.x = lerp(f.m.arm.rotation.x, 0, Math.min(1, dt * 7));
      if (f.st == 'recover' && d > 1.7) {
        mv = f.spd * 0.5;
        mx = dx / d;
        mz = dz / d;
      }
      if (f.t <= 0) {
        if (d < 1.75) {
          f.st = 'wind';
          f.t = f.wind;
          f.m.bang.visible = true;
          snd(330, 0.12, 'triangle', 0.06);
        } else f.st = 'chase';
      }
    }
    if (f.st == 'idle' || f.st == 'home') f.m.arm.rotation.x = lerp(f.m.arm.rotation.x, 0, Math.min(1, dt * 5));
    for (const o of FOES)
      if (o != f && o.st != 'ko' && !!o.room === R) {
        const ax = f.x - o.x,
          az = f.z - o.z,
          ad = Math.hypot(ax, az);
        if (ad < 0.9 && ad > 0.001) {
          f.x += (ax / ad) * (0.9 - ad) * 0.5;
          f.z += (az / ad) * (0.9 - ad) * 0.5;
        }
      }
    if (mv) {
      let X = f.x + mx * mv * dt,
        Z = f.z + mz * mv * dt;
      if (R) {
        [f.x, f.z] = roomPush(X, Z);
      } else {
        [X, Z] = hit(X, Z, 0.35, f.y);
        const gy = ground(X, Z, f.y);
        if (gy > -1) {
          f.x = X;
          f.z = Z;
        }
      }
    }
    if (here && d < 0.75) {
      f.x -= (dx / d) * (0.75 - d);
      f.z -= (dz / d) * (0.75 - d);
    }
    if (R) f.y = 0;
    else {
      const ty = ground(f.x, f.z, f.y + 0.6);
      f.y = ty > f.y ? lerp(f.y, ty, Math.min(1, dt * 12)) : Math.max(ty, f.y - dt * 12);
    }
    foePlace(f);
  }
  for (const L of LOOT) L.m.rotation.y += dt * 1.5;
  const near = FOES.some(
    f =>
      f.st != 'ko' &&
      (f.room
        ? S.mode == 'in' && Math.hypot(f.x - S.ix, f.z - S.iz) < 16
        : onFoot && Math.hypot(f.x - S.x, f.z - S.z) < 16),
  );
  FX.style.display = near || (S.weapon && S.weapon != 'fists' && (onFoot || S.mode == 'in')) ? 'block' : 'none';
  {
    const fb = $('fight'),
      on = touch && !PAD.on && (onFoot || S.mode == 'in');
    fb.style.display = on ? 'block' : 'none';
    if (on) fightPos(fb);
  }
  fistT = Math.max(0, fistT - dt);
  FX.className = isBlock() ? 'blk' : fistT > 0 ? (fistSide ? 'pr' : 'pl') : '';
  if ((onFoot || S.mode == 'in') && S.shake > 0) {
    cam.position.x += (Math.random() - 0.5) * S.shake;
    cam.position.y += (Math.random() - 0.5) * S.shake * 0.5;
    cam.position.z += (Math.random() - 0.5) * S.shake;
    S.shake = Math.max(0, S.shake - dt * 1.6);
  }
}
// a robbery that goes wrong: the cashier jumps the counter and fights you inside the store
function cashierFight(id) {
  const R = ROB[id],
    c = { shirt: id == 'clarks' ? '#2a5aa5' : '#c3262f', hat: '#202020' };
  if (RM && RM.clerk) RM.clerk.visible = false;
  S.pendingWanted = 1;
  const x = RM.cx,
    z = RM.cz + 1.25,
    f = addFoe(x, z, { x, z }, { gang: { n: 'Cashier' }, yelled: 1 }, false, true, c);
  f.hp = f.max = 55;
  f.loot = 0;
  f.st = 'chase';
  f.onKO = () => {
    const cash = R.lo + Math.floor(Math.random() * (R.hi - R.lo + 1));
    S.hot = (S.hot || 0) + cash;
    hud();
    toast(`The cashier is down. You grab ${money(cash)} from the register. Get out before the sheriff shows up!`, 4200);
    snd(990, 0.25);
    snd(1320, 0.3);
  };
  toast('The cashier jumps the counter! Block when you see the “!”', 3200);
  snd(200, 0.3, 'sawtooth', 0.1);
}
