// The alarm-line hack, automatic masks and spike strips

// ---- the alarm line: hack the box on DESCO's back wall and the silent alarm reaches the sheriff late (60 s instead of 15)
function dsHackSpot() {
  return DS.ph && DS.ph[2] ? [DS.ph[2][0], DS.ph[2][2]] : null;
}
function dsHackOffer() {
  if (S.mode != 'walk' || BK.hack || BK.out) return null;
  const s = djS();
  if (!(BK.rob || djReady(s))) return null;
  const p = dsHackSpot();
  if (!p || Math.hypot(p[0] - S.x, p[1] - S.z) > 2.6) return null;
  return ['Hack the alarm line', dsHackUI];
}
function dsHacked() {
  if (BK.hack) return;
  BK.hack = 1;
  if (BK.rob && BK.st) BK.end = Math.max(BK.end, BK.st + 60000);
  if (crewOn()) crewEv('bkhk', 1);
  snd(880, 0.12);
  setTimeout(() => snd(1320, 0.18), 130);
  toast(
    BK.rob
      ? 'Alarm line spoofed. The sheriff’s dispatch is running late: you’ve got a full minute in there.'
      : 'Alarm line spoofed. When the crew holds up DESCO, the sheriff gets there in 60 seconds instead of 15.',
    4200,
  );
  dsBar();
}
// signal tuning: line your wave up with the alarm's carrier and hold it there; three lines
function dsHackUI() {
  let st = 0,
    f = 1.6,
    a = 0.5,
    tf0 = 0,
    ta = 0,
    hold = 0,
    done = false,
    t0 = performance.now(),
    last = t0,
    keys = {};
  const N = 3;
  const pick = () => {
    tf0 = 1 + Math.random() * 3;
    ta = 0.25 + Math.random() * 0.65;
    f = Math.max(0.6, Math.min(4.4, tf0 + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random())));
    a = Math.max(0.15, Math.min(0.95, ta + (Math.random() < 0.5 ? -0.3 : 0.3)));
    hold = 0;
  };
  pick();
  $('menub').innerHTML =
    `<h2>Alarm line</h2><p style="font-size:14px;margin:0 0 6px">Tune your signal (green) onto the alarm’s carrier (white) and hold it there until the bar fills. <b id="hkst">Line 1 of ${N}</b></p>
  <canvas id="hkc" width="320" height="130" style="width:100%;max-width:420px;display:block;margin:0 auto;background:#0d1512;border-radius:8px"></canvas>
  <div style="height:8px;border-radius:4px;background:#333;margin:8px 0;overflow:hidden"><div id="hkb" style="height:100%;width:0;background:#4fdf5a"></div></div>
  <label style="display:block;font-weight:700;font-size:14px">Frequency (A / D)<input id="hkf" type="range" min="0.6" max="4.4" step="0.01" style="width:100%"></label>
  <label style="display:block;font-weight:700;font-size:14px">Strength (W / S)<input id="hka" type="range" min="0.15" max="0.95" step="0.01" style="width:100%"></label>
  <div class="act"><button id="hkx">Stop</button></div>`;
  const cv = $('hkc'),
    cx = cv.getContext('2d'),
    fi = $('hkf'),
    ai = $('hka');
  fi.value = f;
  ai.value = a;
  fi.oninput = () => {
    f = +fi.value;
  };
  ai.oninput = () => {
    a = +ai.value;
  };
  const kd = e => {
      if (['KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(e.code)) {
        keys[e.code] = 1;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    ku = e => {
      keys[e.code] = 0;
    };
  addEventListener('keydown', kd, true);
  addEventListener('keyup', ku, true);
  const end = () => {
    done = true;
    removeEventListener('keydown', kd, true);
    removeEventListener('keyup', ku, true);
  };
  $('hkx').onclick = () => {
    end();
    dlg('menu', false);
  };
  const wave = (fr, am, ph, col, w) => {
    cx.strokeStyle = col;
    cx.lineWidth = w;
    cx.beginPath();
    for (let x = 0; x <= 320; x += 3) {
      const y = 65 - Math.sin((x / 320) * fr * PI * 2 + ph) * am * 55;
      x ? cx.lineTo(x, y) : cx.moveTo(x, y);
    }
    cx.stroke();
  };
  const tick = now => {
    if (done) return;
    if ($('menu').style.display != 'flex') {
      end();
      return;
    }
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const t = (now - t0) / 1000;
    if (keys.KeyA) f -= dt * 0.9;
    if (keys.KeyD) f += dt * 0.9;
    if (keys.KeyW) a += dt * 0.45;
    if (keys.KeyS) a -= dt * 0.45;
    f = Math.max(0.6, Math.min(4.4, f));
    a = Math.max(0.15, Math.min(0.95, a));
    if (keys.KeyA || keys.KeyD) fi.value = f;
    if (keys.KeyW || keys.KeyS) ai.value = a;
    const cf = tf0 + Math.sin(t * 0.7) * 0.06,
      ca = ta + Math.sin(t * 0.9 + 1) * 0.03,
      ok = Math.abs(f - cf) < 0.12 && Math.abs(a - ca) < 0.07;
    hold = ok ? hold + dt / 1.6 : Math.max(0, hold - dt * 0.6);
    cx.fillStyle = '#0d1512';
    cx.fillRect(0, 0, 320, 130);
    cx.strokeStyle = '#1d2b25';
    cx.lineWidth = 1;
    for (let y = 15; y < 130; y += 25) {
      cx.beginPath();
      cx.moveTo(0, y);
      cx.lineTo(320, y);
      cx.stroke();
    }
    wave(cf, ca, t * 2, 'rgba(255,255,255,.75)', 3);
    wave(f, a, t * 2, ok ? '#4fdf5a' : '#3fae6a', 2);
    $('hkb').style.width = Math.min(100, hold * 100) + '%';
    if (hold >= 1) {
      st++;
      snd(990, 0.1, 'square', 0.07);
      if (st >= N) {
        end();
        dlg('menu', false);
        dsHacked();
        return;
      }
      pick();
      fi.value = f;
      ai.value = a;
      $('hkst').textContent = `Line ${st + 1} of ${N}`;
    }
    requestAnimationFrame(tick);
  };
  dlg('menu', true);
  requestAnimationFrame(tick);
}
// rubber caricature or clown, at random, pulled on when the crew walks in for the job
function dsAutoMask() {
  if (dsMasked()) return;
  try {
    FIT.wear.face = Math.random() < 0.5 ? 'hmask' : 'cmask';
    fitSave();
    MP.lastSent = '';
  } catch (e) {
    return;
  }
  toast(`You pull on ${FIT.wear.face == 'cmask' ? 'a clown mask' : 'a rubber robber mask'} before you walk in.`, 2600);
}
// ---- spike strips: Dan's, one set per crew member per run, thrown out of the back by a passenger during the getaway
const SPK = [];
let spkHave = (() => {
  try {
    return localStorage.gtaSpk == '1';
  } catch (e) {
    return false;
  }
})();
try {
  if (!PKEYS.includes('gtaSpk')) PKEYS.push('gtaSpk');
} catch (e) {}
function spkCan() {
  return spkHave && !BK.spk && S.mode == 'ride' && S.ride && (BK.out || BK.rob || BK.cc) && !BK.paid && !BK.lost;
}
function spkMesh() {
  const q = new G(),
    f = tf(0, 0, 0, 0);
  q.box(f, 0, 0, 0, 4.2, 0.05, 0.42, '#2a2a2c');
  for (let i = 0; i < 14; i++) {
    const x = -1.95 + i * 0.3;
    q.box(f, x, 0.05, -0.09, 0.05, 0.12, 0.05, '#c9ced4');
    q.box(f, x + 0.15, 0.05, 0.09, 0.05, 0.12, 0.05, '#c9ced4');
  }
  q.box(f, -2.15, 0, 0, 0.12, 0.1, 0.5, '#f2c200');
  q.box(f, 2.15, 0, 0, 0.12, 0.1, 0.5, '#f2c200');
  return q.mesh(mat);
}
function spkPlace(x, z, h, remote, nm) {
  const m = spkMesh(),
    y = ground(x, z);
  m.position.set(x, y + 0.02, z);
  m.rotation.y = h;
  world.add(m);
  SPK.push({ x, z, h, t: 45, m, id: Math.random() });
  if (remote && nm) toast(`${nm} threw out a spike strip.`, 1600);
}
function spkDrop() {
  if (!spkCan()) return;
  const p = hostPose(S.ride.sid);
  if (!p) {
    toast('Can’t reach the back window right now.', 1400);
    return;
  }
  const K = KINDS[p.k] || { l: 4.6 },
    fx = Math.sin(p.h),
    fz = Math.cos(p.h),
    x = p.x - fx * (K.l / 2 + 1.6),
    z = p.z - fz * (K.l / 2 + 1.6);
  BK.spk = 1;
  spkPlace(x, z, p.h);
  if (crewOn()) crewEv('bksp', `${x.toFixed(1)}|${z.toFixed(1)}|${p.h.toFixed(2)}`);
  snd(330, 0.15, 'square', 0.08);
  snd(180, 0.2, 'sawtooth', 0.05);
  toast('Spike strip out the back! Any cop that drives over it crawls for a few seconds.', 2600);
}
// a cop that drives over a strip is held to 30 mph for 5 seconds
function spkCop(c, dt) {
  if (c.spkT > 0) {
    c.spkT -= dt;
    if (c.v > 13.4) c.v = 13.4;
    if (c.v < -13.4) c.v = -13.4;
  }
  if (!SPK.length) return;
  for (const s of SPK) {
    if (c.spkId === s.id) continue;
    const dx = c.x - s.x,
      dz = c.z - s.z,
      fa = dx * Math.sin(s.h) + dz * Math.cos(s.h),
      la = dx * Math.cos(s.h) - dz * Math.sin(s.h);
    if (Math.abs(fa) < 1.9 && Math.abs(la) < 2.6) {
      c.spkId = s.id;
      c.spkT = 5;
      if (c.v > 13.4) c.v = 13.4;
      snd(90, 0.12, 'square', 0.05);
    }
  }
}
function spkTick(dt) {
  for (let i = SPK.length - 1; i >= 0; i--) {
    const s = SPK[i];
    s.t -= dt;
    if (s.t <= 0 || !(BK.out || BK.rob)) {
      world.remove(s.m);
      SPK.splice(i, 1);
    }
  }
  let b = $('spkb');
  const can = spkCan();
  if (can && !b) {
    b = document.createElement('button');
    b.id = 'spkb';
    b.textContent = 'Drop spike strip (X)';
    b.className = 'sm';
    b.style.cssText =
      'padding:10px 14px;border-radius:10px;border:0;background:#c0392b;color:#fff;font-weight:800;font-size:15px;box-shadow:0 2px 8px #0006';
    b.onclick = e => {
      e.preventDefault();
      spkDrop();
    };
    const br = $('br'),
      ac = $('act');
    if (br && ac) br.insertBefore(b, ac);
    else document.body.appendChild(b);
  }
  if (b) b.style.display = can && !PAD.on ? 'block' : 'none';
  if (can && !BK.spkHint) {
    BK.spkHint = 1;
    toast('You’re riding: press X (or the red button) to throw a spike strip out the back.', 3600);
  }
}
addEventListener('keydown', e => {
  if (e.code != 'KeyX' || e.repeat) return;
  const a = document.activeElement;
  if (a && (a.tagName == 'INPUT' || a.tagName == 'TEXTAREA')) return;
  if (spkCan()) {
    e.preventDefault();
    spkDrop();
  }
});
function spkDanRow() {
  const s = djS();
  if (!s || !s.job || spkHave) return '';
  return `<div class="row"><b>Spike strips<br><span style="font-size:13px;font-weight:500;opacity:.75">For the DESCO getaway. One set a run, thrown out the back while you ride. Jeremy’s tab.</span></b><span>Paid</span><button id="dspk" class="q" style="width:auto;padding:0 12px">Take</button></div>`;
}
function spkDanBind() {
  const b = $('dspk');
  if (!b) return;
  b.onclick = () => {
    spkHave = true;
    try {
      localStorage.gtaSpk = '1';
    } catch (e) {}
    snd(880, 0.12);
    toast(
      '“Toss ’em out the back and watch ’em pop.” Dan hands you a roll of spike strips. You get a fresh set every run.',
      3800,
    );
    danUI();
  };
}
