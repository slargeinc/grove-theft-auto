// Keyboard, mouse and touch

// ---- input
let keys = {};
const joy = { x: 0, y: 0, id: null },
  look = { id: null, x: 0, y: 0 };
addEventListener('keydown', e => {
  if (S.mode == 'title') return;
  if (e.key == 'Escape' && open && $('heist').style.display != 'flex') {
    dlg('menu', 0);
    dlg('map', 0);
    dlg('say', 0);
    dlg('signin', 0);
  }
  if (open) return;
  keys[e.code] = 1;
  if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code == 'KeyE' || (e.code == 'Enter' && e.target == document.body)) use();
  if (e.code == 'KeyE' && S.mode == 'drive' && !action && Math.abs(S.car.v) < 2.5) {
    if (!bfDriverStays()) exitCar();
    return;
  }
  if (e.code == 'KeyG' && S.car && Math.abs(S.car.v) < 2.5 && !bfDriverStays()) exitCar();
  if ((e.code == 'KeyT' || (e.code == 'Enter' && !action)) && MP.room) {
    e.preventDefault();
    chatOpen();
    return;
  }
  if (e.code == 'KeyC' && S.mode == 'walk') {
    garageUI();
    return;
  }
  if (e.code == 'KeyM') mapOpen();
  if (e.code == 'KeyF') eat();
  if (e.code == 'KeyI' && S.mode != 'title') {
    e.preventDefault();
    invUI();
  }
  if (e.code == 'KeyH') {
    snd(330, 0.5, 'square', 0.08);
    snd(415, 0.5, 'square', 0.08);
  }
});
addEventListener('keyup', e => (keys[e.code] = 0));
addEventListener('blur', () => (keys = {}));
document.addEventListener('pointerlockchange', () => {
  window.__plT = performance.now();
});
const cv = $('c');
cv.addEventListener('pointerdown', e => {
  if (S.mode == 'title' || open) return;
  if (e.pointerType == 'mouse') {
    look.id = 'm';
    try {
      let p = null;
      try {
        p = cv.requestPointerLock?.({ unadjustedMovement: true });
      } catch (x) {
        p = null;
      }
      if (p && p.catch)
        p.catch(() => {
          try {
            const q = cv.requestPointerLock?.();
            q && q.catch && q.catch(() => {});
          } catch (y) {}
        });
      else if (!p && !document.pointerLockElement) {
        try {
          cv.requestPointerLock?.();
        } catch (y) {}
      }
    } catch (x) {}
  } else if (e.clientX < innerWidth * 0.45 && joy.id == null) {
    joy.id = e.pointerId;
    joy.ox = e.clientX;
    joy.oy = e.clientY;
    $('stick').style.cssText = `display:block;left:${e.clientX - 60}px;top:${e.clientY - 60}px;bottom:auto`;
  } else if (look.id == null) {
    look.id = e.pointerId;
    look.x = e.clientX;
    look.y = e.clientY;
  }
});
addEventListener('pointermove', e => {
  if (S.mode == 'title' || open) return;
  let dx = 0,
    dy = 0;
  if (e.pointerType == 'mouse') {
    if (document.pointerLockElement == cv || (look.id == 'm' && e.buttons)) {
      dx = e.movementX;
      dy = e.movementY;
      const now = performance.now();
      if (
        now - (window.__plT || 0) < 120 ||
        Math.abs(dx) > window.innerWidth * 0.35 ||
        Math.abs(dy) > window.innerHeight * 0.35
      ) {
        dx = 0;
        dy = 0;
      }
    }
  } else if (e.pointerId == joy.id) {
    const a = e.clientX - joy.ox,
      b = e.clientY - joy.oy,
      l = Math.hypot(a, b) || 1,
      k = Math.min(l, 50) / l;
    joy.x = (a * k) / 50;
    joy.y = (-b * k) / 50;
    $('stick').firstElementChild.style.transform = `translate(${a * k}px,${b * k}px)`;
  } else if (e.pointerId == look.id) {
    dx = (e.clientX - look.x) * 1.9;
    dy = (e.clientY - look.y) * 1.9;
    look.x = e.clientX;
    look.y = e.clientY;
  }
  if (dx || dy) {
    S.yaw -= dx * 0.0024;
    S.pitch = clamp(S.pitch - dy * 0.0022, -1.3, 1.3);
    S.lk = 2;
  }
});
const up = e => {
  if (e.pointerId == joy.id) {
    joy.id = null;
    joy.x = joy.y = 0;
    $('stick').style.cssText = '';
    $('stick').firstElementChild.style.transform = '';
  }
  if (e.pointerId == look.id || e.pointerType == 'mouse') look.id = null;
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
addEventListener('contextmenu', e => e.preventDefault());
