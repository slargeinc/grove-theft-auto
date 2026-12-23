// Xbox and PlayStation controllers

// ---- controllers: Xbox / PlayStation pads through the browser's standard mapping
// buttons: 0 A/✕ 1 B/○ 2 X/□ 3 Y/△ 4 LB 5 RB 6 LT 7 RT 8 View 9 Menu 10 L3 11 R3 12-15 d-pad up/down/left/right
const PAD = { on: 0, x: 0, y: 0, prev: [], held: {}, foc: -1, navT: 0, help: null };
const gpDZ = v => (Math.abs(v) < 0.18 ? 0 : (Math.sign(v) * (Math.abs(v) - 0.18)) / 0.82);
function gpKey(code, down) {
  dispatchEvent(
    new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code == 'Escape' ? 'Escape' : '', bubbles: true }),
  );
}
function gpTap(code) {
  gpKey(code, true);
  gpKey(code, false);
}
function gpHold(name, code, on) {
  if (on && !PAD.held[name]) {
    PAD.held[name] = code;
    gpKey(code, true);
  } else if (!on && PAD.held[name]) {
    gpKey(PAD.held[name], false);
    delete PAD.held[name];
  }
}
function gpRelease() {
  for (const n in PAD.held) gpKey(PAD.held[n], false);
  PAD.held = {};
}
function gpMode(on) {
  const h = $('help');
  if (h) {
    if (PAD.help == null) PAD.help = h.textContent;
    h.textContent = on
      ? 'Left stick move · Right stick look · RT punch / gas · LT block / brake · A use · B get out / back · X inventory / radio · Y get in · RB weapon / drift · LB eat / horn · L3 run · R3 spot · D-pad map, cars, PvP, inventory · Menu button: menu'
      : PAD.help;
  }
  if (touch) document.body.classList.toggle('touch', !on);
  if (on) toast('Controller connected. Press A to use, B to back out of menus.', 3000);
}
function gpDialog() {
  for (const id of ['heist', 'menu', 'map', 'say', 'signin']) {
    const e = $(id);
    if (e && e.style.display == 'flex') return e;
  }
  return null;
}
function gpMenu(now, pressed, lx, dt) {
  const d = gpDialog();
  if (!d) return;
  const bs = [...d.querySelectorAll('button')].filter(b => b.offsetParent !== null && !b.disabled);
  // the camera-jammer minigame steers with the stick
  gpHold('mL', 'KeyA', lx < -0.4);
  gpHold('mR', 'KeyD', lx > 0.4);
  if (!bs.length) return;
  if (PAD.foc >= bs.length || PAD.foc < 0 || !PAD.fe || !bs.includes(PAD.fe))
    PAD.foc = bs.indexOf(PAD.fe) >= 0 ? bs.indexOf(PAD.fe) : -1;
  PAD.navT -= dt;
  let mv = 0;
  if (pressed(12) || pressed(14)) mv = -1;
  if (pressed(13) || pressed(15)) mv = 1;
  const ly = PAD.ly || 0;
  if (!mv && Math.abs(ly) > 0.6 && PAD.navT <= 0) {
    mv = ly > 0 ? 1 : -1;
    PAD.navT = 0.24;
  }
  if (Math.abs(ly) < 0.3) PAD.navT = 0;
  if (mv) {
    PAD.foc = PAD.foc < 0 ? 0 : (PAD.foc + mv + bs.length) % bs.length;
  }
  const f = bs[Math.max(0, PAD.foc)];
  if (PAD.fe && PAD.fe !== f) PAD.fe.style.outline = '';
  if (PAD.foc >= 0 && f) {
    f.style.outline = '3px solid #ffd84a';
    f.style.outlineOffset = '2px';
    if (mv) f.scrollIntoView({ block: 'nearest' });
    PAD.fe = f;
  }
  if (pressed(0)) {
    const t = PAD.foc >= 0 ? f : bs[0];
    if (t) {
      t.style.outline = '';
      t.click();
      PAD.fe = null;
      PAD.foc = -1;
    }
  }
  if (pressed(1)) {
    const c = bs.find(
      b =>
        /^(Done|Okay|OK|Back|Stop|Close|Cancel|Not now|Got it|Leave|Thanks)\b/i.test(b.textContent.trim()) ||
        /x$/.test(b.id),
    );
    if (PAD.fe) PAD.fe.style.outline = '';
    PAD.fe = null;
    PAD.foc = -1;
    if (c) c.click();
    else gpTap('Escape');
  }
}
function gpPoll(dt) {
  PAD.x = 0;
  PAD.y = 0;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let g = null;
  for (const p of pads)
    if (p && p.connected) {
      g = p;
      break;
    }
  if (!g) {
    if (PAD.on) {
      PAD.on = 0;
      gpRelease();
      gpMode(0);
    }
    return;
  }
  const b = i => {
      const q = g.buttons[i];
      return !!q && (q.pressed || q.value > 0.5);
    },
    bv = i => (g.buttons[i] ? g.buttons[i].value : 0),
    ax = i => gpDZ(g.axes[i] || 0);
  if (!PAD.on) {
    if (!(g.buttons.some(q => q && q.pressed) || g.axes.some(a => Math.abs(a) > 0.5))) return;
    PAD.on = 1;
    gpMode(1);
  }
  const now = g.buttons.map((q, i) => b(i)),
    pr = PAD.prev,
    pressed = i => now[i] && !pr[i];
  PAD.prev = now;
  const lx = ax(0),
    ly = ax(1),
    rx = ax(2),
    ry = ax(3);
  PAD.ly = ly;
  if (S.mode == 'title') {
    if (pressed(0) || pressed(9)) {
      const go = $('go');
      if (go && go.offsetParent) go.click();
    }
    return;
  }
  if (open) {
    gpHold('run', 'ShiftLeft', 0);
    gpHold('blk', 'KeyK', 0);
    gpHold('hb', 'Space', 0);
    gpMenu(now, pressed, lx, dt);
    return;
  }
  gpHold('mL', 'KeyA', 0);
  gpHold('mR', 'KeyD', 0);
  if (PAD.fe) {
    PAD.fe.style.outline = '';
    PAD.fe = null;
  }
  PAD.foc = -1;
  const drive = S.mode == 'drive' || S.mode == 'helm',
    foot = !drive && S.mode != 'ride' && S.mode != 'train';
  if (rx || ry) {
    S.yaw -= rx * 2.6 * dt;
    S.pitch = clamp(S.pitch - ry * 1.7 * dt, -1.3, 1.3);
    S.lk = 2;
  }
  PAD.x = lx;
  PAD.y = drive ? bv(7) - bv(6) : -ly;
  gpHold('run', 'ShiftLeft', foot && now[10]);
  gpHold('blk', 'KeyK', foot && now[6]);
  gpHold('hb', 'Space', S.mode == 'drive' && now[5]);
  if (foot && now[7] && !(S.punchT > 0)) gpTap('KeyJ');
  if (pressed(0)) {
    if (drive) {
      if (action) action[1]();
    } else gpTap('KeyE');
  }
  if (pressed(3) && foot) gpTap('KeyE');
  if (pressed(1) && (S.mode == 'drive' || S.mode == 'ride')) S.mode == 'ride' ? action && action[1]() : gpTap('KeyG');
  if (pressed(5) && foot) gpTap('KeyQ');
  if (pressed(4)) {
    if (S.mode == 'drive') gpTap('KeyH');
    else if (foot) gpTap('KeyF');
  }
  if (pressed(2)) {
    if (S.mode == 'drive') {
      const e = $('eat');
      if (e && e.style.display != 'none' && /Radio|📻/.test(e.textContent)) e.click();
    } else if (foot) gpTap('KeyI');
  }
  if (pressed(11)) gpTap('KeyZ');
  if (pressed(12)) gpTap('KeyM');
  if (pressed(13) && foot) gpTap('KeyC');
  if (pressed(14)) gpTap('KeyP');
  if (pressed(15) && foot) gpTap('KeyI');
  if (pressed(9)) {
    const m = $('chat');
    if (m && m.style.display != 'none') m.click();
  }
}
