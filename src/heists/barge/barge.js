// The towboat, barges and deckhands

// ---- the barge: a towboat pushing two container barges down the Ohio. Walkable decks that carry you along, solid hulls and containers, deckhands on patrol, deck cameras.
// Two rigid parts, each with its own frame: T (the towboat and the rear barge B, local z -54..30) and A (the front barge, local z 30..90). A rides with T until it's cut loose.
// local frame: +z is downriver (the bow), +x to the right looking forward
var BG = {
  on: 0,
  x: 0,
  z: 0,
  h: 0,
  s: 0,
  path: null,
  len: 0,
  m: null,
  mA: null,
  foes: [],
  ids: [],
  v: 4.6,
  T: { x: 0, z: 0, h: 0 },
  A: { x: 0, z: 0, h: 0, det: 0, v: 0, tow: 0 },
  cams: [],
  t0: 0,
  s0: 0,
};
const BGD = 1.5; // deck height above the water
const BG_SEGS = [
  [-5.35, 5.35, -30, 30, 'T'],
  [-4.75, 4.75, -54, -30, 'T'],
  [-5.35, 5.35, 30, 90, 'A'],
];
const BG_ROWS = [-22.5, -7.5, 7.5, 22.5, 37.5, 52.5, 67.5, 82.5],
  BG_COLS = [-2.9, 0, 2.9];
const BG_OBS = (() => {
  const o = [
    { x: 0, z: 0, w: 5.35, d: 30, y0: -3, y1: 1, p: 'T' },
    { x: 0, z: 60, w: 5.35, d: 30, y0: -3, y1: 1, p: 'A' },
    { x: 0, z: -42, w: 4.75, d: 12, y0: -3, y1: 1, p: 'T' },
    { x: 0, z: -43.5, w: 3, d: 6, y0: BGD - 0.2, y1: BGD + 9, p: 'T' },
    { x: -2.2, z: -30.6, w: 0.5, d: 0.5, y0: BGD - 0.2, y1: BGD + 3, p: 'T' },
    { x: 2.2, z: -30.6, w: 0.5, d: 0.5, y0: BGD - 0.2, y1: BGD + 3, p: 'T' },
  ];
  let k = 0;
  for (const z of BG_ROWS)
    for (const x of BG_COLS)
      o.push({ x, z, w: 1.22, d: 6.1, y0: BGD - 0.2, y1: BGD + 2.6, box: 1, k: k++, p: z > 30 ? 'A' : 'T' });
  return o;
})();
const BG_COL = ['#a33b2b', '#2f5d8a', '#3b6b3a', '#c98a2b', '#6b6f74', '#8a3d6b', '#b5562c', '#2d6f73'];
const bgF = p => (p == 'A' ? BG.A : BG.T);
// the river's middle, worked out from the terrain: a line from the north end of the map down to the south
function bargePath() {
  if (BG.path) return BG.path;
  const p = [];
  for (let z = -440; z <= 1440; z += 20) {
    let best = null,
      run = 0,
      st = 0;
    for (let x = g.x0 + 30; x < g.x0 + (g.nx - 1) * g.dx - 30; x += 6) {
      if (tri(x, z) < -3) {
        if (!run) st = x;
        run++;
      } else {
        if (run && (!best || run > best[1])) best = [st, run];
        run = 0;
      }
    }
    if (run && (!best || run > best[1])) best = [st, run];
    if (best && best[1] > 20) p.push([best[0] + best[1] * 3, z]);
  }
  for (let k = 0; k < 3; k++)
    for (let i = 1; i < p.length - 1; i++) p[i][0] = (p[i - 1][0] + p[i][0] * 2 + p[i + 1][0]) / 4;
  const L = [0];
  for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  BG.path = p;
  BG.L = L;
  BG.len = L[L.length - 1];
  return p;
}
function bgUsePath(p) {
  if (!BG.pMain && BG.path) BG.pMain = [BG.path, BG.L, BG.len];
  const [mp] = BG.pMain;
  BG.path = p || mp;
  const L = [0];
  for (let i = 1; i < BG.path.length; i++)
    L.push(L[i - 1] + Math.hypot(BG.path[i][0] - BG.path[i - 1][0], BG.path[i][1] - BG.path[i - 1][1]));
  BG.L = L;
  BG.len = L[L.length - 1];
}
function bargeAt(s) {
  const p = bargePath(),
    L = BG.L;
  s = clamp(s, 0, BG.len);
  let i = 1;
  while (i < L.length - 1 && L[i] < s) i++;
  const t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1);
  return [lerp(p[i - 1][0], p[i][0], t), lerp(p[i - 1][1], p[i][1], t)];
}
function bargeHead(s) {
  const a = bargeAt(s - 45),
    b = bargeAt(s + 45);
  return Math.atan2(b[0] - a[0], b[1] - a[1]);
}
function bargeNearS(x, z) {
  bargePath();
  let b = 0,
    bd = 1e9;
  BG.path.forEach((p, i) => {
    const d = Math.hypot(p[0] - x, p[1] - z);
    if (d < bd) {
      bd = d;
      b = i;
    }
  });
  return BG.L[b];
}
const bgLocal = (x, z, F = BG.T) => {
  const dx = x - F.x,
    dz = z - F.z,
    c = Math.cos(F.h),
    s = Math.sin(F.h);
  return [dx * c - dz * s, dx * s + dz * c];
};
const bgWorld = (lx, lz, F = BG.T) => {
  const c = Math.cos(F.h),
    s = Math.sin(F.h);
  return [F.x + lx * c + lz * s, F.z - lx * s + lz * c];
};
const bgInSeg = (lx, lz, q, m = 0) => lx > q[0] - m && lx < q[1] + m && lz > q[2] - m && lz < q[3] + m;
// which part (if any) a world point is standing on
function bgPartAt(x, z, m = 0) {
  if (!BG.on) return null;
  for (const q of BG_SEGS) {
    const [lx, lz] = bgLocal(x, z, bgF(q[4]));
    if (bgInSeg(lx, lz, q, m)) return q[4];
  }
  return null;
}
function bgOnDeck(x, z) {
  return !!bgPartAt(x, z);
}
(window.WALKS = window.WALKS || []).push((x, z) => (bgOnDeck(x, z) ? BGD : -1e9));
// a fire on the shore: walk to the rail on that side, stare at it, then walk back to the rounds
function bgDisStep(f, b, F, dt) {
  const D = f.dis,
    now = performance.now();
  if (!D.q) {
    const [fl] = bgLocal(D.fx, D.fz, F),
      side = fl >= 0 ? 1 : -1,
      cur = b.lp.slice(),
      corner = b.L.find(q => Math.sign(q[0]) == side);
    if (!corner) {
      f.dis = null;
      return false;
    }
    let path = [];
    if (Math.sign(cur[0]) != side) {
      let zc = b.L[0][1];
      for (const q of b.L) if (Math.abs(q[1] - cur[1]) < Math.abs(zc - cur[1])) zc = q[1];
      path = [
        [cur[0], zc],
        [corner[0], zc],
      ];
    }
    D.q = path.slice();
    D.back = path.length ? [...path].reverse().slice(1).concat([cur]) : [];
    f.sus = 0;
    bgSusBar(f);
  }
  if (!D.ret && now > D.until) {
    D.ret = 1;
    D.q = D.back;
  }
  if (D.q.length) {
    const tg = D.q[0],
      dx = tg[0] - b.lp[0],
      dz = tg[1] - b.lp[1],
      d = Math.hypot(dx, dz);
    if (d < 0.15) D.q.shift();
    else {
      const st = Math.min(d, 1.8 * dt);
      b.lp[0] += (dx / d) * st;
      b.lp[1] += (dz / d) * st;
      f.h = Math.atan2(dx, dz) + F.h;
    }
  } else if (D.ret) {
    f.dis = null;
    return false;
  }
  const [x, z] = bgWorld(b.lp[0], b.lp[1], F);
  f.x = x;
  f.z = z;
  f.y = BGD;
  if (!D.q.length) f.h = Math.atan2(D.fx - f.x, D.fz - f.z);
  return true;
}
// a deckhand's alert bar, floating above the health bar
function bgSusBar(f) {
  const k = clamp(f.sus || 0, 0, 1);
  if (!f.m.sus) {
    const c = document.createElement('canvas');
    c.width = 80;
    c.height = 16;
    const t = new T.CanvasTexture(c),
      sp = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
    sp.scale.set(1, 0.2, 1);
    sp.position.y = 2.3;
    sp.visible = false;
    f.m.o.add(sp);
    f.m.sus = sp;
    f.m.susC = c;
    f.m.susT = t;
    f.m.susK = -1;
  }
  const q = k > 0.004 ? Math.max(1, Math.round(k * 40)) : 0;
  f.m.sus.visible = q > 0 && f.st != 'ko';
  if (q === f.m.susK) return;
  f.m.susK = q;
  const c = f.m.susC.getContext('2d');
  c.clearRect(0, 0, 80, 16);
  if (k > 0) {
    c.fillStyle = '#000b';
    c.fillRect(14, 3, 66, 10);
    c.fillStyle = k > 0.66 ? '#e2412f' : k > 0.33 ? '#f2b632' : '#f5e663';
    c.fillRect(15, 4, 64 * k, 8);
    c.fillStyle = k > 0.66 ? '#ff5040' : '#ffd84a';
    c.font = 'bold 15px sans-serif';
    c.fillText(k > 0.66 ? '!' : '?', 2, 14);
  }
  f.m.susT.needsUpdate = true;
}
function toastOnce(f) {
  const n = performance.now();
  if (n - (BG.susToast || 0) > 12000) {
    BG.susToast = n;
    toast('A deckhand noticed something. Get out of sight before the bar fills.', 2600);
  }
}
// pushes a circle out of the hulls and containers (called from hit())
function bargeHit(px, pz, r, y) {
  if (!BG.on) return null;
  if (Math.hypot(px - BG.T.x, pz - BG.T.z) > 160 && Math.hypot(px - BG.A.x, pz - BG.A.z) > 160) return null;
  let h = false;
  for (const p of ['T', 'A']) {
    if (
      p == 'A' &&
      typeof BF != 'undefined' &&
      BF.towing &&
      S.car === BF.towing &&
      Math.hypot(px - S.car.x, pz - S.car.z) < 8
    )
      continue;
    const F = bgF(p);
    let [lx, lz] = bgLocal(px, pz, F),
      hp = false;
    for (const o of BG_OBS) {
      if (o.p != p || o.y1 < y + 0.3 || o.y0 > y + 1.7) continue;
      const ex = o.w + r - Math.abs(lx - o.x),
        ez = o.d + r - Math.abs(lz - o.z);
      if (ex > 0 && ez > 0) {
        hp = true;
        if (ex < ez) lx += Math.sign(lx - o.x || 1) * ex;
        else lz += Math.sign(lz - o.z || 1) * ez;
      }
    }
    if (hp) {
      h = true;
      [px, pz] = bgWorld(lx, lz, F);
    }
  }
  return h ? [px, pz] : null;
}
// is the line between two points blocked by a container?
function bgSight(ax, az, bx, bz) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.8);
  for (let i = 1; i < n; i++) {
    const t = i / n,
      X = lerp(ax, bx, t),
      Z = lerp(az, bz, t);
    for (const p of ['T', 'A']) {
      const [x, z] = bgLocal(X, Z, bgF(p));
      for (const o of BG_OBS) if (o.box && o.p == p && Math.abs(x - o.x) < o.w && Math.abs(z - o.z) < o.d) return false;
    }
  }
  return true;
}
function bgTex(id, col) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = col;
  x.fillRect(0, 0, 256, 64);
  x.fillStyle = '#f2efe6';
  x.font = '700 34px Overpass,Arial,sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(id, 128, 34);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function bargeMesh() {
  const oT = new T.Group(),
    oA = new T.Group(),
    qT = new G(),
    qA = new G(),
    Wn = new G(),
    f = tf(0, 0, 0, 0),
    Bq = (q, x, y, z, w, h, d, c) => q.box(f, x, y, z, w, h, d, c),
    B = (x, y, z, w, h, d, c) => qT.box(f, x, y, z, w, h, d, c);
  for (const zc of [0, 60]) {
    const q = zc ? qA : qT;
    Bq(q, 0, -1.3, zc, 10.7, 1.3 + BGD - 0.08, 59.6, '#4a3326');
    Bq(q, 0, BGD - 0.12, zc, 10.7, 0.12, 59.6, '#6b5d4e');
    for (const s of [-1, 1]) Bq(q, s * 5.25, BGD, zc, 0.2, 0.32, 59.6, '#3d2b20');
    Bq(q, 0, BGD, zc + 29.7, 10.7, 0.32, 0.2, '#3d2b20');
    for (const s of [-1, 1])
      for (let z = zc - 27; z <= zc + 27; z += 9) Bq(q, s * 5.2, BGD + 0.32, z, 0.3, 0.25, 0.3, '#d8d2c4');
    // the couplings between the barges: steel bitts and wire
    if (zc)
      for (const s of [-1, 1]) {
        Bq(q, s * 4.6, BGD, 30.6, 0.35, 0.6, 0.35, '#2a2c2f');
        Bq(q, s * 4.6, BGD + 0.45, 30.2, 0.08, 0.08, 0.8, '#9aa0a6');
      }
  }
  BG.ids = [];
  BG.cm = [];
  let k = 0;
  for (const z of BG_ROWS)
    for (const x of BG_COLS) {
      const c = BG_COL[(k * 5 + 3) % BG_COL.length],
        id = ['CGRU', 'OVMU', 'TRLU', 'HDMU'][k % 4] + ' ' + (4100 + ((k * 37) % 89)) + '-' + (k % 9),
        o = z > 30 ? oA : oT,
        q = new G(),
        cg = new T.Group();
      BG.ids.push({ id, x, z, c, k });
      Bq(q, 0, 0, 0, 2.44, 2.6, 12.2, c);
      for (let r = -5.6; r <= 5.6; r += 0.8) for (const s of [-1, 1]) Bq(q, s * 1.23, 0.1, r, 0.04, 2.4, 0.18, c);
      Bq(q, 0, 2.6, 0, 2.36, 0.04, 12.1, '#5a5f63');
      for (const e of [-1, 1]) {
        Bq(q, 0, 0.05, e * 6.1, 2.44, 2.5, 0.06, '#3a3f44');
        Bq(q, -0.55, 0.2, e * 6.13, 0.05, 2.2, 0.05, '#9aa0a6');
        Bq(q, 0.55, 0.2, e * 6.13, 0.05, 2.2, 0.05, '#9aa0a6');
        Bq(q, 0, 1.1, e * 6.15, 0.3, 0.2, 0.06, '#c9a227');
      }
      cg.add(q.mesh(mat));
      const tx = bgTex(id, c);
      for (const s of [-1, 1]) {
        const m = new T.Mesh(new T.PlaneGeometry(4.2, 1.05), new T.MeshLambertMaterial({ map: tx }));
        m.position.set(s * 1.285, 1.75, 0);
        m.rotation.y = (s * PI) / 2;
        cg.add(m);
      }
      cg.position.set(x, BGD, z);
      o.add(cg);
      BG.cm.push(cg);
      k++;
    }
  B(0, -1.2, -42, 9.5, 1.2 + BGD - 0.08, 24, '#e9e6df');
  B(0, BGD - 0.12, -42, 9.5, 0.12, 24, '#7d8086');
  for (const s of [-1, 1]) B(s * 4.76, BGD - 0.6, -42, 0.06, 0.35, 24, '#a8231d');
  B(0, BGD - 0.6, -54.02, 9.5, 0.35, 0.06, '#a8231d');
  B(0, BGD, -43.5, 6, 2.7, 12, '#f1efe9');
  B(0, BGD + 2.7, -44.5, 5.2, 2.5, 8, '#f1efe9');
  B(0, BGD + 5.2, -42.5, 4.6, 2.6, 4.4, '#f1efe9');
  B(0, BGD + 7.8, -42.5, 5.2, 0.15, 5, '#3a3f44');
  for (const z of [-48, -45, -42, -39])
    for (const s of [-1, 1]) Wn.box(f, s * 3.02, BGD + 1.2, z, 0.05, 0.9, 1.4, '#2a3a45');
  for (const z of [-47, -44.5, -42])
    for (const s of [-1, 1]) Wn.box(f, s * 2.62, BGD + 3.8, z, 0.05, 0.8, 1.4, '#2a3a45');
  Wn.box(f, 0, BGD + 6.2, -40.28, 4, 1.2, 0.05, '#2a3a45');
  for (const s of [-1, 1]) Wn.box(f, s * 2.32, BGD + 6.2, -42.5, 0.05, 1.2, 3.6, '#2a3a45');
  for (const s of [-1, 1]) {
    B(s * 1.4, BGD + 5.2, -48, 0.7, 3.6, 0.7, '#1d1f22');
    B(s * 1.4, BGD + 8.8, -48, 0.76, 0.3, 0.76, '#a8231d');
  }
  for (const s of [-1, 1]) B(s * 2.2, BGD - 1.2, -30.6, 1, 4.2, 1, '#2a2c2f');
  for (const s of [-1, 1]) B(s * 4.5, BGD, -36, 0.12, 0.9, 10, '#c9ced3');
  // the pilothouse door (the wheel is inside, up top) and the deck cameras on poles
  B(0, BGD + 5.2, -40.25, 1, 2, 0.08, '#5a3f2a');
  Bq(qA, 0, BGD, 89.4, 0.14, 3.6, 0.14, '#5a5f63');
  sign(oT, ['ELLA MAE'], 0, 0.35, -54.1, PI, 3.2, 0.6, { bg: '#e9e6df', fg: '#1d2a3a' });
  oT.add(qT.mesh(mat), Wn.mesh(winMat, 0));
  oA.add(qA.mesh(mat));
  const LM = c => new T.MeshBasicMaterial({ color: c }),
    lt = (o, x, y, z, c, s) => {
      const m = new T.Mesh(new T.BoxGeometry(s, s, s), LM(c));
      m.position.set(x, y, z);
      o.add(m);
      return m;
    };
  lt(oT, -2.7, BGD + 6.9, -40.4, 0xff2a2a, 0.25);
  lt(oT, 2.7, BGD + 6.9, -40.4, 0x2aff5a, 0.25);
  lt(oT, 0, BGD + 9.6, -43, 0xffffff, 0.22);
  lt(oA, 0, BGD + 0.8, 89.9, 0xfff2c0, 0.3);
  B(0, BGD + 7.95, -43, 0.12, 1.6, 0.12, '#c9ced3');
  // cameras: one on the house looking forward over the decks, one on the front barge's bow looking back
  BG.cams = [];
  for (const [p, o, x, y, z, yaw] of [
    ['T', oT, 0, BGD + 5.6, -40.1, 0],
    ['A', oA, 0, BGD + 3.7, 89.2, PI],
  ]) {
    const c = new T.Group(),
      q = new G();
    q.box(f, 0, -0.14, 0, 0.28, 0.28, 0.5, '#2a2c2f');
    c.add(q.mesh(mat));
    const led = lt(c, 0, 0.03, 0.27, 0xff2020, 0.07);
    c.position.set(x, y, z);
    c.rotation.y = yaw;
    o.add(c);
    BG.cams.push({ p, x, y, z, yaw, led });
  }
  return [oT, oA];
}
function bargeStart(s0, o = {}) {
  bargeEnd(true);
  bargePath();
  if (BG.path.length < 10) return false;
  bgUsePath(o.path || null);
  BG.hold = o.hold || null;
  BG.freeze = null;
  BG.free = 0;
  BG.helm = '';
  BG.s = clamp(s0 || 0, 0, BG.len - 200);
  BG.s0 = BG.s;
  BG.t0 = o.t0 || 0;
  BG.v = 4.6;
  const [x, z] = bargeAt(BG.s);
  Object.assign(BG.T, { x, z, h: bargeHead(BG.s) });
  Object.assign(BG.A, { x, z, h: BG.T.h, det: 0, v: 0, tow: 0 });
  BG.x = x;
  BG.z = z;
  BG.h = BG.T.h;
  [BG.m, BG.mA] = bargeMesh();
  world.add(BG.m);
  world.add(BG.mA);
  BG.on = 1;
  bargePose();
  bargeCrew(o.crew || 0);
  return true;
}
function bargeEnd(quiet) {
  if (BG.m) world.remove(BG.m);
  if (BG.mA) world.remove(BG.mA);
  BG.m = BG.mA = null;
  for (const f of BG.foes) if (FOES.includes(f)) foeRemove(f);
  BG.foes = [];
  if (BG.on && !quiet && S.mode == 'walk' && bgOnDeck(S.x, S.z)) {
    const p = shoreNear(S.x, S.z);
    if (p) {
      S.x = p[0];
      S.z = p[1];
      S.y = ground(p[0], p[1]);
    }
    toast('The barge tied up downriver. You slipped off and swam to shore.', 3500);
  }
  BG.on = 0;
}
function bargePose() {
  if (!BG.m) return;
  const t = performance.now() * 0.001,
    b = Math.sin(t * 0.6) * 0.03;
  BG.m.position.set(BG.T.x, b, BG.T.z);
  BG.m.rotation.set(0, BG.T.h, 0);
  BG.mA.position.set(BG.A.x, b, BG.A.z);
  BG.mA.rotation.set(0, BG.A.h, 0);
}
// the deckhands: they walk loops around the walkways and the towboat
const BG_LOOPS = [
  [
    [-4.75, -15],
    [-4.75, 15],
    [4.75, 15],
    [4.75, -15],
  ],
  [
    [4.75, -15],
    [4.75, 29],
    [-4.75, 29],
    [-4.75, -15],
  ],
  [
    [-4.75, -29.3],
    [-4.75, 0],
    [4.75, 0],
    [4.75, -29.3],
  ],
  [
    [4.75, 45],
    [4.75, 75],
    [-4.75, 75],
    [-4.75, 45],
  ],
  [
    [3.9, -34],
    [3.9, -51.5],
    [-3.9, -51.5],
    [-3.9, -34],
  ],
  [
    [-4.75, 31],
    [-4.75, 89.3],
    [4.75, 89.3],
    [4.75, 60],
    [-4.75, 60],
  ],
];
const BG_GRP = {
  gang: { n: 'Barge crew', shirt: '#d9661f', hat: '#24313c' },
  say: 'Deckhand: “Hey! You can’t be on this barge!”',
};
function bargeCrew(extra) {
  BG_GRP.yelled = 0;
  BG.alert = 0;
  BG.foes = [];
  const n = extra === true ? 5 : extra || 4;
  (n >= 6 ? BG_LOOPS : BG_LOOPS.slice(1, 1 + n)).forEach((L, i) => {
    const p = L.every(q => q[1] > 30) ? 'A' : 'T',
      [x, z] = bgWorld(L[0][0], L[0][1], bgF(p)),
      f = addFoe(x, z, { x, z }, BG_GRP, false);
    f.hp = f.max = 90;
    f.spd = 4.4;
    f.noCar = 1;
    f.loot = 0;
    f.y = BGD;
    (i % 2 ? giveBat : givePipe)(f);
    foeBar(f);
    f.bg = { L, i: 1, lp: [L[0][0], L[0][1]], wait: 0, p };
    f.st = 'patrol';
    BG.foes.push(f);
  });
}
function bgCrewTick(dt) {
  const onFoot = S.mode == 'walk';
  for (const f of BG.foes) {
    if (!FOES.includes(f)) continue;
    const b = f.bg,
      F = bgF(b.p);
    if (f.st == 'idle' && !BG.alert) {
      b.wait += dt;
      if (b.wait > 1.5) {
        f.st = 'patrol';
        b.wait = 0;
      }
    }
    if (bfSlaveFoe(f, b, F, dt)) {
      const l = bgLocal(f.x, f.z, F);
      b.lp[0] = l[0];
      b.lp[1] = l[1];
      f.post = { x: f.x, z: f.z };
      continue;
    }
    if (bfLoudCrew(f, b, F, dt)) {
    } else if (f.st == 'patrol' && f.dis && bgDisStep(f, b, F, dt)) {
    } else if (f.st == 'patrol') {
      const looking = (f.sus || 0) > 0.45;
      const tg = b.L[b.i],
        dx = tg[0] - b.lp[0],
        dz = tg[1] - b.lp[1],
        d = Math.hypot(dx, dz);
      if (!looking) {
        if (d < 0.15) b.i = (b.i + 1) % b.L.length;
        else {
          const st = Math.min(d, 1.5 * dt);
          b.lp[0] += (dx / d) * st;
          b.lp[1] += (dz / d) * st;
        }
      }
      const [x, z] = bgWorld(b.lp[0], b.lp[1], F);
      f.x = x;
      f.z = z;
      f.y = BGD;
      // a deckhand who's half-noticed something stops and stares at it
      if (looking && f.sx != null) {
        const want = Math.atan2(f.sx - f.x, f.sz - f.z);
        let dh = want - f.h;
        dh = Math.atan2(Math.sin(dh), Math.cos(dh));
        f.h += clamp(dh, -3 * dt, 3 * dt);
      } else f.h = Math.atan2(dx, dz) + F.h;
      // the alert bar: being seen fills it (faster up close), hiding drains it; full means you're spotted
      let seen = false,
        pd = 99;
      if (onFoot && Math.abs(S.y - BGD) < 2.5 && !bfInside()) {
        const px = S.x - f.x,
          pz = S.z - f.z;
        pd = Math.hypot(px, pz);
        if (pd < 11) {
          const fa = Math.cos(Math.atan2(px, pz) - f.h);
          seen = ((pd < 3 && fa > -0.5) || fa > 0.35) && bgSight(f.x, f.z, S.x, S.z);
        }
      }
      if (seen) {
        const rate = pd < 1.8 ? 1.6 : 0.15 + 0.55 * clamp(1 - (pd - 3) / 8, 0, 1) + (pd < 3 ? 0.3 : 0);
        if (!f.sus) {
          f.sus = 0;
          toastOnce(f);
        }
        f.sus += rate * dt;
        f.sx = S.x;
        f.sz = S.z;
        f.susT = 0;
      } else if (f.sus) {
        f.susT = (f.susT || 0) + dt;
        if (f.susT > 1) f.sus = Math.max(0, f.sus - 0.3 * dt);
      }
      bgSusBar(f);
      if (f.sus >= 1) {
        f.sus = 0;
        bgSusBar(f);
        bargeAlarm(f);
      }
    } else if (f.sus) {
      f.sus = 0;
      bgSusBar(f);
    }
    const [px, pz] = bgWorld(b.lp[0], b.lp[1], F);
    f.post = { x: px, z: pz };
  }
}
function bargeAlarm(f, why) {
  if (bfAlarm(why || 'A deckhand spotted you.')) return;
  if (BG.alert) return;
  BG.alert = 1;
  for (const o of BG.foes)
    if (FOES.includes(o) && o.st != 'ko') {
      o.st = 'chase';
    }
  BG_GRP.yelled = 1;
  toast('Deckhand: “Hey! Somebody’s on the barge!”', 2600);
  snd(220, 0.25, 'sawtooth', 0.06);
  setTimeout(() => {
    BG.alert = 0;
  }, 20000);
}
function bargeTick(dt) {
  if (!BG.on) return;
  const oT = { ...BG.T },
    oA = { ...BG.A };
  if (BG.t0) {
    const tt = (Date.now() - BG.t0) / 1000,
      H = BG.hold;
    let s = BG.s0 + BG.v * tt;
    BG.holding = 0;
    if (H) {
      const th = (H.s - BG.s0) / BG.v;
      if (tt > th) {
        if (tt < th + H.dur) {
          s = H.s;
          BG.holding = 1;
        } else s = H.s + BG.v * (tt - th - H.dur);
      }
    }
    BG.s = s;
  } else BG.s += BG.v * dt;
  if (BG.freeze != null) BG.s = BG.freeze;
  if (!BG.free && BG.s >= BG.len - 5) {
    if (bfTowEnd()) BG.s = BG.len - 5;
    else {
      bargeEnd();
      return;
    }
  }
  if (BG.free) {
    bfFreeMove(dt);
  } else {
    const [x, z] = bargeAt(BG.s);
    BG.T.x = x;
    BG.T.z = z;
    const nh = bargeHead(BG.s);
    BG.T.h += Math.atan2(Math.sin(nh - BG.T.h), Math.cos(nh - BG.T.h)) * Math.min(1, dt * 0.5);
  }
  BG.x = BG.T.x;
  BG.z = BG.T.z;
  BG.h = BG.T.h;
  if (!BG.A.det || (typeof BF != 'undefined' && BF.on && !BF.towed))
    Object.assign(BG.A, { x: BG.T.x, z: BG.T.z, h: BG.T.h });
  else bfMoveA(dt);
  // carry whoever is standing on the decks
  const carry = (px, pz, O, N) => {
    const c = Math.cos(O.h),
      s = Math.sin(O.h),
      dx = px - O.x,
      dz = pz - O.z;
    return bgWorld(dx * c - dz * s, dx * s + dz * c, N);
  };
  const partWas = (px, pz) => {
    for (const q of BG_SEGS) {
      const O = q[4] == 'A' ? oA : oT,
        c = Math.cos(O.h),
        s = Math.sin(O.h),
        dx = px - O.x,
        dz = pz - O.z;
      if (bgInSeg(dx * c - dz * s, dx * s + dz * c, q, 0.3)) return q[4];
    }
    return null;
  };
  if (S.mode == 'walk' && S.y > BGD - 0.7) {
    const p = partWas(S.x, S.z);
    if (p) {
      const O = p == 'A' ? oA : oT,
        N = bgF(p);
      [S.x, S.z] = carry(S.x, S.z, O, N);
      S.yaw += N.h - O.h;
    }
  }
  for (const f of FOES) {
    if (f.room || f.y <= BGD - 0.7) continue;
    const p = partWas(f.x, f.z);
    if (!p) continue;
    const O = p == 'A' ? oA : oT,
      N = bgF(p);
    [f.x, f.z] = carry(f.x, f.z, O, N);
    f.h += N.h - O.h;
    if (f.st == 'ko') {
      f.m.o.position.set(f.x, f.y + 0.15, f.z);
      f.m.o.rotation.set(-PI / 2, f.h, 0);
    }
  }
  bargePose();
  bgCrewTick(dt);
  bfTick(dt);
}
