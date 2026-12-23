// Stamina, batons and pipes

// ---- stamina: blocking costs stamina (not energy); it refills by itself a few seconds after the fight goes quiet
S.st = 100;
S.stT = 99;
S.gb = 0;
// how hard each attacking weapon hits your guard, and how well your own weapon absorbs it (hidden stats)
const HIT_COST = { fists: 12, taser: 12, knife: 16, pipe: 22, bat: 22, crowbar: 22, baton: 22, wrench: 22 };
const GUARD = { fists: 1, taser: 1.2, knife: 1.1, pipe: 0.85, bat: 0.75, crowbar: 0.6 };
const WNAME = { knife: 'knife', pipe: 'pipe', bat: 'bat', crowbar: 'crowbar', baton: 'baton', wrench: 'wrench' };
function stamHit(w) {
  w = w || 'fists';
  const mine = S.weapon == 'none' ? 'fists' : S.weapon || 'fists';
  S.stT = 0;
  if (mine == 'fists' && WNAME[w]) {
    S.st = 0;
    if (!S.gb) {
      S.gb = 1;
      toast(`Guard broken! Bare hands can’t stop a ${WNAME[w]}. Get a weapon from Family Dollar.`, 3200);
      snd(160, 0.3, 'sawtooth', 0.08);
      S.shake = Math.min(0.35, (S.shake || 0) + 0.2);
    }
    return;
  }
  S.st = Math.max(0, S.st - (HIT_COST[w] || 12) * (GUARD[mine] || 1));
  if (S.st <= 0 && !S.gb) {
    S.gb = 1;
    toast('Too tired to block! Back off and catch your breath.', 2400);
    snd(160, 0.3, 'sawtooth', 0.08);
  }
}
// street gang members swing lead pipes
function givePipe(f) {
  f.wpn = 'pipe';
  f.dmg = 16;
  const q = new G(),
    ff = tf(0, 0, 0, 0);
  q.box(ff, 0, -0.72, 0.32, 0.065, 0.065, 0.7, '#6e7276');
  q.box(ff, 0, -0.72, 0.68, 0.09, 0.09, 0.06, '#5a5e62');
  q.box(ff, 0, -0.72, -0.02, 0.09, 0.09, 0.06, '#5a5e62');
  f.m.arm.add(q.mesh(mat));
  return f;
}
// truck guards and the Village Hall guard carry a black baton
function giveBaton(f) {
  f.wpn = 'baton';
  f.dmg = 18;
  const q = new G(),
    ff = tf(0, 0, 0, 0);
  q.box(ff, 0, -0.72, 0.36, 0.07, 0.07, 0.62, '#1a1a1a');
  q.box(ff, 0, -0.73, 0.04, 0.09, 0.09, 0.16, '#4a4a4a');
  q.box(ff, 0, -0.72, 0.67, 0.08, 0.08, 0.04, '#2c2c2c');
  f.m.arm.add(q.mesh(mat));
}
// hot cash pays out once the sheriff gives up; stars are remembered for 10 minutes so closing the tab doesn't wipe them
let wpT = 0,
  wpDone = false;
function hotTick(dt) {
  if (!wpDone) {
    wpDone = true;
    try {
      const w = JSON.parse(localStorage.gtaWanted || 'null');
      if (w && w.w > 0 && Date.now() - w.t < 600e3) {
        setTimeout(() => {
          if (w.hw) {
            S.hw = 1;
            S.hwMark = 1;
          }
          if (w.co) S.crimeOther = 1;
          setWanted(w.w, 'You’re still wanted.');
        }, 1200);
      }
    } catch (e) {}
  }
  wpT += dt;
  if (wpT > 1) {
    wpT = 0;
    try {
      localStorage.gtaWanted = JSON.stringify({
        w: S.wanted | 0,
        t: Date.now(),
        hw: S.hw ? 1 : 0,
        co: S.crimeOther ? 1 : 0,
      });
    } catch (e) {}
  }
  if (
    S.hot > 0 &&
    !S.wanted &&
    !S.pendingWanted &&
    !S.pendHold &&
    !S.trainHold &&
    S.mode != 'in' &&
    !(TRK && TRK.alarmT > 0)
  )
    S.hotC = (S.hotC || 0) + dt;
  else S.hotC = 0;
  if (S.hotC > 2.5) {
    S.hotC = 0;
    const c = S.hot;
    S.hot = 0;
    S.money += c;
    save();
    hud();
    snd(990, 0.2);
    setTimeout(() => snd(1320, 0.25), 140);
    toast(`You lost the sheriff. The ${money(c)} is yours.`, 3600);
  }
}
function stamTick(dt) {
  S.stT += dt;
  if (S.stT > 2.5 && S.st < 100) S.st = Math.min(100, S.st + 22 * dt);
  if (S.gb && S.st >= 30) {
    S.gb = 0;
  }
  let b = document.getElementById('stam');
  if (!b) {
    b = document.createElement('div');
    b.id = 'stam';
    b.style.cssText =
      'position:fixed;left:50%;bottom:calc(max(20px,env(safe-area-inset-bottom)) + 150px);transform:translateX(-50%);width:180px;z-index:6;pointer-events:none;text-align:center;font:800 13px Overpass,Arial,sans-serif;color:#fff;text-shadow:0 1px 3px #000a;transition:opacity .4s';
    b.innerHTML =
      '<div id="stl">Stamina</div><div style="height:10px;border-radius:5px;background:#0006;overflow:hidden;box-shadow:0 0 0 2px #fff8"><div id="stf" style="height:100%;width:100%;background:#4fc3f7"></div></div>';
    document.body.append(b);
  }
  const show = (S.mode == 'walk' || S.mode == 'in') && S.st < 99.5;
  b.style.opacity = show ? 1 : 0;
  if (show) {
    const f = document.getElementById('stf');
    f.style.width = S.st + '%';
    f.style.background = S.gb ? '#e2412f' : S.st < 25 ? '#f2b632' : '#4fc3f7';
    document.getElementById('stl').textContent = S.gb ? 'Too tired to block' : 'Stamina';
  }
}
