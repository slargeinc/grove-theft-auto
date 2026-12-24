// Sun, night and fog colors

// ---- light
const KF = [
  [0, '#0b1426', '#1a2740', 0.12, 0.35],
  [5.5, '#1c2a4a', '#5a5468', 0.15, 0.45],
  [7, '#6b9ac4', '#f0c49a', 1.2, 0.9],
  [10, '#4f8fc9', '#c8dbe4', 2.3, 1.9],
  [16, '#5a94c8', '#d4dbd6', 2.1, 1.8],
  [18.5, '#4a5f92', '#f0a070', 1.1, 0.8],
  [20, '#18233f', '#3d3f5e', 0.15, 0.5],
  [24, '#0b1426', '#1a2740', 0.12, 0.35],
];
const cA = new T.Color(),
  cB = new T.Color();
function light() {
  let i = 0;
  while (KF[i + 1][0] < S.t) i++;
  const a = KF[i],
    b = KF[i + 1],
    f = (S.t - a[0]) / (b[0] - a[0]);
  skyU.a.value.set(a[1]).lerp(cA.set(b[1]), f);
  skyU.b.value.set(a[2]).lerp(cB.set(b[2]), f);
  scene.fog.color.copy(skyU.b.value);
  const si = lerp(a[3], b[3], f);
  sun.intensity = si;
  hemi.intensity = lerp(a[4], b[4], f);
  const an = clamp((S.t - 6) / 13, 0.06, 0.94) * PI,
    night = si < 0.6;
  sun.color.set((S.t > 17 && S.t < 19.5) || (S.t < 7.5 && S.t > 6) ? '#ffc890' : night ? '#9fb4e0' : '#fff6e8');
  const sx = S.mode == 'in' ? 0 : S.x,
    sz = S.z;
  sun.target.position.set(sx, S.y, sz);
  sun.position.set(sx + Math.cos(an) * 170, S.y + Math.sin(an) * 150 + 25, sz + 70);
  winMat.emissiveIntensity = night ? 0.9 : 0;
  head.intensity = night && S.mode == 'drive' ? 160 : 0;
  if (S.car) {
    const o = S.car,
      s = Math.sin(o.h),
      c = Math.cos(o.h);
    head.position.set(o.x + s * 2, o.y + (KINDS[o.k].hy || 1), o.z + c * 2);
    head.target.position.set(o.x + s * 22, o.y, o.z + c * 22);
  }
  if (S.mode == 'in') {
    scene.fog.near = 100;
    scene.fog.far = 900;
  } else {
    scene.fog.near = 260;
    scene.fog.far = night ? 1100 : 1700;
  }
}
