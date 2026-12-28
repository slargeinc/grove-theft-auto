// Holding up the store registers

// ---- heists: Clark's and Speedway registers
const ROB = { clarks: { lo: 150, hi: 300, win: 0.8, cd: 300 }, speedway: { lo: 150, hi: 300, win: 0.8, cd: 420 } };
const robT = id => {
  try {
    return +(localStorage['gtaRob_' + id] || 0);
  } catch (e) {
    return 0;
  }
};
function heist(id) {
  const R = ROB[id],
    pl = P[id],
    left = Math.ceil((robT(id) + R.cd * 1000 - Date.now()) / 1000);
  if (left > 0) {
    toast(`The register’s empty. Come back in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}.`, 3500);
    return;
  }
  const w = Math.round(R.win * 100);
  $('heistb').innerHTML =
    `<h2>Robbing ${pl.n}</h2><p>Grab the cash and hope nobody hits the alarm.</p><div id="hbar" style="position:relative;height:56px;border-radius:10px;overflow:hidden;margin:16px 0 6px;background:linear-gradient(90deg,#2e8b3e 0 ${w}%,#b3202a ${w}% 100%);box-shadow:inset 0 0 0 3px #14201a"><div style="position:absolute;left:12px;top:17px;color:#fff;font-weight:900">GET AWAY</div><div style="position:absolute;right:10px;top:17px;color:#fff;font-weight:900">FIGHTS BACK</div><div id="hmk" style="position:absolute;top:-4px;bottom:-4px;width:8px;margin-left:-4px;background:#ffc61a;box-shadow:0 0 0 2px #14201a;left:0"></div></div><p id="hres" style="min-height:52px;font-size:20px;font-weight:900;margin:12px 0 0"></p><div class="act"><button id="hgo" class="p">Grab the cash</button></div>`;
  dlg('heist', true);
  let done = false;
  $('hgo').onclick = () => {
    if (done) {
      dlg('heist', false);
      return;
    }
    $('hgo').disabled = true;
    try {
      localStorage['gtaRob_' + id] = Date.now();
    } catch (e) {}
    snd(880, 0.15, 'square', 0.08);
    const u = Math.random(),
      win = u < R.win,
      S0 = 6 + u,
      t0 = performance.now(),
      D = 3200;
    const tick = now => {
      const k = Math.min(1, (now - t0) / D),
        sv = S0 * (1 - Math.pow(1 - k, 3)),
        m = sv % 2,
        pos = m < 1 ? m : 2 - m;
      $('hmk').style.left = pos * 100 + '%';
      if (k < 1) {
        requestAnimationFrame(tick);
        return;
      }
      done = true;
      $('hgo').disabled = false;
      $('hgo').textContent = 'Continue';
      if (win) {
        const cash = R.lo + Math.floor(Math.random() * (R.hi - R.lo + 1));
        S.hot = (S.hot || 0) + cash;
        did('reg');
        hud();
        S.pendingWanted = 1;
        $('hres').style.color = '#2e8b3e';
        $('hres').textContent = `You got away with ${money(cash)}! Lie low for a bit.`;
        snd(990, 0.25);
        snd(1320, 0.3);
      } else {
        $('hres').style.color = '#b3202a';
        $('hres').textContent = 'The cashier won’t hand it over and jumps the counter!';
        snd(200, 0.3, 'sawtooth', 0.1);
        $('hgo').textContent = 'Fight!';
        $('hgo').onclick = () => {
          dlg('heist', false);
          cashierFight(id);
        };
      }
    };
    requestAnimationFrame(tick);
  };
}
