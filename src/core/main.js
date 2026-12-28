// The main loop and starting the game

let last = 0,
  mt = 0,
  ht = 0,
  tt0 = 0;
const cp = new T.Vector3();
function step(dt) {
  try {
    gpPoll(dt);
  } catch (e) {}
  const fx = clamp((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + joy.x + PAD.x + drunkX(), -1, 1),
    fy = clamp((keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + joy.y + PAD.y, -1, 1),
    ax = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0),
    ay = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0);
  if (ax || ay) {
    S.yaw -= ax * 2.2 * dt;
    S.pitch = clamp(S.pitch + ay * 1.4 * dt, -1.3, 1.3);
    S.lk = 2;
  }
  if (S.mode == 'train') {
    cam.position.set(S.x, S.y + 1.6, S.z);
    cam.rotation.set(S.pitch, S.yaw, 0);
  } else if (S.mode == 'ride') rideStep(dt);
  else if (S.mode == 'helm') bfHelmStep(dt, fx, fy);
  else if (S.mode == 'walk' || S.mode == 'in') {
    const pin = S.windNear > 0,
      run = (keys.ShiftLeft || keys.ShiftRight || Math.hypot(joy.x, joy.y) > 0.95) && S.energy > 2 && !pin,
      ins = S.mode == 'in',
      sp =
        (ins ? 3 : isBlock() ? 1.7 : pin ? 3 : run ? 7.5 : 3.6) *
        (S.slowT > 0 ? 0.55 : 1) *
        (S.swim ? (run ? 0.5 : 0.75) : 1),
      l = Math.hypot(fx, fy),
      m = l > 1 ? 1 / l : 1,
      s = Math.sin(S.yaw),
      c = Math.cos(S.yaw),
      vx = (c * fx - s * fy) * m * sp * dt,
      vz = (-s * fx - c * fy) * m * sp * dt;
    if (l > 0.05 && run && !ins) S.energy = Math.max(0, S.energy - dt * 0.275);
    if (ins && RM.walk) {
      RM.walk(S.ix + vx, S.iz + vz, dt);
      cam.position.set(S.ix, 1.62 + (S.iy || 0), S.iz);
    } else if (ins) {
      S.ix = clamp(S.ix + vx, -RM.w / 2 + 0.4, RM.w / 2 - 0.4);
      S.iz = clamp(S.iz + vz, -RM.d / 2 + 1.2, RM.d / 2 - 0.4);
      for (const [x, z, w, d] of RM.obs) {
        const a = S.ix - x,
          b = S.iz - z,
          ex = w - Math.abs(a),
          ez = d - Math.abs(b);
        if (ex > 0 && ez > 0) {
          if (ex < ez) S.ix = x + Math.sign(a || 1) * w;
          else S.iz = z + Math.sign(b || 1) * d;
        }
      }
      RM.clerk.rotation.y = Math.atan2(S.ix - RM.clerk.position.x, S.iz - RM.clerk.position.z);
      cam.position.set(S.ix, 1.62, S.iz);
      if (S.place == 'monitor') monTick(dt);
      if (S.place == 'vhall') vhTick(dt);
      if (S.place == 'desco') dsTick(dt);
    } else {
      let X = clamp(S.x + vx, g.x0 + 25, g.x0 + (g.nx - 1) * g.dx - 25),
        Z = clamp(S.z + vz, g.z0 + 25, g.z0 + (g.nz - 1) * g.dx - 25);
      [X, Z] = hit(X, Z, 0.35, S.y);
      for (const o of TRK ? cars.concat([TRK]) : cars) {
        const dx = X - o.x,
          dz = Z - o.z,
          s1 = Math.sin(o.h),
          c1 = Math.cos(o.h),
          lx = dx * c1 - dz * s1,
          lz = dx * s1 + dz * c1,
          K = KINDS[o.k],
          ex = K.w / 2 + 0.35 - Math.abs(lx),
          ez = K.l / 2 + 0.35 - Math.abs(lz);
        if (ex > 0 && ez > 0) {
          let nx = lx,
            nz = lz;
          ex < ez ? (nx += Math.sign(lx || 1) * ex) : (nz += Math.sign(lz || 1) * ez);
          X = o.x + nx * c1 + nz * s1;
          Z = o.z - nx * s1 + nz * c1;
        }
      }
      const gy = ground(X, Z, S.y);
      // wading out past your depth is swimming; from a dock, a deck or a bridge you can't just walk off the edge
      if (gy < -1.1 && S.y > -0.3) {
        X = S.x;
        Z = S.z;
      }
      S.x = X;
      S.z = Z;
      const ty = Math.max(ground(X, Z, S.y), SWIM_Y + (S.swim ? Math.sin(performance.now() * 0.0022) * 0.05 : 0));
      S.y = ty > S.y ? lerp(S.y, ty, Math.min(1, dt * 14)) : Math.max(ty, S.y - dt * 14);
      const bob = l > 0.05 ? Math.sin(performance.now() * 0.001 * (run ? 11 : 7.5)) * 0.035 : 0;
      cam.position.set(S.x, S.y + 1.68 + bob, S.z);
      monOut(dt);
    }
    cam.rotation.set(S.pitch, S.yaw, 0);
  } else if (S.mode == 'drive' && isBoat(S.car)) {
    const o = S.car;
    boatStep(o, dt, fx, fy);
    S.x = o.x;
    S.y = o.y;
    S.z = o.z;
    S.lk = Math.max(0, (S.lk || 0) - dt);
    if (!S.lk && Math.abs(o.v) > 2) {
      S.yaw *= Math.exp(-dt * 3);
      S.pitch *= Math.exp(-dt * 3);
    }
    S.pitch = clamp(S.pitch, -0.9, 0.35);
    const dist = o.k == 'jon' ? 7.4 : 9,
      ca = o.h + S.yaw,
      hgt = 3.2 - S.pitch * 6;
    cp.set(o.x - Math.sin(ca) * dist, 0, o.z - Math.cos(ca) * dist);
    cp.y = Math.max(o.y + hgt, ground(cp.x, cp.z, o.y + 3) + 1, 0.8);
    const k = Math.min(1, dt * 9);
    if (cam.position.distanceTo(cp) > 40) cam.position.copy(cp);
    else cam.position.lerp(cp, k);
    cam.lookAt(o.x, o.y + 1.4, o.z);
  } else if (S.mode == 'drive') {
    const o = S.car,
      K = KINDS[o.k],
      KV = K.v * (o.wv ? 1.15 : 1),
      air0 = !!o.air && (o.airT || 0) > 0.2,
      sv0 = [o.v, o.sl || 0, o.w || 0, o.h];
    let th = o.wreck ? 0 : fy;
    if (o.fuel <= 0 && th < 0 && o.v <= 0.5) th = 0;
    if (o.fuel <= 0 && th > 0) {
      th = 0;
      if (!S.ng) {
        S.ng = 1;
        toast('Out of gas. Get out and find another ride, or walk to Speedway for a gas can.');
      }
    } else if (o.fuel > 0) S.ng = 0;
    const n = nearRoad(o.x, o.z),
      on = n && n[1] < 1.5,
      hb = !!(keys.Space || S.hbT) && !o.wreck;
    const ac = th > 0 ? (o.v < 0 ? 22 : KV * 0.24 * (K.acc || 1) * (1 - o.v / KV)) : th < 0 ? (o.v > 0 ? -22 : -6) : 0;
    o.v += ac * Math.abs(th) * dt;
    if (o.k == 'kestrel' || o.k == 'bnw' || o.k == 'hellbird' || o.k == 'pamborini' || o.k == 'rugatti')
      try {
        gorchePops(o, th, dt);
      } catch (e) {}
    o.v -= o.v * (0.1 + (on ? K.rd || 0 : K.od != null ? K.od : 0.45) + (th ? 0 : 0.3)) * dt;
    if (Math.abs(o.v) < 0.15 && !th && !hb && Math.abs(o.sl || 0) < 0.3) o.v = 0;
    o.v = clamp(o.v, -9, KV);
    o.fuel = Math.max(0, o.fuel - Math.abs(o.v) * dt * 0.006);
    o.sl = o.sl || 0;
    o.w = o.w || 0;
    {
      const tg = clamp(o.wreck ? 0 : fx, -1, 1),
        be0 = Math.atan2(o.sl, Math.max(Math.abs(o.v), 1)),
        ctr = -tg * be0 > 0 && Math.abs(be0) > 0.06;
      o.st = lerp(o.st, tg, Math.min(1, dt * (ctr ? 16 : 8)));
    }
    {
      const bk = o.k == 'moto' || o.k == 'dirt',
        a = bk ? 0.95 : K.l * 0.3,
        b = bk ? 0.95 : K.l * 0.3,
        k2 = a * b,
        bn = o.k == 'bnw',
        mu = K.mu
          ? K.mu[on ? 0 : 1]
          : o.k == 'bus'
            ? 8
            : o.k == 'moto' || o.k == 'dirt'
              ? 13.5
              : bn
                ? 15.2
                : o.k == 'kestrel'
                  ? 14.8
                  : o.k == 'sport' || o.k == 'muscle'
                    ? 14
                    : o.k == 'sedan'
                      ? 12.5
                      : 11.5,
        half = mu * 0.5,
        N = 3,
        h2 = dt / N,
        dm0 = ((o.k == 'bus' ? 0.4 : 0.6) / (1 + Math.abs(o.v) * 0.04)) * (bk ? 0.8 : 1);
      const sat = x => {
        const m = Math.abs(x);
        return Math.sign(x) * (m < 1 ? m : Math.max(0.86, 1 - 0.035 * (m - 1)));
      };
      for (let i = 0; i < N; i++) {
        const be = Math.atan2(o.sl, Math.max(Math.abs(o.v), 1)),
          u = -o.st,
          ct = u * be > 0 && Math.abs(be) > 0.06,
          dm = ct ? Math.max(dm0, Math.min(0.75, Math.abs(be) + 0.3)) : dm0,
          del = u * dm,
          cd = Math.cos(del),
          sd = Math.sin(del),
          fl = o.sl + a * o.w,
          lf = o.v * cd + fl * sd,
          uf = -o.v * sd + fl * cd,
          af = Math.atan2(uf, Math.max(Math.abs(lf), 1.5)),
          ur = o.sl - b * o.w,
          ar = Math.atan2(ur, Math.max(Math.abs(o.v), 1.5));
        const rg =
            (hb
              ? bn
                ? 0.42
                : 0.3
              : th > 0 && Math.abs(ar) > 0.14 && (o.k == 'muscle' || o.k == 'sport')
                ? 0.9
                : bn && th > 0 && Math.abs(ar) > 0.14
                  ? 0.97
                  : 1.14) * (ct && !hb ? 1 + Math.min(bn ? 0.1 : 0.25, Math.abs(u) * (bn ? 0.1 : 0.25)) : 1),
          gN = hb ? 1 : 1.4,
          Ff = -half * gN * sat(af / 0.12),
          Fr = -half * gN * rg * sat(ar / 0.12),
          ax = -Ff * sd + (hb && Math.abs(o.v) > 0.3 ? -Math.sign(o.v) * half * 0.8 : 0);
        o.v += (ax + o.w * o.sl) * h2;
        o.sl += (Ff * cd + Fr - o.w * o.v) * h2;
        o.w += ((a * Ff * cd - b * Fr) / k2) * h2;
        o.w *= Math.exp(-(bk ? 1.2 : bn ? 0.55 + Math.max(0, Math.abs(be) - 0.45) * 3.2 : 0.4) * h2);
        o.h += o.w * h2;
        if (hb && Math.abs(o.v) < 0.6) o.v *= Math.exp(-6 * h2);
      }
      if (Math.abs(o.v) < 0.6 && Math.abs(o.sl) < 0.6 && !th) {
        o.w *= Math.exp(-10 * dt);
        o.sl *= Math.exp(-10 * dt);
      }
      o.sl = clamp(o.sl, -25, 25);
      o.w = clamp(o.w, -4.5, 4.5);
      driftFx(o, K, dt, hb);
    }
    if (air0) {
      o.v = sv0[0] * (1 - dt * 0.03);
      o.sl = sv0[1] * (1 - dt * 0.2);
      o.w = sv0[2] * Math.exp(-dt * 1.5);
      o.h = sv0[3] + o.w * dt;
    }
    const s = Math.sin(o.h),
      c = Math.cos(o.h);
    o.x = clamp(o.x + (s * o.v + c * o.sl) * dt, g.x0 + 30, g.x0 + (g.nx - 1) * g.dx - 30);
    o.z = clamp(o.z + (c * o.v - s * o.sl) * dt, g.z0 + 30, g.z0 + (g.nz - 1) * g.dx - 30);
    let bump = false;
    const a = K.l * 0.33;
    for (const q of [a, -a]) {
      const X = o.x + s * q,
        Z = o.z + c * q,
        [hx, hz, hh] = hit(X, Z, K.w / 2, o.y);
      if (hh) {
        o.x += hx - X;
        o.z += hz - Z;
        bump = true;
      }
    }
    let cb = false;
    for (const p of cars.concat(traffic, cops, TRK ? [TRK] : [], RV.cars, RAT.cars, GHC)) {
      if (p == o || p.x == null) continue;
      const pen = carPen(o, K, p);
      if (pen && Math.abs(p.y - o.y) < 3) {
        o.x += pen[0];
        o.z += pen[1];
        if (p.ghost) cb = true;
        else if (cops.includes(p)) {
          cb = true;
          copRam(o, p);
        } else if (p.rv && p === RV.c) cb = true;
        else bump = true;
        if (p.s != null) p.v *= 0.5;
        if (p === TRK) truckRam(o, p);
        if (p.rv && p === RV.c) bossRam(o, p);
      }
    }
    bumpPeds(o);
    if (scooterBump(o)) bump = true;
    rbBump(o, dt);
    S.crT = Math.max(0, (S.crT || 0) - dt);
    if (bump && Math.abs(o.v) > 11 && !S.crT) {
      S.crT = 0.6;
      carHit(o, (Math.abs(o.v) - 11) * 1.3 + 2);
    }
    if (bump) {
      if (Math.abs(o.v) > 6) snd(70, 0.25, 'square', 0.15);
      o.v *= Math.exp(-dt * 9);
      o.sl *= Math.exp(-dt * 12);
      o.w *= Math.exp(-dt * 12);
    } else if (cb) {
      o.v *= Math.exp(-dt * 2.5);
      o.w *= Math.exp(-dt * 4);
    }
    airPlace(o, dt);
    if (o.y < -0.8 && !o.sunk) carSink(o);
    S.x = o.x;
    S.y = o.y;
    S.z = o.z;
    S.lk = Math.max(0, (S.lk || 0) - dt);
    if (!S.lk && Math.abs(o.v) > 2) {
      S.yaw *= Math.exp(-dt * 3);
      S.pitch *= Math.exp(-dt * 3);
    }
    S.pitch = clamp(S.pitch, -0.9, 0.35);
    const dist = o.k == 'bus' ? 13 : K.cam || 7.6,
      ca = o.h + S.yaw + clamp(Math.atan2(o.sl || 0, Math.max(4, Math.abs(o.v))) * 0.55, -0.5, 0.5),
      hgt = 2.9 + (K.camy || 0) - S.pitch * 6;
    cp.set(o.x - Math.sin(ca) * dist, 0, o.z - Math.cos(ca) * dist);
    cp.y = Math.max(o.y + hgt, ground(cp.x, cp.z, o.y + 3) + 1);
    const k = Math.min(1, dt * 9);
    if (cam.position.distanceTo(cp) > 40) cam.position.copy(cp);
    else cam.position.lerp(cp, k);
    cam.lookAt(o.x, o.y + 1.4, o.z);
    if (S.shake > 0) {
      cam.position.x += (rnd() - 0.5) * S.shake;
      cam.position.y += (rnd() - 0.5) * S.shake * 0.6;
      cam.position.z += (rnd() - 0.5) * S.shake;
      S.shake = Math.max(0, S.shake - dt * 1.6);
    }
  }
  if (S.job && S.mode != 'title') {
    S.job.left -= dt;
    if (beacon) beacon.visible = Math.hypot(S.x - S.job.x, S.z - S.job.z) > 7;
  }
  if (S.mode != 'title') {
    police(dt);
    trainTick();
    S.t = (S.t + dt / 60) % 24;
    S.energy = Math.max(0, S.energy - dt * 0.04);
  }
}
function frame(now) {
  if (window.__halt) return;
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  if (S.mode == 'title') {
    tt0 += dt * 0.05;
    const a = tt0 + 2.2;
    cam.position.set(-60 + Math.cos(a) * 330, 120, 30 + Math.sin(a) * 330);
    cam.lookAt(-40, 14, -40);
    S.x = -40;
    S.z = -20;
    S.y = 15;
  } else step(dt);
  npc(dt);
  mpFrame(dt);
  light();
  try {
    wxApply(dt);
    skyApply();
  } catch (e) {
    if (!window.__wxErr) {
      window.__wxErr = 1;
      console.warn('weather', e);
    }
  }
  if (S.mode != 'in') sky.position.copy(cam.position);
  (window.__camO && window.__camO(cam), highCam(cam), drunkCam(cam), gfxRender());
  if (S.mode == 'title') return;
  mt += dt;
  ht += dt;
  if (mt > 0.07) {
    mt = 0;
    mpSend();
    if (S.mode != 'in') mini();
    action = guestFilter(findAction());
    const b = $('act');
    b.style.display = action && !open ? 'block' : 'none';
    if (action) {
      const lb = (PAD.on ? 'Ⓐ ' : '') + action[0];
      if (b.textContent != lb) b.textContent = lb;
    }
    $('out').style.display = !PAD.on && S.mode == 'drive' && Math.abs(S.car.v) < 2.5 ? '' : 'none';
    $('hb').style.display = S.mode == 'drive' && touch && !PAD.on ? '' : 'none';
    $('gar').style.display = !PAD.on && S.mode == 'walk' && garage.length ? '' : 'none';
    const sp = $('speed');
    sp.style.display = S.mode == 'drive' ? 'block' : 'none';
    if (S.car) sp.innerHTML = Math.round(Math.hypot(S.car.v, S.car.sl || 0) * 2.237) + ' <small>mph</small>';
    if (eg)
      ((eg.gain.value = S.mode == 'drive' ? 0.035 : 0),
        (eng.frequency.value = S.car ? 42 + Math.abs(S.car.v) * 3.4 : 40));
  }
  if (ht > 0.4) {
    ht = 0;
    hud();
    if (S.mode == 'in') $('street').textContent = P[S.place].n;
    else {
      const n = nearRoad(S.x, S.z);
      $('street').textContent = n && n[0][5] ? n[0][5].replace('52', 'US 52').replace('US US', 'US') : 'Coal Grove';
    }
  }
}
async function start() {
  try {
    D = await (await fetch('town.json')).json();
    {
      const sb = D.b.find(b => b.id == 'subway');
      if (sb) sb.d = [-187.8, 51.15, -0.996, -0.088, 10.15];
    }
    {
      const gone = [
        [-978.4, 265.4],
        [-996.2, 243.1],
        [-995, 275.7],
        [-1012.7, 250.3],
        [-1032.3, 246],
        [-1041.3, 231.6],
        [-1034.6, 188.8],
        [-1008.4, 224.6],
        [-939.5, 280.6],
        [-952.5, 269.2],
      ];
      D.houses = D.houses.filter(h => !gone.some(([x, z]) => Math.abs(h[0] - x) < 0.2 && Math.abs(h[1] - z) < 0.2));
      try {
        D.houses = D.houses.filter(
          h =>
            !MAN.gone.some(([x, z]) => Math.hypot(h[0] - x, h[1] - z) < 1.5) &&
            !(h[0] > MAN.pad[0] - 6 && h[0] < MAN.pad[2] + 6 && h[1] > MAN.pad[1] - 6 && h[1] < MAN.pad[3] + 6),
        );
      } catch (e) {}
      try {
        D.houses = D.houses.filter(
          h =>
            Math.hypot(h[0] - HH.clr.x, h[1] - HH.clr.z) > HH.clr.r &&
            Math.hypot(h[0] - HH.yard.x, h[1] - HH.yard.z) > HH.yard.r + 8,
        );
      } catch (e) {}
      try {
        D.houses = D.houses.filter(h => !dsClear(h[0], h[1], 4));
      } catch (e) {}
      try {
        D.houses = D.houses.filter(h => Math.hypot(h[0] - YSA.x, h[1] - YSA.z) > YSA.clr);
        if (D.trees)
          D.trees = D.trees.filter(t => !Array.isArray(t) || Math.hypot(t[0] - YSA.x, t[1] - YSA.z) > YSA.clr);
      } catch (e) {}
      D.areas.push(
        { k: 'parking', n: '', p: [-1042.97, 245.71, -1058.51, 222.41, -1045.2, 213.53, -1029.66, 236.83] },
        { k: 'parking', n: '', p: [-1054.38, 240.33, -1057.93, 235.01, -1052.35, 231.29, -1048.8, 236.61] },
      );
    }
    await new Promise(r => setTimeout(r, 30));
    build();
    populate();
    drawMap();
    try {
      await document.fonts.ready;
    } catch (e) {}
    spots = ents.filter(e => e.id != 'pantry').map(e => ({ n: e.n, x: e.ox, z: e.oz, nx: e.nx, nz: e.nz }));
    for (const [n, x, z] of [
      ['Football field', -118, -250],
      ['High school', -30, -140],
      ['Paul Porter Park', 322, -140],
      ['Sports complex', -115, 470],
      ['Boat Docks', -1056, 249],
      ['Vertiv', -1150, -1070],
      ['Yes Automotive', ...YP(0, 12)],
      ['Grove Motorsports', -158, 8],
    ])
      spots.push({ n, x, z });
    $('places').style.display = 'none';
    $('nm0').value = MP.nick;
    $('nm0').addEventListener('keydown', e => e.stopPropagation());
    $('startf').onsubmit = e => {
      e.preventDefault();
    };
    const b = $('go');
    b.disabled = false;
    b.textContent = 'Enter Coal Grove';
    b.onclick = () => {
      musStop();
      setName($('nm0').value);
      audio();
      const F = ents.find(e => e.id == 'freez');
      S.mode = 'walk';
      S.x = F.ox + F.nx * 13 - F.nz * 7;
      S.z = F.oz + F.nz * 13 + F.nx * 7;
      [S.x, S.z] = hit(S.x, S.z, 0.5, ground(S.x, S.z));
      S.y = ground(S.x, S.z);
      S.yaw = Math.atan2(S.x - F.x, S.z - F.z);
      S.pitch = 0.07;
      $('title').style.display = 'none';
      $('hud').style.display = 'block';
      hud();
      toast(
        touch
          ? 'Left thumb walks, right thumb looks. The red car is yours.'
          : 'WASD to walk, mouse to look. ' +
              (cars.find(c => c.mine && c.k != 'sedan') ||
              (() => {
                try {
                  return localStorage.gtaCar;
                } catch (e) {}
              })()
                ? 'Your car is parked out front.'
                : 'The red car is yours.'),
        6000,
      );
    };
    requestAnimationFrame(frame);
    mpStart();
    cloudStart();
  } catch (e) {
    console.error(e);
    $('go').textContent = 'Could not load the town. Reload to try again.';
  }
}
start();
