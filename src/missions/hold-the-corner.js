// Mission 5: Hold the Corner

// ---- Hold the Corner: Lane & Memorial, three waves of Hollow Boys
const CSPOT = { x: 228.5, z: 633.5 },
  CSP = [
    [173.3, 623.4],
    [217.8, 679.8],
    [223.4, 579.6],
  ];
const CORN = { st: '', foes: [], wave: 0, t: 0, wt: 0, ctl: 0, car: null, ring: null, away: 0 };
function cornBuild() {
  CORN.st = REAL.m == 9 ? (S.cornWon ? 'won' : 'go') : '';
  try {
    const y = ground(CSPOT.x, CSPOT.z),
      q = new G(),
      f = tf(CSPOT.x + 2.2, y, CSPOT.z + 2.4, 0.6);
    q.box(f, 0, 0, 0, 0.6, 0.45, 0.6, '#3f6fb0');
    q.box(f, 0, 0.45, -0.25, 0.6, 0.5, 0.08, '#3f6fb0');
    q.box(f, 0.9, 0, 0.1, 0.55, 0.42, 0.42, '#7a5a3a');
    world.add(q.mesh(mat));
    const n = person('#c7c7c7', '#1a1410');
    n.position.set(CSPOT.x + 1.4, y, CSPOT.z + 1.6);
    n.rotation.y = -2.4;
    world.add(n);
    CORN.nate = n;
    const t = label('Fitz', '#14201a');
    t.scale.multiplyScalar(0.45);
    t.position.y = 2.2;
    n.add(t);
    addOBB(CSPOT.x + 1.4, CSPOT.z + 1.6, 0, 0.3, 0.3, y - 1, y + 2);
    const r = new T.Mesh(
      new T.RingGeometry(9.6, 10, 64),
      new T.MeshBasicMaterial({
        color: 0x3fa0ff,
        transparent: true,
        opacity: 0.5,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    );
    r.rotation.x = -PI / 2;
    r.position.set(CSPOT.x, y + 0.25, CSPOT.z);
    r.visible = false;
    world.add(r);
    CORN.ring = r;
  } catch (e) {
    console.warn('corner', e);
  }
}
function cornClear() {
  for (const f of CORN.foes) if (FOES.includes(f)) foeRemove(f);
  CORN.foes = [];
  CORN.wave = 0;
  CORN.t = 0;
  CORN.ctl = 0;
  CORN.away = 0;
  if (CORN.car) {
    CORN.car.cb = 0;
    CORN.car = null;
  }
  {
    const b = $('cornb');
    if (b) b.style.display = 'none';
  }
}
function cornThug(x, z, grp, weap) {
  const a = Math.random() * PI * 2,
    r = 1.5 + Math.random() * 3,
    post = { x: CSPOT.x + Math.sin(a) * r, z: CSPOT.z + Math.cos(a) * r };
  let X = x,
    Z = z;
  for (let i = 0; i < 8; i++) {
    const q = hit(X, Z, 0.4, ground(X, Z));
    if (!q[2]) break;
    [X, Z] = q;
  }
  const f = addFoe(X, Z, post, grp, false);
  f.noCar = 1;
  f.loot = 0;
  f.rush = 1;
  f.st = 'home';
  const wf = weap || [givePipe, giveKnife, null][(Math.random() * 3) | 0];
  if (wf) wf(f);
  foePlace(f);
  CORN.foes.push(f);
  return f;
}
function cornGroup(k, n) {
  const [x, z] = CSP[k];
  for (let i = 0; i < n; i++) cornThug(x + (Math.random() - 0.5) * 4, z + (Math.random() - 0.5) * 4, CORN.grp);
}
function cornWave() {
  CORN.wave++;
  CORN.wt = 0;
  snd(200, 0.25, 'sawtooth', 0.06);
  if (CORN.wave == 1) {
    cornGroup(1, 2);
    cornGroup(2, 2);
    toast('Here they come. Hollow Boys from both ends of Lane Street. Don’t let them set up on the corner.', 4200);
  } else if (CORN.wave == 2) {
    const [x, z] = CSP[0],
      h = Math.atan2(CSPOT.x - x, CSPOT.z - z),
      c = addCar('sedan', '#3b2f5a', x, z, h);
    c.cb = 1;
    CORN.car = c;
    cornGroup(1, 2);
    toast('A car full of Hollow Boys is rolling up Memorial Street!', 3600);
  } else {
    cornGroup(2, 2);
    cornGroup(0, 2);
    const [x, z] = CSP[1],
      L = cornThug(x, z, CORN.grp, giveKnife);
    L.max = L.hp = 150;
    L.dmg = 20;
    L.spd = 4.6;
    cornLt(L);
    toast('Hollow Boys lieutenant: “That corner’s ours now!” Here comes the last wave.', 4200);
  }
}
function cornLt(f) {
  const q = new G(),
    ff = tf(0, 0, 0, 0);
  q.box(ff, 0, 0.84, 0, 0.56, 0.5, 0.36, '#3b4231');
  q.box(ff, 0, 1.2, 0, 0.5, 0.12, 0.34, '#3b4231');
  f.m.o.add(q.mesh(mat));
  f.m.o.scale.setScalar(1.08);
  const t = label('Hollow Boys lieutenant', '#6d1f2a');
  t.scale.multiplyScalar(0.42);
  t.position.y = 2.45;
  f.m.o.add(t);
  return f;
}
function cornStart() {
  cornClear();
  CORN.grp = { gang: GANGS[0], yelled: 1, mission: 1 };
  CORN.st = 'hold';
  CORN.t = 0;
  CORN.ctl = 0;
  cornWave();
}
function cornFail(why) {
  if (CORN.st != 'hold') return;
  cornClear();
  CORN.st = '';
  snd(200, 0.5, 'sawtooth', 0.08);
  toast(`${why} Go see McGuire to try again.`, 4500);
}
function cornTick(dt) {
  const r = CORN.ring;
  if (r) r.visible = REAL.m == 9 && (CORN.st == 'go' || CORN.st == 'hold');
  if (REAL.m != 9) return;
  const d = Math.hypot(S.x - CSPOT.x, S.z - CSPOT.z);
  if (CORN.st == 'go') {
    if (d < 14 && S.mode == 'walk' && !S.wanted) cornStart();
    else if (d < 14 && S.mode == 'drive' && (!CORN.nag || performance.now() - CORN.nag > 6000)) {
      CORN.nag = performance.now();
      toast('Get out of the car. You can’t hold a corner from the driver’s seat.', 3000);
    }
    return;
  }
  if (CORN.st != 'hold') return;
  CORN.t += dt;
  CORN.wt += dt;
  // the drive-by car rolls up and they hop out
  const c = CORN.car;
  if (c && c.cb == 1) {
    const tx = CSPOT.x,
      tz = CSPOT.z,
      dd = Math.hypot(tx - c.x, tz - c.z);
    if (dd > 15.3) {
      const s = Math.min(15 * dt, dd - 15);
      c.x += ((tx - c.x) / dd) * s;
      c.z += ((tz - c.z) / dd) * s;
      c.v = 15;
      place(c);
    } else {
      c.v = 0;
      c.cb = 2;
      for (let i = 0; i < 3; i++) {
        const sx = c.x + Math.cos(c.h) * (i - 1) * 1.4 + Math.sin(c.h) * 1.5,
          sz = c.z - Math.sin(c.h) * (i - 1) * 1.4 + Math.cos(c.h) * 1.5;
        cornThug(sx, sz, CORN.grp);
      }
      snd(180, 0.2, 'square', 0.08);
      toast('They’re jumping out!', 1800);
    }
  }
  const live = CORN.foes.filter(f => f.st != 'ko'),
    pending = c && c.cb == 1;
  if (CORN.wave < 3 && (CORN.wt > 48 || (!live.length && !pending && CORN.wt > 8))) cornWave();
  else if (CORN.wave >= 3 && !live.length && !pending) {
    cornClear();
    CORN.st = 'won';
    S.cornWon = 1;
    realSave();
    snd(990, 0.2);
    setTimeout(() => snd(1320, 0.25), 140);
    toast('The corner’s locked down. Fitz is still standing. Go see McGuire.', 4500);
    return;
  }
  const inZ = live.filter(f => Math.hypot(f.x - CSPOT.x, f.z - CSPOT.z) < 10).length,
    me = S.mode == 'walk' && d < 10;
  CORN.ctl = clamp(CORN.ctl + (inZ && !me ? dt * 0.035 * Math.min(inZ, 4) : -dt * 0.05), 0, 1);
  if (CORN.ctl >= 1) {
    cornFail('The Hollow Boys took the corner.');
    return;
  }
  CORN.away = d > 140 ? CORN.away + dt : 0;
  if (CORN.away > 8) {
    cornFail('You left the corner.');
    return;
  }
  cornUI(live.length, inZ);
}
function cornUI(n, inZ) {
  let b = $('cornb');
  if (!b) {
    b = document.createElement('div');
    b.id = 'cornb';
    b.style.cssText =
      'position:fixed;top:calc(env(safe-area-inset-top,0px) + 126px);left:12px;width:min(320px,calc(100vw - 154px));z-index:12;background:#0b1424cc;color:#fff;border-radius:10px;padding:7px 10px;font:800 13px/1.2 system-ui,sans-serif;pointer-events:none';
    b.innerHTML =
      '<div id="cornt"></div><div style="height:8px;margin-top:5px;border-radius:4px;background:#ffffff33;overflow:hidden"><div id="cornf" style="height:100%;width:0;background:#e2412f"></div></div>';
    document.body.appendChild(b);
  }
  b.style.display = 'block';
  $('cornf').style.width = Math.round(CORN.ctl * 100) + '%';
  $('cornt').textContent = `Hold the corner · wave ${CORN.wave}/3 · ${n} left` + (inZ ? ' · they’re taking it!' : '');
}
function m45Tick(dt) {
  try {
    pinTick();
  } catch (e) {}
  try {
    lkTick(dt);
    lkInTick(dt);
  } catch (e) {
    console.warn('lockup', e);
  }
  try {
    pdTick(dt);
  } catch (e) {
    console.warn('pd', e);
  }
  try {
    cornTick(dt);
  } catch (e) {
    console.warn('corner', e);
  }
}
function m45Brief4(show, B) {
  show(
    `<h2>The Realist</h2><p>“Remember that stash house on Pike they raided last month? Police walked out with a bag of my cash and my ledger. That ledger got names in it. Some of ’em yours.”</p>
  <p>“It’s sitting in the evidence locker at the police station on Hamilton Street, the one with the courthouse. Night shift is two officers and a camera. Staff door’s out back by the park.”</p>
  <p>“The keycard for the evidence cage is in the sergeant’s office. Go after 10 PM, get my bag, get out. Nobody sees you, there’s a bonus in it.”</p>`,
    B('I’m on it', 'ra', 1) + B('Not right now', 'rx'),
  );
  $('ra').onclick = () => {
    REAL.m = 7;
    S.evid = 0;
    S.evc = 0;
    realSave();
    dlg('menu', false);
    snd(660, 0.12);
    toast('Police station on Hamilton Street. The back door is marked on your map. Go after 10 PM.', 3800);
  };
  $('rx').onclick = () => dlg('menu', false);
}
function m45Realist4(show, B, bye) {
  if (!S.evid) return bye('“Police station on Hamilton Street. After 10 PM. Staff door’s out back by the park.”');
  if (S.wanted) return bye('“You brought the law to my door? Lose ’em first.”');
  const clean = !!S.evc,
    pay = clean ? 1500 : 1250;
  S.money += pay;
  did('mg');
  S.evid = 0;
  S.evc = 0;
  REAL.m = 8;
  REAL.rt = Date.now() + REAL_CD;
  REAL.told = 0;
  realSave();
  save();
  hud();
  snd(990, 0.2);
  setTimeout(() => snd(1320, 0.25), 140);
  show(
    `<h2>The Realist</h2><p>He counts the cash, then flips through the ledger and drops it in a burn barrel. “Clean slate.”</p><p>${clean ? '“Nobody even saw you? That’s real. Here’s ' + money(1500) + ' for keeping it quiet.”' : '“Heard the whole station lit up. Sloppy, but you got it. Here’s ' + money(1250) + '.”'}</p>
  <p>“Come see me again soon. Hollow Boys got a new lieutenant, and I don’t like what I’m hearing.”</p><p style="font-weight:800;color:#00693e">+${money(pay)}</p>`,
    B('Bet', 'rx', 1),
  );
  $('rx').onclick = () => dlg('menu', false);
}
function m45Brief5(show, B) {
  show(
    `<h2>The Realist</h2><p>“Told you. Hollow Boys got a new lieutenant, and he wants my corner. Lane and Memorial, right down the street. Fitz is out there by himself.”</p>
  <p>“They’re coming tonight, a few at a time. Hold that corner. Don’t let them set up on it. And get out the car: you can’t hold a corner from the driver’s seat.”</p>`,
    B('Say less', 'ra', 1) + B('Not right now', 'rx'),
  );
  $('ra').onclick = () => {
    REAL.m = 9;
    S.cornWon = 0;
    CORN.st = 'go';
    realSave();
    dlg('menu', false);
    snd(660, 0.12);
    toast('McGuire’s corner is at Lane and Memorial. Stand on it and get ready.', 3600);
  };
  $('rx').onclick = () => dlg('menu', false);
}
function m45Realist5(show, B, bye) {
  if (!S.cornWon) {
    if (CORN.st == 'hold') return bye('“Why you over here? Get back on that corner!”');
    CORN.st = 'go';
    return bye('“Lane and Memorial. Get out there and hold it down.”');
  }
  S.cornWon = 0;
  CORN.st = '';
  REAL.m = 10;
  REAL.told = 0;
  realSave();
  save();
  hud();
  snd(990, 0.2);
  setTimeout(() => snd(1320, 0.25), 140);
  lkChoose(
    show,
    B,
    `<p>“I watched the whole thing from my porch. Their lieutenant laid out on Lane Street? They ain’t coming back around here.”</p><p>“I ain’t paying you for this one. I’m doing you better: you get your own lockup. My product, your spot, your cut.”</p>`,
  );
}
