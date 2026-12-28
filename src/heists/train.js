// The freight train robbery

// ---- train heist: drive alongside the freight train, jump on, break into a boxcar, jump off
const TRAIN_V = 13;
let trainLoot = -1,
  trainNotes = 0,
  trainPass = 0,
  trainNoted = -1;
function trainCars() {
  const res = [];
  train.forEach((m, i) => {
    if (i < 2 || !m.visible) return;
    res.push([m, i]);
  });
  return res;
}
function nearBoxcar(x, z, r) {
  let best = null,
    bd = r;
  for (const [m, i] of trainCars()) {
    const d = Math.hypot(m.position.x - x, m.position.z - z);
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return best;
}
function hopOn(i) {
  if (S.wanted > 0) {
  }
  const o = S.car;
  if (o) {
    o.v = 0;
    S.car = null;
  }
  S.mode = 'train';
  S.tc = i;
  S.yaw = train[i].rotation.y + PI / 2;
  S.pitch = -0.1;
  snd(300, 0.2, 'square', 0.08);
  toast('You’re on the train. Break into the boxcar before it leaves town.', 4500);
  hud();
}
function hopOff() {
  const m = train[S.tc],
    r = m.rotation.y,
    side = Math.cos(S.yaw - r - PI / 2) > 0 ? 1 : -1;
  let x = m.position.x + Math.cos(r) * side * 4.5,
    z = m.position.z - Math.sin(r) * side * 4.5;
  [x, z] = hit(x, z, 0.5, m.position.y);
  S.mode = 'walk';
  S.x = x;
  S.z = z;
  S.y = ground(x, z);
  S.pitch = 0;
  snd(160, 0.2, 'square', 0.1);
  if (S.heistCash) {
    S.hot = (S.hot || 0) + S.heistCash;
    did('train');
    toast(`You made it off with ${money(S.heistCash)}! Lose the sheriff to keep it.`, 4500);
    S.heistCash = 0;
  } else toast('You jumped off the train.', 2500);
  hud();
}
function meter(title, desc, win, cb) {
  const w = Math.round(win * 100);
  $('heistb').innerHTML =
    `<h2>${title}</h2><p>${desc}</p><div style="position:relative;height:56px;border-radius:10px;overflow:hidden;margin:16px 0 6px;background:linear-gradient(90deg,#2e8b3e 0 ${w}%,#b3202a ${w}% 100%);box-shadow:inset 0 0 0 3px #14201a"><div style="position:absolute;left:12px;top:17px;color:#fff;font-weight:900">SUCCESS</div><div style="position:absolute;right:10px;top:17px;color:#fff;font-weight:900">SPOTTED</div><div id="hmk" style="position:absolute;top:-4px;bottom:-4px;width:8px;margin-left:-4px;background:#ffc61a;box-shadow:0 0 0 2px #14201a;left:0"></div></div><p id="hres" style="min-height:52px;font-size:20px;font-weight:900;margin:12px 0 0"></p><div class="act"><button id="hgo" class="p">Pry it open</button></div>`;
  dlg('heist', true);
  let done = false;
  $('hgo').onclick = () => {
    if (done) {
      dlg('heist', false);
      return;
    }
    $('hgo').disabled = true;
    snd(300, 0.3, 'sawtooth', 0.06);
    const u = Math.random(),
      ok = u < win,
      S0 = 6 + u,
      t0 = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - t0) / 3200),
        sv = S0 * (1 - Math.pow(1 - k, 3)),
        m = sv % 2;
      $('hmk').style.left = (m < 1 ? m : 2 - m) * 100 + '%';
      if (k < 1) {
        requestAnimationFrame(tick);
        return;
      }
      done = true;
      $('hgo').disabled = false;
      $('hgo').textContent = 'Continue';
      cb(ok, $('hres'));
    };
    requestAnimationFrame(tick);
  };
}
function crackBoxcar() {
  trainLoot = trainPass;
  meter('Breaking into the boxcar', 'Pry the door before the rail crew sees you.', 0.7, (ok, el) => {
    if (ok) {
      const cash = 500 + Math.floor(Math.random() * 301);
      S.heistCash = cash;
      el.style.color = '#2e8b3e';
      el.textContent = `Jackpot! ${money(cash)} in cargo. Now jump off before you leave town.`;
      snd(990, 0.25);
      snd(1320, 0.3);
    } else {
      el.style.color = '#b3202a';
      el.textContent = 'The rail crew spotted you and radioed the sheriff! Get off the train.';
    }
    const tp = trainPass;
    S.trainHold = 1;
    setTimeout(() => {
      S.trainHold = 0;
      if (S.mode != 'title' && trainPass - tp < 2) setWanted(Math.max(2, S.wanted), '');
    }, 5000);
  });
}
function trainTick() {
  const s0 = trS - (2 * 15) / 8;
  if (s0 > 1 && trainNoted != trainPass && trainNotes < 4 && S.mode != 'title') {
    trainNoted = trainPass;
    trainNotes++;
    toast('A freight train is rolling through town. Drive alongside it to jump on.', 5000);
  }
  if (S.mode == 'train') {
    const m = train[S.tc];
    if (!m.visible) {
      S.mode = 'walk';
      S.x = m.position.x;
      S.z = m.position.z;
      hopOffEnd();
      return;
    }
    S.x = m.position.x;
    S.z = m.position.z;
    S.y = m.position.y + (S.tc % 3 ? 2.6 : 3.2) + 1;
  }
}
function hopOffEnd() {
  S.mode = 'train';
  const n = trainPath.length / 2,
    [x, z] = along(trainPath, n, n - 4);
  S.mode = 'walk';
  let X = x + 6,
    Z = z;
  [X, Z] = hit(X, Z, 0.5, tri(X, Z));
  S.x = X;
  S.z = Z;
  S.y = ground(X, Z);
  if (S.heistCash) {
    S.money += S.heistCash;
    did('train');
    save();
    toast(`You rolled off at the edge of town with ${money(S.heistCash)}.`, 4500);
    S.heistCash = 0;
  } else toast('You hopped off before the train left town.', 3000);
  hud();
}
