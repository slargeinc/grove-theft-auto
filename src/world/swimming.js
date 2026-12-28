// Swimming, and the drown timer

// ---- deep water: you float with your head out and swim slower than you walk. You can only last so long before you go under
const SWIM_T = 60, // seconds before you drown
  SWIM_Y = -1.3; // where your feet hang while you float (the water is at 0)
const SW = { t: 0, low: 0, said: 0 };
// over your head, with nothing to stand on
function swimDeep(x, z, y) {
  return y < 0.3 && ground(x, z, y) < -1.1;
}
function swimTick(dt) {
  const wet = S.mode == 'walk' && !S.place && swimDeep(S.x, S.z, S.y);
  if (wet && !S.swim) {
    snd(140, 0.4, 'sine', 0.1);
    snd(420, 0.18, 'sawtooth', 0.03);
    if (performance.now() - SW.said > 20000) {
      SW.said = performance.now();
      toast(
        `You’re in the river. Get to land before you go under: you’ve got about ${Math.round(SWIM_T - SW.t)} seconds.`,
        3600,
      );
    }
  }
  S.swim = wet ? 1 : 0;
  if (wet) SW.t += dt;
  else SW.t = Math.max(0, SW.t - dt * 4); // catching your breath
  swimBar();
  if (!wet) return;
  const left = SWIM_T - SW.t;
  if (left < 10 && Math.ceil(left) != SW.low) {
    SW.low = Math.ceil(left);
    snd(180, 0.12, 'sine', 0.12);
    HURT.style.transition = 'none';
    HURT.style.opacity = 0.4;
    requestAnimationFrame(() => {
      HURT.style.transition = 'opacity .7s';
      HURT.style.opacity = 0;
    });
  }
  if (left <= 0) {
    SW.t = 0;
    SW.low = 0;
    S.swim = 0;
    S.drowned = 1;
    S.hp = 0;
    knockedOut();
    S.drowned = 0;
    swimBar();
  }
}
function swimBar() {
  let b = $('swimbar');
  if (!S.swim) {
    if (b) b.style.display = 'none';
    return;
  }
  if (!b) {
    b = document.createElement('div');
    b.id = 'swimbar';
    b.setAttribute('role', 'timer');
    b.style.cssText =
      'position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:6;background:rgba(20,32,26,.9);color:#fff;font:800 16px/1.2 Overpass,Arial,sans-serif;padding:9px 16px 10px;border-radius:11px;pointer-events:none;text-align:center;min-width:210px';
    b.innerHTML =
      '<span></span><div style="height:9px;border-radius:5px;background:#444;margin-top:6px;overflow:hidden"><div style="height:100%"></div></div>';
    document.body.append(b);
  }
  const left = Math.max(0, SWIM_T - SW.t),
    t = `You’ll drown in ${Math.ceil(left)} s`,
    f = b.lastChild.firstChild;
  b.style.display = 'block';
  if (b.firstChild.textContent != t) b.firstChild.textContent = t;
  f.style.width = (left / SWIM_T) * 100 + '%';
  f.style.background = left < 10 ? '#ff5a4a' : left < 20 ? '#ffc61a' : '#4ab3f0';
}
// what the action button does in the water: climb into a boat, or up onto a dock or the bank
function swimOffer() {
  let b = null,
    bd = 3.4;
  for (const c of cars) {
    if (!isBoat(c) || c.forSale || c.cg || c.wreck) continue;
    const d = Math.hypot(c.x - S.x, c.z - S.z) - KINDS[c.k].l * 0.25;
    if (d < bd) {
      bd = d;
      b = c;
    }
  }
  if (b)
    return [
      `Climb into the ${KINDS[b.k].n}`,
      () => {
        S.mode = 'drive';
        S.car = b;
        S.swim = 0;
        S.yaw = S.pitch = 0;
        b.v = 0;
        hud();
      },
    ];
  const r = rideOffer();
  if (r) return r;
  const L = boatLanding({ x: S.x, z: S.z });
  if (L && !bgOnDeck(L[0], L[1]) && Math.hypot(L[0] - S.x, L[1] - S.z) < 3.4)
    return [
      'Climb out',
      () => {
        S.x = L[0];
        S.z = L[1];
        S.y = L[2];
        S.swim = 0;
        snd(260, 0.2, 'sine', 0.06);
      },
    ];
  return null;
}
// ---- standing at the barge's rail, facing the water
function overboardOffer() {
  const p = bgPartAt(S.x, S.z),
    F = bgF(p),
    [lx, lz] = bgLocal(S.x, S.z, F),
    fx = -Math.sin(S.yaw),
    fz = -Math.cos(S.yaw);
  for (const [nx, nz, d] of [
    [Math.sign(lx) || 1, 0, (lz < -30 ? 4.75 : 5.35) - Math.abs(lx)],
    [0, 1, lz > 60 ? 90 - lz : 1e9],
    [0, -1, lz < -30 ? lz + 54 : 1e9],
  ]) {
    if (d > 1.3) continue;
    const [ox, oz] = bgWorld(lx + nx * (d + 1.4), lz + nz * (d + 1.4), F),
      dx = ox - S.x,
      dz = oz - S.z;
    if ((dx * fx + dz * fz) / Math.hypot(dx, dz) < 0.6) continue; // has to be looking out at the water
    if (bgOnDeck(ox, oz) || ground(ox, oz, 2) > -1.1 || hit(ox, oz, 0.35, SWIM_Y)[2]) continue;
    return [
      'Jump overboard',
      () => {
        S.x = ox;
        S.z = oz;
        S.y = 0.2;
      },
    ];
  }
  return null;
}
