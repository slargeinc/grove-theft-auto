// The Objective box beside the map and the menu

// ---- what you need to do next, for everything that has a marker: [title, instruction, x, z, happening right now]
function objHeist() {
  // inside a building or mid-getaway, the job itself knows best
  if (S.place == 'vhall' && S.mode == 'in')
    return [
      'Village Hall heist',
      VS.loot
        ? 'You’ve got the money. Get out of the building.'
        : VS.alarm
          ? 'The alarm’s going off. Grab what you can and get out before the sheriff gets here.'
          : 'Slip past the night guard and the camera, then drill the safe.',
      null,
      null,
      1,
    ];
  if (BK.rob && S.place == 'desco')
    return [
      'DESCO bank heist',
      Date.now() >= BK.end
        ? 'The sheriff is here. Fight your way out with the bag.'
        : BK.open
          ? 'The vault’s open. Load the cash from the carts and get out before the sheriff arrives.'
          : 'Handle the guards, empty the teller drawers and crack the vault with the stethoscope.',
      null,
      null,
      1,
    ];
  if (bkCarrying()) {
    const n = djNext();
    return n
      ? ['DESCO bank heist', n.t, n.x, n.z, 1]
      : ['DESCO bank heist', 'Lose the cops. Then Jeremy’s guy pays you out.', null, null, 1];
  }
  if (BK.rob && crewOn()) {
    const e = ents.find(q => q.id == 'desco');
    return ['DESCO bank heist', 'Your crew is holding up DESCO. Get there and cover them.', e && e.ox, e && e.oz, 1];
  }
  const n = heistNext();
  if (!n) return null;
  const live = !!(S.hLoot || BF.on);
  let name;
  if (S.hLoot || H.job)
    name = S.hLoot || (H.van && !H.cs.includes(0) && H.drill) ? 'Village Hall heist' : 'Village Hall setup';
  else if (BF.on) name = 'Barge heist';
  else {
    const b = bhS();
    if (b && b.job) name = bhReady(b) ? 'Barge heist' : 'Barge heist setup';
    else name = djReady(djS()) ? 'DESCO bank heist' : 'DESCO heist setup';
  }
  return [name, n.t, n.x, n.z, live];
}
function objKingpin() {
  const e = kpFreez(),
    x = e && e.ox,
    z = e && e.oz,
    N = 'Kingpin’s drug deal';
  if (KP.d == 1 && KP.spot)
    return KPB.fight
      ? [N, 'The deal went bad. Take out the buyers.', KP.spot[0], KP.spot[1], 1]
      : [
          N,
          `Take the ${(KP_DRUGS[KP.dr] || KP_DRUGS.w)[1]} to the buyer ${KP.spot[2]}, then make the deal.`,
          KP.spot[0],
          KP.spot[1],
        ];
  if (KP.d == 2) return [N, 'The deal’s done. Go back to Kingpin at the Freez-Ett and get paid.', x, z];
  if (KP.st >= 2 || realMet() || REAL.m > 0) return null;
  if (KP.st == 0)
    return ['Kingpin', 'Someone wants to meet you. Talk to Don “Kingpin” Klaiber inside the Freez-Ett.', x, z];
  return kpArmed()
    ? ['Kingpin', 'You’re armed now. Go back to the Freez-Ett and talk to Kingpin.', x, z]
    : [
        'Kingpin',
        'Make some cash from Giovanni’s pizza runs or gas stations, buy a weapon at the Family Dollar, then go back to Kingpin.',
      ];
}
function objMcGuire() {
  if (REAL.x == null) return null;
  const home = (N, t, live) => [N, t, REAL.x, REAL.z, live],
    at = 'McGuire on Memorial Street';
  if (KP.st >= 2 && !realMet() && !(REAL.m > 0)) return home('McGuire', `Go meet ${at}. Tell him Kingpin sent you.`);
  if (realReady()) return home('McGuire', `He has a new job for you. Talk to ${at}.`);
  if (REAL.m == 1) {
    const N = 'McGuire: Carey Drive',
      h = realH();
    if (S.rdrugs)
      return LOOT.some(L => L.rd) && h
        ? [N, 'Pick up the rest of McGuire’s supply. Some of it is still on the ground on Carey Drive.', h.px, h.pz]
        : home(N, `Take the supply back to ${at}.`);
    return h
      ? [
          N,
          'Take out the Hollow Boys on Carey Drive and get McGuire’s supply back. Put your mask on first, from your car’s trunk or at Wade’s.',
          h.px,
          h.pz,
        ]
      : null;
  }
  if (REAL.m == 3) {
    const N = 'McGuire: the river deal';
    if (S.rchain) return home(N, `Bring the boss’s gold chain to ${at}.`);
    if (RV.on && RV.st == 'flee' && RV.c)
      return [N, 'The boss is getting away. Chase him down and ram his car until it’s wrecked.', RV.c.x, RV.c.z, 1];
    if (RV.on && RV.st == 'boss' && RV.bf)
      return [N, 'The boss is out of his car with a knife. Take him down and grab his chain.', RV.bf.x, RV.bf.z, 1];
    if (RV.on && RV.st == 'fight') return [N, 'Take out the boss’s crew before he gets away.', RV0.x, RV0.z, 1];
    return [N, 'Break up the Hollow Boys’ drug deal by the river, off Pike Street.', RV0.x, RV0.z];
  }
  if (REAL.m == 5) {
    const N = 'McGuire: the rat',
      m = ratMarks()[0],
      go = (t, live) => [N, t, m[0], m[1], live];
    if (RAT.out == 'scare') return home(N, `Ty is gone for good. Tell ${at} what happened.`);
    if (RAT.st == 'carry') return home(N, `You’ve got Ty. Bring him to ${at}.`);
    if (RAT.ty && (RAT.st == 'run' || RAT.st == 'bolt')) return go('Ty is running. Catch him and grab him.', 1);
    if (RAT.ty && (RAT.st == 'choice' || RAT.st == 'saw'))
      return go('Ty is a rat. Walk up to him and decide what to do.', 1);
    if (RAT.ty && RAT.st == 'meet')
      return go('Ty is meeting a deputy behind the Family Dollar. Watch them for a few seconds without being seen.', 1);
    if (RAT.ty && RAT.st == 'walk') return go('Follow Ty from a distance. Don’t let him see you.', 1);
    return go('Go find Ty on his corner. Follow him from a distance and don’t let him see you.');
  }
  if (REAL.m == 7) {
    const N = 'McGuire: evidence locker';
    if (S.place == 'pd' && S.mode == 'in')
      return [
        N,
        S.evid
          ? 'You’ve got the bag. Slip out the back door.'
          : PDV.open
            ? 'The cage is open. Take McGuire’s bag from the locker.'
            : PDV.key
              ? 'Use the keycard on the evidence cage, off the front hall.'
              : 'Find the keycard in the sergeant’s office. Don’t let the officers or the camera see you.',
        null,
        null,
        1,
      ];
    if (S.evid) return home(N, S.wanted ? `Lose the sheriff, then take the bag to ${at}.` : `Take the bag to ${at}.`);
    return [
      N,
      night()
        ? 'Pick the lock on the back door of the police station on Hamilton Street and get McGuire’s bag.'
        : 'Go to the back door of the police station on Hamilton Street. You can wait there until 10 PM, then break in.',
      PD_BD.x,
      PD_BD.z,
    ];
  }
  if (REAL.m == 9) {
    const N = 'McGuire: hold the corner';
    if (S.cornWon || CORN.st == 'won') return home(N, `The corner is safe. Go see ${at} to get paid.`);
    if (CORN.st == 'hold')
      return [N, `Wave ${CORN.wave} of 3. Stay on the corner and beat the Hollow Boys back.`, CSPOT.x, CSPOT.z, 1];
    if (CORN.st == 'go') return [N, 'Stand on McGuire’s corner at Lane and Memorial, on foot.', CSPOT.x, CSPOT.z];
    return home(N, `You lost the corner. Talk to ${at} to try again.`);
  }
  return null;
}
// everything you have going, the most urgent first
function objectives() {
  const o = [],
    add = f => {
      try {
        const v = f();
        if (v) o.push({ n: v[0], t: v[1], x: v[2], z: v[3], live: v[4] ? 1 : 0 });
      } catch (e) {
        console.warn('objective', e);
      }
    };
  add(() =>
    S.job
      ? [
          'Pizza delivery',
          `Deliver the pizza to the house on ${S.job.n}. ${Math.max(0, Math.ceil(S.job.left))} seconds left.`,
          S.job.x,
          S.job.z,
          1,
        ]
      : null,
  );
  add(objHeist);
  add(objMcGuire);
  add(objKingpin);
  add(() => {
    const s = LK.raid && S.lockup ? lkSpot(S.lockup) : null;
    return s && s.dx != null
      ? ['Lockup raid', 'Another crew is hitting your lockup. Get there and stop them.', s.dx, s.dz, 1]
      : null;
  });
  add(() => (S.pin ? ['Your map marker', 'Follow the yellow beam to the spot you marked.', S.pin.x, S.pin.z] : null));
  return o.sort((a, b) => b.live - a.live);
}
function objDist(o) {
  if (o.x == null || S.mode == 'in') return '';
  const ft = Math.hypot(o.x - S.x, o.z - S.z) * 3.281;
  return ft < 1000 ? `${Math.round(ft / 10) * 10} ft away` : `${(ft / 5280).toFixed(1)} mi away`;
}
let objT = 0;
function objDraw() {
  const L = objectives(),
    h = L.map(
      (o, i) =>
        `<div class="ob${i ? ' more' : ''}"><b>${o.n}</b><p>${o.t}</p>${objDist(o) ? `<small>${objDist(o)}</small>` : ''}</div>`,
    ).join('');
  for (const id of ['map', 'say']) {
    const d = $(id);
    if (!d) continue;
    let a = d.querySelector('.objb');
    if (!a) {
      a = document.createElement('aside');
      a.className = 'objb';
      a.setAttribute('aria-label', 'Objective');
      d.appendChild(a);
      d.classList.add('hasobj');
    }
    a.style.display = L.length ? '' : 'none';
    const s = h ? `<h3>${L.length > 1 ? 'Objectives' : 'Objective'}</h3>${h}` : '';
    if (a.objH !== s) {
      a.objH = s;
      a.innerHTML = s;
    }
  }
}
// kept up to date while either one is open
function objTick() {
  const now = performance.now();
  if (!open || now < objT) return;
  objT = now + 400;
  objDraw();
}
{
  const s = document.createElement('style');
  s.textContent = `
.hasobj{gap:14px;z-index:30}
.hasobj>.box{flex:0 1 auto;min-width:0;min-height:0}
.objb{order:2;flex:0 0 250px;max-height:92%;overflow:auto;background:#14201a;color:#fff;border-radius:14px;border-top:6px solid #ffd84a;padding:14px 16px 16px;box-shadow:0 4px 18px #0006}
.objb h3{margin:0 0 8px;font-weight:900;font-size:20px;line-height:1.1;color:#ffd84a}
.objb .ob b{display:block;font-weight:800;font-size:17px;line-height:1.2}
.objb .ob p{margin:3px 0 0;font-size:16px;line-height:1.35}
.objb .ob small{display:block;margin-top:4px;font-size:14px;font-weight:700;color:#ffd84a}
.objb .more{margin-top:12px;padding-top:12px;border-top:1px solid #fff3}
.objb .more b{font-size:15px}.objb .more p{font-size:14px;opacity:.9}
@media (max-width:820px){.hasobj{flex-direction:column;gap:10px}.hasobj>.box{max-height:none}.objb{order:-1;flex:0 0 auto;width:min(760px,100%);max-height:34%;padding:10px 14px 12px}.objb h3{font-size:17px;margin-bottom:5px}.objb .ob b{font-size:16px}.objb .ob p{font-size:15px}}`;
  document.head.append(s);
}
