// The loud barge job's ending: the tow ties up at the coal dock and a gangplank goes down

// ---- once whoever has the wheel gets it close, the tow lines itself up off the dock and slides in sideways.
// Every game in the crew plays the same move to the same spot, so it doesn't matter who was steering.
const TIE_IN = 10.6, // how far the tow's middle ends up from the dock's middle (hull to dock: a stride)
  TIE_OFF = 25;
function tiePose(off) {
  const c = Math.cos(FENCE.hd),
    s = Math.sin(FENCE.hd);
  return { x: FENCE.x - c * off - s * 60, z: FENCE.z + s * off - c * 60, h: FENCE.hd };
}
function bfTieGo(mine) {
  if (!BF.on || BF.tie) return;
  const a = { x: BG.T.x, z: BG.T.z, h: BG.T.h },
    b = tiePose(TIE_OFF),
    turn = Math.abs(Math.atan2(Math.sin(b.h - a.h), Math.cos(b.h - a.h)));
  BF.tie = { t: 0, a, d1: clamp(Math.max(Math.hypot(b.x - a.x, b.z - a.z) / 5.5, turn / 0.09), 4, 20), d2: 6 };
  BF.thr = 0;
  BG.free = 1;
  if (mine && crewOn()) crewEv('bfy', 1);
  snd(150, 0.9, 'sawtooth', 0.08);
  toast('The fence’s men have a line on you. Hang on: the tow is coming in to the dock.', 4200);
}
// moves the tow; called instead of steering while it's tying up
function bfTieMove(dt) {
  const Q = BF.tie,
    T0 = BG.T;
  if (Q.done) return;
  Q.t += dt;
  const ease = u => u * u * (3 - 2 * u),
    p1 = tiePose(TIE_OFF),
    p2 = tiePose(TIE_IN);
  if (Q.t < Q.d1) {
    const k = ease(Q.t / Q.d1);
    T0.x = lerp(Q.a.x, p1.x, k);
    T0.z = lerp(Q.a.z, p1.z, k);
    T0.h = Q.a.h + Math.atan2(Math.sin(p1.h - Q.a.h), Math.cos(p1.h - Q.a.h)) * k;
    return;
  }
  const k = ease(Math.min(1, (Q.t - Q.d1) / Q.d2));
  T0.x = lerp(p1.x, p2.x, k);
  T0.z = lerp(p1.z, p2.z, k);
  T0.h = p2.h;
  if (Q.t < Q.d1 + Q.d2) return;
  Q.done = 1;
  if (S.mode == 'helm') helmOut();
  snd(90, 0.5, 'square', 0.14);
  setTimeout(() => snd(240, 0.25, 'square', 0.08), 350);
  if (BF.helm === MP.sid || !crewMember()) bfArrive();
  if (BF.on)
    bfBig(
      `Tied up at the coal dock. The gangplank’s down.<div style="font-size:15px;font-weight:700">${bfHot() ? (BF.gtw ? 'Get to the armored SUV and lose the cops!' : 'Get ashore and lose the cops!') : 'Your cut is on the way.'}</div>`,
      6500,
    );
}
// out of the pilothouse and onto the deck
function helmOut() {
  const [x, z] = bgWorld(0, -36.6);
  S.mode = 'walk';
  S.x = x;
  S.z = z;
  S.y = BGD;
  S.yaw = BG.T.h + PI;
}
// ---- the gangplank: down once the tow is tied up (on the inside-man run the barge stops right against the dock, so it needs none)
const PLANK = { m: null, z: 1.7, w: 0.95, x0: -6.1, x1: -3.6 };
const plankDown = () => !!(BF.on && FENCE.fr && BF.tie && BF.tie.done);
const plankY = lx => lerp(BGD + 0.36, FENCE.y + 0.12, clamp((lx - PLANK.x0) / (PLANK.x1 - PLANK.x0), 0, 1));
(window.WALKS = window.WALKS || []).push((x, z) => {
  if (!PLANK.m) return -1e9;
  const dx = x - FENCE.x,
    dz = z - FENCE.z,
    c = Math.cos(FENCE.hd),
    s = Math.sin(FENCE.hd),
    lx = dx * c - dz * s,
    lz = dx * s + dz * c;
  return lx > PLANK.x0 && lx < PLANK.x1 && Math.abs(lz - PLANK.z) < PLANK.w ? plankY(lx) : -1e9;
});
function plankTick() {
  const on = plankDown();
  if (on == !!PLANK.m) return;
  if (!on) {
    world.remove(PLANK.m);
    PLANK.m = null;
    return;
  }
  const q = new G(),
    f = FENCE.fr,
    { x0, x1, z, w } = PLANK,
    a = plankY(x0),
    b = plankY(x1),
    N = 8,
    P = (u, zz, y) => f(lerp(x0, x1, u), lerp(a, b, u) + y, zz);
  for (let i = 0; i < N; i++) {
    const u = i / N,
      v = (i + 0.9) / N,
      k = i % 2 ? '#b08a55' : '#a07a48';
    q.quad(P(u, z + w, 0), P(v, z + w, 0), P(v, z - w, 0), P(u, z - w, 0), k);
  }
  for (const s of [-1, 1]) {
    const e = z + s * w;
    q.quad(P(0, e, 0.02), P(1, e, 0.02), P(1, e, -0.12), P(0, e, -0.12), '#6b4f2c');
    q.quad(P(0, e, -0.12), P(1, e, -0.12), P(1, e, 0.02), P(0, e, 0.02), '#6b4f2c');
    // handrails
    for (const [y0, y1] of [
      [0.92, 0.99],
      [0.5, 0.55],
    ]) {
      q.quad(P(0, e, y0), P(1, e, y0), P(1, e, y1), P(0, e, y1), '#f2c200');
      q.quad(P(0, e, y1), P(1, e, y1), P(1, e, y0), P(0, e, y0), '#f2c200');
    }
    for (const u of [0.02, 0.5, 0.98]) {
      const [px, py, pz] = P(u, e, 0);
      q.box(tf(px, py, pz, FENCE.hd), 0, 0, 0, 0.06, 1, 0.06, '#f2c200');
    }
  }
  PLANK.m = q.mesh(mat);
  world.add(PLANK.m);
}
// what to do once it's tied up
function bfTieNext() {
  if (!BF.tie) return null;
  if (!BF.tie.done) return { x: FENCE.x, z: FENCE.z, t: 'Hang on. The tow is coming in to the coal dock.' };
  if (bfAboard()) {
    const p = FENCE.fr(PLANK.x1, 0, PLANK.z);
    return { x: p[0], z: p[2], t: 'You’re tied up at the coal dock. Cross the gangplank to get ashore.' };
  }
  const g = BF.gtw;
  if (S.wanted > 0 && S.mode == 'walk' && g && cars.includes(g) && !g.wreck)
    return { x: g.x, z: g.z, t: 'Get to the armored SUV and lose the cops to get paid.' };
  return {
    x: FENCE.x,
    z: FENCE.z,
    t:
      S.wanted > 0
        ? 'The fence has the box. Lose the cops to get paid.'
        : bfHot()
          ? 'The fence has the box. Wait for your crew to lose the cops.'
          : 'The fence has the box. Your cut is on the way.',
  };
}
// the barge is about to go away: nobody left standing on it ends up in the river
function bfAshore() {
  if (S.mode != 'walk' || S.place || !BG.on || !bgOnDeck(S.x, S.z)) return;
  if (FENCE.fr && Math.hypot(S.x - FENCE.x, S.z - FENCE.z) < 160) {
    const p = FENCE.fr(-0.5 + Math.random() * 1.5, 0, Math.random() * 6 - 3);
    S.x = p[0];
    S.z = p[2];
    S.y = FENCE.y + 0.05;
    return;
  }
  const p = shoreNear(S.x, S.z);
  if (!p) return;
  S.x = p[0];
  S.z = p[1];
  S.y = ground(p[0], p[1]);
}
