// Paul Porter Park

// ---- Paul Porter Park, laid out from satellite imagery ----
const PPX = sx => 340.2 + (sx - 783.5) * 0.3906,
  PPZ = sy => -283 + (sy - 49) * 0.3906; // traced image pixels -> game metres
const PP = {
  loop: [
    [660, 550],
    [650, 470],
    [655, 400],
    [690, 345],
    [760, 326],
    [840, 330],
    [910, 352],
    [945, 392],
    [950, 450],
    [930, 500],
    [890, 550],
    [840, 578],
    [790, 583],
  ],
  rail: [
    [700, 322],
    [770, 312],
    [850, 316],
    [920, 338],
    [958, 385],
    [963, 450],
    [940, 510],
    [900, 560],
  ],
  walk: [
    [790, 500],
    [790, 565],
  ],
  park: [
    [650, 560],
    [900, 560],
    [905, 600],
    [640, 605],
  ],
};
function ppStrip(pts, w, col, lift, matl) {
  const q = new G();
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i],
      [bx, bz] = pts[i + 1],
      dx = bx - ax,
      dz = bz - az,
      l = Math.hypot(dx, dz) || 1,
      nx = ((-dz / l) * w) / 2,
      nz = ((dx / l) * w) / 2,
      n = Math.max(1, Math.ceil(l / 3));
    for (let k = 0; k < n; k++) {
      const t0 = k / n,
        t1 = (k + 1) / n,
        x0 = ax + dx * t0,
        z0 = az + dz * t0,
        x1 = ax + dx * t1,
        z1 = az + dz * t1,
        y = (x, z) => ground(x, z) + lift;
      q.quad(
        [x0 - nx, y(x0 - nx, z0 - nz), z0 - nz],
        [x0 + nx, y(x0 + nx, z0 + nz), z0 + nz],
        [x1 + nx, y(x1 + nx, z1 + nz), z1 + nz],
        [x1 - nx, y(x1 - nx, z1 - nz), z1 - nz],
        col,
      );
    }
  }
  world.add(q.mesh(matl, 0));
}
function ppPoly(pts, col, lift, matl) {
  const q = new G(),
    cx = pts.reduce((a, p) => a + p[0], 0) / pts.length,
    cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length];
    for (let k = 0; k < 4; k++) {
      const t0 = k / 4,
        t1 = (k + 1) / 4,
        P = (t, s) => {
          const x = cx + (lerp(a[0], b[0], s) - cx) * t,
            z = cz + (lerp(a[1], b[1], s) - cz) * t;
          return [x, ground(x, z) + lift, z];
        };
      q.quad(P(t0, 0), P(t1, 0), P(t1, 1), P(t0, 1), col);
    }
  }
  world.add(q.mesh(matl, 0));
}
function ppDisc(x, z, r, col, lift, matl) {
  const q = new G();
  for (let i = 0; i < 24; i++) {
    const a0 = (i / 24) * PI * 2,
      a1 = ((i + 1) / 24) * PI * 2;
    for (let k = 0; k < 3; k++) {
      const P = (t, a) => {
        const X = x + Math.sin(a) * r * t,
          Z = z + Math.cos(a) * r * t;
        return [X, ground(X, Z) + lift, Z];
      };
      q.quad(P(k / 3, a0), P((k + 1) / 3, a0), P((k + 1) / 3, a1), P(k / 3, a1), col);
    }
  }
  world.add(q.mesh(matl, 0));
}
function ppShelter(x, z, r, w, d, roof, posts) {
  const y = ground(x, z),
    q = new G(),
    f = tf(x, y, z, r);
  q.box(f, 0, -0.3, 0, w + 0.6, 0.45, d + 0.6, '#bdb8ad');
  const px = w / 2 - 0.25,
    pz = d / 2 - 0.25;
  for (const sx of [-1, 0, 1])
    for (const sz of [-1, 1])
      if (posts > 4 || sx) {
        q.box(f, sx * px, 0.15, sz * pz, 0.28, 2.75, 0.28, '#6d4f35');
        addOBB(...(p => [p[0], p[2]])(f(sx * px, 0, sz * pz)), r, 0.18, 0.18, y - 1, y + 3);
      }
  const e = 0.7,
    h0 = 2.9,
    h1 = 4.2;
  q.quad(
    f(-w / 2 - e, h0, d / 2 + e),
    f(w / 2 + e, h0, d / 2 + e),
    f(w / 2 - d / 4, h1, 0),
    f(-w / 2 + d / 4, h1, 0),
    roof,
  );
  q.quad(
    f(w / 2 + e, h0, -d / 2 - e),
    f(-w / 2 - e, h0, -d / 2 - e),
    f(-w / 2 + d / 4, h1, 0),
    f(w / 2 - d / 4, h1, 0),
    roof,
  );
  q.tri(f(w / 2 + e, h0, d / 2 + e), f(w / 2 + e, h0, -d / 2 - e), f(w / 2 - d / 4, h1, 0), roof);
  q.tri(f(-w / 2 - e, h0, -d / 2 - e), f(-w / 2 - e, h0, d / 2 + e), f(-w / 2 + d / 4, h1, 0), roof);
  q.box(f, 0, 2.75, 0, w, 0.18, d, '#7a5a3e');
  const nt = Math.max(1, Math.floor(w / 3.4));
  for (let i = 0; i < nt; i++) ppTable(q, f, -w / 2 + (w * (i + 0.5)) / nt, 0);
  world.add(q.mesh(mat));
}
function ppTable(q, f, x, z) {
  q.box(f, x, 0.72, z, 1.9, 0.07, 0.8, '#8a6a45');
  for (const s of [-1, 1]) {
    q.box(f, x, 0.42, z + s * 0.62, 1.9, 0.06, 0.3, '#8a6a45');
    q.box(f, x + s * 0.7, 0, z, 0.12, 0.72, 0.12, '#555');
  }
}
function ppTree(q, x, z, s) {
  const y = ground(x, z),
    f = tf(x, y, z, 0),
    g = ['#3d6e32', '#477a36', '#35602c'][Math.abs((x * 7 + z * 3) | 0) % 3];
  q.box(f, 0, 0, 0, 0.4 * s, 2.6 * s, 0.4 * s, '#5b4632');
  q.box(f, 0, 2.2 * s, 0, 3.2 * s, 2.4 * s, 3.2 * s, g);
  q.box(f, 0, 3.9 * s, 0, 2.2 * s, 1.5 * s, 2.2 * s, g);
  addOBB(x, z, 0, 0.3 * s, 0.3 * s, y - 1, y + 3);
}
function parkBuild() {
  const P = a => a.map(([sx, sy]) => [PPX(sx), PPZ(sy)]);
  ppPoly(P(PP.park), '#b9b2a2', 0.14, roadMat);
  ppStrip(P(PP.loop), 5, '#a9a294', 0.15, roadMat);
  ppStrip(P(PP.walk), 2.2, '#d6d1c6', 0.17, paintMat);
  ppDisc(PPX(770), PPZ(485), 6.5, '#d6d1c6', 0.17, paintMat);
  // little train track for the holiday train
  {
    const r = P(PP.rail);
    ppStrip(r, 1.6, '#6b5a48', 0.16, paintMat);
    const q = new G();
    for (let i = 0; i < r.length - 1; i++) {
      const [ax, az] = r[i],
        [bx, bz] = r[i + 1],
        l = Math.hypot(bx - ax, bz - az),
        h = Math.atan2(bx - ax, bz - az);
      for (let t = 0; t < l; t += 1) {
        const x = ax + ((bx - ax) * t) / l,
          z = az + ((bz - az) * t) / l,
          y = ground(x, z) + 0.17,
          f = tf(x, y, z, h);
        q.box(f, 0, 0, 0, 1.4, 0.06, 0.22, '#4a3b2c');
        q.box(f, -0.42, 0.06, 0, 0.07, 0.07, 1.02, '#8a8f94');
        q.box(f, 0.42, 0.06, 0, 0.07, 0.07, 1.02, '#8a8f94');
      }
    }
    world.add(q.mesh(mat, 0));
  }
  // shelters: the big reservable one, the small first-come one, and the newer one on the east side
  ppShelter(PPX(712), PPZ(447), 0.35, 15, 11, '#8a3324', 6);
  ppShelter(PPX(800), PPZ(470), 0, 6.5, 10.5, '#6b4a32', 4);
  ppShelter(PPX(933), PPZ(375), 0.2, 11, 7.5, '#5f666d', 6);
  // small block building (restrooms) and the east building
  for (const [sx, sy, w, d, c, rc] of [
    [690, 405, 8, 8, '#c9b79a', '#4a4744'],
    [958, 512, 7, 9, '#7a4a32', '#4a3b30'],
  ]) {
    const x = PPX(sx),
      z = PPZ(sy),
      y = ground(x, z),
      q = new G(),
      f = tf(x, y, z, 0.25);
    q.box(f, 0, -0.8, 0, w, 3.6, d, c);
    q.box(f, 0, 2.8, 0, w + 0.5, 0.2, d + 0.5, rc);
    q.box(f, -w / 4, 0, d / 2 + 0.02, 1, 2.1, 0.06, '#3b4652');
    q.box(f, w / 4, 0, d / 2 + 0.02, 1, 2.1, 0.06, '#3b4652');
    world.add(q.mesh(mat));
    addOBB(x, z, 0.25, w / 2, d / 2, y - 2, y + 4);
  }
  // McDaniel Playground
  {
    const x = PPX(770),
      z = PPZ(385),
      y = ground(x, z),
      q = new G(),
      f = tf(x, y, z, 0.3);
    ppDisc(x, z, 9, '#8a5a36', 0.16, paintMat);
    for (const [a, b] of [
      [-2, -1.5],
      [1.5, -1.5],
      [-2, 1.5],
      [1.5, 1.5],
    ])
      q.box(f, a, 0, b, 0.16, 2.4, 0.16, '#2a5aa5');
    q.box(f, -0.25, 1.3, 0, 4, 0.14, 3.4, '#e0b420');
    q.box(f, -0.25, 2.4, 0, 4.3, 0.12, 3.7, '#c0181b');
    for (let k = 0; k < 6; k++) q.box(f, -2.6 - k * 0.0, 1.3 - k * 0.22, -0.6 + 0 * k, 0.1, 0.06, 0.6, '#555');
    q.box(f, 3.2, 0.05, 0, 0.9, 1.3, 0.12, '#2a5aa5');
    const sl = s =>
      q.quad(f(1.75, 1.35, -0.5 + s), f(1.75, 1.35, 0.5 + s), f(5, 0.25, 0.5 + s), f(5, 0.25, -0.5 + s), '#18a34a');
    sl(0);
    q.box(f, 0, 0, 5.2, 0.14, 2.6, 0.14, '#555');
    q.box(f, 4.5, 0, 5.2, 0.14, 2.6, 0.14, '#555');
    q.box(f, 2.25, 2.5, 5.2, 4.8, 0.14, 0.14, '#555');
    for (const sx of [1.2, 3.3]) {
      q.box(f, sx - 0.25, 1.1, 5.2, 0.03, 1.4, 0.03, '#333');
      q.box(f, sx + 0.25, 1.1, 5.2, 0.03, 1.4, 0.03, '#333');
      q.box(f, sx, 0.95, 5.2, 0.6, 0.06, 0.25, '#222');
    }
    q.box(f, -5, 0, -3, 0.12, 0.9, 0.12, '#555');
    q.box(f, -5, 0.9, -3, 1.4, 0.5, 0.06, '#1b5e3a');
    world.add(q.mesh(mat));
    addOBB(x, z, 0.3, 2.4, 2, y - 1, y + 3);
    const sg = label('McDaniel Playground', '#1b5e3a');
    sg.scale.multiplyScalar(0.3);
    sg.position.set(x, y + 3.6, z);
    world.add(sg);
  }
  // sand court with a net
  {
    const x = PPX(890),
      z = PPZ(410),
      y = ground(x, z),
      q = new G(),
      f = tf(x, y, z, 0.4);
    ppPoly(
      [
        [x - 6, z - 4],
        [x + 6, z - 4],
        [x + 6, z + 4],
        [x - 6, z + 4],
      ],
      '#d9c79a',
      0.16,
      paintMat,
    );
    q.box(f, -4.6, 0, 0, 0.1, 2.4, 0.1, '#666');
    q.box(f, 4.6, 0, 0, 0.1, 2.4, 0.1, '#666');
    q.box(f, 0, 1.6, 0, 9.2, 0.8, 0.03, '#eeeeee');
    world.add(q.mesh(mat));
  }
  // round plaza with a small gazebo, benches and lamps along the walk
  {
    const x = PPX(770),
      z = PPZ(485),
      y = ground(x, z),
      q = new G(),
      f = tf(x, y, z, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2;
      q.box(f, Math.sin(a) * 1.8, 0, Math.cos(a) * 1.8, 0.16, 2.5, 0.16, '#f2f2ec');
    }
    q.box(f, 0, 0.1, 0, 4.2, 0.2, 4.2, '#d8d2c4');
    q.quad(f(-2.4, 2.5, 2.4), f(2.4, 2.5, 2.4), f(0, 3.6, 0), f(0, 3.6, 0), '#3d4146');
    q.quad(f(2.4, 2.5, -2.4), f(-2.4, 2.5, -2.4), f(0, 3.6, 0), f(0, 3.6, 0), '#3d4146');
    q.tri(f(2.4, 2.5, 2.4), f(2.4, 2.5, -2.4), f(0, 3.6, 0), '#3d4146');
    q.tri(f(-2.4, 2.5, -2.4), f(-2.4, 2.5, 2.4), f(0, 3.6, 0), '#3d4146');
    world.add(q.mesh(mat));
  }
  {
    const q = new G();
    for (const [sx, sy, h] of [
      [780, 520, 0],
      [800, 540, PI],
      [760, 470, 0],
      [740, 470, 0.3],
      [850, 470, 1.2],
      [700, 500, 1.6],
    ]) {
      const x = PPX(sx),
        z = PPZ(sy),
        y = ground(x, z),
        f = tf(x, y, z, h);
      q.box(f, 0, 0.42, 0, 1.6, 0.06, 0.45, '#7a5a3e');
      q.box(f, 0, 0.5, -0.22, 1.6, 0.4, 0.05, '#7a5a3e');
      q.box(f, -0.65, 0, 0, 0.08, 0.42, 0.4, '#333');
      q.box(f, 0.65, 0, 0, 0.08, 0.42, 0.4, '#333');
    }
    for (const [sx, sy] of [
      [805, 510],
      [775, 545],
      [805, 575],
      [700, 560],
      [870, 560],
    ]) {
      const x = PPX(sx),
        z = PPZ(sy),
        y = ground(x, z),
        f = tf(x, y, z, 0);
      q.box(f, 0, 0, 0, 0.12, 3.4, 0.12, '#2b2b2b');
      q.box(f, 0, 3.4, 0, 0.4, 0.3, 0.4, '#fff3c4');
    }
    world.add(q.mesh(mat));
  }
  // trees, as in the photo: a cluster in the middle, one by the east loop, a line along the west side
  {
    const q = new G();
    for (const [sx, sy, s] of [
      [735, 405, 1.1],
      [760, 415, 1.2],
      [785, 400, 1],
      [745, 440, 0.9],
      [805, 420, 1.1],
      [825, 395, 1],
      [870, 485, 1.3],
      [885, 505, 1.1],
      [860, 520, 1],
      [640, 430, 1.2],
      [635, 470, 1],
      [645, 515, 1.1],
      [620, 390, 1.3],
      [960, 560, 1.2],
      [985, 520, 1.1],
      [975, 470, 1.2],
      [700, 600, 1],
      [900, 610, 1.1],
    ])
      ppTree(q, PPX(sx), PPZ(sy), s);
    world.add(q.mesh(mat));
  }
  // entrance sign at the parking lot
  {
    const x = PPX(760),
      z = PPZ(575),
      y = ground(x, z),
      q = new G(),
      f = tf(x, y, z, 0);
    q.box(f, -1.6, 0, 0, 0.2, 1.6, 0.2, '#5b4632');
    q.box(f, 1.6, 0, 0, 0.2, 1.6, 0.2, '#5b4632');
    q.box(f, 0, 0.9, 0, 3.8, 1.2, 0.14, '#1b5e3a');
    world.add(q.mesh(mat));
    const sg = label('Paul Porter Park', '#1b5e3a');
    sg.scale.multiplyScalar(0.52);
    sg.position.set(x, y + 1.55, z + 0.3);
    world.add(sg);
  }
}
