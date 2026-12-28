// Buying a car and picking its color

function buyUI(c) {
  let col = PAINT[0][1];
  const draw = () => {
    $('menub').innerHTML =
      `<h2>${KINDS[c.k].n[0].toUpperCase() + KINDS[c.k].n.slice(1)}</h2><p>$${c.price.toLocaleString()}. ${{ sedan: 'Easy on gas, easy to park.', van: 'Room for the whole team.', pickup: 'Tough and dependable.', suv: 'Big, comfy, sits up high.', muscle: 'Loud and quick off the line.', sport: 'Quick, and it handles.', kestrel: 'The fastest car on this lot, and it grips hard.', bnw: 'A boxy late-80s touring coupe. Just as quick off the line as the Gorche, a hair slower flat out, and the best-handling car in town: it slides into turns easily and holds a drift without spinning out.', hellbird: 'Wide, loud and brutally fast: about 5 mph faster than the Gorche, and only the Pamborini Leventador and the Rugatti Telron beat it. It’s heavy, so the tail steps out if you’re rough with it.', pamborini: 'Low, sharp and vicious. Faster, quicker and better in the corners than anything else in the Tri-State except the Rugatti Telron. Two seats.', rugatti: 'The best vehicle in the game. About 125 mph flat out, the hardest launch and the most grip of anything you can drive, and it shrugs off a quarter of every crash. Two seats.', ridgeback: 'A lifted crew-cab heavy-duty on giant mud tires. Nothing in town is faster across grass, dirt and hillsides, and it shrugs off bumps and hard landings. On pavement it tops out around 86, so the sports cars will still leave it behind.', moto: 'Nearly as quick as the sports car on pavement, but it bogs down on grass and dirt.', dirt: 'Slow on pavement, but it flies across yards, fields and hillsides.' }[c.k] || ''} You have ${money(S.money)}.</p><p style="font-weight:700;margin-top:12px">Pick a color</p><div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px">${paints()
        .map(
          ([n, h]) =>
            `<button class="sw" data-c="${h}" aria-label="${n}" title="${n}" style="height:48px;border-radius:9px;background:${h};box-shadow:${h == col ? '0 0 0 3px #14201a,0 0 0 6px #ffc61a' : 'inset 0 0 0 1px #0003'}"></button>`,
        )
        .join(
          '',
        )}</div><p style="margin-top:10px">${paints().find(p => p[1] == col)[0]}. More colors unlock with street rep. It goes in your garage: tap <b>My cars</b> anytime to spawn it beside you.</p><div class="act"><button id="ox">Never mind</button><button id="ok" class="p">Buy for $${c.price.toLocaleString()}</button></div>`;
    $('menub')
      .querySelectorAll('.sw')
      .forEach(
        b =>
          (b.onclick = () => {
            col = b.dataset.c;
            draw();
          }),
      );
    $('ox').onclick = () => dlg('menu', false);
    $('ok').onclick = () => {
      if (S.money < c.price) {
        toast(`You need ${money(c.price - S.money)} more. Try a heist or a pizza run.`, 3500);
        return;
      }
      if (garage.length >= 30) {
        toast('Your garage is full. Sell one at the car wash first.', 3500);
        return;
      }
      S.money -= c.price;
      save();
      const old = cars.find(o => o.mine);
      if (old) {
        world.remove(old.m);
        cars.splice(cars.indexOf(old), 1);
      }
      const yp = c.ys ? ysPark() : null,
        [x, z] = c.bs ? [c.bs.px, c.bs.pz] : yp ? [yp[0], yp[1]] : LP(-4, -4),
        o = addCar(c.k, col, x, z, c.bs ? -PI / 2 : yp ? yp[2] : Math.atan2(-LOT.dz, LOT.dx), 1);
      o.fuel = 100;
      garage.unshift({ k: c.k, c: col });
      saveGarage();
      try {
        localStorage.gtaCar = JSON.stringify({ k: c.k, c: col });
      } catch (e) {}
      world.remove(c.m);
      world.remove(c.tag);
      cars.splice(cars.indexOf(c), 1);
      setTimeout(
        () => (c.bs ? bikeStock(c.bs.i) : c.ys ? ysStock(c.k) : stock(c.slot, c.k, c.price, SALE[c.slot][2])),
        20000,
      );
      dlg('menu', false);
      hud();
      snd(990, 0.2);
      snd(1320, 0.3);
      toast(`It’s yours! Full tank, parked right behind you. Tap My cars to call it anytime.`, 4500);
    };
  };
  draw();
  dlg('menu', true);
}
