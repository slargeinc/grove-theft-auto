// The car wash: repairs, repainting and selling your cars

const PAINT_COST = 100;
// what a car costs new, wherever it's sold (null if nobody sells it)
function carPrice(k) {
  const a = SALE.find(s => s[0] == k) || BSHOP.bikes.find(s => s[0] == k);
  return a ? a[1] : YS_CARS[k] ? YS_CARS[k][0] : null;
}
const sellPrice = k => Math.floor((carPrice(k) || 0) / 2);
// the garage entry for one of your cars (the free starter car and cars you took aren't in it)
function garageOf(o) {
  if (!o || !o.mine) return null;
  const c = (o.hex || hexOf(o)).toLowerCase();
  return garage.find(e => e.k == o.k && e.c.toLowerCase() == c) || null;
}
const repairCost = o => (hpOf(o) >= 99.5 ? 0 : Math.ceil((100 - hpOf(o)) * 0.5) + 5);
function washRepair(o) {
  const cost = repairCost(o);
  if (S.wanted) {
    toast('Not with the sheriff on your tail. Lose them first.', 3000);
    return false;
  }
  if (S.money < cost - 0.001) {
    toast(`Repairs are ${money(cost)}. You have ${money(S.money)}.`, 2800);
    return false;
  }
  S.money -= cost;
  save();
  o.hp = 100;
  hud();
  snd(300, 0.45, 'sine', 0.08);
  setTimeout(() => snd(520, 0.3), 420);
  toast('Good as new. Scrubbed, patched and buffed.', 2800);
  return true;
}
function washPaint(o, e, col) {
  if (S.money < PAINT_COST) {
    toast(`Paint is ${money(PAINT_COST)}. You have ${money(S.money)}.`, 2800);
    return false;
  }
  S.money -= PAINT_COST;
  e.c = col;
  saveGarage();
  try {
    localStorage.gtaCar = JSON.stringify({ k: e.k, c: col });
  } catch (err) {}
  world.remove(o.m);
  o.m = carMesh(o.k, col);
  world.add(o.m);
  o.hex = col;
  place(o);
  save();
  hud();
  snd(420, 0.5, 'sine', 0.07);
  setTimeout(() => snd(840, 0.25), 380);
  toast(
    `Fresh coat of ${paints()
      .find(p => p[1] == col)[0]
      .toLowerCase()} on your ${KINDS[o.k].n}.`,
    2800,
  );
  return true;
}
function washSell(o) {
  const e = garageOf(o);
  if (!e) return;
  const get = Math.max(0, sellPrice(o.k) - repairCost(o)),
    n = KINDS[o.k].n;
  if (S.car === o) exitCar();
  garage.splice(garage.indexOf(e), 1);
  saveGarage();
  try {
    if (garage[0]) localStorage.gtaCar = JSON.stringify(garage[0]);
    else localStorage.removeItem('gtaCar');
  } catch (err) {}
  world.remove(o.m);
  cars.splice(cars.indexOf(o), 1);
  S.money += get;
  save();
  hud();
  snd(990, 0.2);
  setTimeout(() => snd(1320, 0.3), 120);
  toast(`Sold your ${n} for ${money(get)}.`, 3500);
}
function washUI(o) {
  let col = '',
    ask = false;
  const draw = () => {
    const e = garageOf(o);
    if (!e || S.car !== o) {
      dlg('menu', false);
      return;
    }
    const fix = repairCost(o),
      full = sellPrice(o.k),
      get = Math.max(0, full - fix),
      n = KINDS[o.k].n;
    if (ask) {
      $('menub').innerHTML =
        `<h2>Sell your ${n}?</h2><p>You’ll get <b>${money(get)}</b>${fix ? ` (${money(full)}, minus ${money(fix)} for the damage)` : ', half of what it costs new'}. It leaves your garage for good.</p><div class="act"><button id="ox">Keep it</button><button id="ok" class="p">Sell for ${money(get)}</button></div>`;
      $('ox').onclick = () => {
        ask = false;
        draw();
      };
      $('ok').onclick = () => {
        dlg('menu', false);
        washSell(o);
      };
      return;
    }
    if (!col) col = e.c;
    const same = col.toLowerCase() == e.c.toLowerCase(),
      cn = (paints().find(p => p[1] == col) || ['Current color'])[0];
    $('menub').innerHTML =
      `<h2>Car wash</h2><p>Your ${n}. You have ${money(S.money)}.</p>` +
      `<div class="row"><b>${fix ? 'Repair the damage' : 'No damage'}</b>${fix ? `<button id="wfix" class="q" style="width:auto;padding:0 14px;font-size:16px">${money(fix)}</button>` : '<span>Good as new</span>'}</div>` +
      `<p style="font-weight:700;margin-top:12px">Change the color</p><div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px">${paints()
        .map(
          ([pn, h]) =>
            `<button class="sw" data-c="${h}" aria-label="${pn}" title="${pn}" style="height:48px;border-radius:9px;background:${h};box-shadow:${h == col ? '0 0 0 3px #14201a,0 0 0 6px #ffc61a' : 'inset 0 0 0 1px #0003'}"></button>`,
        )
        .join('')}</div>` +
      `<div class="row" style="border:0;margin-top:6px"><b>${cn}${same ? ' (now)' : ''}</b><button id="wpaint" class="q" style="width:auto;padding:0 14px;font-size:16px${same ? ';opacity:.45' : ''}" ${same ? 'disabled' : ''}>Paint · ${money(PAINT_COST)}</button></div>` +
      `<div class="act"><button id="wsell">Sell this car · ${money(get)}</button><button id="ox" class="p">Done</button></div>`;
    $('menub')
      .querySelectorAll('.sw')
      .forEach(
        b =>
          (b.onclick = () => {
            col = b.dataset.c;
            draw();
          }),
      );
    if (fix)
      $('wfix').onclick = () => {
        washRepair(o);
        draw();
      };
    if (!same)
      $('wpaint').onclick = () => {
        washPaint(o, e, col);
        draw();
      };
    $('wsell').onclick = () => {
      ask = true;
      draw();
    };
    $('ox').onclick = () => dlg('menu', false);
  };
  draw();
  dlg('menu', true);
}
function washOffer() {
  const o = S.car;
  if (!o || Math.hypot(o.x - WASH.x, o.z - WASH.z) > 12 || Math.abs(o.v) > 2.5) return null;
  if (o.wreck) return ['Too wrecked to fix', () => toast('The car wash can’t save this one.', 2600)];
  // your own cars get the whole menu; any other car can only be repaired
  if (garageOf(o))
    return [
      'Car wash: repair, paint, sell',
      () => {
        if (S.wanted) toast('Not with the sheriff on your tail. Lose them first.', 3000);
        else {
          o.v = 0;
          washUI(o);
        }
      },
    ];
  const cost = repairCost(o);
  return cost ? [`Repair car · ${money(cost)}`, () => washRepair(o)] : null;
}
