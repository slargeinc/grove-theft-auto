// The abandoned Monitor School

// ---- Monitor School: the abandoned 1905 school on Memorial Street, modelled on recent photos ----
RMH.push([-12.4, 642.3]); // generated house sitting in the school's old front lot
const MON = { x: -35.1, z: 658, r: 2.286, n: 'Monitor School' };
P.monitor = { n: MON.n, k: 'monitor', hi: '' };
function monTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function monPlane(tex, w, h, p, ry, basic) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    basic
      ? new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
      : new T.MeshLambertMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
  );
  m.position.set(p[0], p[1], p[2]);
  m.rotation.y = ry;
  return m;
}
function monGraffiti(text, col, font) {
  return monTex(512, 192, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.font = font || '900 96px Impact,Arial Black,sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    for (let k = 0; k < 3; k++) {
      x.strokeStyle = col;
      x.globalAlpha = 0.35;
      x.lineWidth = 14 - k * 4;
      x.strokeText(text, w / 2 + (k - 1) * 2, h / 2 + (k - 1) * 2);
    }
    x.globalAlpha = 0.9;
    x.fillStyle = col;
    x.fillText(text, w / 2, h / 2);
    x.globalAlpha = 0.8;
    for (let i = 0; i < 14; i++) {
      const sx = 60 + Math.random() * (w - 120),
        sy = h / 2 + 20;
      x.fillRect(sx, sy, 3, 20 + Math.random() * 50);
    }
  });
}
function monFaceDraw(x, w, h, big) {
  x.clearRect(0, 0, w, h);
  const cx = w / 2,
    cy = h * 0.52,
    S = w / 900,
    R = (a, b) => a + Math.random() * (b - a);
  if (big) {
    const g0 = x.createRadialGradient(cx, cy, w * 0.1, cx, cy, w * 0.7);
    g0.addColorStop(0, '#1c0303');
    g0.addColorStop(1, '#000');
    x.fillStyle = g0;
    x.fillRect(0, 0, w, h);
  }
  x.save();
  x.translate(cx, cy);
  x.rotate(-0.13);
  // hair mass behind the head
  x.fillStyle = '#030303';
  x.beginPath();
  x.moveTo(-170 * S, -330 * S);
  x.bezierCurveTo(-330 * S, -200 * S, -300 * S, 250 * S, -260 * S, 460 * S);
  x.lineTo(260 * S, 460 * S);
  x.bezierCurveTo(300 * S, 250 * S, 330 * S, -200 * S, 170 * S, -330 * S);
  x.closePath();
  x.fill();
  // gaunt skull: narrow temples, collapsed cheeks, long jaw
  const sk = new Path2D();
  sk.moveTo(0, -330 * S);
  sk.bezierCurveTo(150 * S, -330 * S, 175 * S, -170 * S, 160 * S, -60 * S);
  sk.bezierCurveTo(150 * S, 30 * S, 118 * S, 60 * S, 122 * S, 140 * S);
  sk.bezierCurveTo(126 * S, 250 * S, 70 * S, 370 * S, 0, 385 * S);
  sk.bezierCurveTo(-75 * S, 372 * S, -120 * S, 250 * S, -116 * S, 140 * S);
  sk.bezierCurveTo(-112 * S, 60 * S, -152 * S, 30 * S, -158 * S, -60 * S);
  sk.bezierCurveTo(-176 * S, -170 * S, -150 * S, -330 * S, 0, -330 * S);
  const g = x.createRadialGradient(-20 * S, -90 * S, 10 * S, 0, 0, 380 * S);
  g.addColorStop(0, '#d6d3c4');
  g.addColorStop(0.45, '#a9a697');
  g.addColorStop(0.8, '#5c5a50');
  g.addColorStop(1, '#25241f');
  x.fillStyle = g;
  x.fill(sk);
  x.save();
  x.clip(sk);
  // hollow cheeks and temples
  for (const s of [-1, 1]) {
    const cg = x.createRadialGradient(s * 105 * S, 90 * S, 5 * S, s * 105 * S, 90 * S, 95 * S);
    cg.addColorStop(0, 'rgba(20,18,14,.75)');
    cg.addColorStop(1, 'rgba(20,18,14,0)');
    x.fillStyle = cg;
    x.fillRect(-w, -h, 2 * w, 2 * h);
    const tg = x.createRadialGradient(s * 150 * S, -120 * S, 5 * S, s * 150 * S, -120 * S, 80 * S);
    tg.addColorStop(0, 'rgba(20,18,14,.6)');
    tg.addColorStop(1, 'rgba(20,18,14,0)');
    x.fillStyle = tg;
    x.fillRect(-w, -h, 2 * w, 2 * h);
  }
  // blotchy, mottled skin
  for (let i = 0; i < 260; i++) {
    x.fillStyle = `rgba(${R(30, 70) | 0},${R(35, 60) | 0},${R(25, 45) | 0},${R(0.03, 0.12)})`;
    x.beginPath();
    x.arc(R(-170, 170) * S, R(-330, 380) * S, R(4, 26) * S, 0, 7);
    x.fill();
  }
  x.restore();
  // eye sockets: deep, uneven, the left one sitting lower
  const eyes = [
    [-62, -58, 58, 70, 0.2],
    [66, -74, 54, 62, -0.15],
  ];
  for (const [ex, ey, rx, ry, a] of eyes) {
    const eg = x.createRadialGradient(ex * S, ey * S, 2, ex * S, ey * S, rx * 1.5 * S);
    eg.addColorStop(0, '#000');
    eg.addColorStop(0.55, '#000');
    eg.addColorStop(0.8, 'rgba(10,6,6,.85)');
    eg.addColorStop(1, 'rgba(10,6,6,0)');
    x.fillStyle = eg;
    x.beginPath();
    x.ellipse(ex * S, ey * S, rx * 1.5 * S, ry * 1.5 * S, a, 0, 7);
    x.fill();
  }
  // pinprick eyes, looking straight at you
  for (const [ex, ey] of [
    [-58, -52],
    [70, -70],
  ]) {
    const pg = x.createRadialGradient(ex * S, ey * S, 0, ex * S, ey * S, 13 * S);
    pg.addColorStop(0, '#fffef0');
    pg.addColorStop(0.4, '#f4e9d0');
    pg.addColorStop(0.7, 'rgba(160,20,10,.8)');
    pg.addColorStop(1, 'rgba(160,20,10,0)');
    x.fillStyle = pg;
    x.beginPath();
    x.arc(ex * S, ey * S, 13 * S, 0, 7);
    x.fill();
  }
  // dark streaks running from the eyes
  x.strokeStyle = 'rgba(15,5,5,.85)';
  x.lineCap = 'round';
  for (const [ex, ey] of [
    [-60, 10],
    [-48, 6],
    [68, -8],
    [80, -6],
  ]) {
    x.lineWidth = R(4, 9) * S;
    x.beginPath();
    x.moveTo(ex * S, ey * S);
    let yy = ey;
    for (let k = 0; k < 6; k++) {
      yy += R(18, 34);
      x.lineTo((ex + R(-6, 6)) * S, yy * S);
    }
    x.stroke();
  }
  // cracks across the skin
  x.strokeStyle = 'rgba(25,20,16,.7)';
  x.lineWidth = 2 * S;
  for (let i = 0; i < 9; i++) {
    let px = R(-130, 130),
      py = R(-300, -120);
    x.beginPath();
    x.moveTo(px * S, py * S);
    for (let k = 0; k < 7; k++) {
      px += R(-22, 22);
      py += R(10, 30);
      x.lineTo(px * S, py * S);
    }
    x.stroke();
  }
  // nose: just two slits
  x.fillStyle = '#0b0907';
  for (const s of [-1, 1]) {
    x.beginPath();
    x.ellipse(s * 14 * S, 40 * S, 6 * S, 15 * S, s * 0.3, 0, 7);
    x.fill();
  }
  // the mouth: dislocated, hanging open far past where a jaw should stop
  const mo = new Path2D();
  mo.moveTo(-48 * S, 95 * S);
  for (let k = 0; k <= 10; k++) {
    const t = k / 10;
    mo.lineTo((-48 - 22 * Math.sin(t * PI) + R(-7, 7)) * S, (95 + t * 300) * S);
  }
  for (let k = 10; k >= 0; k--) {
    const t = k / 10;
    mo.lineTo((44 + 26 * Math.sin(t * PI) + R(-7, 7)) * S, (95 + t * 300) * S);
  }
  mo.closePath();
  x.fillStyle = '#000';
  x.fill(mo);
  const mg = x.createLinearGradient(0, 95 * S, 0, 395 * S);
  mg.addColorStop(0, 'rgba(70,8,8,.55)');
  mg.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = mg;
  x.fill(mo);
  x.strokeStyle = 'rgba(60,50,40,.8)';
  x.lineWidth = 5 * S;
  x.stroke(mo);
  // a few long, crooked, yellowed teeth
  x.fillStyle = '#b9ad8a';
  for (const [tx, len, top] of [
    [-38, 60, 1],
    [-20, 85, 1],
    [3, 48, 1],
    [24, 72, 1],
    [38, 40, 1],
    [-30, 46, 0],
    [12, 66, 0],
    [34, 38, 0],
  ]) {
    const y0 = top ? 100 : 388,
      d = top ? 1 : -1;
    x.beginPath();
    x.moveTo((tx - 5) * S, y0 * S);
    x.lineTo((tx + 5) * S, y0 * S);
    x.lineTo((tx + R(-6, 6)) * S, (y0 + d * len) * S);
    x.closePath();
    x.fill();
  }
  // wet hair strands falling over the forehead and across the face
  x.strokeStyle = '#020202';
  for (let i = 0; i < 120; i++) {
    const sx = R(-150, 150),
      side = sx < 0 ? -1 : 1;
    x.lineWidth = R(1.5, 6) * S;
    x.beginPath();
    x.moveTo(sx * S, -340 * S);
    const ex = sx + side * R(0, 60) + (Math.abs(sx) < 60 ? R(-40, 40) : 0),
      ey = Math.abs(sx) > 95 ? R(150, 460) : R(-200, 40);
    x.bezierCurveTo((sx + R(-30, 30)) * S, -200 * S, (ex + R(-30, 30)) * S, (ey - 120) * S, ex * S, ey * S);
    x.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const sx = R(-80, 60);
    x.lineWidth = R(2, 4) * S;
    x.beginPath();
    x.moveTo(sx * S, -330 * S);
    x.bezierCurveTo((sx + 20) * S, -100 * S, (sx - 30) * S, 150 * S, (sx + R(-20, 20)) * S, R(250, 420) * S);
    x.stroke();
  }
  x.restore();
  if (big) {
    // tear the image into glitched horizontal strips, then grain and a red wash

    for (let i = 0; i < 9; i++) {
      const y0 = R(0, h - 40) | 0,
        hh = R(6, 34) | 0,
        off = R(-45, 45) | 0;
      const strip = x.getImageData(0, y0, w, hh);
      x.putImageData(strip, off, y0);
    }
    x.fillStyle = 'rgba(110,0,0,.22)';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      x.fillStyle = `rgba(${Math.random() < 0.5 ? 255 : 0},${Math.random() < 0.5 ? 255 : 0},${Math.random() < 0.5 ? 255 : 0},${Math.random() * 0.07})`;
      x.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    const vg = x.createRadialGradient(cx, cy, w * 0.25, cx, cy, w * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,.85)');
    x.fillStyle = vg;
    x.fillRect(0, 0, w, h);
  }
}
// the Hall Monitor: tall, thin, in a long grey dress, arms hanging past her knees
function spiritMesh() {
  const o = new T.Group(),
    q = new G(),
    f = tf(0, 0, 0, 0),
    sk = '#cfccc2',
    dr = '#3b3a37',
    dk = '#24231f',
    hr = '#060606';
  for (let i = 0; i < 7; i++) {
    const w = 0.62 - i * 0.045;
    q.box(f, 0, i * 0.2, 0, w, 0.21, w * 0.6, i % 2 ? dr : dk);
  }
  q.box(f, 0, 1.4, 0, 0.42, 0.42, 0.24, dr);
  q.box(f, 0, 1.82, 0, 0.12, 0.14, 0.1, sk);
  for (const s of [-1, 1]) {
    q.box(f, s * 0.27, 0.35, 0, 0.07, 1.38, 0.08, dr);
    q.box(f, s * 0.27, 0.12, 0.0, 0.06, 0.26, 0.06, sk);
    for (let k = -1; k <= 1; k++) q.box(f, s * 0.27 + k * 0.022, -0.1, 0.02, 0.014, 0.24, 0.014, sk);
  }
  q.box(f, 0, 1.94, 0, 0.24, 0.38, 0.24, sk);
  for (const e of [-0.055, 0.055]) {
    q.box(f, e, 2.12, 0.121, 0.075, 0.09, 0.01, '#000');
  }
  q.box(f, 0, 1.95, 0.121, 0.06, 0.16, 0.01, '#000');
  q.box(f, 0, 2.3, -0.02, 0.28, 0.08, 0.28, hr);
  q.box(f, 0, 1.8, -0.14, 0.3, 0.58, 0.06, hr);
  for (const s of [-1, 1]) q.box(f, s * 0.14, 1.55, 0, 0.05, 0.8, 0.24, hr);
  const m = q.mesh(
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: 0.93, fog: false }),
    0,
    0,
  );
  o.add(m);
  o.rotation.order = 'YXZ';
  const head = new T.Group();
  o.add(head);
  o.userData.body = m;
  return o;
}
function monitorBuild() {
  const { x: CX, z: CZ, r } = MON,
    y = tri(CX, CZ) + 0.2,
    q = new G(),
    f = tf(CX, y, CZ, r),
    cream = '#cdc4ab',
    grime = '#9e967f',
    quoin = '#b49a6c',
    roof = '#3a3a3c',
    ply = '#9c8a63',
    ply2 = '#7f6f50',
    dark = '#0b0b0c',
    brick = '#7d5442';
  MON.y = y;
  const W0 = -15.7,
    W1 = 5.6,
    D = 10.5,
    H = 8.6,
    cxm = (W0 + W1) / 2,
    PX = -5.05,
    PW = 7,
    PZ = D + 1.2;
  // walls and foundation
  q.box(f, cxm, -4, 0, W1 - W0 + 0.4, 4.05, 2 * D + 0.4, '#7a7466');
  q.box(f, cxm, 0, 0, W1 - W0, H, 2 * D, cream);
  q.box(f, cxm, H - 0.35, 0, W1 - W0 + 0.3, 0.35, 2 * D + 0.3, '#d8d0bb');
  q.box(f, cxm, 4.15, 0, W1 - W0 + 0.12, 0.2, 2 * D + 0.12, '#d8d0bb');
  q.box(f, PX, -4, D + 0.6, PW + 0.4, 4.05, 1.6, '#7a7466');
  q.box(f, PX, 0, D + 0.6, PW, H + 1, 1.2, cream);
  for (const [x, z] of [
    [W0, D],
    [W1, D],
    [W0, -D],
    [W1, -D],
    [PX - PW / 2, PZ],
    [PX + PW / 2, PZ],
  ])
    for (let k = 0; k < 11; k++)
      q.box(
        f,
        x + (x < cxm ? 0.08 : -0.08) * (k % 2),
        k * 0.8,
        z + (z > 0 ? -0.06 : 0.06),
        0.42 + (k % 2) * 0.16,
        0.74,
        0.2,
        quoin,
      );
  // grime streaks
  for (let i = 0; i < 26; i++) {
    const x = W0 + 0.6 + Math.random() * (W1 - W0 - 1.2);
    if (Math.abs(x - PX) < PW / 2 + 0.2) continue;
    q.box(f, x, 0.4 + Math.random() * 3, D + 0.015, 0.12 + Math.random() * 0.25, 1 + Math.random() * 3.5, 0.02, grime);
  }
  for (let i = 0; i < 10; i++) {
    const x = PX - PW / 2 + 0.5 + Math.random() * (PW - 1);
    q.box(f, x, 0.5 + Math.random() * 4, PZ + 0.015, 0.12 + Math.random() * 0.2, 1 + Math.random() * 4, 0.02, grime);
  }
  // roofs: two hipped wings and a taller gabled centre
  const hip = (x0, x1, h0, h1) => {
    const e = 0.5,
      xm = (x0 + x1) / 2,
      hw = (x1 - x0) / 2 + e,
      dz = D + e,
      ri = dz - hw;
    q.quad(f(x1 + e, h0, dz), f(x1 + e, h0, -dz), f(xm, h1, -ri), f(xm, h1, ri), roof);
    q.quad(f(x0 - e, h0, -dz), f(x0 - e, h0, dz), f(xm, h1, ri), f(xm, h1, -ri), roof);
    q.tri(f(x0 - e, h0, dz), f(x1 + e, h0, dz), f(xm, h1, ri), roof);
    q.tri(f(x1 + e, h0, -dz), f(x0 - e, h0, -dz), f(xm, h1, -ri), roof);
  };
  hip(W0, PX - PW / 2, H, H + 3.4);
  hip(PX + PW / 2, W1, H, H + 3.4);
  {
    const x0 = PX - PW / 2 - 0.4,
      x1 = PX + PW / 2 + 0.4,
      h0 = H + 0.6,
      h1 = H + 4.4,
      zf = PZ + 0.35,
      zb = -D - 0.4;
    q.quad(f(x0, h0, zf), f(PX, h1, zf), f(PX, h1, zb), f(x0, h0, zb), roof);
    q.quad(f(PX, h1, zf), f(x1, h0, zf), f(x1, h0, zb), f(PX, h1, zb), roof);
    q.tri(f(PX - PW / 2, H + 1, PZ), f(PX + PW / 2, H + 1, PZ), f(PX, H + 4.2, PZ), cream);
    q.box(f, PX, H + 0.95, PZ + 0.05, PW + 0.3, 0.25, 0.3, '#d8d0bb');
    q.box(f, PX, H + 1.7, PZ + 0.03, 1.6, 1, 0.06, '#b9ae92');
    q.box(f, PX, H + 1.8, PZ + 0.07, 1.3, 0.8, 0.04, dark);
  }
  // roof damage on the right wing: a caved-in hole with bare rafters
  {
    const hx = PX + PW / 2 + 2.2;
    q.quad(
      f(hx - 1.4, H + 1.6, -2),
      f(hx + 0.6, H + 1.6, -2),
      f(hx + 0.8, H + 2.4, -5.5),
      f(hx - 1.2, H + 2.4, -5.5),
      dark,
    );
    for (let k = 0; k < 4; k++) q.box(f, hx - 1.2 + k * 0.6, H + 1.55, -3.8, 0.1, 0.12, 3.8, '#4b3b2a');
  }
  // chimney and a dormer
  q.box(f, PX - 2, H + 2, -3, 1, 4.6, 1, brick);
  q.box(f, W0 + 3.5, H + 1.3, -D + 1.2, 1.6, 1.2, 1.4, cream);
  q.box(f, W0 + 3.5, H + 2.4, -D + 1.2, 1.9, 0.2, 1.7, roof);
  // windows: mostly boarded, some smashed, a few dirty panes left
  let wi = 0;
  const R = n => {
    wi = (wi * 9301 + 49297 + n) % 233280;
    return wi / 233280;
  };
  const win = (x, yy, z, ax, face) => {
    const st = face || R(7);
    const W = 1,
      Hh = 2.3,
      o = 0.05;
    const B = (lx, ly, w, h, c, d) =>
      ax
        ? q.box(f, x + (ax > 0 ? o + d : -o - d), yy + ly, z + lx, 0.04, h, w, c)
        : q.box(f, x + lx, yy + ly, z + (o + d) * (z < 0 ? -1 : 1), w, h, 0.04, c);
    B(0, -0.12, W + 0.3, 0.14, '#b3a98f', 0);
    B(0, 0, W + 0.16, Hh + 0.12, '#b3a98f', -0.02);
    if (st < 0.68 || face == 'ply') {
      B(0, 0.06, W, Hh, R(1) < 0.5 ? ply : ply2, 0);
      for (let k = 1; k < 4; k++) B(0, 0.06 + (k * Hh) / 4, W, 0.03, '#6a5b40', 0.01);
      if (R(3) < 0.3) B(0, Hh * 0.55, W * 0.9, 0.25, '#2b2b2b', 0.02);
    } else if (st < 0.9 || face == 'open') {
      B(0, 0.06, W, Hh, dark, 0);
      B(-0.32, Hh * 0.75, 0.25, 0.4, '#9fb3b8', 0.01);
      B(0.3, 0.2, 0.3, 0.35, '#9fb3b8', 0.01);
    } else {
      B(0, 0.06, W, Hh, '#4a5552', 0);
      B(0, Hh * 0.5, W, 0.05, '#b3a98f', 0.01);
      B(0, 0.06, 0.05, Hh, '#b3a98f', 0.01);
    }
  };
  for (const yy of [1.1, 5.2]) {
    for (const x of [-14.35, -12.85, -11.35, -9.85, -0.25, 1.25, 2.75, 4.25]) win(x, yy, D, 0);
    for (const z of [-7.5, -5, -2.5, 2.5, 5, 7.5]) win(W0, yy, z, -1);
    for (const x of [-14, -11, -8, -2, 1, 4]) win(x, yy, -D, 0, R(5) < 0.7 ? 'ply' : 'open');
  }
  win(PX + 0.65, 5.2, PZ, 0, 'ply');
  win(PX - 0.65, 5.2, PZ, 0, 'open');
  for (const z of [7.5, 3.5]) win(W1, 5.2, z, 1);
  // arched front door, boarded over with one plank pried loose
  q.box(f, PX, -0.1, PZ + 0.8, 3.6, 0.3, 1.6, '#9d978a');
  q.box(f, PX, -0.4, PZ + 1.9, 3.2, 0.3, 0.8, '#9d978a');
  q.box(f, PX, 0, PZ + 0.02, 2.6, 3.2, 0.06, '#b3a98f');
  q.box(f, PX, 0.05, PZ + 0.05, 2.2, 3, 0.04, dark);
  for (let k = 0; k < 6; k++) {
    const a = (k / 5) * PI;
    q.box(f, PX + Math.cos(a) * 1.25, 3 + Math.sin(a) * 0.95, PZ + 0.04, 0.38, 0.3, 0.08, '#b3a98f');
  }
  const pl = (x, yy, w, a, c) => {
    const p = f(x, yy, PZ + 0.12);
    const g = new G(),
      ff = tf(p[0], p[1], p[2], r);
    g.box(
      (X, Y, Z) => {
        const c2 = Math.cos(a),
          s2 = Math.sin(a);
        return ff(X * c2 - Y * s2, X * s2 + Y * c2, Z);
      },
      0,
      -0.12,
      0,
      w,
      0.24,
      0.05,
      c,
    );
    world.add(g.mesh(mat));
  };
  pl(PX, 0.9, 2.5, 0.45, ply);
  pl(PX, 2.1, 2.5, -0.42, ply2);
  pl(PX + 0.2, 2.8, 2.3, 0.04, ply);
  pl(PX - 0.85, 0.35, 1.3, -1.25, ply2);
  // 1960 one-storey brick addition on the east side, flat roof, all boarded
  const AX = 10.6,
    AW = 10.2,
    AZ = 0.25,
    AD = 10.5;
  q.box(f, AX, -4, AZ, AW + 0.3, 4.05, AD + 0.3, '#6d665a');
  q.box(f, AX, 0, AZ, AW, 4.4, AD, brick);
  q.box(f, AX, 4.4, AZ, AW + 0.4, 0.35, AD + 0.4, '#545456');
  for (const x of [7.2, 9.6, 12, 14.4])
    for (const zz of [AZ + AD / 2, AZ - AD / 2]) {
      const dz = zz > 0 ? 0.05 : -0.05;
      q.box(f, x, 1.2, zz + dz, 1.4, 1.6, 0.04, R(2) < 0.8 ? ply : dark);
    }
  // overgrowth: weeds, saplings against the walls, vines
  const green = ['#3f6b2f', '#4e7a35', '#5d8a3b', '#35592a'];
  for (let i = 0; i < 70; i++) {
    const x = W0 - 2 + Math.random() * (W1 - W0 + 16),
      z = D + 0.5 + Math.random() * 9;
    const gy = ground(...(p => [p[0], p[2]])(f(x, 0, z))) - y;
    q.box(
      f,
      x,
      gy - 0.05,
      z,
      0.3 + Math.random() * 0.6,
      0.3 + Math.random() * 0.9,
      0.3 + Math.random() * 0.6,
      green[i % 4],
    );
  }
  for (const [x, z, s] of [
    [W0 + 1, D + 1.2, 1.4],
    [PX - 3, PZ + 0.8, 1.1],
    [PX + 3.4, PZ + 0.7, 0.9],
    [W1 - 1, D + 1.3, 1.2],
    [W0 - 1, -4, 1.5],
    [AX + 5.6, 3, 1.1],
  ]) {
    q.box(f, x, 0, z, 0.16 * s, 2.2 * s, 0.16 * s, '#5b4632');
    q.box(f, x, 1.8 * s, z, 1.7 * s, 1.9 * s, 1.5 * s, green[(x | 0) & 3]);
    q.box(f, x + 0.4, 1.1 * s, z + 0.2, 1.1 * s, 1.2 * s, 1 * s, green[((x | 0) + 1) & 3]);
  }
  for (const x of [-15.2, -13.6, -9.2, 3.6, 5.1])
    q.box(f, x, 0, D + 0.04, 0.35 + Math.random() * 0.4, 3 + Math.random() * 4, 0.06, '#2f4f26');
  // cracked old lot, rusted chain-link fence with a gap, warning sign
  for (let i = 0; i < 18; i++) {
    const x = W0 + Math.random() * (W1 - W0 + 10),
      z = D + 2 + Math.random() * 7;
    q.box(f, x, -0.12, z, 0.08, 0.05, 1 + Math.random() * 3, '#4a4a46');
  }
  const FZ = D + 9.5,
    fence = [];
  for (let x = W0 - 3; x <= W1 + 12; x += 3) if (x < PX - 1.8 || x > PX + 1.8) fence.push(x);
  for (const x of fence) {
    const p = f(x, 0, FZ),
      gy = ground(p[0], p[2]) - y;
    q.box(f, x, gy - 0.1, FZ, 0.08, 2.1, 0.08, '#6c6c66');
    addOBB(p[0], p[2], r, 0.06, 0.06, y + gy - 1, y + gy + 2);
  }
  {
    const tex = monTex(128, 128, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      x.strokeStyle = 'rgba(120,120,112,.95)';
      x.lineWidth = 3;
      for (let i = -w; i < w * 2; i += 16) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i + h, h);
        x.stroke();
        x.beginPath();
        x.moveTo(i, h);
        x.lineTo(i + h, 0);
        x.stroke();
      }
    });
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    const fm = new T.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.3, side: T.DoubleSide });
    for (const seg of [
      [W0 - 3, PX - 1.8],
      [PX + 1.8, W1 + 12],
    ]) {
      const L = seg[1] - seg[0],
        mid = (seg[0] + seg[1]) / 2,
        p = f(mid, 0, FZ),
        gy = ground(p[0], p[2]);
      const t2 = tex.clone();
      t2.needsUpdate = true;
      t2.repeat.set(L / 1.2, 2);
      const m = new T.Mesh(new T.PlaneGeometry(L, 1.9), fm.clone());
      m.material.map = t2;
      m.position.set(p[0], gy + 0.95, p[2]);
      m.rotation.y = r;
      world.add(m);
      addOBB(p[0], p[2], r, L / 2, 0.08, gy - 1, gy + 2);
    }
  }
  {
    const p = f(PX + 4, 0, FZ + 0.08),
      gy = ground(p[0], p[2]);
    const tx = monTex(256, 160, (x, w, h) => {
      x.fillStyle = '#e8e2d2';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#b5201c';
      x.fillRect(8, 8, w - 16, 50);
      x.fillStyle = '#fff';
      x.font = '900 34px Arial';
      x.textAlign = 'center';
      x.fillText('NO', w / 2, 46);
      x.fillStyle = '#111';
      x.font = '900 30px Arial';
      x.fillText('TRESPASSING', w / 2, 100);
      x.font = '700 18px Arial';
      x.fillText('Violators will be prosecuted', w / 2, 134);
      x.fillStyle = 'rgba(110,70,30,.45)';
      for (let i = 0; i < 40; i++) x.fillRect(Math.random() * w, Math.random() * h, 6, 6 + Math.random() * 16);
    });
    world.add(monPlane(tx, 0.9, 0.56, [p[0], gy + 1.2, p[2]], r));
  }
  // graffiti
  for (const [t, c, x, yy, z, s] of [
    ['GET OUT', '#c8202c', -12.1, 1.6, D + 0.07, 1.9],
    ['SHE WATCHES', '#e8e8e8', 2, 3.5, D + 0.07, 2.1],
    ['1996', '#2c6fd1', W0 - 0.07, 1.8, 0, 1.3],
    ['DONT GO IN', '#d9a521', AX, 2.4, AZ + AD / 2 + 0.07, 2.2],
  ]) {
    const p = f(x, yy, z);
    const tx = monGraffiti(t, c);
    world.add(monPlane(tx, s * 1.6, s * 0.6, p, r + (x == W0 - 0.07 ? -PI / 2 : 0)));
  }
  // the swing set: one swing still moves on its own
  {
    const sx = -19,
      sz = 14,
      p = f(sx, 0, sz),
      gy = ground(p[0], p[2]),
      g2 = new G(),
      ff = tf(p[0], gy, p[2], r);
    for (const s of [-1, 1]) {
      g2.quad(ff(s * 2.2, 0, -0.9), ff(s * 2.2 + 0.08, 0, -0.9), ff(s * 2.15, 2.6, 0), ff(s * 2.07, 2.6, 0), '#6f4a2c');
      g2.quad(ff(s * 2.2, 0, 0.9), ff(s * 2.2 + 0.08, 0, 0.9), ff(s * 2.15, 2.6, 0), ff(s * 2.07, 2.6, 0), '#6f4a2c');
    }
    g2.box(ff, 0, 2.55, 0, 4.5, 0.1, 0.1, '#6f4a2c');
    world.add(g2.mesh(mat));
    const sw = new T.Group();
    sw.position.set(...ff(0.8, 2.55, 0));
    sw.rotation.y = r;
    const g3 = new G(),
      f3 = tf(0, 0, 0, 0);
    for (const s of [-1, 1]) g3.box(f3, s * 0.22, -1.9, 0, 0.02, 1.9, 0.02, '#555');
    g3.box(f3, 0, -1.98, 0, 0.55, 0.06, 0.22, '#2b2b2b');
    sw.add(g3.mesh(mat));
    world.add(sw);
    MON.swing = sw;
    addOBB(p[0], p[2], r, 2.3, 1, gy - 1, gy + 3);
  }
  // the face that shows in the broken upstairs window
  {
    const tx = monTex(256, 320, (x, w, h) => monFaceDraw(x, w, h, false));
    const p = f(PX - 0.65, 6.35, PZ + 0.075);
    const fm = monPlane(tx, 0.95, 1.2, p, r, true);
    fm.visible = false;
    world.add(fm);
    MON.face = fm;
  }
  const m = q.mesh(mat);
  world.add(m);
  addOBB(...(p => [p[0], p[2]])(f(cxm, 0, 0)), r, (W1 - W0) / 2, D, y - 4, y + H + 4);
  addOBB(...(p => [p[0], p[2]])(f(PX, 0, D + 0.6)), r, PW / 2, 0.7, y - 4, y + H + 4);
  addOBB(...(p => [p[0], p[2]])(f(AX, 0, AZ)), r, AW / 2, AD / 2, y - 4, y + 5);
  const dp = f(PX, 0, PZ + 0.5),
    op = f(PX, 0, PZ + 3);
  MON.door = { x: dp[0], z: dp[2] };
  ents.push({
    id: 'monitor',
    n: MON.n,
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
// outside: the swing, whispers, and the face in the window
const MO = { t: 0, next: 0, show: 0 };
function monOut(dt) {
  if (!MON.door) return;
  MO.t += dt;
  const d = Math.hypot(S.x - MON.door.x, S.z - MON.door.z);
  if (MON.swing && d < 80) MON.swing.rotation.x = Math.sin(MO.t * 1.3) * 0.32 + Math.sin(MO.t * 0.37) * 0.1;
  if (MO.show > 0) {
    MO.show -= dt;
    if (MO.show <= 0) MON.face.visible = false;
  }
  if (d < 11 && S.mode == 'walk') {
    if (MO.t > MO.next) {
      const night = S.t < 6 || S.t > 19;
      MO.next = MO.t + (night ? 9 : 16) + Math.random() * 14;
      MON.face.visible = true;
      MO.show = 0.7 + Math.random() * 0.5;
      monWhisper(0.05);
    }
  } else if (d > 30) MO.next = Math.min(MO.next, MO.t + 1.5);
}
function monNoise(sec) {
  const b = AC.createBuffer(1, AC.sampleRate * sec, AC.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = AC.createBufferSource();
  s.buffer = b;
  return s;
}
function monWhisper(v) {
  if (!AC) return;
  const n = monNoise(1.6),
    bp = AC.createBiquadFilter(),
    g = AC.createGain(),
    lfo = AC.createOscillator(),
    lg = AC.createGain();
  bp.type = 'bandpass';
  bp.frequency.value = 2400;
  bp.Q.value = 3;
  g.gain.value = 0;
  lfo.frequency.value = 7;
  lg.gain.value = v;
  lfo.connect(lg).connect(g.gain);
  const t = AC.currentTime;
  g.gain.setValueAtTime(0, t);
  n.connect(bp).connect(g).connect(AC.destination);
  n.start();
  lfo.start();
  n.stop(t + 1.6);
  lfo.stop(t + 1.6);
}
function monScream() {
  if (!AC) return;
  const t = AC.currentTime,
    out = AC.createGain();
  out.gain.setValueAtTime(0.5, t);
  out.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
  out.connect(AC.destination);
  const n = monNoise(1.4),
    bp = AC.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(3200, t);
  bp.frequency.exponentialRampToValueAtTime(700, t + 1.3);
  n.connect(bp).connect(out);
  n.start();
  n.stop(t + 1.4);
  for (const dt of [0, 13, -17, 29]) {
    const o = AC.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(1300 + dt * 9, t);
    o.frequency.exponentialRampToValueAtTime(240 + dt, t + 1.2);
    o.connect(out);
    o.start();
    o.stop(t + 1.3);
  }
  const lo = AC.createOscillator();
  lo.type = 'square';
  lo.frequency.setValueAtTime(55, t);
  lo.connect(out);
  lo.start();
  lo.stop(t + 0.5);
}
function monStep() {
  snd(48 + Math.random() * 10, 0.22, 'sine', 0.3);
  setTimeout(() => snd(70, 0.08, 'triangle', 0.06), 40);
}
// the jump-scare overlay
function monOverlay(ms) {
  let o = $('monjs');
  if (!o) {
    o = document.createElement('div');
    o.id = 'monjs';
    o.style.cssText =
      'position:fixed;inset:0;z-index:9999;display:none;background:#000;pointer-events:none;overflow:hidden';
    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 900;
    c.style.cssText =
      'position:absolute;left:50%;top:50%;width:min(140vw,140vh);height:min(140vw,140vh);transform:translate(-50%,-50%)';
    o.append(c);
    document.body.append(o);
    const st = document.createElement('style');
    st.textContent =
      '@keyframes monsh{0%{transform:translate(-50%,-50%) scale(1.1)}20%{transform:translate(-47%,-53%) scale(1.25)}40%{transform:translate(-53%,-48%) scale(1.18)}60%{transform:translate(-48%,-52%) scale(1.3)}80%{transform:translate(-52%,-49%) scale(1.22)}100%{transform:translate(-50%,-50%) scale(1.35)}}';
    document.head.append(st);
  }
  const c = o.firstChild;
  monFaceDraw(c.getContext('2d'), 900, 900, true);
  c.style.animation = 'monsh .12s linear infinite';
  o.style.display = 'block';
  setTimeout(() => {
    o.style.display = 'none';
  }, ms);
}
// inside
const MI = {};
function monitorEnter() {
  S.place = 'monitor';
  S.mode = 'in';
  room.clear();
  const w = 5.2,
    d = 34,
    H = 3.4,
    q = new G(),
    f = tf(0, 0, 0, 0),
    obs = [],
    seats = [],
    ob = (x, z, hw, hd) => obs.push([x, z, hw, hd]);
  for (let i = 0; i < w; i += 0.5)
    for (let j = 0; j < d; j += 0.5) {
      const x = -w / 2 + i,
        z = -d / 2 + j,
        c = (i * 2 + j * 2) % 2 ? '#5d594d' : '#6c685b';
      q.quad([x, 0, z + 0.5], [x + 0.5, 0, z + 0.5], [x + 0.5, 0, z], [x, 0, z], Math.random() < 0.06 ? '#3d3a33' : c);
    }
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j += 1.2) {
      const x = -w / 2 + i,
        z = -d / 2 + j,
        hole = Math.random() < 0.13;
      q.quad(
        [x, H, z],
        [x + 1, H, z],
        [x + 1, H, z + 1.2],
        [x, H, z + 1.2],
        hole ? '#050505' : Math.random() < 0.3 ? '#7a7462' : '#8b8571',
      );
    }
  for (const s of [-1, 1]) {
    q.box(f, s * (w / 2 + 0.1), 0, 0, 0.2, 1.4, d, '#4f5a4b');
    q.box(f, s * (w / 2 + 0.1), 1.4, 0, 0.2, H - 1.4, d, '#7f7a68');
    q.box(f, s * (w / 2 - 0.01), 1.38, 0, 0.03, 0.06, d, '#3a4236');
  }
  q.box(f, 0, 0, -d / 2 - 0.1, w, H, 0.2, '#7f7a68');
  q.box(f, 0, 0, d / 2 + 0.1, w, H, 0.2, '#7f7a68');
  for (let i = 0; i < 40; i++) {
    const s = Math.random() < 0.5 ? -1 : 1;
    q.box(
      f,
      s * (w / 2 - 0.02),
      0.5 + Math.random() * 2.6,
      -d / 2 + Math.random() * d,
      0.03,
      0.2 + Math.random() * 0.6,
      0.2 + Math.random() * 0.7,
      Math.random() < 0.5 ? '#5f6655' : '#a39e8a',
    );
  }
  // lockers, some hanging open
  for (const s of [-1, 1])
    for (let z = -d / 2 + 5; z < d / 2 - 3; z += 6)
      for (let k = 0; k < 6; k++) {
        const zz = z + k * 0.42;
        q.box(f, s * (w / 2 - 0.22), 0, zz, 0.42, 1.9, 0.4, k % 3 ? '#4f6378' : '#45576a');
        q.box(f, s * (w / 2 - 0.43), 1.5, zz, 0.01, 0.18, 0.25, '#2a3644');
        if (Math.random() < 0.2) q.box(f, s * (w / 2 - 0.65), 0, zz + 0.2, 0.02, 1.85, 0.38, '#4f6378');
      }
  for (const s of [-1, 1]) for (let z = -d / 2 + 5; z < d / 2 - 3; z += 6) ob(s * (w / 2 - 0.22), z + 1.05, 0.25, 1.3);
  // classroom doorways, pitch black inside
  for (const s of [-1, 1])
    for (const z of [-12.5, -6.5, -0.5, 5.5, 11.5]) {
      q.box(f, s * (w / 2 - 0.01), 0, z, 0.03, 2.4, 1.2, '#050505');
      q.box(f, s * (w / 2 - 0.02), 2.4, z, 0.04, 0.1, 1.4, '#6b5a3e');
      if (Math.random() < 0.5) q.box(f, s * (w / 2 - 0.5), 0, z - 0.6, 0.05, 2.35, 0.04, '#6b5a3e');
    }
  // children's drawings left on the wall, faded
  for (let i = 0; i < 10; i++) {
    const s = i % 2 ? 1 : -1,
      z = -10 + i * 2.1;
    q.box(f, s * (w / 2 - 0.03), 1.6, z, 0.01, 0.42, 0.55, '#d8d2bf');
    q.box(f, s * (w / 2 - 0.04), 1.7, z, 0.01, 0.18, 0.28, ['#b84a3a', '#3a6eb8', '#c9a227', '#3f8a4a'][i % 4]);
  }
  // debris: fallen tiles, overturned desks, papers, and one small chair facing the door
  for (let i = 0; i < 26; i++) {
    q.box(
      f,
      -w / 2 + 0.4 + Math.random() * (w - 0.8),
      0,
      -d / 2 + 2 + Math.random() * (d - 4),
      0.3 + Math.random() * 0.6,
      0.03,
      0.3 + Math.random() * 0.6,
      Math.random() < 0.5 ? '#8b8571' : '#e6e0cc',
    );
  }
  for (const [x, z, a] of [
    [-1.4, 8, 0.6],
    [1.5, -3, -0.3],
    [-1.2, -9, 1.2],
  ]) {
    const g = tf(x, 0, z, a);
    q.box(g, 0, 0, 0, 0.6, 0.06, 0.45, '#6b4a33');
    q.box(g, 0, 0.06, 0.2, 0.6, 0.5, 0.04, '#7a7a7a');
    ob(x, z, 0.4, 0.35);
  }
  {
    const g = tf(0, 0, 1.5, 0);
    q.box(g, 0, 0.3, 0, 0.32, 0.04, 0.32, '#a5733f');
    for (const a of [-1, 1]) for (const b of [-1, 1]) q.box(g, a * 0.13, 0, b * 0.13, 0.04, 0.3, 0.04, '#7a5a3a');
    q.box(g, 0, 0.34, -0.15, 0.32, 0.32, 0.04, '#a5733f');
    ob(0, 1.5, 0.2, 0.2);
  }
  // end of the hall: chalkboard and the old cashbox on the teacher's desk
  q.box(f, 0, 0.9, -d / 2 + 0.06, 3.6, 1.5, 0.05, '#20302a');
  q.box(f, 0, 0.85, -d / 2 + 0.1, 3.7, 0.06, 0.12, '#6b4a33');
  const ctex = monTex(512, 224, (x, w2, h2) => {
    x.clearRect(0, 0, w2, h2);
    x.strokeStyle = 'rgba(235,235,225,.85)';
    x.fillStyle = 'rgba(235,235,225,.85)';
    x.font = '64px "Comic Sans MS",cursive';
    x.textAlign = 'center';
    x.fillText('STAY', w2 / 2, 90);
    x.font = '34px "Comic Sans MS",cursive';
    x.fillText('stay stay stay stay', w2 / 2, 150);
    x.fillText('stay', w2 * 0.8, 200);
  });
  room.add(monPlane(ctex, 3.4, 1.4, [0, 1.65, -d / 2 + 0.12], 0));
  q.box(f, 0, 0, -d / 2 + 1.3, 1.6, 0.76, 0.8, '#5b3d26');
  q.box(f, 0, 0.76, -d / 2 + 1.3, 1.7, 0.05, 0.85, '#4a3020');
  q.box(f, 0.3, 0.81, -d / 2 + 1.25, 0.36, 0.16, 0.24, '#3a4a3a');
  q.box(f, 0.3, 0.97, -d / 2 + 1.25, 0.38, 0.02, 0.26, '#2c3a2c');
  ob(0, -d / 2 + 1.3, 0.9, 0.5);
  room.add(q.mesh(mat, 0, 0));
  room.add(new T.HemisphereLight(0x3a4250, 0x0a0a0a, 0.6));
  const fl = new T.PointLight(0xfff0cc, 16, 14, 1.6);
  room.add(fl);
  const dist = new T.PointLight(0x6a7ab0, 2, 9, 1.6);
  dist.position.set(0, 2.8, -d / 2 + 2);
  room.add(dist);
  const sp = spiritMesh();
  sp.visible = false;
  room.add(sp);
  let scares = 0;
  try {
    scares = +localStorage.getItem('cg_mon') || 0;
  } catch (e) {}
  Object.assign(MI, {
    t: 0,
    st: 0,
    fl,
    dist,
    sp,
    mode: scares == 0 ? 'hall' : Math.random() < 0.55 ? 'hall' : 'box',
    trig: -2 - Math.random() * 5,
    bo: 0,
    js: 0,
    got: 0,
    stepT: 0,
  });
  RM = { w, d, obs, seats, clerk: sp, cx: 99, cz: 99 };
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = d / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  toast(
    scares ? 'Monitor School. It knows you came back.' : 'Monitor School. Closed since 1996. Nobody comes in here.',
    3200,
  );
  monWhisper(0.03);
}
function monTick(dt) {
  const m = MI;
  if (!m.fl) return;
  m.t += dt;
  const fwx = -Math.sin(S.yaw),
    fwz = -Math.cos(S.yaw);
  m.fl.position.set(S.ix + fwx * 0.6, 1.5, S.iz + fwz * 0.6);
  let I = 16;
  const flick = n => (Math.random() < n ? 0 : 1);
  if (m.st == 0) {
    if (m.t > 2.5 || S.iz < 12) {
      m.st = 1;
      [0, 600, 1200, 1900].forEach(t => setTimeout(monStep, t));
    }
  } else if (m.st == 1) {
    if (m.mode == 'hall' && S.iz < 5) {
      m.st = 2;
      m.t2 = 0;
      m.sp.visible = true;
      m.sp.position.set(0, 0, -13.5);
      m.sp.scale.set(1, 1, 1);
      monWhisper(0.06);
    }
  } else if (m.st == 2) {
    m.t2 += dt;
    I *= flick(0.25);
    if (m.t2 > 1.8 || S.iz < 0) {
      m.sp.visible = false;
      m.st = 3;
      m.t3 = 0;
    }
  } else if (m.st == 3) {
    m.t3 += dt;
    I *= flick(0.06);
    if (S.iz < m.trig || m.t3 > 6) m.st = 5;
  } else if (m.st == 4) {
    m.t4 += dt;
    I *= flick(0.08);
    if (m.t4 > 2.2 || Math.cos(S.yaw) < -0.2) m.st = 5;
  }
  if (m.st == 5) {
    m.bo = 0.85;
    m.st = 6;
  }
  if (m.st == 6) {
    m.bo -= dt;
    I = 0;
    if (m.bo <= 0) {
      m.st = 7;
      m.js = 0.95;
      m.sp.visible = true;
      m.sp.position.set(S.ix + fwx * 0.75, -0.45, S.iz + fwz * 0.75);
      monScream();
      monOverlay(520);
      try {
        localStorage.setItem('cg_mon', String((+localStorage.getItem('cg_mon') || 0) + 1));
      } catch (e) {}
    }
  }
  if (m.st == 7) {
    m.js -= dt;
    I = 14 + Math.random() * 10;
    cam.position.x += (Math.random() - 0.5) * 0.12;
    cam.position.y += (Math.random() - 0.5) * 0.1;
    cam.rotation.z = (Math.random() - 0.5) * 0.1;
    if (m.js <= 0) {
      m.st = 8;
      cam.rotation.z = 0;
      leave();
      S.energy = Math.max(0, S.energy - 35);
      S.hp = Math.max(5, S.hp - 10);
      hud();
      toast('You ran. You don’t remember running.', 3600);
    }
  }
  m.fl.intensity = I;
}
function monAction() {
  const m = MI;
  if (m.st >= 6) return null;
  if (Math.hypot(S.ix, S.iz - (-RM.d / 2 + 1.3)) < 1.7 && !m.got)
    return [
      'Open the old cashbox',
      () => {
        m.got = 1;
        let last = 0;
        try {
          last = +localStorage.getItem('cg_monbox') || 0;
        } catch (e) {}
        if (Date.now() - last < 20 * 60e3) {
          toast('The cashbox is empty. Something already took it.', 2600);
        } else {
          const cash = 60 + ((Math.random() * 81) | 0);
          S.money += cash;
          save();
          hud();
          snd(880, 0.12);
          try {
            localStorage.setItem('cg_monbox', String(Date.now()));
          } catch (e) {}
          toast(`Old lunch money: ${money(cash)}. Behind you, a desk scrapes across the floor.`, 3600);
        }
        setTimeout(() => snd(90, 0.6, 'sawtooth', 0.05), 300);
        if (m.st < 5) {
          m.st = 4;
          m.t4 = 0;
        }
      },
    ];
  return null;
}
