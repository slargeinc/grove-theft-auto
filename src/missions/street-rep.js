// Street rep: numbered levels with no cap, titles for ranges of levels, and what they unlock

// ---- rep comes from doing things around town. Levels unlock titles, car paint and clothes that money can't buy.
// did(what, n) is called wherever something worth counting happens; it feeds both rep and the daily jobs.
const REP_FOR = { pizza: 10, reg: 20, gang: 3, sell: 2, train: 40, truck: 60, kp: 40, mg: 100, vh: 150, big: 300 };
// titles cover a range of levels, starting at the level given; the last one goes on forever
const REP_LV = [
  [1, 'New in Town'],
  [6, 'Known Face'],
  [21, 'Corner Kid'],
  [36, 'Hustler'],
  [51, 'Street Runner'],
  [66, 'Crook'],
  [81, 'Shot Caller'],
  [101, 'Big Fish'],
  [126, 'Kingmaker'],
  [151, 'Legend of Coal Grove'],
];
// rep needed for the next level: 40 for the first, 6 more each time, and never more than 360
// (level 150 takes about 45,000 rep, the same as 150 big heists)
const repCost = l => Math.min(360, 34 + 6 * l);
// [level, color name, hex]: only offered once you're that level
const REP_PAINT = [
  [5, 'Lime', '#8fce1f'],
  [15, 'Ice blue', '#8fd3f0'],
  [30, 'Hot magenta', '#d1127f'],
  [50, 'Gold', '#c99a1e'],
];
S.rep = 0;
try {
  S.rep = Math.max(0, +localStorage.gtaRep || 0);
} catch (e) {}
// [level, rep into it, rep it takes to finish it]
function repAt(r) {
  let l = 1;
  r = Math.max(0, +r || 0);
  while (r >= repCost(l)) r -= repCost(l++);
  return [l, r, repCost(l)];
}
const repLv = r => repAt(r)[0];
const repBin = l => {
  let i = 0;
  while (i + 1 < REP_LV.length && l >= REP_LV[i + 1][0]) i++;
  return i;
};
const repTitle = l => REP_LV[repBin(l)][1];
// every color you can pick right now
const paints = () => PAINT.concat(REP_PAINT.filter(p => repLv(S.rep) >= p[0]).map(p => [p[1], p[2]]));
// ---- things you haven't unlocked yet still show, with a lock on them. Hover (or tap) one to see its name and level
const LOCK =
  '<span aria-hidden="true" style="position:absolute;inset:0;margin:auto;width:28px;height:28px;border-radius:50%;background:rgba(20,32,26,.78);display:grid;place-items:center;font-size:15px;line-height:1;pointer-events:none">🔒</span>';
const lockText = (n, l) => `${n} - Unlocked at level ${l}`;
// the grid of car colors: yours to pick first, then the locked ones
function swatches(col) {
  const st = `height:48px;border-radius:9px;`;
  return `<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px">${paints()
    .map(
      ([n, h]) =>
        `<button class="sw" data-c="${h}" aria-label="${n}" title="${n}" style="${st}background:${h};box-shadow:${h == col ? '0 0 0 3px #14201a,0 0 0 6px #ffc61a' : 'inset 0 0 0 1px #0003'}"></button>`,
    )
    .join('')}${REP_PAINT.filter(p => repLv(S.rep) < p[0])
    .map(
      ([l, n, h]) =>
        `<button data-lk="${lockText(n, l)}" aria-disabled="true" aria-label="${lockText(n, l)}" style="${st}position:relative;cursor:not-allowed;background:${h};box-shadow:inset 0 0 0 1px #0003">${LOCK}</button>`,
    )
    .join('')}</div>`;
}
const LOCKT = { el: null, iv: 0, t: 0 };
function lockTip(el, touch) {
  let e = $('lktip');
  if (!el) {
    LOCKT.el = null;
    clearInterval(LOCKT.iv);
    if (e) e.style.display = 'none';
    return;
  }
  if (!e) {
    e = document.createElement('div');
    e.id = 'lktip';
    e.setAttribute('role', 'tooltip');
    e.style.cssText =
      'position:fixed;z-index:9999;max-width:min(280px,80vw);background:#14201a;color:#fff;font:800 15px/1.25 Overpass,Arial,sans-serif;padding:8px 12px 6px;border-radius:9px;box-shadow:0 4px 14px #0006;pointer-events:none;text-align:center';
    document.body.append(e);
  }
  LOCKT.el = el;
  LOCKT.t = touch ? performance.now() + 2600 : Infinity;
  e.textContent = el.dataset.lk;
  e.style.display = 'block';
  const b = el.getBoundingClientRect(),
    w = e.offsetWidth,
    h = e.offsetHeight;
  e.style.left = clamp(b.left + b.width / 2 - w / 2, 8, Math.max(8, innerWidth - w - 8)) + 'px';
  e.style.top = (b.top - h - 8 > 4 ? b.top - h - 8 : b.bottom + 8) + 'px';
  clearInterval(LOCKT.iv);
  LOCKT.iv = setInterval(() => {
    if (!el.isConnected || !el.offsetParent || performance.now() > LOCKT.t) lockTip(null);
  }, 150);
}
const lockAt = e => (e.target.closest ? e.target.closest('[data-lk]') : null);
document.addEventListener('pointerover', e => {
  if (e.pointerType == 'touch') return;
  const l = lockAt(e);
  if (l !== LOCKT.el) lockTip(l);
});
document.addEventListener('focusin', e => {
  const l = lockAt(e);
  if (l && l.matches(':focus-visible')) lockTip(l);
});
// on a phone a tap shows it. The list may redraw on that tap, so find the item again afterward
document.addEventListener(
  'click',
  e => {
    const l = lockAt(e);
    if (!l) return;
    const t = l.dataset.lk;
    setTimeout(() => {
      const n = l.isConnected ? l : [...document.querySelectorAll('[data-lk]')].find(x => x.dataset.lk == t);
      if (n) lockTip(n, 1);
    }, 0);
  },
  true,
);
const repItems = () => Object.entries(ITEMS).filter(([, it]) => it.rep);
function repGrant() {
  const l = repLv(S.rep);
  let ch = 0;
  for (const [id, it] of repItems())
    if (l >= it.rep && !FIT.own.includes(id)) {
      FIT.own.push(id);
      ch = 1;
    }
  if (ch) fitSave();
}
function repSave() {
  try {
    localStorage.gtaRep = String(Math.round(S.rep));
  } catch (e) {}
  try {
    cloudSoon();
  } catch (e) {}
}
// small messages under the money line, so they never cover up a mission message
const REPQ = [];
let repPopT = 0;
function repPop(t, big) {
  if (REPQ.length > 5) REPQ.shift();
  REPQ.push([t, big ? 1 : 0]);
}
function repPopTick() {
  const now = performance.now();
  let e = $('repp');
  if (now < repPopT) return;
  if (!REPQ.length) {
    if (e) e.style.opacity = 0;
    return;
  }
  if (!e) {
    e = document.createElement('div');
    e.id = 'repp';
    e.setAttribute('role', 'status');
    e.style.cssText =
      'margin-top:8px;max-width:min(300px,62vw);width:fit-content;background:rgba(20,32,26,.9);color:#ffd84a;font-weight:800;border-radius:9px;padding:7px 11px 5px;transition:opacity .3s;opacity:0;pointer-events:none;line-height:1.25';
    $('tl').append(e);
  }
  const [t, big] = REPQ.shift();
  e.textContent = t;
  e.style.fontSize = big ? '18px' : '15px';
  e.style.opacity = 1;
  repPopT = now + (big ? 5200 : 2200);
}
// what levels a to b unlock
function repUnlocks(a, b) {
  return [
    ...REP_PAINT.filter(p => p[0] >= a && p[0] <= b).map(p => [p[0], `${p[1]} car paint`]),
    ...repItems()
      .filter(([, it]) => it.rep >= a && it.rep <= b)
      .map(([, it]) => [it.rep, it.n]),
  ].sort((x, y) => x[0] - y[0]);
}
function repAdd(n) {
  const a = repLv(S.rep);
  S.rep = Math.round(S.rep + n);
  const b = repLv(S.rep);
  repPop(`+${n} rep`);
  if (b > a) {
    repGrant();
    const u = repUnlocks(a + 1, b).map(x => x[1]),
      nt = repBin(b) > repBin(a);
    repPop(
      `Level ${b}!${nt ? ` New title: ${repTitle(b)}.` : ''}${u.length ? ` Unlocked: ${u.join(' and ')}.` : ''}`,
      1,
    );
    snd(660, 0.15);
    setTimeout(() => snd(880, 0.15), 130);
    if (nt || u.length) setTimeout(() => snd(1320, 0.3), 260);
  }
  repSave();
}
function did(what, n = 1) {
  try {
    if (S.mode == 'title' || !(n > 0)) return;
    const r = what == 'lose' ? 10 * n : (REP_FOR[what] || 0) * n;
    if (r) repAdd(r);
    dailyDid(what, n);
  } catch (e) {
    console.warn('rep', e);
  }
}
// ---- losing the sheriff counts by how many stars you had, unless you got caught or knocked out
const REPT = { pk: 0, heat: 0, mi: 0 };
function repTick(dt) {
  if (S.wanted > 0) {
    REPT.pk = Math.max(REPT.pk, S.wanted);
    if (S.wanted >= 2) REPT.heat += dt;
    if (REPT.heat >= 1) {
      dailyDid('heat', REPT.heat);
      REPT.heat = 0;
    }
  } else if (REPT.pk) {
    const pk = REPT.pk;
    REPT.pk = 0;
    if (performance.now() - (S.caughtT || -1e9) > 5000) did('lose', pk);
  }
  if (S.mode == 'drive' && S.car) {
    REPT.mi += (Math.abs(S.car.v) * dt) / 1609;
    if (REPT.mi >= 0.1) {
      dailyDid('mi', REPT.mi);
      REPT.mi = 0;
    }
  }
  dailyTick();
  repPopTick();
}
// ---- the account copy. The first time an older save shows up, what it already did counts toward rep
function repCloudIn(gear) {
  if (gear.rep != null) S.rep = Math.max(0, +gear.rep || 0);
  else {
    const old =
      100 * Math.floor((REAL.m | 0) / 2) +
      150 * (H.hv | 0) +
      300 * ((S.bgN | 0) + (S.bkN | 0)) +
      40 * (KP.n | 0) +
      10 * (S.done | 0);
    S.rep = Math.max(S.rep, Math.min(3000, old));
    if (old > 0) {
      const l = repLv(S.rep);
      repPop(`New: street rep! Everything you’ve already done counts. You’re level ${l}: ${repTitle(l)}.`, 1);
    }
  }
  repGrant();
  try {
    localStorage.gtaRep = String(S.rep);
  } catch (e) {}
  dailyCloudIn(gear.day);
}
// ---- name tags: the player's level and title go under their name
function nameTag(nm, r) {
  r = r | 0;
  if (r < 1 || r > 99999) return label(nm, '#00693e');
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const x = c.getContext('2d'),
    t = `Lv ${r} · ${repTitle(r)}`,
    F = 'Overpass,Arial,sans-serif';
  x.font = '900 52px ' + F;
  const a = x.measureText(nm).width;
  x.font = '800 32px ' + F;
  const w = Math.min(500, Math.max(a, x.measureText(t).width) + 44);
  x.fillStyle = '#00693e';
  x.beginPath();
  x.roundRect((512 - w) / 2, 6, w, 130, 22);
  x.fill();
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#ffd84a';
  x.fillText(t, 256, 108, 470);
  x.fillStyle = '#fff';
  x.font = '900 52px ' + F;
  x.fillText(nm, 256, 50, 470);
  const tx = new T.CanvasTexture(c);
  tx.colorSpace = T.SRGBColorSpace;
  const m = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true, fog: false }));
  m.scale.set(3.4, 0.96, 1);
  m.center.set(0.5, 0.33);
  m.renderOrder = 9;
  return m;
}
// ---- the screen: daily jobs on top, then your level and what's next
function repUI() {
  const [l, into, need] = repAt(S.rep),
    bin = repBin(l),
    bar = p =>
      `<div style="height:12px;border-radius:6px;background:#ddd6c0;overflow:hidden;margin:6px 0"><div style="height:100%;width:${Math.round(clamp(p, 0, 1) * 100)}%;background:#00693e"></div></div>`,
    row = (got, now, a, b) =>
      `<div class="row" style="${got ? '' : 'opacity:.6'}${now ? ';background:#fff4d6;border-radius:8px;padding-left:8px;padding-right:8px' : ''}"><b>${got ? '✓' : '🔒'} ${a}</b><span>${b}</span></div>`,
    names = REP_LV.map(([a, t], i) =>
      row(l >= a, i == bin, t, REP_LV[i + 1] ? `Levels ${a} to ${REP_LV[i + 1][0] - 1}` : `Level ${a} and up`),
    ).join(''),
    things = repUnlocks(1, 1e9)
      .map(([a, n]) => row(l >= a, 0, n, `Level ${a}`))
      .join('');
  $('menub').innerHTML =
    `<h2>Daily jobs</h2>${dailyHTML()}<h2 style="margin-top:20px">Street rep</h2><p style="margin-bottom:2px"><b style="font-size:22px">Level ${l}</b> <b>${repTitle(l)}</b></p>${bar(into / need)}<p>${Math.round(need - into).toLocaleString()} rep to level ${l + 1}. ${Math.round(S.rep).toLocaleString()} rep in all.</p><p>You earn rep from nearly everything: deliveries, robberies, losing the sheriff, fighting gangs, McGuire’s and Kingpin’s jobs, and heists most of all. There’s no top level.</p><p style="font-weight:800;margin:14px 0 0">Titles</p>${names}<p style="font-weight:800;margin:16px 0 0">Unlocks</p>${things}<p style="font-size:14px;margin-top:10px">Your level and title show over your name for other players. New paint shows up at the car lots and the car wash. New clothes go straight to your closet and your trunk.</p><div class="act"><button id="rpx" class="p">Done</button></div>`;
  $('rpx').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
