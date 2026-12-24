// Vertiv: stealing the work van

// ---- Vertiv (Ironton): the big plant on South 9th Street. The heist's work van is kept in its maintenance garage.
const VT = { x: -1170.9, z: -1069.7, r: 0.418, W: 134, D: 137, H: 10, n: 'Vertiv' };
function vtF(lx, lz) {
  const c = Math.cos(VT.r),
    s = Math.sin(VT.r);
  return [VT.x + lx * c + lz * s, VT.z - lx * s + lz * c];
}
function vertivBuild() {
  const { x: CX, z: CZ, r, W, D, H } = VT,
    y = tri(CX, CZ) + 0.2,
    q = new G(),
    f = tf(CX, y, CZ, r),
    wall = '#d6dadd',
    roof = '#c8ccd0',
    trim = '#9aa2a9';
  VT.y = y;
  q.box(f, 0, -5, 0, W + 0.4, 5.05, D + 0.4, '#8e9296');
  q.box(f, 0, 0, 0, W, H, D, wall);
  q.box(f, 0, H, 0, W + 0.5, 0.4, D + 0.5, trim);
  q.box(f, 0, H + 0.4, 0, W - 1, 0.05, D - 1, roof);
  for (let i = -4; i <= 4; i++) q.box(f, i * 14, H + 0.45, 0, 0.3, 0.25, D - 4, '#b9bec3');
  for (let i = 0; i < 10; i++) q.box(f, -50 + (i % 5) * 24, H + 0.45, -40 + ((i / 5) | 0) * 70, 4, 2, 3, '#a7adb2');
  // office front on the east side facing the parking lot, with the red Vertiv sign
  q.box(f, W / 2 + 0.6, 0, -34, 1.2, 5.5, 40, '#e9ecee');
  for (let k = 0; k < 6; k++) q.box(f, W / 2 + 1.25, 1.2, -50 + k * 6.4, 0.06, 2.8, 4.6, '#3b5c7a');
  q.box(f, W / 2 + 1.25, 0, -28, 0.08, 2.6, 3.6, '#2a3a4a');
  q.box(f, W / 2 + 0.04, H - 3.6, -34, 0.12, 2.6, 18, '#d4172b');
  // loading docks along the south wall, lumber stacks
  for (let i = 0; i < 7; i++) {
    q.box(f, -48 + i * 14, 0, D / 2 + 0.05, 4.2, 4.4, 0.12, '#6f7780');
    q.box(f, -48 + i * 14, 4.6, D / 2 + 0.3, 5, 0.3, 0.8, trim);
  }
  for (let i = 0; i < 5; i++) q.box(f, -30 + i * 9, 0, D / 2 + 8, 6, 1.2 + (i % 3) * 0.5, 2.4, '#c9a36a');
  world.add(q.mesh(mat));
  const [ox, oz] = [CX, CZ];
  addOBB(ox, oz, r, W / 2, D / 2, y - 5, y + H + 1);
  {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#d4172b';
    x.fillRect(0, 0, 512, 128);
    x.fillStyle = '#fff';
    x.font = '900 92px Arial,sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('VERTIV', 256, 68);
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    const p = new T.Mesh(new T.PlaneGeometry(17.6, 2.4), new T.MeshBasicMaterial({ map: tx }));
    const pp = f(W / 2 + 0.12, H - 2.3, -34);
    p.position.set(pp[0], pp[1], pp[2]);
    p.rotation.y = r + PI / 2;
    world.add(p);
  }
  // parking lot on the east side
  {
    const C = [vtF(W / 2 + 2, -68), vtF(W / 2 + 40, -68), vtF(W / 2 + 40, 40), vtF(W / 2 + 2, 40)];
    ppPoly(C, '#3a3c40', 0.14, roadMat);
    for (let k = -64; k < 38; k += 3) {
      const a = vtF(W / 2 + 8, k),
        b = vtF(W / 2 + 16, k),
        a2 = vtF(W / 2 + 26, k),
        b2 = vtF(W / 2 + 34, k);
      ppStrip([a, b], 0.12, '#e8e8e0', 0.17, paintMat);
      ppStrip([a2, b2], 0.12, '#e8e8e0', 0.17, paintMat);
    }
  }
  // the maintenance garage, northwest corner of the yard, roll-up door open to the yard
  const gx = -W / 2 + 12,
    gz = -D / 2 - 14,
    G2 = vtF(gx, gz),
    gy = Math.max(ground(G2[0], G2[1]), tri(G2[0], G2[1])) + 0.15;
  VT.gar = { x: G2[0], z: G2[1], y: gy, lx: gx, lz: gz };
  {
    const g = new G(),
      ff = tf(G2[0], gy, G2[1], r),
      gw = 16,
      gd = 12,
      gh = 6;
    g.box(ff, 0, -4, 0, gw + 0.4, 4.05, gd + 0.4, '#8e9296');
    g.box(ff, 0, 0, 0, gw, 0.12, gd, '#7b7f84');
    g.box(ff, 0, 0, gd / 2, gw, gh, 0.3, '#c7ccd1');
    g.box(ff, -gw / 2, 0, 0, 0.3, gh, gd, '#c7ccd1');
    g.box(ff, gw / 2, 0, 0, 0.3, gh, gd, '#c7ccd1');
    g.box(ff, -gw / 2 + 2, 0, -gd / 2, 4, gh, 0.3, '#c7ccd1');
    g.box(ff, gw / 2 - 2, 0, -gd / 2, 4, gh, 0.3, '#c7ccd1');
    g.box(ff, 0, gh - 1.2, -gd / 2, gw - 8, 1.2, 0.3, '#c7ccd1');
    g.box(ff, 0, gh, 0, gw + 0.6, 0.3, gd + 0.6, '#7d858c');
    g.box(ff, 0, gh - 1.5, -gd / 2 - 0.05, gw - 8.2, 0.25, 0.25, '#555');
    for (let k = 0; k < 3; k++) g.box(ff, 0, gh - 1.2 + k * 0.12, -gd / 2 + 0.4, gw - 8.4, 0.1, 0.6, '#9aa3aa');
    g.box(ff, -gw / 2 + 0.8, 0, 1, 1.2, 1, 4, '#6b4a33');
    g.box(ff, -gw / 2 + 0.8, 1, 1, 1.3, 0.06, 4.1, '#8a8f94');
    for (let k = 0; k < 4; k++) g.box(ff, -gw / 2 + 0.4, 1.6, -0.4 + k * 0.9, 0.1, 0.6, 0.5, '#c0181b');
    g.box(ff, gw / 2 - 1, 0, 2, 1.4, 1.8, 0.8, '#c0181b');
    g.box(ff, 0, gh + 0.3, -gd / 2 - 0.1, 7, 1.1, 0.12, '#d4172b');
    world.add(g.mesh(mat));
    addOBB(...vtF(gx, gz + gd / 2), r, gw / 2, 0.3, gy - 2, gy + gh);
    addOBB(...vtF(gx - gw / 2, gz), r, 0.3, gd / 2, gy - 2, gy + gh);
    addOBB(...vtF(gx + gw / 2, gz), r, 0.3, gd / 2, gy - 2, gy + gh);
    addOBB(...vtF(gx - gw / 2 + 2, gz - gd / 2), r, 2, 0.3, gy - 2, gy + gh);
    addOBB(...vtF(gx + gw / 2 - 2, gz - gd / 2), r, 2, 0.3, gy - 2, gy + gh);
  }
  // the van parks inside, nose out toward the door
  VAN_SPOT.x = G2[0];
  VAN_SPOT.z = G2[1];
  VAN_SPOT.h = r + PI;
}
// three workers in hi-vis vests and hard hats, carrying wrenches. They patrol; if one sees you, they all come at you.
const VWR = [
  [
    [-5.6, 1.5],
    [-4.5, 4.6],
    [4.5, 4.6],
    [5.2, -1],
    [3, -4.6],
    [-3.5, -4.6],
    [-5.6, -1.5],
  ],
  [
    [-8, -16],
    [8, -16],
    [8, -24],
    [-8, -24],
  ],
  [
    [-20, -8],
    [-20, -30],
    [-6, -30],
  ],
];
const VTS = { on: 0, w: [], al: 0, det: 0, t: 0 };
function giveWrench(f) {
  f.wpn = 'wrench';
  f.dmg = 15;
  const q = new G(),
    ff = tf(0, 0, 0, 0);
  q.box(ff, 0, -0.72, 0.28, 0.06, 0.06, 0.5, '#8b9399');
  q.box(ff, 0, -0.72, 0.56, 0.16, 0.06, 0.1, '#8b9399');
  q.box(ff, 0, -0.73, 0.06, 0.08, 0.08, 0.16, '#c0181b');
  f.m.arm.add(q.mesh(mat));
}
function vtSpawn() {
  vtClear();
  const C = { shirt: '#d7e335', hat: '#f2f2f2' };
  for (let i = 0; i < 3; i++) {
    const p = VWR[i][0],
      [x, z] = vtW(p),
      f = addFoe(x, z, { x, z }, { gang: { n: 'Vertiv worker' }, yelled: 1 }, false, false, C);
    f.st = 'patrol';
    f.loot = 0;
    f.hg = 0;
    f.vt = i;
    f.sg = 'vt';
    f.si = i;
    f.wp = 0;
    f.wait = i == 0 ? Math.random() * 12 : 1 + Math.random() * 2;
    giveWrench(f);
    VTS.w.push(f);
  }
  VTS.on = 1;
  VTS.al = 0;
  VTS.det = 0;
  VTS.called = 0;
}
// line of sight: walls and buildings block a worker's view
const LOS_TALL = { van: 1, pickup: 1, suv: 1, ridgeback: 1, bus: 1, armored: 1 };
function losClear(ax, az, bx, bz, y) {
  const d = Math.hypot(bx - ax, bz - az);
  const vs = [];
  for (const c of cars.concat(traffic, TRK ? [TRK] : [])) {
    if (c == S.car || !LOS_TALL[c.k] || c.x == null || (c.m && c.m.visible === false)) continue;
    const K = KINDS[c.k],
      r = K.l / 2 + 0.5;
    if (
      c.x < Math.min(ax, bx) - r ||
      c.x > Math.max(ax, bx) + r ||
      c.z < Math.min(az, bz) - r ||
      c.z > Math.max(az, bz) + r
    )
      continue;
    const h = c.h != null ? c.h : c.m ? c.m.rotation.y : 0;
    vs.push([c.x, c.z, Math.sin(h), Math.cos(h), K.l / 2, K.w / 2]);
  }
  for (let t = 0.5; t < d - 0.4; t += 0.35) {
    const k = t / d,
      x = ax + (bx - ax) * k,
      z = az + (bz - az) * k;
    if (hit(x, z, 0.05, y)[2]) return false;
    for (const [cx, cz, sh, ch, hl, hw] of vs) {
      const dx = x - cx,
        dz = z - cz,
        lz = dx * sh + dz * ch,
        lx = dx * ch - dz * sh;
      if (Math.abs(lz) < hl && Math.abs(lx) < hw) return false;
    }
  }
  return true;
}
function vtW(p) {
  const g = VT.gar;
  return vtF(g.lx + p[0], g.lz + p[1]);
}
function vtClear() {
  for (const f of VTS.w) if (FOES.includes(f)) foeRemove(f);
  VTS.w = [];
  VTS.on = 0;
}
function vtTick(dt) {
  if (!VT.gar) return;
  const d = Math.hypot(S.x - VT.gar.x, S.z - VT.gar.z),
    need = H.job && !H.van && VAN.o && (S.car !== VAN.o || d < 40);
  if (!VTS.on) {
    if (need && d < 220) vtSpawn();
    return;
  }
  if (VTS.al && !VTS.called && (S.car === VAN.o || d > 70)) {
    VTS.called = 1;
    const up = VTS.w.filter(f => f.st != 'ko').length;
    if (up) {
      toast(
        `${up > 1 ? 'The workers you left standing are' : 'The worker you left standing is'} calling the sheriff!`,
        3000,
      );
      setTimeout(() => {
        if (VTS.w.some(f => f.st != 'ko') || !VTS.on) {
          S.hw = 1;
          S.hwMark = 1;
          setWanted(Math.max(1, S.wanted), 'Vertiv reported the stolen van. The sheriff is looking for you.');
        }
      }, 4000);
    }
  }
  if (!need) {
    if (d > 140) vtClear();
    return;
  }
  if (d > 420) {
    vtClear();
    return;
  }
  VTS.t += dt;
  let seen = 0;
  for (const f of VTS.w) {
    if (f.st == 'ko') continue;
    if (f.st == 'patrol') {
      const R = VWR[f.vt],
        t = vtW(R[f.wp]),
        dx = t[0] - f.x,
        dz = t[1] - f.z,
        dd = Math.hypot(dx, dz);
      const vc = f.vt == 0 ? vtW([0, 0]) : null,
        toVan = vc ? Math.atan2(vc[0] - f.x, vc[1] - f.z) : 0;
      if (f.msm) {
      } else if (f.wait > 0) {
        f.wait -= dt;
        if (f.vt == 0 && f.wp == 0) f.h = Math.atan2(-Math.cos(VT.r), Math.sin(VT.r)) + Math.sin(VTS.t * 0.5) * 0.25;
        else if (f.vt == 0) f.h = toVan + Math.sin(VTS.t * 1.3) * 0.45;
        else f.h += Math.sin(VTS.t * 0.8 + f.vt) * dt * 0.6;
      } else if (dd < 0.3) {
        f.wp = (f.wp + 1) % R.length;
        f.wait = f.vt == 0 ? (f.wp == 0 ? 10 + Math.random() * 4 : 1 + Math.random() * 1.5) : 1.5 + Math.random() * 2;
      } else {
        const sp = 1.3 * dt;
        f.x += (dx / dd) * Math.min(sp, dd);
        f.z += (dz / dd) * Math.min(sp, dd);
        f.y = ground(f.x, f.z, f.y + 1);
        f.h = Math.atan2(dx, dz);
        if (f.vt == 0) {
          f.scan = (f.scan || 0) + dt;
          if (f.scan % 4 > 2.8) f.h = toVan;
        }
      }
      const ex = S.x - f.x,
        ez = S.z - f.z,
        ed = Math.hypot(ex, ez),
        fwd = (ex * Math.sin(f.h) + ez * Math.cos(f.h)) / (ed || 1);
      if (
        S.mode != 'in' &&
        ((ed < (f.vt == 0 ? 11 : 13) && fwd > 0.55) || (ed < 3.5 && fwd > -0.2) || ed < 1.6) &&
        losClear(f.x, f.z, S.x, S.z, f.y)
      ) {
        seen = Math.max(seen, ed < 4 ? 2.2 : 1.2);
      }
      f.m.bang.visible = VTS.det > 0.15 && ed < 12;
    } else if (!VTS.al) vtAlarm('One of the workers is fighting you!');
  }
  VTS.det = seen ? VTS.det + dt * seen : Math.max(0, VTS.det - dt * 0.7);
  if (VTS.det >= 1 && !VTS.al) vtAlarm('A Vertiv worker spotted you!');
}
function vtAlarm(why) {
  VTS.al = 1;
  for (const f of VTS.w)
    if (f.st != 'ko') {
      f.st = 'chase';
      f.m.bang.visible = false;
      f.post = { x: VT.gar.x, z: VT.gar.z };
    }
  toast(`${why} Fight them off or grab the van and go.`, 3600);
  snd(500, 0.25, 'square', 0.07);
  setTimeout(() => snd(400, 0.25, 'square', 0.07), 220);
  if (!CR.echo && crewOn()) crewEv('vtal');
}
