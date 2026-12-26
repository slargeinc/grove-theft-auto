// Display stands, price tags and name boards shared by the car lots

// ---- a solid round stand: level top, sloped edge that runs down into the ground, and it can be walked and driven on
const standMat = L({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); // pavement uses -1/-2, so a stand always wins over it
function carStand(x, z, r, top, rim, edge = rim) {
  const q = new G(),
    N = 48,
    slope = 0.7,
    R2 = r + slope;
  // clear the highest ground under it, and reach below the lowest
  let hi = -1e9,
    lo = 1e9;
  for (let i = 0; i < 24; i++)
    for (const d of [0, r * 0.5, r, R2]) {
      const a = (i / 24) * PI * 2,
        y = tri(x + Math.sin(a) * d, z + Math.cos(a) * d);
      hi = Math.max(hi, y);
      lo = Math.min(lo, y);
    }
  const H = hi + 0.24,
    B = lo - 0.15,
    p = (d, i, y) => {
      const a = (i / N) * PI * 2;
      return [x + Math.sin(a) * d, y, z + Math.cos(a) * d];
    };
  for (let i = 0; i < N; i++) {
    q.tri([x, H, z], p(r - 0.28, i, H), p(r - 0.28, i + 1, H), top);
    q.quad(p(r - 0.28, i, H), p(r, i, H), p(r, i + 1, H), p(r - 0.28, i + 1, H), rim);
    q.quad(p(r, i, H), p(R2, i, B), p(R2, i + 1, B), p(r, i + 1, H), edge);
  }
  world.add(q.mesh(standMat, 0));
  (window.WALKS = window.WALKS || []).push((X, Z) => {
    const dx = X - x,
      dz = Z - z;
    if (dx > R2 || dx < -R2 || dz > R2 || dz < -R2) return -1e9;
    const d = Math.hypot(dx, dz);
    return d <= r ? H : d < R2 ? H - ((d - r) / slope) * (H - B) : -1e9;
  });
  return H;
}
// ---- price tags turn to face you, so they can be read from every side
const carTags = [];
function carTag(o, name, y, st, w = 1.6) {
  const t = sign(world, ['$' + o.price.toLocaleString(), name], o.x, o.y + y, o.z, 0, w, w * 0.47, st);
  t.material.side = T.DoubleSide;
  o.tag = t;
  carTags.push(t);
  return t;
}
function tagTick() {
  for (let i = carTags.length - 1; i >= 0; i--) {
    const t = carTags[i];
    if (!t.parent) carTags.splice(i, 1);
    else t.rotation.y = Math.atan2(cam.position.x - t.position.x, cam.position.z - t.position.z);
  }
}
// ---- a name board with thickness and lettering on both sides
function signBoard(lines, x, y, z, r, w, h, st) {
  const s = Math.sin(r),
    c = Math.cos(r),
    q = new G();
  q.box(tf(x, y, z, r), 0, -h / 2 - 0.05, 0, w + 0.1, h + 0.1, 0.1, st.bg);
  world.add(q.mesh(mat));
  sign(world, lines, x + s * 0.07, y, z + c * 0.07, r, w, h, st);
  sign(world, lines, x - s * 0.07, y, z - c * 0.07, r + PI, w, h, st);
}
