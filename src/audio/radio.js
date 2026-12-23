// Car radio stations

// ---- Car radio: four stations of free music. Tap the 📻 button (it takes the Eat button's spot while you're in a vehicle) or press R.
// Each station plays on its own clock like real radio, so tuning in drops you mid-song. Mission music takes over while it plays.
// Credits for every track (with Creative Commons licenses) are in Menu > Radio credits.
const RADIO_ST = [
  {
    n: 'Grove Radio',
    g: 'Hip hop & rap',
    c: '#f2b632',
    tr: [
      { f: 'grove1', t: 'Hype', a: 'kontraa', l: 'Pixabay Content License', d: 195.0 },
      { f: 'grove2', t: 'No Sleep', a: 'kontraa', l: 'Pixabay Content License', d: 167.0 },
      { f: 'grove3', t: 'Hip Hop', a: 'Sub_Clair', l: 'Pixabay Content License', d: 96.0 },
      { f: 'grove4', t: 'Oldschool Hip-Hop', a: 'Sub_Clair', l: 'Pixabay Content License', d: 159.6 },
      { f: 'grove5', t: 'Fresh', a: 'Alex-Productions', l: 'CC BY-NC 4.0 · Free Music Archive', d: 116.3 },
      { f: 'grove6', t: 'Daring', a: 'Alex-Productions', l: 'CC BY-NC 4.0 · Free Music Archive', d: 83.1 },
      { f: 'grove7', t: 'Car Rap Beat', a: 'GR0ZA', l: 'Pixabay Content License', d: 135.7 },
      { f: 'grove8', t: 'Rap Beat', a: 'SolarFLEX', l: 'Pixabay Content License', d: 90.1 },
      { f: 'grove9', t: 'Rap Beat Beats Music', a: 'prettyjohn1', l: 'Pixabay Content License', d: 85.4 },
    ],
  },
  {
    n: 'The Brew',
    g: 'Rock',
    c: '#d2492f',
    tr: [
      { f: 'brew1', t: 'Hard Rock (Fireman)', a: 'AlexGrohl', l: 'Pixabay Content License', d: 173.7 },
      { f: 'brew3', t: 'Rock', a: 'ViacheslavStarostin', l: 'Pixabay Content License', d: 195.0 },
      { f: 'brew5', t: 'Crying in the Driveway', a: 'kaazoom', l: 'Pixabay Content License', d: 141.4 },
      { f: 'brew2', t: 'Hard Rock', a: 'AlexGrohl', l: 'Pixabay Content License', d: 156.8 },
      { f: 'brew6', t: "Katie's Rock Theme", a: 'Alexander Nakarada', l: 'Pixabay Content License', d: 195.0 },
      { f: 'brew7', t: 'The Riff', a: 'Alexander Nakarada', l: 'Pixabay Content License', d: 181.7 },
      { f: 'brew8', t: "Rockin' the Blues", a: 'Alexander Nakarada', l: 'Pixabay Content License', d: 164.4 },
      { f: 'brew9', t: 'Powerful Rock', a: 'The_Mountain', l: 'Pixabay Content License', d: 155.6 },
    ],
  },
  {
    n: 'TCR Country',
    g: 'Country',
    c: '#c98a3a',
    tr: [
      { f: 'country1', t: 'Fun Country Blues', a: 'Sonican', l: 'Pixabay Content License', d: 126.4 },
      { f: 'country6', t: "Cryin' In My Beer", a: 'Jason Shaw (Audionautix.com)', l: 'CC BY 4.0', d: 195.0 },
      { f: 'country3', t: 'My Banjo And Me', a: 'kaazoom', l: 'Pixabay Content License', d: 162.7 },
      { f: 'country4', t: 'Kansas Country Rock', a: 'NickPanek', l: 'Pixabay Content License', d: 116.2 },
      { f: 'country2', t: 'Wildfire Nights', a: 'kaazoom', l: 'Pixabay Content License', d: 195.0 },
      { f: 'country5', t: 'Banjo And Guitar Showdown', a: 'kaazoom', l: 'Pixabay Content License', d: 162.2 },
      { f: 'country7', t: 'After Midnight Lines', a: 'Turning_Pages', l: 'Pixabay Content License', d: 175.2 },
      { f: 'country8', t: 'My Country', a: 'Monume', l: 'Pixabay Content License', d: 128.6 },
    ],
  },
  {
    n: 'Flick FM',
    g: 'Electronic, house & techno',
    c: '#5fc8e8',
    tr: [
      { f: 'flick1', t: 'House', a: 'Monume', l: 'Pixabay Content License', d: 128.1 },
      { f: 'flick3', t: 'Peak Time Techno Drive', a: 'PWLPL', l: 'Pixabay Content License', d: 195.0 },
      { f: 'flick2', t: 'Slap House', a: 'AleXZavesa', l: 'Pixabay Content License', d: 103.1 },
      { f: 'flick4', t: 'Hard Techno', a: 'Sub_Clair', l: 'Pixabay Content License', d: 120.7 },
      { f: 'flick5', t: 'Melodic Techno #03 (Moogify)', a: 'tAUREON', l: 'Pixabay Content License', d: 195.0 },
      { f: 'flick6', t: 'Dark Techno Sport Beat Action', a: 'Tunetank', l: 'Pixabay Content License', d: 106.2 },
      {
        f: 'flick7',
        t: 'Moonlight Beach',
        a: '1000 Handz (1000handz.com)',
        l: 'CC BY 4.0 · Free Music Archive',
        d: 173.1,
      },
      { f: 'flick8', t: 'Dance Love', a: '1000 Handz (1000handz.com)', l: 'CC BY 4.0 · Free Music Archive', d: 169.0 },
      {
        f: 'flick9',
        t: 'Flow Electric',
        a: '1000 Handz (1000handz.com)',
        l: 'CC BY 4.0 · Free Music Archive',
        d: 128.5,
      },
      { f: 'flick11', t: 'Jessica Circuit', a: 'Colorcast', l: 'CC BY 4.0 · Free Music Archive', d: 172.5 },
      { f: 'flick12', t: 'Losing Grip', a: 'Tommaso Croce', l: 'CC BY 4.0 · Free Music Archive', d: 195.0 },
      { f: 'flick13', t: 'Dance Tonight', a: 'Hotham', l: 'CC BY 4.0 · Free Music Archive', d: 164.3 },
      { f: 'flick14', t: 'Shake me, Baby', a: 'Soft and Furious', l: 'CC0 · Free Music Archive', d: 181.3 },
    ],
  },
];
var RAD = {
  st: (() => {
    try {
      const v = localStorage.gtaRadio;
      return v == null ? 0 : +v;
    } catch (e) {
      return 0;
    }
  })(),
  el: null,
  g: null,
  src: null,
  cur: -1,
  ti: -1,
  on: false,
  chk: 0,
  vol: 0.12,
};
function radIn() {
  return S.mode == 'drive' || S.mode == 'ride';
}
function radPos(si) {
  const st = RADIO_ST[si],
    tot = st.tr.reduce((a, t) => a + t.d, 0);
  let p = (Date.now() / 1000 + si * 977) % tot;
  for (let i = 0; i < st.tr.length; i++) {
    if (p < st.tr[i].d) return [i, p];
    p -= st.tr[i].d;
  }
  return [0, 0];
}
function radEl() {
  if (RAD.el) return RAD.el;
  const a = new Audio();
  a.preload = 'auto';
  a.addEventListener('ended', () => {
    if (RAD.on && RAD.cur >= 0) radTrack(RAD.cur, (RAD.ti + 1) % RADIO_ST[RAD.cur].tr.length, 0, true);
  });
  audio();
  if (AC) {
    try {
      RAD.src = AC.createMediaElementSource(a);
      RAD.g = AC.createGain();
      RAD.g.gain.value = 0;
      RAD.src.connect(RAD.g).connect(AC.destination);
    } catch (e) {
      RAD.g = null;
    }
  }
  RAD.el = a;
  return a;
}
function radGain(v, t = 0.6) {
  if (RAD.g && AC) {
    const now = AC.currentTime,
      g = RAD.g.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(v, now + t);
  } else if (RAD.el) RAD.el.volume = v > 0 ? 0.55 : 0;
}
function radTrack(si, ti, off, say) {
  const a = radEl(),
    st = RADIO_ST[si],
    t = st.tr[ti];
  RAD.cur = si;
  RAD.ti = ti;
  a.src = 'radio/' + t.f + '.mp3';
  if (off > 1)
    a.addEventListener(
      'loadedmetadata',
      () => {
        try {
          a.currentTime = Math.min(off, (a.duration || off + 1) - 1);
        } catch (e) {}
      },
      { once: true },
    );
  a.play().catch(() => {});
  if (say) toast(`📻 ${st.n}: “${t.t}” by ${t.a}`, 2600);
}
function radStart(say) {
  if (RAD.st < 0 || !RADIO_ST[RAD.st]) return;
  audio();
  try {
    AC && AC.resume();
  } catch (e) {}
  const [ti, off] = radPos(RAD.st);
  RAD.on = true;
  radTrack(RAD.st, ti, off, say);
  radGain(RAD.vol, 1);
}
function radStop() {
  if (!RAD.on) return;
  RAD.on = false;
  radGain(0, 0.4);
  const a = RAD.el;
  setTimeout(() => {
    if (!RAD.on && a) a.pause();
  }, 450);
}
function radNext() {
  RAD.st = RAD.st >= RADIO_ST.length - 1 ? -1 : RAD.st + 1;
  try {
    localStorage.gtaRadio = RAD.st;
  } catch (e) {}
  snd(900, 0.04, 'square', 0.03);
  if (RAD.st < 0) {
    radStop();
    toast('📻 Radio off', 1400);
  } else if (radIn() && !HM.cur) {
    RAD.on = false;
    radStart(true);
  } else toast('📻 ' + RADIO_ST[RAD.st].n + (HM.cur ? ' (after the mission music)' : ''), 1800);
  radBtn();
}
function radBtn() {
  const b = $('eat');
  if (!b) return;
  if (RAD && radIn()) {
    const st = RADIO_ST[RAD.st];
    b.style.display = '';
    b.textContent = st ? '📻 ' + st.n : '📻 Radio off';
    b.style.boxShadow = st ? 'inset 0 0 0 2px ' + st.c : '';
  } else {
    b.style.boxShadow = '';
    b.style.display = 'none';
  }
}
function radTick(dt) {
  RAD.chk -= dt;
  if (RAD.chk > 0) return;
  RAD.chk = 0.25;
  const want = S.mode != 'title' && radIn() && RAD.st >= 0 && !HM.cur;
  if (want && !RAD.on) radStart(true);
  else if (!want && RAD.on) radStop();
  radBtn();
}
addEventListener('keydown', e => {
  if (e.code == 'KeyR' && !e.repeat && !open && radIn()) radNext();
});
function radCredits() {
  let d = $('radcred');
  if (!d) {
    d = document.createElement('div');
    d.id = 'radcred';
    d.style.cssText =
      'position:fixed;inset:0;z-index:60;background:#000b;display:flex;align-items:center;justify-content:center;padding:14px';
    d.onclick = e => {
      if (e.target == d) d.style.display = 'none';
    };
    document.body.appendChild(d);
  }
  d.innerHTML =
    '<div style="background:#fff;color:#222;border-radius:12px;max-width:520px;width:100%;max-height:82vh;overflow:auto;padding:16px 18px;font:14px/1.45 system-ui,sans-serif"><h3 style="margin:0 0 6px">📻 Radio credits</h3><p style="margin:0 0 10px;color:#555">All tracks are free to use in games. Thanks to these artists.</p>' +
    RADIO_ST.map(
      s =>
        `<p style="margin:10px 0 4px;font-weight:800;color:${s.c === '#f2b632' ? '#a77400' : s.c}">${s.n} · ${s.g}</p>` +
        s.tr
          .map(
            t =>
              `<div>“${t.t}” by ${t.a}<span style="color:#777"> · ${t.l}${t.u ? ` · <a href="${t.u}" target="_blank" rel="noopener">source</a>` : ''}</span></div>`,
          )
          .join(''),
    ).join('') +
    '<button style="margin-top:14px;width:100%;min-height:42px;border-radius:9px;font-weight:800" onclick="this.closest(\'#radcred\').style.display=\'none\'">Close</button></div>';
  d.style.display = 'flex';
}
(() => {
  const m = $('gfxb') || $('hmb') || $('mutes');
  if (!m) return;
  const b = document.createElement('button');
  b.id = 'radb';
  b.type = 'button';
  b.textContent = '📻 Radio credits';
  b.style.cssText =
    'margin-top:8px;width:100%;min-height:42px;border-radius:9px;font-weight:800;background:#efe8f7;color:#3d1f63;box-shadow:inset 0 0 0 2px #3d1f63';
  b.onclick = radCredits;
  m.insertAdjacentElement('afterend', b);
})();
