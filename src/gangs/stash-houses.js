// Stash houses and gang houses

// ---- more stash houses, so nobody can camp one spot
const STASHES = [];
const STASH_HOUSES = [
  [-23.8, 979.8, 'Ridgeway Street'],
  [-96.1, -760.4, 'High Street'],
];
function stashHouses() {
  for (const [tx, tz, st] of STASH_HOUSES) {
    let b = null,
      bd = 1e9;
    for (const h of D.houses) {
      const d = Math.hypot(h[0] - tx, h[1] - tz);
      if (d < bd) {
        bd = d;
        b = h;
      }
    }
    if (!b || bd > 25) continue;
    const [x, z, r, w, d] = b,
      nr = nearRoad(x, z);
    let rx = 0,
      rz = 1;
    if (nr) {
      const [ax, az, bx, bz] = nr[0],
        [, u] = segD(x, z, ax, az, bx, bz);
      rx = lerp(ax, bx, u) - x;
      rz = lerp(az, bz, u) - z;
    }
    const c = Math.cos(r),
      s = Math.sin(r),
      lx = rx * c - rz * s,
      lz = rx * s + rz * c;
    let nx, nz, half;
    if (Math.abs(lx) / w > Math.abs(lz) / d) {
      nx = Math.sign(lx);
      nz = 0;
      half = w / 2;
    } else {
      nx = 0;
      nz = Math.sign(lz);
      half = d / 2;
    }
    const wx = x + (nx * c + nz * s) * half,
      wz = z + (-nx * s + nz * c) * half,
      ox = nx * c + nz * s,
      oz = -nx * s + nz * c,
      y = tri(x, z) + 0.35;
    const q = new G(),
      f = tf(0, 0, 0, 0);
    q.box(f, 0, 0, -0.04, 1.05, 2.1, 0.12, '#2f4a35');
    q.box(f, 0.36, 1, 0.04, 0.08, 0.08, 0.06, '#c9a227');
    q.box(f, 0, 2.2, 0, 0.24, 0.16, 0.16, '#fff2b0');
    q.box(f, 0, -0.35, 0.55, 1.6, 0.35, 1, '#9a948a');
    const m = q.mesh(mat);
    m.position.set(wx + ox * 0.06, y, wz + oz * 0.06);
    m.rotation.y = Math.atan2(ox, oz);
    world.add(m);
    STASHES.push({
      x: wx + ox * 1.5,
      z: wz + oz * 1.5,
      y,
      n: `Stash house on ${st}`,
      where: 'Nobody on this street asks questions.',
    });
  }
}

// ---- gang houses
let GH = null;
const GSPOTS = [
  [301.1, 481.2, 0],
  [159.3, -208, 1],
  [-823.5, 339.8, 0],
  [348.7, 121.1, 1],
  [-63.6, -451.6, 0],
  [-500.9, 452.7, 2],
]; // [house x, house z, gang]
function gangInit() {
  GH = [];
  if (!D || !D.houses) return;
  for (const [tx, tz, gi] of GSPOTS) {
    let b = null,
      bd = 1e9;
    for (const h of D.houses) {
      const d = Math.hypot(h[0] - tx, h[1] - tz);
      if (d < bd) {
        bd = d;
        b = h;
      }
    }
    if (!b || bd > 25) continue;
    let px = b[0],
      pz = b[1];
    const nr = nearRoad(b[0], b[1]);
    if (nr) {
      const [ax, az, bx, bz] = nr[0],
        [, u] = segD(b[0], b[1], ax, az, bx, bz),
        rx = lerp(ax, bx, u) - b[0],
        rz = lerp(az, bz, u) - b[1],
        rl = Math.hypot(rx, rz) || 1,
        o = Math.max(b[3], b[4]) / 2 + 3.2;
      px = b[0] + (rx / rl) * Math.min(o, rl * 0.7);
      pz = b[1] + (rz / rl) * Math.min(o, rl * 0.7);
    }
    GH.push({
      x: b[0],
      z: b[1],
      px,
      pz,
      street: b[7] || '',
      gang: GANGS[gi],
      up: false,
      members: [],
      clearedAt: 0,
      yelled: 0,
    });
  }
}
function gangTick() {
  if (!GH) {
    if (D && D.houses) gangInit();
    if (!GH) return;
  }
  const now = performance.now() / 1000;
  for (const h of GH) {
    const d = Math.hypot(h.px - S.x, h.pz - S.z);
    if (!h.up && d < 230 && (!h.clearedAt || (now - h.clearedAt > 360 && d > 120))) {
      h.up = true;
      h.clearedAt = 0;
      h.yelled = 0;
      h.members = [];
      const n = 2 + ((Math.random() * 2) | 0);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2 + Math.random(),
          x = h.px + Math.sin(a) * 1.7,
          z = h.pz + Math.cos(a) * 1.7;
        h.members.push(givePipe(addFoe(x, z, { x, z }, h, false)));
      }
    }
    if (h.up) {
      if (h.members.every(f => f.st == 'ko')) {
        if (!h.clearedAt) {
          h.clearedAt = now;
          toast(`${h.gang.n} house on ${h.street || 'this street'} is cleared.`, 2600);
        }
      } else if (d > 450) {
        for (const f of h.members) foeRemove(f);
        h.members = [];
        h.up = false;
      }
      if (h.clearedAt && d > 450) {
        for (const f of h.members) if (FOES.includes(f)) foeRemove(f);
        h.members = [];
        h.up = false;
      }
    }
  }
}

// ---- stash house behind the closed Village Pantry
let STASH = null;
function stashInit() {
  const b = D && D.b && D.b.find(b => b.id == 'pantry');
  if (!b) return;
  const [dx, dz, nx, nz] = b.d,
    p = b.p;
  let depth = 0;
  for (let i = 0; i < p.length; i += 2) depth = Math.max(depth, -((p[i] - dx) * nx + (p[i + 1] - dz) * nz));
  const wx = dx - nx * depth,
    wz = dz - nz * depth,
    ox = -nx,
    oz = -nz,
    y = ground(wx + ox * 1.5, wz + oz * 1.5);
  STASH = {
    x: wx + ox * 1.6,
    z: wz + oz * 1.6,
    y,
    n: 'Stash house',
    where: 'The back door of the old Village Pantry. Nobody\u2019s checked it in years.',
  };
  STASHES.push(STASH);
  stashHouses();
  const q = new G(),
    f = tf(0, 0, 0, 0);
  q.box(f, 0, 0, -0.05, 1.15, 2.15, 0.14, '#2f4a35');
  q.box(f, 0.38, 1, 0.04, 0.08, 0.08, 0.06, '#c9a227');
  q.box(f, 0, 2.25, -0.02, 1.5, 0.16, 0.3, '#555');
  q.box(f, 0, 2.48, 0.0, 0.22, 0.14, 0.14, '#fff2b0');
  q.box(f, 1.9, 0, 0.85, 1.9, 1.3, 1.1, '#2c5a3a');
  q.box(f, 1.9, 1.3, 0.85, 1.95, 0.08, 1.15, '#203f2a');
  const m = q.mesh(mat);
  m.position.set(wx + ox * 0.02, y, wz + oz * 0.02);
  m.rotation.y = Math.atan2(ox, oz);
  world.add(m);
  const sg = label('STAFF ONLY', '#3a3a3a');
  sg.scale.multiplyScalar(0.32);
  sg.position.set(wx + ox * 0.15, y + 2.85, wz + oz * 0.15);
  world.add(sg);
}
function stashUI(st) {
  st = st || STASH;
  const draw = () => {
    const tot = S.drugs + S.stash;
    $('menub').innerHTML =
      `<h2>${st.n}</h2><p>${st.where} The buyer pays ${money(DRUGS.w.p)} for weed, ${money(DRUGS.c.p)} for cocaine and ${money(DRUGS.m.p)} for meth, per package. Your stash is shared between all three stash houses.</p>${S.rdrugs ? `<p style="color:#b3202a;font-weight:700">The buyer won’t touch McGuire’s supply (${S.rdrugs}). Take it back to The Realist.</p>` : ''}
  <div class="row"><b>On you</b><span>${S.drugs ? dkStr(DK.on) : 'Nothing'}</span></div><div class="row"><b>In the stash</b><span>${S.stash ? dkStr(DK.st) : 'Nothing'}</span></div>
  <p style="font-size:14px;opacity:.8">Anything on you is lost if you get arrested or knocked out. The stash is safe.</p>
  <div class="act"><button id="st1"${S.drugs ? '' : ' disabled'}>Stash what I’m carrying</button><button id="st2"${S.stash ? '' : ' disabled'}>Take it back</button></div>
  <div class="act"><button id="st3" class="p"${tot ? '' : ' disabled'}>${tot ? `Sell all ${tot} for ${money(dkVal(DK.on) + dkVal(DK.st))}` : 'Nothing to sell'}</button></div>${vaultHTML()}<div class="act"><button id="stx">Leave</button></div>`;
    vaultBind(draw);
    $('st1').onclick = () => {
      for (const t of DK_T) {
        DK.st[t] += DK.on[t];
        DK.on[t] = 0;
      }
      S.stash += S.drugs;
      S.drugs = 0;
      drugSave();
      hud();
      snd(400, 0.1);
      draw();
    };
    $('st2').onclick = () => {
      for (const t of DK_T) {
        DK.on[t] += DK.st[t];
        DK.st[t] = 0;
      }
      S.drugs += S.stash;
      S.stash = 0;
      drugSave();
      hud();
      snd(400, 0.1);
      draw();
    };
    $('st3').onclick = () => {
      const tot = S.drugs + S.stash;
      if (!tot) return;
      dkFix();
      const cash = dkVal(DK.on) + dkVal(DK.st);
      S.money += cash;
      did('sell', tot);
      S.drugs = 0;
      S.stash = 0;
      drugSave();
      save();
      hud();
      snd(990, 0.2);
      setTimeout(() => snd(1320, 0.25), 140);
      toast(`Sold ${tot} for ${money(cash)}.`, 2600);
      draw();
    };
    $('stx').onclick = () => dlg('menu', false);
  };
  draw();
  dlg('menu', true);
}
