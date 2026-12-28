// What you can do on foot near gangs and trucks

// ---- what you can do on foot near all this
function crimeOffer() {
  for (let i = 0; i < LOOT.length; i++) {
    const L = LOOT[i];
    if (Math.hypot(L.x - S.x, L.z - S.z) < 2.2 && L.rd)
      return [
        `Grab McGuire’s supply (${L.n})`,
        () => {
          S.rdrugs = (S.rdrugs | 0) + L.n;
          realSave();
          world.remove(L.m);
          LOOT.splice(LOOT.indexOf(L), 1);
          snd(700, 0.1);
          toast(
            LOOT.some(o => o.rd)
              ? `You have ${S.rdrugs} of McGuire’s packages. Grab the rest.`
              : `You have ${S.rdrugs} of McGuire’s package${S.rdrugs > 1 ? 's' : ''}. Take it back to The Realist on Memorial Street.`,
            3600,
          );
          hud();
        },
      ];
    if (Math.hypot(L.x - S.x, L.z - S.z) < 2.2)
      return [
        L.mx ? `Pick up drugs (${L.n})` : `Pick up ${DRUGS[L.dt || 'w'].n.toLowerCase()} (${L.n})`,
        () => {
          S.drugs += L.n;
          if (L.mx) {
            for (const t of DK_T) DK.on[t] += L.mx[t] | 0;
          } else DK.on[L.dt || 'w'] += L.n;
          drugSave();
          gangHeat(L);
          world.remove(L.m);
          LOOT.splice(LOOT.indexOf(L), 1);
          if (L.net) {
            MP.took = L.net;
            MP.lastSent = '';
          }
          snd(700, 0.1);
          toast(
            `You have ${S.drugs} package${S.drugs > 1 ? 's' : ''}. Sell them at a safe house: behind the Village Pantry, on Ridgeway Street or on High Street.`,
            3600,
          );
          hud();
        },
      ];
  }
  for (const st of STASHES) if (Math.hypot(st.x - S.x, st.z - S.z) < 3.2) return [st.n, () => stashUI(st)];
  if (TRK && TRK.st == 'down') {
    const [rx, rz] = truckRear();
    if (Math.hypot(rx - S.x, rz - S.z) < 3.4) return ['Crack the back doors', crackTruck];
  }
  return null;
}
function crimeTick(dt) {
  rbTick();
  try {
    radTick(dt);
  } catch (e) {
    console.warn('radio', e);
  }
  if (S.mode == 'title') return;
  if (!STASH && D && D.b) stashInit();
  gangTick();
  bikeTick();
  tagTick();
  objTick();
  try {
    repTick(dt);
  } catch (e) {
    console.warn('rep', e);
  }
  try {
    boatsTick(dt);
  } catch (e) {}
  try {
    bargeTick(dt);
  } catch (e) {
    console.warn('barge', e);
  }
  try {
    bhTick(dt);
  } catch (e) {
    console.warn('bh', e);
  }
  wreckTick(dt);
  try {
    peerEngines(dt);
    ambTick(dt);
  } catch (e) {}
  truckTick(dt);
  foeTick(dt);
  stamTick(dt);
  alarmTick(dt);
  hotTick(dt);
  try {
    realTick(dt);
  } catch (e) {
    console.warn('realist', e);
  }
  try {
    invTick(dt);
    crewTick(dt);
    crewVhTick();
    try {
      crewClockTick(dt);
      aidTick(dt);
      copGhosts(dt);
    } catch (e) {
      console.warn('sync', e);
    }
    heistTick(dt);
    vtTick(dt);
    wzTick(dt);
    hmUpdate(dt);
  } catch (e) {
    console.warn('heist', e);
  }
}
