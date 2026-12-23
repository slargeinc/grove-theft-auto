// Mission music

// ---- Mission music: looping tracks from Pixabay Music (free for use in games).
// The Realist's Ty job: "Secret Spy Operation Background Music for Stealth Missions" by DesiFreeMusic while tailing, then "Hip Hop - Stealth" by AntipodeanWriter from the meet on.
// Setups: "Night Investigation (True Crime)" by leberch. The break-in: "Grey Colors (Tension Crime)" by leberch, from 10 PM once the preps are done until the payout.
// DESCO job: setups use "Night Investigation" too. Heading to the bank once the setups are done: "Action in Suspense" by Sonican (Pixabay).
// From the hold-up through the chase and the plane until the success screen is closed: "Jessica Circuit" by Colorcast (CC BY 4.0, Free Music Archive; the Flick FM file).
// The Realist's river job: "Gangster Hip-Hop Beat" by Tunetank, from the fight through the chase and the boss.
// HMG evens out how loud each file is mastered (measured in LUFS) so every mission track plays at the same level (about -14 LUFS before the music volume).
const HM = {
  want: (() => {
    try {
      return localStorage.gtaHMus != '0';
    } catch (e) {
      return true;
    }
  })(),
  cur: null,
  buf: {},
  loading: {},
  src: null,
  g: null,
  out: null,
  chk: 0,
  vol: 0.105,
};
const HMF = {
    setup: 'music/setup.mp3?v=2',
    heist: 'music/heist.mp3?v=2',
    boss: 'music/boss.mp3',
    rat1: 'music/rat1.mp3',
    rat2: 'music/rat2.mp3',
    approach: 'music/approach.mp3',
    desco: 'radio/flick11.mp3',
  },
  HMG = { setup: 1.88, heist: 1.03, boss: 0.58, rat1: 1.09, rat2: 1.08, approach: 0.83, desco: 1.2 };
function hmLoad(k) {
  if (HM.buf[k] || HM.loading[k]) return;
  HM.loading[k] = 1;
  fetch(HMF[k])
    .then(r => r.arrayBuffer())
    .then(b => AC.decodeAudioData(b))
    .then(d => {
      HM.buf[k] = d;
      HM.loading[k] = 0;
      if (HM.cur == k && !HM.src) hmPlay(k);
    })
    .catch(() => {
      HM.loading[k] = 0;
    });
}
function hmPlay(k) {
  const b = HM.buf[k];
  if (!b) return hmLoad(k);
  const A = AC,
    now = A.currentTime;
  if (!HM.out) {
    HM.out = A.createGain();
    HM.out.gain.value = 1;
    HM.out.connect(A.destination);
  }
  const s = A.createBufferSource(),
    g = A.createGain();
  s.buffer = b;
  s.loop = true;
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(HM.vol * (HMG[k] || 1), now + 2);
  s.connect(g).connect(HM.out);
  s.start(now);
  HM.src = s;
  HM.g = g;
}
function hmStopCur(fade = 1.5) {
  if (!HM.src) return;
  const A = AC,
    now = A.currentTime,
    s = HM.src,
    g = HM.g;
  g.gain.cancelScheduledValues(now);
  g.gain.setValueAtTime(g.gain.value, now);
  g.gain.linearRampToValueAtTime(0, now + fade);
  try {
    s.stop(now + fade + 0.05);
  } catch (e) {}
  HM.src = null;
  HM.g = null;
}
function hmSet(k) {
  if (k == HM.cur) return;
  if (!AC) {
    if (!k) return;
    audio();
    if (!AC) return;
  }
  try {
    AC.resume();
  } catch (e) {}
  hmStopCur();
  HM.cur = k;
  if (k) hmPlay(k);
}
function hmPhase() {
  try {
    if (S.mode == 'title' || !HM.want) return null;
    if (typeof BF != 'undefined' && BF.on) return 'heist';
    if (S.place == 'pd' && S.mode == 'in') return PDV.alarm ? 'boss' : 'rat1';
    if (REAL.m == 9 && CORN.st == 'hold') return 'boss';
    if (REAL.m == 3 && RV.on && !S.rchain && (RV.st == 'fight' || RV.st == 'flee' || RV.st == 'boss')) return 'boss';
    if (REAL.m == 5 && RAT.ty) {
      if (RAT.met && ['meet', 'saw', 'choice', 'run', 'bolt'].includes(RAT.st)) return 'rat2';
      if (!RAT.met && (RAT.st == 'walk' || RAT.st == 'run')) return 'rat1';
    }
    {
      const d = dsMusic();
      if (d) return d;
    }
    if (S.place == 'vhall' || S.hLoot > 0) return 'heist';
    if (!H.job) {
      const s = bhS();
      if (s && s.job && !bhReady(s)) {
        const n = bhNext(),
          near = n && Math.hypot(n.x - S.x, n.z - S.z) < 350;
        return near ||
          S.hw ||
          (MAR.boat && S.car === MAR.boat) ||
          (BG.on && s.sc.includes(0) && dusk() && Math.hypot(BG.x - S.x, BG.z - S.z) < 400)
          ? 'setup'
          : null;
      }
      return null;
    }
    if (prepsDone() && !H.dhot) return night() ? 'heist' : null;
    const n = heistNext(),
      near = n && Math.hypot(n.x - S.x, n.z - S.z) < 350;
    if (!H.van) return near || (S.car && S.car.wv) || S.hw ? 'setup' : null;
    if (H.cs.includes(0)) return near ? 'setup' : null;
    return near || S.hw || H.dhot ? 'setup' : null;
  } catch (e) {
    return null;
  }
}
function hmUpdate(dt) {
  HM.chk -= dt;
  if (HM.chk > 0) return;
  HM.chk = 0.5;
  const k = hmPhase();
  if (k) hmLoad(k);
  if (k != HM.cur) hmSet(k);
}
function hmBtn() {
  const b = $('hmb');
  if (b) b.textContent = HM.want ? '♫ Heist music: on · tap to turn off' : '♫ Heist music: off · tap to turn on';
}
(() => {
  const m = $('pvpb') || $('mutes');
  if (!m) return;
  const b = document.createElement('button');
  b.id = 'hmb';
  b.type = 'button';
  b.style.cssText =
    'margin-top:8px;width:100%;min-height:42px;border-radius:9px;font-weight:800;background:#e6eef7;color:#173a63;box-shadow:inset 0 0 0 2px #173a63';
  b.onclick = () => {
    HM.want = !HM.want;
    try {
      localStorage.gtaHMus = HM.want ? '1' : '0';
    } catch (e) {}
    if (!HM.want) hmSet(null);
    hmBtn();
  };
  m.insertAdjacentElement('afterend', b);
  hmBtn();
})();
