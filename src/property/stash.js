// The cash stash, planning board, bar and bed

// ---- cash stash: money kept at the safe houses (and your house, once you own one), shared between all of them.
// Up to $2,500, or $5,000 once you own a house. The sheriff can't fine it and getting knocked out can't take it.
(() => {
  try {
    S.vault = Math.max(0, +(localStorage.gtaVault || 0) || 0);
  } catch (e) {
    S.vault = 0;
  }
})();
const vaultCap = () => ({ small: 5000, mid: 7000, hill: 7500, big: 10000, mansion: 50000 })[OWN] || 2500;
function vaultSave() {
  try {
    localStorage.gtaVault = String(+(S.vault || 0).toFixed(2));
  } catch (e) {}
  try {
    save();
  } catch (e) {}
  try {
    cloudSoon();
  } catch (e) {}
}
function vaultMove(amt) {
  amt = Math.round(amt * 100) / 100;
  if (!amt) return;
  if (amt > 0) {
    amt = Math.min(amt, S.money, vaultCap() - S.vault);
    if (amt <= 0) return toast(S.money <= 0 ? 'You don’t have any cash on you.' : 'Your stash is full.', 2000);
    S.money -= amt;
    S.vault += amt;
  } else {
    amt = Math.min(-amt, S.vault);
    if (amt <= 0) return;
    S.vault -= amt;
    S.money += amt;
  }
  S.money = Math.round(S.money * 100) / 100;
  S.vault = Math.round(S.vault * 100) / 100;
  vaultSave();
  hud();
  snd(amt > 0 ? 520 : 640, 0.08);
}
function vaultHTML() {
  const cap = vaultCap(),
    room = Math.max(0, cap - S.vault),
    B = (id, t, on) =>
      `<button id="${id}" style="margin:3px;padding:8px 10px;border-radius:8px;font-weight:800;background:#ece6d4"${on ? '' : ' disabled'}>${t}</button>`;
  return `<h3 style="margin:12px 0 4px">Cash stash</h3><div class="row"><b>Stashed</b><span>${money(S.vault)} of ${money(cap)}</span></div>
 <p style="font-size:14px;opacity:.8;margin:4px 0">${OWN ? 'Shared between your house and every safe house.' + (OWN != 'mansion' ? ' A bigger house holds more: up to ' + money(50000) + ' in the mansion on Valley View Drive.' : '') : 'Shared between every safe house. Buy a house to stash more: ' + money(5000) + ' for the small house, ' + money(7000) + ' for the Riverside house, ' + money(7500) + ' for the log house, ' + money(10000) + ' for the big house, ' + money(50000) + ' for the mansion.'} The sheriff can’t fine stashed cash.</p>
 <div>${B('vd1', 'Stash $100', S.money >= 1 && room > 0)}${B('vd5', 'Stash $500', S.money >= 1 && room > 0)}${B('vda', 'Stash max', S.money >= 1 && room > 0)}</div>
 <div>${B('vw1', 'Take $100', S.vault > 0)}${B('vw5', 'Take $500', S.vault > 0)}${B('vwa', 'Take all', S.vault > 0)}</div>`;
}
function vaultBind(redraw) {
  const on = (id, f) => {
    const b = $(id);
    if (b)
      b.onclick = () => {
        f();
        redraw();
      };
  };
  on('vd1', () => vaultMove(100));
  on('vd5', () => vaultMove(500));
  on('vda', () => vaultMove(Math.min(S.money, vaultCap() - S.vault)));
  on('vw1', () => vaultMove(-100));
  on('vw5', () => vaultMove(-500));
  on('vwa', () => vaultMove(-S.vault));
}
function vaultUI() {
  const draw = () => {
    $('menub').innerHTML =
      `<h2>Your floor safe</h2><p>You have ${money(S.money)} on you.</p>${vaultHTML()}<div class="act"><button id="vx" class="p">Done</button></div>`;
    vaultBind(draw);
    $('vx').onclick = () => dlg('menu', false);
  };
  draw();
  dlg('menu', true);
}
// a small floor safe for the houses; front faces local +z
function safeMesh(q, x, z, r) {
  const f = tf(x, 0, z, r);
  q.box(f, 0, 0, 0, 0.56, 0.62, 0.5, '#3d4148');
  q.box(f, 0, 0.06, 0.252, 0.46, 0.5, 0.01, '#4a4f57');
  q.box(f, 0.12, 0.3, 0.262, 0.11, 0.11, 0.02, '#b9a46a');
  q.box(f, -0.16, 0.3, 0.262, 0.04, 0.16, 0.03, '#9aa0a6');
}
// a wooden wardrobe for the houses you own; front faces local +z, back against the wall
function wardMesh(q, x, z, r) {
  const f = tf(x, 0, z, r),
    wood = '#6b4a33',
    door = '#7d5a3e';
  q.box(f, 0, 0, 0, 1.5, 2.15, 0.62, wood);
  q.box(f, 0, 2.15, 0, 1.62, 0.08, 0.7, '#5a3d2a');
  q.box(f, 0, 0, 0.02, 1.56, 0.1, 0.64, '#4a3224');
  for (const s of [-1, 1]) {
    q.box(f, s * 0.37, 0.16, 0.315, 0.7, 1.9, 0.02, door);
    q.box(f, s * 0.37, 0.3, 0.326, 0.56, 0.75, 0.01, shade(door, 1.12));
    q.box(f, s * 0.37, 1.18, 0.326, 0.56, 0.75, 0.01, shade(door, 1.12));
    q.box(f, s * 0.07, 1.05, 0.335, 0.035, 0.2, 0.03, '#c9a24a');
  }
}
function boardMesh(q, f, x, y, z, ax) {
  const B = (a, b, w, h, c, o) =>
    ax == 'x'
      ? q.box(f, x + (o || 0), y + b, z + a, 0.04, h, w, c)
      : q.box(f, x + a, y + b, z + (o || 0), w, h, 0.04, c);
  B(0, 0, 1.6, 1.05, '#6b4a33');
  B(0, 0.05, 1.48, 0.95, '#c9a074', 0.02);
  for (const [a, b, c] of [
    [-0.5, 0.62, '#f4f2ec'],
    [-0.05, 0.55, '#e8e0c8'],
    [0.45, 0.62, '#f4f2ec'],
    [-0.4, 0.18, '#dfe8f0'],
    [0.3, 0.2, '#f4f2ec'],
  ])
    B(a, b, 0.32, 0.24, c, 0.04);
  B(-0.2, 0.42, 0.9, 0.015, '#c0181b', 0.05);
  B(0.2, 0.3, 0.02, 0.3, '#c0181b', 0.05);
  B(0, 0.82, 0.7, 0.12, '#14201a', 0.04);
}
function boardAdd() {
  const q = new G(),
    f = tf(0, 0, 0, 0);
  boardMesh(q, f, -7.94, 1.1, -4.9, 'x');
  room.add(q.mesh(mat, 0, 0));
  RM.board = [-7.2, -4.9];
}
function liteAction() {
  const x = S.ix,
    z = S.iz;
  if (RM.bong && Math.hypot(x - RM.bong[0], z - RM.bong[1]) < 1.3) return ['Hit the bong', bongHit];
  if (RM.bar && Math.hypot(x - RM.bar[0], z - RM.bar[1]) < 1.4) return ['Pour a drink at the bar', barUI];
  if (RM.fridge && Math.hypot(x - RM.fridge[0], z - RM.fridge[1]) < 1.3)
    return ['Grab a beer from the fridge', () => drinkUp('beer')];
  if (RM.wine && Math.hypot(x - RM.wine[0], z - RM.wine[1]) < 1.2)
    return ['Pour a glass of wine', () => drinkUp('wine')];
  if (RM.safe && Math.hypot(x - RM.safe[0], z - RM.safe[1]) < 0.9) return ['Open your floor safe', vaultUI];
  if (RM.ward && Math.hypot(x - RM.ward[0], z - RM.ward[1]) < 1.2)
    return ['Open the wardrobe', () => fitUI('mine', true)];
  if (
    'tv' in RM
      ? RM.tv && Math.hypot(x - RM.tv[0], z - RM.tv[1]) < 1.4
      : S.place != 'h_small' && Math.hypot(x - 2.6, z - 1.9) < 1.4
  )
    return [
      'Watch TV',
      () =>
        toast(
          [
            'Channel 3 news: a fender bender at the Marion Pike roundabout.',
            'A rerun of a 90s sitcom. You laugh anyway.',
            'The weather lady says ' + (WX.name ? WX.name.toLowerCase() : 'clear skies') + ' tonight.',
            'A local car lot ad. The prices seem suspiciously low.',
          ][(Math.random() * 4) | 0],
          3200,
        ),
    ];
  if (RM.board && Math.hypot(x - RM.board[0], z - RM.board[1]) < 1.5) return ['Look at the planning board', heistUI];
  if (RM.bed && Math.hypot(x - RM.bed[0], z - RM.bed[1]) < 1.4) return ['Sleep', sleepUI];
  return null;
}
function barUI() {
  $('menub').innerHTML =
    `<h2>The bar</h2><p>Crystal glasses, a row of bottles, and a little brass rail. What’ll it be?</p><div class="act"><button id="dkb">A cold beer</button><button id="dkw">A glass of red wine</button><button id="dkx" class="p">A double whiskey</button><button id="dkn">Nothing for now</button></div>`;
  const d = k => () => {
    dlg('menu', false);
    drinkUp(k);
  };
  $('dkb').onclick = d('beer');
  $('dkw').onclick = d('wine');
  $('dkx').onclick = d('whiskey');
  $('dkn').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
function boardAction() {
  if (RM.board && Math.hypot(S.ix - RM.board[0], S.iz - RM.board[1]) < 1.6)
    return ['Look at the planning board', heistUI];
  return null;
}
function sleepUI() {
  if (S.wanted) {
    toast('You can’t sleep with the sheriff after you.', 2400);
    return;
  }
  $('menub').innerHTML =
    `<h2>Sleep</h2><p>It’s ${clock()}. How long do you want to sleep?</p><div class="act"><button id="sl1" class="p">Until morning (7 AM)</button><button id="sl2">Until night (10 PM)</button><button id="sl3">Never mind</button></div>`;
  const go = t => {
    const ok = clockSkip(t, t == 7 ? 'slept until 7 AM' : 'slept until 10 PM');
    S.energy = 100;
    S.hp = 100;
    DRUNK.t = 0;
    dlg('menu', false);
    snd(330, 0.3);
    if (ok)
      toast(t == 7 ? 'You wake up at 7 AM, fully rested.' : 'You wake up at 10 PM. The town is dark and quiet.', 3000);
    hud();
  };
  $('sl1').onclick = () => go(7);
  $('sl2').onclick = () => go(22);
  $('sl3').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
function clock() {
  const h = Math.floor(S.t),
    m = Math.floor((S.t - h) * 60);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
