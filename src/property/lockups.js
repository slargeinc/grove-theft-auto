// Drug lockups: production, upgrades and raids

// ---- McGuire's drug lockups: the reward for holding his corner. A small warehouse where your crew grows weed, cuts and bags cocaine,
// or cooks meth. Buy a batch on the computer inside; it runs for a few in-game days (one game day = 24 real minutes), then you restock.
// Upgrades: five tiers per product (shorter batches and more output: fully upgraded, all three earn the same per minute),
// plus security cameras, an armed guard and a bigger crew that runs a second batch of a different product at the same time.
// Rival crews raid it now and then: run them off or lose the money in it and one of your batches.
const LKS = [
  { k: 1, n: 'South 3rd Street', x: -1175.3, z: -268.2, big: 0 },
  { k: 2, n: 'Wilson Drive', x: 856.6, z: 171.3, big: 1 },
  { k: 3, n: 'Long Alley', x: -120.1, z: -646.6, big: 0 },
];
const LKT = {
  w: { n: 'Weed', v: 'grow weed', cost: 600, pay: 1050, col: '#7dff6a', d5: 24, m5: 2.88 },
  c: { n: 'Cocaine', v: 'cut and bag cocaine', cost: 2000, pay: 3510, col: '#f4f6ff', d5: 48, m5: 1.95 },
  m: { n: 'Meth', v: 'cook meth', cost: 5000, pay: 8760, col: '#79d8ff', d5: 72, m5: 1.4 },
};
const LKTIER = {
  w: ['Better grow lights', 'Hydroponic tables', 'Extra grow row', 'Air circulation', 'CO2 system and a second grower'],
  c: ['Digital scales', 'Vacuum sealer', 'Third cutting table', 'Pill press', 'Brick press and a money counter'],
  m: ['Fume hood', 'Steel reaction vessel', 'Glassware rack', 'Cooling tanks', 'Second cook'],
};
const LK_TIER_COST = [1500, 3000, 5000, 7000, 9000];
const LKB = {
  cam: { n: 'Security cameras', c: 2500, d: 'Early warning on raids and 60 extra seconds to get there.' },
  guard: { n: 'Armed guard', c: 4000, d: 'Stands at your door and fights raiders with you.' },
  crew: { n: 'Bigger crew', c: 15000, d: 'Run a second batch at the same time. It has to be a different product.' },
};
const LK_RAID_T = 180;
const LK = { lt: null, raid: null, saveT: 0, tags: {}, glow: {} };
(() => {
  try {
    const b = JSON.parse(localStorage.gtaBgPay || '{}');
    S.bgN = b.n | 0;
    S.bgA = +b.a || 0;
  } catch (e) {}
})();
(() => {
  try {
    const v = JSON.parse(localStorage.gtaLock || '{}');
    S.lockup = v.k | 0;
    S.lkCash = Math.max(0, +v.c || 0);
    S.lkH = +v.h || 0;
    S.lkNext = +v.nx || 0;
    S.lkcTot = Math.max(0, +v.tc || 0);
    S.lkB = Array.isArray(v.b)
      ? v.b.filter(b => b && LKT[b.t]).map(b => ({ t: b.t, l: Math.max(0, +b.l || 0), d: +b.d || 72, r: +b.r || 0 }))
      : [];
    if (!v.b && LKT[v.t] && +v.l > 0) S.lkB = [{ t: v.t, l: +v.l, d: 72, r: LKT[v.t].pay / 72 }];
    S.lkTs = +v.ts || 0;
    const u = v.u || {};
    S.lkUp = {
      w: Math.min(5, u.w | 0),
      c: Math.min(5, u.c | 0),
      m: Math.min(5, u.m | 0),
      cam: u.cam ? 1 : 0,
      guard: u.guard ? 1 : 0,
      crew: u.crew ? 1 : 0,
    };
  } catch (e) {
    S.lockup = 0;
    S.lkCash = 0;
    S.lkH = 0;
    S.lkNext = 0;
    S.lkB = [];
    S.lkUp = { w: 0, c: 0, m: 0, cam: 0, guard: 0, crew: 0 };
  }
})();
function lkSave() {
  if (S.mode != 'title') S.lkTs = Date.now();
  try {
    localStorage.gtaLock = JSON.stringify({
      ts: S.lkTs || 0,
      k: S.lockup | 0,
      c: +(S.lkCash || 0).toFixed(2),
      h: +(S.lkH || 0).toFixed(3),
      nx: +(S.lkNext || 0).toFixed(3),
      tc: +(S.lkcTot || 0).toFixed(2),
      b: S.lkB.map(b => ({ t: b.t, l: +b.l.toFixed(3), d: b.d, r: +b.r.toFixed(4) })),
      u: S.lkUp,
    });
  } catch (e) {}
}
const lkSpot = k => LKS.find(s => s.k == k);
// a batch at tier n: length in game hours and total payout
function lkStats(t, n) {
  const T = LKT[t],
    f = (n | 0) / 5,
    d = Math.round(72 + (T.d5 - 72) * f),
    pay = T.pay * (1 + (T.m5 - 1) * f);
  return { d, pay, profit: pay - T.cost, perH: (pay - T.cost) / d };
}
const lkRun = () => S.lkB.filter(b => b.l > 0);
function lkBuild() {
  for (const s of LKS) {
    try {
      const n = nearRoad(s.x, s.z);
      let nx = 0,
        nz = 1;
      if (n) {
        const [a, b, c, d] = n[0],
          dx = c - a,
          dz = d - b,
          L = dx * dx + dz * dz || 1,
          t = clamp(((s.x - a) * dx + (s.z - b) * dz) / L, 0, 1),
          px = a + dx * t,
          pz = b + dz * t,
          l = Math.hypot(px - s.x, pz - s.z) || 1;
        nx = (px - s.x) / l;
        nz = (pz - s.z) / l;
      }
      const r = Math.atan2(nx, nz),
        w = s.big ? 18 : 13,
        d = s.big ? 12 : 9,
        H = s.big ? 5 : 4.2;
      let y = -1e9;
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ])
        y = Math.max(
          y,
          ground(
            s.x + (Math.cos(r) * a * w) / 2 + (Math.sin(r) * b * d) / 2,
            s.z - (Math.sin(r) * a * w) / 2 + (Math.cos(r) * b * d) / 2,
          ),
        );
      const q = new G(),
        f = tf(s.x, y, s.z, r),
        metal = '#7b858c',
        rib = '#69737a',
        trim = '#4f575d',
        gl2 = (lx, lz) => {
          const p = f(lx, 0, lz);
          return ground(p[0], p[2]) - y;
        };
      // on a slope the walls reach all the way down to the lowest corner
      let lo = 0;
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ])
        lo = Math.min(lo, gl2((a * w) / 2, (b * d) / 2));
      q.box(f, 0, lo - 2.5, 0, w, H - lo + 2.5, d, metal);
      for (let x = -w / 2 + 0.5; x < w / 2; x += 0.7) {
        q.box(f, x, 0, d / 2 + 0.02, 0.08, H, 0.04, rib);
        q.box(f, x, 0, -d / 2 - 0.02, 0.08, H, 0.04, rib);
      }
      for (let z = -d / 2 + 0.5; z < d / 2; z += 0.7) {
        q.box(f, w / 2 + 0.02, 0, z, 0.04, H, 0.08, rib);
        q.box(f, -w / 2 - 0.02, 0, z, 0.04, H, 0.08, rib);
      }
      // low gable roof
      const R = 1.3;
      q.quad(
        f(-w / 2 - 0.3, H, d / 2 + 0.4),
        f(w / 2 + 0.3, H, d / 2 + 0.4),
        f(w / 2 + 0.3, H + R, 0),
        f(-w / 2 - 0.3, H + R, 0),
        '#5d666c',
      );
      q.quad(
        f(w / 2 + 0.3, H, -d / 2 - 0.4),
        f(-w / 2 - 0.3, H, -d / 2 - 0.4),
        f(-w / 2 - 0.3, H + R, 0),
        f(w / 2 + 0.3, H + R, 0),
        '#5d666c',
      );
      q.tri(f(-w / 2, H, d / 2), f(-w / 2, H, -d / 2), f(-w / 2, H + R, 0), metal);
      q.tri(f(w / 2, H, -d / 2), f(w / 2, H, d / 2), f(w / 2, H + R, 0), metal);
      for (const vx of [-w / 4, w / 4]) {
        q.box(f, vx, H + R * 0.55, -d / 6, 0.9, 0.6, 0.9, '#a3abb1');
        q.box(f, vx, H + R * 0.55 + 0.6, -d / 6, 1.1, 0.1, 1.1, '#8a9298');
      }
      // bay door, side door, pad, barrels
      q.box(f, -w / 2 + 3.4, 0, d / 2 + 0.05, 4.2, 3.4, 0.08, '#9aa2a8');
      for (let k = 1; k < 11; k++) q.box(f, -w / 2 + 3.4, k * 0.31, d / 2 + 0.1, 4.15, 0.03, 0.03, '#7f878d');
      q.box(f, -w / 2 + 3.4, 3.4, d / 2 + 0.1, 4.5, 0.2, 0.15, trim);
      q.box(f, w / 2 - 2.2, 0, d / 2 + 0.05, 1.1, 2.2, 0.08, '#55606a');
      q.box(f, w / 2 - 1.85, 1.05, d / 2 + 0.11, 0.06, 0.2, 0.06, '#cfd3d6');
      q.box(f, w / 2 - 2.2, 2.45, d / 2 + 0.12, 0.35, 0.2, 0.2, '#f5e7a3');
      // concrete loading dock out front: solid down to the ground, with steps down from the side door when it stands high
      let pd = 0;
      for (let a = -1; a <= 1; a += 0.25)
        for (let b = 0; b <= 1; b += 0.25) pd = Math.min(pd, gl2((a * w) / 2, d / 2 + b * 3.2));
      const drop = -pd,
        z0 = d / 2 + 3.2,
        sx = w / 2 - 2.2;
      q.box(f, 0, -drop - 0.6, d / 2 + 1.6, w, drop + 0.6, 3.2, '#9e9a92');
      q.box(f, 0, -0.04, z0 - 0.05, w, 0.04, 0.1, '#8a867e');
      let nS = 0,
        rise = 0;
      if (drop > 0.3) {
        nS = Math.ceil(drop / 0.2);
        rise = drop / nS;
        for (let i = 1; i <= nS; i++)
          q.box(
            f,
            sx,
            -drop - 0.6,
            z0 + (i - 0.5) * 0.3,
            1.6,
            drop + 0.6 - rise * i,
            0.3,
            i % 2 ? '#a6a29a' : '#9a968e',
          );
        if (drop > 0.7) {
          const rm = new T.MeshLambertMaterial({ color: 0x3d4247 });
          for (const e of [-0.85, 0.85]) {
            const zb = z0 + nS * 0.3 - 0.15;
            q.box(f, sx + e, 0, z0 + 0.03, 0.06, 1, 0.06, '#3d4247');
            q.box(f, sx + e, -drop, zb, 0.06, 1, 0.06, '#3d4247');
            const A = new T.Vector3(...f(sx + e, 0.97, z0 + 0.03)),
              B = new T.Vector3(...f(sx + e, -drop + 0.97, zb)),
              m = new T.Mesh(new T.BoxGeometry(0.06, 0.06, A.distanceTo(B)), rm);
            m.position.copy(A).add(B).multiplyScalar(0.5);
            m.lookAt(B);
            m.castShadow = true;
            world.add(m);
          }
        }
      }
      {
        const P = [s.x, s.z, r, w, d, z0, sx, nS, rise, y];
        (window.WALKS = window.WALKS || []).push((X, Z) => {
          const dx = X - P[0],
            dz = Z - P[1],
            c = Math.cos(P[2]),
            sn = Math.sin(P[2]),
            lx = c * dx - sn * dz,
            lz = sn * dx + c * dz;
          if (Math.abs(lx) <= P[3] / 2 && lz >= P[4] / 2 && lz <= P[5]) return P[9];
          if (P[7] && Math.abs(lx - P[6]) <= 0.8 && lz > P[5] && lz < P[5] + P[7] * 0.3) {
            const i = Math.floor((lz - P[5]) / 0.3) + 1;
            return P[9] - P[8] * i;
          }
          return -1e9;
        });
      }
      if (drop > 0.6) {
        const c = f(0, 0, d / 2 + 1.6);
        addOBB(c[0], c[2], r, w / 2, 1.6, y - drop - 1, y - 0.08);
      }
      // wheelie bins sit on the ground beside the building
      for (const [bx, bz] of [
        [w / 2 + 0.8, d / 2 - 1],
        [w / 2 + 0.8, d / 2 - 1.9],
        [w / 2 + 1.6, d / 2 - 1.4],
      ]) {
        const by = gl2(bx, bz);
        q.box(f, bx, by, bz, 0.65, 1, 0.65, '#2f5a8a');
        q.box(f, bx, by + 1, bz, 0.68, 0.05, 0.68, '#244a73');
      }
      // high windows (dark when nothing's running)
      const winX = s.big ? [-6, -2, 2, 6] : [-4, 0, 4];
      for (const x of winX) q.box(f, x, H - 1.15, -d / 2 - 0.05, 1.6, 0.6, 0.06, '#1c2228');
      for (const x of winX.slice(1)) q.box(f, x, H - 1.15, d / 2 + 0.05, 1.4, 0.6, 0.06, '#1c2228');
      world.add(q.mesh(mat));
      addOBB(s.x, s.z, r, w / 2, d / 2, y - 3, y + H + R);
      {
        const by = gl2(w / 2 + 1.2, d / 2 - 1.4);
        addOBB(...(p => [p[0], p[2]])(f(w / 2 + 1.2, 0, d / 2 - 1.4)), r, 0.8, 0.9, y + by - 1, y + by + 1.1);
      }
      // window glow in the batch's color
      const gl = new T.MeshBasicMaterial({ color: 0x7dff6a, transparent: true, opacity: 0.85 }),
        gg = new T.Group();
      for (const x of winX) {
        const m = new T.Mesh(new T.PlaneGeometry(1.5, 0.5), gl);
        const p = f(x, H - 0.85, -d / 2 - 0.09);
        m.position.set(p[0], p[1], p[2]);
        m.rotation.y = r + PI;
        gg.add(m);
      }
      for (const x of winX.slice(1)) {
        const m = new T.Mesh(new T.PlaneGeometry(1.3, 0.5), gl);
        const p = f(x, H - 0.85, d / 2 + 0.09);
        m.position.set(p[0], p[1], p[2]);
        m.rotation.y = r;
        gg.add(m);
      }
      gg.visible = false;
      world.add(gg);
      LK.glow[s.k] = [gg, gl];
      const tag = label('Your lockup', '#7a3fb0');
      tag.scale.multiplyScalar(0.5);
      const tp = f(w / 2 - 2.2, 3.3, d / 2 + 0.6);
      tag.position.set(tp[0], tp[1], tp[2]);
      tag.visible = false;
      world.add(tag);
      LK.tags[s.k] = tag;
      const dp = f(w / 2 - 2.2, 0, d / 2 + 1.4);
      s.dx = dp[0];
      s.dz = dp[2];
      s.r = r;
      s.y = y;
    } catch (e) {
      console.warn('lockup', e);
    }
  }
  lkShow();
}
function lkShow() {
  const run = lkRun();
  for (const s of LKS) {
    const t = LK.tags[s.k];
    if (t) t.visible = S.lockup == s.k;
    const g = LK.glow[s.k];
    if (g) {
      const on = S.lockup == s.k && run.length > 0;
      g[0].visible = on;
      if (on) g[1].color.set(LKT[run[0].t].col);
    }
  }
  lkGuardPlace();
}
// the armed guard stands by your door
function lkGuardPlace() {
  const s = lkSpot(S.lockup);
  if (!S.lkUp || !S.lkUp.guard || !s || s.dx == null) {
    if (LK.gd) {
      world.remove(LK.gd.m);
      LK.gd = null;
    }
    return;
  }
  if (!LK.gd) {
    const m = person('#1b1b1d', '#111');
    const t = label('Guard', '#14201a');
    t.scale.multiplyScalar(0.42);
    t.position.y = 2.2;
    m.add(t);
    world.add(m);
    LK.gd = { m, hp: 100, ko: 0, cd: 0 };
  }
  const g = LK.gd;
  if (!LK.raid) {
    g.hx = s.dx + Math.cos(s.r) * 1.6;
    g.hz = s.dz - Math.sin(s.r) * 1.6;
    g.x = g.hx;
    g.z = g.hz;
    g.hp = 100;
    g.ko = 0;
    g.m.rotation.set(0, s.r, 0);
    g.m.position.set(g.x, ground(g.x, g.z), g.z);
  }
}
// ---- the computer
function lkMoney(n) {
  return money(Math.round(n));
}
function lkUI(view) {
  const s = lkSpot(S.lockup),
    U = S.lkUp,
    c = Math.floor(S.lkCash || 0),
    B = (t, id, p, dis) =>
      `<button id="${id}"${p ? ' class="p"' : ''}${dis ? ' disabled style="opacity:.45"' : ''}>${t}</button>`,
    slots = U.crew ? 2 : 1;
  let h,
    btn = '';
  if (view == 'up') {
    h = `<h2>Upgrades · ${s.n}</h2><p style="opacity:.8">Product upgrades apply to your next batch of that product. Fully upgraded, weed, cocaine and meth all earn the same per minute.</p>`;
    for (const [k, T] of Object.entries(LKT)) {
      const n = U[k],
        cur = lkStats(k, n),
        nx = n < 5 ? lkStats(k, n + 1) : null;
      h += `<div class="row" style="align-items:flex-start"><div><b>${T.n}</b> · tier ${n}/5<br><span style="opacity:.8">${(cur.d / 24).toFixed(1)} days · pays ${lkMoney(cur.pay)} · ${lkMoney(cur.perH * 24)}/day profit</span>${nx ? `<br><span style="opacity:.8">Next: ${LKTIER[k][n]} → ${(nx.d / 24).toFixed(1)} days, pays ${lkMoney(nx.pay)}</span>` : ''}</div>${nx ? B(lkMoney(LK_TIER_COST[n]), 'lu_' + k) : '<b style="color:#2e8b3e">Maxed</b>'}</div>`;
    }
    for (const [k, b] of Object.entries(LKB))
      h += `<div class="row" style="align-items:flex-start"><div><b>${b.n}</b><br><span style="opacity:.8">${b.d}</span></div>${U[k] ? '<b style="color:#2e8b3e">Owned</b>' : B(lkMoney(b.c), 'lb_' + k)}</div>`;
    btn = B('Back', 'lkback', 1);
  } else {
    h = `<h2>Lockup computer · ${s.n}</h2>`;
    for (let i = 0; i < slots; i++) {
      const b = S.lkB[i],
        run = b && b.l > 0;
      if (run) {
        const T = LKT[b.t];
        h += `<p><b>${slots > 1 ? 'Batch ' + (i + 1) + ': ' : ''}${T.n}</b>: your crew is working. ${(b.l / 24).toFixed(1)} of ${(b.d / 24).toFixed(1)} days left, making ${lkMoney(b.r * 24)} a day.</p>`;
      } else {
        const other = S.lkB[1 - i],
          ot = other && other.l > 0 ? other.t : '';
        h += `<p><b>${slots > 1 ? 'Batch ' + (i + 1) + ': ' : ''}nothing running.</b> Pick what your crew makes${ot ? ` (not ${LKT[ot].n.toLowerCase()}, that’s already running)` : ''}:</p>`;
        for (const [k, T] of Object.entries(LKT)) {
          if (k == ot) continue;
          const st = lkStats(k, U[k]);
          btn += B(
            `${T.n} · ${lkMoney(T.cost)} → ${lkMoney(st.pay)} in ${(st.d / 24).toFixed(1)} days`,
            `lkbuy_${i}_${k}`,
          );
        }
      }
    }
    h += `<p style="font-weight:800">Waiting to be collected: ${lkMoney(c)}</p>`;
    btn = (c >= 1 ? B('Collect ' + lkMoney(c), 'lkc', 1) : '') + btn + B('Upgrades', 'lkup');
  }
  $('menub').innerHTML = h + `<div class="act" style="flex-wrap:wrap">${btn}${B('Done', 'lkx')}</div>`;
  dlg('menu', true);
  const on = (id, f) => {
    const e = $(id);
    if (e) e.onclick = f;
  };
  on('lkx', () => dlg('menu', false));
  on('lkup', () => lkUI('up'));
  on('lkback', () => lkUI());
  on('lkc', () => {
    S.money += c;
    S.lkCash -= c;
    S.lkcTot = (S.lkcTot || 0) + c;
    lkSave();
    save();
    hud();
    snd(990, 0.2);
    setTimeout(() => snd(1320, 0.25), 140);
    toast(`You collect ${lkMoney(c)}.`, 2200);
    lkUI();
  });
  for (let i = 0; i < 2; i++)
    for (const k of Object.keys(LKT))
      on(`lkbuy_${i}_${k}`, () => {
        const T = LKT[k];
        if (S.money < T.cost) {
          toast(`You need ${lkMoney(T.cost)} for a ${T.n.toLowerCase()} batch.`, 2400);
          return;
        }
        const st = lkStats(k, S.lkUp[k]);
        S.money -= T.cost;
        S.lkB[i] = { t: k, l: st.d, d: st.d, r: st.pay / st.d };
        lkSave();
        lkShow();
        save();
        hud();
        snd(660, 0.12);
        setTimeout(() => snd(880, 0.15), 120);
        toast(
          `Your crew is ready to ${T.v}. The batch runs ${(st.d / 24).toFixed(1)} days. Step outside and back in to see them set up.`,
          3800,
        );
        lkUI();
      });
  for (const k of Object.keys(LKT))
    on('lu_' + k, () => {
      const n = S.lkUp[k],
        cost = LK_TIER_COST[n];
      if (S.money < cost) {
        toast(`You need ${lkMoney(cost)}.`, 2000);
        return;
      }
      S.money -= cost;
      S.lkUp[k] = n + 1;
      lkSave();
      save();
      hud();
      snd(880, 0.15);
      toast(`${LKTIER[k][n]} installed. Your next ${LKT[k].n.toLowerCase()} batch gets it.`, 3200);
      lkUI('up');
    });
  for (const k of Object.keys(LKB))
    on('lb_' + k, () => {
      const b = LKB[k];
      if (S.money < b.c) {
        toast(`You need ${lkMoney(b.c)}.`, 2000);
        return;
      }
      S.money -= b.c;
      S.lkUp[k] = 1;
      lkSave();
      save();
      hud();
      lkShow();
      snd(880, 0.15);
      toast(`${b.n}: done.`, 2400);
      lkUI('up');
    });
}
// ---- inside: one or two work areas, each showing its product and the upgrades you've bought for it
function lkWorker(shirt, pants, hair, skin) {
  const g = new T.Group(),
    q = new G(),
    f = tf(0, 0, 0, 0);
  q.box(f, -0.11, 0, 0, 0.18, 0.82, 0.2, pants);
  q.box(f, 0.11, 0, 0, 0.18, 0.82, 0.2, pants);
  q.box(f, 0, 0.8, 0, 0.48, 0.62, 0.28, shirt);
  q.box(f, 0, 1.45, 0, 0.26, 0.28, 0.26, skin);
  q.box(f, 0, 1.67, -0.04, 0.29, 0.1, 0.3, hair);
  for (const e of [-0.06, 0.06]) q.box(f, e, 1.6, 0.131, 0.035, 0.035, 0.01, '#222');
  g.add(q.mesh(mat));
  const arm = x => {
    const a = new T.Group(),
      aq = new G(),
      af = tf(0, 0, 0, 0);
    aq.box(af, 0, -0.56, 0, 0.13, 0.58, 0.18, shirt);
    aq.box(af, 0, -0.62, 0, 0.12, 0.1, 0.14, skin);
    a.add(aq.mesh(mat));
    a.position.set(x, 1.38, 0);
    g.add(a);
    return a;
  };
  return { g, aL: arm(-0.31), aR: arm(0.31) };
}
const LK_SK = ['#e7bd9b', '#c98f67', '#8a5a3c'];
function lkStation(q, f, ob, add, t, n, X, wid) {
  const glass = () => new T.MeshLambertMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.45 });
  if (t == 'w') {
    const rows = n >= 3 ? [-0.6, -2.4, -4.1] : [-0.9, -3.2],
      L = wid;
    for (const z of rows) {
      q.box(f, X, 0, z, L, 0.42, 0.7, n >= 2 ? '#e8e8e4' : '#5a3d26');
      ob(X, z, L / 2, 0.38);
      for (let x = X - L / 2 + 0.35; x <= X + L / 2 - 0.3; x += 0.75) {
        const h = 0.5 + Math.abs(Math.sin(x * 3 + z)) * 0.35 + (n >= 4 ? 0.12 : 0);
        q.box(f, x, 0.42, z, 0.06, h, 0.06, '#3f6b2a');
        q.box(f, x, 0.42 + h * 0.45, z, 0.42, 0.16, 0.42, '#4f8f34');
        q.box(f, x, 0.42 + h * 0.7, z, 0.32, 0.15, 0.32, '#5fa83e');
        q.box(f, x, 0.42 + h, z, 0.18, 0.18, 0.18, '#77c24b');
      }
      if (n >= 2) {
        q.box(f, X, 0.44, z + 0.42, L, 0.06, 0.06, '#f2f2f2');
        q.box(f, X - L / 2 - 0.3, 0, z, 0.5, 0.7, 0.5, '#2f6fe0');
      }
      const m = new T.Mesh(
        new T.PlaneGeometry(L - 0.4, n >= 1 ? 0.7 : 0.5),
        new T.MeshBasicMaterial({ color: n >= 1 ? 0xfff4e6 : 0xe6c6ff, side: T.DoubleSide }),
      );
      m.rotation.x = PI / 2;
      m.position.set(X, 3.2, z);
      room.add(m);
      q.box(f, X, 3.25, z, L - 0.2, 0.08, 0.8, '#333');
    }
    if (n >= 4)
      for (const zz of [-1.5, -3.5]) {
        q.box(f, X + L / 2 + 0.6, 1.8, zz, 0.12, 0.8, 0.8, '#555');
        q.box(f, X + L / 2 + 0.53, 1.8, zz, 0.02, 0.6, 0.6, '#222');
      }
    if (n >= 5) {
      for (const k of [0, 1, 2]) {
        q.box(f, X - L / 2 + 0.4 + k * 0.5, 0, -5.2 + 0.35, 0.32, 1.3, 0.32, '#2f8a4a');
        q.box(f, X - L / 2 + 0.4 + k * 0.5, 1.3, -5.2 + 0.35, 0.12, 0.15, 0.12, '#bbb');
      }
    }
    const a = add(lkWorker('#5b6b3a', '#2b2f36', '#2b2320', LK_SK[0]), X - L / 2 + 0.6, rows[0] - 0.9, PI / 2);
    const can = new G();
    can.box(tf(0, 0, 0, 0), 0, -0.75, 0.12, 0.22, 0.22, 0.3, '#3c8f4a');
    a.aR.add(can.mesh(mat));
    a.kind = 'water';
    a.x0 = X - L / 2 + 0.6;
    a.x1 = X + L / 2 - 0.6;
    add(lkWorker('#8a6a3a', '#3b4658', '#1a1410', LK_SK[1]), X, rows[1] - 0.85, 0).kind = 'trim';
    if (n >= 5)
      add(lkWorker('#3c5a3c', '#22262e', '#3a2a1a', LK_SK[2]), X + L / 4, rows[rows.length - 1] + 0.85, PI).kind =
        'trim';
  } else if (t == 'c') {
    const tb = (x, z) => {
      q.box(f, x, 0, z, 3.2, 0.85, 1.3, '#d9d6cf');
      q.box(f, x, 0.85, z, 3.3, 0.04, 1.4, '#f2f2f0');
      ob(x, z, 1.65, 0.7);
      for (let k = 0; k < 4; k++) {
        q.box(f, x - 1.1 + k * 0.7, 0.89, z - 0.2, 0.3, 0.06, 0.25, '#ffffff');
        q.box(f, x - 1.1 + k * 0.7 + 0.15, 0.89, z + 0.35, 0.12, 0.08, 0.08, '#e8eef8');
      }
    };
    tb(X, -2);
    if (n >= 1)
      for (const dx of [-1.3, 1.3]) {
        q.box(f, X + dx, 0.89, z0(-2) + 0.1, 0.3, 0.06, 0.3, '#2a2a2a');
        q.box(f, X + dx, 0.95, -2 + 0.1, 0.22, 0.01, 0.12, '#5fe08a');
      }
    if (n >= 2) {
      q.box(f, X + 1.9, 0, -2, 0.7, 1.1, 0.7, '#5d6168');
      q.box(f, X + 1.9, 1.1, -2, 0.6, 0.08, 0.5, '#2a2a2a');
      ob(X + 1.9, -2, 0.38, 0.38);
    }
    if (n >= 3) {
      tb(X, -4.1);
      add(lkWorker('#ececea', '#2b2f36', '#2b2320', LK_SK[2]), X + 0.6, -3.1, PI).kind = 'bag';
    }
    if (n >= 4) {
      q.box(f, X - 2.1, 0, -4.3, 0.9, 1.8, 0.9, '#4c545c');
      q.box(f, X - 2.1, 1.8, -4.3, 0.5, 0.4, 0.5, '#7a8288');
      ob(X - 2.1, -4.3, 0.48, 0.48);
    }
    if (n >= 5) {
      for (let i = 0; i < 8; i++)
        q.box(f, X + 1.6 + (i % 2) * 0.5, ((i / 2) | 0) * 0.18, -4.6, 0.45, 0.16, 0.36, '#c8b089');
      q.box(f, X + 2.2, 0, -3.2, 0.8, 0.8, 0.6, '#3a3a3a');
      q.box(f, X + 2.2, 0.8, -3.2, 0.5, 0.25, 0.4, '#2a5a2a');
    }
    add(lkWorker('#f0f0ee', '#2b2f36', '#1a1410', LK_SK[0]), X - 0.6, -1.2, PI).kind = 'cut';
    add(lkWorker('#d9d9d6', '#22262e', '#3a2a1a', LK_SK[1]), X + 0.6, -2.85, 0).kind = 'bag';
  } else if (t == 'm') {
    const liq = new T.MeshBasicMaterial({ color: 0x6fd8ff }),
      grn = new T.MeshBasicMaterial({ color: 0x8dff6a }),
      z = -2.2;
    q.box(f, X, 0, z, 3.6, 0.9, 1.2, '#9aa3aa');
    q.box(f, X, 0.9, z, 3.7, 0.04, 1.3, '#c4ccd2');
    ob(X, z, 1.85, 0.65);
    q.box(f, X - 1.2, 0.94, z, 0.5, 0.12, 0.5, '#222');
    q.box(f, X - 1.2, 1.02, z, 0.3, 0.02, 0.3, '#ff7a1a');
    for (let k = 0; k < 3; k++) {
      const b = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.3, 12), glass());
      b.position.set(X + 0.1 + k * 0.45, 1.09, z - 0.25);
      room.add(b);
      const l = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.16, 12), k == 1 ? grn : liq);
      l.position.set(X + 0.1 + k * 0.45, 1.02, z - 0.25);
      room.add(l);
    }
    const fl = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), glass());
    fl.position.set(X - 1.2, 1.3, z);
    room.add(fl);
    const fq = new T.Mesh(new T.SphereGeometry(0.17, 12, 8), liq);
    fq.position.copy(fl.position);
    room.add(fq);
    (LK.fl = LK.fl || []).push(fq);
    const nk = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.35, 8), glass());
    nk.position.set(X - 1.2, 1.62, z);
    room.add(nk);
    const pts = [
      [X - 1.2, 1.78, z],
      [X - 0.6, 1.95, z],
      [X + 0.1, 1.6, z - 0.25],
      [X + 0.1, 1.24, z - 0.25],
    ].map(p => new T.Vector3(...p));
    room.add(
      new T.Line(
        new T.BufferGeometry().setFromPoints(new T.CatmullRomCurve3(pts).getPoints(20)),
        new T.LineBasicMaterial({ color: 0xd8f4ff }),
      ),
    );
    q.box(f, X + 1.3, 0.94, z + 0.25, 0.6, 0.03, 0.4, '#7a8a96');
    for (let k = 0; k < 6; k++)
      q.box(f, X + 1.1 + (k % 3) * 0.18, 0.97, z + 0.15 + ((k / 3) | 0) * 0.18, 0.1, 0.04, 0.1, '#8fe3ff');
    if (n >= 1) {
      q.box(f, X, 2.3, z, 3.4, 0.6, 1.1, '#8a9298');
      q.box(f, X, 2.3, z + 0.56, 3.2, 0.4, 0.02, '#1b1f22');
      q.box(f, X + 1.5, 2.9, z, 0.25, 1.1, 0.25, '#8a9298');
    }
    if (n >= 2) {
      const v = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 1.6, 16), new T.MeshLambertMaterial({ color: 0xb8c0c6 }));
      v.position.set(X + 2.1, 0.8, -4.2);
      room.add(v);
      ob(X + 2.1, -4.2, 0.6, 0.6);
      q.box(f, X + 2.1, 1.6, -4.2, 0.3, 0.3, 0.3, '#666');
    }
    if (n >= 3) {
      q.box(f, X - 2.1, 0, -4.5, 0.9, 1.9, 0.45, '#6d6f73');
      ob(X - 2.1, -4.5, 0.48, 0.25);
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 3; k++) {
          const b = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.22, 8), glass());
          b.position.set(X - 2.4 + k * 0.3, 0.55 + r * 0.55, -4.4);
          room.add(b);
        }
    }
    if (n >= 4)
      for (let k = 0; k < 3; k++) {
        q.box(f, X - 0.6 + k * 0.65, 0, -4.6, 0.55, 1, 0.55, '#2f6fb0');
        q.box(f, X - 0.6 + k * 0.65, 1, -4.6, 0.58, 0.05, 0.58, '#1d4a7a');
      }
    const hz = (x, zz, h) => {
      const o = add(lkWorker('#e8c62a', '#e8c62a', '#e8c62a', '#e7bd9b'), x, zz, h);
      const m = new G();
      m.box(tf(0, 0, 0, 0), 0, 1.42, 0.14, 0.2, 0.16, 0.06, '#1b1b1b');
      m.box(tf(0, 0, 0, 0), 0, 1.36, 0.18, 0.1, 0.1, 0.06, '#444');
      o.g.add(m.mesh(mat));
      o.kind = 'stir';
    };
    hz(X - 0.4, -1.2, PI);
    hz(X + 0.4, -3.3, 0);
    if (n >= 5) hz(X + 1.4, -1.2, PI);
  }
}
function z0(v) {
  return v;
}
function lkEnter() {
  if (S.wanted) {
    toast('Not with the sheriff on you. Lose them first.', 2400);
    return;
  }
  const run = lkRun(),
    U = S.lkUp;
  S.place = 'lockup';
  S.mode = 'in';
  room.clear();
  LK.fl = [];
  const w = 14,
    d = 10,
    Hh = 4,
    q = new G(),
    f = tf(0, 0, 0, 0),
    obs = [],
    ob = (x, z, hw, hd) => obs.push([x, z, hw, hd]);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const x = -w / 2 + i,
        z = -d / 2 + j;
      q.quad([x, 0, z + 1], [x + 1, 0, z + 1], [x + 1, 0, z], [x, 0, z], (i + j) % 2 ? '#8a8a86' : '#93938f');
    }
  q.box(f, 0, Hh, 0, w, 0.1, d, '#6b6f73');
  const wall = '#9aa1a6';
  q.box(f, 0, 0, -d / 2 - 0.1, w, Hh, 0.2, wall);
  q.box(f, 0, 0, d / 2 + 0.1, w, Hh, 0.2, wall);
  q.box(f, -w / 2 - 0.1, 0, 0, 0.2, Hh, d, wall);
  q.box(f, w / 2 + 0.1, 0, 0, 0.2, Hh, d, wall);
  for (let x = -w / 2 + 0.4; x < w / 2; x += 0.8) q.box(f, x, 0, -d / 2 + 0.01, 0.06, Hh, 0.04, '#899096');
  q.box(f, 0, 0, d / 2 - 0.04, 1.2, 2.3, 0.08, '#55606a');
  q.box(f, -4, 0, d / 2 - 0.04, 4, 3.4, 0.06, '#9aa2a8');
  q.box(f, 4.6, 0, 3.6, 1.6, 0.76, 0.75, '#4a3424');
  q.box(f, 4.6, 0.76, 3.6, 1.7, 0.05, 0.8, '#2f2219');
  q.box(f, 4.6, 0.81, 3.45, 0.7, 0.45, 0.05, '#111');
  q.box(f, 4.6, 0.86, 3.42, 0.62, 0.36, 0.02, '#2f6fe0');
  q.box(f, 4.5, 0.81, 3.75, 0.45, 0.03, 0.15, '#222');
  q.box(f, 4.6, 0, 4.25, 0.45, 0.45, 0.45, '#333');
  ob(4.6, 3.6, 0.85, 0.42);
  if (U.cam) {
    q.box(f, 1.2, 3.4, d / 2 - 0.25, 0.3, 0.22, 0.3, '#2a2a2a');
    q.box(f, 1.2, 3.42, d / 2 - 0.42, 0.08, 0.08, 0.04, '#ff3030');
    q.box(f, 5.4, 1.1, 3.3, 0.5, 0.35, 0.05, '#111');
    q.box(f, 5.4, 1.12, 3.28, 0.44, 0.29, 0.01, '#3a5a3a');
  }
  const W = [],
    add = (o, x, z, h) => {
      o.g.position.set(x, 0, z);
      o.g.rotation.y = h || 0;
      room.add(o.g);
      W.push(o);
      return o;
    };
  if (run.length == 2) {
    q.box(f, -0.3, 0, -2.5, 0.1, 2.2, 4.6, '#7a8288');
    lkStation(q, f, ob, add, run[0].t, U[run[0].t], -3.6, 4.6);
    lkStation(q, f, ob, add, run[1].t, U[run[1].t], 3, 4.6);
  } else if (run.length == 1) {
    const t = run[0].t;
    if (t == 'w') lkStation(q, f, ob, add, t, U[t], -1.5, 8);
    else {
      lkStation(q, f, ob, add, t, U[t], -3, 0);
      lkStation(q, f, ob, add, t, U[t], 2.4, 0);
    }
  } else {
    q.box(f, -1, 0, -2, 3.2, 0.8, 1.2, '#7a5a3a');
    ob(-1, -2, 1.6, 0.6);
    for (const x of [-2, 0]) q.box(f, x, 0, -0.9, 0.45, 0.45, 0.45, '#333');
    add(lkWorker('#5b6470', '#2b2f36', '#1a1410', LK_SK[1]), -2, -0.9, PI).kind = 'idle';
    add(lkWorker('#7b5a3a', '#22262e', '#3a2a1a', LK_SK[2]), 0, -0.9, PI).kind = 'idle';
  }
  room.add(q.mesh(mat, 0, 0));
  room.add(new T.HemisphereLight(0x9098a8, 0x303034, 0.9));
  for (const [x, z] of [
    [-3, -2],
    [3, -2],
    [0, 2.5],
  ]) {
    const p = new T.PointLight(run.length && run[0].t == 'w' ? 0xf0d8ff : 0xe8ecff, 5, 10, 1.4);
    p.position.set(x, Hh - 0.4, z);
    room.add(p);
  }
  LK.W = W;
  LK.at = 0;
  RM = { w, d, obs, seats: [], clerk: new T.Object3D(), cx: 99, cz: 99 };
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = d / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  toast(
    run.length
      ? `Your crew is working: ${run.map(b => LKT[b.t].n.toLowerCase()).join(' and ')}. The computer by the door runs the business.`
      : 'Nobody’s working yet. Buy a batch on the computer by the door.',
    4200,
  );
}
function lkInTick(dt) {
  if (S.place != 'lockup' || !LK.W) return;
  LK.at += dt;
  const t = LK.at;
  for (let i = 0; i < LK.W.length; i++) {
    const o = LK.W[i],
      ph = t * 3 + i * 1.7;
    if (o.kind == 'water') {
      o.g.position.x = o.x0 + ((Math.sin(t * 0.35 + i) + 1) / 2) * (o.x1 - o.x0);
      o.aR.rotation.x = -1.1 + Math.sin(ph) * 0.15;
      o.aL.rotation.x = Math.sin(ph * 0.5) * 0.2;
    } else if (o.kind == 'trim') {
      o.aR.rotation.x = -1.3 + Math.sin(ph * 2.2) * 0.35;
      o.aL.rotation.x = -1.0 + Math.sin(ph * 2.2 + 1) * 0.2;
      o.g.rotation.y = (o.g.rotation.y > 1 ? PI : 0) + Math.sin(t * 0.4 + i) * 0.3;
    } else if (o.kind == 'bag' || o.kind == 'cut') {
      o.aR.rotation.x = -1.25 + Math.sin(ph * 2.6) * 0.3;
      o.aL.rotation.x = -1.25 + Math.cos(ph * 2.6) * 0.25;
      o.aR.rotation.z = Math.sin(ph * 1.3) * 0.15;
    } else if (o.kind == 'stir') {
      o.aR.rotation.x = -1.3 + Math.sin(ph * 1.8) * 0.12;
      o.aR.rotation.z = Math.cos(ph * 1.8) * 0.25;
      o.aL.rotation.x = -0.9;
    } else o.aR.rotation.x = -0.3 + Math.sin(ph * 0.5) * 0.1;
  }
  if (LK.fl) for (let k = 0; k < LK.fl.length; k++) LK.fl[k].scale.setScalar(0.92 + Math.sin(t * 6 + k) * 0.08);
}
function lkInAction() {
  const x = S.ix,
    z = S.iz;
  if (Math.hypot(x - 4.6, z - 3.6) < 1.5) return ['Use the computer', () => lkUI()];
  if (z > RM.d / 2 - 1.9 && Math.abs(x) < 1.6) return ['Leave the lockup', lkLeave];
  return null;
}
function lkLeave() {
  room.visible = false;
  room.clear();
  LK.W = null;
  LK.fl = null;
  S.mode = 'walk';
  S.place = null;
  world.visible = sky.visible = sun.visible = hemi.visible = true;
  const s = lkSpot(S.lockup);
  if (s && s.dx != null) {
    S.x = s.dx;
    S.z = s.dz;
    S.y = ground(S.x, S.z);
    S.yaw = s.r + PI;
  }
  S.pitch = 0;
}
function lkOffer() {
  if (!S.lockup || S.mode != 'walk') return null;
  const s = lkSpot(S.lockup);
  if (!s || s.dx == null || Math.hypot(S.x - s.dx, S.z - s.dz) > 2.6) return null;
  if (LK.raid)
    return ['Your lockup is being hit', () => toast('Take care of the crew hitting your lockup first.', 2200)];
  return visitDoor('lockup', S.lockup, [
    'Go into your lockup',
    () => {
      S.host = null;
      lkEnter();
    },
  ]);
}
// ---- production and raids
function lkCanRaid() {
  try {
    return (
      S.mode != 'title' &&
      !S.place &&
      (S.mode == 'walk' || S.mode == 'drive') &&
      !S.wanted &&
      !(RV && RV.on) &&
      CORN.st != 'hold' &&
      REAL.m != 5 &&
      !H.job &&
      !S.hLoot &&
      !(typeof BF != 'undefined' && BF.on) &&
      !(() => {
        const b = bhS();
        return b && b.job;
      })() &&
      S.place != 'vhall' &&
      lkRun().length > 0
    );
  } catch (e) {
    return false;
  }
}
function lkTick(dt) {
  if (!S.lockup || S.mode == 'title') {
    LK.lt = null;
    return;
  } // production runs on time actually played (1 game hour per real minute, the clock's normal speed), so sleeping or waiting to skip the clock doesn't speed up batches
  let d = Math.min(Math.max(0, dt), 0.5) / 60;
  LK.lt = S.t;
  if (d > 0) {
    S.lkH = (S.lkH || 0) + d;
    if (!S.lkNext) S.lkNext = S.lkH + 12 + Math.random() * 12;
    for (const b of S.lkB) {
      if (!(b.l > 0)) continue;
      const use = Math.min(d, b.l);
      S.lkCash = (S.lkCash || 0) + use * b.r;
      b.l -= use;
      if (b.l <= 0) {
        b.l = 0;
        lkShow();
        toast(
          `Your ${LKT[b.t].n.toLowerCase()} batch at ${lkSpot(S.lockup).n} is finished. Collect the money and restock.`,
          4500,
        );
        snd(660, 0.15);
      }
    }
  }
  // the raid clock only runs while something's producing: a fresh batch gets 12-24 minutes of play before the first chance of a raid
  if (!LK.raid && !lkRun().length) {
    if (!S.lkGr) S.lkGr = 12 + Math.random() * 12;
    S.lkNext = S.lkH + S.lkGr;
  } else S.lkGr = 0;
  if (!LK.raid && S.lkH >= S.lkNext && S.lkNext) {
    if (lkCanRaid()) {
      if (Math.random() < 0.4) lkRaidStart();
      S.lkNext = S.lkH + 18 + Math.random() * 16;
    } else S.lkNext = S.lkH + 1;
  }
  if (LK.raid) lkRaidTick(dt);
  LK.saveT -= dt;
  if (LK.saveT <= 0) {
    LK.saveT = 3;
    lkSave();
  }
}
function lkRaidStart() {
  const s = lkSpot(S.lockup);
  if (!s || s.dx == null) return;
  const gang = GANGS[1 + ((Math.random() * 2) | 0)],
    grp = { gang, yelled: 0, mission: 1 },
    foes = [];
  const nx = Math.sin(s.r),
    nz = Math.cos(s.r);
  for (let i = 0; i < 4; i++) {
    const fw = 1.8 + Math.random() * 2.6,
      sd = (i - 1.5) * 1.6 + (Math.random() - 0.5);
    let x = s.dx + nx * fw + nz * sd,
      z = s.dz + nz * fw - nx * sd;
    for (let k = 0; k < 8; k++) {
      const q = hit(x, z, 0.45, ground(x, z));
      if (!q[2]) break;
      x = q[0];
      z = q[1];
    }
    const f = addFoe(x, z, { x, z }, grp, false);
    f.noCar = 1;
    f.loot = 0;
    const wf = [givePipe, giveKnife, null][(Math.random() * 3) | 0];
    if (wf) wf(f);
    foePlace(f);
    foes.push(f);
  }
  const cam = S.lkUp.cam;
  LK.raid = { t: LK_RAID_T + (cam ? 60 : 0), foes, s };
  snd(200, 0.3, 'sawtooth', 0.07);
  setTimeout(() => snd(160, 0.3, 'sawtooth', 0.07), 300);
  toast(
    cam
      ? `Your cameras caught ${gang.n} rolling up on your lockup on ${s.n}! You’ve got a head start. Get over there.`
      : `${gang.n} are hitting your lockup on ${s.n}! Get over there and run them off before they make off with your supply.`,
    5200,
  );
}
function lkRaidEnd() {
  const r = LK.raid;
  if (!r) return;
  for (const f of r.foes) if (FOES.includes(f) && f.st != 'ko') foeRemove(f);
  LK.raid = null;
  const b = $('lkb');
  if (b) b.style.display = 'none';
  if (LK.gd) {
    LK.gd.ko = 0;
    LK.gd.hp = 100;
  }
  lkGuardPlace();
}
function lkGuardTick(dt, live) {
  const g = LK.gd;
  if (!g) return;
  if (g.ko) {
    g.m.rotation.x = lerp(g.m.rotation.x, -PI / 2, Math.min(1, dt * 6));
    return;
  }
  g.cd = Math.max(0, g.cd - dt);
  let tgt = null,
    bd = 30;
  for (const f of live) {
    const d = Math.hypot(f.x - g.x, f.z - g.z);
    if (d < bd) {
      bd = d;
      tgt = f;
    }
  }
  if (!tgt) return;
  const dx = tgt.x - g.x,
    dz = tgt.z - g.z,
    dd = Math.hypot(dx, dz) || 1;
  if (dd > 1.3) {
    g.x += (dx / dd) * Math.min(dd - 1.2, 4 * dt);
    g.z += (dz / dd) * Math.min(dd - 1.2, 4 * dt);
  } else if (!g.cd) {
    g.cd = 1;
    tgt.hp -= 15;
    try {
      foeBar(tgt);
    } catch (e) {}
    snd(180, 0.06, 'square', 0.05);
    if (tgt.hp <= 0) foeKO(tgt);
  }
  g.m.position.set(g.x, ground(g.x, g.z), g.z);
  g.m.rotation.y = Math.atan2(dx, dz);
  for (const f of live) {
    if (Math.hypot(f.x - g.x, f.z - g.z) < 1.7 && f.st != 'chase' && f.st != 'wind') {
      f.gcd = (f.gcd || 0) - dt;
      f.h = Math.atan2(g.x - f.x, g.z - f.z);
      if (f.gcd <= 0) {
        f.gcd = 1.4;
        g.hp -= 9;
        if (g.hp <= 0) {
          g.ko = 1;
          toast('Your guard went down! Get in there.', 2600);
          snd(140, 0.3, 'sawtooth', 0.06);
        }
      }
    }
  }
}
function lkRaidTick(dt) {
  const r = LK.raid;
  r.t -= dt;
  const live = r.foes.filter(f => f.st != 'ko');
  for (const f of live) {
    const q = hit(f.x, f.z, 0.4, f.y);
    if (q[2]) {
      f.x = q[0];
      f.z = q[1];
      foePlace(f);
    }
    if (Math.hypot(f.x - r.s.dx, f.z - r.s.dz) > 45) {
      f.x = r.s.dx + Math.sin(r.s.r) * 2.5;
      f.z = r.s.dz + Math.cos(r.s.r) * 2.5;
      f.st = 'home';
      foePlace(f);
    }
  }
  try {
    lkGuardTick(dt, live);
  } catch (e) {}
  if (!live.length) {
    lkRaidEnd();
    snd(990, 0.2);
    setTimeout(() => snd(1320, 0.25), 140);
    toast('Your lockup is safe. The crew that hit it is laid out.', 3600);
    return;
  }
  if (r.t <= 0) {
    const run = lkRun(),
      hit = run.length ? run[(Math.random() * run.length) | 0] : null;
    let lostH = 0;
    if (hit) {
      lostH = Math.min(hit.l, (hit.d || 72) * 0.33);
      hit.l = Math.max(0, hit.l - lostH);
      if (hit.l < 0.01) hit.l = 0;
    }
    lkSave();
    lkRaidEnd();
    lkShow();
    snd(200, 0.5, 'sawtooth', 0.08);
    toast(
      hit
        ? `Too late. They hit your lockup and ran off with ${lostH >= 24 ? (lostH / 24).toFixed(1).replace(/\.0$/, '') + ' day' + (lostH >= 48 ? 's' : '') : Math.round(lostH) + ' hours'} of ${LKT[hit.t].n.toLowerCase()} supply.${hit.l > 0 ? ' The rest of the batch is still going.' : ' That batch is gone. Restock it on the computer.'}`
        : 'Too late. They tossed your lockup, but there was nothing running to take.',
      5200,
    );
    return;
  }
  let b = $('lkb');
  if (!b) {
    b = document.createElement('div');
    b.id = 'lkb';
    b.style.cssText =
      'position:fixed;top:calc(env(safe-area-inset-top,0px) + 126px);left:12px;width:min(320px,calc(100vw - 154px));z-index:12;background:#2a0f24cc;color:#fff;border-radius:10px;padding:7px 10px;font:800 13px/1.2 system-ui,sans-serif;pointer-events:none';
    document.body.appendChild(b);
  }
  b.style.display = 'block';
  const m = Math.floor(r.t / 60),
    sec = Math.floor(r.t % 60);
  b.textContent =
    `Lockup raid on ${r.s.n} · ${m}:${String(sec).padStart(2, '0')} · ${live.length} left` +
    (LK.gd ? (LK.gd.ko ? ' · guard down' : ' · guard fighting') : '');
}
function lkMarks(o) {
  if (!S.lockup) return;
  const s = lkSpot(S.lockup);
  if (!s || s.dx == null) return;
  o.push([s.dx, s.dz, LK.raid ? 'Lockup raid!' : 'Your lockup', LK.raid ? '#e2412f' : '#8a4fd0']);
}
// McGuire offers the three spots when you hold his corner, and lets you move later
function lkChoose(show, B, head) {
  const cur = S.lockup;
  show(
    `<h2>The Realist</h2>${head}<p>“It’s a little warehouse. You put people in it to grow weed, cut and bag coke, or cook meth. You buy the supplies on the computer inside and they work it. Weed’s cheap, meth costs the most, but put money into upgrades and any of ’em can pay.”</p><p>“Other crews will try to hit it. If they get in, they run off with part of whatever you’ve got cooking. Keep your eyes open. Pick your spot.”</p>`,
    LKS.map(s => B(s.n + (s.big ? ' (bigger)' : '') + (cur == s.k ? ' (yours)' : ''), 'lk' + s.k, cur ? 0 : 1)).join(
      '',
    ) + (cur ? B('Keep it where it is', 'rx', 1) : ''),
  );
  for (const s of LKS)
    $('lk' + s.k).onclick = () => {
      const was = S.lockup;
      S.lockup = s.k;
      if (!was) {
        S.lkCash = 0;
        S.lkH = 0;
        S.lkNext = 12 + Math.random() * 12;
      }
      if (LK.raid) lkRaidEnd();
      lkSave();
      lkShow();
      realSave();
      save();
      dlg('menu', false);
      snd(880, 0.15);
      toast(`Your lockup is on ${s.n}. It’s marked on your map. Go buy your first batch.`, 3600);
    };
  if (cur) $('rx').onclick = () => dlg('menu', false);
}
// account sync for the lockup: upgrades never go down; batches and money waiting come from whichever device saved last
function lkCloudOut() {
  return {
    u: S.lkUp,
    b: S.lkB.map(b => ({ t: b.t, l: +(+b.l).toFixed(2), d: b.d, r: +(+b.r).toFixed(3) })),
    c: +(S.lkCash || 0).toFixed(2),
    ts: S.lkTs || 0,
  };
}
function lkCloudIn(d) {
  if (!d || typeof d != 'object') return;
  let ch = 0;
  const u = d.u && typeof d.u == 'object' ? d.u : {};
  for (const k of ['w', 'c', 'm']) {
    const n = Math.min(5, Math.max(0, u[k] | 0));
    if (n > (S.lkUp[k] | 0)) {
      S.lkUp[k] = n;
      ch = 1;
    }
  }
  for (const k of ['cam', 'guard', 'crew'])
    if (u[k] && !S.lkUp[k]) {
      S.lkUp[k] = 1;
      ch = 1;
    }
  if ((+d.ts || 0) > (S.lkTs || 0)) {
    S.lkB = Array.isArray(d.b)
      ? d.b
          .filter(b => b && LKT[b.t])
          .slice(0, 2)
          .map(b => ({ t: b.t, l: Math.max(0, +b.l || 0), d: +b.d || 72, r: Math.max(0, +b.r || 0) }))
      : [];
    S.lkCash = Math.max(0, +d.c || 0);
    S.lkTs = +d.ts;
    ch = 1;
  }
  if (ch) {
    try {
      localStorage.gtaLock = JSON.stringify(
        Object.assign(JSON.parse(localStorage.gtaLock || '{}'), { ts: S.lkTs, c: S.lkCash, b: S.lkB, u: S.lkUp }),
      );
    } catch (e) {}
    try {
      lkShow();
    } catch (e) {}
  }
}
