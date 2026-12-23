// Generic shop interiors: walking in and out

// ---- interiors
let RM = null;
function enter(id) {
  if (id == 'home') {
    homeEnter();
    boardAdd();
    return;
  }
  if (id == 'church') {
    churchEnter();
    return;
  }
  if (id == 'monitor') {
    monitorEnter();
    return;
  }
  if (id == 'wades') {
    wadesEnter();
    return;
  }
  const pl = P[id];
  S.place = id;
  S.mode = 'in';
  room.clear();
  const q = new G(),
    W = {
      freez: [13, 14],
      giov: [13, 15],
      wendys: [12, 13],
      subway: [10, 12],
      speedway: [17, 13],
      clarks: [14, 12],
      dollar: [22, 20],
    }[id],
    [w, d] = W,
    f = tf(0, 0, 0, 0),
    obs = [],
    seats = [];
  RM = { w, d, obs, seats };
  const th = {
    freez: {
      fl: ['#8c8c88', '#77777a'],
      wa: '#b3262b',
      wl: '#c9c9c6',
      ce: ['#7d2426', '#151a1b'],
      ct: '#7a3a30',
      tp: '#d2363c',
      ch: '#d2363c',
      tb: '#6e7173',
    },
    giov: {
      fl: ['#3a3834', '#45413a'],
      wa: '#9a5a2e',
      wl: '#a83a34',
      ce: ['#d9d4c8', '#d4cfc2'],
      ct: '#4c3020',
      tp: '#2b1d15',
      ch: '#8d2a2c',
      tb: '#9a7a4e',
    },
    wendys: {
      fl: ['#a89f92', '#9c9385'],
      wa: '#7d5238',
      wl: '#e6dccb',
      ce: ['#efece5', '#e9e6df'],
      ct: '#8d2f2a',
      tp: '#444',
      ch: '#a5312c',
      tb: '#8a6846',
    },
    subway: {
      fl: ['#b9b2a4', '#aaa395'],
      wa: '#2d6b43',
      wl: '#efe6c8',
      ce: ['#efece5', '#e9e6df'],
      ct: '#2d6b43',
      tp: '#ddd',
      ch: '#2d6b43',
      tb: '#c8ad6c',
    },
  }[id] || {
    fl: ['#d9d6ce', '#cfcbc2'],
    wa: id == 'speedway' ? '#c3262f' : id == 'clarks' ? '#2a5aa5' : '#c9232c',
    wl: '#ece9e1',
    ce: ['#f3f1ec', '#eceae4'],
    ct: '#8f8a80',
    tp: '#444',
    ch: '#444',
    tb: '#999',
  };
  const H = 3.1;
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const x = -w / 2 + i,
        z = -d / 2 + j,
        e = (i + j) % 2;
      q.quad([x, 0, z + 1], [x + 1, 0, z + 1], [x + 1, 0, z], [x, 0, z], th.fl[e]);
      q.quad(
        [x, H, z],
        [x + 1, H, z],
        [x + 1, H, z + 1],
        [x, H, z + 1],
        id == 'freez' ? th.ce[(i * 7 + j * 3) % 2] : th.ce[e],
      );
    }
  q.box(f, 0, 0, -d / 2 - 0.1, w, H, 0.2, id == 'freez' ? '#b9bcbd' : th.wl);
  for (const s of [-1, 1]) {
    q.box(f, s * (w / 2 + 0.1), 0, 0, 0.2, H, d, th.wl);
    q.box(f, s * (w / 2), 0, 0, 0.08, 1, d, th.wa);
  }
  for (const s of [-1, 1]) {
    q.box(f, s * (w / 4 + 0.5), 0, d / 2 + 0.1, w / 2 - 1, H, 0.2, th.wl);
    q.box(f, s * (w / 4 + 0.5), 0, d / 2, w / 2 - 1, 1, 0.08, th.wa);
  }
  q.box(f, 0, 2.3, d / 2 + 0.1, 2, 0.9, 0.2, th.wl);
  q.box(f, 0, 0, d / 2 + 0.16, 2, 2.3, 0.1, '#a9cfe0');
  q.box(f, 0, 0, d / 2 + 0.08, 0.08, 2.3, 0.08, '#555');
  const add = (x, z, ww, dd) => obs.push([x, z, ww / 2 + 0.3, dd / 2 + 0.3]);
  const cz = -d / 2 + 2.6,
    store = pl.k == 'store',
    cx = store ? -w / 2 + 3 : 0,
    cw = store ? 4.4 : w - 2.6;
  q.box(f, cx, 0, cz, cw, 1.02, 0.8, th.ct);
  q.box(f, cx, 1.02, cz, cw + 0.1, 0.06, 0.95, th.tp);
  add(cx, cz, cw, 0.9);
  if (id == 'freez') for (let y = 0.15; y < 1; y += 0.22) q.box(f, cx, y, cz + 0.41, cw, 0.03, 0.02, '#4a221c');
  q.box(f, cx + 1.2, 1.08, cz, 0.5, 0.3, 0.4, '#2b2f33');
  q.box(f, 0, 0.0, -d / 2 + 0.45, w - 0.6, 0.9, 0.7, '#b5b8ba');
  for (let i = 0; i < 4; i++) {
    const x = -w / 2 + 1.5 + (i * (w - 3)) / 3.2;
    q.box(f, x, 0.9, -d / 2 + 0.45, 0.8, 0.7, 0.5, ['#33373a', '#8e2a2c', '#9aa0a3', '#3a3f44'][i]);
  }
  const ck = person(id == 'freez' ? '#d2363c' : id == 'giov' ? '#7d1f25' : th.wa, '#2b2320');
  ck.position.set(cx - 0.4, 0, cz - 1);
  room.add(ck);
  RM.clerk = ck;
  RM.cx = cx;
  RM.cz = cz;
  if (id == 'freez')
    try {
      kpPlace();
    } catch (e) {
      console.warn('kingpin', e);
    }
  {
    const half = Math.ceil(pl.m.length / 2),
      bw = Math.min(cw, 5.4) / 2;
    for (const k of [0, 1])
      sign(
        room,
        pl.m.slice(k * half, (k + 1) * half).map(m => m[0].replace(/ \(.*/, '') + '  $' + m[1].toFixed(2)),
        cx + (k - 0.5) * bw,
        2.35,
        -d / 2 + 0.12,
        0,
        bw,
        1.25,
        {
          bg: id == 'freez' ? '#f3d935' : id == 'giov' ? '#2b1d15' : '#23282b',
          fg: id == 'freez' ? '#7a1518' : '#fff',
          al: 'left',
          em: 0.35,
        },
      );
  }
  if (id == 'freez') {
    sign(room, ['HOME COOKED', 'MEALS'], cx + 4.1, 2.25, -d / 2 + 0.12, 0, 2.2, 1.1, {
      bg: '#2b1d15',
      fg: '#f3d935',
      em: 0.3,
    });
    sign(room, 'FAMOUS FOOTLONGS', -w / 2 + 0.06, 2.4, 1, PI / 2, 6, 0.7, { bg: '#c4232b', fg: '#f3d935', em: 0.25 });
  }
  if (id == 'giov') {
    for (const [z, t] of [
      [-1, 'PIZZA'],
      [2, 'PASTA'],
      [5, 'SUBS'],
    ])
      sign(room, t, w / 2 - 0.06, 1.9, z, -PI / 2, 1.3, 0.9, { bg: '#e7d3a8', fg: '#8d2a2c', bd: '#2b1d15' });
    sign(room, 'GO HORNETS', -w / 2 + 0.06, 2, 1, PI / 2, 2.2, 0.7, { bg: '#1d1a18', fg: '#e9e2d2', bd: '#6b4a2e' });
  }
  sign(room, 'EXIT', 0, 2.65, d / 2 - 0.05, PI, 0.8, 0.28, { bg: '#b3202a', fg: '#fff', em: 0.8 });
  if (store) {
    const C = ['#c8202c', '#f0b41c', '#22456e', '#3c7a3c', '#e8e6e0', '#8a3f8a', '#e2703a'];
    for (let x = -w / 2 + 3; x < w / 2 - 2.5; x += 3.2) {
      const l = d - 8.5;
      q.box(f, x, 0, 1.6, 0.9, 0.2, l, '#777');
      for (let y = 0.25; y < 1.5; y += 0.45) {
        q.box(f, x, y - 0.04, 1.6, 0.95, 0.04, l, '#999');
        for (let z = 1.6 - l / 2 + 0.2; z < 1.6 + l / 2 - 0.1; z += 0.32)
          for (const s of [-0.24, 0.24]) q.box(f, x + s, y, z, 0.3, 0.2 + rnd() * 0.14, 0.24, C[(rnd() * 7) | 0]);
      }
      add(x, 1.6, 0.9, l);
    }
    for (let x = -w / 2 + 6.2; x < w / 2 - 0.6; x += 1.15) {
      q.box(f, x, 0, -d / 2 + 0.4, 1.1, 2.2, 0.7, '#22282c');
      q.box(f, x, 0.15, -d / 2 + 0.76, 1, 1.9, 0.04, '#9fc4d2');
      for (let y = 0.3; y < 1.9; y += 0.4)
        for (let k = -0.36; k < 0.4; k += 0.18) q.box(f, x + k, y, -d / 2 + 0.8, 0.11, 0.28, 0.05, C[(rnd() * 7) | 0]);
    }
  } else
    for (const s of [-1, 1])
      for (let z = -d / 2 + 5.6; z < d / 2 - 1.8; z += 2.7) {
        const x = s * (w / 2 - 2.1),
          booth = id == 'freez' ? s < 0 : id != 'giov';
        q.box(f, x, 0.72, z, 1.9, 0.06, 1, booth && id == 'freez' ? '#2a56a8' : th.tb);
        q.box(f, x, 0, z, 0.2, 0.72, 0.2, '#222');
        q.box(f, x + 0.3, 0.78, z, 0.16, 0.2, 0.12, '#d2363c');
        add(x, z, 2, 1.1);
        for (const t of [-1, 1]) {
          if (booth) {
            q.box(f, x, 0, z + t * 0.95, 1.9, 0.45, 0.5, th.ch);
            q.box(f, x, 0.45, z + t * 1.15, 1.9, 0.65, 0.14, id == 'freez' ? '#2a56a8' : th.ch);
          } else
            for (const u of [-0.5, 0.5]) {
              q.box(f, x + u, 0.42, z + t * 0.85, 0.42, 0.06, 0.42, th.ch);
              q.box(f, x + u, 0.45, z + t * 1.04, 0.42, 0.6, 0.05, '#1d1a18');
              q.box(f, x + u, 0, z + t * 0.85, 0.34, 0.42, 0.34, '#1d1a18');
            }
        }
        seats.push([x - s * 1.3, z]);
      }
  room.add(q.mesh(mat, 0, 0));
  const l1 = new T.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.5);
  room.add(l1);
  for (const [x, z] of [
    [0, -d / 5],
    [0, d / 4],
  ]) {
    const p = new T.PointLight(0xffe6c0, id == 'giov' ? 14 : 22, 18, 1.4);
    p.position.set(x, 2.8, z);
    room.add(p);
    const t = new T.Mesh(new T.BoxGeometry(2.2, 0.04, 0.7), new T.MeshBasicMaterial({ color: 0xffffff }));
    t.position.set(x, 3.06, z);
    room.add(t);
  }
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = d / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  toast(`${pl.n}. ${pl.hi}`);
}
function leave() {
  if (S.place == 'desco')
    try {
      dsExit();
    } catch (e) {}
  try {
    for (const c of cops) {
      c.stk = 0;
      c.ghT = 0;
      c.rev = 0;
      c.path = null;
      c.rp = 0;
      c.detT = 0;
      c.fp = 0;
      c.stuck = 0;
    }
    S.inStage = null;
  } catch (e) {}
  for (const f of FOES.filter(f => f.room)) foeRemove(f);
  if (S.pendingWanted) {
    S.pendingWanted = 0;
    S.pendHold = 1;
    setTimeout(() => {
      S.pendHold = 0;
      setWanted(1, 'The clerk hit the alarm.');
    }, 900);
  }
  const e = ents.find(e => e.id == S.place);
  S.mode = 'walk';
  S.place = null;
  room.visible = false;
  room.clear();
  world.visible = sky.visible = sun.visible = hemi.visible = true;
  S.x = e.ox;
  S.z = e.oz;
  S.y = ground(S.x, S.z);
  S.yaw = Math.atan2(-e.nx, -e.nz);
  S.pitch = 0;
}
