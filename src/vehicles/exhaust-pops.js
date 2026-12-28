// Gorche 611 exhaust pops

// ---- Gorche 611 exhaust pops: 2-3 flame bursts on a full pull from a stop, others see and hear them too
const GP = { n: 0, buf: null };
function flameRig(m) {
  if (m.flames) return m.flames;
  const g = new T.Group(),
    mk = (r, len, c, op) => {
      const ge = new T.ConeGeometry(r, len, 10, 1, true);
      ge.rotateX(-Math.PI / 2);
      ge.translate(0, 0, -len / 2);
      return new T.Mesh(
        ge,
        new T.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: op,
          blending: T.AdditiveBlending,
          depthWrite: false,
          side: T.DoubleSide,
          fog: false,
        }),
      );
    };
  for (const [x, y, z] of m.flamePos || [-0.42, -0.28, 0.28, 0.42].map(x => [x, 0.36, -2.34])) {
    const a = mk(0.11, 1.05, 0xff5a14, 0.85),
      b = mk(0.06, 0.6, 0xffe48a, 1),
      c = mk(0.16, 0.5, 0xff8a2a, 0.35);
    c.position.set(x, y, z);
    g.add(c);
    a.position.set(x, y, z);
    b.position.set(x, y, z);
    g.add(a, b);
  }
  g.visible = false;
  m.add(g);
  m.flames = g;
  g.userData = { t: 0 };
  return g;
}

function popSound(vol) {
  if (!AC) return;
  const A = AC,
    t = A.currentTime;
  if (!GP.buf) {
    const len = (A.sampleRate * 0.25) | 0,
      b = A.createBuffer(1, len, A.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    GP.buf = b;
  }
  for (const [dt, v] of [
    [0, 1],
    [0.075 + Math.random() * 0.04, 0.7],
    [0.16 + Math.random() * 0.05, Math.random() < 0.5 ? 0.45 : 0],
  ]) {
    if (!v) continue;
    const s = A.createBufferSource();
    s.buffer = GP.buf;
    const bp = A.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 700 + Math.random() * 500;
    bp.Q.value = 0.8;
    const g = A.createGain();
    g.gain.value = 0.0405 * vol * v;
    s.connect(bp).connect(g).connect(A.destination);
    s.start(t + dt);
    const o = A.createOscillator(),
      og = A.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(95, t + dt);
    o.frequency.exponentialRampToValueAtTime(40, t + dt + 0.09);
    og.gain.setValueAtTime(0.054 * vol * v, t + dt);
    og.gain.exponentialRampToValueAtTime(0.001, t + dt + 0.11);
    o.connect(og).connect(A.destination);
    o.start(t + dt);
    o.stop(t + dt + 0.12);
  }
}
function popFire(m, vol) {
  const g = flameRig(m);
  g.userData.t = 0.26;
  g.visible = true;
  popSound(vol);
}
function flameTick(m, dt) {
  const g = m && m.flames;
  if (!g || !g.visible) return;
  const u = g.userData;
  u.t -= dt;
  if (u.t <= 0) {
    g.visible = false;
    return;
  }
  const e = u.t > 0.2 ? (0.26 - u.t) / 0.06 : u.t / 0.2;
  for (const c of g.children) {
    const k = (0.55 + Math.random() * 0.7) * e;
    c.scale.set(0.8 + Math.random() * 0.4, 0.8 + Math.random() * 0.4, Math.max(0.05, k));
  }
}
function gorchePops(o, th, dt) {
  const mph = o.v * 2.237,
    p = o.pp || (o.pp = { plan: [], peak: 0, fresh: 0, lift: 0 });
  p.peak = Math.max(p.peak, mph);
  if ((mph < 12 && !p.fresh) || (th > 0 && (p.peak - mph > 15 || p.lift >= 0.85))) {
    const bands = [
      [22, 38],
      [50, 68],
      [78, 95],
    ].filter(b => b[1] > mph + 6);
    let plan = bands.map(b => Math.max(mph + 5, b[0]) + Math.random() * (b[1] - Math.max(mph + 5, b[0])));
    if (plan.length == 3 && Math.random() < 0.4) plan.splice((Math.random() * 3) | 0, 1);
    p.plan = plan;
    p.peak = mph;
    p.fresh = mph < 12 ? 1 : 0;
    p.lift = 0;
  }
  if (mph >= 12) p.fresh = 0;
  if (th > 0) p.lift = 0;
  else p.lift += dt;
  if (th > 0 && p.plan.length && mph >= p.plan[0]) {
    p.plan.shift();
    popFire(o.m, 1);
    GP.n = (GP.n + 1) % 1e6;
    MP.lastSent = '';
  }
  flameTick(o.m, dt);
}
function peerPopTick(o, pr, dt) {
  if (!o.car) return;
  if (pr.gp != null && pr.gp !== o.gpN) {
    const first = o.gpN === undefined;
    o.gpN = pr.gp;
    if (
      !first &&
      pr.g &&
      (pr.g.k == 'kestrel' || pr.g.k == 'bnw' || pr.g.k == 'hellbird' || pr.g.k == 'pamborini' || pr.g.k == 'rugatti')
    ) {
      const d = Math.hypot(o.x - S.x, o.z - S.z);
      if (d < 120) popFire(o.car, Math.max(0.08, 1 - d / 120));
    }
  }
  flameTick(o.car, dt);
}
