// Handbrake drifting

// ---- handbrake drifting: smoke and tire squeal while the car is sliding sideways
let dfxT = 0,
  dsqT = 0;
function driftFx(o, K, dt, hb) {
  const sl = Math.abs(o.sl),
    sp = Math.hypot(o.v, o.sl);
  dfxT -= dt;
  dsqT -= dt;
  if ((sl < 3.2 && !(hb && sp > 7)) || sp < 6) return;
  if (dsqT <= 0) {
    dsqT = 0.11;
    snd(720 + Math.random() * 260, 0.12, 'sawtooth', Math.min(0.035, 0.012 + sl * 0.003));
  }
  if (dfxT <= 0) {
    dfxT = 0.07;
    const s = Math.sin(o.h),
      c = Math.cos(o.h),
      bx = o.x - s * K.l * 0.36,
      bz = o.z - c * K.l * 0.36;
    for (const sd of [-1, 1]) puff(bx + c * sd * K.w * 0.45, o.y + 0.25, bz - s * sd * K.w * 0.45, false);
  }
}
{
  const b = document.getElementById('hb');
  if (b) {
    const on = e => {
        e.preventDefault();
        S.hbT = 1;
      },
      off = () => {
        S.hbT = 0;
      };
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointercancel', off);
    b.addEventListener('pointerleave', off);
  }
}
