// Wanted level, pursuit, roadblocks, arrests

// ---- sheriff: wanted level, pursuit, roadblocks, arrests
const cops = [];
S.wanted = 0;
S.evade = 0;
let rbT = 0,
  copSpawnT = 0;
function copMesh() {
  const g = carMesh('sedan', '#f2f2f0'),
    q = new G(),
    f = tf(0, 0, 0, 0);
  q.box(f, 0, 0.42, 0, 1.84, 0.34, 2.2, '#1b1b1d');
  q.box(f, 0, 1.36, -0.2, 1.2, 0.16, 0.36, '#333');
  const lb = new G();
  lb.box(f, -0.32, 1.52, -0.2, 0.5, 0.16, 0.32, '#ff2a2a');
  lb.box(f, 0.32, 1.52, -0.2, 0.5, 0.16, 0.32, '#2a5bff');
  const lm = new T.MeshBasicMaterial({ vertexColors: true }),
    L1 = lb.mesh(lm, 0);
  g.add(q.mesh(mat, 0), L1);
  g.userData.lights = L1;
  const tx = sign(g, 'SHERIFF', 0, 0.62, 0, PI / 2, 1.6, 0.3, { bg: '#f2f2f0', fg: '#14201a', em: 0.2 });
  tx.position.set(0.93, 0.62, 0);
  tx.rotation.y = PI / 2;
  const t2 = sign(g, 'SHERIFF', 0, 0.62, 0, -PI / 2, 1.6, 0.3, { bg: '#f2f2f0', fg: '#14201a', em: 0.2 });
  t2.position.set(-0.93, 0.62, 0);
  t2.rotation.y = -PI / 2;
  return g;
}
// sets your stars; heat from a heist is shared with the crew
function setWanted(n, why) {
  const before = S.wanted;
  applyWanted(n, why);
  if (!CR.echo && crewOn() && S.hw && S.wanted > before) crewEv('heat', S.wanted);
}
function applyWanted(n, why) {
  n = clamp(n, 0, 4);
  if (n > 0 && (n > S.wanted || !S.spotted)) {
    S.search = 0;
    S.lsT = 0;
    S.spotted = 0;
    S.respT = 0;
    S.seen = false;
    S.seeT = 0;
    S.lkx = S.x;
    S.lkz = S.z;
  }
  if (n > S.wanted) {
    S.wanted = n;
    S.evade = 0;
    toast((why ? why + ' ' : '') + 'The sheriff is coming!', 3200);
    snd(700, 0.3, 'sawtooth', 0.06);
    setTimeout(() => snd(520, 0.3, 'sawtooth', 0.06), 300);
  }
  hud();
}
// deputies see you within 140 m (40 m for a parked roadblock) unless a building is in the way; while they're searching, only within 70 m. Up close they always see you.
const SEARCH_T = [0, 12, 18, 25, 32];
{
  const st = document.createElement('style');
  st.textContent = '.wblink{animation:wblink .9s steps(1) infinite}@keyframes wblink{50%{opacity:.15}}';
  document.head.appendChild(st);
}
function copSees(c) {
  const dx = S.x - c.x,
    dz = S.z - c.z,
    d = Math.hypot(dx, dz);
  if (d < 15) return true;
  const R = c.block ? 40 : S.search ? 85 : 140;
  if (d > R) return false;
  const y = (S.car ? S.car.y : S.y) + 1.2,
    n = Math.ceil(d / 1.5);
  for (let i = 1; i < n; i++) {
    const k = i / n;
    if (hit(c.x + dx * k, c.z + dz * k, 0.05, y)[2]) return false;
  }
  return true;
}
function spawnCop() {
  let best = null;
  for (let t = 0; t < 40; t++) {
    const a = Math.random() * PI * 2,
      r = S.spotted ? 200 + Math.random() * 90 : 120 + Math.random() * 80,
      x = S.x + Math.sin(a) * r,
      z = S.z + Math.cos(a) * r;
    if (x < g.x0 + 40 || z < g.z0 + 40 || x > g.x0 + (g.nx - 1) * g.dx - 40 || z > g.z0 + (g.nz - 1) * g.dx - 40)
      continue;
    const n = nearRoad(x, z);
    if (!n || n[1] > 2) continue;
    const [ax, az, bx, bz] = n[0],
      [, u] = segD(x, z, ax, az, bx, bz),
      px = lerp(ax, bx, u),
      pz = lerp(az, bz, u);
    if (tri(px, pz) < 1) continue;
    if (cars.concat(traffic).some(o => o.x != null && Math.hypot(o.x - px, o.z - pz) < 6)) continue;
    best = [px, pz];
    break;
  }
  if (!best) return;
  const m = copMesh();
  world.add(m);
  const c = {
    k: 'sedan',
    m,
    x: best[0],
    z: best[1],
    y: ground(...best),
    h: Math.atan2(S.x - best[0], S.z - best[1]),
    v: 0,
    stuck: 0,
    rev: 0,
    cop: 1,
  };
  cops.push(c);
  place(c);
}
function roadblock() {
  const c = S.car;
  if (!c || Math.abs(c.v) < 8) return;
  const s1 = Math.sin(c.h),
    c1 = Math.cos(c.h),
    X = c.x + s1 * 140,
    Z = c.z + c1 * 140,
    n = nearRoad(X, Z);
  if (!n || n[1] > 3) return;
  const [ax, az, bx, bz] = n[0],
    [, u] = segD(X, Z, ax, az, bx, bz),
    px = lerp(ax, bx, u),
    pz = lerp(az, bz, u),
    rh = Math.atan2(bx - ax, bz - az) + PI / 2,
    nx = Math.sin(rh),
    nz = Math.cos(rh);
  for (const o of [-1.6, 1.6]) {
    const m = copMesh();
    world.add(m);
    const r = {
      k: 'sedan',
      m,
      x: px + nx * o * 1.4,
      z: pz + nz * o * 1.4,
      y: 0,
      h: rh + (o > 0 ? 0.25 : -0.25),
      v: 0,
      cop: 1,
      block: 1,
      life: 40,
    };
    r.y = ground(r.x, r.z);
    cops.push(r);
    place(r);
  }
  toast('Roadblock ahead!', 2200);
}
function clearCops() {
  S.search = 0;
  S.lsT = 0;
  S.spotted = 0;
  S.respT = 0;
  S.seen = false;
  S.seeT = 0;
  for (const c of cops) world.remove(c.m);
  cops.length = 0;
  S.wanted = 0;
  S.evade = 0;
  hud();
}
function arrest() {
  S.caughtT = performance.now();
  aidTellRiders();
  const dsF = (() => {
    try {
      return dsJobLive();
    } catch (e) {
      return false;
    }
  })();
  if (dsF) BK.failing = 1;
  try {
    dsLose('The sheriff took the bag.');
  } catch (e) {}
  try {
    if (BF.on && bfOnBarge()) {
      S.bust = 0;
      BF.cgHold = 0;
      return;
    }
  } catch (e) {}
  try {
    if (BF.on) {
      const m = crewMember();
      if (BF.towing || BF.tow === MP.sid) bfDropTow();
      bfClean();
      if (crewOn()) crewEv('bff', m ? 'b' : 1);
      setTimeout(
        () =>
          toast(
            m
              ? 'You got busted, so the barge job fell apart for your whole crew.'
              : 'The barge job fell apart. Your setups are still good: try it again another night.',
            5000,
          ),
        3500,
      );
    }
  } catch (e) {}
  try {
    if (S.evid) {
      S.evid = 0;
      S.evc = 0;
      realSave();
      setTimeout(() => toast('The sheriff took McGuire’s bag. It’s going back in the evidence locker.', 4000), 2600);
    }
    cornFail('You got busted.');
  } catch (e) {}
  const onJob = S.hLoot > 0 && H.job,
    hw = (!!S.hw || onJob) && !S.crimeOther,
    took = hw ? '' : gearConfiscate(),
    fine = hw ? 0 : Math.min(2000, Math.max(Math.min(S.money, 20), Math.round(S.money * 0.2)));
  S.money -= fine;
  S.heistCash = 0;
  S.hLoot = 0;
  S.hot = 0;
  try {
    if (onJob) {
      H.van = 1;
      H.drill = 1;
      H.dhot = 0;
      H.cs = H.cs.map(() => 1);
      heistSave();
      try {
        invEnd();
        respClear();
      } catch (e) {}
      setTimeout(() => {
        if (H.job && !VAN.o) vanSpawn();
      }, 800);
    } else if (H.dhot) {
      H.drill = 0;
      H.dhot = 0;
      heistSave();
    }
  } catch (e) {}
  if (TRK) TRK.alarmT = 0;
  if (S.drugs) {
    S.drugs = 0;
    drugSave();
  }
  if (S.rdrugs) {
    S.rdrugs = 0;
    realSave();
  }
  save();
  if (S.mode == 'drive') {
    const o = S.car;
    o.v = 0;
    S.mode = 'walk';
    S.car = null;
  }
  if (S.mode == 'train') S.mode = 'walk';
  if (S.mode == 'ride') {
    S.mode = 'walk';
    S.ride = null;
  }
  clearCops();
  S.x = -252;
  S.z = -108;
  S.y = ground(S.x, S.z);
  [S.x, S.z] = hit(S.x, S.z, 0.5, S.y);
  S.yaw = PI;
  S.pitch = 0;
  for (let i = 0; i < 3; i++) setTimeout(() => snd(600, 0.2, 'square', 0.05), i * 260);
  $('heistb').innerHTML =
    `<h2>Busted</h2><p>${onJob && hw ? 'The Lawrence County Sheriff caught you, but they couldn’t pin the job on you, so there’s no fine and you keep your gear. The money from the job is gone. Your setups are still done, so you only have to pull the break-in again: the van is back at your place and Jeremy slipped you another drill.' : hw ? 'The Lawrence County Sheriff caught you, but they couldn’t pin the job on you, so there’s no fine and you keep your gear. Anything you were carrying from the job is gone.' + (H.job ? ' Pick it back up from your planning board or talk to Jeremy.' : '') : `The Lawrence County Sheriff caught you and fined you ${money(fine)}.`}${took} You’re out front of the Village Hall.</p><div class="act"><button id="hgo" class="p">Okay</button></div>`;
  dlg('heist', true);
  $('hgo').onclick = () => dlg('heist', false);
  hud();
  if (dsF) bkFailMine('b');
}
let siren = null,
  sg = null;
function sirenOn(v) {
  if (!AC) return;
  if (!siren) {
    try {
      siren = AC.createOscillator();
      siren.type = 'square';
      const lp = AC.createBiquadFilter();
      lp.frequency.value = 1800;
      sg = AC.createGain();
      sg.gain.value = 0;
      siren.connect(lp).connect(sg).connect(AC.destination);
      siren.start();
    } catch (e) {
      return;
    }
  }
  sg.gain.value = v;
  siren.frequency.value = 650 + Math.sin(performance.now() * 0.006) * 170;
}

// road graph so deputies follow real streets
let NAV = null;
function navBuild() {
  const id = new Map(),
    P = [],
    A = [],
    grid = new Map(),
    k = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2);
  const node = (x, z) => {
    const q = k(x, z);
    let i = id.get(q);
    if (i == null) {
      i = A.length;
      id.set(q, i);
      P.push(x, z);
      A.push([]);
      const g = key(Math.floor(x / 30) + 500, Math.floor(z / 30) + 500);
      grid.has(g) ? grid.get(g).push(i) : grid.set(g, [i]);
    }
    return i;
  };
  for (const r of D.roads) {
    if (r.t == 'pedestrian') continue;
    const [q] = resample(r.p, 12);
    let pv = -1;
    for (const [x, z] of q) {
      const i = node(x, z);
      if (pv >= 0 && pv != i) {
        const d = Math.hypot(P[2 * i] - P[2 * pv], P[2 * i + 1] - P[2 * pv + 1]);
        A[pv].push(i, d);
        A[i].push(pv, d);
      }
      pv = i;
    }
  }
  NAV = { P, A, grid };
}
function navNear(x, z) {
  const { P, grid } = NAV;
  let b = -1,
    bd = 1e9;
  for (let r = 0; r < 4 && b < 0; r++)
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        const l = grid.get(key(Math.floor(x / 30) + 500 + i, Math.floor(z / 30) + 500 + j));
        if (l)
          for (const n of l) {
            const d = Math.hypot(P[2 * n] - x, P[2 * n + 1] - z);
            if (d < bd) {
              bd = d;
              b = n;
            }
          }
      }
  return b;
}
function navPath(a, b) {
  const { P, A } = NAV,
    N = A.length,
    gS = new Float64Array(N).fill(1e18),
    pr = new Int32Array(N).fill(-1),
    h = [],
    bx = P[2 * b],
    bz = P[2 * b + 1];
  gS[a] = 0;
  h.push([0, a]);
  let it = 0;
  const push = e => {
      h.push(e);
      let i = h.length - 1;
      while (i) {
        const p = (i - 1) >> 1;
        if (h[p][0] <= h[i][0]) break;
        [h[p], h[i]] = [h[i], h[p]];
        i = p;
      }
    },
    pop = () => {
      const t = h[0],
        l = h.pop();
      if (h.length) {
        h[0] = l;
        let i = 0;
        for (;;) {
          const L = 2 * i + 1,
            R = L + 1;
          let m = i;
          if (L < h.length && h[L][0] < h[m][0]) m = L;
          if (R < h.length && h[R][0] < h[m][0]) m = R;
          if (m == i) break;
          [h[m], h[i]] = [h[i], h[m]];
          i = m;
        }
      }
      return t;
    };
  h.length = 0;
  push([0, a]);
  while (h.length && it++ < 40000) {
    const [, u] = pop();
    if (u == b) break;
    const e = A[u];
    for (let j = 0; j < e.length; j += 2) {
      const v = e[j],
        nd = gS[u] + e[j + 1];
      if (nd < gS[v]) {
        gS[v] = nd;
        pr[v] = u;
        push([nd + Math.hypot(P[2 * v] - bx, P[2 * v + 1] - bz), v]);
      }
    }
  }
  if (pr[b] < 0 && a != b) return null;
  const out = [];
  for (let v = b; v >= 0 && v != a; v = pr[v]) out.push(v);
  return out.reverse();
}
function police(dt) {
  if (S.mode == 'title') return;
  try {
    if (rideDelegated()) {
      sirenOn(0);
      return;
    }
  } catch (e) {}
  try {
    if (bkChaseSlave(dt)) return;
  } catch (e) {
    console.warn('crew chase', e);
  }
  if (!NAV) navBuild();
  if (!S.wanted) {
    try {
      if (BK.out) {
        if (BK.loot > 0 && S.mode != 'in' && BK.drop && BK.pmiss) dsPay();
        else if (!(BK.loot > 0)) {
          BK.out = 0;
          dsBar();
        }
      }
    } catch (e) {}
    S.hw = 0;
    S.crimeOther = 0;
    try {
      if (H.dhot) {
        H.dhot = 0;
        heistSave();
        toast('You got away with the drill.', 2600);
      }
    } catch (e) {}
  }
  S.ramCD = Math.max(0, (S.ramCD || 0) - dt);
  if (S.wanted > 0) {
    const hot = bkHot(),
      want = S.wanted + (S.wanted >= 3 ? 1 : 0) + (hot ? 2 : 0);
    copSpawnT -= dt;
    if (cops.filter(c => !c.block).length < want && copSpawnT <= 0) {
      spawnCop();
      copSpawnT = hot ? 1.5 : 4;
      if (S.wanted >= 4 && !cops.some(c => c.int)) {
        const nc = cops[cops.length - 1];
        if (nc && !nc.block) makeInterceptor(nc);
      }
    }
    if (!S.search && S.wanted >= 2 && S.mode == 'drive') {
      rbT -= dt;
      if (rbT <= 0) {
        roadblock();
        rbT = S.wanted >= 3 ? 18 : 30;
      }
    }
    S.seeT = (S.seeT || 0) - dt;
    if (S.seeT <= 0) {
      S.seeT = 0.25;
      S.seen = S.mode != 'in' && (cops.some(copSees) || cgSees());
      if (!S.seen) {
        const BT = bkChaseTargets();
        if (BT && BT.some(t => !t.me && cops.some(c => copSeesAt(c, t.x, t.z, t.y)))) S.seen = true;
      }
    }
    // track which way you're heading, so a search starts out in that direction
    {
      const vx = (S.x - (S.ppx ?? S.x)) / Math.max(dt, 1e-3),
        vz = (S.z - (S.ppz ?? S.z)) / Math.max(dt, 1e-3);
      if (Math.hypot(vx, vz) < 80) {
        S.pvx = lerp(S.pvx || 0, vx, 0.1);
        S.pvz = lerp(S.pvz || 0, vz, 0.1);
      }
      S.ppx = S.x;
      S.ppz = S.z;
    }
    if (S.seen) {
      S.spotted = 1;
      S.lkx = S.x;
      S.lkz = S.z;
      S.lkvx = S.pvx || 0;
      S.lkvz = S.pvz || 0;
      S.lsT = 0;
      if (S.search) {
        S.search = 0;
        toast('They spotted you!', 1800);
        snd(700, 0.2, 'sawtooth', 0.05);
        hud();
      }
    } else if (!S.spotted) {
      S.respT = (S.respT || 0) + dt;
      S.lkx = S.x;
      S.lkz = S.z;
      S.lkvx = S.pvx || 0;
      S.lkvz = S.pvz || 0;
      if (S.respT > 30) {
        S.spotted = 1;
        S.lsT = 99;
      }
    } // responding: dispatch knows where you are
    else {
      S.lsT = (S.lsT || 0) + dt;
      if (!S.search && S.lsT > (bkHot() ? 25 : 10)) {
        S.search = 1;
        S.srT = 0;
        for (const c of cops) c.sp = null;
        toast('They lost sight of you. Stay out of view.', 2400);
        hud();
      }
    }
    if (S.mode == 'in') {
      S.lsT = 0;
      S.search = 0;
      S.spotted = 1;
      const e = ents.find(e => e.id == S.place);
      S.inStage = e ? [e.ox + e.nx * 6, e.oz + e.nz * 6, e.nz, -e.nx] : null;
    } else S.inStage = null;
    if (S.search) {
      S.srT += dt;
      if (bkHot()) S.srT = Math.min(S.srT, 8);
      if (S.srT > SEARCH_T[S.wanted]) {
        clearCops();
        S.search = 0;
        S.lsT = 0;
        toast('The sheriff gave up the search. You’re in the clear.', 3500);
        snd(880, 0.2);
        return;
      }
    }
    let near = 1e9;
    let tx = S.x + (S.car ? Math.sin(S.car.h) * S.car.v * 0.5 : 0),
      tz = S.z + (S.car ? Math.cos(S.car.h) * S.car.v * 0.5 : 0);
    {
      let wet = false;
      try {
        wet = bfOnBarge() || (S.car && isBoat(S.car)) || copWet(tx, tz);
      } catch (e) {}
      if (wet) {
        S.shoreT = (S.shoreT || 0) - dt;
        if (S.shoreT <= 0 || !S.shore) {
          S.shoreT = 1.5;
          const n = navShore(tx, tz);
          S.shore = n >= 0 ? [NAV.P[2 * n], NAV.P[2 * n + 1]] : null;
        }
        if (S.shore) {
          tx = S.shore[0];
          tz = S.shore[1];
        }
      } else S.shore = null;
    }
    const BKT = (() => {
        try {
          return bkChaseTargets();
        } catch (e) {
          return null;
        }
      })(),
      GR = bkGraceCops();
    for (const c of cops) {
      const d = Math.hypot(S.x - c.x, S.z - c.z);
      c.hitT = Math.max(0, (c.hitT || 0) - dt);
      near = Math.min(near, d);
      if (c.block) continue;
      if (GR) {
        let dm = d;
        if (BKT) for (const t of BKT) dm = Math.min(dm, Math.hypot(t.x - c.x, t.z - c.z));
        if (dm < 22) {
          c.v = Math.max(0, c.v - 35 * dt);
          continue;
        }
      }
      let gx = tx,
        gz = tz;
      c.pdT = null;
      if (BKT && BKT.length && !S.search) {
        let bt = null,
          bd = 1e9;
        for (const t of BKT) {
          const dd = Math.hypot(t.x - c.x, t.z - c.z);
          if (dd < bd) {
            bd = dd;
            bt = t;
          }
        }
        if (bt && !bt.me) {
          gx = bt.x;
          gz = bt.z;
          c.pdT = bd;
        }
      }
      if (S.search) {
        c.spT = (c.spT || 0) - dt;
        if (!c.sp || c.spT <= 0 || Math.hypot(c.sp[0] - c.x, c.sp[1] - c.z) < 12) {
          const vl = Math.hypot(S.lkvx || 0, S.lkvz || 0),
            run = Math.min(vl * Math.min(S.srT, 4), 40),
            px = S.lkx + (vl ? S.lkvx / vl : 0) * run,
            pz = S.lkz + (vl ? S.lkvz / vl : 0) * run,
            cx = lerp(px, S.x, 0.6),
            cz = lerp(pz, S.z, 0.6),
            a = Math.random() * PI * 2,
            r = (0.3 + Math.random() * 0.7) * Math.min(12 + S.srT * 3, 50);
          c.sp = [cx + Math.sin(a) * r, cz + Math.cos(a) * r];
          if (copWet(c.sp[0], c.sp[1])) {
            const n = navShore(c.sp[0], c.sp[1]);
            if (n >= 0) c.sp = [NAV.P[2 * n], NAV.P[2 * n + 1]];
          }
          c.spT = 6;
          c.path = null;
          c.rp = 0;
        }
        gx = c.sp[0];
        gz = c.sp[1];
      }
      if (S.inStage) {
        if (c.stg == null) c.stg = S.stgN = (S.stgN | 0) + 1;
        const o = ((c.stg % 4) - 1.5) * 6.5;
        gx = S.inStage[0] + S.inStage[2] * o;
        gz = S.inStage[1] + S.inStage[3] * o;
      }
      const GX = gx,
        GZ = gz,
        dg = Math.hypot(GX - c.x, GZ - c.z);
      c.losT = (c.losT || 0) - dt;
      if (c.losT <= 0) {
        c.losT = 0.35;
        const was = c.blk;
        c.blk = dg <= 60 && losBlocked(c.x, c.z, GX, GZ, c.y);
        if (c.blk && !was) c.rp = 0;
        if (c.path)
          for (let k = 0; k < 3 && c.pi < c.path.length - 1; k++) {
            const n = c.path[c.pi + 1];
            if (
              Math.hypot(NAV.P[2 * n] - c.x, NAV.P[2 * n + 1] - c.z) < 45 &&
              !losBlocked(c.x, c.z, NAV.P[2 * n], NAV.P[2 * n + 1], c.y)
            )
              c.pi++;
            else break;
          }
      }
      if (c.fp > 0) c.fp -= dt;
      const detour = c.blk || c.fp > 0;
      if (dg > 45 || detour) {
        c.rp = (c.rp || 0) - dt;
        if (c.rp <= 0 || !c.path) {
          c.rp = 2.5;
          const a = detour ? navNearVis(c.x, c.z, c.y) : navNear(c.x, c.z),
            b2 = detour ? navNearVis(GX, GZ, c.y) : navNear(GX, GZ);
          c.path = a >= 0 && b2 >= 0 ? navPath(a, b2) : null;
          c.pi = 0;
          if (c.path && dg < 250 && !detour) {
            let L = Math.hypot(NAV.P[2 * c.path[0]] - c.x, NAV.P[2 * c.path[0] + 1] - c.z);
            for (let k = 1; k < c.path.length; k++)
              L += Math.hypot(
                NAV.P[2 * c.path[k]] - NAV.P[2 * c.path[k - 1]],
                NAV.P[2 * c.path[k] + 1] - NAV.P[2 * c.path[k - 1] + 1],
              );
            if (L > 2.2 * dg) c.path = null;
          }
        }
        if (c.path && c.pi < c.path.length) {
          let n = c.path[c.pi];
          while (c.pi < c.path.length - 1 && Math.hypot(NAV.P[2 * n] - c.x, NAV.P[2 * n + 1] - c.z) < 9) {
            c.pi++;
            n = c.path[c.pi];
          }
          gx = NAV.P[2 * n];
          gz = NAV.P[2 * n + 1];
        }
      }
      if (c.detT > 0) {
        c.detT -= dt;
        gx = c.det[0];
        gz = c.det[1];
        if (Math.hypot(gx - c.x, gz - c.z) < 4) c.detT = 0;
      }
      let want = Math.atan2(gx - c.x, gz - c.z),
        dh = Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h));
      if (c.rev > 0) {
        c.rev -= dt;
        c.v = Math.max(c.v - 30 * dt, -7);
        dh = -dh;
      } else {
        const cn = nearRoad(c.x, c.z),
          vmax =
            (cn && cn[1] < 1.5
              ? 24 + Math.min(S.wanted, 3) * 5 + (S.wanted > 3 ? 3 : 0)
              : [0, 23.7, 26.8, 29.1, 31][S.wanted] || 31) * (c.int ? 1.45 : 1),
          tv = S.search
            ? vmax * 0.75 * (Math.abs(dh) > 1.1 ? 0.45 : 1)
            : S.car && !S.car.wreck && d < 16
              ? c.hitT > 0 || S.ramCD > 0
                ? Math.max(0, Math.abs(S.car.v) - (c.hitT > 0 ? 8 : 4))
                : Math.min(vmax, Math.abs(S.car.v) + 9)
              : d < 10
                ? Math.min(vmax, (S.car ? Math.abs(S.car.v) : 0) + 3)
                : vmax * (Math.abs(dh) > 1.1 ? 0.45 : 1);
        c.v += clamp(
          ((S.shore && !S.search && dg < 12) || (S.inStage && dg < 4)
            ? 0
            : c.pdT != null && c.pdT < 12
              ? Math.min(tv, 9)
              : tv) - c.v,
          -18 * dt,
          (c.int ? 15 : 9) * dt,
        );
      }
      try {
        spkCop(c, dt);
      } catch (e) {}
      c.h += clamp(dh, -2.2 * dt, 2.2 * dt) * (Math.abs(c.v) > 1 ? 1 : 0) * Math.sign(c.v || 1);
      const ox = c.x,
        oz = c.z;
      c.x += Math.sin(c.h) * c.v * dt;
      c.z += Math.cos(c.h) * c.v * dt;
      let bump = false;
      for (const q of [1.5, -1.5]) {
        const X = c.x + Math.sin(c.h) * q,
          Z = c.z + Math.cos(c.h) * q,
          [hx, hz, hh] = hit(X, Z, 1, c.y);
        if (hh) {
          c.x += hx - X;
          c.z += hz - Z;
          bump = true;
        }
      }
      rbBump(c, dt);
      if (scooterBump(c, 1)) bump = true;
      if (c.ghT > 0) c.ghT -= dt;
      for (const p of traffic.concat(cars, cops, TRK ? [TRK] : [], RV.cars || [], RAT.cars || [])) {
        if (p == c || p == S.car || p.x == null || (p.m && !p.m.visible) || c.ghT > 0) continue;
        const pen = carPen(c, KINDS[c.k] || KINDS.sedan, p);
        if (pen && Math.abs((p.y || c.y) - c.y) < 3) {
          c.x += pen[0];
          c.z += pen[1];
          bump = true;
          c.vb = 1;
          if (p.s != null) p.v *= 0.5;
        }
      }
      if (ground(c.x, c.z, c.y + 0.8) < -0.9 || (copWet(c.x, c.z) && !copWet(ox, oz))) {
        c.x = ox;
        c.z = oz;
        bump = true;
      }
      if (bump) {
        c.v *= 0.6;
        c.stuck += dt;
        if (c.stuck > 0.8 && c.vb) {
          c.stuck = 0;
          c.vb = 0;
          c.ghT = 3;
          c.rev = 0;
        } else if (c.stuck > 0.8) {
          c.rev = 1.1;
          c.stuck = 0;
          c.stk = (c.stk || 0) + 1;
          c.stkT = 8;
          c.fp = 6;
          c.rp = 0;
          if (c.stk >= 2 || !c.path) copDetour(c, GX, GZ);
          if (c.stk >= 2) {
            c.ghT = 4;
            c.rev = 0;
          }
        }
      } else {
        c.stuck = Math.max(0, c.stuck - dt);
        c.vb = 0;
      }
      if (c.stkT > 0) {
        c.stkT -= dt;
        if (c.stkT <= 0) c.stk = 0;
      }
      if (d > 420) {
        c.x = ox;
        world.remove(c.m);
        c.dead = 1;
        continue;
      }
      place(c);
    }
    for (let i = cops.length - 1; i >= 0; i--) {
      const c = cops[i];
      if (c.block) {
        c.life -= dt;
        if (c.life < 0) c.dead = 1;
      }
      if (c.dead) {
        world.remove(c.m);
        cops.splice(i, 1);
      }
    }
    const lit = ((performance.now() / 180) | 0) % 2;
    for (const c of cops) {
      const l = c.m.userData.lights;
      if (l) l.visible = !!lit || c.block;
    }
    // busted: slow or on foot with a deputy right there
    const spd = S.car ? Math.abs(S.car.v) : 0;
    if (near < 7 && spd < 3 && S.mode != 'in' && S.mode != 'ride' && !(S.car && !S.car.wreck) && !bkGrace()) {
      S.bust = (S.bust || 0) + dt;
      if (S.bust > 2.2) {
        S.bust = 0;
        arrest();
        return;
      }
    } else S.bust = 0;
    // losing them
    sirenOn(Math.max(near < 160 ? (S.search ? 0.012 : 0.025) * (1 - near / 160) : 0, cgSiren()));
  } else if (cops.length) {
    for (const c of cops) world.remove(c.m);
    cops.length = 0;
    sirenOn(cgSiren());
  } else sirenOn(cgSiren());
}
