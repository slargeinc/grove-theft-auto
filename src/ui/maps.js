// Minimap and the big map

// ---- maps
let base,
  MS = 0.5;
function drawMap() {
  base = document.createElement('canvas');
  base.width = (g.nx - 1) * g.dx * MS;
  base.height = (g.nz - 1) * g.dx * MS;
  const x = base.getContext('2d');
  x.scale(MS, MS);
  x.translate(-g.x0, -g.z0);
  x.fillStyle = '#b9cf9a';
  x.fillRect(g.x0, g.z0, 9e3, 9e3);
  const path = p => {
    x.beginPath();
    for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
  };
  for (let z = g.z0; z < g.z0 + (g.nz - 1) * g.dx; z += 24)
    for (let X = g.x0; X < g.x0 + (g.nx - 1) * g.dx; X += 24) {
      const h = tri(X, z);
      if (h > 24) {
        x.fillStyle = `rgba(96,122,62,${Math.min(0.6, (h - 24) / 110)})`;
        x.fillRect(X, z, 24, 24);
      }
    }
  x.fillStyle = '#86b4cc';
  for (const p of D.water) {
    path(p);
    x.fill();
  }
  x.strokeStyle = '#86b4cc';
  x.lineWidth = 8;
  for (const p of D.creeks) {
    path(p);
    x.stroke();
  }
  for (const a of D.areas) {
    x.fillStyle =
      {
        cemetery: '#a3c47f',
        pitch: '#7fb565',
        track: '#b07a68',
        park: '#a6cc85',
        parking: '#cfcbc0',
        service: '#cfcbc0',
        brown: '#c9bfa8',
      }[a.k] || '#b9cf9a';
    path(a.p);
    x.fill();
  }
  x.strokeStyle = '#777';
  x.lineWidth = 3;
  for (const p of D.rails) {
    path(p);
    x.stroke();
  }
  x.lineCap = x.lineJoin = 'round';
  for (const pass of [0, 1])
    for (const r of D.roads) {
      const m = r.t.startsWith('motorway'),
        s = r.t == 'secondary' || r.t == 'primary';
      x.strokeStyle = m ? '#e58a7b' : s ? '#ffe27a' : '#fff';
      if (!!(m || s) != !!pass) continue;
      x.lineWidth = m ? 13 : s ? 13 : r.t == 'service' || r.t == 'pedestrian' ? 4 : 9;
      path(r.p);
      x.stroke();
    }
  x.fillStyle = '#c2b5a3';
  for (const h of D.houses) x.fillRect(h[0] - 4, h[1] - 4, 8, 8);
  x.fillStyle = '#8d6e5a';
  for (const b of D.b) {
    path(b.p);
    x.fill();
  }
}
const mx = $('mini').getContext('2d');
function mini() {
  const s = 1.15;
  mx.setTransform(1, 0, 0, 1, 0, 0);
  mx.fillStyle = '#b9cf9a';
  mx.fillRect(0, 0, 236, 236);
  mx.save();
  mx.translate(118, 118);
  const yaw = S.mode == 'drive' ? S.car.h + PI : S.mode == 'ride' ? (S.rh || 0) + PI : S.mode == 'in' ? 0 : S.yaw;
  mx.rotate(yaw);
  mx.scale((s / MS) * 0.55, (s / MS) * 0.55);
  mx.translate(-(S.x - g.x0) * MS, -(S.z - g.z0) * MS);
  mx.drawImage(base, 0, 0);
  const dot = (X, Z, c, r) => {
    mx.fillStyle = c;
    mx.beginPath();
    mx.arc((X - g.x0) * MS, (Z - g.z0) * MS, r, 0, 7);
    mx.fill();
  };
  for (const c of cars) dot(c.x, c.z, c.mine ? '#c8202c' : '#444', c.mine ? 6 : 3.5);
  if (BG.on) dot(BG.x, BG.z, '#8a5a2b', 9);
  try {
    bfSpotDots(dot);
  } catch (e) {}
  for (const c of cops) dot(c.x, c.z, ((performance.now() / 200) | 0) % 2 ? '#2a5bff' : '#ff2a2a', 6);
  if (GH) for (const h of GH) if (!h.clearedAt) dot(h.px, h.pz, '#7a1fa2', 7);
  if (REAL.m >= 2) for (const st of STASHES) dot(st.x, st.z, '#1f8a3a', 6);
  {
    const on = ((performance.now() / 350) | 0) % 2;
    for (const [qx, qz, , mc] of realMarks()) {
      const dx = qx - S.x,
        dz = qz - S.z,
        l = Math.hypot(dx, dz) || 1,
        k = Math.min(1, 165 / l);
      dot(S.x + dx * k, S.z + dz * k, '#14201a', 12);
      dot(S.x + dx * k, S.z + dz * k, on ? mc : '#fff', 9);
    }
  }
  if (TRK) dot(TRK.x, TRK.z, '#ffc61a', 9);
  if (train[2] && train[2].visible) dot(train[2].position.x, train[2].position.z, '#f08a00', 7);
  for (const p of MP.peers.values())
    if (p.obj && p.presence.g.m != 'i') {
      if (p.presence.dr) dot(p.obj.x, p.obj.z, ((performance.now() / 300) | 0) % 2 ? '#ff3b1f' : '#ffb000', 15);
      dot(p.obj.x, p.obj.z, '#1d5fd0', 8);
    }
  for (const e of ents) dot(e.x, e.z, '#00693e', 6);
  if (WP) {
    let dx = WP.x - S.x,
      dz = WP.z - S.z,
      l = Math.hypot(dx, dz),
      k = Math.min(1, 165 / l);
    dot(S.x + dx * k, S.z + dz * k, '#14201a', 12);
    dot(S.x + dx * k, S.z + dz * k, '#ffd84a', 9);
  }
  if (S.job) {
    let dx = S.job.x - S.x,
      dz = S.job.z - S.z,
      l = Math.hypot(dx, dz),
      k = Math.min(1, 165 / l);
    dot(S.x + dx * k, S.z + dz * k, '#ffb000', 9);
  }
  if (S.pin) {
    let dx = S.pin.x - S.x,
      dz = S.pin.z - S.z,
      l = Math.hypot(dx, dz) || 1,
      k = Math.min(1, 165 / l);
    dot(S.x + dx * k, S.z + dz * k, '#fff', 13);
    dot(S.x + dx * k, S.z + dz * k, '#14201a', 11);
    dot(S.x + dx * k, S.z + dz * k, '#ffd84a', 8);
  }
  mx.restore();
  mx.fillStyle = '#14201a';
  mx.beginPath();
  mx.moveTo(118, 104);
  mx.lineTo(128, 130);
  mx.lineTo(118, 124);
  mx.lineTo(108, 130);
  mx.fill();
}
// the big map: VWF is the whole map (now reaching west to Yes Automotive in Ironton); VW is the part on screen, which shrinks as you zoom in
const VWF = { x: -1700, z: -1250, w: 3400, h: 2550 },
  VW = { ...VWF };
let spots = [];
function mapOpen() {
  if (S.mode == 'title') return;
  const c = $('mapc'),
    x = c.getContext('2d');
  x.drawImage(base, (VW.x - g.x0) * MS, (VW.z - g.z0) * MS, VW.w * MS, VW.h * MS, 0, 0, 1200, 900);
  const k = 1200 / VW.w;
  x.textAlign = 'center';
  for (const s of spots) {
    const X = (s.x - VW.x) * k,
      Y = (s.z - VW.z) * k;
    x.fillStyle = '#00693e';
    x.beginPath();
    x.arc(X, Y, 9, 0, 7);
    x.fill();
    x.strokeStyle = '#fff';
    x.lineWidth = 3;
    x.stroke();
  }
  x.font = `700 ${Math.round(17 * (1 + (MZ.z - 1) * 0.12))}px Overpass,Arial,sans-serif`;
  x.lineJoin = 'round';
  for (const s of spots) {
    const X = (s.x - VW.x) * k,
      Y = (s.z - VW.z) * k;
    if (X < -40 || X > 1240 || Y < 0 || Y > 920) continue;
    x.lineWidth = 4;
    x.strokeStyle = '#fffc';
    x.strokeText(s.n, X, Y - 15);
    x.fillStyle = '#14201a';
    x.fillText(s.n, X, Y - 15);
  }
  x.lineWidth = 4;
  x.strokeStyle = '#fff';
  if (S.job) {
    x.fillStyle = '#ffb000';
    x.beginPath();
    x.arc((S.job.x - VW.x) * k, (S.job.z - VW.z) * k, 15, 0, 7);
    x.fill();
    x.stroke();
  }
  const fr = $('friends');
  fr.replaceChildren();
  for (const p of MP.peers.values()) {
    if (!p.obj) continue;
    if (p.presence.dr) {
      x.fillStyle = '#ff3b1f';
      x.beginPath();
      x.arc((p.obj.x - VW.x) * k, (p.obj.z - VW.z) * k, 24, 0, 7);
      x.fill();
    }
    x.fillStyle = '#1d5fd0';
    x.beginPath();
    x.arc((p.obj.x - VW.x) * k, (p.obj.z - VW.z) * k, 13, 0, 7);
    x.fill();
    x.stroke();
    const b = document.createElement('span');
    b.style.cssText =
      'display:inline-block;margin:6px 6px 0 0;padding:6px 10px;border-radius:8px;background:#dfe9fb;color:#14306b;font-weight:700;font-size:14px';
    b.textContent = '● ' + nameOf(p) + (p.presence.dr ? ' (carrying drugs)' : '');
    fr.append(b);
  }
  try {
    realMap(x, k);
  } catch (e) {}
  if (S.pin) {
    const X = (S.pin.x - VW.x) * k,
      Y = (S.pin.z - VW.z) * k;
    x.fillStyle = '#14201a';
    x.beginPath();
    x.arc(X, Y, 17, 0, 7);
    x.fill();
    x.fillStyle = '#ffd84a';
    x.beginPath();
    x.arc(X, Y, 13, 0, 7);
    x.fill();
    x.fillStyle = '#14201a';
    x.fillRect(X - 1.5, Y - 26, 3, 14);
  }
  youBlip(x, k);
  pinMapUI();
  dlg('map', true);
}
// ---- zooming the big map: + / − buttons, mouse wheel, pinch; drag to move around once zoomed in
const MZ = { z: 1, pts: new Map(), moved: 0, drag: 0, pin: null };
let mzQ = 0;
function mzClamp() {
  VW.x = clamp(VW.x, VWF.x, VWF.x + VWF.w - VW.w);
  VW.z = clamp(VW.z, VWF.z, VWF.z + VWF.h - VW.h);
}
function mzSet(z, fx = 0.5, fy = 0.5) {
  z = clamp(z, 1, 5);
  const wx = VW.x + VW.w * fx,
    wz = VW.z + VW.h * fy;
  MZ.z = z;
  VW.w = VWF.w / z;
  VW.h = VWF.h / z;
  VW.x = wx - VW.w * fx;
  VW.z = wz - VW.h * fy;
  mzClamp();
  mzUI();
  mzDraw();
}
function mzDraw() {
  if (mzQ) return;
  mzQ = requestAnimationFrame(() => {
    mzQ = 0;
    try {
      if ($('map').style.display != 'none') mapOpen();
    } catch (e) {}
  });
}
function mzUI() {
  const l = $('mzl');
  if (l) l.textContent = MZ.z < 1.05 ? '1×' : MZ.z.toFixed(1) + '×';
  const m = $('mzm');
  if (m) m.disabled = MZ.z <= 1.001;
  const p = $('mzp');
  if (p) p.disabled = MZ.z >= 4.999;
}
function mzInit() {
  const c = $('mapc');
  if (!c || c.mzOn) return;
  c.mzOn = 1;
  const w = document.createElement('div');
  w.style.cssText = 'position:relative';
  c.parentNode.insertBefore(w, c);
  w.appendChild(c);
  c.style.touchAction = 'none';
  const bar = document.createElement('div');
  bar.style.cssText =
    'position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px;align-items:center';
  const B = (id, t, lbl, fn) => {
    const b = document.createElement('button');
    b.id = id;
    b.textContent = t;
    b.setAttribute('aria-label', lbl);
    b.style.cssText =
      'width:44px;height:44px;border-radius:10px;border:0;background:#fffe;color:#14201a;font:900 24px/1 Overpass,Arial,sans-serif;box-shadow:0 1px 4px #0004;cursor:pointer;padding:0';
    b.onclick = e => {
      e.stopPropagation();
      fn();
    };
    bar.appendChild(b);
    return b;
  };
  B('mzp', '+', 'Zoom in', () => mzSet(MZ.z * 1.5));
  const l = document.createElement('div');
  l.id = 'mzl';
  l.style.cssText =
    'font:800 13px Overpass,Arial,sans-serif;color:#14201a;background:#fffc;border-radius:6px;padding:2px 6px';
  bar.appendChild(l);
  B('mzm', '−', 'Zoom out', () => mzSet(MZ.z / 1.5));
  B('mzme', '◎', 'Center on me', () => {
    if (MZ.z < 1.5) mzSet(2.5);
    VW.x = S.x - VW.w / 2;
    VW.z = S.z - VW.h / 2;
    mzClamp();
    mzDraw();
  });
  B('mzf', '⤢', 'Show the whole map', () => {
    MZ.z = 1;
    Object.assign(VW, VWF);
    mzUI();
    mzDraw();
  });
  w.appendChild(bar);
  mzUI();
  const rel = e => {
    const r = c.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r];
  };
  c.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      const [fx, fy] = rel(e);
      mzSet(MZ.z * Math.exp(-e.deltaY * 0.0018), fx, fy);
    },
    { passive: false },
  );
  c.addEventListener('pointerdown', e => {
    MZ.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    MZ.moved = 0;
    MZ.pin = null;
    try {
      c.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  c.addEventListener('pointermove', e => {
    const p = MZ.pts.get(e.pointerId);
    if (!p) return;
    const [, , r] = rel(e);
    if (MZ.pts.size >= 2) {
      const [a, b] = [...MZ.pts.values()],
        d0 = Math.hypot(a.x - b.x, a.y - b.y);
      p.x = e.clientX;
      p.y = e.clientY;
      const d1 = Math.hypot(a.x - b.x, a.y - b.y);
      if (d0 > 10 && d1 > 10) {
        const fx = ((a.x + b.x) / 2 - r.left) / r.width,
          fy = ((a.y + b.y) / 2 - r.top) / r.height;
        mzSet((MZ.z * d1) / d0, fx, fy);
      }
      MZ.moved = 99;
      return;
    }
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    MZ.moved += Math.abs(dx) + Math.abs(dy);
    if (MZ.z > 1.001 && MZ.moved > 6) {
      VW.x -= (dx / r.width) * VW.w;
      VW.z -= (dy / r.height) * VW.h;
      mzClamp();
      mzDraw();
    }
  });
  const up = e => {
    if (!MZ.pts.has(e.pointerId)) return;
    MZ.pts.delete(e.pointerId);
    if (MZ.moved > 6) MZ.drag = 1;
  };
  c.addEventListener('pointerup', up);
  c.addEventListener('pointercancel', up);
  // a drag or pinch shouldn't also drop a pin
  c.addEventListener(
    'click',
    e => {
      if (MZ.drag) {
        MZ.drag = 0;
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true,
  );
}
try {
  mzInit();
} catch (e) {
  console.warn('mapzoom', e);
}
// the player's own blip on the big map: a red arrow pointing where you face, labelled YOU; pinned to the edge if you're off the map
function youBlip(x, k) {
  let X = (S.x - VW.x) * k,
    Y = (S.z - VW.z) * k;
  const off = X < 20 || X > 1180 || Y < 20 || Y > 880;
  X = clamp(X, 28, 1172);
  Y = clamp(Y, 28, 872);
  let a;
  if (S.mode == 'drive' && S.car) a = Math.atan2(Math.sin(S.car.h), Math.cos(S.car.h));
  else a = Math.atan2(-Math.sin(S.yaw), -Math.cos(S.yaw));
  if (S.mode == 'ride' && S.rh != null) a = Math.atan2(Math.sin(S.rh), Math.cos(S.rh));
  const dx = Math.sin(a),
    dy = Math.cos(a);
  x.save();
  x.fillStyle = 'rgba(200,32,44,.22)';
  x.beginPath();
  x.arc(X, Y, 34, 0, 7);
  x.fill();
  x.translate(X, Y);
  x.rotate(Math.atan2(dx, dy) * -1 + PI);
  x.beginPath();
  x.moveTo(0, -24);
  x.lineTo(16, 16);
  x.lineTo(0, 8);
  x.lineTo(-16, 16);
  x.closePath();
  x.fillStyle = '#c8202c';
  x.fill();
  x.lineWidth = 4;
  x.strokeStyle = '#fff';
  x.stroke();
  x.restore();
  x.font = '900 22px Overpass,Arial,sans-serif';
  x.textAlign = 'center';
  const t = off ? 'YOU (off map)' : 'YOU';
  x.lineWidth = 5;
  x.strokeStyle = '#fff';
  x.strokeText(t, X, Y - 34);
  x.fillStyle = '#c8202c';
  x.fillText(t, X, Y - 34);
}
function ftBlock() {
  return S.hLoot
    ? 'You can\u2019t fast travel with the Village Hall money. Drive it to the drop-off.'
    : S.wanted
      ? 'You can\u2019t fast travel while the sheriff is after you. Lose them first.'
      : S.drugs > 0
        ? 'You can\u2019t fast travel while carrying drugs. Stash or sell them first.'
        : '';
}
function go(s) {
  const why = ftBlock();
  if (why) {
    toast(why, 3000);
    snd(220, 0.15, 'triangle', 0.06);
    return;
  }
  dlg('map', 0);
  if (S.mode == 'ride') rideOut(true);
  if (S.mode == 'in') leave();
  if (S.mode == 'drive') {
    const o = S.car;
    o.x = s.x;
    o.z = s.z;
    const n = nearRoad(s.x, s.z);
    if (n) {
      const [a, b, c, d] = n[0],
        [, t] = segD(s.x, s.z, a, b, c, d);
      o.x = lerp(a, c, t);
      o.z = lerp(b, d, t);
      o.h = Math.atan2(c - a, d - b);
    }
    o.y = ground(o.x, o.z);
    o.v = 0;
    S.x = o.x;
    S.z = o.z;
    place(o);
  } else {
    S.x = s.x;
    S.z = s.z;
    S.y = ground(s.x, s.z);
    [S.x, S.z] = hit(S.x, S.z, 0.4, S.y);
    if (s.nx != null) S.yaw = Math.atan2(s.nx, s.nz);
    S.pitch = 0;
  }
  toast(s.n);
}
$('mini').onclick = mapOpen;
$('mapx').onclick = () => dlg('map', 0);
$('mapc').onclick = e => {
  const r = $('mapc').getBoundingClientRect(),
    x = ((e.clientX - r.left) / r.width) * VW.w + VW.x,
    z = ((e.clientY - r.top) / r.height) * VW.h + VW.z;
  let b = null,
    bd = 70;
  for (const s of spots) {
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < bd) {
      bd = d;
      b = s;
    }
  }
  pinSet(x, z, b && bd < 40 ? b.n : '');
  mapOpen();
};
