// Shared time of day and shared cop cars

// ---- shared clock for crews: the leader's time of day applies to everyone in the crew
// clockSkip: sleeping / napping / waiting. Crew members can't move the clock; the leader's skips go out to the crew with a reason
function clockSkip(t, why) {
  t = ((t % 24) + 24) % 24;
  try {
    if (crewMember()) {
      const L = leadPeer();
      toast(`Your crew runs on ${L ? clean(nameOf(L)) : 'your leader'}’s clock. Only they can skip time.`, 3200);
      return false;
    }
  } catch (e) {}
  S.t = t;
  try {
    if (crewLeader()) {
      CR.ctw = { n: Date.now() % 1e9, w: why || 'skipped ahead' };
      MP.lastSent = '';
    }
  } catch (e) {}
  return true;
}
let clockFadeEl = null;
function clockFade(fn) {
  if (!clockFadeEl) {
    clockFadeEl = document.createElement('div');
    clockFadeEl.style.cssText =
      'position:fixed;inset:0;background:#05070c;opacity:0;pointer-events:none;z-index:30;transition:opacity .4s';
    document.body.append(clockFadeEl);
  }
  clockFadeEl.style.opacity = '1';
  setTimeout(() => {
    fn();
    setTimeout(() => {
      clockFadeEl.style.opacity = '0';
    }, 150);
  }, 420);
}
function crewClockTick(dt) {
  if (!crewMember()) return;
  const L = leadPeer();
  if (!L || !L.presence) return;
  const pr = L.presence,
    ct = pr.ct;
  if (typeof ct != 'number') return;
  const d = ((((ct - S.t) % 24) + 36) % 24) - 12,
    nm = clean(nameOf(L)),
    why = pr.cw && pr.cw.n !== CR.cwN ? pr.cw.w : null;
  if (pr.cw) CR.cwN = pr.cw.n;
  if (Math.abs(d) > 0.75) {
    if (CR.ctBusy) return;
    CR.ctBusy = 1;
    const first = !CR.ctSeen;
    clockFade(() => {
      S.t = ct;
      hud();
      CR.ctBusy = 0;
      toast(
        first
          ? `You’re on ${nm}’s clock now. It’s ${clock()}.`
          : `${nm} ${why || 'skipped ahead'}. It’s now ${clock()} for the whole crew.`,
        3800,
      );
    });
  } else if (Math.abs(d) > 0.04) S.t = (S.t + d * Math.min(1, dt * 0.6) + 24) % 24;
  CR.ctSeen = 1;
}
// ---- your crew sees your cop cars and roadblocks (and you see theirs), lights flashing; your car bumps into them like real cars
const GHC = [],
  GHM = new Map();
function copGhosts(dt) {
  const seen = new Set(),
    now = performance.now(),
    lit = ((now / 180) | 0) % 2;
  GHC.length = 0;
  if (MP.peers && (crewOn() || S.mode == 'ride'))
    for (const p of MP.peers.values()) {
      const pr = p.presence;
      if (
        !pr ||
        !pr.sid ||
        !Array.isArray(pr.cp) ||
        !(crewHas(p) || (S.mode == 'ride' && S.ride && S.ride.sid === pr.sid))
      )
        continue;
      seen.add(pr.sid);
      let L = GHM.get(pr.sid);
      if (!L) {
        L = [];
        GHM.set(pr.sid, L);
      }
      const want = pr.cp.slice(0, 8);
      while (L.length > want.length) {
        const g = L.pop();
        world.remove(g.m);
      }
      while (L.length < want.length) {
        const m = copMesh();
        world.add(m);
        L.push({ m, k: 'sedan', x: want[L.length][0], z: want[L.length][1], h: want[L.length][2], y: 0, ghost: 1 });
      }
      for (let i = 0; i < want.length; i++) {
        const g = L[i],
          [x, z, h, b] = want[i],
          k = Math.min(1, dt * 8);
        {
          const ii = want[i][4] ? 1 : 0;
          if ((g.int | 0) != ii) {
            world.remove(g.m);
            g.m = ii ? interceptorMesh() : copMesh();
            world.add(g.m);
            g.int = ii;
          }
        }
        if (Math.hypot(x - g.x, z - g.z) > 40) {
          g.x = x;
          g.z = z;
          g.h = h;
        } else {
          g.x += (x - g.x) * k;
          g.z += (z - g.z) * k;
          g.h += Math.atan2(Math.sin(h - g.h), Math.cos(h - g.h)) * k;
        }
        g.y = ground(g.x, g.z);
        place(g);
        const l = g.m.userData.lights;
        if (l) l.visible = !!lit || !!b;
        GHC.push(g);
      }
    }
  for (const [sid, L] of GHM)
    if (!seen.has(sid)) {
      for (const g of L) world.remove(g.m);
      GHM.delete(sid);
    }
}
