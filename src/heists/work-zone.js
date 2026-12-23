// The US 52 work zone and its drill

// ---- US 52 work zone: the road crew's job box holds the heavy-duty drill for the Village Hall job
const WZ = { x: -405, z: 136, dx: -0.31, dz: -0.95, crew: [], on: 0, al: 0, t: 0 };
WZ.r = Math.atan2(WZ.dx, WZ.dz);
function wzP(a, o) {
  return [WZ.x + WZ.dx * a + -WZ.dz * o, WZ.z + WZ.dz * a + WZ.dx * o];
} // a along the road, o out to the east shoulder
function wzBuild() {
  const q = new G(),
    put = (a, o, fn) => {
      const [x, z] = wzP(a, o),
        y = tri(x, z);
      fn(tf(x, y, z, WZ.r), x, y, z);
    };
  // orange barrels along the shoulder edge
  for (let a = -26; a <= 26; a += 4)
    put(a, 7.6, f => {
      q.box(f, 0, 0, 0, 0.62, 0.95, 0.62, '#e2570f');
      q.box(f, 0, 0.22, 0, 0.64, 0.12, 0.64, '#f4f2ec');
      q.box(f, 0, 0.55, 0, 0.64, 0.12, 0.64, '#f4f2ec');
      q.box(f, 0, -0.05, 0, 0.8, 0.08, 0.8, '#222');
    });
  // ROAD WORK AHEAD signs at both ends
  for (const a of [-42, 42])
    put(a, 8.6, (f, x, y, z) => {
      q.box(f, -0.5, 0, 0, 0.08, 1.6, 0.08, '#ccc');
      q.box(f, 0.5, 0, 0, 0.08, 1.6, 0.08, '#ccc');
      for (const s of [1, -1]) {
        const m = sign(
          world,
          ['ROAD', 'WORK', 'AHEAD'],
          x,
          y + 2.1,
          z,
          WZ.r + (a > 0 ? 0 : PI) + (s < 0 ? PI : 0),
          1.5,
          1.5,
          { bg: '#f28c18', fg: '#111', em: 0.25 },
        );
        m.rotation.z = PI / 4;
        m.rotation.z = 0;
      }
    });
  // crew pickup
  put(6, 10.6, (f, x, y, z) => {
    const m = carMesh('pickup', '#ecebe6');
    m.position.set(x, y + 0.06, z);
    m.rotation.y = WZ.r;
    world.add(m);
    addOBB(x, z, WZ.r, 1, 2.7, y - 2, y + 3);
    const lb = new G();
    lb.box(tf(0, 0, 0, 0), 0, 1.42, -0.1, 1.2, 0.14, 0.3, '#f2a900');
    const l = lb.mesh(mat);
    l.position.copy(m.position);
    l.rotation.y = WZ.r;
    world.add(l);
  });
  // job box with the drill on top
  put(-4, 11.6, (f, x, y, z) => {
    q.box(f, 0, 0, 0, 1.7, 1.05, 0.95, '#f2a900');
    q.box(f, 0, 1.05, 0, 1.75, 0.08, 1, '#c98400');
    q.box(f, 0, 0.6, -0.49, 0.3, 0.2, 0.04, '#333');
    addOBB(x, z, WZ.r, 0.85, 0.5, y - 1, y + 1.1);
    const d = new G(),
      g = tf(0, 0, 0, 0);
    d.box(g, 0, 0, 0, 0.42, 0.22, 0.16, '#f2c200');
    d.box(g, -0.1, -0.22, 0, 0.12, 0.24, 0.14, '#1b1b1d');
    d.box(g, 0.27, 0.02, 0, 0.16, 0.07, 0.07, '#888');
    d.box(g, -0.05, 0.05, -0.1, 0.08, 0.08, 0.04, '#1b1b1d');
    const dm = d.mesh(mat);
    dm.position.set(x, y + 1.32, z);
    dm.rotation.y = WZ.r + 0.5;
    world.add(dm);
    WZ.drill = dm;
    WZ.box = { x, z };
  });
  // light tower
  put(-15, 11, f => {
    q.box(f, 0, 0, 0, 1.4, 0.8, 2.4, '#f2c200');
    q.box(f, 0, 0.8, 0, 0.14, 5.2, 0.14, '#9aa0a6');
    q.box(f, 0, 5.8, 0, 1.8, 0.7, 0.2, '#333');
    for (const x of [-0.5, 0.5]) q.box(f, x, 5.9, 0.11, 0.6, 0.4, 0.02, '#fff6c8');
  });
  // mini excavator and a gravel pile
  put(17, 11.5, f => {
    q.box(f, -0.6, 0, 0, 0.45, 0.5, 2.4, '#222');
    q.box(f, 0.6, 0, 0, 0.45, 0.5, 2.4, '#222');
    q.box(f, 0, 0.5, 0, 1.6, 1.1, 1.8, '#f2a900');
    q.box(f, 0.35, 1.6, -0.2, 0.8, 1, 1, '#2b3a42');
    q.box(f, -0.4, 1.2, 1.2, 0.2, 0.2, 1.6, '#f2a900');
    q.box(f, -0.4, 0.4, 2.1, 0.5, 0.4, 0.5, '#444');
  });
  put(21, 12.2, f => {
    q.box(f, 0, 0, 0, 3, 0.5, 2.4, '#8b8378');
    q.box(f, 0, 0.5, 0, 2, 0.5, 1.6, '#958d82');
    q.box(f, 0, 1, 0, 1, 0.35, 0.8, '#9e968b');
  });
  world.add(q.mesh(mat));
}
function giveHammer(f) {
  f.wpn = 'hammer';
  f.dmg = 14;
  const q = new G(),
    ff = tf(0, 0, 0, 0);
  q.box(ff, 0, -0.72, 0.24, 0.05, 0.05, 0.42, '#8a5a33');
  q.box(ff, 0, -0.72, 0.47, 0.2, 0.1, 0.1, '#555');
  f.m.arm.add(q.mesh(mat));
}
const WZC = [
  [-2, 10, 2.4],
  [10, 12.6, -1.2],
  [-10, 9.4, 0.9],
];
function wzSpawn() {
  wzClear();
  const C = { shirt: '#f26a10', hat: '#f4f2ec' };
  for (const [a, o, h] of WZC) {
    const [x, z] = wzP(a, o),
      f = addFoe(x, z, { x, z }, { gang: { n: 'Road crew' }, yelled: 1 }, false, false, C);
    f.st = 'patrol';
    f.loot = 0;
    f.hg = 0;
    f.h = WZ.r + h;
    f.h0 = f.h;
    foePlace(f);
    giveHammer(f);
    f.sg = 'wz';
    f.si = WZ.crew.length;
    WZ.crew.push(f);
  }
  WZ.on = 1;
  WZ.al = 0;
}
function wzClear() {
  for (const f of WZ.crew) if (FOES.includes(f)) foeRemove(f);
  WZ.crew = [];
  WZ.on = 0;
}
function wzAngry(why) {
  if (WZ.al) return;
  WZ.al = 1;
  for (const f of WZ.crew)
    if (f.st != 'ko') {
      f.st = 'chase';
      f.post = { x: WZ.box.x, z: WZ.box.z };
    }
  if (why) toast(why, 3200);
}
function wzTick(dt) {
  if (!WZ.box) return;
  if (WZ.drill) WZ.drill.visible = !!(H.job && !H.drill);
  const d = Math.hypot(S.x - WZ.box.x, S.z - WZ.box.z);
  if (!WZ.on) {
    if (d < 230) wzSpawn();
    return;
  }
  if (d > 320) {
    wzClear();
    return;
  }
  WZ.t += dt;
  for (const f of WZ.crew) {
    if (f.st == 'patrol') {
      if (!f.msm) {
        f.h = f.h0 + Math.sin(WZ.t * 0.5 + f.h0) * 0.5;
        foePlace(f);
      }
      if (f.hp < f.max) wzAngry('The road crew comes at you with hammers!');
    }
  }
}
function wzOffer() {
  if (!WZ.box || !H.job || H.drill || Math.hypot(S.x - WZ.box.x, S.z - WZ.box.z) > 2.6) return null;
  return [
    'Steal the drill',
    () => {
      H.drill = 1;
      H.dhot = 1;
      heistSave();
      snd(520, 0.12);
      S.hw = 1;
      S.hwMark = 1;
      setWanted(Math.max(1, S.wanted), '“Hey! That’s our drill!” The road crew called it in.');
      wzAngry();
      setTimeout(() => toast('Lose the sheriff to keep the drill. Get busted and it’s gone.', 3600), 2400);
      hud();
    },
  ];
}
