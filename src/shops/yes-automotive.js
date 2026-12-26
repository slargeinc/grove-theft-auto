// Yes Automotive of Ironton

// ---- Yes Automotive of Ironton, 3215 South 3rd Street: a small used-car lot with the Hellbird on a turntable the Ridgeback on a dirt pad and the Pamborini on a lit stand up front
const YSA = { x: -1514.9, z: -765.9, dx: 0.569, dz: 0.822, clr: 30, price: 13000, col: '#b3202a' };
const YP = (a, b) => [YSA.x + YSA.dx * a - YSA.dz * b, YSA.z + YSA.dz * a + YSA.dx * b]; // a along the road (toward Coal Grove), b toward the road
function ysBuild() {
  const q = new G(),
    pv = new G();
  const rot = Math.atan2(-YSA.dz, YSA.dx);
  const C = [YP(-24, -18), YP(24, -18), YP(24, 16), YP(-24, 16)];
  drape(pv, C.flat(), '#5d5d5f', 0.06);
  for (let i = 0; i <= 5; i++) {
    const [a, b] = YP(-10 + i * 5, 4),
      [c, d] = YP(-10 + i * 5, -2);
    strip(
      pv,
      [
        [a, b],
        [c, d],
      ],
      0.07,
      '#e8e6e0',
      0.1,
    );
  }
  // the showroom turntable for the Hellbird
  {
    const [px, pz] = YP(14, 5),
      py = tri(px, pz);
    const d1 = new T.Mesh(new T.CylinderGeometry(4.4, 4.5, 0.12, 40), new T.MeshLambertMaterial({ color: 0xd9d6cc }));
    d1.position.set(px, py + 0.02, pz);
    world.add(d1);
    const d2 = new T.Mesh(new T.CylinderGeometry(4.1, 4.1, 0.14, 40), new T.MeshLambertMaterial({ color: 0x1a1a1c }));
    d2.position.set(px, py + 0.03, pz);
    world.add(d2);
  }
  // a lit stand for the Pamborini, front and center
  {
    const [px, pz] = YP(0, 10.4),
      py = tri(px, pz);
    for (const [r, h, m] of [
      [3.9, 0.12, new T.MeshBasicMaterial({ color: 0xb8f03a })],
      [3.75, 0.18, new T.MeshLambertMaterial({ color: 0xf0eee8 })],
    ]) {
      const d = new T.Mesh(new T.CylinderGeometry(r, r, h, 44), m);
      d.position.set(px, py + 0.02, pz);
      world.add(d);
    }
  }
  // a packed-dirt pad ringed with rocks for the Ridgeback
  {
    const [px, pz] = YP(-15.4, 4.6),
      py = tri(px, pz);
    const d = new T.Mesh(new T.CylinderGeometry(4.3, 4.6, 0.3, 28), new T.MeshLambertMaterial({ color: 0x7a5c3e }));
    d.position.set(px, py, pz);
    world.add(d);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * PI * 2,
        r = 4.45 + 0.12 * Math.sin(i * 5.3),
        w = 0.34 + 0.14 * Math.sin(i * 3.7);
      q.box(
        tf(px + Math.sin(a) * r, py, pz + Math.cos(a) * r, i * 1.9),
        0,
        0,
        0,
        w,
        0.2 + 0.1 * Math.cos(i * 2.9),
        w * 0.8,
        i % 3 ? '#8a857c' : '#6f6a62',
      );
    }
  }
  world.add(pv.mesh(areaMat, 0));
  // office with a glass front
  const [ox, oz] = YP(-12, -10),
    oy = tri(ox, oz) - 0.3,
    F2 = tf(ox, oy, oz, rot);
  q.box(F2, 0, 0, 0, 14, 3.8, 8, '#e6e3dc', '#55575a');
  q.box(F2, 0, 3.8, 0, 14.4, 0.45, 8.4, '#14325c');
  q.box(F2, 0, 0, 4.03, 1.4, 2.4, 0.1, '#2c3a44');
  for (const x of [-4.4, 4.4]) q.box(F2, x, 0.6, 4.03, 4.4, 2.2, 0.1, '#3c4e5a');
  sign(
    world,
    ['YES AUTOMOTIVE', 'OF IRONTON'],
    ...(() => {
      const [sx, sz] = YP(-12, -10 + 4.7);
      return [sx, tri(ox, oz) + 4.9, sz];
    })(),
    rot,
    7.2,
    1.6,
    { bg: '#14325c', fg: '#ffffff', em: 0.35 },
  );
  addOBB(ox, oz, rot, 7, 4, oy - 3, oy + 6);
  // roadside pole sign
  {
    const [sx, sz] = YP(-20, 14),
      sy = tri(sx, sz);
    for (const x of [-1.8, 1.8]) q.box(tf(sx, sy, sz, rot), x, 0, 0, 0.18, 5.2, 0.18, '#3a3d42');
    sign(world, ['YES', 'AUTOMOTIVE'], sx, sy + 5.6, sz, rot, 4.2, 1.8, { bg: '#f2c200', fg: '#14325c', em: 0.4 });
  }
  world.add(q.mesh(mat));
  for (const k in YS_CARS) ysStock(k);
}
// the vehicles for sale: [price, color, along the road, toward the road, turned, tag, tag color, tag height]
const YS_CARS = {
  hellbird: [YSA.price, YSA.col, 14, 5, 0.8, 'GRT HELLBIRD', '#ff3b30', 2.7],
  pamborini: [18000, '#8fce1f', 0, 10.4, 0.6, 'PAMBORINI', '#b8f03a', 2.4],
  ridgeback: [10000, '#e2570f', -15.4, 4.6, 0.55, 'RIDGEBACK HD', '#ffb03a', 3.5],
};
function ysStock(k) {
  const [price, col, a, b, turn, name, fg, ty] = YS_CARS[k],
    [x, z] = YP(a, b),
    rot = Math.atan2(-YSA.dz, YSA.dx),
    o = addCar(k, col, x, z, rot + turn, 0);
  o.forSale = 1;
  o.price = price;
  o.ys = 1;
  const tag = r => {
    return sign(world, ['$' + price.toLocaleString(), name], x, o.y + ty, z, r, 1.8, 0.8, {
      bg: '#14161a',
      fg,
      em: 0.45,
    });
  };
  o.tag = tag(rot);
  o.tagBack = tag(rot + PI);
  return o;
}
// where a bought car is parked: on the lot, nose to the road
function ysPark() {
  const [x, z] = YP(-2, 1);
  return [x, z, Math.atan2(-YSA.dz, YSA.dx)];
}
