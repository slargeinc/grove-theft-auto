// DESCO: the building and its interior

// ---- DESCO Federal Credit Union, 2915 South 3rd Street, Ironton: a robbable bank
// Frame: a runs along 3rd Street toward the southeast, b runs away from the road's centre line (east side).
// The building sits just southeast of Ashtabula Street: tan siding, a reddish-brown standing-seam mansard, the drive-through
// canopy with brick islands and the ATM at the northwest end, the glass entrance and the lot at the southeast end.
const DS = {
  o: [-1649.3, -916.6],
  d: [0.581, 0.814],
  n: [0.814, -0.581],
  ac: -1,
  bc: 16.5,
  W: 26,
  D: 15,
  hrs: [9, 17],
  cd: 15 * 60e3,
  n2: 'DESCO Federal Credit Union',
};
DS.r = Math.atan2(-DS.d[1], DS.d[0]);
const DP = (a, b) => [DS.o[0] + DS.d[0] * a + DS.n[0] * b, DS.o[1] + DS.d[1] * a + DS.n[1] * b];
function dsAB(x, z) {
  const X = x - DS.o[0],
    Z = z - DS.o[1];
  return [X * DS.d[0] + Z * DS.d[1], X * DS.n[0] + Z * DS.n[1]];
}
function dsClear(x, z, m) {
  const [a, b] = dsAB(x, z);
  return a > -31 - m && a < 33 + m && b > 3 - m && b < 37 + m;
}
function dsTreeOK(x, z) {
  return !dsClear(x, z, 2);
}
function dsBuild() {
  const q = new G(),
    pv = new G(),
    gl = new G(),
    [cx, cz] = DP(DS.ac, DS.bc),
    r = DS.r,
    hw = DS.W / 2,
    hd = DS.D / 2;
  // ground: highest corner sets the floor, the foundation runs down past the lowest
  let gmax = -1e9,
    gmin = 1e9;
  for (const [a, b] of [
    [-24, 9],
    [13, 9],
    [-24, 24],
    [13, 24],
    [-1, 16],
  ]) {
    const y = tri(...DP(a, b));
    gmax = Math.max(gmax, y);
    gmin = Math.min(gmin, y);
  }
  const y0 = gmax + 0.12,
    F = tf(cx, y0, cz, r),
    dn = gmin - y0 - 0.4;
  DS.y0 = y0;
  const W = (x, z) => {
    const p = F(x, 0, z);
    return [p[0], p[2]];
  };
  // pavement: asphalt lot all round, concrete sidewalk and apron along the street
  drape(pv, [...DP(-31, 7.6), ...DP(33, 7.6), ...DP(33, 36), ...DP(-31, 36)], '#4b4d50', 0.05);
  drape(pv, [...DP(-31, 4.3), ...DP(33, 4.3), ...DP(33, 7.6), ...DP(-31, 7.6)], '#b9b5ac', 0.07);
  drape(pv, [...DP(-12.6, 7.6), ...DP(14, 7.6), ...DP(14, 8.6), ...DP(-12.6, 8.6)], '#c3bfb6', 0.08);
  for (let i = 0; i < 7; i++) {
    const a = 15.2 + i * 2.8;
    strip(pv, [DP(a, 10.5), DP(a, 16)], 0.06, '#e8e6e0', 0.1);
    strip(pv, [DP(a, 27), DP(a, 32.5)], 0.06, '#e8e6e0', 0.1);
  }
  // drive-through lane arrows
  for (const a of [-21.3, -15.3]) {
    strip(pv, [DP(a, 30), DP(a, 26)], 0.12, '#e8e6e0', 0.1);
    strip(pv, [DP(a - 0.6, 27.2), DP(a, 26), DP(a + 0.6, 27.2)], 0.1, '#e8e6e0', 0.1);
  }
  world.add(pv.mesh(areaMat, 0));
  // the building: tan horizontal siding, a brown mulch bed along the front
  const SID = '#d6c7a6';
  q.box(F, 0, dn, 0, DS.W, 3.4 - dn, DS.D, SID);
  for (let y = 0.32; y < 3.3; y += 0.27) q.box(F, 0, y, 0, DS.W + 0.02, 0.022, DS.D + 0.02, '#c4b393');
  for (const [x0, x1] of [
    [-12.8, 4.6],
    [9.1, 12.8],
  ])
    q.box(F, (x0 + x1) / 2, dn + 0.4, hd + 0.35, x1 - x0, -dn - 0.32, 0.7, '#7a4a30');
  // reddish-brown standing-seam mansard over the building and the drive-through canopy, flat roof above
  {
    const X0 = -23.2,
      X1 = hw,
      Z0 = -hd,
      Z1 = hd,
      e = 0.6,
      i = 0.55,
      yb = 3.35,
      yt = 4.55,
      MS = '#7e4a3d',
      RB = '#653a2f';
    const O = [
        [X0 - e, Z1 + e],
        [X1 + e, Z1 + e],
        [X1 + e, Z0 - e],
        [X0 - e, Z0 - e],
      ],
      I = [
        [X0 + i, Z1 - i],
        [X1 - i, Z1 - i],
        [X1 - i, Z0 + i],
        [X0 + i, Z0 + i],
      ];
    for (let k = 0; k < 4; k++) {
      const a = O[k],
        b = O[(k + 1) % 4],
        c = I[(k + 1) % 4],
        d = I[k];
      q.quad(F(a[0], yb, a[1]), F(b[0], yb, b[1]), F(c[0], yt, c[1]), F(d[0], yt, d[1]), MS);
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.floor(L / 0.55);
      for (let j = 1; j < n; j++) {
        const t = j / n,
          t2 = t + 0.012,
          p = (P, Q, u) => [P[0] + (Q[0] - P[0]) * u, P[1] + (Q[1] - P[1]) * u],
          A1 = p(a, b, t),
          A2 = p(a, b, t2),
          B1 = p(d, c, t),
          B2 = p(d, c, t2),
          nx = ((b[1] - a[1]) / L) * 0.012,
          nz = (-(b[0] - a[0]) / L) * 0.012;
        q.quad(
          F(A1[0] + nx, yb, A1[1] + nz),
          F(A2[0] + nx, yb, A2[1] + nz),
          F(B2[0] + nx * 0.5, yt, B2[1] + nz * 0.5),
          F(B1[0] + nx * 0.5, yt, B1[1] + nz * 0.5),
          RB,
        );
      }
      q.quad(
        F(a[0], yb - 0.02, a[1]),
        F(b[0], yb - 0.02, b[1]),
        F(b[0], yb - 0.16, b[1]),
        F(a[0], yb - 0.16, a[1]),
        '#5d3027',
      );
    }
    q.quad(
      F(I[0][0], yt, I[0][1]),
      F(I[1][0], yt, I[1][1]),
      F(I[2][0], yt, I[2][1]),
      F(I[3][0], yt, I[3][1]),
      '#45474a',
    );
    // soffits: under the overhang and the whole canopy
    q.quad(
      F(X0 - e, yb - 0.17, Z1 + e),
      F(X1 + e, yb - 0.17, Z1 + e),
      F(X1 + e, yb - 0.17, Z0 - e),
      F(X0 - e, yb - 0.17, Z0 - e),
      '#e9e2d0',
    );
    for (const [x, z] of [
      [3, -2],
      [-6, 3],
      [8, 2.5],
    ]) {
      q.box(F, x, yt, z, 1.6, 0.9, 1.2, '#9a9fa4');
      q.box(F, x, yt + 0.9, z, 1.2, 0.05, 0.8, '#6a6f74');
    }
  }
  // front: glass doors and sidelights at the southeast end, one window, the sign panel
  {
    const z = hd + 0.02;
    q.box(F, 6.85, 0, z, 3.6, 2.75, 0.12, '#2a2a2c');
    for (const [x, w] of [
      [5.55, 0.9],
      [6.4, 0.75],
      [7.3, 0.75],
      [8.15, 0.9],
    ])
      gl.box(F, x, 0.08, z + 0.05, w - 0.08, 2.55, 0.04, '#3b4a55');
    q.box(F, 6.85, 2.5, z + 0.08, 3.5, 0.06, 0.06, '#2a2a2c');
    for (const x of [6.75, 6.95]) q.box(F, x, 0.9, z + 0.12, 0.04, 0.5, 0.06, '#c9ced4');
    q.box(F, 6.85, 0, z + 0.9, 2.4, 0.02, 1.2, '#2b2b2b');
    q.box(F, 9.4, 0, z + 0.5, 0.5, 0.95, 0.5, '#8a8577');
    q.box(F, 4.3, 0, z + 0.5, 0.42, 0.9, 0.42, '#6b6f72');
    q.box(F, 0.5, 0.85, z, 1.35, 1.65, 0.1, '#f0ece2');
    gl.box(F, 0.5, 0.93, z + 0.04, 1.15, 1.49, 0.04, '#3b4a55');
    sign(world, ['DESCO', 'Federal Credit Union'], ...F(-4.2, 1.95, z + 0.07), r, 2.7, 1, {
      bg: '#efe7d2',
      fg: '#4a3524',
      bd: '#2a2a2a',
      em: 0.2,
    });
    sign(world, 'ATM', ...F(-11.6, 2.15, z + 0.07), r, 0.9, 0.42, { bg: '#14325c', fg: '#f2c200', em: 0.4 });
    for (const x of [-8, 2.5, 10.5]) q.box(F, x, 2.85, z + 0.08, 0.3, 0.18, 0.16, '#2a2a2c');
  }
  // drive-through window on the northwest wall
  q.box(F, -hw - 0.02, 0.95, -1.5, 0.1, 1.3, 2, '#2a2a2c');
  gl.box(F, -hw - 0.06, 1.02, -1.5, 0.04, 1.16, 1.8, '#3b4a55');
  q.box(F, -hw - 0.25, 0.9, -1.5, 0.5, 0.08, 2, '#9a9fa4');
  // canopy: brick islands with brick columns up to the soffit, the ATM facing the street, a tube station
  const BR = '#7a3f2e',
    MO = '#9a6a58';
  for (const x of [-16.2, -20.8]) {
    q.box(F, x, 0, -0.5, 1.1, 0.9, 7, BR);
    q.box(F, x, 0.9, -0.5, 1.2, 0.06, 7.1, '#b8b2a6');
    for (const z of [-3.6, 2.6]) {
      q.box(F, x, 0, z, 0.8, 3.2, 0.8, BR);
      for (let y = 0.2; y < 3.2; y += 0.3) q.box(F, x, y, z, 0.82, 0.02, 0.82, MO);
    }
    for (const z of [4.1, -5.1]) q.box(F, x, 0, z, 0.22, 1.1, 0.22, '#f2c200');
    addOBB(...W(x, -0.5), r, 0.6, 3.6, y0 - 1, y0 + 3.4);
  }
  {
    const x = -16.2,
      z = 3.05;
    q.box(F, x, 0, z, 0.7, 1.65, 0.42, '#3a3d42');
    q.box(F, x, 1.65, z - 0.05, 0.74, 0.2, 0.5, '#14325c');
    gl.box(F, x, 1.05, z + 0.22, 0.42, 0.32, 0.02, '#7fb4d6');
    q.box(F, x, 0.8, z + 0.24, 0.36, 0.12, 0.06, '#1c1c1e');
    q.box(F, x + 0.18, 0.62, z + 0.24, 0.16, 0.05, 0.04, '#c9ced4');
  }
  {
    const x = -20.8,
      z = 1;
    q.box(F, x, 0.9, z, 0.35, 1.2, 0.35, '#c9ced4');
    q.box(F, x, 1.6, z + 0.2, 0.3, 0.4, 0.12, '#2a2a2c');
  }
  q.box(F, -hw - 0.02, 0, hd - 0.6, 0.3, 3.35, 0.3, BR);
  // pole sign by the street and the flagpole
  {
    const [sx, sz] = DP(25, 5.8),
      sy = tri(sx, sz),
      SF = tf(sx, sy, sz, r);
    q.box(SF, 0, 0, 0, 0.3, 4.4, 0.3, '#3a3d42');
    q.box(SF, 0, 3.2, 0, 2.7, 1.5, 0.45, '#efe7d2');
    q.box(SF, 0, 3.15, 0, 2.8, 0.08, 0.5, '#6f3a2e');
    q.box(SF, 0, 4.7, 0, 2.8, 0.08, 0.5, '#6f3a2e');
    for (const s of [1, -1])
      sign(world, ['DESCO', 'Federal Credit Union'], ...SF(0, 3.95, s * 0.24), r + (s < 0 ? PI : 0), 2.5, 1.3, {
        bg: '#efe7d2',
        fg: '#4a3524',
        em: 0.25,
      });
    addOBB(sx, sz, r, 0.3, 0.3, sy - 1, sy + 5);
  }
  {
    const [fx, fz] = DP(17.5, 6.2),
      fy = tri(fx, fz);
    q.box(tf(fx, fy, fz, r), 0, 0, 0, 0.12, 8, 0.12, '#e9e9e6');
    q.box(tf(fx, fy, fz, r), 0, 8, 0, 0.2, 0.15, 0.2, '#c9a227');
    addOBB(fx, fz, r, 0.15, 0.15, fy - 1, fy + 8);
    const c = document.createElement('canvas');
    c.width = 190;
    c.height = 100;
    const x2 = c.getContext('2d');
    for (let i = 0; i < 13; i++) {
      x2.fillStyle = i % 2 ? '#ffffff' : '#b22234';
      x2.fillRect(0, (i * 100) / 13, 190, 100 / 13 + 0.5);
    }
    x2.fillStyle = '#3c3b6e';
    x2.fillRect(0, 0, 76, 54);
    x2.fillStyle = '#fff';
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 6; i++) {
        x2.beginPath();
        x2.arc(7 + i * 12.5, 6 + j * 10.5, 1.6, 0, 7);
        x2.fill();
      }
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    const fl = new T.Mesh(new T.PlaneGeometry(1.9, 1), new T.MeshLambertMaterial({ map: tx, side: T.DoubleSide }));
    fl.position.set(fx + DS.d[0] * 0.98, fy + 7.45, fz + DS.d[1] * 0.98);
    fl.rotation.y = r;
    world.add(fl);
    DS.flag = fl;
  }
  // casing targets: the camera over the doors, the drive-through camera, the steel back door with its alarm box
  {
    const cam = (x, y, z, dz) => {
      q.box(F, x, y, z, 0.3, 0.22, 0.34, '#2a2a2a');
      q.box(F, x, y - 0.13, z + dz * 0.17, 0.16, 0.14, 0.24, '#1a1a1a');
    };
    cam(9.2, 2.9, hd + 0.15, 1);
    cam(-16.2, 3.02, 2.95, 1);
    q.box(F, -3, 0, -hd - 0.03, 1, 2.2, 0.08, '#5a5e63');
    q.box(F, -2.65, 1, -hd - 0.08, 0.06, 0.2, 0.06, '#c9ced4');
    q.box(F, -1.6, 2.05, -hd - 0.06, 0.45, 0.55, 0.12, '#b5201c');
    q.box(F, -1.6, 2.25, -hd - 0.13, 0.25, 0.08, 0.02, '#f2c400');
    DS.ph = [F(9.2, 2.85, hd + 0.2), F(-16.2, 2.95, 3.1), F(-2.2, 1.6, -hd - 0.1)];
  }
  DS.stash = DP(-3, 31.5);
  DS.car = DP(-240, 10.5);
  DS.cem = [-433.5, -618.8, Math.atan2(-16, 5)];
  world.add(q.mesh(mat), gl.mesh(L({ emissive: 0x101820 }), 0));
  addOBB(cx, cz, r, hw, hd, y0 - 3, y0 + 5);
  // entrance
  const dp = F(6.85, 0, hd + 0.45),
    op = F(6.85, 0, hd + 2.8),
    nx = op[0] - dp[0],
    nz = op[2] - dp[2],
    l = Math.hypot(nx, nz) || 1;
  DS.op = [op[0], op[2]];
  ents.push({
    id: 'desco',
    n: DS.n2,
    x: dp[0],
    z: dp[2],
    ox: op[0],
    oz: op[2],
    nx: nx / l,
    nz: nz / l,
    tx: dp[0],
    tz: dp[2],
  });
  P.desco = { n: DS.n2, k: 'bank', hi: '' };
}
// ---- inside: lobby, three teller windows, the office and the vault
// The robbery's shared state (who started it, the timer, the drawers, the carts, the vault, the bag) belongs to the crew leader.
// The guards and the deputies who come in are run by one game: the crew member in the bank with the lowest id (the "host").
const BK = {
  rob: 0,
  loot: 0,
  out: 0,
  end: 0,
  dr: [0, 0, 0],
  cart: [0, 0, 0, 0],
  open: 0,
  dial: 0,
  code: null,
  cur: null,
  cam: 0,
  cc: 0,
  gl: [],
  paid: 0,
  stud: null,
  sus: 0,
};
const BK_T = [-5.4, -2.4, 0.6],
  BK_C = [
    [1.7, -5.3],
    [3.3, -6.6],
    [4.9, -5.3],
    [6.5, -6.6],
  ];
// the four guards: two with pistols hold the door and the back of the counter, two with batons rush you [x,z,facing,gun]
const BK_G = [
  [-6.4, 6.4, PI * 0.8, 1],
  [6.6, -0.6, PI * 0.75, 1],
  [-3.5, 4.6, PI, 0],
  [5.6, 3.6, PI, 0],
];
// three cameras sweep the lobby and the counter [x,y,z,centre yaw]; inside casing studies them and the vault door
const BK_CAM = [
  [-7.6, 2.7, 7.1, 2.07],
  [7.6, 2.7, 7.1, -2.07],
  [-7.6, 2.7, -3.25, 1.17],
];
const BK_ST = [BK_CAM[0].slice(0, 3), BK_CAM[1].slice(0, 3), BK_CAM[2].slice(0, 3), [3, 1.3, -3.4]],
  BK_STN = [
    'the camera by the front door',
    'the camera over the waiting area',
    'the camera behind the counter',
    'the vault door',
  ];
function dsOpen() {
  return true;
} // DESCO never closes
function dsCool() {
  let t = 0;
  try {
    t = +(localStorage.gtaBank || 0);
  } catch (e) {}
  return Math.max(0, t + DS.cd - Date.now());
}
function dsMasked() {
  try {
    return !!(FIT.wear && FIT.wear.face && ITEMS[FIT.wear.face] && ITEMS[FIT.wear.face].mask);
  } catch (e) {
    return false;
  }
}
const dsLead = () => !crewOn() || crewLeader();
function dsBankPeers() {
  try {
    return crewOn()
      ? crewPeers().filter(p => {
          const g = p.presence.g;
          return g && g.m == 'i' && g.pl == 'desco' && typeof g.ix == 'number';
        })
      : [];
  } catch (e) {
    return [];
  }
}
function dsHostSid() {
  const s = dsBankPeers().map(p => p.presence.sid);
  if (S.place == 'desco') s.push(MP.sid);
  s.sort();
  return s[0] || null;
}
const dsHost = () => S.place == 'desco' && (!crewOn() || dsHostSid() === MP.sid);
function dsEnter() {
  S.place = 'desco';
  S.mode = 'in';
  room.clear();
  const w = 16,
    d = 15,
    Hh = 3,
    q = new G(),
    gq = new G(),
    f = tf(0, 0, 0, 0),
    obs = [],
    ob = (x, z, hw, hd) => {
      const o = [x, z, hw, hd];
      obs.push(o);
      return o;
    };
  // floors: blue-grey carpet in the lobby, tile behind the counter, steel in the vault, carpet in the office
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const x = -w / 2 + i,
        z = -d / 2 + j,
        cz = z + 0.5,
        cx = x + 0.5;
      const c =
        cz > 1.5
          ? (i + j) % 2
            ? '#5a6470'
            : '#55606b'
          : cz > -3.5
            ? (i + j) % 2
              ? '#cfc9bb'
              : '#c4beb0'
            : cx > 0
              ? (i + j) % 2
                ? '#8a8f94'
                : '#82878c'
              : (i + j) % 2
                ? '#6b5a4a'
                : '#665546';
      q.quad([x, 0, z + 1], [x + 1, 0, z + 1], [x + 1, 0, z], [x, 0, z], c);
      q.quad([x, Hh, z], [x + 1, Hh, z], [x + 1, Hh, z + 1], [x, Hh, z + 1], '#ecebe6');
    }
  for (let x = -w / 2; x <= w / 2; x += 1.2) q.box(f, x, Hh - 0.02, 0, 0.03, 0.02, d, '#c9c8c2');
  for (let z = -d / 2; z <= d / 2; z += 0.6) q.box(f, 0, Hh - 0.02, z, w, 0.02, 0.03, '#c9c8c2');
  for (const [x, z] of [
    [-4, 4.5],
    [2, 4.5],
    [-4, 0],
    [2, 0],
    [-5, -5.5],
    [3.5, -5.5],
  ])
    gq.box(f, x, Hh - 0.03, z, 1.1, 0.02, 0.55, '#f6f8ff');
  // walls with a rail and a darker base
  const WL = '#ddd5c3';
  for (const [x, z, ww, dd] of [
    [0, -d / 2 - 0.1, w, 0.2],
    [0, d / 2 + 0.1, w, 0.2],
    [-w / 2 - 0.1, 0, 0.2, d],
    [w / 2 + 0.1, 0, 0.2, d],
  ]) {
    q.box(f, x, 0, z, ww, Hh, dd, WL);
    q.box(f, x, 0, z, ww + 0.02, 0.12, dd + 0.02, '#4a4038');
    q.box(f, x, 0.95, z, ww + 0.03, 0.06, dd + 0.03, '#8a6a48');
  }
  // front: glass doors and windows
  q.box(f, 0, 0, d / 2 - 0.04, 2.2, 2.5, 0.08, '#2a2a2c');
  gq.box(f, -0.52, 0.05, d / 2 - 0.09, 0.94, 2.38, 0.02, '#9fc0d8');
  gq.box(f, 0.52, 0.05, d / 2 - 0.09, 0.94, 2.38, 0.02, '#9fc0d8');
  for (const x of [-5, 4.6]) gq.box(f, x, 0.9, d / 2 - 0.09, 2.4, 1.5, 0.02, '#9fc0d8');
  // teller counter: three windows with glass dividers, a gate, a low wall to the right
  const CT = '#6b4a33',
    TP = '#e8e2d2';
  q.box(f, -2.2, 0, 1.2, 11.6, 1.05, 0.8, CT);
  q.box(f, -2.2, 1.05, 1.2, 11.7, 0.06, 0.95, TP);
  ob(-2.2, 1.2, 5.8, 0.4);
  q.box(f, 6.5, 0, 1.2, 3, 1.05, 0.8, CT);
  q.box(f, 6.5, 1.05, 1.2, 3.1, 0.06, 0.95, TP);
  ob(6.5, 1.2, 1.5, 0.4);
  for (const x of [-6.9, -3.9, -0.9, 2.1]) q.box(f, x, 1.11, 1.15, 0.05, 0.95, 0.7, '#b8cdd6');
  const gate = new T.Group();
  {
    const gg = new G();
    gg.box(tf(0, 0, 0, 0), 0.7, 0, 0, 1.4, 0.95, 0.08, CT);
    gg.box(tf(0, 0, 0, 0), 0.7, 0.95, 0, 1.45, 0.05, 0.12, TP);
    gate.add(gg.mesh(mat));
    gate.position.set(3.6, 0, 1.2);
    room.add(gate);
  }
  const gob = ob(4.3, 1.2, 0.7, 0.25);
  for (const [i, x] of BK_T.entries()) {
    q.box(f, x, 1.11, 1.55, 0.5, 0.32, 0.04, '#1c1c1e');
    q.box(f, x, 1.11, 0.85, 0.42, 0.02, 0.3, '#2a2a2a');
    q.box(f, x + 0.35, 1.11, 0.9, 0.18, 0.08, 0.24, '#3a3d42');
    sign(room, 'Teller ' + (i + 1), x, 2.25, 1.62, 0, 0.9, 0.28, { bg: '#14325c', fg: '#fff', em: 0.3 });
  }
  // back wall: office door, vault door opening
  for (const [x0, x1] of [
    [-8, -5.6],
    [-4.4, 1.6],
    [4.4, 8],
  ]) {
    q.box(f, (x0 + x1) / 2, 0, -3.5, x1 - x0, Hh, 0.2, WL);
    ob((x0 + x1) / 2, -3.5, (x1 - x0) / 2, 0.18);
  }
  q.box(f, -5, 2.3, -3.5, 1.2, Hh - 2.3, 0.2, WL);
  q.box(f, 3, 2.75, -3.5, 2.8, Hh - 2.75, 0.2, WL);
  q.box(f, 0, 0, -5.5, 0.2, Hh, 4, WL);
  ob(0, -5.5, 0.12, 2.05);
  sign(room, ['DESCO', 'Federal Credit Union'], -2.6, 2.05, -3.38, 0, 3.6, 1, {
    bg: '#efe7d2',
    fg: '#4a3524',
    bd: '#2a2a2a',
    em: 0.25,
  });
  // the vault: a heavy frame, a round door on a hinge with a spoked wheel
  for (const x of [1.45, 4.55]) q.box(f, x, 0, -3.4, 0.34, 2.75, 0.5, '#6c7075');
  q.box(f, 3, 2.55, -3.4, 3.44, 0.2, 0.5, '#6c7075');
  q.box(f, 3, 0, -3.5, 2.8, 0.04, 0.6, '#55595e');
  const vd = new T.Group();
  {
    const disk = new T.Mesh(
      new T.CylinderGeometry(1.22, 1.22, 0.36, 36),
      new T.MeshLambertMaterial({ color: 0xa3a8ad }),
    );
    disk.rotation.x = PI / 2;
    disk.position.set(1.25, 1.3, 0);
    vd.add(disk);
    const rim = new T.Mesh(new T.TorusGeometry(1.15, 0.05, 8, 36), new T.MeshLambertMaterial({ color: 0x7d8287 }));
    rim.position.set(1.25, 1.3, 0.19);
    vd.add(rim);
    for (let k = 0; k < 4; k++) {
      const sp = new T.Mesh(new T.BoxGeometry(0.06, 0.9, 0.06), new T.MeshLambertMaterial({ color: 0xc9ced4 }));
      sp.position.set(1.25, 1.3, 0.3);
      sp.rotation.z = (k * PI) / 4;
      vd.add(sp);
    }
    const hub = new T.Mesh(
      new T.CylinderGeometry(0.12, 0.12, 0.16, 16),
      new T.MeshLambertMaterial({ color: 0xc9a227 }),
    );
    hub.rotation.x = PI / 2;
    hub.position.set(1.25, 1.3, 0.3);
    vd.add(hub);
    const dial = new T.Mesh(
      new T.CylinderGeometry(0.16, 0.16, 0.08, 20),
      new T.MeshLambertMaterial({ color: 0x2a2a2c }),
    );
    dial.rotation.x = PI / 2;
    dial.position.set(1.95, 1.65, 0.22);
    vd.add(dial);
    for (let k = 0; k < 6; k++) {
      const b = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 0.12), new T.MeshLambertMaterial({ color: 0x8a8f94 }));
      b.position.set(1.25 + Math.cos((k * PI) / 3) * 1.02, 1.3 + Math.sin((k * PI) / 3) * 1.02, 0.18);
      vd.add(b);
    }
    vd.position.set(1.75, 0, -3.45);
    room.add(vd);
  }
  const vob = ob(3, -3.5, 1.4, 0.3);
  // inside the vault: safe-deposit boxes on the walls and four cash carts
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 6; j++) {
      q.box(f, 0.55 + i * 0.52, 0.35 + j * 0.42, -7.38, 0.48, 0.38, 0.06, '#b8a46a');
      q.box(f, 0.55 + i * 0.52, 0.52 + j * 0.42, -7.34, 0.06, 0.06, 0.02, '#3a2a14');
    }
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 6; j++) {
      q.box(f, 7.88, 0.35 + j * 0.42, -6.9 + i * 0.48, 0.06, 0.38, 0.44, '#b8a46a');
      q.box(f, 7.84, 0.52 + j * 0.42, -6.9 + i * 0.48, 0.02, 0.06, 0.06, '#3a2a14');
    }
  const carts = [];
  for (const [x, z] of BK_C) {
    q.box(f, x, 0.12, z, 0.95, 0.06, 0.6, '#9aa0a6');
    for (const s of [-1, 1])
      for (const t of [-1, 1]) q.box(f, x + s * 0.44, 0, z + t * 0.26, 0.05, 0.9, 0.05, '#9aa0a6');
    q.box(f, x, 0.86, z, 0.95, 0.04, 0.6, '#9aa0a6');
    const c = new G();
    for (let l = 0; l < 3; l++)
      for (let m = 0; m < 4; m++) {
        c.box(f, x - 0.33 + m * 0.22, 0.18 + l * 0.12, z - 0.12, 0.19, 0.1, 0.13, l % 2 ? '#5f9a55' : '#4f8a4a');
        c.box(f, x - 0.33 + m * 0.22, 0.18 + l * 0.12, z + 0.12, 0.19, 0.1, 0.13, l % 2 ? '#4f8a4a' : '#5f9a55');
        c.box(f, x - 0.33 + m * 0.22, 0.23 + l * 0.12, z - 0.12, 0.2, 0.015, 0.135, '#e9e4d0');
      }
    const cm = c.mesh(mat, 0, 0);
    room.add(cm);
    carts.push(cm);
    ob(x, z, 0.5, 0.32);
  }
  // office: desk, chair, computer, cabinet, plant
  q.box(f, -4, 0, -6.2, 2, 0.76, 0.9, '#5a3e2a');
  q.box(f, -4, 0.76, -6.2, 2.1, 0.05, 1, '#4a3224');
  q.box(f, -4.3, 0.81, -6.4, 0.55, 0.38, 0.05, '#1c1c1e');
  gq.box(f, -4.3, 0.84, -6.37, 0.5, 0.3, 0.02, '#3a6a9a');
  ob(-4, -6.2, 1.05, 0.5);
  q.box(f, -4, 0, -5.2, 0.55, 0.48, 0.55, '#2a2a2c');
  q.box(f, -4, 0.48, -4.95, 0.55, 0.6, 0.08, '#2a2a2c');
  q.box(f, -7.4, 0, -6.8, 0.6, 1.4, 0.7, '#7d8288');
  ob(-7.4, -6.8, 0.35, 0.38);
  // lobby: chairs along the west wall, a check-writing island, plants, brochure rack, a camera in each corner
  for (let i = 0; i < 4; i++) {
    const z = 3.1 + i * 0.8;
    q.box(f, -7.4, 0, z, 0.6, 0.45, 0.6, '#3a4a5e');
    q.box(f, -7.68, 0.45, z, 0.08, 0.55, 0.6, '#3a4a5e');
  }
  ob(-7.4, 4.3, 0.4, 1.7);
  q.box(f, 3.5, 0, 4.4, 1.6, 1.05, 0.7, CT);
  q.box(f, 3.5, 1.05, 4.4, 1.7, 0.05, 0.8, TP);
  ob(3.5, 4.4, 0.85, 0.4);
  for (const x of [3.1, 3.9]) q.box(f, x, 1.1, 4.4, 0.25, 0.01, 0.32, '#f4f2ec');
  const pot = (x, z) => {
    q.box(f, x, 0, z, 0.5, 0.5, 0.5, '#a0603a');
    for (let k = 0; k < 7; k++)
      q.box(
        f,
        x + Math.sin(k * 2.4) * 0.15,
        0.5 + k * 0.12,
        z + Math.cos(k * 2.4) * 0.15,
        0.42 - k * 0.03,
        0.16,
        0.42 - k * 0.03,
        k % 2 ? '#3f7a35' : '#4c8a3c',
      );
    ob(x, z, 0.3, 0.3);
  };
  pot(-7.3, 6.8);
  pot(7.3, 6.8);
  pot(7.3, 2.2);
  q.box(f, 7.75, 0, 4.6, 0.4, 1.6, 1.1, '#5a3e2a');
  for (let k = 0; k < 6; k++)
    q.box(
      f,
      7.55,
      0.5 + (k % 3) * 0.4,
      4.25 + Math.floor(k / 3) * 0.6,
      0.04,
      0.3,
      0.22,
      ['#14325c', '#efe7d2', '#8b4a3b'][k % 3],
    );
  ob(7.75, 4.6, 0.25, 0.6);
  room.add(q.mesh(mat, 0, 0), gq.mesh(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), 0, 0));
  room.add(new T.HemisphereLight(0xf4f6ff, 0x5a5a60, 1.15));
  for (const [x, z] of [
    [-3, 4.5],
    [3, 4.5],
    [-3, -0.5],
    [3, -1],
    [3.5, -5.5],
    [-4, -5.5],
  ]) {
    const p = new T.PointLight(0xf4f8ff, 5, 9, 1.6);
    p.position.set(x, Hh - 0.3, z);
    room.add(p);
  }
  // the three lobby cameras with their sweep cones
  const cams = BK_CAM.map(([x, y, z, a]) => {
    const g = new T.Group(),
      cq = new G(),
      cf = tf(0, 0, 0, 0);
    cq.box(cf, 0, -0.11, 0, 0.3, 0.22, 0.3, '#2a2a2a');
    cq.box(cf, 0, -0.16, 0.2, 0.18, 0.16, 0.28, '#1a1a1a');
    g.add(cq.mesh(mat, 0, 0));
    const cone = new T.Mesh(
      new T.ConeGeometry(2.2, 8, 18, 1, true),
      new T.MeshBasicMaterial({
        color: 0xff3030,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    cone.geometry.translate(0, -4, 0);
    cone.geometry.rotateX(-PI / 2 - 0.32);
    g.add(cone);
    g.position.set(x, y, z);
    g.rotation.y = a;
    room.add(g);
    return g;
  });
  // tellers behind the windows
  const shirts = ['#2a3a5a', '#7a2a30', '#2a6a6a'],
    tellers = BK_T.map((x, i) => {
      const p = person(shirts[i], ['#3a2a1a', '#c9a26a', '#1a1a1a'][i]);
      p.position.set(x, 0, 0.35);
      room.add(p);
      return p;
    });
  RM = { w, d, obs, seats: [], clerk: new T.Object3D(), cx: 99, cz: 99 };
  Object.assign(BK, {
    g: 1,
    tellers,
    carts,
    gate,
    gob,
    vd,
    vob,
    cams,
    cur: null,
    stud: null,
    sus: 0,
    robLocal: 0,
    wt: 0,
    depOn: 0,
    toldT: 0,
  });
  BK.gl = [];
  BK_G.forEach(([x, z, h, gun], i) => dsGuard(x, z, h, gun ? 1 : 0, i));
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = d / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  if (BK.rob) dsRobLocal(true);
  else
    toast(
      dsCool() > 0
        ? 'The lobby is quiet. The guards watch you a little too closely since the last robbery.'
        : 'Welcome to DESCO. Three tellers, four guards, cameras in the corners. The vault is in the back.',
      4200,
    );
  if (!BK.rob && !(dsCool() > 0)) dsVaultReset();
  try {
    if (BK.rob || djReady(djS())) dsAutoMask();
  } catch (e) {}
  for (let i = 0; i < 4; i++) if (BK.cart[i] && carts[i]) carts[i].visible = false;
  if (BK.open) dsVaultOpen(true);
  dsBar();
}
// a guard: kind 0 baton, 1 pistol, 2 deputy (baton)
function dsGuard(x, z, h, kind, i) {
  const dep = kind == 2,
    g = addFoe(
      x,
      z,
      { x, z },
      { gang: { n: dep ? 'Deputy' : 'Security' }, yelled: 1 },
      true,
      true,
      dep ? { shirt: '#3b4a35', hat: '#2a2a2a' } : null,
    );
  g.st = 'patrol';
  g.bki = i;
  g.bkk = kind;
  g.h = h;
  g.h0 = h;
  g.hp = g.max = kind == 1 ? 110 : kind == 2 ? 100 : 130;
  g.strike = 0;
  g.shot = 0;
  g.stunT = 0;
  g.pw = 0;
  g.aim = 0;
  if (kind == 1 || kind == 2) {
    const q = new G(),
      ff = tf(0, 0, 0, 0);
    q.box(ff, 0, -0.72, 0.18, 0.06, 0.12, 0.24, '#1a1a1a');
    q.box(ff, 0, -0.8, 0.12, 0.05, 0.12, 0.06, '#2a2a2a');
    g.m.arm.add(q.mesh(mat, 0));
    g.gun = 1;
  } else giveBaton(g);
  BK.gl[i] = g;
  foeBar(g);
  return g;
}
