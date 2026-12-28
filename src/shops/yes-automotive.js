// Yes Automotive of Ironton

// ---- Yes Automotive of Ironton, 3215 South 3rd Street: a small used-car lot with the Hellbird on a turntable the Ridgeback on a dirt pad the Pamborini on a lit stand up front and the Rugatti under its own name board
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
  // the showroom stands: Hellbird, Pamborini (front and center) and the Ridgeback's packed dirt ringed with rocks
  carStand(...YP(14, 5), 4.3, '#1a1a1c', '#d9d6cc', '#a9a69c');
  carStand(...YP(0, 10.4), 3.8, '#f0eee8', '#b8f03a', '#8fbf2a');
  carStand(...YP(7.5, -9), 4, '#1b2338', '#d8b45a', '#b08d3c');
  {
    const [px, pz] = YP(-15.4, 4.6);
    carStand(px, pz, 4.2, '#7a5c3e', '#6e5237', '#64492f');
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * PI * 2,
        r = 4.72 + 0.1 * Math.sin(i * 5.3),
        w = 0.34 + 0.14 * Math.sin(i * 3.7);
      q.box(
        tf(px + Math.sin(a) * r, tri(px + Math.sin(a) * r, pz + Math.cos(a) * r), pz + Math.cos(a) * r, i * 1.9),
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
  signBoard(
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
  // the Rugatti's name board, behind its stand
  {
    const [sx, sz] = YP(7.5, -15),
      sy = tri(sx, sz);
    for (const x of [-2.6, 2.6]) q.box(tf(sx, sy - 0.3, sz, rot), x, 0, 0, 0.2, 3.6, 0.2, '#3a3d42');
    signBoard(['RUGATTI'], sx, sy + 3.5, sz, rot, 6.4, 1.3, { bg: '#1b2338', fg: '#e9c66a', em: 0.4 });
    addOBB(sx, sz, rot, 2.8, 0.15, sy - 1, sy + 4.3);
  }
  // roadside pole sign
  {
    const [sx, sz] = YP(-20, 14),
      sy = tri(sx, sz);
    for (const x of [-1.8, 1.8]) q.box(tf(sx, sy, sz, rot), x, 0, 0, 0.18, 5.2, 0.18, '#3a3d42');
    signBoard(['YES', 'AUTOMOTIVE'], sx, sy + 5.6, sz, rot, 4.2, 1.8, { bg: '#f2c200', fg: '#14325c', em: 0.4 });
  }
  world.add(q.mesh(mat));
  for (const k in YS_CARS) ysStock(k);
}
// the vehicles for sale: [price, color, along the road, toward the road, turned, tag, tag color, tag height]
const YS_CARS = {
  hellbird: [YSA.price, YSA.col, 14, 5, 0.8, 'GRT HELLBIRD', '#ff3b30', 2.7],
  pamborini: [18000, '#8fce1f', 0, 10.4, 0.6, 'PAMBORINI LEVENTADOR', '#b8f03a', 2.4],
  rugatti: [30000, '#1f57c8', 7.5, -9, 0.55, 'RUGATTI TELRON', '#e9c66a', 2.4],
  ridgeback: [10000, '#e2570f', -15.4, 4.6, 0.55, 'RIDGEBACK HD', '#ffb03a', 3.5],
};
function ysStock(k) {
  const [price, col, a, b, turn, name, fg, ty] = YS_CARS[k],
    [x, z] = YP(a, b),
    o = addCar(k, col, x, z, Math.atan2(-YSA.dz, YSA.dx) + turn, 0);
  o.forSale = 1;
  o.price = price;
  o.ys = 1;
  carTag(o, name, ty, { bg: '#14161a', fg, em: 0.45 }, 1.8);
  return o;
}
// where a bought car is parked: on the lot, nose to the road
function ysPark() {
  const [x, z] = YP(-2, 1);
  return [x, z, Math.atan2(-YSA.dz, YSA.dx)];
}
