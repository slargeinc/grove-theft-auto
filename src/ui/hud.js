// Toasts, dialogs, food orders, deliveries, the action button

// ---- UI
let tt,
  tLock = 0;
function toast(s, ms = 3600, force) {
  if (!force && performance.now() < tLock) return;
  const t = $('toast');
  t.textContent = s;
  t.style.opacity = 1;
  clearTimeout(tt);
  tt = setTimeout(() => (t.style.opacity = 0), ms);
}
const money = v => '$' + v.toFixed(2);
let open = false;
function liveDlg() {
  const on = id => {
    const e = $(id);
    return e && e.style.display == 'flex';
  };
  return (on('map') || on('say')) && !on('menu') && !on('heist') && !on('signin');
}
function dlg(id, v) {
  $(id).style.display = v ? 'flex' : 'none';
  open = ['menu', 'heist', 'map', 'say', 'signin'].some(i => {
    const e = $(i);
    return e && e.style.display == 'flex';
  });
  if (v) {
    keys = {};
    joy.x = joy.y = 0;
    if (document.exitPointerLock) document.exitPointerLock();
    if (id == 'map' || id == 'say') objDraw();
  }
}
function orderUI(id) {
  const pl = P[id],
    n = pl.m.map(() => 0);
  const draw = () => {
    const sum = n.reduce((s, c, i) => s + c * pl.m[i][1], 0);
    $('menub').innerHTML =
      `<h2>${pl.n}</h2><p>${pl.hi} You have ${money(S.money)}.</p>` +
      pl.m
        .map(
          (m, i) =>
            `<div class="row"><b>${m[0]}</b><span>${money(m[1])}</span><button class="q" data-i="${i}" data-d="-1" aria-label="Remove ${m[0].replace('&', 'and')}">−</button><span class="n">${n[i]}</span><button class="q" data-i="${i}" data-d="1" aria-label="Add ${m[0].replace('&', 'and')}">+</button></div>`,
        )
        .join('') +
      (id == 'dollar' ? gearHTML() : '') +
      (pl.gas
        ? `<div class="act"><button id="scrb" style="background:#ffd84a;color:#12201a">Scratch-off ticket · ${money(TICKET.price)} · 1 in ${TICKET.odds} wins $500 + your $100 back</button></div>`
        : '') +
      (ROB[id]
        ? `<div class="act"><button id="robb" style="background:#b3202a;color:#fff">Rob the register</button></div>`
        : '') +
      (pl.job
        ? `<div class="act"><button id="jobb">${S.job ? 'You have a delivery out' : 'Deliver a pizza for tips'}</button></div>`
        : '') +
      `<div class="act"><button id="ox">Never mind</button><button id="ok" class="p">${sum ? 'Pay ' + money(sum) : 'Pick something'}</button></div>`;
    $('menub')
      .querySelectorAll('.q')
      .forEach(
        b =>
          (b.onclick = () => {
            const i = +b.dataset.i;
            n[i] = clamp(n[i] + +b.dataset.d, 0, 9);
            const st = $('menub').scrollTop;
            draw();
            $('menub').scrollTop = st;
          }),
      );
    $('ox').onclick = () => dlg('menu', false);
    if ($('scrb')) $('scrb').onclick = () => scratchUI(id);
    if (id == 'dollar') gearBind(id);
    if ($('robb'))
      $('robb').onclick = () => {
        dlg('menu', false);
        heist(id);
      };
    if ($('jobb'))
      $('jobb').onclick = () => {
        if (S.job) return;
        dlg('menu', false);
        startJob();
      };
    $('ok').onclick = () => {
      if (!sum) return;
      if (sum > S.money + 0.001) {
        toast(`That comes to ${money(sum)}. You only have ${money(S.money)}. Giovanni's needs drivers.`);
        return;
      }
      S.money -= sum;
      save();
      dlg('menu', false);
      hud();
      toast('Thanks! It’ll be right up.');
      snd(880, 0.12);
      const items = [];
      n.forEach((c, i) => {
        for (let k = 0; k < c; k++) items.push(pl.m[i]);
      });
      setTimeout(() => {
        const room = Math.max(0, INV_FOOD - S.bag.length);
        S.bag.push(...items.slice(0, room));
        bagSave();
        snd(1180, 0.2);
        toast(
          `Order up: ${items.map(i => i[0].toLowerCase()).join(', ')}.${items.length > room ? ' Your inventory was full, so you ate the rest.' : ' It’s in your inventory.'}`,
        );
        if (items.length > room) {
          for (const it of items.slice(room)) S.energy = clamp(S.energy + it[2], 0, 100);
        }
        hud();
      }, 2600);
    };
  };
  draw();
  dlg('menu', true);
}
function bagSave() {
  try {
    localStorage.gtaBag = JSON.stringify(S.bag.slice(0, INV_FOOD));
  } catch (e) {}
}
function eat(i) {
  if (!S.bag.length) return;
  let k = typeof i == 'number' ? i : 0;
  if (k < 0 || k >= S.bag.length) k = 0;
  const b = S.bag.splice(k, 1)[0];
  bagSave();
  S.energy = clamp(S.energy + b[2] * (S.mode == 'in' ? 1.2 : 1), 0, 100);
  toast(`You eat the ${b[0].toLowerCase()}. ${b[2] > 30 ? 'That hit the spot.' : 'Pretty good.'}`);
  hud();
}
let beacon;
function startJob() {
  const t = targets[(rnd() * targets.length) | 0],
    gi = ents.find(e => e.id == 'giov'),
    d = Math.hypot(t[0] - gi.x, t[1] - gi.z);
  S.job = { x: t[0], z: t[1], n: t[2], left: 50 + d / 6, d };
  toast(`Hot pizza for a house on ${t[2]}. Follow the yellow beam.`, 6000);
  if (!beacon) {
    beacon = new T.Mesh(
      new T.CylinderGeometry(1.2, 1.2, 140, 12, 1, true),
      new T.MeshBasicMaterial({
        color: 0xffc61a,
        transparent: true,
        opacity: 0.45,
        side: T.DoubleSide,
        depthWrite: false,
        fog: false,
      }),
    );
    world.add(beacon);
  }
  beacon.visible = true;
  beacon.position.set(t[0], tri(t[0], t[1]) + 69, t[1]);
}
function fill() {
  const o = S.car,
    p = S.x > -300 ? 2.99 : 3.09,
    gal = (100 - o.fuel) * 0.14,
    c = Math.min(gal * p, S.money);
  if (gal < 0.2) {
    toast('Tank’s already full.');
    return;
  }
  if (c < 0.5) {
    toast('Not enough cash for gas.');
    return;
  }
  S.money -= c;
  o.fuel += c / p / 0.14;
  save();
  snd(300, 0.5);
  toast(`Pumped ${(c / p).toFixed(1)} gallons at ${money(p)}. Paid ${money(c)}.`);
  hud();
}
function hud() {
  const s = [`${money(S.money)}`, `Energy ${Math.round(S.energy)}%`];
  if (S.hp < 100) {
    const h = Math.round(S.hp),
      col = h > 60 ? '#3fbf5f' : h > 30 ? '#f2b632' : '#e2412f';
    s.push(
      `Health <b style="display:inline-block;width:64px;height:10px;border-radius:5px;background:#0004;box-shadow:inset 0 0 0 1px #0006;vertical-align:-1px;overflow:hidden"><b style="display:block;height:100%;width:${h}%;background:${col}"></b></b>`,
    );
  }
  if (S.drugs) s.push(`Drugs ${S.drugs}`);
  if (S.rdrugs) s.push(`McGuire’s supply ${S.rdrugs}`);
  if (S.rchain) s.push('Boss’s chain');
  if (S.weapon && S.weapon != 'fists') s.push(WEAPONS[S.weapon].n);
  if (S.armor > 0) {
    const a = Math.round((S.armor / ARMOR.amount) * 100);
    s.push(
      `Armor <b style="display:inline-block;width:52px;height:10px;border-radius:5px;background:#0004;box-shadow:inset 0 0 0 1px #0006;vertical-align:-1px;overflow:hidden"><b style="display:block;height:100%;width:${Math.min(100, a)}%;background:#2a5aa5"></b></b>${S.armor > ARMOR.amount ? ' <b>' + Math.round(S.armor) + '</b>' : ''}`,
    );
  }
  gearUI();
  if (crewOn() && crewPeers().length) s.push('Crew of ' + (crewPeers().length + 1));
  s.push(pvpOn() ? '<b style="color:#c0181b">PvP on</b>' : S.pvp && heistSafe() ? 'PvP paused (heist)' : 'PvP off');
  pvpBtn();
  {
    const iv = invHud();
    if (iv) s.push(iv);
  }
  if (S.wanted)
    s.push(
      'Wanted <b class="' +
        (S.search ? 'wblink' : '') +
        '">' +
        '★'.repeat(S.wanted) +
        '☆'.repeat(Math.max(0, (S.wanted > 3 ? 4 : 3) - S.wanted)) +
        '</b>' +
        (S.search ? ' <i style="font-weight:600">searching</i>' : ''),
    );
  if (S.heistCash) s.push('Loot ' + money(S.heistCash));
  if (S.hLoot) s.push('<b>Bag ' + money(S.hLoot) + '</b>');
  if (S.hot) s.push('<b style="color:#b3202a">Hot cash ' + money(S.hot) + '</b>');
  if (S.car) {
    if (!isBoat(S.car)) s.push(`Fuel ${Math.round(S.car.fuel)}%`);
    s.push(hpBar(S.car));
  }
  if (S.job) s.push(`Pizza ${Math.max(0, Math.ceil(S.job.left))}s`);
  $('stat').innerHTML = s.map(x => `<span>${x}</span>`).join('');
  radBtn();
  {
    const c = $('chat');
    if (c && c.style.display == 'none' && S.mode != 'title') {
      c.style.display = '';
      if (!c.onclick)
        c.onclick = () => {
          if (!open) dlg('say', 1);
        };
    }
  }
  const h = Math.floor(S.t),
    m = Math.floor((S.t % 1) * 60);
  $('clock').innerHTML =
    `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` +
    (WX.name
      ? `<small style="display:block;font-size:12px;font-weight:800;opacity:.75;margin-top:-2px">${WX.name}</small>`
      : '');
}
const LINES = [
  '“Hey! Haven’t seen you around.”',
  '“You try the Freez-Ett yet?”',
  '“Pretty leaves this time of year.”',
  '“Train’ll be through in a bit.”',
  '“Watch the speed on Marion Pike.”',
  '“Going to the game Friday?”',
  '“You hear about that bank over in Ironton?”',
  '“River’s up. Always is.”',
  '“If you’re heading to Giovanni’s, grab me a slice.”',
  '“Somebody flew down my street in a sports car last night.”',
  '“Cold one today, huh?”',
  '“I just come out here for the footlongs.”',
];
// people notice once your name gets around
const REP_LINES = [
  '“I know you. Everybody knows you.”',
  '“Hey, it’s you! Uh, have a good one.”',
  '“My cousin says you’re the one running this town.”',
  '“I didn’t see nothing. I never see nothing.”',
];
function pedLine() {
  const L = repLv(S.rep) >= 21 && Math.random() < 0.4 ? REP_LINES : LINES;
  return L[(Math.random() * L.length) | 0];
}
let action = null;
function findAction() {
  {
    const f = bfOffer();
    if (f) return f;
  }
  {
    const b = bhOffer();
    if (b) return b;
  }
  if (S.mode == 'ride') return ['Get out', () => rideOut()];
  if (S.mode == 'walk' && S.swim) return swimOffer();
  if (S.mode == 'train') {
    if (trainLoot != trainPass && !S.heistCash) return ['Break into the boxcar', crackBoxcar];
    return ['Jump off', hopOff];
  }
  if (S.mode == 'drive' && !open) {
    const w = washOffer();
    if (w) return w;
  }
  if (S.mode == 'drive' && !open) {
    const i = nearBoxcar(S.x, S.z, 9);
    if (i != null && Math.abs(Math.abs(S.car.v) - TRAIN_V) < 6) return ['Jump onto the train', () => hopOn(i)];
  }
  if (S.mode == 'in') {
    if (S.place == 'home') {
      const ba = boardAction();
      if (ba) return ba;
      const ha = homeAction();
      if (ha) return ha;
    }
    if (S.place == 'church') {
      const ca = churchAction();
      if (ca) return ca;
    }
    if (S.place == 'monitor') {
      const ma = monAction();
      if (ma) return ma;
    }
    if (S.place == 'home2') return home2Action();
    if (S.place == 'wades') {
      const wa = wadesAction();
      if (wa) return wa;
    }
    if (S.place == 'vhall') {
      const va = vhAction();
      if (va) return va;
    }
    if (S.place == 'pd') {
      const pa = pdAction();
      if (pa) return pa;
    }
    if (S.place == 'lockup') {
      const la = lkInAction();
      if (la) return la;
    }
    if (S.place && S.place.startsWith('h_')) {
      const la = liteAction();
      if (la) return la;
    }
    if (S.place == 'desco') {
      const da = dsAction();
      if (da) return da;
    }
    {
      const ka = kpAction();
      if (ka) return ka;
    }
    const e = RM;
    if (S.iz > e.d / 2 - 1.9 && Math.abs(S.ix) < 1.6) return ['Go outside', leave];
    if (Math.abs(S.iz - e.cz) < 2.2 && Math.abs(S.ix - e.cx) < 4.2) return ['Order', () => orderUI(S.place)];
    if (S.bag.length)
      for (const s of e.seats) if (Math.hypot(S.ix - s[0], S.iz - s[1]) < 1.5) return ['Sit and eat', eat];
    return null;
  }
  if (S.mode == 'drive') {
    if (S.job && Math.hypot(S.x - S.job.x, S.z - S.job.z) < 14 && Math.abs(S.car.v) < 3)
      return ['Get out to deliver', exitCar];
    if (Math.abs(S.car.v) < 2.5) {
      for (const p of pumps) if (Math.hypot(S.x - p.x, S.z - p.z) < 15 && S.x > -1000) return ['Pump gas', fill];
      for (const e of ents)
        if (
          ['wendys', 'freez', 'lj'].includes(e.id) &&
          Math.hypot(S.x - e.tx, S.z - e.tz) < (e.id == 'freez' ? 6.5 : 11)
        )
          return ['Drive-thru', () => orderUI(e.id)];
    }
    return null;
  }
  if (S.job && Math.hypot(S.x - S.job.x, S.z - S.job.z) < 4.5)
    return [
      'Deliver pizza',
      () => {
        const tip = S.job.left > 0 ? 3 + S.job.left * 0.06 : 0,
          pay = 6 + S.job.d * 0.006 + tip;
        S.money += pay;
        S.done++;
        S.job = null;
        did('pizza');
        beacon.visible = false;
        save();
        snd(990, 0.2);
        toast(
          S.done % 3
            ? `Delivered! You made ${money(pay)}${tip ? '' : ', but it was cold. No tip.'}`
            : `Delivery number ${S.done}. You made ${money(pay)}.`,
        );
        hud();
      },
    ];
  {
    const da = danOffer();
    if (da) return da;
  }
  {
    const ty = ratOffer();
    if (ty) return ty;
  }
  {
    const po = pdOffer();
    if (po) return po;
  }
  {
    const fz = fitzOffer();
    if (fz) return fz;
  }
  {
    const kd = kpDealOffer();
    if (kd) return kd;
  }
  {
    const lo = lkOffer();
    if (lo) return lo;
  }
  {
    const lv = lkVisitOffer();
    if (lv) return lv;
  }
  {
    const rl = realOffer();
    if (rl) return rl;
  }
  {
    const ho = heistOffer();
    if (ho) return ho;
  }
  {
    const co = crimeOffer();
    if (co) return co;
  }
  {
    const ro = rideOffer();
    if (ro) return ro;
  }
  if (scooterNear(4.3)) return ['Talk to Jenny', scooterSay];
  for (const e of ents)
    if (Math.hypot(S.x - e.x, S.z - e.z) < 2.9) {
      if (e.id == 'pantry') return ['Try the door', () => toast('Village Pantry is closed.')];
      {
        const el = entLabel(e.id);
        if (el) return el;
      }
      if (P[e.id].k == 'window') return ['Order at window', () => orderUI(e.id)];
      return [
        'Go inside',
        () => {
          if (S.wanted) {
            toast('The sheriff is on you. Lose them first.', 2500);
            return;
          }
          enter(e.id);
        },
      ];
    }
  for (const c of traffic)
    if (c.m.visible && Math.hypot(c.x - S.x, c.z - S.z) < 4.4) return [`Take this ${KINDS[c.k].n}`, () => steal(c)];
  for (const c of cars)
    if (c.forSale && Math.hypot(c.x - S.x, c.z - S.z) < (c.k == 'ridgeback' ? 4.4 : 3.6))
      return [`Buy ${KINDS[c.k].n} ($${c.price.toLocaleString()})`, () => buyUI(c)];
  let b = null,
    bd = 3.6;
  for (const c of cars) {
    if (c.forSale || c.cg) continue;
    const d = Math.hypot(c.x - S.x, c.z - S.z) - (c.k == 'bus' ? 2.5 : isBoat(c) ? 1.3 : c.k == 'ridgeback' ? 0.8 : 0);
    if (d < bd) {
      bd = d;
      b = c;
    }
  }
  if (b && b.wreck)
    return [
      `Wrecked ${KINDS[b.k].n}`,
      () =>
        toast(
          b.mine ? 'It\u2019s wrecked. Open My cars to get a fresh one.' : 'It\u2019s wrecked. Find another ride.',
          2800,
        ),
    ];
  if (b && (b.mine || b.djc) && !isBoat(b) && !['moto', 'dirt', 'scooter'].includes(b.k) && KINDS[b.k]) {
    const K = KINDS[b.k],
      dx = S.x - b.x,
      dz = S.z - b.z,
      f = dx * Math.sin(b.h) + dz * Math.cos(b.h),
      sd = dx * Math.cos(b.h) - dz * Math.sin(b.h);
    if (f < -(K.l / 2 - 0.7) && Math.abs(sd) < K.w / 2 + 0.5)
      return ['Open the trunk', () => fitUI('mine', true, true)];
  }
  if (b)
    return [
      `Drive ${KINDS[b.k].n}`,
      () => {
        S.mode = 'drive';
        S.car = b;
        S.yaw = 0;
        S.pitch = 0;
        b.v = 0;
        hud();
      },
    ];
  for (const a of peds)
    if (a.x != null && Math.hypot(a.x - S.x, a.z - S.z) < 2.6) return ['Say hi', () => toast(pedLine())];
  return null;
}
function exitCar() {
  if (isBoat(S.car)) {
    boatExit(S.car);
    return;
  }
  if (S.car && S.car.air) {
    S.car.air = 0;
    S.car.vy = 0;
    place(S.car);
  }
  const o = S.car,
    s = Math.sin(o.h),
    c = Math.cos(o.h),
    w = KINDS[o.k].w / 2 + 0.9;
  o.v = 0;
  o.sl = 0;
  o.w = 0;
  S.hbT = 0;
  S.mode = 'walk';
  S.car = null;
  [S.x, S.z] = hit(o.x + c * w, o.z - s * w, 0.35, o.y);
  S.y = o.y;
  S.yaw = o.h + PI;
  S.pitch = 0;
  hud();
}
$('gar').onclick = () => {
  if (!open) garageUI();
};
$('out').onclick = () => {
  if (!open && S.car && !bfDriverStays()) exitCar();
};
const use = () => {
  if (open) return;
  if (action) action[1]();
};
$('act').onclick = use;
$('eat').onclick = () => (radIn() ? radNext() : eat());
$('clock').onclick = () => toast('To skip ahead, sleep in your bed at home.', 2400);
