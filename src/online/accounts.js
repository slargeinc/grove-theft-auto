// Cloud saves and signing in

// ---- cloud saves in Supabase: money, cars and deliveries follow your save code to any device
let SB = null;
function getSB() {
  const C = window.GTA_CONFIG;
  if (!SB && C && C.url && C.key && window.supabase)
    SB = window.supabase.createClient(C.url, C.key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' },
      realtime: { params: { eventsPerSecond: 10 } },
    });
  return SB;
}
const CLOUD = { code: '', last: '', ok: false, t: null, user: null };
// several game tabs in one browser share the same saved data: when one tab signs out (or in as someone else), every other tab stops and reloads,
// so an old tab can't write the previous player's progress back into the new one
function haltReload() {
  if (window.__halt) return;
  window.__halt = 1;
  try {
    CLOUD.ok = false;
  } catch (e) {}
  location.reload();
}
addEventListener('storage', e => {
  if (e.key === 'gtaOwner' && e.oldValue !== e.newValue && !window.__myOut) haltReload();
});
// Player progress kept in this browser belongs to one player: it's packed away per account on sign-out and never carries over to a guest or another account. Settings (sound, radio, graphics) are shared.
const PKEYS = [
  'cg1',
  'gtaCar',
  'gtaCode',
  'gtaDK',
  'gtaDrugs',
  'gtaFit',
  'gtaGarage',
  'gtaGear',
  'gtaHeist',
  'gtaHome',
  'gtaInv',
  'gtaLock',
  'gtaRat',
  'gtaReal2',
  'gtaRealist',
  'gtaSpawnT',
  'gtaVault',
  'gtaWanted',
  'gtaName',
  'cg_jeremy',
  'cg_mon',
  'cg_monbox',
  'gtaBag',
  'gtaKP',
  'gtaKPd',
];
function progKeys() {
  const ks = [...PKEYS];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('gtaRob_')) ks.push(k);
    }
  } catch (e) {}
  return ks;
}
function progStash(uid) {
  if (!uid) return;
  try {
    const o = {};
    for (const k of progKeys()) {
      const v = localStorage.getItem(k);
      if (v != null) o[k] = v;
    }
    localStorage.setItem('gtaAcct_' + uid, JSON.stringify(o));
  } catch (e) {}
}
function progWipe() {
  try {
    for (const k of progKeys()) localStorage.removeItem(k);
    localStorage.removeItem('gtaOwner');
  } catch (e) {}
}
function progRestore(uid) {
  try {
    const o = JSON.parse(localStorage.getItem('gtaAcct_' + uid) || '{}');
    for (const k in o) if (PKEYS.includes(k) || k.startsWith('gtaRob_')) localStorage.setItem(k, o[k]);
    localStorage.setItem('gtaOwner', uid);
  } catch (e) {}
}
function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
    u = new Uint32Array(20);
  crypto.getRandomValues(u);
  let s = '';
  for (let i = 0; i < 20; i++) {
    s += A[u[i] % A.length];
    if (i % 5 == 4 && i < 19) s += '-';
  }
  return s;
}
CLOUD.code = (() => {
  try {
    let c = localStorage.gtaCode;
    if (!c) {
      c = newCode();
      localStorage.gtaCode = c;
    }
    return c;
  } catch (e) {
    return newCode();
  }
})();
function cloudSoon() {
  if (!CLOUD.ok) return;
  clearTimeout(CLOUD.t);
  CLOUD.t = setTimeout(cloudSave, 2000);
}
function refreshMine() {
  const o = garage[0];
  if (!o) return;
  const cur = cars.find(c => c.mine && c != S.car);
  if (cur && cur.k == o.k && (cur.hex || hexOf(cur)) == o.c) return;
  if (cur) {
    world.remove(cur.m);
    cars.splice(cars.indexOf(cur), 1);
    addCar(o.k, o.c, cur.x, cur.z, cur.h, 1);
  }
  try {
    localStorage.gtaCar = JSON.stringify(o);
  } catch (e) {}
}
async function cloudLoad(code) {
  const sb = getSB();
  if (!sb) return false;
  const me = !!CLOUD.user;
  const { data, error } = me
    ? await sb.rpc('gta_load_me', { p_code: CLOUD.code })
    : await sb.rpc('gta_load', { p_code: code });
  if (error || !data) return false;
  const fresh = !data.name && (!data.garage || !data.garage.length) && +data.money == 60 && !data.deliveries;
  if (fresh && (me || code == CLOUD.code)) {
    CLOUD.ok = true;
    CLOUD.last = '';
    await cloudSave();
    return 'fresh';
  }
  S.money = +data.money;
  S.done = data.deliveries || 0;
  garage.length = 0;
  for (const o of data.garage || [])
    if (o && KINDS[o.k] && /^#[0-9a-f]{6}$/i.test(o.c)) garage.push({ k: o.k, c: o.c });
  saveGarage();
  if (data.name) setName(data.name);
  if (data.gear && Object.keys(data.gear).length) {
    S.drugs = Math.max(0, data.drugs | 0);
    S.stash = Math.max(0, data.stash | 0);
    if (data.gear.dk) dkSet(data.gear.dk);
    else dkFix();
    if (data.gear.bgn != null) S.bgN = data.gear.bgn | 0;
    if (data.gear.bkn != null) S.bkN = data.gear.bkn | 0;
    if (data.gear.fa != null) S.faN = data.gear.fa | 0;
    if (data.gear.vault != null) {
      S.vault = Math.max(0, +data.gear.vault || 0);
      try {
        localStorage.gtaVault = String(S.vault);
      } catch (e) {}
    }
    try {
      localStorage.gtaDK = JSON.stringify(DK);
    } catch (e) {}
    S.owned = (data.gear.owned || []).filter(w => WEAPONS[w] && w != 'fists');
    S.weapon = wFix(data.gear.weapon);
    S.armor = clamp(+data.gear.armor || 0, 0, ADM_ARMOR);
    S.vests = clamp(+data.gear.vests || 0, 0, ARMOR.max) | 0;
    try {
      heistCloud(data.gear, true);
    } catch (e) {}
    try {
      realCloud(data.gear.story, true);
    } catch (e) {}
    try {
      if (+data.gear.lkc > (S.lkcTot || 0)) {
        S.lkcTot = +data.gear.lkc;
        lkSave();
      }
    } catch (e) {}
    try {
      lkCloudIn(data.gear.lkd);
    } catch (e) {}
    try {
      fitCloudIn(data.gear.fit);
    } catch (e) {}
    try {
      repCloudIn(data.gear);
    } catch (e) {}
    try {
      localStorage.gtaDrugs = JSON.stringify({ c: S.drugs, s: S.stash });
      localStorage.gtaGear = JSON.stringify({ owned: S.owned, weapon: S.weapon, armor: S.armor, vests: S.vests | 0 });
    } catch (e) {}
    gearUI();
  }
  try {
    localStorage.cg1 = JSON.stringify({ money: S.money, done: S.done });
  } catch (e) {}
  refreshMine();
  CLOUD.ok = true;
  CLOUD.last = '';
  hud();
  return true;
}
// the server only keeps cars it knows and that were paid for: if it turns one down, take it back out of the garage and refund it
function garageCheck(sent, kept) {
  const n = {};
  for (const e of sent) n[e.k] = (n[e.k] || 0) + 1;
  for (const e of kept) n[e.k] = (n[e.k] || 0) - 1;
  for (const k in n)
    for (let i = n[k]; i > 0; i--) {
      const at = garage.findIndex(e => e.k == k);
      if (at < 0) break;
      garage.splice(at, 1);
      saveGarage();
      S.money += carPrice(k) || 0;
      save();
      hud();
      toast(`Your ${KINDS[k].n} couldn’t be saved, so you got your money back.`, 6000);
    }
}
async function cloudSave() {
  const sb = getSB();
  if (!sb || !CLOUD.ok) return;
  const body = {
      p_code: CLOUD.code,
      p_name: MP.nick,
      p_money: +S.money.toFixed(2),
      p_garage: garage,
      p_deliveries: S.done || 0,
      p_drugs: S.drugs | 0,
      p_stash: S.stash | 0,
      p_gear: Object.assign(
        {
          owned: S.owned || [],
          weapon: S.weapon || 'fists',
          armor: Math.round(S.armor || 0),
          vests: S.vests | 0,
          dk: DK,
          vault: +(S.vault || 0).toFixed(2),
          lkc: +(S.lkcTot || 0).toFixed(2),
          bgn: S.bgN | 0,
          bga: Math.round(S.bgA || 0),
          bkn: S.bkN | 0,
          bka: Math.round(S.bkA || 0),
          fa: S.faN | 0,
          lkd: lkCloudOut(),
          rep: Math.round(S.rep || 0),
          day: dailyCloudOut(),
          fit: { own: FIT.own.slice(0, 60), wear: FIT.wear },
        },
        heistGear(),
        { story: { real: realMet() ? 1 : 0, rm: REAL.m | 0, rd: realRd(), lk: S.lockup | 0, kp: KP.st | 0 } },
      ),
    },
    j = JSON.stringify(body);
  if (j == CLOUD.last) return;
  CLOUD.last = j;
  const sent = garage.map(e => ({ k: e.k }));
  const { data, error } = CLOUD.user
    ? await sb.rpc('gta_save_me', {
        p_name: body.p_name,
        p_money: body.p_money,
        p_garage: body.p_garage,
        p_deliveries: body.p_deliveries,
        p_drugs: body.p_drugs,
        p_stash: body.p_stash,
        p_gear: body.p_gear,
      })
    : await sb.rpc('gta_save', body);
  if (error) {
    CLOUD.last = '';
    return;
  }
  if (data && +data.money < S.money - 0.01) {
    S.money = +data.money;
    hud();
  }
  if (data && Array.isArray(data.garage)) garageCheck(sent, data.garage);
  if (data && data.gear) {
    try {
      heistCloud(data.gear, false);
    } catch (e) {}
    try {
      realCloud(data.gear.story, false);
    } catch (e) {}
    if (data.gear.vault != null && +data.gear.vault < (S.vault || 0) - 0.01) {
      S.vault = +data.gear.vault;
      try {
        localStorage.gtaVault = String(S.vault);
      } catch (e) {}
      hud();
    }
    let ch = false;
    if ((data.drugs | 0) + (data.stash | 0) < (S.drugs | 0) + (S.stash | 0)) {
      S.drugs = data.drugs | 0;
      S.stash = data.stash | 0;
      dkFix();
      ch = true;
    }
    if (data.gear.vests != null && (+data.gear.vests | 0) < (S.vests | 0)) {
      S.vests = +data.gear.vests | 0;
      ch = true;
    }
    const own = data.gear.owned || [];
    if (S.owned && S.owned.some(w => !own.includes(w))) {
      S.owned = S.owned.filter(w => own.includes(w));
      if (!S.owned.includes(S.weapon)) S.weapon = wFix(S.weapon);
      ch = true;
    }
    if (ch) {
      try {
        localStorage.gtaDrugs = JSON.stringify({ c: S.drugs, s: S.stash });
        localStorage.gtaGear = JSON.stringify({
          owned: S.owned,
          weapon: S.weapon,
          armor: Math.round(S.armor),
          vests: S.vests | 0,
        });
      } catch (e) {}
      CLOUD.last = '';
      hud();
    }
  }
}
function authUI() {
  const u = CLOUD.user;
  $('acct-in').style.display = u ? '' : 'none';
  $('acct-out').style.display = u ? 'none' : '';
  if (u) $('acctwho').textContent = u.email || 'your account';
  $('signbtn').textContent = u ? 'Signed in' : 'Sign in to save';
}
function signinOpen() {
  if (CLOUD.user) {
    toast('You’re signed in as ' + (CLOUD.user.email || 'your account') + '.', 2500);
    return;
  }
  $('sie').value = '';
  $('sim').textContent = '';
  $('sic').style.display = 'none';
  dlg('signin', 1);
  setTimeout(() => {
    try {
      $('sie').focus();
    } catch (e) {}
  }, 50);
}
async function cloudStart() {
  try {
    const sb = getSB();
    if (!sb) return;
    $('cloud').style.display = '';
    $('signbtn').style.display = '';
    $('codev').textContent = CLOUD.code;
    try {
      const { data } = await sb.auth.getSession();
      CLOUD.user = data && data.session ? data.session.user : null;
    } catch (e) {}
    authUI();
    try {
      const own = localStorage.getItem('gtaOwner');
      if (CLOUD.user && !own) localStorage.setItem('gtaOwner', CLOUD.user.id);
      else if (!CLOUD.user && own) {
        progStash(own);
        progWipe();
        location.reload();
        return;
      }
    } catch (e) {}
    if (location.hash.includes('access_token')) {
      try {
        history.replaceState(null, '', location.pathname);
      } catch (e) {}
    }
    sb.auth.onAuthStateChange((ev, ses) => {
      if (ev == 'SIGNED_OUT' && !window.__myOut && CLOUD.user) {
        haltReload();
        return;
      }
      const u = ses ? ses.user : null,
        was = CLOUD.user && CLOUD.user.id;
      CLOUD.user = u;
      authUI();
      if (ev == 'SIGNED_IN' && u && u.id != was) {
        CLOUD.ok = false;
        let own = null;
        try {
          own = localStorage.getItem('gtaOwner');
        } catch (e) {}
        if (own && own != u.id) {
          progStash(own);
          progWipe();
          progRestore(u.id);
          location.reload();
          return;
        }
        if (own == u.id) {
          cloudLoad(CLOUD.code).then(ok => {
            if (ok) toast('Signed in.', 2500);
          });
          return;
        }
        // playing as a guest: a brand-new account takes the guest's progress, an existing account replaces it
        cloudLoad(CLOUD.code).then(ok => {
          if (ok == 'fresh') {
            try {
              localStorage.setItem('gtaOwner', u.id);
            } catch (e) {}
            toast('Signed in. Your progress now saves to your account.', 3500);
          } else {
            CLOUD.ok = false;
            progWipe();
            progRestore(u.id);
            location.reload();
          }
        });
      }
    });
    $('signbtn').onclick = signinOpen;
    $('acctsign').onclick = () => {
      dlg('say', 0);
      signinOpen();
    };
    $('six').onclick = () => dlg('signin', 0);
    $('sie').addEventListener('keydown', e => e.stopPropagation());
    $('sif').onsubmit = async e => {
      e.preventDefault();
      const email = $('sie').value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        $('sim').textContent = 'That email doesn’t look right.';
        return;
      }
      $('sim').textContent = 'Sending…';
      const { error } = await sb.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: location.origin + location.pathname },
      });
      $('sim').textContent = error
        ? /rate limit/i.test(error.message)
          ? 'Too many sign-in emails were sent recently. Try again in a little while.'
          : 'Couldn’t send it: ' + error.message
        : 'Check your email. Tap the link on this device, or type the 6-digit code below.';
      if (!error) {
        $('sic').style.display = 'flex';
        $('sit').value = '';
        $('sit').focus();
      }
    };
    $('sit').addEventListener('keydown', e => e.stopPropagation());
    $('sic').onsubmit = async e => {
      e.preventDefault();
      const email = $('sie').value.trim(),
        token = $('sit').value.replace(/\D/g, '');
      if (token.length < 6) {
        $('sim').textContent = 'Enter the 6-digit code from the email.';
        return;
      }
      $('sim').textContent = 'Checking…';
      const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
      if (error) {
        $('sim').textContent = 'That code didn’t work. Check it, or send a new email.';
        return;
      }
      $('sim').textContent = 'Signed in!';
      setTimeout(() => dlg('signin', 0), 700);
    };
    $('acctout').onclick = async () => {
      await cloudSave();
      const uid = CLOUD.user && CLOUD.user.id;
      try {
        lkSave && lkSave();
      } catch (e) {}
      try {
        save();
      } catch (e) {}
      progStash(uid);
      CLOUD.ok = false;
      window.__myOut = 1;
      window.__halt = 1;
      await sb.auth.signOut();
      progWipe();
      location.reload();
    };
    $('codecopy').onclick = () => {
      try {
        navigator.clipboard.writeText(CLOUD.code).then(
          () => toast('Save code copied.', 2000),
          () => toast('Copy it by hand: ' + CLOUD.code, 5000),
        );
      } catch (e) {
        toast('Copy it by hand: ' + CLOUD.code, 5000);
      }
    };
    $('codef').onsubmit = async e => {
      e.preventDefault();
      const v = $('codei').value.trim().toUpperCase();
      if (v.length < 16) {
        toast('That code looks too short.', 2500);
        return;
      }
      const old = CLOUD.code;
      CLOUD.code = v;
      CLOUD.ok = false;
      if (await cloudLoad(v)) {
        try {
          localStorage.gtaCode = v;
        } catch (e) {}
        $('codev').textContent = v;
        $('codei').value = '';
        toast('Save loaded. Welcome back, ' + MP.nick + '!', 3000);
        dlg('say', 0);
      } else {
        CLOUD.code = old;
        CLOUD.ok = true;
        toast('Couldn’t load that code. Check it and try again.', 3000);
      }
    };
    $('codei').addEventListener('keydown', e => e.stopPropagation());
    const ok = await cloudLoad(CLOUD.code);
    if (!ok) {
      setTimeout(cloudStart, 20000);
      return;
    }
    setInterval(cloudSave, 15000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState == 'hidden') cloudSave();
    });
  } catch (e) {
    console.warn('cloud save off', e);
  }
}
