// Other players' engines and outdoor sound

// ---- sound: other players' engines you can hear, and a very quiet outdoor ambience
const PENG = new Map();
function peerEngines(dt) {
  if (!AC || S.mode == 'title') return;
  const list = [];
  for (const [id, p] of MP.peers) {
    const g = p.presence && p.presence.g,
      o = p.obj;
    if (!g || !o || g.m != 'd' || !o.car) continue;
    const d = Math.hypot(o.x - S.x, o.z - S.z);
    if (d < 95) list.push([d, id, o, g]);
  }
  list.sort((a, b) => a[0] - b[0]);
  const keep = new Set(list.slice(0, 4).map(l => l[1]));
  for (const [id, e] of PENG)
    if (!keep.has(id)) {
      e.g.gain.setTargetAtTime(0, AC.currentTime, 0.1);
      try {
        e.o.stop(AC.currentTime + 0.4);
      } catch (_) {}
      PENG.delete(id);
    }
  const fx = -Math.sin(S.yaw),
    fz = -Math.cos(S.yaw),
    rx = -fz,
    rz = fx,
    muffle = S.mode == 'in' ? 0.25 : 1;
  for (const [d, id, o, g] of list.slice(0, 4)) {
    let e = PENG.get(id);
    if (!e) {
      const osc = AC.createOscillator(),
        lp = AC.createBiquadFilter(),
        gn = AC.createGain(),
        pan = AC.createStereoPanner ? AC.createStereoPanner() : null;
      osc.type = 'sawtooth';
      lp.frequency.value = 320;
      gn.gain.value = 0;
      osc.connect(lp).connect(gn);
      if (pan) gn.connect(pan).connect(AC.destination);
      else gn.connect(AC.destination);
      osc.start();
      e = { o: osc, g: gn, p: pan };
      PENG.set(id, e);
    }
    const sp = Math.min(70, Math.hypot(+g.vx || 0, +g.vz || 0)),
      f = 1 - d / 95,
      v = 0.032 * f * f * muffle;
    e.g.gain.setTargetAtTime(v, AC.currentTime, 0.08);
    e.o.frequency.setTargetAtTime(42 + sp * 3.4, AC.currentTime, 0.1);
    if (e.p) {
      const dx = o.x - S.x,
        dz = o.z - S.z,
        l = d || 1;
      e.p.pan.setTargetAtTime(clamp((dx * rx + dz * rz) / l, -1, 1) * 0.8, AC.currentTime, 0.08);
    }
  }
}
const AMB = { on: 0, wg: null, t: 0, nextBird: 3, nextCr: 4, crN: 0 };
function ambTick(dt) {
  if (!AC || S.mode == 'title') return;
  const A = AC;
  if (!AMB.on) {
    AMB.on = 1;
    const len = A.sampleRate * 4,
      b = A.createBuffer(1, len, A.sampleRate),
      d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < len; i++) {
      l = l * 0.985 + (Math.random() * 2 - 1) * 0.015;
      d[i] = l * 6;
    }
    const s = A.createBufferSource();
    s.buffer = b;
    s.loop = true;
    const lp = A.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 500;
    AMB.wlp = lp;
    AMB.wg = A.createGain();
    AMB.wg.gain.value = 0;
    s.connect(lp).connect(AMB.wg).connect(A.destination);
    s.start();
  }
  const inside = S.mode == 'in',
    night = S.t >= 20.5 || S.t < 5.5,
    wp = WX.p,
    windV =
      (inside ? 0.004 : 0.012) * (0.75 + Math.sin(performance.now() * 0.00021) * 0.25) * (1 + (wp ? wp.dk * 1.6 : 0));
  AMB.wg.gain.setTargetAtTime(windV, A.currentTime, 0.6);
  AMB.wlp.frequency.setTargetAtTime(inside ? 220 : 500, A.currentTime, 0.5);
  if (inside) return;
  AMB.t += dt;
  if (!night && S.t > 5.8 && S.t < 19.5 && !(wp && wp.rain + wp.snow > 0.2) && AMB.t > AMB.nextBird) {
    AMB.t = 0;
    AMB.nextBird = 7 + Math.random() * 10;
    const t = A.currentTime,
      n = 2 + Math.floor(Math.random() * 3),
      base = 2400 + Math.random() * 1400;
    for (let i = 0; i < n; i++) {
      const o = A.createOscillator(),
        g = A.createGain(),
        t0 = t + i * (0.11 + Math.random() * 0.06);
      o.type = 'sine';
      o.frequency.setValueAtTime(base, t0);
      o.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * 0.3), t0 + 0.08);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.0042, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.1);
      o.connect(g).connect(A.destination);
      o.start(t0);
      o.stop(t0 + 0.12);
    }
  }
  if (night && !(wp && wp.rain + wp.snow > 0.2)) {
    AMB.nextCr -= dt;
    if (AMB.nextCr <= 0) {
      if (AMB.crN > 0) {
        AMB.crN--;
        AMB.nextCr = 0.9 + Math.random() * 0.6;
      } else {
        AMB.crN = 1 + Math.floor(Math.random() * 3);
        AMB.nextCr = 8 + Math.random() * 10;
      }
      const t = A.currentTime,
        f = 3600 + Math.random() * 250;
      for (let i = 0; i < 3; i++) {
        const o = A.createOscillator(),
          g = A.createGain(),
          t0 = t + i * 0.055;
        o.type = 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(0.0007, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.00006, t0 + 0.045);
        o.connect(g).connect(A.destination);
        o.start(t0);
        o.stop(t0 + 0.05);
      }
    }
  }
}
