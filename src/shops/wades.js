// Wade's Boots & Apparel, outfits and the car trunk

// ---- Wade's Boots & Apparel: work and western wear on Marion Pike. Clothes you buy show on your character for everyone ----
const WADE = { x: -574.6, z: 59.5, r: -0.074, W: 23, D: 44, H: 4.3, n: "Wade's Boots & Apparel" };
P.wades = { n: WADE.n, k: 'apparel', hi: '“Holler if you need a size.”', m: [] };
// s: slot, n: name, $: price, c: main color, c2: trim, st: style
const ITEMS = {
  tee_w: { s: 'top', n: 'White T-shirt', $: 12, c: '#ecebe6', st: 'tee' },
  tee_k: { s: 'top', n: 'Black T-shirt', $: 12, c: '#222326', st: 'tee' },
  tee_r: { s: 'top', n: 'Red T-shirt', $: 12, c: '#b3262b', st: 'tee' },
  tee_g: { s: 'top', n: 'Heather grey T-shirt', $: 12, c: '#8d9093', st: 'tee' },
  tank: { s: 'top', n: 'White tank top', $: 10, c: '#f0efea', st: 'tank' },
  polo: { s: 'top', n: 'Navy polo', $: 26, c: '#1f2d4d', c2: '#17223b', st: 'polo' },
  henley: { s: 'top', n: 'Oatmeal henley', $: 24, c: '#c9b99a', c2: '#8a7a5c', st: 'henley' },
  flan_r: { s: 'top', n: 'Red buffalo-check flannel', $: 32, c: '#a82424', c2: '#1d1414', st: 'plaid' },
  flan_b: { s: 'top', n: 'Blue flannel', $: 32, c: '#2f4f86', c2: '#152036', st: 'plaid' },
  flan_g: { s: 'top', n: 'Green flannel', $: 32, c: '#2f5b38', c2: '#141f15', st: 'plaid' },
  pearl: { s: 'top', n: 'Western pearl-snap shirt', $: 45, c: '#8fb2d4', c2: '#e9eef2', st: 'pearl' },
  hood_g: { s: 'top', n: 'Grey hoodie', $: 38, c: '#7d8085', c2: '#62656a', st: 'hood' },
  hood_k: { s: 'top', n: 'Black hoodie', $: 38, c: '#26272b', c2: '#1a1b1e', st: 'hood' },
  hivis: { s: 'top', n: 'Hi-vis work shirt', $: 28, c: '#d8f03a', c2: '#d9dde0', st: 'hivis' },
  duck: { s: 'outer', n: 'Duck-canvas work coat', $: 95, c: '#8a5a2b', c2: '#4a3018', st: 'coat' },
  denim: { s: 'outer', n: 'Denim jacket', $: 65, c: '#4a6a96', c2: '#c9a24a', st: 'coat' },
  leather: { s: 'outer', n: 'Black leather jacket', $: 140, c: '#1c1c1e', c2: '#9aa0a6', st: 'coat' },
  camo: { s: 'outer', n: 'Camo hunting jacket', $: 85, c: '#5b6440', c2: '#3a3f28', st: 'camo' },
  puffer: { s: 'outer', n: 'Navy puffer coat', $: 110, c: '#22325a', c2: '#18233f', st: 'puffer' },
  vest: { s: 'outer', n: 'Insulated work vest', $: 55, c: '#5a3d22', c2: '#2e2014', st: 'vest' },
  jean_b: { s: 'pants', n: 'Classic blue jeans', $: 35, c: '#2e4a78' },
  jean_l: { s: 'pants', n: 'Light-wash jeans', $: 35, c: '#6f8fb8' },
  jean_k: { s: 'pants', n: 'Black jeans', $: 38, c: '#1e1f23' },
  work_k: { s: 'pants', n: 'Khaki work pants', $: 40, c: '#b39a6c' },
  carp: { s: 'pants', n: 'Duck carpenter pants', $: 45, c: '#8a5a2b' },
  camo_p: { s: 'pants', n: 'Camo pants', $: 42, c: '#5b6440', st: 'camo' },
  overall: { s: 'pants', n: 'Bib overalls', $: 60, c: '#33507e', st: 'bib' },
  sweats: { s: 'pants', n: 'Grey sweatpants', $: 22, c: '#8a8d91' },
  shorts: { s: 'pants', n: 'Denim shorts', $: 25, c: '#4f6f9c', st: 'shorts' },
  wb_t: { s: 'shoes', n: 'Wheat work boots', $: 120, c: '#b5874d', h: 0.3, st: 'work' },
  wb_b: { s: 'shoes', n: 'Brown steel-toe work boots', $: 150, c: '#5a3a22', h: 0.34, st: 'work' },
  hike: { s: 'shoes', n: 'Hiking boots', $: 110, c: '#6b5a46', c2: '#a33a2a', h: 0.26, st: 'work' },
  muck: { s: 'shoes', n: 'Rubber muck boots', $: 70, c: '#2a2c2a', h: 0.42, st: 'rubber' },
  cow_b: { s: 'shoes', n: 'Brown cowboy boots', $: 180, c: '#6b3f1f', c2: '#c9a26b', h: 0.4, st: 'cowboy' },
  cow_k: { s: 'shoes', n: 'Black cowboy boots', $: 190, c: '#1d1a18', c2: '#7a6a5a', h: 0.4, st: 'cowboy' },
  cow_x: { s: 'shoes', n: 'Ostrich cowboy boots', $: 350, c: '#a8642f', c2: '#e0b07a', h: 0.42, st: 'cowboy' },
  snk_w: { s: 'shoes', n: 'White sneakers', $: 60, c: '#efefec', h: 0.1, st: 'sneaker' },
  snk_k: { s: 'shoes', n: 'Black running shoes', $: 75, c: '#222326', c2: '#d83a2a', h: 0.1, st: 'sneaker' },
  straw: { s: 'hat', n: 'Straw cowboy hat', $: 45, c: '#d9c27e', c2: '#5a3a22', st: 'cowboy' },
  felt: { s: 'hat', n: 'Black felt cowboy hat', $: 85, c: '#1f1e1d', c2: '#8a7a5c', st: 'cowboy' },
  cap_r: { s: 'hat', n: 'Red ball cap', $: 18, c: '#b3262b', st: 'cap' },
  cap_c: { s: 'hat', n: 'Camo ball cap', $: 18, c: '#5b6440', c2: '#e57a1f', st: 'cap' },
  trucker: { s: 'hat', n: 'Trucker hat', $: 20, c: '#f2f0ea', c2: '#2a3a5a', st: 'cap' },
  beanie: { s: 'hat', n: 'Blaze-orange beanie', $: 15, c: '#e5641c', st: 'beanie' },
  hard: { s: 'hat', n: 'Hard hat', $: 30, c: '#f2c418', st: 'hard' },
  // from street rep: rep is the level that unlocks it
  rcap: { s: 'hat', n: 'Green and gold Coal Grove cap', $: 0, c: '#00693e', c2: '#f2c200', st: 'cap', gift: 1, rep: 3 },
  rjack: {
    s: 'outer',
    n: 'Green and gold varsity jacket',
    $: 0,
    c: '#0f5a3a',
    c2: '#f2c200',
    st: 'coat',
    gift: 1,
    rep: 10,
  },
  rsnk: { s: 'shoes', n: 'Gold sneakers', $: 0, c: '#d4a017', c2: '#fff3c4', h: 0.1, st: 'sneaker', gift: 1, rep: 20 },
  rcoat: {
    s: 'outer',
    n: 'White leather jacket with gold trim',
    $: 0,
    c: '#f1efe9',
    c2: '#d4af37',
    st: 'coat',
    gift: 1,
    rep: 40,
  },
  rpuff: { s: 'outer', n: 'Gold puffer coat', $: 0, c: '#d4a017', c2: '#8a6508', st: 'puffer', gift: 1, rep: 75 },
  shades: { s: 'eyes', n: 'Sunglasses', $: 20, c: '#111214' },
  aviator: { s: 'eyes', n: 'Aviator sunglasses', $: 35, c: '#2a2a24', c2: '#d4af37' },
  bandana: { s: 'neck', n: 'Red bandana', $: 8, c: '#b3262b' },
  chain: { s: 'neck', n: 'Gold chain', $: 75, c: '#d4af37' },
  buckle: { s: 'belt', n: 'Leather belt + rodeo buckle', $: 40, c: '#3a2616', c2: '#d9dcdf' },
  wbelt: { s: 'belt', n: 'Tool belt', $: 30, c: '#6b4a2a', c2: '#8a8f94' },
  pack: { s: 'back', n: 'Canvas backpack', $: 45, c: '#6b5a3a' },
  gloves: { s: 'hands', n: 'Leather work gloves', $: 15, c: '#c49a5c' },
  watch: { s: 'wrist', n: 'Field watch', $: 55, c: '#1d1d1f' },
  shiesty: {
    s: 'face',
    n: 'Shiesty mask',
    $: 0,
    c: '#151517',
    gift: 1,
    mask: 1,
    d: 'From The Realist. Wear it when you take a gang’s drugs and the cops can’t pin it on you.',
  },
  gaiter: {
    s: 'face',
    n: 'Camo gaiter',
    $: 45,
    c: '#5d6b3c',
    mask: 1,
    gtr: 1,
    d: 'Covers your neck and lower face. Wear it when you take a gang’s drugs and the cops can’t pin it on you.',
  },
  hmask: {
    s: 'face',
    n: 'Heist robber mask',
    $: 0,
    c: '#f0c49a',
    gift: 1,
    mask: 1,
    robber: 1,
    d: 'From Dan Harmon, for the barge job: a rubber cartoon-crook face with a painted-on bandit band. Your crew wears these on the night, and with it on the cops can’t pin a gang’s drugs on you either.',
  },
  cmask: {
    s: 'face',
    n: 'Clown mask',
    $: 0,
    c: '#f2efe8',
    gift: 1,
    mask: 1,
    clown: 1,
    d: 'Bought off Dan Harmon for $100. Nobody forgets a clown, but nobody can say which one, and with it on the cops can’t pin a gang’s drugs on you.',
  },
};
const FIT_SLOTS = ['hat', 'top', 'outer', 'pants', 'shoes', 'face', 'eyes', 'neck', 'belt', 'back', 'hands', 'wrist'];
const FIT_TABS = [
  ['top', 'Shirts'],
  ['outer', 'Jackets'],
  ['pants', 'Pants'],
  ['shoes', 'Boots & shoes'],
  ['hat', 'Hats'],
  ['acc', 'Accessories'],
  ['mine', 'My closet'],
];
let FIT = { own: [], wear: {} };
try {
  const v = JSON.parse(localStorage.gtaFit || 'null');
  if (v && Array.isArray(v.own)) FIT = { own: v.own.filter(i => ITEMS[i]), wear: {} };
  if (v && v.wear)
    for (const [s, i] of Object.entries(v.wear))
      if (ITEMS[i] && ITEMS[i].s == s && FIT.own.includes(i)) FIT.wear[s] = i;
} catch (e) {}
const fitSave = () => {
  try {
    localStorage.gtaFit = JSON.stringify(FIT);
  } catch (e) {}
  try {
    cloudSoon();
  } catch (e) {}
};
function fitCloudIn(v) {
  if (!v || !Array.isArray(v.own)) return;
  for (const i of v.own) if (ITEMS[i] && !FIT.own.includes(i)) FIT.own.push(i);
  if (v.wear && typeof v.wear == 'object') {
    const w = {};
    for (const [s, i] of Object.entries(v.wear)) if (ITEMS[i] && ITEMS[i].s == s && FIT.own.includes(i)) w[s] = i;
    FIT.wear = w;
  }
  try {
    localStorage.gtaFit = JSON.stringify(FIT);
  } catch (e) {}
}
const fitStr = () =>
  FIT_SLOTS.map(s => FIT.wear[s])
    .filter(Boolean)
    .join(',');
function fitParse(f, col) {
  const o = { col };
  if (typeof f == 'string')
    for (const i of f.split(',').slice(0, 12)) {
      const it = ITEMS[i];
      if (it) o[it.s] = i;
    }
  return o;
}
const shade = (c, k) => {
  const x = new T.Color(c);
  x.multiplyScalar(k);
  return '#' + x.getHexString();
};
function fitBody(F) {
  const q = new G(),
    f = tf(0, 0, 0, 0),
    it = s => (F[s] ? ITEMS[F[s]] : null),
    skin = F.sk || '#e7bd9b',
    hair = F.hc || '#2b2320',
    B = (x, y, z, w, h, d, c) => q.box(f, x, y, z, w, h, d, c);
  const top = it('top'),
    out = it('outer'),
    pan = it('pants'),
    sho = it('shoes'),
    hat = it('hat'),
    tc = top ? top.c : F.col || '#2b6cb0',
    pc = pan ? pan.c : '#3b4658';
  if (!F.noLegs) {
    // legs and pants
    for (const x of [-0.11, 0.11]) {
      if (pan && pan.st == 'shorts') {
        B(x, 0, 0, 0.17, 0.46, 0.19, skin);
        B(x, 0.46, 0, 0.19, 0.36, 0.21, pc);
        B(x, 0.46, 0, 0.195, 0.03, 0.215, shade(pc, 1.25));
      } else B(x, 0, 0, 0.18, 0.82, 0.2, pc);
      if (pan && pan.st == 'camo')
        for (const [y, z, c] of [
          [0.15, 0.101, '#3a3f28'],
          [0.42, -0.101, '#7a7a52'],
          [0.6, 0.101, '#2e331f'],
        ])
          B(x + (y > 0.4 ? 0.02 : -0.02), y, z, 0.1, 0.12, 0.01, c);
    }
    // footwear
    if (sho) {
      const h = sho.h,
        c = sho.c;
      for (const x of [-0.11, 0.11]) {
        if (h > 0.15) B(x, 0, 0, 0.205, h, 0.215, c);
        B(x, 0, 0.03, 0.2, 0.11, 0.28, c);
        if (sho.st == 'cowboy') {
          B(x, 0, -0.1, 0.12, 0.07, 0.07, '#2a1a10');
          B(x, 0.01, 0.17, 0.11, 0.07, 0.06, c);
          B(x, h - 0.06, 0, 0.21, 0.03, 0.22, sho.c2);
          B(x, 0.1, 0.11, 0.06, 0.18, 0.01, sho.c2);
        } else if (sho.st == 'sneaker') {
          B(x, 0, 0.03, 0.21, 0.035, 0.29, '#f4f4f2');
          if (sho.c2) B(x + (x < 0 ? -0.103 : 0.103), 0.04, 0.03, 0.006, 0.05, 0.14, sho.c2);
        } else if (sho.st == 'work') {
          B(x, 0, 0.03, 0.21, 0.04, 0.29, '#2a2420');
          B(x, 0.05, 0.16, 0.18, 0.07, 0.02, shade(c, 0.8));
          if (sho.c2) B(x, h - 0.04, 0, 0.21, 0.04, 0.22, sho.c2);
        } else if (sho.st == 'rubber') B(x, 0, 0.03, 0.21, 0.05, 0.29, '#6b4a2a');
      }
    }
  }
  // torso, arms and shirt details
  const st = top ? top.st : 'tee',
    short = st == 'tee' || st == 'polo' || st == 'tank';
  B(0, 0.8, 0, 0.48, 0.62, 0.28, tc);
  for (const s of [-1, 1]) {
    if (st == 'tank') {
      B(s * 0.31, 0.82, 0, 0.13, 0.58, 0.18, skin);
    } else if (short) {
      B(s * 0.31, 0.82, 0, 0.13, 0.3, 0.18, skin);
      B(s * 0.31, 1.12, 0, 0.135, 0.28, 0.185, tc);
    } else B(s * 0.31, 0.82, 0, 0.13, 0.58, 0.18, tc);
  }
  if (st == 'tank') {
    for (const s of [-1, 1]) B(s * 0.17, 1.3, 0, 0.08, 0.12, 0.285, skin);
    B(0, 1.3, 0.13, 0.2, 0.12, 0.02, skin);
  }
  if (st == 'plaid') {
    const d = top.c2;
    for (const z of [0.141, -0.141]) {
      for (const x of [-0.17, -0.06, 0.06, 0.17]) B(x, 0.8, z, 0.035, 0.62, 0.01, d);
      for (const y of [0.93, 1.13, 1.32]) B(0, y, z, 0.48, 0.035, 0.01, d);
    }
    for (const s of [-1, 1]) for (const y of [0.96, 1.2]) B(s * 0.31, y, 0, 0.14, 0.03, 0.19, d);
  }
  if (st == 'hood') {
    B(0, 1.3, -0.17, 0.34, 0.3, 0.1, top.c2);
    B(0, 0.86, 0.141, 0.28, 0.15, 0.01, top.c2);
    for (const x of [-0.05, 0.05]) B(x, 1.18, 0.142, 0.012, 0.16, 0.008, '#ddd');
  }
  if (st == 'hivis') {
    for (const z of [0.142, -0.142]) B(0, 1.0, z, 0.49, 0.05, 0.01, top.c2);
    for (const x of [-0.12, 0.12]) for (const z of [0.142, -0.142]) B(x, 1.0, z, 0.05, 0.42, 0.011, top.c2);
  }
  if (st == 'pearl') {
    for (const z of [0.142, -0.142]) B(0, 1.25, z, 0.49, 0.17, 0.01, top.c2);
    for (const y of [0.9, 1.02, 1.14, 1.3]) B(0, y, 0.147, 0.025, 0.025, 0.005, '#f7f7f2');
  }
  if (st == 'henley' || st == 'polo') {
    for (const y of [1.24, 1.32]) B(0, y, 0.142, 0.022, 0.022, 0.006, top.c2);
    if (st == 'polo') B(0, 1.4, 0, 0.3, 0.05, 0.3, top.c2);
  }
  if (pan && pan.st == 'bib') {
    B(0, 0.8, 0.142, 0.3, 0.42, 0.012, pc);
    for (const x of [-0.12, 0.12]) {
      B(x, 1.2, 0.143, 0.05, 0.22, 0.01, pc);
      B(x, 0.95, -0.142, 0.05, 0.47, 0.01, pc);
    }
    for (const x of [-0.12, 0.12]) B(x, 1.2, 0.15, 0.03, 0.03, 0.005, '#c9a24a');
  }
  // jackets
  if (out) {
    const oc = out.c,
      c2 = out.c2;
    if (out.st != 'vest') for (const s of [-1, 1]) B(s * 0.315, 0.8, 0, 0.155, 0.63, 0.205, oc);
    for (const s of [-1, 1]) B(s * 0.153, 0.76, 0, 0.19, 0.68, 0.32, oc);
    B(0, 0.76, -0.02, 0.12, 0.68, 0.28, oc);
    if (out.st == 'coat' || out.st == 'camo') B(0, 1.38, -0.02, 0.52, 0.08, 0.34, c2);
    if (out.st == 'coat') for (const s of [-1, 1]) B(s * 0.15, 0.98, 0.161, 0.1, 0.1, 0.01, shade(oc, 0.8));
    if (out.st == 'camo')
      for (const [x, y, z] of [
        [-0.15, 0.9, 0.161],
        [0.14, 1.2, 0.161],
        [-0.1, 1.1, -0.161],
        [0.15, 0.85, -0.161],
      ])
        B(x, y, z, 0.12, 0.12, 0.01, c2);
    if (out.st == 'puffer') {
      for (const y of [0.9, 1.05, 1.2]) for (const s of [-1, 1]) B(s * 0.153, y, 0, 0.2, 0.03, 0.33, c2);
      B(0, 1.38, -0.02, 0.5, 0.1, 0.34, oc);
    }
    if (out.st == 'vest') B(0, 1.38, -0.02, 0.5, 0.06, 0.33, c2);
    if (oc == '#1c1c1e') B(-0.06, 0.78, 0.161, 0.01, 0.6, 0.006, c2);
  }
  // head, hair, hats
  B(0, 1.45, 0, 0.26, 0.28, 0.26, skin);
  for (const e of [-0.06, 0.06]) B(e, 1.6, 0.131, 0.035, 0.035, 0.01, '#222');
  if (F.spk) {
    if (!hat) {
      B(0, 1.69, -0.01, 0.275, 0.06, 0.275, hair);
      let k = 0;
      for (const x of [-0.085, 0, 0.085])
        for (const z of [-0.085, 0, 0.085]) B(x, 1.74, z, 0.06, 0.06 + (k++ % 3) * 0.025, 0.06, hair);
    }
  } else if (F.drd) {
    if (!hat) {
      B(0, 1.68, -0.01, 0.28, 0.08, 0.28, hair);
      for (const x of [-0.12, -0.06, 0, 0.06, 0.12]) B(x, 1.33, -0.15, 0.05, 0.36, 0.05, hair);
      for (const sd of [-1, 1]) for (const z of [-0.09, -0.02, 0.05]) B(sd * 0.15, 1.39, z, 0.05, 0.3, 0.05, hair);
      for (const x of [-0.09, 0, 0.09]) B(x, 1.64, 0.135, 0.05, 0.08, 0.03, hair);
    }
  } else {
    if (!hat || hat.st == 'cap') B(0, 1.5, -0.13, 0.28, 0.2, 0.08, hair);
    if (!hat) B(0, 1.67, -0.04, 0.29, 0.1, 0.3, hair);
  }
  if (hat) {
    const c = hat.c;
    if (hat.st == 'cowboy') {
      B(0, 1.69, 0, 0.64, 0.025, 0.56, c);
      B(0, 1.71, -0.01, 0.3, 0.17, 0.3, c);
      B(0, 1.715, -0.01, 0.305, 0.035, 0.305, hat.c2);
      B(0, 1.86, -0.01, 0.2, 0.02, 0.26, shade(c, 0.85));
    } else if (hat.st == 'cap') {
      B(0, 1.66, -0.01, 0.3, 0.13, 0.3, c);
      B(0, 1.67, 0.19, 0.27, 0.025, 0.16, hat.c2 || c);
      if (hat.c2 && hat.st == 'cap' && c == '#f2f0ea') B(0, 1.66, 0.152, 0.3, 0.13, 0.005, hat.c2);
    } else if (hat.st == 'beanie') {
      B(0, 1.6, -0.01, 0.3, 0.19, 0.3, c);
      B(0, 1.6, -0.01, 0.31, 0.06, 0.31, shade(c, 0.85));
    } else if (hat.st == 'hard') {
      B(0, 1.66, 0, 0.32, 0.15, 0.33, c);
      B(0, 1.655, 0.01, 0.38, 0.02, 0.42, c);
      B(0, 1.81, 0, 0.06, 0.02, 0.3, shade(c, 0.85));
    }
  }
  // accessories
  const fc = it('face');
  if (fc && fc.gtr) {
    B(0, 1.3, 0, 0.21, 0.16, 0.21, fc.c);
    B(0, 1.42, 0, 0.29, 0.17, 0.29, fc.c);
    for (const [x, y, z, w, h, dd, c] of [
      [-0.08, 1.47, 0.146, 0.09, 0.06, 0.005, '#3b4526'],
      [0.07, 1.53, 0.146, 0.08, 0.04, 0.005, '#8a7a52'],
      [0.05, 1.44, 0.146, 0.07, 0.05, 0.005, '#2f3620'],
      [-0.03, 1.33, 0.106, 0.1, 0.05, 0.005, '#8a7a52'],
      [0.146, 1.5, 0.02, 0.005, 0.07, 0.09, '#3b4526'],
      [-0.146, 1.45, -0.04, 0.005, 0.06, 0.08, '#8a7a52'],
      [0, 1.55, -0.146, 0.12, 0.04, 0.005, '#3b4526'],
    ])
      B(x, y, z, w, h, dd, c);
  } else if (fc && fc.robber) {
    const rb = fc.c;
    B(0, 1.43, 0, 0.29, 0.33, 0.29, rb);
    B(0, 1.76, 0, 0.27, 0.05, 0.27, '#f5d2ab');
    for (const x of [-0.15, 0.15]) {
      B(x, 1.5, -0.04, 0.02, 0.1, 0.2, '#cfcfca');
      B(x, 1.53, 0, 0.035, 0.09, 0.06, rb);
    }
    B(0, 1.5, -0.148, 0.28, 0.1, 0.01, '#cfcfca');
    for (const e of [-0.065, 0.065]) B(e, 1.648, 0.148, 0.09, 0.028, 0.008, '#e2e2de');
    B(0, 1.585, 0.147, 0.27, 0.08, 0.005, '#141414');
    for (const e of [-0.062, 0.062]) {
      B(e, 1.6, 0.151, 0.052, 0.042, 0.004, '#f6f4ee');
      B(e, 1.605, 0.154, 0.022, 0.026, 0.004, '#2a1a10');
    }
    B(0, 1.53, 0.15, 0.055, 0.065, 0.045, '#e9ad82');
    for (const x of [-0.095, 0.095]) B(x, 1.52, 0.148, 0.05, 0.035, 0.004, '#e58b78');
    B(0, 1.46, 0.147, 0.16, 0.05, 0.004, '#5a1414');
    B(0, 1.478, 0.149, 0.14, 0.02, 0.004, '#fbfaf4');
    B(0, 1.43, 0.147, 0.08, 0.02, 0.004, '#e3a27a');
  } else if (fc && fc.clown) {
    B(0, 1.43, 0, 0.29, 0.36, 0.29, fc.c);
    for (const e of [-0.065, 0.065]) {
      B(e, 1.6, 0.147, 0.055, 0.05, 0.004, '#1d4ed8');
      B(e, 1.6, 0.15, 0.025, 0.025, 0.004, '#111');
    }
    B(0, 1.53, 0.15, 0.06, 0.05, 0.04, '#d4141c');
    B(0, 1.475, 0.147, 0.15, 0.032, 0.004, '#c0141c');
    for (const x of [-0.085, 0.085]) B(x, 1.495, 0.147, 0.035, 0.035, 0.004, '#c0141c');
    for (const x of [-0.165, 0.165]) {
      B(x, 1.58, -0.02, 0.07, 0.14, 0.22, '#e2570f');
      B(x, 1.48, -0.02, 0.06, 0.1, 0.18, '#f2c200');
    }
    B(0, 1.63, -0.06, 0.18, 0.05, 0.16, '#e2570f');
  } else if (fc) {
    B(0, 1.43, 0, 0.29, 0.36, 0.29, fc.c);
    B(0, 1.565, 0.144, 0.2, 0.065, 0.004, skin);
    for (const e of [-0.06, 0.06]) B(e, 1.6, 0.147, 0.035, 0.035, 0.004, '#222');
    B(0, 1.49, 0.146, 0.1, 0.025, 0.004, shade(fc.c, 1.8));
  }
  const ey = it('eyes');
  if (ey) {
    B(0, 1.565, 0.136, 0.25, 0.065, 0.02, ey.c);
    if (ey.c2) {
      B(0, 1.63, 0.137, 0.25, 0.01, 0.012, ey.c2);
      for (const s of [-1, 1]) B(s * 0.13, 1.58, 0, 0.01, 0.012, 0.26, ey.c2);
    }
  }
  const nk = it('neck');
  if (nk) {
    if (F.neck == 'chain') {
      B(0, 1.29, 0.142, 0.17, 0.02, 0.01, nk.c);
      B(0, 1.22, 0.143, 0.04, 0.06, 0.008, nk.c);
    } else {
      B(0, 1.3, 0.142, 0.22, 0.1, 0.012, nk.c);
      B(0, 1.22, 0.143, 0.1, 0.08, 0.01, nk.c);
      B(0, 1.38, 0, 0.28, 0.05, 0.29, nk.c);
    }
  }
  const bl = it('belt');
  if (bl && !(pan && pan.st == 'bib')) {
    B(0, 0.77, 0, 0.49, 0.06, 0.29, bl.c);
    if (F.belt == 'buckle') B(0, 0.755, 0.146, 0.11, 0.09, 0.012, bl.c2);
    else
      for (const s of [-1, 1]) {
        B(s * 0.2, 0.62, 0.1, 0.09, 0.16, 0.08, bl.c);
        B(s * 0.2, 0.7, 0.15, 0.03, 0.14, 0.03, bl.c2);
      }
  }
  const bk = it('back');
  if (bk) {
    B(0, 0.82, -0.21, 0.36, 0.46, 0.14, bk.c);
    B(0, 0.95, -0.285, 0.26, 0.2, 0.03, shade(bk.c, 0.85));
    for (const x of [-0.13, 0.13]) B(x, 0.9, 0.143, 0.04, 0.5, 0.01, shade(bk.c, 0.7));
  }
  const hd = it('hands');
  if (hd) for (const s of [-1, 1]) B(s * 0.31, 0.78, 0, 0.145, 0.14, 0.195, hd.c);
  const wr = it('wrist');
  if (wr) B(0.31, 0.98, 0, 0.14, 0.04, 0.19, wr.c);
  return q.mesh(mat);
}
function fitMine() {
  return Object.assign({ col: MP.col }, FIT.wear);
}
// ---- the store building on Marion Pike
function wadeSignTex() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 300;
  const x = c.getContext('2d');
  x.fillStyle = '#d1262b';
  x.fillRect(0, 0, 1024, 300);
  x.strokeStyle = '#8f1418';
  x.lineWidth = 14;
  x.strokeRect(7, 7, 1010, 286);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '900 150px Georgia,"Times New Roman",serif';
  x.fillStyle = '#3b3434';
  x.fillText("WADE'S", 524, 118);
  x.fillStyle = '#f4ead2';
  x.fillText("WADE'S", 512, 108);
  x.font = 'italic 700 64px "Brush Script MT","Segoe Script",cursive';
  x.fillStyle = '#ffd23a';
  x.fillText('Boots & Apparel', 512, 235);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function wadesBuild() {
  const { x: cx, z: cz, r, W, D, H } = WADE,
    F0 = tf(cx, 0, cz, r);
  let y0 = 1e9;
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const p = F0((a * W) / 2, 0, (b * D) / 2);
      y0 = Math.min(y0, tri(p[0], p[2]));
    }
  y0 -= 0.2;
  WADE.y0 = y0;
  const q = new G(),
    F = tf(cx, y0, cz, r),
    B = (x, y, z, w, h, d, c, t) => q.box(F, x, y, z, w, h, d, c, t),
    fx = W / 2;
  B(0, -2.5, 0, W, H + 2.5, D, '#a57d5c', '#6c6c68');
  for (const y of [0.35, 1.6, 3.1]) B(fx + 0.01, y, 0, 0.02, 0.06, D, '#8e6748');
  B(0, H - 0.95, 0, W + 0.6, 1.05, D + 0.6, '#ece8dc', '#707070');
  B(fx + 0.31, H - 0.98, 0, 0.04, 0.06, D + 0.6, '#c9c5b8');
  // banks of windows with white blinds behind hedges
  for (const [z0, z1] of [
    [-19.5, -12.5],
    [-9.5, -3],
    [3, 9.5],
    [12.5, 19.5],
  ]) {
    const L = z1 - z0,
      zm = (z0 + z1) / 2;
    B(fx + 0.02, 0.75, zm, 0.05, 2.15, L, '#9fb6c2');
    for (let z = z0 + 0.12; z < z1; z += L / Math.round(L / 1.3)) B(fx + 0.05, 0.75, z, 0.04, 2.15, 0.07, '#d9d9d4');
    B(fx + 0.04, 2.85, zm, 0.06, 0.07, L + 0.1, '#d9d9d4');
    B(fx + 0.75, 0, zm, 0.95, 0.95, L - 0.3, '#2f4a26');
    B(fx + 0.75, 0.95, zm, 0.8, 0.12, L - 0.5, '#3a5a2e');
  }
  // glass double doors and transom
  B(fx + 0.02, 0, 0, 0.06, 2.5, 2.9, '#3a3530');
  B(fx + 0.05, 0.08, -0.66, 0.04, 2.3, 1.2, '#2c3a42');
  B(fx + 0.05, 0.08, 0.66, 0.04, 2.3, 1.2, '#2c3a42');
  B(fx + 0.06, 1.0, -0.12, 0.04, 0.08, 0.04, '#c9c9c4');
  B(fx + 0.06, 1.0, 0.12, 0.04, 0.08, 0.04, '#c9c9c4');
  B(fx + 0.02, 2.5, 0, 0.06, 0.85, 2.9, '#3a3530');
  B(fx + 0.05, 2.55, 0, 0.04, 0.7, 2.7, '#2c3a42');
  for (const z of [-1.8, 1.8]) B(fx + 0.25, 1.6, z, 0.1, 0.3, 0.1, '#1e1e1e');
  // landing, steps down to the walk, and a sidewalk along the front
  for (let i = 0; i < 4; i++)
    B(fx + 0.6 + i * 0.45 + 0.9, -i * 0.15 - 0.15, 0, 0.45 + (i ? 0 : 1.8), 0.15 + 0.45, 2.8, '#b9b6ae');
  B(fx + 0.3, -0.6, 0, 1.6, 0.62, 3.4, '#c3c0b8');
  // the sign over the door
  const sg = new T.Mesh(
    new T.PlaneGeometry(5.2, 1.52),
    new T.MeshLambertMaterial({ map: wadeSignTex(), emissive: 0xffffff, emissiveIntensity: 0.2 }),
  );
  sg.material.emissiveMap = sg.material.map;
  const sp = F(fx + 0.42, H - 0.45, 0);
  sg.position.set(sp[0], sp[1], sp[2]);
  sg.rotation.y = r + PI / 2;
  world.add(sg);
  {
    B(fx + 0.35, H - 1.22, 0, 0.12, 1.6, 5.4, '#8f1418');
  }
  // the giant red boot on a pole out front
  {
    const px = fx + 4.2,
      pz = -6.5,
      ph = 6.4;
    B(px, -0.6, pz, 0.18, ph + 0.6, 0.18, '#2a2a2a');
    B(px, ph - 0.5, pz, 0.08, 0.08, 2.2, '#2a2a2a');
    B(px, ph - 0.5, pz, 0.08, 0.08, 0.08, '#2a2a2a');
    const rd = '#c8202a',
      dk = '#8e1218';
    B(px, ph, pz, 0.75, 0.35, 1.5, rd);
    B(px, ph, pz + 0.8, 0.5, 0.22, 0.35, rd);
    B(px, ph - 0.08, pz - 0.55, 0.55, 0.25, 0.35, '#3a1a10');
    B(px, ph + 0.3, pz - 0.15, 0.8, 2.1, 0.8, rd);
    B(px, ph + 2.38, pz - 0.15, 0.86, 0.14, 0.86, dk);
    for (const y of [0.9, 1.6]) B(px, ph + y, pz - 0.15, 0.82, 0.05, 0.82, dk);
    addOBB(...(p => [p[0], p[2]])(F(px, 0, pz)), r, 0.3, 0.3, y0 - 2, y0 + ph);
  }
  world.add(q.mesh(mat));
  addOBB(cx, cz, r, W / 2, D / 2, y0 - 3, y0 + H + 1);
  addOBB(...(p => [p[0], p[2]])(F(fx + 2, 0, 0)), r, 1.4, 1.6, y0 - 3, y0 - 0.05);
  const dp = F(fx + 0.6, 0, 0),
    op = F(fx + 4.6, 0, 0),
    nx = Math.cos(r),
    nz = -Math.sin(r);
  WADE.door = { x: dp[0], z: dp[2] };
  ents.push({ id: 'wades', n: WADE.n, x: dp[0], z: dp[2], ox: op[0], oz: op[2], nx, nz, tx: dp[0], tz: dp[2] });
}
// ---- inside
function wadeBoot(q, f, x, y, z, c, k, dir = 1) {
  const B = (a, b, cc, w, h, d, col) => q.box(f, x + a * dir, y + b, z + cc, w, h, d, col);
  if (k == 'cowboy') {
    B(0, 0, 0, 0.26, 0.1, 0.09, c);
    B(0.1, 0, 0, 0.08, 0.04, 0.08, c);
    B(-0.1, 0, 0, 0.05, 0.06, 0.08, '#2a1a10');
    B(-0.06, 0.08, 0, 0.11, 0.3, 0.1, c);
    B(-0.06, 0.32, 0, 0.115, 0.03, 0.105, '#c9a26b');
  } else if (k == 'sneaker') {
    B(0, 0, 0, 0.27, 0.09, 0.1, c);
    B(0, 0, 0, 0.275, 0.025, 0.105, '#f4f4f2');
  } else {
    B(0, 0, 0, 0.27, 0.1, 0.1, c);
    B(0, 0, 0, 0.275, 0.03, 0.105, '#2a2420');
    B(-0.05, 0.08, 0, 0.13, 0.17, 0.105, c);
  }
}
function wadesEnter() {
  S.place = 'wades';
  S.mode = 'in';
  room.clear();
  const w = 18,
    d = 26,
    H = 3.6,
    q = new G(),
    f = tf(0, 0, 0, 0),
    obs = [],
    ob = (x, z, hw, hd) => obs.push([x, z, hw, hd]),
    B = (x, y, z, ww, h, dd, c) => q.box(f, x, y, z, ww, h, dd, c);
  // carpet with a wood-plank aisle to the door, drop ceiling with light panels
  for (let i = 0; i < w; i++)
    for (let j = 0; j < d; j++) {
      const x = -w / 2 + i,
        z = -d / 2 + j,
        aisle = Math.abs(x + 0.5) < 2 && z > -6;
      q.quad(
        [x, 0, z + 1],
        [x + 1, 0, z + 1],
        [x + 1, 0, z],
        [x, 0, z],
        aisle ? ((i + j) % 2 ? '#8a6a48' : '#7e6040') : (i + j) % 2 ? '#6e665c' : '#655e55',
      );
      q.quad(
        [x, H, z],
        [x + 1, H, z],
        [x + 1, H, z + 1],
        [x, H, z + 1],
        i % 3 == 1 && j % 3 == 1 ? '#fffbea' : '#eceae2',
      );
    }
  B(0, 0, -d / 2 - 0.1, w, H, 0.2, '#e6dcc6');
  B(0, 0, d / 2 + 0.1, w, H, 0.2, '#e6dcc6');
  for (const s of [-1, 1]) {
    B(s * (w / 2 + 0.1), 0, 0, 0.2, H, d, '#e6dcc6');
    B(s * (w / 2 - 0.02), 0, 0, 0.06, 1, d, '#7a5634');
    B(s * (w / 2 - 0.03), 1, 0, 0.07, 0.05, d, '#5a3d22');
  }
  B(0, 0, -d / 2 + 0.02, w, 1, 0.06, '#7a5634');
  for (const s of [-1, 1]) {
    B(s * 5, 0, d / 2 - 0.02, 8, 1, 0.06, '#7a5634');
  }
  B(0, 0, d / 2 + 0.02, 2.6, 2.4, 0.08, '#2c3a42');
  B(0, 2.4, d / 2, 2.8, 0.12, 0.1, '#3a3530');
  // boot wall: five shelves of work boots, western boots and sneakers along the back
  const KC = {
    work: ['#b5874d', '#5a3a22', '#6b5a46', '#3a2a1e', '#8a6a3a'],
    cowboy: ['#6b3f1f', '#1d1a18', '#a8642f', '#4a2a16', '#8e5a32'],
    sneaker: ['#efefec', '#222326', '#7d8085', '#2f4f86'],
  };
  for (let sh = 0; sh < 5; sh++) {
    const y = 0.35 + sh * 0.62;
    B(0, y - 0.04, -d / 2 + 0.3, w - 0.6, 0.04, 0.55, '#6b4a2a');
    for (let i = 0; i < 30; i++) {
      const x = -w / 2 + 0.75 + i * 0.57,
        k = x < -2.5 ? 'work' : x < 3.5 ? 'cowboy' : 'sneaker',
        pal = KC[k];
      wadeBoot(q, f, x, y, -d / 2 + 0.32, pal[(i * 3 + sh * 7) % pal.length], k, (i + sh) % 2 ? 1 : -1);
    }
  }
  for (const x of [-w / 2 + 0.3, -2.6, 3.4, w / 2 - 0.3]) B(x, 0, -d / 2 + 0.3, 0.08, 3.3, 0.6, '#5a3d22');
  ob(0, -d / 2 + 0.3, w / 2, 0.5);
  // try-on benches and stacks of boot boxes
  for (const x of [-4.5, 1, 5.5]) {
    B(x, 0, -d / 2 + 2.6, 2.4, 0.45, 0.6, '#6b4a2a');
    ob(x, -d / 2 + 2.6, 1.2, 0.35);
  }
  for (const [x, z, n] of [
    [-7.6, -9.2, 6],
    [7.6, -9.2, 5],
    [-1.8, -9.6, 4],
  ]) {
    for (let i = 0; i < n; i++) {
      const o = i % 2 ? '#e3711f' : '#1e1e1e';
      B(x, i * 0.22, z, 0.62, 0.22, 0.4, o);
      B(x, i * 0.22 + 0.08, z + 0.205, 0.4, 0.06, 0.01, i % 2 ? '#1e1e1e' : '#e3711f');
    }
    ob(x, z, 0.4, 0.3);
  }
  // left wall: denim cubbies, then the hat wall near the front
  for (let row = 0; row < 5; row++)
    for (let i = 0; i < 11; i++) {
      const z = -8.4 + i * 0.95,
        y = 0.15 + row * 0.5,
        c = ['#2e4a78', '#6f8fb8', '#1e1f23', '#3f5f8f', '#b39a6c'][(i + row * 2) % 5];
      B(-w / 2 + 0.35, y, z, 0.6, 0.46, 0.9, '#8a6a48');
      for (let k = 0; k < 3; k++) B(-w / 2 + 0.4, y + 0.03 + k * 0.1, z, 0.5, 0.09, 0.75, shade(c, 1 - k * 0.06));
    }
  ob(-w / 2 + 0.35, -3.6, 0.4, 5.4);
  sign(room, 'DENIM', -w / 2 + 0.06, 2.85, -3.6, PI / 2, 3, 0.55, { bg: '#5a3d22', fg: '#f4ead2', em: 0.25 });
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 9; i++) {
      const z = 3.4 + i * 0.85,
        y = 1.05 + row * 0.55,
        hs = ['#d9c27e', '#1f1e1d', '#8a6a48', '#b3262b', '#5b6440', '#f2f0ea', '#e5641c'],
        c = hs[(i * 2 + row * 3) % hs.length],
        cow = row < 2;
      B(-w / 2 + 0.08, y, z, 0.12, 0.04, 0.04, '#3a2a1a');
      if (cow) {
        B(-w / 2 + 0.3, y - 0.1, z, 0.42, 0.02, 0.5, c);
        B(-w / 2 + 0.3, y - 0.08, z, 0.2, 0.16, 0.24, c);
        B(-w / 2 + 0.3, y - 0.06, z, 0.205, 0.03, 0.245, '#5a3a22');
      } else {
        B(-w / 2 + 0.27, y - 0.12, z, 0.24, 0.14, 0.26, c);
        B(-w / 2 + 0.45, y - 0.12, z, 0.14, 0.02, 0.22, c);
      }
    }
  sign(room, 'HATS', -w / 2 + 0.06, 3.25, 6.8, PI / 2, 2.2, 0.45, { bg: '#5a3d22', fg: '#f4ead2', em: 0.25 });
  ob(-w / 2 + 0.3, 6.8, 0.3, 3.8);
  // right wall: shirts and jackets on wall rails, fitting rooms and a mirror in back
  for (const [y, z0, z1] of [
    [1.95, -3.5, 4.5],
    [0.95, -3.5, 4.5],
  ]) {
    B(w / 2 - 0.3, y + 0.95, (z0 + z1) / 2, 0.04, 0.04, z1 - z0, '#9aa0a6');
    for (let z = z0 + 0.2, i = 0; z < z1; z += 0.22, i++) {
      const pal =
          y > 1.5
            ? ['#a82424', '#2f4f86', '#8fb2d4', '#ecebe6', '#2f5b38', '#222326', '#c9b99a']
            : ['#8a5a2b', '#4a6a96', '#1c1c1e', '#5b6440', '#22325a', '#5a3d22'],
        c = pal[Math.floor(i / 3) % pal.length];
      B(w / 2 - 0.45, y, z, 0.5, 0.85, 0.05, c);
      B(w / 2 - 0.3, y + 0.85, z, 0.02, 0.1, 0.01, '#9aa0a6');
    }
  }
  sign(room, 'SHIRTS & OUTERWEAR', w / 2 - 0.06, 3.25, 0.5, -PI / 2, 4.4, 0.45, {
    bg: '#5a3d22',
    fg: '#f4ead2',
    em: 0.25,
  });
  ob(w / 2 - 0.45, 0.5, 0.5, 4.2);
  for (const z of [-10.6, -8.4]) {
    B(w / 2 - 1.1, 0, z + 1.1, 2, 2.4, 0.08, '#d8cfbb');
    B(w / 2 - 0.1, 2.25, z, 0.04, 0.04, 2, '#9aa0a6');
    B(w / 2 - 1.05, 0.15, z, 0.04, 2.1, 2, '#7a2a2a');
  }
  B(w / 2 - 1.1, 0, -11.7, 2, 2.4, 0.08, '#d8cfbb');
  ob(w / 2 - 1, -9.5, 1.1, 2.3);
  sign(room, 'FITTING ROOMS', w / 2 - 1.2, 2.7, -7.25, 0, 1.9, 0.32, { bg: '#5a3d22', fg: '#f4ead2', em: 0.25 });
  B(w / 2 - 0.05, 0.2, -5.2, 0.05, 2.3, 1.2, '#5a3d22');
  B(w / 2 - 0.09, 0.3, -5.2, 0.04, 2.1, 1.0, '#cfdbe2');
  B(w / 2 - 0.1, 0.3, -5.45, 0.035, 2.1, 0.2, '#f2f6f8');
  // round clothing racks and folded-tee tables on the floor
  for (const [x, z, set] of [
    [-4, -4, 0],
    [4.2, -4.5, 1],
    [-4.4, 1.5, 2],
    [4.2, 1.2, 3],
  ]) {
    B(x, 0, z, 0.5, 0.08, 0.5, '#555');
    B(x, 0, z, 0.06, 1.45, 0.06, '#9aa0a6');
    const pal = [
      ['#a82424', '#2f4f86', '#2f5b38'],
      ['#8a5a2b', '#22325a', '#5b6440'],
      ['#ecebe6', '#222326', '#8d9093'],
      ['#4a6a96', '#c9b99a', '#b3262b'],
    ][set];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * PI * 2,
        fr = tf(x, 0, z, a);
      q.box(fr, 0, 0.55, 0.62, 0.48, 0.85, 0.04, pal[Math.floor(i / 4) % 3]);
    }
    const rg = tf(x, 0, z, 0);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * PI * 2;
      q.box(rg, Math.sin(a) * 0.66, 1.42, Math.cos(a) * 0.66, 0.12, 0.03, 0.12, '#9aa0a6');
    }
    ob(x, z, 0.85, 0.85);
  }
  for (const [x, z] of [[-4.5, 7.2]]) {
    B(x, 0, z, 2.4, 0.8, 1.3, '#6b4a2a');
    B(x, 0.8, z, 2.5, 0.04, 1.4, '#5a3d22');
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 3; k++)
        B(
          x - 0.9 + i * 0.6,
          0.84 + k * 0.06,
          z + (k % 2 ? 0.15 : -0.15) * 0,
          0.48,
          0.055,
          0.9,
          ['#ecebe6', '#222326', '#b3262b', '#8d9093'][(i + k) % 4],
        );
    ob(x, z, 1.3, 0.75);
  }
  // checkout: counter, register, accessory case, clerk
  const cx = 6.2,
    cz = 9.2;
  B(cx, 0, cz, 0.9, 1.02, 3.4, '#6b4a2a');
  B(cx, 1.02, cz, 1, 0.06, 3.5, '#3a2a1a');
  B(cx, 1.08, cz + 0.9, 0.4, 0.3, 0.5, '#2b2f33');
  B(cx, 1.08, cz - 0.5, 0.26, 0.03, 0.32, '#e8e8e4');
  ob(cx, cz, 0.55, 1.75);
  B(cx, 0, cz - 3.6, 0.75, 0.95, 3, '#5a3d22');
  B(cx, 0.95, cz - 3.6, 0.8, 0.05, 3.05, '#bcd3dc');
  for (let i = 0; i < 9; i++) {
    const z = cz - 4.9 + i * 0.32,
      c = ['#111214', '#d4af37', '#b3262b', '#3a2616', '#1d1d1f'][i % 5];
    B(cx, 0.7, z, 0.12, 0.05, 0.18, c);
  }
  ob(cx, cz - 3.6, 0.45, 1.55);
  const ck = person('#5a3d22', '#5a4630');
  ck.position.set(cx + 1.25, 0, cz);
  ck.rotation.y = -PI / 2;
  room.add(ck);
  sign(room, 'CHECKOUT', w / 2 - 0.06, 2.75, cz, -PI / 2, 2, 0.4, { bg: '#d1262b', fg: '#f4ead2', em: 0.3 });
  sign(room, ['BOOTS & SHOES', 'WORK  ·  WESTERN  ·  CASUAL'], 0, 3.33, -d / 2 + 0.12, 0, 6, 0.5, {
    bg: '#d1262b',
    fg: '#f4ead2',
    em: 0.3,
  });
  room.add(q.mesh(mat, 0, 0));
  room.add(new T.HemisphereLight(0xfff6e6, 0x5a4a3a, 1.5));
  for (const [x, z] of [
    [-4, -6],
    [4, -6],
    [-4, 4],
    [4, 4],
    [0, -10],
    [0, 9],
  ]) {
    const L = new T.PointLight(0xfff1d6, 9, 13, 1.6);
    L.position.set(x, 3.2, z);
    room.add(L);
  }
  RM = { w, d, obs, seats: [], clerk: ck, cx: 99, cz: 99, wcx: cx, wcz: cz };
  world.visible = false;
  sky.visible = false;
  room.visible = true;
  sun.visible = hemi.visible = false;
  S.ix = 0;
  S.iz = d / 2 - 1.1;
  S.yaw = 0;
  S.pitch = 0;
  toast(`${WADE.n}. ${P.wades.hi}`);
}
function wadesAction() {
  const x = S.ix,
    z = S.iz,
    e = RM;
  if (!e || e.wcx == null) return null;
  if (Math.abs(z - e.wcz) < 2.2 && Math.abs(x - e.wcx) < 2.3) return ['Shop everything', () => fitUI('top')];
  if (Math.abs(z - (e.wcz - 3.6)) < 1.9 && Math.abs(x - e.wcx) < 2) return ['Shop accessories', () => fitUI('acc')];
  if (x > e.w / 2 - 2.4 && Math.abs(z + 5.2) < 1.4) return ['Change outfit', () => fitUI('mine')];
  if (z < -e.d / 2 + 3.6) return ['Shop boots & shoes', () => fitUI('shoes')];
  if (x < -e.w / 2 + 2.2 && z > 2.5) return ['Shop hats', () => fitUI('hat')];
  if (x < -e.w / 2 + 2.2) return ['Shop pants', () => fitUI('pants')];
  if (x > e.w / 2 - 2.2 && z > -4) return ['Shop shirts & jackets', () => fitUI('top')];
  for (const [rx, rz, t] of [
    [-4, -4, 'top'],
    [4.2, -4.5, 'outer'],
    [-4.4, 1.5, 'top'],
    [4.2, 1.2, 'outer'],
    [-4.5, 7.2, 'top'],
  ])
    if (Math.hypot(x - rx, z - rz) < 2.1) return [t == 'outer' ? 'Shop jackets' : 'Shop shirts', () => fitUI(t)];
  return null;
}
// ---- the shop menu with a try-on preview
const WPV = {};
function wpRender(F) {
  const cv = $('wpcv');
  if (!cv) return;
  if (!WPV.r) {
    WPV.r = new T.WebGLRenderer({
      canvas: document.createElement('canvas'),
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    WPV.r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    WPV.sc = new T.Scene();
    WPV.sc.add(new T.HemisphereLight(0xffffff, 0x6a5a48, 2.2));
    const dl = new T.DirectionalLight(0xffffff, 1.6);
    dl.position.set(2, 3, 4);
    WPV.sc.add(dl);
    WPV.cam = new T.PerspectiveCamera(30, 180 / 250, 0.1, 20);
    WPV.cam.position.set(0, 1.05, 4.1);
    WPV.cam.lookAt(0, 0.95, 0);
  }
  WPV.r.setSize(180, 250, false);
  if (WPV.m) WPV.sc.remove(WPV.m);
  WPV.m = fitBody(F);
  WPV.sc.add(WPV.m);
  WPV.F = F;
  cancelAnimationFrame(WPV.raf);
  const t0 = performance.now();
  const loop = () => {
    const c = $('wpcv');
    if (!c || $('menu').style.display != 'flex') return;
    WPV.m.rotation.y = Math.sin((performance.now() - t0) / 1400) * 0.9;
    WPV.r.render(WPV.sc, WPV.cam);
    const x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    x.drawImage(WPV.r.domElement, 0, 0, c.width, c.height);
    WPV.raf = requestAnimationFrame(loop);
  };
  loop();
}
const TRUNK_S = ['hat', 'face', 'eyes', 'neck', 'belt', 'back', 'hands', 'wrist'];
function fitUI(tab, home, trunk) {
  let cur = home ? 'mine' : tab,
    trial = null;
  if (trunk) snd(140, 0.18, 'square', 0.06);
  const draw = () => {
    const list = Object.entries(ITEMS).filter(
      ([id, it]) =>
        (!it.gift || it.rep || FIT.own.includes(id)) &&
        (cur == 'mine'
          ? FIT.own.includes(id) && (!trunk || TRUNK_S.includes(it.s))
          : cur == 'acc'
            ? ['face', 'eyes', 'neck', 'belt', 'back', 'hands', 'wrist'].includes(it.s)
            : it.s == cur),
    );
    const F = fitMine();
    if (trial) F[ITEMS[trial].s] = trial;
    $('menub').innerHTML =
      `<h2>${trunk ? 'Trunk' : home ? 'Your wardrobe' : WADE.n}</h2><p>${trunk ? 'Your hats, masks, glasses and other accessories ride along in here. Tap one to put it on or take it off.' : home ? 'Everything you own. Tap anything to put it on or take it off.' : cur == 'mine' ? 'Your closet. Tap anything to put it on or take it off.' : P.wades.hi + ' Tap an item to try it on.'} You have ${money(S.money)}.</p>
  <div style="display:${home ? 'none' : 'flex'};gap:6px;flex-wrap:wrap;margin:0 0 10px">${FIT_TABS.map(([k, n]) => `<button class="wt" data-t="${k}" style="padding:7px 11px;border-radius:999px;font-weight:800;${k == cur ? 'background:#d1262b;color:#fff' : 'background:#ece6d4'}">${n}</button>`).join('')}</div>
  <div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap"><canvas id="wpcv" width="360" height="500" style="width:150px;height:208px;border-radius:12px;background:linear-gradient(#f6f1e4,#e2d7bd);flex:none" aria-label="Preview of your outfit"></canvas>
  <div style="flex:1 1 220px;max-height:330px;overflow:auto">${
    list.length
      ? list
          .map(([id, it]) => {
            const own = FIT.own.includes(id),
              on = FIT.wear[it.s] == id;
            if (it.rep && !own)
              return `<div class="row wi" data-i="${id}" data-lk="${lockText(it.n, it.rep)}" style="cursor:pointer;${trial == id ? 'background:#fff4d6;border-radius:8px' : ''}"><span style="position:relative;width:34px;height:34px;border-radius:8px;background:${it.c};box-shadow:inset 0 0 0 1px #0003;flex:none">${LOCK.replace(/28px/g, '20px').replace('15px', '11px')}</span><b style="flex:1;opacity:.7">${it.n}</b><span>Locked</span></div>`;
            return `<div class="row wi" data-i="${id}" style="cursor:pointer;${trial == id ? 'background:#fff4d6;border-radius:8px' : ''}"><span style="width:18px;height:18px;border-radius:5px;background:${it.c};box-shadow:inset 0 0 0 1px #0003;flex:none"></span><b style="flex:1">${it.n}${it.d ? `<br><span style="font-weight:500;font-size:13px;opacity:.75">${it.d}</span>` : ''}</b><span>${own ? (on ? 'Wearing' : 'Owned') : money(it.$)}</span><button class="wb" data-i="${id}" style="min-width:74px;${!own ? 'background:#00693e;color:#fff' : ''}">${own ? (on ? 'Take off' : 'Wear') : 'Buy'}</button></div>`;
          })
          .join('')
      : trunk
        ? '<p>No accessories yet. Hats, masks and the rest from Wade’s or Dan show up here.</p>'
        : '<p>Nothing here yet. Buy something and it lands in your closet.</p>'
  }</div></div>
  <div class="act"><button id="wx" class="p">Done</button></div>`;
    $('menub')
      .querySelectorAll('.wt')
      .forEach(
        b =>
          (b.onclick = () => {
            cur = b.dataset.t;
            trial = null;
            draw();
          }),
      );
    $('menub')
      .querySelectorAll('.wi')
      .forEach(
        r =>
          (r.onclick = e => {
            if (e.target.classList.contains('wb')) return;
            const id = r.dataset.i;
            trial = trial == id ? null : id;
            const st = r.parentNode.scrollTop;
            draw();
            const L = $('menub').querySelector('.wi')?.parentNode;
            if (L) L.scrollTop = st;
          }),
      );
    $('menub')
      .querySelectorAll('.wb')
      .forEach(
        b =>
          (b.onclick = () => {
            const id = b.dataset.i,
              it = ITEMS[id],
              own = FIT.own.includes(id),
              L = b.closest('.wi').parentNode,
              st = L.scrollTop;
            if (!own) {
              if (it.$ > S.money + 0.001) {
                toast(`${it.n} is ${money(it.$)}. You have ${money(S.money)}.`, 2600);
                return;
              }
              S.money -= it.$;
              FIT.own.push(id);
              FIT.wear[it.s] = id;
              save();
              hud();
              snd(880, 0.12);
              toast(`Bought ${it.n.toLowerCase()} for ${money(it.$)}. You're wearing it.`, 2400);
            } else if (FIT.wear[it.s] == id) delete FIT.wear[it.s];
            else FIT.wear[it.s] = id;
            if (it.s == 'pants' && ITEMS[id].st == 'bib' && FIT.wear.belt) 0;
            trial = null;
            fitSave();
            draw();
            const L2 = $('menub').querySelector('.wi')?.parentNode;
            if (L2) L2.scrollTop = st;
          }),
      );
    $('wx').onclick = () => dlg('menu', false);
    wpRender(F);
  };
  dlg('menu', true);
  draw();
}
// riders on motorcycles and dirt bikes wear the rider's own outfit
function fitRider(F, y) {
  const q = new G(),
    f = tf(0, 0, 0, 0),
    it = s => (F[s] ? ITEMS[F[s]] : null),
    B = (x, yy, z, w, h, d, c) => q.box(f, x, yy, z, w, h, d, c),
    skin = '#e7bd9b';
  const top = it('top'),
    out = it('outer'),
    pan = it('pants'),
    sho = it('shoes'),
    hat = it('hat'),
    tc = top ? top.c : F.col || '#2b4a7a',
    pc = pan ? pan.c : '#3b4658',
    st = top ? top.st : '',
    short = st == 'tee' || st == 'polo' || st == 'tank';
  const bc = out ? out.c : tc,
    ac = out && out.st != 'vest' ? out.c : tc;
  B(0, y, -0.3, 0.42, 0.6, 0.26, bc);
  if (out && out.st == 'vest') B(0, y + 0.1, -0.3, 0.3, 0.48, 0.27, tc);
  if (!out && st == 'plaid') for (const yy of [y + 0.15, y + 0.38]) B(0, yy, -0.3, 0.43, 0.04, 0.27, top.c2);
  if (!out && st == 'hivis') B(0, y + 0.22, -0.3, 0.43, 0.05, 0.27, top.c2);
  if (!out && st == 'hood') B(0, y + 0.5, -0.45, 0.3, 0.22, 0.08, top.c2);
  if (out && (out.st == 'coat' || out.st == 'camo' || out.st == 'puffer'))
    B(0, y + 0.56, -0.31, 0.44, 0.07, 0.28, out.c2);
  for (const s of [-1, 1]) {
    if (short && !out) {
      B(s * 0.24, y + 0.3, 0.12, 0.1, 0.1, 0.26, skin);
      B(s * 0.24, y + 0.3, -0.12, 0.105, 0.105, 0.24, st == 'tank' ? skin : tc);
    } else B(s * 0.24, y + 0.3, 0, 0.1, 0.1, 0.5, ac);
    if (it('hands')) B(s * 0.24, y + 0.29, 0.25, 0.11, 0.11, 0.08, it('hands').c);
    B(s * 0.17, y - 0.22, -0.15, 0.12, 0.18, 0.4, pc);
    if (pan && pan.st == 'shorts') {
      B(s * 0.2, y - 0.55, 0, 0.12, 0.4, 0.12, skin);
      B(s * 0.2, y - 0.32, 0, 0.125, 0.12, 0.125, pc);
    } else B(s * 0.2, y - 0.55, 0, 0.12, 0.4, 0.12, pc);
    if (sho) {
      const h = Math.max(0.1, Math.min(0.4, sho.h));
      B(s * 0.2, y - 0.58, 0, 0.13, h, 0.13, sho.c);
      B(s * 0.2, y - 0.58, 0.06, 0.13, 0.08, 0.2, sho.c);
      if (sho.st == 'cowboy') B(s * 0.2, y - 0.58 + h - 0.04, 0, 0.135, 0.03, 0.135, sho.c2);
    }
  }
  B(0, y + 0.6, -0.22, 0.26, 0.28, 0.26, skin);
  if (it('eyes')) B(0, y + 0.72, -0.085, 0.25, 0.06, 0.02, it('eyes').c);
  if (hat) {
    const c = hat.c;
    if (hat.st == 'cowboy') {
      B(0, y + 0.84, -0.22, 0.6, 0.025, 0.52, c);
      B(0, y + 0.86, -0.23, 0.29, 0.16, 0.29, c);
      B(0, y + 0.865, -0.23, 0.295, 0.035, 0.295, hat.c2);
    } else if (hat.st == 'cap') {
      B(0, y + 0.8, -0.23, 0.3, 0.13, 0.3, c);
      B(0, y + 0.81, -0.03, 0.27, 0.025, 0.16, hat.c2 || c);
    } else if (hat.st == 'beanie') B(0, y + 0.76, -0.23, 0.3, 0.18, 0.3, c);
    else B(0, y + 0.81, -0.22, 0.32, 0.15, 0.33, c);
  } else B(0, y + 0.84, -0.22, 0.3, 0.2, 0.3, '#202020');
  if (it('back')) B(0, y + 0.08, -0.5, 0.34, 0.42, 0.14, it('back').c);
  if (it('neck')) B(0, y + 0.5, -0.16, 0.2, 0.08, 0.02, it('neck').c);
  const m = q.mesh(mat);
  m.userData.y = y;
  return m;
}
function riderFit(car, F) {
  if (!car || !car.rider) return;
  const old = car.rider,
    nb = fitRider(F, old.userData.y);
  nb.visible = old.visible;
  nb.position.copy(old.position);
  car.remove(old);
  car.add(nb);
  car.rider = nb;
}
