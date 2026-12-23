// Builds the town from town.json: houses, buildings, trees, fields, the cemetery

// ---- build the town
function chunked(fn, m, sh) {
  const M = new Map();
  fn((x, z) => {
    const k = key(Math.floor(x / 450) + 50, Math.floor(z / 450) + 50);
    if (!M.has(k)) M.set(k, new G());
    return M.get(k);
  });
  for (const q of M.values()) {
    if (q.p.length) {
      const o = q.mesh(m, sh);
      o.frustumCulled = true;
      world.add(o);
    }
  }
}
function build() {
  g = D.g;
  {
    const b = atob(g.h),
      u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    HT = new Int16Array(u.buffer);
  }
  try {
    hhSculpt();
  } catch (e) {
    console.warn('hill', e);
  }
  try {
    manSculpt();
  } catch (e) {
    console.warn('mansion', e);
  }
  // Marion Pike over US 52: one smooth overpass profile from roundabout to roundabout, with filled embankments on the approaches
  {
    const W = [-504.4, 143],
      E = [-348.5, 60],
      ax = E[0] - W[0],
      az = E[1] - W[1],
      L2 = ax * ax + az * az,
      L = Math.sqrt(L2),
      Tt = (x, z) => ((x - W[0]) * ax + (z - W[1]) * az) / L2,
      Pd = (x, z) => Math.abs((x - W[0]) * az - (z - W[1]) * ax) / L,
      inS = (x, z) => {
        const t = Tt(x, z);
        return t >= -0.03 && t <= 1.03 && Pd(x, z) < 22;
      };
    const out = [];
    for (const r of D.roads) {
      if (r.n != 'Marion Pike') {
        out.push(r);
        continue;
      }
      const n = r.p.length / 2,
        fl = [];
      for (let i = 0; i < n; i++) fl.push(inS(r.p[2 * i], r.p[2 * i + 1]));
      let st = 0;
      for (let i = 1; i <= n; i++) {
        if (i < n && fl[i] == fl[st]) continue;
        const e = Math.min(i, n - 1);
        if (e > st) {
          const q = Object.assign({}, r, { p: r.p.slice(2 * st, 2 * e + 2) });
          if (r.y) q.y = r.y.slice(st, e + 1);
          q.mpS = fl[st];
          out.push(q);
        }
        st = e;
      }
    }
    D.roads = out;
    const tA = 0.085,
      tB = 0.915,
      axy = t => [W[0] + ax * t, W[1] + az * t],
      base = u => lerp(tri(...axy(tA)), tri(...axy(tB)), u),
      bump = u => Math.sin(Math.PI * u);
    let C = 0;
    for (let k = 1; k < 40; k++) {
      const u = k / 40,
        t = tA + (tB - tA) * u;
      if (t > 0.29 && t < 0.66) continue;
      const [x, z] = axy(t);
      for (const o of [-6, 0, 6]) {
        const h = tri(x + (az / L) * o, z - (ax / L) * o);
        C = Math.max(C, (h + 0.05 - base(u)) / bump(u));
      }
    }
    C = 1.3;
    const prof = (x, z) => {
      const t = Tt(x, z),
        pm = tt => {
          const u = Math.min(1, Math.max(0, (tt - tA) / (tB - tA)));
          return base(u) + C * bump(u);
        };
      if (t < tA) {
        const k = Math.max(0, t) / tA;
        return lerp(tri(x, z), pm(tA), k);
      }
      if (t > tB) {
        const k = Math.min(1, (1 - t) / (1 - tB));
        return lerp(tri(x, z), pm(tB), k);
      }
      return pm(t);
    };
    MPF = prof;
    MPF.inS = inS;
    const mws = [];
    for (const r of D.roads)
      if (r.t == 'motorway')
        for (let i = 0; i < r.p.length - 2; i += 2) {
          const [a, b, c, d] = r.p.slice(i, i + 4);
          if (Math.max(a, c) > -560 && Math.min(a, c) < -300 && Math.max(b, d) > 20 && Math.min(b, d) < 200)
            mws.push([a, b, c, d]);
        }
    for (const r of D.roads)
      if (r.mpS) {
        r.y = [];
        for (let i = 0; i < r.p.length; i += 2) r.y.push(+prof(r.p[i], r.p[i + 1]).toFixed(2));
      }
    for (const r of D.roads)
      if (r.b && r.y && !r.mpS && r.y.length > 2) {
        const n = r.y.length,
          y0 = r.y[0],
          y1 = r.y[n - 1];
        for (let i = 1; i < n - 1; i++) r.y[i] = Math.max(r.y[i], lerp(y0, y1, i / (n - 1)));
      }
    // fill and level the ground along the approaches so the road sits on a clean embankment
    const tgt = new Map();
    for (const r of D.roads) {
      if (!r.mpS || r.b) continue;
      const [q] = resample(r.p, 2, r.y),
        fw = r.w + 1.5,
        bw = r.w + 8;
      for (let k = 0; k < q.length - 1; k++) {
        const [a, b] = q[k],
          [c, d] = q[k + 1];
        const i0 = Math.max(0, Math.floor((Math.min(a, c) - bw - g.x0) / g.dx)),
          i1 = Math.min(g.nx - 1, Math.ceil((Math.max(a, c) + bw - g.x0) / g.dx)),
          j0 = Math.max(0, Math.floor((Math.min(b, d) - bw - g.z0) / g.dx)),
          j1 = Math.min(g.nz - 1, Math.ceil((Math.max(b, d) + bw - g.z0) / g.dx));
        for (let j = j0; j <= j1; j++)
          for (let i = i0; i <= i1; i++) {
            const X = g.x0 + i * g.dx,
              Z = g.z0 + j * g.dx,
              [dd] = segD(X, Z, a, b, c, d);
            if (dd > bw) continue;
            if (mws.some(m => segD(X, Z, m[0], m[1], m[2], m[3])[0] < 9.5)) continue;
            const w = dd < fw ? 1 : 1 - (dd - fw) / (bw - fw),
              y = prof(X, Z),
              n = j * g.nx + i,
              o = tgt.get(n);
            if (!o || w > o[0]) tgt.set(n, [w, y]);
          }
      }
    }
    for (const [n, [w, y]] of tgt) {
      const s = w * w * (3 - 2 * w);
      HT[n] = Math.round(lerp(HT[n] / 50, y, s) * 50);
    }
    for (const r of D.roads) {
      if (!r.mpS || !r.b) continue;
      const [q] = resample(r.p, 2, r.y),
        w = r.w + 2;
      for (let k = 0; k < q.length - 1; k++) {
        const [a, b] = q[k],
          [c, d] = q[k + 1],
          i0 = Math.max(0, Math.floor((Math.min(a, c) - w - g.x0) / g.dx)),
          i1 = Math.min(g.nx - 1, Math.ceil((Math.max(a, c) + w - g.x0) / g.dx)),
          j0 = Math.max(0, Math.floor((Math.min(b, d) - w - g.z0) / g.dx)),
          j1 = Math.min(g.nz - 1, Math.ceil((Math.max(b, d) + w - g.z0) / g.dx));
        for (let j = j0; j <= j1; j++)
          for (let i = i0; i <= i1; i++) {
            const X = g.x0 + i * g.dx,
              Z = g.z0 + j * g.dx,
              [dd] = segD(X, Z, a, b, c, d);
            if (dd > w) continue;
            const v = Math.round(prof(X, Z) * 50),
              n = j * g.nx + i;
            if (HT[n] > v) HT[n] = v;
          }
      }
    }
  }
  // under bridges and ramps, cut the ground down so it never pokes up through the deck near the abutments
  {
    for (const r of D.roads) {
      if (!r.y || r.mpS) continue;
      const [q, ys] = resample(r.p, 4, r.y),
        w = r.w + 2;
      for (let k = 0; k < q.length - 1; k++) {
        const [a, b] = q[k],
          [c, d] = q[k + 1],
          i0 = Math.max(0, Math.floor((Math.min(a, c) - w - g.x0) / g.dx)),
          i1 = Math.min(g.nx - 1, Math.ceil((Math.max(a, c) + w - g.x0) / g.dx)),
          j0 = Math.max(0, Math.floor((Math.min(b, d) - w - g.z0) / g.dx)),
          j1 = Math.min(g.nz - 1, Math.ceil((Math.max(b, d) + w - g.z0) / g.dx));
        for (let j = j0; j <= j1; j++)
          for (let i = i0; i <= i1; i++) {
            const X = g.x0 + i * g.dx,
              Z = g.z0 + j * g.dx,
              [dd, t] = segD(X, Z, a, b, c, d);
            if (dd > w) continue;
            const v = Math.round((lerp(ys[k], ys[k + 1], t) - 0.25) * 50),
              n = j * g.nx + i;
            if (HT[n] > v) HT[n] = v;
          }
      }
    }
  }
  // terrain
  const cem = D.areas.filter(a => a.k == 'cemetery'),
    br = D.areas.filter(a => a.k == 'brown');
  const gc = (x, z, h, sl) => {
    const n =
      Math.sin(x * 0.031 + z * 0.017) * 0.5 + Math.sin(x * 0.11 - z * 0.07) * 0.3 + Math.sin(x * 0.37 + z * 0.41) * 0.2;
    let c =
      h < 0.6
        ? [0.23, 0.2, 0.14]
        : h > 26 && sl > 0.1
          ? [0.16 + n * 0.02, 0.19 + n * 0.02, 0.07]
          : [0.2 + n * 0.025, 0.28 + n * 0.03, 0.085];
    if (br.some(a => inP(a.p, x, z))) c = [0.3, 0.27, 0.2];
    if (cem.some(a => inP(a.p, x, z))) c = [0.17, 0.31, 0.09];
    return c;
  };
  const CW = 41;
  for (let cj = 0; cj < g.nz - 1; cj += CW)
    for (let ci = 0; ci < g.nx - 1; ci += CW) {
      const w = Math.min(CW, g.nx - 1 - ci),
        h = Math.min(CW, g.nz - 1 - cj),
        p = [],
        c = [],
        ix = [],
        nm = [];
      for (let j = 0; j <= h; j++)
        for (let i = 0; i <= w; i++) {
          const X = g.x0 + (ci + i) * g.dx,
            Z = g.z0 + (cj + j) * g.dx,
            y = tri(X, Z),
            gx = (tri(X + 12, Z) - tri(X - 12, Z)) / 24,
            gz = (tri(X, Z + 12) - tri(X, Z - 12)) / 24;
          p.push(X, y, Z);
          const l = Math.hypot(gx, 1, gz);
          nm.push(-gx / l, 1 / l, -gz / l);
          c.push(...gc(X, Z, y, Math.hypot(gx, gz)));
        }
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const a = j * (w + 1) + i,
            b = a + 1,
            d = a + w + 1,
            e = d + 1;
          ix.push(a, d, b, b, d, e);
        }
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      q.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      q.setAttribute('normal', new T.Float32BufferAttribute(nm, 3));
      q.setIndex(ix);
      const m = new T.Mesh(q, TERMAT);
      m.receiveShadow = true;
      world.add(m);
    }
  const x1 = g.x0 + (g.nx - 1) * g.dx,
    z1 = g.z0 + (g.nz - 1) * g.dx,
    far = new G(),
    B = 1800;
  const edge = (ax, az, bx, bz, ox, oz) => {
    for (let s = 0; s < 1; s += 0.02) {
      const X = lerp(ax, bx, s),
        Z = lerp(az, bz, s),
        X2 = lerp(ax, bx, s + 0.02),
        Z2 = lerp(az, bz, s + 0.02);
      far.quad(
        [X, tri(X, Z), Z],
        [X2, tri(X2, Z2), Z2],
        [X2 + ox, tri(X2, Z2), Z2 + oz],
        [X + ox, tri(X, Z), Z + oz],
        '#6f7d44',
      );
    }
  };
  edge(g.x0, g.z0, x1, g.z0, 0, -B);
  edge(g.x0, z1, x1, z1, 0, B);
  edge(g.x0, g.z0, g.x0, z1, -B, 0);
  edge(x1, g.z0, x1, z1, B, 0);
  world.add(far.mesh(mat, 0, 0));
  const wat = new T.Mesh(
    new T.PlaneGeometry(9000, 8000),
    new T.MeshLambertMaterial({ color: 0x5f8290, emissive: 0x1b2f38 }),
  );
  wat.rotation.x = -PI / 2;
  wat.position.y = 0;
  world.add(wat);
  // areas
  const A = new G(),
    A2 = new G();
  for (const a of D.areas) {
    if (a.k == 'parking' || a.k == 'service') drape(A, a.p, '#6d6d6b', 0.07);
    else if (a.k == 'pitch')
      drape(
        a.n.includes('Patterson') ? A : A,
        a.p,
        /baseball|softball/.test(a.s) ? '#6f9a3e' : /tennis|basket/.test(a.s) ? '#4d7a8c' : '#3f8a35',
        0.09,
      );
    else if (a.k == 'track') drape(A, a.p, '#8d4436', 0.06);
  }
  world.add(A.mesh(areaMat, 0));
  for (const b of D.b) {
    if (b.id == 'freez') {
      const X = b.p.filter((_, i) => !(i % 2)),
        Z = b.p.filter((_, i) => i % 2),
        x0 = Math.min(...X),
        x1 = Math.max(...X),
        z0 = Math.min(...Z);
      drape(A2, [x0 - 14, z0 - 6.5, x1 + 6, z0 - 6.5, x1 + 6, z0 + 0.3, x0 - 14, z0 + 0.3], '#6a6a69', 0.05);
    }
    if (b.id) {
      const [x, z, nx, nz, l] = b.d,
        h = l / 2 + 7,
        q = (a, o) => [x - nz * a * -1 * 1 + nx * o, z + nx * a * -1 + nz * o];
      drape(A2, [...q(-h, 0), ...q(h, 0), ...q(h, 13), ...q(-h, 13)], '#6a6a69', 0.05);
    } else if (b.k == 'roof' && b.p[0] > -1000) {
      const X = b.p.filter((_, i) => !(i % 2)),
        Z = b.p.filter((_, i) => i % 2),
        a = Math.min(...X) - 7,
        c = Math.max(...X) + 7,
        e = Math.min(...Z) - 6,
        f = Math.max(...Z) + 6;
      drape(A2, [a, e, c, e, c, f, a, f], '#6a6a69', 0.045);
    }
  }
  {
    const pf = D.areas.find(a => a.n == 'Patterson Field') || D.areas.find(a => a.n.includes('Patterson'));
    if (pf) {
      const A3 = new G();
      drape(A3, pf.p, '#3c8f37', 0.13);
      world.add(A3.mesh(paintMat, 0));
    }
    world.add(A2.mesh(areaMat, 0));
  }
  // roads
  chunked(
    get => {
      for (const r of D.roads) {
        const k = r.t.startsWith('motorway')
          ? '#77777a'
          : r.t == 'service'
            ? '#7d7a74'
            : r.t == 'pedestrian'
              ? '#b8b3a6'
              : '#5f5f61';
        const [q, ys] = resample(r.p, 2, r.y);
        strip(get(r.p[0], r.p[1]), q, r.w, k, 0.12, ys);
      }
    },
    roadMat,
    0,
  );
  chunked(
    get => {
      for (const r of D.roads) {
        const [q, ys] = resample(r.p, 2, r.y),
          G1 = get(r.p[0], r.p[1]),
          off = (a, o) =>
            a.map((c, i) => {
              const p = a[Math.max(0, i - 1)],
                n = a[Math.min(a.length - 1, i + 1)],
                l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1;
              return [c[0] - ((n[1] - p[1]) / l) * o, c[1] + ((n[0] - p[0]) / l) * o];
            });
        if (['secondary', 'tertiary', 'primary'].includes(r.t) && !r.o) {
          strip(G1, off(q, 0.14), 0.07, '#e2b417', 0.15, ys);
          strip(G1, off(q, -0.14), 0.07, '#e2b417', 0.15, ys);
        }
        if (r.t == 'secondary' || r.t.startsWith('motorway')) {
          strip(G1, off(q, r.w - 0.5), 0.08, '#ddd', 0.15, ys);
          strip(G1, off(q, 0.5 - r.w), 0.08, r.o ? '#e2b417' : '#ddd', 0.15, ys);
        }
        if (r.t == 'motorway')
          for (let i = 0; i < q.length - 1; i += 6)
            strip(
              G1,
              [
                q[i],
                q[i + 1],
                [
                  lerp(q[i + 1][0], q[i + 2]?.[0] ?? q[i + 1][0], 0.75),
                  lerp(q[i + 1][1], q[i + 2]?.[1] ?? q[i + 1][1], 0.75),
                ],
              ],
              0.08,
              '#ddd',
              0.15,
              ys && [ys[i], ys[i + 1], ys[i + 2] ?? ys[i + 1]],
            );
      }
    },
    paintMat,
    0,
  );
  for (const r of D.roads)
    for (let i = 0; i < r.p.length - 2; i += 2) {
      const [a, b, c, d] = r.p.slice(i, i + 4);
      cell(rg, 40, Math.min(a, c) - 30, Math.min(b, d) - 30, Math.max(a, c) + 30, Math.max(b, d) + 30, [
        a,
        b,
        c,
        d,
        r.w,
        r.n,
        r.t,
      ]);
    }
  const BR = new G();
  for (const r of D.roads)
    if (r.b && r.y) {
      const n = r.p.length / 2;
      for (let i = 0; i < n - 1; i++) {
        const a = r.p[2 * i],
          b = r.p[2 * i + 1],
          c = r.p[2 * i + 2],
          d = r.p[2 * i + 3],
          y0 = r.y[i] + (r.mpS ? 0 : 0.1),
          y1 = r.y[i + 1] + (r.mpS ? 0 : 0.1),
          w = r.w + 0.8,
          TH = r.mpS ? 0.9 : 1.7;
        deck.push([
          a,
          b,
          y0,
          c,
          d,
          y1,
          w,
          Math.min(a, c) - w,
          Math.max(a, c) + w,
          Math.min(b, d) - w,
          Math.max(b, d) + w,
          r.mpS ? 4 : 0,
        ]);
        const l = Math.hypot(c - a, d - b) || 1,
          nx = (-(d - b) / l) * w,
          nz = ((c - a) / l) * w;
        for (const s of [-1, 1]) {
          const A = [a + nx * s, y0 + 0.9, b + nz * s],
            B2 = [c + nx * s, y1 + 0.9, d + nz * s];
          BR.quad(A, B2, [B2[0], y1 - TH, B2[2]], [A[0], y0 - TH, A[2]], '#b9b6ab');
        }
        BR.quad(
          [a + nx, y0 - TH, b + nz],
          [c + nx, y1 - TH, d + nz],
          [c - nx, y1 - TH, d - nz],
          [a - nx, y0 - TH, b - nz],
          '#8f8d85',
        );
        if (i == 1 || i == n - 2 || (!r.mpS && i == n >> 1))
          for (const s of [-0.6, 0.6])
            BR.box(
              tf(a + nx * s, tri(a, b) - 1, b + nz * s, 0),
              0,
              0,
              0,
              1,
              Math.max(0.1, y0 - tri(a, b)),
              1,
              '#a5a298',
            );
      }
    }
  world.add(BR.mesh(mat));
  for (const r of D.roads)
    if (r.mpS && !r.b && r.y) {
      const w = r.w + 0.8;
      for (let i = 0; i < r.p.length / 2 - 1; i++) {
        const a = r.p[2 * i],
          b = r.p[2 * i + 1],
          c = r.p[2 * i + 2],
          d = r.p[2 * i + 3];
        deck.push([
          a,
          b,
          r.y[i],
          c,
          d,
          r.y[i + 1],
          w,
          Math.min(a, c) - w,
          Math.max(a, c) + w,
          Math.min(b, d) - w,
          Math.max(b, d) + w,
          4,
        ]);
      }
    }
  // rail
  const RL = new G();
  for (const p of D.rails) {
    const [q] = resample(p, 6),
      ys = q.map(c => railBrY(c[0], c[1]));
    strip(RL, q, 1.7, '#8a8177', 0.12, ys);
    strip(
      RL,
      q.map((c, i) => c),
      0.05,
      '#555',
      0.2,
      ys,
    );
  }
  world.add(RL.mesh(roadMat, 0));
  try {
    railBrBuild();
  } catch (e) {
    console.warn('railbr', e);
  }
  const RL2 = new G();
  for (const p of D.rails) {
    const [q] = resample(p, 6);
    const o = s =>
      q.map((c, i) => {
        const a = q[Math.max(0, i - 1)],
          n = q[Math.min(q.length - 1, i + 1)],
          l = Math.hypot(n[0] - a[0], n[1] - a[1]) || 1;
        return [c[0] - ((n[1] - a[1]) / l) * s, c[1] + ((n[0] - a[0]) / l) * s];
      });
    const ys = q.map(c => railBrY(c[0], c[1]));
    strip(RL2, o(0.72), 0.08, '#3d3a38', 0.3, ys);
    strip(RL2, o(-0.72), 0.08, '#3d3a38', 0.3, ys);
  }
  world.add(RL2.mesh(paintMat, 0));
  const CK = new G();
  for (const p of D.creeks) {
    const [q] = resample(p, 8);
    strip(CK, q, 2, '#6d8c92', 0.06);
  }
  world.add(CK.mesh(areaMat, 0));
  D.houses = D.houses.filter(
    h =>
      Math.hypot(h[0] - LOT.x, h[1] - LOT.z) > 34 &&
      Math.hypot(h[0] - WASH.x, h[1] - WASH.z) > 16 &&
      !RMH.some(a => Math.abs(h[0] - a[0]) < 0.6 && Math.abs(h[1] - a[1]) < 0.6) &&
      Math.hypot(h[0] - HOME.x, h[1] - HOME.z) > 1 &&
      !impClear(h[0], h[1], 4),
  );
  houses();
  buildings();
  homeBuild();
  try {
    parkBuild();
  } catch (e) {
    console.warn('park', e);
  }
  try {
    churchBuild();
  } catch (e) {
    console.warn('church', e);
  }
  try {
    (window.WALKS = window.WALKS || []).push((x, z) => {
      const lx = x - CH.x,
        lz = z - CH.z;
      if (Math.abs(lx) < 2.3 && lz >= CH.wpz - 0.3 && lz <= CH.wz0) return CH.wy + 0.05;
      if (Math.abs(lx) < 1.5 && lz > CH.wz0 && lz < CH.wz0 + CH.steps * 0.32) {
        const i = Math.floor((lz - CH.wz0) / 0.32);
        return CH.wy + 0.05 - CH.wrise * (i + 1);
      }
      return -1e9;
    });
  } catch (e) {}
  try {
    wzBuild();
  } catch (e) {
    console.warn('wz', e);
  }
  try {
    vertivBuild();
  } catch (e) {
    console.warn('vertiv', e);
  }
  try {
    heistInit();
  } catch (e) {
    console.warn('heist', e);
  }
  try {
    monitorBuild();
  } catch (e) {
    console.warn('monitor', e);
  }
  carLot();
  try {
    ysBuild();
  } catch (e) {
    console.warn('ysa', e);
  }
  try {
    dsBuild();
  } catch (e) {
    console.warn('desco', e);
  }
  try {
    impBuild();
  } catch (e) {
    console.warn('impound', e);
  }
  try {
    hhBuild();
  } catch (e) {
    console.warn('hillhouse', e);
  }
  try {
    manBuild();
  } catch (e) {
    console.warn('mansion', e);
  }
  try {
    bikeShop();
  } catch (e) {
    console.warn('bikes', e);
  }
  try {
    wadesBuild();
  } catch (e) {
    console.warn('wades', e);
  }
  try {
    danBuild();
  } catch (e) {
    console.warn('dan', e);
  }
  try {
    realBuild();
  } catch (e) {
    console.warn('realist', e);
  }
  try {
    riverBuild();
  } catch (e) {
    console.warn('river', e);
  }
  try {
    boatsInit();
  } catch (e) {
    console.warn('boats', e);
  }
  try {
    bhBuild();
  } catch (e) {
    console.warn('bh', e);
  }
  try {
    bfBuild();
  } catch (e) {
    console.warn('fence', e);
  }
  try {
    rampBuild();
  } catch (e) {
    console.warn('ramp', e);
  }
  trees();
  props();
  fields();
  cemPaths();
  cem.forEach(cemetery);
}
const WALL = [
    '#e9e6dd',
    '#dcd6c4',
    '#cfd6d8',
    '#b9c4b4',
    '#a54f3d',
    '#8f4637',
    '#e7dcb8',
    '#9fb0bd',
    '#f0eeea',
    '#c7b79c',
    '#7c8b78',
    '#b0604a',
  ],
  ROOF = ['#4a4744', '#5b4a41', '#3d4247', '#6b5a4c', '#74423a', '#505a52'];
let targets = [];
function houses() {
  const W = [],
    HR = new Map();
  chunked(
    get => {
      for (const [x, z, r, w, d, s, ym, name] of D.houses) {
        const q = get(x, z),
          y = tri(x, z) + 0.35,
          f = tf(x, y, z, r),
          wc = WALL[s % 12],
          rc = ROOF[s % 6],
          two = s % 10 < 3,
          h = two ? 5.4 : 2.9,
          br = wc == '#a54f3d' || wc == '#8f4637';
        q.box(f, 0, -3.5, 0, w + 0.1, 3.55, d + 0.1, '#8d8a83');
        q.box(f, 0, 0, 0, w, h, d, wc);
        const rh = d * (0.26 + (s % 7) * 0.03),
          e = 0.45;
        if (s % 3) {
          // ridge parallel to street
          q.quad(
            f(-w / 2 - e, h - 0.1, d / 2 + e),
            f(w / 2 + e, h - 0.1, d / 2 + e),
            f(w / 2 + e, h + rh, 0),
            f(-w / 2 - e, h + rh, 0),
            rc,
          );
          q.quad(
            f(w / 2 + e, h - 0.1, -d / 2 - e),
            f(-w / 2 - e, h - 0.1, -d / 2 - e),
            f(-w / 2 - e, h + rh, 0),
            f(w / 2 + e, h + rh, 0),
            rc,
          );
          for (const i of [-1, 1])
            q.tri(f((i * w) / 2, h, d / 2), f((i * w) / 2, h, -d / 2), f((i * w) / 2, h + rh * 0.95, 0), wc);
        } else {
          const H = w * 0.34;
          q.quad(
            f(w / 2 + e, h - 0.1, d / 2 + e),
            f(w / 2 + e, h - 0.1, -d / 2 - e),
            f(0, h + H, -d / 2 - e),
            f(0, h + H, d / 2 + e),
            rc,
          );
          q.quad(
            f(-w / 2 - e, h - 0.1, -d / 2 - e),
            f(-w / 2 - e, h - 0.1, d / 2 + e),
            f(0, h + H, d / 2 + e),
            f(0, h + H, -d / 2 - e),
            rc,
          );
          for (const i of [-1, 1])
            q.tri(f(-w / 2, h, (i * d) / 2), f(w / 2, h, (i * d) / 2), f(0, h + H * 0.95, (i * d) / 2), wc);
        }
        const tw = br ? '#f1eee6' : '#fff',
          dc = ['#7a2a22', '#2f4a3a', '#39495e', '#5a4030'][s % 4],
          dx = s % 2 ? -w * 0.12 : w * 0.14;
        q.box(f, dx, 0, d / 2 + 0.03, 1, 2.1, 0.1, dc);
        if (s % 5 < 3) {
          const pw = s % 2 ? w * 0.95 : w * 0.5,
            px = s % 2 ? 0 : dx;
          q.box(f, px, -0.3, d / 2 + 1, pw, 0.32, 2, '#a9a59b');
          q.box(f, px, 2.5, d / 2 + 1.05, pw + 0.3, 0.16, 2.3, rc);
          for (const i of [-1, 1]) q.box(f, px + i * (pw / 2 - 0.15), 0, d / 2 + 1.85, 0.16, 2.5, 0.16, '#f4f2ec');
        } else q.box(f, dx, -0.35, d / 2 + 0.5, 1.5, 0.34, 1, '#a9a59b');
        if (s % 4 == 0) q.box(f, w * 0.3, h, -d * 0.1, 0.7, rh + 0.9, 0.7, '#8a4a3a');
        if (s % 6 == 1) {
          q.box(f, -w / 2 - 2.1, 0, 0, 3.6, 2.5, d * 0.7, wc, rc);
        }
        if (s % 3 == 1) q.box(f, w / 2 + 1.8, -0.3, d / 2 + 1, 2.8, 0.33, 8, '#a8a49a');
        for (const fl of two ? [0, 2.6] : [0])
          for (const i of [-0.32, 0.32]) {
            const X = i * w;
            if (Math.abs(X - dx) > 1.1 || fl) {
              W.push([x, z, f, X, fl + 0.95, d / 2 + 0.04, 1.1, 1.25, 0.06]);
              q.box(f, X, fl + 0.85, d / 2 + 0.01, 1.35, 1.5, 0.05, tw);
            }
            W.push([x, z, f, X, fl + 0.95, -d / 2 - 0.04, 1.1, 1.25, 0.06]);
          }
        for (const i of [-1, 1]) W.push([x, z, f, i * (w / 2 + 0.04), 0.95, 0, 0.06, 1.25, 1.2]);
        addOBB(x, z, r, w / 2, d / 2, ym - 4, y + h - 0.25);
        {
          const o = {
            x,
            z,
            c: Math.cos(r),
            s: Math.sin(r),
            hw: w / 2 + e,
            hd: d / 2 + e,
            y0: y + h - 0.1,
            ridge: !!(s % 3),
            rise: (s % 3 ? rh : w * 0.34) + 0.1,
          };
          const R0 = Math.hypot(w, d) / 2 + 1;
          for (let i = Math.floor((x - R0) / 24); i <= Math.floor((x + R0) / 24); i++)
            for (let j = Math.floor((z - R0) / 24); j <= Math.floor((z + R0) / 24); j++) {
              const k = i * 4096 + j;
              HR.has(k) ? HR.get(k).push(o) : HR.set(k, [o]);
            }
        }
        const [tx, , tz] = f(dx, 0, d / 2 + 3);
        if (name && x > -950 && x < 950 && z > -700 && z < 1300 && Math.hypot(x, z) > 60) targets.push([tx, tz, name]);
      }
    },
    mat,
    1,
  );
  chunked(
    get => {
      let i = 0;
      for (const [x, z, f, ...b] of W) get(x, z).box(f, ...b, (i++ * 7) % 10 < 6 ? '#5c6f7c' : '#3a4650');
    },
    winMat,
    0,
  );
  // roof surfaces: sloped like the roof, so a car that clears the walls lands on it and can drive off the edge
  (window.WALKS = window.WALKS || []).push((px, pz) => {
    const l = HR.get(Math.floor(px / 24) * 4096 + Math.floor(pz / 24));
    if (!l) return -1e9;
    let best = -1e9;
    for (const o of l) {
      const dx = px - o.x,
        dz = pz - o.z,
        lx = dx * o.c - dz * o.s,
        lz = dx * o.s + dz * o.c;
      if (Math.abs(lx) > o.hw || Math.abs(lz) > o.hd) continue;
      const t = o.ridge ? 1 - Math.abs(lz) / o.hd : 1 - Math.abs(lx) / o.hw,
        hgt = o.y0 + o.rise * t;
      if (hgt > best) best = hgt;
    }
    return best;
  });
}
function buildings() {
  const WG = new G(),
    Q = new G();
  const style = {
    school: '#9a5040',
    retail: '#c9bfae',
    apartments: '#b79d82',
    stadium: '#b9b3a6',
    grandstand: '#9aa0a3',
  };
  for (const b of D.b) {
    if (b.n == 'Monitor Elementary School') {
      continue;
    }
    const p = b.p,
      n = p.length / 2,
      y0 = b.y - 1.2,
      yt = (b.k == 'roof' ? b.y : b.y2) + b.h;
    b.fy = b.y2 + 0.12;
    const wc =
      {
        freez: '#ece9e2',
        giov: '#8a5a33',
        lj: '#f2efe8',
        pantry: '#93493a',
        clarks: '#a4523f',
        speedway: '#d9d4c8',
        wendys: '#8e4a3a',
        subway: '#b5a284',
        dollar: '#c2ab8e',
      }[b.id] ||
      (b.n.includes('Village Hall') ? '#a0604a' : b.n.includes('Student Center') ? '#a9a49a' : style[b.k] || '#b7ab98');
    const v = [];
    for (let i = 0; i < n; i++) v.push(new T.Vector2(p[2 * i], p[2 * i + 1]));
    const f = T.ShapeUtils.triangulateShape(v, []);
    if (b.k == 'roof') {
      const cl = b.n || Math.abs(p[0] + 73) < 20;
      for (const t of f) {
        Q.tri(...t.map(i => [v[i].x, yt, v[i].y]), '#e8e6e0');
        Q.tri(...t.map(i => [v[i].x, yt - 1, v[i].y]), '#f4f2ec');
      }
      for (let i = 0, j = n - 1; i < n; j = i++) {
        Q.quad(
          [v[j].x, yt - 1, v[j].y],
          [v[i].x, yt - 1, v[i].y],
          [v[i].x, yt, v[i].y],
          [v[j].x, yt, v[j].y],
          cl ? '#f2f1ee' : '#f2f1ee',
        );
        const ol = Math.hypot(v[i].x - v[j].x, v[i].y - v[j].y),
          mx = (v[i].x + v[j].x) / 2,
          mz = (v[i].y + v[j].y) / 2;
        Q.box(
          tf(mx, yt - 0.6, mz, -Math.atan2(v[i].y - v[j].y, v[i].x - v[j].x)),
          0,
          0,
          0,
          ol + 0.2,
          0.32,
          0.2,
          cl ? '#1d4fa0' : '#cf2330',
        );
      }
      const cx = v.reduce((s, q) => s + q.x, 0) / n,
        cz = v.reduce((s, q) => s + q.y, 0) / n;
      for (const q of v) {
        const x = lerp(q.x, cx, 0.28),
          z = lerp(q.y, cz, 0.28);
        Q.box(tf(x, tri(x, z) - 0.5, z, 0), 0, 0, 0, 0.4, b.h + 0.3, 0.4, cl ? '#1d3f86' : '#ddd');
      }
      for (let i = 0; i < n; i += 2) {
        const x = lerp(v[i].x, cx, 0.5),
          z = lerp(v[i].y, cz, 0.5),
          fr = tf(x, tri(x, z), z, 0);
        Q.box(fr, 0, 0, 0, 1.3, 0.2, 2.4, '#b7b3a8');
        Q.box(fr, 0, 0.2, 0, 0.6, 1.7, 1, cl ? '#24549f' : '#c3262f');
        Q.box(fr, 0, 1.2, 0, 0.62, 0.45, 0.7, '#222');
        addOBB(x, z, 0, 0.5, 0.9, b.y - 2, b.y + 3);
      }
      pumps.push({ x: cx, z: cz, cl });
      continue;
    }
    for (const t of f) Q.tri(...t.map(i => [v[i].x, yt - 0.35, v[i].y]), '#6c6963');
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ax = v[j].x,
        az = v[j].y,
        cx = v[i].x,
        cz = v[i].y,
        l = Math.hypot(cx - ax, cz - az);
      Q.quad([ax, y0, az], [cx, y0, cz], [cx, yt, cz], [ax, yt, az], wc);
      const tx = (cx - ax) / l,
        tz = (cz - az) / l;
      let nx = tz,
        nz = -tx;
      if (inP(p, (ax + cx) / 2 + nx * 0.3, (az + cz) / 2 + nz * 0.3)) {
        nx = -nx;
        nz = -nz;
      }
      const r = Math.atan2(nx, nz);
      Q.box(
        tf((ax + cx) / 2, yt - 0.5, (az + cz) / 2, r),
        0,
        0,
        0,
        l + 0.15,
        0.55,
        0.2,
        b.id == 'giov' ? '#efe2cf' : b.id == 'freez' ? '#c4232b' : '#ddd8cc',
      );
      const fl = b.k == 'school' || b.k == 'apartments' ? Math.floor(b.h / 3.4) : b.id ? 0 : 1;
      const skip = b.k == 'grandstand' || /Booth/.test(b.n);
      if (!skip)
        for (let k = 0; k < fl; k++)
          for (let s = 2.2; s < l - 1.5; s += 3.4)
            WG.box(
              tf(ax + tx * s + nx * 0.03, b.y2 + 0.9 + k * 3.4, az + tz * s + nz * 0.03, r),
              0,
              0,
              0,
              1.8,
              1.5,
              0.1,
              '#4d606e',
            );
    }
    cell(
      colG,
      24,
      Math.min(...v.map(q => q.x)) - 2,
      Math.min(...v.map(q => q.y)) - 2,
      Math.max(...v.map(q => q.x)) + 2,
      Math.max(...v.map(q => q.y)) + 2,
      { p, y0: b.y - 5, y1: yt },
    );
    if (b.id) front(b, Q, WG);
    else if (b.n && b.k != 'grandstand' && !/Booth|Restroom/.test(b.n)) {
      let best = [0];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const l = Math.hypot(v[i].x - v[j].x, v[i].y - v[j].y);
        if (l > best[0]) best = [l, v[j], v[i]];
      }
      const [l, a, c] = best;
      let nx = (c.y - a.y) / l,
        nz = -(c.x - a.x) / l;
      const mx = (a.x + c.x) / 2,
        mz = (a.y + c.y) / 2;
      if (inP(p, mx + nx, mz + nz)) {
        nx = -nx;
        nz = -nz;
      }
      const w = Math.min(l * 0.7, 13);
      sign(world, b.n, mx + nx * 0.25, yt - 1.3, mz + nz * 0.25, Math.atan2(nx, nz), w, w / 9, {
        bg: '#efe9dc',
        fg: '#2a2320',
      });
    }
    if (b.k == 'grandstand') for (let i = 0; i < n; i++) {}
  }
  world.add(Q.mesh(mat));
  world.add(WG.mesh(winMat, 0));
}
// storefronts, modelled on photos
function front(b, Q, W) {
  const [dx, dz, nx, nz, len] = b.d,
    r = Math.atan2(nx, nz),
    y = b.fy,
    f = tf(dx, y, dz, r),
    w = len,
    wp = (x, yy, z) => f(x, yy, z),
    sg = (t, x, yy, z, sw, sh, o) => {
      const q = f(x, yy, z);
      return sign(world, t, q[0], q[1], q[2], r + (o?.r || 0), sw, sh, o);
    };
  Q.box(f, 0, -1.6, 1.2, Math.min(w, 16), 1.62, 2.4, '#b5b0a4');
  const door = (x, c) => {
      Q.box(f, x, 0, 0.06, 1.35, 2.35, 0.12, c || '#ddd');
      W.box(f, x, 0.12, 0.12, 1.05, 2.1, 0.1, '#33424c');
    },
    win = (x, ww, yy = 0.8, hh = 1.5, c = '#f1eee6') => {
      Q.box(f, x, yy - 0.12, 0.04, ww + 0.3, hh + 0.24, 0.1, c);
      W.box(f, x, yy, 0.1, ww, hh, 0.08, '#4a5c68');
    };
  if (b.id != 'lj' && b.id != 'pantry') door(0, b.id == 'freez' ? '#222' : '#eee');
  if (b.id == 'freez') {
    const a = (x0, x1) => {
      Q.quad(wp(x0, 2.75, 2.7), wp(x1, 2.75, 2.7), wp(x1, 3.75, 0), wp(x0, 3.75, 0), '#d2363c');
      for (let x = x0 + 0.4; x < x1; x += 0.8)
        Q.quad(wp(x, 2.79, 2.7), wp(x + 0.09, 2.79, 2.7), wp(x + 0.09, 3.79, 0), wp(x, 3.79, 0), '#a92a30');
    };
    a(-8.3, 8.3);
    Q.box(f, 0, 2.6, 2.7, 16.6, 0.16, 0.12, '#f0f0ee');
    Q.box(f, 0, 0, 0.03, 16, 0.75, 0.08, '#c4232b');
    for (const x of [-7.6, -4.6, -1.6, 1.6, 4.6, 7.6]) {
      Q.box(f, x, 0, 2.45, 0.24, 2.65, 0.24, '#f3f1ea');
      Q.box(f, x, 0.4, 2.59, 0.16, 1.9, 0.03, '#f4d21f');
    }
    for (const x of [-6, -3, 3, 6]) win(x, 1.9, 0.95, 1.35, '#c4232b');
    sg('FREEZ-ETT', 0, 4.75, 0.4, 6, 1.3, { bg: '#f2f0ea', fg: '#1c3f9e', em: 0.3 });
    sg('MILKSHAKES', -5.6, 4.1, 0.25, 4, 0.75, { bg: '#f7d51d', fg: '#c4232b' });
    sg('FOOTLONGS', 5.6, 4.1, 0.25, 4, 0.75, { bg: '#f7d51d', fg: '#c4232b' });
    sg('SHAKES', -3, 2.45, 2.8, 2, 0.42, { bg: '#f7d51d', fg: '#c4232b' });
    sg('HOT DOGS', 3, 2.45, 2.8, 2, 0.42, { bg: '#f7d51d', fg: '#c4232b' });
    for (let i = 0; i < 9; i++) {
      const x = -7.8 + i * 1.95;
      Q.box(f, x, 4.5, -0.2, 0.07, 2.8, 0.07, '#555');
      const a1 = wp(x, 7.2, -0.2),
        c = wp(x, 6, -0.2),
        e = wp(x + 0.75, 6.2, -0.1);
      Q.tri(a1, c, e, i % 2 ? '#f4d21f' : '#d2363c');
    }
    for (const x of [-2.6, 2.5]) {
      Q.quad(wp(x - 0.4, 0, 3.2), wp(x + 0.4, 0, 3.2), wp(x + 0.4, 1.15, 2.95), wp(x - 0.4, 1.15, 2.95), '#222');
      sg(x < 0 ? ['TRY A', 'WHAMMER'] : ['SAUCE', 'DOGS'], x, 0.62, 3.12, 0.66, 0.9, { bg: '#f7d51d', fg: '#c4232b' });
    }
    for (const x of [-5.8, 5.8]) Q.box(f, x, 0.4, 1.9, 2.4, 0.1, 0.5, '#333');
    // drive-thru on the north side: window, awning, sign and menu board
    const nx0 = -w / 2;
    Q.box(f, nx0 - 0.05, 0.8, -8.6, 0.16, 1.45, 2, '#c4232b');
    W.box(f, nx0 - 0.14, 0.95, -8.6, 0.06, 1.15, 1.6, '#4a5c68');
    Q.box(f, nx0 - 0.35, 0.95, -8.6, 0.5, 0.08, 1.4, '#b5b8ba');
    Q.quad(wp(nx0, 2.75, -10.2), wp(nx0, 2.75, -7), wp(nx0 - 1.5, 2.35, -7), wp(nx0 - 1.5, 2.35, -10.2), '#d2363c');
    sg('DRIVE THRU', nx0 - 0.08, 3.15, -8.6, 2.4, 0.5, { bg: '#f7d51d', fg: '#c4232b', r: -PI / 2 });
    sg('PAY & PICK UP', nx0 - 0.1, 2.25, -8.6, 1.8, 0.3, { bg: '#fff', fg: '#c4232b', r: -PI / 2 });
    const mb = -3.6;
    Q.box(f, nx0 - 0.9, -0.5, mb, 0.18, 2.4, 0.18, '#333');
    Q.box(f, nx0 - 0.9, 1.4, mb, 0.22, 1.6, 2.4, '#222');
    sg(
      ['FREEZ-ETT MENU', 'Footlong $4.99', 'Cheeseburger $5.99', 'Whammer $8.99', 'Shakes $4.79'],
      nx0 - 1.02,
      2.2,
      mb,
      2.2,
      1.45,
      { bg: '#f3d935', fg: '#7a1518', r: -PI / 2, w: 512, h: 340, em: 0.35 },
    );
    Q.box(f, nx0 - 0.9, 0.4, mb - 1.6, 0.4, 1, 0.4, '#555');
    sg('ORDER HERE', nx0 - 0.9, 1.15, mb - 1.6, 0.6, 0.18, { bg: '#c4232b', fg: '#fff', r: -PI / 2 });
    b.thru = f(nx0 - 3.2, 0, -7.5);
  }
  if (b.id == 'giov') {
    const aw = (x, ww) => {
      for (let i = 0; i < 8; i++) {
        const x0 = x - ww / 2 + (i * ww) / 8;
        Q.quad(
          wp(x0, 2.3, 1),
          wp(x0 + ww / 8, 2.3, 1),
          wp(x0 + ww / 8, 3.15, 0.1),
          wp(x0, 3.15, 0.1),
          i % 2 ? '#234f3a' : '#8d2a2c',
        );
      }
    };
    win(-3.4, 2.6, 0.8, 1.4);
    win(3.4, 2.6, 0.8, 1.4);
    aw(-3.4, 3.4);
    aw(0, 2);
    aw(3.4, 3.4);
    for (const i of [-1, 1])
      for (let k = 0; k < 9; k += 2) Q.box(f, i * (w / 2 - 0.1), k * 0.5, 0.08, 0.7, 0.48, 0.2, '#efe2cf');
    sg("GIOVANNI'S", 0, 3.75, 0.2, 5, 0.75, { bg: '#8a5a33', fg: '#f4e6d0' });
    for (const x of [-0.9, 0.9]) Q.box(f, x, -0.1, 2.4, 0.16, 1.1, 0.16, '#f0c419');
    Q.box(f, 0, 0.95, 2.4, 1.95, 0.16, 0.16, '#f0c419');
    Q.box(f, w / 2 + 2, -1, 1, 0.25, 8, 0.25, '#222');
    sg("GIOVANNI'S PIZZA", w / 2 + 2, 6.6, 1.15, 3.4, 1.5, { bg: '#f6f3ea', fg: '#8d1f2c', two: 1, em: 0.4 });
    sg(['HOT PIZZA', 'DRIVERS', 'WANTED'], -w / 2 - 0.4, 1.2, 1.2, 1.8, 1.4, { bg: '#fffef4', fg: '#111' });
  }
  if (b.id == 'lj') {
    Q.box(f, 0, 0, 0.06, w, 0.95, 0.14, '#8a3f33');
    for (let x = -w / 2 + 1.2; x < w / 2 - 0.6; x += 1.9) win(x, 1.6, 1.05, 1.25, '#fff');
    Q.quad(wp(-w / 2 - 1, 2.75, 1.6), wp(w / 2 + 1, 2.75, 1.6), wp(w / 2, 4.3, -0.1), wp(-w / 2, 4.3, -0.1), '#e2553f');
    Q.box(f, 0, 2.6, 1.6, w + 2, 0.18, 0.1, '#fff');
    for (const x of [-w / 2 - 0.6, w / 2 + 0.6]) Q.box(f, x, -0.4, 1.4, 0.16, 3, 0.16, '#fff');
    sg('ORDER HERE', 0, 2.35, 1.68, 2.4, 0.45, { bg: '#fff', fg: '#c8321f' });
    sg("L&J'S DAIRY BAR", 0, 3.55, 0.95, 6, 0.85, { bg: '#e2553f', fg: '#fff', em: 0.35 });
    Q.box(f, -w / 2 - 2.5, -1, 2.5, 0.6, 3, 0.3, '#e2553f');
    sg(["L&J'S", 'DAIRY BAR'], -w / 2 - 2.5, 2.6, 2.7, 2.4, 1.6, { bg: '#e2553f', fg: '#fff', two: 1 });
  }
  if (b.id == 'pantry') {
    Q.quad(wp(-w / 2, 2.6, 2.4), wp(w / 2, 2.6, 2.4), wp(w / 2, 3.9, 0), wp(-w / 2, 3.9, 0), '#2a5aa5');
    sg('VILLAGE PANTRY', 0, 3.4, 1.5, 7, 0.8, { bg: '#2a5aa5', fg: '#f4e9c0' });
    door(0, '#777');
    sg('CLOSED', 0, 1.5, 0.25, 0.9, 0.35, { bg: '#fff', fg: '#b3202a' });
    for (const x of [4, 5.5, -5]) Q.box(f, x, 0, 0.7, 1.2, 1.9, 0.9, '#f1f1f1');
  }
  if (b.id == 'clarks') {
    Q.box(f, 0, 2.6, 0.5, w, 1.2, 1.1, '#2468c0');
    sg("CLARK'S PUMP-N-SHOP", 0, 3.2, 1.08, 7, 0.8, { bg: '#2468c0', fg: '#fff' });
    win(-4, 3.6);
    win(4, 3.6);
  }
  if (b.id == 'speedway') {
    Q.box(f, 0, 3, 0.3, w, 1, 0.6, '#cf2330');
    sg('SPEEDWAY', 0, 3.5, 0.65, 6, 0.85, { bg: '#cf2330', fg: '#fff' });
    {
      const r2 = Math.atan2(-0.484, -0.875),
        f2 = tf(-550.8, y, 215.15, r2);
      Q.box(f2, 0, 3, 0.35, 31.6, 1, 0.6, '#cf2330');
      const q = f2(0, 3.5, 0.7);
      sign(world, 'SPEEDWAY', q[0], q[1], q[2], r2, 6, 0.85, { bg: '#cf2330', fg: '#fff' });
    }
    win(-4.5, 4.6, 0.5, 2);
    win(4.5, 4.6, 0.5, 2);
  }
  if (b.id == 'wendys') {
    Q.box(f, 0, 3.3, 0.2, w, 0.9, 0.4, '#b3202a');
    sg("WENDY'S", 0, 3.8, 0.45, 4, 0.8, { bg: '#b3202a', fg: '#fff' });
    win(-3.2, 2.6, 0.6, 1.8);
    win(3.2, 2.6, 0.6, 1.8);
  }
  if (b.id == 'subway') {
    Q.box(f, 0, 3, 0.2, w, 0.9, 0.4, '#2d5f3c');
    sg('SUBWAY', 0, 3.45, 0.45, 4.5, 0.8, { bg: '#2d5f3c', fg: '#f8d548' });
    win(-3, 2.6, 0.5, 2);
    win(3, 2.6, 0.5, 2);
  }
  if (b.id == 'dollar') {
    Q.box(f, 0, 3.2, 0.25, w * 0.8, 1.1, 0.5, '#c9232c');
    sg('FAMILY DOLLAR', 0, 3.75, 0.55, 9, 0.9, { bg: '#c9232c', fg: '#fff' });
    win(-5, 5.5, 0.5, 2);
    win(5, 5.5, 0.5, 2);
  }
  const q = f(0, 0, 1.6),
    o = f(0, 0, 2.9);
  ents.push({
    id: b.id,
    n: b.n,
    x: q[0],
    z: q[2],
    ox: o[0],
    oz: o[2],
    nx,
    nz,
    tx: b.thru ? b.thru[0] : q[0],
    tz: b.thru ? b.thru[2] : q[2],
  });
}
function trees() {
  const b = atob(D.trees),
    u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  const t = new Int16Array(u.buffer);
  const mk = n => {
    const q = new G(),
      f = tf(0, 0, 0, 0);
    q.box(f, 0, -0.6, 0, 0.36, 3.2, 0.36, '#5b4636');
    const i = new T.IcosahedronGeometry(1, 0).attributes.position.array;
    for (const [x, y, z, s] of n)
      for (let k = 0; k < i.length; k += 9) {
        const v = j => [
          x + i[k + j] * s * (1 + ((k * 7) % 5) * 0.04),
          y + i[k + j + 1] * s * 1.08,
          z + i[k + j + 2] * s,
        ];
        q.tri(v(0), v(3), v(6), '#ffffff');
      }
    const m = q.mesh(mat);
    return m.geometry;
  };
  const geo = [
      mk([
        [0, 4.6, 0, 2.4],
        [0.9, 6, 0.4, 1.6],
      ]),
      mk([
        [0, 4.4, 0, 2.1],
        [-0.8, 5.5, 0.5, 1.7],
        [0.7, 6.6, -0.3, 1.4],
      ]),
    ],
    pal = ['#5d7a33', '#6c8438', '#4f6c2f', '#8a8b3a', '#b8862f', '#c06a2a', '#a34c27', '#c79a35'].map(
      h => new T.Color(h),
    ),
    M = new Map();
  for (let i = 0; i < t.length; i += 2) {
    const x = t[i] / 10,
      z = t[i + 1] / 10;
    if (
      Math.hypot(x - LOT.x, z - LOT.z) < 32 ||
      Math.hypot(x - WASH.x, z - WASH.z) < 15 ||
      !hhTreeOK(x, z) ||
      !manTreeOK(x, z) ||
      !dsTreeOK(x, z) ||
      !impTreeOK(x, z)
    )
      continue;
    const k = key(Math.floor(x / 400) + 50, Math.floor(z / 400) + 50) * 2 + ((i / 2) % 2);
    if (!M.has(k)) M.set(k, []);
    M.get(k).push([x, z]);
    cell(colG, 24, x - 1, z - 1, x + 1, z + 1, { x, z, r: 0, w: 0.15, d: 0.15, y0: -50, y1: 200 });
  }
  const O = new T.Object3D(),
    tm = L();
  for (const [k, a] of M) {
    const m = new T.InstancedMesh(geo[k % 2], tm, a.length);
    a.forEach(([x, z], i) => {
      const s = 0.75 + rnd() * 0.75;
      O.position.set(x, tri(x, z), z);
      O.scale.set(s, s * (0.9 + rnd() * 0.35), s);
      O.rotation.y = rnd() * 6;
      O.updateMatrix();
      m.setMatrixAt(i, O.matrix);
      m.setColorAt(i, pal[(rnd() * 8) | 0]);
    });
    m.castShadow = !touch;
    m.computeBoundingSphere();
    world.add(m);
  }
}
function props() {
  const q = new G();
  for (const p of D.power) {
    for (let i = 0; i < p.length; i += 2) {
      const x = p[i],
        z = p[i + 1],
        f = tf(x, tri(x, z), z, 0);
      q.box(f, 0, -1, 0, 0.7, 20, 0.7, '#8b8f90');
      q.box(f, 0, 16, 0, 7, 0.3, 0.3, '#8b8f90');
      addOBB(x, z, 0, 0.5, 0.5, -50, 200);
      if (i)
        for (const o of [-3, 3]) {
          const a = [p[i - 2] + o, tri(p[i - 2], p[i - 1]) + 16, p[i - 1]],
            b = [x + o, tri(x, z) + 16, z];
          for (let k = 0; k < 8; k++) {
            const c = s => [lerp(a[0], b[0], s), lerp(a[1], b[1], s) - Math.sin(s * PI) * 3, lerp(a[2], b[2], s)],
              A = c(k / 8),
              B = c((k + 1) / 8);
            q.quad(A, B, [B[0], B[1] + 0.07, B[2]], [A[0], A[1] + 0.07, A[2]], '#333');
          }
        }
    }
  }
  // utility poles along the main streets
  for (const r of D.roads)
    if (
      [
        'Marion Pike',
        'High Street',
        'Lane Street',
        'South 3rd Street',
        'Pike Street',
        'Memorial Street',
        'Washington Street',
      ].includes(r.n) &&
      !r.b
    ) {
      let acc = 0,
        pv = null;
      const [a] = resample(r.p, 5);
      for (let i = 1; i < a.length; i++) {
        acc += Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]);
        if (acc < 38) continue;
        acc = 0;
        const l = Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]) || 1,
          nx = -(a[i][1] - a[i - 1][1]) / l,
          nz = (a[i][0] - a[i - 1][0]) / l,
          x = a[i][0] + nx * (r.w + 1.6),
          z = a[i][1] + nz * (r.w + 1.6),
          y = tri(x, z);
        q.box(tf(x, y, z, Math.atan2(nx, nz)), 0, -0.5, 0, 0.26, 9.5, 0.26, '#5f4d3c');
        q.box(tf(x, y, z, Math.atan2(nx, nz)), 0, 8, 0, 0.14, 0.14, 2.2, '#5f4d3c');
        if (pv)
          for (const o of [-0.9, 0.9]) {
            const A = [pv[0] + nx * o, pv[1] + 8.2, pv[2] + nz * o],
              B = [x + nx * o, y + 8.2, z + nz * o],
              m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 0.7, (A[2] + B[2]) / 2];
            for (const [s, e] of [
              [A, m],
              [m, B],
            ])
              q.quad(s, e, [e[0], e[1] + 0.05, e[2]], [s[0], s[1] + 0.05, s[2]], '#222');
          }
        pv = [x, y, z];
      }
    }
  // goal posts and yard lines
  const pf = D.areas.filter(a => a.n == 'Patterson Field')[0];
  if (pf) {
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (let i = 0; i < pf.p.length; i += 2) {
      x0 = Math.min(x0, pf.p[i]);
      x1 = Math.max(x1, pf.p[i]);
      z0 = Math.min(z0, pf.p[i + 1]);
      z1 = Math.max(z1, pf.p[i + 1]);
    }
    const cx = (x0 + x1) / 2,
      ln = new G();
    for (const z of [z0 + 2, z1 - 2]) {
      const f = tf(cx, tri(cx, z), z, 0);
      q.box(f, 0, 0, 0, 0.2, 3, 0.2, '#f0c419');
      q.box(f, 0, 3, 0, 5.6, 0.2, 0.2, '#f0c419');
      for (const s of [-2.8, 2.8]) q.box(f, s, 3, 0, 0.15, 5, 0.15, '#f0c419');
    }
    for (let k = 0; k <= 10; k++) {
      const z = lerp(z0 + 10, z1 - 10, k / 10);
      strip(
        ln,
        [
          [x0 + 3, z],
          [cx, z],
          [x1 - 3, z],
        ],
        0.1,
        '#fff',
        0.2,
      );
    }
    world.add(ln.mesh(paintMat, 0));
    // the Hornets' red, white and black "C" at midfield
    try {
      const cv = document.createElement('canvas');
      cv.width = 1024;
      cv.height = 740;
      const c = cv.getContext('2d'),
        W = 1024,
        H = 740,
        mx = W / 2,
        my = H / 2;
      c.fillStyle = '#141414';
      c.beginPath();
      c.ellipse(mx, my, W / 2 - 4, H / 2 - 4, 0, 0, PI * 2);
      c.fill();
      const lp = (l, r, h, keep) => {
          if (!keep) c.beginPath();
          c.moveTo(l, my);
          c.bezierCurveTo(l + (r - l) * 0.2, my - h, l + (r - l) * 0.8, my - h, r, my - h * 0.18);
          c.lineTo(r, my + h * 0.18);
          c.bezierCurveTo(l + (r - l) * 0.8, my + h, l + (r - l) * 0.2, my + h, l, my);
          c.closePath();
        },
        lens = (l, r, h) => {
          lp(l, r, h);
          c.fill();
        };
      c.fillStyle = '#f4f4f0';
      lens(40, 965, 330);
      c.fillStyle = '#c8102e';
      lens(70, 940, 300);
      c.fillStyle = '#f4f4f0';
      lens(215, 830, 165);
      c.fillStyle = '#141414';
      lens(240, 812, 140);
      // the open side of the C: a black bar with white edges running out to the right
      c.save();
      lp(40, 965, 330);
      c.clip();
      c.fillStyle = '#141414';
      c.fillRect(600, my - 82, 420, 164);
      c.restore();
      c.save();
      lp(40, 965, 330);
      lp(240, 812, 140, 1);
      c.clip('evenodd');
      c.fillStyle = '#f4f4f0';
      c.fillRect(600, my - 82, 420, 164);
      c.fillStyle = '#141414';
      c.fillRect(590, my - 58, 440, 116);
      c.restore();
      c.globalCompositeOperation = 'destination-in';
      c.beginPath();
      c.ellipse(mx, my, W / 2 - 4, H / 2 - 4, 0, 0, PI * 2);
      c.fill();
      c.globalCompositeOperation = 'source-over';
      const tx = new T.CanvasTexture(cv);
      tx.anisotropy = 8;
      if (T.SRGBColorSpace) tx.colorSpace = T.SRGBColorSpace;
      const lw = 14,
        lh = (lw * H) / W,
        cz = (z0 + z1) / 2,
        m = new T.Mesh(
          new T.PlaneGeometry(lw, lh),
          new T.MeshLambertMaterial({
            map: tx,
            alphaTest: 0.5,
            polygonOffset: true,
            polygonOffsetFactor: -16,
            polygonOffsetUnits: -60,
          }),
        );
      m.rotation.set(-PI / 2, 0, -PI / 2);
      m.position.set(cx, tri(cx, cz) + 0.24, cz);
      m.receiveShadow = true;
      m.renderOrder = 2;
      world.add(m);
    } catch (e) {
      console.warn('field logo', e);
    }
  }
  for (const b of D.b)
    if (b.k == 'grandstand') {
      let x0 = 1e9,
        x1 = -1e9,
        z0 = 1e9,
        z1 = -1e9;
      for (let i = 0; i < b.p.length; i += 2) {
        x0 = Math.min(x0, b.p[i]);
        x1 = Math.max(x1, b.p[i]);
        z0 = Math.min(z0, b.p[i + 1]);
        z1 = Math.max(z1, b.p[i + 1]);
      }
    }
  for (const [n, x, z] of D.places) {
    const r = 0,
      y = tri(x, z),
      f = tf(x, y, z, r);
    q.box(f, 0, -1, 0, 10, 5.5, 16, '#f0ede4');
    q.quad(f(-5.5, 4.4, 8.4), f(-5.5, 4.4, -8.4), f(0, 8, -8.4), f(0, 8, 8.4), '#4a4744');
    q.quad(f(5.5, 4.4, 8.4), f(5.5, 4.4, -8.4), f(0, 8, -8.4), f(0, 8, 8.4), '#4a4744');
    q.tri(f(-5, 4.5, 8), f(5, 4.5, 8), f(0, 7.8, 8), '#f0ede4');
    q.box(f, 0, 6, 6, 2, 5, 2, '#f0ede4');
    q.box(f, 0, 11, 6, 0.2, 2, 0.2, '#e8d9a0');
    q.box(f, 0, 12, 6, 1, 0.2, 0.2, '#e8d9a0');
    q.box(f, 0, 0, 8.05, 1.8, 2.5, 0.1, '#7a2a22');
    sign(world, n, x, y + 3.6, z + 8.2, 0, 7, 0.8, { bg: '#f0ede4', fg: '#222' });
    addOBB(x, z, 0, 5, 8, -50, 200);
  }
  world.add(q.mesh(mat));
}
function fields() {
  // diamonds traced from aerial photos
  const q = new G(),
    dirt = new G(),
    fn = new G(),
    wl = new G();
  for (const [[hx, hz], [cx, cz], R] of D.fields) {
    const a = Math.atan2(cx - hx, cz - hz),
      big = R >= 90,
      bd = big ? 27.43 : 18.29,
      P = (r, t) => {
        const x = hx + Math.sin(a + t) * r,
          z = hz + Math.cos(a + t) * r;
        return [x, z];
      },
      y = (x, z) => tri(x, z);
    const fan = (G1, r0, r1, t0, t1, k, off, n = 18) => {
      for (let i = 0; i < n; i++) {
        const u = t0 + ((t1 - t0) * i) / n,
          v = t0 + ((t1 - t0) * (i + 1)) / n,
          A = P(r0, u),
          B = P(r0, v),
          C = P(r1, v),
          D2 = P(r1, u),
          w = c => [c[0], y(...c) + off, c[1]];
        G1.quad(w(A), w(D2), w(C), w(B), k);
      }
    };
    fan(q, 0, R, -PI / 4 - 0.06, PI / 4 + 0.06, '#4f8f3a', 0.16, 24);
    if (big) {
      fan(dirt, bd * 1.05, bd * 1.52, -PI / 4 - 0.05, PI / 4 + 0.05, '#b9875a', 0.2, 20);
      const m = P(18.4, 0);
      fan(dirt, 0, 4.6, 0, 2 * PI, '#b9875a', 0.2, 16);
      drape(dirt, [m[0] - 2.7, m[1], m[0], m[1] - 2.7, m[0] + 2.7, m[1], m[0], m[1] + 2.7], '#b9875a', 0.21);
    } else fan(dirt, 0, bd * 1.55, -PI / 4 - 0.08, PI / 4 + 0.08, '#b9875a', 0.2, 20);
    for (const t of [-PI / 4, PI / 4]) {
      const A = P(0, t),
        B = P(R, t);
      strip(wl, [A, B], 0.06, '#f4f2ea', 0.26);
    }
    const bs = [
      [bd, -PI / 4],
      [bd * Math.SQRT2, 0],
      [bd, PI / 4],
    ];
    for (const [r, t] of bs) {
      const [x, z] = P(r, t);
      wl.box(tf(x, y(x, z) + 0.2, z, a + PI / 4), 0, 0, 0, 0.4, 0.08, 0.4, '#fff');
    }
    {
      const [x, z] = P(0, 0);
      wl.box(tf(x, y(x, z) + 0.2, z, a), 0, 0, 0, 0.45, 0.04, 0.45, '#fff');
    }
    {
      const [x, z] = P(bd * 0.67, 0);
      dirt.box(tf(x, y(x, z) - 0.1, z, 0), 0, 0, 0, 2.4, 0.45, 2.4, '#b07d50');
    }
    // outfield fence (chain link, dark green) and backstop
    const n = Math.ceil((R * PI) / 2 / 3);
    for (let i = 0; i < n; i++) {
      const u = -PI / 4 + ((PI / 2) * i) / n,
        v = -PI / 4 + ((PI / 2) * (i + 1)) / n,
        A = P(R, u),
        B = P(R, v),
        ya = y(...A),
        yb = y(...B),
        h = big ? 2.4 : 1.8;
      fn.quad([A[0], ya, A[1]], [B[0], yb, B[1]], [B[0], yb + h, B[1]], [A[0], ya + h, A[1]], '#26452f');
      fn.quad(
        [A[0], ya + h, A[1]],
        [B[0], yb + h, B[1]],
        [B[0], yb + h + 0.12, B[1]],
        [A[0], ya + h + 0.12, A[1]],
        '#e0b21c',
      );
      const mx = (A[0] + B[0]) / 2,
        mz = (A[1] + B[1]) / 2;
      addOBB(mx, mz, Math.atan2(B[0] - A[0], B[1] - A[1]) + PI / 2, 1.7, 0.25, y(mx, mz) - 2, y(mx, mz) + h);
    }
    for (let i = 0; i < 7; i++) {
      const t = PI - 1.1 + (i * 2.2) / 6,
        u = PI - 1.1 + ((i + 1) * 2.2) / 6;
      if (i == 6) break;
      const A = P(big ? 18 : 7, t),
        B = P(big ? 18 : 7, u),
        ya = y(...A),
        yb = y(...B);
      fn.quad([A[0], ya, A[1]], [B[0], yb, B[1]], [B[0], yb + 6, B[1]], [A[0], ya + 6, A[1]], '#3b4a42');
      const mx = (A[0] + B[0]) / 2,
        mz = (A[1] + B[1]) / 2;
      addOBB(
        mx,
        mz,
        Math.atan2(B[0] - A[0], B[1] - A[1]) + PI / 2,
        (big ? 18 : 7) * 0.19,
        0.25,
        y(mx, mz) - 2,
        y(mx, mz) + 6,
      );
    }
    for (const sd of [-1, 1]) {
      const [x, z] = P(bd * 0.55, sd * (PI / 4 + 0.32)),
        r = a + (sd * PI) / 4;
      fn.box(tf(x, y(x, z) - 0.6, z, r), 0, 0, 0, big ? 9 : 6, 2.8, 2, '#4b4f52', '#3b4a42');
      addOBB(x, z, r, big ? 4.5 : 3, 1, y(x, z) - 2, y(x, z) + 2.5);
    }
    if (big) {
      const [x, z] = P(-24, 0.35);
      sign(world, 'HORNETS BASEBALL', x, y(x, z) + 3, z, a, 6, 0.9, { bg: '#1d1a18', fg: '#f0c419' });
    }
  }
  world.add(q.mesh(paintMat, 0));
  const dm = L({ polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 });
  world.add(dirt.mesh(dm, 0));
  world.add(fn.mesh(mat));
  world.add(wl.mesh(L({ polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16 }), 0));
}
function cemPaths() {
  const q = new G();
  for (const p of D.cpaths) {
    const [a] = resample(p, 4);
    strip(q, a, 1.5, '#8f8a7e', 0.14);
  }
  world.add(q.mesh(paintMat, 0));
  if (D.chapel) {
    const c = D.chapel,
      x = (c[0][0] + c[2][0]) / 2,
      z = (c[0][1] + c[2][1]) / 2,
      w = Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]),
      d = Math.hypot(c[3][0] - c[0][0], c[3][1] - c[0][1]),
      r = Math.atan2(c[1][0] - c[0][0], c[1][1] - c[0][1]) - PI / 2,
      h = tri(x, z),
      f = tf(x, h, z, r),
      b = new G();
    b.box(f, 0, -1, 0, w, 4.2, d, '#cfc6b4');
    b.quad(
      f(-w / 2 - 0.5, 3.1, d / 2 + 0.5),
      f(w / 2 + 0.5, 3.1, d / 2 + 0.5),
      f(w / 2 + 0.5, 6, 0),
      f(-w / 2 - 0.5, 6, 0),
      '#3d4247',
    );
    b.quad(
      f(w / 2 + 0.5, 3.1, -d / 2 - 0.5),
      f(-w / 2 - 0.5, 3.1, -d / 2 - 0.5),
      f(-w / 2 - 0.5, 6, 0),
      f(w / 2 + 0.5, 6, 0),
      '#3d4247',
    );
    for (const i of [-1, 1])
      b.tri(f((i * w) / 2, 3.2, d / 2), f((i * w) / 2, 3.2, -d / 2), f((i * w) / 2, 5.9, 0), '#cfc6b4');
    b.box(f, 0, 0, d / 2 + 0.05, 1.4, 2.4, 0.1, '#4a2e22');
    world.add(b.mesh(mat));
    addOBB(x, z, r, w / 2, d / 2, h - 3, h + 6);
  }
}
function cemetery(a) {
  let x0 = 1e9,
    x1 = -1e9,
    z0 = 1e9,
    z1 = -1e9;
  for (let i = 0; i < a.p.length; i += 2) {
    x0 = Math.min(x0, a.p[i]);
    x1 = Math.max(x1, a.p[i]);
    z0 = Math.min(z0, a.p[i + 1]);
    z1 = Math.max(z1, a.p[i + 1]);
  }
  const pts = [],
    P2 = D.cpaths,
    near = (X, Z) => {
      for (const p of P2)
        for (let i = 0; i < p.length - 2; i += 2) {
          if (segD(X, Z, p[i], p[i + 1], p[i + 2], p[i + 3])[0] < 2.6) return true;
        }
      return false;
    };
  for (let x = x0; x < x1; x += 3.4)
    for (let z = z0; z < z1; z += 2.4) {
      const X = x + (rnd() - 0.5) * 0.3,
        Z = z;
      if (rnd() < 0.42 || !inP(a.p, X, Z)) continue;
      const n = nearRoad(X, Z);
      if (n && n[1] < 2.5) continue;
      if (near(X, Z)) continue;
      pts.push([X, Z]);
    }
  const g1 = new T.BoxGeometry(0.75, 1, 0.2);
  g1.translate(0, 0.5, 0);
  const m = new T.InstancedMesh(g1, new T.MeshLambertMaterial(), pts.length),
    O = new T.Object3D(),
    cs = ['#a9a9a4', '#8d8c88', '#6f6c68', '#bdb7aa', '#5a5652'].map(c => new T.Color(c));
  pts.forEach(([X, Z], i) => {
    O.position.set(X, tri(X, Z) - 0.05, Z);
    O.rotation.set(0, (rnd() - 0.5) * 0.08, 0);
    const s = 0.6 + rnd() * 0.7;
    O.scale.set(0.8 + rnd() * 0.5, s, 1);
    O.updateMatrix();
    m.setMatrixAt(i, O.matrix);
    m.setColorAt(i, cs[(rnd() * 5) | 0]);
  });
  m.castShadow = !touch;
  world.add(m);
}
