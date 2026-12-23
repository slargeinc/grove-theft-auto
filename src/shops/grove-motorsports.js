// Grove Motorsports and its bikes

// ---- Grove Motorsports: the red-roofed shop beside Subway sells a street motorcycle and a dirt bike
const BSHOP = {
  x: -158,
  z: 4,
  bikes: [
    ['moto', 2000, '#b3202a', -160.5],
    ['dirt', 1200, '#e2570f', -154.5],
  ],
};
function bikeMesh(k, c) {
  const q = new G(),
    f = tf(0, 0, 0, 0),
    o = new T.Group(),
    dirt = k == 'dirt',
    wr = dirt ? 0.38 : 0.33,
    wy = wr,
    wz = dirt ? 0.72 : 0.78;
  for (const z of [-wz, wz]) {
    q.box(f, 0, 0, z, 0.16, wr * 2, wr * 1.3, '#1a1a1a');
    q.box(f, 0, wr * 0.35, z, 0.16, wr * 1.3, wr * 2, '#1a1a1a');
    q.box(f, 0, wr * 0.75, z, 0.18, wr * 0.5, wr * 0.5, '#9aa0a6');
  }
  if (dirt) {
    q.box(f, 0, wy + 0.25, -0.1, 0.26, 0.3, 0.9, '#555');
    q.box(f, 0, wy + 0.55, 0.05, 0.34, 0.28, 0.7, c);
    q.box(f, 0, wy + 0.72, -0.35, 0.3, 0.12, 0.75, '#1b1b1d');
    q.box(f, 0, wy + 0.62, wz + 0.08, 0.28, 0.06, 0.42, c);
    q.box(f, 0, wy + 0.75, wz - 0.08, 0.36, 0.3, 0.06, '#f2f2f0');
    q.box(f, 0, wy + 0.55, -wz - 0.05, 0.26, 0.06, 0.5, c);
    q.box(f, 0, wy + 0.05, wz - 0.1, 0.06, 0.85, 0.06, '#bbb');
    q.box(f, 0, wy + 1.0, wz - 0.2, 0.8, 0.05, 0.05, '#222');
  } else {
    q.box(f, 0, wy + 0.12, -0.05, 0.3, 0.3, 1.0, '#333');
    q.box(f, 0, wy + 0.42, 0.18, 0.4, 0.3, 0.62, c);
    q.box(f, 0, wy + 0.52, -0.4, 0.34, 0.12, 0.7, '#1b1b1d');
    q.box(f, 0, wy + 0.3, -wz + 0.15, 0.3, 0.2, 0.4, c);
    q.box(f, 0, wy + 0.45, wz - 0.18, 0.38, 0.34, 0.3, c);
    q.box(f, 0, wy + 0.48, wz - 0.02, 0.2, 0.16, 0.04, '#fff6c8');
    q.box(f, 0, wy - 0.05, wz - 0.12, 0.06, 0.75, 0.06, '#bbb');
    q.box(f, 0, wy + 0.78, wz - 0.25, 0.75, 0.05, 0.05, '#222');
    q.box(f, 0.2, wy - 0.12, -0.45, 0.08, 0.08, 0.7, '#9aa0a6');
  }
  o.add(q.mesh(mat));
  const r = new G(),
    y = wy + 0.62;
  r.box(f, 0, y, -0.3, 0.42, 0.6, 0.26, '#2b4a7a');
  r.box(f, 0, y + 0.6, -0.22, 0.26, 0.28, 0.26, '#e7bd9b');
  r.box(f, 0, y + 0.84, -0.22, 0.3, 0.2, 0.3, '#202020');
  for (const s of [-1, 1]) {
    r.box(f, s * 0.24, y + 0.3, 0.0, 0.1, 0.1, 0.5, '#2b4a7a');
    r.box(f, s * 0.17, y - 0.22, -0.15, 0.12, 0.18, 0.4, '#3b4658');
    r.box(f, s * 0.2, y - 0.55, 0, 0.12, 0.4, 0.12, '#3b4658');
  }
  const rm = r.mesh(mat);
  rm.userData.y = y;
  o.add(rm);
  o.rider = rm;
  return o;
}
function bikeShop() {
  const q = new G(),
    pv = new G(),
    A = [-163.8, 4, -150.7, 15.2],
    B = [-171.6, 12.5, -158.5, 25.3];
  let y0 = 1e9;
  for (const [a, b, c, d] of [A, B]) for (const x of [a, c]) for (const z of [b, d]) y0 = Math.min(y0, tri(x, z));
  y0 -= 0.25;
  const blk = ([a, b, c, d], h) => {
    const cx = (a + c) / 2,
      cz = (b + d) / 2,
      w = c - a,
      dd = d - b,
      f = tf(cx, y0, cz, 0);
    q.box(f, 0, -2, 0, w, h + 2, dd, '#d8d2c4', '#55575a');
    q.box(f, 0, h, 0, w + 0.6, 0.2, dd + 0.6, '#b23a30');
    {
      const X0 = a - 0.5,
        X1 = c + 0.5,
        Z0 = b - 0.5,
        Z1 = d + 0.5,
        Y = y0 + h + 0.2,
        R = 2.1,
        alongX = w >= dd * 1.0 && dd < 12;
      if (alongX) {
        const zm = (Z0 + Z1) / 2;
        q.tri([X0, Y, Z0], [X1, Y, Z0], [X1, Y + R, zm], '#c8453a');
        q.tri([X0, Y, Z0], [X1, Y + R, zm], [X0, Y + R, zm], '#c8453a');
        q.tri([X1, Y, Z1], [X0, Y, Z1], [X0, Y + R, zm], '#b83c32');
        q.tri([X1, Y, Z1], [X0, Y + R, zm], [X1, Y + R, zm], '#b83c32');
        q.tri([X0, Y, Z1], [X0, Y, Z0], [X0, Y + R, zm], '#d8d2c4');
        q.tri([X1, Y, Z0], [X1, Y, Z1], [X1, Y + R, zm], '#d8d2c4');
      } else {
        const xm = (X0 + X1) / 2;
        q.tri([X0, Y, Z1], [X0, Y, Z0], [xm, Y + R, Z0], '#c8453a');
        q.tri([X0, Y, Z1], [xm, Y + R, Z0], [xm, Y + R, Z1], '#c8453a');
        q.tri([X1, Y, Z0], [X1, Y, Z1], [xm, Y + R, Z1], '#b83c32');
        q.tri([X1, Y, Z0], [xm, Y + R, Z1], [xm, Y + R, Z0], '#b83c32');
        q.tri([X0, Y, Z0], [X1, Y, Z0], [xm, Y + R, Z0], '#d8d2c4');
        q.tri([X1, Y, Z1], [X0, Y, Z1], [xm, Y + R, Z1], '#d8d2c4');
      }
    }
    addOBB(cx, cz, 0, w / 2, dd / 2, y0 - 3, y0 + h + 1);
  };
  blk(A, 4.4);
  blk(B, 4);
  // roll-up bay door and windows facing the lot
  const fA = tf(-157.2, y0, 4, 0);
  fA && 0;
  const F = tf(0, y0, 0, 0);
  q.box(F, -155, 0, 3.95, 5, 3.4, 0.1, '#9aa0a6');
  for (let i = 0; i < 7; i++) q.box(F, -155, 0.4 + i * 0.45, 3.88, 5, 0.05, 0.04, '#7d8389');
  q.box(F, -161.2, 1, 3.95, 3.2, 1.6, 0.1, '#33424c');
  q.box(F, -168, 1, 12.45, 3, 1.6, 0.1, '#33424c');
  q.box(F, -165.6, 0, 12.45, 1.1, 2.3, 0.1, '#5a3d2b');
  sign(world, 'GROVE MOTORSPORTS', -157.2, y0 + 3.95, 3.85, PI, 9, 1, { bg: '#b23a30', fg: '#fff', em: 0.3 });
  // paved apron out front
  drape(pv, [-172, -7, -148, -7, -148, 4.2, -172, 4.2], '#5d5d5f', 0.06);
  world.add(pv.mesh(areaMat, 0));
  world.add(q.mesh(mat));
  BSHOP.y0 = y0;
  BSHOP.bikes.forEach((b, i) => bikeStock(i));
  ents.push && 0;
}
function bikeStock(i) {
  const [k, price, col, x] = BSHOP.bikes[i],
    z = -3.2,
    o = addCar(k, col, x, z, PI, 0);
  o.forSale = 1;
  o.price = price;
  o.bs = { i, px: -157, pz: -5 };
  const L = ['$' + price.toLocaleString(), KINDS[k].n.toUpperCase()];
  o.tag = sign(world, L, 0, 0, 0, 0, 1.6, 0.8, { bg: '#fff', fg: '#14201a', em: 0.4 });
  o.tag.position.set(x, o.y + 1.75, z);
  o.tag.rotation.y = PI;
  o.tagBack = sign(world, L, 0, 0, 0, 0, 1.6, 0.8, { bg: '#fff', fg: '#14201a', em: 0.4 });
  o.tagBack.position.set(x, o.y + 1.75, z);
  return o;
}
function bikeTick() {
  for (const c of cars)
    if (c.m.rider) {
      if (c == S.car) {
        const k = fitStr() + MP.col;
        if (c.m.riderK !== k) {
          riderFit(c.m, fitMine());
          c.m.riderK = k;
        }
      }
      c.m.rider.visible = c == S.car;
    }
}
