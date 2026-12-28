// Daily jobs: three a day, the same for everyone

// ---- a new set every morning at 5 AM Eastern (standard time). One easy, one on the street, one big. No house, car or mission needed.
const DAY_PAY = 300,
  DAY_REP = 50,
  DAY_ALL = 750,
  DAY_ALL_REP = 100;
const DAY_NOW = () => Math.floor((Date.now() / 1000 - 36000) / 86400);
const DAY_PLACES = [
  ['the Boat Docks', -1056, 249],
  ['Monitor School', -21, 652],
  ['the Football field', -118, -250],
  ['Zoar Baptist Church', 1462, 183],
  ['the Sports complex', -115, 470],
  ['Paul Porter Park', 312, -127],
  ['Speedway', -563, 231],
];
// [what counts, how many, wording]
const DAY_POOL = [
  [
    ['pizza', 2, 'Deliver 2 pizzas for Giovanni’s'],
    ['tour', 3, ''],
    ['mi', 5, 'Drive 5 miles in anything with wheels'],
    ['pizza', 3, 'Deliver 3 pizzas for Giovanni’s'],
  ],
  [
    ['reg', 2, 'Rob 2 store registers (Clark’s or Speedway)'],
    ['gang', 5, 'Knock out 5 gang members'],
    ['lose2', 1, 'Lose the sheriff with 2 stars or more'],
    ['heat', 90, 'Keep the sheriff after you for 90 seconds at 2 stars or more'],
    ['reg', 1, 'Rob a store register (Clark’s or Speedway)'],
  ],
  [
    ['train', 1, 'Rob the freight train and get off with the cash'],
    ['lose3', 1, 'Lose the sheriff with 3 stars or more'],
    ['kp', 1, 'Finish a deal for Kingpin at the Freez-Ett'],
    ['truck', 1, 'Crack open an armored truck'],
  ],
];
function dayJobs(d) {
  return DAY_POOL.map((L, i) => {
    const [k, n, t] = L[(((d + i * 2) % L.length) + L.length) % L.length];
    if (k != 'tour') return { k, n, t };
    const at = [0, 1, 2].map(j => DAY_PLACES[(d + j * 2) % DAY_PLACES.length]);
    return { k, n, at, t: `Visit ${at[0][0]}, ${at[1][0]} and ${at[2][0]}` };
  });
}
// d: which day, n: progress on each job, c: which are done, v: places visited, s: days in a row, sd: last day all three got done
let DAY = { d: 0, n: [0, 0, 0], c: [0, 0, 0], v: 0, s: 0, sd: 0 };
const dayFix = o => ({
  d: o.d | 0,
  n: [0, 1, 2].map(i => Math.max(0, +(o.n || [])[i] || 0)),
  c: [0, 1, 2].map(i => ((o.c || [])[i] ? 1 : 0)),
  v: o.v | 0,
  s: Math.max(0, o.s | 0),
  sd: o.sd | 0,
});
try {
  DAY = dayFix(JSON.parse(localStorage.gtaDay || '{}'));
} catch (e) {}
function daySave() {
  try {
    localStorage.gtaDay = JSON.stringify(DAY);
  } catch (e) {}
}
function dayRoll() {
  const d = DAY_NOW();
  if (DAY.d == d) return false;
  DAY = { ...DAY, d, n: [0, 0, 0], c: [0, 0, 0], v: 0 };
  daySave();
  return true;
}
const dayStreak = () => (DAY.sd >= DAY_NOW() - 1 ? DAY.s : 0);
const dayAllPay = s => DAY_ALL + 100 * (clamp(s, 1, 7) - 1);
function dailyDid(k, n) {
  dayRoll();
  dayJobs(DAY.d).forEach((j, i) => {
    if (DAY.c[i]) return;
    if (!(j.k == k || (k == 'lose' && ((j.k == 'lose2' && n >= 2) || (j.k == 'lose3' && n >= 3))))) return;
    const was = Math.floor(DAY.n[i]);
    DAY.n[i] = Math.min(j.n, +(DAY.n[i] + (k == 'lose' ? 1 : n)).toFixed(2));
    if (DAY.n[i] < j.n - 0.001) {
      daySave();
      if (Math.floor(DAY.n[i]) > was && (k != 'heat' || Math.floor(DAY.n[i]) % 30 == 0))
        repPop(`Daily job: ${j.t} (${Math.floor(DAY.n[i])} of ${j.n})`);
      return;
    }
    DAY.c[i] = 1;
    S.money += DAY_PAY;
    repPop(`Daily job done! ${j.t}. +${money(DAY_PAY)}`, 1);
    snd(990, 0.15);
    setTimeout(() => snd(1320, 0.25), 140);
    let r = DAY_REP;
    if (DAY.c.every(Boolean) && DAY.sd != DAY.d) {
      DAY.s = DAY.sd == DAY.d - 1 ? DAY.s + 1 : 1;
      DAY.sd = DAY.d;
      const b = dayAllPay(DAY.s);
      S.money += b;
      r += DAY_ALL_REP;
      repPop(
        `All 3 daily jobs done! +${money(b)}. ${DAY.s > 1 ? `${DAY.s} days in a row!` : 'Come back tomorrow for a streak.'}`,
        1,
      );
    }
    daySave();
    save();
    hud();
    repAdd(r);
  });
}
let dayT = 0,
  dayTold = 0;
function dailyTick() {
  const now = performance.now();
  if (now < dayT) return;
  dayT = now + 500;
  if (dayRoll()) dayTold = 0;
  if (!dayTold && now > 9000) {
    dayTold = 1;
    const left = 3 - DAY.c.reduce((a, b) => a + b, 0);
    if (left)
      repPop(
        `${left} daily job${left > 1 ? 's' : ''} to do today. Open the Menu to see ${left > 1 ? 'them' : 'it'}.`,
        1,
      );
  }
  if (S.mode == 'in' || S.mode == 'title') return;
  dayJobs(DAY.d).forEach((j, i) => {
    if (j.k != 'tour' || DAY.c[i]) return;
    j.at.forEach((p, q) => {
      if (DAY.v & (1 << q) || Math.hypot(S.x - p[1], S.z - p[2]) > 50) return;
      DAY.v |= 1 << q;
      dailyDid('tour', 1);
    });
  });
}
function dailyHTML() {
  dayRoll();
  const J = dayJobs(DAY.d),
    left = (DAY.d + 1) * 86400 + 36000 - Date.now() / 1000,
    h = Math.floor(left / 3600),
    s = dayStreak(),
    all = DAY.c.every(Boolean);
  return (
    `<p>${all ? 'All done for today.' : `${money(DAY_PAY)} each, plus ${money(dayAllPay(s + 1))} for finishing all three.`} ${s ? `<b>${s} day${s > 1 ? 's' : ''} in a row.</b> ` : ''}New jobs in ${h ? h + ' h ' : ''}${Math.floor((left % 3600) / 60)} min.</p>` +
    J.map((j, i) => {
      const n = Math.min(j.n, DAY.n[i]),
        nt = j.k == 'mi' ? n.toFixed(1) : Math.floor(n),
        t =
          j.k == 'tour'
            ? 'Visit ' +
              j.at
                .map((p, q) => (DAY.v & (1 << q) ? `<s style="opacity:.6">${p[0]}</s>` : p[0]))
                .join(', ')
                .replace(/, (?!.*, )/, ' and ')
            : j.t;
      return `<div class="row"><b>${DAY.c[i] ? '✓' : '○'} ${t}</b><span>${DAY.c[i] ? 'Done' : `${nt} of ${j.n}`}</span></div>`;
    }).join('')
  );
}
function dailyCloudIn(v) {
  if (v && typeof v == 'object') DAY = dayFix(v);
  dayRoll();
  daySave();
}
// driving and chase progress is rounded so it doesn't cause a save every few seconds
const dailyCloudOut = () => ({ ...DAY, n: DAY.n.map(v => Math.floor(v * 2) / 2) });
// ---- the button in the Menu
(() => {
  const at = $('invb');
  if (!at) return;
  const b = document.createElement('button');
  b.id = 'repb';
  b.type = 'button';
  b.textContent = '⭐ Daily jobs & street rep';
  b.style.cssText =
    'display:block;margin:0 0 12px;width:100%;min-height:48px;border-radius:9px;font-weight:800;font-size:16px;background:#ffc61a;color:#14201a';
  b.onclick = () => {
    dlg('say', 0);
    repUI();
  };
  at.insertAdjacentElement('beforebegin', b);
})();
