// Upstairs in the big house, the bong and booze

// ---- The big house upstairs: a hallway, the master bedroom with a bed you can sleep in, a bathroom and an office
P.home2 = { n: 'The big house, upstairs', k: 'home2', hi: '' };
function home2Enter() {
  S.place = 'home2';
  S.mode = 'in';
  room.clear();
  const w = 16,
    d = 12,
    H = 3.1,
    q = new G(),
    f = tf(0, 0, 0, 0),
    obs = [],
    ob = (x, z, hw, hd) => obs.push([x, z, hw, hd]),
    B = (x, y, z, ww, h, dd, c) => q.box(f, x, y, z, ww, h, dd, c),
    wall = '#ece3d2';
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const x = -w / 2 + i,
        z = -d / 2 + j,
        bath = x >= 2 && z < -1,
        stair = x >= 6.9 && x < 8 && z >= 1 && z < 5;
      if (stair) continue;
      q.quad(
        [x, 0, z + 1],
        [x + 1, 0, z + 1],
        [x + 1, 0, z],
        [x, 0, z],
        bath ? ((i + j) % 2 ? '#e9e7e1' : '#d7d4cc') : x < -1 ? '#b8a58c' : j % 2 ? '#9b6a3c' : '#a5733f',
      );
      q.quad([x, H, z], [x + 1, H, z], [x + 1, H, z + 1], [x, H, z + 1], '#f7f5f0');
    }
  B(7.4, -3.3, 3, 1.1, 0.02, 3.8, '#7a5a3a');
  for (let k = 0; k < 8; k++) B(7.4, -1.2 + k * 0.15 - 0.15, 4.4 - k * 0.35, 1, 0.15, 0.35, '#7a5a3a');
  B(0, 0, -d / 2 - 0.1, w, H, 0.2, wall);
  B(0, 0, d / 2 + 0.1, w, H, 0.2, wall);
  B(-w / 2 - 0.1, 0, 0, 0.2, H, d, wall);
  B(w / 2 + 0.1, 0, 0, 0.2, H, d, wall);
  // inner walls: bedroom on the left (x<-1), bathroom back right, office front right
  const iw = (x, z, ww, dd) => {
    B(x, 0, z, ww, H, dd, wall);
    ob(x, z, ww / 2, dd / 2);
  };
  iw(-1, -3.6, 0.15, 4.8);
  iw(-1, 3.6, 0.15, 4.8);
  B(-1, 2.3, 0, 0.15, H - 2.3, 2.4, wall); // bedroom wall with a doorway at z -1.2..1.2
  iw(4.6, -1, 5.2, 0.15);
  B(1.5, 2.3, -1, 1, 0.8, 0.15, wall);
  iw(2, -3.6, 0.15, 4.8);
  B(2, 2.3, -1, 0.15, 0.8, 0.15, wall); // bathroom walls, doorway at x 1..2 (z=-1)
  iw(2, 4.1, 0.15, 3.8);
  iw(4.4, 1.2, 4.6, 0.15);
  B(2, 2.3, 1.2, 0.15, H - 2.3, 0.15, wall); // office walls with a doorway near the hallway
  // stair railing around the opening
  B(6.85, 0, 3, 0.06, 1, 3.8, '#f4f0e7');
  B(7.4, 0, 1, 1.1, 1, 0.06, '#f4f0e7');
  for (let z = 1.3; z < 4.9; z += 0.45) B(6.85, 0, z, 0.04, 1, 0.04, '#d8d0c0');
  ob(6.85, 3, 0.15, 1.95);
  ob(7.4, 1, 0.6, 0.15);
  // master bedroom: king bed, nightstands with lamps, dresser, rug, armchair, windows
  const bx = -4.6,
    bz = -3.6;
  B(bx, 0, bz, 2.4, 0.5, 2.6, '#5a4030');
  B(bx, 0.5, bz + 0.1, 2.3, 0.22, 2.4, '#f2efe8');
  B(bx, 0.72, bz + 0.5, 2.32, 0.06, 1.6, '#3b5b7a');
  B(bx - 0.55, 0.72, bz - 0.9, 0.8, 0.16, 0.45, '#ffffff');
  B(bx + 0.55, 0.72, bz - 0.9, 0.8, 0.16, 0.45, '#ffffff');
  B(bx, 0, bz - 1.35, 2.6, 1.4, 0.12, '#4a3426');
  ob(bx, bz, 1.3, 1.4);
  for (const s of [-1, 1]) {
    B(bx + s * 1.65, 0, bz - 1, 0.6, 0.6, 0.5, '#4a3426');
    B(bx + s * 1.65, 0.6, bz - 1, 0.2, 0.06, 0.2, '#c9b48f');
    B(bx + s * 1.65, 0.66, bz - 1, 0.04, 0.32, 0.04, '#888');
    B(bx + s * 1.65, 0.98, bz - 1, 0.36, 0.28, 0.36, '#f3e7c8');
    ob(bx + s * 1.65, bz - 1, 0.35, 0.3);
  }
  B(bx, 0.006, bz + 1.9, 3.4, 0.01, 2.2, '#7a4a3a');
  B(-6.9, 0, 2.6, 0.9, 1.1, 2, '#6b4a33');
  B(-6.9, 1.1, 2.6, 0.92, 0.04, 2.02, '#3a2a20');
  B(-6.85, 1.14, 2.2, 0.3, 0.36, 0.05, '#d9d4c8');
  ob(-6.9, 2.6, 0.5, 1.05);
  B(-3.2, 0, 4.4, 0.9, 0.45, 0.9, '#2f4a5c');
  B(-3.2, 0.45, 4.8, 0.9, 0.6, 0.15, '#2f4a5c');
  ob(-3.2, 4.5, 0.5, 0.5);
  B(-7.98, 0.9, -3.6, 0.05, 1.4, 1.6, '#cfe6f3');
  B(-4.6, 0.9, d / 2 - 0.02, 1.6, 1.4, 0.05, '#cfe6f3');
  B(-1.08, 1.3, 3.6, 0.04, 0.7, 1, '#2a5a3a');
  B(-1.1, 1.35, 3.6, 0.03, 0.6, 0.85, '#d9b45a');
  // bathroom: tub, toilet, vanity with a mirror
  B(5.9, 0, -4.9, 2.2, 0.6, 1, '#f5f5f2');
  B(5.9, 0.45, -4.9, 1.9, 0.1, 0.75, '#bfe0ee');
  ob(5.9, -4.9, 1.15, 0.55);
  B(3, 0, -5.4, 0.45, 0.42, 0.6, '#f5f5f2');
  B(3, 0.42, -5.65, 0.45, 0.45, 0.15, '#f5f5f2');
  ob(3, -5.4, 0.3, 0.4);
  B(4.6, 0, -1.45, 1.4, 0.85, 0.55, '#3a2a20');
  B(4.6, 0.85, -1.45, 1.45, 0.05, 0.6, '#efece6');
  B(4.6, 1.25, -1.15, 1.1, 0.8, 0.03, '#d7e6ee');
  ob(4.6, -1.45, 0.75, 0.35);
  B(7.98, 1.2, -3, 0.05, 0.9, 0.9, '#cfe6f3');
  // office: desk, computer, chair, bookshelf
  B(5.5, 0, 5.3, 2, 0.75, 0.8, '#5a4030');
  B(5.5, 0.75, 5.3, 2.05, 0.05, 0.85, '#3a2a20');
  B(5.5, 0.8, 5.55, 0.7, 0.45, 0.05, '#111');
  B(5.5, 0.84, 5.53, 0.62, 0.37, 0.02, '#2a4a6a');
  B(5.5, 0, 4.5, 0.5, 0.5, 0.5, '#222');
  ob(5.5, 5.3, 1.05, 0.45);
  B(7.6, 0, 2.6, 0.5, 2.2, 1.6, '#5a4030');
  for (let y = 0.3; y < 2.1; y += 0.45)
    for (let k = 0; k < 6; k++)
      B(
        7.45,
        y,
        1.95 + k * 0.24,
        0.25,
        0.32,
        0.18,
        ['#a82424', '#2f4f86', '#2f5b38', '#c9a24a', '#555'][(k + Math.round(y * 3)) % 5],
      );
  ob(7.6, 2.6, 0.3, 0.85);
  wardMesh(q, -7.67, -0.2, Math.PI / 2);
  ob(-7.67, -0.2, 0.35, 0.8);
  safeMesh(q, -7.65, 1.1, Math.PI / 2);
  ob(-7.65, 1.1, 0.3, 0.28);
  room.add(q.mesh(mat, 0, 0));
  room.add(new T.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.5));
  for (const [x, z, c, i] of [
    [-4.6, -1, 0xffe2b8, 11],
    [5, -3.6, 0xfff6e6, 8],
    [5, 4, 0xfff0d6, 8],
    [3, 1, 0xfff0d6, 7],
  ]) {
    const p = new T.PointLight(c, i, 10, 1.5);
    p.position.set(x, 2.7, z);
    room.add(p);
  }
  RM = { w, d, obs, seats: [], clerk: new T.Object3D(), cx: 99, cz: 99, bed: [bx, bz + 1.6], ward: [-6.6, -0.2] };
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 6.2;
  S.iz = 1.6;
  S.yaw = Math.PI / 2;
  S.pitch = 0;
}
function home2Action() {
  const x = S.ix,
    z = S.iz;
  if (Math.hypot(x + 6.8, z - 1.1) < 0.9) return ['Open your floor safe', vaultUI];
  if (Math.hypot(x + 6.6, z + 0.2) < 1.2) return ['Open the wardrobe', () => fitUI('mine', true)];
  if (Math.hypot(x - 6.3, z - 1.6) < 1.1)
    return [
      'Go downstairs',
      () => {
        homeEnter();
        S.ix = 7.4;
        S.iz = 5.3;
        S.yaw = Math.PI;
        S.pitch = 0;
      },
    ];
  if (x < -1.1 && Math.hypot(x + 4.6, z + 2.2) < 2.3) return ['Sleep', sleepUI];
  if (x > 2.1 && z < -1.1 && Math.hypot(x - 4.6, z + 1.9) < 1)
    return [
      'Look in the mirror',
      () => toast(['Looking good.', 'You could use a haircut.', 'Is that a gray hair?'][(Math.random() * 3) | 0], 2000),
    ];
  if (x > 2.1 && z > 1.3 && Math.hypot(x - 5.5, z - 4.6) < 1.2)
    return [
      'Use the computer',
      () =>
        toast(
          [
            'The Coal Grove community page is arguing about the roundabouts again.',
            'You check the weather: ' + (WX.name || 'clear') + '.',
            'Somebody is selling a riding mower for $300. Tempting.',
          ][(Math.random() * 3) | 0],
          3000,
        ),
    ];
  return null;
}
// ---- the bong on the coffee table: a 90-second high (warmer colors, wider view, a slow sway)
const HIGH = { t: 0, T: 90, on: 0 };
let highVig = null;
function bongHit(dur, msg) {
  HIGH.T = typeof dur == 'number' ? dur : 90;
  HIGH.t = HIGH.T;
  HIGH.on = 1;
  HIGH.lt = performance.now();
  snd(160, 0.5, 'sine', 0.05);
  setTimeout(() => {
    snd(320, 0.12, 'square', 0.04);
    setTimeout(() => snd(300, 0.12, 'square', 0.04), 180);
  }, 900);
  toast(
    typeof msg == 'string'
      ? msg
      : HIGH.hits
        ? 'Another one. Okay.'
        : 'You take a long hit off the bong. Everything gets a little softer.',
    2800,
  );
  HIGH.hits = (HIGH.hits | 0) + 1;
  if (!highVig) {
    highVig = document.createElement('div');
    highVig.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,rgba(60,20,90,.55) 100%);mix-blend-mode:multiply';
    document.body.append(highVig);
  }
}
function highCam(c) {
  if (!HIGH.on) return;
  const nw = performance.now(),
    dt = Math.min(0.25, (nw - (HIGH.lt || nw)) / 1000);
  HIGH.lt = nw;
  HIGH.t -= dt * (window.__highDt || 1);
  const base = c.aspect < 0.8 ? 82 : 68;
  if (HIGH.t <= 0) {
    HIGH.on = 0;
    HIGH.hits = 0;
    c.fov = base;
    c.updateProjectionMatrix();
    R.domElement.style.filter = '';
    if (highVig) highVig.style.opacity = 0;
    return;
  }
  const el = HIGH.T - HIGH.t,
    k = Math.min(1, el / 4) * Math.min(1, HIGH.t / 12),
    s = performance.now() / 1000;
  c.fov = base + 16 * k + Math.sin(s * 0.7) * 2 * k;
  c.updateProjectionMatrix();
  c.rotateZ(Math.sin(s * 0.55) * 0.035 * k);
  c.rotateX(Math.sin(s * 0.83) * 0.012 * k);
  R.domElement.style.filter = `saturate(${1 + 0.9 * k}) hue-rotate(${Math.sin(s * 0.35) * 22 * k}deg) contrast(${1 + 0.08 * k}) brightness(${1 + 0.05 * k}) blur(${(0.6 + Math.sin(s * 1.3) * 0.4) * k}px)`;
  if (highVig) highVig.style.opacity = (0.75 + Math.sin(s * 1.1) * 0.2) * k;
}
// ---- booze: each drink adds to how drunk you are; the camera sways, the view blurs, and your feet (or steering) wander
const DRUNK = { t: 0 };
let drunkVig = null;
function drunkK() {
  return clamp((DRUNK.t || 0) / 120, 0, 1);
}
function drinkUp(kind) {
  const D = {
    beer: [50, 'You crack open a cold beer.'],
    wine: [55, 'A glass of red from the good bottle.'],
    whiskey: [100, 'A double of the good whiskey. That burns all the way down.'],
  }[kind] || [50, 'You have a drink.'];
  DRUNK.t = Math.min(120, (DRUNK.t || 0) + D[0]);
  DRUNK.lt = performance.now();
  snd(520, 0.08, 'sine', 0.05);
  setTimeout(() => snd(300, 0.15, 'sine', 0.05), 220);
  const k = drunkK();
  toast(
    D[1] +
      ' ' +
      (k < 0.4
        ? 'Nice and warm.'
        : k < 0.75
          ? 'The room’s starting to tilt.'
          : k < 1
            ? 'You’re pretty drunk.'
            : 'You’re hammered. Maybe don’t drive.'),
    3200,
  );
  if (!drunkVig) {
    drunkVig = document.createElement('div');
    drunkVig.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 40%,rgba(40,20,0,.6) 100%);mix-blend-mode:multiply';
    document.body.append(drunkVig);
  }
}
function drunkX() {
  if (!(DRUNK.t > 0)) return 0;
  const k = drunkK(),
    s = performance.now() / 1000;
  return k * (Math.sin(s * 0.9) * 0.42 + Math.sin(s * 2.3 + 1) * 0.18);
}
function drunkCam(c) {
  if (!(DRUNK.t > 0)) {
    if (DRUNK.on) {
      DRUNK.on = 0;
      if (!HIGH.on) R.domElement.style.filter = '';
      if (drunkVig) drunkVig.style.opacity = 0;
    }
    return;
  }
  const nw = performance.now(),
    dt = Math.min(0.25, (nw - (DRUNK.lt || nw)) / 1000);
  DRUNK.lt = nw;
  DRUNK.t = Math.max(0, DRUNK.t - dt);
  DRUNK.on = 1;
  const k = drunkK(),
    s = nw / 1000;
  c.rotateY(Math.sin(s * 0.5) * 0.05 * k);
  c.rotateZ(Math.sin(s * 0.8) * 0.07 * k + Math.sin(s * 2.1) * 0.015 * k);
  c.rotateX(Math.sin(s * 0.63) * 0.02 * k);
  const base = HIGH.on ? R.domElement.style.filter : '';
  R.domElement.style.filter = `${base} blur(${(0.4 + Math.sin(s * 1.7) * 0.35 + 0.9) * k}px) saturate(${1 - 0.15 * k}) brightness(${1 + 0.04 * Math.sin(s * 1.2) * k})`;
  if (drunkVig) drunkVig.style.opacity = (0.6 + Math.sin(s * 0.9) * 0.25) * k;
}
