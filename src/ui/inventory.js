// Inventory, controls list and The Realist's menu

// ---- inventory: food to eat on the run, doobies, and anything you're carrying for a mission. I on a keyboard, or the button at the top of the Menu
const INV_FOOD = 20;
(() => {
  const box = document.querySelector('#say .box');
  if (!box) return;
  const b = document.createElement('button');
  b.id = 'invb';
  b.type = 'button';
  b.textContent = '🎒 Inventory';
  b.style.cssText =
    'display:block;margin:0 0 12px;width:100%;min-height:48px;border-radius:9px;font-weight:800;font-size:16px;background:#2f4a6b;color:#fff';
  b.onclick = () => {
    dlg('say', 0);
    invUI();
  };
  const h = box.querySelector('h2');
  (h || box.firstChild).insertAdjacentElement(h ? 'afterend' : 'beforebegin', b);
  try {
    if (!$('sayx').onclick) $('sayx').onclick = () => dlg('say', 0);
    if (!$('sayf').onsubmit) $('sayf').onsubmit = e => e.preventDefault();
  } catch (e) {}
})();
// ---- controls: tucked into the Menu instead of along the bottom of the screen
(() => {
  const h = $('help');
  if (h) h.style.display = 'none';
  const inv = $('invb');
  if (!inv) return;
  const b = document.createElement('button');
  b.id = 'ctlb';
  b.type = 'button';
  b.textContent = '🎮 Controls';
  b.style.cssText =
    'display:block;margin:0 0 12px;width:100%;min-height:48px;border-radius:9px;font-weight:800;font-size:16px;background:#3d4a2a;color:#fff';
  b.onclick = () => {
    dlg('say', 0);
    controlsUI();
  };
  inv.insertAdjacentElement('afterend', b);
})();
function controlsUI(tab) {
  tab = tab || (PAD.on ? 'pad' : touch ? 'touch' : 'kb');
  const T = { kb: 'Keyboard & mouse', pad: 'Controller', touch: 'Touch screen' };
  const R = rows =>
    `<table style="width:100%;border-collapse:collapse;font-size:15px">${rows.map(([k, v]) => `<tr><td style="padding:5px 8px 5px 0;font-weight:800;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:5px 0">${v}</td></tr>`).join('')}</table>`;
  const body = {
    kb: R([
      ['W A S D', 'Walk / drive'],
      ['Mouse or arrow keys', 'Look around (click the screen to lock the mouse)'],
      ['Shift', 'Run'],
      ['Click or J', 'Punch / attack'],
      ['Right-click or K', 'Block'],
      ['Q', 'Switch weapon'],
      ['E', 'Use, talk, get in'],
      ['G', 'Get out of a vehicle'],
      ['Space', 'Handbrake (drift)'],
      ['H', 'Horn'],
      ['F', 'Quick-eat'],
      ['I', 'Inventory'],
      ['C', 'My cars'],
      ['M', 'Map'],
      ['P', 'PvP on / off'],
      ['T', 'Menu / chat'],
      ['Z', 'Spot a deckhand (barge job, boat driver)'],
      ['Esc', 'Close a menu'],
    ]),
    pad: R([
      ['Left stick', 'Walk / steer'],
      ['Right stick', 'Look around'],
      ['RT', 'Punch · gas'],
      ['LT', 'Block · brake / reverse'],
      ['A', 'Use, talk, get in · pick in menus'],
      ['B', 'Get out · back out of menus'],
      ['X', 'Inventory · radio (in a car)'],
      ['Y', 'Get in'],
      ['RB', 'Switch weapon · handbrake (drift)'],
      ['LB', 'Quick-eat · horn'],
      ['L3 (press left stick)', 'Run'],
      ['R3 (press right stick)', 'Spot a deckhand (barge job)'],
      ['D-pad', 'Up map · down my cars · left PvP · right inventory · moves the highlight in menus'],
      ['Menu button', 'Menu'],
    ]),
    touch: R([
      ['Left thumb', 'Walk / drive (push all the way to run)'],
      ['Right thumb', 'Look around'],
      ['Action button', 'Use, talk, get in'],
      ['Punch / Block circles', 'Fight (on foot)'],
      ['Drift', 'Handbrake (in a car)'],
      ['Get out', 'Leave a vehicle'],
      ['Menu', 'Menu, inventory, controls'],
    ]),
  };
  $('menub').innerHTML = `<h2>Controls</h2><div class="act" style="margin-bottom:8px">${Object.keys(T)
    .map(k => `<button id="ct_${k}"${k == tab ? ' class="p"' : ''}>${T[k]}</button>`)
    .join('')}</div>${body[tab]}<div class="act"><button id="ctx" class="p">Done</button></div>`;
  for (const k of Object.keys(T)) $('ct_' + k).onclick = () => controlsUI(k);
  $('ctx').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
function invItems() {
  const m = [];
  if (KP.d == 1 && KP.spot)
    m.push(['📦', `Kingpin’s ${(KP_DRUGS[KP.dr] || KP_DRUGS.w)[1]}`, `Take it to the buyer ${KP.spot[2]}.`]);
  if (S.rdrugs) m.push(['📦', `McGuire’s supply ×${S.rdrugs}`, 'Bring it back to The Realist on Memorial Street.']);
  if (S.rchain) m.push(['⛓️', 'Hollow Boys boss’s gold chain', 'Bring it to The Realist.']);
  if (S.evid)
    m.push([
      '💼',
      'McGuire’s bag from the evidence locker',
      'A stack of cash and a beat-up ledger. Get it to The Realist.',
    ]);
  try {
    if (S.place == 'pd' && PDV.key && !S.evid) m.push(['💳', 'Police keycard', 'Opens the evidence cage.']);
  } catch (e) {}
  if (S.hLoot) m.push(['💰', `Village Hall cash bag (${money(S.hLoot)})`, 'Get it to the drop.']);
  if (S.heistCash) m.push(['💰', `Boxcar loot (${money(S.heistCash)})`, 'Jump off the train to keep it.']);
  if (S.hot) m.push(['🔥', `Hot cash (${money(S.hot)})`, 'Lose the sheriff to keep it.']);
  if (S.drugs) m.push(['📦', `Product to sell ×${S.drugs}`, '']);
  return m;
}
function invUI() {
  if (S.mode == 'title') return;
  const draw = () => {
    const groups = [];
    for (let i = 0; i < S.bag.length; i++) {
      const b = S.bag[i],
        g = groups.find(g => g.n == b[0]);
      if (g) g.c++;
      else groups.push({ n: b[0], e: b[2], i, c: 1 });
    }
    const row = (ico, t, sub, btn) =>
      `<div class="row" style="align-items:center;gap:10px"><span style="font-size:22px;width:28px;text-align:center">${ico}</span><div style="flex:1;min-width:0"><b>${t}</b>${sub ? `<br><span style="opacity:.75;font-size:13px">${sub}</span>` : ''}</div>${btn || ''}</div>`;
    let h = `<h2>Inventory</h2><p style="opacity:.8">Energy ${Math.round(S.energy)}%${S.bag.length ? ` · ${S.bag.length}/${INV_FOOD} food` : ''}</p><h3 style="margin:12px 0 4px">Food</h3>`;
    h += groups.length
      ? groups
          .map(g =>
            row(
              '🍔',
              `${g.n}${g.c > 1 ? ' ×' + g.c : ''}`,
              `+${g.e} energy`,
              `<button class="p" data-eat="${g.i}" style="background:#00693e;color:#fff;border-radius:9px;padding:0 18px;min-height:42px;font-weight:800">Eat</button>`,
            ),
          )
          .join('')
      : '<p style="opacity:.7;margin:4px 0">Nothing. Buy food at a restaurant or store to eat it later.</p>';
    h +=
      `<h3 style="margin:14px 0 4px">Doobies</h3>` +
      (S.doob > 0
        ? row(
            '🌿',
            `Doobie ×${S.doob}`,
            'From Fitz or The Realist.',
            '<button class="p" id="invsmk" style="background:#5b7a2e;color:#fff;border-radius:9px;padding:0 18px;min-height:42px;font-weight:800">Smoke</button>',
          )
        : '<p style="opacity:.7;margin:4px 0">None. Fitz sells them on McGuire’s corner.</p>');
    h +=
      `<h3 style="margin:14px 0 4px">Body armor</h3>` +
      (S.vests > 0
        ? row(
            '🦺',
            `Body armor ×${S.vests}`,
            S.armor > 0
              ? `You’re wearing armor at ${Math.round((S.armor / ARMOR.amount) * 100)}%. A fresh one replaces it.`
              : `Soaks up ${ARMOR.amount} damage.`,
            `<button class="p" id="invarm" style="background:#2a5aa5;color:#fff;border-radius:9px;padding:0 18px;min-height:42px;font-weight:800"${S.armor >= ARMOR.amount ? ' disabled' : ''}>${S.armor >= ARMOR.amount ? 'Wearing' : 'Put on'}</button>`,
          )
        : '<p style="opacity:.7;margin:4px 0">None. Family Dollar sells it.</p>');
    const mi = invItems();
    h +=
      `<h3 style="margin:14px 0 4px">Mission items</h3>` +
      (mi.length
        ? mi.map(x => row(x[0], x[1], x[2])).join('')
        : '<p style="opacity:.7;margin:4px 0">Nothing right now.</p>');
    h += '<div class="act"><button id="invx">Close</button></div>';
    $('menub').innerHTML = h;
    $('menub')
      .querySelectorAll('[data-eat]')
      .forEach(
        b =>
          (b.onclick = () => {
            eat(+b.dataset.eat);
            draw();
          }),
      );
    if ($('invsmk'))
      $('invsmk').onclick = () => {
        if (!(S.doob > 0)) return;
        S.doob--;
        realSave();
        dlg('menu', false);
        bongHit(
          70,
          HIGH.on ? 'You spark up another doobie. Okay.' : 'You spark up the doobie. Everything gets a little softer.',
        );
        hud();
      };
    if ($('invarm'))
      $('invarm').onclick = () => {
        if (!(S.vests > 0) || S.armor >= ARMOR.amount) return;
        S.vests--;
        S.armor = ARMOR.amount;
        gearSave();
        snd(520, 0.12);
        toast('You strap on the body armor.', 2000);
        hud();
        draw();
      };
    $('invx').onclick = () => dlg('menu', false);
  };
  draw();
  dlg('menu', true);
}

function realUI() {
  const first = !realMet(),
    B = (t, id, p) => `<button id="${id}"${p ? ' class="p"' : ''}>${t}</button>`,
    show = (h, btns) => {
      $('menub').innerHTML = h + `<div class="act">${btns}</div>`;
      dlg('menu', true);
    },
    bye = t => {
      show(`<h2>The Realist</h2><p>${t}</p>`, B('Bet', 'rx', 1));
      $('rx').onclick = () => dlg('menu', false);
    };
  if (first && !(REAL.m > 0) && KP.st < 2)
    return bye(
      'He looks you up and down. “I don’t know you. And I don’t talk business with people I don’t know.”</p><p>“Somebody gotta vouch for you first. Go see Don Klaiber. Kingpin. He’s usually posted up at the Freez-Ett.”',
    );
  const brief = () => {
    show(
      `<h2>The Realist</h2><p>“Real talk. One of my dealers got jumped last night. Hollow Boys, over on Carey Drive. They beat him up and walked off with some of my supply.”</p>
  <p>“Go over there, put every one of them on the ground, and bring my stuff back. And don’t try to flip it at a stash house. Nobody’s buying product with my name on it.”</p>`,
      B('I got you', 'ra', 1) + B('Not right now', 'rx'),
    );
    $('ra').onclick = () => {
      REAL.m = 1;
      realSave();
      const h = realH();
      if (h && (h.clearedAt || !h.up)) {
        for (const f of h.members) if (FOES.includes(f)) foeRemove(f);
        h.members = [];
        h.up = false;
        h.clearedAt = 0;
      }
      dlg('menu', false);
      snd(660, 0.12);
      toast('Hollow Boys house on Carey Drive. It’s marked on your map.', 3400);
    };
    $('rx').onclick = () => dlg('menu', false);
  };
  const brief2 = () => {
    show(
      `<h2>The Realist</h2><p>“You remember them Hollow Boys? Their leader’s doing a deal right now down by the river, on Pike Street. Out in the open, like he owns it.”</p>
  <p>“He’s got a knife and he wears a vest, so don’t play with him. Go crash that deal, take him out, and bring me his chain so I know it’s done.”</p>`,
      B('Say less', 'ra', 1) + B('Not right now', 'rx'),
    );
    $('ra').onclick = () => {
      REAL.m = 3;
      realSave();
      dlg('menu', false);
      snd(660, 0.12);
      toast('Pike Street, down by the river. The deal is marked on your map.', 3400);
    };
    $('rx').onclick = () => dlg('menu', false);
  };
  if (first) {
    S.realist = 1;
    try {
      localStorage.gtaRealist = '1';
    } catch (e) {}
    try {
      cloudSoon();
    } catch (e) {}
    if (!FIT.own.includes('shiesty')) FIT.own.push('shiesty');
    fitSave();
    save();
    snd(660, 0.1);
    show(
      `<h2>${REAL.n}</h2><p>“McGuire. But don’t nobody call me that. Call me The Realist, ’cause I keep it real with everybody.”</p>
  <p>“I seen you moving around town. Hollow Boys packed up and moved over to Carey Drive, so this spot’s mine now, and I got plans for this side of Coal Grove.”</p>
  <p>“Here, take this. You’re gonna want your face covered for the kind of work I do. Run up on a gang without it and somebody’s gonna call the law on you. Wear the shiesty and nobody can say who it was.”</p>
  <p style="font-weight:800;color:#00693e">You got a shiesty mask. Put it on from the trunk of your car or at Wade’s.</p>`,
      B('What’s the work?', 'rn', 1),
    );
    $('rn').onclick = brief;
    return;
  }
  if (REAL.m == 0) return brief();
  if (REAL.m == 1) {
    const left = LOOT.filter(L => L.rd).length;
    if (!S.rdrugs) return bye('“Carey Drive. Hollow Boys. Go get my stuff back.”');
    if (left)
      return bye(
        '“That’s it? I know they had more than that. Some of it’s still laying out on Carey Drive. Go get all of it.”',
      );
    const n = S.rdrugs,
      pay = n * DRUG_PRICE + 150;
    S.money += pay;
    did('mg');
    S.rdrugs = 0;
    REAL.m = 2;
    REAL.rt = Date.now() + REAL_CD;
    REAL.told = 0;
    realSave();
    save();
    hud();
    snd(990, 0.2);
    setTimeout(() => snd(1320, 0.25), 140);
    show(
      `<h2>The Realist</h2><p>“That’s all of it. You did that clean.”</p><p>“Here’s what it’s worth, ${money(n * DRUG_PRICE)}, plus a ${money(150)} thank-you for my guy.”</p>
  <p>“From now on, hit any gang crib you want: Hollow Boys, Pike Kings, Holmes Crew. Take their product and sell it at any of my safe houses. I put ’em all on your map.”</p>
  <p>“Come see me again soon. I’ll have some more work for you.”</p>
  <p style="font-weight:800;color:#00693e">+${money(pay)}. Safe houses are now on your map.</p>`,
      B('Bet', 'rx', 1),
    );
    $('rx').onclick = () => dlg('menu', false);
    return;
  }
  if (REAL.m == 2) {
    if (!realReady())
      return bye(
        [
          '“Nothing yet. Come back and see me soon.”',
          '“I’m still putting something together. Check back with me soon.”',
        ][(Math.random() * 2) | 0],
      );
    return brief2();
  }
  if (REAL.m == 3) {
    if (!S.rchain) return bye('“Pike Street, down by the river. Bring me that chain.”');
    S.money += 1000;
    did('mg');
    S.rchain = 0;
    S.doob = (S.doob | 0) + 1;
    REAL.m = 4;
    REAL.rt = Date.now() + REAL_CD;
    REAL.told = 0;
    realSave();
    save();
    hud();
    snd(990, 0.2);
    setTimeout(() => snd(1320, 0.25), 140);
    show(
      `<h2>The Realist</h2><p>He turns the chain over in his hand and laughs. “That’s his, alright. Hollow Boys gonna be lost without him.”</p>
  <p>“Here’s ${money(1000)}. And take this doobie for the road. You earned it.”</p>
  <p>“Come see me again soon. Something else is going on, and I don’t like it.”</p><p style="font-weight:800;color:#00693e">+${money(1000)} and a doobie. Smoke it from the Menu.</p>`,
      B('Bet', 'rx', 1),
    );
    $('rx').onclick = () => dlg('menu', false);
    return;
  }
  if (REAL.m == 4) {
    if (!realReady())
      return bye(
        ['“Nothing yet. Come back and see me soon.”', '“Still looking into something. Check back with me soon.”'][
          (Math.random() * 2) | 0
        ],
      );
    return ratBrief(show, B);
  }
  if (REAL.m == 5) return ratRealist(show, B, bye);
  if (REAL.m == 6) {
    if (!realReady())
      return bye(
        ['“Nothing yet. Come back and see me soon.”', '“I’m working on something. Check back with me soon.”'][
          (Math.random() * 2) | 0
        ],
      );
    return m45Brief4(show, B);
  }
  if (REAL.m == 7) return m45Realist4(show, B, bye);
  if (REAL.m == 8) {
    if (!realReady())
      return bye(
        ['“Nothing yet. Come back and see me soon.”', '“Still hearing things. Check back with me soon.”'][
          (Math.random() * 2) | 0
        ],
      );
    return m45Brief5(show, B);
  }
  if (REAL.m == 9) return m45Realist5(show, B, bye);
  if (REAL.m >= 10) {
    const line = [
      '“Keep hitting them cribs. My safe houses will buy whatever you bring.”',
      '“How’s that lockup treating you? Keep it stocked and collect often. Other crews are watching.”',
      '“Stay out of trouble. Or don’t. Just don’t get caught.”',
    ][(Math.random() * 3) | 0];
    show(
      `<h2>The Realist</h2><p>${line}</p>`,
      B('Bet', 'rx', 1) + (S.lockup ? B('Move my lockup', 'rmv') : B('Set up my lockup', 'rmv', 1)),
    );
    $('rx').onclick = () => dlg('menu', false);
    $('rmv').onclick = () =>
      lkChoose(
        show,
        B,
        S.lockup
          ? '<p>“Want it somewhere else? Say the word.”</p>'
          : '<p>“You never picked a spot. Let’s fix that.”</p>',
      );
    return;
  }
  bye(
    [
      '“Keep hitting them cribs. My safe houses will buy whatever you bring.”',
      '“Hollow Boys, Pike Kings, Holmes Crew. Doesn’t matter. Their product spends the same at my spots.”',
      '“Stay out of trouble. Or don’t. Just don’t get caught.”',
      '“You wearing that shiesty when you hit them cribs? No mask, somebody calls the cops. Simple as that.”',
    ][(Math.random() * 4) | 0],
  );
}
