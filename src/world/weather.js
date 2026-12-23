// Rain, snow and storms

gfxApply();
// snow can build up on the ground: terrain shares one material that whitens flat ground
const SNOWU = { value: 0 };
const TERMAT = new T.MeshLambertMaterial({ vertexColors: true });
TERMAT.onBeforeCompile = sh => {
  sh.uniforms.uSnow = SNOWU;
  sh.vertexShader =
    'uniform float uSnow;\n' +
    sh.vertexShader.replace(
      '#include <color_vertex>',
      '#include <color_vertex>\n vColor.rgb=mix(vColor.rgb,vec3(.8,.82,.86),uSnow*smoothstep(.8,.97,normal.y));',
    );
};

// ---- Weather: uncommon, random, and the same for everyone online (picked from the clock in 8-minute stretches) ----
const WXT = {
  clear: { cov: 0.18, dk: 0, fog: 1, rain: 0, snow: 0, lt: 0, n: '' },
  cloudy: { cov: 0.74, dk: 0.18, fog: 0.8, rain: 0, snow: 0, lt: 0, n: 'Cloudy' },
  rain: { cov: 0.93, dk: 0.38, fog: 0.55, rain: 1, snow: 0, lt: 0, n: 'Rain' },
  storm: { cov: 1, dk: 0.62, fog: 0.42, rain: 1.7, snow: 0, lt: 1, n: 'Thunderstorm' },
  snow: { cov: 0.88, dk: 0.22, fog: 0.42, rain: 0, snow: 1, lt: 0, n: 'Snow' },
};
const WX_SLOT = 8 * 60e3,
  WX_FADE = 45e3;
function wxPick(slot) {
  let h = Math.imul((slot | 0) ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  const r = (h >>> 0) / 4294967296;
  return r < 0.7 ? 'clear' : r < 0.85 ? 'cloudy' : r < 0.93 ? 'rain' : r < 0.96 ? 'storm' : 'snow';
}
const WX = { p: null, name: '', snowCover: 0, fl: 0, ltT: 8, thunderAt: 0, rainG: null };
function wxNow() {
  const now = Date.now(),
    slot = Math.floor(now / WX_SLOT);
  let cur = wxPick(slot),
    prev = wxPick(slot - 1),
    k = Math.min(1, (now % WX_SLOT) / WX_FADE);
  if (window.__wx && WXT[window.__wx]) {
    cur = prev = window.__wx;
    k = 1;
  }
  const A = WXT[prev],
    B = WXT[cur],
    P = {};
  for (const f of ['cov', 'dk', 'fog', 'rain', 'snow', 'lt']) P[f] = lerp(A[f], B[f], k);
  P.n = k > 0.5 ? B.n : A.n;
  return P;
}
const PRC = { rain: null, snow: null };
function prcInit() {
  const L = GFXL.high;
  {
    const g = new T.BufferGeometry(),
      pos = new Float32Array(L.rain * 6);
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const l = new T.LineSegments(
      g,
      new T.LineBasicMaterial({ color: 0xaebccc, transparent: true, opacity: 0.42, depthWrite: false }),
    );
    l.frustumCulled = false;
    l.visible = false;
    scene.add(l);
    const d = [];
    for (let i = 0; i < L.rain; i++)
      d.push([Math.random() * 60 - 30, Math.random() * 24 - 8, Math.random() * 60 - 30, 18 + Math.random() * 6]);
    PRC.rain = { g, l, pos, d };
  }
  {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d'),
      gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.5, 'rgba(255,255,255,.6)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 32, 32);
    const g = new T.BufferGeometry(),
      pos = new Float32Array(L.snow * 3);
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(
      g,
      new T.PointsMaterial({
        size: 0.16,
        map: new T.CanvasTexture(c),
        transparent: true,
        depthWrite: false,
        color: 0xffffff,
      }),
    );
    pts.frustumCulled = false;
    pts.visible = false;
    scene.add(pts);
    const d = [];
    for (let i = 0; i < L.snow; i++)
      d.push([Math.random() * 50 - 25, Math.random() * 20 - 6, Math.random() * 50 - 25, Math.random() * 6.3]);
    PRC.snow = { g, pts, pos, d };
  }
}

function wxApply(dt) {
  if (!PRC.rain) prcInit();
  const P = wxNow();
  WX.p = P;
  WX.name = P.n;
  const out = S.mode != 'in' && S.mode != 'title',
    L = GFXL[GFX.lvl];
  // light, sky and haze
  sun.intensity *= clamp(1 - (P.cov - 0.18) * 0.55 - P.dk * 0.9, 0.06, 1);
  hemi.intensity *= 1 + (P.cov - 0.18) * 0.3 - P.dk * 0.6;
  const grey = cB
      .setRGB(P.snow > 0.3 ? 0.62 : 0.42, P.snow > 0.3 ? 0.65 : 0.45, P.snow > 0.3 ? 0.7 : 0.5)
      .multiplyScalar(0.25 + 0.75 * clamp(hemi.intensity / 1.6, 0, 1)),
    mix = clamp(P.cov * 0.45 + P.dk * 0.4, 0, 0.9);
  skyU.a.value.lerp(grey, mix);
  skyU.b.value.lerp(grey, mix);
  scene.fog.color.copy(skyU.b.value);
  if (out) {
    scene.fog.near *= P.fog;
    scene.fog.far *= P.fog;
  }
  skyU.cov.value = P.cov;
  skyU.dk.value = P.dk;
  // wet roads in the rain, snow building up on the ground
  const wet = Math.min(1, P.rain);
  roadMat.color.setScalar(1 - 0.3 * wet);
  paintMat.color.setScalar(1 - 0.18 * wet);
  WX.snowCover += ((P.snow > 0.5 ? 1 : 0) - WX.snowCover) * Math.min(1, dt / (P.snow > 0.5 ? 70 : 120));
  SNOWU.value = WX.snowCover;
  // lightning
  WX.fl = Math.max(0, WX.fl - dt * 4.5);
  if (P.lt > 0.6) {
    WX.ltT -= dt;
    if (WX.ltT <= 0) {
      WX.ltT = 6 + Math.random() * 12;
      WX.fl = 1;
      setTimeout(() => {
        WX.fl = Math.max(WX.fl, 0.7);
      }, 130);
      const delay = 600 + Math.random() * 2400;
      setTimeout(() => thunder(), delay);
    }
  }
  if (out) {
    hemi.intensity += WX.fl * 2.2;
    skyU.fl.value = WX.fl * 0.55;
  } else skyU.fl.value = 0;
  // rain streaks and snowflakes around the camera
  const cx = cam.position.x,
    cy = cam.position.y,
    cz = cam.position.z;
  {
    const R2 = PRC.rain,
      n = out ? Math.floor(L.rain * Math.min(1, P.rain)) : 0;
    R2.l.visible = n > 0;
    if (n > 0) {
      const wx = 1.2 * P.dk,
        wz = 0.6 * P.dk;
      for (let i = 0; i < n; i++) {
        const d = R2.d[i];
        d[1] -= d[3] * dt;
        if (d[1] < -8) {
          d[1] += 24;
          d[0] = Math.random() * 60 - 30;
          d[2] = Math.random() * 60 - 30;
        }
        const x = cx + d[0],
          y = cy + d[1],
          z = cz + d[2],
          k = i * 6,
          len = 0.045;
        R2.pos[k] = x;
        R2.pos[k + 1] = y;
        R2.pos[k + 2] = z;
        R2.pos[k + 3] = x - wx * len;
        R2.pos[k + 4] = y + d[3] * len;
        R2.pos[k + 5] = z - wz * len;
      }
      R2.g.setDrawRange(0, n * 2);
      R2.g.attributes.position.needsUpdate = true;
    }
  }
  {
    const S2 = PRC.snow,
      n = out ? Math.floor(L.snow * Math.min(1, P.snow)) : 0;
    S2.pts.visible = n > 0;
    if (n > 0) {
      const t = performance.now() / 1000;
      for (let i = 0; i < n; i++) {
        const d = S2.d[i];
        d[1] -= 1.25 * dt;
        if (d[1] < -6) {
          d[1] += 20;
          d[0] = Math.random() * 50 - 25;
          d[2] = Math.random() * 50 - 25;
        }
        const k = i * 3;
        S2.pos[k] = cx + d[0] + Math.sin(t * 0.8 + d[3]) * 0.6;
        S2.pos[k + 1] = cy + d[1];
        S2.pos[k + 2] = cz + d[2] + Math.cos(t * 0.6 + d[3]) * 0.6;
      }
      S2.g.setDrawRange(0, n);
      S2.g.attributes.position.needsUpdate = true;
    }
  }
  // rain on the roof
  if (AC) {
    if (!WX.rainG) {
      const len = AC.sampleRate * 2,
        b = AC.createBuffer(1, len, AC.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = AC.createBufferSource();
      s.buffer = b;
      s.loop = true;
      const bp = AC.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1500;
      bp.Q.value = 0.5;
      WX.rainLP = AC.createBiquadFilter();
      WX.rainLP.type = 'lowpass';
      WX.rainLP.frequency.value = 6000;
      WX.rainG = AC.createGain();
      WX.rainG.gain.value = 0;
      s.connect(bp).connect(WX.rainLP).connect(WX.rainG).connect(AC.destination);
      s.start();
    }
    WX.rainG.gain.setTargetAtTime(
      (S.mode == 'title' ? 0 : S.mode == 'in' ? 0.0072 : 0.018) * Math.min(1.3, P.rain),
      AC.currentTime,
      0.5,
    );
    WX.rainLP.frequency.setTargetAtTime(S.mode == 'in' ? 900 : 6000, AC.currentTime, 0.3);
  }
}
function thunder() {
  if (!AC || S.mode == 'title') return;
  const A = AC,
    t = A.currentTime,
    len = A.sampleRate * 4,
    b = A.createBuffer(1, len, A.sampleRate),
    d = b.getChannelData(0);
  let l = 0;
  for (let i = 0; i < len; i++) {
    l = l * 0.97 + (Math.random() * 2 - 1) * 0.03;
    d[i] = l * 8;
  }
  const s = A.createBufferSource();
  s.buffer = b;
  const lp = A.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 220;
  const g = A.createGain(),
    v = S.mode == 'in' ? 0.036 : 0.078;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.08);
  g.gain.setValueAtTime(v * 0.8, t + 0.5);
  g.gain.exponentialRampToValueAtTime(0.001, t + 3.6);
  s.connect(lp).connect(g).connect(A.destination);
  s.start(t);
  s.stop(t + 4);
}
