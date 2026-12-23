// The Marion Pike car lot, car wash and your garage

// ---- car lot across Marion Pike from L&J's (placed from aerial photos), plus the car wash beside it
const LOT = { x: -750, z: 287, dx: 0.782, dz: -0.623 },
  WASH = { x: -699, z: 238 };
const SALE = [
  ['sedan', 650, '#22456e'],
  ['van', 900, '#e8e6e0'],
  ['pickup', 1250, '#7b1e1e'],
  ['suv', 1600, '#2c2f33'],
  ['muscle', 2400, '#c2410c'],
  ['sport', 3500, '#f2c200'],
  ['kestrel', 7000, '#c9ced4'],
  ['bnw', 6800, '#ecebe6'],
];
const garage = (() => {
  try {
    let g = JSON.parse(localStorage.gtaGarage || 'null');
    if (!Array.isArray(g)) {
      g = [];
      const o = JSON.parse(localStorage.gtaCar || 'null');
      if (o && o.k) g.push(o);
    }
    return g.filter(o => o && KINDS[o.k] && /^#[0-9a-f]{6}$/i.test(o.c)).slice(0, 30);
  } catch (e) {
    return [];
  }
})();
const saveGarage = () => {
  try {
    localStorage.gtaGarage = JSON.stringify(garage);
  } catch (e) {}
};
const SPAWN_CD = 180e3;
const spawnLeft = () => {
  let t = 0;
  try {
    t = +localStorage.gtaSpawnT || 0;
  } catch (e) {}
  return Math.max(0, t + SPAWN_CD - Date.now());
};
const mmss = ms => {
  const s = Math.ceil(ms / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
function spawnOwned(o) {
  if (S.wanted) {
    toast('You can’t call your car with the sheriff after you. Lose them first.', 2800);
    snd(220, 0.15, 'triangle', 0.06);
    return;
  }
  if (S.mode != 'walk') {
    toast('Get out and stand somewhere clear first.', 2500);
    return;
  }
  {
    const l = spawnLeft();
    if (l > 0) {
      toast(`You can call a car again in ${mmss(l)}.`, 2600);
      snd(220, 0.15, 'triangle', 0.06);
      return;
    }
  }
  try {
    localStorage.gtaSpawnT = String(Date.now());
  } catch (e) {}
  const old = cars.find(c => c.mine && c != S.car);
  if (old) {
    world.remove(old.m);
    cars.splice(cars.indexOf(old), 1);
  }
  const sx = Math.sin(S.yaw),
    cx = Math.cos(S.yaw);
  let x = S.x - cx * 3.8 - sx * 1.5,
    z = S.z + sx * 3.8 - cx * 1.5;
  for (let i = 0; i < 12; i++) {
    const q = hit(x, z, 2.4, ground(x, z));
    if (!q[2]) break;
    [x, z] = q;
  }
  const c = addCar(o.k, o.c, x, z, S.yaw + PI, 1);
  c.fuel = 100;
  dlg('menu', false);
  snd(520, 0.15);
  snd(780, 0.2);
  toast(`Your ${KINDS[o.k].n} is right beside you.`, 2500);
}
function garageUI() {
  if (!garage.length) {
    toast('You don’t own any cars yet. Visit the lot across from L&J’s.', 3500);
    return;
  }
  $('menub').innerHTML =
    `<h2>My cars</h2><p>${spawnLeft() > 0 ? `<b>Next car ready in ${mmss(spawnLeft())}.</b> You can call a car once every 3 minutes.` : 'Pick one to bring it right beside you. You can call a car once every 3 minutes.'}</p>` +
    garage
      .map(
        (o, i) =>
          `<div class="row"><span style="width:26px;height:26px;border-radius:6px;background:${o.c};box-shadow:inset 0 0 0 1px #0003;flex:none"></span><b>${(PAINT.find(p => p[1] == o.c) || ['Custom'])[0]} ${KINDS[o.k].n}</b><button class="q" style="width:auto;padding:0 14px;font-size:16px" data-i="${i}">Spawn</button></div>`,
      )
      .join('') +
    `<div class="act"><button id="ox">Close</button></div>`;
  $('menub')
    .querySelectorAll('[data-i]')
    .forEach(b => (b.onclick = () => spawnOwned(garage[+b.dataset.i])));
  $('ox').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
const PAINT = [
  ['Red', '#b3202a'],
  ['Blue', '#1d4ed8'],
  ['Navy', '#1e2a4a'],
  ['Black', '#1b1b1d'],
  ['White', '#ecebe6'],
  ['Silver', '#a7adb3'],
  ['Green', '#2f6b3c'],
  ['Yellow', '#f2c200'],
  ['Orange', '#e2570f'],
  ['Purple', '#5b2a86'],
  ['Teal', '#0f7c7c'],
  ['Pink', '#e05a95'],
];
const LP = (a, b) => [LOT.x + LOT.dx * a - LOT.dz * b, LOT.z + LOT.dz * a + LOT.dx * b]; // a along the road, b toward the road
function carLot() {
  const q = new G(),
    pv = new G();
  const C = [LP(-27, -18), LP(27, -18), LP(27, 14), LP(-27, 14)];
  drape(pv, C.flat(), '#5d5d5f', 0.06);
  const W = [
    [WASH.x - LOT.dx * 11 + LOT.dz * 6, WASH.z - LOT.dz * 11 - LOT.dx * 6],
    [WASH.x + LOT.dx * 11 + LOT.dz * 6, WASH.z + LOT.dz * 11 - LOT.dx * 6],
    [WASH.x + LOT.dx * 11 - LOT.dz * 10, WASH.z + LOT.dz * 11 + LOT.dx * 10],
    [WASH.x - LOT.dx * 11 - LOT.dz * 10, WASH.z - LOT.dz * 11 + LOT.dx * 10],
  ];
  drape(pv, W.flat(), '#5d5d5f', 0.06);
  for (let i = 0; i <= 6; i++) {
    const [a, b] = LP(-22.5 + i * 7.5, 9.8),
      [c, d] = LP(-22.5 + i * 7.5, 3.2);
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
  {
    const [px, pz] = LP(9, -6.5),
      py = tri(px, pz);
    const d1 = new T.Mesh(new T.CylinderGeometry(4.5, 4.6, 0.12, 40), new T.MeshLambertMaterial({ color: 0xd9d6cc }));
    d1.position.set(px, py + 0.02, pz);
    d1.receiveShadow = true;
    world.add(d1);
    const d2 = new T.Mesh(new T.CylinderGeometry(4.2, 4.2, 0.14, 40), new T.MeshLambertMaterial({ color: 0x26282c }));
    d2.position.set(px, py + 0.03, pz);
    d2.receiveShadow = true;
    world.add(d2);
    const ro = Math.atan2(-LOT.dz, LOT.dx) + PI / 2,
      [sx, sz] = LP(9, -11.6),
      sy = tri(sx, sz);
    sign(world, 'GORCHE 611', sx, sy + 3.2, sz, ro, 4.4, 0.8, { bg: '#14161a', fg: '#e8eef4', em: 0.4 });
    const F3 = tf(sx, sy, sz, ro);
    q.box(F3, -2, 0, -0.08, 0.12, 3.6, 0.12, '#3a3d42');
    q.box(F3, 2, 0, -0.08, 0.12, 3.6, 0.12, '#3a3d42');
  }
  {
    const [px, pz] = LP(21, -6.5),
      py = tri(px, pz);
    const d1 = new T.Mesh(new T.CylinderGeometry(4, 4.1, 0.12, 40), new T.MeshLambertMaterial({ color: 0xd9d6cc }));
    d1.position.set(px, py + 0.02, pz);
    d1.receiveShadow = true;
    world.add(d1);
    const d2 = new T.Mesh(new T.CylinderGeometry(3.7, 3.7, 0.14, 40), new T.MeshLambertMaterial({ color: 0x1d2a44 }));
    d2.position.set(px, py + 0.03, pz);
    d2.receiveShadow = true;
    world.add(d2);
    const ro = Math.atan2(-LOT.dz, LOT.dx) + PI / 2,
      [sx, sz] = LP(21, -11.2),
      sy = tri(sx, sz);
    sign(world, 'BNW L30', sx, sy + 3.2, sz, ro, 4, 0.8, { bg: '#f2f3f5', fg: '#1d2a44', em: 0.4 });
    const F3 = tf(sx, sy, sz, ro);
    q.box(F3, -1.8, 0, -0.08, 0.12, 3.6, 0.12, '#3a3d42');
    q.box(F3, 1.8, 0, -0.08, 0.12, 3.6, 0.12, '#3a3d42');
  }
  world.add(pv.mesh(areaMat, 0));
  // office
  const [ox, oz] = LP(-14, -9);
  const n = [-LOT.dz, LOT.dx],
    rot = Math.atan2(n[0], n[1]),
    F2 = tf(ox, tri(ox, oz) - 0.3, oz, rot);
  q.box(F2, 0, 0, 0, 14, 3.6, 8, '#d9d4c8', '#55575a');
  q.box(F2, 0, 3.6, 0, 14.4, 0.4, 8.4, '#1d4ed8');
  q.box(F2, 0, 0, 4.03, 1.2, 2.3, 0.1, '#33424c');
  for (const x of [-4.5, 4.5]) q.box(F2, x, 0.8, 4.03, 4, 1.6, 0.1, '#4a5c68');
  {
    const [sx, sz] = LP(-14, -9 + 4.6);
    sign(world, 'AUTO SALES', sx, tri(ox, oz) + 4.6, sz, rot, 7, 1.1, { bg: '#1d4ed8', fg: '#fff', em: 0.3 });
  }
  addOBB(ox, oz, rot, 7, 4, tri(ox, oz) - 3, tri(ox, oz) + 6);
  // pennant string along the front
  {
    const A = LP(-27, 13),
      B = LP(27, 13);
    for (const p of [A, B]) q.box(tf(p[0], tri(p[0], p[1]), p[1], 0), 0, 0, 0, 0.2, 6, 0.2, '#ddd');
    const y0 = tri(...A) + 5.8,
      y1 = tri(...B) + 5.8;
    for (let i = 0; i < 24; i++) {
      const t = i / 24,
        u = (i + 0.5) / 24,
        x = lerp(A[0], B[0], t),
        z = lerp(A[1], B[1], t),
        x2 = lerp(A[0], B[0], u),
        z2 = lerp(A[1], B[1], u),
        y = lerp(y0, y1, t) - Math.sin(t * PI) * 1.2;
      q.tri(
        [x, y, z],
        [x2, y - Math.sin(u * PI) * 0.0, z2],
        [(x + x2) / 2, y - 0.8, (z + z2) / 2],
        ['#b3202a', '#f2c200', '#1d4ed8'][i % 3],
      );
    }
  }
  // car wash: three open bays
  {
    const F3 = tf(WASH.x, tri(WASH.x, WASH.z) - 0.3, WASH.z, rot);
    q.box(F3, 0, 0, -3.5, 22, 4.4, 0.4, '#cfd3d6');
    for (const x of [-11, -3.7, 3.7, 11]) q.box(F3, x, 0, 0, 0.5, 4.4, 7, '#cfd3d6');
    q.box(F3, 0, 4.4, 0, 23, 0.5, 7.6, '#1d6fb8');
    sign(world, 'CAR WASH', WASH.x + n[0] * 3.9, tri(WASH.x, WASH.z) + 4.3, WASH.z + n[1] * 3.9, rot, 5, 0.9, {
      bg: '#1d6fb8',
      fg: '#fff',
      em: 0.3,
    });
    for (const x of [-11, -3.7, 3.7, 11]) {
      const c = Math.cos(rot),
        s1 = Math.sin(rot);
      addOBB(WASH.x + x * c, WASH.z - x * s1, rot, 0.3, 3.5, tri(WASH.x, WASH.z) - 3, tri(WASH.x, WASH.z) + 5);
    }
    addOBB(
      WASH.x - 3.5 * Math.sin(rot),
      WASH.z - 3.5 * Math.cos(rot),
      rot,
      11,
      0.3,
      tri(WASH.x, WASH.z) - 3,
      tri(WASH.x, WASH.z) + 5,
    );
  }
  world.add(q.mesh(mat));
}
function stock(i, k, price, col) {
  const [x, z] = i == 6 ? LP(9, -6.5) : i == 7 ? LP(21, -6.5) : LP(-18.75 + i * 7.5, 6.5),
    hd = Math.atan2(-LOT.dz, LOT.dx) + (i == 6 ? 0.75 : i == 7 ? -0.75 : 0),
    o = addCar(k, col, x, z, hd, 0);
  o.forSale = 1;
  o.price = price;
  o.slot = i;
  const tag = sign(world, ['$' + price.toLocaleString(), KINDS[k].n.toUpperCase()], 0, 0, 0, 0, 1.6, 0.8, {
    bg: '#fff',
    fg: '#14201a',
    em: 0.4,
  });
  o.tag = tag;
  tag.position.set(x, o.y + 2.6, z);
  tag.rotation.y = Math.atan2(-LOT.dz, LOT.dx);
  o.tagBack = sign(world, ['$' + price.toLocaleString(), KINDS[k].n.toUpperCase()], 0, 0, 0, 0, 1.6, 0.8, {
    bg: '#fff',
    fg: '#14201a',
    em: 0.4,
  });
  o.tagBack.position.set(x, o.y + 2.6, z);
  o.tagBack.rotation.y = o.tag.rotation.y + PI;
  return o;
}
