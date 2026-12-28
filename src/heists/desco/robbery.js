// DESCO: the hold-up, guards, cameras, vault and crew-wide failure

// ---- talking to a teller, and holding the place up
function dsTellerUI() {
  const cd = dsCool(),
    s = djS(),
    ready = djReady(s);
  $('menub').innerHTML =
    `<h2>DESCO Federal Credit Union</h2><p>“Hi there! What can I do for you today?”</p>${ready ? (cd > 0 ? `<p style="font-size:14px;opacity:.8">The vault is still being restocked after the last robbery. Come back in ${Math.floor(cd / 60000)}:${String(Math.floor(cd / 1000) % 60).padStart(2, '0')}.</p>` : `<p style="font-size:14px;opacity:.8">Jeremy’s setups are done. Holding up the bank trips the silent alarm: the sheriff gets here in <b>${BK.hack ? 60 : 15} seconds</b>${BK.hack ? ' (your crew spoofed the alarm line)' : '. Hack the alarm box on the back wall first and you get a full minute'}. Four guards, two of them armed.</p>`) : s && s.job ? '<p style="font-size:14px;opacity:.8">(Jeremy’s DESCO job isn’t ready yet: finish the setups on your planning board.)</p>' : ''}<div class="act">${ready && cd <= 0 ? '<button id="dsrob" class="p">Hold up the bank</button>' : ''}<button id="dsno">Just looking</button></div>`;
  if ($('dsrob'))
    $('dsrob').onclick = () => {
      dlg('menu', false);
      dsAutoMask();
      dsEvSend('bkr', BK.hack ? 1 : 0);
    };
  $('dsno').onclick = () => {
    dlg('menu', false);
    toast('“Have a great day!”', 1800);
  };
  dlg('menu', true);
}
// events go to the crew leader (or straight in when you're solo or the leader)
function dsEvSend(k, a) {
  if (dsLead()) dsEvApply(k, a == null ? '' : String(a), MP.sid);
  else {
    crewEv(k, a == null ? '' : String(a));
    dsEvLocal(k, a == null ? '' : String(a));
  }
}
// what a crew member does right away, before the leader confirms it
function dsEvLocal(k, a) {
  const [i, c] = a.split('|').map(Number);
  if (k == 'bkd' && !BK.dr[i]) {
    BK.dr[i] = 1;
    BK.loot += c || 0;
  } else if (k == 'bkc' && !BK.cart[i]) {
    BK.cart[i] = 1;
    BK.loot += c || 0;
    if (BK.carts && BK.carts[i]) BK.carts[i].visible = false;
  } else if (k == 'bkv') dsVaultOpen();
  else if (k == 'bkm' && !BK.cam) {
    BK.cam = 1;
    BK.end -= 30000;
  }
  if ((k == 'bkd' || k == 'bkc') && !(dsCool() > 0)) dsCoolStart();
}
function dsCoolStart() {
  try {
    localStorage.gtaBank = String(Date.now());
  } catch (e) {}
}
function dsEvApply(k, a, sid, nm) {
  const [i, c] = a.split('|').map(Number);
  if (k == 'bkr') {
    if (BK.rob) return;
    BK.rob = 1;
    BK.st = Date.now();
    BK.end = BK.st + (BK.hack ? 60 : 15) * 1000;
    BK.spk = 0;
    BK.code = [];
    while (BK.code.length < 3) {
      const n = 5 + ((Math.random() * 90) | 0);
      if (BK.code.every(q => Math.abs(q - n) > 8)) BK.code.push(n);
    }
    dsVaultReset();
    BK.loot = 0;
    BK.cam = 0;
    BK.cc = 0;
    BK.mk = 0;
    BK.out = 0;
    BK.paid = 0;
    BK.first = 0;
    BK.split = 0;
    BK.lost = 0;
    BK.slv = 0;
    BK.dial = 0;
    BK.drop = 0;
    BK.pmiss = 0;
    BK.dropTold = 0;
    BK.won = 0;
    BKP.wreckTold = 0;
    if (S.place == 'desco') dsRobLocal();
    if (nm && S.place != 'desco') toast(`${nm} is holding up DESCO! Get there and cover the crew.`, 4000);
    return;
  }
  if (!BK.rob && k != 'bkx' && k != 'bkg' && k != 'bkq') return;
  const first = !BK.first && (k == 'bkd' || k == 'bkc');
  if (k == 'bkd' && !BK.dr[i]) {
    BK.dr[i] = 1;
    BK.loot += c || 0;
  } else if (k == 'bkc' && !BK.cart[i]) {
    BK.cart[i] = 1;
    BK.loot += c || 0;
    if (BK.carts && BK.carts[i] && S.place == 'desco') BK.carts[i].visible = false;
  } else if (k == 'bkv' && !BK.open) {
    if (S.place == 'desco') dsVaultOpen();
    else BK.open = 1;
  } else if (k == 'bkm' && !BK.cam) {
    BK.cam = 1;
    BK.end -= 30000;
  } else if (k == 'bkg') {
    BK.drop = 1;
    try {
      dsBar();
    } catch (e) {}
  } else if (k == 'bkq') {
    BK.pmiss = 1;
    try {
      dsBar();
    } catch (e) {}
  } else if (k == 'bkx') {
    BK.gr = Date.now() + 10000;
    BK.cc = crewOn() ? 1 : 0;
    if (!BK.out) {
      BK.out = 1;
      if (S.place != 'desco') {
        S.hw = 1;
        S.hwMark = 1;
        setWanted(4, nm ? `${nm} is out of DESCO with the bag.` : '');
      }
    }
  }
  if (first) {
    BK.first = 1;
    dsCoolStart();
  }
}
// a member's game mirrors the leader's robbery
function dsRecv() {
  if (!crewMember()) return;
  const L = leadPeer(),
    b = L && L.presence && L.presence.bks;
  if (!b) return;
  if (b.r && !BK.rob) {
    BK.mk = 0;
    BK.spk = 0;
    BK.st = Date.now();
    BK.rob = 1;
    BK.paid = 0;
    BK.out = 0;
    BK.split = 0;
    BK.lost = 0;
    BK.slv = 0;
    BK.dial = 0;
    BK.drop = 0;
    BK.pmiss = 0;
    BK.dropTold = 0;
    BK.won = 0;
    BKP.wreckTold = 0;
    BK.loot = 0;
    BK.cam = 0;
    BK.cc = 0;
    dsVaultReset();
    if (S.place == 'desco') dsRobLocal();
  }
  if (!b.r && BK.rob && S.place != 'desco') BK.rob = 0;
  BK.end = +b.e || BK.end;
  const d = String(b.d || ''),
    c = String(b.c || '');
  for (let i = 0; i < 3; i++) if (d[i] == '1') BK.dr[i] = 1;
  for (let i = 0; i < 4; i++)
    if (c[i] == '1' && !BK.cart[i]) {
      BK.cart[i] = 1;
      if (BK.carts && BK.carts[i]) BK.carts[i].visible = false;
    }
  if (b.v && !BK.open) {
    if (S.place == 'desco') dsVaultOpen();
    else BK.open = 1;
  }
  if (b.m) BK.cam = 1;
  if (b.g && !BK.drop) {
    BK.drop = 1;
    bkDropped();
  }
  if (b.q && !BK.pmiss) {
    BK.pmiss = 1;
    try {
      dsBar();
    } catch (e) {}
  }
  if (b.k) BK.code = String(b.k).split(',').map(Number);
  if (b.x) BK.cc = 1;
  if (!BK.paid && !BK.lost && (b.r || b.l > 0)) BK.loot = Math.max(+b.l || 0, BK.rob ? BK.loot : 0);
  if (BK.loot > 0 && !(dsCool() > 0)) dsCoolStart();
}
function dsSend(o) {
  if (!crewOn()) return;
  try {
    impSend(o);
  } catch (e) {}
  try {
    msSend(o);
  } catch (e) {}
  if (crewLeader() && (BK.rob || BK.out))
    o.bks = {
      r: BK.rob ? 1 : 0,
      e: BK.end,
      d: BK.dr.join(''),
      c: BK.cart.join(''),
      v: BK.open ? 1 : 0,
      l: Math.round(BK.loot),
      m: BK.cam ? 1 : 0,
      g: BK.drop ? 1 : 0,
      q: BK.pmiss ? 1 : 0,
      k: BK.code ? BK.code.join(',') : '',
      x: BK.cc ? 1 : 0,
    };
  if (crewLeader() && BK.cc && S.wanted > 0) o.bkcc = 1;
  if (BKP.on && BKP.m && !BKP.cut && !BKP.ghost && S.mode == 'drive' && S.car && S.car.k == 'aegis' && isFinite(BKP.ds))
    o.bpl = [+BKP.ds.toFixed(1), +BKP.dy.toFixed(1)];
  if (BK.out && S.wanted > 0) o.bkp = 1;
  if (dsHost() && crewPeers().length && BK.gl.length)
    o.bkg = BK.gl.map(g => {
      const ko = !g || !FOES.includes(g) || g.st == 'ko';
      return g
        ? [
            +g.x.toFixed(2),
            +g.z.toFixed(2),
            +g.h.toFixed(2),
            ko ? 5 : g.stunT > 0 ? 6 : g.pw > 0 ? 2 : g.aim > 0 ? 3 : g.mv ? 1 : 0,
            Math.max(0, Math.round(g.hp)),
            g.bkk,
            g.strike | 0,
            g.strT || '',
            g.shot | 0,
            g.shotT || '',
            g.shotHit | 0,
          ]
        : [0, 0, 0, 5, 0, 0, 0, '', 0, '', 0];
    });
}
// the robbery is on: the gate swings open, the tellers lean back, everybody in the bank is now wanted
function dsRobLocal(late) {
  if (BK.robLocal) return;
  BK.robLocal = 1;
  try {
    dsAutoMask();
  } catch (e) {}
  const i = RM.obs.indexOf(BK.gob);
  if (i >= 0) RM.obs.splice(i, 1);
  if (BK.gate) BK.gate.rotation.y = -1.4;
  for (const t of BK.tellers || []) t.rotation.x = -0.12;
  S.hw = 1;
  S.hwMark = 1;
  for (const g of BK.gl) if (g && FOES.includes(g) && g.st != 'ko') g.m.bang.visible = true;
  snd(700, 0.3, 'sawtooth', 0.07);
  toast(
    late
      ? 'The robbery is on. Your crew is inside: help them!'
      : '“Nobody move! Fill the bag!” The tellers hit the silent alarm. Two of the guards are armed!',
    4200,
  );
  dsBar();
}
// ---- what you can do inside
function dsLook(p, r, dot) {
  const dx = p[0] - cam.position.x,
    dy = p[1] - cam.position.y,
    dz = p[2] - cam.position.z,
    dd = Math.hypot(dx, dy, dz);
  if (dd > r) return false;
  const v = new T.Vector3();
  cam.getWorldDirection(v);
  return (v.x * dx + v.y * dy + v.z * dz) / dd > dot;
}
function dsAction() {
  const x = S.ix,
    z = S.iz;
  if (!BK.g) return null;
  if (!BK.rob) {
    const s = djS();
    if (s && s.job && s.st && !BK.stud)
      for (let i = 0; i < 4; i++)
        if (!s.st[i] && dsLook(BK_ST[i], 11, 0.96))
          return [
            `Study ${BK_STN[i]}`,
            () => {
              if (dsMasked()) {
                toast('Not with a mask on. The guards would throw you out on the spot.', 2800);
                return;
              }
              if (!dsOpen()) {
                toast('Come back during lobby hours.', 2200);
                return;
              }
              BK.stud = { i, p: 0 };
            },
          ];
    if (z > 1.4 && z < 2.8 && Math.abs(x + 2.4) < 3.6) return ['Talk to the teller', dsTellerUI];
    return null;
  }
  for (const [i, tx] of BK_T.entries())
    if (!BK.dr[i] && z > 1.4 && z < 2.8 && Math.abs(x - tx) < 1)
      return [
        'Make the teller fill your bag',
        () => {
          BK.cur = { k: 't', i, p: 0 };
        },
      ];
  if (!BK.open && Math.hypot(x - 3, z + 2.8) < 1.4) return ['Crack the vault', dsDialUI];
  if (BK.open)
    for (const [i, [cx, cz]] of BK_C.entries())
      if (!BK.cart[i] && Math.hypot(x - cx, z - cz) < 1.25)
        return [
          'Load the cash from this cart',
          () => {
            BK.cur = { k: 'c', i, p: 0 };
          },
        ];
  return null;
}
// line of sight in the bank: walls, the counter and the closed vault door block it (small props don't)
function dsLOS(ax, az, bx, bz) {
  const dx = bx - ax,
    dz = bz - az;
  for (const [ox, oz, hw, hd] of RM.obs) {
    if (hw < 0.36 && hd < 0.36) continue;
    let t0 = 0,
      t1 = 1,
      miss = false;
    for (const [p, dd, lo, hi] of [
      [ax, dx, ox - hw, ox + hw],
      [az, dz, oz - hd, oz + hd],
    ]) {
      if (Math.abs(dd) < 1e-9) {
        if (p < lo || p > hi) {
          miss = true;
          break;
        }
      } else {
        let u = (lo - p) / dd,
          v = (hi - p) / dd;
        if (u > v) {
          const t = u;
          u = v;
          v = t;
        }
        t0 = Math.max(t0, u);
        t1 = Math.min(t1, v);
        if (t0 > t1) {
          miss = true;
          break;
        }
      }
    }
    if (!miss && t0 < 0.98 && t1 > 0.02) return false;
  }
  return true;
}
function dsHurt(n, shot) {
  if (S.mode != 'in' || S.place != 'desco') return;
  if (!shot && isBlock()) {
    snd(300, 0.1, 'square', 0.08);
    return;
  }
  playerHurt(n);
}
function dsShotFx(g, tx, tz, hit) {
  if (S.place != 'desco' || !g) return;
  const a = new T.Vector3(g.x + Math.sin(g.h) * 0.4, 1.35, g.z + Math.cos(g.h) * 0.4),
    b = new T.Vector3(
      tx + (hit ? 0 : (Math.random() - 0.5) * 1.2),
      1.25 + (hit ? 0 : Math.random() * 0.6),
      tz + (hit ? 0 : (Math.random() - 0.5) * 1.2),
    );
  const ln = new T.Line(new T.BufferGeometry().setFromPoints([a, b]), new T.LineBasicMaterial({ color: 0xffe27a }));
  room.add(ln);
  const fl = new T.PointLight(0xffc860, 6, 5, 1.6);
  fl.position.copy(a);
  room.add(fl);
  setTimeout(() => {
    room.remove(ln);
    room.remove(fl);
    ln.geometry.dispose();
  }, 70);
  snd(170, 0.09, 'square', 0.14);
  snd(1100, 0.03, 'sawtooth', 0.06);
}
// the host's guards: batons rush the nearest robber, pistols shoot whoever they can see
function dsGuardAI(dt) {
  const T0 = [];
  if (S.place == 'desco' && S.mode == 'in' && S.hp > 0) T0.push({ sid: MP.sid, x: S.ix, z: S.iz, me: 1 });
  for (const p of dsBankPeers()) {
    const g = p.presence.g;
    if ((p.presence.hp | 0) > 0 || p.presence.hp == null) T0.push({ sid: p.presence.sid, x: g.ix, z: g.iz });
  }
  for (const g of BK.gl) {
    if (!g || !FOES.includes(g) || g.st == 'ko') continue;
    if (g.st == 'stun') {
      g.stunT = Math.max(g.stunT || 0, g.t || 2.5);
      g.st = 'patrol';
    } else if (g.st != 'patrol') g.st = 'patrol';
    g.mv = 0;
    if (g.stunT > 0) {
      g.stunT -= dt;
      g.pw = 0;
      g.aim = 0;
      foePlace(g);
      continue;
    }
    if (!BK.rob) {
      g.h = g.h0 + Math.sin(performance.now() / 1700 + g.x) * 0.6;
      g.m.bang.visible = false;
      foePlace(g);
      continue;
    }
    let t = null,
      bd = 1e9;
    for (const q of T0) {
      const d = Math.hypot(q.x - g.x, q.z - g.z) + (g.bkk != 0 && !dsLOS(g.x, g.z, q.x, q.z) ? 6 : 0);
      if (d < bd) {
        bd = d;
        t = q;
      }
    }
    if (!t) {
      foePlace(g);
      continue;
    }
    const dx = t.x - g.x,
      dz = t.z - g.z,
      d = Math.hypot(dx, dz) || 0.01;
    g.h = Math.atan2(dx, dz);
    g.m.bang.visible = true;
    const step = sp => {
      const s = Math.min(d - 1.2, sp * dt);
      if (s > 0) {
        const [nx, nz] = roomPush(g.x + (dx / d) * s, g.z + (dz / d) * s);
        g.x = nx;
        g.z = nz;
        g.mv = 1;
      }
    };
    if (g.bkk == 1 || g.bkk == 2) {
      const los = dsLOS(g.x, g.z, t.x, t.z);
      if (los && d < 16) {
        g.aim += dt;
        g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, 1.5, Math.min(1, dt * 10));
        if (g.aim >= 1.7) {
          g.aim = 0;
          const hit = Math.random() < clamp(0.78 - d * 0.04, 0.3, 0.7);
          g.shot = (g.shot | 0) + 1;
          g.shotT = t.sid;
          g.shotHit = hit ? 1 : 0;
          dsShotFx(g, t.x, t.z, hit);
          if (hit && t.me) dsHurt(9, 1);
        }
      } else {
        g.aim = 0;
        g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, 0.3, Math.min(1, dt * 8));
        step(2.8);
      }
    } else {
      if (d > 1.55 && !(g.pw < 0)) {
        g.pw = 0;
        step(g.bkk == 2 ? 4.6 : 4.3);
        g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, 0, Math.min(1, dt * 10));
      } else if (g.pw < 0) {
        g.pw = Math.min(0, g.pw + dt);
      } else {
        g.pw += dt;
        g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, 1.4, Math.min(1, dt * 14));
        if (g.pw >= 0.5) {
          g.pw = -0.9;
          g.strike = (g.strike | 0) + 1;
          g.strT = t.sid;
          snd(160, 0.08, 'square', 0.05);
          g.m.arm.rotation.x = 0;
          if (t.me) dsHurt(14);
        }
      }
    }
    foePlace(g);
  }
}
// everyone else's guards follow the host's
function dsGuardMirror(dt) {
  const sid = dsHostSid(),
    p = sid && sid !== MP.sid ? peerBySid(sid) : null,
    sn = p && p.presence && p.presence.bkg;
  if (!Array.isArray(sn)) return;
  sn.forEach((q, i) => {
    let g = BK.gl[i];
    if (!g) {
      if (q[3] == 5) return;
      g = dsGuard(q[0], q[1], q[2], q[5] | 0, i);
    }
    if (!FOES.includes(g)) return;
    if (q[3] == 5) {
      if (g.st != 'ko') {
        g.koRemote = 1;
        foeKO(g);
      }
      return;
    }
    if (g.st == 'ko') return;
    const far = Math.hypot(q[0] - g.x, q[1] - g.z) > 4,
      k = far ? 1 : Math.min(1, dt * 10);
    g.x = lerp(g.x, q[0], k);
    g.z = lerp(g.z, q[1], k);
    g.h += Math.atan2(Math.sin(q[2] - g.h), Math.cos(q[2] - g.h)) * Math.min(1, dt * 10);
    g.st = 'patrol';
    g.stunT = q[3] == 6 ? 0.2 : 0;
    g.m.bang.visible = BK.rob && q[3] != 6;
    g.m.arm.rotation.x = lerp(g.m.arm.rotation.x, q[3] == 2 ? 1.4 : q[3] == 3 ? 1.5 : 0, Math.min(1, dt * 12));
    if ((g.hp | 0) != q[4]) {
      g.hp = q[4];
      foeBar(g);
    }
    if (g.lStr == null) g.lStr = q[6];
    if (q[6] > g.lStr) {
      g.lStr = q[6];
      g.strike = q[6];
      if (q[7] === MP.sid && Math.hypot(S.ix - g.x, S.iz - g.z) < 2.6) dsHurt(14);
    }
    if (g.lShot == null) g.lShot = q[8];
    if (q[8] > g.lShot) {
      g.lShot = q[8];
      g.shot = q[8];
      const tg =
        q[9] === MP.sid
          ? { x: S.ix, z: S.iz }
          : (() => {
              const pp = peerBySid(q[9]),
                gg = pp && pp.presence && pp.presence.g;
              return gg && typeof gg.ix == 'number'
                ? { x: gg.ix, z: gg.iz }
                : { x: g.x + Math.sin(g.h) * 6, z: g.z + Math.cos(g.h) * 6 };
            })();
      dsShotFx(g, tg.x, tg.z, !!q[10]);
      if (q[9] === MP.sid && q[10]) dsHurt(9, 1);
    }
    foePlace(g);
  });
}
// a crew member hit one of the mirrored guards: the host applies it
function dsFoeHit(f, dmg, stun) {
  if (f.bki == null) return;
  if (!BK.rob) {
    const s = djS();
    if (djReady(s) && !(dsCool() > 0)) dsEvSend('bkr', dsMasked() ? 1 : 0);
    else if (!S.wanted) {
      S.hw = 0;
      setWanted(2, 'Security called the sheriff on you.');
    }
  }
  if (dsHost()) return;
  crewEv('bkh', `${f.bki}|${Math.round(dmg)}|${MP.sid}|${stun ? 1 : 0}`);
}
function dsHostHit(i, dmg, sid, stun) {
  const g = BK.gl[i];
  if (!g || !FOES.includes(g) || g.st == 'ko') return;
  g.hp -= dmg;
  foeBar(g);
  if (stun) g.stunT = 2.5;
  if (g.hp <= 0) foeKO(g);
}
// deputies: two when the timer runs out, two more every 12 seconds, at most 10 standing at once
function dsDeps() {
  const live = BK.gl.filter(g => g && g.bkk == 2 && FOES.includes(g) && g.st != 'ko').length;
  if (live >= 10) return false;
  for (const dx of [-0.8, 0.8]) {
    const i = BK.gl.length;
    dsGuard(dx, 6.4, PI, 2, i);
  }
  snd(500, 0.2, 'sawtooth', 0.06);
  return true;
}
// cameras: once the robbery is on, an unmasked face on camera means 3 stars now and 30 seconds off the clock (once)
function dsCams(dt) {
  if (!BK.cams) return;
  const t = performance.now() / 1000;
  BK.cams.forEach((g, i) => {
    g.rotation.y = BK_CAM[i][3] + Math.sin(t * 0.6 + i * 1.7) * 0.55;
  });
  if (!BK.rob || BK.cam || dsMasked() || S.mode != 'in') return;
  for (const [i, g] of BK.cams.entries()) {
    const c = BK_CAM[i],
      dx = S.ix - c[0],
      dz = S.iz - c[2],
      d = Math.hypot(dx, dz);
    if (d > 9.5) continue;
    const a = g.rotation.y,
      dot = (dx * Math.sin(a) + dz * Math.cos(a)) / (d || 1);
    if (dot < 0.9 || !dsLOS(c[0], c[2], S.ix, S.iz)) continue;
    dsEvSend('bkm');
    BK.cam = 1;
    S.hw = 1;
    S.hwMark = 1;
    setWanted(Math.max(S.wanted, 3), 'A lobby camera got a clear look at your face.');
    toast('The camera got your face! 3 stars, and the sheriff is coming 30 seconds sooner.', 3800);
    snd(900, 0.25, 'square', 0.08);
    break;
  }
}
function dsTick(dt) {
  if (!BK.g) return;
  dsRecv();
  const x = S.ix,
    z = S.iz;
  if (BK.rob && !BK.robLocal) dsRobLocal(true);
  if (dsHost()) dsGuardAI(dt);
  else dsGuardMirror(dt);
  dsCams(dt);
  // casing from the inside: look at it long enough, but not while a guard is watching you do it
  if (!BK.rob) {
    const st = BK.stud;
    let watched = false;
    for (const g of BK.gl) {
      if (!g || !FOES.includes(g) || g.st == 'ko') continue;
      const ex = x - g.x,
        ez = z - g.z,
        ed = Math.hypot(ex, ez),
        fwd = (ex * Math.sin(g.h) + ez * Math.cos(g.h)) / (ed || 1);
      if (ed < 8 && fwd > 0.55 && dsLOS(g.x, g.z, x, z)) {
        watched = true;
        break;
      }
    }
    if (st) {
      if (!dsLook(BK_ST[st.i], 12, 0.93)) {
        BK.stud = null;
        toast('You looked away. Study it again when the guards aren’t watching.', 2200);
      } else {
        st.p += dt / 2.6;
        if (watched) {
          BK.sus += dt * 0.34;
          if (BK.sus > 0.45 && !BK.susTold) {
            BK.susTold = 1;
            toast('Guard: “Can I help you find something?” He’s watching you.', 2600);
          }
        }
        if (st.p >= 1) {
          BK.stud = null;
          djDo(
            'st' + st.i,
            `You know ${BK_STN[st.i]} now. ${(() => {
              const s = djS(),
                n = s ? s.st.filter(v => !v).length : 0;
              return n ? n + ' more to study.' : 'That’s everything inside.';
            })()}`,
          );
        }
      }
    }
    if (!watched) BK.sus = Math.max(0, BK.sus - dt * 0.2);
    if (BK.sus >= 1) {
      BK.sus = 0;
      BK.susTold = 0;
      BK.stud = null;
      DS.kick = Date.now();
      toast(
        'Guard: “You’ve been staring at our cameras a long time. Time to go.” He walks you out. Come back in a couple of minutes.',
        4500,
      );
      leave();
      return;
    }
    dsBar();
    return;
  }
  // the clock: deputies when it runs out, more every 12 seconds
  const t = (BK.end - Date.now()) / 1000;
  if (t <= 0) {
    if (!BK.depOn) {
      BK.depOn = 1;
      BK.wt = 12;
      S.hw = 1;
      S.hwMark = 1;
      setWanted(Math.max(S.wanted, 3), 'The sheriff has the bank surrounded!');
      toast('Armed deputies are coming through the door, two more every 12 seconds! Fight your way out.', 3500);
    }
    if (dsHost()) {
      BK.wt += dt;
      if (BK.wt >= 12) {
        BK.wt = 0;
        dsDeps();
      }
    }
  }
  // filling the bag: stay close while it happens
  const c = BK.cur;
  if (c) {
    const [px, pz] = c.k == 't' ? [BK_T[c.i], 2] : BK_C[c.i];
    if ((c.k == 't' ? BK.dr : BK.cart)[c.i]) {
      BK.cur = null;
    } else if (Math.hypot(x - px, z - pz) > 1.9) {
      BK.cur = null;
      toast('You stepped away. Go back to finish.', 1600);
    } else {
      c.p += dt / (c.k == 't' ? 2.4 : 2.2);
      if (c.p >= 1) {
        BK.cur = null;
        const cash = c.k == 't' ? 1500 + ((Math.random() * 501) | 0) : 4500 + ((Math.random() * 1501) | 0);
        dsEvSend(c.k == 't' ? 'bkd' : 'bkc', `${c.i}|${cash}`);
        toast(
          c.k == 't' ? `The teller shoves ${money(cash)} into the bag.` : `You sweep ${money(cash)} into the bag.`,
          2200,
        );
        snd(990, 0.12);
        snd(1320, 0.15);
      }
    }
  }
  dsBar();
}
function dsBar() {
  let b = $('bkbar');
  if (!b) {
    b = document.createElement('div');
    b.id = 'bkbar';
    b.style.cssText =
      'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:6;background:rgba(20,32,26,.88);color:#fff;font:800 15px Overpass,Arial,sans-serif;padding:8px 14px;border-radius:10px;pointer-events:none;text-align:center;min-width:220px';
    document.body.append(b);
  }
  const inside = S.place == 'desco' && BK.g,
    carrying = BK.loot > 0 && BK.out && !BK.paid,
    bar = p =>
      `<div style="height:8px;border-radius:4px;background:#444;margin-top:6px;overflow:hidden"><div style="height:100%;width:${Math.min(100, p * 100)}%;background:${p > 1 ? '#ff6a5a' : '#4fbf5a'}"></div></div>`;
  if (inside && !BK.rob && BK.stud) {
    b.style.display = 'block';
    b.innerHTML = `Studying ${BK_STN[BK.stud.i]}${bar(BK.stud.p)}${BK.sus > 0.05 ? `<div style="font-size:12px;margin-top:4px;color:#ffb0a0">Guard suspicion</div><div style="height:6px;border-radius:3px;background:#444;overflow:hidden"><div style="height:100%;width:${Math.min(100, BK.sus * 100)}%;background:#ff6a5a"></div></div>` : ''}`;
    return;
  }
  if (!(inside && BK.rob) && !carrying) {
    b.style.display = 'none';
    return;
  }
  b.style.display = 'block';
  const c = BK.cur,
    t = Math.max(0, (BK.end - Date.now()) / 1000);
  b.innerHTML =
    inside && BK.rob
      ? `${t <= 0 ? '<span style="color:#ff6a5a">THE SHERIFF IS HERE</span>' : `Sheriff arrives in <span style="color:${t < 15 ? '#ff6a5a' : '#ffd84a'}">${Math.floor(t / 60)}:${String(Math.floor(t) % 60).padStart(2, '0')}</span>`} · Bag ${money(BK.loot)}${c ? bar(c.p) : ''}`
      : BK.drop
        ? BK.pmiss
          ? `Bag ${money(BK.loot)}: lose the cops and Jeremy’s guy pays you out`
          : `Bag ${money(BK.loot)}: take the ramp at the Boat Docks into the back of the escape plane`
        : `Bag ${money(BK.loot)}: drop it with Jeremy’s guy in Woodland Cemetery`;
}
// cracking the vault dial: three numbers, right, left, right; at the right number the tumbler clicks (the stethoscope is what lets you hear it)
function dsDialUI() {
  if (!BK.code) return;
  if (BK.open) {
    toast('The vault is already open.', 1800);
    return;
  }
  if (!(BK.dial >= 0 && BK.dial < 3)) BK.dial = 0;
  const need = [1, -1, 1],
    names = ['right', 'left', 'right'];
  let cur = (Math.random() * 100) | 0,
    last = 0,
    hold = 0,
    acc = 0,
    done = false,
    lastT = performance.now();
  const draw = () => {
    const i = BK.dial,
      lit = cur === BK.code[i] && last === need[i];
    $('menub').innerHTML =
      `<h2>Crack the vault</h2><p>Stethoscope on the door. Turn the dial <b>${names[i]}</b> (${need[i] > 0 ? 'D or the ▶ button' : 'A or the ◀ button'}) and listen. When the tumbler <b>clicks</b>, press <b>Set</b> (Space). Number ${i + 1} of 3.</p>
  <div style="display:flex;align-items:center;gap:18px;justify-content:center;margin:10px 0"><div style="position:relative;width:170px;height:170px;border-radius:50%;background:radial-gradient(#3a3d42,#1c1d20);box-shadow:inset 0 0 0 6px #8a8f94"><div id="dsface" style="position:absolute;inset:10px;border-radius:50%;transform:rotate(${-cur * 3.6}deg)">${Array.from({ length: 10 }, (_, k) => `<span style="position:absolute;left:50%;top:50%;transform:rotate(${k * 36}deg) translate(0,-66px) rotate(${-k * 36}deg);transform-origin:0 0;color:#e9e4d0;font-weight:900;font-size:14px;margin:-9px 0 0 -9px;width:18px;text-align:center">${k * 10}</span>`).join('')}</div><div style="position:absolute;left:50%;top:2px;width:4px;height:18px;margin-left:-2px;background:#ff3b30"></div></div>
  <div style="text-align:center"><div style="font:900 44px Overpass,Arial">${String(cur).padStart(2, '0')}</div><div id="dslit" style="width:26px;height:26px;border-radius:50%;margin:6px auto;background:${lit ? '#4fdf5a' : '#333'};box-shadow:${lit ? '0 0 14px #4fdf5a' : 'none'}"></div><div style="font-size:13px;opacity:.75">${[0, 1, 2].map(k => (k < i ? '●' : '○')).join(' ')}</div></div></div>
  <p id="dsmsg" style="min-height:22px;font-weight:800;text-align:center;margin:4px 0"></p>
  <div class="act"><button id="dsl" style="touch-action:none;user-select:none">◀</button><button id="dsset" class="p">Set</button><button id="dsr" style="touch-action:none;user-select:none">▶</button><button id="dsx">Step back</button></div>`;
    const hb = (id, v) => {
      const b = $(id);
      b.onpointerdown = e => {
        e.preventDefault();
        turn(v);
        hold = v;
        acc = -0.25;
      };
      b.onpointerup =
        b.onpointerleave =
        b.onpointercancel =
          () => {
            if (hold == v) hold = 0;
          };
    };
    hb('dsl', -1);
    hb('dsr', 1);
    $('dsset').onclick = set;
    $('dsx').onclick = () => {
      end();
      dlg('menu', false);
    };
  };
  const turn = v => {
    cur = (cur + v + 100) % 100;
    last = v;
    if (cur === BK.code[BK.dial] && v === need[BK.dial]) snd(2200, 0.04, 'square', 0.05);
    else snd(900 + Math.random() * 80, 0.012, 'square', 0.012);
    const f = $('dsface');
    if (f) {
      f.style.transform = `rotate(${-cur * 3.6}deg)`;
      f.parentElement.nextElementSibling.firstElementChild.textContent = String(cur).padStart(2, '0');
      const lt = $('dslit'),
        lit = cur === BK.code[BK.dial] && last === need[BK.dial];
      lt.style.background = lit ? '#4fdf5a' : '#333';
      lt.style.boxShadow = lit ? '0 0 14px #4fdf5a' : 'none';
    }
  };
  const set = () => {
    if (done) return;
    if (BK.open) {
      end();
      dlg('menu', false);
      return;
    }
    const i = BK.dial;
    if (cur === BK.code[i] && last === need[i]) {
      BK.dial++;
      snd(600, 0.12, 'square', 0.08);
      if (BK.dial >= 3) {
        end();
        dlg('menu', false);
        dsEvSend('bkv');
        return;
      }
      draw();
      $('dsmsg').style.color = '#2e8b3e';
      $('dsmsg').textContent = 'Clunk. That one’s set. Now the next.';
    } else {
      BK.end -= 3000;
      snd(140, 0.25, 'sawtooth', 0.08);
      draw();
      $('dsmsg').style.color = '#b3202a';
      $('dsmsg').textContent = 'Wrong number. The wheel won’t budge. (−3 seconds)';
    }
  };
  const kd = e => {
      if (e.code == 'KeyA' || e.code == 'ArrowLeft') {
        e.preventDefault();
        if (!e.repeat) {
          turn(-1);
          hold = -1;
          acc = -0.25;
        }
      }
      if (e.code == 'KeyD' || e.code == 'ArrowRight') {
        e.preventDefault();
        if (!e.repeat) {
          turn(1);
          hold = 1;
          acc = -0.25;
        }
      }
      if (e.code == 'Space' || e.code == 'Enter') {
        e.preventDefault();
        set();
      }
      if (e.code == 'Escape') {
        end();
        dlg('menu', false);
      }
    },
    ku = e => {
      if ((e.code == 'KeyA' || e.code == 'ArrowLeft') && hold < 0) hold = 0;
      if ((e.code == 'KeyD' || e.code == 'ArrowRight') && hold > 0) hold = 0;
    };
  const end = () => {
    done = true;
    removeEventListener('keydown', kd);
    removeEventListener('keyup', ku);
  };
  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  const tick = now => {
    if (done) return;
    if ($('menu').style.display != 'flex') {
      end();
      return;
    }
    if (BK.open) {
      end();
      dlg('menu', false);
      return;
    }
    const dt = Math.min(0.1, (now - lastT) / 1000);
    lastT = now;
    if (hold) {
      acc += dt;
      while (acc > 0.08) {
        acc -= 0.08;
        turn(hold);
      }
    }
    requestAnimationFrame(tick);
  };
  draw();
  dlg('menu', true);
  requestAnimationFrame(tick);
}
// restocked bank: vault door shut and bolted, carts and drawers full again
function dsVaultReset() {
  BK.open = 0;
  BK.dial = 0;
  BK.dr = [0, 0, 0];
  BK.cart = [0, 0, 0, 0];
  try {
    if (BK.vd) BK.vd.rotation.y = 0;
    if (RM && BK.vob && !RM.obs.includes(BK.vob)) RM.obs.push(BK.vob);
    if (BK.carts) for (const c of BK.carts) if (c) c.visible = true;
  } catch (e) {}
}
function dsVaultOpen(quick) {
  BK.open = 1;
  if (!RM || !BK.vd) return;
  const i = RM.obs.indexOf(BK.vob);
  if (i >= 0) RM.obs.splice(i, 1);
  if (quick) {
    BK.vd.rotation.y = -1.75;
    return;
  }
  snd(300, 0.5, 'sawtooth', 0.06);
  setTimeout(() => snd(180, 0.6, 'square', 0.05), 300);
  const t0 = performance.now(),
    sw = now => {
      const k = Math.min(1, (now - t0) / 1800);
      BK.vd.rotation.y = -1.75 * (1 - Math.pow(1 - k, 3));
      if (k < 1 && BK.vd.parent) requestAnimationFrame(sw);
    };
  requestAnimationFrame(sw);
  toast('The bolts slide back and the vault swings open! Load the cash from the carts.', 3600);
}
// walking out with the robbery on: 4 stars, every time, and the whole crew is in one chase
function dsExit() {
  const was = BK.rob;
  BK.g = null;
  BK.cur = null;
  BK.stud = null;
  BK.robLocal = 0;
  BK.gl = [];
  if (was) {
    S.bkGr = Date.now() + 10000;
    S.bust = 0;
    BK.out = 1;
    BK.cc = crewOn() ? 1 : 0;
    S.hw = 1;
    S.hwMark = 1;
    setWanted(4, 'DESCO’s alarm is ringing all over town.');
    dsEvSend('bkx');
    if (!crewOn()) BK.rob = 0;
    setTimeout(
      () =>
        toast(
          BK.loot > 0
            ? `You’re out with ${money(BK.loot)}. 4 stars and an Interceptor on your tail. Get the bag to Jeremy’s guy in Woodland Cemetery!`
            : 'You’re out, but the bag is empty. 4 stars anyway.',
          4200,
        ),
      2600,
    );
  }
  dsBar();
}
function dsPay() {
  BK.hack = 0;
  try {
    djDone();
  } catch (e) {}
  const amt = Math.round(BK.loot);
  BK.loot = 0;
  BK.out = 0;
  BK.cc = 0;
  BK.paid = 1;
  if (dsLead()) BK.rob = 0;
  if (amt <= 0) {
    dsBar();
    return;
  }
  S.money += amt;
  did('big');
  S.bkN = (S.bkN | 0) + 1;
  S.bkA = amt;
  save();
  hud();
  snd(990, 0.25);
  setTimeout(() => snd(1320, 0.3), 160);
  toast(`You lost them. The ${money(amt)} from DESCO is yours.`, 4200);
  dsBar();
}
// anyone on the DESCO job busted or knocked out: the job falls apart for the whole crew.
// Setups stay done and the bank's restock is skipped, so the crew can walk straight back in.
function dsJobLive() {
  return !!(BK.rob || BK.out || (BK.loot > 0 && !BK.paid)) && !BK.paid;
}
function bkReset() {
  BK.failing = 1;
  BK.hack = 0;
  try {
    if (!crewMember() && DJ.job) {
      DJ.pos = 0;
      djSave();
    }
  } catch (e) {}
  BK.g = null;
  BK.gl = [];
  BK.stud = null;
  BK.robLocal = 0;
  BK.loot = 0;
  BK.out = 0;
  BK.cc = 0;
  BK.lost = 1;
  BK.cur = null;
  BK.rob = 0;
  BK.drop = 0;
  BK.pmiss = 0;
  BK.dropTold = 0;
  BK.mk = 0;
  BK.winShow = 0;
  BKP.leaving = 0;
  try {
    localStorage.gtaBank = '0';
  } catch (e) {}
  try {
    if (DJC.o && cars.includes(DJC.o)) {
      if (S.car === DJC.o) {
        DJC.o.v = 0;
        S.mode = 'walk';
        S.car = null;
      }
      world.remove(DJC.o.m);
      cars.splice(cars.indexOf(DJC.o), 1);
    }
    DJC.o = null;
  } catch (e) {}
  setTimeout(() => {
    BK.failing = 0;
  }, 6000);
  try {
    dsBar();
  } catch (e) {}
}
const BKF_ADD = (c, how, nm) =>
  `<p><b>The DESCO job fell apart${c ? ' for the whole crew' : ''}.</b> ${nm ? `${nm} got ${how == 'k' ? 'knocked out' : 'busted'} and the rest of you scattered before the sheriff could grab you. ` : ''}Your setups are still done and the bank is open, so you can go straight back and hold up DESCO again${c ? ' together' : ''}.</p>`;
function bkFailMine(how) {
  if (crewOn()) crewEv('bkf', how);
  bkReset();
  setTimeout(() => {
    const b = $('heistb');
    if (b && b.querySelector('.act')) b.querySelector('.act').insertAdjacentHTML('beforebegin', BKF_ADD(crewOn(), how));
  }, 0);
}
function bkFailCrew(nm, how) {
  if (!dsJobLive() && !BK.rob) return;
  if (BK.failing) return;
  BK.rob = 0;
  if (S.mode == 'ride') {
    try {
      rideOut(true);
    } catch (e) {}
  }
  if (S.mode == 'drive' && S.car) {
    S.car.v = 0;
    S.mode = 'walk';
    S.car = null;
  }
  if (S.mode == 'train') S.mode = 'walk';
  if (S.place || S.mode == 'in') {
    try {
      leave();
    } catch (e) {}
  }
  bkReset();
  try {
    BK.g = null;
    BK.gl = [];
    BK.stud = null;
    BK.robLocal = 0;
  } catch (e) {}
  clearCops();
  S.hw = 0;
  S.hwMark = 0;
  S.bust = 0;
  // meet the busted crewmate outside the Village Hall
  const a = Math.random() * PI * 2;
  S.x = -252 + Math.cos(a) * 2.5;
  S.z = -108 + Math.sin(a) * 2.5;
  S.y = ground(S.x, S.z);
  [S.x, S.z] = hit(S.x, S.z, 0.5, S.y);
  S.yaw = PI;
  S.pitch = 0;
  hud();
  $('heistb').innerHTML =
    `<h2>Job’s off</h2>${BKF_ADD(1, how, nm)}<p>You’re all out front of the Village Hall.</p><div class="act"><button id="hgo" class="p">Okay</button></div>`;
  dlg('heist', true);
  $('hgo').onclick = () => dlg('heist', false);
  snd(300, 0.3, 'sawtooth', 0.05);
}
function dsLose(why) {
  if (!(BK.loot > 0 || BK.rob || BK.out)) return;
  const had = BK.loot;
  try {
    if (crewLeader() && BK.cc && !BK.failing) crewEv('bkb', '1');
  } catch (e) {}
  BK.loot = 0;
  BK.out = 0;
  BK.cc = 0;
  BK.lost = 1;
  BK.cur = null;
  if (dsLead()) BK.rob = 0;
  dsBar();
  if (had > 0) setTimeout(() => toast(`${why} The ${money(had)} from DESCO is gone.`, 4000), 3800);
}
// events from the crew
function dsEv(k, a, nm, lead, p) {
  const sid = p && p.presence && p.presence.sid;
  if (k == 'bki') {
    BK.mk = 1;
    return;
  }
  if (k == 'bkhk') {
    if (!BK.hack) {
      BK.hack = 1;
      if (BK.rob && BK.st) BK.end = Math.max(BK.end, BK.st + 60000);
      toast(`${nm} spoofed DESCO’s alarm line: the sheriff gets there in 60 seconds instead of 15.`, 3600);
      dsBar();
    }
    return;
  }
  if (k == 'bkim') {
    a = String(a);
    if (a.startsWith('h|')) {
      if (impIsHost()) impHostHit(+a.slice(2) || 0);
      return;
    }
    if (a == 'c') {
      IMP.al = 0;
      IMP.sus = 0;
      if (IMP.g) IMP.g.m.bang.visible = false;
      return;
    }
    if (a == 'a') impAlert(null, 1);
    else if (a == 'k') impKO(1);
    else if (a == 't') impSportGone(1);
    else if (a == 'o') impGateSet(1, 1);
    else if (a == 's') impGateSet(2, 1);
    return;
  }
  if (k == 'bksp') {
    const [x, z, h] = String(a).split('|').map(Number);
    if (isFinite(x) && isFinite(z)) spkPlace(x, z, h || 0, 1, nm);
    return;
  }
  if (k == 'bkh') {
    const [i, d, s2, st] = String(a).split('|');
    if (dsHost()) dsHostHit(+i, +d || 0, s2, +st);
    return;
  }
  if (k == 'bkf') {
    bkFailCrew(nm, a);
    return;
  }
  if (k == 'bkcut') {
    bkCutRemote(nm, a);
    return;
  }
  if (k == 'bkw') {
    bkWin(nm);
    return;
  }
  if (k == 'bkq') {
    BKP.leaving = 0;
    bkMiss(`${nm} missed the plane. You’re on your own: lose the cops and Jeremy’s guy will pay you out.`);
    return;
  }
  if (k == 'bkg') {
    BK.drop = 1;
    bkDropped(nm);
    return;
  }
  if (k == 'bkb') {
    if (crewMember() && BK.cc && S.wanted > 0) {
      BK.cc = 0;
      BK.split = 1;
      toast(`${nm} got busted. You’re on your own now: lose the sheriff!`, 3600);
    }
    return;
  }
  if (lead) dsEvApply(k, String(a), sid, nm);
}
// the crew leader: the robbery is over once everyone is out of the bank
function dsLeadTick() {
  if (!crewOn() || !crewLeader() || !BK.rob || !BK.out) return;
  if (S.place != 'desco' && !dsBankPeers().length) BK.rob = 0;
}
