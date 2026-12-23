// Owner-only testing tools

// ---- admin tools for testing: only for the signed-in owner account. Rewinding story progress goes through the server, which checks the account itself.
// whether this account is the owner is asked of the server (gta_is_admin), so no email lives in the game's code
const ADM = { tp: 0, uid: null, asked: null };
function admAsk() {
  try {
    const u = CLOUD.user;
    if (!u) {
      ADM.uid = null;
      ADM.asked = null;
      return;
    }
    if (ADM.asked === u.id) return;
    ADM.asked = u.id;
    const sb = getSB();
    if (!sb) return;
    sb.rpc('gta_is_admin').then(
      r => {
        if (CLOUD.user && CLOUD.user.id === u.id) ADM.uid = r && r.data === true ? u.id : null;
      },
      () => {
        ADM.asked = null;
      },
    );
  } catch (e) {}
}
const isAdmin = () => {
  try {
    admAsk();
    return !!(CLOUD.user && ADM.uid === CLOUD.user.id);
  } catch (e) {
    return false;
  }
};
function admTeleport(x, z, label) {
  try {
    if (S.mode == 'in') {
      try {
        leave();
      } catch (e) {
        S.mode = 'walk';
        S.place = null;
        room.visible = false;
        room.clear();
        world.visible = sky.visible = sun.visible = hemi.visible = true;
      }
    }
    if (S.mode == 'train' || S.mode == 'ride') {
      S.mode = 'walk';
      S.ride = null;
    }
    let X = x,
      Z = z;
    for (let i = 0; i < 12; i++) {
      const q = hit(X, Z, 0.6, ground(X, Z));
      if (!q[2]) break;
      [X, Z] = q;
    }
    if (S.mode == 'drive' && S.car) {
      const o = S.car;
      o.x = X;
      o.z = Z;
      o.v = 0;
      o.sl = 0;
      o.w = 0;
      o.y = ground(X, Z);
      place(o);
    }
    S.x = X;
    S.z = Z;
    S.y = ground(X, Z);
    dlg('menu', false);
    toast(`Teleported${label ? ' to ' + label : ''}.`, 1800);
    snd(880, 0.08);
  } catch (e) {
    console.warn('teleport', e);
    toast('Couldn’t teleport there.', 1800);
  }
}
function admPlaces() {
  const o = [];
  const add = (n, x, z) => {
    if (x != null && isFinite(x)) o.push([n, x, z]);
  };
  add('The Realist (Memorial St)', REAL.x + 2, REAL.z + 2);
  {
    const h = realH();
    if (h) add('Hollow Boys house (Carey Dr)', h.px + 10, h.pz);
  }
  add('River lot / boss deal', RV0.x - 8, RV0.z + 4);
  add('Police station (back door)', PD_BD.x, PD_BD.z - 1.5);
  add('McGuire’s corner', CSPOT.x - 3, CSPOT.z - 3);
  for (const s of LKS) if (s.dx != null) add('Lockup: ' + s.n, s.dx, s.dz);
  {
    const v = ents.find(e => e.id == 'vhall');
    if (v) add('Village Hall', v.ox, v.oz);
  }
  {
    const v = ents.find(e => e.id == 'desco');
    if (v) add('DESCO bank (Ironton)', v.ox, v.oz);
  }
  {
    const d = homeDoor && homeDoor();
    if (d) add('Your house', d.ox, d.oz);
  }
  add('Dan Harmon (Family Dollar)', DAN.sx + 2, DAN.sz + 2);
  add("Wade's", WADE.x + Math.sin(WADE.r) * -26, WADE.z + Math.cos(WADE.r) * -26);
  for (const s of spots.slice().sort((a, b) => a.n.localeCompare(b.n))) add(s.n, s.x, s.z);
  return o;
}
async function admStory(real, rm, label, kp = 2) {
  KP.st = kp;
  KP.told = 0;
  KP.armed = 0;
  KP.d = 0;
  KP.next = 0;
  KP.n = kp >= 2 ? 1 : 0;
  try {
    kpClear();
  } catch (e) {}
  try {
    localStorage.removeItem('gtaKPd');
  } catch (e) {}
  try {
    localStorage.gtaKP = String(kp);
  } catch (e) {}
  REAL.m = rm;
  S.rdrugs = 0;
  S.rchain = 0;
  REAL.rt = 0;
  REAL.told = [2, 4, 6, 8].includes(rm) ? 1 : 0;
  S.evid = 0;
  S.evc = 0;
  S.cornWon = 0;
  try {
    cornClear();
    CORN.st = rm == 9 ? 'go' : '';
  } catch (e) {}
  try {
    rvClear();
  } catch (e) {}
  try {
    RAT.out = '';
    ratClear();
  } catch (e) {}
  if (real) {
    S.realist = 1;
    try {
      localStorage.gtaRealist = '1';
    } catch (e) {}
    if (!FIT.own.includes('shiesty')) {
      FIT.own.push('shiesty');
      fitSave();
    }
  } else {
    S.realist = 0;
    try {
      localStorage.removeItem('gtaRealist');
    } catch (e) {}
    FIT.own = FIT.own.filter(i => i != 'shiesty');
    if (FIT.wear.face == 'shiesty') delete FIT.wear.face;
    fitSave();
  }
  {
    const h = realH();
    if (h && rm <= 1) {
      for (const f of h.members) if (FOES.includes(f)) foeRemove(f);
      h.members = [];
      h.up = false;
      h.clearedAt = 0;
    }
  }
  for (let i = LOOT.length - 1; i >= 0; i--)
    if (LOOT[i].rd) {
      world.remove(LOOT[i].m);
      LOOT.splice(i, 1);
    }
  realSave();
  hud();
  let msg = `Story set: ${label}.`;
  try {
    const sb = getSB();
    if (sb && CLOUD.user) {
      const { error } = await sb.rpc('gta_admin_story2', { p_real: real, p_rm: rm, p_kp: kp });
      if (error) msg += ' (server said no: ' + error.message + ')';
      else {
        CLOUD.last = '';
        msg += ' Saved to your account.';
      }
    }
  } catch (e) {
    msg += ' (couldn’t reach the server)';
  }
  toast(msg, 3200);
}
function admUI() {
  if (!isAdmin()) {
    toast('Admin tools need you signed in as the owner.', 2200);
    return;
  }
  const pl = admPlaces(),
    B = (id, t, c) =>
      `<button id="${id}" style="margin:3px;padding:8px 10px;border-radius:8px;font-weight:800;${c || 'background:#ece6d4'}">${t}</button>`;
  const stages = [
    [0, 0, 'Kingpin: never met (brand-new player)', 0],
    [0, 0, 'Kingpin: met, needs a weapon', 1],
    [0, 0, 'Kingpin: sent to The Realist', 2],
    [1, 0, 'Met, mask given, job 1 not taken'],
    [1, 1, 'Job 1 active (Carey Drive)'],
    [1, 2, 'Job 1 done, job 2 ready now'],
    [1, 3, 'Job 2 active (river deal)'],
    [1, 4, 'Job 2 done, job 3 ready now'],
    [1, 5, 'Job 3 active (The Rat)'],
    [1, 6, 'Job 3 done, job 4 ready now'],
    [1, 7, 'Job 4 active (Evidence locker)'],
    [1, 8, 'Job 4 done, job 5 ready now'],
    [1, 9, 'Job 5 active (Hold the corner)'],
    [1, 10, 'Job 5 done'],
  ];
  $('menub').innerHTML =
    `<h2>Admin tools</h2><p style="opacity:.75;margin-top:-6px">Only you see this. Story changes save to your account.</p>
 <h3 style="margin:10px 0 4px">Story: Kingpin, then The Realist</h3><div>${stages.map(([r, m, t, k], i) => B('as' + i, t, REAL.m == m && !!realMet() == !!r && KP.st == (k == null ? 2 : k) ? 'background:#00693e;color:#fff' : '')).join('')}</div>
 <h3 style="margin:10px 0 4px">Teleport</h3><select id="atp" style="width:100%;font:inherit;font-size:16px;padding:10px;border-radius:9px;border:2px solid #c9c2aa">${pl.map((p, i) => `<option value="${i}">${p[0]}</option>`).join('')}</select>
 <div>${B('ago', 'Go there', 'background:#2a5aa5;color:#fff')}${B('amap', 'Tap the map to teleport')}</div>
 <h3 style="margin:10px 0 4px">Player</h3><div>${B('aclr', 'Clear stars')}${B('aw1', '1 star')}${B('aw3', '3 stars')}${B('aheal', 'Full health + energy')}${B('aarm', 'ADMIN ARMOR (20× health)', 'background:#2a5aa5;color:#fff')}${B('adoob', '+1 doobie')}</div>
 <h3 style="margin:10px 0 4px">Cooldowns</h3><div>${B('acdr', 'Skip McGuire’s wait')}${B('acdk', 'Skip Kingpin’s wait')}${B('acdb', 'Restock DESCO bank')}${B('adjs', 'Finish DESCO setups')}</div>
 <h3 style="margin:10px 0 4px">World</h3><div>${B('at7', '7 AM')}${B('at13', '1 PM')}${B('at22', '10 PM')}${['clear', 'rain', 'storm', 'snow'].map(w => B('awx_' + w, w[0].toUpperCase() + w.slice(1))).join('')}${B('awx_auto', 'Weather: auto')}</div>
 <h3 style="margin:10px 0 4px">Barge (testing)</h3><div>${B('abg1', 'Start a barge run near me')}${B('abg2', 'Put me on the barge')}${B('abg3', 'End the barge run')}${B('abg4', 'Boat next to me')}</div>
 <h3 style="margin:10px 0 4px">Barge job</h3><div>${B('abh1', 'Start it (free)')}${B('abh2', 'Finish all setups')}${B('abh3', 'Clear it')}${B('abh4', 'Open the final now (solo OK)')}${B('abh5', 'End the final')}</div>
 <div class="act"><button id="ax" class="p">Done</button></div>`;
  stages.forEach(
    ([r, m, t, k], i) =>
      ($('as' + i).onclick = async () => {
        await admStory(r, m, t, k == null ? 2 : k);
        admUI();
      }),
  );
  $('ago').onclick = () => {
    const p = pl[+$('atp').value];
    if (p) admTeleport(p[1], p[2], p[0]);
  };
  $('amap').onclick = () => {
    ADM.tp = 1;
    dlg('menu', false);
    mapOpen();
    toast('Tap anywhere on the map to teleport there.', 2600);
  };
  {
    const b = $('adjs');
    if (b)
      b.onclick = () => {
        Object.assign(DJ, { job: 1, cs: [1, 1, 1], st: [1, 1, 1, 1], car: 1, steth: 1, pos: 1 });
        djSave();
        if (DJC.o && S.car !== DJC.o) {
          DJC.o.djStash = 0;
        }
        toast('DESCO job: every setup is done. The armored sedan is behind the bank.', 2600);
      };
  }
  {
    const b = $('acdb');
    if (b)
      b.onclick = () => {
        try {
          localStorage.removeItem('gtaBank');
        } catch (e) {}
        if (!BK.rob && !(BK.out && BK.loot > 0)) dsVaultReset();
        toast('DESCO is restocked. The vault and drawers are full again.', 2200);
      };
  }
  {
    const b = $('aarm');
    if (b)
      b.onclick = () => {
        S.armor = ADM_ARMOR;
        S.hp = 100;
        gearSave();
        save();
        hud();
        snd(520, 0.12);
        toast(`Admin armor on: ${ADM_ARMOR} points, 20 times your health.`, 2400);
      };
  }
  $('aclr').onclick = () => {
    clearCops();
    setWanted(0);
    S.hw = 0;
    hud();
    toast('Stars cleared.', 1400);
  };
  $('aw1').onclick = () => {
    setWanted(1, 'Admin: 1 star.');
  };
  $('aw3').onclick = () => {
    setWanted(3, 'Admin: 3 stars.');
  };
  $('aheal').onclick = () => {
    S.hp = 100;
    S.energy = 100;
    hud();
    toast('Healed.', 1200);
  };
  $('acdr').onclick = () => {
    REAL.rt = 0;
    REAL.told = 0;
    realSave();
    toast('McGuire’s next job is ready now.', 1600);
  };
  $('acdk').onclick = () => {
    KP.next = 0;
    kpSave();
    toast('Kingpin has work for you now.', 1600);
  };
  $('adoob').onclick = () => {
    S.doob = (S.doob | 0) + 1;
    realSave();
    toast('+1 doobie.', 1200);
  };
  for (const t of [7, 13, 22])
    $('at' + t).onclick = () => {
      S.t = t;
      hud();
      toast('Time set.', 1200);
    };
  for (const w of ['clear', 'rain', 'storm', 'snow', 'auto'])
    $('awx_' + w).onclick = () => {
      window.__wx = w == 'auto' ? undefined : w;
      toast(w == 'auto' ? 'Weather back to normal.' : 'Weather: ' + w + '.', 1400);
    };
  $('abg1').onclick = () => {
    bargeStart(bargeNearS(S.x, S.z) - 160);
    toast(BG.on ? 'The barge is coming downriver. It’s on your minimap.' : 'Couldn’t start the barge.', 2600);
  };
  $('abg2').onclick = () => {
    if (!BG.on) bargeStart(bargeNearS(S.x, S.z) - 160);
    if (S.car) exitCar();
    const [x, z] = bgWorld(4.75, 8);
    S.mode = 'walk';
    S.place = null;
    S.x = x;
    S.z = z;
    S.y = BGD;
    dlg('menu', false);
    toast('You’re on the barge.', 1600);
  };
  $('abg3').onclick = () => {
    bargeEnd(true);
    toast('Barge run ended.', 1400);
  };
  $('abg4').onclick = () => {
    dlg('menu', false);
    admBoatHere();
  };
  $('abh4').onclick = () => {
    Object.assign(BH, {
      job: 1,
      boat: 1,
      sc: [1, 1, 1],
      cut: 1,
      hired: 1,
      jam: 1,
      mask: 1,
      bomb: 1,
      armor: 1,
      truck: 1,
      solo: 1,
    });
    bhSave();
    if (!night()) S.t = 22.2;
    heistUI();
  };
  $('abh5').onclick = () => {
    bfClean();
    toast('Final ended.', 1400);
  };
  $('abh1').onclick = () => {
    Object.assign(BH, {
      job: 1,
      boat: 0,
      sc: [0, 0, 0],
      cut: 0,
      hired: 0,
      jam: 0,
      mask: 0,
      bomb: 0,
      armor: 0,
      truck: 0,
      last: 0,
    });
    bhSave();
    toast('Barge job started.', 1400);
  };
  $('abh2').onclick = () => {
    Object.assign(BH, {
      job: 1,
      boat: 1,
      sc: [1, 1, 1],
      cut: 1,
      hired: 1,
      jam: 1,
      mask: 1,
      bomb: 1,
      armor: 1,
      truck: 1,
    });
    bhSave();
    toast('All barge setups done.', 1400);
  };
  $('abh3').onclick = () => {
    Object.assign(BH, {
      job: 0,
      boat: 0,
      sc: [0, 0, 0],
      cut: 0,
      hired: 0,
      jam: 0,
      mask: 0,
      bomb: 0,
      armor: 0,
      truck: 0,
      last: 0,
    });
    bhSave();
    toast('Barge job cleared.', 1400);
  };
  $('ax').onclick = () => dlg('menu', false);
  dlg('menu', true);
}
(() => {
  const c = $('mapc');
  if (c)
    c.addEventListener(
      'click',
      e => {
        if (!ADM.tp || !isAdmin()) return;
        e.stopImmediatePropagation();
        ADM.tp = 0;
        const r = c.getBoundingClientRect(),
          x = ((e.clientX - r.left) / r.width) * VW.w + VW.x,
          z = ((e.clientY - r.top) / r.height) * VW.h + VW.z;
        dlg('map', false);
        admTeleport(x, z, '');
      },
      true,
    );
  const m = $('mutes');
  if (!m) return;
  const b = document.createElement('button');
  b.id = 'admb';
  b.type = 'button';
  b.textContent = 'Admin tools';
  b.style.cssText =
    'display:none;margin:10px 0 0;width:100%;min-height:44px;border-radius:9px;font-weight:800;background:#14201a;color:#ffc61a';
  b.onclick = () => {
    dlg('say', 0);
    admUI();
  };
  m.insertAdjacentElement('beforebegin', b);
})();
