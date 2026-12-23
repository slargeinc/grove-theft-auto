// The big house on High Street

// ---- The big house on High Street (replaces a generated house) ----
const HOME = { x: 27.9, z: 508.6, W: 15, D: 11, street: 'High Street' };
P.home = { n: 'The big house on High Street', k: 'home', hi: '' };
function homeBuild() {
  const { x: HX, z: HZ, W, D: Dd } = HOME,
    nr = nearRoad(HX, HZ);
  let r = HOME.r0 || 0;
  if (nr) {
    const [ax, az, bx, bz] = nr[0],
      [, u] = segD(HX, HZ, ax, az, bx, bz),
      rx = lerp(ax, bx, u) - HX,
      rz = lerp(az, bz, u) - HZ;
    r = Math.atan2(rx, rz);
    HOME.road = Math.hypot(rx, rz);
  } else HOME.road = 14;
  HOME.r = r;
  const y = tri(HX, HZ) + 0.3,
    f = tf(HX, y, HZ, r),
    q = new G(),
    wh = '#f4f0e7',
    trim = '#ffffff',
    roof = '#3d4146',
    pane = '#34495c',
    shut = '#1f2d38',
    brick = '#8f4a3a';
  const sg = Math.sin(r) > 0 ? 1 : -1; // garage goes on the north side
  q.box(f, 0, -2.2, 0, W + 0.5, 2.25, Dd + 0.5, '#8d8a83');
  q.box(f, 0, 0, 0, W, 6.6, Dd, wh);
  q.box(f, 0, 3.25, 0, W + 0.12, 0.18, Dd + 0.12, trim);
  q.box(f, 0, 6.5, 0, W + 0.5, 0.22, Dd + 0.5, trim);
  // hipped roof
  const e = 0.55,
    h0 = 6.68,
    h1 = 9.1,
    rx0 = W / 2 + e,
    rz0 = Dd / 2 + e,
    ri = W / 2 - Dd / 2;
  q.quad(f(-rx0, h0, rz0), f(rx0, h0, rz0), f(ri, h1, 0), f(-ri, h1, 0), roof);
  q.quad(f(rx0, h0, -rz0), f(-rx0, h0, -rz0), f(-ri, h1, 0), f(ri, h1, 0), roof);
  q.tri(f(rx0, h0, rz0), f(rx0, h0, -rz0), f(ri, h1, 0), roof);
  q.tri(f(-rx0, h0, -rz0), f(-rx0, h0, rz0), f(-ri, h1, 0), roof);
  for (const cxz of [
    [-W / 2 + 2.2, -1.5],
    [W / 2 - 2.4, 1.8],
  ]) {
    q.box(f, cxz[0], 7.2, cxz[1], 1.1, 2.8, 1.1, brick);
  }
  // two-story portico with columns and a pediment
  const pz = Dd / 2 + 1.9;
  for (const cx of [-3.3, -1.1, 1.1, 3.3]) {
    q.box(f, cx, 0, pz, 0.52, 0.3, 0.52, trim);
    q.box(f, cx, 0.3, pz, 0.38, 5.9, 0.38, trim);
    q.box(f, cx, 6.15, pz, 0.52, 0.3, 0.52, trim);
  }
  q.box(f, 0, 6.4, Dd / 2 + 1.25, 8.4, 0.42, 3.2, trim);
  q.tri(f(-4.5, 6.82, pz + 0.35), f(4.5, 6.82, pz + 0.35), f(0, 8.5, pz + 0.35), wh);
  q.tri(f(4.5, 6.82, Dd / 2), f(-4.5, 6.82, Dd / 2), f(0, 8.5, Dd / 2), wh);
  q.quad(f(-4.7, 6.8, pz + 0.45), f(0, 8.62, pz + 0.45), f(0, 8.62, Dd / 2), f(-4.7, 6.8, Dd / 2), roof);
  q.quad(f(0, 8.62, pz + 0.45), f(4.7, 6.8, pz + 0.45), f(4.7, 6.8, Dd / 2), f(0, 8.62, Dd / 2), roof);
  q.box(f, 0, 0, Dd / 2 + 1.3, 8.6, 0.22, 3.4, '#cfc9bd');
  q.box(f, 0, -0.2, Dd / 2 + 3.2, 3.2, 0.2, 0.6, '#cfc9bd');
  q.box(f, 0, -0.38, Dd / 2 + 3.7, 3.2, 0.2, 0.5, '#cfc9bd');
  q.box(f, 0, 3.6, Dd / 2 + 0.3, 4.2, 0.12, 1.1, '#cfc9bd');
  for (let k = -2; k <= 2; k += 0.25) q.box(f, k, 3.72, Dd / 2 + 0.82, 0.06, 0.85, 0.06, trim);
  q.box(f, 0, 4.55, Dd / 2 + 0.82, 4.2, 0.08, 0.12, trim);
  // front door, transom, sidelights
  q.box(f, 0, 0, Dd / 2 + 0.02, 2.3, 3, 0.1, trim);
  q.box(f, -0.5, 0.05, Dd / 2 + 0.07, 0.9, 2.6, 0.06, '#3b2216');
  q.box(f, 0.5, 0.05, Dd / 2 + 0.07, 0.9, 2.6, 0.06, '#3b2216');
  q.box(f, 0, 2.68, Dd / 2 + 0.08, 2.1, 0.28, 0.04, '#e9d9a0');
  q.box(f, -0.05, 1.3, Dd / 2 + 0.1, 0.08, 0.08, 0.04, '#c9a227');
  q.box(f, 0.05, 1.3, Dd / 2 + 0.1, 0.08, 0.08, 0.04, '#c9a227');
  // windows with white trim and black shutters
  const win = (x, yy, z, face) => {
    if (face == 0) {
      q.box(f, x, yy - 0.12, z, 1.5, 0.14, 0.22, trim);
      q.box(f, x, yy, z, 1.3, 1.75, 0.08, trim);
      q.box(f, x, yy + 0.08, z + (z > 0 ? 0.03 : -0.03), 1.08, 1.55, 0.06, pane);
      q.box(f, x, yy + 0.8, z + (z > 0 ? 0.06 : -0.06), 1.08, 0.06, 0.04, trim);
      q.box(f, x, yy + 0.08, z + (z > 0 ? 0.06 : -0.06), 0.06, 1.55, 0.04, trim);
      for (const s of [-1, 1]) q.box(f, x + s * 0.98, yy, z + (z > 0 ? 0.02 : -0.02), 0.42, 1.75, 0.06, shut);
    } else {
      q.box(f, x, yy - 0.12, z, 0.22, 0.14, 1.5, trim);
      q.box(f, x, yy, z, 0.08, 1.75, 1.3, trim);
      q.box(f, x + (x > 0 ? 0.03 : -0.03), yy + 0.08, z, 0.06, 1.55, 1.08, pane);
      q.box(f, x + (x > 0 ? 0.06 : -0.06), yy + 0.8, z, 0.04, 0.06, 1.08, trim);
    }
  };
  for (const yy of [1, 4.15]) {
    for (const x of [-6, -4.3, 4.3, 6]) win(x, yy, Dd / 2 + 0.02, 0);
    for (const x of [-5.6, -2.8, 0, 2.8, 5.6]) win(x, yy, -Dd / 2 - 0.02, 0);
    for (const z of [-3, 0, 3]) {
      win(W / 2 + 0.02, yy, z, 1);
      win(-W / 2 - 0.02, yy, z, 1);
    }
  }
  for (const x of [-1.6, 1.6]) win(x, 4.15, Dd / 2 + 0.02, 0);
  // garage wing
  const gx = sg * (W / 2 + 3.5);
  q.box(f, gx, -1.6, 0.3, 7.2, 1.65, Dd - 1.2, '#8d8a83');
  q.box(f, gx, 0, 0.3, 7, 3.5, Dd - 1.4, wh);
  q.box(f, gx, 3.5, 0.3, 7.4, 0.22, Dd - 1, trim);
  q.quad(
    f(gx - 3.9, 3.7, Dd / 2 - 0.1),
    f(gx + 3.9, 3.7, Dd / 2 - 0.1),
    f(gx + 3.9, 5.1, 0.3),
    f(gx - 3.9, 5.1, 0.3),
    roof,
  );
  q.quad(
    f(gx + 3.9, 3.7, -Dd / 2 + 0.7),
    f(gx - 3.9, 3.7, -Dd / 2 + 0.7),
    f(gx - 3.9, 5.1, 0.3),
    f(gx + 3.9, 5.1, 0.3),
    roof,
  );
  for (const s of [-1, 1])
    q.tri(f(gx + s * 3.5, 3.7, Dd / 2 - 0.4), f(gx + s * 3.5, 3.7, -Dd / 2 + 1), f(gx + s * 3.5, 5, 0.3), wh);
  for (const s of [-1.6, 1.6]) {
    q.box(f, gx + s, 0, Dd / 2 - 0.38, 2.8, 2.5, 0.1, trim);
    for (let yy = 0.1; yy < 2.4; yy += 0.5) q.box(f, gx + s, yy, Dd / 2 - 0.32, 2.6, 0.42, 0.06, '#ebe7de');
  }
  q.box(f, gx, 2.75, Dd / 2 - 0.3, 0.5, 0.4, 0.08, '#2a2a2a');
  // driveway, front walk, hedges, lamps, pool out back
  const L = Math.max(4, HOME.road - Dd / 2 - 2);
  HOME.gd = f(gx, 0, Dd / 2 + 3.4);
  HOME.gh = r + Math.PI;
  q.box(f, gx, -0.25, Dd / 2 + L / 2 - 0.4, 6.4, 0.3, L + 0.8, '#c9c6bd');
  q.box(f, 0, -0.25, Dd / 2 + 1.6 + (L - 2.2) / 2, 1.8, 0.3, L - 2.2, '#d8d4ca');
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) q.box(f, s * (5 + k * 1.1), -0.1, Dd / 2 + 0.9, 1, 1.05, 1, '#2f6b2a');
    q.box(f, s * 1.6, -0.2, Dd / 2 + 5.2, 0.14, 2.2, 0.14, '#1f1f1f');
    q.box(f, s * 1.6, 1.9, Dd / 2 + 5.2, 0.42, 0.5, 0.42, '#fff3c4');
  }
  q.box(f, 0, -0.3, -Dd / 2 - 5.6, 11, 0.32, 6.6, '#d8d2c4');
  q.box(f, 0, -0.27, -Dd / 2 - 5.6, 8.4, 0.32, 4.2, '#3fb4dd');
  q.box(f, 0, -0.12, -Dd / 2 - 5.6, 8.6, 0.06, 0.12, '#f2f2ec');
  for (const s of [-3, 3]) q.box(f, s, -0.05, -Dd / 2 - 8.2, 1.6, 0.35, 0.7, '#f2f2ec');
  const m = q.mesh(mat);
  world.add(m);
  addOBB(HX, HZ, r, W / 2, Dd / 2, y - 5, y + 9);
  const gp = f(gx, 0, 0.3);
  addOBB(gp[0], gp[2], r, 3.5, (Dd - 1.4) / 2, y - 5, y + 6);
  for (const cx of [-3.3, -1.1, 1.1, 3.3]) {
    const c = f(cx, 0, pz);
    addOBB(c[0], c[2], r, 0.25, 0.25, y - 1, y + 6);
  }
  const dp = f(0, 0, Dd / 2 + 0.35),
    op = f(0, 0, Dd / 2 + 2.6);
  ents.push({
    id: 'home',
    n: P.home.n,
    x: dp[0],
    z: dp[2],
    ox: op[0],
    oz: op[2],
    nx: Math.sin(r),
    nz: Math.cos(r),
    tx: dp[0],
    tz: dp[2],
  });
}
// inside
function catMesh() {
  const q = new G(),
    f = tf(0, 0, 0, 0),
    o = '#d9822b',
    w = '#f3e6d6';
  q.box(f, 0, 0.12, 0, 0.26, 0.24, 0.55, o);
  q.box(f, 0, 0.22, 0.32, 0.24, 0.22, 0.2, o);
  q.box(f, -0.08, 0.44, 0.36, 0.06, 0.08, 0.06, o);
  q.box(f, 0.08, 0.44, 0.36, 0.06, 0.08, 0.06, o);
  q.box(f, 0, 0.24, 0.42, 0.12, 0.08, 0.04, w);
  for (const x of [-0.08, 0.08]) for (const z of [-0.18, 0.18]) q.box(f, x, 0, z, 0.07, 0.13, 0.07, o);
  q.box(f, 0, 0.25, -0.36, 0.06, 0.06, 0.32, o);
  for (const x of [-0.05, 0.05]) q.box(f, x, 0.33, 0.425, 0.035, 0.035, 0.01, '#1a1a1a');
  return q.mesh(mat, 0, 0);
}
function homeEnter() {
  S.place = 'home';
  S.mode = 'in';
  room.clear();
  const w = 16,
    d = 12,
    H = 3.3,
    q = new G(),
    f = tf(0, 0, 0, 0),
    obs = [],
    seats = [],
    ob = (x, z, hw, hd) => obs.push([x, z, hw, hd]);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const x = -w / 2 + i,
        z = -d / 2 + j;
      q.quad([x, 0, z + 1], [x + 1, 0, z + 1], [x + 1, 0, z], [x, 0, z], j % 2 ? '#9b6a3c' : '#a5733f');
      q.quad([x, H, z], [x + 1, H, z], [x + 1, H, z + 1], [x, H, z + 1], '#f7f5f0');
    }
  const wall = '#ece3d2';
  q.box(f, 0, 0, -d / 2 - 0.1, w, H, 0.2, wall);
  q.box(f, 0, 0, d / 2 + 0.1, w, H, 0.2, wall);
  q.box(f, -w / 2 - 0.1, 0, 0, 0.2, H, d, wall);
  q.box(f, w / 2 + 0.1, 0, 0, 0.2, H, d, wall);
  q.box(f, 0, 0, -d / 2 + 0.02, w, 0.14, 0.04, '#ffffff');
  q.box(f, 0, 0, d / 2 - 0.02, w, 0.14, 0.04, '#ffffff');
  for (const z of [-3, 1]) for (const s of [-1, 1]) q.box(f, s * (w / 2 - 0.02), 0.9, z, 0.05, 1.6, 1.6, '#cfe6f3');
  for (const x of [-5, 5]) q.box(f, x, 0.9, d / 2 - 0.02, 1.6, 1.6, 0.05, '#cfe6f3');
  for (const x of [-5.5, 0, 5.5]) q.box(f, x, 0.9, -d / 2 + 0.02, 1.6, 1.6, 0.05, '#cfe6f3');
  q.box(f, 0, 0, d / 2 - 0.04, 1.9, 2.5, 0.08, '#3b2216');
  q.box(f, 0, 2.5, d / 2 - 0.04, 2.1, 0.12, 0.1, '#ffffff');
  q.box(f, 0, 0.005, d / 2 - 1.6, 3.2, 0.01, 2.2, '#7a2e2e');
  // living room: sectional, coffee table, TV, fireplace, rug
  q.box(f, -4.3, 0.006, 2.2, 5.2, 0.01, 3.6, '#c9b48f');
  q.box(f, -7.75, 0.6, 2.2, 0.12, 1.2, 2.2, '#111');
  q.box(f, -7.68, 0.66, 2.2, 0.04, 1.06, 2.02, '#1d2733');
  q.box(f, -7.4, 0, 2.2, 0.6, 0.55, 2.6, '#3a2a20');
  ob(-7.4, 2.2, 0.4, 1.4);
  q.box(f, -2, 0, 2.2, 1, 0.45, 3.6, '#5b6470');
  q.box(f, -1.55, 0.45, 2.2, 0.25, 0.55, 3.6, '#535b66');
  q.box(f, -3.6, 0, 4.4, 3.2, 0.45, 1, '#5b6470');
  q.box(f, -3.6, 0.45, 4.85, 3.2, 0.55, 0.25, '#535b66');
  ob(-2, 2.2, 0.6, 1.8);
  ob(-3.6, 4.4, 1.6, 0.6);
  q.box(f, -4.4, 0, 2, 1.6, 0.42, 0.9, '#6b4a33');
  q.box(f, -4.4, 0.42, 2, 1.7, 0.05, 1, '#3a2a20');
  ob(-4.4, 2, 0.85, 0.5);
  seats.push([-2.6, 1.5], [-3.6, 3.6]);
  q.box(f, -4, 0.47, 2.15, 0.2, 0.05, 0.2, '#5fa89a');
  q.box(f, -4, 0.52, 2.15, 0.12, 0.12, 0.12, '#8fd0c2');
  q.box(f, -4, 0.64, 2.15, 0.08, 0.42, 0.08, '#a9e0d4');
  q.box(f, -4, 1.06, 2.15, 0.1, 0.03, 0.1, '#cfeee6');
  q.box(f, -3.93, 0.6, 2.08, 0.04, 0.16, 0.04, '#8fd0c2');
  q.box(f, -3.9, 0.74, 2.05, 0.06, 0.04, 0.06, '#7a7a72');
  q.box(f, -4.75, 0.47, 1.8, 0.12, 0.03, 0.12, '#2b2b2e');
  q.box(f, -4.6, 0.47, 2.2, 0.05, 0.02, 0.12, '#c9a24a');
  q.box(f, -5, 0, -d / 2 + 0.45, 2.6, 2.4, 0.7, '#8a8378');
  q.box(f, -5, 0.25, -d / 2 + 0.82, 1.4, 0.9, 0.06, '#151515');
  q.box(f, -5, 0.3, -d / 2 + 0.84, 1.1, 0.45, 0.05, '#ff8a2a');
  q.box(f, -5, 2.4, -d / 2 + 0.5, 2.9, 0.14, 0.85, '#6d665c');
  q.box(f, -5, 2.6, -d / 2 + 0.2, 1.4, 0.5, 0.06, '#2a5a3a');
  ob(-5, -d / 2 + 0.45, 1.4, 0.5);
  const cat = catMesh();
  cat.position.set(-4, 0, -d / 2 + 1.6);
  room.add(cat);
  // kitchen: counters, fridge, island with stools, pendants
  q.box(f, 4.4, 0, -d / 2 + 0.35, 6.4, 0.92, 0.7, '#f2f0ea');
  q.box(f, 4.4, 0.92, -d / 2 + 0.35, 6.5, 0.06, 0.75, '#2b2b2e');
  q.box(f, 4.4, 1.5, -d / 2 + 0.2, 6.4, 0.8, 0.4, '#f2f0ea');
  q.box(f, 3.3, 0.98, -d / 2 + 0.38, 0.8, 0.02, 0.5, '#b9bec4');
  q.box(f, 5.6, 0.98, -d / 2 + 0.35, 0.7, 0.04, 0.5, '#1a1a1a');
  ob(4.4, -d / 2 + 0.35, 3.3, 0.45);
  q.box(f, 7.4, 0, -d / 2 + 0.45, 1, 2.1, 0.8, '#c3c7cc');
  q.box(f, 7.15, 0.9, -d / 2 + 0.87, 0.04, 0.9, 0.04, '#888');
  ob(7.4, -d / 2 + 0.45, 0.55, 0.5);
  q.box(f, 3.8, 0, -2.2, 3.2, 0.92, 1.1, '#2f4a5c');
  q.box(f, 3.8, 0.92, -2.2, 3.4, 0.07, 1.3, '#efece6');
  ob(3.8, -2.2, 1.75, 0.7);
  for (const x of [2.8, 3.8, 4.8]) {
    q.box(f, x, 0.7, -1.25, 0.38, 0.06, 0.38, '#2b2b2e');
    q.box(f, x, 0, -1.25, 0.08, 0.7, 0.08, '#555');
  }
  for (const x of [2.9, 3.8, 4.7]) {
    q.box(f, x, 2.55, -2.2, 0.04, 0.75, 0.04, '#222');
    q.box(f, x, 2.35, -2.2, 0.3, 0.22, 0.3, '#f0c46a');
  }
  // dining table with six chairs
  q.box(f, 4.2, 0, 2.6, 0.12, 0.74, 0.12, '#3a2a20');
  q.box(f, 4.2, 0.74, 2.6, 2.6, 0.06, 1.2, '#6b4a33');
  ob(4.2, 2.6, 1.4, 0.75);
  for (const x of [3.3, 4.2, 5.1])
    for (const s of [-1, 1]) {
      q.box(f, x, 0.45, 2.6 + s * 0.95, 0.45, 0.05, 0.45, '#3a2a20');
      q.box(f, x, 0.45, 2.6 + s * 1.15, 0.45, 0.6, 0.05, '#3a2a20');
      seats.push([x, 2.6 + s * 1.25]);
    }
  // staircase on the right wall
  for (let k = 0; k < 12; k++) q.box(f, 7.4, 0, 4.6 - k * 0.3, 1, 0.25 + k * 0.25, 0.3, '#7a5a3a');
  q.box(f, 6.85, 0.9, 2.9, 0.06, 2.9, 3.6, '#f4f0e7');
  ob(7.4, 2.9, 0.6, 1.9);
  q.box(f, 0, 1.2, -d / 2 + 0.06, 1.2, 0.9, 0.04, '#2a5a3a');
  q.box(f, 0, 1.25, -d / 2 + 0.08, 1.05, 0.75, 0.03, '#d9b45a');
  room.add(q.mesh(mat, 0, 0));
  room.add(new T.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.6));
  for (const [x, z, c, i] of [
    [-4, 2, 0xffe2b8, 16],
    [4, 0, 0xfff0d6, 16],
    [-5, -5, 0xff9a4a, 6],
  ]) {
    const p = new T.PointLight(c, i, 14, 1.4);
    p.position.set(x, 2.9, z);
    room.add(p);
  }
  RM = { w, d, obs, seats, clerk: cat, cx: 99, cz: 99 };
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = d / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  toast('The big house on High Street. Make yourself at home.', 3200);
}
function homeAction() {
  const x = S.ix,
    z = S.iz;
  if (Math.hypot(x - 7.4, z - 5.3) < 1.1) return ['Go upstairs', home2Enter];
  if (Math.hypot(x + 4, z - 2.15) < 1.3) return ['Hit the bong', bongHit];
  if (Math.hypot(x - 7.4, z + 5.6) < 1.7)
    return [
      'Grab a snack',
      () => {
        if (S.bag.length >= INV_FOOD) {
          toast('Your inventory is full of food.', 1800);
          return;
        }
        S.bag.push(['Leftover pizza', 0, 22]);
        snd(700, 0.1);
        toast('You grab some leftover pizza from the fridge.', 2200);
        hud();
      },
    ];
  if (Math.hypot(x + 2.6, z - 2.6) < 1.8 || Math.hypot(x + 3.6, z - 3.6) < 1.8)
    return [
      'Nap on the couch',
      () => {
        const ok = clockSkip(S.t + 2, 'took a nap');
        S.energy = 100;
        S.hp = 100;
        if (ok) toast('You wake up two hours later, fully rested.', 2600);
        snd(330, 0.3);
        hud();
      },
    ];
  if (Math.hypot(x + 4, z + 4.4) < 1.4)
    return [
      'Pet the cat',
      () => {
        toast('The cat purrs and immediately walks away.', 2200);
        snd(180, 0.25, 'triangle', 0.05);
      },
    ];
  if (Math.hypot(x + 6.6, z - 2.2) < 1.6)
    return [
      'Watch TV',
      () =>
        toast(
          [
            'Channel 3 news: traffic backed up at the Marion Pike roundabout.',
            'A rerun of a 90s sitcom. You laugh anyway.',
            'Weather: cloudy over the Ohio River, chance of rain.',
            'A local car lot ad. The prices seem suspiciously low.',
          ][(Math.random() * 4) | 0],
          3200,
        ),
    ];
  return null;
}
