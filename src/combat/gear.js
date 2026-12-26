// Melee weapons and body armor from Family Dollar

// ---- Gear from Family Dollar: melee weapons and body armor ----
Object.assign(WEAPONS, {
  bat: {
    n: 'Baseball bat',
    dmg: 30,
    counter: 12,
    range: 2.9,
    cd: 0.6,
    cone: 0.4,
    sound: 95,
    kb: 0.9,
    price: 110,
    blurb: 'Hits hard and reaches farther, but swings slower.',
  },
  crowbar: {
    n: 'Crowbar',
    dmg: 26,
    counter: 20,
    range: 2.5,
    cd: 0.45,
    cone: 0.45,
    sound: 160,
    kb: 0.5,
    price: 160,
    blurb: 'Fast swings and brutal counter-hits.',
  },
});
const ARMOR = { price: 120, amount: 50, max: 4 };
const ADM_ARMOR = 2000;
(() => {
  try {
    const g = JSON.parse(localStorage.gtaGear || '{}');
    S.owned = Array.isArray(g.owned) ? g.owned.filter(w => WEAPONS[w] && w != 'fists') : [];
    S.weapon = wFix(g.weapon);
    S.armor = clamp(+g.armor || 0, 0, ADM_ARMOR);
    S.vests = clamp(+g.vests || 0, 0, ARMOR.max) | 0;
  } catch (e) {
    S.owned = [];
    S.weapon = 'none';
    S.armor = 0;
    S.vests = 0;
  }
})();
function gearSave() {
  try {
    localStorage.gtaGear = JSON.stringify({
      owned: S.owned,
      weapon: S.weapon,
      armor: Math.round(S.armor),
      vests: S.vests | 0,
    });
  } catch (e) {}
  try {
    cloudSoon();
  } catch (e) {}
}
function cycleWeapon() {
  const list = ['none', 'fists', ...S.owned];
  S.weapon = list[(list.indexOf(S.weapon) + 1) % list.length];
  gearSave();
  snd(420, 0.06);
  toast(WEAPONS[S.weapon].n, 900);
  gearUI();
  hud();
}
function gearHTML() {
  const row = k => {
    const w = WEAPONS[k],
      own = S.owned.includes(k);
    return `<div class="row"><b>${w.n}<br><span style="font-weight:500;font-size:13px;opacity:.75">${w.blurb}</span></b><span>${money(w.price)}</span><button class="q gb" data-g="${k}" style="width:auto;padding:0 12px"${own ? ' disabled' : ''}>${own ? 'Owned' : 'Buy'}</button></div>`;
  };
  return (
    `<h3 style="margin:16px 0 4px">Hardware aisle</h3>` +
    ['pipe', 'bat', 'crowbar', 'knife'].map(row).join('') +
    `<div class="row"><b>Body armor<br><span style="font-weight:500;font-size:13px;opacity:.75">Each one soaks up ${ARMOR.amount} damage. It goes in your inventory (I) until you put it on. You have ${S.vests | 0} of ${ARMOR.max}.</span></b><span>${money(ARMOR.price)}</span><button class="q gb" data-g="armor" style="width:auto;padding:0 12px">Buy</button></div>`
  );
}
function gearBind(id) {
  $('menub')
    .querySelectorAll('.gb')
    .forEach(
      b =>
        (b.onclick = () => {
          const k = b.dataset.g,
            price = k == 'armor' ? ARMOR.price : WEAPONS[k].price;
          if (k == 'armor' && (S.vests | 0) >= ARMOR.max) {
            toast(`You already have the maximum of ${ARMOR.max} body armor.`, 2600);
            return;
          }
          if (S.money < price - 0.001) {
            toast(`That’s ${money(price)}. You have ${money(S.money)}.`, 2400);
            return;
          }
          S.money -= price;
          save();
          if (k == 'armor') {
            S.vests = (S.vests | 0) + 1;
            toast(`Body armor bought (${S.vests} of ${ARMOR.max}). Put it on from your inventory (I).`, 3000);
          } else {
            S.owned.push(k);
            S.weapon = k;
            toast(`${WEAPONS[k].n} bought and in hand. Press Q to switch weapons.`, 3200);
          }
          gearSave();
          snd(880, 0.12);
          hud();
          gearUI();
          orderUI(id);
        }),
    );
}
// getting arrested costs you your weapons, except the ones that are yours for good (keep: the taser)
function gearConfiscate() {
  const names = S.owned.filter(k => !WEAPONS[k].keep).map(k => WEAPONS[k].n.toLowerCase());
  if (!names.length) return '';
  S.owned = S.owned.filter(k => WEAPONS[k].keep);
  S.weapon = 'none';
  gearSave();
  gearUI();
  return ` They also took your ${names.join(' and ')}.`;
}
// first-person weapon in hand, and a switch button
const GSTY = document.createElement('style');
GSTY.textContent = `#fists .wp{position:absolute;right:15%;bottom:60px;display:none;transform-origin:50% 92%;transform:rotate(-24deg);transition:transform .1s ease-out}
#fists[data-w=bat] .wp{display:block;width:30px;height:250px;border-radius:16px 16px 10px 10px;background:linear-gradient(90deg,#9b6b3d,#d9a66a 45%,#a8743f);box-shadow:inset 0 -60px 0 #2b2b2b,0 0 0 3px #4a2f22}
#fists[data-w=crowbar] .wp{display:block;width:14px;height:230px;border-radius:7px;background:linear-gradient(90deg,#3a3f44,#8c949b 50%,#3a3f44);box-shadow:0 0 0 3px #1c1f22}
#fists[data-w=crowbar] .wp::after{content:"";position:absolute;top:-6px;left:-26px;width:34px;height:14px;border-radius:8px 0 0 8px;background:#5b6268;box-shadow:0 0 0 3px #1c1f22}
#fists.pr .wp,#fists.pl .wp{transform:translate(-120px,-40px) rotate(-82deg)}#fists.blk .wp{transform:translate(-70px,-60px) rotate(-60deg)}
#wpnb{display:none}`;
document.head.appendChild(GSTY);
FX.insertAdjacentHTML('beforeend', '<b class="wp"></b>');
{
  const b = document.createElement('button');
  b.id = 'wpnb';
  b.className = 'sm';
  b.type = 'button';
  b.onclick = () => {
    if (!open) cycleWeapon();
  };
  $('br').insertBefore(b, $('gar'));
}
// keeps the round fight buttons tucked against the right edge, clear of the Menu and action buttons: above them in portrait, beside them in landscape
function fightPos(fb) {
  const r = $('br').getBoundingClientRect(),
    W = innerWidth,
    H = innerHeight;
  if (H > W) {
    fb.style.right = '12px';
    fb.style.bottom = Math.round(H - r.top + 12) + 'px';
  } else {
    fb.style.right = Math.round(W - r.left + 12) + 'px';
    fb.style.bottom = Math.round(Math.max(14, H - r.bottom)) + 'px';
  }
}
function gearUI() {
  FX.dataset.w = S.weapon;
  {
    const fw = $('fwpn'),
      fp = $('fpunch'),
      nm = (n => n[0].toUpperCase() + n.slice(1))((WEAPONS[S.weapon] || WEAPONS.fists).n.replace('Baseball ', ''));
    if (fw) {
      fw.innerHTML = '⇄<small>' + (S.weapon == 'none' ? 'Unarmed' : S.weapon == 'fists' ? 'Fists' : nm) + '</small>';
      fw.style.display = S.owned && S.owned.length ? '' : 'none';
    }
    if (fp) fp.textContent = S.weapon == 'none' || S.weapon == 'fists' ? 'Punch' : 'Attack';
  }
  const b = $('wpnb');
  if (b) {
    b.textContent = WEAPONS[S.weapon].n.replace('Baseball ', '');
    b.style.display = S.mode == 'walk' || S.mode == 'in' ? '' : 'none';
  }
}
addEventListener('keydown', e => {
  if (e.code == 'KeyQ' && !e.repeat && !open && (S.mode == 'walk' || S.mode == 'in')) cycleWeapon();
});
