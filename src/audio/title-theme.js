// The title-screen music

const MUS = {
  on: false,
  want: (() => {
    try {
      return localStorage.gtaMusic != '0';
    } catch (e) {
      return true;
    }
  })(),
  out: null,
};

// Title theme: "Rap - Rap Beat" by SolarFLEX (Pixabay), looping
function musStart() {
  if (MUS.on || !MUS.want) return;
  audio();
  if (!AC) return;
  try {
    AC.resume();
  } catch (e) {}
  if (!MUS.out) {
    MUS.out = AC.createGain();
    MUS.out.gain.value = 0;
    MUS.out.connect(AC.destination);
  }
  MUS.on = true;
  const go = b => {
    if (!MUS.on || MUS.src) return;
    const s = AC.createBufferSource();
    s.buffer = b;
    s.loop = true;
    s.connect(MUS.out);
    s.start();
    MUS.src = s;
    const g = MUS.out.gain,
      n = AC.currentTime;
    g.cancelScheduledValues(n);
    g.setValueAtTime(g.value, n);
    g.linearRampToValueAtTime(0.22, n + 1.2);
  };
  if (MUS.buf) go(MUS.buf);
  else if (!MUS.ld) {
    MUS.ld = 1;
    fetch('music/title.mp3')
      .then(r => r.arrayBuffer())
      .then(b => AC.decodeAudioData(b))
      .then(d => {
        MUS.buf = d;
        MUS.ld = 0;
        go(d);
      })
      .catch(() => {
        MUS.ld = 0;
      });
  }
  musBtn();
}
function musStop(fade = 1.8) {
  if (!MUS.on) return;
  MUS.on = false;
  musBtn();
  if (!MUS.out) return;
  const now = AC.currentTime,
    g = MUS.out.gain;
  g.cancelScheduledValues(now);
  g.setValueAtTime(g.value, now);
  g.linearRampToValueAtTime(0, now + fade);
  const s = MUS.src;
  MUS.src = null;
  if (s)
    try {
      s.stop(now + fade + 0.05);
    } catch (e) {}
}
function musBtn() {
  const b = $('mus');
  if (b) {
    b.textContent = MUS.on ? '♫ Theme: on' : '♫ Theme: off';
    b.setAttribute('aria-pressed', MUS.on);
  }
}
(() => {
  const t = $('title');
  if (!t) return;
  const b = document.createElement('button');
  b.id = 'mus';
  b.type = 'button';
  b.style.cssText =
    'font:900 14px/1 Overpass,Arial,sans-serif;letter-spacing:.06em;background:#12081acc;color:#ffcf5a;border:2px solid #ffcf5a;border-radius:6px;padding:13px 14px 10px;cursor:pointer;min-height:48px;box-shadow:4px 4px 0 #12081a';
  b.onclick = e => {
    e.stopPropagation();
    if (MUS.on) {
      musStop(0.4);
      MUS.want = false;
    } else {
      MUS.want = true;
      musStart();
    }
    try {
      localStorage.gtaMusic = MUS.want ? '1' : '0';
    } catch (e) {}
  };
  const go = $('go');
  (go || t).insertAdjacentElement(go ? 'afterend' : 'beforeend', b);
  musBtn();
  if (!MUS.want) return;
  const kick = e => {
    if (S.mode != 'title' || e.target == b || e.target.id == 'go') return;
    musStart();
    if (MUS.on) {
      removeEventListener('pointerdown', kick, true);
      removeEventListener('keydown', kick, true);
    }
  };
  addEventListener('pointerdown', kick, true);
  addEventListener('keydown', kick, true);
  b.textContent = '♫ Tap anywhere for the theme';
})();
