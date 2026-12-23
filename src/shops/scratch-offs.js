// Scratch-off tickets, and the drugs you can carry

// ---- Scratch-off tickets at the gas stations: $100, 1 in 6.2 wins $500 ----
const TICKET = { price: 100, prize: 600, odds: 6.2 };
function fairRoll() {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 4294967296;
}
function scratchUI(id) {
  if (S.money < TICKET.price - 0.001) {
    toast(`Tickets are ${money(TICKET.price)}. You have ${money(S.money)}.`, 2600);
    return;
  }
  S.money -= TICKET.price;
  save();
  hud();
  snd(660, 0.08);
  const win = fairRoll() < 1 / TICKET.odds,
    pl = P[id];
  const SYM = ['$500', '$500', '$500'],
    LOSE = [
      ['$500', '$500', '★'],
      ['$500', '★', '$500'],
      ['★', '$500', '♥'],
      ['♥', '♣', '$500'],
      ['★', '♥', '♣'],
      ['$500', '♣', '♣'],
    ],
    sy = win ? SYM : LOSE[Math.floor(fairRoll() * LOSE.length)];
  let done = false;
  $('menub').innerHTML = `<h2>${pl.n}</h2><p>Match three <b>$500</b> to win. You have ${money(S.money)}.</p>
 <div id="tk" style="position:relative;margin:10px auto 6px;width:300px;max-width:100%;border-radius:12px;background:linear-gradient(135deg,#1d4e89,#2e7d5b);padding:12px 12px 14px;box-shadow:0 6px 18px #0004;color:#fff;user-select:none;-webkit-user-select:none">
  <div style="font:900 20px/1 Anton,Impact,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#ffd84a;text-shadow:2px 2px 0 #0a1f33">River Town Riches</div>
  <div style="font-size:12px;opacity:.9;margin:3px 0 9px">$100 ticket · Match 3: win $500 + your $100 back · Odds 1 in 6.2</div>
  <div style="position:relative;height:92px;border-radius:8px;overflow:hidden;background:#fff7dd">
   <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:space-around;color:#12201a;font:900 26px/1 Anton,Impact,sans-serif">${sy.map(x => `<span>${x}</span>`).join('')}</div>
   <canvas id="tkc" width="276" height="92" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:pointer"></canvas>
  </div></div>
 <p id="tkm" style="text-align:center;min-height:1.4em;margin:6px 0 0;font-weight:700">Scratch the silver with your mouse or finger.</p>
 <div class="act"><button id="tkr">Reveal all</button><button id="tkb">Buy another (${money(TICKET.price)})</button><button id="tkx" class="p">Done</button></div>`;
  const cv = $('tkc'),
    cx = cv.getContext('2d'),
    W = cv.width,
    H = cv.height;
  const g = cx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#c9ccd1');
  g.addColorStop(0.5, '#eef0f2');
  g.addColorStop(1, '#a9adb4');
  cx.fillStyle = g;
  cx.fillRect(0, 0, W, H);
  cx.fillStyle = '#8a8f97';
  for (let i = 0; i < 260; i++) cx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  cx.fillStyle = '#6b7079';
  cx.font = '900 18px Overpass,Arial,sans-serif';
  cx.textAlign = 'center';
  cx.fillText('SCRATCH HERE', W / 2, H / 2 + 6);
  const finish = () => {
    if (done) return;
    done = true;
    cx.clearRect(0, 0, W, H);
    const m = $('tkm');
    if (win) {
      S.money += TICKET.prize;
      save();
      hud();
      m.innerHTML = `<span style="color:#1f8a3a">Winner! You won $500 and got your $100 back (${money(TICKET.prize)}).</span>`;
      toast('Scratch-off winner: +$500 profit!', 3000);
      snd(880, 0.12);
      setTimeout(() => snd(1175, 0.14), 120);
      setTimeout(() => snd(1568, 0.3), 260);
    } else {
      m.innerHTML = '<span style="color:#9a2a2a">Not a winner. Better luck next time.</span>';
      snd(220, 0.25, 'triangle', 0.08);
    }
  };
  let down = false,
    last = null,
    moves = 0;
  const pos = e => {
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
  };
  const scr = p => {
    cx.globalCompositeOperation = 'destination-out';
    cx.lineCap = 'round';
    cx.lineWidth = 26;
    cx.beginPath();
    cx.moveTo(...(last || p));
    cx.lineTo(...p);
    cx.stroke();
    cx.globalCompositeOperation = 'source-over';
    last = p;
    if (++moves % 6 == 0) {
      const d = cx.getImageData(0, 0, W, H).data;
      let c = 0,
        t = 0;
      for (let i = 3; i < d.length; i += 32) {
        t++;
        if (d[i] < 40) c++;
      }
      if (c / t > 0.55) finish();
    }
  };
  cv.onpointerdown = e => {
    if (done) return;
    down = true;
    last = null;
    cv.setPointerCapture(e.pointerId);
    scr(pos(e));
    if (moves < 2) snd(1400, 0.03, 'sawtooth', 0.02);
  };
  cv.onpointermove = e => {
    if (down && !done) scr(pos(e));
  };
  cv.onpointerup = cv.onpointercancel = () => {
    down = false;
    last = null;
  };
  $('tkr').onclick = finish;
  $('tkx').onclick = () => {
    if (!done) finish();
    dlg('menu', false);
  };
  $('tkb').onclick = () => {
    if (!done) finish();
    scratchUI(id);
  };
  dlg('menu', true);
}

// ===== Crime update: car wash repairs, fist fights, gang houses, stash house, armored truck =====
KINDS.armored = { w: 2.4, l: 6.4, v: 28, n: 'armored truck' };
S.hp = 100;
S.hpT = 99;
S.punchT = 0;
S.blockM = 0;
S.blockT = 0;
const DRUG_PRICE = 100;
(() => {
  try {
    const d = JSON.parse(localStorage.gtaDrugs || '{}');
    S.drugs = Math.max(0, d.c | 0);
    S.stash = Math.max(0, d.s | 0);
  } catch (e) {
    S.drugs = 0;
    S.stash = 0;
  }
})();
function drugSave() {
  try {
    dkFix();
    localStorage.gtaDK = JSON.stringify(DK);
  } catch (e) {}
  try {
    localStorage.gtaDrugs = JSON.stringify({ c: S.drugs, s: S.stash });
  } catch (e) {}
  try {
    cloudSoon();
  } catch (e) {}
}
// three kinds of product, all counted in S.drugs (on you) and S.stash (at the safe houses); DK splits those counts by kind.
// Weed sells for $100 a package, cocaine for $140, meth for $200. Street gang drops roll 80% weed, 15% cocaine, 5% meth.
const DRUGS = {
    w: { n: 'Weed', p: DRUG_PRICE, c: '#4f7a2a' },
    c: { n: 'Cocaine', p: 140, c: '#efefea' },
    m: { n: 'Meth', p: 200, c: '#8fcfe4' },
  },
  DK_T = ['w', 'c', 'm'];
const DK = { on: { w: 0, c: 0, m: 0 }, st: { w: 0, c: 0, m: 0 } };
function dkFix() {
  for (const [b, T] of [
    ['on', S.drugs | 0],
    ['st', S.stash | 0],
  ]) {
    const o = DK[b];
    let s = o.w + o.c + o.m;
    if (s < T) o.w += T - s;
    else
      for (const t of DK_T) {
        if (s <= T) break;
        const k = Math.min(o[t], s - T);
        o[t] -= k;
        s -= k;
      }
  }
}
function dkSet(v) {
  if (!v || typeof v != 'object') return;
  for (const b of ['on', 'st']) for (const t of DK_T) DK[b][t] = Math.max(0, (v[b] || {})[t] | 0);
  dkFix();
}
(() => {
  try {
    dkSet(JSON.parse(localStorage.gtaDK || 'null'));
  } catch (e) {}
  dkFix();
})();
const dkVal = o => DK_T.reduce((a, t) => a + o[t] * DRUGS[t].p, 0);
const dkStr = o =>
  DK_T.filter(t => o[t])
    .map(t => `${DRUGS[t].n} ${o[t]}`)
    .join(' · ') || 'Nothing';
function dkRoll() {
  const r = Math.random();
  return r < 0.8 ? 'w' : r < 0.95 ? 'c' : 'm';
}
const isBlock = () => (S.mode == 'walk' || S.mode == 'in') && !open && !S.gb && !!(keys.KeyK || S.blockM || S.blockT);
