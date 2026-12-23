// World state and the player (S), saving, ground height and collision

// ---- world state
let MPF = null,
  D,
  HT,
  g,
  deck = [],
  rg = new Map(),
  colG = new Map(),
  pumps = [],
  ents = [],
  cars = [],
  traffic = [],
  peds = [],
  train = [],
  trainPath;
const S = {
  money: 60,
  energy: 100,
  bag: (() => {
    try {
      const v = JSON.parse(localStorage.gtaBag || '[]');
      return Array.isArray(v)
        ? v.filter(b => Array.isArray(b) && typeof b[0] == 'string' && b[3] != 'smoke').slice(0, 24)
        : [];
    } catch (e) {
      return [];
    }
  })(),
  t: 10.5,
  mode: 'title',
  x: 0,
  z: 0,
  y: 0,
  yaw: 0,
  pitch: 0,
  car: null,
  place: null,
  job: null,
  done: 0,
};
try {
  const s = JSON.parse(localStorage.cg1 || '{}');
  if (s.money >= 0) S.money = s.money;
  if (s.done) S.done = s.done;
} catch (e) {}
const save = () => {
  try {
    localStorage.cg1 = JSON.stringify({ money: S.money, done: S.done });
  } catch (e) {}
  try {
    cloudSoon();
  } catch (e) {}
};
function tri(x, z) {
  const u0 = clamp((x - g.x0) / g.dx, 0, g.nx - 1.001),
    v0 = clamp((z - g.z0) / g.dx, 0, g.nz - 1.001),
    i = u0 | 0,
    j = v0 | 0,
    u = u0 - i,
    v = v0 - j,
    k = j * g.nx + i,
    a = HT[k],
    b = HT[k + 1],
    c = HT[k + g.nx],
    d = HT[k + g.nx + 1];
  return (u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v)) / 50;
}
function segD(px, pz, a, b, c, d) {
  const x = c - a,
    z = d - b,
    l = x * x + z * z || 1,
    t = clamp(((px - a) * x + (pz - b) * z) / l, 0, 1);
  return [Math.hypot(px - a - x * t, pz - b - z * t), t];
}
function ground(x, z, y = 1e9) {
  let h = tri(x, z);
  const ws = window.WALKS;
  if (ws)
    for (const w of ws) {
      const q = w(x, z);
      if (q > h && q <= y + 1.6) h = q;
    }
  for (const s of deck) {
    if (x < s[7] || x > s[8] || z < s[9] || z > s[10]) continue;
    const [d, t] = segD(x, z, s[0], s[1], s[3], s[4]);
    if (d < s[6]) {
      const q = s[11] == 4 && MPF ? MPF(x, z) : lerp(s[2], s[5], t);
      if (q <= y + 1.6 && q > h) h = q;
    }
  }
  return h;
}
const key = (a, b) => a * 4096 + b,
  cell = (m, s, x0, z0, x1, z1, o) => {
    for (let i = Math.floor(x0 / s); i <= Math.floor(x1 / s); i++)
      for (let j = Math.floor(z0 / s); j <= Math.floor(z1 / s); j++) {
        const k = key(i + 500, j + 500);
        m.has(k) ? m.get(k).push(o) : m.set(k, [o]);
      }
  };
function nearRoad(x, z) {
  const l = rg.get(key(Math.floor(x / 40) + 500, Math.floor(z / 40) + 500));
  let b = null,
    bd = 32;
  if (l)
    for (const s of l) {
      const [d] = segD(x, z, s[0], s[1], s[2], s[3]);
      if (d - s[4] < bd) {
        bd = d - s[4];
        b = s;
      }
    }
  return b ? [b, bd] : null;
}
function hit(x, z, r, y) {
  // push circle out of static colliders
  let px = x,
    pz = z,
    h = false;
  const l = colG.get(key(Math.floor(x / 24) + 500, Math.floor(z / 24) + 500));
  if (l)
    for (const o of l) {
      if (o.y1 < y + 0.3 || o.y0 > y + 1.7) continue;
      if (o.r != null) {
        const c = Math.cos(o.r),
          s = Math.sin(o.r),
          dx = px - o.x,
          dz = pz - o.z,
          lx = dx * c - dz * s,
          lz = dx * s + dz * c,
          ex = o.w + r - Math.abs(lx),
          ez = o.d + r - Math.abs(lz);
        if (ex > 0 && ez > 0) {
          h = true;
          let nx = lx,
            nz = lz;
          if (ex < ez) nx += Math.sign(lx || 1) * ex;
          else nz += Math.sign(lz || 1) * ez;
          px = o.x + nx * c + nz * s;
          pz = o.z - nx * s + nz * c;
        }
      } else {
        const p = o.p,
          n = p.length / 2;
        let ins = false,
          bd = 1e9,
          bx = 0,
          bz = 0;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const xi = p[2 * i],
            zi = p[2 * i + 1],
            xj = p[2 * j],
            zj = p[2 * j + 1];
          if (zi > pz != zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) ins = !ins;
          const [d, t] = segD(px, pz, xj, zj, xi, zi);
          if (d < bd) {
            bd = d;
            bx = xj + (xi - xj) * t;
            bz = zj + (zi - zj) * t;
          }
        }
        if (ins || bd < r) {
          h = true;
          const e = bd || 0.01,
            k = ins ? -(r + bd) / e : (r - bd) / e;
          px += (px - bx) * k;
          pz += (pz - bz) * k;
        }
      }
    }
  if (typeof BG != 'undefined' && BG && BG.on) {
    const q = bargeHit(px, pz, r, y);
    if (q) {
      px = q[0];
      pz = q[1];
      h = true;
    }
  }
  return [px, pz, h];
}
const addOBB = (x, z, r, w, d, y0, y1) => {
  const q = Math.hypot(w, d) + 1;
  cell(colG, 24, x - q, z - q, x + q, z + q, { x, z, r, w, d, y0, y1 });
};
const inP = (p, x, z) => {
  let c = false;
  for (let i = 0, n = p.length / 2, j = n - 1; i < n; j = i++)
    if (
      p[2 * i + 1] > z != p[2 * j + 1] > z &&
      x < ((p[2 * j] - p[2 * i]) * (z - p[2 * i + 1])) / (p[2 * j + 1] - p[2 * i + 1]) + p[2 * i]
    )
      c = !c;
  return c;
};
function drape(G1, p, k, off) {
  const v = [];
  for (let i = 0; i < p.length; i += 2) v.push(new T.Vector2(p[i], p[i + 1]));
  const f = T.ShapeUtils.triangulateShape(v, []);
  const go = (a, b, c, n) => {
    const e = [
        [a, b],
        [b, c],
        [c, a],
      ].map(q => Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y)),
      m = Math.max(...e);
    if (m > 9 && n < 9) {
      const i = e.indexOf(m),
        o = [a, b, c],
        q = o[i],
        r = o[(i + 1) % 3],
        s = o[(i + 2) % 3],
        h = new T.Vector2((q.x + r.x) / 2, (q.y + r.y) / 2);
      go(q, h, s, n + 1);
      go(h, r, s, n + 1);
    } else {
      const w = q => [q.x, tri(q.x, q.y) + off, q.y];
      const cr = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      cr < 0 ? G1.tri(w(a), w(b), w(c), k) : G1.tri(w(a), w(c), w(b), k);
    }
  };
  for (const t of f) go(v[t[0]], v[t[1]], v[t[2]], 0);
}
function strip(G1, q, w, k, off, ys) {
  // q=[[x,z]..]
  let pl = null;
  for (let i = 0; i < q.length; i++) {
    const a = q[Math.max(0, i - 1)],
      b = q[Math.min(q.length - 1, i + 1)];
    let dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    const [x, z] = q[i],
      e = [-dz * w, dx * w],
      pt = f => {
        const X = x + e[0] * f,
          Z = z + e[1] * f;
        return [X, (ys ? Math.max(MPF && MPF.inS(X, Z) ? MPF(X, Z) : ys[i], tri(X, Z)) : tri(X, Z)) + off, Z];
      },
      n = w > 1 ? [pt(-1), pt(0), pt(1)] : [pt(-1), pt(1)];
    if (pl) for (let m = 0; m < n.length - 1; m++) G1.quad(pl[m], n[m], n[m + 1], pl[m + 1], k);
    pl = n;
  }
}
function resample(p, s, y) {
  const q = [],
    ys = [];
  for (let i = 0; i < p.length - 2; i += 2) {
    const d = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]),
      n = Math.max(1, Math.ceil(d / s));
    for (let k = 0; k < n; k++) {
      q.push([lerp(p[i], p[i + 2], k / n), lerp(p[i + 1], p[i + 3], k / n)]);
      if (y) ys.push(lerp(y[i / 2], y[i / 2 + 1], k / n));
    }
  }
  q.push(p.slice(-2));
  if (y) ys.push(y.at(-1));
  return [q, y ? ys : null];
}
