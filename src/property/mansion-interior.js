// Inside the mansion

// ---- the mansion's interior: a two-story rotunda foyer with twin curved stairs, and rooms off it
// Layout (local x right, z toward the front door): rotunda at (0,MXI.zc); living room and library in the west wing,
// kitchen and game room in the east wing, dining room behind the rotunda under the balcony;
// upstairs, a hall off the balcony to the master bedroom (west) and a lounge (east).
const MXI = { W: 24, D: 22, zc: 1, R: 6.5, r1: 5, H: 3.6, a0: 0.9, a1: 2.75, C: 3.4 };
function miP(r, a, y) {
  return [r * Math.sin(a), y, MXI.zc + r * Math.cos(a)];
}
// a turned shape (vase, baluster, chandelier body): prof is [[radius,height],...] from the bottom up
function miRev(q, x, y, z, prof, n, c) {
  for (let i = 0; i < prof.length - 1; i++) {
    const [r0, h0] = prof[i],
      [r1, h1] = prof[i + 1],
      cc = Array.isArray(c) ? c[i % c.length] : c;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * PI * 2,
        b = ((k + 1) / n) * PI * 2;
      q.quad(
        [x + r0 * Math.sin(a), y + h0, z + r0 * Math.cos(a)],
        [x + r0 * Math.sin(b), y + h0, z + r0 * Math.cos(b)],
        [x + r1 * Math.sin(b), y + h1, z + r1 * Math.cos(b)],
        [x + r1 * Math.sin(a), y + h1, z + r1 * Math.cos(a)],
        cc,
      );
    }
  }
}
// push a walker of radius rad out of a wall segment
function miSeg(x, z, s, rad) {
  const [ax, az, bx, bz] = s,
    dx = bx - ax,
    dz = bz - az,
    L = dx * dx + dz * dz || 1,
    t = clamp(((x - ax) * dx + (z - az) * dz) / L, 0, 1),
    px = ax + dx * t,
    pz = az + dz * t,
    ex = x - px,
    ez = z - pz,
    d = Math.hypot(ex, ez);
  if (d >= rad) return [x, z];
  if (d < 1e-4) return [x + (-dz / Math.sqrt(L)) * rad, z + (dx / Math.sqrt(L)) * rad];
  return [px + (ex / d) * rad, pz + (ez / d) * rad];
}
function manIntEnter() {
  S.place = 'h_mansion';
  S.mode = 'in';
  room.clear();
  const { W, D, zc, R, r1, H, a0, a1, C } = MXI,
    q = new G(),
    qp = new G(),
    qg = new G(),
    f = tf(0, 0, 0, 0),
    obs0 = [],
    obs1 = [],
    g0 = [],
    g1 = [],
    gs = [],
    night = S.t >= 19.5 || S.t < 6;
  const ob = (L, x, z, hw, hd) => (L ? obs1 : obs0).push([x, z, hw, hd]);
  // a straight wall, also a collision segment on its floor (L: 0 ground, 1 upstairs); door gaps are left out by the caller
  const wall = (L, x1, z1, x2, z2, y0, y1, col, lo) => {
    (L ? g1 : g0).push([x1, z1, x2, z2]);
    const len = Math.hypot(x2 - x1, z2 - z1),
      r = Math.atan2(x2 - x1, z2 - z1),
      ff = tf((x1 + x2) / 2, 0, (z1 + z2) / 2, r);
    if (lo) {
      q.box(ff, 0, y0, 0, 0.2, Math.min(1.05, y1 - y0), len, lo);
      if (y1 - y0 > 1.05) {
        q.box(ff, 0, y0 + 1.05, 0, 0.2, y1 - y0 - 1.05, len, col);
        q.box(ff, 0, y0 + 1.02, 0, 0.26, 0.06, len, '#e9e4d8');
      }
    } else q.box(ff, 0, y0, 0, 0.2, y1 - y0, len, col);
    q.box(ff, 0, y0, 0, 0.26, 0.12, len, '#f4f1ea');
  };
  // a wall run with a door gap: from (x1,z1) to (x2,z2) along one axis, gap from g0..g1 along that axis, with a lintel above the door
  const wallD = (L, ax, fixed, from, to, d0, d1, y0, y1, col, lo, dh) => {
    const P = u => (ax == 'x' ? [u, fixed] : [fixed, u]);
    wall(L, ...P(from), ...P(d0), y0, y1, col, lo);
    wall(L, ...P(d1), ...P(to), y0, y1, col, lo);
    const [mx, mz] = P((d0 + d1) / 2),
      ff = tf(mx, 0, mz, ax == 'x' ? PI / 2 : 0);
    q.box(ff, 0, y0 + (dh || 2.4), 0, 0.2, y1 - y0 - (dh || 2.4), d1 - d0, col);
    g_trim(ff, d1 - d0, y0, dh || 2.4);
  };
  const g_trim = (ff, w, y0, h) => {
    for (const s of [-1, 1]) q.box(ff, 0, y0, s * (w / 2 + 0.06), 0.28, h + 0.1, 0.12, '#f4f1ea');
    q.box(ff, 0, y0 + h, 0, 0.28, 0.12, w + 0.24, '#f4f1ea');
  };
  const floor = (x0, z0, x1, z1, y, fn, tile) => {
    const t = tile || 1;
    for (let x = x0; x < x1 - 1e-6; x += t)
      for (let z = z0; z < z1 - 1e-6; z += t) {
        const X = Math.min(x + t, x1),
          Z = Math.min(z + t, z1);
        q.quad([x, y, Z], [X, y, Z], [X, y, z], [x, y, z], fn(x, z));
      }
  };
  const ceil = (x0, z0, x1, z1, y, c) => q.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], c);
  const plank = (x, z) =>
    ['#7a5232', '#83593a', '#704a2c', '#8a6040'][
      (Math.floor(x / 0.25) * 7 + Math.floor(z / 1.2 + (Math.floor(x / 0.25) % 2) * 0.5) * 3) & 3
    ];
  const marbleC = (x, z) => {
    const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
    const v = h - Math.floor(h);
    return v < 0.33 ? '#f1ece2' : v < 0.66 ? '#ebe4d6' : '#f5f1e9';
  };
  const WALL = '#d9b98a',
    LOW = '#f4f0e6',
    UP = '#e2c9a0';
  // ---- polished marble floors (glossy material) for the rotunda, entry, kitchen
  const NR = 48;
  for (let k = 0; k < NR; k++) {
    const a = (k / NR) * PI * 2,
      b = ((k + 1) / NR) * PI * 2;
    let rp = 0;
    for (const [r2, c] of [
      [0.55, '#b8893f'],
      [1.25, null],
      [2.6, null],
      [3.9, null],
      [4.25, '#c9b27a'],
      [R, 'brick'],
    ]) {
      const sub = c == 'brick' ? 4 : 1;
      for (let j = 0; j < sub; j++) {
        const ra = rp + ((r2 - rp) * j) / sub,
          rb = rp + ((r2 - rp) * (j + 1)) / sub,
          cc =
            c == 'brick'
              ? ['#9a5a3c', '#a8674a', '#8c4f34', '#b07152', '#7f4a33'][(k * 3 + j * 2 + (j % 2 ? k >> 1 : 0)) % 5]
              : c || (r2 == 1.25 ? (k % 2 ? '#efe8dc' : '#d8c7a3') : (k + Math.floor(r2)) % 2 ? '#f2ede3' : '#e9e2d3');
        qp.quad(miP(ra, a, 0.002), miP(ra, b, 0.002), miP(rb, b, 0.002), miP(rb, a, 0.002), cc);
      }
      rp = r2;
    }
  }
  // entry vestibule: brick pavers to the front door
  for (let x = -2.3; x < 2.29; x += 0.46)
    for (let z = 7; z < 10.99; z += 0.23) {
      const o = (Math.round((z - 7) / 0.23) % 2) * 0.23;
      const X0 = Math.max(-2.3, x - o),
        X1 = Math.min(2.3, x - o + 0.46);
      if (X1 > X0)
        qp.quad(
          [X0, 0.002, z + 0.23],
          [X1, 0.002, z + 0.23],
          [X1, 0.002, z],
          [X0, 0.002, z],
          ['#9a5a3c', '#a8674a', '#8c4f34', '#b07152'][(Math.round(x * 7) + Math.round(z * 13)) & 3],
        );
    }
  // kitchen marble tiles
  for (let x = 6.6; x < 11.99; x += 0.75)
    for (let z = -1.9; z < 10.99; z += 0.75)
      qp.quad(
        [x, 0.002, Math.min(z + 0.75, 11)],
        [Math.min(x + 0.75, 12), 0.002, Math.min(z + 0.75, 11)],
        [Math.min(x + 0.75, 12), 0.002, z],
        [x, 0.002, z],
        marbleC(x, z),
      );
  // wood floors: dining, library, living room, game room, all of upstairs
  floor(-6.5, -11, 6.5, -5.5, 0.001, plank, 0.25);
  floor(-12, -11, -6.5, -2, 0.001, plank, 0.25);
  floor(-12, -2, -6.5, 11, 0.001, plank, 0.25);
  floor(6.5, -11, 12, -2, 0.001, plank, 0.25);
  floor(-12, -11, 12, -5.5, H, plank, 0.25);
  // ceilings: ground rooms at C, upstairs rooms at H+3
  ceil(-6.5, -11, 6.5, -5.5, C, '#f6f3ec');
  ceil(-12, -11, -6.5, 11, C, '#f6f3ec');
  ceil(6.5, -11, 12, 11, C, '#f6f3ec');
  ceil(-2.3, 7, 2.3, 11, C, '#f6f3ec');
  ceil(-12, -11, 12, -5.5, H + 3, '#f6f3ec');
  q.quad([-12, H - 0.02, -11], [-12, H - 0.02, -5.5], [12, H - 0.02, -5.5], [12, H - 0.02, -11], '#f6f3ec');
  // ---- the rotunda wall: tan above white wainscot, openings to the entry, both wings, the dining room and (upstairs) the hall
  const TOP = 8.6,
    NA = 96;
  for (let k = 0; k < NA; k++) {
    const a = (k / NA) * PI * 2 - PI,
      b = ((k + 1) / NA) * PI * 2 - PI,
      m = (a + b) / 2,
      A = Math.abs(m);
    let spans = [[0, TOP]];
    const cut = (y0, y1) => {
      spans = spans.flatMap(([u, v]) =>
        v <= y0 || u >= y1
          ? [[u, v]]
          : [
              [u, Math.max(u, y0)],
              [Math.min(v, y1), v],
            ].filter(([p, o]) => o - p > 0.01),
      );
    };
    if (A < 0.35) cut(0, 3.1);
    if (A > 0.5 && A < 0.72) cut(0, 2.5);
    if (A > 2.8) cut(0, C);
    if (A > PI - 0.24) cut(H, H + 2.7);
    for (const [u, v] of spans) {
      const seg = (y0, y1, c) => {
        if (y1 > y0) q.quad(miP(R, a, y0), miP(R, b, y0), miP(R, b, y1), miP(R, a, y1), c);
      };
      seg(u, Math.min(v, 1.1), LOW);
      seg(Math.max(u, 1.1), Math.min(v, H - 0.2), WALL);
      seg(Math.max(u, H - 0.2), Math.min(v, H + 0.05), '#f4f1ea');
      seg(Math.max(u, H + 0.05), Math.min(v, H + 1.05), LOW);
      seg(Math.max(u, H + 1.05), Math.min(v, TOP - 0.3), WALL);
      seg(Math.max(u, TOP - 0.3), v, '#f4f1ea');
    }
    // collision: ground ring with its openings; upstairs ring with the hall opening
    const s0 = [...miP(R + 0.05, a, 0).filter((_, i) => i != 1), ...miP(R + 0.05, b, 0).filter((_, i) => i != 1)];
    if (!(A < 0.35 || (A > 0.5 && A < 0.72) || A > 2.8)) g0.push(s0);
    if (!(A > PI - 0.24)) g1.push(s0);
  }
  // the dome: a coffered ring and a shallow cupola with recessed lights
  for (let k = 0; k < NA; k++) {
    const a = (k / NA) * PI * 2,
      b = ((k + 1) / NA) * PI * 2;
    q.quad(miP(R, a, TOP), miP(R, b, TOP), miP(R - 0.9, b, TOP), miP(R - 0.9, a, TOP), '#f4f1ea');
    q.quad(
      miP(R - 0.9, a, TOP),
      miP(R - 0.9, b, TOP),
      miP(R - 0.9, b, TOP + 0.45),
      miP(R - 0.9, a, TOP + 0.45),
      '#efe6d4',
    );
    for (let j = 0; j < 6; j++) {
      const t0 = j / 6,
        t1 = (j + 1) / 6,
        rr = u => (R - 0.9) * Math.cos((u * PI) / 2),
        yy = u => TOP + 0.45 + 1.9 * Math.sin((u * PI) / 2);
      q.quad(
        miP(rr(t0), a, yy(t0)),
        miP(rr(t0), b, yy(t0)),
        miP(rr(t1), b, yy(t1)),
        miP(rr(t1), a, yy(t1)),
        j < 1 ? '#e9d9b9' : '#f0e2c4',
      );
    }
  }
  for (let k = 0; k < 12; k++) {
    const [x, , z] = miP(R - 0.45, (k / 12) * PI * 2, 0);
    qg.box(f, x, TOP - 0.02, z, 0.22, 0.02, 0.22, '#fff8e0');
  }
  // ---- the twin curved stairs: carpeted treads with wood risers, white curved stringer wall underneath, iron balusters, polished rail
  const N = 20,
    da = (a1 - a0) / N,
    qw = new G();
  for (const s of [-1, 1]) {
    for (let k = 0; k < N; k++) {
      const A0 = a0 + k * da,
        A1 = A0 + da,
        y = ((k + 1) * H) / N,
        y0 = (k * H) / N,
        u = s * A0,
        v = s * A1;
      q.quad(miP(r1, u, y), miP(R, u, y), miP(R, v, y), miP(r1, v, y), '#7b4f33');
      q.quad(
        miP(r1, u, y - 0.01),
        miP(R, u, y - 0.01),
        miP(R - 0.05, u, y + 0.005),
        miP(r1 + 0.05, u, y + 0.005),
        '#5a3420',
      );
      qw.quad(miP(r1, u, y0), miP(R, u, y0), miP(R, u, y), miP(r1, u, y), '#6a4128');
      // the white stringer: the curved wall under the inside edge
      q.quad(
        miP(r1 - 0.02, u, 0),
        miP(r1 - 0.02, v, 0),
        miP(r1 - 0.02, v, y),
        miP(r1 - 0.02, u, y),
        k % 2 ? '#f6f3ec' : '#f3efe7',
      );
      q.quad(
        miP(r1 - 0.02, u, y - 0.04),
        miP(r1 - 0.02, v, y - 0.04),
        miP(r1 - 0.02, v, y + 0.14),
        miP(r1 - 0.02, u, y + 0.14),
        '#5a3420',
      );
      // balusters, two per tread
      for (const t of [0.25, 0.75]) {
        const [x, , z] = miP(r1 + 0.07, s * (A0 + da * t), 0);
        q.box(f, x, y, z, 0.035, 0.92, 0.035, '#1c1a19');
      }
    }
    // handrail: polished wood, following the stair up and around the balcony
    const rail = (A, Y) => miP(r1 + 0.07, s * A, Y),
      M = 40;
    for (let k = 0; k < M; k++) {
      const A = a0 + ((PI - a0) * k) / M,
        B = a0 + ((PI - a0) * (k + 1)) / M,
        hy = t => (t < a1 ? (H * (t - a0)) / (a1 - a0) : H) + 0.95,
        p = rail(A, hy(A)),
        p2 = rail(B, hy(B)),
        l = Math.hypot(p2[0] - p[0], p2[1] - p[1], p2[2] - p[2]),
        r = Math.atan2(p2[0] - p[0], p2[2] - p[2]),
        pit = Math.atan2(p2[1] - p[1], Math.hypot(p2[0] - p[0], p2[2] - p[2]));
      const ff = (x, y, z) => {
        const cy = Math.cos(pit),
          sy = Math.sin(pit),
          Y = y * cy + z * sy,
          Z = -y * sy + z * cy;
        return tf((p[0] + p2[0]) / 2, (p[1] + p2[1]) / 2, (p[2] + p2[2]) / 2, r)(x, Y, Z);
      };
      qw.box(ff, 0, -0.04, 0, 0.09, 0.08, l + 0.02, '#7a4421');
      if (B > a1)
        for (const t of [0.25, 0.75]) {
          const [x, , z] = miP(r1 + 0.07, s * (A + (B - A) * t), 0);
          q.box(f, x, H, z, 0.035, 0.92, 0.035, '#1c1a19');
        }
    }
    // newel post and a curl at the bottom
    {
      const [x, , z] = miP(r1 + 0.07, s * (a0 - 0.03), 0);
      qw.box(f, x, 0, z, 0.2, 1.15, 0.2, '#6a3a1c');
      qw.box(f, x, 1.15, z, 0.26, 0.08, 0.26, '#7a4421');
      miRev(
        qw,
        x,
        1.23,
        z,
        [
          [0.09, 0],
          [0.11, 0.06],
          [0.06, 0.14],
          [0, 0.17],
        ],
        10,
        '#7a4421',
      );
    }
    // balcony slab: ring from the stair top around the back
    for (let k = 0; k < 16; k++) {
      const A = a1 + ((PI - a1) * k) / 16,
        B = a1 + ((PI - a1) * (k + 1)) / 16;
      q.quad(miP(r1, s * A, H), miP(R, s * A, H), miP(R, s * B, H), miP(r1, s * B, H), '#7b4f33');
      q.quad(miP(r1, s * A, H - 0.35), miP(r1, s * B, H - 0.35), miP(r1, s * B, H), miP(r1, s * A, H), '#f4f1ea');
      q.quad(
        miP(r1, s * A, H - 0.35),
        miP(R, s * A, H - 0.35),
        miP(R, s * B, H - 0.35),
        miP(r1, s * B, H - 0.35),
        '#f6f3ec',
      );
    }
    // collision: inner edge of the stair (ground blocks under-stair; stairs keep you on); balcony railing upstairs
    const arc = (list, A0, A1, r) => {
      const n = Math.max(2, Math.ceil((A1 - A0) / 0.08));
      for (let k = 0; k < n; k++) {
        const u = s * (A0 + ((A1 - A0) * k) / n),
          v = s * (A0 + ((A1 - A0) * (k + 1)) / n),
          p = miP(r, u, 0),
          p2 = miP(r, v, 0);
        list.push([p[0], p[2], p2[0], p2[2]]);
      }
    };
    arc(g0, a0 + 0.25, a1 + 0.02, r1 - 0.05);
    arc(gs, a0 - 0.05, a1 + 0.05, r1 - 0.05);
    arc(gs, a0 - 0.3, a1 + 0.3, R + 0.05);
    arc(g1, a0, PI, r1 - 0.05);
    // the curved wall continues under the balcony at the back, framing the dining-room arch
    for (let k = 0; k < 8; k++) {
      const A = a1 + ((2.8 - a1) * k) / 8,
        B = a1 + ((2.8 - a1) * (k + 1)) / 8;
      q.quad(
        miP(r1 - 0.02, s * A, 0),
        miP(r1 - 0.02, s * B, 0),
        miP(r1 - 0.02, s * B, H - 0.35),
        miP(r1 - 0.02, s * A, H - 0.35),
        '#f6f3ec',
      );
    }
  }
  // the arch into the dining room, under the balcony
  for (const s of [-1, 1]) {
    const p = miP(r1, s * 2.8, 0),
      p2 = miP(R, s * 2.8, 0);
    q.quad([p[0], 0, p[2]], [p2[0], 0, p2[2]], [p2[0], H - 0.35, p2[2]], [p[0], H - 0.35, p[2]], '#f4f1ea');
    g0.push([p[0], p[2], p2[0], p2[2]]);
    for (let k = 0; k < 8; k++) {
      const A = a1 + ((2.8 - a1) * k) / 8,
        B = a1 + ((2.8 - a1) * (k + 1)) / 8,
        u = miP(r1 - 0.05, s * A, 0),
        v = miP(r1 - 0.05, s * B, 0);
      g0.push([u[0], u[2], v[0], v[2]]);
    }
  }
  for (let k = 0; k < 64; k++) {
    const a = (k / 64) * PI * 2,
      b = ((k + 1) / 64) * PI * 2;
    q.quad(
      miP(R, a, -0.002),
      miP(R * 1.45, a, -0.002),
      miP(R * 1.45, b, -0.002),
      miP(R, b, -0.002),
      k % 2 ? '#7a5232' : '#83593a',
    );
  }
  for (let k = 0; k < 64; k++) {
    const a = (k / 64) * PI * 2,
      b = ((k + 1) / 64) * PI * 2;
    q.quad(
      miP(R, a, C - 0.005),
      miP(R, b, C - 0.005),
      miP(R * 1.45, b, C - 0.005),
      miP(R * 1.45, a, C - 0.005),
      '#f6f3ec',
    );
  }
  // ---- straight walls (with collision)
  // outer shell, ground and upstairs
  wall(0, -12, -11, 12, -11, 0, C, WALL, LOW);
  wall(0, -12, -11, -12, 11, 0, C, WALL, LOW);
  wall(0, 12, -11, 12, 11, 0, C, WALL, LOW);
  wall(0, -12, 11, -1, 11, 0, C, WALL, LOW);
  wall(0, 1, 11, 12, 11, 0, C, WALL, LOW);
  wall(1, -12, -11, 12, -11, H, H + 3, UP, LOW);
  wall(1, -12, -11, -12, -5.5, H, H + 3, UP, LOW);
  wall(1, 12, -11, 12, -5.5, H, H + 3, UP, LOW);
  // wing inner walls with doors from the rotunda pockets
  for (const s of [-1, 1]) {
    wallD(0, 'z', s * 6.5, -11, -2, -9.4, -7.2, 0, C, WALL, LOW);
    wallD(0, 'z', s * 6.5, -2, 11, 5.3, 6.9, 0, C, WALL, LOW);
    // the corner pockets: closed off at the front and back
    wall(0, s * 2.3, 7.5, s * 6.5, 7.5, 0, C, WALL, LOW);
    wall(0, s * 2.3, 7, s * 2.3, 11, 0, C, WALL, LOW);
    wall(0, s * 2.2, -5.5, s * 6.5, -5.5, 0, C, WALL, LOW);
    // wing partitions (living | library, kitchen | game room)
    wallD(0, 'x', -2, s < 0 ? -12 : 6.5, s < 0 ? -6.5 : 12, s < 0 ? -10.2 : 8.4, s < 0 ? -8.4 : 10.2, 0, C, WALL, LOW);
    // upstairs: front wall of the back rooms, hall walls with doors
    wall(1, s * 1.55, -5.5, s * 12, -5.5, H, H + 3, UP, LOW);
    wallD(1, 'z', s * 1.55, -11, -5.5, -9.2, -7.6, H, H + 3, UP, LOW);
  }
  // front door
  q.box(f, 0, 0, 10.98, 2, 2.6, 0.08, '#4a2e1e');
  q.box(f, 0, 2.6, 10.98, 2.3, 0.2, 0.12, '#f4f1ea');
  for (const s of [-1, 1]) {
    q.box(f, s * 0.5, 0.15, 10.92, 0.8, 2.2, 0.02, '#5a3a26');
    qg.box(f, s * 0.5, 1.5, 10.9, 0.5, 0.9, 0.01, night ? '#2a3550' : '#d7e8f2');
    q.box(f, s * 0.12, 1.2, 10.9, 0.04, 0.25, 0.05, '#c9a24a');
  }
  // ---- windows with drapes (daylight or night sky)
  const winC = night ? '#1d2740' : '#cfe3f0',
    win = (x, y, z, w, h, ax) => {
      const B = (a, b, ww, hh, c, o) =>
        ax == 'z'
          ? q.box(f, x + (o || 0), y + b, z + a, 0.06, hh, ww, c)
          : q.box(f, x + a, y + b, z + (o || 0), ww, hh, 0.06, c);
      B(0, -0.1, w + 0.3, h + 0.2, '#f4f1ea');
      ax == 'z'
        ? qg.box(f, x + (x > 0 ? -0.05 : 0.05), y, z, 0.02, h, w, winC)
        : qg.box(f, x, y, z + (z > 0 ? -0.05 : 0.05), w, h, 0.02, winC);
      for (const s of [-1, 1]) {
        const off = s * (w / 2 + 0.15),
          c = ax == 'z' ? [x + (x > 0 ? -0.14 : 0.14), z + off] : [x + off, z + (z > 0 ? -0.14 : 0.14)];
        q.box(f, c[0], y - 1, c[1], ax == 'z' ? 0.12 : 0.4, h + 1.3, ax == 'z' ? 0.4 : 0.12, '#b5582a');
      }
    };
  win(-3, 1, -10.92, 1.6, 2, 'x');
  win(3, 1, -10.92, 1.6, 2, 'x');
  win(-11.92, 1, 6, 1.6, 1.8, 'z');
  win(-11.92, 1, 1.5, 1.6, 1.8, 'z');
  win(11.92, 1, -6.5, 1.6, 1.8, 'z');
  win(-10, H + 0.9, -10.92, 1.6, 1.8, 'x');
  win(-3.5, H + 0.9, -10.92, 1.6, 1.8, 'x');
  win(10.5, H + 0.9, -10.92, 1.4, 1.8, 'x');
  win(3.5, H + 0.9, -10.92, 1.4, 1.8, 'x');
  win(0, H + 0.9, -10.92, 1.2, 1.8, 'x');
  // ---- framed art
  const art = (x, y, z, w, h, r, c1, c2) => {
    const ff = tf(x, y, z, r);
    q.box(ff, 0, 0, 0, w, h, 0.06, '#141414');
    q.box(ff, 0, 0.1, 0.035, w - 0.2, h - 0.2, 0.01, '#efe6d0');
    q.box(ff, 0, h * 0.3, 0.045, w * 0.45, h * 0.4, 0.01, c1);
    q.box(ff, 0, h * 0.38, 0.05, w * 0.22, h * 0.22, 0.01, c2);
  };
  for (const s of [-1, 1]) {
    const A = PI - 0.62,
      p = miP(R - 0.04, s * A, 0);
    art(p[0], H + 1.15, p[2], 1.3, 1.3, s * A + PI, '#2b2622', '#d9c9a0');
  }
  art(0, 1.2, -10.85, 1, 1, 0, '#3a4a3a', '#d6c79a');
  art(-11.85, 1.3, -4.4, 1.4, 1, PI / 2, '#6a3a2a', '#e0c07a');
  art(11.85, 1.3, 3, 1.2, 1, -PI / 2, '#2a3a5a', '#e9e2cf');
  art(-6, H + 1.2, -10.85, 1.2, 1, 0, '#4a2a3a', '#d9c09a');
  // ---- the grand chandelier: wrought iron rings with candle lights
  {
    const cy = 5.5;
    q.box(f, 0, cy + 1.2, zc, 0.04, TOP + 2.3 - cy - 1.2, 0.04, '#1b1916');
    miRev(
      q,
      0,
      cy - 0.3,
      zc,
      [
        [0.02, 0],
        [0.12, 0.15],
        [0.18, 0.5],
        [0.1, 0.9],
        [0.05, 1.2],
      ],
      10,
      '#24201b',
    );
    for (const [rr, yy, n] of [
      [1.05, cy, 10],
      [0.65, cy + 0.55, 7],
    ]) {
      for (let k = 0; k < n; k++) {
        const a = (k / n) * PI * 2,
          b = ((k + 1) / n) * PI * 2,
          x = Math.sin(a) * rr,
          z = zc + Math.cos(a) * rr,
          x2 = Math.sin(b) * rr,
          z2 = zc + Math.cos(b) * rr,
          ff = tf((x + x2) / 2, yy, (z + z2) / 2, Math.atan2(x2 - x, z2 - z));
        q.box(ff, 0, 0, 0, 0.03, 0.03, Math.hypot(x2 - x, z2 - z) + 0.02, '#24201b');
        q.box(f, x, yy, z, 0.05, 0.12, 0.05, '#c9a24a');
        qg.box(f, x, yy + 0.12, z, 0.04, 0.14, 0.04, '#fff3d0');
        miRev(
          qg,
          x,
          yy + 0.26,
          z,
          [
            [0.03, 0],
            [0.045, 0.05],
            [0, 0.13],
          ],
          6,
          '#ffe9a8',
        );
      }
    }
  }
  // ---- under the stairs and at their feet: tall black vases with ferns, a round table with a lamp, potted orchids
  const fern = (x, y, z, s) => {
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * PI * 2 + 0.3,
        ff = tf(x, y, z, a);
      const pit = 0.75;
      ff &&
        q.box(
          (X, Y, Z) => {
            const cy = Math.cos(pit),
              sy = Math.sin(pit),
              y2 = Y * cy - Z * sy,
              z2 = Y * sy + Z * cy;
            return ff(X, y2, z2);
          },
          0,
          0,
          0,
          0.18 * s,
          0.03,
          0.9 * s,
          k % 2 ? '#3f7a35' : '#4c8a3c',
        );
    }
    miRev(
      q,
      x,
      y,
      z,
      [
        [0.12 * s, 0],
        [0.2 * s, 0.15 * s],
        [0, 0.3 * s],
      ],
      7,
      '#3f7a35',
    );
  };
  const vase = (x, z, h, c) => {
    miRev(
      q,
      x,
      0,
      z,
      [
        [0.16, 0],
        [0.22, 0.1],
        [0.24, h * 0.6],
        [0.16, h * 0.85],
        [0.12, h],
        [0.15, h + 0.05],
      ],
      12,
      c,
    );
    fern(x, h, z, 1);
  };
  for (const s of [-1, 1]) {
    const p = miP(r1 - 0.6, s * (a0 + 0.15), 0);
    vase(p[0], p[2], 1.05, '#1b1b1d');
    const p2 = miP(r1 - 0.6, s * (a0 + 0.45), 0);
    vase(p2[0], p2[2], 0.75, '#2a2926');
    ob(0, p[0], p[2], 0.3, 0.3);
    ob(0, p2[0], p2[2], 0.3, 0.3);
  }
  {
    const [x, , z] = miP(r1 - 0.55, 1.75, 0);
    miRev(
      qw,
      x,
      0,
      z,
      [
        [0.25, 0],
        [0.08, 0.06],
        [0.06, 0.7],
        [0.1, 0.72],
        [0.5, 0.74],
        [0.5, 0.78],
        [0, 0.79],
      ],
      16,
      '#3a2416',
    );
    miRev(
      q,
      x,
      0.79,
      z,
      [
        [0.08, 0],
        [0.12, 0.15],
        [0.04, 0.35],
        [0.04, 0.55],
      ],
      10,
      '#8a6a3a',
    );
    miRev(
      qg,
      x,
      1.3,
      z,
      [
        [0.32, 0],
        [0.18, 0.38],
        [0, 0.39],
      ],
      12,
      '#2a2723',
    );
    qg.box(f, x, 1.2, z, 0.05, 0.1, 0.05, '#fff0c8');
    miRev(
      q,
      x - 0.25,
      0.79,
      z + 0.1,
      [
        [0.05, 0],
        [0.08, 0.12],
        [0.04, 0.25],
      ],
      8,
      '#d6563a',
    );
    ob(0, x, z, 0.5, 0.5);
  }
  {
    const [x, , z] = miP(r1 - 0.55, -1.75, 0);
    miRev(
      q,
      x,
      0,
      z,
      [
        [0.2, 0],
        [0.26, 0.3],
        [0.2, 0.5],
      ],
      10,
      '#efe8dc',
    );
    for (let k = 0; k < 6; k++)
      q.box(f, x + Math.sin(k) * 0.1, 0.5, z + Math.cos(k) * 0.1, 0.03, 0.5 + k * 0.05, 0.03, '#4c8a3c');
    for (let k = 0; k < 5; k++)
      q.box(
        f,
        x + Math.sin(k * 1.3) * 0.18,
        0.85 + k * 0.08,
        z + Math.cos(k * 1.3) * 0.18,
        0.08,
        0.06,
        0.08,
        '#f4f1fa',
      );
    ob(0, x, z, 0.3, 0.3);
  }
  // a large urn on the medallion side of the entry, and urns flanking the dining arch
  for (const s of [-1, 1]) {
    const [ux, , uz] = miP(4.3, s * 2.62, 0);
    miRev(
      q,
      ux,
      0,
      uz,
      [
        [0.2, 0],
        [0.3, 0.15],
        [0.38, 0.5],
        [0.3, 0.85],
        [0.18, 1],
        [0.24, 1.08],
      ],
      14,
      ['#f2ede3', '#c9a24a', '#f2ede3'],
    );
    ob(0, ux, uz, 0.4, 0.4);
    miRev(
      q,
      s * 1.85,
      0,
      8.6,
      [
        [0.18, 0],
        [0.26, 0.2],
        [0.3, 0.55],
        [0.18, 0.85],
        [0.22, 0.9],
      ],
      12,
      '#24323f',
    );
    fern(s * 1.85, 0.9, 8.6, 0.8);
    ob(0, s * 1.85, 8.6, 0.35, 0.35);
  }
  // ---- dining room: long table, high-back chairs, a chandelier, palms in the corners, a rug
  q.box(f, 0, 0.004, -8.3, 6, 0.01, 3.6, '#8a3b2a');
  q.box(f, 0, 0.008, -8.3, 5.6, 0.01, 3.2, '#b98a5a');
  qw.box(f, 0, 0.72, -8.3, 3.6, 0.06, 1.3, '#3e2315');
  for (const [x, z] of [
    [-1.6, -8.85],
    [1.6, -8.85],
    [-1.6, -7.75],
    [1.6, -7.75],
  ])
    q.box(f, x, 0, z, 0.09, 0.72, 0.09, '#2e1a10');
  ob(0, 0, -8.3, 1.85, 0.7);
  for (const x of [-1.1, 0, 1.1])
    for (const s of [-1, 1]) {
      const z = -8.3 + s * 1.05,
        ff = tf(x, 0, z, s > 0 ? 0 : PI);
      q.box(ff, 0, 0, 0, 0.48, 0.45, 0.46, '#2e1a10');
      q.box(ff, 0, 0.45, -0.2, 0.48, 0.85, 0.07, '#2e1a10');
      q.box(ff, 0, 0.45, 0, 0.44, 0.06, 0.42, '#6b4a33');
      ob(0, x, z, 0.25, 0.25);
    }
  for (const s of [-1, 1]) {
    const ff = tf(s * 2.3, 0, -8.3, (s * PI) / 2);
    q.box(ff, 0, 0, 0, 0.5, 0.45, 0.5, '#2e1a10');
    q.box(ff, 0, 0.45, -0.22, 0.5, 1, 0.07, '#2e1a10');
    ob(0, s * 2.3, -8.3, 0.28, 0.28);
  }
  {
    miRev(
      q,
      0,
      2.3,
      -8.3,
      [
        [0.02, 0],
        [0.35, 0.05],
        [0.45, 0.3],
        [0.3, 0.55],
        [0.05, 0.7],
      ],
      10,
      '#24201b',
    );
    q.box(f, 0, 2.95, -8.3, 0.03, C - 2.95, 0.03, '#1b1916');
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * PI * 2,
        x = Math.sin(a) * 0.5,
        z = -8.3 + Math.cos(a) * 0.5;
      qg.box(f, x, 2.4, z, 0.04, 0.12, 0.04, '#fff3d0');
    }
  }
  const palm = (x, z, h) => {
    miRev(
      q,
      x,
      0,
      z,
      [
        [0.28, 0],
        [0.32, 0.5],
        [0.26, 0.55],
      ],
      10,
      '#a0603a',
    );
    q.box(f, x, 0.5, z, 0.07, h, 0.07, '#6b5a3a');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2,
        ff = tf(x, 0.5 + h, z, a);
      q.box(
        (X, Y, Z) => {
          const p = 0.55,
            cy = Math.cos(p),
            sy = Math.sin(p),
            y2 = Y * cy - Z * sy,
            z2 = Y * sy + Z * cy;
          return ff(X, y2, z2);
        },
        0,
        0,
        0.55,
        0.25,
        0.02,
        1.1,
        k % 2 ? '#3d7a34' : '#4a8a3c',
      );
    }
    ob(0, x, z, 0.4, 0.4);
  };
  palm(-5.7, -10.2, 1.5);
  palm(5.7, -10.2, 1.5);
  palm(-5.7, -6.3, 1.2);
  palm(5.7, -6.3, 1.2);
  // sideboard with vases
  qw.box(f, -4.8, 0, -10.7, 2, 0.9, 0.45, '#3e2315');
  ob(0, -4.8, -10.7, 1.05, 0.3);
  miRev(
    q,
    -5.3,
    0.9,
    -10.7,
    [
      [0.1, 0],
      [0.16, 0.2],
      [0.08, 0.42],
      [0.1, 0.46],
    ],
    10,
    '#2a5a8a',
  );
  miRev(
    q,
    -4.4,
    0.9,
    -10.7,
    [
      [0.08, 0],
      [0.14, 0.12],
      [0.06, 0.32],
    ],
    10,
    '#c9a24a',
  );
  miRev(
    q,
    -4.9,
    0.9,
    -10.65,
    [
      [0.04, 0],
      [0.04, 0.22],
      [0.015, 0.3],
      [0.015, 0.36],
    ],
    8,
    '#3a0d14',
  );
  for (const x of [-4.6, -4.75])
    miRev(
      q,
      x,
      0.9,
      -10.5,
      [
        [0.02, 0],
        [0.005, 0.01],
        [0.005, 0.1],
        [0.035, 0.12],
        [0.03, 0.2],
      ],
      8,
      '#d9e6ea',
    );
  // ---- living room (west wing, front): sofa set, rug, fireplace with a chimney breast, TV, piano
  q.box(f, -9.2, 0.004, 4.5, 4.4, 0.01, 5, '#6a2e2a');
  q.box(f, -9.2, 0.008, 4.5, 4, 0.01, 4.6, '#c7a77a');
  q.box(f, -11.6, 0, 4.5, 0.8, C, 2.4, '#cdbfa8');
  q.box(f, -11.15, 0, 4.5, 0.25, 1.1, 1.6, '#2a2420');
  q.box(f, -11.2, 0, 4.5, 0.3, 0.1, 1.4, '#e85a1a');
  q.box(f, -11.05, 1.1, 4.5, 0.35, 0.1, 2.2, '#f4f1ea');
  ob(0, -11.6, 4.5, 0.45, 1.25);
  miRev(
    q,
    -11,
    1.2,
    3.7,
    [
      [0.07, 0],
      [0.11, 0.1],
      [0.05, 0.3],
    ],
    8,
    '#c9a24a',
  );
  miRev(
    q,
    -11,
    1.2,
    5.3,
    [
      [0.07, 0],
      [0.11, 0.1],
      [0.05, 0.3],
    ],
    8,
    '#c9a24a',
  );
  // sofa facing the fireplace, two armchairs
  {
    const sx = -8,
      ff = tf(sx, 0, 4.5, PI / 2);
    q.box(ff, 0, 0, 0, 2.6, 0.42, 0.95, '#e8e0cf');
    q.box(ff, 0, 0.42, 0.38, 2.6, 0.5, 0.22, '#e8e0cf');
    for (const s of [-1, 1]) q.box(ff, s * 1.2, 0.42, 0, 0.22, 0.25, 0.95, '#ddd3bf');
    for (const s of [-1, 1]) q.box(ff, s * 0.6, 0.42, -0.05, 1.15, 0.1, 0.75, '#efe8da');
    q.box(ff, -0.9, 0.52, 0.2, 0.35, 0.3, 0.12, '#8a3b2a');
    q.box(ff, 0.9, 0.52, 0.2, 0.35, 0.3, 0.12, '#c9a24a');
    ob(0, sx, 4.5, 0.55, 1.35);
  }
  for (const z of [2.3, 6.7]) {
    const ff = tf(-9.5, 0, z, z < 4 ? 0 : PI);
    q.box(ff, 0, 0, 0, 0.9, 0.42, 0.85, '#6b2f2a');
    q.box(ff, 0, 0.42, -0.35, 0.9, 0.55, 0.18, '#6b2f2a');
    for (const s of [-1, 1]) q.box(ff, s * 0.4, 0.42, 0, 0.12, 0.22, 0.85, '#5e2925');
    ob(0, -9.5, z, 0.5, 0.48);
  }
  qw.box(f, -9.6, 0, 4.5, 1, 0.42, 1.4, '#3e2315');
  ob(0, -9.6, 4.5, 0.55, 0.75);
  {
    const bx = -9.6,
      bz = 4.2;
    miRev(
      q,
      bx,
      0.42,
      bz,
      [
        [0.09, 0],
        [0.1, 0.02],
        [0.1, 0.14],
        [0.035, 0.2],
        [0.032, 0.55],
        [0.05, 0.58],
      ],
      12,
      '#5fa58a',
    );
    q.box(tf(bx, 0.52, bz, 0), 0, 0, 0, 0.012, 0.012, 0.2, '#9ac7b5');
    miRev(
      q,
      bx,
      0.6,
      bz + 0.1,
      [
        [0.01, 0],
        [0.035, 0.03],
        [0.03, 0.05],
      ],
      8,
      '#6b6f73',
    );
    miRev(
      q,
      -9.35,
      0.42,
      4.8,
      [
        [0.06, 0],
        [0.07, 0.02],
        [0, 0.025],
      ],
      8,
      '#2b2b2e',
    );
  }
  // TV on the inner wall
  q.box(f, -6.75, 0, 9, 0.5, 0.6, 2.2, '#2b2b2e');
  ob(0, -6.75, 9, 0.3, 1.1);
  q.box(f, -6.62, 0.9, 9, 0.06, 1.1, 1.9, '#111');
  qg.box(f, -6.66, 0.96, 9, 0.02, 0.98, 1.78, night ? '#30445e' : '#1d2733');
  {
    const ff = tf(-8.3, 0, 9.6, -PI / 2);
    q.box(ff, 0, 0, 0, 2.2, 0.42, 0.9, '#4f5a66');
    q.box(ff, 0, 0.42, -0.36, 2.2, 0.5, 0.2, '#47515c');
    ob(0, -8.3, 9.6, 0.5, 1.15);
  }
  // grand piano in the corner
  {
    miRev(
      q,
      -10.6,
      0.62,
      9.6,
      [
        [0.0, 0],
        [0.75, 0],
        [0.75, 0.3],
        [0, 0.3],
      ],
      18,
      '#121212',
    );
    q.box(f, -10.6, 0.92, 9.6, 1.3, 0.02, 1.3, '#1a1a1a');
    for (const [x, z] of [
      [-10.1, 9.1],
      [-11.1, 9.1],
      [-10.6, 10.2],
    ])
      q.box(f, x, 0, z, 0.08, 0.62, 0.08, '#121212');
    q.box(f, -10.6, 0.66, 8.85, 1.1, 0.06, 0.3, '#f4f4f0');
    ob(0, -10.6, 9.6, 0.8, 0.8);
  }
  // ---- library (west wing, back): shelves, a desk, the planning board, a globe
  const shelf = (x, z, len, ax) => {
    const B = (a, b, w, h, d, c) => (ax == 'x' ? q.box(f, x + a, b, z, w, h, d, c) : q.box(f, x, b, z + a, d, h, w, c));
    B(0, 0, len, 2.6, 0.4, '#4a2c18');
    const cols = ['#7a2a20', '#2a4a6a', '#2f5a35', '#8a6a2a', '#5a2a4a', '#c9b892'];
    for (let r = 0; r < 5; r++) {
      B(0, 0.1 + r * 0.5, len - 0.08, 0.04, 0.38, '#3e2315');
      for (let i = 0; i < Math.floor(len / 0.09); i++) {
        const a = -len / 2 + 0.08 + i * 0.09;
        if ((i * 7 + r * 3) % 11 == 0) continue;
        B(a, 0.14 + r * 0.5, 0.07, 0.3 + ((i * 5 + r) % 4) * 0.03, 0.28, cols[(i * 3 + r * 5) % 6]);
      }
    }
  };
  shelf(-10, -10.72, 3.4, 'x');
  shelf(-11.72, -6.5, 4.6, 'z');
  ob(0, -10, -10.72, 1.75, 0.3);
  ob(0, -11.72, -6.5, 0.3, 2.35);
  qw.box(f, -8.9, 0, -6.2, 1.8, 0.76, 0.9, '#4a2c18');
  qw.box(f, -8.9, 0.76, -6.2, 1.9, 0.05, 1, '#3e2315');
  q.box(f, -8.6, 0.81, -6.2, 0.5, 0.02, 0.35, '#f2efe5');
  qg.box(f, -9.4, 0.81, -6.4, 0.1, 0.3, 0.1, '#ffe7b0');
  ob(0, -8.9, -6.2, 0.95, 0.5);
  {
    const ff = tf(-8.9, 0, -5.3, PI);
    q.box(ff, 0, 0, 0, 0.6, 0.48, 0.6, '#6b2f2a');
    q.box(ff, 0, 0.48, -0.26, 0.6, 0.7, 0.1, '#6b2f2a');
    ob(0, -8.9, -5.3, 0.33, 0.33);
  }
  miRev(
    q,
    -7.3,
    0,
    -9.8,
    [
      [0.2, 0],
      [0.05, 0.1],
      [0.04, 0.75],
      [0.08, 0.78],
    ],
    10,
    '#3e2315',
  );
  miRev(
    q,
    -7.3,
    0.78,
    -9.8,
    [
      [0, 0],
      [0.22, 0.06],
      [0.3, 0.3],
      [0.22, 0.54],
      [0, 0.6],
    ],
    14,
    ['#2a5a8a', '#3e7a4a', '#c9b27a'],
  );
  ob(0, -7.3, -9.8, 0.3, 0.3);
  boardMesh(q, f, -7.5, 1.1, -10.86, 'z');
  // ---- kitchen (east wing, front): marble island, counters, range with hood, fridge, stools
  q.box(f, 11.6, 0, 4.5, 0.7, 0.9, 9, '#f2efe8');
  q.box(f, 11.6, 0.9, 4.5, 0.75, 0.05, 9.05, '#e6e1d8');
  q.box(f, 11.95, 1.5, 4.5, 0.1, 0.6, 9, '#f4f1ea');
  q.box(f, 11.7, 1.6, 4.5, 0.45, 0.8, 9, '#f2efe8');
  ob(0, 11.6, 4.5, 0.4, 4.55);
  q.box(f, 11.25, 0.05, 2, 0.05, 0.8, 0.9, '#2b2b2e');
  q.box(f, 11.6, 0.95, 2, 0.65, 0.03, 0.85, '#1c1c1e');
  q.box(f, 11.7, 2.2, 2, 0.55, 0.6, 1, '#c3c7cc');
  q.box(f, 11.55, 0, 9.5, 0.8, 2.2, 1, '#c3c7cc');
  q.box(f, 11.14, 1.1, 9.25, 0.02, 0.5, 0.04, '#8a8f94');
  ob(0, 11.55, 9.5, 0.45, 0.55);
  q.box(f, 9, 0, 4.5, 1.1, 0.9, 3, '#3e2315');
  q.box(f, 9, 0.9, 4.5, 1.3, 0.06, 3.2, '#f2ede3');
  for (let z = 3.3; z < 5.8; z += 0.8) qg.box(f, 9, 0.98, z, 0.02, 0.02, 0.4, '#e0d8c8');
  ob(0, 9, 4.5, 0.7, 1.65);
  for (const z of [3.5, 4.5, 5.5]) {
    miRev(
      q,
      8,
      0,
      z,
      [
        [0.18, 0],
        [0.05, 0.05],
        [0.04, 0.68],
        [0.2, 0.7],
        [0.2, 0.76],
      ],
      10,
      '#2a2420',
    );
    ob(0, 8, z, 0.2, 0.2);
  }
  for (const z of [3.3, 5.7])
    miRev(
      qg,
      9,
      2.3,
      z,
      [
        [0.02, 0],
        [0.18, 0.25],
        [0, 0.26],
      ],
      10,
      '#e9c56a',
    );
  miRev(
    q,
    11.5,
    0.95,
    6.8,
    [
      [0.12, 0],
      [0.2, 0.1],
      [0.12, 0.18],
    ],
    12,
    '#efe8dc',
  );
  for (let k = 0; k < 4; k++)
    q.box(
      f,
      11.5 + Math.sin(k * 1.7) * 0.08,
      1.05,
      6.8 + Math.cos(k * 1.7) * 0.08,
      0.12,
      0.1,
      0.12,
      ['#d9302a', '#e8a12a', '#7ab03a', '#d9302a'][k],
    );
  // ---- game room (east wing, back): pool table, bar, leather chairs
  q.box(f, 9.2, 0, -6.5, 1.6, 0.78, 2.8, '#3e2315');
  q.box(f, 9.2, 0.78, -6.5, 1.5, 0.05, 2.7, '#1f6a3a');
  for (const s of [-1, 1]) q.box(f, 9.2 + s * 0.72, 0.78, -6.5, 0.1, 0.1, 2.8, '#3e2315');
  for (const s of [-1, 1]) q.box(f, 9.2, 0.78, -6.5 + s * 1.37, 1.6, 0.1, 0.1, '#3e2315');
  ob(0, 9.2, -6.5, 0.85, 1.45);
  for (const [x, z, c] of [
    [9, -7, '#f4f4f0'],
    [9.3, -6, '#d9302a'],
    [9.45, -6.1, '#e8c12a'],
    [8.95, -5.9, '#2a4aa8'],
  ])
    miRev(
      q,
      x,
      0.83,
      z,
      [
        [0.03, 0],
        [0.03, 0.06],
      ],
      6,
      c,
    );
  qw.box(f, 11.5, 0, -9, 0.6, 1.05, 3.5, '#3e2315');
  qw.box(f, 11.45, 1.05, -9, 0.75, 0.05, 3.6, '#2a1810');
  ob(0, 11.5, -9, 0.4, 1.8);
  for (let k = 0; k < 6; k++)
    miRev(
      q,
      11.8,
      1.25 + (k % 2) * 0.5,
      -10.3 + k * 0.5,
      [
        [0.05, 0],
        [0.06, 0.2],
        [0.02, 0.32],
      ],
      6,
      ['#2f6a35', '#8a2a20', '#c9a24a'][k % 3],
    );
  q.box(f, 11.9, 1.2, -9, 0.15, 0.03, 3.4, '#3e2315');
  q.box(f, 11.9, 1.7, -9, 0.15, 0.03, 3.4, '#3e2315');
  for (const z of [-10, -9, -8]) {
    miRev(
      q,
      10.6,
      0,
      z,
      [
        [0.18, 0],
        [0.05, 0.05],
        [0.04, 0.72],
        [0.2, 0.74],
        [0.2, 0.8],
      ],
      10,
      '#2a2420',
    );
    ob(0, 10.6, z, 0.2, 0.2);
  }
  miRev(
    qg,
    9.2,
    2.6,
    -6.5,
    [
      [0.02, 0],
      [0.25, 0.2],
      [0, 0.21],
    ],
    10,
    '#e9c56a',
  );
  // ---- upstairs: master bedroom (west), lounge (east), hall
  // bed with a tall headboard against the back wall
  {
    const bx = -7,
      bz = -9.6;
    q.box(f, bx, H, bz, 2.2, 0.5, 2.4, '#3e2315');
    q.box(f, bx, H + 0.5, bz, 2.1, 0.25, 2.3, '#f4f2ee');
    q.box(f, bx, H + 0.75, bz + 0.45, 2.12, 0.1, 1.4, '#7a2a30');
    for (const s of [-1, 1]) q.box(f, bx + s * 0.5, H + 0.75, bz - 0.85, 0.8, 0.18, 0.4, '#fff');
    q.box(f, bx, H, bz - 1.25, 2.4, 1.6, 0.12, '#4a2c18');
    q.box(f, bx, H + 1.6, bz - 1.25, 2.5, 0.1, 0.16, '#3e2315');
    ob(1, bx, bz, 1.15, 1.25);
    for (const s of [-1, 1]) {
      qw.box(f, bx + s * 1.55, H, bz - 0.9, 0.6, 0.6, 0.5, '#3e2315');
      miRev(
        q,
        bx + s * 1.55,
        H + 0.6,
        bz - 0.9,
        [
          [0.1, 0],
          [0.13, 0.12],
          [0.05, 0.3],
        ],
        8,
        '#c9a24a',
      );
      miRev(
        qg,
        bx + s * 1.55,
        H + 0.9,
        bz - 0.9,
        [
          [0.2, 0],
          [0.12, 0.25],
          [0, 0.26],
        ],
        10,
        '#f3e7c8',
      );
      ob(1, bx + s * 1.55, bz - 0.9, 0.33, 0.28);
    }
    q.box(f, bx, H + 0.004, bz + 2, 3.4, 0.01, 2.2, '#d9cdb4');
  }
  // the wardrobe mesh is built at floor 0; lift it
  const wl = new G();
  wardMesh(wl, -11.62, -7.4, PI / 2);
  const sl = new G();
  safeMesh(sl, -11.65, -9.4, PI / 2);
  ob(1, -11.62, -7.4, 0.35, 0.8);
  ob(1, -11.65, -9.4, 0.3, 0.3);
  qw.box(f, -4, H, -5.85, 1.8, 0.85, 0.5, '#3e2315');
  miRev(
    q,
    -4.5,
    H + 0.85,
    -5.85,
    [
      [0.1, 0],
      [0.16, 0.2],
      [0.07, 0.42],
      [0.1, 0.46],
    ],
    10,
    '#f2ede3',
  );
  ob(1, -4, -5.85, 0.95, 0.3);
  // lounge: sofas around a rug, a bookshelf, a reading lamp, a big vase
  q.box(f, 7, H + 0.004, -8.2, 4.4, 0.01, 3.6, '#2a3a5a');
  q.box(f, 7, H + 0.008, -8.2, 4, 0.01, 3.2, '#c9b892');
  for (const s of [-1, 1]) {
    const ff = tf(7 + s * 1.8, H, -8.2, s < 0 ? PI / 2 : -PI / 2);
    q.box(ff, 0, 0, 0, 2.2, 0.42, 0.9, '#5a6a7a');
    q.box(ff, 0, 0.42, -0.36, 2.2, 0.5, 0.2, '#4f5d6c');
    ob(1, 7 + s * 1.8, -8.2, 0.48, 1.15);
  }
  qw.box(f, 7, H, -8.2, 1.2, 0.4, 0.7, '#3e2315');
  ob(1, 7, -8.2, 0.62, 0.37);
  miRev(
    q,
    7,
    H + 0.4,
    -8.2,
    [
      [0.12, 0],
      [0.2, 0.15],
      [0.08, 0.4],
      [0.12, 0.44],
    ],
    12,
    '#1b3f6a',
  );
  {
    const B = (a, b, w, h, d, c) => q.box(f, 7 + a, H + b, -10.72, w, h, d, c);
    B(0, 0, 3, 2.4, 0.4, '#4a2c18');
    for (let r = 0; r < 4; r++) {
      B(0, 0.15 + r * 0.55, 2.92, 0.04, 0.38, '#3e2315');
      for (let i = 0; i < 30; i++) {
        if ((i * 7 + r) % 9 == 0) continue;
        B(
          -1.4 + i * 0.095,
          0.19 + r * 0.55,
          0.08,
          0.32,
          0.28,
          ['#7a2a20', '#2a4a6a', '#2f5a35', '#8a6a2a', '#c9b892'][(i + r * 2) % 5],
        );
      }
    }
    ob(1, 7, -10.72, 1.55, 0.3);
  }
  miRev(
    q,
    11.3,
    H,
    -6,
    [
      [0.22, 0],
      [0.3, 0.25],
      [0.34, 0.6],
      [0.22, 0.95],
      [0.28, 1.05],
    ],
    14,
    ['#f2ede3', '#2a5a8a'],
  );
  ob(1, 11.3, -6, 0.38, 0.38);
  // hall: a runner, a console table with a vase
  q.box(f, 0, H + 0.004, -8.2, 1.4, 0.01, 5, '#7a2a30');
  qw.box(f, 0, H, -10.75, 1.6, 0.8, 0.4, '#3e2315');
  miRev(
    q,
    0,
    H + 0.8,
    -10.75,
    [
      [0.1, 0],
      [0.18, 0.2],
      [0.09, 0.45],
      [0.12, 0.5],
    ],
    12,
    ['#c9a24a', '#f2ede3'],
  );
  fern(0, H + 1.3, -10.75, 0.7);
  ob(1, 0, -10.75, 0.85, 0.25);
  // ---- assemble: glossy marble, polished wood, glowing bulbs and glass
  const glossM = new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, shininess: 90, specular: 0x8a8a8a }),
    woodM = new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, shininess: 60, specular: 0x553a24 }),
    glowM = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  room.add(q.mesh(mat, 0, 0), qp.mesh(glossM, 0, 0), qw.mesh(woodM, 0, 0), qg.mesh(glowM, 0, 0));
  {
    const m = wl.mesh(woodM, 0, 0);
    m.position.y = H;
    room.add(m);
    const m2 = sl.mesh(mat, 0, 0);
    m2.position.y = H;
    room.add(m2);
  }
  room.add(new T.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.25));
  for (const [x, y, z, i, d, c] of [
    [0, 5.2, zc, 30, 16, 0xffe2b0],
    [0, 6.5, zc + 3, 8, 12, 0xfff0d6],
    [0, 2.2, -8.3, 9, 9, 0xffe2b0],
    [-9.2, 2.8, 4.5, 9, 10, 0xfff0d6],
    [-9.2, 2.8, -6.5, 8, 8, 0xffe2b0],
    [9, 2.8, 4.5, 9, 10, 0xfff6e6],
    [9.2, 2.6, -6.5, 8, 8, 0xffe2b0],
    [-6, H + 2.6, -8.2, 9, 9, 0xffe2b0],
    [6, H + 2.6, -8.2, 8, 9, 0xfff0d6],
    [0, 2.8, 9, 4, 6, 0xfff0d6],
  ]) {
    const pl = new T.PointLight(c, i, d, 1.4);
    pl.position.set(x, y, z);
    room.add(pl);
  }
  {
    const fl = new T.PointLight(0xff8a3a, 3, 4, 1.6);
    fl.position.set(-10.9, 0.5, 4.5);
    room.add(fl);
  }
  S.ifl = 0;
  S.ist = 0;
  S.iy = 0;
  const at = (L, x, z) => () => ((S.ist ? -1 : S.ifl) == L ? [x, z] : null);
  RM = {
    w: W,
    d: D,
    obs: obs0,
    seats: [
      [-8.3, 4.5],
      [-8.3, 9.6],
    ],
    clerk: new T.Object3D(),
    cx: 99,
    cz: 99,
    mz: 1,
    walk: manIntWalk,
    g0,
    g1,
    gs,
    obs0,
    obs1,
  };
  Object.defineProperty(RM, 'board', { get: at(0, -7.5, -10.2) });
  Object.defineProperty(RM, 'tv', { get: at(0, -7.6, 9) });
  Object.defineProperty(RM, 'bed', { get: at(1, -7, -8.1) });
  Object.defineProperty(RM, 'ward', { get: at(1, -10.7, -7.4) });
  Object.defineProperty(RM, 'safe', { get: at(1, -10.9, -9.4) });
  Object.defineProperty(RM, 'bong', { get: at(0, -9.6, 4.2) });
  Object.defineProperty(RM, 'bar', { get: at(0, 10.75, -9) });
  Object.defineProperty(RM, 'fridge', { get: at(0, 10.8, 9.5) });
  Object.defineProperty(RM, 'wine', { get: at(0, -4.8, -10.1) });
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = D / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  toast(`${HOMES.mansion.n}. Home sweet home.`, 2400);
}
// walking in the mansion: walls as segments per floor, the twin stairs as a ramp around the rotunda
function manIntWalk(nx, nz, dt) {
  const { zc, R, r1, H, a0, a1 } = MXI,
    rad = 0.35;
  let x = clamp(nx, -RM.w / 2 + 0.4, RM.w / 2 - 0.4),
    z = clamp(nz, -RM.d / 2 + 0.4, RM.d / 2 - 0.4);
  const segs = S.ist ? RM.gs : S.ifl ? RM.g1 : RM.g0,
    obs = S.ist ? [] : S.ifl ? RM.obs1 : RM.obs0;
  for (let it = 0; it < 2; it++) {
    for (const s of segs) [x, z] = miSeg(x, z, s, rad);
    for (const [ox, oz, w, d] of obs) {
      const a = x - ox,
        b = z - oz,
        ex = w + 0.05 - Math.abs(a),
        ez = d + 0.05 - Math.abs(b);
      if (ex > 0 && ez > 0) {
        if (ex < ez) x = ox + Math.sign(a || 1) * (w + 0.05);
        else z = oz + Math.sign(b || 1) * (d + 0.05);
      }
    }
  }
  const r = Math.hypot(x, z - zc),
    A = Math.abs(Math.atan2(x, z - zc)),
    zone = r > r1 - 0.1 && r < R + 0.1 && A >= a0 && A <= a1;
  if (S.ist) {
    if (A < a0) {
      S.ist = 0;
      S.ifl = 0;
    } else if (A > a1) {
      S.ist = 0;
      S.ifl = 1;
    }
  } else if (zone && ((S.ifl == 0 && A < a0 + 0.25) || (S.ifl == 1 && A > a1 - 0.25))) S.ist = 1;
  const ty = S.ist ? H * clamp((A - a0) / (a1 - a0), 0, 1) : S.ifl ? H : 0;
  S.iy = Math.abs(ty - (S.iy || 0)) > 1 ? ty : lerp(S.iy || 0, ty, Math.min(1, dt * 14));
  S.ix = x;
  S.iz = z;
}
