// Mission 3: The Rat

// ---- mission 3, "The Rat": follow Ty Combs from his corner to a meet with a deputy behind the Family Dollar, without being seen.
// Then scare him out of town ($800) or bring him to The Realist ($1,500). Getting spotted makes Ty run: catch him or the job resets.
// Progress through the job is kept on this device (gtaRat), and the ending you picked also rides along with the cloud story.
const RAT = {
  st: '',
  meter: 0,
  lost: 0,
  watch: 0,
  look: 0,
  nextLook: 16,
  losT: 0,
  los: true,
  out: '',
  cars: [],
  ghosts: new Map(),
  saveT: 0,
};
const RAT_S = { x: -209, z: -102 },
  RAT_M = { x: -219.5, z: 96 },
  RAT_C = { x: -213, z: 104 },
  RAT_W = [-203, 97];
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
// keep a walking spot on the shoulder/sidewalk instead of the road surface
function ratSide(x, z, want, k) {
  if ((k | 0) < 3) {
    const r = ratSide1(x, z, want);
    if (r[0] != x || r[1] != z) return ratSide(r[0], r[1], want, (k | 0) + 1);
  }
  return [x, z];
}
function ratSide1(x, z, want) {
  const n = nearRoad(x, z);
  if (!n || n[1] >= want - 0.05) return [x, z];
  const [ax, az, bx, bz] = n[0],
    [, u] = segD(x, z, ax, az, bx, bz),
    px = lerp(ax, bx, u),
    pz = lerp(az, bz, u);
  let dx = x - px,
    dz = z - pz,
    l = Math.hypot(dx, dz);
  if (l < 0.01) {
    dx = -(bz - az);
    dz = bx - ax;
    l = Math.hypot(dx, dz) || 1;
  }
  return [px + (dx / l) * want, pz + (dz / l) * want];
}
function ratMesh() {
  const g = new T.Group();
  g.add(fitBody({ top: 'hood_k', shoes: 'snk_w', hc: '#1d1612', sk: '#6b4630', drd: 1, noLegs: 1 }));
  const legs = [];
  for (const x of [-0.11, 0.11]) {
    const p = new T.Group();
    p.position.set(x, 0.82, 0);
    const q = new G(),
      f = tf(0, 0, 0, 0);
    q.box(f, 0, -0.82, 0, 0.18, 0.82, 0.2, '#1e1f24');
    q.box(f, 0, -0.82, 0.03, 0.2, 0.11, 0.28, '#e9e9e6');
    q.box(f, 0, -0.82, 0.03, 0.21, 0.035, 0.29, '#f4f4f2');
    p.add(q.mesh(mat));
    g.add(p);
    legs.push(p);
  }
  g.userData.legs = legs;
  const t = label('Ty', '#7a3d00');
  t.scale.multiplyScalar(0.45);
  t.position.y = 2.15;
  g.add(t);
  return g;
}
function ratAnim(g, spd, dt) {
  const L = g.userData.legs;
  g.userData.ph = (g.userData.ph || 0) + dt * spd * 3.2;
  const a = Math.min(0.75, spd * 0.22) * Math.sin(g.userData.ph);
  if (L) {
    L[0].rotation.x = a;
    L[1].rotation.x = -a;
  }
}
function ratClear(keep) {
  if (RAT.ty) world.remove(RAT.ty);
  for (const c of RAT.cars) world.remove(c.m);
  if (RAT.dep) world.remove(RAT.dep);
  if (RAT.ring) world.remove(RAT.ring);
  if (RAT.proj) {
    world.remove(RAT.proj.m);
    RAT.proj = null;
  }
  try {
    dodgeUI(false);
  } catch (e) {}
  Object.assign(RAT, {
    met: false,
    thT: 2.5,
    st: '',
    ty: null,
    cars: [],
    car: null,
    dep: null,
    ring: null,
    meter: 0,
    lost: 0,
    watch: 0,
    look: 0,
    path: null,
    pi: 0,
    run: null,
    trip: 0,
    runT: 0,
    wait: 0,
    walkOff: null,
  });
  if (!keep) ratStore(true);
  ratBar();
}
function ratStore(wipe) {
  try {
    if (wipe || REAL.m != 5) {
      localStorage.removeItem('gtaRat');
      return;
    }
    localStorage.gtaRat = JSON.stringify({
      st: RAT.st,
      pi: RAT.pi | 0,
      out: RAT.out || '',
      x: +(RAT.x || 0).toFixed(1),
      z: +(RAT.z || 0).toFixed(1),
    });
  } catch (e) {}
}
function ratLoad() {
  try {
    return JSON.parse(localStorage.gtaRat || 'null');
  } catch (e) {
    return null;
  }
}
function ratBar() {
  let b = $('ratbar');
  if (!b) {
    b = document.createElement('div');
    b.id = 'ratbar';
    b.style.cssText =
      'position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);z-index:6;width:min(320px,46vw);min-width:220px;background:#fffdf5ee;border-radius:12px;padding:7px 12px 9px;box-shadow:0 3px 12px #0005;font:800 13px Overpass,Arial,sans-serif;color:#14201a;display:none;text-align:center;pointer-events:none';
    b.innerHTML =
      '<div id="ratbt"></div><div style="height:9px;border-radius:5px;background:#ddd5bd;margin-top:5px;overflow:hidden"><div id="ratbf" style="height:100%;width:0;background:#e69b00"></div></div>';
    document.body.appendChild(b);
    const st = document.createElement('style');
    st.textContent =
      '@media (orientation:portrait) and (max-width:700px){#ratbar{top:calc(env(safe-area-inset-top) + 126px)!important;left:12px!important;transform:none!important;width:calc(100vw - 154px)!important;min-width:0!important;font-size:12px!important}}';
    document.head.appendChild(st);
  }
  const on = REAL.m == 5 && ['walk', 'meet', 'corner'].includes(RAT.st);
  b.style.display = on ? 'block' : 'none';
  if (!on) return;
  $('ratbt').textContent =
    S.wanted > 0
      ? 'Ty won’t move with the sheriff around. Lose your stars.'
      : RAT.st == 'meet'
        ? RAT.watch > 0
          ? 'Keep watching…'
          : 'Get inside the circle where you can see Ty'
        : RAT.st == 'corner'
          ? 'Ty is on his corner. Hang back.'
          : RAT.lost > 3
            ? `Don’t lose him! ${Math.max(0, 15 - RAT.lost) | 0}s`
            : 'Ty’s suspicion';
  const f = $('ratbf');
  f.style.width = Math.min(100, RAT.meter) + '%';
  f.style.background = RAT.meter > 70 ? '#c8321e' : '#e69b00';
}
function ratRoute() {
  if (!NAV) navBuild();
  const a = navNear(RAT_S.x, RAT_S.z),
    b = navNear(RAT_M.x, RAT_M.z),
    p = navPath(a, b) || [],
    P = NAV.P,
    pts = [];
  for (const i of p) pts.push(ratSide(P[2 * i], P[2 * i + 1], 6));
  const L = pts[pts.length - 1] || [RAT_S.x, RAT_S.z];
  if (losBlocked(L[0], L[1], RAT_M.x, RAT_M.z, ground(RAT_M.x, RAT_M.z))) pts.push(RAT_W);
  pts.push([RAT_M.x, RAT_M.z]);
  return pts;
}
function ratBuild(sv) {
  ratClear(true);
  RAT.ty = ratMesh();
  world.add(RAT.ty);
  RAT.path = ratRoute();
  {
    let k = 0;
    for (; k < 5 && k < RAT.path.length - 2; k++) {
      const n = nearRoad(RAT.path[k][0], RAT.path[k][1]);
      if (!n || n[1] >= 5) break;
    }
    RAT.start = k;
  }
  RAT.pi = RAT.start + 1;
  [RAT.x, RAT.z] = RAT.path[RAT.start];
  RAT.h = RAT.th = 0;
  // the deputy's cruiser (solid, in the car collision list) and the deputy standing at it
  const m = copMesh();
  world.add(m);
  const c = {
    k: 'sedan',
    m,
    x: RAT_C.x,
    z: RAT_C.z,
    h: Math.atan2(RAT_M.x - RAT_C.x, RAT_M.z - RAT_C.z) + Math.PI / 2,
    y: ground(RAT_C.x, RAT_C.z),
    v: 0,
    hp: 100,
    rat: 1,
  };
  place(c);
  RAT.car = c;
  RAT.cars.push(c);
  const dep = person('#6b5a3a', '#2a2018');
  {
    const s = Math.sin(c.h),
      co = Math.cos(c.h);
    dep.position.set(c.x - co * 1.3 + s * 0.4, ground(c.x, c.z), c.z + s * 1.3 + co * 0.4);
  }
  world.add(dep);
  RAT.dep = dep;
  dep.rotation.y = Math.atan2(RAT_M.x - dep.position.x, RAT_M.z - dep.position.z);
  const ring = new T.Mesh(
    new T.RingGeometry(14.8, 15.4, 60),
    new T.MeshBasicMaterial({
      color: 0xffc61a,
      transparent: true,
      opacity: 0.55,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(RAT_M.x, ground(RAT_M.x, RAT_M.z) + 0.12, RAT_M.z);
  ring.visible = false;
  world.add(ring);
  RAT.ring = ring;
  RAT.st = 'corner';
  RAT.meter = 0;
  RAT.lost = 0;
  RAT.watch = 0;
  RAT.nextLook = 14;
  RAT.out = '';
  RAT.resume = 'walk';
  if (sv) {
    if (sv.st == 'walk' || sv.st == 'corner') {
      RAT.pi = Math.max(1, Math.min(RAT.path.length - 1, sv.pi | 0));
      [RAT.x, RAT.z] = RAT.path[RAT.pi - 1];
    } else if (sv.st == 'meet') {
      RAT.pi = RAT.path.length;
      RAT.x = RAT_M.x;
      RAT.z = RAT_M.z;
      RAT.resume = 'meet';
    } else if (sv.st == 'choice' || sv.st == 'run' || sv.st == 'saw' || sv.st == 'bolt') {
      RAT.x = sv.x || RAT_M.x;
      RAT.z = sv.z || RAT_M.z;
      RAT.st = sv.st == 'bolt' ? 'bolt' : 'choice';
      RAT.met = true;
      RAT.wait = sv.st == 'bolt' ? 1 : 0;
      ratDepLeave(true);
    } else if (sv.st == 'carry') {
      RAT.st = 'carry';
      RAT.x = S.x + 1.5;
      RAT.z = S.z;
      ratDepLeave(true);
    }
  }
  ratPlace();
  ratStore();
}
function ratPlace() {
  const y = ground(RAT.x, RAT.z);
  RAT.ty.position.set(RAT.x, y - (RAT.trip > 0 ? 0.35 : 0), RAT.z);
  RAT.ty.rotation.y = RAT.h;
  RAT.ty.rotation.x = RAT.trip > 0 ? 0.5 : 0;
}
function ratTurn(dt, k) {
  RAT.h += angD(RAT.th, RAT.h) * Math.min(1, dt * (k || 7));
}
// step toward a point, sliding around buildings and walls
function ratStep(tx, tz, spd, dt) {
  const dx = tx - RAT.x,
    dz = tz - RAT.z,
    d = Math.hypot(dx, dz);
  if (d < 0.05) return d;
  const s = Math.min(d, spd * dt);
  let nx = RAT.x + (dx / d) * s,
    nz = RAT.z + (dz / d) * s;
  const q = hit(nx, nz, 0.35, ground(nx, nz));
  RAT.x = q[0];
  RAT.z = q[1];
  RAT.th = Math.atan2(dx, dz);
  return d;
}
function ratFail(msg) {
  toast(msg, 4200);
  snd(200, 0.3, 'sawtooth', 0.06);
  ratClear();
}
function ratSpotted(msg) {
  RAT.st = 'run';
  RAT.run = null;
  RAT.runT = 0;
  RAT.trip = 0;
  RAT.ring.visible = false;
  toast(msg || 'Ty spotted you! He’s running. Catch him!', 3200);
  snd(660, 0.15);
  setTimeout(() => snd(880, 0.2), 160);
  ratStore();
}
// Ty throws bottles while he runs: dodge (Space / tap) or step aside, or get slowed down for a bit
function ratThrow() {
  const tx = S.x,
    tz = S.z,
    sx = RAT.x,
    sz = RAT.z,
    sy = ground(sx, sz) + 1.4,
    ty = ground(tx, tz) + 1.2;
  const q = new G(),
    f = tf(0, 0, 0, 0);
  q.box(f, 0, -0.12, 0, 0.08, 0.24, 0.08, '#3f6b2a');
  q.box(f, 0, 0.12, 0, 0.04, 0.08, 0.04, '#2f4f1f');
  const m = q.mesh(mat);
  m.position.set(sx, sy, sz);
  world.add(m);
  RAT.proj = { m, sx, sz, sy, tx, tz, ty, t: 0, T: 0.95, dodged: false, px: S.x, pz: S.z, vx: 0, vz: 0 };
  RAT.th = Math.atan2(tx - sx, tz - sz);
  snd(300, 0.08, 'square', 0.05);
  dodgeUI(true);
}
function dodgeUI(on) {
  let b = $('dodgeb');
  if (!b) {
    b = document.createElement('button');
    b.id = 'dodgeb';
    b.type = 'button';
    b.textContent = 'Dodge!';
    b.style.cssText =
      'display:none;position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 30%);transform:translateX(-50%);z-index:7;padding:14px 26px;border-radius:999px;font:900 22px Overpass,Arial,sans-serif;background:#ffc61a;color:#14201a;box-shadow:inset 0 0 0 3px #14201a,0 4px 14px #0007';
    const go = e => {
      e.preventDefault();
      e.stopPropagation();
      ratDodge();
    };
    b.addEventListener('pointerdown', go);
    document.body.appendChild(b);
    addEventListener('keydown', e => {
      if (e.code == 'Space' && RAT.proj && !RAT.proj.dodged && S.mode == 'walk') {
        e.preventDefault();
        ratDodge();
      }
    });
  }
  b.textContent = matchMedia('(pointer:coarse)').matches ? 'Dodge!' : 'Dodge! (Space)';
  b.style.display = on ? 'block' : 'none';
}
function ratDodge() {
  const p = RAT.proj;
  if (!p || p.dodged) return;
  p.dodged = true;
  dodgeUI(false);
  snd(700, 0.06);
  const a = Math.atan2(p.tx - p.sx, p.tz - p.sz) + Math.PI / 2,
    s = Math.random() < 0.5 ? 1 : -1;
  const q = hit(S.x + Math.sin(a) * s * 1.4, S.z + Math.cos(a) * s * 1.4, 0.4, S.y);
  S.x = q[0];
  S.z = q[1];
}
function ratProjTick(dt) {
  const p = RAT.proj;
  if (!p) return;
  p.t += dt;
  const k = Math.min(1, p.t / p.T);
  // the bottle tracks you for most of its flight, leading where you're running; a late sidestep or the dodge still beats it
  if (dt > 0) {
    const a = Math.min(1, dt * 8);
    p.vx += ((S.x - p.px) / dt - p.vx) * a;
    p.vz += ((S.z - p.pz) / dt - p.vz) * a;
    p.px = S.x;
    p.pz = S.z;
  }
  if (!p.dodged && k < 0.62 && S.mode == 'walk') {
    const rem = p.T - p.t,
      sp = Math.hypot(p.vx, p.vz),
      c = sp > 9 ? 9 / sp : 1;
    p.tx = S.x + p.vx * c * rem;
    p.tz = S.z + p.vz * c * rem;
    p.ty = ground(p.tx, p.tz) + 1.2;
  }
  p.m.position.set(lerp(p.sx, p.tx, k), lerp(p.sy, p.ty, k) + Math.sin(k * Math.PI) * 1.6, lerp(p.sz, p.tz, k));
  p.m.rotation.x += dt * 14;
  if (k >= 1) {
    world.remove(p.m);
    RAT.proj = null;
    dodgeUI(false);
    if (!p.dodged && S.mode == 'walk' && Math.hypot(S.x - p.tx, S.z - p.tz) < 1.8) {
      S.slowT = 2.6;
      snd(150, 0.2, 'square', 0.12);
      S.shake = Math.min(0.5, (S.shake || 0) + 0.25);
      toast('The bottle smacks you. You’re slowed down!', 1600);
    } else snd(900, 0.05);
  }
}
function ratRunStep(dt) {
  RAT.runT += dt;
  if (RAT.trip > 0) {
    RAT.trip -= dt;
    return;
  }
  const spd = RAT.runT < 10 ? 7 : RAT.runT < 20 ? 5.6 : 4.4,
    away = Math.atan2(RAT.x - S.x, RAT.z - S.z),
    y0 = ground(RAT.x, RAT.z);
  if (!RAT.run || Math.hypot(RAT.run[0] - RAT.x, RAT.run[1] - RAT.z) < 4) {
    let best = null;
    for (const da of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2.2, -2.2]) {
      const a = away + da,
        x = RAT.x + Math.sin(a) * 28,
        z = RAT.z + Math.cos(a) * 28;
      if (ground(x, z) < 0.5) continue;
      if (!losBlocked(RAT.x, RAT.z, x, z, y0)) {
        best = [x, z];
        break;
      }
    }
    RAT.run = best || [RAT.x + Math.sin(away) * 20, RAT.z + Math.cos(away) * 20];
  }
  const ox = RAT.x,
    oz = RAT.z;
  ratStep(RAT.run[0], RAT.run[1], spd, dt);
  RAT.h = RAT.th;
  if (ground(RAT.x, RAT.z) < 0.3) {
    RAT.x = ox;
    RAT.z = oz;
    RAT.run = null;
  }
  RAT.rsT = (RAT.rsT || 0) + dt;
  if (RAT.rsT > 1) {
    if (Math.hypot(RAT.x - (RAT.rsx ?? RAT.x + 9), RAT.z - (RAT.rsz ?? RAT.z + 9)) < 1.4) {
      RAT.trip = 3;
      RAT.run = null;
      toast('Ty trips and goes down. Grab him!', 2200);
    }
    RAT.rsT = 0;
    RAT.rsx = RAT.x;
    RAT.rsz = RAT.z;
  }
}
function ratOffer() {
  if (REAL.m != 5 || !RAT.ty || S.mode != 'walk') return null;
  const d = Math.hypot(S.x - RAT.x, S.z - RAT.z);
  if (RAT.st == 'choice' && d < 4) return ['Deal with Ty', ratChoice];
  if ((RAT.st == 'run' || RAT.st == 'bolt') && d < 2.4)
    return [
      'Grab Ty',
      () => {
        if (RAT.st == 'bolt') {
          RAT.st = 'carry';
          toast('You’ve got Ty. He’s coming with you. Take him to The Realist on Memorial Street.', 4200);
          snd(990, 0.15);
          ratStore();
        } else {
          RAT.st = 'choice';
          ratChoice();
        }
      },
    ];
  return null;
}
function ratChoice() {
  RAT.st = 'choice';
  RAT.ring.visible = false;
  RAT.th = Math.atan2(S.x - RAT.x, S.z - RAT.z);
  ratStore();
  $('menub').innerHTML =
    `<h2>Ty</h2><p>Ty backs up with his hands up. “Bro, bro, it ain’t like that! They were gonna lock me up! I didn’t have a choice!”</p><p>What do you do?</p>
 <div class="act"><button id="rts" style="background:#ece6d4">Tell him to get out of Coal Grove</button><button id="rtb" class="p">Take him to The Realist</button></div>`;
  $('rts').onclick = () => {
    dlg('menu', false);
    ratWalkOff();
    toast(
      'Ty pulls his hood up and walks off down the street. You won’t see him around here again. Tell The Realist what happened.',
      4600,
    );
  };
  $('rtb').onclick = () => {
    dlg('menu', false);
    RAT.st = 'bolt';
    RAT.run = null;
    RAT.runT = 0;
    RAT.wait = 0;
    toast('“Nah, nah, nah!” Ty bolts. Catch him!', 3000);
    snd(660, 0.15);
    ratStore();
  };
  dlg('menu', true);
}
function ratWalkOff() {
  RAT.st = 'scared';
  RAT.out = 'scare';
  RAT.run = null;
  RAT.walkOff = null;
  if (!NAV) navBuild();
  const a = navNear(RAT.x, RAT.z);
  let best = null;
  for (let t = 0; t < 40 && !best; t++) {
    const ang = Math.random() * PI * 2,
      x = RAT.x + Math.sin(ang) * 320,
      z = RAT.z + Math.cos(ang) * 320,
      g = navNear(x, z);
    if (g >= 0 && g != a) {
      const p = navPath(a, g);
      if (p && p.length > 4) best = p;
    }
  }
  RAT.walkOff = best ? best.map(i => ratSide(NAV.P[2 * i], NAV.P[2 * i + 1], 6)) : null;
  RAT.pi = 0;
  ratStore();
}
// the deputy gets in and the cruiser drives off on the roads, then it's gone
function ratDepLeave(now) {
  if (RAT.dep) {
    world.remove(RAT.dep);
    RAT.dep = null;
  }
  const c = RAT.car;
  if (!c) return;
  if (now) {
    world.remove(c.m);
    RAT.cars.splice(RAT.cars.indexOf(c), 1);
    RAT.car = null;
    return;
  }
  c.leaveT = 0;
  c.buy = 1;
  c.pre = losBlocked(c.x, c.z, -198.2, 62.8, c.y) ? RAT_W.slice() : null;
  c.v = 9;
  rvPath(c, 350, 600);
}
function ratCarTick(dt) {
  const c = RAT.car;
  if (!c || c.leaveT == null) return;
  c.leaveT += dt;
  if (c.leaveT < 1.2) return;
  if (c.pre) {
    const dx = c.pre[0] - c.x,
      dz = c.pre[1] - c.z,
      d = Math.hypot(dx, dz);
    if (d < 2) c.pre = null;
    else {
      c.x += (dx / d) * c.v * dt;
      c.z += (dz / d) * c.v * dt;
      c.h += angD(Math.atan2(dx, dz), c.h) * Math.min(1, dt * 4);
    }
  } else if (c.path && !c.gone) {
    c.v = Math.min(16, c.v + dt * 4);
    rvDrive(c, dt);
  }
  c.y = ground(c.x, c.z);
  place(c);
  if (c.gone || c.leaveT > 45 || (c.leaveT > 8 && Math.hypot(c.x - S.x, c.z - S.z) > 220)) {
    world.remove(c.m);
    RAT.cars.splice(RAT.cars.indexOf(c), 1);
    RAT.car = null;
  }
}
function ratTick(dt) {
  ratGhosts(dt);
  if (S.slowT > 0) S.slowT -= dt;
  ratProjTick(dt);
  if (REAL.m != 5) {
    if (RAT.st || RAT.ty) ratClear();
    return;
  }
  if (!RAT.st && !RAT.ty && RAT.out != 'scare') {
    const sv = ratLoad();
    if (sv && sv.out == 'scare') {
      RAT.out = 'scare';
      return;
    }
    const d0 = Math.hypot(S.x - RAT_S.x, S.z - RAT_S.z),
      near =
        sv && sv.st && sv.st != 'corner'
          ? Math.hypot(S.x - (sv.x || RAT_M.x), S.z - (sv.z || RAT_M.z)) < 300 || sv.st == 'carry'
          : false;
    if (S.mode != 'title' && (d0 < 300 || near)) {
      ratBuild(sv && sv.st ? sv : null);
    }
    ratBar();
    return;
  }
  if (!RAT.ty) {
    ratBar();
    return;
  }
  RAT.saveT -= dt;
  if (RAT.saveT <= 0) {
    RAT.saveT = 2;
    ratStore();
  }
  ratCarTick(dt);
  const d = Math.hypot(S.x - RAT.x, S.z - RAT.z),
    heat = S.wanted > 0;
  if (RAT.st == 'corner') {
    RAT.th = Math.atan2(
      (RAT.path[RAT.pi] || [RAT.x, RAT.z + 1])[0] - RAT.x,
      (RAT.path[RAT.pi] || [RAT.x, RAT.z + 1])[1] - RAT.z,
    );
    ratTurn(dt);
    ratAnim(RAT.ty, 0, dt);
    ratPlace();
    if (d < 70 && !heat) {
      RAT.st = RAT.resume || 'walk';
      if (RAT.st == 'meet') {
        RAT.met = true;
        RAT.meetT = 0;
        RAT.ring.visible = true;
      }
      toast(
        RAT.st == 'meet'
          ? 'Ty’s meeting the deputy behind the Family Dollar. Get where you can see them.'
          : 'That’s Ty, in the black hoodie with the dreads. Follow him, but keep your distance.',
        4200,
      );
      ratStore();
    } else if (d > 420) ratClear(true);
    ratBar();
    return;
  }
  const watching = RAT.st == 'walk' || RAT.st == 'meet';
  if (watching) {
    RAT.losT -= dt;
    if (RAT.losT <= 0) {
      RAT.losT = 0.25;
      RAT.los = !losBlocked(RAT.x, RAT.z, S.x, S.z, ground(RAT.x, RAT.z));
    }
    // clipping him with your car blows it
    if (S.mode == 'drive' && S.car && Math.abs(S.car.v) > 3 && d < 2.2)
      return ratSpotted('You clipped Ty with your car! He’s running. Catch him!');
    const fwd = Math.atan2(S.x - RAT.x, S.z - RAT.z),
      off = Math.abs(angD(fwd, RAT.h)),
      mt = RAT.st == 'meet',
      facingBack = RAT.look > 0 && Math.abs(angD(RAT.h, RAT.th)) < 0.5;
    let up = 0;
    if (d < (mt ? 7 : 6)) up += 60;
    else if (!mt && d < 14 && RAT.los) up += 22;
    if (facingBack && RAT.los && d < 40 && off < 1.2) up += d < 20 ? (mt ? 35 : 50) : 28;
    RAT.meter = up ? Math.min(100, RAT.meter + up * dt) : Math.max(0, RAT.meter - 14 * dt);
    if (RAT.meter >= 100) {
      ratSpotted();
      ratBar();
      return;
    }
    if (!heat) {
      RAT.lost = d > 70 ? RAT.lost + dt : Math.max(0, RAT.lost - dt * 2);
      if (RAT.lost > 15) return ratFail('You lost Ty. He’s back on his corner. Try again.');
    }
  }
  if (RAT.st == 'walk') {
    if (heat) {
      RAT.look = 0;
      ratTurn(dt);
      ratAnim(RAT.ty, 0, dt);
      ratPlace();
      ratBar();
      return;
    }
    RAT.nextLook -= dt;
    if (RAT.look > 0) {
      RAT.look -= dt;
      if (RAT.look <= 0) RAT.th = RAT.h + Math.PI;
    } else if (RAT.nextLook <= 0) {
      RAT.look = 2.2;
      RAT.nextLook = 15 + Math.random() * 12;
      RAT.th = RAT.h + Math.PI;
    }
    let moving = false;
    if (RAT.look <= 0) {
      const w = RAT.path[RAT.pi];
      if (!w) {
        RAT.st = 'meet';
        RAT.met = true;
        RAT.meetT = 0;
        RAT.ring.visible = true;
        RAT.th = Math.atan2(RAT.car ? RAT.car.x - RAT.x : 1, RAT.car ? RAT.car.z - RAT.z : 0);
        toast(
          'Ty stops behind the Family Dollar. A deputy is waiting by his cruiser. Get where you can see them.',
          4600,
        );
        ratStore();
      } else {
        if (ratStep(w[0], w[1], 3.3, dt) < 1.2) RAT.pi++;
        moving = true;
      }
    }
    ratTurn(dt, RAT.look > 0 ? 5 : 9);
    ratAnim(RAT.ty, moving ? 3.3 : 0, dt);
    ratPlace();
    ratBar();
    return;
  }
  if (RAT.st == 'meet') {
    if (!heat) RAT.meetT += dt;
    RAT.nextLook -= dt;
    const toCar = RAT.car ? Math.atan2(RAT.car.x - RAT.x, RAT.car.z - RAT.z) : RAT.h;
    if (RAT.look > 0) {
      RAT.look -= dt;
      if (RAT.look <= 0) RAT.th = toCar;
    } else if (RAT.nextLook <= 0) {
      RAT.look = 2.2;
      RAT.nextLook = 9 + Math.random() * 8;
      RAT.th = RAT.h + Math.PI;
    } else RAT.th = toCar;
    // you have to actually see him: inside the circle and nothing in the way
    if (Math.hypot(S.x - RAT_M.x, S.z - RAT_M.z) < 15.4 && RAT.los) RAT.watch += dt;
    if (RAT.watch >= 5) {
      RAT.st = 'saw';
      RAT.ring.visible = false;
      ratStore();
      toast('Ty hands the deputy an envelope and points down the street, toward Memorial. He’s a rat.', 4200);
      snd(330, 0.25);
      setTimeout(() => {
        if (RAT.st == 'saw') {
          ratDepLeave(false);
          ratChoice();
        }
      }, 3200);
    } else if (RAT.meetT > 45)
      return ratFail('The deputy drove off before you saw anything. Ty’s back on his corner. Try again.');
    ratTurn(dt, 5);
    ratAnim(RAT.ty, 0, dt);
    ratPlace();
    ratBar();
    return;
  }
  if (RAT.st == 'saw' || RAT.st == 'choice') {
    if (RAT.st == 'choice') RAT.th = Math.atan2(S.x - RAT.x, S.z - RAT.z);
    ratTurn(dt);
    ratAnim(RAT.ty, 0, dt);
    ratPlace();
    ratBar();
    return;
  }
  if (RAT.st == 'run' || RAT.st == 'bolt') {
    if (RAT.wait) {
      if (d < 25) RAT.wait = 0;
      else {
        ratAnim(RAT.ty, 0, dt);
        ratPlace();
        return;
      }
    }
    ratRunStep(dt);
    RAT.thT = (RAT.thT ?? 2.5) - dt;
    if (RAT.thT <= 0 && !RAT.proj && RAT.trip <= 0 && S.mode == 'walk' && d > 4 && d < 24) {
      RAT.thT = 3 + Math.random() * 2.5;
      ratThrow();
    }
    ratAnim(RAT.ty, RAT.trip > 0 ? 0 : 5, dt);
    ratPlace();
    RAT.lost = d > 90 ? RAT.lost + dt : 0;
    if (RAT.lost > 6) return ratFail('Ty got away. He’ll be back on his corner. Try again.');
    ratBar();
    return;
  }
  if (RAT.st == 'scared') {
    let moving = false;
    const w = RAT.walkOff && RAT.walkOff[RAT.pi];
    if (w) {
      if (ratStep(w[0], w[1], 1.9, dt) < 1.2) RAT.pi++;
      moving = true;
    }
    ratTurn(dt);
    ratAnim(RAT.ty, moving ? 1.9 : 0, dt);
    ratPlace();
    if (!w || d > 140) {
      world.remove(RAT.ty);
      RAT.ty = null;
      RAT.st = '';
      ratStore();
    }
    ratBar();
    return;
  }
  if (RAT.st == 'carry') {
    const inV = S.mode == 'drive' || S.mode == 'ride';
    RAT.ty.visible = !inV && S.mode != 'in';
    let moving = false;
    if (inV) {
      RAT.x = S.x;
      RAT.z = S.z;
    } else if (S.mode == 'walk') {
      const fx = -Math.sin(S.yaw),
        fz = -Math.cos(S.yaw),
        dx = RAT.x - S.x,
        dz = RAT.z - S.z,
        behind = dx * fx + dz * fz < 0;
      if (d > 14 && behind) {
        RAT.x = S.x - fx * 2;
        RAT.z = S.z - fz * 2;
        const q = hit(RAT.x, RAT.z, 0.35, ground(RAT.x, RAT.z));
        RAT.x = q[0];
        RAT.z = q[1];
      } else if (d > 1.9) {
        ratStep(S.x, S.z, d > 6 ? 6.5 : 4, dt);
        moving = true;
      }
    }
    ratTurn(dt);
    ratAnim(RAT.ty, moving ? 4 : 0, dt);
    ratPlace();
    if (d > 150 && S.mode != 'in') return ratFail('Ty slipped away while you were busy. He’s back on his corner.');
    ratBar();
    return;
  }
  ratBar();
}
// what crew members see: a copy of Ty wherever the player running the job has him
function ratNet() {
  if (!RAT.ty || !RAT.ty.visible || REAL.m != 5) return null;
  try {
    if (!crewOn()) return null;
  } catch (e) {
    return null;
  }
  return [
    +RAT.x.toFixed(1),
    +RAT.z.toFixed(1),
    +RAT.h.toFixed(2),
    ['walk', 'scared', 'carry'].includes(RAT.st) ? 1 : ['run', 'bolt'].includes(RAT.st) ? 2 : 0,
  ];
}
function ratGhosts(dt) {
  if (!MP.peers) return;
  const seen = new Set();
  for (const p of MP.peers.values()) {
    const t = p.presence && p.presence.ty,
      sid = p.presence && p.presence.sid;
    let ok = false;
    try {
      ok = !!t && crewHas(p);
    } catch (e) {}
    if (!ok || !sid) continue;
    seen.add(sid);
    let g = RAT.ghosts.get(sid);
    if (!g) {
      g = ratMesh();
      g.position.set(t[0], ground(t[0], t[1]), t[1]);
      world.add(g);
      RAT.ghosts.set(sid, g);
    }
    const k = Math.min(1, dt * 6);
    g.position.x += (t[0] - g.position.x) * k;
    g.position.z += (t[1] - g.position.z) * k;
    g.position.y = ground(g.position.x, g.position.z);
    g.rotation.y += angD(t[2], g.rotation.y) * k;
    ratAnim(g, t[3] == 2 ? 5 : t[3] == 1 ? 1.8 : 0, dt);
  }
  for (const [sid, g] of RAT.ghosts)
    if (!seen.has(sid)) {
      world.remove(g);
      RAT.ghosts.delete(sid);
    }
}
function ratCloud(rd) {
  if (REAL.m != 5) return;
  if (rd == 1 && RAT.out != 'scare') {
    ratClear(true);
    RAT.out = 'scare';
    ratStore();
  } else if (rd == 2 && RAT.st != 'carry') {
    try {
      localStorage.gtaRat = JSON.stringify({ st: 'carry', pi: 0, out: '', x: S.x, z: S.z });
    } catch (e) {}
    ratClear(true);
  }
}
const ratRd = () => (RAT.out == 'scare' ? 1 : RAT.st == 'carry' ? 2 : 0);
function ratMarks() {
  const o = '#ff8a00',
    gold = '#ffb000';
  if (RAT.st == 'carry' || RAT.out == 'scare') return [[REAL.x, REAL.z, 'The Realist', gold]];
  if (RAT.ty && RAT.st) return [[RAT.x, RAT.z, 'Ty', RAT.st == 'run' || RAT.st == 'bolt' ? '#e2412f' : o]];
  const sv = ratLoad();
  if (sv && sv.st && sv.st != 'corner' && sv.st != 'walk') return [[sv.x || RAT_M.x, sv.z || RAT_M.z, 'Ty', o]];
  return [[RAT_S.x, RAT_S.z, 'Ty’s corner', gold]];
}
function ratBrief(show, B) {
  show(
    `<h2>The Realist</h2><p>“Something ain’t right. The sheriff’s been one step ahead of me all week. He knew where my spots were before I did.”</p>
 <p>“Ty, one of my corner boys. Dreads, black hoodie, always on his phone. He’s been acting funny. Follow him. Don’t let him see you. If he’s talking to the law, I want to know.”</p>`,
    B('I’ll find out', 'ra', 1) + B('Not right now', 'rx'),
  );
  $('ra').onclick = () => {
    REAL.m = 5;
    RAT.out = '';
    ratClear();
    realSave();
    dlg('menu', false);
    snd(660, 0.12);
    toast('Ty’s corner is marked on your map. Follow him from a distance.', 3400);
  };
  $('rx').onclick = () => dlg('menu', false);
}
function ratRealist(show, B, bye) {
  const done = (pay, html) => {
    S.money += pay;
    did('mg');
    REAL.m = 6;
    REAL.rt = Date.now() + REAL_CD;
    REAL.told = 0;
    RAT.out = '';
    ratClear();
    realSave();
    save();
    hud();
    snd(990, 0.2);
    setTimeout(() => snd(1320, 0.25), 140);
    show(html + `<p style="font-weight:800;color:#00693e">+${money(pay)}</p>`, B('Bet', 'rx', 1));
    $('rx').onclick = () => dlg('menu', false);
  };
  if (RAT.st == 'carry')
    return done(
      1500,
      `<h2>The Realist</h2><p>He looks at Ty for a long time. Ty won’t look back at him.</p><p>“Ty. After everything.” He shakes his head. “Leave him with me. You did good. Real good.”</p><p>“Here’s ${money(1500)}. Loyalty pays around here.”</p>`,
    );
  if (RAT.out == 'scare')
    return done(
      800,
      `<h2>The Realist</h2><p>“You let him walk?” He laughs, but not like it’s funny. “That’s soft. Real soft.”</p><p>“He’s gone, though, so I’ll take it. Here’s ${money(800)}. Next time, you bring ’em to me.”</p>`,
    );
  bye('“Ty. Stay on him and don’t let him see you. I need to know who he’s talking to.”');
}
// basketball hoops on the courts by the high school: rim over each circle, pole behind the baseline, facing the court
const HOOPS = [
  [184.4, 0.6, 183.7, -15.3],
  [195.3, 1.2, 195.1, -15.6],
];
function hoopsBuild() {
  const rimM = new T.MeshLambertMaterial({ color: 0xe2571f }),
    netM = new T.LineBasicMaterial({ color: 0xf2f2f2 });
  for (const [ax, az, bx, bz] of HOOPS)
    for (const [hx, hz, ox, oz] of [
      [ax, az, bx, bz],
      [bx, bz, ax, az],
    ]) {
      const dx = ox - hx,
        dz = oz - hz,
        l = Math.hypot(dx, dz) || 1,
        ux = dx / l,
        uz = dz / l,
        r = Math.atan2(ux, uz),
        y = ground(hx, hz);
      const q = new G(),
        f = tf(hx, y, hz, r);
      q.box(f, 0, 0, -1.55, 0.16, 3.2, 0.16, '#5b6066');
      q.box(f, 0, 3.05, -1.1, 0.12, 0.12, 0.95, '#5b6066');
      q.box(f, 0, -0.3, -1.55, 0.5, 0.3, 0.5, '#9a9a96');
      q.box(f, 0, 2.9, -0.62, 1.8, 1.05, 0.05, '#f4f4f2');
      for (const [x, yy, w, h] of [
        [0, 3.12, 0.6, 0.04],
        [0, 3.56, 0.6, 0.04],
        [-0.29, 3.12, 0.04, 0.48],
        [0.29, 3.12, 0.04, 0.48],
      ])
        q.box(f, x, yy, -0.59, w, h, 0.02, '#c8202a');
      for (const [x, yy, w, h] of [
        [0, 2.9, 1.8, 0.05],
        [0, 3.9, 1.8, 0.05],
        [-0.88, 2.9, 0.05, 1.05],
        [0.88, 2.9, 0.05, 1.05],
      ])
        q.box(f, x, yy, -0.585, w, h, 0.02, '#2a2a2a');
      q.box(f, 0, 3.02, -0.46, 0.18, 0.04, 0.3, '#e2571f');
      world.add(q.mesh(mat));
      const rim = new T.Mesh(new T.TorusGeometry(0.23, 0.018, 6, 20), rimM);
      rim.rotation.x = -PI / 2;
      const rp = f(0, 3.05, -0.08);
      rim.position.set(rp[0], rp[1], rp[2]);
      world.add(rim);
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * PI * 2,
          a2 = a + PI / 10;
        const top = f(Math.sin(a) * 0.23, 3.05, -0.08 + Math.cos(a) * 0.23),
          bot = f(Math.sin(a2) * 0.15, 2.62, -0.08 + Math.cos(a2) * 0.15);
        pts.push(new T.Vector3(...top), new T.Vector3(...bot));
      }
      world.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), netM));
      const pp = f(0, 0, -1.55);
      addOBB(pp[0], pp[2], r, 0.12, 0.12, y - 1, y + 3.3);
    }
}
