// The US 52 ramp roundabouts

// ---- Roundabouts where the US 52 ramps meet Marion Pike ----
const RBS = [
  { x: -348.5, z: 60, ri: 7.5, ro: 15 },
  { x: -504.4, z: 143, ri: 7.5, ro: 15 },
];
function rbRing(r0, r1, col, lift, matl, cx, cz) {
  const N = 56,
    pos = [],
    colr = [],
    idx = [],
    c = new T.Color(col);
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * PI * 2,
      s = Math.sin(a),
      co = Math.cos(a);
    for (const r of [r0, r1]) {
      const x = cx + s * r,
        z = cz + co * r;
      pos.push(x, ground(x, z) + lift, z);
      colr.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < N; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colr, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new T.Mesh(g, matl);
  m.receiveShadow = true;
  world.add(m);
  return m;
}
function rbInit() {
  for (const R of RBS) {
    const { x, z, ri, ro } = R,
      y = ground(x, z);
    rbRing(ri - 0.4, ro, '#5f5f61', 0.17, roadMat, x, z); // circulating lane
    rbRing(ro - 0.45, ro - 0.25, '#f2f2ec', 0.19, paintMat, x, z);
    rbRing(ri + 0.25, ri + 0.45, '#f2f2ec', 0.19, paintMat, x, z); // edge lines
    rbRing(ri + 0.55, ri + 1.55, '#9a2b2b', 0.19, paintMat, x, z); // truck apron
    rbRing(ri - 0.3, ri, '#c7c7c2', 0.42, paintMat, x, z);
    rbRing(ri - 0.05, ri + 0.12, '#b4b4ae', 0.24, paintMat, x, z); // curb
    for (let k = 0; k < 4; k++)
      rbRing((k * (ri - 0.3)) / 4, ((k + 1) * (ri - 0.3)) / 4 + 0.02, '#4a8c3f', 0.45, paintMat, x, z); // grass island
    const q = new G(),
      f = tf(0, 0, 0, 0);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2 + 0.3,
        r = ri * 0.62;
      q.box(f, Math.sin(a) * r, 0, Math.cos(a) * r, 0.9, 0.7, 0.9, i % 2 ? '#2f6b2a' : '#3d7d33');
    }
    q.box(f, 0, 0, 0, 0.14, 2.6, 0.14, '#6b6b6b');
    q.box(f, 0, 1.9, 0, 1.6, 0.75, 0.08, '#1b5e3a');
    const dec = q.mesh(mat);
    dec.position.set(x, y + 0.4, z);
    world.add(dec);
    const sg = label('Coal Grove', '#1b5e3a');
    sg.scale.multiplyScalar(0.34);
    sg.position.set(x, y + 2.85, z);
    world.add(sg);
  }
}

// roundabout islands: any car can drive over them, but the curb and grass slow it to about 20 mph (8.9 m/s)
function rbBump(o, dt = 1 / 60) {
  if (!RBS.length) return false;
  const K = KINDS[o.k] || KINDS.sedan;
  for (const R of RBS) {
    const d = Math.hypot(o.x - R.x, o.z - R.z);
    if (d < R.ri + K.w * 0.25 && Math.abs(ground(R.x, R.z) - o.y) < 4) {
      const a = Math.abs(o.v);
      if (a > 8.9) {
        o.v = Math.sign(o.v) * Math.max(8.9, a - 30 * dt);
        if (o.sl) o.sl *= Math.exp(-dt * 6);
      }
      o.rbT = 0.3;
    }
  }
  return false;
}
let rbDone = false;
function rbTick() {
  if (!rbDone && D && D.roads) {
    rbDone = true;
    rbInit();
  }
}

let US52 = null;
function us52Path() {
  if (US52) return US52;
  const ws = D.roads.filter(r => r.t == 'motorway');
  let cur = [470, 1531];
  const out = [],
    used = new Set();
  for (let k = 0; k < 30; k++) {
    const w = ws.find(r => !used.has(r) && Math.hypot(r.p[0] - cur[0], r.p[1] - cur[1]) < 3);
    if (!w) break;
    used.add(w);
    for (let i = out.length ? 2 : 0; i < w.p.length; i++) out.push(w.p[i]);
    cur = [w.p[w.p.length - 2], w.p[w.p.length - 1]];
  }
  US52 = out;
  return out;
}

const RMH = [
  [316.7, -53.6],
  [335.3, -59.7],
  [-384.8, 58.2],
  [-727.5, 334.4],
  [-689.9, 311.7],
  [-263.2, -7.9],
  [-279.6, 1.1],
  [-296.0, 9.9],
  [-315.2, 20.8],
  [-331.4, 26.2],
  [30.1, 409.6],
  [28.3, 428.4],
  [33.5, 448.9],
  [31.1, 468.1],
  [29.3, 486.7],
  [-612.9, 184.8],
  [-631.1, 198.6],
  [-646.3, 210.9],
  [-640.6, 245.8],
  [-659.6, 224.6],
  [-652.0, 260.8],
  [-674.4, 235.9],
  [-703.7, 263.0],
  [-718.4, 272.0],
  [-711.4, 313.2],
  [-733.1, 288.4],
  [-539.8, 140.9],
  [-314.9, 65.3],
  [-299.5, 54.9],
  [-280.6, 47.6],
  [-468.7, 102.9],
  [-483.8, 110.6],
  [-367.7, 95.4],
  [-349.6, 82.9],
  [-195.4, -33.5],
  [-216.8, -29.0],
  [-233.8, -24.5],
  [-172.4, -35.8],
]; // generated houses removed (marked on the sketch map)
