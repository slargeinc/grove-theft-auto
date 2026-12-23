// Blue stars after a quiet Village Hall job

// ---- after a quiet Village Hall job: 3 blue "investigating" stars while deputies drive to the hall with sirens. Be far enough away when they arrive, or they come for you
const INV_R = 250,
  INV_T = 20,
  RESP = [];
let respOsc = null,
  respGain = null;
try {
  const v = JSON.parse(localStorage.gtaInv || 'null');
  if (v && v.end > Date.now()) S.inv = v;
  else localStorage.removeItem('gtaInv');
} catch (e) {}
function invStart(x, z, o = {}) {
  S.inv = { end: Date.now() + INV_T * 1000, x, z, st: o.st || 3, nm: o.nm || 'the Village Hall' };
  try {
    localStorage.gtaInv = JSON.stringify(S.inv);
  } catch (e) {}
  snd(520, 0.15, 'triangle', 0.05);
  toast(
    o.why || 'Clean job, but someone will notice the safe. Police are on the way to investigate. Leave the area.',
    5000,
  );
  hud();
}
function invEnd() {
  S.inv = null;
  try {
    localStorage.removeItem('gtaInv');
  } catch (e) {}
  hud();
}
function respSpawn(v) {
  if (!NAV) navBuild();
  const left = Math.max(4, (v.end - Date.now()) / 1000),
    goal = navNear(v.x, v.z);
  if (goal < 0) return;
  for (let k = 0; k < 2; k++) {
    for (let t = 0; t < 60; t++) {
      const a = Math.random() * PI * 2,
        r = 380 + Math.random() * 100,
        x = v.x + Math.sin(a) * r,
        z = v.z + Math.cos(a) * r,
        n = nearRoad(x, z);
      if (!n || n[1] > 2) continue;
      const s = navNear(x, z);
      if (s < 0) continue;
      const p = navPath(s, goal);
      if (!p || p.length < 2) continue;
      let L = 0;
      for (let i = 1; i < p.length; i++)
        L += Math.hypot(NAV.P[2 * p[i]] - NAV.P[2 * p[i - 1]], NAV.P[2 * p[i] + 1] - NAV.P[2 * p[i - 1] + 1]);
      if (L < 280 || L > 700) continue;
      if (RESP.some(c => Math.hypot(c.x - NAV.P[2 * p[0]], c.z - NAV.P[2 * p[0] + 1]) < 60)) continue;
      const m = copMesh();
      world.add(m);
      const c = {
        k: 'sedan',
        m,
        x: NAV.P[2 * p[0]],
        z: NAV.P[2 * p[0] + 1],
        h: 0,
        v: Math.min(38, Math.max(14, L / (left - 0.5))),
        path: p,
        pi: 1,
        cop: 1,
        park: k ? 4 : -4,
      };
      c.y = ground(c.x, c.z);
      RESP.push(c);
      place(c);
      break;
    }
  }
}
function respClear() {
  for (const c of RESP) world.remove(c.m);
  RESP.length = 0;
}
function respToCops() {
  for (const c of RESP) {
    c.v = Math.min(c.v, 12);
    c.stuck = 0;
    c.rev = 0;
    delete c.path;
    cops.push(c);
  }
  RESP.length = 0;
}
function respTick(dt) {
  const now = performance.now();
  let near = 1e9;
  for (const c of RESP) {
    if (c.path && c.pi < c.path.length) {
      const n = c.path[c.pi],
        tx = NAV.P[2 * n],
        tz = NAV.P[2 * n + 1],
        dx = tx - c.x,
        dz = tz - c.z,
        d = Math.hypot(dx, dz),
        st = c.v * dt;
      if (d <= st) {
        c.x = tx;
        c.z = tz;
        c.pi++;
      } else {
        c.x += (dx / d) * st;
        c.z += (dz / d) * st;
      }
      const want = Math.atan2(dx, dz);
      c.h += Math.atan2(Math.sin(want - c.h), Math.cos(want - c.h)) * Math.min(1, dt * 6);
    } else if (c.path) {
      const v = S.inv || c.dest;
      if (v) {
        const tx = v.x + c.park,
          tz = v.z + 3,
          d = Math.hypot(tx - c.x, tz - c.z);
        if (d > 1) {
          c.x += ((tx - c.x) / d) * Math.min(d, 6 * dt);
          c.z += ((tz - c.z) / d) * Math.min(d, 6 * dt);
        }
      }
    }
    c.y = ground(c.x, c.z);
    place(c);
    if (c.m.userData.lights) c.m.userData.lights.visible = ((now / 140) | 0) % 2 == 0;
    near = Math.min(near, Math.hypot(c.x - S.x, c.z - S.z));
    if (c.parkT != null) {
      c.parkT -= dt;
    }
  }
  for (let i = RESP.length - 1; i >= 0; i--)
    if (RESP[i].parkT != null && RESP[i].parkT <= 0) {
      world.remove(RESP[i].m);
      RESP.splice(i, 1);
    }
  // their sirens: louder as they close in, quieter indoors, silent once they've parked
  if (AC) {
    if (!respOsc) {
      respOsc = AC.createOscillator();
      respOsc.type = 'square';
      const lp = AC.createBiquadFilter();
      lp.frequency.value = 1600;
      respGain = AC.createGain();
      respGain.gain.value = 0;
      respOsc.connect(lp).connect(respGain).connect(AC.destination);
      respOsc.start();
    }
    const moving = RESP.some(c => c.parkT == null),
      vol = moving && near < 420 ? 0.022 * Math.pow(1 - near / 420, 1.4) * (S.mode == 'in' ? 0.35 : 1) : 0;
    respGain.gain.setTargetAtTime(vol, AC.currentTime, 0.15);
    respOsc.frequency.value = 700 + Math.sin(now * 0.0055) * 180;
  }
}
function invTick(dt) {
  const v = S.inv;
  try {
    respTick(dt);
  } catch (e) {}
  if (!v || S.mode == 'title') return;
  if (!RESP.length && !v.sent && v.end - Date.now() > 3000) {
    v.sent = 1;
    try {
      respSpawn(v);
    } catch (e) {
      console.warn('responders', e);
    }
  }
  if (S.wanted) {
    invEnd();
    respToCops();
    return;
  }
  if (Date.now() < v.end) return;
  const d = Math.hypot(S.x - v.x, S.z - v.z);
  invEnd();
  const nm = v.nm || 'the Village Hall';
  if (d < INV_R) {
    S.hw = 1;
    S.hwMark = 1;
    setWanted(v.st || 3, `Deputies spotted you near ${nm}!`);
    respToCops();
  } else {
    for (const c of RESP) {
      c.parkT = 60;
      c.dest = { x: v.x, z: v.z };
    }
    snd(660, 0.15);
    toast(`Deputies pulled up to ${nm}. You got away clean.`, 3200);
  }
}
function invHud() {
  const v = S.inv;
  if (!v || S.wanted) return '';
  return `<b class="wblink" style="color:#2f7cf6">${'★'.repeat(v.st || 3)}</b> <i style="font-weight:600">Police investigating · leave the area</i>`;
}
