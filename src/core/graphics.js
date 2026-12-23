// Tone mapping, sky, ambient occlusion and quality settings

// ---- Graphics: filmic tone mapping, a living sky, ambient occlusion and quality settings ----
const IS_XBOX = /Xbox/i.test(navigator.userAgent);
const GFX = {
  lvl: (() => {
    try {
      const v = localStorage.gtaGfx;
      if (['low', 'medium', 'high'].includes(v) && !(IS_XBOX && v != 'low' && !localStorage.gtaGfxXb)) return v;
    } catch (e) {}
    return touch || IS_XBOX ? 'low' : 'medium';
  })(),
  rt: null,
  aoRT: null,
  blRT: null,
  fsq: null,
};
const GFXL = {
  low: { pr: 1, sh: 1024, soft: false, ao: false, ns: 0, box: 75, rain: 800, snow: 600 },
  medium: { pr: 1.5, sh: 2048, soft: true, ao: true, ns: 10, box: 75, rain: 2000, snow: 1500 },
  high: { pr: 2, sh: 4096, soft: true, ao: true, ns: 16, box: 95, rain: 3500, snow: 2500 },
};
R.toneMapping = T.ACESFilmicToneMapping;
R.toneMappingExposure = 1.25;
// sky: gradient, sun disc and glow, drifting clouds, stars at night, lightning flashes
Object.assign(skyU, {
  sd: { value: new T.Vector3(0, 1, 0) },
  sc: { value: new T.Color(1, 1, 1) },
  cl: { value: new T.Color(1, 1, 1) },
  cov: { value: 0.2 },
  dk: { value: 0 },
  tm: { value: 0 },
  nt: { value: 0 },
  fl: { value: 0 },
});
sky.material = new T.ShaderMaterial({
  uniforms: skyU,
  side: T.BackSide,
  depthWrite: false,
  fog: false,
  vertexShader:
    'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 a,b,sd,sc,cl;uniform float cov,dk,tm,nt,fl;varying vec3 p;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 x){float v=0.,w=.5;for(int i=0;i<5;i++){v+=w*vn(x);x=x*2.03+vec2(1.7,9.2);w*=.5;}return v;}
void main(){vec3 d=normalize(p);float h=clamp(d.y*2.2,0.,1.);vec3 col=mix(b,a,pow(h,.7));
 float s=max(dot(d,sd),0.);col+=sc*(pow(s,900.)*7.+pow(s,24.)*.4+pow(s,4.)*.08)*(1.-cov*.9);
 if(nt>0.&&d.y>0.){vec3 q=floor(d*420.);float r=fract(sin(dot(q,vec3(12.99,78.23,45.16)))*43758.55);col+=vec3(smoothstep(.9975,1.,r))*nt*1.6*(1.-cov)*smoothstep(0.,.25,d.y);}
 if(d.y>0.){vec2 uv=d.xz/(d.y+.08)*.9+vec2(tm*.004,tm*.0016);float n=fbm(uv);float th=mix(.74,.26,cov);float c=smoothstep(th,th+.24,n)*smoothstep(0.,.12,d.y);float lit=clamp(fbm(uv*1.7+3.)*1.25,0.,1.);vec3 cc=mix(cl*.6,cl,lit)+sc*pow(s,6.)*.3*(1.-cov);cc*=1.-dk*.6;col=mix(col,cc,c*(.6+.38*cov));}
 col*=1.-dk*.5;col+=vec3(.75,.8,1.)*fl;gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
});
function skyApply() {
  const t = performance.now() / 1000;
  skyU.tm.value = t;
  const d = sun.position.clone().sub(sun.target.position).normalize();
  skyU.sd.value.copy(d);
  const day = clamp(sun.intensity / 1.6, 0, 1);
  skyU.nt.value = clamp(1 - sun.intensity / 0.5, 0, 1);
  skyU.sc.value.copy(sun.color).multiplyScalar(0.4 + day * 0.8);
  const low = clamp(1 - d.y * 3, 0, 1);
  skyU.cl.value
    .setRGB(0.06 + 0.94 * day, 0.07 + 0.93 * day, 0.09 + 0.91 * day)
    .lerp(cA.copy(sun.color).multiplyScalar(day * 1.1 + 0.05), low * 0.55);
}
// ambient occlusion: render the scene into a buffer, darken creases and contact points, then tone map to the screen
const FSC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  FSS = new T.Scene();
const fsMat = (fs, u) =>
  new T.ShaderMaterial({
    uniforms: u,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'precision highp float;\nprecision highp sampler2D;\n' + fs,
  });
const AOU = {
  qb: { value: 0 },
  tD: { value: null },
  pI: { value: new T.Matrix4() },
  pM: { value: new T.Matrix4() },
  res: { value: new T.Vector2(1, 1) },
  rad: { value: 2.2 },
};
const BLU = {
  tA: { value: null },
  tD: { value: null },
  res: { value: new T.Vector2(1, 1) },
  nr: { value: 0.12 },
  fr: { value: 3200 },
};
const CMU = { tC: { value: null }, tA: { value: null }, str: { value: 0.85 }, dbg: { value: 0 } };
let aoMat = null;
const blMat = fsMat(
  `#include <packing>
uniform sampler2D tA,tD;uniform vec2 res;uniform float nr,fr;varying vec2 vUv;
float lz(vec2 u){return -perspectiveDepthToViewZ(texture2D(tD,u).x,nr,fr);}
void main(){float z0=lz(vUv),c=0.,w=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 u=vUv+vec2(float(x),float(y))/res;float wt=1./(1.+abs(lz(u)-z0)*3.);c+=texture2D(tA,u).r*wt;w+=wt;}gl_FragColor=vec4(vec3(c/w),1.);}`,
  BLU,
);
const cmMat = fsMat(
  `uniform sampler2D tC,tA;uniform float str,dbg;varying vec2 vUv;void main(){vec4 c=texture2D(tC,vUv);float a=texture2D(tA,vUv).r;c.rgb*=mix(1.,a,str);if(dbg>.5)c.rgb=vec3(a*.6);gl_FragColor=vec4(c.rgb,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  CMU,
);
function makeAoMat(ns) {
  return fsMat(
    `uniform sampler2D tD;uniform mat4 pI,pM;uniform vec2 res;uniform float rad,qb;varying vec2 vUv;
float gd(vec2 u){float d=texture2D(tD,u).x;return qb>0.?floor(d*qb)/qb:d;}
vec3 vp(vec2 u){float d=gd(u);vec4 v=pI*vec4(u*2.-1.,d*2.-1.,1.);return v.xyz/v.w;}
void main(){float d=gd(vUv);if(d>=1.){gl_FragColor=vec4(1.);return;}
 vec3 P=vp(vUv);vec2 px=1./res;vec3 N=normalize(cross(vp(vUv+vec2(px.x,0.))-P,vp(vUv+vec2(0.,px.y))-P));if(dot(N,P)>0.)N=-N;
 float ssR=min(rad*pM[1][1]*.5*res.y/(-P.z),60.);if(ssR<1.5){gl_FragColor=vec4(1.);return;}
 float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,ao=0.;
 for(int i=0;i<${ns};i++){float t=(float(i)+.5)/${ns}.;float a=an+t*${ns}.*2.39996;vec3 v=vp(vUv+vec2(cos(a),sin(a))*t*ssR*px)-P;float vv=dot(v,v);ao+=max(0.,dot(v,N)-.2*sqrt(vv)+P.z*.0015)/(vv+.05)*(1.-smoothstep(rad*rad,4.*rad*rad,vv));}
 ao=pow(clamp(1.-2.6*rad*ao/${ns}.,0.,1.),1.4);ao=mix(ao,1.,smoothstep(50.,130.,-P.z));gl_FragColor=vec4(vec3(ao),1.);}`,
    AOU,
  );
}
function gfxSize() {
  if (!GFX.rt) return;
  const s = new T.Vector2();
  R.getDrawingBufferSize(s);
  GFX.rt.setSize(s.x, s.y);
  const hw = Math.max(1, s.x >> 1),
    hh = Math.max(1, s.y >> 1);
  GFX.aoRT.setSize(hw, hh);
  GFX.blRT.setSize(hw, hh);
  AOU.res.value.set(hw, hh);
  BLU.res.value.set(hw, hh);
}
function gfxApply() {
  const L = GFXL[GFX.lvl];
  R.setPixelRatio(Math.min(devicePixelRatio, L.pr));
  resize();
  R.shadowMap.type = L.soft ? T.PCFSoftShadowMap : T.PCFShadowMap;
  sun.shadow.mapSize.set(L.sh, L.sh);
  if (sun.shadow.map) {
    sun.shadow.map.dispose();
    sun.shadow.map = null;
  }
  {
    const s = sun.shadow.camera;
    s.left = s.bottom = -L.box;
    s.right = s.top = L.box;
    s.updateProjectionMatrix();
  }
  scene.traverse(o => {
    if (o.material) {
      for (const m of [].concat(o.material)) m.needsUpdate = true;
    }
  });
  if (GFX.rt) {
    GFX.rt.dispose();
    GFX.aoRT.dispose();
    GFX.blRT.dispose();
    GFX.rt = null;
  }
  if (L.ao && R.capabilities.isWebGL2 && R.capabilities.precision == 'highp') {
    const s = new T.Vector2();
    R.getDrawingBufferSize(s);
    const dt = new T.DepthTexture(s.x, s.y);
    dt.type = T.FloatType;
    GFX.rt = new T.WebGLRenderTarget(s.x, s.y, { type: T.HalfFloatType, samples: touch ? 0 : 4, depthTexture: dt });
    GFX.aoRT = new T.WebGLRenderTarget(1, 1, { type: T.UnsignedByteType });
    GFX.blRT = new T.WebGLRenderTarget(1, 1, { type: T.UnsignedByteType });
    aoMat = makeAoMat(L.ns);
    if (!GFX.fsq) {
      GFX.fsq = new T.Mesh(new T.PlaneGeometry(2, 2));
      GFX.fsq.frustumCulled = false;
      FSS.add(GFX.fsq);
    }
    gfxSize();
    // some browsers (Edge on Xbox) can't draw into this kind of buffer: fall back to plain rendering instead of a white screen
    try {
      const gl = R.getContext();
      R.setRenderTarget(GFX.rt);
      const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      R.setRenderTarget(null);
      if (st !== gl.FRAMEBUFFER_COMPLETE) {
        GFX.rt.dispose();
        GFX.aoRT.dispose();
        GFX.blRT.dispose();
        GFX.rt = null;
      }
    } catch (e) {
      try {
        R.setRenderTarget(null);
      } catch (x) {}
      GFX.rt = null;
    }
  }
  gfxBtn();
}
function gfxRender() {
  if (!GFX.rt) {
    R.setRenderTarget(null);
    R.render(scene, cam);
    return;
  }
  R.setRenderTarget(GFX.rt);
  R.render(scene, cam);
  AOU.tD.value = GFX.rt.depthTexture;
  AOU.pI.value.copy(cam.projectionMatrixInverse);
  AOU.pM.value.copy(cam.projectionMatrix);
  GFX.fsq.material = aoMat;
  R.setRenderTarget(GFX.aoRT);
  R.render(FSS, FSC);
  BLU.tA.value = GFX.aoRT.texture;
  BLU.tD.value = GFX.rt.depthTexture;
  BLU.nr.value = cam.near;
  BLU.fr.value = cam.far;
  GFX.fsq.material = blMat;
  R.setRenderTarget(GFX.blRT);
  R.render(FSS, FSC);
  CMU.tC.value = GFX.rt.texture;
  CMU.tA.value = GFX.blRT.texture;
  GFX.fsq.material = cmMat;
  R.setRenderTarget(null);
  R.render(FSS, FSC);
}
addEventListener('resize', () => {
  if (GFX.rt) gfxSize();
});
function gfxBtn() {
  const b = $('gfxb');
  if (b) b.textContent = 'Graphics: ' + GFX.lvl[0].toUpperCase() + GFX.lvl.slice(1) + ' · tap to change';
}
(() => {
  const m = $('hmb') || $('pvpb') || $('mutes');
  if (!m) return;
  const b = document.createElement('button');
  b.id = 'gfxb';
  b.type = 'button';
  b.style.cssText =
    'margin-top:8px;width:100%;min-height:42px;border-radius:9px;font-weight:800;background:#eef0e6;color:#3a3d1f;box-shadow:inset 0 0 0 2px #3a3d1f';
  b.onclick = () => {
    const o = ['low', 'medium', 'high'];
    GFX.lvl = o[(o.indexOf(GFX.lvl) + 1) % 3];
    try {
      localStorage.gtaGfx = GFX.lvl;
      if (IS_XBOX) localStorage.gtaGfxXb = 1;
    } catch (e) {}
    gfxApply();
    toast(
      {
        low: 'Low graphics: fastest, no ambient shading.',
        medium: 'Medium graphics: soft shadows and ambient shading.',
        high: 'High graphics: sharpest shadows and most detail. Needs a strong computer.',
      }[GFX.lvl],
      2600,
    );
  };
  m.insertAdjacentElement('afterend', b);
  gfxBtn();
})();
