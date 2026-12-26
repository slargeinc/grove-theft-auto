// The taser, and the houses you can buy

// ---- Property, new weapons, and Jeremy's first job: the Village Hall ----
Object.assign(WEAPONS, {
  pipe: {
    n: 'Lead pipe',
    dmg: 24,
    counter: 14,
    range: 2.6,
    cd: 0.5,
    cone: 0.45,
    sound: 140,
    kb: 0.6,
    price: 75,
    blurb: 'Cheap and heavy, with decent reach.',
  },
  knife: {
    n: 'Knife',
    dmg: 27,
    counter: 18,
    range: 2.1,
    cd: 0.38,
    cone: 0.5,
    sound: 200,
    kb: 0.25,
    price: 215,
    blurb: 'Fastest and deadliest, but you have to get close.',
  },
  taser: {
    n: 'Taser',
    dmg: 15,
    counter: 0,
    range: 4.2,
    cd: 3.5,
    cone: 0.35,
    sound: 900,
    kb: 0,
    price: 300,
    taser: 1,
    keep: 1,
    blurb:
      'Drops a security guard instantly and quietly. Stuns anyone else for a moment. Yours for good: you keep it even if you get arrested or knocked out.',
  },
});
(() => {
  try {
    const g = JSON.parse(localStorage.gtaGear || '{}');
    S.owned = Array.isArray(g.owned) ? g.owned.filter(w => WEAPONS[w] && w != 'fists') : [];
    S.weapon = wFix(g.weapon);
  } catch (e) {}
})();
{
  const st = document.createElement('style');
  st.textContent = `#fists[data-w=pipe] .wp{display:block;width:18px;height:220px;border-radius:6px;background:linear-gradient(90deg,#4a4d50,#9aa0a4 45%,#55595c);box-shadow:0 0 0 3px #222}
#fists[data-w=knife] .wp{display:block;width:16px;height:95px;bottom:150px;border-radius:2px 14px 0 0;background:linear-gradient(90deg,#cfd6dc,#f4f7fa 60%,#9aa3aa);box-shadow:0 0 0 3px #2a2f33}
#fists[data-w=knife] .wp::after{content:"";position:absolute;left:-4px;top:95px;width:24px;height:90px;border-radius:5px;background:#2b2018;box-shadow:0 0 0 3px #120c08}
#fists[data-w=taser] .wp{display:block;width:46px;height:110px;bottom:120px;border-radius:10px;background:linear-gradient(90deg,#1d1d1d,#3c3c3c 50%,#1d1d1d);box-shadow:inset 0 14px 0 #f2c400,0 0 0 3px #000}
#fists[data-w=taser] .wp::after{content:"";position:absolute;left:12px;top:-14px;width:22px;height:14px;background:#2a2a2a;box-shadow:0 0 0 3px #000}`;
  document.head.append(st);
}
function taserHit(f) {
  snd(1900, 0.22, 'square', 0.08);
  snd(2600, 0.15, 'sawtooth', 0.05);
  if (f.hg) {
    f.hp = 0;
    foeKO(f, false);
    toast('Guard down. Nobody heard a thing.', 2200);
    return;
  }
  f.hp -= 15;
  if (f.bg || f.dgi != null) bfFoeHit(f, 15);
  if (f.bki != null)
    try {
      dsFoeHit(f, 15, 1);
    } catch (e) {}
  if (f.imp)
    try {
      impFoeHit(f, 15);
    } catch (e) {}
  if (f.sg != null)
    try {
      msFoeHit(f, 15, 1);
    } catch (e) {}
  if (f.hp <= 0) {
    foeKO(f, false);
    return;
  }
  f.st = 'stun';
  f.t = 2.5;
  f.m.bang.visible = false;
  f.m.arm.rotation.x = 0;
  foeBar(f);
  toast('Zapped!', 700);
}
// --- houses you can buy; owning any one unlocks Jeremy's jobs
const HOMES = {
  small: { n: 'Small house on Lane Street', price: 3250, x: 250.6, z: -114.0, w: 8, d: 7 },
  mid: { n: 'House on Riverside Drive', price: 4000, x: -427.9, z: 803.7, w: 11, d: 9 },
  big: { n: 'The big house on High Street', price: 12000 },
  hill: { n: 'Log house on Town Hwy 262', price: 8000 },
  mansion: { n: 'The mansion on Valley View Drive', price: 50000 },
};
let OWN = null;
try {
  OWN = localStorage.gtaHome || null;
} catch (e) {}
if (!HOMES[OWN]) OWN = null;
const SIGNS = {};
function homeSave() {
  try {
    if (OWN) localStorage.gtaHome = OWN;
    else localStorage.removeItem('gtaHome');
  } catch (e) {}
  for (const k in SIGNS) SIGNS[k].visible = OWN != k;
  try {
    cloudSoon();
  } catch (e) {}
}
function saleSign(x, y, z, r) {
  const q = new G(),
    f = tf(x, y, z, r);
  q.box(f, 0, 0, 0, 0.1, 1.6, 0.1, '#f4f2ec');
  q.box(f, 0.45, 1.35, 0, 1, 0.06, 0.06, '#f4f2ec');
  const g = new T.Group();
  g.add(q.mesh(mat));
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const x2 = c.getContext('2d');
  x2.fillStyle = '#b5201c';
  x2.fillRect(0, 0, 256, 160);
  x2.fillStyle = '#fff';
  x2.fillRect(8, 8, 240, 144);
  x2.fillStyle = '#b5201c';
  x2.font = '900 50px Arial';
  x2.textAlign = 'center';
  x2.fillText('FOR', 128, 64);
  x2.fillText('SALE', 128, 118);
  x2.fillStyle = '#14201a';
  x2.font = '700 18px Arial';
  x2.fillText('Ask inside', 128, 146);
  const tx = new T.CanvasTexture(c);
  tx.colorSpace = T.SRGBColorSpace;
  const p = new T.Mesh(new T.PlaneGeometry(0.8, 0.5), new T.MeshLambertMaterial({ map: tx, side: T.DoubleSide }));
  const pp = f(0.45, 1, 0);
  p.position.set(pp[0], pp[1], pp[2]);
  p.rotation.y = r;
  g.add(p);
  world.add(g);
  return g;
}
function homesInit() {
  for (const k of ['small', 'mid']) {
    const Hm = HOMES[k],
      h = D.houses.find(h => Math.abs(h[0] - Hm.x) < 0.6 && Math.abs(h[1] - Hm.z) < 0.6);
    if (!h) {
      console.warn('home missing', k);
      continue;
    }
    const [x, z, r, w, d, s] = h,
      y = tri(x, z) + 0.35,
      f = tf(x, y, z, r),
      dx = s % 2 ? -w * 0.12 : w * 0.14,
      dp = f(dx, 0, d / 2 + 0.5),
      op = f(dx, 0, d / 2 + 3.2);
    ents.push({
      id: 'h_' + k,
      n: Hm.n,
      x: dp[0],
      z: dp[2],
      ox: op[0],
      oz: op[2],
      nx: Math.sin(r),
      nz: Math.cos(r),
      tx: dp[0],
      tz: dp[2],
    });
    P['h_' + k] = { n: Hm.n, k: 'house', hi: '' };
    const sp = f(w / 2 - 0.8, 0, d / 2 + 4.2);
    SIGNS[k] = saleSign(sp[0], ground(sp[0], sp[2]), sp[2], r);
    Hm.drive = f(s % 3 == 1 ? w / 2 + 1.8 : -w / 2 - 3, 0, d / 2 + 5);
  }
  // the two newer houses are their own builds: door, a spot outside it, a FOR SALE sign and where the work van parks
  const addHome = (k, x, z, r, door, out, sign, drive) => {
    const f = tf(x, 0, z, r),
      dp = f(...door),
      op = f(...out),
      nx = op[0] - dp[0],
      nz = op[2] - dp[2],
      l = Math.hypot(nx, nz) || 1;
    ents.push({
      id: 'h_' + k,
      n: HOMES[k].n,
      x: dp[0],
      z: dp[2],
      ox: op[0],
      oz: op[2],
      nx: nx / l,
      nz: nz / l,
      tx: dp[0],
      tz: dp[2],
    });
    P['h_' + k] = { n: HOMES[k].n, k: 'house', hi: '' };
    const sg = f(...sign);
    SIGNS[k] = saleSign(sg[0], ground(sg[0], sg[2]), sg[2], r);
    HOMES[k].drive = drive;
  };
  try {
    const hd = HH.D / 2;
    addHome(
      'hill',
      HH.house.x,
      HH.house.z,
      HH.rot,
      [0, 0, -hd - 0.4],
      [0, 0, -hd - 3],
      [-3.5, 0, -hd - 4],
      [HH.yard.x + 4, 0, HH.yard.z],
    );
  } catch (e) {
    console.warn('hill home', e);
  }
  try {
    const hd = MAN.D / 2;
    addHome(
      'mansion',
      MAN.x,
      MAN.z,
      MAN.rot,
      [-6.4, 0, hd + 0.4],
      [-6.4, 0, hd + 3],
      [-11, 0, hd + 6],
      [(MAN.court[0] + MAN.court[2]) / 2, 0, (MAN.court[1] + MAN.court[3]) / 2],
    );
  } catch (e) {
    console.warn('mansion home', e);
  }
  const he = ents.find(e => e.id == 'home');
  if (he) {
    const sp = [he.ox + (he.oz - he.z) * 0.6, 0, he.oz - (he.ox - he.x) * 0.6];
    SIGNS.big = saleSign(sp[0], ground(sp[0], sp[2]), sp[2], Math.atan2(he.ox - he.x, he.oz - he.z));
    HOMES.big.drive = HOME.gd || [he.ox + (he.ox - he.x) * 2, 0, he.oz + (he.oz - he.z) * 2];
    HOMES.big.dh = HOME.gh;
  }
  homeSave();
}
function homeDoor() {
  const e = ents.find(e => e.id == (OWN == 'big' ? 'home' : 'h_' + OWN));
  return e;
}
function homeBuyUI(k) {
  const Hm = HOMES[k],
    trade = OWN && OWN != k ? Math.floor(HOMES[OWN].price / 2) : 0,
    cost = Hm.price - trade;
  const perks = {
    small: 'One room with a bed, a kitchenette and a TV. Cheap, but it counts.',
    mid: 'A proper house by the river: bedroom, living room, kitchen.',
    big: 'Two-storey house on High Street with a big kitchen, a fireplace, the pool out back, and a cat that came with it.',
    hill: 'A log house dug into the hillside past Zoar Church: a gravel drive, a gravel yard, two log floors over a concrete walk-out garage.',
    mansion:
      'The biggest place in Coal Grove, at the top of Valley View Drive: a marble foyer with twin curved staircases under a chandelier, a dining room, living room with a fireplace and a grand piano, a library, a kitchen, a game room with a pool table and bar, and a master bedroom upstairs. A pool out back, a guest house, a bar, and room to stash $50,000.',
  }[k];
  $('menub').innerHTML =
    `<h2>${Hm.n}</h2><p>${perks}</p><p><b>Owning any house</b> gets you Jeremy’s jobs and a planning board, plus a bed where you can sleep until morning or until night.</p>` +
    (OWN == k
      ? `<p><b>You own this house.</b></p>`
      : `<div class="row"><b>Price</b><span>${money(Hm.price)}</span></div>` +
        (trade
          ? `<div class="row"><b>Trade in your ${HOMES[OWN].n.replace(/^The /, '').toLowerCase()}</b><span>−${money(trade)}</span></div><div class="row"><b>You pay</b><span>${money(cost)}</span></div>`
          : '') +
        `<p>You have ${money(S.money)}.</p>`) +
    `<div class="act">${OWN == k ? '' : `<button id="hbuy" class="p">Buy for ${money(cost)}</button>`}<button id="hno">Not now</button></div>`;
  $('hno').onclick = () => dlg('menu', false);
  if ($('hbuy'))
    $('hbuy').onclick = () => {
      if (S.money < cost - 0.001) {
        toast(`You need ${money(cost)}. You have ${money(S.money)}.`, 2600);
        return;
      }
      S.money -= cost;
      OWN = k;
      homeSave();
      save();
      hud();
      dlg('menu', false);
      snd(660, 0.2);
      setTimeout(() => snd(990, 0.3), 180);
      toast(
        `It’s yours! ${H.job ? 'Your planning board is inside.' : 'Go see Jeremy at Zoar Baptist Church: he has work for people with a place of their own.'}`,
        5000,
      );
      if (H.van && VAN.o) vanPark();
    };
  dlg('menu', true);
}
// a simple interior for the small and mid houses
function liteEnter(k) {
  if (k == 'mansion') {
    manIntEnter();
    return;
  }
  S.iy = 0;
  S.place = 'h_' + k;
  S.mode = 'in';
  room.clear();
  const big = k != 'small',
    w = big ? 11 : 8,
    d = big ? 9 : 7,
    H2 = 2.8,
    q = new G(),
    f = tf(0, 0, 0, 0),
    obs = [],
    seats = [],
    ob = (x, z, hw, hd) => obs.push([x, z, hw, hd]);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const x = -w / 2 + i,
        z = -d / 2 + j;
      q.quad(
        [x, 0, z + 1],
        [x + 1, 0, z + 1],
        [x + 1, 0, z],
        [x, 0, z],
        big ? (j % 2 ? '#8a6a48' : '#93724f') : '#7f7f74',
      );
      q.quad([x, H2, z], [x + 1, H2, z], [x + 1, H2, z + 1], [x, H2, z + 1], '#f2efe7');
    }
  const wall = big ? '#e3dccb' : '#cfc6ae';
  q.box(f, 0, 0, -d / 2 - 0.1, w, H2, 0.2, wall);
  q.box(f, 0, 0, d / 2 + 0.1, w, H2, 0.2, wall);
  q.box(f, -w / 2 - 0.1, 0, 0, 0.2, H2, d, wall);
  q.box(f, w / 2 + 0.1, 0, 0, 0.2, H2, d, wall);
  q.box(f, 0, 0, d / 2 - 0.04, 1.9, 2.3, 0.08, '#4a2e1e');
  for (const s of [-1, 1]) q.box(f, s * (w / 2 - 0.02), 1, 0, 0.05, 1.2, 1.4, '#cfe6f3');
  // bed
  const bx = -w / 2 + 1.1,
    bz = -d / 2 + 1.4;
  q.box(f, bx, 0, bz, 1.6, 0.45, 2.2, '#6b4a33');
  q.box(f, bx, 0.45, bz, 1.5, 0.2, 2.1, '#f2f2f0');
  q.box(f, bx, 0.65, bz + 0.2, 1.5, 0.08, 1.5, big ? '#3f5f8a' : '#8a3f3f');
  q.box(f, bx, 0.65, bz - 0.85, 1.2, 0.15, 0.4, '#fff');
  ob(bx, bz, 0.85, 1.15);
  // couch and TV
  if (!big) {
    q.box(f, w / 2 - 1, 0, 1, 1, 0.45, 2.4, '#5b6470');
    q.box(f, w / 2 - 0.6, 0.45, 1, 0.25, 0.5, 2.4, '#535b66');
    ob(w / 2 - 1, 1, 0.6, 1.25);
    seats.push([w / 2 - 1.6, 1]);
    q.box(f, -w / 2 + 0.3, 0, 1.6, 0.5, 0.5, 1.6, '#3a2a20');
    q.box(f, -w / 2 + 0.25, 0.5, 1.6, 0.08, 0.75, 1.3, '#111');
    ob(-w / 2 + 0.3, 1.6, 0.3, 0.85);
  } else {
    q.box(f, 3.3, 0.006, 1.9, 4.2, 0.01, 3, '#8a7a62');
    q.box(f, 3.3, 0.012, 1.9, 3.8, 0.01, 2.6, '#a8957a');
    q.box(f, 1.55, 0, 1.9, 0.95, 0.45, 3, '#4f5a66');
    q.box(f, 1.15, 0.45, 1.9, 0.25, 0.55, 3, '#47515c');
    q.box(f, 1.55, 0.45, 0.48, 0.95, 0.25, 0.22, '#47515c');
    q.box(f, 1.55, 0.45, 3.32, 0.95, 0.25, 0.22, '#47515c');
    for (const z of [1.15, 1.9, 2.65]) q.box(f, 1.6, 0.45, z, 0.8, 0.1, 0.7, '#5d6874');
    q.box(f, 1.35, 0.6, 1.4, 0.12, 0.3, 0.35, '#c9a24a');
    q.box(f, 1.35, 0.6, 2.45, 0.12, 0.3, 0.35, '#8a3f3f');
    ob(1.55, 1.9, 0.55, 1.6);
    seats.push([2.2, 1.4], [2.2, 2.4]);
    q.box(f, 3.3, 0, 1.9, 0.8, 0.4, 1.4, '#6b4a33');
    q.box(f, 3.3, 0.4, 1.9, 0.9, 0.05, 1.5, '#3a2a20');
    q.box(f, 3.2, 0.45, 1.6, 0.25, 0.03, 0.18, '#222');
    q.box(f, 3.45, 0.45, 2.2, 0.14, 0.12, 0.14, '#d9d4c8');
    ob(3.3, 1.9, 0.5, 0.8);
    q.box(f, 5.05, 0, 1.9, 0.6, 0.55, 2.2, '#2b2b2e');
    q.box(f, 5.05, 0.55, 1.9, 0.62, 0.03, 2.25, '#1a1a1c');
    q.box(f, 5.3, 0.7, 1.9, 0.08, 1.05, 1.85, '#111');
    q.box(f, 5.25, 0.76, 1.9, 0.02, 0.93, 1.72, '#1d2733');
    q.box(f, 5.0, 0.58, 1.2, 0.3, 0.08, 0.25, '#333');
    ob(5.05, 1.9, 0.4, 1.15);
    q.box(f, 5, 0, 3.75, 0.3, 0.04, 0.3, '#333');
    q.box(f, 5, 0, 3.75, 0.04, 1.5, 0.04, '#555');
    q.box(f, 5, 1.5, 3.75, 0.36, 0.3, 0.36, '#f3e7c8');
  }
  // kitchenette
  q.box(f, 1.2, 0, -d / 2 + 0.35, 2.6, 0.9, 0.7, '#e8e4da');
  q.box(f, 1.2, 0.9, -d / 2 + 0.35, 2.7, 0.05, 0.75, '#2b2b2e');
  q.box(f, 2.9, 0, -d / 2 + 0.4, 0.8, 1.8, 0.75, '#c3c7cc');
  ob(1.6, -d / 2 + 0.35, 1.8, 0.45);
  // planning board on the wall
  boardMesh(q, f, -w / 2 + 0.04, 1.5, -d / 2 + 3.4, 'x');
  const wz = big ? -2.4 : -1.9;
  wardMesh(q, w / 2 - 0.33, wz, -Math.PI / 2);
  ob(w / 2 - 0.33, wz, 0.35, 0.8);
  safeMesh(q, w / 2 - 0.3, wz + 1.2, -Math.PI / 2);
  ob(w / 2 - 0.3, wz + 1.2, 0.28, 0.3);
  room.add(q.mesh(mat, 0, 0));
  room.add(new T.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.6));
  const pl = new T.PointLight(0xfff0d6, 10, 12, 1.4);
  pl.position.set(0, H2 - 0.3, 0);
  room.add(pl);
  if (big) {
    const tl = new T.PointLight(0x9fc4ff, 2.5, 5, 1.6);
    tl.position.set(4.6, 1.2, 1.9);
    room.add(tl);
    const ll = new T.PointLight(0xffd9a0, 4, 7, 1.6);
    ll.position.set(5, 1.9, 3.75);
    room.add(ll);
  }
  RM = {
    w,
    d,
    obs,
    seats,
    clerk: new T.Object3D(),
    cx: 99,
    cz: 99,
    board: [-w / 2 + 0.6, -d / 2 + 3.4],
    bed: [bx + 1.1, bz],
    ward: [w / 2 - 1.2, wz],
    safe: [w / 2 - 1.1, wz + 1.2],
  };
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = d / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  toast(`${HOMES[k].n}. Home sweet home.`, 2400);
}
