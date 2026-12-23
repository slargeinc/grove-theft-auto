// DESCO: Jeremy's setups, the planning board and the armored sedan

// ---- Jeremy's final job: DESCO. Unlocks once you've been paid for the barge job. $5,000 to set up, and every setup is redone for each robbery.
const DJ_COST = 5000;
var DJ = (() => {
  const d = { job: 0, cs: [0, 0, 0], st: [0, 0, 0, 0], car: 0, steth: 0, pos: 0, n: 0, last: 0 };
  try {
    const v = JSON.parse(localStorage.gtaDJ || '{}');
    Object.assign(d, v);
    d.cs = [0, 1, 2].map(i => (v.cs && v.cs[i] ? 1 : 0));
    d.st = [0, 1, 2, 3].map(i => (v.st && v.st[i] ? 1 : 0));
  } catch (e) {}
  return d;
})();
try {
  if (!PKEYS.includes('gtaDJ')) PKEYS.push('gtaDJ');
} catch (e) {}
function djSave() {
  try {
    localStorage.gtaDJ = JSON.stringify(DJ);
  } catch (e) {}
  try {
    MP.lastSent = '';
  } catch (e) {}
}
// mission music for the DESCO job
function dsMusic() {
  try {
    if ((!BK.lost && !BK.paid && (BK.rob || (BK.out && BK.loot > 0 && !BK.paid && !BK.lost))) || BKP.cut || BK.winShow)
      return 'desco';
    const s = djS();
    if (!s || !s.job) return null;
    const door = ents.find(e => e.id == 'desco'),
      dd = door ? Math.hypot(door.ox - S.x, door.oz - S.z) : 1e9;
    if (djReady(s)) return S.place == 'desco' || dd < 300 ? 'approach' : null;
    if (S.place == 'desco' || (DJC.o && S.car === DJC.o)) return 'setup';
    const n = djNext();
    return n && Math.hypot(n.x - S.x, n.z - S.z) < 350 ? 'setup' : null;
  } catch (e) {
    return null;
  }
}
function djUnlocked() {
  if ((S.bgN | 0) > 0) return true;
  try {
    return !!isAdmin();
  } catch (e) {
    return false;
  }
}
function djS() {
  if (crewMember()) return CR.dj || null;
  return DJ.job ? DJ : null;
}
const djReady = s => !!(s && s.job && s.cs.every(Boolean) && s.st.every(Boolean) && s.car && s.steth && s.pos);
const djNeeds = (s, k) =>
  !!(s && s.job && (k == 'cs' ? !s.cs.every(Boolean) : k == 'st' ? !s.st.every(Boolean) : !s[k]));
const DJ_PH = ['the camera over the front doors', 'the drive-through camera', 'the back door and its alarm box'];
const DJ_MSG = {
  cs0: 'photographed the camera over DESCO’s front doors.',
  cs1: 'photographed DESCO’s drive-through camera.',
  cs2: 'photographed DESCO’s back door and alarm box.',
  st0: 'studied the camera by DESCO’s front door.',
  st1: 'studied the camera over DESCO’s waiting area.',
  st2: 'studied the camera behind DESCO’s counter.',
  st3: 'got a good look at DESCO’s vault door.',
  car: 'stole the armored sedan from the impound and stashed it in Woodland Cemetery.',
  pos: 'parked the armored sedan behind DESCO. Time to go.',
  steth: 'picked up the safecracking stethoscope from Dan.',
};
function djSet(k) {
  if (/^cs\d$/.test(k)) DJ.cs[+k[2]] = 1;
  else if (/^st\d$/.test(k)) DJ.st[+k[2]] = 1;
  else if (k == 'car' || k == 'steth' || k == 'pos') DJ[k] = 1;
  djSave();
}
function djDo(k, msg) {
  if (crewMember()) {
    const s = CR.dj;
    if (s) {
      if (/^cs\d$/.test(k)) s.cs[+k[2]] = 1;
      else if (/^st\d$/.test(k)) s.st[+k[2]] = 1;
      else s[k] = 1;
    }
    crewEv('dj', k);
  } else {
    djSet(k);
    if (crewLeader()) crewEv('dj', k);
  }
  if (msg) toast(msg, 3600);
  snd(880, 0.15);
  setTimeout(() => snd(1180, 0.2), 140);
  hud();
}
function djSend(o) {
  if (crewLeader() && DJ.job)
    o.dj = { c: DJ.cs.join(''), s: DJ.st.join(''), g: DJ.car ? 1 : 0, k: DJ.steth ? 1 : 0, p: DJ.pos ? 1 : 0 };
}
function djRecvLead() {
  const L = leadPeer(),
    b = L && L.presence && L.presence.dj;
  if (!b) {
    CR.dj = null;
    return;
  }
  const was = CR.dj,
    s = {
      job: 1,
      cs: String(b.c || '000')
        .split('')
        .slice(0, 3)
        .map(v => (v == '1' ? 1 : 0)),
      st: String(b.s || '0000')
        .split('')
        .slice(0, 4)
        .map(v => (v == '1' ? 1 : 0)),
      car: b.g ? 1 : 0,
      steth: b.k ? 1 : 0,
      pos: b.p ? 1 : 0,
    };
  if (was) {
    was.cs.forEach((v, i) => {
      if (v) s.cs[i] = 1;
    });
    was.st.forEach((v, i) => {
      if (v) s.st[i] = 1;
    });
    if (was.car) s.car = 1;
    if (was.steth) s.steth = 1;
    if (was.pos && b.p !== 0) s.pos = 1;
  }
  CR.dj = s;
}
// the job is spent once cash comes out of the bank: the leader starts over from Jeremy
function djDone() {
  if (crewMember()) return;
  DJ.job = 0;
  DJ.cs = [0, 0, 0];
  DJ.st = [0, 0, 0, 0];
  DJ.car = 0;
  DJ.steth = 0;
  DJ.pos = 0;
  DJ.last = Date.now();
  djSave();
}
// ---- Jeremy
function djPitch() {
  const B = (id, t, p) => `<button id="${id}"${p ? ' class="p"' : ''}>${t}</button>`,
    cd = dsCool();
  if (DJ.job) {
    const n = djNext();
    $('menub').innerHTML =
      `<h2>Jeremy</h2><p>“${djReady(DJ) ? 'That’s every setup. Hack the alarm line on the back wall, walk into DESCO and hold it up. Bring your crew.' : 'How’s the DESCO prep coming? It’s all on your planning board.'}”</p>${n ? `<p><b>Next:</b> ${n.t}</p>` : ''}<div class="act">${B('djx', 'Okay', 1)}</div>`;
    $('djx').onclick = () => dlg('menu', false);
    dlg('menu', true);
    return;
  }
  $('menub').innerHTML =
    `<h2>Jeremy</h2>${cd > 0 ? `<p>“DESCO’s still restocking after last time. Give it ${Math.ceil(cd / 60e3)} more minutes.”</p>` : `<p>“You pulled the barge. Now the big one.”</p><p>“DESCO Federal Credit Union, on South 3rd Street in Ironton. Three teller drawers and a vault with four carts of cash. A good crew walks out with twenty, thirty grand.”</p><p>“It’s not a corner store. Four guards, two of them carry. Cameras in the lobby. The sheriff will put everything he’s got on you, including the new Interceptor. It costs ${money(DJ_COST)} to set up: we case the place inside and out, you steal an armored car out of the Coal Grove impound for the getaway, and Dan has a safecracker’s stethoscope and spike strips for you.”</p>`}
  <div class="act">${cd > 0 ? '' : B('djgo', `I’m in (${money(DJ_COST)})`, 1)}${B('djb', 'Run the barge instead')}${B('djv', 'Run the Village Hall instead')}${B('djx', 'Not now')}</div>`;
  if ($('djgo'))
    $('djgo').onclick = () => {
      if (S.money < DJ_COST) {
        toast(`You need ${money(DJ_COST)} to set it up.`, 2400);
        return;
      }
      S.money -= DJ_COST;
      save();
      Object.assign(DJ, { job: 1, cs: [0, 0, 0], st: [0, 0, 0, 0], car: 0, steth: 0, n: (DJ.n | 0) + 1 });
      djSave();
      hud();
      dlg('menu', false);
      snd(660, 0.2);
      toast('The DESCO job is pinned to your planning board. Four setups first.', 4200);
    };
  $('djb').onclick = () => bhPitch();
  $('djv').onclick = () => jeremyUI0();
  $('djx').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
function djBoard() {
  const s = djS(),
    ck = v => (v ? '<b style="color:#2e8b3e">✓</b>' : '<b style="color:#b3202a">•</b>'),
    row = (v, t, w, d) =>
      `<div class="row"><b>${ck(v)} ${t}</b><span>${w}</span></div><p style="font-size:14px;margin:0 0 8px">${d}</p>`,
    n = djNext(),
    nc = s.cs.filter(Boolean).length,
    ns = s.st.filter(Boolean).length;
  $('menub').innerHTML =
    `<h2>The DESCO job</h2><p>DESCO Federal Credit Union, 2915 South 3rd Street, Ironton. Three teller drawers and the vault. Four guards (two armed), cameras in the lobby, and the sheriff’s Interceptor when you come out. Pays $20,000–30,000 to everyone in the crew.</p>
  ${row(s.cs.every(Boolean), 'Case it from outside', `${nc}/3 photos`, 'Photograph the camera over the front doors, the drive-through camera, and the back door with its alarm box.')}
  ${row(s.st.every(Boolean), 'Case it from inside', `${ns}/4`, 'No mask: study each lobby camera and the vault door for a few seconds. If a guard catches you staring too long, he walks you out.')}
  ${row(s.car, 'The getaway car', 'Coal Grove impound', 'Steal the armored sedan from the impound on Pike Street and Riverside Drive. One armed officer walks the lot: sneak in through the cut in the back fence and take him from behind, or open the gate and he’s onto you. Hide it in Woodland Cemetery, cops lost.')}
  ${row(s.steth, 'Safecracker’s stethoscope', 'Dan Harmon', 'Pick it up from Dan at the Family Dollar. Without it you can’t hear the vault’s tumblers.')}
  ${row(s.pos, 'Move the car', 'Cemetery → DESCO', 'Right before the job, drive the armored sedan to the lot behind DESCO.')}
  ${row(0, 'The robbery', 'Any time', 'Hack the alarm box on the back wall (tune the signal) and the sheriff gets there in 60 seconds instead of 15. Masks go on as you walk in. Everyone who walks out gets 4 stars.')}
  ${row(0, 'Spike strips', 'Dan Harmon', 'Every crew member can pick up a set from Dan. Riding in the getaway car, throw one out the back: cops that hit it crawl at 30 mph for 5 seconds.')}
  ${row(0, 'The getaway', 'Cemetery, then the Boat Docks', 'Hand the bag to Jeremy’s guy in Woodland Cemetery. Then a cargo plane comes in low over the Boat Docks: take the armored car off the ramp truck fast enough and it catches you. One shot. Miss it and you have to lose the cops the hard way.')}
  ${n ? `<p><b>Next:</b> ${n.t}</p>` : ''}<div class="act"><button id="djh" class="p">Got it</button></div>`;
  $('djh').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
// ---- what to do next (minimap, beam, HUD)
function djNext() {
  if (bkCarrying()) {
    if (!BK.drop) return { x: BKD.x, z: BKD.z, t: 'Drop the bag with Jeremy’s guy in Woodland Cemetery.' };
    if (!BK.pmiss) {
      const R = bkRampInfo();
      return R
        ? {
            x: R.lx - R.dx * 120,
            z: R.lz - R.dz * 120,
            t: 'Get in the armored car, line up on the ramp truck by the Boat Docks and floor it. The plane catches you at the top of the jump.',
          }
        : null;
    }
    return null;
  }
  const s = djS();
  if (!s || !s.job || !DS.ph) return null;
  const door = ents.find(e => e.id == 'desco');
  const i = s.cs.indexOf(0);
  if (i >= 0) {
    const p = DS.ph[i];
    return { x: p[0], z: p[2], t: `Photograph ${DJ_PH[i]} at DESCO on South 3rd Street.` };
  }
  if (s.st.includes(0))
    return door
      ? {
          x: door.ox,
          z: door.oz,
          t: dsOpen()
            ? 'Go into DESCO without a mask and study the lobby cameras and the vault door. Don’t let a guard catch you staring.'
            : 'Case DESCO from the inside during lobby hours (9 AM–5 PM). No mask.',
        }
      : null;
  if (!s.car) {
    const o = DJC.o;
    if (o && S.car === o)
      return {
        x: DS.cem[0],
        z: DS.cem[1],
        t: S.wanted
          ? 'Lose the sheriff, then hide the armored sedan in Woodland Cemetery.'
          : 'Hide the armored sedan in Woodland Cemetery.',
      };
    if (o && cars.includes(o) && o.took)
      return { x: o.x, z: o.z, t: 'Get back in the armored sedan and hide it in Woodland Cemetery.' };
    return {
      x: DS.car[0],
      z: DS.car[1],
      t: 'Steal the armored sedan from the Coal Grove impound on Pike Street. One armed officer: slip in through the cut in the back fence and take him from behind, or smash out through the gate.',
    };
  }
  if (!s.steth) {
    const d = BH_DAN();
    return d
      ? { x: d[0], z: d[1], t: 'Pick up the safecracking stethoscope from Dan Harmon at the Family Dollar.' }
      : null;
  }
  if (!s.pos) {
    const o = DJC.o;
    if (o && S.car === o)
      return { x: DS.stash[0], z: DS.stash[1], t: 'Park the armored sedan in the lot behind DESCO.' };
    return {
      x: o ? o.x : DS.cem[0],
      z: o ? o.z : DS.cem[1],
      t: 'Right before the job: drive the armored sedan from Woodland Cemetery to the lot behind DESCO.',
    };
  }
  if (!BK.hack) {
    const p = dsHackSpot();
    if (p)
      return {
        x: p[0],
        z: p[1],
        t: 'Everything’s set. Hack the alarm box on DESCO’s back wall for a full minute inside (15 seconds without it), then walk in and hold it up.',
      };
  }
  return door
    ? { x: door.ox, z: door.oz, t: 'Everything’s set and the alarm line is spoofed. Walk into DESCO and hold it up.' }
    : null;
}
// photographs from outside, like the other casing jobs
function djOffer() {
  {
    const d = bkDropOffer();
    if (d) return d;
  }
  {
    const g = impOffer();
    if (g) return g;
  }
  {
    const h = dsHackOffer();
    if (h) return h;
  }
  const s = djS();
  if (!s || !s.job || !DS.ph) return null;
  if (S.mode != 'walk' && S.mode != 'drive') return null;
  const i = s.cs.indexOf(0);
  if (i < 0) return null;
  const p = DS.ph[i],
    d = Math.hypot(p[0] - S.x, p[2] - S.z);
  if (d > 40) return null;
  const dir = new T.Vector3();
  cam.getWorldDirection(dir);
  const v = new T.Vector3(p[0] - cam.position.x, p[1] - cam.position.y, p[2] - cam.position.z).normalize();
  if (dir.dot(v) < (S.mode == 'drive' ? 0.9 : 0.94)) return null;
  return [
    `Photograph ${DJ_PH[i]}`,
    () => {
      bhFlash();
      const left = s.cs.filter(v => !v).length - 1;
      djDo(
        'cs' + i,
        left
          ? `Got it. ${left} more photo${left > 1 ? 's' : ''} to go.`
          : 'That’s the outside cased: the cameras and the back door.',
      );
    },
  ];
}
// ---- the armored getaway sedan
const DJC = { o: null };
// the same kind of floating marker the boat driver puts on deckhands, in yellow, on the getaway car
function bkCarMark(o) {
  if (o.m.bkMk) return o.m.bkMk;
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
  g.fillStyle = '#ffd23a';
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
  sp.position.y = 3.1;
  sp.renderOrder = 999;
  sp.visible = false;
  o.m.add(sp);
  o.m.bkMk = sp;
  return sp;
}
function djCarPlace(x, z, h) {
  const o = addCar('aegis', '#2b3036', x, z, h, 0);
  o.fuel = 100;
  o.djc = 1;
  DJC.o = o;
  return o;
}
function djTick(dt) {
  if (S.mode == 'title' || !DS.car) return;
  try {
    bkPlaneTick(dt);
  } catch (e) {
    console.warn('plane', e);
  }
  if (crewMember()) djRecvLead();
  else CR.dj = null;
  try {
    dsRecv();
    dsLeadTick();
  } catch (e) {}
  const s = djS();
  if (!s || !s.job) {
    if (
      DJC.o &&
      S.car !== DJC.o &&
      !DJC.o.djStash &&
      cars.includes(DJC.o) &&
      Math.hypot(DJC.o.x - S.x, DJC.o.z - S.z) > 120
    ) {
      world.remove(DJC.o.m);
      cars.splice(cars.indexOf(DJC.o), 1);
      DJC.o = null;
    }
    return;
  }
  let o = DJC.o;
  if (o && !cars.includes(o)) {
    o = DJC.o = null;
  }
  try {
    if (o) {
      if (S.car === o && BK.out && !BK.mk) {
        BK.mk = 1;
        if (crewOn()) crewEv('bki', 1);
      }
      const on = !!(BK.out && BK.loot > 0 && !BK.mk && !BK.won && S.car !== o);
      if (on || o.m.bkMk) bkCarMark(o).visible = on;
    }
  } catch (e) {}
  const hb = Math.atan2(DS.d[0], DS.d[1]),
    home = s.pos ? [DS.stash[0], DS.stash[1], hb] : [DS.cem[0], DS.cem[1], DS.cem[2]];
  if (!o) {
    if (s.car) o = djCarPlace(home[0], home[1], home[2]);
    else o = djCarPlace(DS.car[0], DS.car[1], IMP.ch || 0);
    o.home = s.car ? (s.pos ? 2 : 1) : 0;
  }
  if (s.car) {
    const hk = s.pos ? 2 : 1,
      busy = BK.rob || BK.out || BK.loot > 0;
    if (S.car !== o && !busy && (!o.djStash || o.home !== hk) && Math.hypot(o.x - home[0], o.z - home[1]) > 12) {
      o.x = home[0];
      o.z = home[1];
      o.h = home[2];
      o.y = ground(o.x, o.z);
      o.v = 0;
      place(o);
    }
    if (S.car !== o || !busy) {
      o.djStash = 1;
      o.home = hk;
    }
    // right before the job: drive it from the cemetery to the lot behind DESCO
    if (
      !s.pos &&
      !busy &&
      S.car !== o &&
      S.mode == 'walk' &&
      Math.hypot(o.x - DS.stash[0], o.z - DS.stash[1]) < 10 &&
      Math.hypot(S.x - o.x, S.z - o.z) < 9
    ) {
      if (S.wanted) {
        if (!DJC.told) {
          DJC.told = 1;
          toast('Not with the sheriff watching. Lose them first, then leave it here.', 3000);
        }
      } else {
        o.home = 2;
        djDo('pos', 'The armored sedan is behind DESCO, keys under the mat. Everything’s set.');
      }
    } else if (s.pos || Math.hypot(S.x - o.x, S.z - o.z) > 12) DJC.told = 0;
    return;
  }
  if (S.car === o && !o.took) {
    o.took = 1;
    if (!IMP.al && IMP.g && FOES.includes(IMP.g) && IMP.g.st != 'ko')
      toast('You’re in. Now get it out of here without the officer seeing you.', 3000);
  }
  if (
    o.took &&
    S.car !== o &&
    S.mode == 'walk' &&
    Math.hypot(o.x - DS.cem[0], o.z - DS.cem[1]) < 10 &&
    Math.hypot(S.x - o.x, S.z - o.z) < 9
  ) {
    if (S.wanted) {
      if (!DJC.told) {
        DJC.told = 1;
        toast('Not with the sheriff watching. Lose them first, then leave it here.', 3000);
      }
    } else {
      o.home = 1;
      djDo(
        'car',
        'The armored sedan is tucked away in Woodland Cemetery. Right before the job, drive it to the lot behind DESCO.',
      );
    }
  } else DJC.told = 0;
}
// ---- Dan Harmon: the stethoscope, on Jeremy's tab
function djDanRow() {
  const s = djS();
  if (!djNeeds(s, 'steth')) return '';
  return `<div class="row"><b>Safecracking stethoscope<br><span style="font-size:13px;font-weight:500;opacity:.75">For the DESCO job. Jeremy already paid for it.</span></b><span>Paid</span><button id="dsteth" class="q" style="width:auto;padding:0 12px">Take</button></div>`;
}
function djDanBind() {
  const b = $('dsteth');
  if (!b) return;
  b.onclick = () => {
    djDo('steth', '“Good one. You can hear a mouse breathe through a safe door.” Dan hands you the stethoscope.');
    danUI();
  };
}
// ---- the armored sedan: original design, a four-door sport sedan with bolted armor plates and louvered steel over the glass
Object.assign(KINDS, {
  aegis: { w: 1.96, l: 4.8, v: 61.4, acc: 1.12, rd: 0, od: 0.246, tough: 1, n: 'Halvard Aegis (armored)' },
});
function aegisMesh(c) {
  const g = carMesh('muscle', c),
    q = new G(),
    f = tf(0, 0, 0, 0),
    P = '#3a3f45',
    B = '#14161a';
  for (const s of [-1, 1]) {
    q.box(f, s * 0.99, 0.32, 0, 0.05, 0.42, 3.9, P);
    for (const z of [-1.6, -0.5, 0.6, 1.6])
      for (const y of [0.38, 0.62]) q.box(f, s * 1.02, y, z, 0.03, 0.05, 0.05, '#8a9096');
    q.box(f, s * 0.84, 1.02, -0.15, 0.03, 0.34, 1.9, B);
    for (let k = 0; k < 7; k++) q.box(f, s * 0.86, 0.9 + k * 0.05, -0.15, 0.03, 0.012, 1.85, '#4a4f55');
  }
  q.box(f, 0, 0.24, 2.38, 1.9, 0.38, 0.22, B);
  q.box(f, 0, 0.24, -2.38, 1.9, 0.38, 0.2, B);
  for (const x of [-0.6, 0, 0.6]) q.box(f, x, 0.3, 2.5, 0.12, 0.26, 0.06, '#2a2d31');
  q.box(f, 0, 1.36, -0.2, 1.3, 0.05, 1.5, P);
  g.add(q.mesh(mat, 0));
  return g;
}
