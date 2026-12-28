// Presence, chat and other players

// ---- multiplayer: everyone with the page open shares their presence
const MP = {
  room: null,
  user: null,
  peers: new Map(),
  names: {},
  me: null,
  col: '#2b6cb0',
  msg: null,
  lastSent: '',
  t0: Date.now(),
};

function label(text, bg) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const x = c.getContext('2d');
  x.font = '900 52px Overpass,Arial,sans-serif';
  const w = Math.min(500, x.measureText(text).width + 44);
  x.fillStyle = bg;
  x.beginPath();
  x.roundRect((512 - w) / 2, 6, w, 80, 22);
  x.fill();
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 256, 48, 470);
  const tx = new T.CanvasTexture(c);
  tx.colorSpace = T.SRGBColorSpace;
  const m = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true, fog: false }));
  m.scale.set(3.4, 0.64, 1);
  m.renderOrder = 9;
  return m;
}

MP.col = (() => {
  const P = ['#2563eb', '#c2410c', '#7c3aed', '#0f766e', '#be185d', '#ca8a04', '#0369a1', '#4d7c0f'];
  try {
    let v = localStorage.gtaCol;
    if (!v) {
      v = P[(Math.random() * P.length) | 0];
      localStorage.gtaCol = v;
    }
    return v;
  } catch (e) {
    return P[0];
  }
})();
MP.nick = (() => {
  try {
    const v = localStorage.gtaName;
    if (v) return v;
  } catch (e) {}
  return 'Player' + ((1000 + Math.random() * 9000) | 0);
})();
MP.me = (() => {
  try {
    let v = sessionStorage.gtaId;
    if (!v) {
      v = Math.random().toString(36).slice(2, 12);
      sessionStorage.gtaId = v;
    }
    return v;
  } catch (e) {
    return Math.random().toString(36).slice(2, 12);
  }
})();
function setName(v) {
  v = clean(v)
    .replace(/[^\p{L}\p{N} _.\-']/gu, '')
    .slice(0, 16)
    .trim();
  if (!v) return false;
  MP.nick = v;
  try {
    localStorage.gtaName = v;
  } catch (e) {}
  MP.lastSent = '';
  if (MP.ch) MP.ch.track({ n: v }).catch(() => {});
  return true;
}
async function mpStart() {
  try {
    const C = window.GTA_CONFIG;
    if (!C || !C.url || !C.key || !window.supabase) return;
    const sb = getSB();
    const ch = sb.channel('grove-town', { config: { broadcast: { self: false }, presence: { key: MP.me } } });
    MP.ch = ch;
    ch.on('broadcast', { event: 'st' }, ({ payload: o }) => {
      if (!o || typeof o.id != 'string' || o.id == MP.me) return;
      const id = o.id.slice(0, 24);
      const p = MP.peers.get(id) || { peer: id, by: null };
      p.presence = o;
      p.seen = Date.now();
      MP.peers.set(id, p);
    });
    ch.on('broadcast', { event: 'hi' }, () => {
      MP.lastSent = '';
    });
    ch.on('presence', { event: 'leave' }, ({ key }) => drop(key));
    ch.subscribe(st => {
      if (st === 'SUBSCRIBED') {
        ch.track({ n: MP.nick }).catch(() => {});
        MP.room = { presence: o => ch.send({ type: 'broadcast', event: 'st', payload: o }) };
        MP.lastSent = '';
        ch.send({ type: 'broadcast', event: 'hi', payload: {} });
      }
    });
    $('chat').style.display = '';
    $('sayx').onclick = () => dlg('say', 0);
    $('chat').onclick = chatOpen;
    $('ppl').onclick = chatOpen;
    $('sayf').onsubmit = e => {
      e.preventDefault();
      const v = $('sayi').value;
      $('sayi').value = '';
      $('sayn').textContent = '0 / 120';
      say(v);
      dlg('say', 0);
    };
    $('sayi').oninput = () => {
      $('sayn').textContent = $('sayi').value.length + ' / 120';
    };
    $('sayi').addEventListener('keydown', e => e.stopPropagation());
    $('namef').onsubmit = e => {
      e.preventDefault();
      if (setName($('namei').value)) {
        toast('You’re now ' + MP.nick, 2500);
        muteList();
      }
    };
    $('namei').addEventListener('keydown', e => e.stopPropagation());
  } catch (e) {
    console.warn('multiplayer off', e);
  }
}
setInterval(() => {
  try {
    mpSend();
  } catch (e) {}
}, 1000);
function drop(id) {
  const o = MP.peers.get(id);
  if (o && o.obj) {
    world.remove(o.obj.g);
    if (o.obj.car) world.remove(o.obj.car);
  }
  MP.peers.delete(id);
}

function nameOf(p) {
  return clean(p.presence?.n || 'Player').slice(0, 16) || 'Player';
}
const clean = v =>
  String(v)
    .replace(/[\u0000-\u001f\u007f-\u009f­​-‏‪-‮⁠-⁯﻿-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
MP.mute = new Set();
try {
  for (const i of JSON.parse(localStorage.cgmute || '[]')) MP.mute.add(i);
} catch (e) {}
const muteKey = p => 'n:' + nameOf(p).toLowerCase();
function logLine(who, text) {
  const d = document.createElement('div'),
    b = document.createElement('b');
  b.textContent = who + ': ';
  d.append(b, document.createTextNode(text));
  const L = $('log');
  L.append(d);
  while (L.children.length > 5) L.firstChild.remove();
  setTimeout(() => {
    d.style.opacity = 0;
    setTimeout(() => d.remove(), 700);
  }, 14000);
}
function say(s) {
  s = clean(s);
  if (!s) return;
  MP.msg = { s, t: Date.now() };
  MP.lastSent = '';
  try {
    mpSend();
  } catch (e) {}
  logLine('You', s);
  snd(660, 0.08);
}
function muteList() {
  const m = $('mutes');
  m.replaceChildren();
  const ps = [...MP.peers.values()].filter(p => p.obj);
  const h3 = document.createElement('p');
  h3.textContent = 'Players in town';
  h3.style.fontWeight = '700';
  m.append(h3);
  {
    const row = document.createElement('div');
    row.className = 'row';
    const n = document.createElement('b');
    n.textContent = MP.nick + ' (you)';
    row.append(n);
    m.append(row);
  }
  for (const p of ps) {
    const row = document.createElement('div');
    row.className = 'row';
    const n = document.createElement('b');
    n.textContent = nameOf(p);
    const b = document.createElement('button');
    const k = muteKey(p);
    b.textContent = MP.mute.has(k) ? 'Unmute' : 'Mute';
    b.onclick = () => {
      MP.mute.has(k) ? MP.mute.delete(k) : MP.mute.add(k);
      try {
        localStorage.cgmute = JSON.stringify([...MP.mute]);
      } catch (e) {}
      if (MP.mute.has(k) && p.obj && p.obj.bub) {
        p.obj.g.remove(p.obj.bub);
        p.obj.bub = null;
      }
      muteList();
    };
    row.append(n, b);
    m.append(row);
  }
}
function chatOpen() {
  if (open) return;
  const kb = window.event && window.event.type == 'keydown';
  muteList();
  dlg('say', 1);
  // Escape closes the menu even while typing in it
  for (const id of ['sayi', 'namei']) {
    const i = $(id);
    if (i && !i.escHook) {
      i.escHook = 1;
      i.addEventListener('keydown', e => {
        if (e.key == 'Escape') {
          e.preventDefault();
          i.blur();
          dlg('say', 0);
        }
      });
    }
  }
  // only jump into the chat box when chat was opened from the keyboard, not from the Menu button
  if (kb)
    setTimeout(() => {
      try {
        $('sayi').focus();
      } catch (e) {}
    }, 50);
}
function hexOf(c) {
  return c
    ? '#' +
        c.m.children[0].geometry.attributes.color.array.slice(0, 3).reduce(
          (a, v) =>
            a +
            Math.round(v * 255)
              .toString(16)
              .padStart(2, '0'),
          '',
        )
    : '';
}
function mpSend() {
  if (!MP.room || S.mode == 'title') return;
  const c = S.car;
  if (c && !c.hex) c.hex = hexOf(c);
  const now = Date.now();
  // estimate own velocity (smoothed) so other players can predict movement between updates
  if (MP.lmo != S.mode) {
    MP.lmo = S.mode;
    MP.vx = MP.vz = 0;
    MP.pt = 0;
  }
  if (MP.pt) {
    const dt = (now - MP.pt) / 1000;
    if (dt > 0.01 && dt < 3) {
      const ax = (S.x - MP.px) / dt,
        az = (S.z - MP.pz) / dt;
      if (Math.hypot(ax, az) < 90) {
        MP.vx = (MP.vx || 0) * 0.5 + ax * 0.5;
        MP.vz = (MP.vz || 0) * 0.5 + az * 0.5;
      }
    }
  }
  MP.px = S.x;
  MP.pz = S.z;
  MP.pt = now;
  const sp = Math.hypot(MP.vx || 0, MP.vz || 0),
    still = sp < 0.3,
    vx = still ? 0 : +(MP.vx || 0).toFixed(1),
    vz = still ? 0 : +(MP.vz || 0).toFixed(1);
  const g = {
    x: +S.x.toFixed(1),
    y: +S.y.toFixed(1),
    z: +S.z.toFixed(1),
    h: +(c ? c.h : S.yaw).toFixed(2),
    vx,
    vz,
    m: S.mode == 'drive' ? 'd' : S.mode == 'in' || S.mode == 'cut' ? 'i' : S.mode == 'ride' ? 'r' : 'w',
    k: c ? c.k : '',
    c: c ? c.hex : '',
    pl: plKey(),
  };
  if (S.mode == 'in') {
    g.ix = +S.ix.toFixed(2);
    g.iz = +S.iz.toFixed(2);
    g.h = +S.yaw.toFixed(2);
  }
  if (S.ride) {
    g.rd = S.ride.sid;
    g.st = S.ride.st;
  }
  const o = { g, n: MP.nick, who: { c: MP.col, f: fitStr(), r: repLv(S.rep) } };
  if (MP.msg) o.msg = MP.msg;
  o.id = MP.me;
  o.sid = MP.sid;
  pvpSendExtra(o);
  try {
    const t = ratNet();
    if (t) o.ty = t;
  } catch (e) {}
  // what counts as a real change: not tiny jitter
  const L = MP.lg,
    big =
      !L ||
      L.m != g.m ||
      L.k != g.k ||
      L.c != g.c ||
      L.pl != g.pl ||
      L.rd != g.rd ||
      L.st != g.st ||
      (o.pv | 0) != (MP.lpv | 0) ||
      (o.dr | 0) != (MP.ldr | 0) ||
      o.hp != MP.lhp ||
      o.w != MP.lw ||
      o.n != MP.ln ||
      (MP.msg && MP.msg.t) != MP.lm ||
      o.who.f !== MP.lf ||
      MP.lastSent == '';
  const moved =
    L &&
    ((o.ty && (!MP.lty || Math.hypot(o.ty[0] - MP.lty[0], o.ty[1] - MP.lty[1]) > 1.2)) ||
      Math.hypot(g.x - L.x - (L.vx * (now - MP.ls)) / 1000, g.z - L.z - (L.vz * (now - MP.ls)) / 1000) > 0.6 ||
      Math.abs(Math.atan2(Math.sin(g.h - L.h), Math.cos(g.h - L.h))) > 0.12 ||
      (g.m == 'i' && L.m == 'i' && Math.hypot(g.ix - (L.ix ?? g.ix), g.iz - (L.iz ?? g.iz)) > 0.25) ||
      (vx == 0 && vz == 0) != (L.vx == 0 && L.vz == 0));
  const gap = now - (MP.ls || 0),
    rid = g.m == 'r';
  const fight =
    g.m == 'w' &&
    o.pv &&
    [...MP.peers.values()].some(
      p => p.obj && p.presence && p.presence.pv && Math.hypot(p.obj.x - S.x, p.obj.z - S.z) < 15,
    );
  if (
    big ||
    (!rid && moved && gap > (fight ? 90 : 180)) ||
    (!rid && !still && gap > 500) ||
    gap > 5000 ||
    (o.cp && gap > 200) ||
    ((o.bgd || o.dgd || o.bkg) && gap > 150) ||
    !!o.cp != !!MP.hadCp ||
    (o.wn | 0) != (MP.lwn | 0) ||
    !!o.af != !!MP.laf ||
    !!o.bz != !!MP.lbz
  ) {
    MP.hadCp = !!o.cp;
    MP.lwn = o.wn | 0;
    MP.laf = !!o.af;
    MP.lbz = !!o.bz;
    MP.lg = g;
    MP.lf = o.who.f;
    MP.lpv = o.pv;
    MP.ldr = o.dr;
    MP.lhp = o.hp;
    MP.lw = o.w;
    MP.ln = o.n;
    MP.lm = MP.msg && MP.msg.t;
    MP.lastSent = 'x';
    MP.ls = now;
    MP.lty = o.ty;
    try {
      MP.room.presence(o);
    } catch (e) {}
  }
}
function mpFrame(dt) {
  if (!MP.room) return;
  let n = 0;
  const now = Date.now();
  for (const [id, p] of MP.peers) {
    if (now - p.seen > 12000) {
      drop(id);
      continue;
    }
    const g = p.presence && p.presence.g;
    if (!g || typeof g.x != 'number' || !isFinite(g.x + g.z + g.y + g.h)) continue;
    n++;
    if (!p.obj) {
      const who = p.presence.who,
        col = typeof who?.c == 'string' && /^#[0-9a-f]{6}$/i.test(who.c) ? who.c : '#2b6cb0',
        gr = new T.Group(),
        body = person(col, '#2b2320');
      gr.add(body);
      const nm = nameOf(p),
        lb = nameTag(nm, who?.r);
      lb.position.y = 2.45;
      gr.add(lb);
      world.add(gr);
      p.obj = {
        g: gr,
        lb,
        nm,
        rl: who?.r | 0,
        car: null,
        ck: '',
        x: g.x,
        y: g.y,
        z: g.z,
        h: g.h,
        bub: null,
        bt: 0,
        mt: (p.presence.msg && p.presence.msg.t) || -1,
      };
    }
    const o = p.obj,
      nm = nameOf(p);
    {
      const w = p.presence.who,
        fk = (w && typeof w.f == 'string' ? w.f : '') + '|' + (w && w.c);
      if (o.fk !== fk) {
        const old = o.g.children[0],
          nb = fitBody(fitParse(w && w.f, typeof w?.c == 'string' && /^#[0-9a-f]{6}$/i.test(w.c) ? w.c : '#2b6cb0'));
        nb.visible = old.visible;
        nb.position.copy(old.position);
        nb.rotation.copy(old.rotation);
        old.parent = null;
        nb.parent = o.g;
        o.g.children[0] = nb;
        o.fk = fk;
        if (o.car)
          riderFit(o.car, fitParse(w && w.f, typeof w?.c == 'string' && /^#[0-9a-f]{6}$/i.test(w.c) ? w.c : '#2b6cb0'));
      }
    }
    const rl = p.presence.who?.r | 0;
    if (nm != o.nm || rl != o.rl) {
      o.g.remove(o.lb);
      o.rl = rl;
      o.lb = nameTag(nm, rl);
      o.lb.position.y = o.car ? 3.2 : 2.45;
      o.g.add(o.lb);
      o.nm = nm;
    }
    const ahead = Math.min(1.5, (now - p.seen) / 1000),
      cv = v => Math.max(-70, Math.min(70, +v || 0)),
      tx = g.x + cv(g.vx) * ahead,
      tz = g.z + cv(g.vz) * ahead,
      k = Math.min(1, dt * 8),
      far = Math.hypot(tx - o.x, tz - o.z) > 40;
    o.x = far ? tx : lerp(o.x, tx, k);
    o.z = far ? tz : lerp(o.z, tz, k);
    o.y = far ? g.y : lerp(o.y, g.y, k);
    let dh = g.h - o.h;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    o.h += dh * k;
    const ck = g.m == 'd' && KINDS[g.k] ? g.k + (/^#[0-9a-f]{6}$/i.test(g.c) ? g.c : '#888888') : '';
    if (ck != o.ck) {
      if (o.car) world.remove(o.car);
      o.car = ck ? carMesh(g.k, ck.slice(-7)) : null;
      if (o.car) {
        const w = p.presence.who;
        riderFit(o.car, fitParse(w && w.f, typeof w?.c == 'string' && /^#[0-9a-f]{6}$/i.test(w.c) ? w.c : '#2b6cb0'));
      }
      if (o.car) world.add(o.car);
      o.ck = ck;
      o.g.children[0].visible = !ck;
      o.lb.position.y = ck ? 3.2 : 2.45;
    }
    rideDraw(p, o, g, nm);
    const inside = g.m == 'i';
    o.g.visible = !inside;
    if (o.car) {
      o.car.visible = !inside;
      o.car.position.set(o.x, o.y + 0.06, o.z);
      o.car.rotation.set(0, o.h, 0);
    }
    o.g.position.set(o.x, o.y + (o.car ? 0 : 0.04), o.z);
    if (!o.car) o.g.children[0].rotation.y = o.h + PI;
    rideDraw2(p, o, g, nm);
    try {
      roomPeer(p, o, g, nm, dt);
    } catch (e) {}
    pvpRecv(p, o, nm);
    const m = p.presence.msg;
    if (m && typeof m.s == 'string' && typeof m.t == 'number' && m.t != o.mt) {
      o.mt = m.t;
      const txt = clean(m.s);
      if (txt && !MP.mute.has(muteKey(p))) {
        if (o.bub) o.g.remove(o.bub);
        o.bub = label(txt.length > 34 ? txt.slice(0, 33) + '…' : txt, '#14201a');
        o.bub.position.y = (o.car ? 3.2 : 2.45) + (o.rl > 0 ? 1.1 : 0.75);
        o.g.add(o.bub);
        o.bt = Math.min(12, 5 + txt.length / 12);
        if (S.mode != 'title') logLine(nm, txt);
      }
    }
    if (o.bub && (o.bt -= dt) < 0) {
      o.g.remove(o.bub);
      o.bub = null;
    }
  }
  const e = $('ppl');
  e.style.display = 'block';
  e.textContent = n + 1 + ' in town';
}
