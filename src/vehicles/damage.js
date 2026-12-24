// Car health, wrecks, smoke, and how cops steer around things

// ---- Car damage: cops ram you, hard crashes hurt, a wrecked car won't drive ----
const hpOf = o => (o.hp == null ? 100 : o.hp);
const PUFFS = [];
function carHit(o, amt) {
  if (!o || o.wreck) return;
  if (KINDS[o.k] && KINDS[o.k].tough) amt *= KINDS[o.k].tough < 1 ? KINDS[o.k].tough : 0.35;
  o.hp = Math.max(0, hpOf(o) - amt);
  S.shake = Math.min(0.55, (S.shake || 0) + amt / 45);
  snd(50 + rnd() * 25, 0.32, 'square', 0.2);
  snd(260 + rnd() * 80, 0.09, 'sawtooth', 0.07);
  if (o.hp <= 0) wreck(o);
  hud();
}
// a vehicle that goes mostly under the water is done for; you swim back to the nearest bank
function shoreNear(x, z) {
  for (let r = 3; r <= 260; r += 3)
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * PI * 2,
        X = x + Math.sin(a) * r,
        Z = z + Math.cos(a) * r;
      if (tri(X, Z) > 0.4 && !hit(X, Z, 0.5, tri(X, Z))[2]) return [X, Z];
    }
  return null;
}
function carSink(o) {
  o.sunk = 1;
  o.hp = 0;
  o.v = 0;
  o.sl = 0;
  o.w = 0;
  if (!o.wreck) wreck(o);
  snd(120, 0.6, 'sine', 0.12);
  setTimeout(() => {
    if (S.car !== o) return;
    exitCar();
    const p = shoreNear(o.x, o.z);
    if (p) {
      S.x = p[0];
      S.z = p[1];
      S.y = ground(p[0], p[1]);
    }
    toast(
      o.mine
        ? 'Your car sank. You swam back to shore. You can get a fresh one from My cars.'
        : 'The car sank. You swam back to shore.',
      4000,
    );
    hud();
  }, 1100);
}
function wreck(o) {
  o.wreck = 1;
  o.v = 0;
  try {
    o.m.traverse(m => {
      if (m.material && !m.userData.burnt) {
        m.material = m.material.clone();
        if (m.material.color) m.material.color.multiplyScalar(0.42);
        m.userData.burnt = 1;
      }
    });
  } catch (e) {}
  snd(38, 0.9, 'sawtooth', 0.25);
  snd(90, 0.5, 'square', 0.15);
  if (o == S.car)
    toast(
      o.mine
        ? 'Your car is wrecked! Get out and run. You can get a fresh one from My cars.'
        : 'This car is wrecked! Get out and run.',
      4200,
    );
}
// wrecks clear themselves away once nobody's sitting in them for 30 seconds
function wreckTick(dt) {
  for (let i = cars.length - 1; i >= 0; i--) {
    const c = cars[i];
    if (!c.wreck || c === S.car) continue;
    c.wreckT = (c.wreckT || 0) + dt;
    if (c.wreckT > 30) {
      world.remove(c.m);
      if (c.tag) world.remove(c.tag);
      if (c.tagBack) world.remove(c.tagBack);
      cars.splice(i, 1);
    }
  }
}
// is a building or other solid thing between two points? (sampled every 2.5 m)
function losBlocked(x0, z0, x1, z1, y) {
  const d = Math.hypot(x1 - x0, z1 - z0),
    n = Math.ceil(d / 2.5);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (hit(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, 1.2, y)[2]) return true;
  }
  return false;
}
// the closest road-network point that can actually be seen from here (not one through a wall)
function navNearVis(x, z, y) {
  if (!NAV) navBuild();
  const P = NAV.P,
    n = P.length / 2,
    c = [];
  for (let i = 0; i < n; i++) {
    const d = Math.abs(P[2 * i] - x) + Math.abs(P[2 * i + 1] - z);
    if (d < 90) c.push([Math.hypot(P[2 * i] - x, P[2 * i + 1] - z), i]);
  }
  c.sort((a, b) => a[0] - b[0]);
  for (const [, i] of c.slice(0, 14)) if (!losBlocked(x, z, P[2 * i], P[2 * i + 1], y)) return i;
  return navNear(x, z);
}
function copWet(x, z) {
  try {
    if (typeof BG != 'undefined' && BG.on && bgOnDeck(x, z)) return true;
  } catch (e) {}
  return ground(x, z) < -0.9;
}
function navShore(x, z) {
  if (!NAV) navBuild();
  const P = NAV.P,
    n = P.length / 2;
  let b = -1,
    bd = 1e9;
  for (let i = 0; i < n; i++) {
    const dx = P[2 * i] - x,
      dz = P[2 * i + 1] - z;
    if (Math.abs(dx) > 260 || Math.abs(dz) > 260) continue;
    const d = Math.hypot(dx, dz);
    if (d < bd && !copWet(P[2 * i], P[2 * i + 1])) {
      let ok = true;
      for (const q of [4, 8])
        for (let k = 0; k < 4 && ok; k++) {
          const a = (k * PI) / 2;
          if (copWet(P[2 * i] + Math.sin(a) * q, P[2 * i + 1] + Math.cos(a) * q)) ok = false;
        }
      if (ok) {
        bd = d;
        b = i;
      }
    }
  }
  return b;
}
// after getting stuck: head for the first clear spot off to the side, favoring the side closer to the target
function copDetour(c, gx, gz) {
  const w = Math.atan2(gx - c.x, gz - c.z),
    side = (c.stk || 0) % 2 ? -1 : 1;
  for (const a of [70, 110, 40, 150])
    for (const sg of [side, -side]) {
      const r = w + (sg * a * PI) / 180,
        x = c.x + Math.sin(r) * 16,
        z = c.z + Math.cos(r) * 16;
      if (
        !losBlocked(c.x, c.z, x, z, c.y) &&
        !hit(x, z, 1.5, c.y)[2] &&
        !copWet(x, z) &&
        !cars.concat(traffic).some(o => o.x != null && o != c && Math.hypot(o.x - x, o.z - z) < 4)
      ) {
        c.det = [x, z];
        c.detT = 3.5;
        return;
      }
    }
}
function copRam(o, p) {
  if ((p.hitT || 0) > 0 || (S.ramCD || 0) > 0) return;
  S.ramCD = 2.5;
  const rel = Math.hypot(Math.sin(o.h) * o.v - Math.sin(p.h) * p.v, Math.cos(o.h) * o.v - Math.cos(p.h) * p.v),
    dmg = clamp((4 + rel * 1.25) * 1.15, 4.6, 28.75);
  p.hitT = 3.5;
  if (!p.block && Math.abs(o.v) < 4) p.rev = 0.55;
  if (!S.ramTip) {
    S.ramTip = 1;
    toast('The sheriff is ramming you! Watch your car health.', 3000);
  }
  carHit(o, dmg);
}
let PUFTEX = null;
function pufTex() {
  if (PUFTEX) return PUFTEX;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,.75)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  PUFTEX = new T.CanvasTexture(c);
  return PUFTEX;
}
function puff(x, y, z, dark) {
  if (PUFFS.length > 90) {
    const q = PUFFS.shift();
    world.remove(q.s);
    q.s.material.dispose();
  }
  const m = new T.SpriteMaterial({
      map: pufTex(),
      color: dark ? 0x232323 : 0x8f8f8f,
      transparent: true,
      opacity: dark ? 0.72 : 0.5,
      depthWrite: false,
    }),
    s = new T.Sprite(m);
  s.position.set(x + (rnd() - 0.5) * 0.5, y, z + (rnd() - 0.5) * 0.5);
  s.scale.setScalar(0.7);
  world.add(s);
  PUFFS.push({ s, t: 0, life: dark ? 2.6 : 1.8, dark, vx: (rnd() - 0.5) * 0.6, vz: (rnd() - 0.5) * 0.6 });
}
function smokeTick(dt) {
  const emit = (o, rate, dark) => {
    if (rnd() < rate * dt) {
      const K = KINDS[o.k] || KINDS.sedan;
      puff(o.x + Math.sin(o.h) * K.l * 0.32, o.y + 1.05, o.z + Math.cos(o.h) * K.l * 0.32, dark);
    }
  };
  if (S.car && !S.car.wreck && hpOf(S.car) < 45) emit(S.car, (45 - hpOf(S.car)) / 4 + 2, hpOf(S.car) < 20);
  for (const c of cars) if (c.wreck && Math.hypot(c.x - S.x, c.z - S.z) < 220) emit(c, 9, true);
  for (let i = PUFFS.length - 1; i >= 0; i--) {
    const q = PUFFS[i];
    q.t += dt;
    const f = q.t / q.life;
    q.s.position.x += q.vx * dt;
    q.s.position.z += q.vz * dt;
    q.s.position.y += (q.dark ? 1.7 : 1.3) * dt;
    q.s.scale.setScalar(0.7 + f * (q.dark ? 3.2 : 2.2));
    q.s.material.opacity = (q.dark ? 0.72 : 0.5) * (1 - f);
    if (f >= 1) {
      world.remove(q.s);
      q.s.material.dispose();
      PUFFS.splice(i, 1);
    }
  }
}
function hpBar(o) {
  const h = Math.round(hpOf(o)),
    col = h > 60 ? '#3fbf5f' : h > 30 ? '#f2b632' : '#e2412f';
  return `${o.k == 'moto' || o.k == 'dirt' ? 'Bike' : isBoat(o) ? 'Boat' : 'Car'} <b style="display:inline-block;width:64px;height:10px;border-radius:5px;background:#0004;box-shadow:inset 0 0 0 1px #0006;vertical-align:-1px;overflow:hidden"><b style="display:block;height:100%;width:${h}%;background:${col}"></b></b> ${o.wreck ? 'Wrecked' : h + '%'}`;
}
