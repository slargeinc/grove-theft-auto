// How far you are with The Realist

const realMet = () => {
  try {
    return !!(S.realist || localStorage.gtaRealist);
  } catch (e) {
    return !!S.realist;
  }
};
function realOffer() {
  if (REAL.x == null || S.mode != 'walk' || Math.hypot(S.x - REAL.x, S.z - REAL.z) > 2.8) return null;
  return ['Talk to The Realist', realUI];
}
// mission state: REAL.m 0 = not offered, 1 = Carey Drive job, 2 = done (3-minute cooldown, then the river job), 3 = river deal job, 4 = done
// S.rdrugs = McGuire's stolen supply on you, S.rchain = the Hollow Boys boss's chain, S.doob = doobies
(() => {
  try {
    const v = JSON.parse(localStorage.gtaReal2 || '{}');
    REAL.m = v.m | 0;
    S.rdrugs = Math.max(0, v.rd | 0);
    REAL.rt = +v.rt || 0;
    REAL.told = v.told | 0;
    S.rchain = v.ch | 0;
    S.doob = Math.max(0, v.db | 0);
    S.evid = v.ev | 0;
    S.evc = v.ec | 0;
    S.cornWon = v.cw | 0;
  } catch (e) {
    REAL.m = 0;
    S.rdrugs = 0;
    S.rchain = 0;
    S.doob = 0;
  }
})();
const REAL_CD = 180000;
const realRd = () =>
  REAL.m == 3
    ? S.rchain
      ? 1
      : 0
    : REAL.m == 5
      ? ratRd()
      : REAL.m == 7
        ? S.evid
          ? S.evc
            ? 2
            : 1
          : 0
        : REAL.m == 9
          ? S.cornWon
            ? 1
            : 0
          : S.rdrugs | 0;
function realCloud(st, load) {
  if (!st || typeof st != 'object') return;
  let ch = 0;
  if ((st.kp | 0) > KP.st) {
    KP.st = Math.min(2, st.kp | 0);
    try {
      localStorage.gtaKP = String(KP.st);
    } catch (e) {}
  }
  if (load && (st.lk | 0) >= 1 && (st.lk | 0) <= 3 && (st.lk | 0) != S.lockup) {
    S.lockup = st.lk | 0;
    try {
      lkSave();
      lkShow();
    } catch (e) {}
  }
  if (st.real && !realMet()) {
    S.realist = 1;
    try {
      localStorage.gtaRealist = '1';
    } catch (e) {}
    if (!FIT.own.includes('shiesty')) {
      FIT.own.push('shiesty');
      fitSave();
    }
    ch = 1;
  }
  const m = st.rm | 0;
  if (m > REAL.m) {
    REAL.m = m;
    if (m >= 2) S.rdrugs = 0;
    if (m >= 4) S.rchain = 0;
    if (m >= 8) {
      S.evid = 0;
      S.evc = 0;
    }
    if (m >= 10) S.cornWon = 0;
    if (m == 2 || m == 4 || m == 6 || m == 8) {
      REAL.rt = 0;
      REAL.told = 0;
    }
    if (RV.on && m != 3) rvClear();
    ch = 1;
  }
  if (load && m == REAL.m && REAL.m == 1 && (st.rd | 0) > (S.rdrugs | 0)) {
    S.rdrugs = st.rd | 0;
    ch = 1;
  }
  if (load && m == REAL.m && REAL.m == 3 && st.rd && !S.rchain) {
    S.rchain = 1;
    ch = 1;
  }
  if (load && m == REAL.m && REAL.m == 5 && st.rd) ratCloud(st.rd | 0);
  if (load && m == REAL.m && REAL.m == 7 && st.rd && !S.evid) {
    S.evid = 1;
    S.evc = (st.rd | 0) == 2 ? 1 : 0;
    ch = 1;
  }
  if (load && m == REAL.m && REAL.m == 9 && st.rd && !S.cornWon) {
    S.cornWon = 1;
    try {
      CORN.st = 'won';
    } catch (e) {}
    ch = 1;
  }
  if (ch) {
    realSave();
    try {
      hud();
    } catch (e) {}
  }
}
function realSave() {
  try {
    localStorage.gtaReal2 = JSON.stringify({
      m: REAL.m,
      rd: S.rdrugs | 0,
      rt: REAL.rt || 0,
      told: REAL.told | 0,
      ch: S.rchain | 0,
      db: S.doob | 0,
      ev: S.evid | 0,
      ec: S.evc | 0,
      cw: S.cornWon | 0,
    });
  } catch (e) {}
  try {
    cloudSoon();
  } catch (e) {}
}
const realH = () => GH && GH.find(h => Math.hypot(h.x - 301.1, h.z - 481.2) < 1);
const realReady = () => [2, 4, 6, 8].includes(REAL.m) && Date.now() >= (REAL.rt || 0);
// where the mission markers go: [x, z, label, color]
function realMarks() {
  const o = [],
    gold = '#ffb000';
  {
    const k = kpMarks();
    if (k && KP.st < 2) {
      o.push(k);
      return o;
    }
    if (k) o.push(k);
    if (KP.st == 1 && !realMet() && !(REAL.m > 0)) return o;
    if (KP.st >= 2 && !realMet() && !(REAL.m > 0) && REAL.x != null) {
      o.push([REAL.x, REAL.z, 'The Realist', gold]);
      return o;
    }
  }
  if (REAL.m == 1) {
    const h = realH();
    if (S.rdrugs) o.push([REAL.x, REAL.z, 'The Realist', gold]);
    else if (h) o.push([h.px, h.pz, 'Hollow Boys', gold]);
  } else if (realReady()) o.push([REAL.x, REAL.z, 'The Realist', gold]);
  else if (REAL.m == 7)
    o.push(S.evid ? [REAL.x, REAL.z, 'The Realist', gold] : [PD_BD.x, PD_BD.z, 'Police station', gold]);
  else if (REAL.m == 9)
    o.push(
      S.cornWon || (CORN.st != 'go' && CORN.st != 'hold')
        ? [REAL.x, REAL.z, 'The Realist', gold]
        : [CSPOT.x, CSPOT.z, 'McGuire’s corner', gold],
    );
  else if (REAL.m == 5) for (const q of ratMarks()) o.push(q);
  else if (REAL.m == 3) {
    if (S.rchain) o.push([REAL.x, REAL.z, 'The Realist', gold]);
    else if (RV.on && RV.st == 'flee' && RV.c) o.push([RV.c.x, RV.c.z, 'Boss', RV.c.hp > 0 ? '#e2412f' : gold]);
    else if (RV.on && RV.st == 'boss' && RV.bf) o.push([RV.bf.x, RV.bf.z, 'Boss', '#e2412f']);
    else o.push([RV0.x, RV0.z, 'Drug deal', gold]);
  }
  try {
    lkMarks(o);
  } catch (e) {}
  return o;
}
function realMap(x, k) {
  const P2 = (X, Z) => [(X - VW.x) * k, (Z - VW.z) * k],
    lab = (t, X, Y) => {
      x.font = '700 15px Overpass,Arial,sans-serif';
      x.lineWidth = 4;
      x.strokeStyle = '#fffc';
      x.strokeText(t, X, Y - 16);
      x.fillStyle = '#14201a';
      x.fillText(t, X, Y - 16);
    };
  if (REAL.m >= 2)
    for (const st of STASHES) {
      const [X, Y] = P2(st.x, st.z);
      x.fillStyle = '#1f8a3a';
      x.fillRect(X - 8, Y - 8, 16, 16);
      x.lineWidth = 3;
      x.strokeStyle = '#fff';
      x.strokeRect(X - 8, Y - 8, 16, 16);
      lab('Safe house', X, Y);
    }
  for (const [mx, mz, t, c] of realMarks()) {
    const [X, Y] = P2(mx, mz);
    x.fillStyle = c;
    x.beginPath();
    x.arc(X, Y, 14, 0, 7);
    x.fill();
    x.lineWidth = 3;
    x.strokeStyle = '#fff';
    x.stroke();
    lab(t, X, Y);
  }
}
