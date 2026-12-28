// The Village Hall heist

// --- the Village Hall job
const H = { job: 0, van: 0, cs: [0, 0, 0], drill: 0, hv: 0, last: 0, crew: null };
try {
  Object.assign(H, JSON.parse(localStorage.gtaHeist || '{}'));
  H.cs = Array.isArray(H.cs) ? H.cs.slice(0, 3).map(v => (v ? 1 : 0)) : [0, 0, 0];
  while (H.cs.length < 3) H.cs.push(0);
} catch (e) {}
function heistSave() {
  if (H.drill && !H._pd) H.dSet = Date.now();
  H._pd = H.drill;
  try {
    MP.lastSent = '';
  } catch (e) {}
  try {
    const q = crewMember() && CR.saved ? CR.saved : H;
    localStorage.gtaHeist = JSON.stringify({
      job: q.job,
      van: q.van,
      cs: q.cs,
      drill: q.drill,
      dhot: H.dhot ? 1 : 0,
      hv: H.hv,
      last: H.last,
    });
  } catch (e) {}
  try {
    cloudSoon();
  } catch (e) {}
}
const VH = { door: [-253.51, -141.74], op: [-254.41, -139.24], n: [-0.348, 0.939] },
  DROP = { x: 1491, z: 178, n: 'the Zoar Baptist Church lot' };
const VAN_SPOT = { x: -1185.8, z: -647.7, h: -0.23 };
const CASE = [
  [-236.5, -142.5, 'the camera over the side door'],
  [-273, -161.5, 'the night guard through the office window'],
  [-257, -175, 'the back door and its alarm box'],
];
const COOL = 15 * 60e3;
let WP = null;
const VAN = { o: null };
P.vhall = { n: 'Coal Grove Village Hall', k: 'vhall', hi: '' };
P.pd = { n: 'Coal Grove Police', k: 'pd', hi: '' };
P.lockup = { n: 'Your lockup', k: 'lockup', hi: '' };
const night = () => S.t >= 22 || S.t < 5,
  dusk = () => S.t >= 20 || S.t < 5;
const prepsDone = () => H.van && H.cs.every(Boolean) && H.drill;
function vhDoor() {
  const wx = -253.38,
    wz = -142.08,
    nx = -0.348,
    nz = 0.938,
    r = Math.atan2(nx, nz),
    y = ground(wx + nx * 1.2, wz + nz * 1.2),
    f = tf(wx + nx * 0.07, y, wz + nz * 0.07, r),
    q = new G();
  q.box(f, 0, -0.7, 0.5, 3.3, 0.82, 1.1, '#a19e97');
  q.box(f, 0, -0.05, 0, 2.95, 3.35, 0.14, '#ece8de');
  q.box(f, 0, 3.3, 0.02, 3.2, 0.18, 0.2, '#d9d4c6');
  for (const sx of [-1, 1]) {
    q.box(f, sx * 0.54, 0.04, 0.06, 1.02, 2.55, 0.1, '#5b3a24');
    q.box(f, sx * 0.54, 1.3, 0.12, 0.62, 1.0, 0.02, '#a9cbe0');
    q.box(f, sx * 0.54, 0.35, 0.12, 0.62, 0.6, 0.02, '#4a2f1d');
    q.box(f, sx * 0.1, 1.05, 0.14, 0.05, 0.32, 0.05, '#d4bd72');
  }
  q.box(f, 0, 2.62, 0.08, 2.2, 0.12, 0.12, '#4a2f1d');
  q.box(f, 0, 2.74, 0.08, 2.1, 0.5, 0.06, '#a9cbe0');
  q.box(f, 1.25, 2.3, 0.14, 0.24, 0.32, 0.2, '#f5e7a3');
  q.box(f, -1.25, 2.3, 0.14, 0.24, 0.32, 0.2, '#f5e7a3');
  world.add(q.mesh(mat));
  const sp = f(0, 3.95, 0.14);
  sign(world, 'VILLAGE HALL', sp[0], sp[1], sp[2], r, 3.4, 0.55, { bg: '#1e2a4a', fg: '#f4f1e8' });
}
function heistInit() {
  homesInit();
  try {
    vhDoor();
  } catch (e) {
    console.warn('vh door', e);
  }
  try {
    pdBuild();
  } catch (e) {
    console.warn('pd', e);
  }
  try {
    lkBuild();
  } catch (e) {
    console.warn('lockup', e);
  }
  try {
    hoopsBuild();
  } catch (e) {
    console.warn('hoops', e);
  }
  try {
    cornBuild();
  } catch (e) {
    console.warn('corner', e);
  }
  ents.push({
    id: 'vhall',
    n: 'Coal Grove Village Hall',
    x: VH.door[0],
    z: VH.door[1],
    ox: VH.op[0],
    oz: VH.op[1],
    nx: VH.n[0],
    nz: VH.n[1],
    tx: VH.door[0],
    tz: VH.door[1],
  });
  const bm = new T.Mesh(
    new T.CylinderGeometry(1.4, 1.4, 70, 16, 1, true),
    new T.MeshBasicMaterial({
      color: 0xffd84a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: T.DoubleSide,
      fog: false,
    }),
  );
  bm.visible = false;
  world.add(bm);
  VAN.beam = bm;
  if (H.job) vanSpawn();
}
function vanSpawn(at) {
  if (VAN.o && cars.includes(VAN.o)) return;
  let x = VAN_SPOT.x,
    z = VAN_SPOT.z,
    h = VAN_SPOT.h;
  if (at) {
    [x, z, h] = at;
  } else {
    const HO = crewMember() ? CR.house : OWN;
    if (H.van && HO && HOMES[HO].drive) {
      const p = HOMES[HO].drive;
      x = p[0];
      z = p[2];
      h = HOMES[HO].dh || 0;
    }
  }
  const o = addCar('van', '#f1f1ee', x, z, h);
  o.wv = 1;
  o.fuel = 80;
  const tag = label('Work van', '#14201a');
  tag.scale.multiplyScalar(0.5);
  tag.position.y = 3.4;
  o.m.add(tag);
  VAN.o = o;
}
function vanPark() {
  const o = VAN.o;
  if (!o || S.car == o || !OWN || !HOMES[OWN].drive) return;
  const p = HOMES[OWN].drive;
  o.x = p[0];
  o.z = p[2];
  if (HOMES[OWN].dh != null) o.h = HOMES[OWN].dh;
  o.v = 0;
  place(o);
}
function vanNear(x, z, r) {
  const o = VAN.o;
  return o && cars.includes(o) && Math.hypot(o.x - x, o.z - z) < r;
}
function heistNext() {
  if (S.hLoot)
    return {
      x: DROP.x,
      z: DROP.z,
      t: `Drive the money to ${DROP.n}${S.wanted ? ' once you’ve lost the sheriff' : ''}.`,
    };
  if (!H.job) return bhNext();
  if (!H.van) {
    if (S.car && S.car.wv) {
      const e = crewHomeDoor();
      return e
        ? {
            x: e.ox,
            z: e.oz,
            t: crewMember() ? 'Drive the work van to your crew leader’s house.' : 'Drive the work van to your house.',
          }
        : null;
    }
    const o = VAN.o;
    return o && o.mv
      ? {
          x: o.x,
          z: o.z,
          t: crewMember()
            ? 'Pick up the work van and drive it to your crew leader’s house.'
            : 'Pick up the work van and drive it to your house.',
        }
      : o
        ? {
            x: o.x,
            z: o.z,
            t: 'Steal the work van from the Vertiv garage in Ironton. Sneak past the workers or fight them for it.',
          }
        : null;
  }
  const i = H.cs.indexOf(0);
  if (i >= 0)
    return {
      x: CASE[i][0],
      z: CASE[i][1],
      t: dusk() ? `Photograph ${CASE[i][2]}.` : 'Case the Village Hall after 8 PM. Sleep at home to skip ahead.',
    };
  if (!H.drill) {
    return WZ.box
      ? {
          x: WZ.box.x,
          z: WZ.box.z,
          t: 'Steal the drill from the road crew’s job box on US 52. They’ll call the sheriff.',
        }
      : null;
  }
  return {
    x: VH.op[0],
    z: VH.op[1],
    t: night()
      ? 'Park the work van at the Village Hall and break in.'
      : 'Wait for 10 PM, then take the work van to the Village Hall.',
  };
}
let hT = 0,
  lastPlace = null;
function vanFail() {
  const o = VAN.o;
  VAN.o = null;
  if (o) o.wv = 0;
  if (S.hLoot > 0) {
    toast('The work van is wrecked. Get the bag to the drop any way you can.', 4000);
    return;
  }
  H.van = 0;
  heistSave();
  snd(200, 0.5, 'sawtooth', 0.08);
  toast(
    'Mission failed: the work van is wrecked. There’s another one in the Vertiv garage, or talk to Jeremy to start the setup over.',
    6500,
  );
  setTimeout(() => {
    if (H.job) vanSpawn();
  }, 1500);
}
function heistTick(dt) {
  hT += dt;
  if (S.mode == 'title') return;
  if (H.job && VAN.o && VAN.o.wreck) vanFail();
  if (lastPlace == 'vhall' && S.place != 'vhall') vhExit();
  lastPlace = S.place;
  if (hT > 0.5) {
    hT = 0;
    const n = heistNext();
    WP = n;
    if (VAN.beam) {
      VAN.beam.visible = !!n && S.mode != 'in';
      if (n) {
        VAN.beam.position.set(n.x, ground(n.x, n.z) + 35, n.z);
      }
    }
  }
  if (H.job && !H.van && S.mode == 'drive' && S.car && S.car.wv) {
    const e = crewHomeDoor();
    if (e && Math.hypot(S.x - e.ox, S.z - e.oz) < 14 && Math.abs(S.car.v) < 4) {
      H.van = 1;
      heistSave();
      snd(880, 0.2);
      toast('Van’s parked at your place. Keep it: you’ll drive it to the job.', 4200);
    }
  }
  if (S.hLoot && Math.hypot(S.x - DROP.x, S.z - DROP.z) < 12) {
    if (S.wanted) {
      if (!H.dropNag || performance.now() - H.dropNag > 5000) {
        H.dropNag = performance.now();
        toast('Jeremy won’t come out with the sheriff on your tail. Lose them first.', 3000);
      }
    } else heistPay();
  }
}
function heistOffer() {
  {
    const w = wzOffer();
    if (w) return w;
  }
  if (!H.job) return null;
  const i = CASE.findIndex((c, k) => !H.cs[k] && Math.hypot(S.x - c[0], S.z - c[1]) < 3.2);
  if (i < 0) return null;
  return [
    'Take a photo',
    () => {
      if (!dusk()) {
        toast('Too many people around. Come back after 8 PM.', 2600);
        return;
      }
      H.cs[i] = 1;
      heistSave();
      snd(1500, 0.05, 'square', 0.08);
      const fl = document.createElement('div');
      fl.style.cssText =
        'position:fixed;inset:0;background:#fff;opacity:.85;z-index:50;pointer-events:none;transition:opacity .4s';
      document.body.append(fl);
      setTimeout(() => (fl.style.opacity = 0), 30);
      setTimeout(() => fl.remove(), 500);
      const left = H.cs.filter(v => !v).length;
      toast(
        left
          ? `Photo of ${CASE[i][2]}. ${left} more to go.`
          : 'That’s everything. You know the guard’s route, where the camera feed runs, and how the back door is wired.',
        3800,
      );
    },
  ];
}
function entLabel(id) {
  if (id == 'desco')
    return dsOpen()
      ? [
          'Go inside',
          () => {
            if (S.wanted) {
              toast('Not with the sheriff on you. Lose them first.', 2500);
              return;
            }
            if (DS.kick && Date.now() - DS.kick < 120000) {
              toast('The guard at the door shakes his head. Give it a couple of minutes.', 2600);
              return;
            }
            dsEnter();
          },
        ]
      : ['Try the door', () => toast('DESCO is closed. Lobby hours are 9 AM to 5 PM.', 2600)];
  if (id == 'home') {
    if (OWN == 'big') {
      if (visitHosts('house', 'big').length)
        return visitDoor('house', 'big', [
          'Go into your house',
          () => {
            if (S.wanted) {
              toast('The sheriff is on you. Lose them first.', 2500);
              return;
            }
            S.host = null;
            enter('home');
          },
        ]);
    } else {
      const v = visitDoor('house', 'big', null);
      if (v) return v;
      return ['Look at the house for sale', () => homeBuyUI('big')];
    }
  }
  if (id == 'h_small' || id == 'h_mid' || id == 'h_hill' || id == 'h_mansion') {
    const k = id.slice(2),
      own =
        OWN == k
          ? [
              'Go inside',
              () => {
                if (S.wanted) {
                  toast('The sheriff is on you. Lose them first.', 2500);
                  return;
                }
                S.host = null;
                liteEnter(k);
              },
            ]
          : null;
    const v = visitDoor('house', k, own);
    if (v) return v;
    return ['Look at the house for sale', () => homeBuyUI(k)];
  }
  if (id == 'vhall') {
    if (!H.job || !prepsDone())
      return [
        'Try the door',
        () => toast(night() || !dusk() ? 'The Village Hall is locked.' : 'Locked. Office hours are over.', 2200),
      ];
    return [
      'Break in',
      () => {
        if (S.wanted) {
          toast('Not with the sheriff watching. Lose them first.', 2500);
          return;
        }
        if (!night()) {
          toast('Too early. Wait until 10 PM, when the building’s empty except for the night guard.', 3200);
          return;
        }
        if (!vanNear(VH.op[0], VH.op[1], 40) && !crewVanAtHall()) {
          toast('Bring the work van and park it out front first. Nobody looks twice at a work van.', 3600);
          return;
        }
        vhEnter();
      },
    ];
  }
  return null;
}
function heistUI() {
  {
    const d = djS();
    if (!H.job && d && d.job && !(bhS() && bhS().job)) {
      djBoard();
      return;
    }
  }
  if (!H.job) {
    const s = bhS();
    if (s && s.job) {
      bhBoard();
      return;
    }
  }
  heistUI0();
}
function heistUI0() {
  const ck = v => (v ? '<b style="color:#2e8b3e">✓</b>' : '<b style="color:#b3202a">•</b>');
  if (!OWN) {
    $('menub').innerHTML =
      '<h2>Planning board</h2><p>Buy a house first.</p><div class="act"><button id="hx" class="p">Okay</button></div>';
  } else if (!H.job) {
    const wait = H.last && Date.now() - H.last < COOL;
    $('menub').innerHTML =
      `<h2>Planning board</h2><p>${wait ? `Jeremy says lay low for ${Math.ceil((COOL - (Date.now() - H.last)) / 60e3)} more minutes.` : 'Nothing pinned up yet. Talk to Jeremy at Zoar Baptist Church.'}</p><div class="act"><button id="hx" class="p">Okay</button></div>`;
  } else {
    const n = heistNext();
    $('menub').innerHTML =
      `<h2>The Village Hall job</h2><p>The Village Hall keeps the week’s collections (water bills, fines, permit fees) in a safe in the back office until Monday. One night guard, one camera. Solo or with a friend.</p>
  <div class="row"><b>${ck(H.van)} Steal a work van</b><span>Vertiv, Ironton</span></div><p style="font-size:14px;margin:0 0 8px">It’s in the maintenance garage at the Vertiv plant on South 9th Street. Three workers with wrenches keep an eye on it: sneak past them or fight them. Drive it home. You’ll take it to the job so nobody looks twice.</p>
  <div class="row"><b>${ck(H.cs.every(Boolean))} Case the building</b><span>${H.cs.filter(Boolean).length}/3 photos</span></div><p style="font-size:14px;margin:0 0 8px">After 8 PM, photograph the camera, the guard and the back door from outside.</p>
  <div class="row"><b>${ck(H.drill)} Steal a drill</b><span>US 52 work zone</span></div><p style="font-size:14px;margin:0 0 8px">The road crew keeps a heavy-duty drill in their job box. Taking it gets you 1 star, but it’s a heist star: no fine if you’re caught, though you’ll lose the drill. It gets used up on the safe. Optional: Family Dollar sells a taser if you want something for the guard.</p>
  <div class="row"><b>${ck(0)} The job</b><span>10 PM to 5 AM</span></div><p style="font-size:14px;margin:0 0 8px"><b>Quiet:</b> cut the camera feed, get past or tase the guard, drill the safe without overheating it: ${money(4000)}–${money(5000)}. <b>Loud:</b> if the alarm goes off you still get the safe, but some cash burns in the scramble (${money(2500)}–${money(3500)}) and the sheriff comes hard. Then drive the bag to ${DROP.n}. Everyone in your crew splits it, plus a 30% crew bonus.</p>
  ${n ? `<p><b>Next:</b> ${n.t}</p>` : ''}<div class="act"><button id="hx" class="p">Got it</button></div>`;
  }
  $('hx').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
// Jeremy now hands out the work
function jeremyUI() {
  if (!crewMember() && OWN && !S.hLoot && !H.job && !BH.job && (DJ.job || djUnlocked())) {
    djPitch();
    return;
  }
  if (!crewMember() && OWN && !S.hLoot && !H.job && (BH.job || (H.hv | 0) >= 1)) {
    bhPitch();
    return;
  }
  jeremyUI0();
}
function jeremyUI0() {
  if (crewMember()) {
    const L = leadPeer();
    $('menub').innerHTML =
      `<h2>Jeremy</h2><p>“You’re running with ${L ? clean(nameOf(L)) : 'a crew'}. It’s their job, so help them with it.”</p>${heistNext() ? `<p><b>Next:</b> ${heistNext().t}</p>` : ''}<div class="act"><button id="jrx" class="p">Okay</button></div>`;
    $('jrx').onclick = () => dlg('menu', false);
    dlg('menu', true);
    return;
  }
  let met = 0;
  try {
    met = +localStorage.getItem('cg_jeremy') || 0;
  } catch (e) {}
  try {
    localStorage.setItem('cg_jeremy', '1');
  } catch (e) {}
  let body,
    btn = '';
  if (!met)
    body = `<p>“Sit down, sit down. I’m Jeremy. Sundays I run the sound board here. The rest of the week I mostly listen, and your name keeps coming up.”</p><p>“Gas stations and fist fights are small money and big risk. I plan the other kind: the right job, the right crew, in and out.”</p>`;
  else body = '';
  if (!OWN)
    body += `<p>“First thing: get yourself a place. I don’t do business with people who sleep in their car. Somewhere to lay low, somewhere to plan.”</p><div class="row"><b>${HOMES.small.n}</b><span>${money(HOMES.small.price)}</span></div><div class="row"><b>${HOMES.mid.n}</b><span>${money(HOMES.mid.price)}</span></div><div class="row"><b>${HOMES.big.n}</b><span>${money(HOMES.big.price)}</span></div><div class="row"><b>${HOMES.hill.n}</b><span>${money(HOMES.hill.price)}</span></div><div class="row"><b>${HOMES.mansion.n}</b><span>${money(HOMES.mansion.price)}</span></div><p style="font-size:14px;opacity:.8">They’re on your map. Come back when you’ve got keys.</p>`;
  else if (S.hLoot) body += `<p>“What are you doing in here with that bag? Out to the lot. Now.”</p>`;
  else if (!H.job) {
    const wait = H.last && Date.now() - H.last < COOL;
    if (wait)
      body += `<p>“That was good work. Now we lay low. Give it ${Math.ceil((COOL - (Date.now() - H.last)) / 60e3)} minutes before we do it again.”</p>`;
    else {
      body += `<p>“${H.hv ? 'Same job, same town, they never learn. Want to run it again?' : 'Here’s one to start with. The Village Hall. Every week the collections sit in a safe in the back office until the bank pickup on Monday: water bills, fines, permits. One night guard, older fella, and one camera.'}”</p><p>“You’ll need three things: a work van nobody looks twice at, a look at the place after dark, and a drill. There’s a road crew working on 52 that leaves a good one in their job box. Grab it and they’ll call the sheriff, so be ready to run. If you want something for the guard, Dan Harmon sells tasers out of the back of his SUV in the Family Dollar lot. Do it quiet and it’s four, five thousand. Bring a friend if you want, you split it.”</p>`;
      btn = '<button id="jgo" class="p">I’m in</button>';
    }
  } else {
    body += `<p>“${prepsDone() ? 'You’re ready. After ten tonight, take the van and go.' : 'How’s the prep coming? It’s all on your planning board.'}”</p><p><b>Next:</b> ${heistNext()?.t || ''}</p>`;
    btn = '<button id="jre">Start the setup over</button>';
  }
  $('menub').innerHTML =
    `<h2>Jeremy</h2>${body}<div class="act">${btn}<button id="jrx"${btn.includes('jgo') ? '' : ' class="p"'}>${btn.includes('jgo') ? 'Not yet' : 'Leave'}</button></div>`;
  $('jrx').onclick = () => dlg('menu', false);
  if ($('jre'))
    $('jre').onclick = () => {
      H.van = 0;
      H.cs = [0, 0, 0];
      if (VAN.o && cars.includes(VAN.o) && S.car != VAN.o) {
        world.remove(VAN.o.m);
        cars.splice(cars.indexOf(VAN.o), 1);
      }
      VAN.o = null;
      heistSave();
      vanSpawn();
      dlg('menu', false);
      toast(
        'Setup restarted. There’s a fresh work van in the Vertiv garage. You’ll need new photos too. Keep the drill if you bought one.',
        5000,
      );
    };
  if ($('jgo'))
    $('jgo').onclick = () => {
      H.job = 1;
      H.van = 0;
      H.cs = [0, 0, 0];
      CR.vh = {};
      heistSave();
      vanSpawn();
      if (crewOn()) crewEv('start');
      dlg('menu', false);
      snd(660, 0.2);
      toast('Job’s on. Start with the work van in the Vertiv garage in Ironton. Follow the yellow light.', 4500);
    };
  snd(220, 0.15, 'triangle', 0.06);
  dlg('menu', true);
}
// inside the Village Hall
const VS = {};
function vhEnter() {
  S.place = 'vhall';
  S.mode = 'in';
  room.clear();
  const w = 14,
    d = 12,
    Hh = 3.2,
    q = new G(),
    f = tf(0, 0, 0, 0),
    obs = [],
    ob = (x, z, hw, hd) => obs.push([x, z, hw, hd]);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const x = -w / 2 + i,
        z = -d / 2 + j;
      q.quad(
        [x, 0, z + 1],
        [x + 1, 0, z + 1],
        [x + 1, 0, z],
        [x, 0, z],
        z >= 0 ? ((i + j) % 2 ? '#9a9588' : '#a8a395') : '#5d6a78',
      );
      q.quad([x, Hh, z], [x + 1, Hh, z], [x + 1, Hh, z + 1], [x, Hh, z + 1], '#d9d6cc');
    }
  const wall = '#cdc6b3';
  q.box(f, 0, 0, -d / 2 - 0.1, w, Hh, 0.2, wall);
  q.box(f, 0, 0, d / 2 + 0.1, w, Hh, 0.2, wall);
  q.box(f, -w / 2 - 0.1, 0, 0, 0.2, Hh, d, wall);
  q.box(f, w / 2 + 0.1, 0, 0, 0.2, Hh, d, wall);
  // partition between lobby and offices, gap in the middle
  for (const s of [-1, 1]) {
    q.box(f, s * 4.1, 0, 0, 5.8, Hh, 0.16, wall);
    ob(s * 4.1, 0, 2.9, 0.12);
  }
  q.box(f, 0, 2.3, 0, 2.4, Hh - 2.3, 0.16, wall);
  q.box(f, 0, 0, d / 2 - 0.04, 1.9, 2.4, 0.08, '#4a3a2a');
  for (const x of [-4.5, 4.5]) q.box(f, x, 1, d / 2 - 0.02, 2, 1.3, 0.05, '#24303a');
  // lobby: service counter, chairs, flag, notice board
  q.box(f, -3.5, 0, 2.4, 5, 1.05, 0.7, '#7a5a3a');
  q.box(f, -3.5, 1.05, 2.4, 5.1, 0.05, 0.8, '#d8d2c4');
  ob(-3.5, 2.4, 2.55, 0.4);
  for (let i = 0; i < 4; i++) {
    q.box(f, 3 + i * 0.9, 0, 5.2, 0.6, 0.45, 0.6, '#2f4a6b');
    q.box(f, 3 + i * 0.9, 0.45, 5.48, 0.6, 0.55, 0.08, '#2f4a6b');
  }
  ob(4.35, 5.2, 1.8, 0.35);
  q.box(f, -6.7, 0, 4.6, 0.06, 2.4, 0.06, '#c9a227');
  q.box(f, -6.55, 1.7, 4.6, 0.3, 0.6, 0.04, '#b5201c');
  q.box(f, -6.55, 1.95, 4.6, 0.3, 0.08, 0.05, '#f4f2ec');
  q.box(f, -6.55, 2.15, 4.6, 0.3, 0.08, 0.05, '#f4f2ec');
  q.box(f, 6.95, 1.2, 1.8, 0.05, 1, 1.6, '#6b4a33');
  q.box(f, 6.92, 1.3, 1.8, 0.04, 0.8, 1.4, '#c9a074');
  // junction box by the door, camera in the corner
  q.box(f, 6.92, 1.1, 4.6, 0.12, 0.7, 0.5, '#7d8288');
  q.box(f, 6.85, 1.4, 4.6, 0.02, 0.12, 0.3, '#f2c400');
  q.box(f, -6.8, 2.7, 5.7, 0.3, 0.25, 0.3, '#2a2a2a');
  q.box(f, -6.6, 2.66, 5.5, 0.3, 0.18, 0.18, '#1a1a1a');
  // offices: desks, filing cabinets, the safe
  for (const [x, z] of [
    [-5, -2.5],
    [-2.5, -2.5],
    [-5, -4.8],
  ]) {
    q.box(f, x, 0, z, 1.5, 0.75, 0.8, '#8a6a45');
    q.box(f, x, 0.75, z, 1.6, 0.05, 0.85, '#6b4a33');
    q.box(f, x, 0.8, z - 0.1, 0.5, 0.35, 0.05, '#1d2733');
    ob(x, z, 0.8, 0.45);
  }
  for (let i = 0; i < 3; i++) {
    q.box(f, 1.6 + i * 0.6, 0, -5.65, 0.55, 1.4, 0.6, '#7d8288');
    ob(1.6 + i * 0.6, -5.65, 0.3, 0.32);
  }
  q.box(f, 5.4, 0, -5.4, 1.2, 1.4, 1, '#2f3337');
  q.box(f, 5.4, 0.1, -4.88, 1, 1.2, 0.04, '#3d4247');
  q.box(f, 5.2, 0.7, -4.84, 0.22, 0.22, 0.05, '#c9a227');
  q.box(f, 5.75, 0.6, -4.84, 0.06, 0.4, 0.06, '#888');
  ob(5.4, -5.4, 0.65, 0.55);
  room.add(q.mesh(mat, 0, 0));
  room.add(new T.HemisphereLight(0x8090a8, 0x2a2a30, 0.9));
  for (const [x, z] of [
    [0, 3.5],
    [-4, -3.5],
    [4, -3.5],
  ]) {
    const p = new T.PointLight(0xdfe8ff, 5, 9, 1.6);
    p.position.set(x, Hh - 0.3, z);
    room.add(p);
  }
  // camera sweep cone (visible so players can read it)
  const cone = new T.Mesh(
    new T.ConeGeometry(2.6, 7, 20, 1, true),
    new T.MeshBasicMaterial({
      color: 0xff3030,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  cone.geometry.translate(0, -3.5, 0);
  cone.geometry.rotateX(-PI / 2);
  const cg = new T.Group();
  cg.position.set(-6.6, 2.6, 5.4);
  cg.add(cone);
  room.add(cg);
  const g = addFoe(0, -1.5, { x: 0, z: -1.5 }, { gang: { n: 'Guard' }, yelled: 1 }, true, true);
  g.st = 'patrol';
  g.hg = 1;
  g.guard = false;
  g.wp = 2;
  giveBaton(g);
  g.wait = 0;
  g.sg = 'vh';
  g.si = 0;
  RM = { w, d, obs, seats: [], clerk: new T.Object3D(), cx: 99, cz: 99 };
  Object.assign(VS, { g, cg, cone, cut: 0, alarm: 0, det: 0, cdet: 0, loot: 0, ring: null, t: 0, ex: 0 });
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = d / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  toast(
    crewOn() && crewPeers().some(p => p.presence.g && p.presence.g.pl == 'vhall')
      ? 'You’re in with your crew. Camera in the corner, junction box by the door.'
      : 'You’re in. Camera in the corner, junction box by the door. The guard walks the offices.',
    4200,
  );
  heistInvite();
  try {
    crewVhSync();
  } catch (e) {}
}
const GPATH = [
  [0, 1.2],
  [0, -1.4],
  [4.2, -3.2],
  [0, -1.4],
  [-3.6, -3.6],
  [0, -1.4],
];
function vhTick(dt) {
  const v = VS;
  if (!v.g) return;
  v.t += dt;
  const g = v.g,
    PX = S.ix,
    PZ = S.iz;
  // patrol
  if (g.st == 'patrol') {
    const t = GPATH[g.wp],
      dx = t[0] - g.x,
      dz = t[1] - g.z,
      dd = Math.hypot(dx, dz);
    if (g.msm) {
    } else if (g.wait > 0) g.wait -= dt;
    else if (dd < 0.15) {
      g.wp = (g.wp + 1) % GPATH.length;
      g.wait = g.wp % 3 == 0 ? 1.6 : 0.4;
    } else {
      const sp = 1.35 * dt;
      g.x += (dx / dd) * Math.min(sp, dd);
      g.z += (dz / dd) * Math.min(sp, dd);
      g.h = Math.atan2(dx, dz);
    }
    // vision: in front, in range, not behind the partition
    const ex = PX - g.x,
      ez = PZ - g.z,
      ed = Math.hypot(ex, ez),
      blocked = vhWall(g.x, g.z, PX, PZ);
    const fwd = (ex * Math.sin(g.h) + ez * Math.cos(g.h)) / (ed || 1);
    const drilling = v.drilling && $('heist').style.display == 'flex',
      sees = !drilling && !blocked && ((ed < 6.5 && fwd > 0.64) || ed < 1.3);
    v.det = sees ? v.det + dt * (ed < 3 ? 2.2 : 1.2) : Math.max(0, v.det - dt * 0.8);
    g.m.bang.visible = v.det > 0.15;
    if (v.det >= 1) {
      vhAlarm('The guard spotted you!');
      g.st = 'chase';
    }
  } else if (g.st != 'ko' && !v.alarm) vhAlarm('The guard hit his radio!');
  // camera sweep
  v.cg.rotation.y = 2.36 + Math.sin(v.t * 0.7) * 0.55;
  v.cone.visible = !v.cut;
  if (!v.cut && !v.alarm) {
    const cx = PX + 6.6,
      cz = PZ - 5.4,
      cd = Math.hypot(cx, cz),
      dir = v.cg.rotation.y,
      fx = Math.sin(dir),
      fz = Math.cos(dir),
      dot = (cx * fx + cz * fz) / (cd || 1);
    const seen = cd < 6.5 && dot > 0.93 && !vhWall(-6.6, 5.4, PX, PZ);
    v.cdet = seen ? v.cdet + dt : Math.max(0, v.cdet - dt * 0.6);
    if (seen && v.cdet > 0.25 && (!v.camNag || v.t - v.camNag > 2)) {
      v.camNag = v.t;
      toast('The camera is on you. Move!', 1200);
      snd(900, 0.06, 'square', 0.05);
    }
    if (v.cdet >= 1) vhAlarm('The camera caught you!');
  }
  if (v.alarm && (!v.ring || v.t - v.ring > 0.5)) {
    v.ring = v.t;
    snd(1250, 0.22, 'square', 0.05);
    setTimeout(() => snd(1000, 0.22, 'square', 0.05), 250);
  }
}
// the wall between the lobby (z>0) and the offices (z<0) runs along z=0, with a doorway where |x|<1.15
function vhWall(ax, az, bx, bz) {
  if (az > 0 == bz > 0 || az == bz) return false;
  const t = az / (az - bz),
    x0 = ax + (bx - ax) * t;
  return Math.abs(x0) > 1.15;
}
function vhAlarm(why) {
  const v = VS;
  if (v.alarm) return;
  v.alarm = 1;
  toast(`${why} ALARM! Grab what you can and get out. The sheriff is coming.`, 4500);
  snd(700, 0.4, 'sawtooth', 0.08);
  if (v.g.st == 'patrol') v.g.st = 'chase';
}
function vhAction() {
  const v = VS,
    x = S.ix,
    z = S.iz;
  if (!v.cut && Math.hypot(x - 6.5, z - 4.6) < 1.4)
    return [
      'Cut the camera feed',
      () => {
        v.cut = 1;
        snd(500, 0.08, 'square', 0.06);
        snd(120, 0.2, 'sine', 0.08);
        toast('Snip. The camera’s light goes dark.', 2400);
      },
    ];
  if (!v.loot && Math.hypot(x - 5.4, z + 4.4) < 1.6) return ['Drill the safe', drillUI];
  return null;
}
function drillUI() {
  const v = VS;
  if (!H.drill) {
    toast('You don’t have a drill.', 2000);
    return;
  }
  $('heistb').innerHTML =
    `<h2>Drill the safe</h2><p>Hold the button (or Space) to drill. Let go before it overheats: a jammed drill shrieks, and the guard will hear it.</p>
 <p style="margin:12px 0 4px;font-weight:800">Progress</p><div style="height:22px;border-radius:8px;background:#ddd;overflow:hidden;box-shadow:inset 0 0 0 2px #14201a"><div id="dp" style="height:100%;width:0;background:#2e8b3e"></div></div>
 <p style="margin:12px 0 4px;font-weight:800">Heat</p><div style="height:22px;border-radius:8px;background:#ddd;overflow:hidden;box-shadow:inset 0 0 0 2px #14201a"><div id="dh" style="height:100%;width:0;background:linear-gradient(90deg,#f2c400,#b3202a)"></div></div>
 <p id="dmsg" style="min-height:28px;font-weight:800;margin:10px 0 0"></p><div class="act"><button id="dgo" class="p" style="touch-action:none;user-select:none">Hold to drill</button><button id="dstop">Stop</button></div>`;
  dlg('heist', true);
  v.drilling = true;
  let prog = 0,
    heat = 0,
    hold = false,
    jam = 0,
    last = performance.now(),
    done = false,
    whir = 0;
  const b = $('dgo');
  const on = e => {
      e.preventDefault();
      hold = true;
    },
    off = () => {
      hold = false;
    };
  b.onpointerdown = on;
  b.onpointerup = b.onpointerleave = b.onpointercancel = off;
  const kd = e => {
      if (e.code == 'Space') {
        e.preventDefault();
        hold = true;
      }
    },
    ku = e => {
      if (e.code == 'Space') hold = false;
    };
  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  const end = () => {
    done = true;
    v.drilling = false;
    removeEventListener('keydown', kd);
    removeEventListener('keyup', ku);
  };
  $('dstop').onclick = () => {
    end();
    dlg('heist', false);
  };
  VS.drillHold = v2 => {
    hold = v2;
  };
  const tick = now => {
    if (done) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (jam > 0) {
      jam -= dt;
      heat = Math.max(0, heat - dt * 30);
    } else if (hold) {
      heat += dt * 30;
      prog += dt * 12;
      whir += dt;
      if (whir > 0.12) {
        whir = 0;
        snd(180 + Math.random() * 30, 0.1, 'sawtooth', 0.03);
      }
      if (heat >= 100) {
        heat = 100;
        jam = 1.6;
        $('dmsg').textContent = 'The drill jammed and shrieked!';
        snd(2400, 0.6, 'sawtooth', 0.07);
        if (v.g.st == 'patrol' && Math.random() < 0.5) {
          vhAlarm('The guard heard the drill!');
        }
      }
    } else heat = Math.max(0, heat - dt * 45);
    if (jam <= 0 && $('dmsg').textContent.startsWith('The drill')) $('dmsg').textContent = '';
    $('dp').style.width = Math.min(100, prog) + '%';
    $('dh').style.width = heat + '%';
    if (prog >= 100) {
      end();
      H.drill = 0;
      heistSave();
      const cash = v.alarm ? 2500 + ((Math.random() * 1001) | 0) : 4000 + ((Math.random() * 1001) | 0);
      v.loot = cash;
      S.hLoot = cash;
      hud();
      snd(990, 0.25);
      snd(1320, 0.3);
      $('dmsg').style.color = '#2e8b3e';
      $('dmsg').textContent = `The door swings open: ${money(cash)}. Get out and drive it to ${DROP.n}.`;
      b.textContent = 'Close';
      b.onpointerdown = null;
      b.onclick = () => dlg('heist', false);
      $('dstop').style.display = 'none';
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function vhExit() {
  const v = VS;
  if (!v.g) return;
  VS.g = null;
  if (Math.hypot(S.x - VH.op[0], S.z - VH.op[1]) > 4) return;
  if (v.alarm) {
    S.hw = 1;
    S.hwMark = 1;
    setWanted(3, 'The Village Hall alarm is ringing.');
  } else if (S.hLoot && !S.wanted) invStart(VH.op[0], VH.op[1]);
  if (S.hLoot)
    setTimeout(() => toast(`Drive the bag to ${DROP.n}. Follow the yellow light.`, 4000), v.alarm ? 2600 : 5600);
}
function heistPay() {
  const loot = S.hLoot;
  S.hLoot = 0;
  const crew = crewOn() ? crewPeers() : heistCrew(),
    total = Math.round(loot * (crew.length ? 1.3 : 1)),
    share = Math.floor(total / (1 + crew.length));
  if (crew.length) {
    MP.hz = { n: Date.now() % 1e9, to: crew.map(p => p.presence.sid), amt: share, from: MP.sid };
  }
  S.money += share;
  did('vh');
  H.job = 0;
  H.van = 0;
  H.cs = [0, 0, 0];
  H.hv = (H.hv | 0) + 1;
  H.last = Date.now();
  heistSave();
  save();
  hud();
  if (VAN.o && cars.includes(VAN.o) && S.car != VAN.o) {
    world.remove(VAN.o.m);
    cars.splice(cars.indexOf(VAN.o), 1);
  }
  VAN.o = null;
  snd(660, 0.2);
  setTimeout(() => snd(990, 0.3), 180);
  $('heistb').innerHTML =
    `<h2>Job done</h2><p>Jeremy counts it twice in the church lot and hands you your share.</p><div class="row"><b>From the safe</b><span>${money(loot)}</span></div>${crew.length ? `<div class="row"><b>Crew bonus (30%)</b><span>+${money(total - loot)}</span></div><div class="row"><b>Split ${crew.length + 1} ways with ${crew.map(nameOf).join(', ')}</b><span></span></div>` : ''}<div class="row"><b>Your cut</b><span>${money(share)}</span></div><p>“Lay low for a bit. I’ll have the next one when the heat dies down.”</p><div class="act"><button id="hgo" class="p">Nice</button></div>`;
  dlg('heist', true);
  $('hgo').onclick = () => dlg('heist', false);
}
// crew: friends near you when you break in get invited; if they're still with you at the drop-off they get a share
function heistInvite() {
  if (crewOn()) return;
  if (!MP.peers || !MP.peers.size) return;
  const near = [...MP.peers.values()].filter(
    p => p.obj && p.presence && p.presence.sid && Math.hypot(p.obj.x - S.x, p.obj.z - S.z) < 45,
  );
  if (!near.length) return;
  MP.hc = { n: Date.now() % 1e9, to: near.map(p => p.presence.sid), from: MP.sid };
  H.crewIn = near.map(p => p.presence.sid);
  toast(`Crew invite sent to ${near.map(nameOf).join(', ')}.`, 2600);
}
function heistCrew() {
  if (!H.crewIn || !MP.peers) return [];
  return [...MP.peers.values()].filter(
    p =>
      p.obj &&
      p.presence &&
      H.crewIn.includes(p.presence.sid) &&
      p.presence.hj == MP.sid &&
      Math.hypot(p.obj.x - S.x, p.obj.z - S.z) < 45,
  );
}
function heistRecv(p, pr) {
  const nm = nameOf(p);
  if (p.hS === undefined) {
    p.hS = 1;
    p.hcN = pr.hc ? pr.hc.n : null;
    p.hzN = pr.hz ? pr.hz.n : null;
    return;
  }
  if (pr.hc && pr.hc.n !== p.hcN) {
    p.hcN = pr.hc.n;
    if (Array.isArray(pr.hc.to) && pr.hc.to.includes(MP.sid)) {
      $('menub').innerHTML =
        `<h2>Crew invite</h2><p>${clean(nm)} is pulling the Village Hall job and wants you in. Stick close: if you’re with them at the drop-off, you split the money (plus a 30% crew bonus).</p><div class="act"><button id="cy" class="p">I’m in</button><button id="cn">No thanks</button></div>`;
      dlg('menu', true);
      $('cy').onclick = () => {
        MP.hj = pr.hc.from;
        H.crewOf = pr.hc.from;
        dlg('menu', false);
        toast(`You’re in ${clean(nm)}’s crew. Drive, watch their back, and be there at the church lot.`, 4000);
      };
      $('cn').onclick = () => dlg('menu', false);
    }
  }
  if (pr.hz && pr.hz.n !== p.hzN) {
    p.hzN = pr.hz.n;
    if (Array.isArray(pr.hz.to) && pr.hz.to.includes(MP.sid) && (H.crewOf == pr.hz.from || crewHas(p))) {
      const amt = Math.max(0, Math.min(6000, +pr.hz.amt || 0));
      S.money += amt;
      did('vh');
      H.hv = (H.hv | 0) + 1;
      H.crewOf = null;
      MP.hj = null;
      heistSave();
      save();
      hud();
      snd(990, 0.3);
      toast(`${clean(nm)} paid you your cut: ${money(amt)}.`, 4500);
    }
  }
}
// cloud: houses, drill and job progress ride along with the gear
window.__hz = {
  H,
  VS,
  VAN,
  get own() {
    return OWN;
  },
  homeBuyUI,
  jeremyUI,
  heistUI,
  vhEnter,
  liteEnter,
  drillUI,
  heistNext,
  taserHit,
  CASE,
  VH,
  DROP,
  get wp() {
    return WP;
  },
};
function heistGear() {
  const q = crewMember() && CR.saved ? CR.saved : H;
  return {
    home: OWN,
    drill: !!q.drill,
    hv: H.hv | 0,
    prep: { job: q.job ? 1 : 0, van: q.van ? 1 : 0, cs: q.cs.filter(Boolean).length },
  };
}
function heistCloud(gd, load) {
  if (!gd) return;
  const home = HOMES[gd.home] ? gd.home : null;
  if (load) {
    OWN = home;
    H.drill = gd.drill ? 1 : 0;
    H.hv = gd.hv | 0;
    const pr = gd.prep || {};
    if (pr.job) {
      H.job = 1;
      H.van = pr.van ? 1 : 0;
      const n = Math.min(3, pr.cs | 0);
      H.cs = [0, 1, 2].map(i => (i < n ? 1 : 0));
    }
    homeSave();
    heistSave();
    return;
  }
  if (home !== OWN) {
    OWN = home;
    homeSave();
  }
  // a crew member's save carries their own progress, not the crew's, so it must not take the crew's drill away; and a save sent just before the drill was taken can't either
  if (!gd.drill && H.drill && !crewMember() && Date.now() - (H.dSet || 0) > 20000) {
    H.drill = 0;
    heistSave();
  }
}
