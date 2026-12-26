// Dan Harmon's special gear

// ---- Dan Harmon, Special Gear Dealer: sits behind his white SUV in the Family Dollar lot and sells the taser
const DAN = { x: -243.3, z: 20.2, n: 'Dan Harmon', t: 'Special Gear Dealer' };
function danBuild() {
  const dx = -236 - DAN.x,
    dz = 64 - DAN.z,
    h = Math.atan2(-dx, -dz),
    y = ground(DAN.x, DAN.z);
  DAN.h = h; // the SUV's back end faces the store
  const m = carMesh('suv', '#ecebe6');
  m.position.set(DAN.x, y, DAN.z);
  m.rotation.y = h;
  world.add(m);
  const K = KINDS.suv,
    l = K.l;
  {
    const q = new G(),
      f = tf(0, 0, 0, 0);
    q.box(f, 0, 1.62, -l / 2 - 0.32, K.w * 0.86, 0.07, 0.9, '#e4e3de');
    q.box(f, 0, 1.6, -l / 2 - 0.74, K.w * 0.8, 0.06, 0.06, '#3a2414');
    q.box(f, 0, 0.62, -l / 2 + 0.55, K.w * 0.7, 0.02, 1.1, '#2a2420');
    for (const [x, z, c] of [
      [-0.35, -l / 2 + 0.5, '#3d4a2a'],
      [0.3, -l / 2 + 0.75, '#556b2f'],
      [0, -l / 2 + 0.3, '#2b2b2b'],
    ])
      q.box(f, x, 0.64, z, 0.42, 0.28, 0.5, c);
    q.box(f, 0.25, 0.92, -l / 2 + 0.45, 0.5, 0.1, 0.2, '#1d1d1f');
    q.box(f, 0.25, 0.98, -l / 2 + 0.45, 0.12, 0.08, 0.08, '#f2c418');
    const o = q.mesh(mat);
    m.add(o);
  }
  const c = Math.cos(h),
    s = Math.sin(h),
    bx = DAN.x - s * (l / 2 + 1.6),
    bz = DAN.z - c * (l / 2 + 1.6);
  DAN.sx = bx;
  DAN.sz = bz;
  const g = new T.Group(),
    q = new G(),
    f = tf(0, 0, 0, 0),
    skin = '#d9a88a',
    shirt = '#3d4a2a',
    jeans = '#2e3a52';
  q.box(f, 0, 0.42, 0, 0.6, 0.06, 0.55, '#2f5b7a');
  q.box(f, 0, 0.45, -0.27, 0.6, 0.55, 0.06, '#2f5b7a');
  for (const sx of [-0.28, 0.28]) {
    q.box(f, sx, 0, -0.22, 0.04, 0.45, 0.04, '#888');
    q.box(f, sx, 0, 0.22, 0.04, 0.45, 0.04, '#888');
  } // camp chair
  for (const sx of [-0.12, 0.12]) {
    q.box(f, sx, 0.46, 0.02, 0.19, 0.17, 0.48, jeans);
    q.box(f, sx, 0, 0.2, 0.18, 0.48, 0.19, jeans);
    q.box(f, sx, 0, 0.25, 0.2, 0.12, 0.3, '#3a2616');
  }
  q.box(f, 0, 0.48, -0.06, 0.5, 0.6, 0.3, shirt);
  q.box(f, 0, 0.65, 0.095, 0.52, 0.42, 0.02, '#4a5a33');
  for (const sx of [-0.33, 0.33]) {
    q.box(f, sx, 0.62, 0, 0.14, 0.45, 0.18, shirt);
    q.box(f, sx, 0.56, 0.18, 0.13, 0.1, 0.28, skin);
  }
  q.box(f, 0, 1.1, -0.06, 0.28, 0.3, 0.27, skin);
  q.box(f, 0, 1.39, -0.06, 0.27, 0.04, 0.26, '#e2b497');
  q.box(f, 0, 1.06, 0.08, 0.24, 0.08, 0.02, '#7a6a5a');
  for (const e of [-0.06, 0.06]) q.box(f, e, 1.24, 0.075, 0.035, 0.035, 0.01, '#222');
  q.box(f, 0, 1.29, 0.08, 0.2, 0.025, 0.02, '#7a5a40');
  g.add(q.mesh(mat));
  const tag = label(`${DAN.n} · ${DAN.t}`, '#3d4a2a');
  tag.scale.multiplyScalar(0.5);
  tag.position.y = 2.1;
  g.add(tag);
  g.position.set(bx, ground(bx, bz), bz);
  g.rotation.y = h + Math.PI;
  world.add(g);
  DAN.g = g;
  addOBB(DAN.x, DAN.z, h, K.w / 2, l / 2, y - 2, y + 2.2);
  addOBB(bx, bz, h, 0.35, 0.35, y - 2, y + 1.5);
}
function danOffer() {
  if (DAN.sx == null || Math.hypot(S.x - DAN.sx, S.z - DAN.sz) > 2.8) return null;
  return ['Talk to Dan Harmon', danUI];
}
function danUI() {
  const k = 'taser',
    w = WEAPONS[k],
    own = S.owned.includes(k);
  $('menub').innerHTML =
    `<h2>${DAN.n}</h2><p style="margin-top:-6px;font-weight:700;opacity:.75">${DAN.t}</p><p>“Don’t ask where I get ’em. You want something quiet for a guard, this is it.”</p>
 <div class="row"><b>${w.n}<br><span style="font-weight:500;font-size:13px;opacity:.75">${w.blurb}</span></b><span>${money(w.price)}</span><button id="dbuy" class="q" style="width:auto;padding:0 12px"${own ? ' disabled' : ''}>${own ? 'Owned' : 'Buy'}</button></div>
 <div class="row"><b>Clown mask<br><span style="font-weight:500;font-size:13px;opacity:.75">Nobody forgets a clown, but nobody can say which one. Hides your face like any heist mask.</span></b><span>${money(100)}</span><button id="dclown" class="q" style="width:auto;padding:0 12px"${FIT.own.includes('cmask') ? ' disabled' : ''}>${FIT.own.includes('cmask') ? 'Owned' : 'Buy'}</button></div>
 ${bhDanRow()}${djDanRow()}${spkDanRow()}<p style="font-size:14px;opacity:.8">You have ${money(S.money)}.</p><div class="act"><button id="dx" class="p">Done</button></div>`;
  try {
    bhDanBind();
  } catch (e) {}
  try {
    djDanBind();
  } catch (e) {}
  try {
    spkDanBind();
  } catch (e) {}
  {
    const cb = $('dclown');
    if (cb)
      cb.onclick = () => {
        if (FIT.own.includes('cmask')) return;
        if (S.money < 100) {
          toast(`You need ${money(100)}. You have ${money(S.money)}.`, 2400);
          return;
        }
        S.money -= 100;
        FIT.own.push('cmask');
        fitSave();
        save();
        hud();
        snd(880, 0.12);
        toast('“Pleasure doing business.” The clown mask is in your wardrobe.', 3200);
        danUI();
      };
  }
  $('dbuy').onclick = () => {
    if (S.owned.includes(k)) return;
    if (S.money < w.price - 0.001) {
      toast(`That’s ${money(w.price)}. You have ${money(S.money)}.`, 2400);
      return;
    }
    S.money -= w.price;
    S.owned.push(k);
    S.weapon = k;
    save();
    gearSave();
    gearUI();
    hud();
    snd(880, 0.12);
    toast('“Pleasure doing business.” Taser in hand, and it’s yours for good. Press Q to switch weapons.', 3600);
    danUI();
  };
  $('dx').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
