// Zoar Baptist Church and Jeremy

// ---- Zoar Baptist Church, placed from satellite imagery (Zoar Hill, east of the road) ----
RMH.push(
  ...[
    [1452.0, -110.6],
    [1460.2, -88.2],
    [1434.5, -80.1],
    [1468.5, -69.2],
    [1441.3, -57.7],
    [1478.4, -50.5],
    [1450.3, -36.6],
    [1487.9, -35.6],
    [1458.5, -22.2],
    [1492.8, -17.6],
    [1466.6, -5.5],
    [1498.6, 3.9],
    [1473.0, 10.8],
    [1506.1, 24.5],
    [1503.5, 43.9],
    [1472.7, 37.8],
    [1495.8, 63.2],
    [1467.6, 53.3],
    [1488.2, 81.9],
    [1461.4, 72.2],
    [1482.4, 101.0],
    [1455.2, 91.2],
    [1475.9, 122.0],
    [1444.9, 111.0],
    [1442.5, 129.8],
    [1466.1, 154.9],
    [1435.6, 154.2],
    [1469.6, 173.4],
    [1436.2, 172.7],
    [1436.4, 189.7],
    [1436.5, 208.2],
    [1434.6, 224.8],
  ],
); // generated houses circled on the sketch map, cleared for the church grounds
RMH.push(
  ...[
    [1523.5, 243.3],
    [1507.9, 244.9],
    [1465.9, 190.4],
    [1470.6, 239.0],
  ],
); // second round of circled houses south of the church
const CH = { x: 1461.5, z: 160.5, W: 12, L: 32, n: 'Zoar Baptist Church' };
P.church = { n: CH.n, k: 'church', hi: '' };
// Jeremy's jobs go here later: {id,n,desc,pay:[lo,hi],crew,minMoney}
function chBox(x, z, r, w, d, h, wall, roof, roofH, gableX) {
  const y = Math.max(tri(x, z), ground(x, z)) + 0.25,
    q = new G(),
    f = tf(x, y, z, r);
  q.box(f, 0, -5, 0, w + 0.4, 5.05, d + 0.4, '#8d8a83');
  q.box(f, 0, 0, 0, w, h, d, wall);
  q.box(f, 0, h - 0.1, 0, w + 0.3, 0.2, d + 0.3, '#f4f0e7');
  if (roofH) {
    const e = 0.5;
    if (gableX) {
      q.quad(
        f(-w / 2 - e, h, d / 2 + e),
        f(w / 2 + e, h, d / 2 + e),
        f(w / 2 + e, h + roofH, 0),
        f(-w / 2 - e, h + roofH, 0),
        roof,
      );
      q.quad(
        f(w / 2 + e, h, -d / 2 - e),
        f(-w / 2 - e, h, -d / 2 - e),
        f(-w / 2 - e, h + roofH, 0),
        f(w / 2 + e, h + roofH, 0),
        roof,
      );
      q.tri(f(w / 2, h, d / 2), f(w / 2, h, -d / 2), f(w / 2, h + roofH, 0), wall);
      q.tri(f(-w / 2, h, -d / 2), f(-w / 2, h, d / 2), f(-w / 2, h + roofH, 0), wall);
    } else {
      q.quad(
        f(w / 2 + e, h, d / 2 + e),
        f(w / 2 + e, h, -d / 2 - e),
        f(0, h + roofH, -d / 2 - e),
        f(0, h + roofH, d / 2 + e),
        roof,
      );
      q.quad(
        f(-w / 2 - e, h, -d / 2 - e),
        f(-w / 2 - e, h, d / 2 + e),
        f(0, h + roofH, d / 2 + e),
        f(0, h + roofH, -d / 2 - e),
        roof,
      );
      q.tri(f(-w / 2, h, d / 2), f(w / 2, h, d / 2), f(0, h + roofH, d / 2), wall);
      q.tri(f(w / 2, h, -d / 2), f(-w / 2, h, -d / 2), f(0, h + roofH, -d / 2), wall);
    }
  } else q.box(f, 0, h, 0, w + 0.3, 0.25, d + 0.3, roof);
  addOBB(x, z, r, w / 2, d / 2, y - 5, y + h + roofH);
  return { q, f, y };
}
function churchBuild() {
  const { x: CX, z: CZ, W, L } = CH,
    r = 0,
    brick = '#9a4b3a',
    wh = '#f4f0e7',
    roof = '#5d6166',
    glass = '#3f5f8a';
  const fz = CZ + L / 2 + 2,
    y = Math.max(ground(CX, fz), ground(CX, CZ)) + 0.25;
  CH.y = y;
  const q = new G(),
    f = tf(CX, y, CZ, r);
  // sanctuary: brick nave with a grey gable roof running north-south
  q.box(f, 0, -6, 0, W + 0.4, 6.05, L + 0.4, '#8d8a83');
  q.box(f, 0, 0, 0, W, 5.6, L, brick);
  q.box(f, 0, 5.5, 0, W + 0.3, 0.2, L + 0.3, wh);
  const e = 0.55,
    h0 = 5.6,
    h1 = 10;
  q.quad(f(W / 2 + e, h0, L / 2 + e), f(W / 2 + e, h0, -L / 2 - e), f(0, h1, -L / 2 - e), f(0, h1, L / 2 + e), roof);
  q.quad(f(-W / 2 - e, h0, -L / 2 - e), f(-W / 2 - e, h0, L / 2 + e), f(0, h1, L / 2 + e), f(0, h1, -L / 2 - e), roof);
  q.tri(f(-W / 2, h0, L / 2), f(W / 2, h0, L / 2), f(0, h1, L / 2), brick);
  q.tri(f(W / 2, h0, -L / 2), f(-W / 2, h0, -L / 2), f(0, h1, -L / 2), brick);
  // tall arched windows down both sides
  for (let i = 0; i < 6; i++) {
    const z = -L / 2 + 4 + (i * (L - 8)) / 5;
    for (const s of [-1, 1]) {
      q.box(f, s * (W / 2 + 0.02), 1, z, 0.1, 3.4, 1.5, wh);
      q.box(f, s * (W / 2 + 0.06), 1.15, z, 0.06, 3.05, 1.2, glass);
      q.box(f, s * (W / 2 + 0.07), 4.2, z, 0.06, 0.5, 0.9, glass);
      q.box(f, s * (W / 2 + 0.1), 2.6, z, 0.04, 0.06, 1.2, wh);
    }
  }
  // front tower, white steeple and cross
  const tz = L / 2 + 1.6;
  q.box(f, 0, -6, tz, 4.4, 6.05, 3.4, '#8d8a83');
  q.box(f, 0, 0, tz, 4.2, 11, 3.2, brick);
  q.box(f, 0, 10.9, tz, 4.5, 0.3, 3.5, wh);
  q.box(f, 0, 11.2, tz, 3.4, 3, 3.4, wh);
  for (const s of [-1, 1]) {
    q.box(f, s * 1.71, 11.8, tz, 0.06, 1.8, 1, '#2a2a2a');
    q.box(f, 0, 11.8, tz + s * 1.71, 1, 1.8, 0.06, '#2a2a2a');
  }
  q.box(f, 0, 14.2, tz, 3.7, 0.25, 3.7, wh);
  const sp = 21.5,
    b = 1.55;
  q.tri(f(-b, 14.45, tz + b), f(b, 14.45, tz + b), f(0, sp, tz), wh);
  q.tri(f(b, 14.45, tz + b), f(b, 14.45, tz - b), f(0, sp, tz), '#e6e1d6');
  q.tri(f(b, 14.45, tz - b), f(-b, 14.45, tz - b), f(0, sp, tz), wh);
  q.tri(f(-b, 14.45, tz - b), f(-b, 14.45, tz + b), f(0, sp, tz), '#e6e1d6');
  q.box(f, 0, sp - 0.2, tz, 0.14, 1.9, 0.14, '#d9c27a');
  q.box(f, 0, sp + 1, tz, 0.9, 0.14, 0.14, '#d9c27a');
  q.box(f, 0, 7, tz + 1.62, 1.8, 1.8, 0.06, wh);
  q.box(f, 0, 7.1, tz + 1.66, 1.5, 1.5, 0.04, glass);
  // white entry portico, double doors, steps
  const pz = tz + 1.6;
  for (const cx of [-1.6, 1.6]) {
    q.box(f, cx, 0, pz + 1.6, 0.4, 3.2, 0.4, wh);
  }
  q.box(f, 0, 3.2, pz + 0.8, 4, 0.3, 2, wh);
  q.tri(f(-2.2, 3.5, pz + 1.85), f(2.2, 3.5, pz + 1.85), f(0, 4.7, pz + 1.85), wh);
  q.quad(f(-2.3, 3.5, pz + 1.9), f(0, 4.75, pz + 1.9), f(0, 4.75, pz), f(-2.3, 3.5, pz), roof);
  q.quad(f(0, 4.75, pz + 1.9), f(2.3, 3.5, pz + 1.9), f(2.3, 3.5, pz), f(0, 4.75, pz), roof);
  q.box(f, -0.55, 0, pz + 0.03, 1, 2.7, 0.08, '#5a2e1c');
  q.box(f, 0.55, 0, pz + 0.03, 1, 2.7, 0.08, '#5a2e1c');
  q.box(f, 0, 2.7, pz + 0.03, 2.3, 0.2, 0.1, wh);
  for (const s of [-1, 1]) q.box(f, s * 0.12, 1.3, pz + 0.09, 0.06, 0.3, 0.05, '#c9a227');
  q.box(f, 0, -6, pz + 1, 4.6, 5.8, 2.4, '#bdb6a8');
  q.box(f, 0, -0.2, pz + 1, 4.6, 0.25, 2.4, '#cfc9bd');
  {
    const gl = lz => {
      const p = f(0, 0, lz);
      return ground(p[0], p[2]) - y;
    };
    const z0 = pz + 2.2,
      drop = Math.max(0, 0.05 - gl(z0 + 0.6)),
      n = Math.max(1, Math.ceil(drop / 0.18)),
      rise = drop / n;
    CH.steps = n;
    CH.wz0 = z0;
    CH.wrise = rise;
    CH.wpz = pz;
    CH.wy = y;
    for (let i = 0; i < n; i++) {
      const t = 0.05 - rise * (i + 1),
        zz = z0 + i * 0.32 + 0.16;
      q.box(f, 0, -6, zz, 3, t + 6, 0.34, '#cfc9bd');
      q.box(f, 0, t - 0.02, zz + 0.15, 3, 0.04, 0.04, '#b9b2a4');
    }
    for (const s of [-1, 1]) {
      q.box(f, s * 1.62, -6, z0 + n * 0.16, 0.26, 6.4, n * 0.32, '#bdb6a8');
      for (let i = 0; i <= n; i += Math.max(1, n >> 2)) {
        const t = 0.05 - rise * i;
        q.box(f, s * 1.62, t, z0 + i * 0.32, 0.06, 0.9, 0.06, '#2a2a2a');
      }
      const a = f(s * 1.62, 0.95, z0),
        b = f(s * 1.62, 0.95 - drop, z0 + n * 0.32),
        rl = new T.Mesh(
          new T.CylinderGeometry(0.03, 0.03, Math.hypot(n * 0.32, drop), 6),
          new T.MeshLambertMaterial({ color: 0x2a2a2a }),
        );
      rl.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      rl.lookAt(b[0], b[1], b[2]);
      rl.rotateX(PI / 2);
      world.add(rl);
    }
    const w0 = z0 + n * 0.32;
    for (let z = w0; z < w0 + 12; z += 0.9) {
      const g = gl(z + 0.45);
      q.box(f, 0, g - 0.4, z + 0.45, 1.8, 0.5, 0.96, '#d8d4ca');
    }
  }
  // white annex on the north end
  q.box(f, 0, -6, -L / 2 - 4.3, 9.2, 6.05, 8.8, '#8d8a83');
  q.box(f, 0, 0, -L / 2 - 4.3, 9, 4.2, 8.6, '#e8e2d4');
  q.box(f, 0, 4.2, -L / 2 - 4.3, 9.4, 0.3, 9, '#f7f7f4');
  for (const x of [-2.6, 2.6])
    for (const s of [-1, 1]) q.box(f, s * 4.52, 1.2, -L / 2 - 4.3 + x, 0.06, 1.3, 1.2, glass);
  // shrubs along the front
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++) q.box(f, s * (2.8 + k * 1.1), -0.1, L / 2 + 0.7, 1, 0.9, 1, '#2f6b2a');
  world.add(q.mesh(mat));
  addOBB(CX, CZ, r, W / 2, L / 2, y - 6, y + 10);
  const tw = f(0, 0, tz);
  addOBB(tw[0], tw[2], r, 2.1, 1.6, y - 6, y + 21);
  const an = f(0, 0, -L / 2 - 4.3);
  addOBB(an[0], an[2], r, 4.5, 4.3, y - 6, y + 4.5);
  for (const cx of [-1.6, 1.6]) {
    const c = f(cx, 0, pz + 1.6);
    addOBB(c[0], c[2], r, 0.22, 0.22, y - 1, y + 4);
  }
  const dp = f(0, 0, pz + 0.4),
    op = f(0, 0, pz + 3.2);
  ents.push({ id: 'church', n: CH.n, x: dp[0], z: dp[2], ox: op[0], oz: op[2], nx: 0, nz: 1, tx: dp[0], tz: dp[2] });
  // other buildings on the grounds: red-roofed hall across the road and the brown outbuilding
  {
    const { q, f } = chBox(1433.7, 144.8, 0, 24.8, 15.3, 4.6, '#e3dccb', '#b4473a', 2.6, true);
    for (const x of [-9, -4.5, 4.5, 9]) q.box(f, x, 1.2, 7.7, 1.4, 1.3, 0.06, glass);
    q.box(f, 9.5, 0, 7.68, 1.1, 2.4, 0.06, '#5a2e1c');
    q.box(f, 0, 1.2, 7.68, 2, 1.3, 0.06, glass);
    world.add(q.mesh(mat));
  }
  {
    const { q, f } = chBox(1491.4, 145, 0, 9.2, 12.6, 3.4, '#efeae0', '#5a3a2a', 2.2, false);
    q.box(f, 0, 0, 6.32, 1, 2.2, 0.06, '#5a2e1c');
    world.add(q.mesh(mat));
  }

  // parking lots from the satellite photo
  const lot = pts => ppPoly(pts, '#3a3c40', 0.14, roadMat);
  lot([
    [1455, 92],
    [1477, 88],
    [1479, 137],
    [1456, 138],
  ]);
  lot([
    [1477, 92],
    [1505, 82],
    [1509, 90],
    [1480, 104],
  ]);
  lot([
    [1482, 152],
    [1500, 152],
    [1500, 205],
    [1482, 205],
  ]);
  for (let z = 95; z < 136; z += 2.8)
    ppStrip(
      [
        [1469, z],
        [1477, z],
      ],
      0.12,
      '#e8e8e0',
      0.17,
      paintMat,
    );
  for (let z = 155; z < 203; z += 2.8)
    ppStrip(
      [
        [1492, z],
        [1500, z],
      ],
      0.12,
      '#e8e8e0',
      0.17,
      paintMat,
    );
  ppStrip(
    [
      [1479, 175],
      [1482, 175],
    ],
    6,
    '#3a3c40',
    0.15,
    roadMat,
  );
  ppStrip(
    [
      [1467, 175],
      [1479, 175],
    ],
    2,
    '#d8d4ca',
    0.16,
    roadMat,
  );
  // roadside sign facing the road
  {
    const sx = 1455.6,
      sz = 186,
      sy = ground(sx, sz),
      q = new G(),
      f = tf(sx, sy, sz, -PI / 2);
    q.box(f, 0, -0.3, 0, 4.6, 1, 0.7, '#9a4b3a');
    q.box(f, -2.1, 0.6, 0, 0.3, 1.9, 0.3, '#9a4b3a');
    q.box(f, 2.1, 0.6, 0, 0.3, 1.9, 0.3, '#9a4b3a');
    q.box(f, 0, 0.7, 0, 3.9, 1.7, 0.18, '#f4f0e7');
    world.add(q.mesh(mat));
    addOBB(sx, sz, -PI / 2, 2.3, 0.4, sy - 1, sy + 2.5);
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 224;
    const x = c.getContext('2d');
    x.fillStyle = '#f4f0e7';
    x.fillRect(0, 0, 512, 224);
    x.fillStyle = '#14201a';
    x.textAlign = 'center';
    x.font = '900 58px Overpass,Arial,sans-serif';
    x.fillText('ZOAR', 256, 70);
    x.font = '800 40px Overpass,Arial,sans-serif';
    x.fillText('BAPTIST CHURCH', 256, 122);
    x.fillStyle = '#9a4b3a';
    x.font = '700 30px Overpass,Arial,sans-serif';
    x.fillText('Sunday 10:00 AM · All welcome', 256, 184);
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    const m = new T.MeshBasicMaterial({ map: tx });
    for (const s of [-1, 1]) {
      const p = new T.Mesh(new T.PlaneGeometry(3.7, 1.6), m);
      const pp = f(0, 1.55, s * 0.1);
      p.position.set(pp[0], pp[1], pp[2]);
      p.rotation.y = -PI / 2 + (s < 0 ? PI : 0);
      world.add(p);
    }
  }
}
function jeremyMesh() {
  const o = new T.Group(),
    q = new G(),
    f = tf(0, 0, 0, 0),
    skin = '#e2b48f',
    vest = '#3f5a3a',
    shirt = '#eef0f2',
    pants = '#8a7a5e',
    hair = '#5a3b22';
  q.box(f, -0.15, 0, 0, 0.25, 0.78, 0.27, pants);
  q.box(f, 0.15, 0, 0, 0.25, 0.78, 0.27, pants);
  q.box(f, -0.15, 0, 0.05, 0.27, 0.1, 0.34, '#2b1d14');
  q.box(f, 0.15, 0, 0.05, 0.27, 0.1, 0.34, '#2b1d14');
  q.box(f, 0, 0.72, 0, 0.68, 0.18, 0.42, pants);
  q.box(f, 0, 0.78, 0, 0.74, 0.62, 0.46, shirt);
  q.box(f, 0, 0.8, 0.01, 0.76, 0.56, 0.48, vest);
  q.box(f, 0, 0.86, 0.2, 0.62, 0.4, 0.16, vest);
  q.box(f, 0, 0.78, 0.27, 0.5, 0.06, 0.03, '#2b1d14');
  q.box(f, 0, 1.36, 0.03, 0.24, 0.06, 0.24, shirt);
  for (const s of [-1, 1]) {
    q.box(f, s * 0.45, 0.8, 0, 0.17, 0.58, 0.22, shirt);
    q.box(f, s * 0.45, 0.72, 0, 0.15, 0.1, 0.16, skin);
  }
  q.box(f, 0, 1.42, 0, 0.32, 0.32, 0.3, skin);
  q.box(f, 0, 1.38, 0.05, 0.3, 0.1, 0.24, skin);
  q.box(f, 0, 1.72, -0.01, 0.33, 0.07, 0.32, hair);
  q.box(f, 0, 1.58, -0.15, 0.32, 0.18, 0.04, hair);
  for (const s of [-1, 1]) q.box(f, s * 0.16, 1.58, -0.02, 0.03, 0.16, 0.24, hair);
  for (const e of [-0.07, 0.07]) {
    q.box(f, e, 1.6, 0.152, 0.08, 0.065, 0.01, '#1c1c1c');
    q.box(f, e, 1.6, 0.157, 0.05, 0.04, 0.01, '#cfe6f3');
  }
  q.box(f, 0, 1.62, 0.153, 0.06, 0.015, 0.01, '#1c1c1c');
  q.box(f, 0, 1.47, 0.152, 0.1, 0.025, 0.01, '#8a4a3a');
  q.box(f, 0, 1.53, 0.16, 0.05, 0.06, 0.03, '#d8a682');
  q.box(f, 0.46, 0.6, 0.13, 0.16, 0.22, 0.05, '#3a1f14');
  q.box(f, 0.46, 0.6, 0.16, 0.12, 0.18, 0.01, '#c9a227');
  o.add(q.mesh(mat));
  const tag = label('Jeremy', '#14201a');
  tag.scale.multiplyScalar(0.42);
  tag.position.y = 2.15;
  o.add(tag);
  return o;
}
function churchEnter() {
  S.place = 'church';
  S.mode = 'in';
  room.clear();
  const w = 12,
    d = 22,
    H = 5.2,
    q = new G(),
    f = tf(0, 0, 0, 0),
    obs = [],
    seats = [],
    ob = (x, z, hw, hd) => obs.push([x, z, hw, hd]);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const x = -w / 2 + i,
        z = -d / 2 + j,
        aisle = x == -1 || x == 0;
      q.quad(
        [x, 0, z + 1],
        [x + 1, 0, z + 1],
        [x + 1, 0, z],
        [x, 0, z],
        aisle ? '#8a2430' : j % 2 ? '#a77c4f' : '#b0855a',
      );
      q.quad([x, H, z], [x + 1, H, z], [x + 1, H, z + 1], [x, H, z + 1], '#f3efe6');
    }
  const wall = '#efe6d4',
    glass = ['#2e5d9c', '#b8323a', '#d9a521', '#3f8a4a'];
  q.box(f, 0, 0, -d / 2 - 0.1, w, H, 0.2, wall);
  q.box(f, 0, 0, d / 2 + 0.1, w, H, 0.2, wall);
  q.box(f, -w / 2 - 0.1, 0, 0, 0.2, H, d, wall);
  q.box(f, w / 2 + 0.1, 0, 0, 0.2, H, d, wall);
  for (const s of [-1, 1]) q.box(f, s * (w / 2 - 0.02), 0, 0, 0.05, 1, d, '#7a5a3a');
  for (let k = 0; k < 16; k++) q.box(f, 0, H - 0.25, -d / 2 + 0.7 + k * 1.4, w, 0.25, 0.2, '#6b4a33');
  for (let i = 0; i < 5; i++) {
    const z = -7 + i * 3.4;
    for (const s of [-1, 1]) {
      q.box(f, s * (w / 2 - 0.03), 1.4, z, 0.05, 2.8, 1.3, '#f4f0e7');
      for (let k = 0; k < 4; k++) q.box(f, s * (w / 2 - 0.06), 1.5 + k * 0.66, z, 0.04, 0.6, 1.1, glass[(i + k) % 4]);
    }
  }
  // doors at the back, a foyer table
  q.box(f, 0, 0, d / 2 - 0.04, 2.2, 2.7, 0.08, '#5a2e1c');
  q.box(f, 0, 2.7, d / 2 - 0.04, 2.4, 0.15, 0.1, '#f4f0e7');
  q.box(f, -4.2, 0, d / 2 - 0.6, 1.6, 0.8, 0.6, '#6b4a33');
  q.box(f, -4.2, 0.8, d / 2 - 0.6, 0.9, 0.04, 0.6, '#f4f0e7');
  ob(-4.2, d / 2 - 0.6, 0.85, 0.35);
  // pews: two blocks with a centre aisle
  for (let k = 0; k < 7; k++) {
    const z = 7.2 - k * 1.45;
    for (const s of [-1, 1]) {
      const cx = s * 3.1;
      q.box(f, cx, 0.42, z, 4.2, 0.08, 0.5, '#6e4426');
      q.box(f, cx, 0.42, z - 0.28, 4.2, 0.6, 0.08, '#6e4426');
      q.box(f, cx, 0, z, 4.2, 0.42, 0.06, '#5b3720');
      for (const e of [-1, 1]) q.box(f, cx + e * 2.1, 0, z - 0.05, 0.08, 1, 0.62, '#5b3720');
      q.box(f, cx + 0.9, 0.92, z - 0.36, 0.25, 0.05, 0.18, '#7a2130');
      ob(cx, z - 0.1, 2.15, 0.38);
      seats.push([cx - 1, z + 0.55], [cx + 1, z + 0.55]);
    }
  }
  // platform: pulpit, choir, piano, baptistry and the cross
  q.box(f, 0, 0, -8.6, w, 0.55, 4.8, '#8a5a32');
  q.box(f, 0, 0.55, -8.6, w, 0.02, 4.8, '#8a2430');
  ob(0, -8.6, w / 2, 2.3);
  q.box(f, 0, 0, -6.22, w, 0.55, 0.06, '#6b4a33');
  q.box(f, 0, 0.55, -6.9, 1.4, 1.2, 0.9, '#6e4426');
  q.box(f, 0, 1.75, -6.9, 1.6, 0.08, 1, '#5b3720');
  q.box(f, 0, 1.84, -6.95, 0.6, 0.05, 0.4, '#1a1a1a');
  for (const x of [-2.8, 2.8]) {
    q.box(f, x, 0.55, -9.6, 0.6, 0.5, 0.6, '#8a2430');
    q.box(f, x, 1.05, -9.88, 0.6, 0.7, 0.08, '#8a2430');
  }
  for (let k = 0; k < 3; k++)
    for (let i = -2; i <= 2; i++) q.box(f, i * 1, 0.55 + k * 0.25, -10.1 - k * 0.3, 0.8, 0.45, 0.3, '#6e4426');
  q.box(f, -4.6, 0.55, -7.6, 1.6, 1.25, 0.6, '#121212');
  q.box(f, -4.6, 1.8, -7.6, 1.6, 0.06, 0.62, '#121212');
  q.box(f, -4.6, 1.05, -7.28, 1.4, 0.05, 0.12, '#f2f2ec');
  q.box(f, -4.6, 0.55, -7, 0.7, 0.5, 0.35, '#121212');
  q.box(f, 0, 2.2, -d / 2 + 0.06, 3.6, 1.5, 0.04, '#5aa7c9');
  q.box(f, 0, 2.2, -d / 2 + 0.08, 3.6, 0.5, 0.04, '#8a6a45');
  q.box(f, 0, 3.7, -d / 2 + 0.08, 3.8, 0.12, 0.04, '#8a6a45');
  q.box(f, 0, 3.9, -d / 2 + 0.08, 0.22, 1.2, 0.06, '#8a5a32');
  q.box(f, 0, 4.45, -d / 2 + 0.08, 0.8, 0.2, 0.06, '#8a5a32');
  q.box(f, 4.4, 0.55, -7, 1, 0.9, 0.6, '#3a3a3a');
  q.box(f, 4.4, 1.45, -7, 1, 0.05, 0.6, '#222');
  for (let k = 0; k < 6; k++)
    q.box(f, 4.05 + k * 0.14, 1.5, -7.05, 0.06, 0.02, 0.06, ['#c0181b', '#2ecc71', '#f1c40f'][k % 3]);
  q.box(f, 5.4, 0, -4.6, 0.6, 1.6, 0.5, '#6b4a33');
  for (let k = 0; k < 3; k++)
    q.box(f, 5.4, 0.3 + k * 0.45, -4.6, 0.5, 0.35, 0.42, ['#1f3d6b', '#6b1f2a', '#2a5a3a'][k]);
  ob(5.4, -4.6, 0.35, 0.3);
  room.add(q.mesh(mat, 0, 0));
  room.add(new T.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.5));
  for (const [x, z, c, i] of [
    [0, 4, 0xfff0d6, 18],
    [0, -3, 0xfff0d6, 18],
    [0, -9, 0xffe2b8, 14],
  ]) {
    const p = new T.PointLight(c, i, 16, 1.3);
    p.position.set(x, H - 0.4, z);
    room.add(p);
  }
  const jm = jeremyMesh();
  jm.position.set(3.6, 0, -5.4);
  room.add(jm);
  ob(3.6, -5.4, 0.45, 0.35);
  RM = { w, d, obs, seats, clerk: jm, cx: 99, cz: 99 };
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = d / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  toast('Zoar Baptist Church. Jeremy is up front by the sound board.', 3400);
}
function churchAction() {
  const x = S.ix,
    z = S.iz;
  if (Math.hypot(x - 3.6, z + 5.4) < 2.4) return ['Talk to Jeremy', jeremyUI];
  if (Math.hypot(x + 4.6, z + 6.6) < 1.5)
    return [
      'Play the piano',
      () => {
        [262, 330, 392, 523, 392, 330].forEach((n, i) => setTimeout(() => snd(n, 0.35, 'triangle', 0.07), i * 260));
        toast('You play a hymn. Badly, but with feeling.', 2600);
      },
    ];
  for (const s of RM.seats)
    if (Math.hypot(x - s[0], z - s[1]) < 1.1 && !S.bag.length)
      return [
        'Sit for a while',
        () => {
          clockSkip(S.t + 0.5, 'sat a while at the church');
          S.energy = Math.min(100, S.energy + 25);
          S.hp = Math.min(100, S.hp + 20);
          toast('You sit in the quiet for half an hour and feel steadier.', 2800);
          snd(260, 0.3, 'sine', 0.05);
          hud();
        },
      ];
  return null;
}
