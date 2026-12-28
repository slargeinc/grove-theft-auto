// David McGuire, and Kingpin with his drug deals

// ---- David McGuire, "The Realist": mission giver at the old Hollow Boys house on Memorial Street (missions come later)
const REAL = { hx: 197.4, hz: 610.3, n: 'David McGuire', t: '“The Realist”' };
function realBuild() {
  let b = null,
    bd = 1e9;
  for (const h of D.houses) {
    const d = Math.hypot(h[0] - REAL.hx, h[1] - REAL.hz);
    if (d < bd) {
      bd = d;
      b = h;
    }
  }
  if (!b) return;
  let rx = 0,
    rz = 1;
  const nr = nearRoad(b[0], b[1]);
  if (nr) {
    const [ax, az, bx, bz] = nr[0],
      [, u] = segD(b[0], b[1], ax, az, bx, bz);
    rx = lerp(ax, bx, u) - b[0];
    rz = lerp(az, bz, u) - b[1];
  }
  const rl = Math.hypot(rx, rz) || 1,
    o = Math.min(Math.max(b[3], b[4]) / 2 + 1.6, rl * 0.6),
    x = b[0] + (rx / rl) * o,
    z = b[1] + (rz / rl) * o;
  REAL.x = x;
  REAL.z = z;
  const g = new T.Group();
  g.add(fitBody({ top: 'tank', neck: 'chain', pants: 'jean_b', shoes: 'snk_w', hc: '#e9d78c', spk: 1 }));
  const tag = label(`${REAL.n} · ${REAL.t}`, '#3a2a12');
  tag.scale.multiplyScalar(0.5);
  tag.position.y = 2.15;
  g.add(tag);
  g.position.set(x, ground(x, z), z);
  g.rotation.y = Math.atan2(rx, rz);
  world.add(g);
  REAL.g = g;
  addOBB(x, z, 0, 0.3, 0.3, ground(x, z) - 1, ground(x, z) + 2);
}
// ---- Don "Kingpin" Klaiber: posted up in a booth at the Freez-Ett. New players see him first.
// He sends you for a weapon, then hands you product for a first deal ($200 when you report back), then points you to The Realist.
// After that he has a deal every 10 minutes (of real time) at a random spot in town, for $400.
// KP.st 0 = haven't met him, 1 = met (weapon, then first deal), 2 = first deal paid and he sent you to The Realist
// KP.d  0 = no deal out, 1 = carrying his product to a buyer, 2 = deal done, go get paid.  KP.n = deals finished
const KP = { st: 0, told: 0, armed: 0, d: 0, n: 0, next: 0, dr: '', spot: null };
try {
  KP.st = Math.min(2, Math.max(0, +localStorage.gtaKP | 0));
} catch (e) {}
try {
  const v = JSON.parse(localStorage.gtaKPd || '{}');
  KP.d = v.d | 0;
  KP.n = v.n | 0;
  KP.next = +v.next || 0;
  KP.dr = v.dr || '';
  KP.spot = Array.isArray(v.spot) && v.spot.length >= 3 ? v.spot : null;
  KP.last = v.last || '';
  KP.bad = v.bad | 0;
  if (KP.d == 1 && !KP.spot) KP.d = 0;
} catch (e) {}
function kpSave() {
  try {
    localStorage.gtaKP = String(KP.st);
    localStorage.gtaKPd = JSON.stringify({
      d: KP.d,
      n: KP.n,
      next: KP.next,
      dr: KP.dr,
      spot: KP.spot,
      bad: KP.bad | 0,
      last: KP.last || '',
    });
  } catch (e) {}
  try {
    cloudSoon();
  } catch (e) {}
}
const kpArmed = () => (S.owned || []).some(w => WEAPONS[w] && w != 'fists' && w != 'none');
const kpFreez = () => ents.find(e => e.id == 'freez');
const KP_DRUGS = { w: ['an ounce of weed', 'weed'], c: ['a bag of coke', 'cocaine'], m: ['a bag of meth', 'meth'] };
const KP_CD = 480000;

function kpMarks() {
  const gold = '#ffb000';
  if (KP.d == 1 && KP.spot) return [KP.spot[0], KP.spot[1], 'Kingpin’s buyer', gold];
  const e = kpFreez();
  if (KP.d == 2 && e) return [e.ox, e.oz, 'Don Klaiber', gold];
  if (KP.st >= 2 || realMet() || REAL.m > 0) return null;
  if (KP.st == 1 && !kpArmed()) return null;
  return e ? [e.ox, e.oz, KP.st ? 'Don Klaiber' : 'Don “Kingpin” Klaiber', gold] : null;
}
function kpTick() {
  if (S.mode == 'title') return;
  if (KP.st < 2 && (realMet() || REAL.m > 0) && KP.d == 0) {
    KP.st = 2;
    kpSave();
  }
  if (KP.st == 0 && !KP.told && performance.now() > 6000) {
    KP.told = 1;
    setTimeout(
      () => toast('Someone wants to meet you: Don “Kingpin” Klaiber, at the Freez-Ett. He’s marked on your map.', 5200),
      1500,
    );
  }
  if (KP.st == 1 && KP.d == 0) {
    const a = kpArmed();
    if (a && !KP.armed) {
      KP.armed = 1;
      snd(660, 0.12);
      toast('You’re armed now. Head back to the Freez-Ett and see Kingpin.', 4200);
    }
    if (!a) KP.armed = 0;
  }
}
function kpPlace() {
  const p = person('#1b1b1d', '#8a8a88');
  const t = label('Don “Kingpin” Klaiber', '#14201a');
  t.scale.multiplyScalar(0.4);
  t.position.y = 2.2;
  p.add(t);
  p.position.set(-3.05, 0, 2.65);
  p.rotation.y = PI * 0.15;
  room.add(p);
  KP.m = p;
  RM.obs.push([-3.05, 2.65, 0.3, 0.3]);
}
function kpAction() {
  if (S.place != 'freez' || !KP.m || Math.hypot(S.ix + 3.05, S.iz - 2.65) > 1.9) return null;
  return ['Talk to Don “Kingpin” Klaiber', kpUI];
}
// deal spots, marked by hand: the first deal is always under the big shelter in Paul Porter Park; after that it's any of these, at random
const KP_PARK = [312.3, -127.5, 'at the big shelter in Paul Porter Park', 0.15];
const KP_SPOTS = [
  KP_PARK,
  [167.7, -249.4, 'on Washington Street'],
  [-362, -466.3, 'off Carlton Davidson Lane'],
  [-1199.5, -255.6, 'on South 3rd Street'],
  [-493.6, 807.2, 'on Riverside Drive'],
  [-64.8, 453.8, 'at the sports complex'],
  [-47.3, 674.6, 'on Saint Charles Street'],
  [270.7, -226.3, 'on Lane Street'],
  [-87.5, -529.7, 'in Maddy Alley'],
  [198.3, -10.8, 'off Washington Street'],
  [-1072.3, 199.4, 'down on Riverside Drive'],
  [45.7, 625.1, 'on Bowman Street'],
];
function kpPickSpot() {
  if (!(KP.n > 0)) return KP_PARK.slice();
  const last = KP.last,
    pool = KP_SPOTS.filter(q => q[2] !== last);
  return pool[(Math.random() * pool.length) | 0].slice();
}
function kpStart() {
  const keys = Object.keys(KP_DRUGS),
    dr = keys[(Math.random() * keys.length) | 0],
    sp = kpPickSpot();
  if (!sp) {
    toast('“Hold up, my buyer went quiet. Try me again in a minute.”', 2600);
    return false;
  }
  KP.d = 1;
  KP.dr = dr;
  KP.spot = sp;
  KP.last = sp[2];
  KP.bad = 0;
  kpSave();
  kpClear();
  return true;
}
function kpUI() {
  const H = '<h2>Don “Kingpin” Klaiber</h2>',
    B = (t, id, p) => `<button id="${id}"${p ? ' class="p"' : ''}>${t}</button>`,
    show = (h, b) => {
      $('menub').innerHTML = H + h + `<div class="act">${b}</div>`;
      dlg('menu', true);
    },
    close = id => {
      $(id).onclick = () => dlg('menu', false);
    };
  const dn = () => KP_DRUGS[KP.dr] || KP_DRUGS.w,
    where = () => (KP.spot ? KP.spot[2] : 'the spot');
  const giveFirst = () => {
    if (!kpStart()) return;
    show(
      `<p>He looks at what you’re carrying and nods slow. “Now you look like you mean it.”</p><p>“Before I put you on with anybody, I gotta see you can move product.” He slides you ${dn()[0]} under the table. “Got a buyer waiting ${where()}. Hand it off, and come back here. I’ll pay you two hundred.”</p><p>“And keep your eyes open. Not everybody out there is happy with what they get.”</p>`,
      B('I got it', 'kx', 1),
    );
    snd(660, 0.12);
    $('kx').onclick = () => {
      dlg('menu', false);
      toast(`Take the ${dn()[1]} to the buyer ${where()}. It’s marked on your map, and it’s in your inventory.`, 4600);
    };
  };
  // paying out a finished deal
  if (KP.d == 2) {
    const first = KP.st < 2,
      pay = first ? 200 : 400;
    S.money += pay;
    did('kp');
    save();
    hud();
    KP.d = 0;
    KP.n = (KP.n | 0) + 1;
    KP.next = Date.now() + KP_CD;
    KP.dr = '';
    KP.spot = null;
    snd(990, 0.2);
    setTimeout(() => snd(1320, 0.25), 140);
    if (first) {
      KP.st = 2;
      kpSave();
      show(
        `<p>He counts out ${money(pay)} and pushes it across the table. “${KP.bad ? 'Heard it got ugly out there. You handled it. That’s what I need to see.' : 'Clean. That’s what I like.'}”</p><p>“Listen. There’s a man named McGuire. Everybody calls him The Realist. He runs the streets around here. Nothing moves in Coal Grove without him hearing about it.”</p><p>“You want to make real money, working for him is where you start. His place is on Memorial Street. I marked it for you. Tell him Kingpin sent you.”</p><p>“And when you need some extra, swing back by. I’ll have more work.”</p>`,
        B('I’m on it', 'kx', 1),
      );
      $('kx').onclick = () => {
        dlg('menu', false);
        toast('The Realist’s place on Memorial Street is marked on your map.', 4200);
      };
      return;
    }
    kpSave();
    show(
      `<p>He slides ${money(pay)} across the table. “${KP.bad ? 'They tried you, huh? Their loss.' : 'Smooth. Good work.'}” He goes back to his footlong. “Give it a little while. I’ll have something else.”</p>`,
      B('Bet', 'kx', 1),
    );
    close('kx');
    return;
  }
  if (KP.d == 1) {
    show(`<p>“My buyer’s still waiting ${where()}. Go.”</p>`, B('On my way', 'kx', 1));
    close('kx');
    return;
  }
  if (KP.st == 0) {
    show(
      `<p>He looks up from his footlong and sizes you up. “Hold up. You ain’t from around here. I can tell.”</p><p>“That’s alright. New faces got an opportunity in this town, if they’re smart about it. I might have something for you. Something that makes real cash.”</p><p>“But I don’t send nobody out there empty-handed. Go make yourself some money first. Deliver pizzas for Giovanni’s, or hit a few gas stations. Then pick up a weapon. A pipe, a knife, I don’t care. The Family Dollar keeps them in the hardware aisle.”</p><p>“Come back when you’re carrying. Then we talk.”</p>`,
      kpArmed() ? B('I’m already carrying', 'kn', 1) : B('Got it', 'kx', 1),
    );
    KP.st = 1;
    kpSave();
    if ($('kn')) $('kn').onclick = giveFirst;
    else
      $('kx').onclick = () => {
        dlg('menu', false);
        toast(
          'Make some cash (Giovanni’s deliveries or gas station robberies), then buy a weapon at the Family Dollar.',
          5200,
        );
      };
    return;
  }
  if (KP.st == 1) {
    if (kpArmed()) return giveFirst();
    show(
      `<p>“You’re still walking around with nothing in your hands? Get some cash, get a weapon. Pizzas, gas stations, whatever it takes. The Family Dollar’s got the hardware.”</p>`,
      B('On my way', 'kx', 1),
    );
    close('kx');
    return;
  }
  // repeat deals, every 10 minutes
  const tip = realMet()
    ? ''
    : '<p>“And you still ain’t been to see The Realist? Memorial Street. Tell him Kingpin sent you.”</p>';
  if (Date.now() >= KP.next) {
    show(
      `<p>“You looking for work? I got a buyer waiting. Five hundred when it’s done.”</p><p>“These boys are heavier than the last ones, so if it goes bad, it goes bad. Bring something.”</p>${tip}`,
      B('I’m in', 'ky', 1) + B('Not right now', 'kx'),
    );
    close('kx');
    $('ky').onclick = () => {
      if (!kpStart()) return;
      dlg('menu', false);
      snd(660, 0.12);
      toast(`Take the ${dn()[1]} to the buyer ${where()}. It’s marked on your map.`, 4200);
    };
    return;
  }
  show(`<p>“Nothing right now. Come back in a little while.”</p>${tip}`, B('Later', 'kx', 1));
  close('kx');
}
// ---- the deal itself: buyers wait at the spot; 70% it goes smooth, 30% they say your stuff is garbage and jump you
const KPB = { on: 0, buyers: [], foes: [], fight: 0 };
function kpClear() {
  for (const b of KPB.buyers) world.remove(b);
  for (const f of KPB.foes) if (FOES.includes(f)) foeRemove(f);
  KPB.buyers = [];
  KPB.foes = [];
  KPB.on = 0;
  KPB.fight = 0;
}
function giveBat(f) {
  f.wpn = 'bat';
  f.dmg = 20;
  const q = new G(),
    ff = tf(0, 0, 0, 0);
  q.box(ff, 0, -0.74, 0.38, 0.07, 0.07, 0.5, '#8a5a32');
  q.box(ff, 0, -0.74, 0.78, 0.1, 0.1, 0.34, '#a06a3c');
  q.box(ff, 0, -0.74, 0.08, 0.08, 0.08, 0.1, '#1e1e1e');
  f.m.arm.add(q.mesh(mat));
  return f;
}
function kpDealTick(dt) {
  if (KP.d != 1 || !KP.spot || S.mode == 'title') {
    if (KPB.on && !KPB.fight) kpClear();
    return;
  }
  const [x, z] = KP.spot,
    d = Math.hypot(S.x - x, S.z - z);
  if (!KPB.on && d < 90) {
    KPB.on = 1;
    const n = KP.n > 0 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2,
        px = x + Math.cos(a) * 1.4,
        pz = z + Math.sin(a) * 1.4,
        p = person(['#3b3b3b', '#5a2e2e', '#2e3f5a'][i % 3], '#1d1a18');
      p.position.set(px, ground(px, pz) + (KP.spot[3] || 0), pz);
      p.rotation.y = Math.atan2(S.x - px, S.z - pz);
      if (i == 0) {
        const t = label('Buyer', '#14201a');
        t.scale.multiplyScalar(0.42);
        t.position.y = 2.2;
        p.add(t);
      }
      world.add(p);
      KPB.buyers.push(p);
    }
  }
  if (KPB.on && !KPB.fight && d > 260) kpClear();
  if (KPB.on && !KPB.fight)
    for (const p of KPB.buyers) p.rotation.y = Math.atan2(S.x - p.position.x, S.z - p.position.z);
  if (KPB.fight) {
    const live = KPB.foes.filter(f => f.st != 'ko');
    if (!live.length) {
      KPB.fight = 0;
      KPB.foes = [];
      KP.d = 2;
      kpSave();
      snd(990, 0.2);
      toast('They’re done. Head back to the Freez-Ett and tell Kingpin.', 4200);
    } else if (d > 300) {
      kpClear();
      toast('You left the deal. The buyers are still out there waiting.', 3000);
    }
  }
}
function kpDealOffer() {
  if (
    KP.d != 1 ||
    !KPB.on ||
    KPB.fight ||
    S.mode != 'walk' ||
    !KP.spot ||
    Math.hypot(S.x - KP.spot[0], S.z - KP.spot[1]) > 3.4
  )
    return null;
  return [
    'Make the deal',
    () => {
      const dn = (KP_DRUGS[KP.dr] || KP_DRUGS.w)[1];
      if (KP.n > 0 && Math.random() < 0.7) {
        kpClear();
        KP.d = 2;
        kpSave();
        snd(880, 0.12);
        setTimeout(() => snd(1180, 0.15), 140);
        toast(`The buyer checks the ${dn}, nods, and walks off. Smooth. Go back and tell Kingpin.`, 4200);
        return;
      }
      const line = [
        '“This is laced! You tryna kill somebody?”',
        '“This is cheap garbage. Kingpin really sent you with this?”',
        '“Bro, this stepped on. You must think we stupid.”',
      ][(Math.random() * 3) | 0];
      const pos = KPB.buyers.map(p => [p.position.x, p.position.z]);
      for (const b of KPB.buyers) world.remove(b);
      KPB.buyers = [];
      KPB.fight = 1;
      KP.bad = 1;
      const grp = { gang: { n: 'Buyers', shirt: '#4a4f57', hat: '#1d1a18' }, yelled: 1, mission: 1 };
      for (const [px, pz] of pos) {
        const f = addFoe(px, pz, { x: px, z: pz }, grp, false);
        f.loot = 0;
        f.st = 'chase';
        if (KP.n > 0) giveBat(f);
        foePlace(f);
        KPB.foes.push(f);
      }
      snd(200, 0.25, 'sawtooth', 0.06);
      toast(`${line} They’re coming at you!`, 4200);
    },
  ];
}
