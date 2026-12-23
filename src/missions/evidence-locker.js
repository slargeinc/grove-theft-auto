// Mission 4: Evidence Locker, and lockpicking

// ---- McGuire jobs 4 and 5: "Evidence Locker" (the police station on Hamilton Street) and "Hold the Corner" (Lane & Memorial)
// REAL.m 6 = job 3 done (cooldown), 7 = evidence locker active, 8 = done (cooldown), 9 = hold the corner active, 10 = done
// S.evid = carrying McGuire's bag from the evidence locker (S.evc = nobody saw you), S.cornWon = held the corner, waiting on pay
const PD = { cx: 344, cz: -62, w: 34, d: 14, y: 0 },
  PD_BD = { x: 352, z: -70.4 },
  PD_FD = { x: 344, z: -51.4 };
const PDV = {
  g: [],
  key: 0,
  open: 0,
  alarm: 0,
  t: 0,
  cdet: 0,
  det: 0,
  ring: 0,
  cage: null,
  camG: null,
  cone: null,
  ex: 0,
};
// the station: a stone-and-brick courthouse with a columned front on Hamilton Street, staff door out back by the park
function pdBuild() {
  const { cx, cz, w, d } = PD;
  let y0 = -1e9;
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
    [0, 0],
  ])
    y0 = Math.max(y0, ground(cx + (a * w) / 2, cz + (b * d) / 2));
  PD.y = y0;
  const q = new G(),
    f = tf(cx, y0, cz, 0),
    brick = '#97543f',
    stone = '#cfc7b6',
    trim = '#ebe5d6',
    glass = '#2b3846';
  q.box(f, 0, -3, 0, w, 10.4, d, brick);
  q.box(f, 0, -3, 0, w + 0.3, 3.7, d + 0.3, stone);
  q.box(f, 0, 3.55, 0, w + 0.2, 0.3, d + 0.2, stone);
  q.box(f, 0, 7.2, 0, w + 0.6, 0.5, d + 0.6, trim);
  q.box(f, 0, 7.7, 0, w - 1, 0.35, d - 1, '#55575a');
  // windows, two floors, all four sides (gaps for the portico and the back door)
  const win = (x, y, z, face) => {
    const fw = face == 'x' ? 0.1 : 1.3,
      fd = face == 'x' ? 1.3 : 0.1;
    q.box(f, x, y, z, fw, 1.9, fd, glass);
    q.box(f, x, y - 0.12, z, face == 'x' ? 0.2 : 1.6, 0.12, face == 'x' ? 1.6 : 0.2, trim);
    q.box(f, x, y + 1.9, z, face == 'x' ? 0.18 : 1.5, 0.18, face == 'x' ? 1.5 : 0.18, trim);
  };
  for (const x of [-15, -12, -9, -6.5, 6.5, 9, 12, 15])
    for (const y of [1.1, 4.4]) {
      win(x, y, d / 2 + 0.05, 'z');
      if (!(y < 2 && Math.abs(x - 8) < 1.6)) win(x, y, -d / 2 - 0.05, 'z');
    }
  for (const z of [-4, 0, 4])
    for (const y of [1.1, 4.4]) {
      win(-w / 2 - 0.05, y, z, 'x');
      win(w / 2 + 0.05, y, z, 'x');
    }
  // columned portico with steps and a pediment
  q.box(f, 0, -3, 8.3, 10.6, 3.3, 2.6, stone);
  q.box(f, 0, -3, 9.9, 10.6, 3.05, 0.8, stone);
  q.box(f, 0, -3, 10.6, 10.6, 2.85, 0.7, stone);
  for (const x of [-4.2, -1.45, 1.45, 4.2]) {
    q.box(f, x, 0.3, 8.9, 0.6, 6.1, 0.6, trim);
    q.box(f, x, 0.3, 8.9, 0.8, 0.25, 0.8, trim);
    q.box(f, x, 6.15, 8.9, 0.85, 0.3, 0.85, trim);
  }
  q.box(f, 0, 6.45, 8.3, 11, 0.75, 2.6, trim);
  q.tri(f(-5.6, 7.2, 9.6), f(5.6, 7.2, 9.6), f(0, 9.1, 9.6), trim);
  q.tri(f(5.6, 7.2, 7), f(-5.6, 7.2, 7), f(0, 9.1, 7), trim);
  q.quad(f(-5.8, 7.15, 9.7), f(-5.8, 7.15, 6.9), f(0, 9.2, 6.9), f(0, 9.2, 9.7), '#6a6c70');
  q.quad(f(0, 9.2, 9.7), f(0, 9.2, 6.9), f(5.8, 7.15, 6.9), f(5.8, 7.15, 9.7), '#6a6c70');
  // front doors (locked at night) with blue lamps
  q.box(f, 0, 0.25, d / 2 + 0.04, 2.6, 3.1, 0.1, trim);
  for (const s of [-1, 1]) {
    q.box(f, s * 0.6, 0.3, d / 2 + 0.08, 1.1, 2.8, 0.08, '#3a281b');
    q.box(f, s * 0.6, 1.5, d / 2 + 0.13, 0.7, 1.1, 0.02, '#7fa3bd');
    q.box(f, s * 0.12, 1.3, d / 2 + 0.14, 0.05, 0.3, 0.05, '#d4bd72');
  }
  for (const s of [-1, 1]) {
    q.box(f, s * 1.75, 2.3, d / 2 + 0.12, 0.34, 0.5, 0.22, '#2f6fe0');
    q.box(f, s * 1.75, 2.8, d / 2 + 0.12, 0.2, 0.1, 0.15, '#1b1b1d');
  }
  // flagpole and a flag
  q.box(f, -8, -0.2, d / 2 + 5, 0.14, 9.4, 0.14, '#c8ccd0');
  q.box(f, -7.25, 7.6, d / 2 + 5, 1.4, 0.9, 0.05, '#b3202a');
  for (const y of [7.75, 8.05, 8.35]) q.box(f, -7.25, y, d / 2 + 5.03, 1.4, 0.13, 0.02, '#f4f2ec');
  q.box(f, -7.62, 8.0, d / 2 + 5.06, 0.66, 0.5, 0.02, '#24345e');
  // staff door out back, a light and a dumpster
  q.box(f, 8, -0.3, -d / 2 - 1.2, 3, 0.3, 2.4, '#a5a198');
  q.box(f, 8, 0, -d / 2 - 0.05, 1.4, 2.5, 0.12, '#8f949a');
  q.box(f, 8, 0, -d / 2 - 0.1, 1.12, 2.25, 0.06, '#59616a');
  q.box(f, 7.65, 1.1, -d / 2 - 0.15, 0.06, 0.2, 0.06, '#cfd3d6');
  q.box(f, 8, 2.75, -d / 2 - 0.18, 0.4, 0.22, 0.25, '#f5e7a3');
  q.box(f, 12.5, 0, -d / 2 - 1.6, 2.2, 1.3, 1.3, '#2f5f3a');
  q.box(f, 12.5, 1.3, -d / 2 - 1.6, 2.3, 0.1, 1.4, '#244a2d');
  world.add(q.mesh(mat));
  {
    const p = f(0, 6.62, 9.62);
    sign(world, 'COAL GROVE POLICE', p[0], p[1], p[2], 0, 7.4, 0.62, { bg: '#ebe5d6', fg: '#1e2a4a' });
  }
  {
    const p = f(-11, 6.1, d / 2 + 0.12);
    sign(world, 'COURTHOUSE', p[0], p[1], p[2], 0, 5.6, 0.62, { bg: '#ebe5d6', fg: '#3a281b' });
  }
  {
    const p = f(11, 6.1, d / 2 + 0.12);
    sign(world, 'POLICE DEPT.', p[0], p[1], p[2], 0, 5.6, 0.62, { bg: '#ebe5d6', fg: '#1e2a4a' });
  }
  {
    const p = f(8, 2.95, -d / 2 - 0.2);
    sign(world, 'STAFF ONLY', p[0], p[1], p[2], PI, 1.5, 0.32, { bg: '#b3202a', fg: '#fff' });
  }
  addOBB(cx, cz, 0, w / 2, d / 2, y0 - 3, y0 + 9.5);
  for (const x of [-4.2, -1.45, 1.45, 4.2]) addOBB(cx + x, cz + 8.9, 0, 0.3, 0.3, y0 - 1, y0 + 6);
  addOBB(cx + 12.5, cz - d / 2 - 1.6, 0, 1.1, 0.65, y0 - 1, y0 + 1.4);
  addOBB(cx - 8, cz + d / 2 + 5, 0, 0.1, 0.1, y0 - 1, y0 + 9);
  // a cruiser parked on the west side
  try {
    const m = copMesh(),
      x = cx - w / 2 - 4.5,
      z = cz + 2,
      y = ground(x, z);
    m.position.set(x, y + 0.06, z);
    m.rotation.y = PI;
    world.add(m);
    addOBB(x, z, PI, 1, 2.4, y - 2, y + 2);
  } catch (e) {}
}
// no house to sleep in yet? let the player lie low behind the station until the night shift
function pdWaitUI() {
  if (S.wanted) {
    toast('Not with the sheriff on you. Lose them first.', 2600);
    return;
  }
  $('menub').innerHTML =
    `<h2>Back door</h2><p>It’s ${clock()}. The station’s full of officers right now. They thin out after 10 PM.</p><div class="act"><button id="pw1" class="p">Wait until 10 PM</button><button id="pw2">Never mind</button></div>`;
  $('pw1').onclick = () => {
    if (S.wanted) {
      dlg('menu', false);
      return;
    }
    if (!clockSkip(22, 'waited until 10 PM')) {
      dlg('menu', false);
      return;
    }
    dlg('menu', false);
    snd(330, 0.3);
    hud();
    toast('You lie low behind the station until the night shift. It’s 10 PM. Pick the lock.', 3600);
  };
  $('pw2').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
function pdOffer() {
  if (S.mode != 'walk') return null;
  if (Math.hypot(S.x - PD_FD.x, S.z - PD_FD.z) < 2.6)
    return [
      'Try the front door',
      () =>
        toast(
          night()
            ? 'Locked. A sign says the front desk closes at 10 PM.'
            : '“Coal Grove Police. Can I help you?” You keep walking.',
          2600,
        ),
    ];
  if (Math.hypot(S.x - PD_BD.x, S.z - PD_BD.z) > 2.4) return null;
  if (REAL.m != 7 || S.evid) return ['Try the back door', () => toast('Staff only. It’s locked.', 2000)];
  return [
    'Pick the back door lock',
    () => {
      if (!night()) {
        pdWaitUI();
        return;
      }
      if (S.wanted) {
        toast('Not with the sheriff on you. Lose them first.', 2600);
        return;
      }
      lockpickUI(pdEnter);
    },
  ];
}
// inside: rear hallway (back door), sergeant's office, squad room with the holding cell, front lobby, evidence room behind a cage
const PDW = [
  [-9, 3, -6.8, 3],
  [-5.2, 3, 4.2, 3],
  [5.8, 3, 9, 3],
  [-3, 3, -3, -0.2],
  [-3, -1.8, -3, -3],
  [-9, -3, -0.8, -3],
  [0.8, -3, 9, -3],
  [-2, -3, -2, -4.2],
  [-2, -5.8, -2, -7],
];
const PDBARS = [
    [6, 0, 9, 0],
    [6, 0, 6, -3],
  ],
  PDCAGE = [-2, -4.2, -2, -5.8];
// officer 1 starts at the far east end of the back hallway and sweeps it past the back door, so the player has a few seconds to slip out of the hall before he gets there
const PDPATH = [
  [
    [8.2, 5.2],
    [1.2, 5.0],
    [-4, 5.1],
    [-6, 4.1],
    [-6, 2.2],
    [-6.4, 1.4],
    [-6.2, -0.4],
    [-3, -1],
    [1, 0.1],
    [5, 1.6],
    [5, 4.3],
  ],
  [
    [4.5, -5.95],
    [1.2, -5.6],
    [0, -2.1],
    [2.8, -0.5],
    [0, -2.1],
    [1.2, -5.6],
  ],
];
const PDWAIT = [
  [2.2, 1.8, 0, 0, 0, 3.2, 0, 0, 1.4, 0, 0],
  [2.8, 0.6, 0, 1.6, 0, 0.6],
];
function segX(a, b, c, d2, p, q, r, s) {
  const den = (c - a) * (s - q) - (d2 - b) * (r - p);
  if (Math.abs(den) < 1e-9) return false;
  const t = ((p - a) * (s - q) - (q - b) * (r - p)) / den,
    u = ((p - a) * (d2 - b) - (q - b) * (c - a)) / den;
  return t > 0 && t < 1 && u > 0 && u < 1;
}
function pdBlocked(ax, az, bx, bz) {
  for (const w of PDW) if (segX(ax, az, bx, bz, w[0], w[1], w[2], w[3])) return true;
  return false;
}
function pdObs() {
  const o = []; // wall pieces overlap a little at their ends, so there's no seam to squeeze through where two meet (like the cage door and the wall beside it)
  const seg = w => {
    const x = (w[0] + w[2]) / 2,
      z = (w[1] + w[3]) / 2;
    o.push(
      w[0] == w[2] ? [x, z, 0.14, Math.abs(w[3] - w[1]) / 2 + 0.2] : [x, z, Math.abs(w[2] - w[0]) / 2 + 0.2, 0.14],
    );
  };
  for (const w of PDW) seg(w);
  for (const w of PDBARS) seg(w);
  if (!PDV.open) seg(PDCAGE);
  for (const b of PDV.furn) o.push(b);
  return o;
}
function pdEnter() {
  S.place = 'pd';
  S.mode = 'in';
  room.clear();
  const w = 18,
    d = 14,
    Hh = 3.1,
    q = new G(),
    f = tf(0, 0, 0, 0),
    furn = [],
    ob = (x, z, hw, hd) => furn.push([x, z, hw, hd]);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const x = -w / 2 + i,
        z = -d / 2 + j;
      q.quad([x, 0, z + 1], [x + 1, 0, z + 1], [x + 1, 0, z], [x, 0, z], (i + j) % 2 ? '#8d9096' : '#9ea1a6');
      q.quad([x, Hh, z], [x + 1, Hh, z], [x + 1, Hh, z + 1], [x, Hh, z + 1], '#d8d8d2');
    }
  const wall = '#c9cdbf',
    wc = '#b9bdb0';
  q.box(f, 0, 0, -d / 2 - 0.1, w, Hh, 0.2, wall);
  q.box(f, 0, 0, d / 2 + 0.1, w, Hh, 0.2, wall);
  q.box(f, -w / 2 - 0.1, 0, 0, 0.2, Hh, d, wall);
  q.box(f, w / 2 + 0.1, 0, 0, 0.2, Hh, d, wall);
  for (const s of PDW) {
    const x = (s[0] + s[2]) / 2,
      z = (s[1] + s[3]) / 2;
    s[0] == s[2]
      ? q.box(f, x, 0, z, 0.16, Hh, Math.abs(s[3] - s[1]), wc)
      : q.box(f, x, 0, z, Math.abs(s[2] - s[0]), Hh, 0.16, wc);
  }
  // headers over the doorways
  for (const [x, z, a] of [
    [-6, 3, 0],
    [5, 3, 0],
    [0, -3, 0],
    [-3, -1, 1],
  ])
    a ? q.box(f, x, 2.3, z, 0.16, Hh - 2.3, 1.6, wc) : q.box(f, x, 2.3, z, 1.6, Hh - 2.3, 0.16, wc);
  // back door and the locked front doors
  q.box(f, 0, 0, d / 2 - 0.04, 1.2, 2.3, 0.08, '#59616a');
  q.box(f, 4, 0, -d / 2 + 0.04, 2.2, 2.5, 0.08, '#3a281b');
  q.box(f, 4, 1.3, -d / 2 + 0.08, 1.6, 0.8, 0.02, '#1b2633');
  // holding cell bars
  for (let x = 6; x <= 9; x += 0.3) q.box(f, x, 0, 0, 0.05, Hh, 0.05, '#444');
  for (let z = 0; z >= -3; z -= 0.3) q.box(f, 6, 0, z, 0.05, Hh, 0.05, '#444');
  q.box(f, 8, 0, -2.4, 1.6, 0.45, 0.6, '#6b6f75');
  {
    const p = person('#d9822b', '#6b4a2a');
    p.position.set(7.8, 0, -1.6);
    p.rotation.y = -0.6;
    room.add(p);
    PDV.inm = p;
  }
  // evidence cage door (opens with the keycard)
  const cg = new G(),
    cf = tf(0, 0, 0, 0);
  for (let z = -4.2; z >= -5.8; z -= 0.25) cg.box(cf, -2, 0, z, 0.05, 2.6, 0.05, '#5d6168');
  cg.box(cf, -2, 1.1, -5, 0.06, 0.08, 1.6, '#5d6168');
  cg.box(cf, -2, 2.5, -5, 0.06, 0.08, 1.6, '#5d6168');
  cg.box(cf, -1.95, 1.1, -4.4, 0.08, 0.14, 0.1, '#c9a227');
  const cage = cg.mesh(mat);
  room.add(cage);
  PDV.cage = cage;
  // sergeant's office: desk with the keycard, cabinets, a flag
  q.box(f, -7, 0, -1.4, 1.8, 0.76, 0.9, '#6b4a33');
  q.box(f, -7, 0.76, -1.4, 1.9, 0.05, 0.95, '#4a3424');
  q.box(f, -7.3, 0.81, -1.5, 0.5, 0.32, 0.05, '#1d2733');
  ob(-7, -1.4, 0.95, 0.5);
  const kc = new G(),
    kf = tf(0, 0, 0, 0);
  kc.box(kf, -6.4, 0.82, -1.25, 0.22, 0.02, 0.14, '#f2f2f2');
  kc.box(kf, -6.4, 0.835, -1.25, 0.08, 0.01, 0.1, '#2f6fe0');
  const key = kc.mesh(mat);
  room.add(key);
  PDV.keyM = key;
  for (let i = 0; i < 3; i++) {
    q.box(f, -8.65, 0, 1.9 - i * 0.65, 0.6, 1.35, 0.6, '#7d8288');
    ob(-8.65, 1.9 - i * 0.65, 0.32, 0.32);
  }
  q.box(f, -3.4, 0, -2.6, 0.06, 2.3, 0.06, '#c9a227');
  q.box(f, -3.35, 1.6, -2.6, 0.04, 0.55, 0.32, '#24345e');
  // squad room desks, a coffee station, a whiteboard
  for (const [x, z] of [
    [-0.6, 1.2],
    [2.4, 1.2],
    [2.6, -1.7],
  ]) {
    q.box(f, x, 0, z, 1.6, 0.75, 0.8, '#5d6b78');
    q.box(f, x, 0.75, z, 1.7, 0.05, 0.85, '#3f4a55');
    q.box(f, x + 0.3, 0.8, z - 0.1, 0.5, 0.33, 0.05, '#1d2733');
    ob(x, z, 0.85, 0.45);
  }
  q.box(f, 4.6, 0, 2.55, 1.2, 0.95, 0.5, '#4a3424');
  q.box(f, 4.4, 0.95, 2.6, 0.3, 0.4, 0.3, '#222');
  ob(4.6, 2.55, 0.6, 0.28);
  q.box(f, -2.85, 1, 1.4, 0.06, 1.1, 1.8, '#f4f4f0');
  // front lobby: front desk, bench
  q.box(f, 4.5, 0, -5, 3, 1.05, 0.7, '#6b4a33');
  q.box(f, 4.5, 1.05, -5, 3.1, 0.05, 0.8, '#d8d2c4');
  ob(4.5, -5, 1.55, 0.4);
  q.box(f, 7.6, 0, -6.55, 2, 0.45, 0.55, '#2f4a6b');
  ob(7.6, -6.55, 1, 0.3);
  // evidence room: shelves of boxes, the locker
  for (let i = 0; i < 3; i++) {
    q.box(f, -8.6, 0, -3.8 - i * 1, 0.7, 2.2, 0.9, '#6d6f73');
    for (const y of [0.5, 1.25, 1.9]) q.box(f, -8.55, y, -3.8 - i * 1, 0.5, 0.32, 0.5, '#b8925a');
    ob(-8.6, -3.8 - i * 1, 0.38, 0.48);
  }
  q.box(f, -6.2, 0, -6.55, 1.4, 2, 0.7, '#4c545c');
  q.box(f, -6.2, 0.1, -6.18, 1.25, 1.8, 0.04, '#5d6770');
  q.box(f, -5.7, 1, -6.15, 0.06, 0.3, 0.06, '#c9c9c9');
  ob(-6.2, -6.55, 0.72, 0.38);
  // hallway lockers
  for (let i = 0; i < 6; i++) {
    q.box(f, -8.3 + i * 0.62, 0, 6.62, 0.58, 1.9, 0.5, '#3f5b7a');
    ob(-8.3 + i * 0.62, 6.62, 0.31, 0.27);
  }
  room.add(q.mesh(mat, 0, 0));
  {
    const p = f(-6.2, 1.74, -6.1);
    sign(room, 'EVIDENCE', p[0], p[1], p[2], 0, 1.1, 0.22, { bg: '#f2c400', fg: '#111' });
  }
  room.add(new T.HemisphereLight(0x8090b0, 0x303038, 0.95));
  for (const [x, z] of [
    [0, 5],
    [-6, 5],
    [6, 5],
    [-6, 0],
    [2, 0],
    [3, -5],
    [-6, -5],
  ]) {
    const p = new T.PointLight(0xd8e4ff, 6, 9, 1.4);
    p.position.set(x, Hh - 0.3, z);
    room.add(p);
  }
  // camera in the lobby corner, sweeping the front hall
  const cone = new T.Mesh(
    new T.ConeGeometry(2.4, 7.5, 20, 1, true),
    new T.MeshBasicMaterial({
      color: 0xff3030,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  cone.geometry.translate(0, -3.75, 0);
  cone.geometry.rotateX(-PI / 2);
  const camG = new T.Group();
  camG.position.set(8.7, 2.7, -6.7);
  camG.add(cone);
  room.add(camG);
  {
    const c2 = new G(),
      c2f = tf(0, 0, 0, 0);
    c2.box(c2f, 8.7, 2.7, -6.7, 0.3, 0.25, 0.3, '#2a2a2a');
    room.add(c2.mesh(mat));
  }
  PDV.furn = furn;
  Object.assign(PDV, {
    g: [],
    key: 0,
    open: 0,
    alarm: 0,
    at: 0,
    t: 0,
    cdet: 0,
    det: 0,
    ring: 0,
    camG,
    cone,
    ex: 0,
    nag: 0,
    yell: 0,
  });
  // two night-shift officers with flashlights
  for (let k = 0; k < 2; k++) {
    const st = PDPATH[k][0],
      o = addFoe(st[0], st[1], { x: st[0], z: st[1] }, { gang: { n: 'Officer' }, yelled: 1 }, false, true, {
        n: 'Officer',
        shirt: '#1e2d52',
        hat: '#101a33',
      });
    o.st = 'patrol';
    o.max = o.hp = 90;
    o.dmg = 16;
    o.spd = 4.5;
    o.wind = 0.5;
    o.loot = 0;
    o.wp = 1;
    o.wait = k == 0 ? 0.6 : 0;
    o.h = k == 0 ? -PI / 2 : o.h;
    o.det = 0;
    o.k = k;
    giveBaton(o);
    const fl = new T.Mesh(
      new T.ConeGeometry(1.7, 6, 16, 1, true),
      new T.MeshBasicMaterial({
        color: 0xfff2b0,
        transparent: true,
        opacity: 0.09,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    fl.geometry.translate(0, -3, 0);
    fl.geometry.rotateX(-PI / 2);
    fl.position.y = 1.35;
    o.m.o.add(fl);
    o.fl = fl;
    PDV.g.push(o);
  }
  RM = { w, d, obs: pdObs(), seats: [], clerk: new T.Object3D(), cx: 99, cz: 99 };
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = d / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  toast(
    'You’re in. One officer walks between the sergeant’s office and the squad room, one works the front desk, and a camera watches the front hall. The keycard is in the sergeant’s office. Wait for your moment.',
    6000,
  );
}
function pdAlarm(why) {
  if (PDV.alarm) return;
  PDV.alarm = 1;
  S.evc = 0;
  toast(`${why} ALARM! Grab the bag if you can and get out the back.`, 4200);
  snd(700, 0.4, 'sawtooth', 0.08);
  for (const o of PDV.g)
    if (o.st == 'patrol') {
      o.st = 'chase';
      if (o.fl) o.fl.visible = false;
    }
}
function pdTick(dt) {
  if (S.place != 'pd' || S.mode != 'in') {
    pdUI();
    return;
  }
  const v = PDV;
  v.t += dt;
  const PX = S.ix,
    PZ = S.iz;
  let worst = 0;
  for (const o of v.g) {
    if (o.st == 'ko') {
      if (o.fl) o.fl.visible = false;
      continue;
    }
    if (o.st == 'patrol') {
      const P = PDPATH[o.k],
        t = P[o.wp],
        dx = t[0] - o.x,
        dz = t[1] - o.z,
        dd = Math.hypot(dx, dz);
      if (o.wait > 0) o.wait -= dt;
      else if (dd < 0.12) {
        o.wait = PDWAIT[o.k][o.wp] || 0;
        o.wp = (o.wp + 1) % P.length;
      } else {
        const sp = 1.25 * dt;
        o.x += (dx / dd) * Math.min(sp, dd);
        o.z += (dz / dd) * Math.min(sp, dd);
        o.h = Math.atan2(dx, dz);
      }
      if (o.wait > 0 && o.wait < 1.2) o.h += Math.sin(v.t * 2 + o.k) * dt * 0.9;
      const ex = PX - o.x,
        ez = PZ - o.z,
        ed = Math.hypot(ex, ez),
        fwd = (ex * Math.sin(o.h) + ez * Math.cos(o.h)) / (ed || 1),
        sees = v.t > 4 && !pdBlocked(o.x, o.z, PX, PZ) && ((ed < 5.5 && fwd > 0.72) || ed < 1.1);
      o.det = sees ? o.det + dt * (ed < 2.5 ? 1.5 : 0.75) : Math.max(0, o.det - dt * 0.6);
      o.m.bang.visible = o.det > 0.15;
      worst = Math.max(worst, o.det);
      if (o.det >= 1) {
        pdAlarm('An officer spotted you!');
        break;
      }
    } else if (!v.alarm) pdAlarm('An officer hit his radio!');
  }
  v.det = worst;
  v.camG.rotation.y = -1.75 + Math.sin(v.t * 0.6) * 0.6;
  v.cone.visible = !v.alarm;
  if (!v.alarm) {
    const cx = PX - 8.7,
      cz = PZ + 6.7,
      cd = Math.hypot(cx, cz),
      dir = v.camG.rotation.y,
      dot = (cx * Math.sin(dir) + cz * Math.cos(dir)) / (cd || 1),
      seen = cd < 7.5 && dot > 0.93 && !pdBlocked(8.7, -6.7, PX, PZ);
    v.cdet = seen ? v.cdet + dt : Math.max(0, v.cdet - dt * 0.6);
    if (seen && v.cdet > 0.25 && v.t - v.nag > 2) {
      v.nag = v.t;
      toast('The camera is on you. Move!', 1200);
      snd(900, 0.06, 'square', 0.05);
    }
    if (v.cdet >= 1) pdAlarm('The camera caught you!');
  }
  if (PDV.inm) PDV.inm.rotation.y = Math.atan2(PX - 7.8, PZ + 1.6);
  if (v.alarm) {
    v.at = (v.at || 0) + dt;
    const gap = v.at < 2.5 ? 0.7 : 5;
    if (v.t - v.ring > gap) {
      v.ring = v.t;
      snd(1150, 0.16, 'square', v.at < 2.5 ? 0.022 : 0.01);
      setTimeout(() => snd(950, 0.16, 'square', v.at < 2.5 ? 0.022 : 0.01), 220);
    }
  }
  pdUI();
}
function pdUI() {
  let b = $('pdb');
  const on = S.place == 'pd' && S.mode == 'in' && !PDV.alarm;
  if (!b) {
    if (!on) return;
    b = document.createElement('div');
    b.id = 'pdb';
    b.style.cssText =
      'position:fixed;top:calc(env(safe-area-inset-top,0px) + 126px);left:12px;width:min(320px,calc(100vw - 154px));z-index:12;background:#0b1424cc;color:#fff;border-radius:10px;padding:7px 10px;font:800 13px/1.2 system-ui,sans-serif;pointer-events:none';
    b.innerHTML =
      '<div id="pdbt">Unseen</div><div style="height:8px;margin-top:5px;border-radius:4px;background:#ffffff33;overflow:hidden"><div id="pdbf" style="height:100%;width:0;background:#f2c400"></div></div>';
    document.body.appendChild(b);
  }
  b.style.display = on ? 'block' : 'none';
  if (!on) return;
  const lv = Math.max(PDV.det, PDV.cdet);
  $('pdbf').style.width = Math.min(100, lv * 100) + '%';
  $('pdbf').style.background = lv > 0.6 ? '#e2412f' : '#f2c400';
  $('pdbt').textContent =
    (lv > 0.15 ? 'Someone’s noticing you…' : 'Unseen') +
    '  ·  ' +
    (S.evid
      ? 'Bag: got it. Get out the back.'
      : PDV.open
        ? 'Cage open. Get the bag from the locker.'
        : PDV.key
          ? 'Keycard: got it'
          : 'Find the keycard');
}
function pdAction() {
  const x = S.ix,
    z = S.iz,
    v = PDV;
  if (!v.key && Math.hypot(x + 6.6, z + 1.3) < 1.5)
    return [
      'Grab the keycard',
      () => {
        v.key = 1;
        if (v.keyM) v.keyM.visible = false;
        snd(1200, 0.06, 'square', 0.06);
        toast('Got the keycard. The evidence cage is off the front hall.', 2600);
      },
    ];
  if (!v.open && Math.abs(x + 1.7) < 1.2 && Math.abs(z + 5) < 1.2)
    return v.key
      ? [
          'Swipe the keycard',
          () => {
            v.open = 1;
            if (v.cage) v.cage.visible = false;
            RM.obs = pdObs();
            snd(1500, 0.08, 'square', 0.06);
            setTimeout(() => snd(600, 0.15, 'triangle', 0.06), 120);
            toast('Beep. The cage swings open.', 2000);
          },
        ]
      : ['The cage is locked', () => toast('It takes a keycard. The sergeant keeps one in his office.', 2600)];
  if (v.open && !S.evid && Math.hypot(x + 6.2, z + 5.9) < 1.4)
    return [
      'Open the evidence locker',
      () => {
        S.evid = 1;
        S.evc = v.alarm ? 0 : 1;
        realSave();
        snd(990, 0.2);
        setTimeout(() => snd(1320, 0.25), 140);
        toast('McGuire’s bag: a stack of cash and a beat-up ledger. Now get out the back.', 3600);
      },
    ];
  if (Math.hypot(x - 7.8, z + 1.6) < 2.2 && !v.yell)
    return [
      'Talk to the guy in the cell',
      () => {
        v.yell = 1;
        toast('Guy in the cell: “Psst. Bust me out and I won’t say nothing.” You don’t have the key.', 3200);
      },
    ];
  if (z > d2PD() - 1.9 && Math.abs(x) < 1.6) return ['Slip out the back door', pdLeave];
  return null;
}
const d2PD = () => 7;
function pdLeave() {
  for (const f of FOES.filter(f => f.room)) foeRemove(f);
  PDV.g = [];
  S.mode = 'walk';
  S.place = null;
  room.visible = false;
  room.clear();
  world.visible = sky.visible = sun.visible = hemi.visible = true;
  S.x = PD_BD.x;
  S.z = PD_BD.z - 0.8;
  S.y = ground(S.x, S.z);
  S.yaw = 0;
  S.pitch = 0;
  {
    const b = $('pdb');
    if (b) b.style.display = 'none';
  }
  if (PDV.alarm) {
    S.hw = 1;
    S.hwMark = 1;
    setWanted(Math.max(2, S.wanted), 'The station called in a break-in.');
    S.evc = 0;
  } else if (S.evid && !S.wanted && !S.inv)
    invStart(PD_BD.x, PD_BD.z, {
      st: 2,
      nm: 'the police station',
      why: 'Clean, but someone will find the evidence locker open. Deputies are on the way to investigate. Leave the area.',
    });
  if (S.evid)
    setTimeout(
      () =>
        toast(
          PDV.alarm
            ? 'You’re out with the bag. Lose the sheriff, then get it to McGuire on Memorial Street.'
            : 'Nobody saw a thing. Get clear, then take the bag to McGuire on Memorial Street.',
          4200,
        ),
      PDV.alarm ? 0 : 5200,
    );
  realSave();
}

// lockpicking minigame: four pins bounce in turn; set each one while it's in the gold shear-line band. A miss drops the last pin you set; six misses snap the pick.
function lockpickUI(onOpen) {
  if (S.lpT && performance.now() < S.lpT) {
    toast('Your pick snapped. Give it a few seconds.', 1800);
    return;
  }
  const N = 4,
    cols = [...Array(N)]
      .map(
        (_, i) =>
          `<div style="position:relative;flex:1;height:min(150px,22vh);border-radius:8px;background:#2a2f36;box-shadow:inset 0 0 0 2px #14201a;overflow:hidden"><div style="position:absolute;left:0;right:0;bottom:62%;height:16%;background:#d4a01733;border-top:2px solid #d4a017;border-bottom:2px solid #d4a017"></div><div id="lpp${i}" style="position:absolute;left:22%;right:22%;height:24px;bottom:10%;border-radius:4px;background:#b8bec6"></div></div>`,
      )
      .join('');
  $('heistb').innerHTML =
    `<h2>Pick the lock</h2><p>Tap <b>Set pin</b> (or press Space) when the moving pin is inside the gold band. Miss and the last pin you set drops.</p><div id="lpc" style="display:flex;gap:10px;margin:10px 0;touch-action:none;cursor:pointer">${cols}</div><p id="lpm" style="min-height:24px;font-weight:800;margin:6px 0"></p><div class="act"><button id="lpgo" class="p" style="touch-action:none;user-select:none;min-width:150px">Set pin</button><button id="lpx">Stop</button></div>`;
  dlg('heist', true);
  let cur = 0,
    miss = 0,
    t = 0,
    last = performance.now(),
    done = false,
    pos = 10;
  const set = [],
    sp = [1.9, 2.4, 2.9, 3.4];
  const end = () => {
    done = true;
    removeEventListener('keydown', kd, true);
  };
  const tick = now => {
    if (done) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    pos = 50 + 42 * Math.sin(t * sp[cur] * 1.6);
    for (let i = 0; i < N; i++) {
      const e = $('lpp' + i);
      if (!e) return end();
      if (set[i]) {
        e.style.bottom = '66%';
        e.style.background = '#3fbf5f';
      } else if (i == cur) {
        e.style.bottom = pos - 6 + '%';
        e.style.background = '#e9eef3';
      } else {
        e.style.bottom = '6%';
        e.style.background = '#8a9099';
      }
    }
    requestAnimationFrame(tick);
  };
  const press = () => {
    if (done) return;
    const ok = pos >= 63 && pos <= 79,
      m = $('lpm');
    if (ok) {
      set[cur] = 1;
      snd(900 + cur * 120, 0.06, 'square', 0.05);
      cur++;
      t = Math.random() * 3;
      if (cur >= N) {
        end();
        m.style.color = '#2e8b3e';
        m.textContent = 'Click. The lock turns.';
        snd(1300, 0.12, 'triangle', 0.06);
        setTimeout(() => {
          dlg('heist', false);
          onOpen();
        }, 650);
        return;
      }
      m.style.color = '#2e8b3e';
      m.textContent = `Pin ${cur} set.`;
    } else {
      miss++;
      snd(180, 0.1, 'sawtooth', 0.05);
      if (cur > 0) {
        cur--;
        set[cur] = 0;
      }
      m.style.color = '#b3202a';
      m.textContent =
        miss >= 6
          ? 'Snap! The pick broke.'
          : cur > 0 || set.some(Boolean)
            ? 'The pin slipped and dropped.'
            : 'Missed. Watch the band.';
      if (miss >= 6) {
        end();
        S.lpT = performance.now() + 5000;
        setTimeout(() => dlg('heist', false), 1100);
      }
    }
  };
  const kd = e => {
    if (e.code == 'Space') {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) press();
    }
  };
  addEventListener('keydown', kd, true);
  $('lpgo').addEventListener('pointerdown', e => {
    e.preventDefault();
    press();
  });
  $('lpc').addEventListener('pointerdown', e => {
    e.preventDefault();
    press();
  });
  $('lpx').onclick = () => {
    end();
    dlg('heist', false);
  };
  requestAnimationFrame(tick);
}

// Fitz holds down McGuire's corner and sells doobies, except while the Hollow Boys are hitting it
const FITZ_PRICE = 50;
function fitzOffer() {
  if (S.mode != 'walk' || Math.hypot(S.x - (CSPOT.x + 1.4), S.z - (CSPOT.z + 1.6)) > 2.4) return null;
  if (REAL.m == 9 && (CORN.st == 'go' || CORN.st == 'hold'))
    return ['Talk to Fitz', () => toast('“Not now! They’re coming. Hold the corner!”', 2200)];
  return [
    `Buy a doobie from Fitz (${money(FITZ_PRICE)})`,
    () => {
      if (S.wanted) {
        toast('“Man, you hot. Come back when the sheriff’s off you.”', 2400);
        return;
      }
      if (S.money < FITZ_PRICE) {
        toast('“That’s ' + money(FITZ_PRICE) + '. Come back when you got it.”', 2200);
        return;
      }
      S.money -= FITZ_PRICE;
      S.doob = (S.doob | 0) + 1;
      realSave();
      save();
      hud();
      snd(880, 0.1);
      toast('“Good looking out.” Fitz slips you a doobie. It’s in your inventory.', 3000);
    },
  ];
}
