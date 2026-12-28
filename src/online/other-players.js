// How other players look: weapons, punches, health bars, indoors

// ---- other players: fists or weapon in hand, a punch lunge, and a health bar while PvP is on
const PW_COL = {
  fists: null,
  pipe: '#9aa0a4',
  bat: '#b8844a',
  crowbar: '#5b6268',
  knife: '#e4e8ec',
  taser: '#f2c200',
  none: null,
};
function pvpBarTex(o, hp) {
  if (!o.hbC) {
    o.hbC = document.createElement('canvas');
    o.hbC.width = 128;
    o.hbC.height = 18;
    o.hbT = new T.CanvasTexture(o.hbC);
    o.hbT.colorSpace = T.SRGBColorSpace;
    o.hb = new T.Sprite(new T.SpriteMaterial({ map: o.hbT, depthTest: false, transparent: true, fog: false }));
    o.hb.scale.set(1.3, 0.18, 1);
    o.hb.renderOrder = 9;
    o.g.add(o.hb);
  }
  const x = o.hbC.getContext('2d'),
    w = Math.max(0, Math.min(100, hp)) / 100;
  x.clearRect(0, 0, 128, 18);
  x.fillStyle = '#000a';
  x.fillRect(0, 0, 128, 18);
  x.fillStyle = hp > 60 ? '#3fbf5f' : hp > 30 ? '#f2b632' : '#e2412f';
  x.fillRect(3, 3, 122 * w, 12);
  o.hbT.needsUpdate = true;
}
function pvpVisual(p, o, pr) {
  const g = pr.g || {},
    walk = g.m == 'w',
    w = typeof pr.w == 'string' ? pr.w : 'none',
    hp = typeof pr.hp == 'number' ? pr.hp : 100;
  // health bar
  const showBar = walk && !!pr.pv;
  if (showBar && o.hbV !== Math.round(hp)) (pvpBarTex(o, hp), (o.hbV = Math.round(hp)));
  if (o.hb) {
    o.hb.visible = showBar;
    o.hb.position.y = o.lb.position.y - 0.42;
  }
  // hands
  if (o.hw !== w) {
    o.hw = w;
    if (o.hands) o.g.remove(o.hands);
    o.hands = null;
    if (w != 'none' && WEAPONS[w]) {
      const q = new G(),
        f = tf(0, 0, 0, 0),
        sk = '#e7bd9b';
      q.box(f, -0.2, 1.12, 0.32, 0.13, 0.13, 0.13, sk);
      q.box(f, 0.2, 1.12, 0.32, 0.13, 0.13, 0.13, sk);
      const c = PW_COL[w];
      if (c) {
        if (w == 'knife') q.box(f, 0.2, 1.2, 0.48, 0.05, 0.05, 0.3, c);
        else if (w == 'taser') q.box(f, 0.2, 1.18, 0.44, 0.09, 0.12, 0.22, c);
        else q.box(f, 0.2, 1.12, 0.38, 0.07, 0.07, w == 'bat' ? 0.9 : 0.75, c);
      }
      o.hands = new T.Group();
      o.hands.add(q.mesh(mat));
      o.g.add(o.hands);
    }
  }
  if (o.hands) {
    o.hands.visible = walk;
    o.hands.rotation.y = o.h + PI;
    const h = pr.hit,
      n = h ? h.n : null;
    if (n !== o.swN) {
      if (o.swN !== undefined && n != null) o.swT = performance.now();
      o.swN = n;
    }
    const t = (performance.now() - (o.swT || 0)) / 1000,
      l = t < 0.25 ? Math.sin((t / 0.25) * PI) * 0.35 : 0;
    o.hands.position.set(-Math.sin(o.h) * l, 0, -Math.cos(o.h) * l);
  }
}
// a pedestrian you hit goes down, same as when a car clips them
function pedPunch(W, PX, PZ) {
  const fx = -Math.sin(S.yaw),
    fz = -Math.cos(S.yaw);
  let best = null,
    bd = W.range + 0.3;
  for (const a of peds) {
    if (a.kd || a.x == null) continue;
    const dx = a.x - PX,
      dz = a.z - PZ,
      d = Math.hypot(dx, dz);
    if (d < bd && (dx * fx + dz * fz) / (d || 1) > W.cone) {
      bd = d;
      best = a;
    }
  }
  if (!best) return false;
  const a = best,
    sp = W.taser ? 2 : W.dmg / 4,
    side = Math.random() < 0.5 ? -1 : 1;
  a.kd = {
    t: 0,
    vx: fx * sp + fz * side * 0.6,
    vz: fz * sp - fx * side * 0.6,
    vy: 2 + sp * 0.15,
    spin: -(3 + sp * 0.3),
    roll: (rnd() - 0.5) * 4,
    b: 0,
    down: 0,
  };
  a.kx = a.x;
  a.kz = a.z;
  a.ky = a.m.position.y;
  a.m.rotation.y = Math.atan2(-fx, -fz);
  snd(W.sound || 120, 0.16, 'square', 0.14);
  snd(60, 0.18, 'sine', 0.22);
  if (!S.wanted && Math.random() < 0.5) setTimeout(() => setWanted(1, 'Someone called it in.'), 1500);
  return true;
}
// ---- other players inside the same building show up in the room
function roomPeer(p, o, g, nm, dt) {
  const show =
    g.m == 'i' && S.mode == 'in' && !!g.pl && g.pl === plKey() && typeof g.ix == 'number' && typeof g.iz == 'number';
  if (!show) {
    if (o.rg) o.rg.visible = false;
    return;
  }
  if (!o.rg || o.rgNm !== nm + ((p.presence.who && p.presence.who.f) || '') + (p.presence.who?.r | 0)) {
    if (o.rg && o.rg.parent) o.rg.parent.remove(o.rg);
    const who = p.presence.who,
      col = typeof who?.c == 'string' && /^#[0-9a-f]{6}$/i.test(who.c) ? who.c : '#2b6cb0';
    o.rg = new T.Group();
    o.rg.add(fitBody(fitParse(who && who.f, col)));
    const lb = nameTag(nm, who?.r);
    lb.position.y = 2.1;
    lb.scale.multiplyScalar(0.6);
    o.rg.add(lb);
    o.rgNm = nm + ((p.presence.who && p.presence.who.f) || '') + (p.presence.who?.r | 0);
    o.rx = g.ix;
    o.rz = g.iz;
  }
  if (o.rg.parent !== room) room.add(o.rg);
  o.rg.visible = true;
  const k = Math.min(1, dt * 10);
  o.rx = lerp(o.rx, g.ix, k);
  o.rz = lerp(o.rz, g.iz, k);
  o.rg.position.set(o.rx, 0, o.rz);
  o.rg.children[0].rotation.y = g.h + PI;
}
