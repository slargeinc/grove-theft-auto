// Crews: invites, shared heist progress, the shared van

// ---- Crews: invite anyone online. The crew runs the leader's heist together: shared setups, shared heat, PvP off between you, everyone gets paid
var CR = {
  lead: null,
  saved: null,
  last: null,
  pend: {},
  ev: [],
  evN: 0,
  inv: null,
  away: 0,
  lostT: 0,
  echo: 0,
  vtSent: 0,
  house: null,
};
function crewOn() {
  return typeof CR != 'undefined' && !!CR.lead;
}
function crewLeader() {
  return crewOn() && CR.lead === MP.sid;
}
function crewMember() {
  return crewOn() && CR.lead !== MP.sid;
}
function crewPeers() {
  if (!crewOn() || !MP.peers) return [];
  return [...MP.peers.values()].filter(
    p => p.presence && p.presence.cr === CR.lead && p.presence.sid && p.presence.sid !== MP.sid,
  );
}
function crewHas(p) {
  return crewOn() && !!p && !!p.presence && p.presence.cr === CR.lead;
}
function leadPeer() {
  if (!crewMember() || !MP.peers) return null;
  for (const p of MP.peers.values()) if (p.presence && p.presence.sid === CR.lead) return p;
  return null;
}
function crewHomeDoor() {
  const k = crewMember() ? CR.house : OWN;
  return k ? ents.find(e => e.id == (k == 'big' ? 'home' : 'h_' + k)) : null;
}
function crewEv(k, a) {
  CR.evN = Math.max(CR.evN + 1, Date.now() % 1e9);
  CR.ev.push({ n: CR.evN, k, a });
  if (CR.ev.length > 8) CR.ev.shift();
  MP.lastSent = '';
}
function crewSend(o) {
  if (!crewOn() && !CR.inv) return;
  if (crewOn()) {
    if (crewLeader()) {
      o.ct = +S.t.toFixed(2);
      if (CR.ctw) o.cw = CR.ctw;
    }
    if (cops.length)
      o.cp = cops
        .slice(0, 8)
        .map(c => [+c.x.toFixed(1), +c.z.toFixed(1), +c.h.toFixed(2), c.block ? 1 : 0, c.int ? 1 : 0]);
  }
  if (CR.lead) o.cr = CR.lead;
  if (CR.inv && Date.now() - CR.inv.at < 60000) o.ci = { n: CR.inv.n, to: CR.inv.to, from: CR.inv.from };
  if (CR.ev.length) o.ce = CR.ev;
  if (crewLeader())
    o.hs = {
      j: H.job ? 1 : 0,
      v: H.van ? 1 : 0,
      c: H.cs.map(v => (v ? 1 : 0)).join(''),
      d: H.drill ? 1 : 0,
      h: OWN || '',
    };
  if (VAN.o && S.car === VAN.o) o.wv = 1;
  else if (VAN.o && VAN.o.mv && cars.includes(VAN.o) && H.job && !H.van)
    o.wvp = [+VAN.o.x.toFixed(1), +VAN.o.z.toFixed(1), +VAN.o.h.toFixed(2)];
  bhSend(o);
  bfSend(o);
  try {
    djSend(o);
    dsSend(o);
  } catch (e) {}
}
function crewVanDrop() {
  const o = VAN.o;
  if (o && cars.includes(o) && S.car !== o) {
    world.remove(o.m);
    cars.splice(cars.indexOf(o), 1);
  }
  if (S.car !== o) VAN.o = null;
}
function crewJoin(lead, nm) {
  if (crewOn()) crewLeave(true);
  CR.saved = { job: H.job, van: H.van, cs: H.cs.slice(), drill: H.drill, dhot: H.dhot };
  CR.lead = lead;
  CR.last = null;
  CR.pend = {};
  CR.away = 0;
  CR.lostT = 0;
  CR.inv = null;
  crewVanDrop();
  try {
    vtClear();
  } catch (e) {}
  MP.lastSent = '';
  snd(880, 0.15);
  toast(`You’re in ${nm}’s crew.`, 3000);
  hud();
}
function crewLeave(quiet) {
  if (!crewOn()) return;
  const wasMember = crewMember();
  CR.lead = null;
  CR.inv = null;
  CR.pend = {};
  CR.last = null;
  if (wasMember && CR.saved) {
    crewVanDrop();
    try {
      vtClear();
    } catch (e) {}
    Object.assign(H, {
      job: CR.saved.job,
      van: CR.saved.van,
      cs: CR.saved.cs.slice(),
      drill: CR.saved.drill,
      dhot: CR.saved.dhot,
    });
    CR.saved = null;
    heistSave();
    if (H.job) vanSpawn();
  }
  MP.lastSent = '';
  if (!quiet)
    toast(wasMember ? 'You left the crew. Your own job is back where you left it.' : 'You broke up the crew.', 3200);
  hud();
}
function crewInvited(p, pr) {
  const nm = clean(nameOf(p));
  $('menub').innerHTML =
    `<h2>Crew invite</h2><p>${nm} wants you in their crew.</p><p style="font-size:14px">Crews take on jobs together, share the heat and split the payout. PvP is off between crew members.${crewOn() ? ' You’ll leave your current crew.' : ''}${H.job && !crewMember() ? ' Your own progress is saved and comes back if you leave.' : ''}</p><div class="act"><button id="cn">No thanks</button><button id="cy" class="p">Join the crew</button></div>`;
  dlg('menu', true);
  $('cy').onclick = () => {
    dlg('menu', false);
    crewJoin(pr.sid, nm);
  };
  $('cn').onclick = () => dlg('menu', false);
}
function crewApply(p, e) {
  const nm = clean(nameOf(p)),
    lead = crewLeader();
  if (e.k == 'msh' || e.k == 'msk') {
    try {
      msEv(e.k, e.a);
    } catch (x) {}
    return;
  }
  if (e.k == 'cs' && lead && CASE[e.a] && !H.cs[e.a]) {
    H.cs[e.a] = 1;
    heistSave();
    toast(`${nm} got a photo of ${CASE[e.a][2]}.`, 3000);
  } else if (e.k == 'drill') {
    if (lead) {
      H.drill = 1;
      heistSave();
    }
    try {
      wzAngry();
    } catch (x) {}
    toast(`${nm} stole the drill. The road crew called the sheriff!`, 3200);
  } else if (e.k == 'dused') {
    if (lead) {
      H.drill = 0;
      heistSave();
    }
  } else if (e.k == 'van') {
    if (lead) {
      H.van = 1;
      heistSave();
      if (!VAN.o) vanSpawn();
    }
    CR.away = 0;
    toast(`${nm} parked the work van at ${lead ? 'your' : 'the leader’s'} house.`, 3200);
  } else if (e.k == 'vfail') {
    if (lead) {
      H.van = 0;
      heistSave();
      crewVanDrop();
      vanSpawn();
    }
    CR.away = 0;
    toast(`${nm} wrecked the work van. There’s another one in the Vertiv garage.`, 4000);
  } else if (e.k == 'vt') {
    if (VAN.o && S.car !== VAN.o) crewVanDrop();
    CR.away = 1;
    toast(`${nm} has the work van. Cover them!`, 2600);
  } else if (e.k == 'done') {
    CR.vh = {};
    if (lead) {
      H.job = 0;
      H.van = 0;
      H.cs = [0, 0, 0];
      H.last = Date.now();
      heistSave();
      crewVanDrop();
    }
  } else if (e.k == 'vtal') {
    if (VTS.on && !VTS.al) {
      CR.echo = 1;
      try {
        vtAlarm(`${nm} got spotted at Vertiv!`);
      } catch (x) {}
      CR.echo = 0;
    }
  } else if (e.k == 'heat') {
    const n = Math.max(1, Math.min(4, e.a | 0));
    if (n > S.wanted && S.mode != 'title') {
      CR.echo = 1;
      S.hw = 1;
      S.hwMark = 1;
      setWanted(n, `${nm} has the sheriff on the crew.`);
      CR.echo = 0;
    }
  } else if (e.k == 'vh' && ['cut', 'gko', 'safe', 'alarm'].includes(e.a)) {
    const was = CR.vh[e.a];
    CR.vh[e.a] = 1;
    if (S.place == 'vhall' && !was) {
      crewVhSync();
      if (e.a == 'gko') toast(`${nm} took out the guard.`, 2200);
      else if (e.a == 'cut') toast(`${nm} cut the camera feed.`, 2200);
      else if (e.a == 'safe') toast(`${nm} cracked the safe. Get out!`, 2600);
    }
  } else if (e.k == 'start' && !lead && (CR.vh = {}))
    toast(`${nm} started the Village Hall job. Follow the yellow light.`, 4000);
  else if (typeof e.k == 'string' && (e.k.startsWith('bf') || e.k.startsWith('bd') || e.k == 'bcl'))
    bfEv(e.k, e.a, nm, lead);
  else if (e.k == 'bmk' || e.k == 'bmt') bhMarEv(e.k, e.a, nm);
  else if (e.k == 'dj' && DJ_MSG[e.a]) {
    if (lead) djSet(e.a);
    toast(`${nm} ${DJ_MSG[e.a]}`, 3200);
  } else if (typeof e.k == 'string' && e.k.startsWith('bk')) dsEv(e.k, e.a, nm, lead, p);
  else if (e.k == 'bh' && BH_MSG[e.a]) {
    if (lead) bhSet(e.a);
    toast(`${nm} ${BH_MSG[e.a]}`, 3200);
  }
  MP.lastSent = '';
}
function crewRecv(p, pr) {
  if (p.crS === undefined) {
    p.crS = 1;
    p.ciN = pr.ci ? pr.ci.n : null;
    p.ceN = Array.isArray(pr.ce) && pr.ce.length ? pr.ce[pr.ce.length - 1].n : 0;
    return;
  }
  if (pr.ci && pr.ci.n !== p.ciN) {
    p.ciN = pr.ci.n;
    if (Array.isArray(pr.ci.to) && pr.ci.to.includes(MP.sid) && pr.ci.from === pr.sid && !open) crewInvited(p, pr);
  }
  if (Array.isArray(pr.ce))
    for (const e of pr.ce.slice(-8)) {
      if (!e || !(e.n > p.ceN)) continue;
      p.ceN = e.n;
      if (crewHas(p) && typeof e.k == 'string')
        try {
          crewApply(p, e);
        } catch (x) {
          console.warn('crew', x);
        }
    }
}
function crewTick(dt) {
  if (!crewOn()) return;
  crewVanPark();
  if (VAN.o && S.car === VAN.o) {
    VAN.o.mv = 1;
    if (!CR.vtSent) {
      CR.vtSent = 1;
      crewEv('vt');
    }
  } else if (S.car !== VAN.o) CR.vtSent = 0;
  if (!crewMember()) return;
  const L = leadPeer(),
    now = performance.now();
  if (!L || L.presence.cr !== CR.lead) {
    CR.lostT += dt;
    if (CR.lostT > 15) {
      toast('Your crew leader is gone. The crew broke up.', 3500);
      crewLeave(true);
      return;
    }
  } else CR.lostT = 0;
  // what you did since the last update goes to the leader
  if (CR.last) {
    const a = CR.last,
      P = CR.pend;
    for (let i = 0; i < 3; i++)
      if (H.cs[i] && !a.cs[i]) {
        crewEv('cs', i);
        P['cs' + i] = now;
      }
    if (H.drill && !a.drill) {
      crewEv('drill');
      P.drill = now;
    } else if (!H.drill && a.drill) {
      crewEv('dused');
      P.dused = now;
    }
    if (H.van && !a.van) {
      crewEv('van');
      P.van = now;
    } else if (!H.van && a.van && a.job && H.job) {
      crewEv('vfail');
      P.vfail = now;
    }
    if (!H.job && a.job) {
      crewEv('done');
      P.done = now;
    }
  }
  // then mirror the leader's job, keeping your own recent changes until the leader confirms them
  const hs = L && L.presence.hs,
    live = k => CR.pend[k] && now - CR.pend[k] < 8000;
  let job = 0,
    van = 0,
    cs = [0, 0, 0],
    drill = 0;
  if (hs) {
    job = hs.j ? 1 : 0;
    van = hs.v ? 1 : 0;
    cs = [0, 1, 2].map(i => ((hs.c || '')[i] == '1' ? 1 : 0));
    drill = hs.d ? 1 : 0;
    CR.house = HOMES[hs.h] ? hs.h : null;
  }
  for (let i = 0; i < 3; i++) if (live('cs' + i)) cs[i] = 1;
  if (live('drill')) drill = 1;
  if (live('dused')) drill = 0;
  if (live('van')) van = 1;
  if (live('vfail')) van = 0;
  if (live('done')) {
    job = 0;
    van = 0;
    cs = [0, 0, 0];
  }
  if (!job && H.job) {
    crewVanDrop();
    CR.vh = {};
  }
  if (van && !H.van) CR.away = 0;
  H.job = job;
  H.van = van;
  H.cs = cs;
  H.drill = drill;
  CR.last = { job, van, cs: cs.slice(), drill };
  // your own copy of the work van
  if (!job) {
    if (VAN.o && S.car !== VAN.o) crewVanDrop();
    return;
  }
  const someoneHasIt = crewPeers().some(p => p.presence.wv);
  if (!VAN.o && !someoneHasIt && (van || !CR.away)) vanSpawn();
}
// a crewmate parked the work van partway: put your copy right where they left it, so anyone in the crew can finish the drive
function crewVanPark() {
  if (!H.job || H.van || (VAN.o && S.car === VAN.o)) return;
  const ps = crewPeers();
  if (ps.some(p => p.presence.wv)) return;
  const pk = ps.find(
    p =>
      Array.isArray(p.presence.wvp) &&
      p.presence.wvp.length == 3 &&
      p.presence.wvp.every(v => typeof v == 'number' && isFinite(v)),
  );
  if (!pk) return;
  const [x, z, h] = pk.presence.wvp;
  if (!VAN.o || !cars.includes(VAN.o)) {
    VAN.o = null;
    vanSpawn([x, z, h]);
    if (VAN.o) {
      VAN.o.mv = 1;
      VAN.o.y = ground(x, z);
      place(VAN.o);
    }
  } else if (Math.hypot(VAN.o.x - x, VAN.o.z - z) > 2.5) {
    VAN.o.x = x;
    VAN.o.z = z;
    VAN.o.h = h;
    VAN.o.v = 0;
    VAN.o.y = ground(x, z);
    place(VAN.o);
    VAN.o.mv = 1;
  }
  CR.away = 0;
}
function crewUI() {
  const me = MP.sid,
    mates = crewPeers(),
    others = MP.peers
      ? [...MP.peers.values()].filter(p => p.presence && p.presence.sid && p.presence.sid !== me && !crewHas(p))
      : [],
    L = leadPeer();
  const who = p => clean(nameOf(p));
  let body = '';
  if (crewOn()) {
    body += `<p>${crewLeader() ? 'You lead this crew. Your jobs are the crew’s jobs.' : `You’re in ${L ? who(L) + '’s' : 'a'} crew.`}</p>`;
    body +=
      `<div class="row"><b>${crewLeader() ? 'You (leader)' : 'You'}</b><span></span></div>` +
      (crewMember() && L ? `<div class="row"><b>${who(L)} (leader)</b><span></span></div>` : '') +
      mates
        .filter(p => p !== L)
        .map(p => `<div class="row"><b>${who(p)}</b><span></span></div>`)
        .join('');
  } else
    body +=
      '<p>Team up with other players. Crews take on jobs together, share the heat and split the payout, and PvP is off between crew members. Whoever sends the invites leads the crew.</p>';
  if (!crewMember()) {
    body +=
      `<h3 style="margin:12px 0 6px;font-size:16px">Invite someone</h3>` +
      (others.length
        ? others
            .map(
              p =>
                `<div class="row"><b>${who(p)}</b><button class="ci" data-s="${String(p.presence.sid).replace(/[^\w-]/g, '')}">${CR.inv && CR.inv.to.includes(p.presence.sid) && Date.now() - CR.inv.at < 60000 ? 'Invited' : 'Invite'}</button></div>`,
            )
            .join('')
        : '<p style="opacity:.8">Nobody else is online right now.</p>');
  }
  $('menub').innerHTML =
    `<h2>Crew</h2>${body}<div class="act">${crewOn() ? `<button id="crl">${crewLeader() ? 'Break up the crew' : 'Leave the crew'}</button>` : ''}<button id="crx" class="p">Done</button></div>`;
  $('menub')
    .querySelectorAll('.ci')
    .forEach(
      b =>
        (b.onclick = () => {
          if (mates.length >= 3) {
            toast('A crew is four people at most.', 2200);
            return;
          }
          const sid = b.dataset.s;
          if (!CR.lead) {
            CR.lead = MP.sid;
          }
          const to = CR.inv && Date.now() - CR.inv.at < 60000 ? CR.inv.to.filter(s => s !== sid).concat(sid) : [sid];
          CR.inv = { n: Date.now() % 1e9, to, from: MP.sid, at: Date.now() };
          MP.lastSent = '';
          b.textContent = 'Invited';
          toast('Invite sent.', 1800);
          hud();
        }),
    );
  if ($('crl'))
    $('crl').onclick = () => {
      crewLeave();
      crewUI();
    };
  $('crx').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
(() => {
  const m = $('mutes');
  if (!m) return;
  const b = document.createElement('button');
  b.id = 'crewb';
  b.type = 'button';
  b.textContent = 'Crew';
  b.style.cssText =
    'margin:10px 0 0;width:100%;min-height:44px;border-radius:9px;font-weight:800;background:#00693e;color:#fff';
  b.onclick = () => {
    dlg('say', 0);
    crewUI();
  };
  m.insertAdjacentElement('beforebegin', b);
})();
// crews inside the Village Hall: anyone in the crew can follow a crewmate in, and the camera, guard, alarm and safe stay in sync
CR.vh = {};
function crewVanAtHall() {
  return crewPeers().some(p => {
    const g = p.presence.g;
    return g && (g.pl == 'vhall' || (g.k == 'van' && Math.hypot(g.x - VH.op[0], g.z - VH.op[1]) < 40));
  });
}
function crewVhSync() {
  const v = VS,
    c = CR.vh;
  if (!v.g) return;
  if (c.cut) v.cut = 1;
  if (c.safe) v.loot = v.loot || 1;
  if (c.gko && v.g.st != 'ko') {
    v.g.hp = 0;
    foeKO(v.g, false);
  }
  if (c.alarm && !v.alarm) {
    CR.echo = 1;
    vhAlarm('The alarm is already ringing.');
    CR.echo = 0;
  }
}
function crewVhTick() {
  if (!crewOn() || S.place != 'vhall' || !VS.g) return;
  const v = VS,
    c = CR.vh;
  if (v.cut && !c.cut) {
    c.cut = 1;
    crewEv('vh', 'cut');
  }
  if (v.g.st == 'ko' && !c.gko) {
    c.gko = 1;
    crewEv('vh', 'gko');
  }
  if (v.loot && !c.safe) {
    c.safe = 1;
    crewEv('vh', 'safe');
  }
  if (v.alarm && !c.alarm) {
    c.alarm = 1;
    crewEv('vh', 'alarm');
  }
}
