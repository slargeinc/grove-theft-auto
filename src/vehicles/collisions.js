// The truck's silent alarm, and car-to-car collisions

// ---- armored truck silent alarm: 30 seconds before the sheriff gets the call (or right away once you start drilling)
function alarmTick(dt) {
  let el = document.getElementById('salarm');
  const on = TRK && TRK.alarmT > 0;
  if (on) {
    TRK.alarmT -= dt;
    if (TRK.alarmT <= 0) {
      TRK.alarmT = 0;
      setWanted(Math.max(2, S.wanted), 'Dispatch got the call. The sheriff is on the way!');
    }
  }
  if (!el) {
    el = document.createElement('div');
    el.id = 'salarm';
    el.style.cssText =
      'position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 14px);transform:translateX(-50%);z-index:6;pointer-events:none;padding:8px 14px;border-radius:10px;background:#7a1214;color:#fff;font:900 16px Overpass,Arial,sans-serif;box-shadow:0 2px 8px #0006;display:none';
    document.body.append(el);
  }
  if (TRK && TRK.alarmT > 0) {
    el.style.display = 'block';
    const s = Math.ceil(TRK.alarmT);
    el.textContent = `Silent alarm · sheriff called in 0:${String(s).padStart(2, '0')}`;
  } else el.style.display = 'none';
}

// ---- car-vs-car collisions use each car's real footprint (a rotated box), not a circle
function carPen(a, Ka, b) {
  const Kb = KINDS[b.k] || KINDS.sedan,
    dx = a.x - b.x,
    dz = a.z - b.z;
  if (dx * dx + dz * dz > ((Ka.l + Kb.l) / 2 + 0.5) ** 2) return null;
  const ha = a.h,
    hb = b.h != null ? b.h : b.m ? b.m.rotation.y : 0,
    A = [
      [Math.sin(ha), Math.cos(ha), Ka.l / 2],
      [Math.cos(ha), -Math.sin(ha), Ka.w / 2],
    ],
    B = [
      [Math.sin(hb), Math.cos(hb), Kb.l / 2],
      [Math.cos(hb), -Math.sin(hb), Kb.w / 2],
    ];
  let best = 1e9,
    bx = 0,
    bz = 0;
  for (const ax of [A[0], A[1], B[0], B[1]]) {
    const nx = ax[0],
      nz = ax[1],
      ra = A[0][2] * Math.abs(A[0][0] * nx + A[0][1] * nz) + A[1][2] * Math.abs(A[1][0] * nx + A[1][1] * nz),
      rb = B[0][2] * Math.abs(B[0][0] * nx + B[0][1] * nz) + B[1][2] * Math.abs(B[1][0] * nx + B[1][1] * nz),
      dd = dx * nx + dz * nz,
      ov = ra + rb - Math.abs(dd);
    if (ov <= 0) return null;
    if (ov < best) {
      best = ov;
      const sg = dd < 0 ? -1 : 1;
      bx = nx * sg * ov;
      bz = nz * sg * ov;
    }
  }
  return [bx, bz];
}
