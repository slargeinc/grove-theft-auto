// Shared helpers, the geometry builder, materials, renderer, scene, camera and sky

const T = THREE,
  $ = i => document.getElementById(i),
  PI = Math.PI,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  lerp = (a, b, t) => a + (b - a) * t;
const touch = matchMedia('(pointer:coarse)').matches;
if (touch) document.body.classList.add('touch');
const C = {},
  col = h => C[h] || (C[h] = new T.Color(h).toArray());
let sd = 7;
const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
// ---- geometry builder
class G {
  constructor() {
    this.p = [];
    this.c = [];
  }
  tri(a, b, c, k) {
    this.p.push(...a, ...b, ...c);
    const q = col(k);
    for (let i = 0; i < 3; i++) this.c.push(q[0], q[1], q[2]);
  }
  quad(a, b, c, d, k) {
    this.tri(a, b, c, k);
    this.tri(a, c, d, k);
  }
  box(f, x, y, z, w, h, d, k, top) {
    const X = w / 2,
      Z = d / 2,
      v = (i, j, l) => f(x + i * X, y + j * h, z + l * Z);
    this.quad(v(-1, 0, 1), v(1, 0, 1), v(1, 1, 1), v(-1, 1, 1), k);
    this.quad(v(1, 0, -1), v(-1, 0, -1), v(-1, 1, -1), v(1, 1, -1), k);
    this.quad(v(1, 0, 1), v(1, 0, -1), v(1, 1, -1), v(1, 1, 1), k);
    this.quad(v(-1, 0, -1), v(-1, 0, 1), v(-1, 1, 1), v(-1, 1, -1), k);
    this.quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), top || k);
  }
  mesh(m, sh = 1, rc = 1) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals();
    const o = new T.Mesh(g, m);
    o.castShadow = !!sh;
    o.receiveShadow = !!rc;
    return o;
  }
}
const tf = (ox, oy, oz, r) => {
  const c = Math.cos(r),
    s = Math.sin(r);
  return (x, y, z) => [ox + x * c + z * s, oy + y, oz - x * s + z * c];
};
const L = o => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, ...o });
const mat = L(),
  roadMat = L({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
  paintMat = L({ polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }),
  areaMat = L({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
  winMat = L({ emissive: 0xffc766, emissiveIntensity: 0 });
const R = new T.WebGLRenderer({ canvas: $('c'), antialias: !touch, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 1.75));
R.shadowMap.enabled = true;
R.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(),
  world = new T.Group(),
  room = new T.Group();
scene.add(world, room);
room.visible = false;
const cam = new T.PerspectiveCamera(70, 1, 0.12, 3200);
cam.rotation.order = 'YXZ';
scene.fog = new T.Fog(0xbfd4df, 250, 1500);
const sun = new T.DirectionalLight(0xffffff, 2),
  hemi = new T.HemisphereLight(0xcfe4f5, 0x6b6a4a, 1.2);
sun.castShadow = true;
sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
{
  const s = sun.shadow.camera;
  s.left = s.bottom = -75;
  s.right = s.top = 75;
  s.near = 1;
  s.far = 420;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
}
scene.add(sun, sun.target, hemi);
const skyU = { a: { value: new T.Color() }, b: { value: new T.Color() } };
const sky = new T.Mesh(
  new T.SphereGeometry(2800, 24, 12),
  new T.ShaderMaterial({
    uniforms: skyU,
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader:
      'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'uniform vec3 a,b;varying vec3 p;void main(){float h=clamp(normalize(p).y*2.2,0.,1.);gl_FragColor=vec4(mix(b,a,pow(h,.7)),1.);\n#include <colorspace_fragment>\n}',
  }),
);
scene.add(sky);
const head = new T.SpotLight(0xfff1d0, 0, 70, 0.5, 0.6, 1.2);
scene.add(head, head.target);
function resize() {
  R.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.fov = cam.aspect < 0.8 ? 82 : 68;
  cam.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
function textTex(lines, o = {}) {
  const c = document.createElement('canvas');
  c.width = o.w || 512;
  c.height = o.h || 128;
  const x = c.getContext('2d');
  x.fillStyle = o.bg || '#fff';
  x.fillRect(0, 0, c.width, c.height);
  if (o.bd) {
    x.strokeStyle = o.bd;
    x.lineWidth = 10;
    x.strokeRect(5, 5, c.width - 10, c.height - 10);
  }
  x.fillStyle = o.fg || '#111';
  x.textBaseline = 'middle';
  x.textAlign = o.al || 'center';
  lines = [].concat(lines);
  const lh = c.height / lines.length;
  lines.forEach((s, i) => {
    let f = Math.min(lh * 0.72, o.max || 999);
    do {
      x.font = `900 ${f}px Overpass,Arial,sans-serif`;
      f -= 2;
    } while (x.measureText(s).width > c.width * 0.92 && f > 8);
    x.fillText(s, o.al == 'left' ? c.width * 0.05 : c.width / 2, lh * (i + 0.55));
  });
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function sign(par, lines, x, y, z, r, w, h, o = {}) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshLambertMaterial({
      map: textTex(lines, { w: 512, h: Math.max(64, Math.round((512 * h) / w)), ...o }),
      emissive: 0xffffff,
      emissiveIntensity: o.em ?? 0.12,
      side: T.FrontSide,
    }),
  );
  m.material.emissiveMap = m.material.map;
  m.position.set(x, y, z);
  m.rotation.y = r;
  par.add(m);
  if (o.two) {
    const b = m.clone();
    b.rotation.y = r + PI;
    par.add(b);
  }
  return m;
}
