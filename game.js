"use strict";{
const T=THREE,$=i=>document.getElementById(i),PI=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const touch=matchMedia('(pointer:coarse)').matches;if(touch)document.body.classList.add('touch');
const C={},col=h=>C[h]||(C[h]=new T.Color(h).toArray());
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
// ---- geometry builder
class G{constructor(){this.p=[];this.c=[]}
 tri(a,b,c,k){this.p.push(...a,...b,...c);const q=col(k);for(let i=0;i<3;i++)this.c.push(q[0],q[1],q[2])}
 quad(a,b,c,d,k){this.tri(a,b,c,k);this.tri(a,c,d,k)}
 box(f,x,y,z,w,h,d,k,top){const X=w/2,Z=d/2,v=(i,j,l)=>f(x+i*X,y+j*h,z+l*Z);
  this.quad(v(-1,0,1),v(1,0,1),v(1,1,1),v(-1,1,1),k);this.quad(v(1,0,-1),v(-1,0,-1),v(-1,1,-1),v(1,1,-1),k);
  this.quad(v(1,0,1),v(1,0,-1),v(1,1,-1),v(1,1,1),k);this.quad(v(-1,0,-1),v(-1,0,1),v(-1,1,1),v(-1,1,-1),k);
  this.quad(v(-1,1,1),v(1,1,1),v(1,1,-1),v(-1,1,-1),top||k)}
 mesh(m,sh=1,rc=1){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.computeVertexNormals();const o=new T.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=!!rc;return o}}
const tf=(ox,oy,oz,r)=>{const c=Math.cos(r),s=Math.sin(r);return(x,y,z)=>[ox+x*c+z*s,oy+y,oz-x*s+z*c]};
const L=o=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...o});
const mat=L(),roadMat=L({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),paintMat=L({polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),areaMat=L({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),winMat=L({emissive:0xffc766,emissiveIntensity:0});
const R=new T.WebGLRenderer({canvas:$('c'),antialias:!touch,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,touch?1.5:1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),world=new T.Group(),room=new T.Group();scene.add(world,room);room.visible=false;
const cam=new T.PerspectiveCamera(70,1,.12,3200);cam.rotation.order='YXZ';
scene.fog=new T.Fog(0xbfd4df,250,1500);
const sun=new T.DirectionalLight(0xffffff,2),hemi=new T.HemisphereLight(0xcfe4f5,0x6b6a4a,1.2);sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);
{const s=sun.shadow.camera;s.left=s.bottom=-75;s.right=s.top=75;s.near=1;s.far=420;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05}
scene.add(sun,sun.target,hemi);
const skyU={a:{value:new T.Color()},b:{value:new T.Color()}};
const sky=new T.Mesh(new T.SphereGeometry(2800,24,12),new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying vec3 p;void main(){float h=clamp(normalize(p).y*2.2,0.,1.);gl_FragColor=vec4(mix(b,a,pow(h,.7)),1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky);
const head=new T.SpotLight(0xfff1d0,0,70,.5,.6,1.2);scene.add(head,head.target);
function resize(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.8?82:68;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
function textTex(lines,o={}){const c=document.createElement('canvas');c.width=o.w||512;c.height=o.h||128;const x=c.getContext('2d');x.fillStyle=o.bg||'#fff';x.fillRect(0,0,c.width,c.height);if(o.bd){x.strokeStyle=o.bd;x.lineWidth=10;x.strokeRect(5,5,c.width-10,c.height-10)}x.fillStyle=o.fg||'#111';x.textBaseline='middle';x.textAlign=o.al||'center';lines=[].concat(lines);const lh=c.height/lines.length;lines.forEach((s,i)=>{let f=Math.min(lh*.72,o.max||999);do{x.font=`900 ${f}px Overpass,Arial,sans-serif`;f-=2}while(x.measureText(s).width>c.width*.92&&f>8);x.fillText(s,o.al=='left'?c.width*.05:c.width/2,lh*(i+.55))});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function sign(par,lines,x,y,z,r,w,h,o={}){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:textTex(lines,{w:512,h:Math.max(64,Math.round(512*h/w)),...o}),emissive:0xffffff,emissiveIntensity:o.em??.12,side:T.FrontSide}));m.material.emissiveMap=m.material.map;m.position.set(x,y,z);m.rotation.y=r;par.add(m);if(o.two){const b=m.clone();b.rotation.y=r+PI;par.add(b)}return m}
// ---- menus & places
const P={
 freez:{n:'Coal Grove Freez-Ett',k:'diner',hi:'“Sauce on that?”',m:[['Footlong with sauce',4.99,30],['Cheeseburger',5.99,32],['Double cheeseburger',8.49,45],['The Whammer (shaved ham)',8.99,48],['Corn dog',3.69,18],['Curly fries',4.99,20],['Onion rings',4.99,20],['Milkshake',4.79,22]]},
 giov:{n:"Giovanni's Pizza",k:'pizza',hi:'“Eating in or picking up?”',job:1,m:[['Small pepperoni pizza',9.5,45],['Large deluxe pizza',18.95,80],['Ham & cheese sub',8.25,38],['Lasagna',9.95,50],['Garlic bread',4.5,18],['Salad',5.75,16],['Fountain drink',2.25,8]]},
 lj:{n:"L&J's Dairy Bar",k:'window',hi:'“What can I get you, hon?”',m:[['Zach Burger',6.49,42],['Soft-serve cone',2.75,14],['Banana split',5.95,28],['Banana milkshake',4.5,22],['Hot dog',2.95,18],['Corn dog',2.75,16],['Fried chicken dinner',8.95,50],['Broccoli bites',4.95,18]]},
 wendys:{n:"Wendy's",k:'diner',hi:'“Welcome in. What can I get started?”',thru:1,m:[['Cheeseburger',4.99,32],['Chicken sandwich',6.29,36],['Chili',3.79,24],['Fries',2.99,18],['Chocolate shake',3.19,20]]},
 subway:{n:'Subway',k:'diner',hi:'“What kind of bread?”',m:[['Turkey sub, 6 inch',6.49,32],['Meatball sub, 6 inch',6.79,36],['Italian footlong',10.99,60],['Cookie',1.25,8],['Chips',1.79,8]]},
 speedway:{n:'Speedway',k:'store',hi:'“Pump number?”',gas:3.09,m:[['Roller-grill hot dog',2.49,16],['Pizza slice',3.49,20],['Fountain drink',1.89,8],['Coffee',1.99,10],['Candy bar',2.19,10],['Chips',2.79,10]]},
 clarks:{n:"Clark's Pump-N-Shop",k:'store',hi:'“Hey there, find everything?”',gas:2.99,m:[['Breakfast biscuit',3.49,24],['Deli sandwich',5.49,32],['18-pack of pop',9.99,20],['Cold pop',2.19,8],['Peanuts',1.79,10]]},
 dollar:{n:'Family Dollar',k:'store',hi:'“Cart’s by the door.”',m:[['Bag of chips',2.5,12],['Cookies',2.25,12],['Frozen dinner',3.75,28],['Two-liter',2.35,10],['Trail mix',4,18]]}};
// ---- world state
let MPF=null,D,HT,g,deck=[],rg=new Map(),colG=new Map(),pumps=[],ents=[],cars=[],traffic=[],peds=[],train=[],trainPath;
const S={money:60,energy:100,bag:(()=>{try{const v=JSON.parse(localStorage.gtaBag||'[]');return Array.isArray(v)?v.filter(b=>Array.isArray(b)&&typeof b[0]=='string'&&b[3]!='smoke').slice(0,24):[]}catch(e){return[]}})(),t:10.5,mode:'title',x:0,z:0,y:0,yaw:0,pitch:0,car:null,place:null,job:null,done:0};
try{const s=JSON.parse(localStorage.cg1||'{}');if(s.money>=0)S.money=s.money;if(s.done)S.done=s.done}catch(e){}
const save=()=>{try{localStorage.cg1=JSON.stringify({money:S.money,done:S.done})}catch(e){}try{cloudSoon()}catch(e){}};
function tri(x,z){const u0=clamp((x-g.x0)/g.dx,0,g.nx-1.001),v0=clamp((z-g.z0)/g.dx,0,g.nz-1.001),i=u0|0,j=v0|0,u=u0-i,v=v0-j,k=j*g.nx+i,a=HT[k],b=HT[k+1],c=HT[k+g.nx],d=HT[k+g.nx+1];return(u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v))/50}
function segD(px,pz,a,b,c,d){const x=c-a,z=d-b,l=x*x+z*z||1,t=clamp(((px-a)*x+(pz-b)*z)/l,0,1);return[Math.hypot(px-a-x*t,pz-b-z*t),t]}
function ground(x,z,y=1e9){let h=tri(x,z);const ws=window.WALKS;if(ws)for(const w of ws){const q=w(x,z);if(q>h&&q<=y+1.6)h=q}for(const s of deck){if(x<s[7]||x>s[8]||z<s[9]||z>s[10])continue;const[d,t]=segD(x,z,s[0],s[1],s[3],s[4]);if(d<s[6]){const q=s[11]==4&&MPF?MPF(x,z):lerp(s[2],s[5],t);if(q<=y+1.6&&q>h)h=q}}return h}
const key=(a,b)=>a*4096+b,cell=(m,s,x0,z0,x1,z1,o)=>{for(let i=Math.floor(x0/s);i<=Math.floor(x1/s);i++)for(let j=Math.floor(z0/s);j<=Math.floor(z1/s);j++){const k=key(i+500,j+500);m.has(k)?m.get(k).push(o):m.set(k,[o])}};
function nearRoad(x,z){const l=rg.get(key(Math.floor(x/40)+500,Math.floor(z/40)+500));let b=null,bd=32;if(l)for(const s of l){const[d]=segD(x,z,s[0],s[1],s[2],s[3]);if(d-s[4]<bd){bd=d-s[4];b=s}}return b?[b,bd]:null}
function hit(x,z,r,y){ // push circle out of static colliders
 let px=x,pz=z,h=false;const l=colG.get(key(Math.floor(x/24)+500,Math.floor(z/24)+500));
 if(l)for(const o of l){if(o.y1<y+.3||o.y0>y+1.7)continue;
  if(o.r!=null){const c=Math.cos(o.r),s=Math.sin(o.r),dx=px-o.x,dz=pz-o.z,lx=dx*c-dz*s,lz=dx*s+dz*c,ex=o.w+r-Math.abs(lx),ez=o.d+r-Math.abs(lz);if(ex>0&&ez>0){h=true;let nx=lx,nz=lz;if(ex<ez)nx+=Math.sign(lx||1)*ex;else nz+=Math.sign(lz||1)*ez;px=o.x+nx*c+nz*s;pz=o.z-nx*s+nz*c}}
  else{const p=o.p,n=p.length/2;let ins=false,bd=1e9,bx=0,bz=0;for(let i=0,j=n-1;i<n;j=i++){const xi=p[2*i],zi=p[2*i+1],xj=p[2*j],zj=p[2*j+1];if((zi>pz)!=(zj>pz)&&px<(xj-xi)*(pz-zi)/(zj-zi)+xi)ins=!ins;const[d,t]=segD(px,pz,xj,zj,xi,zi);if(d<bd){bd=d;bx=xj+(xi-xj)*t;bz=zj+(zi-zj)*t}}
   if(ins||bd<r){h=true;const e=bd||.01,k=ins?-(r+bd)/e:(r-bd)/e;px+=(px-bx)*k;pz+=(pz-bz)*k}}}
 if(typeof BG!='undefined'&&BG&&BG.on){const q=bargeHit(px,pz,r,y);if(q){px=q[0];pz=q[1];h=true}}
 return[px,pz,h]}
const addOBB=(x,z,r,w,d,y0,y1)=>{const q=Math.hypot(w,d)+1;cell(colG,24,x-q,z-q,x+q,z+q,{x,z,r,w,d,y0,y1})};
const inP=(p,x,z)=>{let c=false;for(let i=0,n=p.length/2,j=n-1;i<n;j=i++)if((p[2*i+1]>z)!=(p[2*j+1]>z)&&x<(p[2*j]-p[2*i])*(z-p[2*i+1])/(p[2*j+1]-p[2*i+1])+p[2*i])c=!c;return c};
function drape(G1,p,k,off){const v=[];for(let i=0;i<p.length;i+=2)v.push(new T.Vector2(p[i],p[i+1]));const f=T.ShapeUtils.triangulateShape(v,[]);const go=(a,b,c,n)=>{const e=[[a,b],[b,c],[c,a]].map(q=>Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y)),m=Math.max(...e);if(m>9&&n<9){const i=e.indexOf(m),o=[a,b,c],q=o[i],r=o[(i+1)%3],s=o[(i+2)%3],h=new T.Vector2((q.x+r.x)/2,(q.y+r.y)/2);go(q,h,s,n+1);go(h,r,s,n+1)}else{const w=q=>[q.x,tri(q.x,q.y)+off,q.y];const cr=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);cr<0?G1.tri(w(a),w(b),w(c),k):G1.tri(w(a),w(c),w(b),k)}};for(const t of f)go(v[t[0]],v[t[1]],v[t[2]],0)}
function strip(G1,q,w,k,off,ys){ // q=[[x,z]..]
 let pl=null;for(let i=0;i<q.length;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const[x,z]=q[i],e=[-dz*w,dx*w],pt=f=>{const X=x+e[0]*f,Z=z+e[1]*f;return[X,(ys?Math.max(MPF&&MPF.inS(X,Z)?MPF(X,Z):ys[i],tri(X,Z)):tri(X,Z))+off,Z]},n=w>1?[pt(-1),pt(0),pt(1)]:[pt(-1),pt(1)];if(pl)for(let m=0;m<n.length-1;m++)G1.quad(pl[m],n[m],n[m+1],pl[m+1],k);pl=n}}
function resample(p,s,y){const q=[],ys=[];for(let i=0;i<p.length-2;i+=2){const d=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]),n=Math.max(1,Math.ceil(d/s));for(let k=0;k<n;k++){q.push([lerp(p[i],p[i+2],k/n),lerp(p[i+1],p[i+3],k/n)]);if(y)ys.push(lerp(y[i/2],y[i/2+1],k/n))}}q.push(p.slice(-2));if(y)ys.push(y.at(-1));return[q,y?ys:null]}
// ---- build the town
function chunked(fn,m,sh){const M=new Map();fn((x,z)=>{const k=key(Math.floor(x/450)+50,Math.floor(z/450)+50);if(!M.has(k))M.set(k,new G());return M.get(k)});for(const q of M.values()){if(q.p.length){const o=q.mesh(m,sh);o.frustumCulled=true;world.add(o)}}}
function build(){
 g=D.g;{const b=atob(g.h),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);HT=new Int16Array(u.buffer)}try{hhSculpt()}catch(e){console.warn('hill',e)}try{manSculpt()}catch(e){console.warn('mansion',e)}
 // Marion Pike over US 52: one smooth overpass profile from roundabout to roundabout, with filled embankments on the approaches
 {const W=[-504.4,143],E=[-348.5,60],ax=E[0]-W[0],az=E[1]-W[1],L2=ax*ax+az*az,L=Math.sqrt(L2),Tt=(x,z)=>((x-W[0])*ax+(z-W[1])*az)/L2,Pd=(x,z)=>Math.abs((x-W[0])*az-(z-W[1])*ax)/L,inS=(x,z)=>{const t=Tt(x,z);return t>=-.03&&t<=1.03&&Pd(x,z)<22};
  const out=[];for(const r of D.roads){if(r.n!='Marion Pike'){out.push(r);continue}const n=r.p.length/2,fl=[];for(let i=0;i<n;i++)fl.push(inS(r.p[2*i],r.p[2*i+1]));let st=0;
   for(let i=1;i<=n;i++){if(i<n&&fl[i]==fl[st])continue;const e=Math.min(i,n-1);if(e>st){const q=Object.assign({},r,{p:r.p.slice(2*st,2*e+2)});if(r.y)q.y=r.y.slice(st,e+1);q.mpS=fl[st];out.push(q)}st=e}}
  D.roads=out;
  const tA=.085,tB=.915,axy=t=>[W[0]+ax*t,W[1]+az*t],base=u=>lerp(tri(...axy(tA)),tri(...axy(tB)),u),bump=u=>Math.sin(Math.PI*u);
  let C=0;for(let k=1;k<40;k++){const u=k/40,t=tA+(tB-tA)*u;if(t>.29&&t<.66)continue;const[x,z]=axy(t);for(const o of[-6,0,6]){const h=tri(x+az/L*o,z-ax/L*o);C=Math.max(C,(h+.05-base(u))/bump(u))}}C=1.3;
  const prof=(x,z)=>{const t=Tt(x,z),pm=tt=>{const u=Math.min(1,Math.max(0,(tt-tA)/(tB-tA)));return base(u)+C*bump(u)};if(t<tA){const k=Math.max(0,t)/tA;return lerp(tri(x,z),pm(tA),k)}if(t>tB){const k=Math.min(1,(1-t)/(1-tB));return lerp(tri(x,z),pm(tB),k)}return pm(t)};
  MPF=prof;MPF.inS=inS;
  const mws=[];for(const r of D.roads)if(r.t=='motorway')for(let i=0;i<r.p.length-2;i+=2){const[a,b,c,d]=r.p.slice(i,i+4);if(Math.max(a,c)>-560&&Math.min(a,c)<-300&&Math.max(b,d)>20&&Math.min(b,d)<200)mws.push([a,b,c,d])}
  for(const r of D.roads)if(r.mpS){r.y=[];for(let i=0;i<r.p.length;i+=2)r.y.push(+prof(r.p[i],r.p[i+1]).toFixed(2))}
  for(const r of D.roads)if(r.b&&r.y&&!r.mpS&&r.y.length>2){const n=r.y.length,y0=r.y[0],y1=r.y[n-1];for(let i=1;i<n-1;i++)r.y[i]=Math.max(r.y[i],lerp(y0,y1,i/(n-1)))}
 // fill and level the ground along the approaches so the road sits on a clean embankment
  const tgt=new Map();for(const r of D.roads){if(!r.mpS||r.b)continue;const[q,ys]=resample(r.p,2,r.y),fw=r.w+1.5,bw=r.w+8;for(let k=0;k<q.length-1;k++){const[a,b]=q[k],[c,d]=q[k+1];
   const i0=Math.max(0,Math.floor((Math.min(a,c)-bw-g.x0)/g.dx)),i1=Math.min(g.nx-1,Math.ceil((Math.max(a,c)+bw-g.x0)/g.dx)),j0=Math.max(0,Math.floor((Math.min(b,d)-bw-g.z0)/g.dx)),j1=Math.min(g.nz-1,Math.ceil((Math.max(b,d)+bw-g.z0)/g.dx));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=g.x0+i*g.dx,Z=g.z0+j*g.dx,[dd,t]=segD(X,Z,a,b,c,d);if(dd>bw)continue;if(mws.some(m=>segD(X,Z,m[0],m[1],m[2],m[3])[0]<9.5))continue;const w=dd<fw?1:1-(dd-fw)/(bw-fw),y=prof(X,Z),n=j*g.nx+i,o=tgt.get(n);if(!o||w>o[0])tgt.set(n,[w,y])}}}
  for(const[n,[w,y]]of tgt){const s=w*w*(3-2*w);HT[n]=Math.round(lerp(HT[n]/50,y,s)*50)}
  for(const r of D.roads){if(!r.mpS||!r.b)continue;const[q,ys]=resample(r.p,2,r.y),w=r.w+2;for(let k=0;k<q.length-1;k++){const[a,b]=q[k],[c,d]=q[k+1],i0=Math.max(0,Math.floor((Math.min(a,c)-w-g.x0)/g.dx)),i1=Math.min(g.nx-1,Math.ceil((Math.max(a,c)+w-g.x0)/g.dx)),j0=Math.max(0,Math.floor((Math.min(b,d)-w-g.z0)/g.dx)),j1=Math.min(g.nz-1,Math.ceil((Math.max(b,d)+w-g.z0)/g.dx));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=g.x0+i*g.dx,Z=g.z0+j*g.dx,[dd,t]=segD(X,Z,a,b,c,d);if(dd>w)continue;const v=Math.round(prof(X,Z)*50),n=j*g.nx+i;if(HT[n]>v)HT[n]=v}}}}
 // under bridges and ramps, cut the ground down so it never pokes up through the deck near the abutments
 {for(const r of D.roads){if(!r.y||r.mpS)continue;const[q,ys]=resample(r.p,4,r.y),w=r.w+2;for(let k=0;k<q.length-1;k++){const[a,b]=q[k],[c,d]=q[k+1],i0=Math.max(0,Math.floor((Math.min(a,c)-w-g.x0)/g.dx)),i1=Math.min(g.nx-1,Math.ceil((Math.max(a,c)+w-g.x0)/g.dx)),j0=Math.max(0,Math.floor((Math.min(b,d)-w-g.z0)/g.dx)),j1=Math.min(g.nz-1,Math.ceil((Math.max(b,d)+w-g.z0)/g.dx));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=g.x0+i*g.dx,Z=g.z0+j*g.dx,[dd,t]=segD(X,Z,a,b,c,d);if(dd>w)continue;const v=Math.round((lerp(ys[k],ys[k+1],t)-.25)*50),n=j*g.nx+i;if(HT[n]>v)HT[n]=v}}}}
 // terrain
 const cem=D.areas.filter(a=>a.k=='cemetery'),br=D.areas.filter(a=>a.k=='brown');
 const gc=(x,z,h,sl)=>{const n=Math.sin(x*.031+z*.017)*.5+Math.sin(x*.11-z*.07)*.3+Math.sin(x*.37+z*.41)*.2;let c=h<.6?[.23,.2,.14]:h>26&&sl>.1?[.16+n*.02,.19+n*.02,.07]:[.2+n*.025,.28+n*.03,.085];if(br.some(a=>inP(a.p,x,z)))c=[.3,.27,.2];if(cem.some(a=>inP(a.p,x,z)))c=[.17,.31,.09];return c};
 const CW=41;for(let cj=0;cj<g.nz-1;cj+=CW)for(let ci=0;ci<g.nx-1;ci+=CW){const w=Math.min(CW,g.nx-1-ci),h=Math.min(CW,g.nz-1-cj),p=[],c=[],ix=[],nm=[];for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const X=g.x0+(ci+i)*g.dx,Z=g.z0+(cj+j)*g.dx,y=tri(X,Z),gx=(tri(X+12,Z)-tri(X-12,Z))/24,gz=(tri(X,Z+12)-tri(X,Z-12))/24;p.push(X,y,Z);const l=Math.hypot(gx,1,gz);nm.push(-gx/l,1/l,-gz/l);c.push(...gc(X,Z,y,Math.hypot(gx,gz)))}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i,b=a+1,d=a+w+1,e=d+1;ix.push(a,d,b,b,d,e)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setAttribute('normal',new T.Float32BufferAttribute(nm,3));q.setIndex(ix);const m=new T.Mesh(q,TERMAT);m.receiveShadow=true;world.add(m)}
 const x1=g.x0+(g.nx-1)*g.dx,z1=g.z0+(g.nz-1)*g.dx,far=new G(),B=1800;
 const edge=(ax,az,bx,bz,ox,oz)=>{for(let s=0;s<1;s+=.02){const X=lerp(ax,bx,s),Z=lerp(az,bz,s),X2=lerp(ax,bx,s+.02),Z2=lerp(az,bz,s+.02);far.quad([X,tri(X,Z),Z],[X2,tri(X2,Z2),Z2],[X2+ox,tri(X2,Z2),Z2+oz],[X+ox,tri(X,Z),Z+oz],'#6f7d44')}};
 edge(g.x0,g.z0,x1,g.z0,0,-B);edge(g.x0,z1,x1,z1,0,B);edge(g.x0,g.z0,g.x0,z1,-B,0);edge(x1,g.z0,x1,z1,B,0);world.add(far.mesh(mat,0,0));
 const wat=new T.Mesh(new T.PlaneGeometry(9000,8000),new T.MeshLambertMaterial({color:0x5f8290,emissive:0x1b2f38}));wat.rotation.x=-PI/2;wat.position.y=0;world.add(wat);
 // areas
 const A=new G(),A2=new G();for(const a of D.areas){if(a.k=='parking'||a.k=='service')drape(A,a.p,'#6d6d6b',.07);else if(a.k=='pitch')drape(a.n.includes('Patterson')?A:A,a.p,/baseball|softball/.test(a.s)?'#6f9a3e':/tennis|basket/.test(a.s)?'#4d7a8c':'#3f8a35',.09);else if(a.k=='track')drape(A,a.p,'#8d4436',.06)}world.add(A.mesh(areaMat,0));
 for(const b of D.b){if(b.id=='freez'){const X=b.p.filter((_,i)=>!(i%2)),Z=b.p.filter((_,i)=>i%2),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z);drape(A2,[x0-14,z0-6.5,x1+6,z0-6.5,x1+6,z0+.3,x0-14,z0+.3],'#6a6a69',.05)}if(b.id){const[x,z,nx,nz,l]=b.d,h=l/2+7,q=(a,o)=>[x-nz*a*-1*1+nx*o,z+nx*a*-1+nz*o];drape(A2,[...q(-h,0),...q(h,0),...q(h,13),...q(-h,13)],'#6a6a69',.05)}else if(b.k=='roof'&&b.p[0]>-1000){const X=b.p.filter((_,i)=>!(i%2)),Z=b.p.filter((_,i)=>i%2),a=Math.min(...X)-7,c=Math.max(...X)+7,e=Math.min(...Z)-6,f=Math.max(...Z)+6;drape(A2,[a,e,c,e,c,f,a,f],'#6a6a69',.045)}}
 {const pf=D.areas.find(a=>a.n=='Patterson Field')||D.areas.find(a=>a.n.includes('Patterson'));if(pf){const A3=new G();drape(A3,pf.p,'#3c8f37',.13);world.add(A3.mesh(paintMat,0))}world.add(A2.mesh(areaMat,0))}
 // roads
 chunked(get=>{for(const r of D.roads){const k=r.t.startsWith('motorway')?'#77777a':r.t=='service'?'#7d7a74':r.t=='pedestrian'?'#b8b3a6':'#5f5f61';const[q,ys]=resample(r.p,2,r.y);strip(get(r.p[0],r.p[1]),q,r.w,k,.12,ys)}},roadMat,0);
 chunked(get=>{for(const r of D.roads){const[q,ys]=resample(r.p,2,r.y),G1=get(r.p[0],r.p[1]),off=(a,o)=>a.map((c,i)=>{const p=a[Math.max(0,i-1)],n=a[Math.min(a.length-1,i+1)],l=Math.hypot(n[0]-p[0],n[1]-p[1])||1;return[c[0]-(n[1]-p[1])/l*o,c[1]+(n[0]-p[0])/l*o]});
  if(['secondary','tertiary','primary'].includes(r.t)&&!r.o){strip(G1,off(q,.14),.07,'#e2b417',.15,ys);strip(G1,off(q,-.14),.07,'#e2b417',.15,ys)}
  if(r.t=='secondary'||r.t.startsWith('motorway')){strip(G1,off(q,r.w-.5),.08,'#ddd',.15,ys);strip(G1,off(q,.5-r.w),.08,r.o?'#e2b417':'#ddd',.15,ys)}
  if(r.t=='motorway')for(let i=0;i<q.length-1;i+=6)strip(G1,[q[i],q[i+1],[lerp(q[i+1][0],q[i+2]?.[0]??q[i+1][0],.75),lerp(q[i+1][1],q[i+2]?.[1]??q[i+1][1],.75)]],.08,'#ddd',.15,ys&&[ys[i],ys[i+1],ys[i+2]??ys[i+1]])}},paintMat,0);
 for(const r of D.roads)for(let i=0;i<r.p.length-2;i+=2){const[a,b,c,d]=r.p.slice(i,i+4);cell(rg,40,Math.min(a,c)-30,Math.min(b,d)-30,Math.max(a,c)+30,Math.max(b,d)+30,[a,b,c,d,r.w,r.n,r.t])}
 const BR=new G();for(const r of D.roads)if(r.b&&r.y){const n=r.p.length/2;for(let i=0;i<n-1;i++){const a=r.p[2*i],b=r.p[2*i+1],c=r.p[2*i+2],d=r.p[2*i+3],y0=r.y[i]+(r.mpS?0:.1),y1=r.y[i+1]+(r.mpS?0:.1),w=r.w+.8,TH=r.mpS?.9:1.7;deck.push([a,b,y0,c,d,y1,w,Math.min(a,c)-w,Math.max(a,c)+w,Math.min(b,d)-w,Math.max(b,d)+w,r.mpS?4:0]);const l=Math.hypot(c-a,d-b)||1,nx=-(d-b)/l*w,nz=(c-a)/l*w;for(const s of[-1,1]){const A=[a+nx*s,y0+.9,b+nz*s],B2=[c+nx*s,y1+.9,d+nz*s];BR.quad(A,B2,[B2[0],y1-TH,B2[2]],[A[0],y0-TH,A[2]],'#b9b6ab')}BR.quad([a+nx,y0-TH,b+nz],[c+nx,y1-TH,d+nz],[c-nx,y1-TH,d-nz],[a-nx,y0-TH,b-nz],'#8f8d85');if(i==1||i==n-2||(!r.mpS&&i==(n>>1)))for(const s of[-.6,.6])BR.box(tf(a+nx*s,tri(a,b)-1,b+nz*s,0),0,0,0,1,Math.max(.1,y0-tri(a,b)),1,'#a5a298')}}world.add(BR.mesh(mat));
 for(const r of D.roads)if(r.mpS&&!r.b&&r.y){const w=r.w+.8;for(let i=0;i<r.p.length/2-1;i++){const a=r.p[2*i],b=r.p[2*i+1],c=r.p[2*i+2],d=r.p[2*i+3];deck.push([a,b,r.y[i],c,d,r.y[i+1],w,Math.min(a,c)-w,Math.max(a,c)+w,Math.min(b,d)-w,Math.max(b,d)+w,4])}}
 // rail
 const RL=new G();for(const p of D.rails){const[q]=resample(p,6),ys=q.map(c=>railBrY(c[0],c[1]));strip(RL,q,1.7,'#8a8177',.12,ys);strip(RL,q.map((c,i)=>c),.05,'#555',.2,ys)}world.add(RL.mesh(roadMat,0));try{railBrBuild()}catch(e){console.warn('railbr',e)}
 const RL2=new G();for(const p of D.rails){const[q]=resample(p,6);const o=s=>q.map((c,i)=>{const a=q[Math.max(0,i-1)],n=q[Math.min(q.length-1,i+1)],l=Math.hypot(n[0]-a[0],n[1]-a[1])||1;return[c[0]-(n[1]-a[1])/l*s,c[1]+(n[0]-a[0])/l*s]});const ys=q.map(c=>railBrY(c[0],c[1]));strip(RL2,o(.72),.08,'#3d3a38',.3,ys);strip(RL2,o(-.72),.08,'#3d3a38',.3,ys)}world.add(RL2.mesh(paintMat,0));
 const CK=new G();for(const p of D.creeks){const[q]=resample(p,8);strip(CK,q,2,'#6d8c92',.06)}world.add(CK.mesh(areaMat,0));
 D.houses=D.houses.filter(h=>Math.hypot(h[0]-LOT.x,h[1]-LOT.z)>34&&Math.hypot(h[0]-WASH.x,h[1]-WASH.z)>16&&!RMH.some(a=>Math.abs(h[0]-a[0])<.6&&Math.abs(h[1]-a[1])<.6)&&Math.hypot(h[0]-HOME.x,h[1]-HOME.z)>1&&!impClear(h[0],h[1],4));houses();buildings();homeBuild();try{parkBuild()}catch(e){console.warn('park',e)}try{churchBuild()}catch(e){console.warn('church',e)}try{(window.WALKS=window.WALKS||[]).push((x,z)=>{const lx=x-CH.x,lz=z-CH.z;if(Math.abs(lx)<2.3&&lz>=CH.wpz-.3&&lz<=CH.wz0)return CH.wy+.05;if(Math.abs(lx)<1.5&&lz>CH.wz0&&lz<CH.wz0+CH.steps*.32){const i=Math.floor((lz-CH.wz0)/.32);return CH.wy+.05-CH.wrise*(i+1)}return -1e9})}catch(e){}try{wzBuild()}catch(e){console.warn('wz',e)}try{vertivBuild()}catch(e){console.warn('vertiv',e)}try{heistInit()}catch(e){console.warn('heist',e)}try{monitorBuild()}catch(e){console.warn('monitor',e)}carLot();try{ysBuild()}catch(e){console.warn('ysa',e)}try{dsBuild()}catch(e){console.warn('desco',e)}try{impBuild()}catch(e){console.warn('impound',e)}try{hhBuild()}catch(e){console.warn('hillhouse',e)}try{manBuild()}catch(e){console.warn('mansion',e)}try{bikeShop()}catch(e){console.warn('bikes',e)}try{wadesBuild()}catch(e){console.warn('wades',e)}try{danBuild()}catch(e){console.warn('dan',e)}try{realBuild()}catch(e){console.warn('realist',e)}try{riverBuild()}catch(e){console.warn('river',e)}try{boatsInit()}catch(e){console.warn('boats',e)}try{bhBuild()}catch(e){console.warn('bh',e)}try{bfBuild()}catch(e){console.warn('fence',e)}try{rampBuild()}catch(e){console.warn('ramp',e)}trees();props();fields();cemPaths();cem.forEach(cemetery);
}
const WALL=['#e9e6dd','#dcd6c4','#cfd6d8','#b9c4b4','#a54f3d','#8f4637','#e7dcb8','#9fb0bd','#f0eeea','#c7b79c','#7c8b78','#b0604a'],ROOF=['#4a4744','#5b4a41','#3d4247','#6b5a4c','#74423a','#505a52'];
let targets=[];
function houses(){const W=[],HR=new Map();chunked(get=>{for(const[x,z,r,w,d,s,ym,name]of D.houses){const q=get(x,z),y=tri(x,z)+.35,f=tf(x,y,z,r),wc=WALL[s%12],rc=ROOF[s%6],two=s%10<3,h=two?5.4:2.9,br=wc=='#a54f3d'||wc=='#8f4637';
  q.box(f,0,-3.5,0,w+.1,3.55,d+.1,'#8d8a83');q.box(f,0,0,0,w,h,d,wc);
  const rh=d*(.26+(s%7)*.03),e=.45;if(s%3){ // ridge parallel to street
   q.quad(f(-w/2-e,h-.1,d/2+e),f(w/2+e,h-.1,d/2+e),f(w/2+e,h+rh,0),f(-w/2-e,h+rh,0),rc);q.quad(f(w/2+e,h-.1,-d/2-e),f(-w/2-e,h-.1,-d/2-e),f(-w/2-e,h+rh,0),f(w/2+e,h+rh,0),rc);for(const i of[-1,1])q.tri(f(i*w/2,h,d/2),f(i*w/2,h,-d/2),f(i*w/2,h+rh*.95,0),wc)
  }else{const H=w*.34;q.quad(f(w/2+e,h-.1,d/2+e),f(w/2+e,h-.1,-d/2-e),f(0,h+H,-d/2-e),f(0,h+H,d/2+e),rc);q.quad(f(-w/2-e,h-.1,-d/2-e),f(-w/2-e,h-.1,d/2+e),f(0,h+H,d/2+e),f(0,h+H,-d/2-e),rc);for(const i of[-1,1])q.tri(f(-w/2,h,i*d/2),f(w/2,h,i*d/2),f(0,h+H*.95,i*d/2),wc)}
  const tw=br?'#f1eee6':'#fff',dc=['#7a2a22','#2f4a3a','#39495e','#5a4030'][s%4],dx=s%2?-w*.12:w*.14;
  q.box(f,dx,0,d/2+.03,1,2.1,.1,dc);
  if(s%5<3){const pw=s%2?w*.95:w*.5,px=s%2?0:dx;q.box(f,px,-.3,d/2+1,pw,.32,2,'#a9a59b');q.box(f,px,2.5,d/2+1.05,pw+.3,.16,2.3,rc);for(const i of[-1,1])q.box(f,px+i*(pw/2-.15),0,d/2+1.85,.16,2.5,.16,'#f4f2ec')}else q.box(f,dx,-.35,d/2+.5,1.5,.34,1,'#a9a59b');
  if(s%4==0)q.box(f,w*.3,h,-d*.1,.7,rh+.9,.7,'#8a4a3a');
  if(s%6==1){q.box(f,-w/2-2.1,0,0,3.6,2.5,d*.7,wc,rc)}
  if(s%3==1)q.box(f,w/2+1.8,-.3,d/2+1,2.8,.33,8,'#a8a49a');
  for(const fl of two?[0,2.6]:[0])for(const i of[-.32,.32]){const X=i*w;if(Math.abs(X-dx)>1.1||fl){W.push([x,z,f,X,fl+.95,d/2+.04,1.1,1.25,.06]);q.box(f,X,fl+.85,d/2+.01,1.35,1.5,.05,tw)}W.push([x,z,f,X,fl+.95,-d/2-.04,1.1,1.25,.06])}
  for(const i of[-1,1])W.push([x,z,f,i*(w/2+.04),.95,0,.06,1.25,1.2]);
  addOBB(x,z,r,w/2,d/2,ym-4,y+h-.25);{const o={x,z,c:Math.cos(r),s:Math.sin(r),hw:w/2+e,hd:d/2+e,y0:y+h-.1,ridge:!!(s%3),rise:(s%3?rh:w*.34)+.1};const R0=Math.hypot(w,d)/2+1;for(let i=Math.floor((x-R0)/24);i<=Math.floor((x+R0)/24);i++)for(let j=Math.floor((z-R0)/24);j<=Math.floor((z+R0)/24);j++){const k=i*4096+j;HR.has(k)?HR.get(k).push(o):HR.set(k,[o])}}
  const[tx,,tz]=f(dx,0,d/2+3);if(name&&x>-950&&x<950&&z>-700&&z<1300&&Math.hypot(x,z)>60)targets.push([tx,tz,name])}},mat,1);
 chunked(get=>{let i=0;for(const[x,z,f,...b]of W)get(x,z).box(f,...b,(i++*7)%10<6?'#5c6f7c':'#3a4650')},winMat,0);
 // roof surfaces: sloped like the roof, so a car that clears the walls lands on it and can drive off the edge
 (window.WALKS=window.WALKS||[]).push((px,pz)=>{const l=HR.get(Math.floor(px/24)*4096+Math.floor(pz/24));if(!l)return -1e9;let best=-1e9;for(const o of l){const dx=px-o.x,dz=pz-o.z,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;if(Math.abs(lx)>o.hw||Math.abs(lz)>o.hd)continue;const t=o.ridge?1-Math.abs(lz)/o.hd:1-Math.abs(lx)/o.hw,hgt=o.y0+o.rise*t;if(hgt>best)best=hgt}return best})}
function buildings(){const WG=new G(),Q=new G();
 const style={school:'#9a5040',retail:'#c9bfae',apartments:'#b79d82',stadium:'#b9b3a6',grandstand:'#9aa0a3'};
 for(const b of D.b){if(b.n=='Monitor Elementary School'){MONB=b;continue}const p=b.p,n=p.length/2,y0=b.y-1.2,yt=(b.k=='roof'?b.y:b.y2)+b.h;b.fy=b.y2+.12;
  const wc={freez:'#ece9e2',giov:'#8a5a33',lj:'#f2efe8',pantry:'#93493a',clarks:'#a4523f',speedway:'#d9d4c8',wendys:'#8e4a3a',subway:'#b5a284',dollar:'#c2ab8e'}[b.id]||(b.n.includes('Village Hall')?'#a0604a':b.n.includes('Student Center')?'#a9a49a':style[b.k]||'#b7ab98');
  const v=[];for(let i=0;i<n;i++)v.push(new T.Vector2(p[2*i],p[2*i+1]));const f=T.ShapeUtils.triangulateShape(v,[]);
  if(b.k=='roof'){const cl=b.n||Math.abs(p[0]+73)<20;for(const t of f){Q.tri(...t.map(i=>[v[i].x,yt,v[i].y]),'#e8e6e0');Q.tri(...t.map(i=>[v[i].x,yt-1,v[i].y]),'#f4f2ec')}
   for(let i=0,j=n-1;i<n;j=i++){Q.quad([v[j].x,yt-1,v[j].y],[v[i].x,yt-1,v[i].y],[v[i].x,yt,v[i].y],[v[j].x,yt,v[j].y],cl?'#f2f1ee':'#f2f1ee');const ol=Math.hypot(v[i].x-v[j].x,v[i].y-v[j].y),mx=(v[i].x+v[j].x)/2,mz=(v[i].y+v[j].y)/2;Q.box(tf(mx,yt-.6,mz,-Math.atan2(v[i].y-v[j].y,v[i].x-v[j].x)),0,0,0,ol+.2,.32,.2,cl?'#1d4fa0':'#cf2330')}
   const cx=v.reduce((s,q)=>s+q.x,0)/n,cz=v.reduce((s,q)=>s+q.y,0)/n;for(const q of v){const x=lerp(q.x,cx,.28),z=lerp(q.y,cz,.28);Q.box(tf(x,tri(x,z)-.5,z,0),0,0,0,.4,b.h+.3,.4,cl?'#1d3f86':'#ddd')}
   for(let i=0;i<n;i+=2){const x=lerp(v[i].x,cx,.5),z=lerp(v[i].y,cz,.5),fr=tf(x,tri(x,z),z,0);Q.box(fr,0,0,0,1.3,.2,2.4,'#b7b3a8');Q.box(fr,0,.2,0,.6,1.7,1,cl?'#24549f':'#c3262f');Q.box(fr,0,1.2,0,.62,.45,.7,'#222');addOBB(x,z,0,.5,.9,b.y-2,b.y+3)}
   pumps.push({x:cx,z:cz,cl});continue}
  for(const t of f)Q.tri(...t.map(i=>[v[i].x,yt-.35,v[i].y]),'#6c6963');
  for(let i=0,j=n-1;i<n;j=i++){const ax=v[j].x,az=v[j].y,cx=v[i].x,cz=v[i].y,l=Math.hypot(cx-ax,cz-az);Q.quad([ax,y0,az],[cx,y0,cz],[cx,yt,cz],[ax,yt,az],wc);const tx=(cx-ax)/l,tz=(cz-az)/l;let nx=tz,nz=-tx;if(inP(p,(ax+cx)/2+nx*.3,(az+cz)/2+nz*.3)){nx=-nx;nz=-nz}const r=Math.atan2(nx,nz);
   Q.box(tf((ax+cx)/2,yt-.5,(az+cz)/2,r),0,0,0,l+.15,.55,.2,b.id=='giov'?'#efe2cf':b.id=='freez'?'#c4232b':'#ddd8cc');
   const fl=b.k=='school'||b.k=='apartments'?Math.floor(b.h/3.4):b.id?0:1;const skip=b.k=='grandstand'||/Booth/.test(b.n);
   if(!skip)for(let k=0;k<fl;k++)for(let s=2.2;s<l-1.5;s+=3.4)WG.box(tf(ax+tx*s+nx*.03,b.y2+.9+k*3.4,az+tz*s+nz*.03,r),0,0,0,1.8,1.5,.1,'#4d606e')}
  cell(colG,24,Math.min(...v.map(q=>q.x))-2,Math.min(...v.map(q=>q.y))-2,Math.max(...v.map(q=>q.x))+2,Math.max(...v.map(q=>q.y))+2,{p,y0:b.y-5,y1:yt});
  if(b.id)front(b,Q,WG);else if(b.n&&b.k!='grandstand'&&!/Booth|Restroom/.test(b.n)){let best=[0];for(let i=0,j=n-1;i<n;j=i++){const l=Math.hypot(v[i].x-v[j].x,v[i].y-v[j].y),nr=-Math.abs(0);if(l>best[0])best=[l,v[j],v[i]]}const[l,a,c]=best;let nx=(c.y-a.y)/l,nz=-(c.x-a.x)/l;const mx=(a.x+c.x)/2,mz=(a.y+c.y)/2;if(inP(p,mx+nx,mz+nz)){nx=-nx;nz=-nz}const w=Math.min(l*.7,13);sign(world,b.n,mx+nx*.25,yt-1.3,mz+nz*.25,Math.atan2(nx,nz),w,w/9,{bg:'#efe9dc',fg:'#2a2320'})}
  if(b.k=='grandstand')for(let i=0;i<n;i++){} }
 world.add(Q.mesh(mat));world.add(WG.mesh(winMat,0))}
// storefronts, modelled on photos
function front(b,Q,W){const[dx,dz,nx,nz,len]=b.d,r=Math.atan2(nx,nz),y=b.fy,f=tf(dx,y,dz,r),w=len,wp=(x,yy,z)=>f(x,yy,z),sg=(t,x,yy,z,sw,sh,o)=>{const q=f(x,yy,z);return sign(world,t,q[0],q[1],q[2],r+(o?.r||0),sw,sh,o)};
 Q.box(f,0,-1.6,1.2,Math.min(w,16),1.62,2.4,'#b5b0a4');
 const door=(x,c)=>{Q.box(f,x,0,.06,1.35,2.35,.12,c||'#ddd');W.box(f,x,.12,.12,1.05,2.1,.1,'#33424c')},win=(x,ww,yy=.8,hh=1.5,c='#f1eee6')=>{Q.box(f,x,yy-.12,.04,ww+.3,hh+.24,.1,c);W.box(f,x,yy,.1,ww,hh,.08,'#4a5c68')};
 if(b.id!='lj'&&b.id!='pantry')door(0,b.id=='freez'?'#222':'#eee');
 if(b.id=='freez'){const a=(x0,x1)=>{Q.quad(wp(x0,2.75,2.7),wp(x1,2.75,2.7),wp(x1,3.75,0),wp(x0,3.75,0),'#d2363c');for(let x=x0+.4;x<x1;x+=.8)Q.quad(wp(x,2.79,2.7),wp(x+.09,2.79,2.7),wp(x+.09,3.79,0),wp(x,3.79,0),'#a92a30')};a(-8.3,8.3);Q.box(f,0,2.6,2.7,16.6,.16,.12,'#f0f0ee');Q.box(f,0,0,.03,16,.75,.08,'#c4232b');
  for(const x of[-7.6,-4.6,-1.6,1.6,4.6,7.6]){Q.box(f,x,0,2.45,.24,2.65,.24,'#f3f1ea');Q.box(f,x,.4,2.59,.16,1.9,.03,'#f4d21f')}
  for(const x of[-6,-3,3,6])win(x,1.9,.95,1.35,'#c4232b');
  sg('FREEZ-ETT',0,4.75,.4,6,1.3,{bg:'#f2f0ea',fg:'#1c3f9e',em:.3});sg('MILKSHAKES',-5.6,4.1,.25,4,.75,{bg:'#f7d51d',fg:'#c4232b'});sg('FOOTLONGS',5.6,4.1,.25,4,.75,{bg:'#f7d51d',fg:'#c4232b'});sg('SHAKES',-3,2.45,2.8,2,.42,{bg:'#f7d51d',fg:'#c4232b'});sg('HOT DOGS',3,2.45,2.8,2,.42,{bg:'#f7d51d',fg:'#c4232b'});
  for(let i=0;i<9;i++){const x=-7.8+i*1.95;Q.box(f,x,4.5,-.2,.07,2.8,.07,'#555');const a1=wp(x,7.2,-.2),c=wp(x,6,-.2),e=wp(x+.75,6.2,-.1);Q.tri(a1,c,e,i%2?'#f4d21f':'#d2363c')}
  for(const x of[-2.6,2.5]){Q.quad(wp(x-.4,0,3.2),wp(x+.4,0,3.2),wp(x+.4,1.15,2.95),wp(x-.4,1.15,2.95),'#222');sg(x<0?['TRY A','WHAMMER']:['SAUCE','DOGS'],x,.62,3.12,.66,.9,{bg:'#f7d51d',fg:'#c4232b'})}
  for(const x of[-5.8,5.8])Q.box(f,x,.4,1.9,2.4,.1,.5,'#333');
  // drive-thru on the north side: window, awning, sign and menu board
  const nx0=-w/2;Q.box(f,nx0-.05,.8,-8.6,.16,1.45,2,'#c4232b');W.box(f,nx0-.14,.95,-8.6,.06,1.15,1.6,'#4a5c68');Q.box(f,nx0-.35,.95,-8.6,.5,.08,1.4,'#b5b8ba');
  Q.quad(wp(nx0,2.75,-10.2),wp(nx0,2.75,-7),wp(nx0-1.5,2.35,-7),wp(nx0-1.5,2.35,-10.2),'#d2363c');
  sg('DRIVE THRU',nx0-.08,3.15,-8.6,2.4,.5,{bg:'#f7d51d',fg:'#c4232b',r:-PI/2});sg('PAY & PICK UP',nx0-.1,2.25,-8.6,1.8,.3,{bg:'#fff',fg:'#c4232b',r:-PI/2});
  const mb=-3.6;Q.box(f,nx0-.9,-.5,mb,.18,2.4,.18,'#333');Q.box(f,nx0-.9,1.4,mb,.22,1.6,2.4,'#222');
  sg(['FREEZ-ETT MENU','Footlong $4.99','Cheeseburger $5.99','Whammer $8.99','Shakes $4.79'],nx0-1.02,2.2,mb,2.2,1.45,{bg:'#f3d935',fg:'#7a1518',r:-PI/2,w:512,h:340,em:.35});
  Q.box(f,nx0-.9,.4,mb-1.6,.4,1,.4,'#555');sg('ORDER HERE',nx0-.9,1.15,mb-1.6,.6,.18,{bg:'#c4232b',fg:'#fff',r:-PI/2});
  b.thru=f(nx0-3.2,0,-7.5)}
 if(b.id=='giov'){const aw=(x,ww)=>{for(let i=0;i<8;i++){const x0=x-ww/2+i*ww/8;Q.quad(wp(x0,2.3,1),wp(x0+ww/8,2.3,1),wp(x0+ww/8,3.15,.1),wp(x0,3.15,.1),i%2?'#234f3a':'#8d2a2c')}};win(-3.4,2.6,.8,1.4);win(3.4,2.6,.8,1.4);aw(-3.4,3.4);aw(0,2);aw(3.4,3.4);for(const i of[-1,1])for(let k=0;k<9;k+=2)Q.box(f,i*(w/2-.1),k*.5,.08,.7,.48,.2,'#efe2cf');
  sg("GIOVANNI'S",0,3.75,.2,5,.75,{bg:'#8a5a33',fg:'#f4e6d0'});for(const x of[-.9,.9])Q.box(f,x,-.1,2.4,.16,1.1,.16,'#f0c419');Q.box(f,0,.95,2.4,1.95,.16,.16,'#f0c419');
  Q.box(f,w/2+2,-1,1,.25,8,.25,'#222');sg("GIOVANNI'S PIZZA",w/2+2,6.6,1.15,3.4,1.5,{bg:'#f6f3ea',fg:'#8d1f2c',two:1,em:.4});sg(['HOT PIZZA','DRIVERS','WANTED'],-w/2-.4,1.2,1.2,1.8,1.4,{bg:'#fffef4',fg:'#111'})}
 if(b.id=='lj'){Q.box(f,0,0,.06,w,.95,.14,'#8a3f33');for(let x=-w/2+1.2;x<w/2-.6;x+=1.9)win(x,1.6,1.05,1.25,'#fff');Q.quad(wp(-w/2-1,2.75,1.6),wp(w/2+1,2.75,1.6),wp(w/2,4.3,-.1),wp(-w/2,4.3,-.1),'#e2553f');Q.box(f,0,2.6,1.6,w+2,.18,.1,'#fff');for(const x of[-w/2-.6,w/2+.6])Q.box(f,x,-.4,1.4,.16,3,.16,'#fff');sg('ORDER HERE',0,2.35,1.68,2.4,.45,{bg:'#fff',fg:'#c8321f'});sg("L&J'S DAIRY BAR",0,3.55,.95,6,.85,{bg:'#e2553f',fg:'#fff',em:.35});Q.box(f,-w/2-2.5,-1,2.5,.6,3,.3,'#e2553f');sg(["L&J'S",'DAIRY BAR'],-w/2-2.5,2.6,2.7,2.4,1.6,{bg:'#e2553f',fg:'#fff',two:1})}
 if(b.id=='pantry'){Q.quad(wp(-w/2,2.6,2.4),wp(w/2,2.6,2.4),wp(w/2,3.9,0),wp(-w/2,3.9,0),'#2a5aa5');sg('VILLAGE PANTRY',0,3.4,1.5,7,.8,{bg:'#2a5aa5',fg:'#f4e9c0'});door(0,'#777');sg('CLOSED',0,1.5,.25,.9,.35,{bg:'#fff',fg:'#b3202a'});for(const x of[4,5.5,-5])Q.box(f,x,0,.7,1.2,1.9,.9,'#f1f1f1')}
 if(b.id=='clarks'){Q.box(f,0,2.6,.5,w,1.2,1.1,'#2468c0');sg("CLARK'S PUMP-N-SHOP",0,3.2,1.08,7,.8,{bg:'#2468c0',fg:'#fff'});win(-4,3.6);win(4,3.6)}
 if(b.id=='speedway'){Q.box(f,0,3,.3,w,1,.6,'#cf2330');sg('SPEEDWAY',0,3.5,.65,6,.85,{bg:'#cf2330',fg:'#fff'});{const r2=Math.atan2(-.484,-.875),f2=tf(-550.8,y,215.15,r2);Q.box(f2,0,3,.35,31.6,1,.6,'#cf2330');const q=f2(0,3.5,.7);sign(world,'SPEEDWAY',q[0],q[1],q[2],r2,6,.85,{bg:'#cf2330',fg:'#fff'})}win(-4.5,4.6,.5,2);win(4.5,4.6,.5,2)}
 if(b.id=='wendys'){Q.box(f,0,3.3,.2,w,.9,.4,'#b3202a');sg("WENDY'S",0,3.8,.45,4,.8,{bg:'#b3202a',fg:'#fff'});win(-3.2,2.6,.6,1.8);win(3.2,2.6,.6,1.8)}
 if(b.id=='subway'){Q.box(f,0,3,.2,w,.9,.4,'#2d5f3c');sg('SUBWAY',0,3.45,.45,4.5,.8,{bg:'#2d5f3c',fg:'#f8d548'});win(-3,2.6,.5,2);win(3,2.6,.5,2)}
 if(b.id=='dollar'){Q.box(f,0,3.2,.25,w*.8,1.1,.5,'#c9232c');sg('FAMILY DOLLAR',0,3.75,.55,9,.9,{bg:'#c9232c',fg:'#fff'});win(-5,5.5,.5,2);win(5,5.5,.5,2)}
 const q=f(0,0,1.6),o=f(0,0,2.9);ents.push({id:b.id,n:b.n,x:q[0],z:q[2],ox:o[0],oz:o[2],nx,nz,tx:b.thru?b.thru[0]:q[0],tz:b.thru?b.thru[2]:q[2]})}
function trees(){const b=atob(D.trees),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const t=new Int16Array(u.buffer);
 const mk=n=>{const q=new G(),f=tf(0,0,0,0);q.box(f,0,-.6,0,.36,3.2,.36,'#5b4636');const i=new T.IcosahedronGeometry(1,0).attributes.position.array;for(const[x,y,z,s]of n)for(let k=0;k<i.length;k+=9){const v=j=>[x+i[k+j]*s*(1+((k*7)%5)*.04),y+i[k+j+1]*s*1.08,z+i[k+j+2]*s];q.tri(v(0),v(3),v(6),'#ffffff')}const m=q.mesh(mat);return m.geometry};
 const geo=[mk([[0,4.6,0,2.4],[.9,6,.4,1.6]]),mk([[0,4.4,0,2.1],[-.8,5.5,.5,1.7],[.7,6.6,-.3,1.4]])],pal=['#5d7a33','#6c8438','#4f6c2f','#8a8b3a','#b8862f','#c06a2a','#a34c27','#c79a35'].map(h=>new T.Color(h)),M=new Map();
 for(let i=0;i<t.length;i+=2){const x=t[i]/10,z=t[i+1]/10;if(Math.hypot(x-LOT.x,z-LOT.z)<32||Math.hypot(x-WASH.x,z-WASH.z)<15||!hhTreeOK(x,z)||!manTreeOK(x,z)||!dsTreeOK(x,z)||!impTreeOK(x,z))continue;const k=key(Math.floor(x/400)+50,Math.floor(z/400)+50)*2+(i/2%2);if(!M.has(k))M.set(k,[]);M.get(k).push([x,z]);cell(colG,24,x-1,z-1,x+1,z+1,{x,z,r:0,w:.15,d:.15,y0:-50,y1:200})}
 const O=new T.Object3D(),tm=L();for(const[k,a]of M){const m=new T.InstancedMesh(geo[k%2],tm,a.length);a.forEach(([x,z],i)=>{const s=.75+rnd()*.75;O.position.set(x,tri(x,z),z);O.scale.set(s,s*(.9+rnd()*.35),s);O.rotation.y=rnd()*6;O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,pal[rnd()*8|0])});m.castShadow=!touch;m.computeBoundingSphere();world.add(m)}}
function props(){const q=new G();
 for(const p of D.power){for(let i=0;i<p.length;i+=2){const x=p[i],z=p[i+1],f=tf(x,tri(x,z),z,0);q.box(f,0,-1,0,.7,20,.7,'#8b8f90');q.box(f,0,16,0,7,.3,.3,'#8b8f90');addOBB(x,z,0,.5,.5,-50,200);if(i)for(const o of[-3,3]){const a=[p[i-2]+o,tri(p[i-2],p[i-1])+16,p[i-1]],b=[x+o,tri(x,z)+16,z];for(let k=0;k<8;k++){const c=s=>[lerp(a[0],b[0],s),lerp(a[1],b[1],s)-Math.sin(s*PI)*3,lerp(a[2],b[2],s)],A=c(k/8),B=c((k+1)/8);q.quad(A,B,[B[0],B[1]+.07,B[2]],[A[0],A[1]+.07,A[2]],'#333')}}}}
 // utility poles along the main streets
 for(const r of D.roads)if(['Marion Pike','High Street','Lane Street','South 3rd Street','Pike Street','Memorial Street','Washington Street'].includes(r.n)&&!r.b){let acc=0,pv=null;const[a]=resample(r.p,5);for(let i=1;i<a.length;i++){acc+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);if(acc<38)continue;acc=0;const l=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1])||1,nx=-(a[i][1]-a[i-1][1])/l,nz=(a[i][0]-a[i-1][0])/l,x=a[i][0]+nx*(r.w+1.6),z=a[i][1]+nz*(r.w+1.6),y=tri(x,z);q.box(tf(x,y,z,Math.atan2(nx,nz)),0,-.5,0,.26,9.5,.26,'#5f4d3c');q.box(tf(x,y,z,Math.atan2(nx,nz)),0,8,0,.14,.14,2.2,'#5f4d3c');if(pv)for(const o of[-.9,.9]){const A=[pv[0]+nx*o,pv[1]+8.2,pv[2]+nz*o],B=[x+nx*o,y+8.2,z+nz*o],m=[(A[0]+B[0])/2,(A[1]+B[1])/2-.7,(A[2]+B[2])/2];for(const[s,e]of[[A,m],[m,B]])q.quad(s,e,[e[0],e[1]+.05,e[2]],[s[0],s[1]+.05,s[2]],'#222')}pv=[x,y,z]}}
 // goal posts and yard lines
 const pf=D.areas.filter(a=>a.n=='Patterson Field')[0];if(pf){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<pf.p.length;i+=2){x0=Math.min(x0,pf.p[i]);x1=Math.max(x1,pf.p[i]);z0=Math.min(z0,pf.p[i+1]);z1=Math.max(z1,pf.p[i+1])}const cx=(x0+x1)/2,ln=new G();for(const z of[z0+2,z1-2]){const f=tf(cx,tri(cx,z),z,0);q.box(f,0,0,0,.2,3,.2,'#f0c419');q.box(f,0,3,0,5.6,.2,.2,'#f0c419');for(const s of[-2.8,2.8])q.box(f,s,3,0,.15,5,.15,'#f0c419')}for(let k=0;k<=10;k++){const z=lerp(z0+10,z1-10,k/10);strip(ln,[[x0+3,z],[cx,z],[x1-3,z]],.1,'#fff',.2)}world.add(ln.mesh(paintMat,0))
  // the Hornets' red, white and black "C" at midfield
  try{const cv=document.createElement('canvas');cv.width=1024;cv.height=740;const c=cv.getContext('2d'),W=1024,H=740,mx=W/2,my=H/2;
   c.fillStyle='#141414';c.beginPath();c.ellipse(mx,my,W/2-4,H/2-4,0,0,PI*2);c.fill();
   const lp=(l,r,h,keep)=>{if(!keep)c.beginPath();c.moveTo(l,my);c.bezierCurveTo(l+(r-l)*.2,my-h,l+(r-l)*.8,my-h,r,my-h*.18);c.lineTo(r,my+h*.18);c.bezierCurveTo(l+(r-l)*.8,my+h,l+(r-l)*.2,my+h,l,my);c.closePath()},lens=(l,r,h)=>{lp(l,r,h);c.fill()};
   c.fillStyle='#f4f4f0';lens(40,965,330);c.fillStyle='#c8102e';lens(70,940,300);c.fillStyle='#f4f4f0';lens(215,830,165);c.fillStyle='#141414';lens(240,812,140);
   // the open side of the C: a black bar with white edges running out to the right
   c.save();lp(40,965,330);c.clip();c.fillStyle='#141414';c.fillRect(600,my-82,420,164);c.restore();c.save();lp(40,965,330);lp(240,812,140,1);c.clip('evenodd');c.fillStyle='#f4f4f0';c.fillRect(600,my-82,420,164);c.fillStyle='#141414';c.fillRect(590,my-58,440,116);c.restore();
   c.globalCompositeOperation='destination-in';c.beginPath();c.ellipse(mx,my,W/2-4,H/2-4,0,0,PI*2);c.fill();c.globalCompositeOperation='source-over';
   const tx=new T.CanvasTexture(cv);tx.anisotropy=8;if(T.SRGBColorSpace)tx.colorSpace=T.SRGBColorSpace;
   const lw=14,lh=lw*H/W,cz=(z0+z1)/2,m=new T.Mesh(new T.PlaneGeometry(lw,lh),new T.MeshLambertMaterial({map:tx,alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-16,polygonOffsetUnits:-60}));
   m.rotation.set(-PI/2,0,-PI/2);m.position.set(cx,tri(cx,cz)+.24,cz);m.receiveShadow=true;m.renderOrder=2;world.add(m)}catch(e){console.warn('field logo',e)}}
 for(const b of D.b)if(b.k=='grandstand'){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<b.p.length;i+=2){x0=Math.min(x0,b.p[i]);x1=Math.max(x1,b.p[i]);z0=Math.min(z0,b.p[i+1]);z1=Math.max(z1,b.p[i+1])}}
 for(const[n,x,z]of D.places){const r=0,y=tri(x,z),f=tf(x,y,z,r);q.box(f,0,-1,0,10,5.5,16,'#f0ede4');q.quad(f(-5.5,4.4,8.4),f(-5.5,4.4,-8.4),f(0,8,-8.4),f(0,8,8.4),'#4a4744');q.quad(f(5.5,4.4,8.4),f(5.5,4.4,-8.4),f(0,8,-8.4),f(0,8,8.4),'#4a4744');q.tri(f(-5,4.5,8),f(5,4.5,8),f(0,7.8,8),'#f0ede4');q.box(f,0,6,6,2,5,2,'#f0ede4');q.box(f,0,11,6,.2,2,.2,'#e8d9a0');q.box(f,0,12,6,1,.2,.2,'#e8d9a0');q.box(f,0,0,8.05,1.8,2.5,.1,'#7a2a22');sign(world,n,x,y+3.6,z+8.2,0,7,.8,{bg:'#f0ede4',fg:'#222'});addOBB(x,z,0,5,8,-50,200)}
 world.add(q.mesh(mat))}
function fields(){ // diamonds traced from aerial photos
 const q=new G(),dirt=new G(),fn=new G(),wl=new G();for(const[[hx,hz],[cx,cz],R]of D.fields){const a=Math.atan2(cx-hx,cz-hz),big=R>=90,bd=big?27.43:18.29,f=tf(hx,0,hz,a),P=(r,t)=>{const x=hx+Math.sin(a+t)*r,z=hz+Math.cos(a+t)*r;return[x,z]},y=(x,z)=>tri(x,z);
  const fan=(G1,r0,r1,t0,t1,k,off,n=18)=>{for(let i=0;i<n;i++){const u=t0+(t1-t0)*i/n,v=t0+(t1-t0)*(i+1)/n,A=P(r0,u),B=P(r0,v),C=P(r1,v),D2=P(r1,u),w=c=>[c[0],y(...c)+off,c[1]];G1.quad(w(A),w(D2),w(C),w(B),k)}};
  fan(q,0,R,-PI/4-.06,PI/4+.06,'#4f8f3a',.16,24);
  if(big){fan(dirt,bd*1.05,bd*1.52,-PI/4-.05,PI/4+.05,'#b9875a',.2,20);const m=P(18.4,0);fan(dirt,0,4.6,0,2*PI,'#b9875a',.2,16);drape(dirt,[m[0]-2.7,m[1],m[0],m[1]-2.7,m[0]+2.7,m[1],m[0],m[1]+2.7],'#b9875a',.21)}
  else fan(dirt,0,bd*1.55,-PI/4-.08,PI/4+.08,'#b9875a',.2,20);
  for(const t of[-PI/4,PI/4]){const A=P(0,t),B=P(R,t);strip(wl,[A,B],.06,'#f4f2ea',.26)}
  const bs=[[bd,-PI/4],[bd*Math.SQRT2,0],[bd,PI/4]];for(const[r,t]of bs){const[x,z]=P(r,t);wl.box(tf(x,y(x,z)+.2,z,a+PI/4),0,0,0,.4,.08,.4,'#fff')}{const[x,z]=P(0,0);wl.box(tf(x,y(x,z)+.2,z,a),0,0,0,.45,.04,.45,'#fff')}
  {const[x,z]=P(bd*.67,0);dirt.box(tf(x,y(x,z)-.1,z,0),0,0,0,2.4,.45,2.4,'#b07d50')}
  // outfield fence (chain link, dark green) and backstop
  const n=Math.ceil(R*PI/2/3);for(let i=0;i<n;i++){const u=-PI/4+PI/2*i/n,v=-PI/4+PI/2*(i+1)/n,A=P(R,u),B=P(R,v),ya=y(...A),yb=y(...B),h=big?2.4:1.8;fn.quad([A[0],ya,A[1]],[B[0],yb,B[1]],[B[0],yb+h,B[1]],[A[0],ya+h,A[1]],'#26452f');fn.quad([A[0],ya+h,A[1]],[B[0],yb+h,B[1]],[B[0],yb+h+.12,B[1]],[A[0],ya+h+.12,A[1]],'#e0b21c');const mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;addOBB(mx,mz,Math.atan2(B[0]-A[0],B[1]-A[1])+PI/2,1.7,.25,y(mx,mz)-2,y(mx,mz)+h)}
  for(let i=0;i<7;i++){const t=PI-1.1+i*2.2/6,u=PI-1.1+(i+1)*2.2/6;if(i==6)break;const A=P(big?18:7,t),B=P(big?18:7,u),ya=y(...A),yb=y(...B);fn.quad([A[0],ya,A[1]],[B[0],yb,B[1]],[B[0],yb+6,B[1]],[A[0],ya+6,A[1]],'#3b4a42');const mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;addOBB(mx,mz,Math.atan2(B[0]-A[0],B[1]-A[1])+PI/2,(big?18:7)*.19,.25,y(mx,mz)-2,y(mx,mz)+6)}
  for(const sd of[-1,1]){const[x,z]=P(bd*.55,sd*(PI/4+.32)),r=a+sd*PI/4;fn.box(tf(x,y(x,z)-.6,z,r),0,0,0,big?9:6,2.8,2,'#4b4f52','#3b4a42');addOBB(x,z,r,big?4.5:3,1,y(x,z)-2,y(x,z)+2.5)}
  if(big){const[x,z]=P(-24,.35);sign(world,'HORNETS BASEBALL',x,y(x,z)+3,z,a,6,.9,{bg:'#1d1a18',fg:'#f0c419'})}}
 world.add(q.mesh(paintMat,0));const dm=L({polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12});world.add(dirt.mesh(dm,0));world.add(fn.mesh(mat));world.add(wl.mesh(L({polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16}),0))}
function cemPaths(){const q=new G();for(const p of D.cpaths){const[a]=resample(p,4);strip(q,a,1.5,'#8f8a7e',.14)}world.add(q.mesh(paintMat,0));
 if(D.chapel){const c=D.chapel,x=(c[0][0]+c[2][0])/2,z=(c[0][1]+c[2][1])/2,w=Math.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1]),d=Math.hypot(c[3][0]-c[0][0],c[3][1]-c[0][1]),r=Math.atan2(c[1][0]-c[0][0],c[1][1]-c[0][1])-PI/2,h=tri(x,z),f=tf(x,h,z,r),b=new G();b.box(f,0,-1,0,w,4.2,d,'#cfc6b4');b.quad(f(-w/2-.5,3.1,d/2+.5),f(w/2+.5,3.1,d/2+.5),f(w/2+.5,6,0),f(-w/2-.5,6,0),'#3d4247');b.quad(f(w/2+.5,3.1,-d/2-.5),f(-w/2-.5,3.1,-d/2-.5),f(-w/2-.5,6,0),f(w/2+.5,6,0),'#3d4247');for(const i of[-1,1])b.tri(f(i*w/2,3.2,d/2),f(i*w/2,3.2,-d/2),f(i*w/2,5.9,0),'#cfc6b4');b.box(f,0,0,d/2+.05,1.4,2.4,.1,'#4a2e22');world.add(b.mesh(mat));addOBB(x,z,r,w/2,d/2,h-3,h+6)}}
function cemetery(a){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<a.p.length;i+=2){x0=Math.min(x0,a.p[i]);x1=Math.max(x1,a.p[i]);z0=Math.min(z0,a.p[i+1]);z1=Math.max(z1,a.p[i+1])}
 const pts=[],P2=D.cpaths,near=(X,Z)=>{for(const p of P2)for(let i=0;i<p.length-2;i+=2){if(segD(X,Z,p[i],p[i+1],p[i+2],p[i+3])[0]<2.6)return true}return false};
 for(let x=x0;x<x1;x+=3.4)for(let z=z0;z<z1;z+=2.4){const X=x+(rnd()-.5)*.3,Z=z;if(rnd()<.42||!inP(a.p,X,Z))continue;const n=nearRoad(X,Z);if(n&&n[1]<2.5)continue;if(near(X,Z))continue;pts.push([X,Z])}
 const g1=new T.BoxGeometry(.75,1,.2);g1.translate(0,.5,0);const m=new T.InstancedMesh(g1,new T.MeshLambertMaterial(),pts.length),O=new T.Object3D(),cs=['#a9a9a4','#8d8c88','#6f6c68','#bdb7aa','#5a5652'].map(c=>new T.Color(c));pts.forEach(([X,Z],i)=>{O.position.set(X,tri(X,Z)-.05,Z);O.rotation.set(0,(rnd()-.5)*.08,0);const s=.6+rnd()*.7;O.scale.set(.8+rnd()*.5,s,1);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,cs[rnd()*5|0])});m.castShadow=!touch;world.add(m)}
// ---- vehicles
const KINDS={sedan:{w:1.8,l:4.5,v:42,n:'sedan'},pickup:{w:2,l:5.4,v:38,n:'pickup'},van:{w:2,l:5,v:34,n:'van'},bus:{w:2.5,l:10,v:26,n:'school bus'},sport:{w:1.9,l:4.4,v:58,n:'sports car'},muscle:{w:1.95,l:4.8,v:54,n:'muscle car'},suv:{w:2,l:4.9,v:42,n:'SUV'},kestrel:{w:1.92,l:4.45,v:62,n:'Gorche 611',acc:1.15},bnw:{w:1.76,l:4.35,v:58.72,n:'BNW L30',acc:1.214},moto:{w:.8,l:2.1,v:56,n:'motorcycle',od:1},dirt:{w:.8,l:2,v:40,n:'dirt bike',rd:.05,od:.05}};
function carMesh(k,c){if(k=='aegis')return aegisMesh(c);if(KINDS[k]&&KINDS[k].boat)return boatMesh(k,c);if(k=='moto'||k=='dirt')return bikeMesh(k,c);if(k=='kestrel')return kestrelMesh(c);if(k=='bnw')return bnwMesh(c);if(k=='hellbird')return hellbirdMesh(c);const q=new G(),W=new G(),f=tf(0,0,0,0),{w,l}=KINDS[k],o=new T.Group();
 if(k=='flat'){q.box(f,0,.35,0,w*.8,.5,l,'#2b2b2b');q.box(f,0,.6,l/2-1.3,w,1.9,2.4,c);W.box(f,0,1.55,l/2-.08,w*.9,.75,.06,'#27343c');for(const s of[-1,1])W.box(f,s*w/2,1.55,l/2-1.2,.05,.65,1.6,'#27343c');q.box(f,0,1.05,-1.25,w,.22,l-2.6,'#9aa0a6');for(const s of[-1,1])q.box(f,s*(w/2-.05),1.27,-1.25,.08,.12,l-2.6,'#d4a017');q.box(f,0,2.5,l/2-1.3,1.2,.14,.3,'#f2a01c');q.box(f,0,.35,l/2,w,.22,.14,'#777')}
 else if(k=='gsuv'){const dk='#1a1c1e',cf=-.3+l*.3;q.box(f,0,.5,0,w,.8,l,c);q.box(f,0,1.3,-.3,w*.97,1.05,l*.6,c);q.box(f,0,2.35,-.3,w*.9,.07,l*.52,dk);for(const z of[-1,1])q.box(f,0,2.35,-.3+z*l*.25,w*.9,.18,.06,dk);
  W.box(f,0,1.62,cf+.01,w*.8,.2,.05,'#1a2228');for(const sd of[-1,1]){W.box(f,sd*(w*.485+.01),1.66,-.3,.04,.16,l*.46,'#1a2228');q.box(f,sd*(w/2+.03),.62,0,.05,.6,l*.86,'#2a2e31');for(const z of[-1,1])q.box(f,sd*(w/2+.06),.88,z*l*.31,.14,.12,1,dk)}
  q.box(f,0,.38,l/2+.18,w*.92,.6,.14,dk);q.box(f,0,.98,l/2+.12,w*.62,.08,.1,dk);for(const sd of[-1,1])q.box(f,sd*w*.33,1,l/2+.01,.24,.15,.04,'#f2f2e0');q.box(f,0,.75,-l/2-.12,.62,.62,.22,'#1b1b1b');q.box(f,0,.38,-l/2,w,.22,.14,dk);
  for(const x of[-1,1])for(const z of[-1,1])q.box(f,x*(w/2-.06),-.06,z*l*.31,.36,.86,.86,'#1b1b1b')}
 else if(k=='bus'){q.box(f,0,.5,-.5,w,2.4,l-1.6,c);q.box(f,0,.5,l/2-.7,w*.85,1.1,1.6,c);for(const s of[-1,1])q.box(f,s*w/2,1.1,-.5,.04,.12,l-1.8,'#222');for(let z=-l/2+1;z<l/2-2;z+=1.2)W.box(f,0,1.75,z,w+.06,.7,.9,'#33424c');W.box(f,0,1.6,l/2-1.28,w*.85,1,.06,'#33424c')}
 else{q.box(f,0,.38,0,w,.62,l,c);const cb={sedan:[-.25,2.3,.62],sport:[-.4,1.9,.5],pickup:[.35,1.9,.75],van:[-.4,3.7,.95],muscle:[-.45,2,.52],suv:[-.3,3,.85],gsuv:[-.3,3,.85]}[k];q.box(f,0,1,cb[0],w*.88,cb[2],cb[1],c);W.box(f,0,1.06,cb[0],w*.9,cb[2]*.72,cb[1]*.82,'#27343c');W.box(f,0,1.05,cb[0],w*.78,cb[2]*.75,cb[1]+.04,'#27343c');if(k=='pickup'){q.box(f,0,1,-1.65,w,.35,1.9,c,'#2b2b2b')}q.box(f,0,.35,l/2,w,.22,.14,'#777');q.box(f,0,.35,-l/2,w,.22,.14,'#777')}
 for(const x of[-1,1])for(const z of[-1,1]){q.box(f,x*(w/2-.1),0,z*l*.31,.26,.66,.66,'#1b1b1b');q.box(f,x*(w/2+.03),.2,z*l*.31,.04,.28,.28,'#aaa')}
 const H=new G();for(const x of[-1,1]){H.box(f,x*w*.36,.68,l/2+.02,.34,.18,.06,'#fff6d8');H.box(f,x*w*.38,.7,-l/2-.02,.3,.16,.06,'#c01818')}
 o.add(q.mesh(mat),W.mesh(mat,0),H.mesh(new T.MeshBasicMaterial({vertexColors:true}),0));return o}
function addCar(k,c,x,z,h,mine){const m=carMesh(k,c);world.add(m);const o={k,m,x,z,h,y:ground(x,z),v:0,st:0,fuel:mine?55:40+rnd()*50,mine};if(typeof c=='string'&&c)o.hex=/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():'#'+new T.Color(c).getHexString();cars.push(o);place(o);return o}
function place(o){if(KINDS[o.k]&&KINDS[o.k].boat){boatPose(o,0);return}const K=KINDS[o.k],s=Math.sin(o.h),c=Math.cos(o.h),a=K.l*.35,F=ground(o.x+s*a,o.z+c*a,o.y+.8),B=ground(o.x-s*a,o.z-c*a,o.y+.8),Lh=ground(o.x+c*.8,o.z-s*.8,o.y+.8),Rh=ground(o.x-c*.8,o.z+s*.8,o.y+.8);o.y=(F+B)/2+.06;o.m.position.set(o.x,o.y,o.z);o.m.rotation.set(-Math.atan2(F-B,2*a),o.h,Math.atan2(Lh-Rh,1.6),'YXZ')}

// vehicle air physics: the car keeps its vertical momentum, so cresting a hill fast, leaving a ramp or driving off the overpass launches it
function airPlace(o,dt){const K=KINDS[o.k],s=Math.sin(o.h),c=Math.cos(o.h),a=K.l*.35,yq=o.y+.8,F=ground(o.x+s*a,o.z+c*a,yq),B=ground(o.x-s*a,o.z-c*a,yq),Lh=ground(o.x+c*.8,o.z-s*.8,yq),Rh=ground(o.x-c*.8,o.z+s*.8,yq),gy=(F+B)/2+.06,G=15,sp=Math.abs(o.v);
 if(o.vy==null||o.lx==null||Math.hypot(o.x-o.lx,o.z-o.lz)>30){o.vy=0;o.air=0;o.y=gy;o.pt=null}o.lx=o.x;o.lz=o.z;
 const tp=-Math.atan2(F-B,2*a),tr=Math.atan2(Lh-Rh,1.6);if(o.pt==null){o.pt=tp;o.rl=tr}
 if(o.air){o.vy=Math.max(-45,o.vy-G*dt);const ny=o.y+o.vy*dt;o.airT=(o.airT||0)+dt;
  if(ny<=gy){const imp=-o.vy;o.air=0;o.y=gy;o.vy=0;if(imp>6){S.shake=Math.min(.6,(S.shake||0)+imp/40);snd(60,.25,'square',Math.min(.2,imp/80));snd(140,.12,'sawtooth',.06)}}
  else o.y=ny;
  o.pt=lerp(o.pt,clamp(-Math.atan2(o.vy,Math.max(sp,4))*.75,-.7,.7)*Math.sign(o.v||1),Math.min(1,dt*2.5));o.rl=lerp(o.rl,0,Math.min(1,dt*2))}
 else{const pred=o.y+o.vy*dt-G*dt*dt*.5;
  if(gy<o.y-1.2||(sp>8&&gy<pred-.07)){o.air=1;o.airT=0;o.y=pred;o.vy-=G*dt}
  else{const nvy=clamp((gy-o.y)/Math.max(dt,1e-3),-sp*.7-2,sp*.6+.5);o.vy=lerp(o.vy,nvy,Math.min(1,dt*18));o.y=gy}
  o.pt=lerp(o.pt,tp,Math.min(1,dt*12));o.rl=lerp(o.rl,tr,Math.min(1,dt*12))}
 o.m.position.set(o.x,o.y,o.z);o.m.rotation.set(o.pt,o.h,o.rl,'YXZ')}
function person(shirt,hair){const q=new G(),f=tf(0,0,0,0);q.box(f,-.11,0,0,.18,.82,.2,'#3b4658');q.box(f,.11,0,0,.18,.82,.2,'#3b4658');q.box(f,0,.8,0,.48,.62,.28,shirt);q.box(f,-.31,.82,0,.13,.58,.18,shirt);q.box(f,.31,.82,0,.13,.58,.18,shirt);q.box(f,0,1.45,0,.26,.28,.26,['#e7bd9b','#c98f67','#8a5a3c'][(rnd()*3)|0]);q.box(f,0,1.67,-.04,.29,.1,.3,hair);q.box(f,0,1.5,-.13,.28,.2,.08,hair);for(const e of[-.06,.06])q.box(f,e,1.6,.131,.035,.035,.01,'#222');return q.mesh(mat)}
const PK=['#b3202a','#22456e','#e8e6e0','#2c2f33','#7b8288','#3c5a3c','#8a6a3a'],walkers=[];
function populate(){
 const F=ents.find(e=>e.id=='freez');S.x=F.ox;S.z=F.oz+.2;S.yaw=Math.atan2(F.nx,F.nz);
 const pk=PK;
 let own=null;try{own=JSON.parse(localStorage.gtaCar||'null')}catch(e){}const lots=[[F.ox-14,F.oz+2,PI,own&&KINDS[own.k]?own.k:'sedan',own&&/^#[0-9a-f]{6}$/i.test(own.c)?own.c:'#b3202a',1]];
 for(const e of ents)if(e.id!='freez'&&e.id!='pantry'){const k=['sedan','pickup','van'][rnd()*3|0],c=pk[rnd()*7|0];for(const[o,sd]of[[6,-7],[6,7],[4,-6],[4,6],[9,-8],[9,8]]){const X=e.ox+e.nx*o-e.nz*sd,Z=e.oz+e.nz*o+e.nx*sd,n=nearRoad(X,Z);if(n&&n[1]<1.8)continue;lots.push([X,Z,Math.atan2(-e.nx,-e.nz),k,c]);break}}
 lots.push([-8,-135,PI/2,'bus','#f0b41c'],[-60,655,0,'bus','#f0b41c'],[-225,-120,0,'sport','#e8e6e0']);
 for(const a of D.areas)if(a.k=='parking'&&a.p[0]>-900){const v=a.p,x=(v[0]+v[4%v.length])/2,z=(v[1]+v[5%v.length])/2;lots.push([x,z,rnd()*6,['sedan','pickup','van'][rnd()*3|0],pk[rnd()*7|0]])}
 for(const[x,z,h,k,c,m]of lots){if(!m&&Math.hypot(x-DAN.x,z-DAN.z)<9)continue;let X=x,Z=z;for(let i=0;i<10;i++){const q=hit(X,Z,2.4,tri(X,Z));if(!q[2])break;[X,Z]=q}addCar(k,c,X,Z,h,m)}
 for(const [i,[k,price,col]] of SALE.entries())stock(i,k,price,col);
 for(const[i,c]of D.chains.entries()){const pts=c.p,n=pts.length/2,N=Math.max(1,Math.round(n*8/(c.v>20?330:i==0?260:500)));for(let j=0;j<N;j++){const dir=c.o||rnd()<.5?1:-1,k=['sedan','pickup','van','sedan'][rnd()*4|0],m=carMesh(k,pk[rnd()*7|0]);world.add(m);traffic.push({p:pts,n,s:rnd()*(n-1),dir,v:0,vm:c.v*(.85+rnd()*.25),m,o:c.o,lane:c.o?(rnd()<.5?-1.8:1.8):2.1,y:1e9,k,x:0,z:0})}}
 const walk=D.chains.slice(3);for(let i=0;i<16;i++){const c=i<8?D.chains[0]:walk[i%walk.length],n=c.p.length/2,m=person(pk[rnd()*7|0],['#3a2a1e','#1d1a18','#a3793f','#999'][rnd()*4|0]);world.add(m);let s=rnd()*(n-1);if(i<8){for(let t=0;t<40;t++){s=rnd()*(n-1);if(Math.abs(c.p[(s|0)*2]-30)<200)break}}peds.push({p:c.p,n,s,dir:rnd()<.5?1:-1,side:rnd()<.5?1:-1,m,t:rnd()*9,off:i<8?6.2:4.6})}
 trainPath=D.train;for(let i=0;i<22;i++){const q=new G(),f=tf(0,0,0,0),loco=i<2,c=loco?'#22262b':['#6b3a2c','#4d4a46','#70502e','#3d4a55'][i%4];q.box(f,0,1,0,2.8,loco?3:i%3?2.6:3.2,14,c);q.box(f,0,.35,0,2.2,.6,12,'#2a2a2a');if(loco)q.box(f,0,4,-4,2.8,.6,4,c);const m=q.mesh(mat);world.add(m);train.push(m)}}
const OUCH=['Hey! Watch where you’re going!','Are you crazy?!','I’m telling your mother.','My hip!','Learn to drive!','That’s it, I’m calling the sheriff.'],GRR=['Hey! That’s my car!','Get out of my truck!','Somebody stop that kid!','I just filled that tank!','Unbelievable.'];
function knock(a,dt){const k=a.kd;k.t+=dt;if(!k.down){k.vy-=20*dt;a.kx+=k.vx*dt;a.kz+=k.vz*dt;a.ky+=k.vy*dt;a.m.rotation.x+=k.spin*dt;a.m.rotation.z+=k.roll*dt;const gy=ground(a.kx,a.kz,a.ky+2);[a.kx,a.kz]=hit(a.kx,a.kz,.3,a.ky);if(a.ky<=gy){a.ky=gy;if(k.vy<-3&&k.b<2){k.b++;k.vy*=-.35;k.vx*=.45;k.vz*=.45;k.spin*=.5;k.roll*=.5}else{k.down=1;k.td=k.t;k.rx=a.m.rotation.x;k.rz=a.m.rotation.z}}}
 else{const tl=k.t-k.td;if(tl<.25){const f=tl/.25;a.m.rotation.x=lerp(k.rx,-PI/2,f);a.m.rotation.z=lerp(k.rz,0,f)}else if(tl>3.2){const f=clamp((tl-3.2)/.9,0,1);a.m.rotation.x=lerp(-PI/2,0,f);if(f>=1){a.m.rotation.set(0,a.m.rotation.y,0);a.kd=null;a.rb=1.5;a.bx=a.kx;a.bz=a.kz;if(Math.hypot(a.kx-S.x,a.kz-S.z)<60)toast('“'+OUCH[rnd()*OUCH.length|0]+'”',2600);return}}}
 a.x=a.kx;a.z=a.kz;a.m.position.set(a.kx,a.ky+(k.down?.14:0),a.kz)}
function bumpPeds(o){const K=KINDS[o.k],s1=Math.sin(o.h),c1=Math.cos(o.h);for(const a of peds){if(a.kd||a.x==null||Math.abs(a.x-o.x)>8||Math.abs(a.z-o.z)>8)continue;const dx=a.x-o.x,dz=a.z-o.z,lx=dx*c1-dz*s1,lz=dx*s1+dz*c1;if(Math.abs(lx)>K.w/2+.35||Math.abs(lz)>K.l/2+.35)continue;const v=o.v;if(Math.abs(v)<1.5){continue}const side=Math.sign(lx||1),sp=Math.abs(v);
  a.kd={t:0,vx:s1*v*.75+c1*side*sp*.18,vz:c1*v*.75-s1*side*sp*.18,vy:2.5+sp*.22,spin:-(4+sp*.25)*Math.sign(v),roll:(rnd()-.5)*6,b:0,down:0};a.kx=a.x;a.kz=a.z;a.ky=a.m.position.y;a.m.rotation.y=Math.atan2(-s1,-c1)*Math.sign(v);if(!S.wanted&&Math.random()<.5)setTimeout(()=>setWanted(1,'Someone called it in.'),1500);o.v*=.82;snd(95,.22,'square',.14);snd(160,.12,'sine',.1)}}
function steal(c){const i=traffic.indexOf(c);if(i<0)return;traffic.splice(i,1);const o={k:c.k,m:c.m,x:c.x,z:c.z,h:c.m.rotation.y,y:c.y,v:0,st:0,fuel:35+rnd()*55};cars.push(o);place(o);
 const s1=Math.sin(o.h),c1=Math.cos(o.h),dw=person(PK[rnd()*7|0],'#3a2a1e'),wx=o.x-c1*(KINDS[o.k].w/2+.8),wz=o.z+s1*(KINDS[o.k].w/2+.8);world.add(dw);walkers.push({m:dw,x:wx,z:wz,vx:-c1*1.6,vz:s1*1.6,t:0});toast('“'+GRR[rnd()*GRR.length|0]+'”',2600);snd(330,.35,'square',.06);
 // a replacement shows up somewhere else on that road
 const m=carMesh(c.k,PK[rnd()*7|0]);world.add(m);let sN=rnd()*(c.n-1);for(let t=0;t<30;t++){const q=along(c.p,c.n,sN);if(Math.hypot(q[0]-S.x,q[1]-S.z)>250)break;sN=rnd()*(c.n-1)}traffic.push({...c,m,s:sN,v:0,y:1e9,x:0,z:0});
 S.mode='drive';S.car=o;S.yaw=0;S.pitch=0;hud()}
function along(p,n,s){const i=clamp(Math.floor(s),0,n-2),f=s-i,x=lerp(p[2*i],p[2*i+2],f),z=lerp(p[2*i+1],p[2*i+3],f),dx=p[2*i+2]-p[2*i],dz=p[2*i+3]-p[2*i+1],l=Math.hypot(dx,dz)||1;return[x,z,dx/l,dz/l,l]}
let trS=0,TRO=0; // the train's place on its loop comes from the real clock (TRO: admin/test offset)
function npc(dt){scooterTick(dt);smokeTick(dt);crimeTick(dt);for(const c of traffic){const[x,z,dx,dz,l]=along(c.p,c.n,c.s),tx=dx*c.dir,tz=dz*c.dir,X=x-tz*c.lane,Z=z+tx*c.lane;
  let tgt=c.vm;const ob=(ox,oz,rad)=>{const a=(ox-X)*tx+(oz-Z)*tz,b=Math.abs((ox-X)*tz-(oz-Z)*tx);if(a>0&&a<rad&&b<2.1)tgt=Math.min(tgt,Math.max(0,(a-6)*1.2))};
  if(Math.hypot(X-S.x,Z-S.z)<60){if(S.mode!='in')ob(S.x,S.z,26)}for(const d of traffic)if(d!=c&&d.p==c.p&&d.dir==c.dir)ob(d.x,d.z,24);
  c.v+=clamp(tgt-c.v,-14*dt,5*dt);c.s+=c.dir*c.v*dt/l;if(c.s>c.n-1.01||c.s<.01){c.s=c.dir>0?.02:c.n-1.02;c.y=1e9;if(!c.o&&c.n<150){c.dir*=-1;c.s=c.dir>0?.02:c.n-1.02}}
  c.x=X;c.z=Z;c.y=ground(X,Z,c.y);c.m.position.set(X,c.y+.12,Z);const h=Math.atan2(tx,tz);let d=h-c.m.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));c.m.rotation.y+=d*Math.min(1,dt*8);c.m.visible=Math.hypot(X-S.x,Z-S.z)<900}
 for(let i=walkers.length-1;i>=0;i--){const w=walkers[i];w.t+=dt;w.x+=w.vx*dt;w.z+=w.vz*dt;w.m.position.set(w.x,ground(w.x,w.z,tri(w.x,w.z)+3)+Math.abs(Math.sin(w.t*7))*.06,w.z);w.m.rotation.y=Math.atan2(w.vx,w.vz);if(w.t>12){world.remove(w.m);walkers.splice(i,1)}}
 for(const a of peds){if(a.kd){knock(a,dt);continue}a.t+=dt;const[x,z,dx,dz,l]=along(a.p,a.n,a.s),o=a.off*a.side;let X=x-dz*o,Z=z+dx*o;a.s+=a.dir*1.3*dt/l;if(a.s>a.n-1.05||a.s<.05){a.dir*=-1;a.s=clamp(a.s,.06,a.n-1.06)}if(a.rb>0){a.rb-=dt;const f=clamp(1-a.rb/1.5,0,1);X=lerp(a.bx,X,f);Z=lerp(a.bz,Z,f)}a.x=X;a.z=Z;a.m.position.set(X,ground(X,Z,tri(X,Z)+7)+.04+Math.abs(Math.sin(a.t*5))*.05,Z);a.m.rotation.y=Math.atan2(dx*a.dir,dz*a.dir);a.m.rotation.z=Math.sin(a.t*5)*.04;a.m.visible=Math.hypot(X-S.x,Z-S.z)<250}
 const n=trainPath.length/2,tot=n+60,trP=tot+120,trOld=trS;trS=((Date.now()/1000*13/8+TRO)%trP+trP)%trP;if(trS<trOld-trP/2)trainPass++;train.forEach((m,i)=>{const s=trS-i*15/8;m.visible=s>1&&s<n-2;if(m.visible){const[x,z,dx,dz]=along(trainPath,n,s);m.position.set(x,Math.max(tri(x,z),railBrY(x,z))+.2,z);m.rotation.y=Math.atan2(dx,dz)}})}
// ---- interiors
let RM=null;
function enter(id){if(id=='home'){homeEnter();boardAdd();return}if(id=='church'){churchEnter();return}if(id=='monitor'){monitorEnter();return}if(id=='wades'){wadesEnter();return}const pl=P[id];S.place=id;S.mode='in';room.clear();const q=new G(),W={freez:[13,14],giov:[13,15],wendys:[12,13],subway:[10,12],speedway:[17,13],clarks:[14,12],dollar:[22,20]}[id],[w,d]=W,f=tf(0,0,0,0),obs=[],seats=[];RM={w,d,obs,seats};
 const th={freez:{fl:['#8c8c88','#77777a'],wa:'#b3262b',wl:'#c9c9c6',ce:['#7d2426','#151a1b'],ct:'#7a3a30',tp:'#d2363c',ch:'#d2363c',tb:'#6e7173'},giov:{fl:['#3a3834','#45413a'],wa:'#9a5a2e',wl:'#a83a34',ce:['#d9d4c8','#d4cfc2'],ct:'#4c3020',tp:'#2b1d15',ch:'#8d2a2c',tb:'#9a7a4e'},wendys:{fl:['#a89f92','#9c9385'],wa:'#7d5238',wl:'#e6dccb',ce:['#efece5','#e9e6df'],ct:'#8d2f2a',tp:'#444',ch:'#a5312c',tb:'#8a6846'},subway:{fl:['#b9b2a4','#aaa395'],wa:'#2d6b43',wl:'#efe6c8',ce:['#efece5','#e9e6df'],ct:'#2d6b43',tp:'#ddd',ch:'#2d6b43',tb:'#c8ad6c'}}[id]||{fl:['#d9d6ce','#cfcbc2'],wa:id=='speedway'?'#c3262f':id=='clarks'?'#2a5aa5':'#c9232c',wl:'#ece9e1',ce:['#f3f1ec','#eceae4'],ct:'#8f8a80',tp:'#444',ch:'#444',tb:'#999'};
 const H=3.1;for(let i=0;i<w;i++)for(let j=0;j<d;j++){const x=-w/2+i,z=-d/2+j,e=(i+j)%2;q.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],th.fl[e]);q.quad([x,H,z],[x+1,H,z],[x+1,H,z+1],[x,H,z+1],id=='freez'?th.ce[(i*7+j*3)%2]:th.ce[e])}
 q.box(f,0,0,-d/2-.1,w,H,.2,id=='freez'?'#b9bcbd':th.wl);for(const s of[-1,1]){q.box(f,s*(w/2+.1),0,0,.2,H,d,th.wl);q.box(f,s*(w/2),0,0,.08,1,d,th.wa)}
 for(const s of[-1,1]){q.box(f,s*(w/4+.5),0,d/2+.1,w/2-1,H,.2,th.wl);q.box(f,s*(w/4+.5),0,d/2,w/2-1,1,.08,th.wa)}q.box(f,0,2.3,d/2+.1,2,.9,.2,th.wl);q.box(f,0,0,d/2+.16,2,2.3,.1,'#a9cfe0');q.box(f,0,0,d/2+.08,.08,2.3,.08,'#555');
 const add=(x,z,ww,dd)=>obs.push([x,z,ww/2+.3,dd/2+.3]);const cz=-d/2+2.6,store=pl.k=='store',cx=store?-w/2+3:0,cw=store?4.4:w-2.6;
 q.box(f,cx,0,cz,cw,1.02,.8,th.ct);q.box(f,cx,1.02,cz,cw+.1,.06,.95,th.tp);add(cx,cz,cw,.9);if(id=='freez')for(let y=.15;y<1;y+=.22)q.box(f,cx,y,cz+.41,cw,.03,.02,'#4a221c');
 q.box(f,cx+1.2,1.08,cz,.5,.3,.4,'#2b2f33');q.box(f,0,.0,-d/2+.45,w-.6,.9,.7,'#b5b8ba');
 for(let i=0;i<4;i++){const x=-w/2+1.5+i*(w-3)/3.2;q.box(f,x,.9,-d/2+.45,.8,.7,.5,['#33373a','#8e2a2c','#9aa0a3','#3a3f44'][i])}
 const ck=person(id=='freez'?'#d2363c':id=='giov'?'#7d1f25':th.wa,'#2b2320');ck.position.set(cx-.4,0,cz-1);room.add(ck);RM.clerk=ck;RM.cx=cx;RM.cz=cz;
 if(id=='freez')try{kpPlace()}catch(e){console.warn('kingpin',e)}
 {const half=Math.ceil(pl.m.length/2),bw=Math.min(cw,5.4)/2;for(const k of[0,1])sign(room,pl.m.slice(k*half,(k+1)*half).map(m=>m[0].replace(/ \(.*/,'')+'  $'+m[1].toFixed(2)),cx+(k-.5)*bw,2.35,-d/2+.12,0,bw,1.25,{bg:id=='freez'?'#f3d935':id=='giov'?'#2b1d15':'#23282b',fg:id=='freez'?'#7a1518':'#fff',al:'left',em:.35})}
 if(id=='freez'){sign(room,['HOME COOKED','MEALS'],cx+4.1,2.25,-d/2+.12,0,2.2,1.1,{bg:'#2b1d15',fg:'#f3d935',em:.3});sign(room,'FAMOUS FOOTLONGS',-w/2+.06,2.4,1,PI/2,6,.7,{bg:'#c4232b',fg:'#f3d935',em:.25})}
 if(id=='giov'){for(const[z,t]of[[-1,'PIZZA'],[2,'PASTA'],[5,'SUBS']])sign(room,t,w/2-.06,1.9,z,-PI/2,1.3,.9,{bg:'#e7d3a8',fg:'#8d2a2c',bd:'#2b1d15'});sign(room,'GO HORNETS',-w/2+.06,2,1,PI/2,2.2,.7,{bg:'#1d1a18',fg:'#e9e2d2',bd:'#6b4a2e'})}
 sign(room,'EXIT',0,2.65,d/2-.05,PI,.8,.28,{bg:'#b3202a',fg:'#fff',em:.8});
 if(store){const C=['#c8202c','#f0b41c','#22456e','#3c7a3c','#e8e6e0','#8a3f8a','#e2703a'];for(let x=-w/2+3;x<w/2-2.5;x+=3.2){const l=d-8.5;q.box(f,x,0,1.6,.9,.2,l,'#777');for(let y=.25;y<1.5;y+=.45){q.box(f,x,y-.04,1.6,.95,.04,l,'#999');for(let z=1.6-l/2+.2;z<1.6+l/2-.1;z+=.32)for(const s of[-.24,.24])q.box(f,x+s,y,z,.3,.2+rnd()*.14,.24,C[rnd()*7|0])}add(x,1.6,.9,l)}
  for(let x=-w/2+6.2;x<w/2-.6;x+=1.15){q.box(f,x,0,-d/2+.4,1.1,2.2,.7,'#22282c');q.box(f,x,.15,-d/2+.76,1,1.9,.04,'#9fc4d2');for(let y=.3;y<1.9;y+=.4)for(let k=-.36;k<.4;k+=.18)q.box(f,x+k,y,-d/2+.8,.11,.28,.05,C[rnd()*7|0])}}
 else for(const s of[-1,1])for(let z=-d/2+5.6;z<d/2-1.8;z+=2.7){const x=s*(w/2-2.1),booth=id=='freez'?s<0:id!='giov';q.box(f,x,.72,z,1.9,.06,1,booth&&id=='freez'?'#2a56a8':th.tb);q.box(f,x,0,z,.2,.72,.2,'#222');q.box(f,x+.3,.78,z,.16,.2,.12,'#d2363c');add(x,z,2,1.1);for(const t of[-1,1]){if(booth){q.box(f,x,0,z+t*.95,1.9,.45,.5,th.ch);q.box(f,x,.45,z+t*1.15,1.9,.65,.14,id=='freez'?'#2a56a8':th.ch)}else for(const u of[-.5,.5]){q.box(f,x+u,.42,z+t*.85,.42,.06,.42,th.ch);q.box(f,x+u,.45,z+t*1.04,.42,.6,.05,'#1d1a18');q.box(f,x+u,0,z+t*.85,.34,.42,.34,'#1d1a18')}}seats.push([x-s*1.3,z])}
 room.add(q.mesh(mat,0,0));const l1=new T.HemisphereLight(0xfff6e6,0x8a7a6a,1.5);room.add(l1);for(const[x,z]of[[0,-d/5],[0,d/4]]){const p=new T.PointLight(0xffe6c0,id=='giov'?14:22,18,1.4);p.position.set(x,2.8,z);room.add(p);const t=new T.Mesh(new T.BoxGeometry(2.2,.04,.7),new T.MeshBasicMaterial({color:0xffffff}));t.position.set(x,3.06,z);room.add(t)}
 world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=d/2-1.1;S.yaw=0;S.pitch=0;toast(`${pl.n}. ${pl.hi}`)}
function leave(){if(S.place=='desco')try{dsExit()}catch(e){}try{for(const c of cops){c.stk=0;c.ghT=0;c.rev=0;c.path=null;c.rp=0;c.detT=0;c.fp=0;c.stuck=0}S.inStage=null}catch(e){}for(const f of FOES.filter(f=>f.room))foeRemove(f);if(S.pendingWanted){S.pendingWanted=0;S.pendHold=1;setTimeout(()=>{S.pendHold=0;setWanted(1,'The clerk hit the alarm.')},900)}const e=ents.find(e=>e.id==S.place);S.mode='walk';S.place=null;room.visible=false;room.clear();world.visible=sky.visible=sun.visible=hemi.visible=true;S.x=e.ox;S.z=e.oz;S.y=ground(S.x,S.z);S.yaw=Math.atan2(-e.nx,-e.nz);S.pitch=0}
// ---- UI
let tt,tLock=0;function toast(s,ms=3600,force){if(!force&&performance.now()<tLock)return;const t=$('toast');t.textContent=s;t.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>t.style.opacity=0,ms)}
const money=v=>'$'+v.toFixed(2);let open=false;
function liveDlg(){const on=id=>{const e=$(id);return e&&e.style.display=='flex'};return(on('map')||on('say'))&&!on('menu')&&!on('heist')&&!on('signin')}
function dlg(id,v){$(id).style.display=v?'flex':'none';open=['menu','heist','map','say','signin'].some(i=>{const e=$(i);return e&&e.style.display=='flex'});if(v){keys={};joy.x=joy.y=0;if(document.exitPointerLock)document.exitPointerLock()}}
function orderUI(id){const pl=P[id],n=pl.m.map(()=>0);const draw=()=>{const sum=n.reduce((s,c,i)=>s+c*pl.m[i][1],0);$('menub').innerHTML=`<h2>${pl.n}</h2><p>${pl.hi} You have ${money(S.money)}.</p>`+pl.m.map((m,i)=>`<div class="row"><b>${m[0]}</b><span>${money(m[1])}</span><button class="q" data-i="${i}" data-d="-1" aria-label="Remove ${m[0].replace('&','and')}">−</button><span class="n">${n[i]}</span><button class="q" data-i="${i}" data-d="1" aria-label="Add ${m[0].replace('&','and')}">+</button></div>`).join('')+(id=='dollar'?gearHTML():'')+(pl.gas?`<div class="act"><button id="scrb" style="background:#ffd84a;color:#12201a">Scratch-off ticket · ${money(TICKET.price)} · 1 in ${TICKET.odds} wins $500 + your $100 back</button></div>`:'')+(ROB[id]?`<div class="act"><button id="robb" style="background:#b3202a;color:#fff">Rob the register</button></div>`:'')+(pl.job?`<div class="act"><button id="jobb">${S.job?'You have a delivery out':'Deliver a pizza for tips'}</button></div>`:'')+`<div class="act"><button id="ox">Never mind</button><button id="ok" class="p">${sum?'Pay '+money(sum):'Pick something'}</button></div>`;
  $('menub').querySelectorAll('.q').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;n[i]=clamp(n[i]+ +b.dataset.d,0,9);const st=$('menub').scrollTop;draw();$('menub').scrollTop=st});$('ox').onclick=()=>dlg('menu',false);
  if($('scrb'))$('scrb').onclick=()=>scratchUI(id);if(id=='dollar')gearBind(id);if($('robb'))$('robb').onclick=()=>{dlg('menu',false);heist(id)};if($('jobb'))$('jobb').onclick=()=>{if(S.job)return;dlg('menu',false);startJob()};
  $('ok').onclick=()=>{if(!sum)return;if(sum>S.money+.001){toast(`That comes to ${money(sum)}. You only have ${money(S.money)}. Giovanni's needs drivers.`);return}S.money-=sum;save();dlg('menu',false);hud();toast('Thanks! It’ll be right up.');snd(880,.12);const items=[];n.forEach((c,i)=>{for(let k=0;k<c;k++)items.push(pl.m[i])});setTimeout(()=>{const room=Math.max(0,INV_FOOD-S.bag.length);S.bag.push(...items.slice(0,room));bagSave();snd(1180,.2);toast(`Order up: ${items.map(i=>i[0].toLowerCase()).join(', ')}.${items.length>room?' Your inventory was full, so you ate the rest.':' It’s in your inventory.'}`);if(items.length>room){for(const it of items.slice(room))S.energy=clamp(S.energy+it[2],0,100)}hud()},2600)}};draw();dlg('menu',true)}
function bagSave(){try{localStorage.gtaBag=JSON.stringify(S.bag.slice(0,INV_FOOD))}catch(e){}}
function eat(i){if(!S.bag.length)return;let k=typeof i=='number'?i:0;if(k<0||k>=S.bag.length)k=0;const b=S.bag.splice(k,1)[0];bagSave();S.energy=clamp(S.energy+b[2]*(S.mode=='in'?1.2:1),0,100);toast(`You eat the ${b[0].toLowerCase()}. ${b[2]>30?'That hit the spot.':'Pretty good.'}`);hud()}
let beacon;function startJob(){const t=targets[rnd()*targets.length|0],gi=ents.find(e=>e.id=='giov'),d=Math.hypot(t[0]-gi.x,t[1]-gi.z);S.job={x:t[0],z:t[1],n:t[2],left:50+d/6,d};toast(`Hot pizza for a house on ${t[2]}. Follow the yellow beam.`,6000);if(!beacon){beacon=new T.Mesh(new T.CylinderGeometry(1.2,1.2,140,12,1,true),new T.MeshBasicMaterial({color:0xffc61a,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false,fog:false}));world.add(beacon)}beacon.visible=true;beacon.position.set(t[0],tri(t[0],t[1])+69,t[1])}
function fill(){const o=S.car,p=S.x>-300?2.99:3.09,gal=(100-o.fuel)*.14,c=Math.min(gal*p,S.money);if(gal<.2){toast('Tank’s already full.');return}if(c<.5){toast('Not enough cash for gas.');return}S.money-=c;o.fuel+=c/p/.14;save();snd(300,.5);toast(`Pumped ${(c/p).toFixed(1)} gallons at ${money(p)}. Paid ${money(c)}.`);hud()}
function hud(){const s=[`${money(S.money)}`,`Energy ${Math.round(S.energy)}%`];if(S.hp<100){const h=Math.round(S.hp),col=h>60?'#3fbf5f':h>30?'#f2b632':'#e2412f';s.push(`Health <b style="display:inline-block;width:64px;height:10px;border-radius:5px;background:#0004;box-shadow:inset 0 0 0 1px #0006;vertical-align:-1px;overflow:hidden"><b style="display:block;height:100%;width:${h}%;background:${col}"></b></b>`)}if(S.drugs)s.push(`Drugs ${S.drugs}`);if(S.rdrugs)s.push(`McGuire’s supply ${S.rdrugs}`);if(S.rchain)s.push('Boss’s chain');if(S.weapon&&S.weapon!='fists')s.push(WEAPONS[S.weapon].n);if(S.armor>0){const a=Math.round(S.armor/ARMOR.amount*100);s.push(`Armor <b style="display:inline-block;width:52px;height:10px;border-radius:5px;background:#0004;box-shadow:inset 0 0 0 1px #0006;vertical-align:-1px;overflow:hidden"><b style="display:block;height:100%;width:${Math.min(100,a)}%;background:#2a5aa5"></b></b>${S.armor>ARMOR.amount?' <b>'+Math.round(S.armor)+'</b>':''}`)}if(typeof gearUI=='function')gearUI();if(crewOn()&&crewPeers().length)s.push('Crew of '+(crewPeers().length+1));if(true){s.push(pvpOn()?'<b style="color:#c0181b">PvP on</b>':S.pvp&&heistSafe()?'PvP paused (heist)':'PvP off');pvpBtn()}{const iv=invHud();if(iv)s.push(iv)}if(S.wanted)s.push('Wanted <b class="'+(S.search?'wblink':'')+'">'+'★'.repeat(S.wanted)+'☆'.repeat(Math.max(0,(S.wanted>3?4:3)-S.wanted))+'</b>'+(S.search?' <i style="font-weight:600">searching</i>':''));if(S.heistCash)s.push('Loot '+money(S.heistCash));if(S.hLoot)s.push('<b>Bag '+money(S.hLoot)+'</b>');if(S.hot)s.push('<b style="color:#b3202a">Hot cash '+money(S.hot)+'</b>');if(S.car){if(!isBoat(S.car))s.push(`Fuel ${Math.round(S.car.fuel)}%`);s.push(hpBar(S.car))}if(S.job)s.push(`Pizza ${Math.max(0,Math.ceil(S.job.left))}s`);$('stat').innerHTML=s.map(x=>`<span>${x}</span>`).join('');radBtn();{const c=$('chat');if(c&&c.style.display=='none'&&S.mode!='title'){c.style.display='';if(!c.onclick)c.onclick=()=>{if(!open)dlg('say',1)}}}const h=Math.floor(S.t),m=Math.floor(S.t%1*60);$('clock').innerHTML=`${(h+11)%12+1}:${String(m).padStart(2,'0')} ${h<12?'am':'pm'}`+(typeof WX!='undefined'&&WX.name?`<small style="display:block;font-size:12px;font-weight:800;opacity:.75;margin-top:-2px">${WX.name}</small>`:'')}
const LINES=['“Hey! Haven’t seen you around.”','“You try the Freez-Ett yet?”','“Pretty leaves this time of year.”','“Train’ll be through in a bit.”','“Watch the speed on Marion Pike.”','“Going to the game Friday?”'];
let action=null;
function findAction(){{const f=bfOffer();if(f)return f}{const b=bhOffer();if(b)return b}if(S.mode=='ride')return['Get out',()=>rideOut()];if(S.mode=='train'){const a=[];if(trainLoot!=trainPass&&!S.heistCash)return['Break into the boxcar',crackBoxcar];return['Jump off',hopOff]}
 if(S.mode=='drive'&&!open){const w=washOffer();if(w)return w}if(S.mode=='drive'&&!open){const i=nearBoxcar(S.x,S.z,9);if(i!=null&&Math.abs(Math.abs(S.car.v)-TRAIN_V)<6)return['Jump onto the train',()=>hopOn(i)]}
 if(S.mode=='in'){if(S.place=='home'){const ba=boardAction();if(ba)return ba;const ha=homeAction();if(ha)return ha}if(S.place=='church'){const ca=churchAction();if(ca)return ca}if(S.place=='monitor'){const ma=monAction();if(ma)return ma}if(S.place=='home2')return home2Action();if(S.place=='wades'){const wa=wadesAction();if(wa)return wa}if(S.place=='vhall'){const va=vhAction();if(va)return va}if(S.place=='pd'){const pa=pdAction();if(pa)return pa}if(S.place=='lockup'){const la=lkInAction();if(la)return la}if(S.place&&S.place.startsWith('h_')){const la=liteAction();if(la)return la}if(S.place=='desco'){const da=dsAction();if(da)return da}{const ka=kpAction();if(ka)return ka}const e=RM;if(S.iz>e.d/2-1.9&&Math.abs(S.ix)<1.6)return['Go outside',leave];if(Math.abs(S.iz-e.cz)<2.2&&Math.abs(S.ix-e.cx)<4.2)return['Order',()=>orderUI(S.place)];if(S.bag.length)for(const s of e.seats)if(Math.hypot(S.ix-s[0],S.iz-s[1])<1.5)return['Sit and eat',eat];return null}
 if(S.mode=='drive'){if(S.job&&Math.hypot(S.x-S.job.x,S.z-S.job.z)<14&&Math.abs(S.car.v)<3)return['Get out to deliver',exitCar];if(Math.abs(S.car.v)<2.5){for(const p of pumps)if(Math.hypot(S.x-p.x,S.z-p.z)<15&&S.x>-1000)return['Pump gas',fill];for(const e of ents)if(['wendys','freez','lj'].includes(e.id)&&Math.hypot(S.x-e.tx,S.z-e.tz)<(e.id=='freez'?6.5:11))return['Drive-thru',()=>orderUI(e.id)];}return null}
 if(S.job&&Math.hypot(S.x-S.job.x,S.z-S.job.z)<4.5)return['Deliver pizza',()=>{const tip=S.job.left>0?3+S.job.left*.06:0,pay=6+S.job.d*.006+tip;S.money+=pay;S.done++;S.job=null;beacon.visible=false;save();snd(990,.2);toast(S.done%3?`Delivered! You made ${money(pay)}${tip?'':', but it was cold. No tip.'}`:`Delivery number ${S.done}. You made ${money(pay)}.`);hud()}];
 {const da=danOffer();if(da)return da}{const ty=ratOffer();if(ty)return ty}{const po=pdOffer();if(po)return po}{const fz=fitzOffer();if(fz)return fz}{const kd=kpDealOffer();if(kd)return kd}{const lo=lkOffer();if(lo)return lo}{const lv=lkVisitOffer();if(lv)return lv}{const rl=realOffer();if(rl)return rl}{const ho=heistOffer();if(ho)return ho}{const co=crimeOffer();if(co)return co}{const ro=rideOffer();if(ro)return ro}if(scooterNear(4.3))return['Talk to Jenny',scooterSay];for(const e of ents)if(Math.hypot(S.x-e.x,S.z-e.z)<2.9){if(e.id=='pantry')return['Try the door',()=>toast('Village Pantry is closed.')];{const el=entLabel(e.id);if(el)return el}if(P[e.id].k=='window')return['Order at window',()=>orderUI(e.id)];return['Go inside',()=>{if(S.wanted){toast('The sheriff is on you. Lose them first.',2500);return}enter(e.id)}]}
 for(const c of traffic)if(c.m.visible&&Math.hypot(c.x-S.x,c.z-S.z)<4.4)return[`Take this ${KINDS[c.k].n}`,()=>steal(c)];
 for(const c of cars)if(c.forSale&&Math.hypot(c.x-S.x,c.z-S.z)<3.6)return[`Buy ${KINDS[c.k].n} ($${c.price.toLocaleString()})`,()=>buyUI(c)];
 let b=null,bd=3.6;for(const c of cars){if(c.forSale||c.cg)continue;const d=Math.hypot(c.x-S.x,c.z-S.z)-(c.k=='bus'?2.5:isBoat(c)?1.3:0);if(d<bd){bd=d;b=c}}if(b&&b.wreck)return[`Wrecked ${KINDS[b.k].n}`,()=>toast(b.mine?'It\u2019s wrecked. Open My cars to get a fresh one.':'It\u2019s wrecked. Find another ride.',2800)];if(b&&(b.mine||b.djc)&&!isBoat(b)&&!['moto','dirt','scooter'].includes(b.k)&&KINDS[b.k]){const K=KINDS[b.k],dx=S.x-b.x,dz=S.z-b.z,f=dx*Math.sin(b.h)+dz*Math.cos(b.h),sd=dx*Math.cos(b.h)-dz*Math.sin(b.h);if(f<-(K.l/2-.7)&&Math.abs(sd)<K.w/2+.5)return['Open the trunk',()=>fitUI('mine',true,true)]}if(b)return[`Drive ${KINDS[b.k].n}`,()=>{S.mode='drive';S.car=b;S.yaw=0;S.pitch=0;b.v=0;hud()}];
 for(const a of peds)if(a.x!=null&&Math.hypot(a.x-S.x,a.z-S.z)<2.6)return['Say hi',()=>toast(LINES[rnd()*LINES.length|0])];return null}
function exitCar(){if(isBoat(S.car)){boatExit(S.car);return}if(S.car&&S.car.air){S.car.air=0;S.car.vy=0;place(S.car)}const o=S.car,s=Math.sin(o.h),c=Math.cos(o.h),w=KINDS[o.k].w/2+.9;o.v=0;o.sl=0;o.w=0;S.hbT=0;S.mode='walk';S.car=null;[S.x,S.z]=hit(o.x+c*w,o.z-s*w,.35,o.y);S.y=o.y;S.yaw=o.h+PI;S.pitch=0;hud()}
$('gar').onclick=()=>{if(!open)garageUI()};$('out').onclick=()=>{if(!open&&S.car&&!bfDriverStays())exitCar()};const use=()=>{if(open)return;if(action)action[1]()};$('act').onclick=use;$('eat').onclick=()=>radIn()?radNext():eat();$('clock').onclick=()=>toast('To skip ahead, sleep in your bed at home.',2400);
// ---- car lot across Marion Pike from L&J's (placed from aerial photos), plus the car wash beside it
const LOT={x:-750,z:287,dx:.782,dz:-.623},WASH={x:-699,z:238};
const SALE=[['sedan',650,'#22456e'],['van',900,'#e8e6e0'],['pickup',1250,'#7b1e1e'],['suv',1600,'#2c2f33'],['muscle',2400,'#c2410c'],['sport',3500,'#f2c200'],['kestrel',7000,'#c9ced4'],['bnw',6800,'#ecebe6']];
const garage=(()=>{try{let g=JSON.parse(localStorage.gtaGarage||'null');if(!Array.isArray(g)){g=[];const o=JSON.parse(localStorage.gtaCar||'null');if(o&&o.k)g.push(o)}return g.filter(o=>o&&KINDS[o.k]&&/^#[0-9a-f]{6}$/i.test(o.c)).slice(0,30)}catch(e){return[]}})();
const saveGarage=()=>{try{localStorage.gtaGarage=JSON.stringify(garage)}catch(e){}};
const SPAWN_CD=180e3;const spawnLeft=()=>{let t=0;try{t=+localStorage.gtaSpawnT||0}catch(e){}return Math.max(0,t+SPAWN_CD-Date.now())};const mmss=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function spawnOwned(o){if(S.wanted){toast('You can’t call your car with the sheriff after you. Lose them first.',2800);snd(220,.15,'triangle',.06);return}if(S.mode!='walk'){toast('Get out and stand somewhere clear first.',2500);return}{const l=spawnLeft();if(l>0){toast(`You can call a car again in ${mmss(l)}.`,2600);snd(220,.15,'triangle',.06);return}}try{localStorage.gtaSpawnT=String(Date.now())}catch(e){}const old=cars.find(c=>c.mine&&c!=S.car);if(old){world.remove(old.m);cars.splice(cars.indexOf(old),1)}
 const sx=Math.sin(S.yaw),cx=Math.cos(S.yaw);let x=S.x-cx*3.8-sx*1.5,z=S.z+sx*3.8-cx*1.5;for(let i=0;i<12;i++){const q=hit(x,z,2.4,ground(x,z));if(!q[2])break;[x,z]=q}
 const c=addCar(o.k,o.c,x,z,S.yaw+PI,1);c.fuel=100;dlg('menu',false);snd(520,.15);snd(780,.2);toast(`Your ${KINDS[o.k].n} is right beside you.`,2500)}
function garageUI(){if(!garage.length){toast('You don’t own any cars yet. Visit the lot across from L&J’s.',3500);return}
 $('menub').innerHTML=`<h2>My cars</h2><p>${spawnLeft()>0?`<b>Next car ready in ${mmss(spawnLeft())}.</b> You can call a car once every 3 minutes.`:'Pick one to bring it right beside you. You can call a car once every 3 minutes.'}</p>`+garage.map((o,i)=>`<div class="row"><span style="width:26px;height:26px;border-radius:6px;background:${o.c};box-shadow:inset 0 0 0 1px #0003;flex:none"></span><b>${(PAINT.find(p=>p[1]==o.c)||['Custom'])[0]} ${KINDS[o.k].n}</b><button class="q" style="width:auto;padding:0 14px;font-size:16px" data-i="${i}">Spawn</button></div>`).join('')+`<div class="act"><button id="ox">Close</button></div>`;
 $('menub').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>spawnOwned(garage[+b.dataset.i]));$('ox').onclick=()=>dlg('menu',false);dlg('menu',true)}
const PAINT=[['Red','#b3202a'],['Blue','#1d4ed8'],['Navy','#1e2a4a'],['Black','#1b1b1d'],['White','#ecebe6'],['Silver','#a7adb3'],['Green','#2f6b3c'],['Yellow','#f2c200'],['Orange','#e2570f'],['Purple','#5b2a86'],['Teal','#0f7c7c'],['Pink','#e05a95']];
const LP=(a,b)=>[LOT.x+LOT.dx*a-LOT.dz*b,LOT.z+LOT.dz*a+LOT.dx*b]; // a along the road, b toward the road
function carLot(){const q=new G(),pv=new G();
 const C=[LP(-27,-18),LP(27,-18),LP(27,14),LP(-27,14)];drape(pv,C.flat(),'#5d5d5f',.06);
 const W=[[WASH.x-LOT.dx*11+LOT.dz*6,WASH.z-LOT.dz*11-LOT.dx*6],[WASH.x+LOT.dx*11+LOT.dz*6,WASH.z+LOT.dz*11-LOT.dx*6],[WASH.x+LOT.dx*11-LOT.dz*10,WASH.z+LOT.dz*11+LOT.dx*10],[WASH.x-LOT.dx*11-LOT.dz*10,WASH.z-LOT.dz*11+LOT.dx*10]];drape(pv,W.flat(),'#5d5d5f',.06);
 for(let i=0;i<=6;i++){const[a,b]=LP(-22.5+i*7.5,9.8),[c,d]=LP(-22.5+i*7.5,3.2);strip(pv,[[a,b],[c,d]],.07,'#e8e6e0',.1)}
 {const[px,pz]=LP(9,-6.5),py=tri(px,pz);const d1=new T.Mesh(new T.CylinderGeometry(4.5,4.6,.12,40),new T.MeshLambertMaterial({color:0xd9d6cc}));d1.position.set(px,py+.02,pz);d1.receiveShadow=true;world.add(d1);const d2=new T.Mesh(new T.CylinderGeometry(4.2,4.2,.14,40),new T.MeshLambertMaterial({color:0x26282c}));d2.position.set(px,py+.03,pz);d2.receiveShadow=true;world.add(d2);
  const ro=Math.atan2(-LOT.dz,LOT.dx)+PI/2,[sx,sz]=LP(9,-11.6),sy=tri(sx,sz);sign(world,'GORCHE 611',sx,sy+3.2,sz,ro,4.4,.8,{bg:'#14161a',fg:'#e8eef4',em:.4});const F3=tf(sx,sy,sz,ro);q.box(F3,-2,0,-.08,.12,3.6,.12,'#3a3d42');q.box(F3,2,0,-.08,.12,3.6,.12,'#3a3d42')}
 {const[px,pz]=LP(21,-6.5),py=tri(px,pz);const d1=new T.Mesh(new T.CylinderGeometry(4,4.1,.12,40),new T.MeshLambertMaterial({color:0xd9d6cc}));d1.position.set(px,py+.02,pz);d1.receiveShadow=true;world.add(d1);const d2=new T.Mesh(new T.CylinderGeometry(3.7,3.7,.14,40),new T.MeshLambertMaterial({color:0x1d2a44}));d2.position.set(px,py+.03,pz);d2.receiveShadow=true;world.add(d2);
  const ro=Math.atan2(-LOT.dz,LOT.dx)+PI/2,[sx,sz]=LP(21,-11.2),sy=tri(sx,sz);sign(world,'BNW L30',sx,sy+3.2,sz,ro,4,.8,{bg:'#f2f3f5',fg:'#1d2a44',em:.4});const F3=tf(sx,sy,sz,ro);q.box(F3,-1.8,0,-.08,.12,3.6,.12,'#3a3d42');q.box(F3,1.8,0,-.08,.12,3.6,.12,'#3a3d42')}
 world.add(pv.mesh(areaMat,0));
 // office
 const[ox,oz]=LP(-14,-9);
 const n=[-LOT.dz,LOT.dx],rot=Math.atan2(n[0],n[1]),F2=tf(ox,tri(ox,oz)-.3,oz,rot);
 q.box(F2,0,0,0,14,3.6,8,'#d9d4c8','#55575a');q.box(F2,0,3.6,0,14.4,.4,8.4,'#1d4ed8');q.box(F2,0,0,4.03,1.2,2.3,.1,'#33424c');for(const x of[-4.5,4.5])q.box(F2,x,.8,4.03,4,1.6,.1,'#4a5c68');
 {const[sx,sz]=LP(-14,-9+4.6);sign(world,'AUTO SALES',sx,tri(ox,oz)+4.6,sz,rot,7,1.1,{bg:'#1d4ed8',fg:'#fff',em:.3})}
 addOBB(ox,oz,rot,7,4,tri(ox,oz)-3,tri(ox,oz)+6);
 // pennant string along the front
 {const A=LP(-27,13),B=LP(27,13);for(const p of[A,B])q.box(tf(p[0],tri(p[0],p[1]),p[1],0),0,0,0,.2,6,.2,'#ddd');const y0=tri(...A)+5.8,y1=tri(...B)+5.8;for(let i=0;i<24;i++){const t=i/24,u=(i+.5)/24,x=lerp(A[0],B[0],t),z=lerp(A[1],B[1],t),x2=lerp(A[0],B[0],u),z2=lerp(A[1],B[1],u),y=lerp(y0,y1,t)-Math.sin(t*PI)*1.2;q.tri([x,y,z],[x2,y-Math.sin(u*PI)*.0,z2],[(x+x2)/2,y-.8,(z+z2)/2],['#b3202a','#f2c200','#1d4ed8'][i%3])}}
 // car wash: three open bays
 {const F3=tf(WASH.x,tri(WASH.x,WASH.z)-.3,WASH.z,rot);q.box(F3,0,0,-3.5,22,4.4,.4,'#cfd3d6');for(const x of[-11,-3.7,3.7,11])q.box(F3,x,0,0,.5,4.4,7,'#cfd3d6');q.box(F3,0,4.4,0,23,.5,7.6,'#1d6fb8');sign(world,'CAR WASH',WASH.x+n[0]*3.9,tri(WASH.x,WASH.z)+4.3,WASH.z+n[1]*3.9,rot,5,.9,{bg:'#1d6fb8',fg:'#fff',em:.3});for(const x of[-11,-3.7,3.7,11]){const c=Math.cos(rot),s1=Math.sin(rot);addOBB(WASH.x+x*c,WASH.z-x*s1,rot,.3,3.5,tri(WASH.x,WASH.z)-3,tri(WASH.x,WASH.z)+5)}addOBB(WASH.x-3.5*Math.sin(rot),WASH.z-3.5*Math.cos(rot),rot,11,.3,tri(WASH.x,WASH.z)-3,tri(WASH.x,WASH.z)+5)}
 world.add(q.mesh(mat))}
function stock(i,k,price,col){const[x,z]=i==6?LP(9,-6.5):i==7?LP(21,-6.5):LP(-18.75+i*7.5,6.5),hd=Math.atan2(-LOT.dz,LOT.dx)+(i==6?.75:i==7?-.75:0),o=addCar(k,col,x,z,hd,0);o.forSale=1;o.price=price;o.slot=i;
  const tag=sign(world,['$'+price.toLocaleString(),KINDS[k].n.toUpperCase()],0,0,0,0,1.6,.8,{bg:'#fff',fg:'#14201a',em:.4});o.tag=tag;tag.position.set(x,o.y+2.6,z);tag.rotation.y=Math.atan2(-LOT.dz,LOT.dx);o.tagBack=sign(world,['$'+price.toLocaleString(),KINDS[k].n.toUpperCase()],0,0,0,0,1.6,.8,{bg:'#fff',fg:'#14201a',em:.4});o.tagBack.position.set(x,o.y+2.6,z);o.tagBack.rotation.y=o.tag.rotation.y+PI;return o}
// ---- Competitor GRT Hellbird: an original wide-body muscle coupe with a hellish bird painted on both doors. Sold at Yes Automotive of Ironton on South 3rd Street.
KINDS.hellbird={w:1.98,l:4.95,v:63.2,n:'Competitor GRT Hellbird',acc:1.3};
// the door art: a snarling, flame-crested bird head in black paint with a glowing red eye. Drawn facing left (toward the nose on the car's right side); the left side uses a mirrored copy.
function hbDecalTex(flip){const cv=document.createElement('canvas');cv.width=512;cv.height=320;const g=cv.getContext('2d');if(flip){g.translate(512,0);g.scale(-1,1)}
 const P=[[38,150],[70,128],[110,110],[160,98],[205,92],[232,66],[256,92],[288,28],[312,84],[360,14],[378,82],[448,36],[432,108],[494,100],[446,150],[478,186],[424,194],[452,238],[392,228],[404,290],[342,252],[300,272],[252,242],[206,232],[168,226],[122,218],[92,208],[66,200],[104,190],[148,184],[178,170],[142,166],[100,166],[60,180],[46,166]];
 const path=()=>{g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
 // outline-only art in black paint: the inside stays clear so the car's own color fills it, like a factory decal
 const K='#0b0b0c';g.lineJoin='miter';g.miterLimit=3;g.strokeStyle=K;g.fillStyle=K;
 path();g.lineWidth=16;g.stroke();
 // the open mouth is a black cavity, the fangs stay body color with black edges
 g.beginPath();[[64,180],[104,168],[146,168],[176,172],[148,184],[104,190],[70,198]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
 for(const[x,y,d]of[[96,168,1],[120,168,1],[144,170,1],[112,188,-1],[136,184,-1]]){g.beginPath();g.moveTo(x-8,y);g.lineTo(x+8,y);g.lineTo(x,y+15*d);g.closePath();g.fillStyle='#000';g.globalCompositeOperation='destination-out';g.fill();g.globalCompositeOperation='source-over';g.lineWidth=3;g.strokeStyle=K;g.stroke()}
 // a black mask sweeping back from the eye, and feather cuts
 g.fillStyle=K;g.beginPath();[[176,140],[222,116],[292,100],[360,104],[300,128],[262,150],[214,156]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
 g.lineWidth=9;for(const[a,b,c,d]of[[284,152,372,128],[300,184,404,172],[316,216,392,216],[238,196,302,218],[250,70,280,112],[316,56,330,100],[384,52,390,98]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
 // the eye: an angry red slit (it also glows on its own at night)
 g.shadowColor='#ff2020';g.shadowBlur=16;g.fillStyle='#ff1c1c';g.beginPath();g.moveTo(200,138);g.lineTo(254,120);g.lineTo(240,146);g.closePath();g.fill();g.shadowBlur=0;
 const t=new T.CanvasTexture(cv);t.anisotropy=4;return t}
let HB_TEX=null;const HB_SIDE=1; // 1 = the passenger side as seen in the game
function hellbirdMesh(c){const q=new G(),W=new G(),Hl=new G(),f=tf(0,0,0,0),o=new T.Group(),{w,l}=KINDS.hellbird,hw=w/2,dark='#141517',trim='#26282c',chrome='#c9ced4',glass='#1c262e';
 const nz=l/2,tz=-l/2;
 // lower body: long, slab-sided, with flared arches
 q.box(f,0,.2,0,w*.95,.14,l*.98,trim);q.box(f,0,.3,0,w,.52,l*.97,c);
 for(const s of[-1,1])for(const z of[l*.31,-l*.3]){q.box(f,s*(hw-.01),.62,z,.08,.14,1.04,c);q.box(f,s*(hw+.01),.4,z,.04,.3,.98,c)}
 // shoulder line, belt and the long hood with a raised power bulge and a black scoop
 for(const s of[-1,1])q.box(f,s*(hw+.003),.76,0,.02,.02,l*.9,trim);
 q.box(f,0,.82,1.5,w*.94,.04,1.85,c);q.box(f,0,.86,1.45,.74,.06,1.45,c);q.box(f,0,.9,1.85,.46,.07,.42,dark);q.box(f,0,.92,1.62,.5,.02,.02,trim);
 // trunk deck with a ducktail spoiler
 q.box(f,0,.82,-1.95,w*.94,.04,.98,c);q.box(f,0,.86,-2.38,w*.9,.07,.14,c);q.box(f,0,.93,-2.42,w*.86,.02,.1,dark);
 // greenhouse: rounded roof, raked windshield, short fastback rear glass
 const Z=[[-1.48,.84,.84],[-1.1,1.12,.78],[-.6,1.3,.72],[0,1.33,.72],[.42,1.28,.74],[.98,.88,.84]];
 for(let i=0;i<Z.length-1;i++){const[a,ya,wa]=Z[i],[b,yb,wb]=Z[i+1],rear=i==0,front=i==Z.length-2,top=!rear&&!front;
  const LA=[-wa,.84,a],LB=[-wb,.84,b],RA=[wa,.84,a],RB=[wb,.84,b],TA=[-wa*.86,ya,a],TB=[-wb*.86,yb,b],UA=[wa*.86,ya,a],UB=[wb*.86,yb,b];
  top?q.quad(TA,UA,UB,TB,c):W.quad(TA,TB,UB,UA,glass);
  for(const[P1,P2,P3,P4]of[[LA,LB,TB,TA],[RB,RA,UA,UB]])(i==2||i==3||i==1?W:q).quad(P1,P2,P3,P4,i==2||i==3||i==1?glass:c)}
 for(const s of[-1,1])q.box(f,s*.73,.86,-.32,.05,.42,.06,dark);
 // nose: wide black grille with ringed headlights, splitter
 q.box(f,0,.5,nz-.03,w*.9,.3,.08,dark);q.box(f,0,.18,nz-.08,w*.94,.06,.3,dark);q.box(f,0,.3,nz-.02,w*.7,.14,.06,dark);
 for(const s of[-1,1])for(const x of[.68,.44]){Hl.box(f,s*x,.58,nz+.02,.15,.13,.03,'#eaf6ff');q.box(f,s*x,.555,nz+.01,.21,.18,.03,'#3a3f46')}
 Hl.box(f,0,.8,nz-.01,w*.82,.02,.03,'#cfe9ff');
 // tail: full-width red light bar, diffuser, twin big exhausts
 Hl.box(f,0,.68,tz-.005,w*.86,.1,.04,'#ff1e1e');Hl.box(f,0,.7,tz-.02,w*.3,.06,.03,'#c01010');
 q.box(f,0,.22,tz+.08,w*.8,.12,.2,dark);for(const x of[-.58,.58]){q.box(f,x,.27,tz-.02,.2,.14,.12,chrome);q.box(f,x,.27,tz-.08,.14,.09,.02,'#0c0c0c')}
 // mirrors, door seams, side scoop ahead of the rear wheel
 for(const s of[-1,1]){q.box(f,s*(hw+.06),.92,.72,.16,.1,.2,c);q.box(f,s*(hw+.004),.36,.62,.02,.42,.02,trim);q.box(f,s*(hw+.004),.36,-.2,.02,.42,.02,trim)}
 // wheels: fat tyres, black 5-spoke rims, red calipers
 for(const x of[-1,1])for(const z of[l*.31,-l*.3]){const cx=x*(hw-.12),r=.37;q.box(f,cx,.02,z,.34,.72,.62,'#121212');q.box(f,cx,.09,z,.34,.58,.72,'#121212');
  const rx=cx+x*.18;q.box(f,rx,.2,z,.02,.34,.34,'#34373c');for(let k=0;k<5;k++){const a=k/5*Math.PI*2;q.box(tf(rx,.37,z,0),0,Math.cos(a)*.12-.03,Math.sin(a)*.12,.025,.08,.07,'#5a5e65')}q.box(f,rx+x*.005,.34,z,.03,.08,.08,'#8a8f96');
  q.box(f,cx+x*.13,.42,z+.14,.04,.14,.14,'#c81e1e')}
 o.add(q.mesh(mat),W.mesh(mat,0),Hl.mesh(new T.MeshBasicMaterial({vertexColors:true}),0));
 // the bird: one decal on the left rear quarter panel, just ahead of the rear wheel, facing the nose
 try{const s=HB_SIDE;if(!HB_TEX)HB_TEX=hbDecalTex(s<0);const tx=HB_TEX;
  const m=new T.Mesh(new T.PlaneGeometry(.6,.375),new T.MeshLambertMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.position.set(s*(hw+.012),.535,-.66);m.rotation.y=s*Math.PI/2;m.renderOrder=2;o.add(m);
  const e=new T.Mesh(new T.PlaneGeometry(.05,.019),new T.MeshBasicMaterial({color:0xff2424,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));e.position.set(s>0?-.048:.048,.044,.003);e.rotation.z=s>0?.3:-.3;e.renderOrder=3;m.add(e)}catch(e){}
 return o}
// ---- Yes Automotive of Ironton, 3215 South 3rd Street: a small used-car lot with the Hellbird on a turntable out front
const YSA={x:-1514.9,z:-765.9,dx:.569,dz:.822,clr:30,price:13000,col:'#b3202a'};
const YP=(a,b)=>[YSA.x+YSA.dx*a-YSA.dz*b,YSA.z+YSA.dz*a+YSA.dx*b]; // a along the road (toward Coal Grove), b toward the road
function ysBuild(){const q=new G(),pv=new G();const rot=Math.atan2(-YSA.dz,YSA.dx);
 const C=[YP(-24,-18),YP(24,-18),YP(24,16),YP(-24,16)];drape(pv,C.flat(),'#5d5d5f',.06);
 for(let i=0;i<=5;i++){const[a,b]=YP(-10+i*5,4),[c,d]=YP(-10+i*5,-2);strip(pv,[[a,b],[c,d]],.07,'#e8e6e0',.1)}
 // the showroom turntable for the Hellbird
 {const[px,pz]=YP(14,5),py=tri(px,pz);const d1=new T.Mesh(new T.CylinderGeometry(4.4,4.5,.12,40),new T.MeshLambertMaterial({color:0xd9d6cc}));d1.position.set(px,py+.02,pz);world.add(d1);const d2=new T.Mesh(new T.CylinderGeometry(4.1,4.1,.14,40),new T.MeshLambertMaterial({color:0x1a1a1c}));d2.position.set(px,py+.03,pz);world.add(d2)}
 world.add(pv.mesh(areaMat,0));
 // office with a glass front
 const[ox,oz]=YP(-12,-10),oy=tri(ox,oz)-.3,F2=tf(ox,oy,oz,rot);
 q.box(F2,0,0,0,14,3.8,8,'#e6e3dc','#55575a');q.box(F2,0,3.8,0,14.4,.45,8.4,'#14325c');q.box(F2,0,0,4.03,1.4,2.4,.1,'#2c3a44');for(const x of[-4.4,4.4])q.box(F2,x,.6,4.03,4.4,2.2,.1,'#3c4e5a');
 sign(world,['YES AUTOMOTIVE','OF IRONTON'],...(()=>{const[sx,sz]=YP(-12,-10+4.7);return[sx,tri(ox,oz)+4.9,sz]})(),rot,7.2,1.6,{bg:'#14325c',fg:'#ffffff',em:.35});
 addOBB(ox,oz,rot,7,4,oy-3,oy+6);
 // roadside pole sign
 {const[sx,sz]=YP(-20,14),sy=tri(sx,sz);for(const x of[-1.8,1.8])q.box(tf(sx,sy,sz,rot),x,0,0,.18,5.2,.18,'#3a3d42');sign(world,['YES','AUTOMOTIVE'],sx,sy+5.6,sz,rot,4.2,1.8,{bg:'#f2c200',fg:'#14325c',em:.4})}
 world.add(q.mesh(mat));
 hbStock()}
function hbStock(){const[x,z]=YP(14,5),o=addCar('hellbird',YSA.col,x,z,Math.atan2(-YSA.dz,YSA.dx)+.8,0);o.forSale=1;o.price=YSA.price;o.ys=1;
 const L=['$'+YSA.price.toLocaleString(),'GRT HELLBIRD'],rot=Math.atan2(-YSA.dz,YSA.dx);o.tag=sign(world,L,0,0,0,0,1.8,.8,{bg:'#14161a',fg:'#ff3b30',em:.45});o.tag.position.set(x,o.y+2.7,z);o.tag.rotation.y=rot;o.tagBack=sign(world,L,0,0,0,0,1.8,.8,{bg:'#14161a',fg:'#ff3b30',em:.45});o.tagBack.position.set(x,o.y+2.7,z);o.tagBack.rotation.y=rot+PI;YSA.car=o;return o}
// where a bought Hellbird is parked: on the lot, nose to the road
function ysPark(){const[x,z]=YP(-2,1);return[x,z,Math.atan2(-YSA.dz,YSA.dx)]}
//HB_END
// ---- DESCO Federal Credit Union, 2915 South 3rd Street, Ironton: a robbable bank
// Frame: a runs along 3rd Street toward the southeast, b runs away from the road's centre line (east side).
// The building sits just southeast of Ashtabula Street: tan siding, a reddish-brown standing-seam mansard, the drive-through
// canopy with brick islands and the ATM at the northwest end, the glass entrance and the lot at the southeast end.
const DS={o:[-1649.3,-916.6],d:[.581,.814],n:[.814,-.581],ac:-1,bc:16.5,W:26,D:15,hrs:[9,17],cd:15*60e3,n2:'DESCO Federal Credit Union'};DS.r=Math.atan2(-DS.d[1],DS.d[0]);
const DP=(a,b)=>[DS.o[0]+DS.d[0]*a+DS.n[0]*b,DS.o[1]+DS.d[1]*a+DS.n[1]*b];
function dsAB(x,z){const X=x-DS.o[0],Z=z-DS.o[1];return[X*DS.d[0]+Z*DS.d[1],X*DS.n[0]+Z*DS.n[1]]}
function dsClear(x,z,m){const[a,b]=dsAB(x,z);return a>-31-m&&a<33+m&&b>3-m&&b<37+m}
function dsTreeOK(x,z){return!dsClear(x,z,2)}
function dsBuild(){const q=new G(),pv=new G(),gl=new G(),[cx,cz]=DP(DS.ac,DS.bc),r=DS.r,hw=DS.W/2,hd=DS.D/2;
 // ground: highest corner sets the floor, the foundation runs down past the lowest
 let gmax=-1e9,gmin=1e9;for(const[a,b]of[[-24,9],[13,9],[-24,24],[13,24],[-1,16]]){const y=tri(...DP(a,b));gmax=Math.max(gmax,y);gmin=Math.min(gmin,y)}const y0=gmax+.12,F=tf(cx,y0,cz,r),dn=gmin-y0-.4;DS.y0=y0;
 const W=(x,z)=>{const p=F(x,0,z);return[p[0],p[2]]};
 // pavement: asphalt lot all round, concrete sidewalk and apron along the street
 drape(pv,[...DP(-31,7.6),...DP(33,7.6),...DP(33,36),...DP(-31,36)],'#4b4d50',.05);
 drape(pv,[...DP(-31,4.3),...DP(33,4.3),...DP(33,7.6),...DP(-31,7.6)],'#b9b5ac',.07);
 drape(pv,[...DP(-12.6,7.6),...DP(14,7.6),...DP(14,8.6),...DP(-12.6,8.6)],'#c3bfb6',.08);
 for(let i=0;i<7;i++){const a=15.2+i*2.8;strip(pv,[DP(a,10.5),DP(a,16)],.06,'#e8e6e0',.1);strip(pv,[DP(a,27),DP(a,32.5)],.06,'#e8e6e0',.1)}
 // drive-through lane arrows
 for(const a of[-21.3,-15.3]){strip(pv,[DP(a,30),DP(a,26)],.12,'#e8e6e0',.1);strip(pv,[DP(a-.6,27.2),DP(a,26),DP(a+.6,27.2)],.1,'#e8e6e0',.1)}
 world.add(pv.mesh(areaMat,0));
 // the building: tan horizontal siding, a brown mulch bed along the front
 const SID='#d6c7a6';q.box(F,0,dn,0,DS.W,3.4-dn,DS.D,SID);for(let y=.32;y<3.3;y+=.27)q.box(F,0,y,0,DS.W+.02,.022,DS.D+.02,'#c4b393');
 for(const[x0,x1]of[[-12.8,4.6],[9.1,12.8]])q.box(F,(x0+x1)/2,dn+.4,hd+.35,x1-x0,-dn-.32,.7,'#7a4a30');
 // reddish-brown standing-seam mansard over the building and the drive-through canopy, flat roof above
 {const X0=-23.2,X1=hw,Z0=-hd,Z1=hd,e=.6,i=.55,yb=3.35,yt=4.55,MS='#7e4a3d',RB='#653a2f';const O=[[X0-e,Z1+e],[X1+e,Z1+e],[X1+e,Z0-e],[X0-e,Z0-e]],I=[[X0+i,Z1-i],[X1-i,Z1-i],[X1-i,Z0+i],[X0+i,Z0+i]];
  for(let k=0;k<4;k++){const a=O[k],b=O[(k+1)%4],c=I[(k+1)%4],d=I[k];q.quad(F(a[0],yb,a[1]),F(b[0],yb,b[1]),F(c[0],yt,c[1]),F(d[0],yt,d[1]),MS);
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(L/.55);for(let j=1;j<n;j++){const t=j/n,t2=t+.012,p=(P,Q,u)=>[P[0]+(Q[0]-P[0])*u,P[1]+(Q[1]-P[1])*u],A1=p(a,b,t),A2=p(a,b,t2),B1=p(d,c,t),B2=p(d,c,t2),nx=(b[1]-a[1])/L*.012,nz=-(b[0]-a[0])/L*.012;q.quad(F(A1[0]+nx,yb,A1[1]+nz),F(A2[0]+nx,yb,A2[1]+nz),F(B2[0]+nx*.5,yt,B2[1]+nz*.5),F(B1[0]+nx*.5,yt,B1[1]+nz*.5),RB)}
   q.quad(F(a[0],yb-.02,a[1]),F(b[0],yb-.02,b[1]),F(b[0],yb-.16,b[1]),F(a[0],yb-.16,a[1]),'#5d3027')}
  q.quad(F(I[0][0],yt,I[0][1]),F(I[1][0],yt,I[1][1]),F(I[2][0],yt,I[2][1]),F(I[3][0],yt,I[3][1]),'#45474a');
  // soffits: under the overhang and the whole canopy
  q.quad(F(X0-e,yb-.17,Z1+e),F(X1+e,yb-.17,Z1+e),F(X1+e,yb-.17,Z0-e),F(X0-e,yb-.17,Z0-e),'#e9e2d0');
  for(const[x,z]of[[3,-2],[-6,3],[8,2.5]]){q.box(F,x,yt,z,1.6,.9,1.2,'#9a9fa4');q.box(F,x,yt+.9,z,1.2,.05,.8,'#6a6f74')}}
 // front: glass doors and sidelights at the southeast end, one window, the sign panel
 {const z=hd+.02;q.box(F,6.85,0,z,3.6,2.75,.12,'#2a2a2c');for(const[x,w]of[[5.55,.9],[6.4,.75],[7.3,.75],[8.15,.9]])gl.box(F,x,.08,z+.05,w-.08,2.55,.04,'#3b4a55');q.box(F,6.85,2.5,z+.08,3.5,.06,.06,'#2a2a2c');for(const x of[6.75,6.95])q.box(F,x,.9,z+.12,.04,.5,.06,'#c9ced4');
  q.box(F,6.85,0,z+.9,2.4,.02,1.2,'#2b2b2b');q.box(F,9.4,0,z+.5,.5,.95,.5,'#8a8577');q.box(F,4.3,0,z+.5,.42,.9,.42,'#6b6f72');
  q.box(F,.5,.85,z,1.35,1.65,.1,'#f0ece2');gl.box(F,.5,.93,z+.04,1.15,1.49,.04,'#3b4a55');
  sign(world,['DESCO','Federal Credit Union'],...F(-4.2,1.95,z+.07),r,2.7,1,{bg:'#efe7d2',fg:'#4a3524',bd:'#2a2a2a',em:.2});
  sign(world,'ATM',...F(-11.6,2.15,z+.07),r,.9,.42,{bg:'#14325c',fg:'#f2c200',em:.4});
  for(const x of[-8,2.5,10.5])q.box(F,x,2.85,z+.08,.3,.18,.16,'#2a2a2c')}
 // drive-through window on the northwest wall
 q.box(F,-hw-.02,.95,-1.5,.1,1.3,2,'#2a2a2c');gl.box(F,-hw-.06,1.02,-1.5,.04,1.16,1.8,'#3b4a55');q.box(F,-hw-.25,.9,-1.5,.5,.08,2,'#9a9fa4');
 // canopy: brick islands with brick columns up to the soffit, the ATM facing the street, a tube station
 const BR='#7a3f2e',MO='#9a6a58';for(const x of[-16.2,-20.8]){q.box(F,x,0,-.5,1.1,.9,7,BR);q.box(F,x,.9,-.5,1.2,.06,7.1,'#b8b2a6');for(const z of[-3.6,2.6]){q.box(F,x,0,z,.8,3.2,.8,BR);for(let y=.2;y<3.2;y+=.3)q.box(F,x,y,z,.82,.02,.82,MO)}
  for(const z of[4.1,-5.1])q.box(F,x,0,z,.22,1.1,.22,'#f2c200');addOBB(...W(x,-.5),r,.6,3.6,y0-1,y0+3.4)}
 {const x=-16.2,z=3.05;q.box(F,x,0,z,.7,1.65,.42,'#3a3d42');q.box(F,x,1.65,z-.05,.74,.2,.5,'#14325c');gl.box(F,x,1.05,z+.22,.42,.32,.02,'#7fb4d6');q.box(F,x,.8,z+.24,.36,.12,.06,'#1c1c1e');q.box(F,x+.18,.62,z+.24,.16,.05,.04,'#c9ced4')}
 {const x=-20.8,z=1;q.box(F,x,.9,z,.35,1.2,.35,'#c9ced4');q.box(F,x,1.6,z+.2,.3,.4,.12,'#2a2a2c')}
 q.box(F,-hw-.02,0,hd-.6,.3,3.35,.3,BR);
 // pole sign by the street and the flagpole
 {const[sx,sz]=DP(25,5.8),sy=tri(sx,sz),SF=tf(sx,sy,sz,r);q.box(SF,0,0,0,.3,4.4,.3,'#3a3d42');q.box(SF,0,3.2,0,2.7,1.5,.45,'#efe7d2');q.box(SF,0,3.15,0,2.8,.08,.5,'#6f3a2e');q.box(SF,0,4.7,0,2.8,.08,.5,'#6f3a2e');
  for(const s of[1,-1])sign(world,['DESCO','Federal Credit Union'],...SF(0,3.95,s*.24),r+(s<0?PI:0),2.5,1.3,{bg:'#efe7d2',fg:'#4a3524',em:.25});addOBB(sx,sz,r,.3,.3,sy-1,sy+5)}
 {const[fx,fz]=DP(17.5,6.2),fy=tri(fx,fz);q.box(tf(fx,fy,fz,r),0,0,0,.12,8,.12,'#e9e9e6');q.box(tf(fx,fy,fz,r),0,8,0,.2,.15,.2,'#c9a227');addOBB(fx,fz,r,.15,.15,fy-1,fy+8);
  const c=document.createElement('canvas');c.width=190;c.height=100;const x2=c.getContext('2d');for(let i=0;i<13;i++){x2.fillStyle=i%2?'#ffffff':'#b22234';x2.fillRect(0,i*100/13,190,100/13+.5)}x2.fillStyle='#3c3b6e';x2.fillRect(0,0,76,54);x2.fillStyle='#fff';for(let j=0;j<5;j++)for(let i=0;i<6;i++){x2.beginPath();x2.arc(7+i*12.5,6+j*10.5,1.6,0,7);x2.fill()}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const fl=new T.Mesh(new T.PlaneGeometry(1.9,1),new T.MeshLambertMaterial({map:tx,side:T.DoubleSide}));fl.position.set(fx+DS.d[0]*.98,fy+7.45,fz+DS.d[1]*.98);fl.rotation.y=r;world.add(fl);DS.flag=fl}
 // casing targets: the camera over the doors, the drive-through camera, the steel back door with its alarm box
 {const cam=(x,y,z,dz)=>{q.box(F,x,y,z,.3,.22,.34,'#2a2a2a');q.box(F,x,y-.13,z+dz*.17,.16,.14,.24,'#1a1a1a')};cam(9.2,2.9,hd+.15,1);cam(-16.2,3.02,2.95,1);
  q.box(F,-3,0,-hd-.03,1,2.2,.08,'#5a5e63');q.box(F,-2.65,1,-hd-.08,.06,.2,.06,'#c9ced4');q.box(F,-1.6,2.05,-hd-.06,.45,.55,.12,'#b5201c');q.box(F,-1.6,2.25,-hd-.13,.25,.08,.02,'#f2c400');
  DS.ph=[F(9.2,2.85,hd+.2),F(-16.2,2.95,3.1),F(-2.2,1.6,-hd-.1)]}
 DS.stash=DP(-3,31.5);DS.car=DP(-240,10.5);DS.cem=[-433.5,-618.8,Math.atan2(-16,5)];
 world.add(q.mesh(mat),gl.mesh(L({emissive:0x101820}),0));
 addOBB(cx,cz,r,hw,hd,y0-3,y0+5);
 // entrance
 const dp=F(6.85,0,hd+.45),op=F(6.85,0,hd+2.8),nx=op[0]-dp[0],nz=op[2]-dp[2],l=Math.hypot(nx,nz)||1;DS.op=[op[0],op[2]];
 ents.push({id:'desco',n:DS.n2,x:dp[0],z:dp[2],ox:op[0],oz:op[2],nx:nx/l,nz:nz/l,tx:dp[0],tz:dp[2]});P.desco={n:DS.n2,k:'bank',hi:''}}
// ---- inside: lobby, three teller windows, the office and the vault
// The robbery's shared state (who started it, the timer, the drawers, the carts, the vault, the bag) belongs to the crew leader.
// The guards and the deputies who come in are run by one game: the crew member in the bank with the lowest id (the "host").
const BK={rob:0,loot:0,out:0,end:0,dr:[0,0,0],cart:[0,0,0,0],open:0,dial:0,code:null,cur:null,cam:0,cc:0,gl:[],paid:0,stud:null,sus:0};
const BK_T=[-5.4,-2.4,.6],BK_C=[[1.7,-5.3],[3.3,-6.6],[4.9,-5.3],[6.5,-6.6]];
// the four guards: two with pistols hold the door and the back of the counter, two with batons rush you [x,z,facing,gun]
const BK_G=[[-6.4,6.4,PI*.8,1],[6.6,-.6,PI*.75,1],[-3.5,4.6,PI,0],[5.6,3.6,PI,0]];
// three cameras sweep the lobby and the counter [x,y,z,centre yaw]; inside casing studies them and the vault door
const BK_CAM=[[-7.6,2.7,7.1,2.07],[7.6,2.7,7.1,-2.07],[-7.6,2.7,-3.25,1.17]];
const BK_ST=[BK_CAM[0].slice(0,3),BK_CAM[1].slice(0,3),BK_CAM[2].slice(0,3),[3,1.3,-3.4]],BK_STN=['the camera by the front door','the camera over the waiting area','the camera behind the counter','the vault door'];
function dsOpen(){return true}// DESCO never closes
function dsCool(){let t=0;try{t=+(localStorage.gtaBank||0)}catch(e){}return Math.max(0,t+DS.cd-Date.now())}
function dsMasked(){try{return!!(FIT.wear&&FIT.wear.face&&ITEMS[FIT.wear.face]&&ITEMS[FIT.wear.face].mask)}catch(e){return false}}
const dsLead=()=>!crewOn()||crewLeader();
function dsBankPeers(){try{return crewOn()?crewPeers().filter(p=>{const g=p.presence.g;return g&&g.m=='i'&&g.pl=='desco'&&typeof g.ix=='number'}):[]}catch(e){return[]}}
function dsHostSid(){const s=dsBankPeers().map(p=>p.presence.sid);if(S.place=='desco')s.push(MP.sid);s.sort();return s[0]||null}
const dsHost=()=>S.place=='desco'&&(!crewOn()||dsHostSid()===MP.sid);
function dsEnter(){S.place='desco';S.mode='in';room.clear();const w=16,d=15,Hh=3,q=new G(),gq=new G(),f=tf(0,0,0,0),obs=[],ob=(x,z,hw,hd)=>{const o=[x,z,hw,hd];obs.push(o);return o};
 // floors: blue-grey carpet in the lobby, tile behind the counter, steel in the vault, carpet in the office
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){const x=-w/2+i,z=-d/2+j,cz=z+.5,cx=x+.5;const c=cz>1.5?((i+j)%2?'#5a6470':'#55606b'):cz>-3.5?((i+j)%2?'#cfc9bb':'#c4beb0'):cx>0?((i+j)%2?'#8a8f94':'#82878c'):((i+j)%2?'#6b5a4a':'#665546');q.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],c);q.quad([x,Hh,z],[x+1,Hh,z],[x+1,Hh,z+1],[x,Hh,z+1],'#ecebe6')}
 for(let x=-w/2;x<=w/2;x+=1.2)q.box(f,x,Hh-.02,0,.03,.02,d,'#c9c8c2');for(let z=-d/2;z<=d/2;z+=.6)q.box(f,0,Hh-.02,z,w,.02,.03,'#c9c8c2');
 for(const[x,z]of[[-4,4.5],[2,4.5],[-4,0],[2,0],[-5,-5.5],[3.5,-5.5]])gq.box(f,x,Hh-.03,z,1.1,.02,.55,'#f6f8ff');
 // walls with a rail and a darker base
 const WL='#ddd5c3';for(const[x,z,ww,dd]of[[0,-d/2-.1,w,.2],[0,d/2+.1,w,.2],[-w/2-.1,0,.2,d],[w/2+.1,0,.2,d]]){q.box(f,x,0,z,ww,Hh,dd,WL);q.box(f,x,0,z,ww+.02,.12,dd+.02,'#4a4038');q.box(f,x,.95,z,ww+.03,.06,dd+.03,'#8a6a48')}
 // front: glass doors and windows
 q.box(f,0,0,d/2-.04,2.2,2.5,.08,'#2a2a2c');gq.box(f,-.52,.05,d/2-.09,.94,2.38,.02,'#9fc0d8');gq.box(f,.52,.05,d/2-.09,.94,2.38,.02,'#9fc0d8');for(const x of[-5,4.6])gq.box(f,x,.9,d/2-.09,2.4,1.5,.02,'#9fc0d8');
 // teller counter: three windows with glass dividers, a gate, a low wall to the right
 const CT='#6b4a33',TP='#e8e2d2';q.box(f,-2.2,0,1.2,11.6,1.05,.8,CT);q.box(f,-2.2,1.05,1.2,11.7,.06,.95,TP);ob(-2.2,1.2,5.8,.4);
 q.box(f,6.5,0,1.2,3,1.05,.8,CT);q.box(f,6.5,1.05,1.2,3.1,.06,.95,TP);ob(6.5,1.2,1.5,.4);
 for(const x of[-6.9,-3.9,-.9,2.1])q.box(f,x,1.11,1.15,.05,.95,.7,'#b8cdd6');
 const gate=new T.Group();{const gg=new G();gg.box(tf(0,0,0,0),.7,0,0,1.4,.95,.08,CT);gg.box(tf(0,0,0,0),.7,.95,0,1.45,.05,.12,TP);gate.add(gg.mesh(mat));gate.position.set(3.6,0,1.2);room.add(gate)}const gob=ob(4.3,1.2,.7,.25);
 for(const[i,x]of BK_T.entries()){q.box(f,x,1.11,1.55,.5,.32,.04,'#1c1c1e');q.box(f,x,1.11,.85,.42,.02,.3,'#2a2a2a');q.box(f,x+.35,1.11,.9,.18,.08,.24,'#3a3d42');sign(room,'Teller '+(i+1),x,2.25,1.62,0,.9,.28,{bg:'#14325c',fg:'#fff',em:.3})}
 // back wall: office door, vault door opening
 for(const[x0,x1]of[[-8,-5.6],[-4.4,1.6],[4.4,8]]){q.box(f,(x0+x1)/2,0,-3.5,x1-x0,Hh,.2,WL);ob((x0+x1)/2,-3.5,(x1-x0)/2,.18)}q.box(f,-5,2.3,-3.5,1.2,Hh-2.3,.2,WL);q.box(f,3,2.75,-3.5,2.8,Hh-2.75,.2,WL);
 q.box(f,0,0,-5.5,.2,Hh,4,WL);ob(0,-5.5,.12,2.05);
 sign(room,['DESCO','Federal Credit Union'],-2.6,2.05,-3.38,0,3.6,1,{bg:'#efe7d2',fg:'#4a3524',bd:'#2a2a2a',em:.25});
 // the vault: a heavy frame, a round door on a hinge with a spoked wheel
 for(const x of[1.45,4.55])q.box(f,x,0,-3.4,.34,2.75,.5,'#6c7075');q.box(f,3,2.55,-3.4,3.44,.2,.5,'#6c7075');q.box(f,3,0,-3.5,2.8,.04,.6,'#55595e');
 const vd=new T.Group(),vq=new G(),vf=tf(0,0,0,0);{const disk=new T.Mesh(new T.CylinderGeometry(1.22,1.22,.36,36),new T.MeshLambertMaterial({color:0xa3a8ad}));disk.rotation.x=PI/2;disk.position.set(1.25,1.3,0);vd.add(disk);
  const rim=new T.Mesh(new T.TorusGeometry(1.15,.05,8,36),new T.MeshLambertMaterial({color:0x7d8287}));rim.position.set(1.25,1.3,.19);vd.add(rim);
  for(let k=0;k<4;k++){const sp=new T.Mesh(new T.BoxGeometry(.06,.9,.06),new T.MeshLambertMaterial({color:0xc9ced4}));sp.position.set(1.25,1.3,.3);sp.rotation.z=k*PI/4;vd.add(sp)}
  const hub=new T.Mesh(new T.CylinderGeometry(.12,.12,.16,16),new T.MeshLambertMaterial({color:0xc9a227}));hub.rotation.x=PI/2;hub.position.set(1.25,1.3,.3);vd.add(hub);
  const dial=new T.Mesh(new T.CylinderGeometry(.16,.16,.08,20),new T.MeshLambertMaterial({color:0x2a2a2c}));dial.rotation.x=PI/2;dial.position.set(1.95,1.65,.22);vd.add(dial);
  for(let k=0;k<6;k++){const b=new T.Mesh(new T.BoxGeometry(.14,.14,.12),new T.MeshLambertMaterial({color:0x8a8f94}));b.position.set(1.25+Math.cos(k*PI/3)*1.02,1.3+Math.sin(k*PI/3)*1.02,.18);vd.add(b)}
  vd.position.set(1.75,0,-3.45);room.add(vd)}const vob=ob(3,-3.5,1.4,.3);
 // inside the vault: safe-deposit boxes on the walls and four cash carts
 for(let i=0;i<14;i++)for(let j=0;j<6;j++){q.box(f,.55+i*.52,.35+j*.42,-7.38,.48,.38,.06,'#b8a46a');q.box(f,.55+i*.52,.52+j*.42,-7.34,.06,.06,.02,'#3a2a14')}
 for(let i=0;i<7;i++)for(let j=0;j<6;j++){q.box(f,7.88,.35+j*.42,-6.9+i*.48,.06,.38,.44,'#b8a46a');q.box(f,7.84,.52+j*.42,-6.9+i*.48,.02,.06,.06,'#3a2a14')}
 const carts=[];for(const[x,z]of BK_C){q.box(f,x,.12,z,.95,.06,.6,'#9aa0a6');for(const s of[-1,1])for(const t of[-1,1])q.box(f,x+s*.44,0,z+t*.26,.05,.9,.05,'#9aa0a6');q.box(f,x,.86,z,.95,.04,.6,'#9aa0a6');
  const c=new G();for(let l=0;l<3;l++)for(let m=0;m<4;m++){c.box(f,x-.33+m*.22,.18+l*.12,z-.12,.19,.1,.13,l%2?'#5f9a55':'#4f8a4a');c.box(f,x-.33+m*.22,.18+l*.12,z+.12,.19,.1,.13,l%2?'#4f8a4a':'#5f9a55');c.box(f,x-.33+m*.22,.23+l*.12,z-.12,.2,.015,.135,'#e9e4d0')}
  const cm=c.mesh(mat,0,0);room.add(cm);carts.push(cm);ob(x,z,.5,.32)}
 // office: desk, chair, computer, cabinet, plant
 q.box(f,-4,0,-6.2,2,.76,.9,'#5a3e2a');q.box(f,-4,.76,-6.2,2.1,.05,1,'#4a3224');q.box(f,-4.3,.81,-6.4,.55,.38,.05,'#1c1c1e');gq.box(f,-4.3,.84,-6.37,.5,.3,.02,'#3a6a9a');ob(-4,-6.2,1.05,.5);
 q.box(f,-4,0,-5.2,.55,.48,.55,'#2a2a2c');q.box(f,-4,.48,-4.95,.55,.6,.08,'#2a2a2c');q.box(f,-7.4,0,-6.8,.6,1.4,.7,'#7d8288');ob(-7.4,-6.8,.35,.38);
 // lobby: chairs along the west wall, a check-writing island, plants, brochure rack, a camera in each corner
 for(let i=0;i<4;i++){const z=3.1+i*.8;q.box(f,-7.4,0,z,.6,.45,.6,'#3a4a5e');q.box(f,-7.68,.45,z,.08,.55,.6,'#3a4a5e')}ob(-7.4,4.3,.4,1.7);
 q.box(f,3.5,0,4.4,1.6,1.05,.7,CT);q.box(f,3.5,1.05,4.4,1.7,.05,.8,TP);ob(3.5,4.4,.85,.4);for(const x of[3.1,3.9])q.box(f,x,1.1,4.4,.25,.01,.32,'#f4f2ec');
 const pot=(x,z)=>{q.box(f,x,0,z,.5,.5,.5,'#a0603a');for(let k=0;k<7;k++)q.box(f,x+Math.sin(k*2.4)*.15,.5+k*.12,z+Math.cos(k*2.4)*.15,.42-k*.03,.16,.42-k*.03,k%2?'#3f7a35':'#4c8a3c');ob(x,z,.3,.3)};pot(-7.3,6.8);pot(7.3,6.8);pot(7.3,2.2);
 q.box(f,7.75,0,4.6,.4,1.6,1.1,'#5a3e2a');for(let k=0;k<6;k++)q.box(f,7.55,.5+(k%3)*.4,4.25+Math.floor(k/3)*.6,.04,.3,.22,['#14325c','#efe7d2','#8b4a3b'][k%3]);ob(7.75,4.6,.25,.6);
 room.add(q.mesh(mat,0,0),gq.mesh(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,0));room.add(new T.HemisphereLight(0xf4f6ff,0x5a5a60,1.15));for(const[x,z]of[[-3,4.5],[3,4.5],[-3,-.5],[3,-1],[3.5,-5.5],[-4,-5.5]]){const p=new T.PointLight(0xf4f8ff,5,9,1.6);p.position.set(x,Hh-.3,z);room.add(p)}
 // the three lobby cameras with their sweep cones
 const cams=BK_CAM.map(([x,y,z,a])=>{const g=new T.Group(),cq=new G(),cf=tf(0,0,0,0);cq.box(cf,0,-.11,0,.3,.22,.3,'#2a2a2a');cq.box(cf,0,-.16,.2,.18,.16,.28,'#1a1a1a');g.add(cq.mesh(mat,0,0));
  const cone=new T.Mesh(new T.ConeGeometry(2.2,8,18,1,true),new T.MeshBasicMaterial({color:0xff3030,transparent:true,opacity:.1,depthWrite:false,side:T.DoubleSide}));cone.geometry.translate(0,-4,0);cone.geometry.rotateX(-PI/2-.32);g.add(cone);g.position.set(x,y,z);g.rotation.y=a;room.add(g);return g});
 // tellers behind the windows
 const shirts=['#2a3a5a','#7a2a30','#2a6a6a'],tellers=BK_T.map((x,i)=>{const p=person(shirts[i],['#3a2a1a','#c9a26a','#1a1a1a'][i]);p.position.set(x,0,.35);room.add(p);return p});
 RM={w,d,obs,seats:[],clerk:new T.Object3D(),cx:99,cz:99};
 Object.assign(BK,{g:1,tellers,carts,gate,gob,vd,vob,cams,cur:null,stud:null,sus:0,robLocal:0,wt:0,depOn:0,toldT:0});BK.gl=[];
 BK_G.forEach(([x,z,h,gun],i)=>dsGuard(x,z,h,gun?1:0,i));
 world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=d/2-1.1;S.yaw=0;S.pitch=0;
 if(BK.rob)dsRobLocal(true);else toast(dsCool()>0?'The lobby is quiet. The guards watch you a little too closely since the last robbery.':'Welcome to DESCO. Three tellers, four guards, cameras in the corners. The vault is in the back.',4200);
 if(!BK.rob&&!(dsCool()>0))dsVaultReset();try{if(BK.rob||djReady(djS()))dsAutoMask()}catch(e){}for(let i=0;i<4;i++)if(BK.cart[i]&&carts[i])carts[i].visible=false;if(BK.open)dsVaultOpen(true);dsBar()}
// a guard: kind 0 baton, 1 pistol, 2 deputy (baton)
function dsGuard(x,z,h,kind,i){const dep=kind==2,g=addFoe(x,z,{x,z},{gang:{n:dep?'Deputy':'Security'},yelled:1},true,true,dep?{shirt:'#3b4a35',hat:'#2a2a2a'}:null);
 g.st='patrol';g.bki=i;g.bkk=kind;g.h=h;g.h0=h;g.hp=g.max=kind==1?110:kind==2?100:130;g.strike=0;g.shot=0;g.stunT=0;g.pw=0;g.aim=0;
 if(kind==1||kind==2){const q=new G(),ff=tf(0,0,0,0);q.box(ff,0,-.72,.18,.06,.12,.24,'#1a1a1a');q.box(ff,0,-.8,.12,.05,.12,.06,'#2a2a2a');g.m.arm.add(q.mesh(mat,0));g.gun=1}else giveBaton(g);
 BK.gl[i]=g;foeBar(g);return g}
// ---- talking to a teller, and holding the place up
function dsTellerUI(){const cd=dsCool(),s=djS(),ready=djReady(s),m=dsMasked();
 $('menub').innerHTML=`<h2>DESCO Federal Credit Union</h2><p>“Hi there! What can I do for you today?”</p>${ready?(cd>0?`<p style="font-size:14px;opacity:.8">The vault is still being restocked after the last robbery. Come back in ${Math.floor(cd/60000)}:${String(Math.floor(cd/1000)%60).padStart(2,'0')}.</p>`:`<p style="font-size:14px;opacity:.8">Jeremy’s setups are done. Holding up the bank trips the silent alarm: the sheriff gets here in <b>${BK.hack?60:15} seconds</b>${BK.hack?' (your crew spoofed the alarm line)':'. Hack the alarm box on the back wall first and you get a full minute'}. Four guards, two of them armed.</p>`):(s&&s.job?'<p style="font-size:14px;opacity:.8">(Jeremy’s DESCO job isn’t ready yet: finish the setups on your planning board.)</p>':'')}<div class="act">${ready&&cd<=0?'<button id="dsrob" class="p">Hold up the bank</button>':''}<button id="dsno">Just looking</button></div>`;
 if($('dsrob'))$('dsrob').onclick=()=>{dlg('menu',false);dsAutoMask();dsEvSend('bkr',BK.hack?1:0)};$('dsno').onclick=()=>{dlg('menu',false);toast('“Have a great day!”',1800)};dlg('menu',true)}
// events go to the crew leader (or straight in when you're solo or the leader)
function dsEvSend(k,a){if(dsLead())dsEvApply(k,a==null?'':String(a),MP.sid);else{crewEv(k,a==null?'':String(a));dsEvLocal(k,a==null?'':String(a))}}
// what a crew member does right away, before the leader confirms it
function dsEvLocal(k,a){const[i,c]=a.split('|').map(Number);if(k=='bkd'&&!BK.dr[i]){BK.dr[i]=1;BK.loot+=c||0}else if(k=='bkc'&&!BK.cart[i]){BK.cart[i]=1;BK.loot+=c||0;if(BK.carts&&BK.carts[i])BK.carts[i].visible=false}else if(k=='bkv')dsVaultOpen();else if(k=='bkm'&&!BK.cam){BK.cam=1;BK.end-=30000}if((k=='bkd'||k=='bkc')&&!(dsCool()>0))dsCoolStart()}
function dsCoolStart(){try{localStorage.gtaBank=String(Date.now())}catch(e){}}
function dsEvApply(k,a,sid,nm){const[i,c]=a.split('|').map(Number);
 if(k=='bkr'){if(BK.rob)return;BK.rob=1;BK.st=Date.now();BK.end=BK.st+(BK.hack?60:15)*1000;BK.spk=0;BK.code=[];while(BK.code.length<3){const n=5+(Math.random()*90|0);if(BK.code.every(q=>Math.abs(q-n)>8))BK.code.push(n)}dsVaultReset();BK.loot=0;BK.cam=0;BK.cc=0;BK.mk=0;BK.out=0;BK.paid=0;BK.first=0;BK.split=0;BK.lost=0;BK.slv=0;BK.dial=0;BK.drop=0;BK.pmiss=0;BK.dropTold=0;BK.won=0;BKP.wreckTold=0;if(S.place=='desco')dsRobLocal();if(nm&&S.place!='desco')toast(`${nm} is holding up DESCO! Get there and cover the crew.`,4000);return}
 if(!BK.rob&&k!='bkx'&&k!='bkg'&&k!='bkq')return;
 const first=!BK.first&&(k=='bkd'||k=='bkc');
 if(k=='bkd'&&!BK.dr[i]){BK.dr[i]=1;BK.loot+=c||0}
 else if(k=='bkc'&&!BK.cart[i]){BK.cart[i]=1;BK.loot+=c||0;if(BK.carts&&BK.carts[i]&&S.place=='desco')BK.carts[i].visible=false}
 else if(k=='bkv'&&!BK.open){if(S.place=='desco')dsVaultOpen();else BK.open=1}
 else if(k=='bkm'&&!BK.cam){BK.cam=1;BK.end-=30000}
 else if(k=='bkg'){BK.drop=1;try{dsBar()}catch(e){}}else if(k=='bkq'){BK.pmiss=1;try{dsBar()}catch(e){}}
 else if(k=='bkx'){BK.gr=Date.now()+10000;BK.cc=crewOn()?1:0;if(!BK.out){BK.out=1;if(S.place!='desco'){S.hw=1;S.hwMark=1;setWanted(4,nm?`${nm} is out of DESCO with the bag.`:'')}}}
 if(first){BK.first=1;dsCoolStart()}}
// a member's game mirrors the leader's robbery
function dsRecv(){if(!crewMember())return;const L=leadPeer(),b=L&&L.presence&&L.presence.bks;if(!b)return;
 if(b.r&&!BK.rob){BK.mk=0;BK.spk=0;BK.st=Date.now();BK.rob=1;BK.paid=0;BK.out=0;BK.split=0;BK.lost=0;BK.slv=0;BK.dial=0;BK.drop=0;BK.pmiss=0;BK.dropTold=0;BK.won=0;BKP.wreckTold=0;BK.loot=0;BK.cam=0;BK.cc=0;dsVaultReset();if(S.place=='desco')dsRobLocal()}
 if(!b.r&&BK.rob&&S.place!='desco')BK.rob=0;
 BK.end=+b.e||BK.end;const d=String(b.d||''),c=String(b.c||'');for(let i=0;i<3;i++)if(d[i]=='1')BK.dr[i]=1;for(let i=0;i<4;i++)if(c[i]=='1'&&!BK.cart[i]){BK.cart[i]=1;if(BK.carts&&BK.carts[i])BK.carts[i].visible=false}
 if(b.v&&!BK.open){if(S.place=='desco')dsVaultOpen();else BK.open=1}if(b.m)BK.cam=1;if(b.g&&!BK.drop){BK.drop=1;bkDropped()}if(b.q&&!BK.pmiss){BK.pmiss=1;try{dsBar()}catch(e){}}if(b.k)BK.code=String(b.k).split(',').map(Number);if(b.x)BK.cc=1;
 if(!BK.paid&&!BK.lost&&(b.r||b.l>0))BK.loot=Math.max(+b.l||0,BK.rob?BK.loot:0);if(BK.loot>0&&!(dsCool()>0))dsCoolStart()}
function dsSend(o){if(!crewOn())return;try{impSend(o)}catch(e){}try{msSend(o)}catch(e){}if(crewLeader()&&(BK.rob||BK.out))o.bks={r:BK.rob?1:0,e:BK.end,d:BK.dr.join(''),c:BK.cart.join(''),v:BK.open?1:0,l:Math.round(BK.loot),m:BK.cam?1:0,g:BK.drop?1:0,q:BK.pmiss?1:0,k:BK.code?BK.code.join(','):'',x:BK.cc?1:0};
 if(crewLeader()&&BK.cc&&S.wanted>0)o.bkcc=1;if(BKP.on&&BKP.m&&!BKP.cut&&!BKP.ghost&&S.mode=='drive'&&S.car&&S.car.k=='aegis'&&isFinite(BKP.ds))o.bpl=[+BKP.ds.toFixed(1),+BKP.dy.toFixed(1)];if(BK.out&&S.wanted>0)o.bkp=1;
 if(dsHost()&&crewPeers().length&&BK.gl.length)o.bkg=BK.gl.map(g=>{const ko=!g||!FOES.includes(g)||g.st=='ko';return g?[+g.x.toFixed(2),+g.z.toFixed(2),+g.h.toFixed(2),ko?5:g.stunT>0?6:g.pw>0?2:g.aim>0?3:g.mv?1:0,Math.max(0,Math.round(g.hp)),g.bkk,g.strike|0,g.strT||'',g.shot|0,g.shotT||'',g.shotHit|0]:[0,0,0,5,0,0,0,'',0,'',0]})}
// the robbery is on: the gate swings open, the tellers lean back, everybody in the bank is now wanted
function dsRobLocal(late){if(BK.robLocal)return;BK.robLocal=1;try{dsAutoMask()}catch(e){}const i=RM.obs.indexOf(BK.gob);if(i>=0)RM.obs.splice(i,1);if(BK.gate)BK.gate.rotation.y=-1.4;for(const t of BK.tellers||[])t.rotation.x=-.12;S.hw=1;S.hwMark=1;
 for(const g of BK.gl)if(g&&FOES.includes(g)&&g.st!='ko')g.m.bang.visible=true;snd(700,.3,'sawtooth',.07);
 toast(late?'The robbery is on. Your crew is inside: help them!':'“Nobody move! Fill the bag!” The tellers hit the silent alarm. Two of the guards are armed!',4200);dsBar()}
// ---- what you can do inside
function dsLook(p,r,dot){const dx=p[0]-cam.position.x,dy=p[1]-cam.position.y,dz=p[2]-cam.position.z,dd=Math.hypot(dx,dy,dz);if(dd>r)return false;const v=new T.Vector3();cam.getWorldDirection(v);return(v.x*dx+v.y*dy+v.z*dz)/dd>dot}
function dsAction(){const x=S.ix,z=S.iz;if(!BK.g)return null;
 if(!BK.rob){const s=djS();if(s&&s.job&&s.st&&!BK.stud)for(let i=0;i<4;i++)if(!s.st[i]&&dsLook(BK_ST[i],11,.96))return[`Study ${BK_STN[i]}`,()=>{if(dsMasked()){toast('Not with a mask on. The guards would throw you out on the spot.',2800);return}if(!dsOpen()){toast('Come back during lobby hours.',2200);return}BK.stud={i,p:0}}];
  if(z>1.4&&z<2.8&&Math.abs(x+2.4)<3.6)return['Talk to the teller',dsTellerUI];return null}
 for(const[i,tx]of BK_T.entries())if(!BK.dr[i]&&z>1.4&&z<2.8&&Math.abs(x-tx)<1)return['Make the teller fill your bag',()=>{BK.cur={k:'t',i,p:0}}];
 if(!BK.open&&Math.hypot(x-3,z+2.8)<1.4)return['Crack the vault',dsDialUI];
 if(BK.open)for(const[i,[cx,cz]]of BK_C.entries())if(!BK.cart[i]&&Math.hypot(x-cx,z-cz)<1.25)return['Load the cash from this cart',()=>{BK.cur={k:'c',i,p:0}}];
 return null}
// line of sight in the bank: walls, the counter and the closed vault door block it (small props don't)
function dsLOS(ax,az,bx,bz){const dx=bx-ax,dz=bz-az;for(const[ox,oz,hw,hd]of RM.obs){if(hw<.36&&hd<.36)continue;let t0=0,t1=1,miss=false;
  for(const[p,dd,lo,hi]of[[ax,dx,ox-hw,ox+hw],[az,dz,oz-hd,oz+hd]]){if(Math.abs(dd)<1e-9){if(p<lo||p>hi){miss=true;break}}else{let u=(lo-p)/dd,v=(hi-p)/dd;if(u>v){const t=u;u=v;v=t}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1){miss=true;break}}}
  if(!miss&&t0<.98&&t1>.02)return false}return true}
function dsHurt(n,shot){if(S.mode!='in'||S.place!='desco')return;if(!shot&&typeof isBlock=='function'&&isBlock()){snd(300,.1,'square',.08);return}playerHurt(n)}
function dsShotFx(g,tx,tz,hit){if(S.place!='desco'||!g)return;const a=new T.Vector3(g.x+Math.sin(g.h)*.4,1.35,g.z+Math.cos(g.h)*.4),b=new T.Vector3(tx+(hit?0:(Math.random()-.5)*1.2),1.25+(hit?0:Math.random()*.6),tz+(hit?0:(Math.random()-.5)*1.2));
 const ln=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color:0xffe27a}));room.add(ln);const fl=new T.PointLight(0xffc860,6,5,1.6);fl.position.copy(a);room.add(fl);setTimeout(()=>{room.remove(ln);room.remove(fl);ln.geometry.dispose()},70);
 snd(170,.09,'square',.14);snd(1100,.03,'sawtooth',.06)}
// the host's guards: batons rush the nearest robber, pistols shoot whoever they can see
function dsGuardAI(dt){const T0=[];if(S.place=='desco'&&S.mode=='in'&&S.hp>0)T0.push({sid:MP.sid,x:S.ix,z:S.iz,me:1});for(const p of dsBankPeers()){const g=p.presence.g;if((p.presence.hp|0)>0||p.presence.hp==null)T0.push({sid:p.presence.sid,x:g.ix,z:g.iz})}
 for(const g of BK.gl){if(!g||!FOES.includes(g)||g.st=='ko')continue;if(g.st=='stun'){g.stunT=Math.max(g.stunT||0,g.t||2.5);g.st='patrol'}else if(g.st!='patrol')g.st='patrol';g.mv=0;
  if(g.stunT>0){g.stunT-=dt;g.pw=0;g.aim=0;foePlace(g);continue}
  if(!BK.rob){g.h=g.h0+Math.sin(performance.now()/1700+g.x)*.6;g.m.bang.visible=false;foePlace(g);continue}
  let t=null,bd=1e9;for(const q of T0){const d=Math.hypot(q.x-g.x,q.z-g.z)+(g.bkk!=0&&!dsLOS(g.x,g.z,q.x,q.z)?6:0);if(d<bd){bd=d;t=q}}if(!t){foePlace(g);continue}
  const dx=t.x-g.x,dz=t.z-g.z,d=Math.hypot(dx,dz)||.01;g.h=Math.atan2(dx,dz);g.m.bang.visible=true;
  const step=(sp)=>{const s=Math.min(d-1.2,sp*dt);if(s>0){const[nx,nz]=roomPush(g.x+dx/d*s,g.z+dz/d*s);g.x=nx;g.z=nz;g.mv=1}};
  if(g.bkk==1||g.bkk==2){const los=dsLOS(g.x,g.z,t.x,t.z);if(los&&d<16){g.aim+=dt;g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,1.5,Math.min(1,dt*10));if(g.aim>=1.7){g.aim=0;const hit=Math.random()<clamp(.78-d*.04,.3,.7);g.shot=(g.shot|0)+1;g.shotT=t.sid;g.shotHit=hit?1:0;dsShotFx(g,t.x,t.z,hit);if(hit&&t.me)dsHurt(9,1)}}else{g.aim=0;g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,.3,Math.min(1,dt*8));step(2.8)}}
  else{if(d>1.55&&!(g.pw<0)){g.pw=0;step(g.bkk==2?4.6:4.3);g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,0,Math.min(1,dt*10))}
   else if(g.pw<0){g.pw=Math.min(0,g.pw+dt)}else{g.pw+=dt;g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,1.4,Math.min(1,dt*14));if(g.pw>=.5){g.pw=-.9;g.strike=(g.strike|0)+1;g.strT=t.sid;snd(160,.08,'square',.05);g.m.arm.rotation.x=0;if(t.me)dsHurt(14)}}}
  foePlace(g)}}
// everyone else's guards follow the host's
function dsGuardMirror(dt){const sid=dsHostSid(),p=sid&&sid!==MP.sid?peerBySid(sid):null,sn=p&&p.presence&&p.presence.bkg;if(!Array.isArray(sn))return;
 sn.forEach((q,i)=>{let g=BK.gl[i];if(!g){if(q[3]==5)return;g=dsGuard(q[0],q[1],q[2],q[5]|0,i)}if(!FOES.includes(g))return;if(q[3]==5){if(g.st!='ko'){g.koRemote=1;foeKO(g)}return}if(g.st=='ko')return;
  const far=Math.hypot(q[0]-g.x,q[1]-g.z)>4,k=far?1:Math.min(1,dt*10);g.x=lerp(g.x,q[0],k);g.z=lerp(g.z,q[1],k);g.h+=Math.atan2(Math.sin(q[2]-g.h),Math.cos(q[2]-g.h))*Math.min(1,dt*10);g.st='patrol';g.stunT=q[3]==6?.2:0;
  g.m.bang.visible=BK.rob&&q[3]!=6;g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,q[3]==2?1.4:q[3]==3?1.5:0,Math.min(1,dt*12));if((g.hp|0)!=q[4]){g.hp=q[4];foeBar(g)}
  if(g.lStr==null)g.lStr=q[6];if(q[6]>g.lStr){g.lStr=q[6];g.strike=q[6];if(q[7]===MP.sid&&Math.hypot(S.ix-g.x,S.iz-g.z)<2.6)dsHurt(14)}
  if(g.lShot==null)g.lShot=q[8];if(q[8]>g.lShot){g.lShot=q[8];g.shot=q[8];const tg=q[9]===MP.sid?{x:S.ix,z:S.iz}:(()=>{const pp=peerBySid(q[9]),gg=pp&&pp.presence&&pp.presence.g;return gg&&typeof gg.ix=='number'?{x:gg.ix,z:gg.iz}:{x:g.x+Math.sin(g.h)*6,z:g.z+Math.cos(g.h)*6}})();dsShotFx(g,tg.x,tg.z,!!q[10]);if(q[9]===MP.sid&&q[10])dsHurt(9,1)}
  foePlace(g)})}
// a crew member hit one of the mirrored guards: the host applies it
function dsFoeHit(f,dmg,stun){if(f.bki==null)return;if(!BK.rob){const s=djS();if(djReady(s)&&!(dsCool()>0))dsEvSend('bkr',dsMasked()?1:0);else if(!S.wanted){S.hw=0;setWanted(2,'Security called the sheriff on you.')}}if(dsHost())return;crewEv('bkh',`${f.bki}|${Math.round(dmg)}|${MP.sid}|${stun?1:0}`)}
function dsHostHit(i,dmg,sid,stun){const g=BK.gl[i];if(!g||!FOES.includes(g)||g.st=='ko')return;g.hp-=dmg;foeBar(g);if(stun)g.stunT=2.5;if(g.hp<=0)foeKO(g)}
// deputies: two when the timer runs out, two more every 12 seconds, at most 10 standing at once
function dsDeps(){const live=BK.gl.filter(g=>g&&g.bkk==2&&FOES.includes(g)&&g.st!='ko').length;if(live>=10)return false;for(const dx of[-.8,.8]){const i=BK.gl.length;dsGuard(dx,6.4,PI,2,i)}snd(500,.2,'sawtooth',.06);return true}
// cameras: once the robbery is on, an unmasked face on camera means 3 stars now and 30 seconds off the clock (once)
function dsCams(dt){if(!BK.cams)return;const t=performance.now()/1000;BK.cams.forEach((g,i)=>{g.rotation.y=BK_CAM[i][3]+Math.sin(t*.6+i*1.7)*.55});
 if(!BK.rob||BK.cam||dsMasked()||S.mode!='in')return;for(const[i,g]of BK.cams.entries()){const c=BK_CAM[i],dx=S.ix-c[0],dz=S.iz-c[2],d=Math.hypot(dx,dz);if(d>9.5)continue;const a=g.rotation.y,dot=(dx*Math.sin(a)+dz*Math.cos(a))/(d||1);if(dot<.9||!dsLOS(c[0],c[2],S.ix,S.iz))continue;
  dsEvSend('bkm');BK.cam=1;S.hw=1;S.hwMark=1;setWanted(Math.max(S.wanted,3),'A lobby camera got a clear look at your face.');toast('The camera got your face! 3 stars, and the sheriff is coming 30 seconds sooner.',3800);snd(900,.25,'square',.08);break}}
function dsTick(dt){if(!BK.g)return;dsRecv();const x=S.ix,z=S.iz;if(BK.rob&&!BK.robLocal)dsRobLocal(true);
 if(dsHost())dsGuardAI(dt);else dsGuardMirror(dt);dsCams(dt);
 // casing from the inside: look at it long enough, but not while a guard is watching you do it
 if(!BK.rob){const st=BK.stud;let watched=false;for(const g of BK.gl){if(!g||!FOES.includes(g)||g.st=='ko')continue;const ex=x-g.x,ez=z-g.z,ed=Math.hypot(ex,ez),fwd=(ex*Math.sin(g.h)+ez*Math.cos(g.h))/(ed||1);if(ed<8&&fwd>.55&&dsLOS(g.x,g.z,x,z)){watched=true;break}}
  if(st){if(!dsLook(BK_ST[st.i],12,.93)){BK.stud=null;toast('You looked away. Study it again when the guards aren’t watching.',2200)}else{st.p+=dt/2.6;if(watched){BK.sus+=dt*.34;if(BK.sus>.45&&!BK.susTold){BK.susTold=1;toast('Guard: “Can I help you find something?” He’s watching you.',2600)}}if(st.p>=1){BK.stud=null;djDo('st'+st.i,`You know ${BK_STN[st.i]} now. ${(()=>{const s=djS(),n=s?s.st.filter(v=>!v).length:0;return n?n+' more to study.':'That’s everything inside.'})()}`)}}}
  if(!watched)BK.sus=Math.max(0,BK.sus-dt*.2);
  if(BK.sus>=1){BK.sus=0;BK.susTold=0;BK.stud=null;DS.kick=Date.now();toast('Guard: “You’ve been staring at our cameras a long time. Time to go.” He walks you out. Come back in a couple of minutes.',4500);leave();return}
  dsBar();return}
 // the clock: deputies when it runs out, more every 12 seconds
 const t=(BK.end-Date.now())/1000;if(t<=0){if(!BK.depOn){BK.depOn=1;BK.wt=12;S.hw=1;S.hwMark=1;setWanted(Math.max(S.wanted,3),'The sheriff has the bank surrounded!');toast('Armed deputies are coming through the door, two more every 12 seconds! Fight your way out.',3500)}
  if(dsHost()){BK.wt+=dt;if(BK.wt>=12){BK.wt=0;dsDeps()}}}
 // filling the bag: stay close while it happens
 const c=BK.cur;if(c){const[px,pz]=c.k=='t'?[BK_T[c.i],2]:BK_C[c.i];if((c.k=='t'?BK.dr:BK.cart)[c.i]){BK.cur=null}else if(Math.hypot(x-px,z-pz)>1.9){BK.cur=null;toast('You stepped away. Go back to finish.',1600)}else{c.p+=dt/(c.k=='t'?2.4:2.2);if(c.p>=1){BK.cur=null;const cash=c.k=='t'?1500+(Math.random()*501|0):4500+(Math.random()*1501|0);dsEvSend(c.k=='t'?'bkd':'bkc',`${c.i}|${cash}`);toast(c.k=='t'?`The teller shoves ${money(cash)} into the bag.`:`You sweep ${money(cash)} into the bag.`,2200);snd(990,.12);snd(1320,.15)}}}
 dsBar()}
function dsBar(){let b=$('bkbar');if(!b){b=document.createElement('div');b.id='bkbar';b.style.cssText='position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:6;background:rgba(20,32,26,.88);color:#fff;font:800 15px Overpass,Arial,sans-serif;padding:8px 14px;border-radius:10px;pointer-events:none;text-align:center;min-width:220px';document.body.append(b)}
 const inside=S.place=='desco'&&BK.g,carrying=BK.loot>0&&BK.out&&!BK.paid,bar=p=>`<div style="height:8px;border-radius:4px;background:#444;margin-top:6px;overflow:hidden"><div style="height:100%;width:${Math.min(100,p*100)}%;background:${p>1?'#ff6a5a':'#4fbf5a'}"></div></div>`;
 if(inside&&!BK.rob&&BK.stud){b.style.display='block';b.innerHTML=`Studying ${BK_STN[BK.stud.i]}${bar(BK.stud.p)}${BK.sus>.05?`<div style="font-size:12px;margin-top:4px;color:#ffb0a0">Guard suspicion</div><div style="height:6px;border-radius:3px;background:#444;overflow:hidden"><div style="height:100%;width:${Math.min(100,BK.sus*100)}%;background:#ff6a5a"></div></div>`:''}`;return}
 if(!(inside&&BK.rob)&&!carrying){b.style.display='none';return}b.style.display='block';
 const c=BK.cur,t=Math.max(0,(BK.end-Date.now())/1000);b.innerHTML=inside&&BK.rob?`${t<=0?'<span style="color:#ff6a5a">THE SHERIFF IS HERE</span>':`Sheriff arrives in <span style="color:${t<15?'#ff6a5a':'#ffd84a'}">${Math.floor(t/60)}:${String(Math.floor(t)%60).padStart(2,'0')}</span>`} · Bag ${money(BK.loot)}${c?bar(c.p):''}`:BK.drop?(BK.pmiss?`Bag ${money(BK.loot)}: lose the cops and Jeremy’s guy pays you out`:`Bag ${money(BK.loot)}: take the ramp at the Boat Docks into the back of the escape plane`):`Bag ${money(BK.loot)}: drop it with Jeremy’s guy in Woodland Cemetery`}
// cracking the vault dial: three numbers, right, left, right; at the right number the tumbler clicks (the stethoscope is what lets you hear it)
function dsDialUI(){if(!BK.code)return;if(BK.open){toast('The vault is already open.',1800);return}if(!(BK.dial>=0&&BK.dial<3))BK.dial=0;const need=[1,-1,1],names=['right','left','right'];let cur=Math.random()*100|0,last=0,hold=0,acc=0,done=false,lastT=performance.now();
 const draw=()=>{const i=BK.dial,lit=cur===BK.code[i]&&last===need[i];$('menub').innerHTML=`<h2>Crack the vault</h2><p>Stethoscope on the door. Turn the dial <b>${names[i]}</b> (${need[i]>0?'D or the ▶ button':'A or the ◀ button'}) and listen. When the tumbler <b>clicks</b>, press <b>Set</b> (Space). Number ${i+1} of 3.</p>
  <div style="display:flex;align-items:center;gap:18px;justify-content:center;margin:10px 0"><div style="position:relative;width:170px;height:170px;border-radius:50%;background:radial-gradient(#3a3d42,#1c1d20);box-shadow:inset 0 0 0 6px #8a8f94"><div id="dsface" style="position:absolute;inset:10px;border-radius:50%;transform:rotate(${-cur*3.6}deg)">${Array.from({length:10},(_,k)=>`<span style="position:absolute;left:50%;top:50%;transform:rotate(${k*36}deg) translate(0,-66px) rotate(${-k*36}deg);transform-origin:0 0;color:#e9e4d0;font-weight:900;font-size:14px;margin:-9px 0 0 -9px;width:18px;text-align:center">${k*10}</span>`).join('')}</div><div style="position:absolute;left:50%;top:2px;width:4px;height:18px;margin-left:-2px;background:#ff3b30"></div></div>
  <div style="text-align:center"><div style="font:900 44px Overpass,Arial">${String(cur).padStart(2,'0')}</div><div id="dslit" style="width:26px;height:26px;border-radius:50%;margin:6px auto;background:${lit?'#4fdf5a':'#333'};box-shadow:${lit?'0 0 14px #4fdf5a':'none'}"></div><div style="font-size:13px;opacity:.75">${[0,1,2].map(k=>k<i?'●':'○').join(' ')}</div></div></div>
  <p id="dsmsg" style="min-height:22px;font-weight:800;text-align:center;margin:4px 0"></p>
  <div class="act"><button id="dsl" style="touch-action:none;user-select:none">◀</button><button id="dsset" class="p">Set</button><button id="dsr" style="touch-action:none;user-select:none">▶</button><button id="dsx">Step back</button></div>`;
  const hb=(id,v)=>{const b=$(id);b.onpointerdown=e=>{e.preventDefault();turn(v);hold=v;acc=-.25};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{if(hold==v)hold=0}};hb('dsl',-1);hb('dsr',1);$('dsset').onclick=set;$('dsx').onclick=()=>{end();dlg('menu',false)}};
 const turn=v=>{cur=(cur+v+100)%100;last=v;if(cur===BK.code[BK.dial]&&v===need[BK.dial])snd(2200,.04,'square',.05);else snd(900+Math.random()*80,.012,'square',.012);
  const f=$('dsface');if(f){f.style.transform=`rotate(${-cur*3.6}deg)`;f.parentElement.nextElementSibling.firstElementChild.textContent=String(cur).padStart(2,'0');const lt=$('dslit'),lit=cur===BK.code[BK.dial]&&last===need[BK.dial];lt.style.background=lit?'#4fdf5a':'#333';lt.style.boxShadow=lit?'0 0 14px #4fdf5a':'none'}};
 const set=()=>{if(done)return;if(BK.open){end();dlg('menu',false);return}const i=BK.dial;if(cur===BK.code[i]&&last===need[i]){BK.dial++;snd(600,.12,'square',.08);if(BK.dial>=3){end();dlg('menu',false);dsEvSend('bkv');return}draw();$('dsmsg').style.color='#2e8b3e';$('dsmsg').textContent='Clunk. That one’s set. Now the next.'}else{BK.end-=3000;snd(140,.25,'sawtooth',.08);draw();$('dsmsg').style.color='#b3202a';$('dsmsg').textContent='Wrong number. The wheel won’t budge. (−3 seconds)'}};
 const kd=e=>{if(e.code=='KeyA'||e.code=='ArrowLeft'){e.preventDefault();if(!e.repeat){turn(-1);hold=-1;acc=-.25}}if(e.code=='KeyD'||e.code=='ArrowRight'){e.preventDefault();if(!e.repeat){turn(1);hold=1;acc=-.25}}if(e.code=='Space'||e.code=='Enter'){e.preventDefault();set()}if(e.code=='Escape'){end();dlg('menu',false)}},ku=e=>{if((e.code=='KeyA'||e.code=='ArrowLeft')&&hold<0)hold=0;if((e.code=='KeyD'||e.code=='ArrowRight')&&hold>0)hold=0};
 const end=()=>{done=true;removeEventListener('keydown',kd);removeEventListener('keyup',ku)};addEventListener('keydown',kd);addEventListener('keyup',ku);
 const tick=now=>{if(done)return;if($('menu').style.display!='flex'){end();return}if(BK.open){end();dlg('menu',false);return}const dt=Math.min(.1,(now-lastT)/1000);lastT=now;if(hold){acc+=dt;while(acc>.08){acc-=.08;turn(hold)}}requestAnimationFrame(tick)};
 draw();dlg('menu',true);requestAnimationFrame(tick)}
// restocked bank: vault door shut and bolted, carts and drawers full again
function dsVaultReset(){BK.open=0;BK.dial=0;BK.dr=[0,0,0];BK.cart=[0,0,0,0];try{if(BK.vd)BK.vd.rotation.y=0;if(RM&&BK.vob&&!RM.obs.includes(BK.vob))RM.obs.push(BK.vob);if(BK.carts)for(const c of BK.carts)if(c)c.visible=true}catch(e){}}
function dsVaultOpen(quick){BK.open=1;if(!RM||!BK.vd)return;const i=RM.obs.indexOf(BK.vob);if(i>=0)RM.obs.splice(i,1);if(quick){BK.vd.rotation.y=-1.75;return}snd(300,.5,'sawtooth',.06);setTimeout(()=>snd(180,.6,'square',.05),300);
 const t0=performance.now(),sw=now=>{const k=Math.min(1,(now-t0)/1800);BK.vd.rotation.y=-1.75*(1-Math.pow(1-k,3));if(k<1&&BK.vd.parent)requestAnimationFrame(sw)};requestAnimationFrame(sw);toast('The bolts slide back and the vault swings open! Load the cash from the carts.',3600)}
// walking out with the robbery on: 4 stars, every time, and the whole crew is in one chase
function dsExit(){const was=BK.rob;BK.g=null;BK.cur=null;BK.stud=null;BK.robLocal=0;BK.gl=[];if(was){S.bkGr=Date.now()+10000;S.bust=0;BK.out=1;BK.cc=crewOn()?1:0;S.hw=1;S.hwMark=1;setWanted(4,'DESCO’s alarm is ringing all over town.');dsEvSend('bkx');if(!crewOn())BK.rob=0;
  setTimeout(()=>toast(BK.loot>0?`You’re out with ${money(BK.loot)}. 4 stars and an Interceptor on your tail. Get the bag to Jeremy’s guy in Woodland Cemetery!`:'You’re out, but the bag is empty. 4 stars anyway.',4200),2600)}dsBar()}
function dsPay(){BK.hack=0;try{djDone()}catch(e){}const amt=Math.round(BK.loot);BK.loot=0;BK.out=0;BK.cc=0;BK.paid=1;if(dsLead())BK.rob=0;if(amt<=0){dsBar();return}S.money+=amt;S.bkN=(S.bkN|0)+1;S.bkA=amt;save();hud();snd(990,.25);setTimeout(()=>snd(1320,.3),160);toast(`You lost them. The ${money(amt)} from DESCO is yours.`,4200);dsBar()}
// anyone on the DESCO job busted or knocked out: the job falls apart for the whole crew.
// Setups stay done and the bank's restock is skipped, so the crew can walk straight back in.
function dsJobLive(){return!!(BK.rob||BK.out||(BK.loot>0&&!BK.paid))&&!BK.paid}
function bkReset(){BK.failing=1;BK.hack=0;try{if(!crewMember()&&DJ.job){DJ.pos=0;djSave()}}catch(e){}BK.g=null;BK.gl=[];BK.stud=null;BK.robLocal=0;BK.loot=0;BK.out=0;BK.cc=0;BK.lost=1;BK.cur=null;BK.rob=0;BK.drop=0;BK.pmiss=0;BK.dropTold=0;BK.mk=0;BK.winShow=0;BKP.leaving=0;
 try{localStorage.gtaBank='0'}catch(e){}
 try{if(DJC.o&&cars.includes(DJC.o)){if(S.car===DJC.o){DJC.o.v=0;S.mode='walk';S.car=null}world.remove(DJC.o.m);cars.splice(cars.indexOf(DJC.o),1)}DJC.o=null}catch(e){}
 setTimeout(()=>{BK.failing=0},6000);try{dsBar()}catch(e){}}
const BKF_ADD=(c,how,nm)=>`<p><b>The DESCO job fell apart${c?' for the whole crew':''}.</b> ${nm?`${nm} got ${how=='k'?'knocked out':'busted'} and the rest of you scattered before the sheriff could grab you. `:''}Your setups are still done and the bank is open, so you can go straight back and hold up DESCO again${c?' together':''}.</p>`;
function bkFailMine(how){if(crewOn())crewEv('bkf',how);bkReset();
 setTimeout(()=>{const b=$('heistb');if(b&&b.querySelector('.act'))b.querySelector('.act').insertAdjacentHTML('beforebegin',BKF_ADD(crewOn(),how))},0)}
function bkFailCrew(nm,how){if(!dsJobLive()&&!BK.rob)return;if(BK.failing)return;BK.rob=0;
 if(S.mode=='ride'){try{rideOut(true)}catch(e){}}if(S.mode=='drive'&&S.car){S.car.v=0;S.mode='walk';S.car=null}if(S.mode=='train')S.mode='walk';
 if(S.place||S.mode=='in'){try{leave()}catch(e){}}
 bkReset();try{BK.g=null;BK.gl=[];BK.stud=null;BK.robLocal=0}catch(e){}clearCops();S.hw=0;S.hwMark=0;S.bust=0;
 // meet the busted crewmate outside the Village Hall
 const a=Math.random()*PI*2;S.x=-252+Math.cos(a)*2.5;S.z=-108+Math.sin(a)*2.5;S.y=ground(S.x,S.z);[S.x,S.z]=hit(S.x,S.z,.5,S.y);S.yaw=PI;S.pitch=0;hud();
 $('heistb').innerHTML=`<h2>Job’s off</h2>${BKF_ADD(1,how,nm)}<p>You’re all out front of the Village Hall.</p><div class="act"><button id="hgo" class="p">Okay</button></div>`;dlg('heist',true);$('hgo').onclick=()=>dlg('heist',false);snd(300,.3,'sawtooth',.05)}
function dsLose(why){if(!(BK.loot>0||BK.rob||BK.out))return;const had=BK.loot;try{if(crewLeader()&&BK.cc&&!BK.failing)crewEv('bkb','1')}catch(e){}BK.loot=0;BK.out=0;BK.cc=0;BK.lost=1;BK.cur=null;if(dsLead())BK.rob=0;dsBar();if(had>0)setTimeout(()=>toast(`${why} The ${money(had)} from DESCO is gone.`,4000),3800)}
// events from the crew
function dsEv(k,a,nm,lead,p){const sid=p&&p.presence&&p.presence.sid;
 if(k=='bki'){BK.mk=1;return}
 if(k=='bkhk'){if(!BK.hack){BK.hack=1;if(BK.rob&&BK.st)BK.end=Math.max(BK.end,BK.st+60000);toast(`${nm} spoofed DESCO’s alarm line: the sheriff gets there in 60 seconds instead of 15.`,3600);dsBar()}return}
 if(k=='bkim'){a=String(a);if(a.startsWith('h|')){if(impIsHost())impHostHit(+a.slice(2)||0);return}if(a=='c'){IMP.al=0;IMP.sus=0;if(IMP.g)IMP.g.m.bang.visible=false;return}if(a=='a')impAlert(null,1);else if(a=='k')impKO(1);else if(a=='o')impGateSet(1,1);else if(a=='s')impGateSet(2,1);return}
 if(k=='bksp'){const[x,z,h]=String(a).split('|').map(Number);if(isFinite(x)&&isFinite(z))spkPlace(x,z,h||0,1,nm);return}
 if(k=='bkh'){const[i,d,s2,st]=String(a).split('|');if(dsHost())dsHostHit(+i,+d||0,s2,+st);return}
 if(k=='bkf'){bkFailCrew(nm,a);return}
 if(k=='bkcut'){bkCutRemote(nm,a);return}
 if(k=='bkw'){bkWin(nm);return}if(k=='bkq'){BKP.leaving=0;bkMiss(`${nm} missed the plane. You’re on your own: lose the cops and Jeremy’s guy will pay you out.`);return}if(k=='bkg'){BK.drop=1;bkDropped(nm);return}
 if(k=='bkb'){if(crewMember()&&BK.cc&&S.wanted>0){BK.cc=0;BK.split=1;toast(`${nm} got busted. You’re on your own now: lose the sheriff!`,3600)}return}
 if(lead)dsEvApply(k,String(a),sid,nm)}
// the crew leader: the robbery is over once everyone is out of the bank
function dsLeadTick(){if(!crewOn()||!crewLeader()||!BK.rob||!BK.out)return;if(S.place!='desco'&&!dsBankPeers().length)BK.rob=0}
//BK_END
// ---- Jeremy's final job: DESCO. Unlocks once you've been paid for the barge job. $5,000 to set up, and every setup is redone for each robbery.
const DJ_COST=5000;
var DJ=(()=>{const d={job:0,cs:[0,0,0],st:[0,0,0,0],car:0,steth:0,pos:0,n:0,last:0};try{const v=JSON.parse(localStorage.gtaDJ||'{}');Object.assign(d,v);d.cs=[0,1,2].map(i=>v.cs&&v.cs[i]?1:0);d.st=[0,1,2,3].map(i=>v.st&&v.st[i]?1:0)}catch(e){}return d})();
try{if(typeof PKEYS!='undefined'&&!PKEYS.includes('gtaDJ'))PKEYS.push('gtaDJ')}catch(e){}
function djSave(){try{localStorage.gtaDJ=JSON.stringify(DJ)}catch(e){}try{MP.lastSent=''}catch(e){}}
// mission music for the DESCO job
function dsMusic(){try{if(!BK.lost&&!BK.paid&&(BK.rob||(BK.out&&BK.loot>0&&!BK.paid&&!BK.lost))||BKP.cut||BK.winShow)return'desco';const s=djS();if(!s||!s.job)return null;const door=ents.find(e=>e.id=='desco'),dd=door?Math.hypot(door.ox-S.x,door.oz-S.z):1e9;
 if(djReady(s))return(S.place=='desco'||dd<300)?'approach':null;
 if(S.place=='desco'||(DJC.o&&S.car===DJC.o))return'setup';const n=djNext();return n&&Math.hypot(n.x-S.x,n.z-S.z)<350?'setup':null}catch(e){return null}}
function djUnlocked(){if((S.bgN|0)>0)return true;try{return!!isAdmin()}catch(e){return false}}
function djS(){if(crewMember())return CR.dj||null;return DJ.job?DJ:null}
const djReady=s=>!!(s&&s.job&&s.cs.every(Boolean)&&s.st.every(Boolean)&&s.car&&s.steth&&s.pos);
const djNeeds=(s,k)=>!!(s&&s.job&&(k=='cs'?!s.cs.every(Boolean):k=='st'?!s.st.every(Boolean):!s[k]));
const DJ_PH=['the camera over the front doors','the drive-through camera','the back door and its alarm box'];
const DJ_MSG={cs0:'photographed the camera over DESCO’s front doors.',cs1:'photographed DESCO’s drive-through camera.',cs2:'photographed DESCO’s back door and alarm box.',st0:'studied the camera by DESCO’s front door.',st1:'studied the camera over DESCO’s waiting area.',st2:'studied the camera behind DESCO’s counter.',st3:'got a good look at DESCO’s vault door.',car:'stole the armored sedan from the impound and stashed it in Woodland Cemetery.',pos:'parked the armored sedan behind DESCO. Time to go.',steth:'picked up the safecracking stethoscope from Dan.'};
function djSet(k){if(/^cs\d$/.test(k))DJ.cs[+k[2]]=1;else if(/^st\d$/.test(k))DJ.st[+k[2]]=1;else if(k=='car'||k=='steth'||k=='pos')DJ[k]=1;djSave()}
function djDo(k,msg){if(crewMember()){const s=CR.dj;if(s){if(/^cs\d$/.test(k))s.cs[+k[2]]=1;else if(/^st\d$/.test(k))s.st[+k[2]]=1;else s[k]=1}crewEv('dj',k)}else{djSet(k);if(crewLeader())crewEv('dj',k)}if(msg)toast(msg,3600);snd(880,.15);setTimeout(()=>snd(1180,.2),140);hud()}
function djSend(o){if(crewLeader()&&DJ.job)o.dj={c:DJ.cs.join(''),s:DJ.st.join(''),g:DJ.car?1:0,k:DJ.steth?1:0,p:DJ.pos?1:0}}
function djRecvLead(){const L=leadPeer(),b=L&&L.presence&&L.presence.dj;if(!b){CR.dj=null;return}const was=CR.dj,s={job:1,cs:String(b.c||'000').split('').slice(0,3).map(v=>v=='1'?1:0),st:String(b.s||'0000').split('').slice(0,4).map(v=>v=='1'?1:0),car:b.g?1:0,steth:b.k?1:0,pos:b.p?1:0};
 if(was){was.cs.forEach((v,i)=>{if(v)s.cs[i]=1});was.st.forEach((v,i)=>{if(v)s.st[i]=1});if(was.car)s.car=1;if(was.steth)s.steth=1;if(was.pos&&b.p!==0)s.pos=1}CR.dj=s}
// the job is spent once cash comes out of the bank: the leader starts over from Jeremy
function djDone(){if(crewMember())return;DJ.job=0;DJ.cs=[0,0,0];DJ.st=[0,0,0,0];DJ.car=0;DJ.steth=0;DJ.pos=0;DJ.last=Date.now();djSave()}
// ---- Jeremy
function djPitch(){const B=(id,t,p)=>`<button id="${id}"${p?' class="p"':''}>${t}</button>`,cd=dsCool();
 if(DJ.job){const n=djNext();$('menub').innerHTML=`<h2>Jeremy</h2><p>“${djReady(DJ)?'That’s every setup. Hack the alarm line on the back wall, walk into DESCO and hold it up. Bring your crew.':'How’s the DESCO prep coming? It’s all on your planning board.'}”</p>${n?`<p><b>Next:</b> ${n.t}</p>`:''}<div class="act">${B('djx','Okay',1)}</div>`;$('djx').onclick=()=>dlg('menu',false);dlg('menu',true);return}
 $('menub').innerHTML=`<h2>Jeremy</h2>${cd>0?`<p>“DESCO’s still restocking after last time. Give it ${Math.ceil(cd/60e3)} more minutes.”</p>`:`<p>“You pulled the barge. Now the big one.”</p><p>“DESCO Federal Credit Union, on South 3rd Street in Ironton. Three teller drawers and a vault with four carts of cash. A good crew walks out with twenty, thirty grand.”</p><p>“It’s not a corner store. Four guards, two of them carry. Cameras in the lobby. The sheriff will put everything he’s got on you, including the new Interceptor. It costs ${money(DJ_COST)} to set up: we case the place inside and out, you steal an armored car out of the Coal Grove impound for the getaway, and Dan has a safecracker’s stethoscope and spike strips for you.”</p>`}
  <div class="act">${cd>0?'':B('djgo',`I’m in (${money(DJ_COST)})`,1)}${B('djb','Run the barge instead')}${B('djv','Run the Village Hall instead')}${B('djx','Not now')}</div>`;
 if($('djgo'))$('djgo').onclick=()=>{if(S.money<DJ_COST){toast(`You need ${money(DJ_COST)} to set it up.`,2400);return}S.money-=DJ_COST;save();Object.assign(DJ,{job:1,cs:[0,0,0],st:[0,0,0,0],car:0,steth:0,n:(DJ.n|0)+1});djSave();hud();dlg('menu',false);snd(660,.2);toast('The DESCO job is pinned to your planning board. Four setups first.',4200)};
 $('djb').onclick=()=>bhPitch();$('djv').onclick=()=>jeremyUI0();$('djx').onclick=()=>dlg('menu',false);dlg('menu',true)}
function djBoard(){const s=djS(),ck=v=>v?'<b style="color:#2e8b3e">✓</b>':'<b style="color:#b3202a">•</b>',row=(v,t,w,d)=>`<div class="row"><b>${ck(v)} ${t}</b><span>${w}</span></div><p style="font-size:14px;margin:0 0 8px">${d}</p>`,n=djNext(),nc=s.cs.filter(Boolean).length,ns=s.st.filter(Boolean).length;
 $('menub').innerHTML=`<h2>The DESCO job</h2><p>DESCO Federal Credit Union, 2915 South 3rd Street, Ironton. Three teller drawers and the vault. Four guards (two armed), cameras in the lobby, and the sheriff’s Interceptor when you come out. Pays $20,000–30,000 to everyone in the crew.</p>
  ${row(s.cs.every(Boolean),'Case it from outside',`${nc}/3 photos`,'Photograph the camera over the front doors, the drive-through camera, and the back door with its alarm box.')}
  ${row(s.st.every(Boolean),'Case it from inside',`${ns}/4`,'No mask: study each lobby camera and the vault door for a few seconds. If a guard catches you staring too long, he walks you out.')}
  ${row(s.car,'The getaway car','Coal Grove impound','Steal the armored sedan from the impound on Pike Street and Riverside Drive. One armed officer walks the lot: sneak in through the cut in the back fence and take him from behind, or open the gate and he’s onto you. Hide it in Woodland Cemetery, cops lost.')}
  ${row(s.steth,'Safecracker’s stethoscope','Dan Harmon','Pick it up from Dan at the Family Dollar. Without it you can’t hear the vault’s tumblers.')}
  ${row(s.pos,'Move the car','Cemetery → DESCO','Right before the job, drive the armored sedan to the lot behind DESCO.')}
  ${row(0,'The robbery','Any time','Hack the alarm box on the back wall (tune the signal) and the sheriff gets there in 60 seconds instead of 15. Masks go on as you walk in. Everyone who walks out gets 4 stars.')}
  ${row(0,'Spike strips','Dan Harmon','Every crew member can pick up a set from Dan. Riding in the getaway car, throw one out the back: cops that hit it crawl at 30 mph for 5 seconds.')}
  ${row(0,'The getaway','Cemetery, then the Boat Docks','Hand the bag to Jeremy’s guy in Woodland Cemetery. Then a cargo plane comes in low over the Boat Docks: take the armored car off the ramp truck fast enough and it catches you. One shot. Miss it and you have to lose the cops the hard way.')}
  ${n?`<p><b>Next:</b> ${n.t}</p>`:''}<div class="act"><button id="djh" class="p">Got it</button></div>`;$('djh').onclick=()=>dlg('menu',false);dlg('menu',true)}
// ---- what to do next (minimap, beam, HUD)
function djNext(){if(bkCarrying()){if(!BK.drop)return{x:BKD.x,z:BKD.z,t:'Drop the bag with Jeremy’s guy in Woodland Cemetery.'};if(!BK.pmiss){const R=bkRampInfo();return R?{x:R.lx-R.dx*120,z:R.lz-R.dz*120,t:'Get in the armored car, line up on the ramp truck by the Boat Docks and floor it. The plane catches you at the top of the jump.'}:null}return null}const s=djS();if(!s||!s.job||!DS.ph)return null;const door=ents.find(e=>e.id=='desco');
 const i=s.cs.indexOf(0);if(i>=0){const p=DS.ph[i];return{x:p[0],z:p[2],t:`Photograph ${DJ_PH[i]} at DESCO on South 3rd Street.`}}
 if(s.st.includes(0))return door?{x:door.ox,z:door.oz,t:dsOpen()?'Go into DESCO without a mask and study the lobby cameras and the vault door. Don’t let a guard catch you staring.':'Case DESCO from the inside during lobby hours (9 AM–5 PM). No mask.'}:null;
 if(!s.car){const o=DJC.o;if(o&&S.car===o)return{x:DS.cem[0],z:DS.cem[1],t:S.wanted?'Lose the sheriff, then hide the armored sedan in Woodland Cemetery.':'Hide the armored sedan in Woodland Cemetery.'};if(o&&cars.includes(o)&&o.took)return{x:o.x,z:o.z,t:'Get back in the armored sedan and hide it in Woodland Cemetery.'};return{x:DS.car[0],z:DS.car[1],t:'Steal the armored sedan from the Coal Grove impound on Pike Street. One armed officer: slip in through the cut in the back fence and take him from behind, or smash out through the gate.'}}
 if(!s.steth){const d=typeof BH_DAN=='function'&&BH_DAN();return d?{x:d[0],z:d[1],t:'Pick up the safecracking stethoscope from Dan Harmon at the Family Dollar.'}:null}
 if(!s.pos){const o=DJC.o;if(o&&S.car===o)return{x:DS.stash[0],z:DS.stash[1],t:'Park the armored sedan in the lot behind DESCO.'};return{x:o?o.x:DS.cem[0],z:o?o.z:DS.cem[1],t:'Right before the job: drive the armored sedan from Woodland Cemetery to the lot behind DESCO.'}}
 if(!BK.hack){const p=dsHackSpot();if(p)return{x:p[0],z:p[1],t:'Everything’s set. Hack the alarm box on DESCO’s back wall for a full minute inside (15 seconds without it), then walk in and hold it up.'}}
 return door?{x:door.ox,z:door.oz,t:'Everything’s set and the alarm line is spoofed. Walk into DESCO and hold it up.'}:null}
// photographs from outside, like the other casing jobs
function djOffer(){{const d=bkDropOffer();if(d)return d}{const g=impOffer();if(g)return g}{const h=dsHackOffer();if(h)return h}const s=djS();if(!s||!s.job||!DS.ph)return null;if(S.mode!='walk'&&S.mode!='drive')return null;
 const i=s.cs.indexOf(0);if(i<0)return null;const p=DS.ph[i],d=Math.hypot(p[0]-S.x,p[2]-S.z);if(d>40)return null;const dir=new T.Vector3();cam.getWorldDirection(dir);const v=new T.Vector3(p[0]-cam.position.x,p[1]-cam.position.y,p[2]-cam.position.z).normalize();if(dir.dot(v)<(S.mode=='drive'?.9:.94))return null;
 return[`Photograph ${DJ_PH[i]}`,()=>{bhFlash();const left=s.cs.filter(v=>!v).length-1;djDo('cs'+i,left?`Got it. ${left} more photo${left>1?'s':''} to go.`:'That’s the outside cased: the cameras and the back door.')}]}
// ---- the armored getaway sedan
const DJC={o:null};
// the same kind of floating marker the boat driver puts on deckhands, in yellow, on the getaway car
function bkCarMark(o){if(o.m.bkMk)return o.m.bkMk;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#000';g.beginPath();g.moveTo(6,8);g.lineTo(58,8);g.lineTo(32,56);g.closePath();g.fill();g.fillStyle='#ffd23a';g.beginPath();g.moveTo(13,13);g.lineTo(51,13);g.lineTo(32,47);g.closePath();g.fill();
 const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,depthWrite:false,transparent:true,sizeAttenuation:false,fog:false,toneMapped:false}));sp.scale.set(.05,.05,1);sp.position.y=3.1;sp.renderOrder=999;sp.visible=false;o.m.add(sp);o.m.bkMk=sp;return sp}
function djCarPlace(x,z,h){const o=addCar('aegis','#2b3036',x,z,h,0);o.fuel=100;o.djc=1;DJC.o=o;return o}
function djTick(dt){if(S.mode=='title'||!DS.car)return;try{bkPlaneTick(dt)}catch(e){console.warn('plane',e)}if(crewMember())djRecvLead();else CR.dj=null;try{dsRecv();dsLeadTick()}catch(e){}
 const s=djS();if(!s||!s.job){if(DJC.o&&S.car!==DJC.o&&!DJC.o.djStash&&cars.includes(DJC.o)&&Math.hypot(DJC.o.x-S.x,DJC.o.z-S.z)>120){world.remove(DJC.o.m);cars.splice(cars.indexOf(DJC.o),1);DJC.o=null}return}
 let o=DJC.o;if(o&&!cars.includes(o)){o=DJC.o=null}
 try{if(o){if(S.car===o&&BK.out&&!BK.mk){BK.mk=1;if(crewOn())crewEv('bki',1)}const on=!!(BK.out&&BK.loot>0&&!BK.mk&&!BK.won&&S.car!==o);if(on||o.m.bkMk)bkCarMark(o).visible=on}}catch(e){}
 const hb=Math.atan2(DS.d[0],DS.d[1]),home=s.pos?[DS.stash[0],DS.stash[1],hb]:[DS.cem[0],DS.cem[1],DS.cem[2]];
 if(!o){if(s.car)o=djCarPlace(home[0],home[1],home[2]);else o=djCarPlace(DS.car[0],DS.car[1],IMP.ch||0);o.home=s.car?(s.pos?2:1):0}
 if(s.car){const hk=s.pos?2:1,busy=BK.rob||BK.out||BK.loot>0;
  if(S.car!==o&&!busy&&(!o.djStash||o.home!==hk)&&Math.hypot(o.x-home[0],o.z-home[1])>12){o.x=home[0];o.z=home[1];o.h=home[2];o.y=ground(o.x,o.z);o.v=0;place(o)}if(S.car!==o||!busy){o.djStash=1;o.home=hk}
  // right before the job: drive it from the cemetery to the lot behind DESCO
  if(!s.pos&&!busy&&S.car!==o&&S.mode=='walk'&&Math.hypot(o.x-DS.stash[0],o.z-DS.stash[1])<10&&Math.hypot(S.x-o.x,S.z-o.z)<9){if(S.wanted){if(!DJC.told){DJC.told=1;toast('Not with the sheriff watching. Lose them first, then leave it here.',3000)}}else{o.home=2;djDo('pos','The armored sedan is behind DESCO, keys under the mat. Everything’s set.')}}else if(s.pos||Math.hypot(S.x-o.x,S.z-o.z)>12)DJC.told=0
  return}
 if(S.car===o&&!o.took){o.took=1;if(!IMP.al&&IMP.g&&FOES.includes(IMP.g)&&IMP.g.st!='ko')toast('You’re in. Now get it out of here without the officer seeing you.',3000)}
 if(o.took&&S.car!==o&&S.mode=='walk'&&Math.hypot(o.x-DS.cem[0],o.z-DS.cem[1])<10&&Math.hypot(S.x-o.x,S.z-o.z)<9){if(S.wanted){if(!DJC.told){DJC.told=1;toast('Not with the sheriff watching. Lose them first, then leave it here.',3000)}}else{o.home=1;djDo('car','The armored sedan is tucked away in Woodland Cemetery. Right before the job, drive it to the lot behind DESCO.')}}else DJC.told=0}
// ---- Dan Harmon: the stethoscope, on Jeremy's tab
function djDanRow(){const s=djS();if(!djNeeds(s,'steth'))return'';return`<div class="row"><b>Safecracking stethoscope<br><span style="font-size:13px;font-weight:500;opacity:.75">For the DESCO job. Jeremy already paid for it.</span></b><span>Paid</span><button id="dsteth" class="q" style="width:auto;padding:0 12px">Take</button></div>`}
function djDanBind(){const b=$('dsteth');if(!b)return;b.onclick=()=>{djDo('steth','“Good one. You can hear a mouse breathe through a safe door.” Dan hands you the stethoscope.');danUI()}}
// ---- the armored sedan: original design, a four-door sport sedan with bolted armor plates and louvered steel over the glass
Object.assign(KINDS,{aegis:{w:1.96,l:4.8,v:61.4,acc:1.12,rd:0,od:.246,tough:1,n:'Halvard Aegis (armored)'}});
function aegisMesh(c){const g=carMesh('muscle',c),q=new G(),f=tf(0,0,0,0),P='#3a3f45',B='#14161a';
 for(const s of[-1,1]){q.box(f,s*.99,.32,0,.05,.42,3.9,P);for(const z of[-1.6,-.5,.6,1.6])for(const y of[.38,.62])q.box(f,s*1.02,y,z,.03,.05,.05,'#8a9096');
  q.box(f,s*.84,1.02,-.15,.03,.34,1.9,B);for(let k=0;k<7;k++)q.box(f,s*.86,.9+k*.05,-.15,.03,.012,1.85,'#4a4f55')}
 q.box(f,0,.24,2.38,1.9,.38,.22,B);q.box(f,0,.24,-2.38,1.9,.38,.2,B);for(const x of[-.6,0,.6])q.box(f,x,.3,2.5,.12,.26,.06,'#2a2d31');q.box(f,0,1.36,-.2,1.3,.05,1.5,P);
 g.add(q.mesh(mat,0));return g}
//IMP_START
// ---- crew sync for heist-setup enemies: the Village Hall guard, the Vertiv workers, the road crew, the marina guys,
// the mine security, the Pine Crest boys and the cable tech. One crew member's game runs each group (the one nearby
// with the lowest id), everyone else mirrors it, and everyone's hits go to that game.
const MSG={vh:()=>VS.g?[VS.g]:[],vt:()=>VTS.w||[],wz:()=>WZ.crew||[],mar:()=>MAR.foes||[],zm:()=>ZMINE.foes||[],ps:()=>PSTASH.foes||[],cv:()=>CVAN.tech?[CVAN.tech]:[]};
const MSH={};
function msHostSid(sg){const c=MSH[sg],now=performance.now();if(c&&now-c.t<150)return c.sid;const L=(MSG[sg]||(()=>[]))().filter(f=>f&&FOES.includes(f));let sid=MP.sid;
 if(L.length&&crewOn()){const room=sg=='vh',a=L[0].post||L[0],cand=[];
  if(room?S.place=='vhall':(S.mode!='in'&&Math.hypot(S.x-a.x,S.z-a.z)<190))cand.push(MP.sid);
  for(const p of crewPeers()){const g=p.presence&&p.presence.g;if(!g)continue;if(room?(g.m=='i'&&g.pl=='vhall'):(g.m!='i'&&Math.hypot(g.x-a.x,g.z-a.z)<190))cand.push(p.presence.sid)}
  cand.sort();sid=cand[0]||MP.sid}
 MSH[sg]={t:now,sid};return sid}
const msHost=sg=>!crewOn()||msHostSid(sg)===MP.sid;
// on the game running them: the nearest crew member these enemies can go after (you included)
function msTarget(f,R){let best=null,bd=1e9;const here=R?S.mode=='in'&&S.place=='vhall':S.mode=='walk';
 if(here){const x=R?S.ix:S.x,z=R?S.iz:S.z,d=Math.hypot(x-f.x,z-f.z);best={me:1,x,z};bd=d}
 try{for(const p of crewPeers()){const g=p.presence&&p.presence.g,o=p.obj;if(!g)continue;let x,z;
  if(R){if(!(g.m=='i'&&g.pl=='vhall'&&typeof g.ix=='number'))continue;x=g.ix;z=g.iz}else{if(g.m!='w'||!o)continue;x=o.x;z=o.z}
  let d=Math.hypot(x-f.x,z-f.z);if(f.aggro===p.presence.sid&&performance.now()<(f.aggroT||0))d-=8;if(d<bd){bd=d;best={me:0,x,z,sid:p.presence.sid}}}}catch(e){}
 return best}
function msHitPeer(f,sid,dmg){f.hitN=(f.hitN|0)+1;f.hitT=sid;f.hitD=Math.round(dmg)}
function msSend(o){if(!crewOn()||!crewPeers().length)return;let out=null;for(const sg in MSG){const L=MSG[sg]().filter(f=>f&&f.si!=null);if(!L.length||!msHost(sg))continue;
 (out=out||{})[sg]=L.map(f=>{const ko=!FOES.includes(f)||f.st=='ko';return[f.si,+f.x.toFixed(2),+f.z.toFixed(2),+f.h.toFixed(2),ko?'ko':f.st,Math.max(0,Math.round(f.hp)),+f.m.arm.rotation.x.toFixed(2),f.m.bang.visible?1:0,f.hitN|0,f.hitT||'',f.hitD|0]})}
 if(out)o.ms=out}
function msMirror(f,dt){f.msm=1;let q=null;try{const sid=msHostSid(f.sg),p=sid&&sid!==MP.sid?peerBySid(sid):null,sn=p&&p.presence&&p.presence.ms&&p.presence.ms[f.sg];if(Array.isArray(sn))q=sn.find(e=>e&&e[0]===f.si)}catch(e){}
 // my car runs one over: tell the game running him
 if(!f.room&&f.st!='ko'&&!f.noCar&&S.mode=='drive'&&S.car&&Math.abs(S.car.v)>5&&Math.hypot(S.car.x-f.x,S.car.z-f.z)<KINDS[S.car.k].l*.42+.5){crewEv('msk',`${f.sg}|${f.si}`);foeKO(f,true);return}
 if(!q){foePlace(f);return}
 if(q[4]=='ko'){if(f.st!='ko'){f.koRemote=1;foeKO(f)}return}if(f.st=='ko')return;
 const far=Math.hypot(q[1]-f.x,q[2]-f.z)>4,k=far?1:Math.min(1,dt*10);f.x=lerp(f.x,q[1],k);f.z=lerp(f.z,q[2],k);f.h+=Math.atan2(Math.sin(q[3]-f.h),Math.cos(q[3]-f.h))*Math.min(1,dt*10);
 if(f.room)f.y=0;else f.y=ground(f.x,f.z,f.y+.6);f.st=q[4];if(f.hp!==q[5]){f.hp=q[5];try{foeBar(f)}catch(e){}}f.m.arm.rotation.x=lerp(f.m.arm.rotation.x,q[6],Math.min(1,dt*14));f.m.bang.visible=!!q[7];
 if((q[8]|0)!==(f.lHit|0)){const first=f.lHit==null;f.lHit=q[8]|0;if(!first&&q[9]===MP.sid&&q[10]>0){playerHurt(q[10]);snd(60,.18,'sine',.22)}}else if(f.lHit==null)f.lHit=q[8]|0;
 foePlace(f)}
// a crewmate hit one of these on their screen: the game running the group applies it
function msFoeHit(f,dmg,stun){if(!f||f.sg==null||f.si==null||!crewOn()||msHost(f.sg))return;crewEv('msh',`${f.sg}|${f.si}|${Math.round(dmg)}|${MP.sid}|${stun?1:0}`)}
function msEv(k,a){const[sg,si,dmg,sid,stun]=String(a).split('|');if(!MSG[sg]||!msHost(sg))return;const f=MSG[sg]().find(x=>x&&x.si===+si);if(!f||!FOES.includes(f)||f.st=='ko')return;
 if(k=='msk'){foeKO(f,true);return}
 f.hp-=+dmg||0;try{foeBar(f)}catch(e){}if(f.hp<=0){foeKO(f,false);return}f.aggro=sid;f.aggroT=performance.now()+20000;if(+stun){f.st='stun';f.t=2.5}else if(f.st=='idle'||f.st=='home'||f.st=='patrol')f.st='chase'}
// ---- Coal Grove vehicle impound: the gravel lot on the west corner of Pike Street and Riverside Drive.
// Chain-link all round, a sliding gate onto Riverside Drive, a cut in the back fence, a guard shack and one armed officer.
// Frame: a runs down Riverside Drive toward the river, b runs up Pike Street (away from Riverside).
const IMP={o:[-402.5,758.5],A:[-.754,.656],N:[-.656,-.754],a0:7,a1:47,b0:6,b1:30,ga:[16.5,23.5],gap:[36.9,38.5],gate:0,gm:null,g:null,al:0,sus:0,calmT:0,wi:1,wait:0,y:0};IMP.r=Math.atan2(-IMP.A[1],IMP.A[0]);
const IP=(a,b)=>[IMP.o[0]+IMP.A[0]*a+IMP.N[0]*b,IMP.o[1]+IMP.A[1]*a+IMP.N[1]*b];
function impAB(x,z){const X=x-IMP.o[0],Z=z-IMP.o[1];return[X*IMP.A[0]+Z*IMP.A[1],X*IMP.N[0]+Z*IMP.N[1]]}
function impClear(x,z,m){const[a,b]=impAB(x,z);return a>IMP.a0-m&&a<IMP.a1+m&&b>IMP.b0-1-m&&b<IMP.b1+m}
function impIn(x,z,m){m=m||0;const[a,b]=impAB(x,z);return a>IMP.a0+m&&a<IMP.a1-m&&b>IMP.b0+m&&b<IMP.b1-m}
const impAng=(dx,dz)=>Math.atan2(-dz,dx);
const IMP_WP=[[11,13],[44,12.5],[44,27],[30,27.5],[11,22]];
function impBuild(){const q=new G(),pv=new G(),ch=new G(),r=IMP.r,{a0,a1,b0,b1}=IMP;
 IMP.c=IP((a0+a1)/2,(b0+b1)/2);IMP.y=tri(...IMP.c);
 // gravel lot and the apron out to Riverside Drive
 drape(pv,[...IP(a0,b0),...IP(a1,b0),...IP(a1,b1),...IP(a0,b1)],'#8d887c',.06);
 drape(pv,[...IP(16,2.2),...IP(24,2.2),...IP(24,b0),...IP(16,b0)],'#8e897e',.07);
 for(let i=0;i<14;i++){const a=a0+2+Math.random()*(a1-a0-4),b=b0+2+Math.random()*(b1-b0-4);drape(pv,[...IP(a-1.2,b-.8),...IP(a+1.4,b-.6),...IP(a+.9,b+1),...IP(a-1,b+.7)],Math.random()<.5?'#7b776c':'#9d978a',.075)}
 world.add(pv.mesh(areaMat,0));
 // a run of chain-link: posts every 2.5 m, top rail, three strands of barbed wire, see-through mesh, a collider
 const run=(A1,B1,A2,B2)=>{const p1=IP(A1,B1),p2=IP(A2,B2),dx=p2[0]-p1[0],dz=p2[1]-p1[1],L=Math.hypot(dx,dz);if(L<.2)return;const an=impAng(dx,dz),n=Math.max(1,Math.round(L/2.5));let prev=null;
  for(let i=0;i<=n;i++){const t=i/n,x=p1[0]+dx*t,z=p1[1]+dz*t,y=tri(x,z);q.box(tf(x,y-.3,z,an),0,0,0,.08,2.65,.08,'#8d9297');q.box(tf(x,y,z,an),0,2.35,0,.05,.42,.05,'#7d8287');
   if(prev){const[px,py,pz]=prev;ch.quad([px,py+.05,pz],[x,y+.05,z],[x,y+2.2,z],[px,py+2.2,pz],'#b9bec3');
    for(const h of[2.2,2.42,2.6,2.76])q.box(tf((px+x)/2,(py+y)/2,(pz+z)/2,an),0,h,0,L/n,h==2.2?.05:.018,h==2.2?.05:.018,h==2.2?'#8d9297':'#5f6468')}prev=[x,y,z]}
  const mx=(p1[0]+p2[0])/2,mz=(p1[1]+p2[1])/2,my=tri(mx,mz);addOBB(mx,mz,an,L/2,.12,my-1,my+3)};
 // front along Riverside with the gate opening, the two sides, the back with the cut
 run(a0,b0,IMP.ga[0],b0);run(IMP.ga[1],b0,a1,b0);run(a0,b0,a0,b1);run(a1,b0,a1,b1);run(a0,b1,IMP.gap[0],b1);run(IMP.gap[1],b1,a1,b1);
 // the cut: a peeled-back flap of chain-link beside the opening
 {const[x0,z0]=IP(IMP.gap[0],b1),[x1,z1]=IP(IMP.gap[0]+.35,b1+.95),y0=tri(x0,z0),y1=tri(x1,z1);ch.quad([x0,y0+.05,z0],[x1,y1+.05,z1],[x1,y1+1.5,z1],[x0,y0+1.5,z0],'#b9bec3')}
 world.add(q.mesh(mat),ch.mesh(L({transparent:true,opacity:.38,depthWrite:false}),0));
 // the gate: a framed chain-link panel that slides along the front fence
 {const g=new T.Group(),gq=new G(),gc=new G(),w=IMP.ga[1]-IMP.ga[0],f=tf(0,0,0,0);gq.box(f,0,.08,0,w,.06,.06,'#8d9297');gq.box(f,0,2.15,0,w,.06,.06,'#8d9297');for(const x of[-w/2,0,w/2])gq.box(f,x,.08,0,.07,2.13,.07,'#8d9297');gq.box(f,0,1.1,0,w,.04,.04,'#8d9297');gq.box(f,-w/2+.25,.95,.06,.18,.28,.05,'#c9a227');
  gc.quad([-w/2,.1,0],[w/2,.1,0],[w/2,2.15,0],[-w/2,2.15,0],'#b9bec3');g.add(gq.mesh(mat),gc.mesh(L({transparent:true,opacity:.38,depthWrite:false}),0));
  const[gx,gz]=IP((IMP.ga[0]+IMP.ga[1])/2,b0);g.position.set(gx,tri(gx,gz),gz);g.rotation.y=r;world.add(g);IMP.gm=g;IMP.gp=[gx,gz]}
 // signs on the front fence: the big one right of the gate, a small one on the gate post
 {const[x,z]=IP(29,b0-.08),y=tri(x,z);q.box(tf(x,y,z,r),0,.9,0,3.6,1.3,.06,'#efefea');sign(world,['VEHICLE IMPOUND','Coal Grove Police · Authorized vehicles only'],x+IMP.N[0]*-.06,y+1.55,z+IMP.N[1]*-.06,r+PI,3.4,1.15,{bg:'#f4f3ee',fg:'#14201a',bd:'#b3202a',em:.25})}
 {const[x,z]=IP(IMP.ga[0]-1.1,b0-.08),y=tri(x,z);sign(world,['NO TRESPASSING'],x+IMP.N[0]*-.06,y+1.3,z+IMP.N[1]*-.06,r+PI,1.3,.42,{bg:'#b3202a',fg:'#fff',em:.25})}
 // guard shack inside the gate
 {const[x,z]=IP(10.6,10.5),y=tri(x,z),F=tf(x,y,z,r),sq=new G(),sg=new G();sq.box(F,0,-.3,0,2.6,2.75,2.4,'#e3e0d6');sq.box(F,0,2.45,0,3,.14,2.8,'#4a4d52');sq.box(F,1.31,0,.2,.06,2.05,.9,'#5a5e63');sg.box(F,0,1.05,-1.22,1.8,.8,.04,'#3b4a55');sg.box(F,-1.32,1.05,0,.04,.8,1.5,'#3b4a55');
  world.add(sq.mesh(mat),sg.mesh(L({emissive:0x101820}),0));sign(world,['IMPOUND OFFICE'],...F(0,2.05,-1.24),r+PI,1.6,.32,{bg:'#14325c',fg:'#fff',em:.3});addOBB(x,z,r,1.3,1.2,y-1,y+3)}
 // a light pole in the middle
 {const[x,z]=IP(27,19),y=tri(x,z),F=tf(x,y,z,r),lq=new G();lq.box(F,0,0,0,.18,6.5,.18,'#6b7075');lq.box(F,0,6.4,-.5,.5,.18,1.1,'#3a3d42');world.add(lq.mesh(mat));addOBB(x,z,r,.12,.12,y-1,y+7)}
 // parked cars: towed and waiting on their owners
 const pk=[['sedan','#7a2a24',13,25.6,1],['pickup','#2f4a6b',19.2,25.4,1],['van','#d7d3c8',25.4,25.2,1],['sedan','#4a4f55',41.5,13.5,0],['suv','#2d3a2c',41.5,20,0],['sedan','#c9b27a',36,24.5,1]];
 for(const[k,c,a,b,nose]of pk){const[x,z]=IP(a,b),y=tri(x,z),h=nose?Math.atan2(IMP.N[0],IMP.N[1]):Math.atan2(IMP.A[0],IMP.A[1]),m=carMesh(k,c);m.position.set(x,y,z);m.rotation.y=h;world.add(m);addOBB(x,z,h,KINDS[k].w/2,KINDS[k].l/2,y-1,y+2.2)}
 // where Jeremy's armored sedan sits, nose toward the gate
 IMP.car=IP(30,17);IMP.ch=Math.atan2(-IMP.A[0]*.45-IMP.N[0],-IMP.A[1]*.45-IMP.N[1]);DS.car=IMP.car}
function impTreeOK(x,z){return!impClear(x,z,3)}
// ---- the officer: walks a loop of the lot, looks around at each corner, sees in a cone, carries a pistol
function impSpawnGuard(){const[x,z]=IP(...IMP_WP[0]);const g=addFoe(x,z,{x,z},{gang:{n:'Coal Grove Police'},yelled:1},true,false,null);
 {const q=new G(),ff=tf(0,0,0,0);q.box(ff,0,-.72,.18,.06,.12,.24,'#1a1a1a');q.box(ff,0,-.8,.12,.05,.12,.06,'#2a2a2a');g.m.arm.add(q.mesh(mat,0));g.gun=1}
 g.st='patrol';g.imp=1;g.hp=g.max=110;g.noCar=1;g.aim=0;IMP.g=g;IMP.al=0;IMP.sus=0;IMP.wi=1;IMP.wait=0;foeBar(g);g.m.bang.visible=false;return g}
function impBarUI(){let b=$('impbar');const on=IMP.g&&FOES.includes(IMP.g)&&IMP.g.st!='ko'&&!IMP.al&&IMP.sus>.02;if(!on){if(b)b.style.display='none';return}
 if(!b){b=document.createElement('div');b.id='impbar';b.style.cssText='position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:6;background:rgba(20,32,26,.88);color:#fff;font:800 14px Overpass,Arial,sans-serif;padding:7px 14px;border-radius:10px;pointer-events:none;text-align:center;min-width:200px';document.body.append(b)}
 b.style.display='block';b.innerHTML=`The officer is noticing you<div style="height:7px;border-radius:4px;background:#444;margin-top:5px;overflow:hidden"><div style="height:100%;width:${Math.min(100,IMP.sus*100)}%;background:#ff6a5a"></div></div>`}
function impAlert(msg,remote){const g=IMP.g;if(IMP.al)return;IMP.al=1;IMP.sus=1;IMP.calmT=0;if(g&&FOES.includes(g)&&g.st!='ko')g.m.bang.visible=true;impBarUI();
 const near=Math.hypot(S.x-IMP.c[0],S.z-IMP.c[1])<45;if(near){if(msg)toast(msg,3200);snd(700,.25,'sawtooth',.06);S.hw=1;S.hwMark=1;setWanted(Math.max(2,S.wanted),'The impound officer radioed it in.')}
 if(!remote&&crewOn())crewEv('bkim','a')}
function impKO(remote){const g=IMP.g;if(g&&FOES.includes(g)&&g.st!='ko'){g.koRemote=remote?1:0;foeKO(g)}IMP.sus=0;impBarUI();if(!remote&&crewOn())crewEv('bkim','k')}
// punching the officer: from behind while he doesn't know you're there drops him; from anywhere else it starts a fight
function impPunch(f,PX,PZ){if(IMP.al)return false;const dx=PX-f.x,dz=PZ-f.z,d=Math.hypot(dx,dz)||1;if((dx*Math.sin(f.h)+dz*Math.cos(f.h))/d<-.15){f.hp=0;impKO();snd(90,.3,'sine',.25);toast('You take the officer down from behind. He’s out cold.',2800);return true}impAlert('“Hey! Get on the ground!”');return false}
function impGateSet(v,remote){if(IMP.gate==v||IMP.gate==2)return;IMP.gate=v;const g=IMP.gm;if(g){if(v==1){const w=IMP.ga[1]-IMP.ga[0],t0=performance.now(),[x0,z0]=IMP.gp;const sl=now=>{const k=Math.min(1,(now-t0)/1400);g.position.x=x0-IMP.A[0]*w*k*.95;g.position.z=z0-IMP.A[1]*w*k*.95;if(k<1)requestAnimationFrame(sl)};requestAnimationFrame(sl)}
  if(v==2){g.rotation.order='YXZ';g.rotation.x=-1.45;const[x,z]=IP((IMP.ga[0]+IMP.ga[1])/2,IMP.b0-1.2);g.position.set(x,tri(x,z)+.15,z)}}
 if(!remote&&crewOn())crewEv('bkim',v==1?'o':'s')}
function impGateReset(){IMP.gate=0;const g=IMP.gm;if(g&&IMP.gp){g.rotation.set(0,IMP.r,0);g.position.set(IMP.gp[0],tri(IMP.gp[0],IMP.gp[1]),IMP.gp[1])}}
function impOffer(){if(!IMP.gm||IMP.gate||S.mode!='walk')return null;const[a,b]=impAB(S.x,S.z);if(a>IMP.ga[0]-1&&a<IMP.ga[1]+1&&Math.abs(b-IMP.b0)<2.2)return['Open the impound gate',()=>{impGateSet(1);snd(220,.5,'sawtooth',.05);const g=IMP.g;if(g&&FOES.includes(g)&&g.st!='ko')impAlert('The gate rattles open and the officer turns round: “Hey! Get away from there!”');else toast('The gate rolls open.',1800)}];return null}
// solid gate: walkers stop at it, a car pushes up against it or, going fast enough, flattens it
function impGateBlock(){if(!IMP.gm||IMP.gate)return;const hit=(x,z,r)=>{const[a,b]=impAB(x,z);return a>IMP.ga[0]-r&&a<IMP.ga[1]+r&&Math.abs(b-IMP.b0)<r};
 if(S.mode=='walk'&&hit(S.x,S.z,.45)){const[a,b]=impAB(S.x,S.z),nb=b<IMP.b0?IMP.b0-.46:IMP.b0+.46,[x,z]=IP(a,nb);S.x=x;S.z=z}
 if(S.mode=='drive'&&S.car&&!isBoat(S.car)){const o=S.car,K=KINDS[o.k];if(hit(o.x,o.z,K.l*.5)){if(Math.abs(o.v)>4){impGateSet(2);snd(120,.4,'square',.12);snd(300,.2,'sawtooth',.08);S.shake=Math.min(.35,(S.shake||0)+.25);o.v*=.7;
   const g=IMP.g;if(g&&FOES.includes(g)&&g.st!='ko'&&(Math.hypot(g.x-o.x,g.z-o.z)<24||impSees(g,o.x,o.z)))impAlert('You smash through the impound gate. The officer’s on his radio!');else toast('You smash through the impound gate.',2000)}
  else{const[a,b]=impAB(o.x,o.z),nb=b<IMP.b0?IMP.b0-K.l*.5-.05:IMP.b0+K.l*.5+.05,[x,z]=IP(a,nb);o.x=x;o.z=z;o.v=0;place(o)}}}}
function impSees(g,x,z){const dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz)||.01;if(d>16)return false;if((dx*Math.sin(g.h)+dz*Math.cos(g.h))/d<.55)return false;try{return losClear(g.x,g.z,x,z,g.y)}catch(e){return true}}
function impShotFx(g,tx,ty,tz,hit){const a=new T.Vector3(g.x+Math.sin(g.h)*.4,g.y+1.35,g.z+Math.cos(g.h)*.4),b=new T.Vector3(tx+(hit?0:(Math.random()-.5)*1.4),ty+1.2+(hit?0:Math.random()*.6),tz+(hit?0:(Math.random()-.5)*1.4));
 const ln=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color:0xffe27a}));world.add(ln);setTimeout(()=>{world.remove(ln);ln.geometry.dispose()},70);snd(170,.09,'square',.14);snd(1100,.03,'sawtooth',.06)}
// ---- crew: one game runs the officer (the crew member near the impound with the lowest id); everyone else mirrors him and sends their hits there
function impNearPeers(){const out=[];try{if(crewOn())for(const p of crewPeers()){const g=p.presence&&p.presence.g;if(!g||g.m=='i'||!isFinite(g.x))continue;if(Math.hypot(g.x-IMP.c[0],g.z-IMP.c[1])<240)out.push(p)}}catch(e){}return out}
function impHostSid(){const s=impNearPeers().map(p=>p.presence.sid);if(Math.hypot(S.x-IMP.c[0],S.z-IMP.c[1])<240&&S.mode!='in')s.push(MP.sid);s.sort();return s[0]||null}
const impIsHost=()=>!crewOn()||impHostSid()===MP.sid;
// everyone the officer might see or shoot at: you, and crewmates near the lot
function impTargets(){const T=[];const me=S.mode=='drive'&&S.car?S.car:S.mode=='walk'?S:null;if(me)T.push({x:me.x,z:me.z,y:me.y||ground(me.x,me.z),sid:MP.sid||'me',mv:S.mode=='drive'&&Math.abs(S.car.v)>1,car:S.mode=='drive'});
 try{if(crewOn())for(const p of crewPeers()){const g=p.presence&&p.presence.g,o=p.obj;if(!g||!o||g.m=='i'||g.m=='r')continue;if(Math.hypot(o.x-IMP.c[0],o.z-IMP.c[1])>80)continue;T.push({x:o.x,z:o.z,y:o.y||ground(o.x,o.z),sid:p.presence.sid,mv:g.m=='d'&&Math.hypot(g.vx||0,g.vz||0)>1,car:g.m=='d'})}}catch(e){}return T}
function impSend(o){const g=IMP.g;if(!g||!impIsHost()||!crewPeers().length)return;const ko=!FOES.includes(g)||g.st=='ko';o.imp=[+g.x.toFixed(2),+g.z.toFixed(2),+g.h.toFixed(2),ko?2:IMP.al?1:0,Math.max(0,Math.round(g.hp)),g.aim>0?1:0,IMP.shot|0,IMP.shotT||'',IMP.shotHit|0,+IMP.sus.toFixed(2)]}
function impMirror(dt){const g=IMP.g;let sn=null;try{const sid=impHostSid(),p=sid&&sid!==MP.sid?peerBySid(sid):null;sn=p&&p.presence&&p.presence.imp}catch(e){}
 if(g.st!='ko'&&g.st!='patrol')g.st='patrol';if(!Array.isArray(sn)){foePlace(g);impBarUI();return}
 if(sn[3]==2){if(g.st!='ko'){g.koRemote=1;foeKO(g)}IMP.sus=0;impBarUI();return}if(g.st=='ko')return;
 const far=Math.hypot(sn[0]-g.x,sn[1]-g.z)>4,k=far?1:Math.min(1,dt*10);g.x=lerp(g.x,sn[0],k);g.z=lerp(g.z,sn[1],k);g.y=ground(g.x,g.z);g.h+=Math.atan2(Math.sin(sn[2]-g.h),Math.cos(sn[2]-g.h))*Math.min(1,dt*10);
 if(sn[3]==1&&!IMP.al)impAlert(null,1);if(sn[3]==0&&IMP.al){IMP.al=0}IMP.sus=IMP.al?1:sn[9]||0;g.hp=sn[4];try{foeBar(g)}catch(e){}g.m.bang.visible=!!IMP.al;
 g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,sn[5]?1.5:IMP.al?.3:.2,Math.min(1,dt*10));
 if((sn[6]|0)!==(IMP.lShot|0)){const first=IMP.lShot==null;IMP.lShot=sn[6]|0;if(!first){const t=sn[7]===MP.sid?{x:(S.car&&S.mode=='drive'?S.car:S).x,z:(S.car&&S.mode=='drive'?S.car:S).z}:(()=>{const pp=peerBySid(sn[7]),o=pp&&pp.obj;return o?{x:o.x,z:o.z}:{x:g.x+Math.sin(g.h)*8,z:g.z+Math.cos(g.h)*8}})();impShotFx(g,t.x,ground(t.x,t.z),t.z,!!sn[8]);if(sn[7]===MP.sid&&sn[8]){if(S.mode=='walk')playerHurt(9);else if(S.car&&S.car.k!='aegis')playerHurt(4)}}}
 foePlace(g);impBarUI()}
// a crewmate hit the mirrored officer: the game running him applies it
function impFoeHit(f,dmg){if(!f||!f.imp||impIsHost())return;if(crewOn())crewEv('bkim','h|'+Math.round(dmg))}
function impHostHit(dmg){const g=IMP.g;if(!g||!FOES.includes(g)||g.st=='ko')return;g.hp-=dmg;try{foeBar(g)}catch(e){}if(!IMP.al)impAlert('“Hey! You’re under arrest!”');if(g.hp<=0)impKO()}
function impTick(dt){if(!IMP.c||S.mode=='title')return;const d0=Math.hypot(S.x-IMP.c[0],S.z-IMP.c[1]);
 impGateBlock();
 if(!IMP.g&&d0<170&&S.mode!='in')impSpawnGuard();
 if(IMP.g&&d0>240){if(FOES.includes(IMP.g))foeRemove(IMP.g);IMP.g=null;IMP.al=0;IMP.sus=0;IMP.lShot=null;impGateReset();impBarUI();return}
 const g=IMP.g;if(!g||!FOES.includes(g)){IMP.g=null;return}
 // run him over and he's done (on anyone's game)
 if(g.st!='ko'&&S.mode=='drive'&&S.car&&Math.abs(S.car.v)>5&&Math.hypot(S.car.x-g.x,S.car.z-g.z)<KINDS[S.car.k].l*.42+.6){impKO();return}
 if(!impIsHost()){impMirror(dt);return}
 if(g.st=='ko'){impBarUI();return}
 if(g.st!='patrol'){g.st='patrol';if(!IMP.al)impAlert('“Hey! You’re under arrest!”')}
 const TG=impTargets();
 if(!IMP.al){
  if(IMP.wait>0){IMP.wait-=dt;g.h+=Math.sin(performance.now()/650)*dt*1.4;g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,.2,Math.min(1,dt*6))}
  else{const[ta,tb]=IMP_WP[IMP.wi],[tx,tz]=IP(ta,tb),ex=tx-g.x,ez=tz-g.z,e=Math.hypot(ex,ez);if(e<.4){IMP.wi=(IMP.wi+1)%IMP_WP.length;IMP.wait=2.4}else{const s=Math.min(e,1.45*dt);g.x+=ex/e*s;g.z+=ez/e*s;const want=Math.atan2(ex,ez);g.h+=Math.atan2(Math.sin(want-g.h),Math.cos(want-g.h))*Math.min(1,dt*5)}}
  g.y=ground(g.x,g.z);
  // what he notices: anyone inside the fence (or right at it) in front of him
  let rate=0;for(const t of TG){const d=Math.hypot(t.x-g.x,t.z-g.z)||.01;if(!((impIn(t.x,t.z,-1.5)||d<6)&&impSees(g,t.x,t.z)))continue;if(t.mv&&impIn(t.x,t.z,-1)){impAlert('The officer sees the car moving: “Stop right there!”');break}rate=Math.max(rate,d<5?1.6:Math.max(.35,1.15-d*.05))}
  if(!IMP.al){IMP.sus=rate>0?Math.min(1,IMP.sus+dt*rate):Math.max(0,IMP.sus-dt*.3);if(IMP.sus>=1)impAlert('The officer spots you: “Hey! Hands where I can see ’em!”')}}
 else{
  // alert: goes after whoever's nearest, shoots when he has a line, closes in on foot but stays near his lot
  let tg=null,d=1e9;for(const t of TG){const dd=Math.hypot(t.x-g.x,t.z-g.z);if(dd<d){d=dd;tg=t}}d=Math.max(d,.01);
  const px=tg?tg.x:g.x+Math.sin(g.h),pz=tg?tg.z:g.z+Math.cos(g.h),dx=px-g.x,dz=pz-g.z;
  const want=Math.atan2(dx,dz);if(tg)g.h+=Math.atan2(Math.sin(want-g.h),Math.cos(want-g.h))*Math.min(1,dt*8);g.m.bang.visible=true;
  const see=tg&&d<24&&(()=>{try{return losClear(g.x,g.z,px,pz,g.y)}catch(e){return true}})();
  if(see){g.aim+=dt;g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,1.5,Math.min(1,dt*10));IMP.calmT=0;
   if(g.aim>=1.4){g.aim=0;const hit=Math.random()<clamp(.75-d*.03,.25,.7);impShotFx(g,px,tg.y,pz,hit);IMP.shot=(IMP.shot|0)+1;IMP.shotT=tg.sid;IMP.shotHit=hit?1:0;
    if(hit&&tg.sid===(MP.sid||'me')){if(S.mode=='walk')playerHurt(9);else if(S.car&&S.car.k!='aegis')playerHurt(4)}}}
  else{g.aim=0;g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,.3,Math.min(1,dt*8));IMP.calmT+=dt;
   if(tg&&d>3&&Math.hypot(g.x-IMP.c[0],g.z-IMP.c[1])<40){const s=Math.min(d-2,2.9*dt);g.x+=dx/d*s;g.z+=dz/d*s;[g.x,g.z]=hit(g.x,g.z,.35,g.y);g.y=ground(g.x,g.z)}
   if(IMP.calmT>30&&d>60){IMP.al=0;IMP.sus=0;g.m.bang.visible=false;if(crewOn())crewEv('bkim','c')}}}
 foePlace(g);impBarUI()}
// ---- the alarm line: hack the box on DESCO's back wall and the silent alarm reaches the sheriff late (60 s instead of 15)
function dsHackSpot(){return DS.ph&&DS.ph[2]?[DS.ph[2][0],DS.ph[2][2]]:null}
function dsHackOffer(){if(S.mode!='walk'||BK.hack||BK.out)return null;const s=djS();if(!(BK.rob||djReady(s)))return null;const p=dsHackSpot();if(!p||Math.hypot(p[0]-S.x,p[1]-S.z)>2.6)return null;return['Hack the alarm line',dsHackUI]}
function dsHacked(){if(BK.hack)return;BK.hack=1;if(BK.rob&&BK.st)BK.end=Math.max(BK.end,BK.st+60000);if(crewOn())crewEv('bkhk',1);snd(880,.12);setTimeout(()=>snd(1320,.18),130);
 toast(BK.rob?'Alarm line spoofed. The sheriff’s dispatch is running late: you’ve got a full minute in there.':'Alarm line spoofed. When the crew holds up DESCO, the sheriff gets there in 60 seconds instead of 15.',4200);dsBar()}
// signal tuning: line your wave up with the alarm's carrier and hold it there; three lines
function dsHackUI(){let st=0,f=1.6,a=.5,tf0=0,ta=0,hold=0,done=false,t0=performance.now(),last=t0,keys={};const N=3;
 const pick=()=>{tf0=1+Math.random()*3;ta=.25+Math.random()*.65;f=Math.max(.6,Math.min(4.4,tf0+(Math.random()<.5?-1:1)*(1+Math.random())));a=Math.max(.15,Math.min(.95,ta+(Math.random()<.5?-.3:.3)));hold=0};pick();
 $('menub').innerHTML=`<h2>Alarm line</h2><p style="font-size:14px;margin:0 0 6px">Tune your signal (green) onto the alarm’s carrier (white) and hold it there until the bar fills. <b id="hkst">Line 1 of ${N}</b></p>
  <canvas id="hkc" width="320" height="130" style="width:100%;max-width:420px;display:block;margin:0 auto;background:#0d1512;border-radius:8px"></canvas>
  <div style="height:8px;border-radius:4px;background:#333;margin:8px 0;overflow:hidden"><div id="hkb" style="height:100%;width:0;background:#4fdf5a"></div></div>
  <label style="display:block;font-weight:700;font-size:14px">Frequency (A / D)<input id="hkf" type="range" min="0.6" max="4.4" step="0.01" style="width:100%"></label>
  <label style="display:block;font-weight:700;font-size:14px">Strength (W / S)<input id="hka" type="range" min="0.15" max="0.95" step="0.01" style="width:100%"></label>
  <div class="act"><button id="hkx">Stop</button></div>`;
 const cv=$('hkc'),cx=cv.getContext('2d'),fi=$('hkf'),ai=$('hka');fi.value=f;ai.value=a;fi.oninput=()=>{f=+fi.value};ai.oninput=()=>{a=+ai.value};
 const kd=e=>{if(['KeyA','KeyD','KeyW','KeyS'].includes(e.code)){keys[e.code]=1;e.preventDefault();e.stopImmediatePropagation()}},ku=e=>{keys[e.code]=0};addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
 const end=()=>{done=true;removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true)};
 $('hkx').onclick=()=>{end();dlg('menu',false)};
 const wave=(fr,am,ph,col,w)=>{cx.strokeStyle=col;cx.lineWidth=w;cx.beginPath();for(let x=0;x<=320;x+=3){const y=65-Math.sin(x/320*fr*PI*2+ph)*am*55;x?cx.lineTo(x,y):cx.moveTo(x,y)}cx.stroke()};
 const tick=now=>{if(done)return;if($('menu').style.display!='flex'){end();return}const dt=Math.min(.1,(now-last)/1000);last=now;const t=(now-t0)/1000;
  if(keys.KeyA)f-=dt*.9;if(keys.KeyD)f+=dt*.9;if(keys.KeyW)a+=dt*.45;if(keys.KeyS)a-=dt*.45;f=Math.max(.6,Math.min(4.4,f));a=Math.max(.15,Math.min(.95,a));if(keys.KeyA||keys.KeyD)fi.value=f;if(keys.KeyW||keys.KeyS)ai.value=a;
  const cf=tf0+Math.sin(t*.7)*.06,ca=ta+Math.sin(t*.9+1)*.03,ok=Math.abs(f-cf)<.12&&Math.abs(a-ca)<.07;hold=ok?hold+dt/1.6:Math.max(0,hold-dt*.6);
  cx.fillStyle='#0d1512';cx.fillRect(0,0,320,130);cx.strokeStyle='#1d2b25';cx.lineWidth=1;for(let y=15;y<130;y+=25){cx.beginPath();cx.moveTo(0,y);cx.lineTo(320,y);cx.stroke()}
  wave(cf,ca,t*2,'rgba(255,255,255,.75)',3);wave(f,a,t*2,ok?'#4fdf5a':'#3fae6a',2);$('hkb').style.width=Math.min(100,hold*100)+'%';
  if(hold>=1){st++;snd(990,.1,'square',.07);if(st>=N){end();dlg('menu',false);dsHacked();return}pick();fi.value=f;ai.value=a;$('hkst').textContent=`Line ${st+1} of ${N}`}
  requestAnimationFrame(tick)};
 dlg('menu',true);requestAnimationFrame(tick)}
// rubber caricature or clown, at random, pulled on when the crew walks in for the job
function dsAutoMask(){if(dsMasked())return;try{FIT.wear.face=Math.random()<.5?'hmask':'cmask';fitSave();MP.lastSent=''}catch(e){return}toast(`You pull on ${FIT.wear.face=='cmask'?'a clown mask':'a rubber robber mask'} before you walk in.`,2600)}
// ---- spike strips: Dan's, one set per crew member per run, thrown out of the back by a passenger during the getaway
const SPK=[];let spkHave=(()=>{try{return localStorage.gtaSpk=='1'}catch(e){return false}})();
try{if(typeof PKEYS!='undefined'&&!PKEYS.includes('gtaSpk'))PKEYS.push('gtaSpk')}catch(e){}
function spkCan(){return spkHave&&!BK.spk&&S.mode=='ride'&&S.ride&&(BK.out||BK.rob||BK.cc)&&!BK.paid&&!BK.lost}
function spkMesh(){const q=new G(),f=tf(0,0,0,0);q.box(f,0,0,0,4.2,.05,.42,'#2a2a2c');for(let i=0;i<14;i++){const x=-1.95+i*.3;q.box(f,x,.05,-.09,.05,.12,.05,'#c9ced4');q.box(f,x+.15,.05,.09,.05,.12,.05,'#c9ced4')}q.box(f,-2.15,0,0,.12,.1,.5,'#f2c200');q.box(f,2.15,0,0,.12,.1,.5,'#f2c200');return q.mesh(mat)}
function spkPlace(x,z,h,remote,nm){const m=spkMesh(),y=ground(x,z);m.position.set(x,y+.02,z);m.rotation.y=h;world.add(m);SPK.push({x,z,h,t:45,m,id:Math.random()});if(remote&&nm)toast(`${nm} threw out a spike strip.`,1600)}
function spkDrop(){if(!spkCan())return;const p=hostPose(S.ride.sid);if(!p){toast('Can’t reach the back window right now.',1400);return}const K=KINDS[p.k]||{l:4.6},fx=Math.sin(p.h),fz=Math.cos(p.h),x=p.x-fx*(K.l/2+1.6),z=p.z-fz*(K.l/2+1.6);
 BK.spk=1;spkPlace(x,z,p.h);if(crewOn())crewEv('bksp',`${x.toFixed(1)}|${z.toFixed(1)}|${p.h.toFixed(2)}`);snd(330,.15,'square',.08);snd(180,.2,'sawtooth',.05);toast('Spike strip out the back! Any cop that drives over it crawls for a few seconds.',2600)}
// a cop that drives over a strip is held to 30 mph for 5 seconds
function spkCop(c,dt){if(c.spkT>0){c.spkT-=dt;if(c.v>13.4)c.v=13.4;if(c.v<-13.4)c.v=-13.4}if(!SPK.length)return;for(const s of SPK){if(c.spkId===s.id)continue;const dx=c.x-s.x,dz=c.z-s.z,fa=dx*Math.sin(s.h)+dz*Math.cos(s.h),la=dx*Math.cos(s.h)-dz*Math.sin(s.h);if(Math.abs(fa)<1.9&&Math.abs(la)<2.6){c.spkId=s.id;c.spkT=5;if(c.v>13.4)c.v=13.4;snd(90,.12,'square',.05)}}}
function spkTick(dt){for(let i=SPK.length-1;i>=0;i--){const s=SPK[i];s.t-=dt;if(s.t<=0||!(BK.out||BK.rob)){world.remove(s.m);SPK.splice(i,1)}}
 let b=$('spkb');const can=spkCan();if(can&&!b){b=document.createElement('button');b.id='spkb';b.textContent='Drop spike strip (X)';b.className='sm';b.style.cssText='padding:10px 14px;border-radius:10px;border:0;background:#c0392b;color:#fff;font-weight:800;font-size:15px;box-shadow:0 2px 8px #0006';b.onclick=e=>{e.preventDefault();spkDrop()};const br=$('br'),ac=$('act');if(br&&ac)br.insertBefore(b,ac);else document.body.appendChild(b)}if(b)b.style.display=can&&!(typeof PAD!='undefined'&&PAD.on)?'block':'none';
 if(can&&!BK.spkHint){BK.spkHint=1;toast('You’re riding: press X (or the red button) to throw a spike strip out the back.',3600)}}
addEventListener('keydown',e=>{if(e.code!='KeyX'||e.repeat)return;const a=document.activeElement;if(a&&(a.tagName=='INPUT'||a.tagName=='TEXTAREA'))return;if(spkCan()){e.preventDefault();spkDrop()}});
function spkDanRow(){const s=djS();if(!s||!s.job||spkHave)return'';return`<div class="row"><b>Spike strips<br><span style="font-size:13px;font-weight:500;opacity:.75">For the DESCO getaway. One set a run, thrown out the back while you ride. Jeremy’s tab.</span></b><span>Paid</span><button id="dspk" class="q" style="width:auto;padding:0 12px">Take</button></div>`}
function spkDanBind(){const b=$('dspk');if(!b)return;b.onclick=()=>{spkHave=true;try{localStorage.gtaSpk='1'}catch(e){}snd(880,.12);toast('“Toss ’em out the back and watch ’em pop.” Dan hands you a roll of spike strips. You get a fresh set every run.',3800);danUI()}}
//IMP_END
//DJ_END
// ---- 4 stars: the sheriff's Interceptor, and one chase for a crew that robbed DESCO together
function interceptorMesh(){const g=carMesh('sport','#15171b'),q=new G(),f=tf(0,0,0,0);q.box(f,0,.34,0,1.92,.09,4.2,'#e9e9e6');q.box(f,0,1.44,-.15,1.2,.1,.36,'#333');
 // red and blue light bar like the sheriff's cars
 const lb=new G();lb.box(f,-.32,1.54,-.15,.5,.16,.32,'#ff2a2a');lb.box(f,.32,1.54,-.15,.5,.16,.32,'#2a5bff');const L1=lb.mesh(new T.MeshBasicMaterial({vertexColors:true}),0);g.add(q.mesh(mat,0),L1);g.userData.lights=L1;
 // one side: CGPD over INTERCEPTOR; the other: Sgt. Murphy
 {const t=sign(g,['CGPD','INTERCEPTOR'],0,.58,0,PI/2,1.9,.42,{bg:'#15171b',fg:'#f2f2f0',em:.3});t.position.set(.97,.58,0);t.rotation.y=PI/2}
 {const t=sign(g,'Chief Murphy',0,.58,0,-PI/2,1.9,.3,{bg:'#15171b',fg:'#f2f2f0',em:.3});t.position.set(-.97,.58,0);t.rotation.y=-PI/2}
 // the chief's vanity plate on the back
 for(const e of[-1])sign(g,'BILL',0,.76,e*(KINDS.sport.l/2+.025),e>0?0:PI,.52,.26,{bg:'#f4f3ee',fg:'#1d2f6b',bd:'#1d2f6b',em:.25});return g}
function makeInterceptor(c){if(!c||c.int)return;world.remove(c.m);c.m=interceptorMesh();world.add(c.m);c.int=1;place(c);if(!S.intTold||Date.now()-S.intTold>60000){S.intTold=Date.now();toast('The sheriff’s Interceptor has joined the chase!',3200);snd(820,.25,'sawtooth',.06)}}
// the crew leader's chase goes after whichever crew member with the DESCO bag is closest to each car
function bkChaseTargets(){if(!(crewOn()&&crewLeader()&&BK.cc))return null;const T=[];if(S.wanted>0&&S.mode!='in')T.push({x:S.x,z:S.z,y:S.y,me:1});
 for(const p of crewPeers()){const pr=p.presence,o=p.obj;if(!pr||!o||!pr.bkp||(pr.wn|0)<=0||!pr.g||pr.g.m=='i')continue;T.push({x:o.x,z:o.z,y:o.y||0,sid:pr.sid})}return T}
function copSeesAt(c,x,z,y){const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d<15)return true;const R=c.block?40:S.search?85:140;if(d>R)return false;const Y=(y||0)+1.2,n=Math.ceil(d/1.5);for(let i=1;i<n;i++){const k=i/n;if(hit(c.x+dx*k,c.z+dz*k,.05,Y)[2])return false}return true}
// a crew member's game: no cops of its own, the leader's cars are the real ones (they can box you in and bust you)
function bkChaseSlave(dt){const L=crewMember()&&BK.cc&&!BK.split?leadPeer():null,pr=L&&L.presence;
 if(!pr||!pr.bkcc){if(BK.slv){BK.slv=0;if(S.wanted>0){if(pr&&(pr.wn|0)==0&&!BK.split){clearCops();S.search=0;hud();toast('Your crew lost the sheriff!',3000)}else{for(const q of(BK.lastCp||[]).slice(0,copWant()))if(!q[3])copAt(+q[0],+q[1],+q[2]||0);S.spotted=1;S.seen=true;S.lsT=0;S.lkx=S.x;S.lkz=S.z}}}return false}
 if(S.wanted<=0)return false;
 BK.slv=1;if(cops.length){for(const c of cops)world.remove(c.m);cops.length=0}const w=Math.max(1,pr.wn|0);if(S.wanted!=w){S.wanted=w;hud()}S.search=!!pr.sr;S.spotted=1;S.lsT=0;S.lkx=S.x;S.lkz=S.z;
 const G=GHM.get(pr.sid)||[];if(Array.isArray(pr.cp))BK.lastCp=pr.cp;let near=1e9,nc=null;for(const g of G){const d=Math.hypot(g.x-S.x,g.z-S.z);if(d<near){near=d;nc=g}}
 const spd=S.car?Math.abs(S.car.v):0;if(near<7&&spd<3&&S.mode!='in'&&S.mode!='ride'&&!(S.car&&!S.car.wreck)&&!bkGrace()){S.bust=(S.bust||0)+dt;if(S.bust>2.2){S.bust=0;arrest();return true}}else S.bust=0;
 S.ramT=Math.max(0,(S.ramT||0)-dt);if(S.car&&nc&&near<3.4&&S.ramT<=0){S.ramT=1.4;carHit(S.car,7);const dx=S.car.x-nc.x,dz=S.car.z-nc.z,l=Math.hypot(dx,dz)||1;S.car.x+=dx/l*.6;S.car.z+=dz/l*.6;S.car.v*=.7}
 sirenOn(near<160?.025*(1-near/160):0);return true}
//CH4_END
// ---- after DESCO: drop the bag with Jeremy's guy in Woodland Cemetery, then the crew's escape: a cargo plane with its back ramp down
// comes in low over the Boat Docks. Take the armored sedan off the ramp truck high enough and the plane swallows it: one shot.
const BKD={x:-410.5,z:-628.5,h:.3},BKP={on:0,m:null,cut:0,ct:0,lead:60,shot:0,air:0,cx:0,cz:0,cy:0,contact:null};
const BKP_H=13; // how high above the ground at the foot of the ramp the car has to get
// Jeremy's guy: a man in a dark jacket leaning on a black sedan by the cemetery lane, there only while a bag needs dropping
function bkContact(on){if(on&&!BKP.contact){const g=new T.Group(),p=person('#1d1f24','#2a2320');p.position.set(0,0,0);p.rotation.y=BKD.h+PI;g.add(p);const car=carMesh('sedan','#16181c');car.position.set(2.2,0,-1.2);car.rotation.y=BKD.h;g.add(car);g.position.set(BKD.x,ground(BKD.x,BKD.z),BKD.z);world.add(g);BKP.contact=g}
 if(!on&&BKP.contact){world.remove(BKP.contact);BKP.contact=null}}
function bkCarrying(){return BK.out&&BK.loot>0&&!BK.paid&&!BK.lost}
// before the plane jump (made or missed) the DESCO chase is very hard to shake
function bkGrace(){return(S.bkGr||0)>Date.now()}function bkGraceCops(){return(S.bkGr||0)>Date.now()||(BK.gr||0)>Date.now()}
function bkHot(){try{return bkCarrying()&&!BK.pmiss&&!BK.won}catch(e){return false}}
function bkDropOffer(){if(!bkCarrying()||BK.drop)return null;const d=Math.hypot(S.x-BKD.x,S.z-BKD.z);
 if(S.mode=='walk'&&d<4.5||S.mode=='drive'&&S.car&&Math.abs(S.car.v)<4&&d<7)return['Hand the bag to Jeremy’s guy',()=>{dsEvSend('bkg');bkDropped()}];return null}
function bkDropped(nm){if(BK.dropTold)return;BK.dropTold=1;BK.drop=1;try{dsBar()}catch(e){}snd(660,.15);setTimeout(()=>snd(990,.2),150);toastSeq([`${nm?nm+' handed off the bag.':'Bag handed off.'} “Every cop in town is out. The roads are shut.”`,'“Only way out is the Boat Docks. A plane’s coming in low.”','“Floor the armored car off the ramp truck into it. One shot.”'])}
// a few short lines in a row; other messages wait until they're done
function toastSeq(L,each=3200){tLock=performance.now()+L.length*each;L.forEach((m,i)=>setTimeout(()=>{toast(m,each+(i==L.length-1?900:0),1);if(i)snd(880,.08)},i*each))}
// the cargo plane: high wing, four props, T-tail, the back ramp hanging open. Local +z is the nose; the door is at the back.
function planeMesh(){const g=new T.Group(),q=new G(),f=tf(0,0,0,0),B='#8d949a',D='#6f767c',I='#2a2d31';
 q.box(f,0,0,0,4.6,.3,26,D);q.box(f,0,3.9,0,4.6,.3,26,B);for(const s of[-1,1])q.box(f,s*2.15,.3,0,.3,3.6,26,B);q.box(f,0,.31,0,4,.02,25.5,'#3a3d42');
 q.box(f,0,.2,13.6,4.2,3.6,1.4,B);q.box(f,0,.6,14.6,3.4,2.6,1.2,B);q.box(f,0,2.2,15.1,2.8,1.2,.4,'#2a3640');
 q.box(f,0,4.2,1.5,40,.5,4.4,B);for(const x of[-13,-6.5,6.5,13]){q.box(f,x,3.4,3.2,1.2,1.1,4.2,D);const pr=new T.Mesh(new T.CylinderGeometry(1.9,1.9,.06,14),new T.MeshBasicMaterial({color:0x44484d,transparent:true,opacity:.45}));pr.rotation.x=PI/2;pr.position.set(x,3.95,5.4);g.add(pr)}
 q.box(f,0,4.2,-12,.5,7,3.4,B);q.box(f,0,10.8,-12.6,13,.35,2.8,B);
 for(const s of[-1,1])q.box(f,s*2.4,0,-2,.8,.9,5,D);
 // the ramp, lowered, and a lit cargo hold
 const rp=new G();rp.box(tf(0,0,0,0),0,-.15,-2.2,4.2,.15,4.4,'#5d6369');for(let k=0;k<6;k++)rp.box(tf(0,0,0,0),0,0,-.5-k*.7,4,.04,.12,'#3a3d42');const rm=rp.mesh(mat,0);rm.position.set(0,.15,-13);rm.rotation.x=-.42;g.add(rm);
 g.add(q.mesh(mat,0));const L1=new T.PointLight(0xffe2b0,8,16,1.4);L1.position.set(0,3,-6);g.add(L1);
 const tx=sign(g,'ZOAR AIR CARGO',0,0,0,0,7,.8,{bg:B,fg:'#14201a',em:.1});tx.position.set(2.31,2.6,2);tx.rotation.y=PI/2;const t2=sign(g,'ZOAR AIR CARGO',0,0,0,0,7,.8,{bg:B,fg:'#14201a',em:.1});t2.position.set(-2.31,2.6,2);t2.rotation.y=-PI/2;return g}
function bkRampInfo(){if(RAMP.h==null)return null;const s=Math.sin(RAMP.h),c=Math.cos(RAMP.h);return{dx:s,dz:c,lx:RAMP.x+s*RAMP.run/2,lz:RAMP.z+c*RAMP.run/2,ly:(RAMP.g0||ground(RAMP.x,RAMP.z))+RAMP.rise,g0:RAMP.g0||ground(RAMP.x,RAMP.z)}}
function bkPlaneSet(R,sd,yd,pitch){const m=BKP.m;if(!m)return;const h=RAMP.h;m.position.set(R.lx+R.dx*(sd+13),yd,R.lz+R.dz*(sd+13));m.rotation.set(0,h,0);m.rotateX(-(pitch||0));BKP.ds=sd;BKP.dy=yd}
function bkPlaneOff(){if(BKP.m){world.remove(BKP.m);BKP.m=null}BKP.on=0}
function bkPlaneTick(dt){bkContact(bkCarrying()&&!BK.drop);if(BKP.cut){bkCut(dt);return}
 const R=bkRampInfo(),o=S.car;if(!R||!bkCarrying()||!BK.drop||BK.pmiss){if(BKP.on&&!BKP.leaving)bkPlaneOff();if(BKP.leaving)bkLeave(dt,R);return}
 if(BKP.leaving){bkLeave(dt,R);return}
 const mine=S.mode=='drive'&&o&&o.k=='aegis';
 // the armored car is gone: no way onto the plane
 if(!BKP.wreckTold&&DJC.o&&(!cars.includes(DJC.o)||DJC.o.wreck)&&!mine){BKP.wreckTold=1;dsEvSend('bkq');bkMiss('The armored car is wrecked. The plane can’t pick you up: lose the cops and Jeremy’s guy will pay you out.')}
 if(!mine){bkPlaneGhost(R);return}
 const sc=(o.x-R.lx)*R.dx+(o.z-R.lz)*R.dz,lat=Math.abs((o.x-R.lx)*R.dz-(o.z-R.lz)*R.dx);
 // the pass starts once you're lined up on the ramp and close
 if(!BKP.on&&sc>-320&&sc<-5&&lat<40){BKP.on=1;BKP.m=planeMesh();world.add(BKP.m);BKP.air=0;toast('Here comes the plane! Floor it up the ramp!',2600);snd(90,1.2,'sawtooth',.05)}
 if(!BKP.on)return;
 if(!o.air&&sc<-360){bkPlaneOff();return}
 // the door leads the car and comes down to meet it at the top of its jump
 const lead=clamp(-sc*.32+12,4,70),thr=R.g0+BKP_H;let sd=sc+lead,yd=thr+1.2+(lead-4)*.32;
 if(sc>-1&&o.air){BKP.air=1}
 if(BKP.air){const k=clamp((o.y-R.ly)/(thr-R.ly),0,1);sd=sc+lerp(lead,0,k);yd=Math.max(thr-1,o.y+lerp(3,-.2,k))}
 bkPlaneSet(R,sd,yd,0);
 if(BKP.air&&o.air&&o.y>=thr&&lat<8){bkCatch(R);return}
 if(BKP.air&&!o.air){dsEvSend('bkq');bkMiss('Not high enough! The plane pulls up and banks away. You’re on your own: lose the cops and Jeremy’s guy will pay you out.');BKP.leaving=1;BKP.lt=0}}
function bkMiss(msg){if(BK.pmiss)return;BK.pmiss=1;toast(msg,5000);snd(200,.4,'sawtooth',.06);dsBar()}
function bkLeave(dt,R){BKP.lt=(BKP.lt||0)+dt;if(!BKP.m||!R){BKP.leaving=0;return}bkPlaneSet(R,BKP.ds+60*dt*(BKP.lt+1),BKP.dy+12*dt*(1+BKP.lt),.25);if(BKP.lt>6){BKP.leaving=0;bkPlaneOff()}}
// caught: the car rolls up into the hold, the plane climbs away, and everyone in the crew is clear
function bkCatch(R){const o=S.car;BKP.cut=1;BKP.ct=0;BKP.R=R;BKP.o=o;BKP.cx=o.x;BKP.cz=o.z;BKP.cy=o.y;o.v=0;S.mode='cut';snd(90,1.4,'sawtooth',.06);snd(1320,.3);
 try{clearCops()}catch(e){}S.wanted=0;S.search=0;BK.cc=0;hud();crewEv('bkcut',`${(+BKP.ds||0).toFixed(2)}|${(+BKP.dy||0).toFixed(2)}|${o.x.toFixed(2)}|${o.y.toFixed(2)}|${o.z.toFixed(2)}`);toast('You’re in! The ramp comes up behind you.',3000)}
function bkCut(dt){const R=BKP.R,o=BKP.o,m=BKP.m;BKP.ct+=dt;const t=BKP.ct;if(!R||!m||!o){BKP.cut=0;bkDone();return}
 const sd=BKP.ds+t*(42+t*6),yd=BKP.dy+t*t*3.2,pitch=Math.min(.32,t*.12);m.position.set(R.lx+R.dx*(sd+13),yd,R.lz+R.dz*(sd+13));m.rotation.set(0,RAMP.h,0);m.rotateX(-pitch);m.updateMatrixWorld(true);
 // the car settles into the hold
 const inT=Math.min(1,t/.8),hold=new T.Vector3(0,.35,-6-inT*2).applyMatrix4(m.matrixWorld);o.x=lerp(BKP.cx,hold.x,inT);o.z=lerp(BKP.cz,hold.z,inT);o.y=lerp(BKP.cy,hold.y,inT);o.m.position.set(o.x,o.y,o.z);o.m.rotation.set(-pitch,RAMP.h,0);S.x=o.x;S.z=o.z;S.y=o.y;
 // camera: off to the side, watching it go
 const side=new T.Vector3(R.dz,0,-R.dx);cam.position.set(R.lx+side.x*38-R.dx*10,R.ly+8,R.lz+side.z*38-R.dz*10);cam.lookAt(m.position.x,m.position.y+2,m.position.z);
 if(t>5){BKP.cut=0;bkDone()}}
function bkDone(){const o=BKP.o;bkPlaneOff();BKP.ghost=0;if(o&&o.tmp)world.remove(o.m);if(o&&cars.includes(o)){world.remove(o.m);cars.splice(cars.indexOf(o),1)}if(DJC.o===o)DJC.o=null;S.car=null;S.mode='walk';
 // the whole crew meets at the Zoar church lot, spread out a little
 const a=Math.random()*PI*2,r=crewOn()?1.5+Math.random()*2.5:0;S.x=DROP.x+Math.cos(a)*r;S.z=DROP.z+Math.sin(a)*r;S.y=ground(S.x,S.z);try{[S.x,S.z]=hit(S.x,S.z,.5,S.y)}catch(e){}S.yaw=0;S.pitch=0;const nm=BKP.nm||null;BKP.nm=null;bkWin(nm)}
// crewmates who aren't driving: the plane they see is the driver's, from presence
function bkPlaneGhost(R){let pl=null;try{for(const p of crewPeers()){const b=p.presence&&p.presence.bpl;if(Array.isArray(b)&&isFinite(b[0])&&isFinite(b[1])){pl=b;break}}}catch(e){}
 if(pl){if(!BKP.m){BKP.m=planeMesh();world.add(BKP.m)}BKP.on=1;BKP.ghost=1;const sd=isFinite(BKP.ds)&&BKP.ghostT?lerp(BKP.ds,pl[0],.35):pl[0],yd=isFinite(BKP.dy)&&BKP.ghostT?lerp(BKP.dy,pl[1],.35):pl[1];BKP.ghostT=1;bkPlaneSet(R,sd,yd,0)}
 else if(BKP.ghost){bkPlaneOff();BKP.ghost=0;BKP.ghostT=0}}
// a crewmate made the jump: everybody watches the armored car roll into the hold, then everybody ends up at the church
function bkCutRemote(nm,a){if(BKP.cut||BK.won)return;const R=bkRampInfo();if(!R){bkWin(nm);return}const[ds,dy,x,y,z]=String(a).split('|').map(Number);if(![ds,dy,x,y,z].every(isFinite)){bkWin(nm);return}
 if(S.mode=='ride'){try{rideOut(true)}catch(e){}}if(S.mode=='drive'&&S.car){S.car.v=0;S.car=null}if(S.place||S.mode=='in'){try{leave()}catch(e){}S.car=null}
 if(!BKP.m){BKP.m=planeMesh();world.add(BKP.m)}BKP.on=1;BKP.ghost=0;BKP.ghostT=0;BKP.leaving=0;bkPlaneSet(R,ds,dy,0);
 const m=carMesh('aegis','#2b3036');m.position.set(x,y,z);m.rotation.set(0,RAMP.h,0);world.add(m);BKP.o={x,y,z,m,tmp:1};BKP.cx=x;BKP.cy=y;BKP.cz=z;BKP.R=R;BKP.ct=0;BKP.cut=1;BKP.nm=nm;S.mode='cut';
 try{clearCops()}catch(e){}S.wanted=0;S.search=0;BK.cc=0;hud();toast(`${nm} made it! The armored car rolls up into the plane.`,3000);snd(1320,.3)}
// the success screen, on every crew member's game (the driver makes the jump, everybody gets their cut)
function bkWin(nm){if(BK.won)return;BK.won=1;BK.winShow=1;BK.hack=0;try{djDone()}catch(e){}const lost=BK.lost||!(BK.loot>0),amt=lost?0:Math.round(BK.loot);try{clearCops()}catch(e){}S.wanted=0;S.search=0;BK.cc=0;BK.out=0;BK.drop=1;BK.pmiss=0;BKP.leaving=0;
 if(S.mode=='ride'){try{rideOut(true)}catch(e){}}
 if(amt>0){S.money+=amt;S.bkN=(S.bkN|0)+1;S.bkA=amt;save()}BK.loot=0;BK.paid=1;if(dsLead())BK.rob=0;hud();dsBar();
 const crew=crewOn()?[MP.nick,...crewPeers().map(p=>clean(nameOf(p)))]:[MP.nick];snd(660,.2);setTimeout(()=>snd(880,.2),180);setTimeout(()=>snd(1320,.4),360);
 $('heistb').innerHTML=`<div style="text-align:center"><div style="font:900 15px Overpass,Arial;letter-spacing:.2em;color:#8a6a2a">HEIST COMPLETE</div><h2 style="font-size:30px;margin:6px 0">The DESCO Job</h2>
  <p>${nm?`${nm} got the armored car onto the plane.`:'The armored car is in the plane’s belly.'} Zoar Air Cargo climbs out over the Ohio and the sheriff watches it go.</p>
  <div style="font:900 44px Overpass,Arial;color:#2e8b3e;margin:8px 0">${lost?'$0':money(amt)}</div><p style="margin-top:-6px;font-weight:700;opacity:.75">${lost?'You lost your share before the getaway.':'Your cut'}</p>
  <p style="font-size:14px;opacity:.8">Crew: ${crew.map(clean).join(', ')}. Every crew member who kept their share gets the same cut.</p></div><div class="act"><button id="bkwok" class="p">Nice</button></div>`;
 dlg('heist',true);$('bkwok').onclick=()=>{BK.winShow=0;dlg('heist',false)};setTimeout(()=>{BK.won=0},4000)}
//PL_END
// ---- the hillside house off Town Hwy 262: a long gravel drive up to a gravel yard, and a 2-story house with a walk-out garage level dug into the hill
const HH={drive:[[1235.6,-198.3],[1236.6,-180],[1237,-150],[1237,-120],[1236,-100],[1231,-86]],yard:{x:1229,z:-71,r:19,rz:14},house:{x:1222.5,z:-80},rot:.205,clr:{x:1249.4,z:-210.3,r:47},W:11,D:9};
// reshape the hill around the house before the terrain is built: high ground behind and along the west wall, level with the first log floor
// (so the front door steps straight out onto it), sloping down to garage level on the east side and in front (the yard)
function hhPose(){const H=HH.house,r=HH.rot,hd=HH.D/2,fx=Math.sin(r),fz=Math.cos(r);if(HH.y0==null)HH.y0=Math.min(tri(H.x+fx*hd,H.z+fz*hd),tri(H.x,H.z))-.15;return{r,c:Math.cos(r),s:Math.sin(r)}}
function hhSculpt(){const{r,c,s}=hhPose(),H=HH.house,hw=HH.W/2,hd=HH.D/2,lo=HH.y0,hi=HH.y0+2.8,R0=7,R1=18,sm=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
 const i0=Math.max(0,Math.floor((H.x-30-g.x0)/g.dx)),i1=Math.min(g.nx-1,Math.ceil((H.x+30-g.x0)/g.dx)),j0=Math.max(0,Math.floor((H.z-30-g.z0)/g.dx)),j1=Math.min(g.nz-1,Math.ceil((H.z+30-g.z0)/g.dx));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=g.x0+i*g.dx,z=g.z0+j*g.dx,dx=x-H.x,dz=z-H.z,lx=dx*c-dz*s,lz=dx*s+dz*c;
  // distance outside the house's footprint
  const ox=Math.max(0,Math.abs(lx)-hw),oz=Math.max(0,Math.abs(lz)-hd),d=Math.hypot(ox,oz),w=1-sm(R0,R1,d);if(w<=0)continue;
  const east=sm(1,hw+1.5,lx),front=sm(hd-3,hd+1,lz),k=(1-east)*(1-front),target=lo+(hi-lo)*k,k0=j*g.nx+i,cur=HT[k0]/50;
  HT[k0]=Math.round(lerp(cur,target,w)*50)}}
// no trees on the yard, the drive or the house
function hhTreeOK(x,z){const Y=HH.yard;if(((x-Y.x)/(Y.r+3))**2+((z-Y.z)/(Y.rz+3))**2<1)return false;if(Math.hypot(x-HH.house.x,z-HH.house.z)<11)return false;
 for(let i=0;i<HH.drive.length-1;i++){const[a,b]=HH.drive[i],[c,d]=HH.drive[i+1],dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/L));if(Math.hypot(a+t*dx-x,b+t*dz-z)<4)return false}
 try{if(Math.hypot(x-YSA.x,z-YSA.z)<YSA.clr)return false}catch(e){}return true}
function hhBuild(){const q=new G(),pv=new G(),gravel='#b7ad99',side='#6c6661',trim='#ece9e2',roof='#4a4c50',win='#2b3742',con='#8c8a85';
 // gravel drive and yard
 strip(pv,HH.drive,3.8,gravel,.16);{const P=[];for(let i=0;i<28;i++){const a=i/28*Math.PI*2,k=1+.06*Math.sin(a*3);P.push(HH.yard.x+Math.cos(a)*HH.yard.r*k,HH.yard.z+Math.sin(a)*HH.yard.rz*k)}drape(pv,P,gravel,.15)}
 world.add(pv.mesh(areaMat,0));
 // wooden posts where the drive leaves the road, like the real one
 for(const[px,pz]of[[1232.2,-194],[1240.6,-191.5]]){const y=tri(px,pz);q.box(tf(px,y-.2,pz,0),0,0,0,.22,1.6,.22,'#5b4634');q.box(tf(px,y-.2,pz,0),0,1.25,.12,.18,.12,.02,'#ecebe6')}
 // the house: front (garage doors) faces the yard, downhill
 const H=HH.house,r=HH.rot,hw=HH.W/2,hd=HH.D/2;
 hhPose();const y0=HH.y0,F=tf(H.x,y0,H.z,r),B=(x,y,z,w,h,d,c)=>q.box(F,x,y,z,w,h,d,c);
 // walk-out level: block foundation on the sides and back, siding across the exposed front
 B(0,-2,0,HH.W,4.8,HH.D,con);for(let k=1;k<6;k++)B(0,k*.46,hd+.005,HH.W,.02,.01,'#7d7b77');
 for(const x of[-2.6,2.6]){B(x,0,hd+.02,2.6,2.25,.06,trim);for(let k=1;k<4;k++)B(x,k*.56,hd+.06,2.5,.03,.02,'#cfccc4')}B(0,2.25,hd+.03,HH.W,.12,.05,trim);
 // two stories above
 // log walls: stacked round logs with dark chinking between them, shades varying log to log
 B(0,2.8,0,HH.W,5.4,HH.D,'#2e1d10');const LOG=['#6b4428','#5c3920','#76492a','#634026','#57361e','#704629'];
 for(let i=0,y=2.82;y<8.18;i++,y+=.27){const c=LOG[(i*7+3)%LOG.length],c2=LOG[(i*5+1)%LOG.length];B(0,y,hd+.03,HH.W+.36,.23,.08,c);B(0,y,-hd-.03,HH.W+.36,.23,.08,c2);B(hw+.03,y,0,.08,.23,HH.D+.36,c2);B(-hw-.03,y,0,.08,.23,HH.D+.36,c);
  if(i%3==0)for(const[x,z]of[[-3.1,hd+.075],[2.4,-hd-.075]])B(x,y+.08,z,.07,.07,.01,'#2a1a0e')}
 B(0,2.8,0,HH.W+.4,.12,HH.D+.4,con);
 const winAt=(x,y,face)=>{if(face=='f'||face=='b'){const z=(face=='f'?1:-1)*(hd+.09);B(x,y,z,1.1,1.3,.05,trim);B(x,y+.08,z+(face=='f'?.02:-.02),.94,1.14,.04,win)}else{const xx=(face=='r'?1:-1)*(hw+.09);B(xx,y,0+x,.05,1.3,1.1,trim);B(xx+(face=='r'?.02:-.02),y+.08,x,.04,1.14,.94,win)}};
 for(const x of[-3.6,-1.2,1.2,3.6]){winAt(x,3.6,'f');winAt(x,6.3,'f')}for(const x of[-3.6,3.6]){winAt(x,3.6,'b');winAt(x,6.3,'b')}for(const x of[-2.2,2.2]){winAt(x,3.6,'l');winAt(x,6.3,'l');winAt(x,3.6,'r');winAt(x,6.3,'r')}
 // the front door is up the hill, on the back wall, with a small stoop
 B(0,2.8,-hd-.09,1.1,2.2,.06,trim);B(0,2.85,-hd-.12,.92,2.05,.04,'#f4f2ec');B(0,2.6,-hd-1,2.2,.22,1.8,con);
 // gable roof, ridge running side to side
 const P=(x,y,z)=>F(x,y,z),ry=8.2,pk=10.3,ox=hw+.45,oz=hd+.55;
 q.quad(P(-ox,ry,oz),P(ox,ry,oz),P(ox,pk,0),P(-ox,pk,0),roof);q.quad(P(ox,ry,-oz),P(-ox,ry,-oz),P(-ox,pk,0),P(ox,pk,0),roof);
 for(const s of[-1,1])q.tri(P(s*(hw+.07),ry,hd),P(s*(hw+.07),ry,-hd),P(s*(hw+.07),pk-.15,0),'#5c3920');
 world.add(q.mesh(mat));
 addOBB(H.x,H.z,r,hw,hd,y0-3,y0+pk);
 // the family's vehicles, parked off the east side of the house and along the drive like in the photo
 {const c=Math.cos(r),sn=Math.sin(r),at=(lx,lz)=>[H.x+lx*c+lz*sn,H.z-lx*sn+lz*c],nose=Math.atan2(-c,sn);
  for(const[k,col,lx,lz,h]of[['pickup','#7b1e1e',10.5,-4.5,nose],['van','#e8e6e0',10.8,5.6,nose]]){const[x,z]=at(lx,lz);try{const o=addCar(k,col,x,z,h,0);o.hh=1}catch(e){}}}}
//HH_END
// ---- the mansion at the end of Valley View Drive: 3 stories, a paved drive and forecourt on its west side, a pool to the north, and a guest house east of the pool
const MAN={x:428,z:-602,W:24,D:15,rot:-.28,L:60.5,pad:[398,-640,458,-578],gone:[[422,-572],[425,-552],[396,-549],[427,-532],[392,-519],[418,-492],[390,-503]],
 drive:[[409.3,-580.5],[413,-584],[418,-586]],court:[410,-592,446,-578],pool:{x:426,z:-622,w:14,d:7},deck:[414,-633,439,-610],guest:{x:447,z:-622,w:9,d:7.5}};
// level the ground under the house, forecourt, pool and guest house, blending back into the hill around them
function manSculpt(){const[x0,z0,x1,z1]=MAN.pad,B=14,sm=t=>t*t*(3-2*t);
 const i0=Math.max(0,Math.floor((x0-B-g.x0)/g.dx)),i1=Math.min(g.nx-1,Math.ceil((x1+B-g.x0)/g.dx)),j0=Math.max(0,Math.floor((z0-B-g.z0)/g.dx)),j1=Math.min(g.nz-1,Math.ceil((z1+B-g.z0)/g.dx));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=g.x0+i*g.dx,z=g.z0+j*g.dx,d=Math.hypot(Math.max(0,x0-x,x-x1),Math.max(0,z0-z,z-z1)),w=1-sm(Math.min(1,d/B));if(w<=0)continue;const k=j*g.nx+i;HT[k]=Math.round(lerp(HT[k]/50,MAN.L,w)*50)}}
function manTreeOK(x,z){const[x0,z0,x1,z1]=MAN.pad;if(x>x0-3&&x<x1+3&&z>z0-3&&z<z1+3)return false;for(let i=0;i<MAN.drive.length-1;i++){const[a,b]=MAN.drive[i],[c,d]=MAN.drive[i+1],dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/L));if(Math.hypot(a+t*dx-x,b+t*dz-z)<4)return false}return true}
function manBuild(){const q=new G(),pv=new G(),pave='#cfc9bd',deckc='#e4ddcf',wall='#efe9dd',trim='#ffffff',roof='#3e4247',win='#2a3946',stone='#b9b2a4',y=MAN.L;
 const R=(a,b,c,d)=>[a,b,c,b,c,d,a,d];
 strip(pv,MAN.drive,4.4,'#5a5c5e',.14);drape(pv,R(...MAN.court),'#5a5c5e',.12);drape(pv,R(...MAN.deck),deckc,.12);
 {const P=MAN.pool;drape(pv,R(P.x-P.w/2,P.z-P.d/2,P.x+P.w/2,P.z+P.d/2),'#3aa6d8',.16)}
 world.add(pv.mesh(areaMat,0));
 // the house, after the real one: grey stucco, white trim, front (garage + doors) facing south, turned a little west
 const r=MAN.rot,F=tf(MAN.x,y-.3,MAN.z,r),B=(x,yy,z,w,h,d,c)=>q.box(F,x,yy,z,w,h,d,c),P=(x,yy,z)=>F(x,yy,z),hw=MAN.W/2,hd=MAN.D/2,E=9.6,st='#b9b5ad',st2='#a9a59d',wh='#f4f3ef',gl='#5d7f97',rf='#5a5d61';
 B(0,0,0,MAN.W,E,MAN.D,st);for(const yy of[3.2,6.4])B(0,yy,0,MAN.W+.06,.12,MAN.D+.06,st2);
 const mwin=(x,yy,z,w,h,face=1)=>{B(x,yy,z+face*.04,w+.24,h+.24,.06,wh);B(x,yy+.12,z+face*.08,w,h,.04,gl);const n=Math.max(1,Math.round(w/.9));for(let k=1;k<n;k++)B(x-w/2+k*w/n,yy+.12,z+face*.1,.06,h,.03,wh)};
 const sw=(x,yy,z,w,h,face)=>{B(x+face*.04,yy,z,.06,h+.24,w+.24,wh);B(x+face*.08,yy+.12,z,.04,h,w,gl)};
 // centre bay: stands forward, tall stacked windows with an arched top, big white garage door below
 B(0,0,hd+.6,6.4,E+.8,1.2,st);
 B(0,0,hd+1.22,4.8,2.75,.06,wh);for(let k=1;k<4;k++)B(0,k*.68,hd+1.26,4.7,.04,.02,'#d9d7d1');B(0,2.75,hd+1.22,5.2,.35,.08,wh);
 mwin(0,3.7,hd+1.2,3.6,1.9);mwin(0,6.6,hd+1.2,3.6,1.9);mwin(0,9.1,hd+1.2,3.4,1.2);B(0,10.4,hd+1.32,2.6,.5,.04,gl);B(0,10.4,hd+1.28,2.9,.62,.03,wh);B(0,10.9,hd+1.33,1.6,.35,.04,gl);
 // west part: french doors at ground, wide windows above
 B(-6.4,0,hd+.03,2.4,2.5,.06,wh);for(const x of[-7,-5.8])B(x,.08,hd+.07,1.05,2.3,.04,'#9c6a3a');mwin(-6.4,3.7,hd,3.4,1.8);mwin(-6.6,6.9,hd,2.8,1.6);
 // east part: a side door, then the covered upper porch at the southeast corner
 B(3.9,0,hd+.03,1,2.3,.06,wh);mwin(6.8,.9,hd,1,1.2);mwin(5.2,3.7,hd,1.6,1.6);
 B(9.4,3.2,hd+1.6,5,.25,3.2,st2);for(const x of[7.1,11.7])B(x,3.45,hd+3,.3,3,.3,st);B(9.4,6.45,hd+1.6,5.4,.25,3.6,st2);B(9.4,3.45,hd+3.1,4.6,1,.1,st);
 for(const x of[-hw+2,-hw+6])for(const yy of[3.7,6.9])mwin(x,yy,-hd,2.2,1.6,-1);for(const x of[2,6.5,10])for(const yy of[3.7,6.9])mwin(x,yy,-hd,2,1.6,-1);
 for(const z of[-3.5,3])for(const yy of[3.7,6.9])sw(hw,yy,z,2,1.6,1);sw(-hw,3.7,3.2,1.4,1.6,-1);
 // outside staircase at the southeast corner, climbing to the upper porch
 for(let k=0;k<12;k++){const t=k/12;B(hw+1.1,t*3.2,hd+5-t*4.6,2,3.2/12+.02,.42,'#9b968c')}for(const s of[-1,1])q.quad(P(hw+1.1+s*1.05,0,hd+5.2),P(hw+1.1+s*1.05,0,hd+.4),P(hw+1.1+s*1.05,4.1,hd+.4),P(hw+1.1+s*1.05,.9,hd+5.2),'#c8c3b8');
 B(hw+1.1,3.2,hd-.4,2.2,.2,1.8,'#9b968c');
 // the tall chimney stack on the west end
 B(-hw-.7,0,-1.2,1.8,13.6,2.6,st);B(-hw-.7,13.6,-1.2,2.1,.35,2.9,wh);B(-hw-.7,10.6,-1.2,1.86,.12,2.66,st2);
 // roofs: main gable running east-west, a tall front gable over the centre bay, lower roof over the east porch
 const ox=hw+.5,oz=hd+.5,rk=12.4;B(0,E,0,MAN.W+.8,.2,MAN.D+.8,wh);
 q.quad(P(-ox,E+.2,oz),P(ox,E+.2,oz),P(ox,rk,0),P(-ox,rk,0),rf);q.quad(P(ox,E+.2,-oz),P(-ox,E+.2,-oz),P(-ox,rk,0),P(ox,rk,0),rf);for(const s of[-1,1])q.tri(P(s*hw,E+.2,hd),P(s*hw,E+.2,-hd),P(s*hw,rk-.1,0),st);
 const fz=hd+1.4,fp=13.4;q.quad(P(-3.6,E+.6,fz),P(0,fp,fz),P(0,fp,0),P(-3.6,E+.6,0),rf);q.quad(P(0,fp,fz),P(3.6,E+.6,fz),P(3.6,E+.6,0),P(0,fp,0),rf);q.tri(P(-3.2,E+.8,hd+1.2),P(3.2,E+.8,hd+1.2),P(0,fp-.3,hd+1.2),st);
 for(let k=0;k<12;k++){const t=k/12,t2=(k+1)/12,h=fp-E-.6;q.quad(P(-3.6*(1-t),E+.6+h*t,fz+.02),P(-3.6*(1-t2),E+.6+h*t2,fz+.02),P(-3.6*(1-t2),E+.75+h*t2,fz+.02),P(-3.6*(1-t),E+.75+h*t,fz+.02),wh);q.quad(P(3.6*(1-t2),E+.6+h*t2,fz+.02),P(3.6*(1-t),E+.6+h*t,fz+.02),P(3.6*(1-t),E+.75+h*t,fz+.02),P(3.6*(1-t2),E+.75+h*t2,fz+.02),wh)}
 q.quad(P(6.6,6.7,hd+3.6),P(12.2,6.7,hd+3.6),P(12.2,7.9,hd),P(6.6,7.9,hd),rf);
 // shrubs along the front, two tall evergreens by the stairs
 for(const[x,zz,s]of[[-10.5,hd+1.2,1.3],[-8.6,hd+1.3,1.1],[-11.6,hd-2,1.4],[8,hd+.9,.9],[hw+2.9,hd+3,1.1]]){const[wx,,wz]=P(x,0,zz),wy=tri(wx,wz);q.box(tf(wx,wy,wz,0),0,0,0,s*1.6,s*1.3,s*1.6,'#8a4a3a')}
 for(const[x,zz]of[[hw+3.6,hd-1],[hw+4.4,hd+2.5]]){const[wx,,wz]=P(x,0,zz),wy=tri(wx,wz);q.box(tf(wx,wy,wz,0),0,0,0,1.1,4.2,1.1,'#2f5a33');q.box(tf(wx,wy,wz,0),0,4.2,0,.7,1.4,.7,'#2f5a33')}
 // pool: a stone coping around the water, loungers on the deck
 {const P=MAN.pool,yy=tri(P.x,P.z);const C=tf(P.x,yy,P.z,0);for(const s of[-1,1]){q.box(C,0,0,s*(P.d/2+.2),P.w+.8,.22,.4,stone);q.box(C,s*(P.w/2+.2),0,0,.4,.22,P.d,stone)}
  for(let i=0;i<4;i++){const lx=P.x-5+i*3.2,lz=P.z+P.d/2+2,ly=tri(lx,lz);q.box(tf(lx,ly,lz,0),0,.25,0,.8,.12,1.9,'#f4f2ec');q.box(tf(lx,ly,lz,0),0,.37,-.75,.8,.5,.12,'#f4f2ec')}}
 // guest house east of the pool
 {const Gh=MAN.guest,gy=tri(Gh.x,Gh.z)-.3,F2=tf(Gh.x,gy,Gh.z,0),B2=(x,yy,z,w,h,d,c)=>q.box(F2,x,yy,z,w,h,d,c),ghw=Gh.w/2,ghd=Gh.d/2;
  B2(0,0,0,Gh.w,.5,Gh.d,stone);B2(0,.5,0,Gh.w,3,Gh.d,wall);B2(0,3.5,0,Gh.w+.2,.18,Gh.d+.2,trim);
  B2(-ghw-.04,.6,0,.06,2.3,1.1,trim);B2(-ghw-.07,.65,0,.04,2.2,.95,'#3a2a1c');
  for(const z of[-2.2,2.2])B2(-ghw-.05,1.3,z,.05,1.4,1.2,win);for(const x of[-2.5,0,2.5])for(const s of[-1,1])B2(x,1.3,s*(ghd+.05),1.2,1.4,.05,win);
  const P=(x,yy,z)=>F2(x,yy,z);q.quad(P(-ghw-.4,3.68,ghd+.4),P(ghw+.4,3.68,ghd+.4),P(ghw+.4,5.4,0),P(-ghw-.4,5.4,0),roof);q.quad(P(ghw+.4,3.68,-ghd-.4),P(-ghw-.4,3.68,-ghd-.4),P(-ghw-.4,5.4,0),P(ghw+.4,5.4,0),roof);
  for(const s of[-1,1])q.tri(P(s*ghw,3.68,ghd),P(s*ghw,3.68,-ghd),P(s*ghw,5.3,0),wall);
  addOBB(Gh.x,Gh.z,0,ghw,ghd,gy-2,gy+6)}
 world.add(q.mesh(mat));
 addOBB(MAN.x,MAN.z,r,hw,hd,y-3,y+14);{const[a,,b]=P(0,0,hd+.6);addOBB(a,b,r,3.2,.6,y-3,y+11)}{const[a,,b]=P(-hw-.7,0,-1.2);addOBB(a,b,r,.9,1.3,y-3,y+14)}}
//MAN_END
function buyUI(c){let col=PAINT[0][1];const draw=()=>{$('menub').innerHTML=`<h2>${KINDS[c.k].n[0].toUpperCase()+KINDS[c.k].n.slice(1)}</h2><p>$${c.price.toLocaleString()}. ${{sedan:'Easy on gas, easy to park.',van:'Room for the whole team.',pickup:'Tough and dependable.',suv:'Big, comfy, sits up high.',muscle:'Loud and quick off the line.',sport:'Quick, and it handles.',kestrel:'The fastest car in Coal Grove, and the quickest off the line. Grips harder than anything else on the lot.',bnw:'A boxy late-80s touring coupe. Just as quick off the line as the Gorche, a hair slower flat out, and the best-handling car in town: it slides into turns easily and holds a drift without spinning out.',hellbird:'Wide, loud and brutally fast: the quickest car in the Tri-State flat out and off the line, about 5 mph faster than the Gorche. It’s heavy, so the tail steps out if you’re rough with it.',moto:'Nearly as quick as the sports car on pavement, but it bogs down on grass and dirt.',dirt:'Slow on pavement, but it flies across yards, fields and hillsides.'}[c.k]||''} You have ${money(S.money)}.</p><p style="font-weight:700;margin-top:12px">Pick a color</p><div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px">${PAINT.map(([n,h])=>`<button class="sw" data-c="${h}" aria-label="${n}" title="${n}" style="height:48px;border-radius:9px;background:${h};box-shadow:${h==col?'0 0 0 3px #14201a,0 0 0 6px #ffc61a':'inset 0 0 0 1px #0003'}"></button>`).join('')}</div><p style="margin-top:10px">${PAINT.find(p=>p[1]==col)[0]}. It goes in your garage: tap <b>My cars</b> anytime to spawn it beside you.</p><div class="act"><button id="ox">Never mind</button><button id="ok" class="p">Buy for $${c.price.toLocaleString()}</button></div>`;
  $('menub').querySelectorAll('.sw').forEach(b=>b.onclick=()=>{col=b.dataset.c;draw()});$('ox').onclick=()=>dlg('menu',false);
  $('ok').onclick=()=>{if(S.money<c.price){toast(`You need ${money(c.price-S.money)} more. Try a heist or a pizza run.`,3500);return}S.money-=c.price;save();
   const old=cars.find(o=>o.mine);if(old){world.remove(old.m);cars.splice(cars.indexOf(old),1)}
   const yp=c.ys?ysPark():null,[x,z]=c.bs?[c.bs.px,c.bs.pz]:yp?[yp[0],yp[1]]:LP(-4,-4),o=addCar(c.k,col,x,z,c.bs?-PI/2:yp?yp[2]:Math.atan2(-LOT.dz,LOT.dx),1);o.fuel=100;garage.unshift({k:c.k,c:col});saveGarage();try{localStorage.gtaCar=JSON.stringify({k:c.k,c:col})}catch(e){}
   world.remove(c.m);world.remove(c.tag);world.remove(c.tagBack);cars.splice(cars.indexOf(c),1);setTimeout(()=>c.bs?bikeStock(c.bs.i):c.ys?hbStock():stock(c.slot,c.k,c.price,SALE[c.slot][2]),20000);
   dlg('menu',false);hud();snd(990,.2);snd(1320,.3);toast(`It’s yours! Full tank, parked right behind you. Tap My cars to call it anytime.`,4500)}};
 draw();dlg('menu',true)}
// ---- sheriff: wanted level, pursuit, roadblocks, arrests
const cops=[];S.wanted=0;S.evade=0;let rbT=0,sirenT=0,copSpawnT=0;
function copMesh(){const g=carMesh('sedan','#f2f2f0'),q=new G(),f=tf(0,0,0,0);q.box(f,0,.42,0,1.84,.34,2.2,'#1b1b1d');q.box(f,0,1.36,-.2,1.2,.16,.36,'#333');const lb=new G();lb.box(f,-.32,1.52,-.2,.5,.16,.32,'#ff2a2a');lb.box(f,.32,1.52,-.2,.5,.16,.32,'#2a5bff');const lm=new T.MeshBasicMaterial({vertexColors:true}),L1=lb.mesh(lm,0);g.add(q.mesh(mat,0),L1);g.userData.lights=L1;const tx=sign(g,'SHERIFF',0,.62,0,PI/2,1.6,.3,{bg:'#f2f2f0',fg:'#14201a',em:.2});tx.position.set(.93,.62,0);tx.rotation.y=PI/2;const t2=sign(g,'SHERIFF',0,.62,0,-PI/2,1.6,.3,{bg:'#f2f2f0',fg:'#14201a',em:.2});t2.position.set(-.93,.62,0);t2.rotation.y=-PI/2;return g}
function setWanted(n,why){n=clamp(n,0,4);if(n>0&&(n>S.wanted||!S.spotted)){S.search=0;S.lsT=0;S.spotted=0;S.respT=0;S.seen=false;S.seeT=0;S.lkx=S.x;S.lkz=S.z}if(n>S.wanted){S.wanted=n;S.evade=0;toast((why?why+' ':'')+'The sheriff is coming!',3200);snd(700,.3,'sawtooth',.06);setTimeout(()=>snd(520,.3,'sawtooth',.06),300)}hud()}
// deputies see you within 140 m (40 m for a parked roadblock) unless a building is in the way; while they're searching, only within 70 m. Up close they always see you.
const SEARCH_T=[0,12,18,25,32];
{const st=document.createElement('style');st.textContent='.wblink{animation:wblink .9s steps(1) infinite}@keyframes wblink{50%{opacity:.15}}';document.head.appendChild(st)}
function copSees(c){const dx=S.x-c.x,dz=S.z-c.z,d=Math.hypot(dx,dz);if(d<15)return true;const R=c.block?40:S.search?85:140;if(d>R)return false;const y=(S.car?S.car.y:S.y)+1.2,n=Math.ceil(d/1.5);for(let i=1;i<n;i++){const k=i/n;if(hit(c.x+dx*k,c.z+dz*k,.05,y)[2])return false}return true}
function spawnCop(){let best=null;for(let t=0;t<40;t++){const a=Math.random()*PI*2,r=S.spotted?200+Math.random()*90:120+Math.random()*80,x=S.x+Math.sin(a)*r,z=S.z+Math.cos(a)*r;if(x<g.x0+40||z<g.z0+40||x>g.x0+(g.nx-1)*g.dx-40||z>g.z0+(g.nz-1)*g.dx-40)continue;const n=nearRoad(x,z);if(!n||n[1]>2)continue;const[ax,az,bx,bz]=n[0],[,u]=segD(x,z,ax,az,bx,bz),px=lerp(ax,bx,u),pz=lerp(az,bz,u);if(tri(px,pz)<1)continue;if(cars.concat(traffic).some(o=>o.x!=null&&Math.hypot(o.x-px,o.z-pz)<6))continue;best=[px,pz];break}
 if(!best)return;const m=copMesh();world.add(m);const c={k:'sedan',m,x:best[0],z:best[1],y:ground(...best),h:Math.atan2(S.x-best[0],S.z-best[1]),v:0,stuck:0,rev:0,cop:1};cops.push(c);place(c)}
function roadblock(){const c=S.car;if(!c||Math.abs(c.v)<8)return;const s1=Math.sin(c.h),c1=Math.cos(c.h),X=c.x+s1*140,Z=c.z+c1*140,n=nearRoad(X,Z);if(!n||n[1]>3)return;const[ax,az,bx,bz,w]=n[0],[,u]=segD(X,Z,ax,az,bx,bz),px=lerp(ax,bx,u),pz=lerp(az,bz,u),rh=Math.atan2(bx-ax,bz-az)+PI/2,nx=Math.sin(rh),nz=Math.cos(rh);
 for(const o of[-1.6,1.6]){const m=copMesh();world.add(m);const r={k:'sedan',m,x:px+nx*o*1.4,z:pz+nz*o*1.4,y:0,h:rh+(o>0?.25:-.25),v:0,cop:1,block:1,life:40};r.y=ground(r.x,r.z);cops.push(r);place(r)}toast('Roadblock ahead!',2200)}
function clearCops(){S.search=0;S.lsT=0;S.spotted=0;S.respT=0;S.seen=false;S.seeT=0;for(const c of cops)world.remove(c.m);cops.length=0;S.wanted=0;S.evade=0;hud()}
function arrest(){const dsF=(()=>{try{return dsJobLive()}catch(e){return false}})();if(dsF)BK.failing=1;try{dsLose('The sheriff took the bag.')}catch(e){}try{if(typeof bfOnBarge=='function'&&BF.on&&bfOnBarge()){S.bust=0;BF.cgHold=0;return}}catch(e){}try{if(BF.on){const m=crewMember();if(BF.towing||BF.tow===MP.sid)bfDropTow();bfClean();if(crewOn())crewEv('bff',m?'b':1);setTimeout(()=>toast(m?'You got busted, so the barge job fell apart for your whole crew.':'The barge job fell apart. Your setups are still good: try it again another night.',5000),3500)}}catch(e){}try{if(S.evid){S.evid=0;S.evc=0;realSave();setTimeout(()=>toast('The sheriff took McGuire’s bag. It’s going back in the evidence locker.',4000),2600)}cornFail('You got busted.')}catch(e){}const onJob=S.hLoot>0&&H.job,hw=(!!S.hw||onJob)&&!S.crimeOther,took=hw?'':gearConfiscate(),fine=hw?0:Math.min(2000,Math.max(Math.min(S.money,20),Math.round(S.money*.2)));S.money-=fine;S.heistCash=0;S.hLoot=0;S.hot=0;try{if(onJob){H.van=1;H.drill=1;H.dhot=0;H.cs=H.cs.map(()=>1);heistSave();try{invEnd();respClear()}catch(e){}setTimeout(()=>{if(H.job&&!VAN.o)vanSpawn()},800)}else if(H.dhot){H.drill=0;H.dhot=0;heistSave()}}catch(e){}if(TRK)TRK.alarmT=0;if(S.drugs){S.drugs=0;drugSave()}if(S.rdrugs){S.rdrugs=0;realSave()}save();if(S.mode=='drive'){const o=S.car;o.v=0;S.mode='walk';S.car=null}if(S.mode=='train')S.mode='walk';if(S.mode=='ride'){S.mode='walk';S.ride=null}clearCops();
 S.x=-252;S.z=-108;S.y=ground(S.x,S.z);[S.x,S.z]=hit(S.x,S.z,.5,S.y);S.yaw=PI;S.pitch=0;for(let i=0;i<3;i++)setTimeout(()=>snd(600,.2,'square',.05),i*260);
 $('heistb').innerHTML=`<h2>Busted</h2><p>${onJob&&hw?'The Lawrence County Sheriff caught you, but they couldn’t pin the job on you, so there’s no fine and you keep your gear. The money from the job is gone. Your setups are still done, so you only have to pull the break-in again: the van is back at your place and Jeremy slipped you another drill.':hw?'The Lawrence County Sheriff caught you, but they couldn’t pin the job on you, so there’s no fine and you keep your gear. Anything you were carrying from the job is gone.'+(H.job?' Pick it back up from your planning board or talk to Jeremy.':''):`The Lawrence County Sheriff caught you and fined you ${money(fine)}.`}${took} You’re out front of the Village Hall.</p><div class="act"><button id="hgo" class="p">Okay</button></div>`;dlg('heist',true);$('hgo').onclick=()=>dlg('heist',false);hud();if(dsF)bkFailMine('b')}
let siren=null,sg=null;function sirenOn(v){if(!AC)return;if(!siren){try{siren=AC.createOscillator();siren.type='square';const lp=AC.createBiquadFilter();lp.frequency.value=1800;sg=AC.createGain();sg.gain.value=0;siren.connect(lp).connect(sg).connect(AC.destination);siren.start()}catch(e){return}}sg.gain.value=v;siren.frequency.value=650+Math.sin(performance.now()*.006)*170}

// road graph so deputies follow real streets
let NAV=null;function navBuild(){const id=new Map(),P=[],A=[],grid=new Map(),k=(x,z)=>Math.round(x*2)+','+Math.round(z*2);
 const node=(x,z)=>{const q=k(x,z);let i=id.get(q);if(i==null){i=A.length;id.set(q,i);P.push(x,z);A.push([]);const g=key(Math.floor(x/30)+500,Math.floor(z/30)+500);grid.has(g)?grid.get(g).push(i):grid.set(g,[i])}return i};
 for(const r of D.roads){if(r.t=='pedestrian')continue;const[q]=resample(r.p,12);let pv=-1;for(const[x,z]of q){const i=node(x,z);if(pv>=0&&pv!=i){const d=Math.hypot(P[2*i]-P[2*pv],P[2*i+1]-P[2*pv+1]);A[pv].push(i,d);A[i].push(pv,d)}pv=i}}
 NAV={P,A,grid}}
function navNear(x,z){const{P,grid}=NAV;let b=-1,bd=1e9;for(let r=0;r<4&&b<0;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const l=grid.get(key(Math.floor(x/30)+500+i,Math.floor(z/30)+500+j));if(l)for(const n of l){const d=Math.hypot(P[2*n]-x,P[2*n+1]-z);if(d<bd){bd=d;b=n}}}return b}
function navPath(a,b){const{P,A}=NAV,N=A.length,gS=new Float64Array(N).fill(1e18),pr=new Int32Array(N).fill(-1),h=[],bx=P[2*b],bz=P[2*b+1];gS[a]=0;h.push([0,a]);let it=0;
 const push=e=>{h.push(e);let i=h.length-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){const L=2*i+1,R=L+1;let m=i;if(L<h.length&&h[L][0]<h[m][0])m=L;if(R<h.length&&h[R][0]<h[m][0])m=R;if(m==i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return t};
 h.length=0;push([0,a]);while(h.length&&it++<40000){const[,u]=pop();if(u==b)break;const e=A[u];for(let j=0;j<e.length;j+=2){const v=e[j],nd=gS[u]+e[j+1];if(nd<gS[v]){gS[v]=nd;pr[v]=u;push([nd+Math.hypot(P[2*v]-bx,P[2*v+1]-bz),v])}}}
 if(pr[b]<0&&a!=b)return null;const out=[];for(let v=b;v>=0&&v!=a;v=pr[v])out.push(v);return out.reverse()}
function police(dt){if(S.mode=='title')return;try{if(rideDelegated()){sirenOn(0);return}}catch(e){}try{if(bkChaseSlave(dt))return}catch(e){console.warn('crew chase',e)}if(!NAV)navBuild();if(!S.wanted){try{if(BK.out){if(BK.loot>0&&S.mode!='in'&&BK.drop&&BK.pmiss)dsPay();else if(!(BK.loot>0)){BK.out=0;dsBar()}}}catch(e){}S.hw=0;S.crimeOther=0;try{if(H.dhot){H.dhot=0;heistSave();toast('You got away with the drill.',2600)}}catch(e){}}S.ramCD=Math.max(0,(S.ramCD||0)-dt);
 if(S.wanted>0){const hot=bkHot(),want=S.wanted+(S.wanted>=3?1:0)+(hot?2:0);copSpawnT-=dt;if(cops.filter(c=>!c.block).length<want&&copSpawnT<=0){spawnCop();copSpawnT=hot?1.5:4;if(S.wanted>=4&&!cops.some(c=>c.int)){const nc=cops[cops.length-1];if(nc&&!nc.block)makeInterceptor(nc)}}
  if(!S.search&&S.wanted>=2&&S.mode=='drive'){rbT-=dt;if(rbT<=0){roadblock();rbT=S.wanted>=3?18:30}}
  S.seeT=(S.seeT||0)-dt;if(S.seeT<=0){S.seeT=.25;S.seen=S.mode!='in'&&(cops.some(copSees)||(typeof cgSees=='function'&&cgSees()));if(!S.seen){const BT=bkChaseTargets();if(BT&&BT.some(t=>!t.me&&cops.some(c=>copSeesAt(c,t.x,t.z,t.y))))S.seen=true}}
  // track which way you're heading, so a search starts out in that direction
  {const vx=(S.x-(S.ppx??S.x))/Math.max(dt,1e-3),vz=(S.z-(S.ppz??S.z))/Math.max(dt,1e-3);if(Math.hypot(vx,vz)<80){S.pvx=lerp(S.pvx||0,vx,.1);S.pvz=lerp(S.pvz||0,vz,.1)}S.ppx=S.x;S.ppz=S.z}
  if(S.seen){S.spotted=1;S.lkx=S.x;S.lkz=S.z;S.lkvx=S.pvx||0;S.lkvz=S.pvz||0;S.lsT=0;if(S.search){S.search=0;toast('They spotted you!',1800);snd(700,.2,'sawtooth',.05);hud()}}
  else if(!S.spotted){S.respT=(S.respT||0)+dt;S.lkx=S.x;S.lkz=S.z;S.lkvx=S.pvx||0;S.lkvz=S.pvz||0;if(S.respT>30){S.spotted=1;S.lsT=99}} // responding: dispatch knows where you are
  else{S.lsT=(S.lsT||0)+dt;if(!S.search&&S.lsT>(bkHot()?25:10)){S.search=1;S.srT=0;for(const c of cops)c.sp=null;toast('They lost sight of you. Stay out of view.',2400);hud()}}
  if(S.mode=='in'){S.lsT=0;S.search=0;S.spotted=1;const e=ents.find(e=>e.id==S.place);S.inStage=e?[e.ox+e.nx*6,e.oz+e.nz*6,e.nz,-e.nx]:null}else S.inStage=null;
  if(S.search){S.srT+=dt;if(bkHot())S.srT=Math.min(S.srT,8);if(S.srT>SEARCH_T[S.wanted]){clearCops();S.search=0;S.lsT=0;toast('The sheriff gave up the search. You’re in the clear.',3500);snd(880,.2);return}}
  let near=1e9;let tx=S.x+(S.car?Math.sin(S.car.h)*S.car.v*.5:0),tz=S.z+(S.car?Math.cos(S.car.h)*S.car.v*.5:0);{let wet=false;try{wet=(typeof bfOnBarge=='function'&&bfOnBarge())||(S.car&&isBoat(S.car))||copWet(tx,tz)}catch(e){}if(wet){S.shoreT=(S.shoreT||0)-dt;if(S.shoreT<=0||!S.shore){S.shoreT=1.5;const n=navShore(tx,tz);S.shore=n>=0?[NAV.P[2*n],NAV.P[2*n+1]]:null}if(S.shore){tx=S.shore[0];tz=S.shore[1]}}else S.shore=null}
  const BKT=(()=>{try{return bkChaseTargets()}catch(e){return null}})(),GR=bkGraceCops();for(const c of cops){const d=Math.hypot(S.x-c.x,S.z-c.z);c.hitT=Math.max(0,(c.hitT||0)-dt);near=Math.min(near,d);if(c.block)continue;if(GR){let dm=d;if(BKT)for(const t of BKT)dm=Math.min(dm,Math.hypot(t.x-c.x,t.z-c.z));if(dm<22){c.v=Math.max(0,c.v-35*dt);continue}}
   let gx=tx,gz=tz;c.pdT=null;if(BKT&&BKT.length&&!S.search){let bt=null,bd=1e9;for(const t of BKT){const dd=Math.hypot(t.x-c.x,t.z-c.z);if(dd<bd){bd=dd;bt=t}}if(bt&&!bt.me){gx=bt.x;gz=bt.z;c.pdT=bd}}if(S.search){c.spT=(c.spT||0)-dt;if(!c.sp||c.spT<=0||Math.hypot(c.sp[0]-c.x,c.sp[1]-c.z)<12){const vl=Math.hypot(S.lkvx||0,S.lkvz||0),run=Math.min(vl*Math.min(S.srT,4),40),px=S.lkx+(vl?S.lkvx/vl:0)*run,pz=S.lkz+(vl?S.lkvz/vl:0)*run,cx=lerp(px,S.x,.6),cz=lerp(pz,S.z,.6),a=Math.random()*PI*2,r=(.3+Math.random()*.7)*Math.min(12+S.srT*3,50);c.sp=[cx+Math.sin(a)*r,cz+Math.cos(a)*r];if(copWet(c.sp[0],c.sp[1])){const n=navShore(c.sp[0],c.sp[1]);if(n>=0)c.sp=[NAV.P[2*n],NAV.P[2*n+1]]}c.spT=6;c.path=null;c.rp=0}gx=c.sp[0];gz=c.sp[1]}if(S.inStage){if(c.stg==null)c.stg=S.stgN=((S.stgN|0)+1);const o=((c.stg%4)-1.5)*6.5;gx=S.inStage[0]+S.inStage[2]*o;gz=S.inStage[1]+S.inStage[3]*o}const GX=gx,GZ=gz,dg=Math.hypot(GX-c.x,GZ-c.z);
   c.losT=(c.losT||0)-dt;if(c.losT<=0){c.losT=.35;const was=c.blk;c.blk=dg<=60&&losBlocked(c.x,c.z,GX,GZ,c.y);if(c.blk&&!was)c.rp=0;if(c.path)for(let k=0;k<3&&c.pi<c.path.length-1;k++){const n=c.path[c.pi+1];if(Math.hypot(NAV.P[2*n]-c.x,NAV.P[2*n+1]-c.z)<45&&!losBlocked(c.x,c.z,NAV.P[2*n],NAV.P[2*n+1],c.y))c.pi++;else break}}if(c.fp>0)c.fp-=dt;const detour=c.blk||c.fp>0;
   if(dg>45||detour){c.rp=(c.rp||0)-dt;if(c.rp<=0||!c.path){c.rp=2.5;const a=detour?navNearVis(c.x,c.z,c.y):navNear(c.x,c.z),b2=detour?navNearVis(GX,GZ,c.y):navNear(GX,GZ);c.path=a>=0&&b2>=0?navPath(a,b2):null;c.pi=0;if(c.path&&dg<250&&!detour){let L=Math.hypot(NAV.P[2*c.path[0]]-c.x,NAV.P[2*c.path[0]+1]-c.z);for(let k=1;k<c.path.length;k++)L+=Math.hypot(NAV.P[2*c.path[k]]-NAV.P[2*c.path[k-1]],NAV.P[2*c.path[k]+1]-NAV.P[2*c.path[k-1]+1]);if(L>2.2*dg)c.path=null}}if(c.path&&c.pi<c.path.length){let n=c.path[c.pi];while(c.pi<c.path.length-1&&Math.hypot(NAV.P[2*n]-c.x,NAV.P[2*n+1]-c.z)<9){c.pi++;n=c.path[c.pi]}gx=NAV.P[2*n];gz=NAV.P[2*n+1]}}
   if(c.detT>0){c.detT-=dt;gx=c.det[0];gz=c.det[1];if(Math.hypot(gx-c.x,gz-c.z)<4)c.detT=0}
   let want=Math.atan2(gx-c.x,gz-c.z),dh=Math.atan2(Math.sin(want-c.h),Math.cos(want-c.h));if(c.rev>0){c.rev-=dt;c.v=Math.max(c.v-30*dt,-7);dh=-dh}
   else{const cn=nearRoad(c.x,c.z),vmax=((cn&&cn[1]<1.5)?24+Math.min(S.wanted,3)*5+(S.wanted>3?3:0):[0,23.7,26.8,29.1,31][S.wanted]||31)*(c.int?1.45:1),tv=S.search?vmax*.75*(Math.abs(dh)>1.1?.45:1):(S.car&&!S.car.wreck&&d<16)?(c.hitT>0||S.ramCD>0?Math.max(0,Math.abs(S.car.v)-(c.hitT>0?8:4)):Math.min(vmax,Math.abs(S.car.v)+9)):d<10?Math.min(vmax,(S.car?Math.abs(S.car.v):0)+3):vmax*(Math.abs(dh)>1.1?.45:1);c.v+=clamp((S.shore&&!S.search&&dg<12||S.inStage&&dg<4?0:(c.pdT!=null&&c.pdT<12?Math.min(tv,9):tv))-c.v,-18*dt,(c.int?15:9)*dt)}
   try{spkCop(c,dt)}catch(e){}c.h+=clamp(dh,-2.2*dt,2.2*dt)*(Math.abs(c.v)>1?1:0)*Math.sign(c.v||1);const ox=c.x,oz=c.z;c.x+=Math.sin(c.h)*c.v*dt;c.z+=Math.cos(c.h)*c.v*dt;
   let bump=false;for(const q of[1.5,-1.5]){const X=c.x+Math.sin(c.h)*q,Z=c.z+Math.cos(c.h)*q,[hx,hz,hh]=hit(X,Z,1,c.y);if(hh){c.x+=hx-X;c.z+=hz-Z;bump=true}}
   rbBump(c,dt);if(scooterBump(c,1))bump=true;if(c.ghT>0)c.ghT-=dt;for(const p of traffic.concat(cars,cops,TRK?[TRK]:[],RV.cars||[],RAT.cars||[])){if(p==c||p==S.car||p.x==null||(p.m&&!p.m.visible)||c.ghT>0)continue;const pen=carPen(c,KINDS[c.k]||KINDS.sedan,p);if(pen&&Math.abs((p.y||c.y)-c.y)<3){c.x+=pen[0];c.z+=pen[1];bump=true;c.vb=1;if(p.s!=null)p.v*=.5}}if(ground(c.x,c.z,c.y+.8)<-.9||copWet(c.x,c.z)&&!copWet(ox,oz)){c.x=ox;c.z=oz;bump=true}if(bump){c.v*=.6;c.stuck+=dt;if(c.stuck>.8&&c.vb){c.stuck=0;c.vb=0;c.ghT=3;c.rev=0}else if(c.stuck>.8){c.rev=1.1;c.stuck=0;c.stk=(c.stk||0)+1;c.stkT=8;c.fp=6;c.rp=0;if(c.stk>=2||!c.path)copDetour(c,GX,GZ);if(c.stk>=2){c.ghT=4;c.rev=0}}}else{c.stuck=Math.max(0,c.stuck-dt);c.vb=0}if(c.stkT>0){c.stkT-=dt;if(c.stkT<=0)c.stk=0}
   if(d>420){c.x=ox;world.remove(c.m);c.dead=1;continue}place(c)}
  for(let i=cops.length-1;i>=0;i--){const c=cops[i];if(c.block){c.life-=dt;if(c.life<0)c.dead=1}if(c.dead){world.remove(c.m);cops.splice(i,1)}}
  const lit=(performance.now()/180|0)%2;for(const c of cops){const l=c.m.userData.lights;if(l)l.visible=!!lit||c.block}
  // busted: slow or on foot with a deputy right there
  const spd=S.car?Math.abs(S.car.v):0;if(near<7&&spd<3&&S.mode!='in'&&S.mode!='ride'&&!(S.car&&!S.car.wreck)&&!bkGrace()){S.bust=(S.bust||0)+dt;if(S.bust>2.2){S.bust=0;arrest();return}}else S.bust=0;
  // losing them
  sirenT-=dt;sirenOn(Math.max(near<160?(S.search?.012:.025)*(1-near/160):0,cgSiren()))}
 else if(cops.length){for(const c of cops)world.remove(c.m);cops.length=0;sirenOn(cgSiren())}else sirenOn(cgSiren())}

// ---- train heist: drive alongside the freight train, jump on, break into a boxcar, jump off
const TRAIN_V=13;let trainLoot=-1,trainNotes=0,trainPass=0,trainNoted=-1;
function trainCars(){const n=trainPath.length/2,res=[];train.forEach((m,i)=>{if(i<2||!m.visible)return;res.push([m,i])});return res}
function nearBoxcar(x,z,r){let best=null,bd=r;for(const[m,i]of trainCars()){const d=Math.hypot(m.position.x-x,m.position.z-z);if(d<bd){bd=d;best=i}}return best}
function hopOn(i){if(S.wanted>0){}const o=S.car;if(o){o.v=0;S.car=null}S.mode='train';S.tc=i;S.yaw=train[i].rotation.y+PI/2;S.pitch=-.1;snd(300,.2,'square',.08);toast('You’re on the train. Break into the boxcar before it leaves town.',4500);hud()}
function hopOff(){const m=train[S.tc],r=m.rotation.y,side=Math.cos(S.yaw-r-PI/2)>0?1:-1;let x=m.position.x+Math.cos(r)*side*4.5,z=m.position.z-Math.sin(r)*side*4.5;[x,z]=hit(x,z,.5,m.position.y);S.mode='walk';S.x=x;S.z=z;S.y=ground(x,z);S.pitch=0;snd(160,.2,'square',.1);
 if(S.heistCash){S.hot=(S.hot||0)+S.heistCash;toast(`You made it off with ${money(S.heistCash)}! Lose the sheriff to keep it.`,4500);S.heistCash=0}else toast('You jumped off the train.',2500);hud()}
function meter(title,desc,win,cb){const w=Math.round(win*100);$('heistb').innerHTML=`<h2>${title}</h2><p>${desc}</p><div style="position:relative;height:56px;border-radius:10px;overflow:hidden;margin:16px 0 6px;background:linear-gradient(90deg,#2e8b3e 0 ${w}%,#b3202a ${w}% 100%);box-shadow:inset 0 0 0 3px #14201a"><div style="position:absolute;left:12px;top:17px;color:#fff;font-weight:900">SUCCESS</div><div style="position:absolute;right:10px;top:17px;color:#fff;font-weight:900">SPOTTED</div><div id="hmk" style="position:absolute;top:-4px;bottom:-4px;width:8px;margin-left:-4px;background:#ffc61a;box-shadow:0 0 0 2px #14201a;left:0"></div></div><p id="hres" style="min-height:52px;font-size:20px;font-weight:900;margin:12px 0 0"></p><div class="act"><button id="hgo" class="p">Pry it open</button></div>`;
 dlg('heist',true);let done=false;$('hgo').onclick=()=>{if(done){dlg('heist',false);return}$('hgo').disabled=true;snd(300,.3,'sawtooth',.06);const u=Math.random(),ok=u<win,S0=6+u,t0=performance.now();
  const tick=now=>{const k=Math.min(1,(now-t0)/3200),sv=S0*(1-Math.pow(1-k,3)),m=sv%2;$('hmk').style.left=((m<1?m:2-m)*100)+'%';if(k<1){requestAnimationFrame(tick);return}done=true;$('hgo').disabled=false;$('hgo').textContent='Continue';cb(ok,$('hres'))};requestAnimationFrame(tick)}}
function crackBoxcar(){trainLoot=trainPass;meter('Breaking into the boxcar','Pry the door before the rail crew sees you.',.7,(ok,el)=>{if(ok){const cash=500+Math.floor(Math.random()*301);S.heistCash=cash;el.style.color='#2e8b3e';el.textContent=`Jackpot! ${money(cash)} in cargo. Now jump off before you leave town.`;snd(990,.25);snd(1320,.3)}else{el.style.color='#b3202a';el.textContent='The rail crew spotted you and radioed the sheriff! Get off the train.'}const tp=trainPass;S.trainHold=1;setTimeout(()=>{S.trainHold=0;if(S.mode!='title'&&trainPass-tp<2)setWanted(Math.max(2,S.wanted),'')},5000)})}
function trainTick(){const n=trainPath.length/2,s0=trS-2*15/8;if(s0>1&&trainNoted!=trainPass&&trainNotes<4&&S.mode!='title'){trainNoted=trainPass;trainNotes++;toast('A freight train is rolling through town. Drive alongside it to jump on.',5000)}
 if(S.mode=='train'){const m=train[S.tc];if(!m.visible){S.mode='walk';S.x=m.position.x;S.z=m.position.z;hopOffEnd();return}S.x=m.position.x;S.z=m.position.z;S.y=m.position.y+(S.tc%3?2.6:3.2)+1}}
function hopOffEnd(){S.mode='train';const n=trainPath.length/2,[x,z]=along(trainPath,n,n-4);S.mode='walk';let X=x+6,Z=z;[X,Z]=hit(X,Z,.5,tri(X,Z));S.x=X;S.z=Z;S.y=ground(X,Z);if(S.heistCash){S.money+=S.heistCash;save();toast(`You rolled off at the edge of town with ${money(S.heistCash)}.`,4500);S.heistCash=0}else toast('You hopped off before the train left town.',3000);hud()}
// ---- cloud saves in Supabase: money, cars and deliveries follow your save code to any device
let SB=null;function getSB(){const C=window.GTA_CONFIG;if(!SB&&C&&C.url&&C.key&&window.supabase)SB=window.supabase.createClient(C.url,C.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'},realtime:{params:{eventsPerSecond:10}}});return SB}
const CLOUD={code:'',last:'',ok:false,t:null,user:null};
// several game tabs in one browser share the same saved data: when one tab signs out (or in as someone else), every other tab stops and reloads,
// so an old tab can't write the previous player's progress back into the new one
function haltReload(){if(window.__halt)return;window.__halt=1;try{CLOUD.ok=false}catch(e){}location.reload()}
addEventListener('storage',e=>{if(e.key==='gtaOwner'&&e.oldValue!==e.newValue&&!window.__myOut)haltReload()});
// Player progress kept in this browser belongs to one player: it's packed away per account on sign-out and never carries over to a guest or another account. Settings (sound, radio, graphics) are shared.
const PKEYS=['cg1','gtaCar','gtaCode','gtaDK','gtaDrugs','gtaFit','gtaGarage','gtaGear','gtaHeist','gtaHome','gtaInv','gtaLock','gtaRat','gtaReal2','gtaRealist','gtaSpawnT','gtaVault','gtaWanted','gtaName','cg_jeremy','cg_mon','cg_monbox','gtaBag','gtaKP','gtaKPd'];
function progKeys(){const ks=[...PKEYS];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('gtaRob_'))ks.push(k)}}catch(e){}return ks}
function progStash(uid){if(!uid)return;try{const o={};for(const k of progKeys()){const v=localStorage.getItem(k);if(v!=null)o[k]=v}localStorage.setItem('gtaAcct_'+uid,JSON.stringify(o))}catch(e){}}
function progWipe(){try{for(const k of progKeys())localStorage.removeItem(k);localStorage.removeItem('gtaOwner')}catch(e){}}
function progRestore(uid){try{const o=JSON.parse(localStorage.getItem('gtaAcct_'+uid)||'{}');for(const k in o)if(PKEYS.includes(k)||k.startsWith('gtaRob_'))localStorage.setItem(k,o[k]);localStorage.setItem('gtaOwner',uid)}catch(e){}}
function newCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',u=new Uint32Array(20);crypto.getRandomValues(u);let s='';for(let i=0;i<20;i++){s+=A[u[i]%A.length];if(i%5==4&&i<19)s+='-'}return s}
CLOUD.code=(()=>{try{let c=localStorage.gtaCode;if(!c){c=newCode();localStorage.gtaCode=c}return c}catch(e){return newCode()}})();
function cloudSoon(){if(!CLOUD.ok)return;clearTimeout(CLOUD.t);CLOUD.t=setTimeout(cloudSave,2000)}
function refreshMine(){const o=garage[0];if(!o)return;const cur=cars.find(c=>c.mine&&c!=S.car);if(cur&&cur.k==o.k&&(cur.hex||hexOf(cur))==o.c)return;if(cur){world.remove(cur.m);cars.splice(cars.indexOf(cur),1);addCar(o.k,o.c,cur.x,cur.z,cur.h,1)}try{localStorage.gtaCar=JSON.stringify(o)}catch(e){}}
async function cloudLoad(code){const sb=getSB();if(!sb)return false;const me=!!CLOUD.user;const{data,error}=me?await sb.rpc('gta_load_me',{p_code:CLOUD.code}):await sb.rpc('gta_load',{p_code:code});if(error||!data)return false;
 const fresh=!data.name&&(!data.garage||!data.garage.length)&&+data.money==60&&!data.deliveries;
 if(fresh&&(me||code==CLOUD.code)){CLOUD.ok=true;CLOUD.last='';await cloudSave();return 'fresh'}
 S.money=+data.money;S.done=data.deliveries||0;garage.length=0;for(const o of data.garage||[])if(o&&KINDS[o.k]&&/^#[0-9a-f]{6}$/i.test(o.c))garage.push({k:o.k,c:o.c});saveGarage();if(data.name)setName(data.name);if(data.gear&&Object.keys(data.gear).length){S.drugs=Math.max(0,data.drugs|0);S.stash=Math.max(0,data.stash|0);if(data.gear.dk)dkSet(data.gear.dk);else dkFix();if(data.gear.bgn!=null)S.bgN=data.gear.bgn|0;if(data.gear.bkn!=null)S.bkN=data.gear.bkn|0;if(data.gear.fa!=null)S.faN=data.gear.fa|0;if(data.gear.vault!=null){S.vault=Math.max(0,+data.gear.vault||0);try{localStorage.gtaVault=String(S.vault)}catch(e){}}try{localStorage.gtaDK=JSON.stringify(DK)}catch(e){}S.owned=(data.gear.owned||[]).filter(w=>WEAPONS[w]&&w!='fists');S.weapon=wFix(data.gear.weapon);S.armor=clamp(+data.gear.armor||0,0,ADM_ARMOR);S.vests=clamp(+data.gear.vests||0,0,ARMOR.max)|0;try{heistCloud(data.gear,true)}catch(e){}try{realCloud(data.gear.story,true)}catch(e){}try{if(+data.gear.lkc>(S.lkcTot||0)){S.lkcTot=+data.gear.lkc;lkSave()}}catch(e){}try{lkCloudIn(data.gear.lkd)}catch(e){}try{fitCloudIn(data.gear.fit)}catch(e){}try{localStorage.gtaDrugs=JSON.stringify({c:S.drugs,s:S.stash});localStorage.gtaGear=JSON.stringify({owned:S.owned,weapon:S.weapon,armor:S.armor,vests:S.vests|0})}catch(e){}if(typeof gearUI=='function')gearUI()}
 try{localStorage.cg1=JSON.stringify({money:S.money,done:S.done})}catch(e){}refreshMine();CLOUD.ok=true;CLOUD.last='';hud();return true}
async function cloudSave(){const sb=getSB();if(!sb||!CLOUD.ok)return;const body={p_code:CLOUD.code,p_name:MP.nick,p_money:+S.money.toFixed(2),p_garage:garage,p_deliveries:S.done||0,p_drugs:S.drugs|0,p_stash:S.stash|0,p_gear:Object.assign({owned:S.owned||[],weapon:S.weapon||'fists',armor:Math.round(S.armor||0),vests:S.vests|0,dk:DK,vault:+(S.vault||0).toFixed(2),lkc:+(S.lkcTot||0).toFixed(2),bgn:S.bgN|0,bga:Math.round(S.bgA||0),bkn:S.bkN|0,bka:Math.round(S.bkA||0),fa:S.faN|0,lkd:lkCloudOut(),fit:{own:FIT.own.slice(0,60),wear:FIT.wear}},heistGear(),{story:{real:realMet()?1:0,rm:REAL.m|0,rd:realRd(),lk:S.lockup|0,kp:KP.st|0}})},j=JSON.stringify(body);if(j==CLOUD.last)return;CLOUD.last=j;
 const{data,error}=CLOUD.user?await sb.rpc('gta_save_me',{p_name:body.p_name,p_money:body.p_money,p_garage:body.p_garage,p_deliveries:body.p_deliveries,p_drugs:body.p_drugs,p_stash:body.p_stash,p_gear:body.p_gear}):await sb.rpc('gta_save',body);if(error){CLOUD.last='';return}if(data&&+data.money<S.money-.01){S.money=+data.money;hud()}if(data&&data.gear){try{heistCloud(data.gear,false)}catch(e){}try{realCloud(data.gear.story,false)}catch(e){}if(data.gear.vault!=null&&+data.gear.vault<(S.vault||0)-.01){S.vault=+data.gear.vault;try{localStorage.gtaVault=String(S.vault)}catch(e){}hud()}let ch=false;if((data.drugs|0)+(data.stash|0)<(S.drugs|0)+(S.stash|0)){S.drugs=data.drugs|0;S.stash=data.stash|0;dkFix();ch=true}if(data.gear.vests!=null&&(+data.gear.vests|0)<(S.vests|0)){S.vests=+data.gear.vests|0;ch=true}const own=(data.gear.owned||[]);if(S.owned&&S.owned.some(w=>!own.includes(w))){S.owned=S.owned.filter(w=>own.includes(w));if(!S.owned.includes(S.weapon))S.weapon=wFix(S.weapon);ch=true}if(ch){try{localStorage.gtaDrugs=JSON.stringify({c:S.drugs,s:S.stash});localStorage.gtaGear=JSON.stringify({owned:S.owned,weapon:S.weapon,armor:Math.round(S.armor),vests:S.vests|0})}catch(e){}CLOUD.last='';hud()}}}
function authUI(){const u=CLOUD.user;$('acct-in').style.display=u?'':'none';$('acct-out').style.display=u?'none':'';if(u)$('acctwho').textContent=u.email||'your account';$('signbtn').textContent=u?'Signed in':'Sign in to save';}
function signinOpen(){if(CLOUD.user){toast('You’re signed in as '+(CLOUD.user.email||'your account')+'.',2500);return}$('sie').value='';$('sim').textContent='';$('sic').style.display='none';dlg('signin',1);setTimeout(()=>{try{$('sie').focus()}catch(e){}},50)}
async function cloudStart(){try{const sb=getSB();if(!sb)return;$('cloud').style.display='';$('signbtn').style.display='';$('codev').textContent=CLOUD.code;
 try{const{data}=await sb.auth.getSession();CLOUD.user=data&&data.session?data.session.user:null}catch(e){}authUI();
 try{const own=localStorage.getItem('gtaOwner');if(CLOUD.user&&!own)localStorage.setItem('gtaOwner',CLOUD.user.id);else if(!CLOUD.user&&own){progStash(own);progWipe();location.reload();return}}catch(e){}
 if(location.hash.includes('access_token')){try{history.replaceState(null,'',location.pathname)}catch(e){}}
 sb.auth.onAuthStateChange((ev,ses)=>{if(ev=='SIGNED_OUT'&&!window.__myOut&&CLOUD.user){haltReload();return}const u=ses?ses.user:null,was=CLOUD.user&&CLOUD.user.id;CLOUD.user=u;authUI();if(ev=='SIGNED_IN'&&u&&u.id!=was){CLOUD.ok=false;let own=null;try{own=localStorage.getItem('gtaOwner')}catch(e){}
  if(own&&own!=u.id){progStash(own);progWipe();progRestore(u.id);location.reload();return}
  if(own==u.id){cloudLoad(CLOUD.code).then(ok=>{if(ok)toast('Signed in.',2500)});return}
  // playing as a guest: a brand-new account takes the guest's progress, an existing account replaces it
  cloudLoad(CLOUD.code).then(ok=>{if(ok=='fresh'){try{localStorage.setItem('gtaOwner',u.id)}catch(e){}toast('Signed in. Your progress now saves to your account.',3500)}else{CLOUD.ok=false;progWipe();progRestore(u.id);location.reload()}})}});
 $('signbtn').onclick=signinOpen;$('acctsign').onclick=()=>{dlg('say',0);signinOpen()};$('six').onclick=()=>dlg('signin',0);$('sie').addEventListener('keydown',e=>e.stopPropagation());
 $('sif').onsubmit=async e=>{e.preventDefault();const email=$('sie').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){$('sim').textContent='That email doesn’t look right.';return}$('sim').textContent='Sending…';
  const{error}=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname}});$('sim').textContent=error?(/rate limit/i.test(error.message)?'Too many sign-in emails were sent recently. Try again in a little while.':'Couldn’t send it: '+error.message):'Check your email. Tap the link on this device, or type the 6-digit code below.';if(!error){$('sic').style.display='flex';$('sit').value='';$('sit').focus()}};
 $('sit').addEventListener('keydown',e=>e.stopPropagation());
 $('sic').onsubmit=async e=>{e.preventDefault();const email=$('sie').value.trim(),token=$('sit').value.replace(/\D/g,'');if(token.length<6){$('sim').textContent='Enter the 6-digit code from the email.';return}$('sim').textContent='Checking…';
  const{error}=await sb.auth.verifyOtp({email,token,type:'email'});if(error){$('sim').textContent='That code didn’t work. Check it, or send a new email.';return}$('sim').textContent='Signed in!';setTimeout(()=>dlg('signin',0),700)};
 $('acctout').onclick=async()=>{await cloudSave();const uid=CLOUD.user&&CLOUD.user.id;try{lkSave&&lkSave()}catch(e){}try{save()}catch(e){}progStash(uid);CLOUD.ok=false;window.__myOut=1;window.__halt=1;await sb.auth.signOut();progWipe();location.reload()};
 $('codecopy').onclick=()=>{try{navigator.clipboard.writeText(CLOUD.code).then(()=>toast('Save code copied.',2000),()=>toast('Copy it by hand: '+CLOUD.code,5000))}catch(e){toast('Copy it by hand: '+CLOUD.code,5000)}};
 $('codef').onsubmit=async e=>{e.preventDefault();const v=$('codei').value.trim().toUpperCase();if(v.length<16){toast('That code looks too short.',2500);return}const old=CLOUD.code;CLOUD.code=v;CLOUD.ok=false;if(await cloudLoad(v)){try{localStorage.gtaCode=v}catch(e){}$('codev').textContent=v;$('codei').value='';toast('Save loaded. Welcome back, '+MP.nick+'!',3000);dlg('say',0)}else{CLOUD.code=old;CLOUD.ok=true;toast('Couldn’t load that code. Check it and try again.',3000)}};
 $('codei').addEventListener('keydown',e=>e.stopPropagation());
 const ok=await cloudLoad(CLOUD.code);if(!ok){setTimeout(cloudStart,20000);return}
 setInterval(cloudSave,15000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')cloudSave()})}catch(e){console.warn('cloud save off',e)}}
// ---- heists: Clark's and Speedway registers
const ROB={clarks:{lo:150,hi:300,win:.8,cd:300},speedway:{lo:150,hi:300,win:.8,cd:420}};
const robT=id=>{try{return +(localStorage['gtaRob_'+id]||0)}catch(e){return 0}};
function heist(id){const R=ROB[id],pl=P[id],left=Math.ceil((robT(id)+R.cd*1000-Date.now())/1000);
 if(left>0){toast(`The register’s empty. Come back in ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}.`,3500);return}
 const w=Math.round(R.win*100);$('heistb').innerHTML=`<h2>Robbing ${pl.n}</h2><p>Grab the cash and hope nobody hits the alarm.</p><div id="hbar" style="position:relative;height:56px;border-radius:10px;overflow:hidden;margin:16px 0 6px;background:linear-gradient(90deg,#2e8b3e 0 ${w}%,#b3202a ${w}% 100%);box-shadow:inset 0 0 0 3px #14201a"><div style="position:absolute;left:12px;top:17px;color:#fff;font-weight:900">GET AWAY</div><div style="position:absolute;right:10px;top:17px;color:#fff;font-weight:900">FIGHTS BACK</div><div id="hmk" style="position:absolute;top:-4px;bottom:-4px;width:8px;margin-left:-4px;background:#ffc61a;box-shadow:0 0 0 2px #14201a;left:0"></div></div><p id="hres" style="min-height:52px;font-size:20px;font-weight:900;margin:12px 0 0"></p><div class="act"><button id="hgo" class="p">Grab the cash</button></div>`;
 dlg('heist',true);let done=false;
 $('hgo').onclick=()=>{if(done){dlg('heist',false);return}$('hgo').disabled=true;try{localStorage['gtaRob_'+id]=Date.now()}catch(e){}snd(880,.15,'square',.08);
  const u=Math.random(),win=u<R.win,S0=6+u,t0=performance.now(),D=3200;
  const tick=now=>{const k=Math.min(1,(now-t0)/D),sv=S0*(1-Math.pow(1-k,3)),m=sv%2,pos=m<1?m:2-m;$('hmk').style.left=(pos*100)+'%';if(k<1){requestAnimationFrame(tick);return}
   done=true;$('hgo').disabled=false;$('hgo').textContent='Continue';
   if(win){const cash=R.lo+Math.floor(Math.random()*(R.hi-R.lo+1));S.hot=(S.hot||0)+cash;hud();S.pendingWanted=1;$('hres').style.color='#2e8b3e';$('hres').textContent=`You got away with ${money(cash)}! Lie low for a bit.`;snd(990,.25);snd(1320,.3)}
   else{$('hres').style.color='#b3202a';$('hres').textContent='The cashier won’t hand it over and jumps the counter!';snd(200,.3,'sawtooth',.1);$('hgo').textContent='Fight!';$('hgo').onclick=()=>{dlg('heist',false);cashierFight(id)}}};
  requestAnimationFrame(tick)}}
// ---- audio
let AC,eng,eg;function audio(){if(AC)return;try{AC=new(window.AudioContext||webkitAudioContext)();eng=AC.createOscillator();eng.type='sawtooth';const lp=AC.createBiquadFilter();lp.frequency.value=320;eg=AC.createGain();eg.gain.value=0;eng.connect(lp).connect(eg).connect(AC.destination);eng.start()}catch(e){AC=null}}
function snd(f,d,ty='sine',v=.12){if(!AC)return;const o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.value=f;a.gain.value=v;a.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(a).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}
// ---- input
let keys={};const joy={x:0,y:0,id:null},look={id:null,x:0,y:0};
addEventListener('keydown',e=>{if(S.mode=='title')return;if(e.key=='Escape'&&open&&$('heist').style.display!='flex'){dlg('menu',0);dlg('map',0);dlg('say',0);dlg('signin',0)}if(open)return;keys[e.code]=1;if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.repeat)return;if(e.code=='KeyE'||e.code=='Enter'&&e.target==document.body)use();if(e.code=='KeyE'&&S.mode=='drive'&&!action&&Math.abs(S.car.v)<2.5){if(!bfDriverStays())exitCar();return}if(e.code=='KeyG'&&S.car&&Math.abs(S.car.v)<2.5&&!bfDriverStays())exitCar();if((e.code=='KeyT'||e.code=='Enter'&&!action)&&MP.room){e.preventDefault();chatOpen();return}if(e.code=='KeyC'&&S.mode=='walk'){garageUI();return}if(e.code=='KeyM')mapOpen();if(e.code=='KeyF')eat();if(e.code=='KeyI'&&S.mode!='title'){e.preventDefault();invUI()}if(e.code=='KeyH'){snd(330,.5,'square',.08);snd(415,.5,'square',.08)}});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>keys={});
document.addEventListener('pointerlockchange',()=>{window.__plT=performance.now()});const cv=$('c');cv.addEventListener('pointerdown',e=>{if(S.mode=='title'||open)return;if(e.pointerType=='mouse'){look.id='m';try{let p=null;try{p=cv.requestPointerLock?.({unadjustedMovement:true})}catch(x){p=null}if(p&&p.catch)p.catch(()=>{try{const q=cv.requestPointerLock?.();q&&q.catch&&q.catch(()=>{})}catch(y){}});else if(!p&&!document.pointerLockElement){try{cv.requestPointerLock?.()}catch(y){}}}catch(x){}}else if(e.clientX<innerWidth*.45&&joy.id==null){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;$('stick').style.cssText=`display:block;left:${e.clientX-60}px;top:${e.clientY-60}px;bottom:auto`}else if(look.id==null){look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY}});
addEventListener('pointermove',e=>{if(S.mode=='title'||open)return;let dx=0,dy=0;if(e.pointerType=='mouse'){if(document.pointerLockElement==cv||look.id=='m'&&e.buttons){dx=e.movementX;dy=e.movementY;const now=performance.now();if(now-(window.__plT||0)<120||Math.abs(dx)>window.innerWidth*.35||Math.abs(dy)>window.innerHeight*.35){dx=0;dy=0}}}else if(e.pointerId==joy.id){const a=e.clientX-joy.ox,b=e.clientY-joy.oy,l=Math.hypot(a,b)||1,k=Math.min(l,50)/l;joy.x=a*k/50;joy.y=-b*k/50;$('stick').firstElementChild.style.transform=`translate(${a*k}px,${b*k}px)`}else if(e.pointerId==look.id){dx=(e.clientX-look.x)*1.9;dy=(e.clientY-look.y)*1.9;look.x=e.clientX;look.y=e.clientY}
 if(dx||dy){S.yaw-=dx*.0024;S.pitch=clamp(S.pitch-dy*.0022,-1.3,1.3);S.lk=2}});
const up=e=>{if(e.pointerId==joy.id){joy.id=null;joy.x=joy.y=0;$('stick').style.cssText='';$('stick').firstElementChild.style.transform=''}if(e.pointerId==look.id||e.pointerType=='mouse')look.id=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('contextmenu',e=>e.preventDefault());
// ---- maps
let base,MS=.5;
function drawMap(){base=document.createElement('canvas');base.width=(g.nx-1)*g.dx*MS;base.height=(g.nz-1)*g.dx*MS;const x=base.getContext('2d');x.scale(MS,MS);x.translate(-g.x0,-g.z0);x.fillStyle='#b9cf9a';x.fillRect(g.x0,g.z0,9e3,9e3);const path=p=>{x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1])};
 for(let z=g.z0;z<g.z0+(g.nz-1)*g.dx;z+=24)for(let X=g.x0;X<g.x0+(g.nx-1)*g.dx;X+=24){const h=tri(X,z);if(h>24){x.fillStyle=`rgba(96,122,62,${Math.min(.6,(h-24)/110)})`;x.fillRect(X,z,24,24)}}
 x.fillStyle='#86b4cc';for(const p of D.water){path(p);x.fill()}x.strokeStyle='#86b4cc';x.lineWidth=8;for(const p of D.creeks){path(p);x.stroke()}
 for(const a of D.areas){x.fillStyle={cemetery:'#a3c47f',pitch:'#7fb565',track:'#b07a68',park:'#a6cc85',parking:'#cfcbc0',service:'#cfcbc0',brown:'#c9bfa8'}[a.k]||'#b9cf9a';path(a.p);x.fill()}
 x.strokeStyle='#777';x.lineWidth=3;for(const p of D.rails){path(p);x.stroke()}
 x.lineCap=x.lineJoin='round';for(const pass of[0,1])for(const r of D.roads){const m=r.t.startsWith('motorway'),s=r.t=='secondary'||r.t=='primary';x.strokeStyle=m?'#e58a7b':s?'#ffe27a':'#fff';if(!!(m||s)!=!!pass)continue;x.lineWidth=m?13:s?13:r.t=='service'||r.t=='pedestrian'?4:9;path(r.p);x.stroke()}
 x.fillStyle='#c2b5a3';for(const h of D.houses)x.fillRect(h[0]-4,h[1]-4,8,8);x.fillStyle='#8d6e5a';for(const b of D.b){path(b.p);x.fill()}}
const mx=$('mini').getContext('2d');
function mini(){const s=1.15;mx.setTransform(1,0,0,1,0,0);mx.fillStyle='#b9cf9a';mx.fillRect(0,0,236,236);mx.save();mx.translate(118,118);const yaw=S.mode=='drive'?S.car.h+PI:S.mode=='ride'?(S.rh||0)+PI:S.mode=='in'?0:S.yaw;mx.rotate(yaw);mx.scale(s/MS*.55,s/MS*.55);mx.translate(-(S.x-g.x0)*MS,-(S.z-g.z0)*MS);mx.drawImage(base,0,0);const dot=(X,Z,c,r)=>{mx.fillStyle=c;mx.beginPath();mx.arc((X-g.x0)*MS,(Z-g.z0)*MS,r,0,7);mx.fill()};for(const c of cars)dot(c.x,c.z,c.mine?'#c8202c':'#444',c.mine?6:3.5);if(BG.on)dot(BG.x,BG.z,'#8a5a2b',9);try{bfSpotDots(dot)}catch(e){}for(const c of cops)dot(c.x,c.z,(performance.now()/200|0)%2?'#2a5bff':'#ff2a2a',6);if(GH)for(const h of GH)if(!h.clearedAt)dot(h.px,h.pz,'#7a1fa2',7);if(REAL.m>=2)for(const st of STASHES)dot(st.x,st.z,'#1f8a3a',6);{const on=(performance.now()/350|0)%2;for(const[qx,qz,,mc]of realMarks()){const dx=qx-S.x,dz=qz-S.z,l=Math.hypot(dx,dz)||1,k=Math.min(1,165/l);dot(S.x+dx*k,S.z+dz*k,'#14201a',12);dot(S.x+dx*k,S.z+dz*k,on?mc:'#fff',9)}}if(TRK)dot(TRK.x,TRK.z,'#ffc61a',9);if(train[2]&&train[2].visible)dot(train[2].position.x,train[2].position.z,'#f08a00',7);for(const p of MP.peers.values())if(p.obj&&p.presence.g.m!='i'){if(p.presence.dr)dot(p.obj.x,p.obj.z,(performance.now()/300|0)%2?'#ff3b1f':'#ffb000',15);dot(p.obj.x,p.obj.z,'#1d5fd0',8)}for(const e of ents)dot(e.x,e.z,'#00693e',6);if(WP){let dx=WP.x-S.x,dz=WP.z-S.z,l=Math.hypot(dx,dz),k=Math.min(1,165/l);dot(S.x+dx*k,S.z+dz*k,'#14201a',12);dot(S.x+dx*k,S.z+dz*k,'#ffd84a',9)}if(S.job){let dx=S.job.x-S.x,dz=S.job.z-S.z,l=Math.hypot(dx,dz),k=Math.min(1,165/l);dot(S.x+dx*k,S.z+dz*k,'#ffb000',9)}if(S.pin){let dx=S.pin.x-S.x,dz=S.pin.z-S.z,l=Math.hypot(dx,dz)||1,k=Math.min(1,165/l);dot(S.x+dx*k,S.z+dz*k,'#fff',13);dot(S.x+dx*k,S.z+dz*k,'#14201a',11);dot(S.x+dx*k,S.z+dz*k,'#ffd84a',8)}mx.restore();mx.fillStyle='#14201a';mx.beginPath();mx.moveTo(118,104);mx.lineTo(128,130);mx.lineTo(118,124);mx.lineTo(108,130);mx.fill()}
// the big map: VWF is the whole map (now reaching west to Yes Automotive in Ironton); VW is the part on screen, which shrinks as you zoom in
const VWF={x:-1700,z:-1250,w:3400,h:2550},VW={...VWF};let spots=[];
function mapOpen(){if(S.mode=='title')return;const c=$('mapc'),x=c.getContext('2d');x.drawImage(base,(VW.x-g.x0)*MS,(VW.z-g.z0)*MS,VW.w*MS,VW.h*MS,0,0,1200,900);const k=1200/VW.w;x.textAlign='center';for(const s of spots){const X=(s.x-VW.x)*k,Y=(s.z-VW.z)*k;x.fillStyle='#00693e';x.beginPath();x.arc(X,Y,9,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=3;x.stroke()}x.font=`700 ${Math.round(17*(1+(MZ.z-1)*.12))}px Overpass,Arial,sans-serif`;x.lineJoin='round';for(const s of spots){const X=(s.x-VW.x)*k,Y=(s.z-VW.z)*k;if(X<-40||X>1240||Y<0||Y>920)continue;x.lineWidth=4;x.strokeStyle='#fffc';x.strokeText(s.n,X,Y-15);x.fillStyle='#14201a';x.fillText(s.n,X,Y-15)}x.lineWidth=4;x.strokeStyle='#fff';if(S.job){x.fillStyle='#ffb000';x.beginPath();x.arc((S.job.x-VW.x)*k,(S.job.z-VW.z)*k,15,0,7);x.fill();x.stroke()}const fr=$('friends');fr.replaceChildren();for(const p of MP.peers.values()){if(!p.obj)continue;if(p.presence.dr){x.fillStyle='#ff3b1f';x.beginPath();x.arc((p.obj.x-VW.x)*k,(p.obj.z-VW.z)*k,24,0,7);x.fill()}x.fillStyle='#1d5fd0';x.beginPath();x.arc((p.obj.x-VW.x)*k,(p.obj.z-VW.z)*k,13,0,7);x.fill();x.stroke();const b=document.createElement('span');b.style.cssText='display:inline-block;margin:6px 6px 0 0;padding:6px 10px;border-radius:8px;background:#dfe9fb;color:#14306b;font-weight:700;font-size:14px';b.textContent='● '+nameOf(p)+(p.presence.dr?' (carrying drugs)':'');fr.append(b)}try{realMap(x,k)}catch(e){}if(S.pin){const X=(S.pin.x-VW.x)*k,Y=(S.pin.z-VW.z)*k;x.fillStyle='#14201a';x.beginPath();x.arc(X,Y,17,0,7);x.fill();x.fillStyle='#ffd84a';x.beginPath();x.arc(X,Y,13,0,7);x.fill();x.fillStyle='#14201a';x.fillRect(X-1.5,Y-26,3,14)}youBlip(x,k);pinMapUI();dlg('map',true)}
// ---- zooming the big map: + / − buttons, mouse wheel, pinch; drag to move around once zoomed in
const MZ={z:1,pts:new Map(),moved:0,drag:0,pin:null};let mzQ=0;
function mzClamp(){VW.x=clamp(VW.x,VWF.x,VWF.x+VWF.w-VW.w);VW.z=clamp(VW.z,VWF.z,VWF.z+VWF.h-VW.h)}
function mzSet(z,fx=.5,fy=.5){z=clamp(z,1,5);const wx=VW.x+VW.w*fx,wz=VW.z+VW.h*fy;MZ.z=z;VW.w=VWF.w/z;VW.h=VWF.h/z;VW.x=wx-VW.w*fx;VW.z=wz-VW.h*fy;mzClamp();mzUI();mzDraw()}
function mzDraw(){if(mzQ)return;mzQ=requestAnimationFrame(()=>{mzQ=0;try{if($('map').style.display!='none')mapOpen()}catch(e){}})}
function mzUI(){const l=$('mzl');if(l)l.textContent=MZ.z<1.05?'1×':MZ.z.toFixed(1)+'×';const m=$('mzm');if(m)m.disabled=MZ.z<=1.001;const p=$('mzp');if(p)p.disabled=MZ.z>=4.999}
function mzInit(){const c=$('mapc');if(!c||c.mzOn)return;c.mzOn=1;const w=document.createElement('div');w.style.cssText='position:relative';c.parentNode.insertBefore(w,c);w.appendChild(c);c.style.touchAction='none';
 const bar=document.createElement('div');bar.style.cssText='position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px;align-items:center';
 const B=(id,t,lbl,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.setAttribute('aria-label',lbl);b.style.cssText='width:44px;height:44px;border-radius:10px;border:0;background:#fffe;color:#14201a;font:900 24px/1 Overpass,Arial,sans-serif;box-shadow:0 1px 4px #0004;cursor:pointer;padding:0';b.onclick=e=>{e.stopPropagation();fn()};bar.appendChild(b);return b};
 B('mzp','+','Zoom in',()=>mzSet(MZ.z*1.5));const l=document.createElement('div');l.id='mzl';l.style.cssText='font:800 13px Overpass,Arial,sans-serif;color:#14201a;background:#fffc;border-radius:6px;padding:2px 6px';bar.appendChild(l);B('mzm','−','Zoom out',()=>mzSet(MZ.z/1.5));
 B('mzme','◎','Center on me',()=>{if(MZ.z<1.5)mzSet(2.5);VW.x=S.x-VW.w/2;VW.z=S.z-VW.h/2;mzClamp();mzDraw()});B('mzf','⤢','Show the whole map',()=>{MZ.z=1;Object.assign(VW,VWF);mzUI();mzDraw()});w.appendChild(bar);mzUI();
 const rel=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,r]};
 c.addEventListener('wheel',e=>{e.preventDefault();const[fx,fy]=rel(e);mzSet(MZ.z*Math.exp(-e.deltaY*.0018),fx,fy)},{passive:false});
 c.addEventListener('pointerdown',e=>{MZ.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});MZ.moved=0;MZ.pin=null;try{c.setPointerCapture(e.pointerId)}catch(_){}});
 c.addEventListener('pointermove',e=>{const p=MZ.pts.get(e.pointerId);if(!p)return;const[,,r]=rel(e);
  if(MZ.pts.size>=2){const[a,b]=[...MZ.pts.values()],d0=Math.hypot(a.x-b.x,a.y-b.y);p.x=e.clientX;p.y=e.clientY;const d1=Math.hypot(a.x-b.x,a.y-b.y);if(d0>10&&d1>10){const fx=((a.x+b.x)/2-r.left)/r.width,fy=((a.y+b.y)/2-r.top)/r.height;mzSet(MZ.z*d1/d0,fx,fy)}MZ.moved=99;return}
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;MZ.moved+=Math.abs(dx)+Math.abs(dy);if(MZ.z>1.001&&MZ.moved>6){VW.x-=dx/r.width*VW.w;VW.z-=dy/r.height*VW.h;mzClamp();mzDraw()}});
 const up=e=>{if(!MZ.pts.has(e.pointerId))return;MZ.pts.delete(e.pointerId);if(MZ.moved>6)MZ.drag=1};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 // a drag or pinch shouldn't also drop a pin
 c.addEventListener('click',e=>{if(MZ.drag){MZ.drag=0;e.stopImmediatePropagation();e.preventDefault()}},true)}
try{mzInit()}catch(e){console.warn('mapzoom',e)}
// the player's own blip on the big map: a red arrow pointing where you face, labelled YOU; pinned to the edge if you're off the map
function youBlip(x,k){let X=(S.x-VW.x)*k,Y=(S.z-VW.z)*k;const off=X<20||X>1180||Y<20||Y>880;X=clamp(X,28,1172);Y=clamp(Y,28,872);let a;if(S.mode=='drive'&&S.car)a=Math.atan2(Math.sin(S.car.h),Math.cos(S.car.h));else a=Math.atan2(-Math.sin(S.yaw),-Math.cos(S.yaw));if(S.mode=='ride'&&S.rh!=null)a=Math.atan2(Math.sin(S.rh),Math.cos(S.rh));const dx=Math.sin(a),dy=Math.cos(a);x.save();x.fillStyle='rgba(200,32,44,.22)';x.beginPath();x.arc(X,Y,34,0,7);x.fill();x.translate(X,Y);x.rotate(Math.atan2(dx,dy)*-1+PI);x.beginPath();x.moveTo(0,-24);x.lineTo(16,16);x.lineTo(0,8);x.lineTo(-16,16);x.closePath();x.fillStyle='#c8202c';x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.restore();x.font='900 22px Overpass,Arial,sans-serif';x.textAlign='center';const t=off?'YOU (off map)':'YOU';x.lineWidth=5;x.strokeStyle='#fff';x.strokeText(t,X,Y-34);x.fillStyle='#c8202c';x.fillText(t,X,Y-34)}
function ftBlock(){return S.hLoot?'You can\u2019t fast travel with the Village Hall money. Drive it to the drop-off.':S.wanted?'You can\u2019t fast travel while the sheriff is after you. Lose them first.':S.drugs>0?'You can\u2019t fast travel while carrying drugs. Stash or sell them first.':''}
function go(s){const why=ftBlock();if(why){toast(why,3000);snd(220,.15,'triangle',.06);return}dlg('map',0);if(S.mode=='ride')rideOut(true);if(S.mode=='in')leave();if(S.mode=='drive'){const o=S.car;o.x=s.x;o.z=s.z;const n=nearRoad(s.x,s.z);if(n){const[a,b,c,d]=n[0],[,t]=segD(s.x,s.z,a,b,c,d);o.x=lerp(a,c,t);o.z=lerp(b,d,t);o.h=Math.atan2(c-a,d-b)}o.y=ground(o.x,o.z);o.v=0;S.x=o.x;S.z=o.z;place(o)}else{S.x=s.x;S.z=s.z;S.y=ground(s.x,s.z);[S.x,S.z]=hit(S.x,S.z,.4,S.y);if(s.nx!=null)S.yaw=Math.atan2(s.nx,s.nz);S.pitch=0}toast(s.n)}
$('mini').onclick=mapOpen;$('mapx').onclick=()=>dlg('map',0);$('mapc').onclick=e=>{const r=$('mapc').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*VW.w+VW.x,z=(e.clientY-r.top)/r.height*VW.h+VW.z;let b=null,bd=70;for(const s of spots){const d=Math.hypot(s.x-x,s.z-z);if(d<bd){bd=d;b=s}}pinSet(x,z,b&&bd<40?b.n:'');mapOpen()};
// ---- multiplayer: everyone with the page open shares their presence
const MP={room:null,user:null,peers:new Map(),names:{},me:null,col:'#2b6cb0',msg:null,lastSent:'',t0:Date.now()};
const SAYS=['Hi!','Meet me at the Freez-Ett','Race you!','Follow me','Pizza run?','On my way','Nice!','Wait up','Bye!'];
function label(text,bg){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.font='900 52px Overpass,Arial,sans-serif';const w=Math.min(500,x.measureText(text).width+44);x.fillStyle=bg;x.beginPath();x.roundRect((512-w)/2,6,w,80,22);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,48,470);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true,fog:false}));m.scale.set(3.4,.64,1);m.renderOrder=9;return m}
// Supabase Realtime: each tab broadcasts its own state a few times a second
const myName=()=>MP.nick;
MP.col=(()=>{const P=['#2563eb','#c2410c','#7c3aed','#0f766e','#be185d','#ca8a04','#0369a1','#4d7c0f'];try{let v=localStorage.gtaCol;if(!v){v=P[Math.random()*P.length|0];localStorage.gtaCol=v}return v}catch(e){return P[0]}})();
MP.nick=(()=>{try{const v=localStorage.gtaName;if(v)return v}catch(e){}return 'Player'+(1000+Math.random()*9000|0)})();
MP.me=(()=>{try{let v=sessionStorage.gtaId;if(!v){v=Math.random().toString(36).slice(2,12);sessionStorage.gtaId=v}return v}catch(e){return Math.random().toString(36).slice(2,12)}})();
function setName(v){v=clean(v).replace(/[^\p{L}\p{N} _.\-']/gu,'').slice(0,16).trim();if(!v)return false;MP.nick=v;try{localStorage.gtaName=v}catch(e){}MP.lastSent='';if(MP.ch)MP.ch.track({n:v}).catch(()=>{});return true}
async function mpStart(){try{const C=window.GTA_CONFIG;if(!C||!C.url||!C.key||!window.supabase)return;
 const sb=getSB();
 const ch=sb.channel('grove-town',{config:{broadcast:{self:false},presence:{key:MP.me}}});MP.ch=ch;
 ch.on('broadcast',{event:'st'},({payload:o})=>{if(!o||typeof o.id!='string'||o.id==MP.me)return;const id=o.id.slice(0,24);const p=MP.peers.get(id)||{peer:id,by:null};p.presence=o;p.seen=Date.now();MP.peers.set(id,p)});
 ch.on('broadcast',{event:'hi'},()=>{MP.lastSent=''});
 ch.on('presence',{event:'leave'},({key})=>drop(key));
 ch.subscribe(st=>{if(st==='SUBSCRIBED'){ch.track({n:MP.nick}).catch(()=>{});MP.room={presence:o=>ch.send({type:'broadcast',event:'st',payload:o})};MP.lastSent='';ch.send({type:'broadcast',event:'hi',payload:{}})}});
 $('chat').style.display='';$('sayx').onclick=()=>dlg('say',0);$('chat').onclick=chatOpen;$('ppl').onclick=chatOpen;$('sayf').onsubmit=e=>{e.preventDefault();const v=$('sayi').value;$('sayi').value='';$('sayn').textContent='0 / 120';say(v);dlg('say',0)};$('sayi').oninput=()=>{$('sayn').textContent=$('sayi').value.length+' / 120'};$('sayi').addEventListener('keydown',e=>e.stopPropagation());
 $('namef').onsubmit=e=>{e.preventDefault();if(setName($('namei').value)){toast('You’re now '+MP.nick,2500);muteList()}};$('namei').addEventListener('keydown',e=>e.stopPropagation())}catch(e){console.warn('multiplayer off',e)}}
setInterval(()=>{try{mpSend()}catch(e){}},1000);
function drop(id){const o=MP.peers.get(id);if(o&&o.obj){world.remove(o.obj.g);if(o.obj.car)world.remove(o.obj.car)}MP.peers.delete(id)}
function names(){}
function nameOf(p){return clean(p.presence?.n||'Player').slice(0,16)||'Player'}
const clean=v=>String(v).replace(/[\u0000-\u001f\u007f-\u009f­​-‏‪-‮⁠-⁯﻿-]/g,'').replace(/\s+/g,' ').trim().slice(0,120);
MP.mute=new Set();try{for(const i of JSON.parse(localStorage.cgmute||'[]'))MP.mute.add(i)}catch(e){}
const muteKey=p=>'n:'+nameOf(p).toLowerCase();
function logLine(who,text){const d=document.createElement('div'),b=document.createElement('b');b.textContent=who+': ';d.append(b,document.createTextNode(text));const L=$('log');L.append(d);while(L.children.length>5)L.firstChild.remove();setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),700)},14000)}
function say(s){s=clean(s);if(!s)return;MP.msg={s,t:Date.now()};MP.lastSent='';try{mpSend()}catch(e){}logLine('You',s);snd(660,.08)}
function muteList(){const m=$('mutes');m.replaceChildren();const ps=[...MP.peers.values()].filter(p=>p.obj);const h3=document.createElement('p');h3.textContent='Players in town';h3.style.fontWeight='700';m.append(h3);{const row=document.createElement('div');row.className='row';const n=document.createElement('b');n.textContent=MP.nick+' (you)';row.append(n);m.append(row)}for(const p of ps){const row=document.createElement('div');row.className='row';const n=document.createElement('b');n.textContent=nameOf(p);const b=document.createElement('button');const k=muteKey(p);b.textContent=MP.mute.has(k)?'Unmute':'Mute';b.onclick=()=>{MP.mute.has(k)?MP.mute.delete(k):MP.mute.add(k);try{localStorage.cgmute=JSON.stringify([...MP.mute])}catch(e){}if(MP.mute.has(k)&&p.obj&&p.obj.bub){p.obj.g.remove(p.obj.bub);p.obj.bub=null}muteList()};row.append(n,b);m.append(row)}}
function chatOpen(){if(open)return;const kb=window.event&&window.event.type=='keydown';muteList();dlg('say',1);
 // Escape closes the menu even while typing in it
 for(const id of['sayi','namei']){const i=$(id);if(i&&!i.escHook){i.escHook=1;i.addEventListener('keydown',e=>{if(e.key=='Escape'){e.preventDefault();i.blur();dlg('say',0)}})}}
 // only jump into the chat box when chat was opened from the keyboard, not from the Menu button
 if(kb)setTimeout(()=>{try{$('sayi').focus()}catch(e){}},50)}
function hexOf(c){return c?'#'+c.m.children[0].geometry.attributes.color.array.slice(0,3).reduce((a,v)=>a+Math.round(v*255).toString(16).padStart(2,'0'),''):''}
function mpSend(){if(!MP.room||S.mode=='title')return;const c=S.car;if(c&&!c.hex)c.hex=hexOf(c);const now=Date.now();
 // estimate own velocity (smoothed) so other players can predict movement between updates
 if(MP.lmo!=S.mode){MP.lmo=S.mode;MP.vx=MP.vz=0;MP.pt=0}if(MP.pt){const dt=(now-MP.pt)/1000;if(dt>0.01&&dt<3){const ax=(S.x-MP.px)/dt,az=(S.z-MP.pz)/dt;if(Math.hypot(ax,az)<90){MP.vx=(MP.vx||0)*.5+ax*.5;MP.vz=(MP.vz||0)*.5+az*.5}}}MP.px=S.x;MP.pz=S.z;MP.pt=now;
 const sp=Math.hypot(MP.vx||0,MP.vz||0),still=sp<.3,vx=still?0:+(MP.vx||0).toFixed(1),vz=still?0:+(MP.vz||0).toFixed(1);
 const g={x:+S.x.toFixed(1),y:+S.y.toFixed(1),z:+S.z.toFixed(1),h:+(c?c.h:S.yaw).toFixed(2),vx,vz,m:S.mode=='drive'?'d':(S.mode=='in'||S.mode=='cut')?'i':S.mode=='ride'?'r':'w',k:c?c.k:'',c:c?c.hex:'',pl:plKey()};if(S.mode=='in'){g.ix=+S.ix.toFixed(2);g.iz=+S.iz.toFixed(2);g.h=+S.yaw.toFixed(2)}if(S.ride){g.rd=S.ride.sid;g.st=S.ride.st}
 const o={g,n:MP.nick,who:{c:MP.col,f:fitStr()}};if(MP.msg)o.msg=MP.msg;o.id=MP.me;o.sid=MP.sid;pvpSendExtra(o);try{const t=ratNet();if(t)o.ty=t}catch(e){}
 // what counts as a real change: not tiny jitter
 const L=MP.lg,big=!L||L.m!=g.m||L.k!=g.k||L.c!=g.c||L.pl!=g.pl||L.rd!=g.rd||L.st!=g.st||(o.pv|0)!=(MP.lpv|0)||(o.dr|0)!=(MP.ldr|0)||o.hp!=MP.lhp||o.w!=MP.lw||o.n!=MP.ln||(MP.msg&&MP.msg.t)!=MP.lm||o.who.f!==MP.lf||MP.lastSent=='';
 const moved=L&&((o.ty&&(!MP.lty||Math.hypot(o.ty[0]-MP.lty[0],o.ty[1]-MP.lty[1])>1.2))||Math.hypot(g.x-L.x-(L.vx*(now-MP.ls)/1000),g.z-L.z-(L.vz*(now-MP.ls)/1000))>.6||Math.abs(Math.atan2(Math.sin(g.h-L.h),Math.cos(g.h-L.h)))>.12||(g.m=='i'&&L.m=='i'&&Math.hypot(g.ix-(L.ix??g.ix),g.iz-(L.iz??g.iz))>.25)||(vx==0&&vz==0)!=(L.vx==0&&L.vz==0));
 const gap=now-(MP.ls||0),rid=g.m=='r';
 const fight=g.m=='w'&&o.pv&&[...MP.peers.values()].some(p=>p.obj&&p.presence&&p.presence.pv&&Math.hypot(p.obj.x-S.x,p.obj.z-S.z)<15);
 if(big||(!rid&&moved&&gap>(fight?90:180))||(!rid&&!still&&gap>500)||gap>5000||(o.cp&&gap>200)||((o.bgd||o.dgd||o.bkg)&&gap>150)||(!!o.cp!=!!MP.hadCp)||(o.wn|0)!=(MP.lwn|0)||!!o.af!=!!MP.laf||!!o.bz!=!!MP.lbz){MP.hadCp=!!o.cp;MP.lwn=o.wn|0;MP.laf=!!o.af;MP.lbz=!!o.bz;MP.lg=g;MP.lf=o.who.f;MP.lpv=o.pv;MP.ldr=o.dr;MP.lhp=o.hp;MP.lw=o.w;MP.ln=o.n;MP.lm=MP.msg&&MP.msg.t;MP.lastSent='x';MP.ls=now;MP.lty=o.ty;try{MP.room.presence(o)}catch(e){}}}
function mpFrame(dt){if(!MP.room)return;let n=0;const now=Date.now();for(const[id,p]of MP.peers){if(now-p.seen>12000){drop(id);continue}const g=p.presence&&p.presence.g;if(!g||typeof g.x!='number'||!isFinite(g.x+g.z+g.y+g.h))continue;n++;
  if(!p.obj){const who=p.presence.who,col=typeof who?.c=='string'&&/^#[0-9a-f]{6}$/i.test(who.c)?who.c:'#2b6cb0',gr=new T.Group(),body=person(col,'#2b2320');gr.add(body);const nm=nameOf(p),lb=label(nm,'#00693e');lb.position.y=2.45;gr.add(lb);world.add(gr);p.obj={g:gr,lb,nm,car:null,ck:'',x:g.x,y:g.y,z:g.z,h:g.h,bub:null,bt:0,mt:p.presence.msg&&p.presence.msg.t||-1}}
  const o=p.obj,nm=nameOf(p);{const w=p.presence.who,fk=(w&&typeof w.f=='string'?w.f:'')+'|'+(w&&w.c);if(o.fk!==fk){const old=o.g.children[0],nb=fitBody(fitParse(w&&w.f,typeof w?.c=='string'&&/^#[0-9a-f]{6}$/i.test(w.c)?w.c:'#2b6cb0'));nb.visible=old.visible;nb.position.copy(old.position);nb.rotation.copy(old.rotation);old.parent=null;nb.parent=o.g;o.g.children[0]=nb;o.fk=fk;if(o.car)riderFit(o.car,fitParse(w&&w.f,(typeof w?.c=='string'&&/^#[0-9a-f]{6}$/i.test(w.c)?w.c:'#2b6cb0')))}}if(nm!=o.nm){o.g.remove(o.lb);o.lb=label(nm,'#00693e');o.lb.position.y=o.car?3.2:2.45;o.g.add(o.lb);o.nm=nm}
  const ahead=Math.min(1.5,(now-p.seen)/1000),cv=v=>Math.max(-70,Math.min(70,+v||0)),tx=g.x+cv(g.vx)*ahead,tz=g.z+cv(g.vz)*ahead,k=Math.min(1,dt*8),far=Math.hypot(tx-o.x,tz-o.z)>40;o.x=far?tx:lerp(o.x,tx,k);o.z=far?tz:lerp(o.z,tz,k);o.y=far?g.y:lerp(o.y,g.y,k);let dh=g.h-o.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));o.h+=dh*k;
  const ck=g.m=='d'&&KINDS[g.k]?g.k+(/^#[0-9a-f]{6}$/i.test(g.c)?g.c:'#888888'):'';if(ck!=o.ck){if(o.car)world.remove(o.car);o.car=ck?carMesh(g.k,ck.slice(-7)):null;if(o.car){const w=p.presence.who;riderFit(o.car,fitParse(w&&w.f,(typeof w?.c=='string'&&/^#[0-9a-f]{6}$/i.test(w.c)?w.c:'#2b6cb0')))}if(o.car)world.add(o.car);o.ck=ck;o.g.children[0].visible=!ck;o.lb.position.y=ck?3.2:2.45}
  rideDraw(p,o,g,nm);const inside=g.m=='i';o.g.visible=!inside;if(o.car){o.car.visible=!inside;o.car.position.set(o.x,o.y+.06,o.z);o.car.rotation.set(0,o.h,0)}o.g.position.set(o.x,o.y+(o.car?0:.04),o.z);if(!o.car)o.g.children[0].rotation.y=o.h+PI;rideDraw2(p,o,g,nm);try{roomPeer(p,o,g,nm,dt)}catch(e){}pvpRecv(p,o,nm);
  const m=p.presence.msg;if(m&&typeof m.s=='string'&&typeof m.t=='number'&&m.t!=o.mt){o.mt=m.t;const txt=clean(m.s);if(txt&&!MP.mute.has(muteKey(p))){if(o.bub)o.g.remove(o.bub);o.bub=label(txt.length>34?txt.slice(0,33)+'…':txt,'#14201a');o.bub.position.y=(o.car?3.2:2.45)+.75;o.g.add(o.bub);o.bt=Math.min(12,5+txt.length/12);if(S.mode!='title')logLine(nm,txt)}}
  if(o.bub&&(o.bt-=dt)<0){o.g.remove(o.bub);o.bub=null}}
 const e=$('ppl');e.style.display='block';e.textContent=(n+1)+' in town'}
// ---- light
const KF=[[0,'#0b1426','#1a2740',.12,.35],[5.5,'#1c2a4a','#5a5468',.15,.45],[7,'#6b9ac4','#f0c49a',1.2,.9],[10,'#4f8fc9','#c8dbe4',2.3,1.9],[16,'#5a94c8','#d4dbd6',2.1,1.8],[18.5,'#4a5f92','#f0a070',1.1,.8],[20,'#18233f','#3d3f5e',.15,.5],[24,'#0b1426','#1a2740',.12,.35]];
const cA=new T.Color(),cB=new T.Color();
function light(){let i=0;while(KF[i+1][0]<S.t)i++;const a=KF[i],b=KF[i+1],f=(S.t-a[0])/(b[0]-a[0]);skyU.a.value.set(a[1]).lerp(cA.set(b[1]),f);skyU.b.value.set(a[2]).lerp(cB.set(b[2]),f);scene.fog.color.copy(skyU.b.value);const si=lerp(a[3],b[3],f);sun.intensity=si;hemi.intensity=lerp(a[4],b[4],f);const an=clamp((S.t-6)/13,.06,.94)*PI,night=si<.6;sun.color.set(S.t>17&&S.t<19.5||S.t<7.5&&S.t>6?'#ffc890':night?'#9fb4e0':'#fff6e8');const sx=S.mode=='in'?0:S.x,sz=S.z;sun.target.position.set(sx,S.y,sz);sun.position.set(sx+Math.cos(an)*170,S.y+Math.sin(an)*150+25,sz+70);winMat.emissiveIntensity=night?.9:0;head.intensity=night&&S.mode=='drive'?160:0;if(S.car){const o=S.car,s=Math.sin(o.h),c=Math.cos(o.h);head.position.set(o.x+s*2,o.y+1,o.z+c*2);head.target.position.set(o.x+s*22,o.y,o.z+c*22)}if(S.mode=='in'){scene.fog.near=100;scene.fog.far=900}else{scene.fog.near=260;scene.fog.far=night?1100:1700}}
// ---- main loop
// ---- Riding together: passengers in another player's car ----
if(!MP.sid)MP.sid=(typeof MP.me=='string'&&/^[a-z0-9]{6,14}$/.test(MP.me))?MP.me:Math.random().toString(36).slice(2,12);
// seat offsets as [side * car width, forward * car length]; driver sits on the +x side
const SEATS={sedan:[[-.24,.04],[.24,-.2],[-.24,-.2]],suv:[[-.25,.04],[.25,-.2],[-.25,-.2]],van:[[-.24,.12],[.24,-.15],[-.24,-.15]],pickup:[[-.24,.1],[.24,-.3],[-.24,-.3]],bus:[[-.3,.33],[.3,.15],[-.3,.15]],sport:[[-.24,-.02]],muscle:[[-.24,-.02]]};
const seatsOf=k=>SEATS[k]||SEATS.sedan;
function seatPos(p,i){const K=KINDS[p.k]||KINDS.sedan,q=seatsOf(p.k)[i]||seatsOf(p.k)[0],s=Math.sin(p.h),c=Math.cos(p.h),sd=q[0]*K.w,fw=q[1]*K.l;return[p.x+c*sd+s*fw,p.z-s*sd+c*fw]}
function peerBySid(sid){for(const p of MP.peers.values())if(p.presence&&p.presence.sid==sid)return p;return null}
function hostPose(sid){if(sid==MP.sid){if(S.mode=='drive'&&S.car){const o=S.car;return{x:o.x,y:o.y,z:o.z,h:o.h,k:o.k,v:Math.abs(o.v)}}return null}
 const p=peerBySid(sid),g=p&&p.presence&&p.presence.g;if(!p||!p.obj||!g||g.m!='d'||!KINDS[g.k])return null;const o=p.obj;return{x:o.x,y:o.y,z:o.z,h:o.h,k:g.k,v:Math.hypot(+g.vx||0,+g.vz||0),p}}
function seatTaken(sid,i){for(const p of MP.peers.values()){const g=p.presence&&p.presence.g;if(g&&g.m=='r'&&g.rd==sid&&(g.st|0)==i)return p}return null}
function freeSeat(sid,k){const n=seatsOf(k).length;for(let i=0;i<n;i++)if(!seatTaken(sid,i))return i;return -1}
function rideOffer(){if(!MP.room)return null;for(const p of MP.peers.values()){const g=p.presence&&p.presence.g;if(!g||g.m!='d'||!p.obj||!p.obj.car||!p.presence.sid)continue;if(Math.hypot(p.obj.x-S.x,p.obj.z-S.z)>4.4)continue;
  const nm=nameOf(p),sp=Math.hypot(+g.vx||0,+g.vz||0);if(sp>3)return[`${nm} is moving`,()=>toast(`Wait for ${nm} to stop.`)];const i=freeSeat(p.presence.sid,g.k);
  if(i<0)return[`${nm}'s car is full`,()=>toast(`No empty seats in ${nm}'s ${KINDS[g.k].n}.`)];return[`Ride with ${nm}`,()=>rideIn(p.presence.sid,i,nm)]}return null}
function rideIn(sid,i,nm){if(S.wanted){}S.mode='ride';S.ride={sid,st:i,lost:0,nm:nm||'them'};S.yaw=0;S.pitch=0;S.lk=0;MP.lastSent='';snd(520,.08);toast(i==0?`You hopped in up front with ${nm}. Tap Get out (or E) to leave.`:`You hopped in the back with ${nm}. Tap Get out (or E) to leave.`,3500);hud()}
function rideOut(force,msg){const r=S.ride;if(!r)return;const p=hostPose(r.sid),bail=!force&&p&&Math.abs(p.v)>9?Math.abs(p.v):0;
 if(p){const K=KINDS[p.k]||KINDS.sedan,q=seatsOf(p.k)[r.st]||[.3,0],sg=q[0]<0?-1:1,[x,z]=seatPos(p,r.st),s=Math.sin(p.h),c=Math.cos(p.h),w=K.w/2+.8;[S.x,S.z]=hit(x+c*sg*w,z-s*sg*w,.35,p.y);S.y=ground(S.x,S.z,p.y+1);S.yaw=p.h+PI}
 else{[S.x,S.z]=hit(S.x+1.5,S.z,.35,S.y);S.y=ground(S.x,S.z,S.y+1)}
 const isB=p&&KINDS[p.k]&&KINDS[p.k].boat,BB=isB&&typeof bgBoardSpot=='function'?bgBoardSpot(S.x,S.z):null;if(BB){S.x=BB[0];S.z=BB[1];S.y=BB[2];S.yaw=p.h}else if(isB||ground(S.x,S.z,S.y+2)<-.3){const L=boatLanding({x:S.x,z:S.z});if(L){S.x=L[0];S.z=L[1];S.y=L[2]}else{const sh=shoreNear(S.x,S.z);if(sh){S.x=sh[0];S.z=sh[1];S.y=ground(sh[0],sh[1])}msg=(msg?msg+' ':'')+'You swam to shore.'}}
 S.mode='walk';S.ride=null;S.pitch=0;MP.lastSent='';if(msg)toast(msg,3000);if(bail){playerHurt(Math.min(45,Math.round((bail-8)*1.3)));toast('You bailed out at speed!',2200)}hud()}
function rideStep(dt){const r=S.ride,p=hostPose(r.sid);
 if(!p){const hp=peerBySid(r.sid);r.lost+=dt;if(hp&&hp.presence.g&&hp.presence.g.m!='d'){rideOut(true,`${r.nm} got out, so you did too.`);return}if(r.lost>3){rideOut(true,`You lost your ride with ${r.nm}.`);return}cam.position.set(S.x,S.y+1.6,S.z);cam.rotation.set(S.pitch,S.yaw,0);return}
 r.lost=0;const t=seatTaken(r.sid,r.st);if(t&&String(t.presence.sid)<MP.sid){const i=freeSeat(r.sid,p.k);if(i<0){rideOut(true,'Someone else grabbed that seat.');return}r.st=i;MP.lastSent=''}
 if(r.st>=seatsOf(p.k).length){rideOut(true,'That car doesn’t have room for you.');return}
 const[x,z]=seatPos(p,r.st);S.x=x;S.z=z;S.y=p.y+.35;S.rh=p.h;
 S.lk=Math.max(0,(S.lk||0)-dt);if(!S.lk&&p.v>2){S.yaw*=Math.exp(-dt*3);S.pitch*=Math.exp(-dt*3)}S.pitch=clamp(S.pitch,-.9,.35);
 const dist=p.k=='bus'?13:7.6,ca=p.h+S.yaw,hgt=2.9-S.pitch*6;cp.set(p.x-Math.sin(ca)*dist,0,p.z-Math.cos(ca)*dist);cp.y=Math.max(p.y+hgt,ground(cp.x,cp.z,p.y+3)+1);const k=Math.min(1,dt*9);if(cam.position.distanceTo(cp)>40)cam.position.copy(cp);else cam.position.lerp(cp,k);cam.lookAt(p.x,p.y+1.4,p.z)}
// how other players draw someone who is riding
function rideDraw(p,o,g,nm){if(g.m=='r'){const hp=hostPose(g.rd);if(hp){const q=seatPos(hp,g.st|0);o.x=q[0];o.z=q[1];o.y=hp.y+.2;o.h=hp.h}}}
function rideDraw2(p,o,g,nm){const r=g.m=='r';o.g.children[0].visible=!o.car&&!r;o.lb.position.y=o.car?3.2:r?3.0+.5*((g.st|0)+1):2.45;
 const mine=r&&g.rd==MP.sid;if(mine&&!o.withMe){o.withMe=1;if(S.mode=='drive'){toast(`${nm} hopped in your car.`,2500);snd(520,.08)}}else if(!mine&&o.withMe){o.withMe=0;if(S.mode=='drive')toast(`${nm} got out.`,2000)}}

// ---- Jenny, who rides her mobility scooter around town ----
let SC=null;
function scooterMesh(){const q=new G(),f=tf(0,0,0,0),red='#a8262b',blk='#1b1b1b',skin='#e8c3a2',hair='#b59a5d',top='#7c5d8c',pants='#4d5866',shoe='#d9d6cf';
 // scooter: deck, wheels, seat, tiller, basket, safety flag
 q.box(f,0,.16,0,.6,.12,1.25,red);q.box(f,0,.28,.48,.5,.1,.34,red);
 for(const[x,z]of[[-.3,.42],[.3,.42],[-.3,-.42],[.3,-.42]])q.box(f,x,0,z,.1,.26,.26,blk);
 q.box(f,0,.28,-.28,.1,.3,.1,'#333');q.box(f,0,.58,-.3,.52,.1,.46,'#2c2c2c');q.box(f,0,.68,-.52,.5,.5,.09,'#2c2c2c');
 for(const x of[-.27,.27])q.box(f,x,.78,-.3,.06,.05,.4,'#2c2c2c');
 q.box(f,0,.3,.56,.07,.72,.07,'#333');q.box(f,0,1,.52,.52,.05,.06,'#333');q.box(f,0,.9,.6,.18,.12,.06,'#4d7fb8');
 q.box(f,0,.55,.76,.42,.26,.3,'#7a7a72');q.box(f,0,.8,.76,.44,.02,.32,'#5e5e58');
 q.box(f,.22,.3,-.62,.025,1.95,.025,'#cfcfcf');q.box(f,.31,2.0,-.62,.18,.14,.015,'#ff7a1a');
 // Jenny, seated
 q.box(f,-.11,.63,-.06,.18,.15,.48,pants);q.box(f,.11,.63,-.06,.18,.15,.48,pants);
 q.box(f,-.11,.3,.22,.16,.36,.16,pants);q.box(f,.11,.3,.22,.16,.36,.16,pants);
 q.box(f,-.11,.28,.27,.16,.08,.26,shoe);q.box(f,.11,.28,.27,.16,.08,.26,shoe);
 q.box(f,0,.66,-.32,.5,.62,.3,top);
 for(const x of[-.3,.3]){q.box(f,x,.98,-.18,.12,.13,.36,top);q.box(f,x,.97,.1,.1,.1,.42,top);q.box(f,x*.85,.98,.38,.1,.1,.1,skin)}
 q.box(f,0,1.28,-.3,.13,.06,.12,skin);q.box(f,0,1.33,-.3,.27,.29,.27,skin);
 // dirty blonde hair: top, back, sides down to the shoulders
 q.box(f,0,1.56,-.31,.31,.11,.31,hair);q.box(f,0,1.12,-.45,.32,.48,.08,hair);q.box(f,-.155,1.22,-.33,.04,.36,.22,hair);q.box(f,.155,1.22,-.33,.04,.36,.22,hair);q.box(f,0,1.5,-.17,.28,.07,.03,hair);
 // glasses: two frames, a bridge and arms
 for(const x of[-.065,.065]){q.box(f,x,1.42,-.162,.1,.07,.015,'#1d1d1d');q.box(f,x,1.432,-.158,.07,.046,.012,'#a9c6d8')}
 q.box(f,0,1.445,-.162,.04,.015,.012,'#1d1d1d');for(const x of[-.138,.138])q.box(f,x,1.44,-.25,.012,.015,.17,'#1d1d1d');
 q.box(f,0,1.37,-.162,.06,.018,.01,'#b8665b');
 return q.mesh(mat)}
function scooterInit(){if(!D||!D.chains)return;const fz=ents.find(e=>e.id=='freez'),cx=fz?fz.ox:0,cz=fz?fz.oz:0;let best=null,bd=1e9;
 for(const[i,c]of D.chains.entries()){if(i==0||c.o||c.v>15)continue;const n=c.p.length/2;for(let j=0;j<n;j++){const d=Math.hypot(c.p[2*j]-cx,c.p[2*j+1]-cz);if(d<bd){bd=d;best={c,j}}}}
 if(!best)return;const n=best.c.p.length/2,m=scooterMesh();world.add(m);SC={p:best.c.p,n,s:clamp(best.j+4,1,n-2),dir:1,v:0,m,x:0,z:0,y:1e9,h:0,bub:null,bt:0,hold:0}}
function scooterTick(dt){if(!SC){if(typeof ents!='undefined'&&ents.length)scooterInit();if(!SC)return}const c=SC;
 const[x,z,dx,dz,l]=along(c.p,c.n,c.s),tx=dx*c.dir,tz=dz*c.dir,X=x-tz*3.3,Z=z+tx*3.3;
 let tgt=c.hold>0?0:3.4;c.hold=Math.max(0,c.hold-dt);const a=(S.x-X)*tx+(S.z-Z)*tz,b=Math.abs((S.x-X)*tz-(S.z-Z)*tx);if(S.mode!='in'&&S.mode!='title'&&a>0&&a<4&&b<1.4)tgt=0;
 c.v+=clamp(tgt-c.v,-6*dt,1.5*dt);c.s+=c.dir*c.v*dt/l;if(c.s>c.n-1.05||c.s<.05){c.dir*=-1;c.s=clamp(c.s,.05,c.n-1.05)}
 c.x=X;c.z=Z;c.y=ground(X,Z,c.y);const h=Math.atan2(tx,tz);let d=h-c.h;d=Math.atan2(Math.sin(d),Math.cos(d));c.h+=d*Math.min(1,dt*3);c.m.position.set(X,c.y+.02,Z);c.m.rotation.y=c.h;c.m.visible=Math.hypot(X-S.x,Z-S.z)<700;
 if(c.bub){c.bub.position.set(X,c.y+2.35,Z);if((c.bt-=dt)<0){world.remove(c.bub);c.bub=null}}}
function scooterSay(){const c=SC;if(!c)return;if(c.bub)world.remove(c.bub);c.bub=label('meh.','#14201a');c.bub.position.set(c.x,c.y+2.35,c.z);world.add(c.bub);c.bt=3;c.hold=2.5;toast('Jenny: “meh.”',2200);snd(180,.12,'triangle',.08)}
function scooterNear(r){return SC&&Math.hypot(SC.x-S.x,SC.z-S.z)<r}
function scooterBump(o,quiet){if(!SC)return false;const K=KINDS[o.k]||KINDS.sedan,dx=o.x-SC.x,dz=o.z-SC.z,d=Math.hypot(dx,dz)||1,m=K.l*.32+.75;if(d<m&&Math.abs(SC.y-o.y)<3){o.x+=dx/d*(m-d);o.z+=dz/d*(m-d);if(!quiet&&Math.abs(o.v)>3&&!(SC.bt>0))scooterSay();return true}return false}

// ---- Title theme: an original laid-back funk loop, synthesized live ----
const MUS={on:false,want:(()=>{try{return localStorage.gtaMusic!='0'}catch(e){return true}})(),t:0,step:0,timer:null,out:null,lead:null,leadG:null,rev:null,noise:null,pass:0};
const mf=n=>440*Math.pow(2,(n-69)/12);
// 8 bars: Cm9, Abmaj7, Fm9, G7 (twice)
const M_CH=[[51,55,58,62],[48,51,55,56],[56,60,63,67],[53,59,62,65]],M_BS=[36,44,41,43];
// bass per bar: [step, semitones above root, length in 16ths]
const M_BL=[[0,0,3],[3,12,1],[6,7,2],[8,0,2],[10,10,2],[13,12,1],[14,-1,2]];
// lead melody: [bar, step, midi, length]
const M_LD=[[0,0,67,4],[0,6,70,2],[0,8,72,6],[1,0,75,3],[1,3,74,3],[1,6,72,2],[1,8,70,8],[2,0,68,4],[2,4,72,2],[2,6,75,4],[2,10,77,2],[2,12,75,4],[3,0,74,6],[3,6,71,2],[3,8,67,8],
 [4,2,72,2],[4,4,75,2],[4,6,79,6],[4,12,77,4],[5,0,75,4],[5,4,72,4],[5,8,75,2],[5,10,74,6],[6,0,72,3],[6,3,70,3],[6,6,68,2],[6,8,72,4],[6,12,77,4],[7,0,75,4],[7,4,74,4],[7,8,71,6]];
const M_KICK=[0,7,10],M_SN=[4,12],M_SPB=60/90/4;
function musGraph(){const A=AC;MUS.out=A.createGain();MUS.out.gain.value=0;const cmp=A.createDynamicsCompressor();cmp.threshold.value=-14;cmp.ratio.value=4;MUS.out.connect(cmp).connect(A.destination);
 const len=A.sampleRate*1.8,ir=A.createBuffer(2,len,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}MUS.rev=A.createConvolver();MUS.rev.buffer=ir;const rg=A.createGain();rg.gain.value=.32;MUS.rev.connect(rg).connect(MUS.out);
 const nb=A.createBuffer(1,A.sampleRate,A.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;MUS.noise=nb;
 // lead: one gliding voice with vibrato
 const o1=A.createOscillator(),o2=A.createOscillator(),lp=A.createBiquadFilter(),g=A.createGain(),lfo=A.createOscillator(),lg=A.createGain();o1.type='triangle';o2.type='sawtooth';o2.detune.value=7;lp.type='lowpass';lp.frequency.value=2200;lp.Q.value=2;
 const g2=A.createGain();g2.gain.value=.25;lfo.frequency.value=5.4;lg.gain.value=14;lfo.connect(lg);lg.connect(o1.detune);lg.connect(o2.detune);g.gain.value=0;o1.connect(lp);o2.connect(g2).connect(lp);lp.connect(g);g.connect(MUS.out);g.connect(MUS.rev);
 o1.frequency.value=o2.frequency.value=mf(67);o1.start();o2.start();lfo.start();MUS.lead=[o1,o2];MUS.leadG=g}
function mNoise(t,dur,type,f,q,v,toRev){const A=AC,s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain();s.buffer=MUS.noise;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl).connect(g).connect(MUS.out);if(toRev)g.connect(MUS.rev);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
function mKick(t){const A=AC,o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(125,t);o.frequency.exponentialRampToValueAtTime(44,t+.13);g.gain.setValueAtTime(.95,t);g.gain.exponentialRampToValueAtTime(.001,t+.42);o.connect(g).connect(MUS.out);o.start(t);o.stop(t+.45)}
function mSnare(t){const A=AC,o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(205,t);o.frequency.exponentialRampToValueAtTime(150,t+.08);g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g).connect(MUS.out);o.start(t);o.stop(t+.14);mNoise(t,.2,'bandpass',1900,.7,.55,true)}
function mBass(t,n,d){const A=AC,o=A.createOscillator(),s=A.createOscillator(),lp=A.createBiquadFilter(),g=A.createGain(),sg=A.createGain();o.type='sine';s.type='sawtooth';sg.gain.value=.18;lp.type='lowpass';lp.frequency.setValueAtTime(700,t);lp.frequency.exponentialRampToValueAtTime(220,t+d);
 o.frequency.setValueAtTime(mf(n),t);s.frequency.setValueAtTime(mf(n),t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.62,t+.012);g.gain.setValueAtTime(.62,t+d*.75);g.gain.exponentialRampToValueAtTime(.001,t+d+.05);o.connect(g);s.connect(sg).connect(lp).connect(g);g.connect(MUS.out);o.start(t);s.start(t);o.stop(t+d+.08);s.stop(t+d+.08)}
function mPad(t,notes,d){const A=AC,lp=A.createBiquadFilter(),g=A.createGain();lp.type='lowpass';lp.frequency.value=950;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.35);g.gain.setValueAtTime(.055,t+d-.3);g.gain.linearRampToValueAtTime(0,t+d+.2);lp.connect(g);g.connect(MUS.out);g.connect(MUS.rev);
 for(const n of notes)for(const dt of[-8,8]){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=mf(n);o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+d+.25)}
 // soft electric-piano stab on beat 1
 for(const n of notes){const o=A.createOscillator(),eg=A.createGain();o.type='sine';o.frequency.value=mf(n+12);eg.gain.setValueAtTime(.05,t);eg.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(eg).connect(MUS.out);eg.connect(MUS.rev);o.start(t);o.stop(t+1)}}
function mLead(t,n,d){const g=MUS.leadG.gain;for(const o of MUS.lead)o.frequency.setTargetAtTime(mf(n)*(o==MUS.lead[1]?1:1),t,.035);g.cancelScheduledValues(t);g.setTargetAtTime(.13,t,.02);g.setTargetAtTime(0,t+d*.92,.05)}
function musStep(){const A=AC;while(MUS.t<A.currentTime+.15){const st=MUS.step,bar=(st>>4)%8,s=st%16,sw=(s%2?.028:0),t=MUS.t+sw,intro=MUS.pass==0&&bar<4;
  if(M_KICK.includes(s)||(s==15&&bar%2))mKick(t);if(M_SN.includes(s))mSnare(t);if(s%2==0||s==15)mNoise(t,s==14?.22:.045,'highpass',7400,.5,s==14?.14:(s%4==2?.16:.09),false);if(s==6&&bar%2==1)mNoise(t,.03,'highpass',8000,.5,.08,false);
  const ch=bar%4;if(s==0)mPad(t,M_CH[ch],M_SPB*16);
  for(const[b0,o,l]of M_BL)if(b0==s){const nx=M_BS[(ch+1)%4];mBass(t,o==-1?nx-1:M_BS[ch]+o,l*M_SPB*.92)}
  if(!intro)for(const[b,p,n,l]of M_LD)if(b==bar&&p==s)mLead(t,n,l*M_SPB);
  MUS.t+=M_SPB;MUS.step++;if(MUS.step%128==0)MUS.pass++}}
// Title theme: "Rap - Rap Beat" by SolarFLEX (Pixabay), looping
function musStart(){if(MUS.on||!MUS.want)return;audio();if(!AC)return;try{AC.resume()}catch(e){}if(!MUS.out){MUS.out=AC.createGain();MUS.out.gain.value=0;MUS.out.connect(AC.destination)}MUS.on=true;const go=b=>{if(!MUS.on||MUS.src)return;const s=AC.createBufferSource();s.buffer=b;s.loop=true;s.connect(MUS.out);s.start();MUS.src=s;const g=MUS.out.gain,n=AC.currentTime;g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(.22,n+1.2)};if(MUS.buf)go(MUS.buf);else if(!MUS.ld){MUS.ld=1;fetch('music/title.mp3').then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(d=>{MUS.buf=d;MUS.ld=0;go(d)}).catch(()=>{MUS.ld=0})}musBtn()}
function musStop(fade=1.8){if(!MUS.on)return;MUS.on=false;musBtn();if(!MUS.out)return;const now=AC.currentTime,g=MUS.out.gain;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+fade);const s=MUS.src;MUS.src=null;if(s)try{s.stop(now+fade+.05)}catch(e){}}
function musBtn(){const b=$('mus');if(b){b.textContent=MUS.on?'♫ Theme: on':'♫ Theme: off';b.setAttribute('aria-pressed',MUS.on)}}
(()=>{const t=$('title');if(!t)return;const b=document.createElement('button');b.id='mus';b.type='button';b.style.cssText='font:900 14px/1 Overpass,Arial,sans-serif;letter-spacing:.06em;background:#12081acc;color:#ffcf5a;border:2px solid #ffcf5a;border-radius:6px;padding:13px 14px 10px;cursor:pointer;min-height:48px;box-shadow:4px 4px 0 #12081a';
 b.onclick=e=>{e.stopPropagation();if(MUS.on){musStop(.4);MUS.want=false}else{MUS.want=true;musStart()}try{localStorage.gtaMusic=MUS.want?'1':'0'}catch(e){}};const go=$('go');(go||t).insertAdjacentElement(go?'afterend':'beforeend',b);musBtn();
 if(!MUS.want)return;const kick=e=>{if(S.mode!='title'||e.target==b||e.target.id=='go')return;musStart();if(MUS.on){removeEventListener('pointerdown',kick,true);removeEventListener('keydown',kick,true)}};addEventListener('pointerdown',kick,true);addEventListener('keydown',kick,true);
 b.textContent='♫ Tap anywhere for the theme'})();

// ---- Car damage: cops ram you, hard crashes hurt, a wrecked car won't drive ----
const hpOf=o=>o.hp==null?100:o.hp;
const PUFFS=[];
function carHit(o,amt){if(!o||o.wreck)return;if(KINDS[o.k]&&KINDS[o.k].tough)amt*=.35;o.hp=Math.max(0,hpOf(o)-amt);S.shake=Math.min(.55,(S.shake||0)+amt/45);snd(50+rnd()*25,.32,'square',.2);snd(260+rnd()*80,.09,'sawtooth',.07);if(o.hp<=0)wreck(o);hud()}
// a vehicle that goes mostly under the water is done for; you swim back to the nearest bank
function shoreNear(x,z){for(let r=3;r<=260;r+=3)for(let k=0;k<24;k++){const a=k/24*PI*2,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(tri(X,Z)>.4&&!hit(X,Z,.5,tri(X,Z))[2])return[X,Z]}return null}
function carSink(o){o.sunk=1;o.hp=0;o.v=0;o.sl=0;o.w=0;if(!o.wreck)wreck(o);snd(120,.6,'sine',.12);setTimeout(()=>{if(S.car!==o)return;exitCar();const p=shoreNear(o.x,o.z);if(p){S.x=p[0];S.z=p[1];S.y=ground(p[0],p[1])}toast(o.mine?'Your car sank. You swam back to shore. You can get a fresh one from My cars.':'The car sank. You swam back to shore.',4000);hud()},1100)}
function wreck(o){o.wreck=1;o.v=0;try{o.m.traverse(m=>{if(m.material&&!m.userData.burnt){m.material=m.material.clone();if(m.material.color)m.material.color.multiplyScalar(.42);m.userData.burnt=1}})}catch(e){}
 snd(38,.9,'sawtooth',.25);snd(90,.5,'square',.15);if(o==S.car)toast(o.mine?'Your car is wrecked! Get out and run. You can get a fresh one from My cars.':'This car is wrecked! Get out and run.',4200)}
// wrecks clear themselves away once nobody's sitting in them for 30 seconds
function wreckTick(dt){for(let i=cars.length-1;i>=0;i--){const c=cars[i];if(!c.wreck||c===S.car)continue;c.wreckT=(c.wreckT||0)+dt;if(c.wreckT>30){world.remove(c.m);if(c.tag)world.remove(c.tag);if(c.tagBack)world.remove(c.tagBack);cars.splice(i,1)}}}
// is a building or other solid thing between two points? (sampled every 2.5 m)
function losBlocked(x0,z0,x1,z1,y){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/2.5);for(let i=1;i<n;i++){const t=i/n;if(hit(x0+(x1-x0)*t,z0+(z1-z0)*t,1.2,y)[2])return true}return false}
// the closest road-network point that can actually be seen from here (not one through a wall)
function navNearVis(x,z,y){if(!NAV)navBuild();const P=NAV.P,n=P.length/2,c=[];for(let i=0;i<n;i++){const d=Math.abs(P[2*i]-x)+Math.abs(P[2*i+1]-z);if(d<90)c.push([Math.hypot(P[2*i]-x,P[2*i+1]-z),i])}c.sort((a,b)=>a[0]-b[0]);for(const[,i]of c.slice(0,14))if(!losBlocked(x,z,P[2*i],P[2*i+1],y))return i;return navNear(x,z)}
function copWet(x,z){try{if(typeof BG!='undefined'&&BG.on&&typeof bgOnDeck=='function'&&bgOnDeck(x,z))return true}catch(e){}return ground(x,z)<-.9}
function navShore(x,z){if(!NAV)navBuild();const P=NAV.P,n=P.length/2;let b=-1,bd=1e9;for(let i=0;i<n;i++){const dx=P[2*i]-x,dz=P[2*i+1]-z;if(Math.abs(dx)>260||Math.abs(dz)>260)continue;const d=Math.hypot(dx,dz);if(d<bd&&!copWet(P[2*i],P[2*i+1])){let ok=true;for(const q of[4,8])for(let k=0;k<4&&ok;k++){const a=k*PI/2;if(copWet(P[2*i]+Math.sin(a)*q,P[2*i+1]+Math.cos(a)*q))ok=false}if(ok){bd=d;b=i}}}return b}
// after getting stuck: head for the first clear spot off to the side, favoring the side closer to the target
function copDetour(c,gx,gz){const w=Math.atan2(gx-c.x,gz-c.z),side=(c.stk||0)%2?-1:1;for(const a of[70,110,40,150])for(const sg of[side,-side]){const r=w+sg*a*PI/180,x=c.x+Math.sin(r)*16,z=c.z+Math.cos(r)*16;if(!losBlocked(c.x,c.z,x,z,c.y)&&!hit(x,z,1.5,c.y)[2]&&!copWet(x,z)&&!cars.concat(traffic).some(o=>o.x!=null&&o!=c&&Math.hypot(o.x-x,o.z-z)<4)){c.det=[x,z];c.detT=3.5;return}}}
function copRam(o,p){if((p.hitT||0)>0||(S.ramCD||0)>0)return;S.ramCD=2.5;const rel=Math.hypot(Math.sin(o.h)*o.v-Math.sin(p.h)*p.v,Math.cos(o.h)*o.v-Math.cos(p.h)*p.v),dmg=clamp((4+rel*1.25)*1.15,4.6,28.75);p.hitT=3.5;if(!p.block&&Math.abs(o.v)<4)p.rev=.55;
 if(!S.ramTip){S.ramTip=1;toast('The sheriff is ramming you! Watch your car health.',3000)}carHit(o,dmg)}
let PUFTEX=null;function pufTex(){if(PUFTEX)return PUFTEX;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);PUFTEX=new T.CanvasTexture(c);return PUFTEX}
function puff(x,y,z,dark){if(PUFFS.length>90){const q=PUFFS.shift();world.remove(q.s);q.s.material.dispose()}const m=new T.SpriteMaterial({map:pufTex(),color:dark?0x232323:0x8f8f8f,transparent:true,opacity:dark?.72:.5,depthWrite:false}),s=new T.Sprite(m);s.position.set(x+(rnd()-.5)*.5,y,z+(rnd()-.5)*.5);s.scale.setScalar(.7);world.add(s);PUFFS.push({s,t:0,life:dark?2.6:1.8,dark,vx:(rnd()-.5)*.6,vz:(rnd()-.5)*.6})}
function smokeTick(dt){const emit=(o,rate,dark)=>{if(rnd()<rate*dt){const K=KINDS[o.k]||KINDS.sedan;puff(o.x+Math.sin(o.h)*K.l*.32,o.y+1.05,o.z+Math.cos(o.h)*K.l*.32,dark)}};
 if(S.car&&!S.car.wreck&&hpOf(S.car)<45)emit(S.car,(45-hpOf(S.car))/4+2,hpOf(S.car)<20);
 for(const c of cars)if(c.wreck&&Math.hypot(c.x-S.x,c.z-S.z)<220)emit(c,9,true);
 for(let i=PUFFS.length-1;i>=0;i--){const q=PUFFS[i];q.t+=dt;const f=q.t/q.life;q.s.position.x+=q.vx*dt;q.s.position.z+=q.vz*dt;q.s.position.y+=(q.dark?1.7:1.3)*dt;q.s.scale.setScalar(.7+f*(q.dark?3.2:2.2));q.s.material.opacity=(q.dark?.72:.5)*(1-f);if(f>=1){world.remove(q.s);q.s.material.dispose();PUFFS.splice(i,1)}}}
function hpBar(o){const h=Math.round(hpOf(o)),col=h>60?'#3fbf5f':h>30?'#f2b632':'#e2412f';return`${o.k=='moto'||o.k=='dirt'?'Bike':isBoat(o)?'Boat':'Car'} <b style="display:inline-block;width:64px;height:10px;border-radius:5px;background:#0004;box-shadow:inset 0 0 0 1px #0006;vertical-align:-1px;overflow:hidden"><b style="display:block;height:100%;width:${h}%;background:${col}"></b></b> ${o.wreck?'Wrecked':h+'%'}`}

// ---- Scratch-off tickets at the gas stations: $100, 1 in 6.2 wins $500 ----
const TICKET={price:100,prize:600,odds:6.2};
function fairRoll(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
function scratchUI(id){if(S.money<TICKET.price-.001){toast(`Tickets are ${money(TICKET.price)}. You have ${money(S.money)}.`,2600);return}
 S.money-=TICKET.price;save();hud();snd(660,.08);const win=fairRoll()<1/TICKET.odds,pl=P[id];
 const SYM=['$500','$500','$500'],LOSE=[['$500','$500','★'],['$500','★','$500'],['★','$500','♥'],['♥','♣','$500'],['★','♥','♣'],['$500','♣','♣']],sy=win?SYM:LOSE[Math.floor(fairRoll()*LOSE.length)];
 let done=false;
 $('menub').innerHTML=`<h2>${pl.n}</h2><p>Match three <b>$500</b> to win. You have ${money(S.money)}.</p>
 <div id="tk" style="position:relative;margin:10px auto 6px;width:300px;max-width:100%;border-radius:12px;background:linear-gradient(135deg,#1d4e89,#2e7d5b);padding:12px 12px 14px;box-shadow:0 6px 18px #0004;color:#fff;user-select:none;-webkit-user-select:none">
  <div style="font:900 20px/1 Anton,Impact,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#ffd84a;text-shadow:2px 2px 0 #0a1f33">River Town Riches</div>
  <div style="font-size:12px;opacity:.9;margin:3px 0 9px">$100 ticket · Match 3: win $500 + your $100 back · Odds 1 in 6.2</div>
  <div style="position:relative;height:92px;border-radius:8px;overflow:hidden;background:#fff7dd">
   <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:space-around;color:#12201a;font:900 26px/1 Anton,Impact,sans-serif">${sy.map(x=>`<span>${x}</span>`).join('')}</div>
   <canvas id="tkc" width="276" height="92" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:pointer"></canvas>
  </div></div>
 <p id="tkm" style="text-align:center;min-height:1.4em;margin:6px 0 0;font-weight:700">Scratch the silver with your mouse or finger.</p>
 <div class="act"><button id="tkr">Reveal all</button><button id="tkb">Buy another (${money(TICKET.price)})</button><button id="tkx" class="p">Done</button></div>`;
 const cv=$('tkc'),cx=cv.getContext('2d'),W=cv.width,H=cv.height;
 const g=cx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#c9ccd1');g.addColorStop(.5,'#eef0f2');g.addColorStop(1,'#a9adb4');cx.fillStyle=g;cx.fillRect(0,0,W,H);
 cx.fillStyle='#8a8f97';for(let i=0;i<260;i++)cx.fillRect(Math.random()*W,Math.random()*H,2,2);cx.fillStyle='#6b7079';cx.font='900 18px Overpass,Arial,sans-serif';cx.textAlign='center';cx.fillText('SCRATCH HERE',W/2,H/2+6);
 const finish=()=>{if(done)return;done=true;cx.clearRect(0,0,W,H);const m=$('tkm');
  if(win){S.money+=TICKET.prize;save();hud();m.innerHTML=`<span style="color:#1f8a3a">Winner! You won $500 and got your $100 back (${money(TICKET.prize)}).</span>`;toast('Scratch-off winner: +$500 profit!',3000);snd(880,.12);setTimeout(()=>snd(1175,.14),120);setTimeout(()=>snd(1568,.3),260)}
  else{m.innerHTML='<span style="color:#9a2a2a">Not a winner. Better luck next time.</span>';snd(220,.25,'triangle',.08)}};
 let down=false,last=null,moves=0;const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
 const scr=(p)=>{cx.globalCompositeOperation='destination-out';cx.lineCap='round';cx.lineWidth=26;cx.beginPath();cx.moveTo(...(last||p));cx.lineTo(...p);cx.stroke();cx.globalCompositeOperation='source-over';last=p;
  if(++moves%6==0){const d=cx.getImageData(0,0,W,H).data;let c=0,t=0;for(let i=3;i<d.length;i+=32){t++;if(d[i]<40)c++}if(c/t>.55)finish()}};
 cv.onpointerdown=e=>{if(done)return;down=true;last=null;cv.setPointerCapture(e.pointerId);scr(pos(e));if(moves<2)snd(1400,.03,'sawtooth',.02)};cv.onpointermove=e=>{if(down&&!done)scr(pos(e))};cv.onpointerup=cv.onpointercancel=()=>{down=false;last=null};
 $('tkr').onclick=finish;$('tkx').onclick=()=>{if(!done)finish();dlg('menu',false)};$('tkb').onclick=()=>{if(!done)finish();scratchUI(id)};dlg('menu',true)}

// ===== Crime update: car wash repairs, fist fights, gang houses, stash house, armored truck =====
KINDS.armored={w:2.4,l:6.4,v:28,n:'armored truck'};
S.hp=100;S.hpT=99;S.punchT=0;S.blockM=0;S.blockT=0;
const DRUG_PRICE=100;
(()=>{try{const d=JSON.parse(localStorage.gtaDrugs||'{}');S.drugs=Math.max(0,d.c|0);S.stash=Math.max(0,d.s|0)}catch(e){S.drugs=0;S.stash=0}})();
function drugSave(){try{dkFix();localStorage.gtaDK=JSON.stringify(DK)}catch(e){}try{localStorage.gtaDrugs=JSON.stringify({c:S.drugs,s:S.stash})}catch(e){}try{cloudSoon()}catch(e){}}
// three kinds of product, all counted in S.drugs (on you) and S.stash (at the safe houses); DK splits those counts by kind.
// Weed sells for $100 a package, cocaine for $140, meth for $200. Street gang drops roll 80% weed, 15% cocaine, 5% meth.
const DRUGS={w:{n:'Weed',p:DRUG_PRICE,c:'#4f7a2a'},c:{n:'Cocaine',p:140,c:'#efefea'},m:{n:'Meth',p:200,c:'#8fcfe4'}},DK_T=['w','c','m'];
const DK={on:{w:0,c:0,m:0},st:{w:0,c:0,m:0}};
function dkFix(){for(const[b,T]of[['on',S.drugs|0],['st',S.stash|0]]){const o=DK[b];let s=o.w+o.c+o.m;if(s<T)o.w+=T-s;else for(const t of DK_T){if(s<=T)break;const k=Math.min(o[t],s-T);o[t]-=k;s-=k}}}
function dkSet(v){if(!v||typeof v!='object')return;for(const b of['on','st'])for(const t of DK_T)DK[b][t]=Math.max(0,((v[b]||{})[t])|0);dkFix()}
(()=>{try{dkSet(JSON.parse(localStorage.gtaDK||'null'))}catch(e){}dkFix()})();
const dkVal=o=>DK_T.reduce((a,t)=>a+o[t]*DRUGS[t].p,0);
const dkStr=o=>DK_T.filter(t=>o[t]).map(t=>`${DRUGS[t].n} ${o[t]}`).join(' · ')||'Nothing';
function dkRoll(){const r=Math.random();return r<.8?'w':r<.95?'c':'m'}
const isBlock=()=>(S.mode=='walk'||S.mode=='in')&&!open&&!S.gb&&!!(keys.KeyK||S.blockM||S.blockT);

// ---- car wash repairs
function washOffer(){const o=S.car;if(!o||Math.hypot(o.x-WASH.x,o.z-WASH.z)>12||Math.abs(o.v)>2.5)return null;
 if(o.wreck)return['Too wrecked to fix',()=>toast('The car wash can’t save this one.',2600)];
 const h=hpOf(o);if(h>=99.5)return null;const cost=Math.ceil((100-h)*.5)+5;
 return[`Repair car · ${money(cost)}`,()=>{if(S.wanted){toast('Not with the sheriff on your tail. Lose them first.',3000);return}if(S.money<cost-.001){toast(`Repairs are ${money(cost)}. You have ${money(S.money)}.`,2800);return}
  S.money-=cost;save();o.hp=100;hud();snd(300,.45,'sine',.08);setTimeout(()=>snd(520,.3),420);toast('Good as new. Scrubbed, patched and buffed.',2800)}]}

// ---- overlay: fists, hurt flash, punch/block buttons
const CSTY=document.createElement('style');CSTY.textContent=`#fists{position:fixed;left:50%;bottom:-62px;width:500px;max-width:92vw;height:220px;transform:translateX(-50%);pointer-events:none;display:none;z-index:1}
#fists i{position:absolute;bottom:0;width:96px;height:124px;border-radius:46px 46px 30px 30px;background:linear-gradient(180deg,#e9c2a2,#c99a78);box-shadow:inset 0 -20px 0 #b9876a,inset 0 12px 0 #f3d6bd,0 0 0 3px #4a2f22;transition:transform .09s ease-out}
#fists .fl{left:6%;transform:rotate(16deg)}#fists .fr{right:6%;transform:rotate(-16deg)}
#fists.blk .fl{transform:translate(86px,-80px) rotate(6deg)}#fists.blk .fr{transform:translate(-86px,-80px) rotate(-6deg)}
#fists.pr .fr{transform:translate(-150px,-120px) scale(.66) rotate(-2deg)}#fists.pl .fl{transform:translate(150px,-120px) scale(.66) rotate(2deg)}
#hurt{position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 170px 50px #d00000;opacity:0;transition:opacity .4s;z-index:1}
#fight{display:none;position:fixed;z-index:4;width:126px;height:124px;pointer-events:none}#fight button{position:absolute;pointer-events:auto;border-radius:50%;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;font-weight:900;box-shadow:inset 0 0 0 2px #14201a,0 3px 10px #0006;-webkit-tap-highlight-color:transparent}#fight #fpunch{width:66px;height:66px;right:0;bottom:0;font-size:14px}#fight #fblock{width:52px;height:52px;right:74px;bottom:2px;font-size:12px}#fight #fwpn{width:48px;height:48px;right:9px;bottom:74px;font-size:18px;background:#f3eedd}#fight #fwpn small{display:block;font-size:9px;font-weight:800;margin-top:2px;max-width:44px;overflow:hidden;white-space:nowrap}
#fpunch{background:#ffc61a;color:#14201a}#fblock{background:#e9e3cf;color:#14201a}#fblock.on{background:#2a5aa5;color:#fff}`;document.head.appendChild(CSTY);
{const st=document.createElement('style');st.textContent='#fists[data-w=none]{display:none!important}';document.head.appendChild(st)}const FX=document.createElement('div');FX.id='fists';FX.innerHTML='<i class="fl"></i><i class="fr"></i>';document.body.appendChild(FX);
const HURT=document.createElement('div');HURT.id='hurt';document.body.appendChild(HURT);
const FB=document.createElement('div');FB.id='fight';FB.innerHTML='<button id="fwpn" type="button">Fists</button><button id="fblock" type="button">Block</button><button id="fpunch" type="button">Punch</button>';document.body.appendChild(FB);
{const b=$('fblock'),on=v=>{S.blockT=v;b.classList.toggle('on',!!v)};b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();on(1)});for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>on(0));
 $('fpunch').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();punch()});$('fwpn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!open)cycleWeapon()})}
addEventListener('keydown',e=>{if(!fightSpace()||open||e.repeat)return;if(e.code=='KeyJ')punch()});
cv.addEventListener('pointerdown',e=>{if(!fightSpace()||open||e.pointerType!='mouse')return;if(e.button==0&&document.pointerLockElement==cv)punch();if(e.button==2)S.blockM=1});
addEventListener('pointerup',e=>{if(e.button==2)S.blockM=0});cv.addEventListener('contextmenu',e=>e.preventDefault());
let fistT=0,fistSide=0;

// ---- enemies (gang members and armored-truck guards)
const FOES=[],LOOT=[];
const GANGS=[{n:'Hollow Boys',shirt:'#6d1f2a',hat:'#151515'},{n:'Pike Kings',shirt:'#14706b',hat:'#efefef'},{n:'Holmes Crew',shirt:'#24345e',hat:'#d4a017'}];
function thugMesh(gc,guard){const o=new T.Group(),q=new G(),f=tf(0,0,0,0),skin=['#e7bd9b','#c98f67','#8a5a3c'][Math.random()*3|0],pants=guard?'#2b2f36':'#22262e',shirt=guard?'#5b6470':gc.shirt;
 q.box(f,-.11,0,0,.18,.82,.2,pants);q.box(f,.11,0,0,.18,.82,.2,pants);q.box(f,0,.8,0,.5,.64,.3,shirt);q.box(f,-.32,.82,0,.13,.58,.18,shirt);q.box(f,-.32,.74,0,.12,.1,.14,skin);
 q.box(f,0,1.45,0,.26,.28,.26,skin);for(const e of[-.06,.06])q.box(f,e,1.6,.131,.035,.035,.01,'#222');
 if(guard){q.box(f,0,1.68,0,.3,.08,.3,'#1d2733');q.box(f,0,1.68,.17,.3,.03,.12,'#1d2733');q.box(f,.12,1.2,.155,.1,.1,.01,'#c9a227')}else{q.box(f,0,1.68,-.01,.3,.1,.3,gc.hat);q.box(f,0,1.68,.17,.28,.03,.13,gc.hat)}
 o.add(q.mesh(mat));const ap=new T.Group();ap.position.set(.32,1.4,0);const aq=new G();aq.box(f,0,-.58,0,.13,.58,.18,shirt);aq.box(f,0,-.68,0,.12,.1,.14,skin);ap.add(aq.mesh(mat));o.add(ap);
 const bang=label('!','#c0181b');bang.scale.multiplyScalar(.36);bang.position.y=2.2;bang.visible=false;o.add(bang);
 const bc=document.createElement('canvas');bc.width=64;bc.height=10;const bt=new T.CanvasTexture(bc),bar=new T.Sprite(new T.SpriteMaterial({map:bt,depthTest:false,transparent:true}));bar.scale.set(.9,.14,1);bar.position.y=2.05;bar.visible=false;o.add(bar);
 world.add(o);return{o,arm:ap,bang,bar,bc,bt}}
function foeBar(f){const c=f.m.bc.getContext('2d'),k=clamp(f.hp/f.max,0,1);c.clearRect(0,0,64,10);c.fillStyle='#000a';c.fillRect(0,0,64,10);c.fillStyle=k>.5?'#e2412f':k>.25?'#f2b632':'#ff7a1a';c.fillRect(1,1,62*k,8);f.m.bt.needsUpdate=true;f.m.bar.visible=k<1&&f.st!='ko'}
function addFoe(x,z,post,grp,guard,inRoom,colors){const f={room:!!inRoom,x,z,y:inRoom?0:ground(x,z),h:Math.random()*6.3,post,g:grp,guard,hp:guard?80:60,max:guard?80:60,st:'idle',t:0,dmg:guard?16:12,spd:guard?4.6:4.2,wind:guard?.48:.58,rec:guard?.9:1.15,loot:guard?0:1+(Math.random()*2|0),m:thugMesh(colors||grp.gang||GANGS[0],guard)};if(inRoom){world.remove(f.m.o);room.add(f.m.o)}FOES.push(f);foePlace(f);return f}
function foePlace(f){f.m.o.position.set(f.x,f.y,f.z);if(f.st!='ko')f.m.o.rotation.set(0,f.h,0)}
function foeRemove(f){world.remove(f.m.o);room.remove(f.m.o);f.m.bt.dispose();const i=FOES.indexOf(f);if(i>=0)FOES.splice(i,1)}
// fights hurt about 18% more, the same as having about 15% less health against gang members, the sheriff and other players
const FIGHT_HURT=1.18;
function playerHurt(n){S.stT=0;if(S.armor>0){const a=Math.min(S.armor,n);S.armor-=a;n-=a;gearSave();if(S.armor<=0)toast('Your body armor is shot.',1800)}S.hp=Math.max(0,S.hp-n);S.hpT=0;S.shake=Math.min(.35,(S.shake||0)+.22);HURT.style.transition='none';HURT.style.opacity=.75;requestAnimationFrame(()=>{HURT.style.transition='opacity .45s';HURT.style.opacity=0});snd(95,.22,'square',.16);snd(60,.3,'sine',.25);hud();if(S.hp<=0)knockedOut()}
function knockedOut(){const dsF=(()=>{try{return dsJobLive()}catch(e){return false}})();if(dsF)BK.failing=1;try{dsLose('You got knocked out.')}catch(e){}try{if(BF.on){const m=crewMember();if(BF.towing||BF.tow===MP.sid)bfDropTow();bfClean();if(crewOn())crewEv('bff',m?'k':1);setTimeout(()=>toast(m?'You got knocked out, so the barge job fell apart for your whole crew.':'The barge job fell apart. Your setups are still good: try it again another night.',5000),3500)}}catch(e){}try{cornFail('You got knocked out.')}catch(e){}if(S.mode=='in'){for(const f of FOES.filter(f=>f.room))foeRemove(f);S.pendingWanted=0;S.place=null;room.visible=false;room.clear();world.visible=sky.visible=sun.visible=hemi.visible=true;S.mode='walk'}const pk=pvpKOdrop(),lost=S.drugs,take=pk?0:Math.min(S.money,20+Math.floor(Math.random()*31));S.money-=take;S.hLoot=0;S.hot=0;try{if(H.dhot){H.drill=0;H.dhot=0;heistSave()}}catch(e){}if(TRK)TRK.alarmT=0;S.drugs=0;drugSave();save();S.hp=60;S.hpT=99;S.blockM=S.blockT=0;
 for(const f of FOES)if(f.st!='ko')f.st='home';S.x=-252;S.z=-108;S.y=ground(S.x,S.z);[S.x,S.z]=hit(S.x,S.z,.5,S.y);S.yaw=PI;S.pitch=0;hud();
 $('heistb').innerHTML=`<h2>Knocked out</h2>${pk?`<p>${pk.by} knocked you out${lost?` and you dropped ${lost} package${lost>1?'s':''} where you fell`:''}. You came to on the bench outside the Village Hall.</p>`:`<p>You came to on the bench outside the Village Hall. Somebody went through your pockets: ${money(take)}${lost?` and ${lost} package${lost>1?'s':''}`:''} gone.</p>`}<div class="act"><button id="hgo" class="p">Get up</button></div>`;dlg('heist',true);$('hgo').onclick=()=>dlg('heist',false);if(dsF)bkFailMine('k')}
function foeKO(f,byCar){if(f.bg&&typeof bfFoeKO=='function')try{bfFoeKO(f)}catch(e){}if(f.onKO){const k=f.onKO;f.onKO=null;k()}f.st='ko';f.t=0;f.m.bang.visible=false;f.m.bar.visible=false;f.m.arm.rotation.x=0;f.m.o.rotation.set(-PI/2,f.h,0);f.m.o.position.y=f.y+.15;snd(70,.35,'sine',.3);
 if(byCar&&f.loot>0&&!f.room&&!S.carTip){S.carTip=1;toast('Run them over and the drugs get crushed. Fight them on foot to get the goods.',3600)}if(f.loot>0&&!f.room&&!byCar){const dt=dkRoll(),m=pkgMesh();const L={x:f.x+.4,z:f.z+.3,y:ground(f.x+.4,f.z+.3,f.y+1),n:f.loot,m,dt,rd:!!(REAL.m==1&&f.g&&f.g===realH()),gang:!!(f.g&&f.g.gang&&!f.g.mission&&!f.guard)};m.position.set(L.x,L.y+.02,L.z);LOOT.push(L);if(!S.lootTip){S.lootTip=1;toast('They dropped something. Walk over and pick it up.',3200)}}
 }
// picking up a street gang's drugs draws one star, unless your face is covered by the shiesty mask from The Realist
function gangHeat(L){if(!L||!L.gang||S.wanted)return;if(FIT.wear&&FIT.wear.face&&ITEMS[FIT.wear.face]&&ITEMS[FIT.wear.face].mask)return;setWanted(1,'Somebody saw you grab their product. Cover your face with a shiesty, a gaiter or a heist mask and they can’t pin it on you.')}
function pkgMesh(col){const q=new G(),f=tf(0,0,0,0);q.box(f,0,0,0,.42,.26,.3,col||'#8b6a43');q.box(f,0,.255,0,.43,.02,.08,'#e9e3cf');q.box(f,0,0,0,.08,.27,.31,'#e9e3cf');const m=q.mesh(mat);world.add(m);return m}
// Weapons: everything about a swing lives here, so melee weapons can be added later as new entries
// (dmg: hit damage, counter: extra damage on a stunned or interrupted enemy, range in metres, cd: seconds between swings, cone: how centred the target must be, sound: hit pitch)
const WEAPONS={none:{n:'Nothing',dmg:0,counter:0,range:2.5,cd:.3,cone:.45,sound:120},fists:{n:'Fists',dmg:20,counter:12,range:2.5,cd:.42,cone:.45,sound:120}};S.weapon=S.weapon||'none';
const wFix=w=>w=='none'||w=='fists'||(S.owned||[]).includes(w)?w:'none';
const wpn=()=>WEAPONS[S.weapon]||WEAPONS.fists;
const fightSpace=()=>S.mode=='in'?'room':S.mode=='walk'?'world':null;
function roomPush(x,z){x=clamp(x,-RM.w/2+.4,RM.w/2-.4);z=clamp(z,-RM.d/2+.6,RM.d/2-.4);for(const[ox,oz,w,d]of RM.obs){const a=x-ox,b=z-oz,ex=w-Math.abs(a),ez=d-Math.abs(b);if(ex>0&&ez>0){if(ex<ez)x=ox+Math.sign(a||1)*w;else z=oz+Math.sign(b||1)*d}}return[x,z]}
function punch(){const sp=fightSpace();if(!sp||open||S.punchT>0||isBlock())return;if(S.weapon=='none'){S.weapon='fists';gearSave();gearUI();toast('Fists up',800)}const W=wpn(),inR=sp=='room',PX=inR?S.ix:S.x,PZ=inR?S.iz:S.z;S.punchT=W.cd;fistT=.16;fistSide=S.weapon=='fists'?fistSide^1:1;snd(240,.07,'sawtooth',.04);S.energy=Math.max(0,S.energy-.3);
 const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);let best=null,bd=W.range;for(const f of FOES){if(f.st=='ko'||!!f.room!==inR)continue;const dx=f.x-PX,dz=f.z-PZ,d=Math.hypot(dx,dz);if(d<bd&&(inR||Math.abs(f.y-S.y)<1.6)&&(dx*fx+dz*fz)/(d||1)>W.cone){bd=d;best=f}}
 if(!best){if(!inR&&!pvpPunch())pedPunch(W,PX,PZ);return}if(best.imp&&typeof impPunch=='function'&&impPunch(best,PX,PZ)){foeKO(best,false);return}if(W.taser){taserHit(best);return}const f=best,inter=f.st=='wind'&&Math.random()<(f.guard?.25:.4),counter=inter||f.st=='stun',dmg=W.dmg+(counter?W.counter:0);f.hp-=dmg;if((f.bg||f.dgi!=null)&&typeof bfFoeHit=='function')bfFoeHit(f,dmg);if(f.bki!=null)try{dsFoeHit(f,dmg)}catch(e){}if(f.imp)try{impFoeHit(f,dmg)}catch(e){}if(f.sg!=null)try{msFoeHit(f,dmg)}catch(e){}const d=bd||1;const kb=W.kb||.45;f.x+=(f.x-PX)/d*kb;f.z+=(f.z-PZ)/d*kb;[f.x,f.z]=inR?roomPush(f.x,f.z):hit(f.x,f.z,.35,f.y);
 snd(counter?W.sound+30:W.sound,.16,'square',.14);snd(60,.18,'sine',.22);if(counter){toast('Counter!',800)}if(f.st=='idle'||f.st=='home'||f.st=='patrol')f.st='chase';
 if(f.hp<=0){foeKO(f,false);return}if(inter){f.st='stun';f.t=.55;f.m.bang.visible=false;f.m.arm.rotation.x=0}foeBar(f)}
function foeTick(dt){const onFoot=S.mode=='walk',fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);S.punchT=Math.max(0,S.punchT-dt);S.hpT+=dt;if(S.hpT>5&&S.hp<100){S.hp=Math.min(100,S.hp+dt*4);if((S.hp|0)%5==0)hud()}
 let fight=false;S.windNear=0;
 for(let i=FOES.length-1;i>=0;i--){if(!FOES[i])continue;const f=FOES[i],R=!!f.room;if(f.sg!=null&&crewOn()&&!msHost(f.sg)){try{msMirror(f,dt)}catch(e){}continue}f.msm=0;let PX=R?S.ix:S.x,PZ=R?S.iz:S.z,here=R?S.mode=='in':onFoot,tg=null;
  if(f.sg!=null&&crewOn()&&f.st!='ko'&&f.st!='patrol'){tg=msTarget(f,R);if(tg&&!tg.me){PX=tg.x;PZ=tg.z;here=true}else tg=null}
  if(f.st=='ko'){f.t+=dt;if(!R&&!f.bg&&f.t>40&&Math.hypot(f.x-S.x,f.z-S.z)>40)foeRemove(f);continue}if(f.st=='patrol'){foePlace(f);continue}
  const dx=PX-f.x,dz=PZ-f.z,d=Math.hypot(dx,dz)||.01,homeD=Math.hypot(f.x-f.post.x,f.z-f.post.z);
  if(!R&&!f.noCar&&S.mode=='drive'&&S.car&&Math.abs(S.car.v)>5&&Math.hypot(S.car.x-f.x,S.car.z-f.z)<KINDS[S.car.k].l*.42+.5){foeKO(f,true);continue}
  if(f.st=='idle'){if(here&&d<12&&(R||tg||Math.abs(S.y-f.y)<4)&&(R||losClear(f.x,f.z,PX,PZ,f.y))){f.st='chase';if(!f.g.yelled){f.g.yelled=1;toast(f.g.say||(f.guard?'Guard: “Step away from the truck!”':`${f.g.gang.n}: “Wrong street, buddy.”`),2400);snd(200,.2,'sawtooth',.05)}}
   else if(d<25)f.h+=Math.atan2(Math.sin(Math.atan2(dx,dz)-f.h),Math.cos(Math.atan2(dx,dz)-f.h))*Math.min(1,dt*2)}
  else if(f.st!='home'&&!R&&(!(tg||onFoot)||d>(f.leash?220:28)||(!f.leash&&homeD>36))){f.st='home';f.m.bang.visible=false}
  let mv=0,mx=0,mz=0;
  if(f.st=='home'){const hx=f.post.x-f.x,hz=f.post.z-f.z,hd=Math.hypot(hx,hz);if(hd<.7){f.st='idle';f.hp=f.max;foeBar(f)}else{mv=f.rush?4.3:2.6;mx=hx/hd;mz=hz/hd;f.h=Math.atan2(hx,hz)}}
  else if(f.st!='idle'){fight=true;f.h=Math.atan2(dx,dz)}
  if(f.st=='chase'){if(d>1.55){mv=f.spd;mx=dx/d;mz=dz/d}else{f.st='wind';f.t=f.wind;f.m.bang.visible=true;snd(330,.12,'triangle',.06)}}
  else if(f.st=='wind'){f.t-=dt;if(here&&d<3.2)S.windNear=1;f.m.arm.rotation.x=lerp(f.m.arm.rotation.x,1.4,Math.min(1,dt*14));if(d>1.9){mv=f.spd*.6;mx=dx/d;mz=dz/d}
   if(f.t<=0){f.m.bang.visible=false;f.m.arm.rotation.x=-1.55;
    if(tg&&d<2.4){msHitPeer(f,tg.sid,(f.dmg+Math.random()*6)*FIGHT_HURT);f.st='recover';f.t=f.rec+Math.random()*.5}
    else if(here&&d<2.4){const facing=(-dx*fx+-dz*fz)/d>.3;if(isBlock()&&facing){f.st='stun';f.t=.8;snd(950,.06,'square',.09);snd(500,.08,'square',.06);stamHit(f.wpn);if(!S.gb)toast('Blocked!',700)}else{playerHurt((f.dmg+Math.random()*6)*FIGHT_HURT);f.st='recover';f.t=f.rec+Math.random()*.5}}
    else{f.st='recover';f.t=f.rec}}}
  else if(f.st=='recover'||f.st=='stun'){f.t-=dt;f.m.arm.rotation.x=lerp(f.m.arm.rotation.x,0,Math.min(1,dt*7));if(f.st=='recover'&&d>1.7){mv=f.spd*.5;mx=dx/d;mz=dz/d}if(f.t<=0){if(d<1.75){f.st='wind';f.t=f.wind;f.m.bang.visible=true;snd(330,.12,'triangle',.06)}else f.st='chase'}}
  if(f.st=='idle'||f.st=='home')f.m.arm.rotation.x=lerp(f.m.arm.rotation.x,0,Math.min(1,dt*5));
  for(const o of FOES)if(o!=f&&o.st!='ko'&&!!o.room===R){const ax=f.x-o.x,az=f.z-o.z,ad=Math.hypot(ax,az);if(ad<.9&&ad>.001){f.x+=ax/ad*(.9-ad)*.5;f.z+=az/ad*(.9-ad)*.5}}
  if(mv){let X=f.x+mx*mv*dt,Z=f.z+mz*mv*dt;if(R){[f.x,f.z]=roomPush(X,Z)}else{[X,Z]=hit(X,Z,.35,f.y);const gy=ground(X,Z,f.y);if(gy>-1){f.x=X;f.z=Z}}}
  if(here&&d<.75){f.x-=dx/d*(.75-d);f.z-=dz/d*(.75-d)}
  if(R)f.y=0;else{const ty=ground(f.x,f.z,f.y+.6);f.y=ty>f.y?lerp(f.y,ty,Math.min(1,dt*12)):Math.max(ty,f.y-dt*12)}foePlace(f)}
 for(const L of LOOT)L.m.rotation.y+=dt*1.5;
 const near=FOES.some(f=>f.st!='ko'&&(f.room?S.mode=='in'&&Math.hypot(f.x-S.ix,f.z-S.iz)<16:onFoot&&Math.hypot(f.x-S.x,f.z-S.z)<16));FX.style.display=near||(S.weapon&&S.weapon!='fists'&&(onFoot||S.mode=='in'))?'block':'none';{const fb=$('fight'),on=touch&&!PAD.on&&(onFoot||S.mode=='in');fb.style.display=on?'block':'none';if(on)fightPos(fb)}
 fistT=Math.max(0,fistT-dt);FX.className=isBlock()?'blk':fistT>0?(fistSide?'pr':'pl'):'';
 if((onFoot||S.mode=='in')&&S.shake>0){cam.position.x+=(Math.random()-.5)*S.shake;cam.position.y+=(Math.random()-.5)*S.shake*.5;cam.position.z+=(Math.random()-.5)*S.shake;S.shake=Math.max(0,S.shake-dt*1.6)}}
// a robbery that goes wrong: the cashier jumps the counter and fights you inside the store
function cashierFight(id){const R=ROB[id],c={shirt:id=='clarks'?'#2a5aa5':'#c3262f',hat:'#202020'};if(RM&&RM.clerk)RM.clerk.visible=false;S.pendingWanted=1;
 const x=RM.cx,z=RM.cz+1.25,f=addFoe(x,z,{x,z},{gang:{n:'Cashier'},yelled:1},false,true,c);f.hp=f.max=55;f.loot=0;f.st='chase';
 f.onKO=()=>{const cash=R.lo+Math.floor(Math.random()*(R.hi-R.lo+1));S.hot=(S.hot||0)+cash;hud();toast(`The cashier is down. You grab ${money(cash)} from the register. Get out before the sheriff shows up!`,4200);snd(990,.25);snd(1320,.3)};
 toast('The cashier jumps the counter! Block when you see the “!”',3200);snd(200,.3,'sawtooth',.1)}


// ---- Gear from Family Dollar: melee weapons and body armor ----
Object.assign(WEAPONS,{
 bat:{n:'Baseball bat',dmg:30,counter:12,range:2.9,cd:.6,cone:.4,sound:95,kb:.9,price:110,blurb:'Hits hard and reaches farther, but swings slower.'},
 crowbar:{n:'Crowbar',dmg:26,counter:20,range:2.5,cd:.45,cone:.45,sound:160,kb:.5,price:160,blurb:'Fast swings and brutal counter-hits.'}});
const ARMOR={price:120,amount:50,max:4};const ADM_ARMOR=2000;
(()=>{try{const g=JSON.parse(localStorage.gtaGear||'{}');S.owned=Array.isArray(g.owned)?g.owned.filter(w=>WEAPONS[w]&&w!='fists'):[];S.weapon=wFix(g.weapon);S.armor=clamp(+g.armor||0,0,ADM_ARMOR);S.vests=clamp(+g.vests||0,0,ARMOR.max)|0}catch(e){S.owned=[];S.weapon='none';S.armor=0;S.vests=0}})();
function gearSave(){try{localStorage.gtaGear=JSON.stringify({owned:S.owned,weapon:S.weapon,armor:Math.round(S.armor),vests:S.vests|0})}catch(e){}try{cloudSoon()}catch(e){}}
function cycleWeapon(){const list=['none','fists',...S.owned];S.weapon=list[(list.indexOf(S.weapon)+1)%list.length];gearSave();snd(420,.06);toast(WEAPONS[S.weapon].n,900);gearUI();hud()}
function gearHTML(){const row=(k)=>{const w=WEAPONS[k],own=S.owned.includes(k);return`<div class="row"><b>${w.n}<br><span style="font-weight:500;font-size:13px;opacity:.75">${w.blurb}</span></b><span>${money(w.price)}</span><button class="q gb" data-g="${k}" style="width:auto;padding:0 12px"${own?' disabled':''}>${own?'Owned':'Buy'}</button></div>`};
 return`<h3 style="margin:16px 0 4px">Hardware aisle</h3>`+['pipe','bat','crowbar','knife'].map(row).join('')+(false?`<div class="row"><b>Heavy-duty drill<br><span style="font-weight:500;font-size:13px;opacity:.75">For Jeremy’s job. Gets used up on the safe.</span></b><span>${money(DRILL)}</span><button class="q gb" data-g="drill" style="width:auto;padding:0 12px">Buy</button></div>`:'')+`<div class="row"><b>Body armor<br><span style="font-weight:500;font-size:13px;opacity:.75">Each one soaks up ${ARMOR.amount} damage. It goes in your inventory (I) until you put it on. You have ${S.vests|0} of ${ARMOR.max}.</span></b><span>${money(ARMOR.price)}</span><button class="q gb" data-g="armor" style="width:auto;padding:0 12px">Buy</button></div>`}
function gearBind(id){$('menub').querySelectorAll('.gb').forEach(b=>b.onclick=()=>{const k=b.dataset.g,price=k=='armor'?ARMOR.price:k=='drill'?DRILL:WEAPONS[k].price;if(k=='armor'&&(S.vests|0)>=ARMOR.max){toast(`You already have the maximum of ${ARMOR.max} body armor.`,2600);return}if(S.money<price-.001){toast(`That’s ${money(price)}. You have ${money(S.money)}.`,2400);return}
  S.money-=price;save();if(k=='drill'){H.drill=1;heistSave();toast('Drill bought. That’s the last piece of prep.',2600)}else if(k=='armor'){S.vests=(S.vests|0)+1;toast(`Body armor bought (${S.vests} of ${ARMOR.max}). Put it on from your inventory (I).`,3000)}else{S.owned.push(k);S.weapon=k;toast(`${WEAPONS[k].n} bought and in hand. Press Q to switch weapons.`,3200)}gearSave();snd(880,.12);hud();gearUI();orderUI(id)})}
function gearConfiscate(){if(!S.owned.length)return '';const names=S.owned.map(k=>WEAPONS[k].n.toLowerCase());S.owned=[];S.weapon='none';gearSave();gearUI();return ` They also took your ${names.join(' and ')}.`}
// first-person weapon in hand, and a switch button
const GSTY=document.createElement('style');GSTY.textContent=`#fists .wp{position:absolute;right:15%;bottom:60px;display:none;transform-origin:50% 92%;transform:rotate(-24deg);transition:transform .1s ease-out}
#fists[data-w=bat] .wp{display:block;width:30px;height:250px;border-radius:16px 16px 10px 10px;background:linear-gradient(90deg,#9b6b3d,#d9a66a 45%,#a8743f);box-shadow:inset 0 -60px 0 #2b2b2b,0 0 0 3px #4a2f22}
#fists[data-w=crowbar] .wp{display:block;width:14px;height:230px;border-radius:7px;background:linear-gradient(90deg,#3a3f44,#8c949b 50%,#3a3f44);box-shadow:0 0 0 3px #1c1f22}
#fists[data-w=crowbar] .wp::after{content:"";position:absolute;top:-6px;left:-26px;width:34px;height:14px;border-radius:8px 0 0 8px;background:#5b6268;box-shadow:0 0 0 3px #1c1f22}
#fists.pr .wp,#fists.pl .wp{transform:translate(-120px,-40px) rotate(-82deg)}#fists.blk .wp{transform:translate(-70px,-60px) rotate(-60deg)}
#wpnb{display:none}`;document.head.appendChild(GSTY);
FX.insertAdjacentHTML('beforeend','<b class="wp"></b>');
{const b=document.createElement('button');b.id='wpnb';b.className='sm';b.type='button';b.onclick=()=>{if(!open)cycleWeapon()};$('br').insertBefore(b,$('gar'))}
// keeps the round fight buttons tucked against the right edge, clear of the Menu and action buttons: above them in portrait, beside them in landscape
function fightPos(fb){const r=$('br').getBoundingClientRect(),W=innerWidth,H=innerHeight;if(H>W){fb.style.right='12px';fb.style.bottom=Math.round(H-r.top+12)+'px'}else{fb.style.right=Math.round(W-r.left+12)+'px';fb.style.bottom=Math.round(Math.max(14,H-r.bottom))+'px'}}
function gearUI(){FX.dataset.w=S.weapon;{const fw=$('fwpn'),fp=$('fpunch'),nm=(n=>n[0].toUpperCase()+n.slice(1))((WEAPONS[S.weapon]||WEAPONS.fists).n.replace('Baseball ',''));if(fw){fw.innerHTML='⇄<small>'+(S.weapon=='none'?'Unarmed':S.weapon=='fists'?'Fists':nm)+'</small>';fw.style.display=S.owned&&S.owned.length?'':'none'}if(fp)fp.textContent=S.weapon=='none'||S.weapon=='fists'?'Punch':'Attack'}const b=$('wpnb');if(b){b.textContent=WEAPONS[S.weapon].n.replace('Baseball ','');b.style.display=(S.mode=='walk'||S.mode=='in')?'':'none'}}
addEventListener('keydown',e=>{if(e.code=='KeyQ'&&!e.repeat&&!open&&(S.mode=='walk'||S.mode=='in'))cycleWeapon()});

// ---- more stash houses, so nobody can camp one spot
const STASHES=[];
const STASH_HOUSES=[[-23.8,979.8,'Ridgeway Street'],[-96.1,-760.4,'High Street']];
function stashHouses(){for(const[tx,tz,st]of STASH_HOUSES){let b=null,bd=1e9;for(const h of D.houses){const d=Math.hypot(h[0]-tx,h[1]-tz);if(d<bd){bd=d;b=h}}if(!b||bd>25)continue;
  const[x,z,r,w,d]=b,nr=nearRoad(x,z);let rx=0,rz=1;if(nr){const[ax,az,bx,bz]=nr[0],[,u]=segD(x,z,ax,az,bx,bz);rx=lerp(ax,bx,u)-x;rz=lerp(az,bz,u)-z}
  const c=Math.cos(r),s=Math.sin(r),lx=rx*c-rz*s,lz=rx*s+rz*c;let nx,nz,half;if(Math.abs(lx)/w>Math.abs(lz)/d){nx=Math.sign(lx);nz=0;half=w/2}else{nx=0;nz=Math.sign(lz);half=d/2}
  const wx=x+(nx*c+nz*s)*half,wz=z+(-nx*s+nz*c)*half,ox=(nx*c+nz*s),oz=(-nx*s+nz*c),y=tri(x,z)+.35;
  const q=new G(),f=tf(0,0,0,0);q.box(f,0,0,-.04,1.05,2.1,.12,'#2f4a35');q.box(f,.36,1,.04,.08,.08,.06,'#c9a227');q.box(f,0,2.2,0,.24,.16,.16,'#fff2b0');q.box(f,0,-.35,.55,1.6,.35,1,'#9a948a');
  const m=q.mesh(mat);m.position.set(wx+ox*.06,y,wz+oz*.06);m.rotation.y=Math.atan2(ox,oz);world.add(m);
  STASHES.push({x:wx+ox*1.5,z:wz+oz*1.5,y,n:`Stash house on ${st}`,where:'Nobody on this street asks questions.'})}}

// ---- gang houses
let GH=null;
const GSPOTS=[[301.1,481.2,0],[159.3,-208,1],[-823.5,339.8,0],[348.7,121.1,1],[-63.6,-451.6,0],[-500.9,452.7,2]]; // [house x, house z, gang]
function gangInit(){GH=[];if(!D||!D.houses)return;
 for(const[tx,tz,gi]of GSPOTS){let b=null,bd=1e9;for(const h of D.houses){const d=Math.hypot(h[0]-tx,h[1]-tz);if(d<bd){bd=d;b=h}}if(!b||bd>25)continue;
  let px=b[0],pz=b[1];const nr=nearRoad(b[0],b[1]);if(nr){const[ax,az,bx,bz]=nr[0],[,u]=segD(b[0],b[1],ax,az,bx,bz),rx=lerp(ax,bx,u)-b[0],rz=lerp(az,bz,u)-b[1],rl=Math.hypot(rx,rz)||1,o=Math.max(b[3],b[4])/2+3.2;px=b[0]+rx/rl*Math.min(o,rl*.7);pz=b[1]+rz/rl*Math.min(o,rl*.7)}
  GH.push({x:b[0],z:b[1],px,pz,street:b[7]||'',gang:GANGS[gi],up:false,members:[],clearedAt:0,yelled:0})}}
function gangTick(){if(!GH){if(D&&D.houses)gangInit();if(!GH)return}const now=performance.now()/1000;
 for(const h of GH){const d=Math.hypot(h.px-S.x,h.pz-S.z);
  if(!h.up&&d<230&&(!h.clearedAt||now-h.clearedAt>360&&d>120)){h.up=true;h.clearedAt=0;h.yelled=0;h.members=[];const n=2+(Math.random()*2|0);for(let i=0;i<n;i++){const a=i/n*PI*2+Math.random(),x=h.px+Math.sin(a)*1.7,z=h.pz+Math.cos(a)*1.7;h.members.push(givePipe(addFoe(x,z,{x,z},h,false)))}}
  if(h.up){if(h.members.every(f=>f.st=='ko')){if(!h.clearedAt){h.clearedAt=now;toast(`${h.gang.n} house on ${h.street||'this street'} is cleared.`,2600)}}
   else if(d>450){for(const f of h.members)foeRemove(f);h.members=[];h.up=false}
   if(h.clearedAt&&d>450){for(const f of h.members)if(FOES.includes(f))foeRemove(f);h.members=[];h.up=false}}}}

// ---- stash house behind the closed Village Pantry
let STASH=null;
function stashInit(){const b=D&&D.b&&D.b.find(b=>b.id=='pantry');if(!b)return;const[dx,dz,nx,nz]=b.d,p=b.p;let depth=0;for(let i=0;i<p.length;i+=2)depth=Math.max(depth,-((p[i]-dx)*nx+(p[i+1]-dz)*nz));
 const wx=dx-nx*depth,wz=dz-nz*depth,ox=-nx,oz=-nz,y=ground(wx+ox*1.5,wz+oz*1.5);STASH={x:wx+ox*1.6,z:wz+oz*1.6,y,n:'Stash house',where:'The back door of the old Village Pantry. Nobody\u2019s checked it in years.'};STASHES.push(STASH);stashHouses();
 const q=new G(),f=tf(0,0,0,0);q.box(f,0,0,-.05,1.15,2.15,.14,'#2f4a35');q.box(f,.38,1,.04,.08,.08,.06,'#c9a227');q.box(f,0,2.25,-.02,1.5,.16,.3,'#555');q.box(f,0,2.48,.0,.22,.14,.14,'#fff2b0');
 q.box(f,1.9,0,.85,1.9,1.3,1.1,'#2c5a3a');q.box(f,1.9,1.3,.85,1.95,.08,1.15,'#203f2a');
 const m=q.mesh(mat);m.position.set(wx+ox*.02,y,wz+oz*.02);m.rotation.y=Math.atan2(ox,oz);world.add(m);
 const sg=label('STAFF ONLY','#3a3a3a');sg.scale.multiplyScalar(.32);sg.position.set(wx+ox*.15,y+2.85,wz+oz*.15);world.add(sg)}
function stashUI(st){st=st||STASH;const draw=()=>{const tot=S.drugs+S.stash,pl=n=>`${n} package${n==1?'':'s'}`;
  $('menub').innerHTML=`<h2>${st.n}</h2><p>${st.where} The buyer pays ${money(DRUGS.w.p)} for weed, ${money(DRUGS.c.p)} for cocaine and ${money(DRUGS.m.p)} for meth, per package. Your stash is shared between all three stash houses.</p>${S.rdrugs?`<p style="color:#b3202a;font-weight:700">The buyer won’t touch McGuire’s supply (${S.rdrugs}). Take it back to The Realist.</p>`:''}
  <div class="row"><b>On you</b><span>${S.drugs?dkStr(DK.on):'Nothing'}</span></div><div class="row"><b>In the stash</b><span>${S.stash?dkStr(DK.st):'Nothing'}</span></div>
  <p style="font-size:14px;opacity:.8">Anything on you is lost if you get arrested or knocked out. The stash is safe.</p>
  <div class="act"><button id="st1"${S.drugs?'':' disabled'}>Stash what I’m carrying</button><button id="st2"${S.stash?'':' disabled'}>Take it back</button></div>
  <div class="act"><button id="st3" class="p"${tot?'':' disabled'}>${tot?`Sell all ${tot} for ${money(dkVal(DK.on)+dkVal(DK.st))}`:'Nothing to sell'}</button></div>${vaultHTML()}<div class="act"><button id="stx">Leave</button></div>`;vaultBind(draw);
  $('st1').onclick=()=>{for(const t of DK_T){DK.st[t]+=DK.on[t];DK.on[t]=0}S.stash+=S.drugs;S.drugs=0;drugSave();hud();snd(400,.1);draw()};$('st2').onclick=()=>{for(const t of DK_T){DK.on[t]+=DK.st[t];DK.st[t]=0}S.drugs+=S.stash;S.stash=0;drugSave();hud();snd(400,.1);draw()};
  $('st3').onclick=()=>{const tot=S.drugs+S.stash;if(!tot)return;dkFix();const cash=dkVal(DK.on)+dkVal(DK.st);S.money+=cash;S.drugs=0;S.stash=0;drugSave();save();hud();snd(990,.2);setTimeout(()=>snd(1320,.25),140);toast(`Sold ${tot} for ${money(cash)}.`,2600);draw()};
  $('stx').onclick=()=>dlg('menu',false)};draw();dlg('menu',true)}

// ---- armored truck on US 52
let TRK=null,trkNext=0;
function truckMesh(){const q=new G(),W=new G(),f=tf(0,0,0,0),o=new T.Group(),w=2.4,l=6.4,c='#d5d8dc';
 q.box(f,0,.25,0,w*.92,.32,l-.2,'#232323');q.box(f,0,.5,-.75,w,2.45,l-1.9,c);q.box(f,0,.5,l/2-.95,w*.96,1.25,1.9,'#c3c7cc');q.box(f,0,1.75,l/2-1.25,w*.92,.75,1.2,'#c3c7cc');
 W.box(f,0,1.8,l/2-.62,w*.86,.6,.06,'#27343c');for(const s of[-1,1]){W.box(f,s*w*.48,1.8,l/2-1.25,.04,.55,.9,'#27343c');q.box(f,s*(w/2+.01),1.45,-.75,.03,.34,l-2,'#1d5a3a');q.box(f,s*(w/2+.01),2.4,-.75,.03,.08,l-2,'#1d5a3a')}
 q.box(f,0,.65,-l/2+.12,.04,2.1,.06,'#9aa0a6');q.box(f,0,.6,-l/2+.1,w*.9,.08,.04,'#9aa0a6');q.box(f,.3,1.6,-l/2+.08,.14,.14,.04,'#c9a227');
 for(const z of[l/2-1.1,-l/2+1.15,-l/2+2.1])for(const s of[-1,1])q.box(f,s*(w/2-.12),0,z,.32,.9,.9,'#151515');
 const H=new G();for(const x of[-1,1]){H.box(f,x*w*.36,.75,l/2+.02,.34,.18,.06,'#fff6d8');H.box(f,x*w*.38,.8,-l/2-.02,.3,.16,.06,'#c01818')}const L=new G();L.box(f,-.35,2.95,l/2-1.6,.3,.12,.3,'#ffb000');L.box(f,.35,2.95,l/2-1.6,.3,.12,.3,'#ffb000');
 o.add(q.mesh(mat),W.mesh(mat,0),H.mesh(new T.MeshBasicMaterial({vertexColors:true}),0),L.mesh(new T.MeshBasicMaterial({vertexColors:true}),0));world.add(o);return o}
function truckSpawn(){const p=us52Path(),n=p.length/2,fz=ents.find(e=>e.id=='freez');if(n<4)return;let s=1;for(let i=1;i<n-2;i++){if(Math.hypot(p[2*i]-fz.ox,p[2*i+1]-fz.oz)<1100){s=i;break}}
 const m=truckMesh();TRK={k:'armored',m,p,n,s,dir:1,v:16,x:p[2*s],z:p[2*s+1],y:0,h:0,hp:100,st:'drive',hitT:0,lane:2.6,t:0,guards:[],far:0};
 const[x,z,dx,dz]=along(p,n,s);TRK.h=Math.atan2(dx,dz);TRK.x=x-dz*2.6;TRK.z=z+dx*2.6;TRK.y=ground(TRK.x,TRK.z);place(TRK);
 toast('An armored truck is heading south on US 52 past town. Ram it until it stops.',5200);snd(660,.15);setTimeout(()=>snd(880,.2),180)}
function truckRam(o,p){if(p.hitT>0||p.st!='drive')return;const rel=Math.hypot(Math.sin(o.h)*o.v-Math.sin(p.h)*p.v,Math.cos(o.h)*o.v-Math.cos(p.h)*p.v),dmg=clamp(rel*2.2,4,40);p.hitT=.5;p.hp=Math.max(0,p.hp-dmg);snd(55,.35,'square',.2);
 if(p.hp<=0)truckDown();else toast(`Armored truck: ${Math.round(p.hp)}% left`,1200)}
function truckDown(){const t=TRK;t.st='down';t.v=0;snd(38,1,'sawtooth',.2);for(let i=0;i<6;i++)setTimeout(()=>{snd(980,.18,'square',.05);setTimeout(()=>snd(760,.18,'square',.05),200)},i*420);
 t.alarmT=30;toast('The truck tripped a silent alarm. You have 30 seconds before the sheriff gets the call.',4000);const s=Math.sin(t.h),c=Math.cos(t.h),rx=t.x-s*4.4,rz=t.z-c*4.4,grp={truck:1,yelled:0};
 for(const sd of[-1,1]){const x=t.x+c*sd*2.2-s*1.5,z=t.z-s*sd*2.2-c*1.5;const f=addFoe(x,z,{x:rx+c*sd*1.2,z:rz-s*sd*1.2},grp,true);f.st='chase';giveBaton(f);t.guards.push(f)}
 toast('Truck disabled! Deal with the guards, then crack the back doors.',4200)}
function truckRear(){const t=TRK,s=Math.sin(t.h),c=Math.cos(t.h);return[t.x-s*(KINDS.armored.l/2+.9),t.z-c*(KINDS.armored.l/2+.9)]}
function crackTruck(){if(TRK.guards.some(f=>f.st!='ko'&&Math.hypot(f.x-S.x,f.z-S.z)<30)){toast('Take care of the guards first.',2400);return}if(TRK.alarmT>0){TRK.alarmT=0;setWanted(Math.max(2,S.wanted),'The drill set off the alarm! The sheriff is on the way.')}
 meter('Cracking the armored truck','Drill the lock before backup shows up.',.65,(ok,el)=>{TRK.st='looted';if(ok){const cash=1200+Math.floor(Math.random()*1001);S.hot=(S.hot||0)+cash;hud();el.style.color='#2e8b3e';el.textContent=`The doors swing open: ${money(cash)} in cash bags! Now disappear.`;snd(990,.25);snd(1320,.3)}else{el.style.color='#b3202a';el.textContent='The drill jammed and the lock held. Backup is coming. Get out of here!'}setWanted(3,'')})}
function truckTick(dt){const now=performance.now()/1000;if(!trkNext)trkNext=now+150;
 if(!TRK){if(now>trkNext&&S.mode!='title'&&D&&D.chains)truckSpawn();return}
 const t=TRK;t.hitT=Math.max(0,t.hitT-dt);
 if(t.st=='drive'){let tgt=18;const[x,z,dx,dz,l]=along(t.p,t.n,t.s),tx=dx*t.dir,tz=dz*t.dir;if(S.car&&S.mode=='drive'){const a=(S.car.x-t.x)*tx+(S.car.z-t.z)*tz,b=Math.abs((S.car.x-t.x)*tz-(S.car.z-t.z)*tx);if(a>0&&a<10&&b<2.4)tgt=0}
  t.v+=clamp(tgt-t.v,-9*dt,2.5*dt);t.s+=t.dir*t.v*dt/l;if(t.s>t.n-1.2){world.remove(t.m);TRK=null;trkNext=now+420;return}
  const X=x-tz*t.lane,Z=z+tx*t.lane;t.x=X;t.z=Z;const h=Math.atan2(tx,tz);let dh=h-t.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));t.h+=dh*Math.min(1,dt*4);place(t)}
 else{if(t.st=='down'||t.st=='looted'){if(Math.random()<dt*(t.st=='down'?7:4))puff(t.x+Math.sin(t.h)*2.6,t.y+1.6,t.z+Math.cos(t.h)*2.6,true)}
  t.far=Math.hypot(t.x-S.x,t.z-S.z)>320?t.far+dt:0;if(t.far>20){world.remove(t.m);for(const f of t.guards)if(FOES.includes(f))foeRemove(f);TRK=null;trkNext=now+420}}}

// ---- what you can do on foot near all this
function crimeOffer(){for(let i=0;i<LOOT.length;i++){const L=LOOT[i];if(Math.hypot(L.x-S.x,L.z-S.z)<2.2&&L.rd)return[`Grab McGuire’s supply (${L.n})`,()=>{S.rdrugs=(S.rdrugs|0)+L.n;realSave();world.remove(L.m);LOOT.splice(LOOT.indexOf(L),1);snd(700,.1);toast(LOOT.some(o=>o.rd)?`You have ${S.rdrugs} of McGuire’s packages. Grab the rest.`:`You have ${S.rdrugs} of McGuire’s package${S.rdrugs>1?'s':''}. Take it back to The Realist on Memorial Street.`,3600);hud()}];if(Math.hypot(L.x-S.x,L.z-S.z)<2.2)return[L.mx?`Pick up drugs (${L.n})`:`Pick up ${DRUGS[L.dt||'w'].n.toLowerCase()} (${L.n})`,()=>{S.drugs+=L.n;if(L.mx){for(const t of DK_T)DK.on[t]+=L.mx[t]|0}else DK.on[L.dt||'w']+=L.n;drugSave();gangHeat(L);world.remove(L.m);LOOT.splice(LOOT.indexOf(L),1);if(L.net){MP.took=L.net;MP.lastSent=''}snd(700,.1);toast(`You have ${S.drugs} package${S.drugs>1?'s':''}. Sell them at a safe house: behind the Village Pantry, on Ridgeway Street or on High Street.`,3600);hud()}]}
 for(const st of STASHES)if(Math.hypot(st.x-S.x,st.z-S.z)<3.2)return[st.n,()=>stashUI(st)];
 if(TRK&&TRK.st=='down'){const[rx,rz]=truckRear();if(Math.hypot(rx-S.x,rz-S.z)<3.4)return['Crack the back doors',crackTruck]}
 return null}
function crimeTick(dt){rbTick();try{radTick(dt)}catch(e){console.warn('radio',e)}if(S.mode=='title')return;if(!STASH&&D&&D.b)stashInit();gangTick();bikeTick();try{boatsTick(dt)}catch(e){}try{bargeTick(dt)}catch(e){console.warn('barge',e)}try{bhTick(dt)}catch(e){console.warn('bh',e)}wreckTick(dt);try{peerEngines(dt);ambTick(dt)}catch(e){}truckTick(dt);foeTick(dt);stamTick(dt);alarmTick(dt);hotTick(dt);try{realTick(dt)}catch(e){console.warn('realist',e)}try{invTick(dt);crewTick(dt);crewVhTick();try{crewClockTick(dt);aidTick(dt);copGhosts(dt)}catch(e){console.warn('sync',e)}heistTick(dt);vtTick(dt);wzTick(dt);hmUpdate(dt)}catch(e){console.warn('heist',e)}}

// ---- Player vs player punching: on/off switch, forced on while carrying drugs ----
S.pvp=(()=>{try{return localStorage.gtaPvp=='1'}catch(e){return false}})();
function heistSafe(){try{return !!(H.job||S.place=='vhall'||S.hLoot>0||S.hw)}catch(e){return false}}
function pvpOn(){return S.drugs>0||(!!S.pvp&&!heistSafe())}
function togglePvp(){if(heistSafe()&&!(S.drugs>0)){toast('PvP is off while you’re on a heist. It comes back when the job is done.',2800);return}if(S.drugs>0&&S.pvp==false){toast('PvP stays on while you’re carrying drugs.',2600);return}if(S.drugs>0&&S.pvp){S.pvp=false;try{localStorage.gtaPvp='0'}catch(e){}toast('PvP will switch off once you stop carrying drugs.',2800);pvpBtn();hud();return}
 S.pvp=!S.pvp;try{localStorage.gtaPvp=S.pvp?'1':'0'}catch(e){}MP.lastSent='';toast(S.pvp?'PvP is on. Other players with PvP on can fight you.':'PvP is off. Players can’t punch you unless you carry drugs.',2800);snd(S.pvp?520:330,.12);pvpBtn();hud()}
function pvpBtn(){const b=$('pvpb');if(b)b.textContent=pvpOn()?(S.drugs>0&&!S.pvp?'PvP: on (carrying drugs)':'PvP: on · tap to turn off'):heistSafe()&&S.pvp?'PvP: paused during the heist':'PvP: off · tap to turn on'}
(()=>{const m=$('mutes');if(!m)return;const b=document.createElement('button');b.id='pvpb';b.type='button';b.style.cssText='margin-top:12px;width:100%;min-height:46px;border-radius:9px;font-weight:800;background:#f3d9d9;color:#7a1214;box-shadow:inset 0 0 0 2px #7a1214';b.onclick=togglePvp;m.insertAdjacentElement('afterend',b);pvpBtn()})();
addEventListener('keydown',e=>{if(e.code=='KeyP'&&!e.repeat&&S.mode!='title'&&!open)togglePvp()});
let lastPvpNag=0;
function pvpPunch(){if(!MP.room)return false;const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);let best=null,bd=wpn().range+1.2;
 for(const p of MP.peers.values()){const pr=p.presence,g=pr&&pr.g,o=p.obj;if(!g||!o||g.m!='w'||!pr.sid)continue;const dx=o.x-S.x,dz=o.z-S.z,d=Math.hypot(dx,dz);if(d<bd&&Math.abs(o.y-S.y)<1.8&&(dx*fx+dz*fz)/(d||1)>.3){bd=d;best=p}}
 if(!best)return false;const nm=nameOf(best);
 if(!pvpOn()){if(performance.now()-lastPvpNag>2500){lastPvpNag=performance.now();toast('Turn PvP on (P, or in the chat window) to fight other players.',2600)}return true}
 if(!best.presence.pv){if(performance.now()-lastPvpNag>2500){lastPvpNag=performance.now();toast(`${nm} has PvP off.`,2000)}return true}
 MP.hitN=(MP.hitN||0)+1;MP.hit={to:best.presence.sid,n:MP.hitN,at:Date.now(),w:S.weapon};MP.lastSent='';try{mpSend()}catch(e){}S.punchT=Math.max(.6,wpn().cd);snd(wpn().sound||120,.12,'square',.1);return true}
function pvpSendExtra(o){try{visitSend(o)}catch(e){}try{aidSend(o)}catch(e){}if(GP.n)o.gp=GP.n;try{crewSend(o)}catch(e){}o.pv=pvpOn()?1:0;o.hp=Math.round(S.hp);o.w=S.weapon;o.dr=S.drugs>0?1:0;if(MP.hit)o.hit=MP.hit;if(MP.hc)o.hc=MP.hc;if(MP.hz)o.hz=MP.hz;if(MP.hj)o.hj=MP.hj;if(MP.drop)o.drop=MP.drop;if(MP.took)o.took=MP.took}
function pvpRecv(p,o,nm){const pr=p.presence;if(!pr)return;try{visitRecv(p,pr)}catch(e){console.warn('visit',e)}try{aidRecv(p,pr)}catch(e){console.warn('aid',e)}try{heistRecv(p,pr)}catch(e){}try{peerPopTick(o,pr,1/60)}catch(e){}try{crewRecv(p,pr)}catch(e){console.warn('crew',e)}
 if(!o.pvS){o.pvS=label('PvP','#c0181b');o.pvS.scale.multiplyScalar(.42);o.g.add(o.pvS);o.pbang=label('!','#c0181b');o.pbang.scale.multiplyScalar(.36);o.pbang.visible=false;o.g.add(o.pbang)}
 o.pvS.visible=!!pr.pv&&!!pr.g&&pr.g.m=='w';o.pvS.position.y=o.lb.position.y+.58;o.pbang.position.y=o.lb.position.y-.5;
 const h=pr.hit;if(o.hitN===undefined)o.hitN=h?h.n:null;else if(h&&h.n!==o.hitN){o.hitN=h.n;if(h.to==MP.sid)pvpIncoming(p,o,nm)}
 const d=pr.drop;if(d&&d.id&&d.id!==o.dropId){o.dropId=d.id;pvpSpawnDrop(d,nm)}
 if(pr.took&&pr.took!==o.took){o.took=pr.took;pvpRemoveDrop(pr.took)}try{pvpVisual(p,o,pr)}catch(e){}}
function pvpIncoming(p,o,nm){if(S.mode!='walk'||!pvpOn()||crewHas(p))return;o.pbang.visible=true;snd(330,.12,'triangle',.06);
 setTimeout(()=>{o.pbang.visible=false;if(S.mode!='walk')return;const dx=o.x-S.x,dz=o.z-S.z,d=Math.hypot(dx,dz)||1;if(d>4.6)return;const facing=(dx*-Math.sin(S.yaw)+dz*-Math.cos(S.yaw))/d>.3;
  if(isBlock()&&facing){snd(950,.06,'square',.09);stamHit((p.presence.hit||{}).w||'fists');if(!S.gb)toast(`Blocked ${nm}!`,900);return}S.koBy=nm;S.koT=performance.now();const hw=WEAPONS[(p.presence.hit||{}).w]||WEAPONS.fists;playerHurt((hw.dmg*.7+Math.random()*4)*FIGHT_HURT)},480)}
function pvpSpawnDrop(d,nm){if(LOOT.some(L=>L.net==d.id))return;const m=pkgMesh(),y=ground(d.x,d.z);m.position.set(d.x,y+.02,d.z);LOOT.push({x:d.x,z:d.z,y,n:d.n,m,net:d.id,mx:d.mx&&typeof d.mx=='object'?d.mx:null});if(Math.hypot(d.x-S.x,d.z-S.z)<40)toast(`${nm} got knocked out and dropped ${d.n} package${d.n>1?'s':''}!`,3000)}
function pvpRemoveDrop(id){const i=LOOT.findIndex(L=>L.net==id);if(i>=0){world.remove(LOOT[i].m);LOOT.splice(i,1)}}
function pvpKOdrop(){if(!S.koBy||performance.now()-S.koT>1500)return null;const n=S.drugs;if(n>0){MP.drop={id:Math.random().toString(36).slice(2,10),x:+S.x.toFixed(1),z:+S.z.toFixed(1),n,mx:{w:DK.on.w,c:DK.on.c,m:DK.on.m},at:Date.now()};MP.lastSent=''}const by=S.koBy;S.koBy=null;return{by,n}}

// ---- Roundabouts where the US 52 ramps meet Marion Pike ----
const RBS=[{x:-348.5,z:60,ri:7.5,ro:15},{x:-504.4,z:143,ri:7.5,ro:15}];
function rbRing(r0,r1,col,lift,matl,cx,cz){const N=56,pos=[],colr=[],idx=[],c=new T.Color(col);for(let i=0;i<=N;i++){const a=i/N*PI*2,s=Math.sin(a),co=Math.cos(a);for(const r of[r0,r1]){const x=cx+s*r,z=cz+co*r;pos.push(x,ground(x,z)+lift,z);colr.push(c.r,c.g,c.b)}}
 for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colr,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,matl);m.receiveShadow=true;world.add(m);return m}
function rbInit(){for(const R of RBS){const{x,z,ri,ro}=R,y=ground(x,z);
  rbRing(ri-.4,ro,'#5f5f61',.17,roadMat,x,z);                       // circulating lane
  rbRing(ro-.45,ro-.25,'#f2f2ec',.19,paintMat,x,z);rbRing(ri+.25,ri+.45,'#f2f2ec',.19,paintMat,x,z); // edge lines
  rbRing(ri+.55,ri+1.55,'#9a2b2b',.19,paintMat,x,z);                // truck apron
  rbRing(ri-.3,ri,'#c7c7c2',.42,paintMat,x,z);rbRing(ri-.05,ri+.12,'#b4b4ae',.24,paintMat,x,z); // curb
  for(let k=0;k<4;k++)rbRing(k*(ri-.3)/4,(k+1)*(ri-.3)/4+.02,'#4a8c3f',.45,paintMat,x,z); // grass island
  const q=new G(),f=tf(0,0,0,0);for(let i=0;i<7;i++){const a=i/7*PI*2+.3,r=ri*.62;q.box(f,Math.sin(a)*r,0,Math.cos(a)*r,.9,.7,.9,i%2?'#2f6b2a':'#3d7d33')}
  q.box(f,0,0,0,.14,2.6,.14,'#6b6b6b');q.box(f,0,1.9,0,1.6,.75,.08,'#1b5e3a');const dec=q.mesh(mat);dec.position.set(x,y+.4,z);world.add(dec);
  const sg=label('Coal Grove','#1b5e3a');sg.scale.multiplyScalar(.34);sg.position.set(x,y+2.85,z);world.add(sg)}}
function rbSteer(c,gx,gz){for(const R of RBS){const d=Math.hypot(c.x-R.x,c.z-R.z);if(d>40||Math.hypot(gx-R.x,gz-R.z)<R.ri+1)continue;if(segD(R.x,R.z,c.x,c.z,gx,gz)[0]>R.ri+2.6)continue;const th=Math.atan2(c.x-R.x,c.z-R.z),ph=Math.atan2(gx-R.x,gz-R.z),dl=Math.atan2(Math.sin(ph-th),Math.cos(ph-th)),st=Math.sign(dl||1)*Math.min(Math.abs(dl),.85),rr=Math.max(R.ri+4.2,Math.min(d,R.ri+6));return[R.x+Math.sin(th+st)*rr,R.z+Math.cos(th+st)*rr]}return null}
// roundabout islands: any car can drive over them, but the curb and grass slow it to about 20 mph (8.9 m/s)
function rbBump(o,dt=1/60){if(!RBS.length)return false;const K=KINDS[o.k]||KINDS.sedan;for(const R of RBS){const d=Math.hypot(o.x-R.x,o.z-R.z);if(d<R.ri+K.w*.25&&Math.abs(ground(R.x,R.z)-o.y)<4){const a=Math.abs(o.v);if(a>8.9){o.v=Math.sign(o.v)*Math.max(8.9,a-30*dt);if(o.sl)o.sl*=Math.exp(-dt*6)}o.rbT=.3}}return false}
let rbDone=false;function rbTick(){if(!rbDone&&D&&D.roads&&typeof roadMat!='undefined'){rbDone=true;rbInit()}}

let US52=null;function us52Path(){if(US52)return US52;const ws=D.roads.filter(r=>r.t=='motorway');let cur=[470,1531];const out=[],used=new Set();for(let k=0;k<30;k++){const w=ws.find(r=>!used.has(r)&&Math.hypot(r.p[0]-cur[0],r.p[1]-cur[1])<3);if(!w)break;used.add(w);for(let i=out.length?2:0;i<w.p.length;i++)out.push(w.p[i]);cur=[w.p[w.p.length-2],w.p[w.p.length-1]]}US52=out;return out}

const RMH=[[316.7,-53.6],[335.3,-59.7],[-384.8,58.2],[-727.5,334.4],[-689.9,311.7],[-263.2,-7.9],[-279.6,1.1],[-296.0,9.9],[-315.2,20.8],[-331.4,26.2],[30.1,409.6],[28.3,428.4],[33.5,448.9],[31.1,468.1],[29.3,486.7],[-612.9,184.8],[-631.1,198.6],[-646.3,210.9],[-640.6,245.8],[-659.6,224.6],[-652.0,260.8],[-674.4,235.9],[-703.7,263.0],[-718.4,272.0],[-711.4,313.2],[-733.1,288.4],[-539.8,140.9],[-314.9,65.3],[-299.5,54.9],[-280.6,47.6],[-468.7,102.9],[-483.8,110.6],[-367.7,95.4],[-349.6,82.9],[-195.4,-33.5],[-216.8,-29.0],[-233.8,-24.5],[-172.4,-35.8]]; // generated houses removed (marked on the sketch map)
// ---- The big house on High Street (replaces a generated house) ----
const HOME={x:27.9,z:508.6,W:15,D:11,street:'High Street'};
P.home={n:'The big house on High Street',k:'home',hi:''};
function homeBuild(){const{x:HX,z:HZ,W,D:Dd}=HOME,nr=nearRoad(HX,HZ);let r=HOME.r0||0;
 if(nr){const[ax,az,bx,bz]=nr[0],[,u]=segD(HX,HZ,ax,az,bx,bz),rx=lerp(ax,bx,u)-HX,rz=lerp(az,bz,u)-HZ;r=Math.atan2(rx,rz);HOME.road=Math.hypot(rx,rz)}else HOME.road=14;
 HOME.r=r;const y=tri(HX,HZ)+.3,f=tf(HX,y,HZ,r),q=new G(),wh='#f4f0e7',trim='#ffffff',roof='#3d4146',pane='#34495c',shut='#1f2d38',brick='#8f4a3a';
 const sg=Math.sin(r)>0?1:-1; // garage goes on the north side
 q.box(f,0,-2.2,0,W+.5,2.25,Dd+.5,'#8d8a83');q.box(f,0,0,0,W,6.6,Dd,wh);q.box(f,0,3.25,0,W+.12,.18,Dd+.12,trim);q.box(f,0,6.5,0,W+.5,.22,Dd+.5,trim);
 // hipped roof
 const e=.55,h0=6.68,h1=9.1,rx0=W/2+e,rz0=Dd/2+e,ri=W/2-Dd/2;
 q.quad(f(-rx0,h0,rz0),f(rx0,h0,rz0),f(ri,h1,0),f(-ri,h1,0),roof);q.quad(f(rx0,h0,-rz0),f(-rx0,h0,-rz0),f(-ri,h1,0),f(ri,h1,0),roof);q.tri(f(rx0,h0,rz0),f(rx0,h0,-rz0),f(ri,h1,0),roof);q.tri(f(-rx0,h0,-rz0),f(-rx0,h0,rz0),f(-ri,h1,0),roof);
 for(const cxz of[[-W/2+2.2,-1.5],[W/2-2.4,1.8]]){q.box(f,cxz[0],7.2,cxz[1],1.1,2.8,1.1,brick)}
 // two-story portico with columns and a pediment
 const pz=Dd/2+1.9;for(const cx of[-3.3,-1.1,1.1,3.3]){q.box(f,cx,0,pz,.52,.3,.52,trim);q.box(f,cx,.3,pz,.38,5.9,.38,trim);q.box(f,cx,6.15,pz,.52,.3,.52,trim)}
 q.box(f,0,6.4,Dd/2+1.25,8.4,.42,3.2,trim);q.tri(f(-4.5,6.82,pz+.35),f(4.5,6.82,pz+.35),f(0,8.5,pz+.35),wh);q.tri(f(4.5,6.82,Dd/2),f(-4.5,6.82,Dd/2),f(0,8.5,Dd/2),wh);
 q.quad(f(-4.7,6.8,pz+.45),f(0,8.62,pz+.45),f(0,8.62,Dd/2),f(-4.7,6.8,Dd/2),roof);q.quad(f(0,8.62,pz+.45),f(4.7,6.8,pz+.45),f(4.7,6.8,Dd/2),f(0,8.62,Dd/2),roof);
 q.box(f,0,0,Dd/2+1.3,8.6,.22,3.4,'#cfc9bd');q.box(f,0,-.2,Dd/2+3.2,3.2,.2,.6,'#cfc9bd');q.box(f,0,-.38,Dd/2+3.7,3.2,.2,.5,'#cfc9bd');
 q.box(f,0,3.6,Dd/2+.3,4.2,.12,1.1,'#cfc9bd');for(let k=-2;k<=2;k+=.25)q.box(f,k,3.72,Dd/2+.82,.06,.85,.06,trim);q.box(f,0,4.55,Dd/2+.82,4.2,.08,.12,trim);
 // front door, transom, sidelights
 q.box(f,0,0,Dd/2+.02,2.3,3,.1,trim);q.box(f,-.5,.05,Dd/2+.07,.9,2.6,.06,'#3b2216');q.box(f,.5,.05,Dd/2+.07,.9,2.6,.06,'#3b2216');q.box(f,0,2.68,Dd/2+.08,2.1,.28,.04,'#e9d9a0');q.box(f,-.05,1.3,Dd/2+.1,.08,.08,.04,'#c9a227');q.box(f,.05,1.3,Dd/2+.1,.08,.08,.04,'#c9a227');
 // windows with white trim and black shutters
 const win=(x,yy,z,face)=>{const g=(a,b)=>face?f(b,0,0):0;if(face==0){q.box(f,x,yy-.12,z,1.5,.14,.22,trim);q.box(f,x,yy,z,1.3,1.75,.08,trim);q.box(f,x,yy+.08,z+(z>0?.03:-.03),1.08,1.55,.06,pane);q.box(f,x,yy+.8,z+(z>0?.06:-.06),1.08,.06,.04,trim);q.box(f,x,yy+.08,z+(z>0?.06:-.06),.06,1.55,.04,trim);for(const s of[-1,1])q.box(f,x+s*.98,yy,z+(z>0?.02:-.02),.42,1.75,.06,shut)}
  else{q.box(f,x,yy-.12,z,.22,.14,1.5,trim);q.box(f,x,yy,z,.08,1.75,1.3,trim);q.box(f,x+(x>0?.03:-.03),yy+.08,z,.06,1.55,1.08,pane);q.box(f,x+(x>0?.06:-.06),yy+.8,z,.04,.06,1.08,trim)}};
 for(const yy of[1,4.15]){for(const x of[-6,-4.3,4.3,6])win(x,yy,Dd/2+.02,0);for(const x of[-5.6,-2.8,0,2.8,5.6])win(x,yy,-Dd/2-.02,0);for(const z of[-3,0,3]){win(W/2+.02,yy,z,1);win(-W/2-.02,yy,z,1)}}
 for(const x of[-1.6,1.6])win(x,4.15,Dd/2+.02,0);
 // garage wing
 const gx=sg*(W/2+3.5);q.box(f,gx,-1.6,.3,7.2,1.65,Dd-1.2,'#8d8a83');q.box(f,gx,0,.3,7,3.5,Dd-1.4,wh);q.box(f,gx,3.5,.3,7.4,.22,Dd-1,trim);
 q.quad(f(gx-3.9,3.7,Dd/2-.1),f(gx+3.9,3.7,Dd/2-.1),f(gx+3.9,5.1,.3),f(gx-3.9,5.1,.3),roof);q.quad(f(gx+3.9,3.7,-Dd/2+.7),f(gx-3.9,3.7,-Dd/2+.7),f(gx-3.9,5.1,.3),f(gx+3.9,5.1,.3),roof);for(const s of[-1,1])q.tri(f(gx+s*3.5,3.7,Dd/2-.4),f(gx+s*3.5,3.7,-Dd/2+1),f(gx+s*3.5,5,.3),wh);
 for(const s of[-1.6,1.6]){q.box(f,gx+s,0,Dd/2-.38,2.8,2.5,.1,trim);for(let yy=.1;yy<2.4;yy+=.5)q.box(f,gx+s,yy,Dd/2-.32,2.6,.42,.06,'#ebe7de')}q.box(f,gx,2.75,Dd/2-.3,.5,.4,.08,'#2a2a2a');
 // driveway, front walk, hedges, lamps, pool out back
 const L=Math.max(4,HOME.road-Dd/2-2);HOME.gd=f(gx,0,Dd/2+3.4);HOME.gh=r+Math.PI;q.box(f,gx,-.25,Dd/2+L/2-.4,6.4,.3,L+.8,'#c9c6bd');q.box(f,0,-.25,Dd/2+1.6+(L-2.2)/2,1.8,.3,L-2.2,'#d8d4ca');
 for(const s of[-1,1]){for(let k=0;k<3;k++)q.box(f,s*(5+k*1.1),-.1,Dd/2+.9,1,1.05,1,'#2f6b2a');q.box(f,s*1.6,-.2,Dd/2+5.2,.14,2.2,.14,'#1f1f1f');q.box(f,s*1.6,1.9,Dd/2+5.2,.42,.5,.42,'#fff3c4')}
 q.box(f,0,-.3,-Dd/2-5.6,11,.32,6.6,'#d8d2c4');q.box(f,0,-.27,-Dd/2-5.6,8.4,.32,4.2,'#3fb4dd');q.box(f,0,-.12,-Dd/2-5.6,8.6,.06,.12,'#f2f2ec');
 for(const s of[-3,3])q.box(f,s,-.05,-Dd/2-8.2,1.6,.35,.7,'#f2f2ec');
 const m=q.mesh(mat);world.add(m);
 addOBB(HX,HZ,r,W/2,Dd/2,y-5,y+9);const gp=f(gx,0,.3);addOBB(gp[0],gp[2],r,3.5,(Dd-1.4)/2,y-5,y+6);
 for(const cx of[-3.3,-1.1,1.1,3.3]){const c=f(cx,0,pz);addOBB(c[0],c[2],r,.25,.25,y-1,y+6)}
 const dp=f(0,0,Dd/2+.35),op=f(0,0,Dd/2+2.6);ents.push({id:'home',n:P.home.n,x:dp[0],z:dp[2],ox:op[0],oz:op[2],nx:Math.sin(r),nz:Math.cos(r),tx:dp[0],tz:dp[2]})}
// inside
function catMesh(){const q=new G(),f=tf(0,0,0,0),o='#d9822b',w='#f3e6d6';q.box(f,0,.12,0,.26,.24,.55,o);q.box(f,0,.22,.32,.24,.22,.2,o);q.box(f,-.08,.44,.36,.06,.08,.06,o);q.box(f,.08,.44,.36,.06,.08,.06,o);q.box(f,0,.24,.42,.12,.08,.04,w);for(const x of[-.08,.08])for(const z of[-.18,.18])q.box(f,x,0,z,.07,.13,.07,o);q.box(f,0,.25,-.36,.06,.06,.32,o);for(const x of[-.05,.05])q.box(f,x,.33,.425,.035,.035,.01,'#1a1a1a');return q.mesh(mat,0,0)}
function homeEnter(){S.place='home';S.mode='in';room.clear();const w=16,d=12,H=3.3,q=new G(),f=tf(0,0,0,0),obs=[],seats=[],ob=(x,z,hw,hd)=>obs.push([x,z,hw,hd]);
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){const x=-w/2+i,z=-d/2+j;q.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],j%2?'#9b6a3c':'#a5733f');q.quad([x,H,z],[x+1,H,z],[x+1,H,z+1],[x,H,z+1],'#f7f5f0')}
 const wall='#ece3d2';q.box(f,0,0,-d/2-.1,w,H,.2,wall);q.box(f,0,0,d/2+.1,w,H,.2,wall);q.box(f,-w/2-.1,0,0,.2,H,d,wall);q.box(f,w/2+.1,0,0,.2,H,d,wall);q.box(f,0,0,-d/2+.02,w,.14,.04,'#ffffff');q.box(f,0,0,d/2-.02,w,.14,.04,'#ffffff');
 for(const z of[-3,1])for(const s of[-1,1])q.box(f,s*(w/2-.02),.9,z,.05,1.6,1.6,'#cfe6f3');for(const x of[-5,5])q.box(f,x,.9,d/2-.02,1.6,1.6,.05,'#cfe6f3');for(const x of[-5.5,0,5.5])q.box(f,x,.9,-d/2+.02,1.6,1.6,.05,'#cfe6f3');
 q.box(f,0,0,d/2-.04,1.9,2.5,.08,'#3b2216');q.box(f,0,2.5,d/2-.04,2.1,.12,.1,'#ffffff');q.box(f,0,.005,d/2-1.6,3.2,.01,2.2,'#7a2e2e');
 // living room: sectional, coffee table, TV, fireplace, rug
 q.box(f,-4.3,.006,2.2,5.2,.01,3.6,'#c9b48f');q.box(f,-7.75,.6,2.2,.12,1.2,2.2,'#111');q.box(f,-7.68,.66,2.2,.04,1.06,2.02,'#1d2733');q.box(f,-7.4,0,2.2,.6,.55,2.6,'#3a2a20');ob(-7.4,2.2,.4,1.4);
 q.box(f,-2,0,2.2,1,.45,3.6,'#5b6470');q.box(f,-1.55,.45,2.2,.25,.55,3.6,'#535b66');q.box(f,-3.6,0,4.4,3.2,.45,1,'#5b6470');q.box(f,-3.6,.45,4.85,3.2,.55,.25,'#535b66');ob(-2,2.2,.6,1.8);ob(-3.6,4.4,1.6,.6);
 q.box(f,-4.4,0,2,1.6,.42,.9,'#6b4a33');q.box(f,-4.4,.42,2,1.7,.05,1,'#3a2a20');ob(-4.4,2,.85,.5);seats.push([-2.6,1.5],[-3.6,3.6]);q.box(f,-4,.47,2.15,.2,.05,.2,'#5fa89a');q.box(f,-4,.52,2.15,.12,.12,.12,'#8fd0c2');q.box(f,-4,.64,2.15,.08,.42,.08,'#a9e0d4');q.box(f,-4,1.06,2.15,.1,.03,.1,'#cfeee6');q.box(f,-3.93,.6,2.08,.04,.16,.04,'#8fd0c2');q.box(f,-3.9,.74,2.05,.06,.04,.06,'#7a7a72');q.box(f,-4.75,.47,1.8,.12,.03,.12,'#2b2b2e');q.box(f,-4.6,.47,2.2,.05,.02,.12,'#c9a24a');
 q.box(f,-5,0,-d/2+.45,2.6,2.4,.7,'#8a8378');q.box(f,-5,.25,-d/2+.82,1.4,.9,.06,'#151515');q.box(f,-5,.3,-d/2+.84,1.1,.45,.05,'#ff8a2a');q.box(f,-5,2.4,-d/2+.5,2.9,.14,.85,'#6d665c');q.box(f,-5,2.6,-d/2+.2,1.4,.5,.06,'#2a5a3a');ob(-5,-d/2+.45,1.4,.5);
 const cat=catMesh();cat.position.set(-4,0,-d/2+1.6);room.add(cat);
 // kitchen: counters, fridge, island with stools, pendants
 q.box(f,4.4,0,-d/2+.35,6.4,.92,.7,'#f2f0ea');q.box(f,4.4,.92,-d/2+.35,6.5,.06,.75,'#2b2b2e');q.box(f,4.4,1.5,-d/2+.2,6.4,.8,.4,'#f2f0ea');q.box(f,3.3,.98,-d/2+.38,.8,.02,.5,'#b9bec4');q.box(f,5.6,.98,-d/2+.35,.7,.04,.5,'#1a1a1a');ob(4.4,-d/2+.35,3.3,.45);
 q.box(f,7.4,0,-d/2+.45,1,2.1,.8,'#c3c7cc');q.box(f,7.15,.9,-d/2+.87,.04,.9,.04,'#888');ob(7.4,-d/2+.45,.55,.5);
 q.box(f,3.8,0,-2.2,3.2,.92,1.1,'#2f4a5c');q.box(f,3.8,.92,-2.2,3.4,.07,1.3,'#efece6');ob(3.8,-2.2,1.75,.7);for(const x of[2.8,3.8,4.8]){q.box(f,x,.7,-1.25,.38,.06,.38,'#2b2b2e');q.box(f,x,0,-1.25,.08,.7,.08,'#555')}
 for(const x of[2.9,3.8,4.7]){q.box(f,x,2.55,-2.2,.04,.75,.04,'#222');q.box(f,x,2.35,-2.2,.3,.22,.3,'#f0c46a')}
 // dining table with six chairs
 q.box(f,4.2,0,2.6,.12,.74,.12,'#3a2a20');q.box(f,4.2,.74,2.6,2.6,.06,1.2,'#6b4a33');ob(4.2,2.6,1.4,.75);for(const x of[3.3,4.2,5.1])for(const s of[-1,1]){q.box(f,x,.45,2.6+s*.95,.45,.05,.45,'#3a2a20');q.box(f,x,.45,2.6+s*1.15,.45,.6,.05,'#3a2a20');seats.push([x,2.6+s*1.25])}
 // staircase on the right wall
 for(let k=0;k<12;k++)q.box(f,7.4,0,4.6-k*.3,1,.25+k*.25,.3,'#7a5a3a');q.box(f,6.85,.9,2.9,.06,2.9,3.6,'#f4f0e7');ob(7.4,2.9,.6,1.9);
 q.box(f,0,1.2,-d/2+.06,1.2,.9,.04,'#2a5a3a');q.box(f,0,1.25,-d/2+.08,1.05,.75,.03,'#d9b45a');
 room.add(q.mesh(mat,0,0));room.add(new T.HemisphereLight(0xfff6e6,0x8a7a6a,1.6));for(const[x,z,c,i]of[[-4,2,0xffe2b8,16],[4,0,0xfff0d6,16],[-5,-5,0xff9a4a,6]]){const p=new T.PointLight(c,i,14,1.4);p.position.set(x,2.9,z);room.add(p)}
 RM={w,d,obs,seats,clerk:cat,cx:99,cz:99};world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=d/2-1.1;S.yaw=0;S.pitch=0;toast('The big house on High Street. Make yourself at home.',3200)}
function homeAction(){const x=S.ix,z=S.iz;if(Math.hypot(x-7.4,z-5.3)<1.1)return['Go upstairs',home2Enter];if(Math.hypot(x+4,z-2.15)<1.3)return['Hit the bong',bongHit];
 if(Math.hypot(x-7.4,z+5.6)<1.7)return['Grab a snack',()=>{if(S.bag.length>=INV_FOOD){toast('Your inventory is full of food.',1800);return}S.bag.push(['Leftover pizza',0,22]);snd(700,.1);toast('You grab some leftover pizza from the fridge.',2200);hud()}];
 if(Math.hypot(x+2.6,z-2.6)<1.8||Math.hypot(x+3.6,z-3.6)<1.8)return['Nap on the couch',()=>{const ok=clockSkip(S.t+2,'took a nap');S.energy=100;S.hp=100;if(ok)toast('You wake up two hours later, fully rested.',2600);snd(330,.3);hud()}];
 if(Math.hypot(x+4,z+4.4)<1.4)return['Pet the cat',()=>{toast('The cat purrs and immediately walks away.',2200);snd(180,.25,'triangle',.05)}];
 if(Math.hypot(x+6.6,z-2.2)<1.6)return['Watch TV',()=>toast(['Channel 3 news: traffic backed up at the Marion Pike roundabout.','A rerun of a 90s sitcom. You laugh anyway.','Weather: cloudy over the Ohio River, chance of rain.','A local car lot ad. The prices seem suspiciously low.'][Math.random()*4|0],3200)];
 return null}

// ---- Zoar Baptist Church, placed from satellite imagery (Zoar Hill, east of the road) ----
RMH.push(...[[1452.0, -110.6], [1460.2, -88.2], [1434.5, -80.1], [1468.5, -69.2], [1441.3, -57.7], [1478.4, -50.5], [1450.3, -36.6], [1487.9, -35.6], [1458.5, -22.2], [1492.8, -17.6], [1466.6, -5.5], [1498.6, 3.9], [1473.0, 10.8], [1506.1, 24.5], [1503.5, 43.9], [1472.7, 37.8], [1495.8, 63.2], [1467.6, 53.3], [1488.2, 81.9], [1461.4, 72.2], [1482.4, 101.0], [1455.2, 91.2], [1475.9, 122.0], [1444.9, 111.0], [1442.5, 129.8], [1466.1, 154.9], [1435.6, 154.2], [1469.6, 173.4], [1436.2, 172.7], [1436.4, 189.7], [1436.5, 208.2], [1434.6, 224.8]]); // generated houses circled on the sketch map, cleared for the church grounds
RMH.push(...[[1523.5,243.3],[1507.9,244.9],[1465.9,190.4],[1470.6,239.0]]); // second round of circled houses south of the church
const CH={x:1461.5,z:160.5,W:12,L:32,n:'Zoar Baptist Church'};
P.church={n:CH.n,k:'church',hi:''};
const HEISTS=[]; // Jeremy's jobs go here later: {id,n,desc,pay:[lo,hi],crew,minMoney}
function chBox(x,z,r,w,d,h,wall,roof,roofH,gableX){const y=Math.max(tri(x,z),ground(x,z))+.25,q=new G(),f=tf(x,y,z,r);
 q.box(f,0,-5,0,w+.4,5.05,d+.4,'#8d8a83');q.box(f,0,0,0,w,h,d,wall);q.box(f,0,h-.1,0,w+.3,.2,d+.3,'#f4f0e7');
 if(roofH){const e=.5;if(gableX){q.quad(f(-w/2-e,h,d/2+e),f(w/2+e,h,d/2+e),f(w/2+e,h+roofH,0),f(-w/2-e,h+roofH,0),roof);q.quad(f(w/2+e,h,-d/2-e),f(-w/2-e,h,-d/2-e),f(-w/2-e,h+roofH,0),f(w/2+e,h+roofH,0),roof);q.tri(f(w/2,h,d/2),f(w/2,h,-d/2),f(w/2,h+roofH,0),wall);q.tri(f(-w/2,h,-d/2),f(-w/2,h,d/2),f(-w/2,h+roofH,0),wall)}
  else{q.quad(f(w/2+e,h,d/2+e),f(w/2+e,h,-d/2-e),f(0,h+roofH,-d/2-e),f(0,h+roofH,d/2+e),roof);q.quad(f(-w/2-e,h,-d/2-e),f(-w/2-e,h,d/2+e),f(0,h+roofH,d/2+e),f(0,h+roofH,-d/2-e),roof);q.tri(f(-w/2,h,d/2),f(w/2,h,d/2),f(0,h+roofH,d/2),wall);q.tri(f(w/2,h,-d/2),f(-w/2,h,-d/2),f(0,h+roofH,-d/2),wall)}}
 else q.box(f,0,h,0,w+.3,.25,d+.3,roof);
 addOBB(x,z,r,w/2,d/2,y-5,y+h+roofH);return{q,f,y}}
function churchBuild(){const{x:CX,z:CZ,W,L}=CH,r=0,brick='#9a4b3a',wh='#f4f0e7',roof='#5d6166',glass='#3f5f8a';
 const fz=CZ+L/2+2,y=Math.max(ground(CX,fz),ground(CX,CZ))+.25;CH.y=y;const q=new G(),f=tf(CX,y,CZ,r);
 // sanctuary: brick nave with a grey gable roof running north-south
 q.box(f,0,-6,0,W+.4,6.05,L+.4,'#8d8a83');q.box(f,0,0,0,W,5.6,L,brick);q.box(f,0,5.5,0,W+.3,.2,L+.3,wh);
 const e=.55,h0=5.6,h1=10;q.quad(f(W/2+e,h0,L/2+e),f(W/2+e,h0,-L/2-e),f(0,h1,-L/2-e),f(0,h1,L/2+e),roof);q.quad(f(-W/2-e,h0,-L/2-e),f(-W/2-e,h0,L/2+e),f(0,h1,L/2+e),f(0,h1,-L/2-e),roof);
 q.tri(f(-W/2,h0,L/2),f(W/2,h0,L/2),f(0,h1,L/2),brick);q.tri(f(W/2,h0,-L/2),f(-W/2,h0,-L/2),f(0,h1,-L/2),brick);
 // tall arched windows down both sides
 for(let i=0;i<6;i++){const z=-L/2+4+i*(L-8)/5;for(const s of[-1,1]){q.box(f,s*(W/2+.02),1,z,.1,3.4,1.5,wh);q.box(f,s*(W/2+.06),1.15,z,.06,3.05,1.2,glass);q.box(f,s*(W/2+.07),4.2,z,.06,.5,.9,glass);q.box(f,s*(W/2+.1),2.6,z,.04,.06,1.2,wh)}}
 // front tower, white steeple and cross
 const tz=L/2+1.6;q.box(f,0,-6,tz,4.4,6.05,3.4,'#8d8a83');q.box(f,0,0,tz,4.2,11,3.2,brick);q.box(f,0,10.9,tz,4.5,.3,3.5,wh);
 q.box(f,0,11.2,tz,3.4,3,3.4,wh);for(const s of[-1,1]){q.box(f,s*1.71,11.8,tz,.06,1.8,1,'#2a2a2a');q.box(f,0,11.8,tz+s*1.71,1,1.8,.06,'#2a2a2a')}q.box(f,0,14.2,tz,3.7,.25,3.7,wh);
 const sp=21.5,b=1.55;q.tri(f(-b,14.45,tz+b),f(b,14.45,tz+b),f(0,sp,tz),wh);q.tri(f(b,14.45,tz+b),f(b,14.45,tz-b),f(0,sp,tz),'#e6e1d6');q.tri(f(b,14.45,tz-b),f(-b,14.45,tz-b),f(0,sp,tz),wh);q.tri(f(-b,14.45,tz-b),f(-b,14.45,tz+b),f(0,sp,tz),'#e6e1d6');
 q.box(f,0,sp-.2,tz,.14,1.9,.14,'#d9c27a');q.box(f,0,sp+1,tz,.9,.14,.14,'#d9c27a');
 q.box(f,0,7,tz+1.62,1.8,1.8,.06,wh);q.box(f,0,7.1,tz+1.66,1.5,1.5,.04,glass);
 // white entry portico, double doors, steps
 const pz=tz+1.6;for(const cx of[-1.6,1.6]){q.box(f,cx,0,pz+1.6,.4,3.2,.4,wh)}q.box(f,0,3.2,pz+.8,4,.3,2,wh);q.tri(f(-2.2,3.5,pz+1.85),f(2.2,3.5,pz+1.85),f(0,4.7,pz+1.85),wh);q.quad(f(-2.3,3.5,pz+1.9),f(0,4.75,pz+1.9),f(0,4.75,pz),f(-2.3,3.5,pz),roof);q.quad(f(0,4.75,pz+1.9),f(2.3,3.5,pz+1.9),f(2.3,3.5,pz),f(0,4.75,pz),roof);
 q.box(f,-.55,0,pz+.03,1,2.7,.08,'#5a2e1c');q.box(f,.55,0,pz+.03,1,2.7,.08,'#5a2e1c');q.box(f,0,2.7,pz+.03,2.3,.2,.1,wh);for(const s of[-1,1])q.box(f,s*.12,1.3,pz+.09,.06,.3,.05,'#c9a227');
 q.box(f,0,-6,pz+1,4.6,5.8,2.4,'#bdb6a8');q.box(f,0,-.2,pz+1,4.6,.25,2.4,'#cfc9bd');{const gl=lz=>{const p=f(0,0,lz);return ground(p[0],p[2])-y};const z0=pz+2.2,drop=Math.max(0,.05-gl(z0+.6)),n=Math.max(1,Math.ceil(drop/.18)),rise=drop/n;CH.steps=n;CH.wz0=z0;CH.wrise=rise;CH.wpz=pz;CH.wy=y;for(let i=0;i<n;i++){const t=.05-rise*(i+1),zz=z0+i*.32+.16;q.box(f,0,-6,zz,3,t+6,.34,'#cfc9bd');q.box(f,0,t-.02,zz+.15,3,.04,.04,'#b9b2a4')}for(const s of[-1,1]){q.box(f,s*1.62,-6,z0+n*.16,.26,6.4,n*.32,'#bdb6a8');for(let i=0;i<=n;i+=Math.max(1,n>>2)){const t=.05-rise*i;q.box(f,s*1.62,t,z0+i*.32,.06,.9,.06,'#2a2a2a')}const a=f(s*1.62,.95,z0),b=f(s*1.62,.95-drop,z0+n*.32),rl=new T.Mesh(new T.CylinderGeometry(.03,.03,Math.hypot(n*.32,drop),6),new T.MeshLambertMaterial({color:0x2a2a2a}));rl.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);rl.lookAt(b[0],b[1],b[2]);rl.rotateX(PI/2);world.add(rl)}const w0=z0+n*.32;for(let z=w0;z<w0+12;z+=.9){const g=gl(z+.45);q.box(f,0,g-.4,z+.45,1.8,.5,.96,'#d8d4ca')}}
 // white annex on the north end
 q.box(f,0,-6,-L/2-4.3,9.2,6.05,8.8,'#8d8a83');q.box(f,0,0,-L/2-4.3,9,4.2,8.6,'#e8e2d4');q.box(f,0,4.2,-L/2-4.3,9.4,.3,9,'#f7f7f4');for(const x of[-2.6,2.6])for(const s of[-1,1])q.box(f,s*4.52,1.2,-L/2-4.3+x,.06,1.3,1.2,glass);
 // shrubs along the front
 for(const s of[-1,1])for(let k=0;k<3;k++)q.box(f,s*(2.8+k*1.1),-.1,L/2+.7,1,.9,1,'#2f6b2a');
 world.add(q.mesh(mat));
 addOBB(CX,CZ,r,W/2,L/2,y-6,y+10);const tw=f(0,0,tz);addOBB(tw[0],tw[2],r,2.1,1.6,y-6,y+21);const an=f(0,0,-L/2-4.3);addOBB(an[0],an[2],r,4.5,4.3,y-6,y+4.5);
 for(const cx of[-1.6,1.6]){const c=f(cx,0,pz+1.6);addOBB(c[0],c[2],r,.22,.22,y-1,y+4)}
 const dp=f(0,0,pz+.4),op=f(0,0,pz+3.2);ents.push({id:'church',n:CH.n,x:dp[0],z:dp[2],ox:op[0],oz:op[2],nx:0,nz:1,tx:dp[0],tz:dp[2]});
 // other buildings on the grounds: red-roofed hall across the road and the brown outbuilding
 {const{q,f}=chBox(1433.7,144.8,0,24.8,15.3,4.6,'#e3dccb','#b4473a',2.6,true);for(const x of[-9,-4.5,4.5,9])q.box(f,x,1.2,7.7,1.4,1.3,.06,glass);q.box(f,9.5,0,7.68,1.1,2.4,.06,'#5a2e1c');q.box(f,0,1.2,7.68,2,1.3,.06,glass);world.add(q.mesh(mat))}
 {const{q,f}=chBox(1491.4,145,0,9.2,12.6,3.4,'#efeae0','#5a3a2a',2.2,false);q.box(f,0,0,6.32,1,2.2,.06,'#5a2e1c');world.add(q.mesh(mat))}
 
 // parking lots from the satellite photo
 const lot=pts=>ppPoly(pts,'#3a3c40',.14,roadMat);lot([[1455,92],[1477,88],[1479,137],[1456,138]]);lot([[1477,92],[1505,82],[1509,90],[1480,104]]);lot([[1482,152],[1500,152],[1500,205],[1482,205]]);
 for(let z=95;z<136;z+=2.8)ppStrip([[1469,z],[1477,z]],.12,'#e8e8e0',.17,paintMat);for(let z=155;z<203;z+=2.8)ppStrip([[1492,z],[1500,z]],.12,'#e8e8e0',.17,paintMat);
 ppStrip([[1479,175],[1482,175]],6,'#3a3c40',.15,roadMat);ppStrip([[1467,175],[1479,175]],2,'#d8d4ca',.16,roadMat);
 // roadside sign facing the road
 {const sx=1455.6,sz=186,sy=ground(sx,sz),q=new G(),f=tf(sx,sy,sz,-PI/2);q.box(f,0,-.3,0,4.6,1,.7,'#9a4b3a');q.box(f,-2.1,.6,0,.3,1.9,.3,'#9a4b3a');q.box(f,2.1,.6,0,.3,1.9,.3,'#9a4b3a');q.box(f,0,.7,0,3.9,1.7,.18,'#f4f0e7');world.add(q.mesh(mat));addOBB(sx,sz,-PI/2,2.3,.4,sy-1,sy+2.5);
  const c=document.createElement('canvas');c.width=512;c.height=224;const x=c.getContext('2d');x.fillStyle='#f4f0e7';x.fillRect(0,0,512,224);x.fillStyle='#14201a';x.textAlign='center';x.font='900 58px Overpass,Arial,sans-serif';x.fillText('ZOAR',256,70);x.font='800 40px Overpass,Arial,sans-serif';x.fillText('BAPTIST CHURCH',256,122);x.fillStyle='#9a4b3a';x.font='700 30px Overpass,Arial,sans-serif';x.fillText('Sunday 10:00 AM · All welcome',256,184);
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:tx});for(const s of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(3.7,1.6),m);const pp=f(0,1.55,s*.1);p.position.set(pp[0],pp[1],pp[2]);p.rotation.y=-PI/2+(s<0?PI:0);world.add(p)}}}
function jeremyMesh(){const o=new T.Group(),q=new G(),f=tf(0,0,0,0),skin='#e2b48f',vest='#3f5a3a',shirt='#eef0f2',pants='#8a7a5e',hair='#5a3b22';
 q.box(f,-.15,0,0,.25,.78,.27,pants);q.box(f,.15,0,0,.25,.78,.27,pants);q.box(f,-.15,0,.05,.27,.1,.34,'#2b1d14');q.box(f,.15,0,.05,.27,.1,.34,'#2b1d14');
 q.box(f,0,.72,0,.68,.18,.42,pants);q.box(f,0,.78,0,.74,.62,.46,shirt);q.box(f,0,.8,.01,.76,.56,.48,vest);q.box(f,0,.86,.2,.62,.4,.16,vest);q.box(f,0,.78,.27,.5,.06,.03,'#2b1d14');q.box(f,0,1.36,.03,.24,.06,.24,shirt);
 for(const s of[-1,1]){q.box(f,s*.45,.8,0,.17,.58,.22,shirt);q.box(f,s*.45,.72,0,.15,.1,.16,skin)}
 q.box(f,0,1.42,0,.32,.32,.3,skin);q.box(f,0,1.38,.05,.3,.1,.24,skin);q.box(f,0,1.72,-.01,.33,.07,.32,hair);q.box(f,0,1.58,-.15,.32,.18,.04,hair);for(const s of[-1,1])q.box(f,s*.16,1.58,-.02,.03,.16,.24,hair);
 for(const e of[-.07,.07]){q.box(f,e,1.6,.152,.08,.065,.01,'#1c1c1c');q.box(f,e,1.6,.157,.05,.04,.01,'#cfe6f3')}q.box(f,0,1.62,.153,.06,.015,.01,'#1c1c1c');q.box(f,0,1.47,.152,.1,.025,.01,'#8a4a3a');q.box(f,0,1.53,.16,.05,.06,.03,'#d8a682');
 q.box(f,.46,.6,.13,.16,.22,.05,'#3a1f14');q.box(f,.46,.6,.16,.12,.18,.01,'#c9a227');
 o.add(q.mesh(mat));const tag=label('Jeremy','#14201a');tag.scale.multiplyScalar(.42);tag.position.y=2.15;o.add(tag);return o}
function churchEnter(){S.place='church';S.mode='in';room.clear();const w=12,d=22,H=5.2,q=new G(),f=tf(0,0,0,0),obs=[],seats=[],ob=(x,z,hw,hd)=>obs.push([x,z,hw,hd]);
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){const x=-w/2+i,z=-d/2+j,aisle=x==-1||x==0;q.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],aisle?'#8a2430':(j%2?'#a77c4f':'#b0855a'));q.quad([x,H,z],[x+1,H,z],[x+1,H,z+1],[x,H,z+1],'#f3efe6')}
 const wall='#efe6d4',glass=['#2e5d9c','#b8323a','#d9a521','#3f8a4a'];q.box(f,0,0,-d/2-.1,w,H,.2,wall);q.box(f,0,0,d/2+.1,w,H,.2,wall);q.box(f,-w/2-.1,0,0,.2,H,d,wall);q.box(f,w/2+.1,0,0,.2,H,d,wall);
 for(const s of[-1,1])q.box(f,s*(w/2-.02),0,0,.05,1,d,'#7a5a3a');for(let k=0;k<16;k++)q.box(f,0,H-.25,-d/2+.7+k*1.4,w,.25,.2,'#6b4a33');
 for(let i=0;i<5;i++){const z=-7+i*3.4;for(const s of[-1,1]){q.box(f,s*(w/2-.03),1.4,z,.05,2.8,1.3,'#f4f0e7');for(let k=0;k<4;k++)q.box(f,s*(w/2-.06),1.5+k*.66,z,.04,.6,1.1,glass[(i+k)%4])}}
 // doors at the back, a foyer table
 q.box(f,0,0,d/2-.04,2.2,2.7,.08,'#5a2e1c');q.box(f,0,2.7,d/2-.04,2.4,.15,.1,'#f4f0e7');q.box(f,-4.2,0,d/2-.6,1.6,.8,.6,'#6b4a33');q.box(f,-4.2,.8,d/2-.6,.9,.04,.6,'#f4f0e7');ob(-4.2,d/2-.6,.85,.35);
 // pews: two blocks with a centre aisle
 for(let k=0;k<7;k++){const z=7.2-k*1.45;for(const s of[-1,1]){const cx=s*3.1;q.box(f,cx,.42,z,4.2,.08,.5,'#6e4426');q.box(f,cx,.42,z-.28,4.2,.6,.08,'#6e4426');q.box(f,cx,0,z,4.2,.42,.06,'#5b3720');for(const e of[-1,1])q.box(f,cx+e*2.1,0,z-.05,.08,1,.62,'#5b3720');q.box(f,cx+.9,.92,z-.36,.25,.05,.18,'#7a2130');ob(cx,z-.1,2.15,.38);seats.push([cx-1,z+.55],[cx+1,z+.55])}}
 // platform: pulpit, choir, piano, baptistry and the cross
 q.box(f,0,0,-8.6,w,.55,4.8,'#8a5a32');q.box(f,0,.55,-8.6,w,.02,4.8,'#8a2430');ob(0,-8.6,w/2,2.3);q.box(f,0,0,-6.22,w,.55,.06,'#6b4a33');
 q.box(f,0,.55,-6.9,1.4,1.2,.9,'#6e4426');q.box(f,0,1.75,-6.9,1.6,.08,1,'#5b3720');q.box(f,0,1.84,-6.95,.6,.05,.4,'#1a1a1a');
 for(const x of[-2.8,2.8]){q.box(f,x,.55,-9.6,.6,.5,.6,'#8a2430');q.box(f,x,1.05,-9.88,.6,.7,.08,'#8a2430')}
 for(let k=0;k<3;k++)for(let i=-2;i<=2;i++)q.box(f,i*1,.55+k*.25,-10.1-k*.3,.8,.45,.3,'#6e4426');
 q.box(f,-4.6,.55,-7.6,1.6,1.25,.6,'#121212');q.box(f,-4.6,1.8,-7.6,1.6,.06,.62,'#121212');q.box(f,-4.6,1.05,-7.28,1.4,.05,.12,'#f2f2ec');q.box(f,-4.6,.55,-7,.7,.5,.35,'#121212');
 q.box(f,0,2.2,-d/2+.06,3.6,1.5,.04,'#5aa7c9');q.box(f,0,2.2,-d/2+.08,3.6,.5,.04,'#8a6a45');q.box(f,0,3.7,-d/2+.08,3.8,.12,.04,'#8a6a45');
 q.box(f,0,3.9,-d/2+.08,.22,1.2,.06,'#8a5a32');q.box(f,0,4.45,-d/2+.08,.8,.2,.06,'#8a5a32');
 q.box(f,4.4,.55,-7,1,.9,.6,'#3a3a3a');q.box(f,4.4,1.45,-7,1,.05,.6,'#222');for(let k=0;k<6;k++)q.box(f,4.05+k*.14,1.5,-7.05,.06,.02,.06,['#c0181b','#2ecc71','#f1c40f'][k%3]);
 q.box(f,5.4,0,-4.6,.6,1.6,.5,'#6b4a33');for(let k=0;k<3;k++)q.box(f,5.4,.3+k*.45,-4.6,.5,.35,.42,['#1f3d6b','#6b1f2a','#2a5a3a'][k]);ob(5.4,-4.6,.35,.3);
 room.add(q.mesh(mat,0,0));room.add(new T.HemisphereLight(0xfff6e6,0x8a7a6a,1.5));for(const[x,z,c,i]of[[0,4,0xfff0d6,18],[0,-3,0xfff0d6,18],[0,-9,0xffe2b8,14]]){const p=new T.PointLight(c,i,16,1.3);p.position.set(x,H-.4,z);room.add(p)}
 const jm=jeremyMesh();jm.position.set(3.6,0,-5.4);room.add(jm);ob(3.6,-5.4,.45,.35);
 RM={w,d,obs,seats,clerk:jm,cx:99,cz:99};world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=d/2-1.1;S.yaw=0;S.pitch=0;toast('Zoar Baptist Church. Jeremy is up front by the sound board.',3400)}
function churchAction(){const x=S.ix,z=S.iz;
 if(Math.hypot(x-3.6,z+5.4)<2.4)return['Talk to Jeremy',jeremyUI];
 if(Math.hypot(x+4.6,z+6.6)<1.5)return['Play the piano',()=>{[262,330,392,523,392,330].forEach((n,i)=>setTimeout(()=>snd(n,.35,'triangle',.07),i*260));toast('You play a hymn. Badly, but with feeling.',2600)}];
 for(const s of RM.seats)if(Math.hypot(x-s[0],z-s[1])<1.1&&!S.bag.length)return['Sit for a while',()=>{clockSkip(S.t+.5,'sat a while at the church');S.energy=Math.min(100,S.energy+25);S.hp=Math.min(100,S.hp+20);toast('You sit in the quiet for half an hour and feel steadier.',2800);snd(260,.3,'sine',.05);hud()}];
 return null}

// ---- Monitor School: the abandoned 1905 school on Memorial Street, modelled on recent photos ----
RMH.push([-12.4,642.3]); // generated house sitting in the school's old front lot
const MON={x:-35.1,z:658,r:2.286,n:'Monitor School'};let MONB=null;
P.monitor={n:MON.n,k:'monitor',hi:''};
function monTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function monPlane(tex,w,h,p,ry,basic){const m=new T.Mesh(new T.PlaneGeometry(w,h),basic?new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}):new T.MeshLambertMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(p[0],p[1],p[2]);m.rotation.y=ry;return m}
function monGraffiti(text,col,font){return monTex(512,192,(x,w,h)=>{x.clearRect(0,0,w,h);x.font=font||'900 96px Impact,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
 for(let k=0;k<3;k++){x.strokeStyle=col;x.globalAlpha=.35;x.lineWidth=14-k*4;x.strokeText(text,w/2+(k-1)*2,h/2+(k-1)*2)}x.globalAlpha=.9;x.fillStyle=col;x.fillText(text,w/2,h/2);
 x.globalAlpha=.8;for(let i=0;i<14;i++){const sx=60+Math.random()*(w-120),sy=h/2+20;x.fillRect(sx,sy,3,20+Math.random()*50)}})}
function monFaceDraw(x,w,h,big){x.clearRect(0,0,w,h);const cx=w/2,cy=h*.52,S=w/900,R=(a,b)=>a+Math.random()*(b-a);
 if(big){const g0=x.createRadialGradient(cx,cy,w*.1,cx,cy,w*.7);g0.addColorStop(0,'#1c0303');g0.addColorStop(1,'#000');x.fillStyle=g0;x.fillRect(0,0,w,h)}
 x.save();x.translate(cx,cy);x.rotate(-.13);
 // hair mass behind the head
 x.fillStyle='#030303';x.beginPath();x.moveTo(-170*S,-330*S);x.bezierCurveTo(-330*S,-200*S,-300*S,250*S,-260*S,460*S);x.lineTo(260*S,460*S);x.bezierCurveTo(300*S,250*S,330*S,-200*S,170*S,-330*S);x.closePath();x.fill();
 // gaunt skull: narrow temples, collapsed cheeks, long jaw
 const sk=new Path2D();sk.moveTo(0,-330*S);sk.bezierCurveTo(150*S,-330*S,175*S,-170*S,160*S,-60*S);sk.bezierCurveTo(150*S,30*S,118*S,60*S,122*S,140*S);sk.bezierCurveTo(126*S,250*S,70*S,370*S,0,385*S);sk.bezierCurveTo(-75*S,372*S,-120*S,250*S,-116*S,140*S);sk.bezierCurveTo(-112*S,60*S,-152*S,30*S,-158*S,-60*S);sk.bezierCurveTo(-176*S,-170*S,-150*S,-330*S,0,-330*S);
 const g=x.createRadialGradient(-20*S,-90*S,10*S,0,0,380*S);g.addColorStop(0,'#d6d3c4');g.addColorStop(.45,'#a9a697');g.addColorStop(.8,'#5c5a50');g.addColorStop(1,'#25241f');x.fillStyle=g;x.fill(sk);
 x.save();x.clip(sk);
 // hollow cheeks and temples
 for(const s of[-1,1]){const cg=x.createRadialGradient(s*105*S,90*S,5*S,s*105*S,90*S,95*S);cg.addColorStop(0,'rgba(20,18,14,.75)');cg.addColorStop(1,'rgba(20,18,14,0)');x.fillStyle=cg;x.fillRect(-w,-h,2*w,2*h);
  const tg=x.createRadialGradient(s*150*S,-120*S,5*S,s*150*S,-120*S,80*S);tg.addColorStop(0,'rgba(20,18,14,.6)');tg.addColorStop(1,'rgba(20,18,14,0)');x.fillStyle=tg;x.fillRect(-w,-h,2*w,2*h)}
 // blotchy, mottled skin
 for(let i=0;i<260;i++){x.fillStyle=`rgba(${R(30,70)|0},${R(35,60)|0},${R(25,45)|0},${R(.03,.12)})`;x.beginPath();x.arc(R(-170,170)*S,R(-330,380)*S,R(4,26)*S,0,7);x.fill()}
 x.restore();
 // eye sockets: deep, uneven, the left one sitting lower
 const eyes=[[-62,-58,58,70,.2],[66,-74,54,62,-.15]];
 for(const[ex,ey,rx,ry,a]of eyes){const eg=x.createRadialGradient(ex*S,ey*S,2,ex*S,ey*S,rx*1.5*S);eg.addColorStop(0,'#000');eg.addColorStop(.55,'#000');eg.addColorStop(.8,'rgba(10,6,6,.85)');eg.addColorStop(1,'rgba(10,6,6,0)');x.fillStyle=eg;x.beginPath();x.ellipse(ex*S,ey*S,rx*1.5*S,ry*1.5*S,a,0,7);x.fill()}
 // pinprick eyes, looking straight at you
 for(const[ex,ey]of[[-58,-52],[70,-70]]){const pg=x.createRadialGradient(ex*S,ey*S,0,ex*S,ey*S,13*S);pg.addColorStop(0,'#fffef0');pg.addColorStop(.4,'#f4e9d0');pg.addColorStop(.7,'rgba(160,20,10,.8)');pg.addColorStop(1,'rgba(160,20,10,0)');x.fillStyle=pg;x.beginPath();x.arc(ex*S,ey*S,13*S,0,7);x.fill()}
 // dark streaks running from the eyes
 x.strokeStyle='rgba(15,5,5,.85)';x.lineCap='round';for(const[ex,ey]of[[-60,10],[-48,6],[68,-8],[80,-6]]){x.lineWidth=R(4,9)*S;x.beginPath();x.moveTo(ex*S,ey*S);let yy=ey;for(let k=0;k<6;k++){yy+=R(18,34);x.lineTo((ex+R(-6,6))*S,yy*S)}x.stroke()}
 // cracks across the skin
 x.strokeStyle='rgba(25,20,16,.7)';x.lineWidth=2*S;for(let i=0;i<9;i++){let px=R(-130,130),py=R(-300,-120);x.beginPath();x.moveTo(px*S,py*S);for(let k=0;k<7;k++){px+=R(-22,22);py+=R(10,30);x.lineTo(px*S,py*S)}x.stroke()}
 // nose: just two slits
 x.fillStyle='#0b0907';for(const s of[-1,1]){x.beginPath();x.ellipse(s*14*S,40*S,6*S,15*S,s*.3,0,7);x.fill()}
 // the mouth: dislocated, hanging open far past where a jaw should stop
 const mo=new Path2D();mo.moveTo(-48*S,95*S);for(let k=0;k<=10;k++){const t=k/10;mo.lineTo((-48-22*Math.sin(t*PI)+R(-7,7))*S,(95+t*300)*S)}for(let k=10;k>=0;k--){const t=k/10;mo.lineTo((44+26*Math.sin(t*PI)+R(-7,7))*S,(95+t*300)*S)}mo.closePath();
 x.fillStyle='#000';x.fill(mo);const mg=x.createLinearGradient(0,95*S,0,395*S);mg.addColorStop(0,'rgba(70,8,8,.55)');mg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=mg;x.fill(mo);
 x.strokeStyle='rgba(60,50,40,.8)';x.lineWidth=5*S;x.stroke(mo);
 // a few long, crooked, yellowed teeth
 x.fillStyle='#b9ad8a';for(const[tx,len,top]of[[-38,60,1],[-20,85,1],[3,48,1],[24,72,1],[38,40,1],[-30,46,0],[12,66,0],[34,38,0]]){const y0=top?100:388,d=top?1:-1;x.beginPath();x.moveTo((tx-5)*S,y0*S);x.lineTo((tx+5)*S,y0*S);x.lineTo((tx+R(-6,6))*S,(y0+d*len)*S);x.closePath();x.fill()}
 // wet hair strands falling over the forehead and across the face
 x.strokeStyle='#020202';for(let i=0;i<120;i++){const sx=R(-150,150),side=sx<0?-1:1;x.lineWidth=R(1.5,6)*S;x.beginPath();x.moveTo(sx*S,-340*S);const ex=sx+side*R(0,60)+(Math.abs(sx)<60?R(-40,40):0),ey=Math.abs(sx)>95?R(150,460):R(-200,40);x.bezierCurveTo((sx+R(-30,30))*S,-200*S,(ex+R(-30,30))*S,(ey-120)*S,ex*S,ey*S);x.stroke()}
 for(let i=0;i<7;i++){const sx=R(-80,60);x.lineWidth=R(2,4)*S;x.beginPath();x.moveTo(sx*S,-330*S);x.bezierCurveTo((sx+20)*S,-100*S,(sx-30)*S,150*S,(sx+R(-20,20))*S,R(250,420)*S);x.stroke()}
 x.restore();
 if(big){// tear the image into glitched horizontal strips, then grain and a red wash
  const img=x.getImageData(0,0,w,h);for(let i=0;i<9;i++){const y0=R(0,h-40)|0,hh=R(6,34)|0,off=R(-45,45)|0;const strip=x.getImageData(0,y0,w,hh);x.putImageData(strip,off,y0)}
  x.fillStyle='rgba(110,0,0,.22)';x.fillRect(0,0,w,h);for(let i=0;i<6000;i++){x.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},${Math.random()<.5?255:0},${Math.random()*.07})`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}
  const vg=x.createRadialGradient(cx,cy,w*.25,cx,cy,w*.72);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.85)');x.fillStyle=vg;x.fillRect(0,0,w,h)}}
// the Hall Monitor: tall, thin, in a long grey dress, arms hanging past her knees
function spiritMesh(){const o=new T.Group(),q=new G(),f=tf(0,0,0,0),sk='#cfccc2',dr='#3b3a37',dk='#24231f',hr='#060606';
 for(let i=0;i<7;i++){const w=.62-i*.045;q.box(f,0,i*.2,0,w,.21,w*.6,i%2?dr:dk)}q.box(f,0,1.4,0,.42,.42,.24,dr);q.box(f,0,1.82,0,.12,.14,.1,sk);
 for(const s of[-1,1]){q.box(f,s*.27,.35,0,.07,1.38,.08,dr);q.box(f,s*.27,.12,.0,.06,.26,.06,sk);for(let k=-1;k<=1;k++)q.box(f,s*.27+k*.022,-.1,.02,.014,.24,.014,sk)}
 q.box(f,0,1.94,0,.24,.38,.24,sk);for(const e of[-.055,.055]){q.box(f,e,2.12,.121,.075,.09,.01,'#000')}q.box(f,0,1.95,.121,.06,.16,.01,'#000');
 q.box(f,0,2.3,-.02,.28,.08,.28,hr);q.box(f,0,1.8,-.14,.3,.58,.06,hr);for(const s of[-1,1])q.box(f,s*.14,1.55,0,.05,.8,.24,hr);
 const m=q.mesh(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.93,fog:false}),0,0);o.add(m);o.rotation.order='YXZ';const head=new T.Group();o.add(head);o.userData.body=m;return o}
function monitorBuild(){const{x:CX,z:CZ,r}=MON,y=tri(CX,CZ)+.2,q=new G(),f=tf(CX,y,CZ,r),cream='#cdc4ab',grime='#9e967f',quoin='#b49a6c',roof='#3a3a3c',ply='#9c8a63',ply2='#7f6f50',dark='#0b0b0c',brick='#7d5442';MON.y=y;
 const W0=-15.7,W1=5.6,D=10.5,H=8.6,cxm=(W0+W1)/2,PX=-5.05,PW=7,PZ=D+1.2;
 // walls and foundation
 q.box(f,cxm,-4,0,W1-W0+.4,4.05,2*D+.4,'#7a7466');q.box(f,cxm,0,0,W1-W0,H,2*D,cream);q.box(f,cxm,H-.35,0,W1-W0+.3,.35,2*D+.3,'#d8d0bb');q.box(f,cxm,4.15,0,W1-W0+.12,.2,2*D+.12,'#d8d0bb');
 q.box(f,PX,-4,D+.6,PW+.4,4.05,1.6,'#7a7466');q.box(f,PX,0,D+.6,PW,H+1,1.2,cream);
 for(const[x,z]of[[W0,D],[W1,D],[W0,-D],[W1,-D],[PX-PW/2,PZ],[PX+PW/2,PZ]])for(let k=0;k<11;k++)q.box(f,x+(x<cxm?.08:-.08)*(k%2),k*.8,z+(z>0?-.06:.06),.42+(k%2)*.16,.74,.2,quoin);
 // grime streaks
 for(let i=0;i<26;i++){const x=W0+.6+Math.random()*(W1-W0-1.2);if(Math.abs(x-PX)<PW/2+.2)continue;q.box(f,x,.4+Math.random()*3,D+.015,.12+Math.random()*.25,1+Math.random()*3.5,.02,grime)}
 for(let i=0;i<10;i++){const x=PX-PW/2+.5+Math.random()*(PW-1);q.box(f,x,.5+Math.random()*4,PZ+.015,.12+Math.random()*.2,1+Math.random()*4,.02,grime)}
 // roofs: two hipped wings and a taller gabled centre
 const hip=(x0,x1,h0,h1)=>{const e=.5,xm=(x0+x1)/2,hw=(x1-x0)/2+e,dz=D+e,ri=dz-hw;q.quad(f(x1+e,h0,dz),f(x1+e,h0,-dz),f(xm,h1,-ri),f(xm,h1,ri),roof);q.quad(f(x0-e,h0,-dz),f(x0-e,h0,dz),f(xm,h1,ri),f(xm,h1,-ri),roof);q.tri(f(x0-e,h0,dz),f(x1+e,h0,dz),f(xm,h1,ri),roof);q.tri(f(x1+e,h0,-dz),f(x0-e,h0,-dz),f(xm,h1,-ri),roof)};
 hip(W0,PX-PW/2,H,H+3.4);hip(PX+PW/2,W1,H,H+3.4);
 {const x0=PX-PW/2-.4,x1=PX+PW/2+.4,h0=H+.6,h1=H+4.4,zf=PZ+.35,zb=-D-.4;q.quad(f(x0,h0,zf),f(PX,h1,zf),f(PX,h1,zb),f(x0,h0,zb),roof);q.quad(f(PX,h1,zf),f(x1,h0,zf),f(x1,h0,zb),f(PX,h1,zb),roof);q.tri(f(PX-PW/2,H+1,PZ),f(PX+PW/2,H+1,PZ),f(PX,H+4.2,PZ),cream);q.box(f,PX,H+.95,PZ+.05,PW+.3,.25,.3,'#d8d0bb');
  q.box(f,PX,H+1.7,PZ+.03,1.6,1,.06,'#b9ae92');q.box(f,PX,H+1.8,PZ+.07,1.3,.8,.04,dark)}
 // roof damage on the right wing: a caved-in hole with bare rafters
 {const hx=PX+PW/2+2.2;q.quad(f(hx-1.4,H+1.6,-2),f(hx+.6,H+1.6,-2),f(hx+.8,H+2.4,-5.5),f(hx-1.2,H+2.4,-5.5),dark);for(let k=0;k<4;k++)q.box(f,hx-1.2+k*.6,H+1.55,-3.8,.1,.12,3.8,'#4b3b2a')}
 // chimney and a dormer
 q.box(f,PX-2,H+2,-3,1,4.6,1,brick);q.box(f,W0+3.5,H+1.3,-D+1.2,1.6,1.2,1.4,cream);q.box(f,W0+3.5,H+2.4,-D+1.2,1.9,.2,1.7,roof);
 // windows: mostly boarded, some smashed, a few dirty panes left
 let wi=0;const R=n=>{wi=(wi*9301+49297+n)%233280;return wi/233280};
 const win=(x,yy,z,ax,face)=>{const st=face||R(7);const W=1,Hh=2.3,o=.05;const B=(lx,ly,w,h,c,d)=>ax?q.box(f,x+(ax>0?o+d:-o-d),yy+ly,z+lx,.04,h,w,c):q.box(f,x+lx,yy+ly,z+(o+d)*(z<0?-1:1),w,h,.04,c);
  B(0,-.12,W+.3,.14,'#b3a98f',0);B(0,0,W+.16,Hh+.12,'#b3a98f',-.02);
  if(st<.68||face=='ply'){B(0,.06,W,Hh,R(1)<.5?ply:ply2,0);for(let k=1;k<4;k++)B(0,.06+k*Hh/4,W,.03,'#6a5b40',.01);if(R(3)<.3)B(0,Hh*.55,W*.9,.25,'#2b2b2b',.02)}
  else if(st<.9||face=='open'){B(0,.06,W,Hh,dark,0);B(-.32,Hh*.75,.25,.4,'#9fb3b8',.01);B(.3,.2,.3,.35,'#9fb3b8',.01)}
  else{B(0,.06,W,Hh,'#4a5552',0);B(0,Hh*.5,W,.05,'#b3a98f',.01);B(0,.06,.05,Hh,'#b3a98f',.01)}};
 for(const yy of[1.1,5.2]){for(const x of[-14.35,-12.85,-11.35,-9.85,-.25,1.25,2.75,4.25])win(x,yy,D,0);for(const z of[-7.5,-5,-2.5,2.5,5,7.5])win(W0,yy,z,-1);for(const x of[-14,-11,-8,-2,1,4])win(x,yy,-D,0,R(5)<.7?'ply':'open')}
 win(PX+.65,5.2,PZ,0,'ply');win(PX-.65,5.2,PZ,0,'open');for(const z of[7.5,3.5])win(W1,5.2,z,1);
 // arched front door, boarded over with one plank pried loose
 q.box(f,PX,-.1,PZ+.8,3.6,.3,1.6,'#9d978a');q.box(f,PX,-.4,PZ+1.9,3.2,.3,.8,'#9d978a');
 q.box(f,PX,0,PZ+.02,2.6,3.2,.06,'#b3a98f');q.box(f,PX,.05,PZ+.05,2.2,3,.04,dark);for(let k=0;k<6;k++){const a=k/5*PI;q.box(f,PX+Math.cos(a)*1.25,3+Math.sin(a)*.95,PZ+.04,.38,.3,.08,'#b3a98f')}
 const pl=(x,yy,w,a,c)=>{const p=f(x,yy,PZ+.12);const g=new G(),ff=tf(p[0],p[1],p[2],r);g.box((X,Y,Z)=>{const c2=Math.cos(a),s2=Math.sin(a);return ff(X*c2-Y*s2,X*s2+Y*c2,Z)},0,-.12,0,w,.24,.05,c);world.add(g.mesh(mat))};
 pl(PX,.9,2.5,.45,ply);pl(PX,2.1,2.5,-.42,ply2);pl(PX+.2,2.8,2.3,.04,ply);pl(PX-.85,.35,1.3,-1.25,ply2);
 // 1960 one-storey brick addition on the east side, flat roof, all boarded
 const AX=10.6,AW=10.2,AZ=.25,AD=10.5;q.box(f,AX,-4,AZ,AW+.3,4.05,AD+.3,'#6d665a');q.box(f,AX,0,AZ,AW,4.4,AD,brick);q.box(f,AX,4.4,AZ,AW+.4,.35,AD+.4,'#545456');for(const x of[7.2,9.6,12,14.4])for(const zz of[AZ+AD/2,AZ-AD/2]){const dz=zz>0?.05:-.05;q.box(f,x,1.2,zz+dz,1.4,1.6,.04,R(2)<.8?ply:dark)}
 // overgrowth: weeds, saplings against the walls, vines
 const green=['#3f6b2f','#4e7a35','#5d8a3b','#35592a'];for(let i=0;i<70;i++){const x=W0-2+Math.random()*(W1-W0+16),z=D+.5+Math.random()*9;const gy=ground(...(p=>[p[0],p[2]])(f(x,0,z)))-y;q.box(f,x,gy-.05,z,.3+Math.random()*.6,.3+Math.random()*.9,.3+Math.random()*.6,green[i%4])}
 for(const[x,z,s]of[[W0+1,D+1.2,1.4],[PX-3,PZ+.8,1.1],[PX+3.4,PZ+.7,.9],[W1-1,D+1.3,1.2],[W0-1,-4,1.5],[AX+5.6,3,1.1]]){q.box(f,x,0,z,.16*s,2.2*s,.16*s,'#5b4632');q.box(f,x,1.8*s,z,1.7*s,1.9*s,1.5*s,green[(x|0)&3]);q.box(f,x+.4,1.1*s,z+.2,1.1*s,1.2*s,1*s,green[((x|0)+1)&3])}
 for(const x of[-15.2,-13.6,-9.2,3.6,5.1])q.box(f,x,0,D+.04,.35+Math.random()*.4,3+Math.random()*4,.06,'#2f4f26');
 // cracked old lot, rusted chain-link fence with a gap, warning sign
 for(let i=0;i<18;i++){const x=W0+Math.random()*(W1-W0+10),z=D+2+Math.random()*7;q.box(f,x,-.12,z,.08,.05,1+Math.random()*3,'#4a4a46')}
 const FZ=D+9.5,fence=[];for(let x=W0-3;x<=W1+12;x+=3)if(x<PX-1.8||x>PX+1.8)fence.push(x);
 for(const x of fence){const lean=Math.sin(x*3.1)*.06;const p=f(x,0,FZ),gy=ground(p[0],p[2])-y;q.box(f,x,gy-.1,FZ,.08,2.1,.08,'#6c6c66');addOBB(p[0],p[2],r,.06,.06,y+gy-1,y+gy+2)}
 {const tex=monTex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(120,120,112,.95)';x.lineWidth=3;for(let i=-w;i<w*2;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke();x.beginPath();x.moveTo(i,h);x.lineTo(i+h,0);x.stroke()}});tex.wrapS=tex.wrapT=T.RepeatWrapping;
  const fm=new T.MeshLambertMaterial({map:tex,transparent:true,alphaTest:.3,side:T.DoubleSide});
  for(const seg of[[W0-3,PX-1.8],[PX+1.8,W1+12]]){const L=seg[1]-seg[0],mid=(seg[0]+seg[1])/2,p=f(mid,0,FZ),gy=ground(p[0],p[2]);const t2=tex.clone();t2.needsUpdate=true;t2.repeat.set(L/1.2,2);const m=new T.Mesh(new T.PlaneGeometry(L,1.9),fm.clone());m.material.map=t2;m.position.set(p[0],gy+.95,p[2]);m.rotation.y=r;world.add(m);addOBB(p[0],p[2],r,L/2,.08,gy-1,gy+2)}}
 {const p=f(PX+4,0,FZ+.08),gy=ground(p[0],p[2]);const tx=monTex(256,160,(x,w,h)=>{x.fillStyle='#e8e2d2';x.fillRect(0,0,w,h);x.fillStyle='#b5201c';x.fillRect(8,8,w-16,50);x.fillStyle='#fff';x.font='900 34px Arial';x.textAlign='center';x.fillText('NO',w/2,46);x.fillStyle='#111';x.font='900 30px Arial';x.fillText('TRESPASSING',w/2,100);x.font='700 18px Arial';x.fillText('Violators will be prosecuted',w/2,134);x.fillStyle='rgba(110,70,30,.45)';for(let i=0;i<40;i++)x.fillRect(Math.random()*w,Math.random()*h,6,6+Math.random()*16)});
  world.add(monPlane(tx,.9,.56,[p[0],gy+1.2,p[2]],r))}
 // graffiti
 for(const[t,c,x,yy,z,s]of[['GET OUT','#c8202c',-12.1,1.6,D+.07,1.9],['SHE WATCHES','#e8e8e8',2,3.5,D+.07,2.1],['1996','#2c6fd1',W0-.07,1.8,0,1.3],['DONT GO IN','#d9a521',AX,2.4,AZ+AD/2+.07,2.2]]){const p=f(x,yy,z);const tx=monGraffiti(t,c);world.add(monPlane(tx,s*1.6,s*.6,p,r+(x==W0-.07?-PI/2:0)))}
 // the swing set: one swing still moves on its own
 {const sx=-19,sz=14,p=f(sx,0,sz),gy=ground(p[0],p[2]),g2=new G(),ff=tf(p[0],gy,p[2],r);for(const s of[-1,1]){g2.quad(ff(s*2.2,0,-.9),ff(s*2.2+.08,0,-.9),ff(s*2.15,2.6,0),ff(s*2.07,2.6,0),'#6f4a2c');g2.quad(ff(s*2.2,0,.9),ff(s*2.2+.08,0,.9),ff(s*2.15,2.6,0),ff(s*2.07,2.6,0),'#6f4a2c')}g2.box(ff,0,2.55,0,4.5,.1,.1,'#6f4a2c');world.add(g2.mesh(mat));
  const sw=new T.Group();sw.position.set(...ff(.8,2.55,0));sw.rotation.y=r;const g3=new G(),f3=tf(0,0,0,0);for(const s of[-1,1])g3.box(f3,s*.22,-1.9,0,.02,1.9,.02,'#555');g3.box(f3,0,-1.98,0,.55,.06,.22,'#2b2b2b');sw.add(g3.mesh(mat));world.add(sw);MON.swing=sw;addOBB(p[0],p[2],r,2.3,1,gy-1,gy+3)}
 // the face that shows in the broken upstairs window
 {const tx=monTex(256,320,(x,w,h)=>monFaceDraw(x,w,h,false));const p=f(PX-.65,6.35,PZ+.075);const fm=monPlane(tx,.95,1.2,p,r,true);fm.visible=false;world.add(fm);MON.face=fm}
 const m=q.mesh(mat);world.add(m);
 addOBB(...(p=>[p[0],p[2]])(f(cxm,0,0)),r,(W1-W0)/2,D,y-4,y+H+4);addOBB(...(p=>[p[0],p[2]])(f(PX,0,D+.6)),r,PW/2,.7,y-4,y+H+4);addOBB(...(p=>[p[0],p[2]])(f(AX,0,AZ)),r,AW/2,AD/2,y-4,y+5);
 const dp=f(PX,0,PZ+.5),op=f(PX,0,PZ+3);MON.door={x:dp[0],z:dp[2]};ents.push({id:'monitor',n:MON.n,x:dp[0],z:dp[2],ox:op[0],oz:op[2],nx:Math.sin(r),nz:Math.cos(r),tx:dp[0],tz:dp[2]})}
// outside: the swing, whispers, and the face in the window
const MO={t:0,next:0,show:0};
function monOut(dt){if(!MON.door)return;MO.t+=dt;const d=Math.hypot(S.x-MON.door.x,S.z-MON.door.z);
 if(MON.swing&&d<80)MON.swing.rotation.x=Math.sin(MO.t*1.3)*.32+Math.sin(MO.t*.37)*.1;
 if(MO.show>0){MO.show-=dt;if(MO.show<=0)MON.face.visible=false}
 if(d<11&&S.mode=='walk'){if(MO.t>MO.next){const night=S.t<6||S.t>19;MO.next=MO.t+(night?9:16)+Math.random()*14;MON.face.visible=true;MO.show=.7+Math.random()*.5;monWhisper(.05)}}
 else if(d>30)MO.next=Math.min(MO.next,MO.t+1.5)}
function monNoise(sec){const b=AC.createBuffer(1,AC.sampleRate*sec,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;return s}
function monWhisper(v){if(!AC)return;const n=monNoise(1.6),bp=AC.createBiquadFilter(),g=AC.createGain(),lfo=AC.createOscillator(),lg=AC.createGain();bp.type='bandpass';bp.frequency.value=2400;bp.Q.value=3;g.gain.value=0;lfo.frequency.value=7;lg.gain.value=v;lfo.connect(lg).connect(g.gain);const t=AC.currentTime;g.gain.setValueAtTime(0,t);n.connect(bp).connect(g).connect(AC.destination);n.start();lfo.start();n.stop(t+1.6);lfo.stop(t+1.6)}
function monScream(){if(!AC)return;const t=AC.currentTime,out=AC.createGain();out.gain.setValueAtTime(.5,t);out.gain.exponentialRampToValueAtTime(.001,t+1.4);out.connect(AC.destination);
 const n=monNoise(1.4),bp=AC.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.2;bp.frequency.setValueAtTime(3200,t);bp.frequency.exponentialRampToValueAtTime(700,t+1.3);n.connect(bp).connect(out);n.start();n.stop(t+1.4);
 for(const dt of[0,13,-17,29]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(1300+dt*9,t);o.frequency.exponentialRampToValueAtTime(240+dt,t+1.2);o.connect(out);o.start();o.stop(t+1.3)}
 const lo=AC.createOscillator();lo.type='square';lo.frequency.setValueAtTime(55,t);lo.connect(out);lo.start();lo.stop(t+.5)}
function monStep(){snd(48+Math.random()*10,.22,'sine',.3);setTimeout(()=>snd(70,.08,'triangle',.06),40)}
// the jump-scare overlay
function monOverlay(ms){let o=$('monjs');if(!o){o=document.createElement('div');o.id='monjs';o.style.cssText='position:fixed;inset:0;z-index:9999;display:none;background:#000;pointer-events:none;overflow:hidden';const c=document.createElement('canvas');c.width=900;c.height=900;c.style.cssText='position:absolute;left:50%;top:50%;width:min(140vw,140vh);height:min(140vw,140vh);transform:translate(-50%,-50%)';o.append(c);document.body.append(o);
  const st=document.createElement('style');st.textContent='@keyframes monsh{0%{transform:translate(-50%,-50%) scale(1.1)}20%{transform:translate(-47%,-53%) scale(1.25)}40%{transform:translate(-53%,-48%) scale(1.18)}60%{transform:translate(-48%,-52%) scale(1.3)}80%{transform:translate(-52%,-49%) scale(1.22)}100%{transform:translate(-50%,-50%) scale(1.35)}}';document.head.append(st)}
 const c=o.firstChild;monFaceDraw(c.getContext('2d'),900,900,true);c.style.animation='monsh .12s linear infinite';o.style.display='block';setTimeout(()=>{o.style.display='none'},ms)}
// inside
const MI={};
function monitorEnter(){S.place='monitor';S.mode='in';room.clear();const w=5.2,d=34,H=3.4,q=new G(),f=tf(0,0,0,0),obs=[],seats=[],ob=(x,z,hw,hd)=>obs.push([x,z,hw,hd]);
 for(let i=0;i<w;i+=.5)for(let j=0;j<d;j+=.5){const x=-w/2+i,z=-d/2+j,c=((i*2+j*2)%2)?'#5d594d':'#6c685b';q.quad([x,0,z+.5],[x+.5,0,z+.5],[x+.5,0,z],[x,0,z],Math.random()<.06?'#3d3a33':c)}
 for(let i=0;i<w;i++)for(let j=0;j<d;j+=1.2){const x=-w/2+i,z=-d/2+j,hole=Math.random()<.13;q.quad([x,H,z],[x+1,H,z],[x+1,H,z+1.2],[x,H,z+1.2],hole?'#050505':(Math.random()<.3?'#7a7462':'#8b8571'))}
 for(const s of[-1,1]){q.box(f,s*(w/2+.1),0,0,.2,1.4,d,'#4f5a4b');q.box(f,s*(w/2+.1),1.4,0,.2,H-1.4,d,'#7f7a68');q.box(f,s*(w/2-.01),1.38,0,.03,.06,d,'#3a4236')}
 q.box(f,0,0,-d/2-.1,w,H,.2,'#7f7a68');q.box(f,0,0,d/2+.1,w,H,.2,'#7f7a68');
 for(let i=0;i<40;i++){const s=Math.random()<.5?-1:1;q.box(f,s*(w/2-.02),.5+Math.random()*2.6,-d/2+Math.random()*d,.03,.2+Math.random()*.6,.2+Math.random()*.7,Math.random()<.5?'#5f6655':'#a39e8a')}
 // lockers, some hanging open
 for(const s of[-1,1])for(let z=-d/2+5;z<d/2-3;z+=6)for(let k=0;k<6;k++){const zz=z+k*.42;q.box(f,s*(w/2-.22),0,zz,.42,1.9,.4,k%3?'#4f6378':'#45576a');q.box(f,s*(w/2-.43),1.5,zz,.01,.18,.25,'#2a3644');if(Math.random()<.2)q.box(f,s*(w/2-.65),0,zz+.2,.02,1.85,.38,'#4f6378')}
 for(const s of[-1,1])for(let z=-d/2+5;z<d/2-3;z+=6)ob(s*(w/2-.22),z+1.05,.25,1.3);
 // classroom doorways, pitch black inside
 for(const s of[-1,1])for(const z of[-12.5,-6.5,-.5,5.5,11.5]){q.box(f,s*(w/2-.01),0,z,.03,2.4,1.2,'#050505');q.box(f,s*(w/2-.02),2.4,z,.04,.1,1.4,'#6b5a3e');if(Math.random()<.5)q.box(f,s*(w/2-.5),0,z-.6,.05,2.35,.04,'#6b5a3e')}
 // children's drawings left on the wall, faded
 for(let i=0;i<10;i++){const s=i%2?1:-1,z=-10+i*2.1;q.box(f,s*(w/2-.03),1.6,z,.01,.42,.55,'#d8d2bf');q.box(f,s*(w/2-.04),1.7,z,.01,.18,.28,['#b84a3a','#3a6eb8','#c9a227','#3f8a4a'][i%4])}
 // debris: fallen tiles, overturned desks, papers, and one small chair facing the door
 for(let i=0;i<26;i++){q.box(f,-w/2+.4+Math.random()*(w-.8),0,-d/2+2+Math.random()*(d-4),.3+Math.random()*.6,.03,.3+Math.random()*.6,Math.random()<.5?'#8b8571':'#e6e0cc')}
 for(const[x,z,a]of[[-1.4,8,.6],[1.5,-3,-.3],[-1.2,-9,1.2]]){const g=tf(x,0,z,a);q.box(g,0,0,0,.6,.06,.45,'#6b4a33');q.box(g,0,.06,.2,.6,.5,.04,'#7a7a7a');ob(x,z,.4,.35)}
 {const g=tf(0,0,1.5,0);q.box(g,0,.3,0,.32,.04,.32,'#a5733f');for(const a of[-1,1])for(const b of[-1,1])q.box(g,a*.13,0,b*.13,.04,.3,.04,'#7a5a3a');q.box(g,0,.34,-.15,.32,.32,.04,'#a5733f');ob(0,1.5,.2,.2)}
 // end of the hall: chalkboard and the old cashbox on the teacher's desk
 q.box(f,0,.9,-d/2+.06,3.6,1.5,.05,'#20302a');q.box(f,0,.85,-d/2+.1,3.7,.06,.12,'#6b4a33');
 const ctex=monTex(512,224,(x,w2,h2)=>{x.clearRect(0,0,w2,h2);x.strokeStyle='rgba(235,235,225,.85)';x.fillStyle='rgba(235,235,225,.85)';x.font='64px "Comic Sans MS",cursive';x.textAlign='center';x.fillText('STAY',w2/2,90);x.font='34px "Comic Sans MS",cursive';x.fillText('stay stay stay stay',w2/2,150);x.fillText('stay',w2*.8,200)});room.add(monPlane(ctex,3.4,1.4,[0,1.65,-d/2+.12],0));
 q.box(f,0,0,-d/2+1.3,1.6,.76,.8,'#5b3d26');q.box(f,0,.76,-d/2+1.3,1.7,.05,.85,'#4a3020');q.box(f,.3,.81,-d/2+1.25,.36,.16,.24,'#3a4a3a');q.box(f,.3,.97,-d/2+1.25,.38,.02,.26,'#2c3a2c');ob(0,-d/2+1.3,.9,.5);
 room.add(q.mesh(mat,0,0));room.add(new T.HemisphereLight(0x3a4250,0x0a0a0a,.6));
 const fl=new T.PointLight(0xfff0cc,16,14,1.6);room.add(fl);const dist=new T.PointLight(0x6a7ab0,2,9,1.6);dist.position.set(0,2.8,-d/2+2);room.add(dist);
 const sp=spiritMesh();sp.visible=false;room.add(sp);
 let scares=0;try{scares=+localStorage.getItem('cg_mon')||0}catch(e){}
 Object.assign(MI,{t:0,st:0,fl,dist,sp,mode:scares==0?'hall':(Math.random()<.55?'hall':'box'),trig:-2-Math.random()*5,bo:0,js:0,got:0,stepT:0});
 RM={w,d,obs,seats,clerk:sp,cx:99,cz:99};world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=d/2-1.1;S.yaw=0;S.pitch=0;
 toast(scares?'Monitor School. It knows you came back.':'Monitor School. Closed since 1996. Nobody comes in here.',3200);monWhisper(.03)}
function monTick(dt){const m=MI;if(!m.fl)return;m.t+=dt;const fwx=-Math.sin(S.yaw),fwz=-Math.cos(S.yaw);m.fl.position.set(S.ix+fwx*.6,1.5,S.iz+fwz*.6);
 let I=16;const flick=n=>Math.random()<n?0:1;
 if(m.st==0){if(m.t>2.5||S.iz<12){m.st=1;[0,600,1200,1900].forEach(t=>setTimeout(monStep,t))}}
 else if(m.st==1){if(m.mode=='hall'&&S.iz<5){m.st=2;m.t2=0;m.sp.visible=true;m.sp.position.set(0,0,-13.5);m.sp.scale.set(1,1,1);monWhisper(.06)}}
 else if(m.st==2){m.t2+=dt;I*=flick(.25);if(m.t2>1.8||S.iz<0){m.sp.visible=false;m.st=3;m.t3=0}}
 else if(m.st==3){m.t3+=dt;I*=flick(.06);if(S.iz<m.trig||m.t3>6)m.st=5}
 else if(m.st==4){m.t4+=dt;I*=flick(.08);if(m.t4>2.2||Math.cos(S.yaw)<-.2)m.st=5}
 if(m.st==5){m.bo=.85;m.st=6}
 if(m.st==6){m.bo-=dt;I=0;if(m.bo<=0){m.st=7;m.js=.95;m.sp.visible=true;m.sp.position.set(S.ix+fwx*.75,-.45,S.iz+fwz*.75);monScream();monOverlay(520);try{localStorage.setItem('cg_mon',String((+localStorage.getItem('cg_mon')||0)+1))}catch(e){}}}
 if(m.st==7){m.js-=dt;I=14+Math.random()*10;cam.position.x+=(Math.random()-.5)*.12;cam.position.y+=(Math.random()-.5)*.1;cam.rotation.z=(Math.random()-.5)*.1;
  if(m.js<=0){m.st=8;cam.rotation.z=0;leave();S.energy=Math.max(0,S.energy-35);S.hp=Math.max(5,S.hp-10);hud();toast('You ran. You don’t remember running.',3600)}}
 m.fl.intensity=I}
function monAction(){const m=MI;if(m.st>=6)return null;
 if(Math.hypot(S.ix,S.iz-(-RM.d/2+1.3))<1.7&&!m.got)return['Open the old cashbox',()=>{m.got=1;let last=0;try{last=+localStorage.getItem('cg_monbox')||0}catch(e){}
   if(Date.now()-last<20*60e3){toast('The cashbox is empty. Something already took it.',2600)}else{const cash=60+(Math.random()*81|0);S.money+=cash;save();hud();snd(880,.12);try{localStorage.setItem('cg_monbox',String(Date.now()))}catch(e){}toast(`Old lunch money: ${money(cash)}. Behind you, a desk scrapes across the floor.`,3600)}
   setTimeout(()=>snd(90,.6,'sawtooth',.05),300);if(m.st<5){m.st=4;m.t4=0}}];
 return null}

// ---- Property, new weapons, and Jeremy's first job: the Village Hall ----
Object.assign(WEAPONS,{
 pipe:{n:'Lead pipe',dmg:24,counter:14,range:2.6,cd:.5,cone:.45,sound:140,kb:.6,price:75,blurb:'Cheap and heavy, with decent reach.'},
 knife:{n:'Knife',dmg:27,counter:18,range:2.1,cd:.38,cone:.5,sound:200,kb:.25,price:215,blurb:'Fastest and deadliest, but you have to get close.'},
 taser:{n:'Taser',dmg:15,counter:0,range:4.2,cd:3.5,cone:.35,sound:900,kb:0,price:300,taser:1,blurb:'Drops a security guard instantly and quietly. Stuns anyone else for a moment.'}});
(()=>{try{const g=JSON.parse(localStorage.gtaGear||'{}');S.owned=Array.isArray(g.owned)?g.owned.filter(w=>WEAPONS[w]&&w!='fists'):[];S.weapon=wFix(g.weapon)}catch(e){}})();
{const st=document.createElement('style');st.textContent=`#fists[data-w=pipe] .wp{display:block;width:18px;height:220px;border-radius:6px;background:linear-gradient(90deg,#4a4d50,#9aa0a4 45%,#55595c);box-shadow:0 0 0 3px #222}
#fists[data-w=knife] .wp{display:block;width:16px;height:95px;bottom:150px;border-radius:2px 14px 0 0;background:linear-gradient(90deg,#cfd6dc,#f4f7fa 60%,#9aa3aa);box-shadow:0 0 0 3px #2a2f33}
#fists[data-w=knife] .wp::after{content:"";position:absolute;left:-4px;top:95px;width:24px;height:90px;border-radius:5px;background:#2b2018;box-shadow:0 0 0 3px #120c08}
#fists[data-w=taser] .wp{display:block;width:46px;height:110px;bottom:120px;border-radius:10px;background:linear-gradient(90deg,#1d1d1d,#3c3c3c 50%,#1d1d1d);box-shadow:inset 0 14px 0 #f2c400,0 0 0 3px #000}
#fists[data-w=taser] .wp::after{content:"";position:absolute;left:12px;top:-14px;width:22px;height:14px;background:#2a2a2a;box-shadow:0 0 0 3px #000}`;document.head.append(st)}
function taserHit(f){snd(1900,.22,'square',.08);snd(2600,.15,'sawtooth',.05);if(f.hg){f.hp=0;foeKO(f,false);toast('Guard down. Nobody heard a thing.',2200);return}f.hp-=15;if((f.bg||f.dgi!=null)&&typeof bfFoeHit=='function')bfFoeHit(f,15);if(f.bki!=null)try{dsFoeHit(f,15,1)}catch(e){}if(f.imp)try{impFoeHit(f,15)}catch(e){}if(f.sg!=null)try{msFoeHit(f,15,1)}catch(e){}if(f.hp<=0){foeKO(f,false);return}f.st='stun';f.t=2.5;f.m.bang.visible=false;f.m.arm.rotation.x=0;foeBar(f);toast('Zapped!',700)}
// --- houses you can buy; owning any one unlocks Jeremy's jobs
const HOMES={small:{n:'Small house on Lane Street',price:3250,x:250.6,z:-114.0,w:8,d:7},mid:{n:'House on Riverside Drive',price:4000,x:-427.9,z:803.7,w:11,d:9},big:{n:'The big house on High Street',price:12000},hill:{n:'Log house on Town Hwy 262',price:8000},mansion:{n:'The mansion on Valley View Drive',price:50000}};
let OWN=null;try{OWN=localStorage.gtaHome||null}catch(e){}if(!HOMES[OWN])OWN=null;
const SIGNS={};
function homeSave(){try{if(OWN)localStorage.gtaHome=OWN;else localStorage.removeItem('gtaHome')}catch(e){}for(const k in SIGNS)SIGNS[k].visible=OWN!=k;try{cloudSoon()}catch(e){}}
function saleSign(x,y,z,r){const q=new G(),f=tf(x,y,z,r);q.box(f,0,0,0,.1,1.6,.1,'#f4f2ec');q.box(f,.45,1.35,0,1,.06,.06,'#f4f2ec');const g=new T.Group();g.add(q.mesh(mat));
 const c=document.createElement('canvas');c.width=256;c.height=160;const x2=c.getContext('2d');x2.fillStyle='#b5201c';x2.fillRect(0,0,256,160);x2.fillStyle='#fff';x2.fillRect(8,8,240,144);x2.fillStyle='#b5201c';x2.font='900 50px Arial';x2.textAlign='center';x2.fillText('FOR',128,64);x2.fillText('SALE',128,118);x2.fillStyle='#14201a';x2.font='700 18px Arial';x2.fillText('Ask inside',128,146);
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(.8,.5),new T.MeshLambertMaterial({map:tx,side:T.DoubleSide}));const pp=f(.45,1,0);p.position.set(pp[0],pp[1],pp[2]);p.rotation.y=r;g.add(p);world.add(g);return g}
function homesInit(){for(const k of['small','mid']){const Hm=HOMES[k],h=D.houses.find(h=>Math.abs(h[0]-Hm.x)<.6&&Math.abs(h[1]-Hm.z)<.6);if(!h){console.warn('home missing',k);continue}
  const[x,z,r,w,d,s]=h,y=tri(x,z)+.35,f=tf(x,y,z,r),dx=s%2?-w*.12:w*.14,dp=f(dx,0,d/2+.5),op=f(dx,0,d/2+3.2);
  ents.push({id:'h_'+k,n:Hm.n,x:dp[0],z:dp[2],ox:op[0],oz:op[2],nx:Math.sin(r),nz:Math.cos(r),tx:dp[0],tz:dp[2]});P['h_'+k]={n:Hm.n,k:'house',hi:''};
  const sp=f(w/2-.8,0,d/2+4.2);SIGNS[k]=saleSign(sp[0],ground(sp[0],sp[2]),sp[2],r);Hm.drive=f(s%3==1?w/2+1.8:-w/2-3,0,d/2+5)}
 // the two newer houses are their own builds: door, a spot outside it, a FOR SALE sign and where the work van parks
 const addHome=(k,x,z,r,door,out,sign,drive)=>{const f=tf(x,0,z,r),dp=f(...door),op=f(...out),nx=op[0]-dp[0],nz=op[2]-dp[2],l=Math.hypot(nx,nz)||1;ents.push({id:'h_'+k,n:HOMES[k].n,x:dp[0],z:dp[2],ox:op[0],oz:op[2],nx:nx/l,nz:nz/l,tx:dp[0],tz:dp[2]});P['h_'+k]={n:HOMES[k].n,k:'house',hi:''};
  const sg=f(...sign);SIGNS[k]=saleSign(sg[0],ground(sg[0],sg[2]),sg[2],r);HOMES[k].drive=drive};
 try{const hd=HH.D/2;addHome('hill',HH.house.x,HH.house.z,HH.rot,[0,0,-hd-.4],[0,0,-hd-3],[-3.5,0,-hd-4],[HH.yard.x+4,0,HH.yard.z])}catch(e){console.warn('hill home',e)}
 try{const hd=MAN.D/2;addHome('mansion',MAN.x,MAN.z,MAN.rot,[-6.4,0,hd+.4],[-6.4,0,hd+3],[-11,0,hd+6],[(MAN.court[0]+MAN.court[2])/2,0,(MAN.court[1]+MAN.court[3])/2])}catch(e){console.warn('mansion home',e)}
 const he=ents.find(e=>e.id=='home');if(he){const sp=[he.ox+(he.oz-he.z)*.6,0,he.oz-(he.ox-he.x)*.6];SIGNS.big=saleSign(sp[0],ground(sp[0],sp[2]),sp[2],Math.atan2(he.ox-he.x,he.oz-he.z));HOMES.big.drive=HOME.gd||[he.ox+(he.ox-he.x)*2,0,he.oz+(he.oz-he.z)*2];HOMES.big.dh=HOME.gh}
 homeSave()}
function homeDoor(){const e=ents.find(e=>e.id==(OWN=='big'?'home':'h_'+OWN));return e}
function homeBuyUI(k){const Hm=HOMES[k],trade=OWN&&OWN!=k?Math.floor(HOMES[OWN].price/2):0,cost=Hm.price-trade;
 const perks={small:'One room with a bed, a kitchenette and a TV. Cheap, but it counts.',mid:'A proper house by the river: bedroom, living room, kitchen.',big:'Two-storey house on High Street with a big kitchen, a fireplace, the pool out back, and a cat that came with it.',hill:'A log house dug into the hillside past Zoar Church: a gravel drive, a gravel yard, two log floors over a concrete walk-out garage.',mansion:'The biggest place in Coal Grove, at the top of Valley View Drive: a marble foyer with twin curved staircases under a chandelier, a dining room, living room with a fireplace and a grand piano, a library, a kitchen, a game room with a pool table and bar, and a master bedroom upstairs. A pool out back, a guest house, a bar, and room to stash $50,000.'}[k];
 $('menub').innerHTML=`<h2>${Hm.n}</h2><p>${perks}</p><p><b>Owning any house</b> gets you Jeremy’s jobs and a planning board, plus a bed where you can sleep until morning or until night.</p>`+
  (OWN==k?`<p><b>You own this house.</b></p>`:`<div class="row"><b>Price</b><span>${money(Hm.price)}</span></div>`+(trade?`<div class="row"><b>Trade in your ${HOMES[OWN].n.replace(/^The /,'').toLowerCase()}</b><span>−${money(trade)}</span></div><div class="row"><b>You pay</b><span>${money(cost)}</span></div>`:'')+`<p>You have ${money(S.money)}.</p>`)+
  `<div class="act">${OWN==k?'':`<button id="hbuy" class="p">Buy for ${money(cost)}</button>`}<button id="hno">Not now</button></div>`;
 $('hno').onclick=()=>dlg('menu',false);if($('hbuy'))$('hbuy').onclick=()=>{if(S.money<cost-.001){toast(`You need ${money(cost)}. You have ${money(S.money)}.`,2600);return}S.money-=cost;OWN=k;homeSave();save();hud();dlg('menu',false);snd(660,.2);setTimeout(()=>snd(990,.3),180);
  toast(`It’s yours! ${H.job?'Your planning board is inside.':'Go see Jeremy at Zoar Baptist Church: he has work for people with a place of their own.'}`,5000);if(H.van&&VAN.o)vanPark()};dlg('menu',true)}
// a simple interior for the small and mid houses
function liteEnter(k){if(k=='mansion'){manIntEnter();return}S.iy=0;S.place='h_'+k;S.mode='in';room.clear();const big=k!='small',w=big?11:8,d=big?9:7,H2=2.8,q=new G(),f=tf(0,0,0,0),obs=[],seats=[],ob=(x,z,hw,hd)=>obs.push([x,z,hw,hd]);
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){const x=-w/2+i,z=-d/2+j;q.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],big?(j%2?'#8a6a48':'#93724f'):'#7f7f74');q.quad([x,H2,z],[x+1,H2,z],[x+1,H2,z+1],[x,H2,z+1],'#f2efe7')}
 const wall=big?'#e3dccb':'#cfc6ae';q.box(f,0,0,-d/2-.1,w,H2,.2,wall);q.box(f,0,0,d/2+.1,w,H2,.2,wall);q.box(f,-w/2-.1,0,0,.2,H2,d,wall);q.box(f,w/2+.1,0,0,.2,H2,d,wall);
 q.box(f,0,0,d/2-.04,1.9,2.3,.08,'#4a2e1e');for(const s of[-1,1])q.box(f,s*(w/2-.02),1,0,.05,1.2,1.4,'#cfe6f3');
 // bed
 const bx=-w/2+1.1,bz=-d/2+1.4;q.box(f,bx,0,bz,1.6,.45,2.2,'#6b4a33');q.box(f,bx,.45,bz,1.5,.2,2.1,'#f2f2f0');q.box(f,bx,.65,bz+.2,1.5,.08,1.5,big?'#3f5f8a':'#8a3f3f');q.box(f,bx,.65,bz-.85,1.2,.15,.4,'#fff');ob(bx,bz,.85,1.15);
 // couch and TV
 if(!big){q.box(f,w/2-1,0,1,1,.45,2.4,'#5b6470');q.box(f,w/2-.6,.45,1,.25,.5,2.4,'#535b66');ob(w/2-1,1,.6,1.25);seats.push([w/2-1.6,1]);q.box(f,-w/2+.3,0,1.6,.5,.5,1.6,'#3a2a20');q.box(f,-w/2+.25,.5,1.6,.08,.75,1.3,'#111');ob(-w/2+.3,1.6,.3,.85);}else{q.box(f,3.3,.006,1.9,4.2,.01,3,'#8a7a62');q.box(f,3.3,.012,1.9,3.8,.01,2.6,'#a8957a');q.box(f,1.55,0,1.9,.95,.45,3,'#4f5a66');q.box(f,1.15,.45,1.9,.25,.55,3,'#47515c');q.box(f,1.55,.45,.48,.95,.25,.22,'#47515c');q.box(f,1.55,.45,3.32,.95,.25,.22,'#47515c');for(const z of[1.15,1.9,2.65])q.box(f,1.6,.45,z,.8,.1,.7,'#5d6874');q.box(f,1.35,.6,1.4,.12,.3,.35,'#c9a24a');q.box(f,1.35,.6,2.45,.12,.3,.35,'#8a3f3f');ob(1.55,1.9,.55,1.6);seats.push([2.2,1.4],[2.2,2.4]);q.box(f,3.3,0,1.9,.8,.4,1.4,'#6b4a33');q.box(f,3.3,.4,1.9,.9,.05,1.5,'#3a2a20');q.box(f,3.2,.45,1.6,.25,.03,.18,'#222');q.box(f,3.45,.45,2.2,.14,.12,.14,'#d9d4c8');ob(3.3,1.9,.5,.8);q.box(f,5.05,0,1.9,.6,.55,2.2,'#2b2b2e');q.box(f,5.05,.55,1.9,.62,.03,2.25,'#1a1a1c');q.box(f,5.3,.7,1.9,.08,1.05,1.85,'#111');q.box(f,5.25,.76,1.9,.02,.93,1.72,'#1d2733');q.box(f,5.0,.58,1.2,.3,.08,.25,'#333');ob(5.05,1.9,.4,1.15);q.box(f,5,0,3.75,.3,.04,.3,'#333');q.box(f,5,0,3.75,.04,1.5,.04,'#555');q.box(f,5,1.5,3.75,.36,.3,.36,'#f3e7c8');}
 // kitchenette
 q.box(f,1.2,0,-d/2+.35,2.6,.9,.7,'#e8e4da');q.box(f,1.2,.9,-d/2+.35,2.7,.05,.75,'#2b2b2e');q.box(f,2.9,0,-d/2+.4,.8,1.8,.75,'#c3c7cc');ob(1.6,-d/2+.35,1.8,.45);
 // planning board on the wall
 boardMesh(q,f,-w/2+.04,1.5,-d/2+3.4,'x');
 const wz=big?-2.4:-1.9;wardMesh(q,w/2-.33,wz,-Math.PI/2);ob(w/2-.33,wz,.35,.8);safeMesh(q,w/2-.3,wz+1.2,-Math.PI/2);ob(w/2-.3,wz+1.2,.28,.3);
 room.add(q.mesh(mat,0,0));room.add(new T.HemisphereLight(0xfff6e6,0x8a7a6a,1.6));const pl=new T.PointLight(0xfff0d6,10,12,1.4);pl.position.set(0,H2-.3,0);room.add(pl);if(big){const tl=new T.PointLight(0x9fc4ff,2.5,5,1.6);tl.position.set(4.6,1.2,1.9);room.add(tl);const ll=new T.PointLight(0xffd9a0,4,7,1.6);ll.position.set(5,1.9,3.75);room.add(ll)}
 RM={w,d,obs,seats,clerk:new T.Object3D(),cx:99,cz:99,board:[-w/2+.6,-d/2+3.4],bed:[bx+1.1,bz],ward:[w/2-1.2,wz],safe:[w/2-1.1,wz+1.2]};world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=d/2-1.1;S.yaw=0;S.pitch=0;toast(`${HOMES[k].n}. Home sweet home.`,2400)}
// ---- the mansion's interior: a two-story rotunda foyer with twin curved stairs, and rooms off it
// Layout (local x right, z toward the front door): rotunda at (0,MXI.zc); living room and library in the west wing,
// kitchen and game room in the east wing, dining room behind the rotunda under the balcony;
// upstairs, a hall off the balcony to the master bedroom (west) and a lounge (east).
const MXI={W:24,D:22,zc:1,R:6.5,r1:5,H:3.6,a0:.9,a1:2.75,C:3.4};
function miP(r,a,y){return[r*Math.sin(a),y,MXI.zc+r*Math.cos(a)]}
// a turned shape (vase, baluster, chandelier body): prof is [[radius,height],...] from the bottom up
function miRev(q,x,y,z,prof,n,c){for(let i=0;i<prof.length-1;i++){const[r0,h0]=prof[i],[r1,h1]=prof[i+1],cc=Array.isArray(c)?c[i%c.length]:c;for(let k=0;k<n;k++){const a=k/n*PI*2,b=(k+1)/n*PI*2;
 q.quad([x+r0*Math.sin(a),y+h0,z+r0*Math.cos(a)],[x+r0*Math.sin(b),y+h0,z+r0*Math.cos(b)],[x+r1*Math.sin(b),y+h1,z+r1*Math.cos(b)],[x+r1*Math.sin(a),y+h1,z+r1*Math.cos(a)],cc)}}}
// push a walker of radius rad out of a wall segment
function miSeg(x,z,s,rad){const[ax,az,bx,bz]=s,dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz||1,t=clamp(((x-ax)*dx+(z-az)*dz)/L,0,1),px=ax+dx*t,pz=az+dz*t,ex=x-px,ez=z-pz,d=Math.hypot(ex,ez);if(d>=rad)return[x,z];if(d<1e-4)return[x+(-dz)/Math.sqrt(L)*rad,z+dx/Math.sqrt(L)*rad];return[px+ex/d*rad,pz+ez/d*rad]}
function manIntEnter(){S.place='h_mansion';S.mode='in';room.clear();
 const{W,D,zc,R,r1,H,a0,a1,C}=MXI,q=new G(),qp=new G(),qg=new G(),f=tf(0,0,0,0),obs0=[],obs1=[],g0=[],g1=[],gs=[],night=S.t>=19.5||S.t<6;
 const ob=(L,x,z,hw,hd)=>(L?obs1:obs0).push([x,z,hw,hd]);
 // a straight wall, also a collision segment on its floor (L: 0 ground, 1 upstairs); door gaps are left out by the caller
 const wall=(L,x1,z1,x2,z2,y0,y1,col,lo)=>{(L?g1:g0).push([x1,z1,x2,z2]);const len=Math.hypot(x2-x1,z2-z1),r=Math.atan2(x2-x1,z2-z1),ff=tf((x1+x2)/2,0,(z1+z2)/2,r);
  if(lo){q.box(ff,0,y0,0,.2,Math.min(1.05,y1-y0),len,lo);if(y1-y0>1.05){q.box(ff,0,y0+1.05,0,.2,y1-y0-1.05,len,col);q.box(ff,0,y0+1.02,0,.26,.06,len,'#e9e4d8')}}else q.box(ff,0,y0,0,.2,y1-y0,len,col);
  q.box(ff,0,y0,0,.26,.12,len,'#f4f1ea')};
 // a wall run with a door gap: from (x1,z1) to (x2,z2) along one axis, gap from g0..g1 along that axis, with a lintel above the door
 const wallD=(L,ax,fixed,from,to,d0,d1,y0,y1,col,lo,dh)=>{const P=(u)=>ax=='x'?[u,fixed]:[fixed,u];wall(L,...P(from),...P(d0),y0,y1,col,lo);wall(L,...P(d1),...P(to),y0,y1,col,lo);
  const[mx,mz]=P((d0+d1)/2),ff=tf(mx,0,mz,ax=='x'?PI/2:0);q.box(ff,0,y0+(dh||2.4),0,.2,y1-y0-(dh||2.4),d1-d0,col);g_trim(ff,d1-d0,y0,dh||2.4)};
 const g_trim=(ff,w,y0,h)=>{for(const s of[-1,1])q.box(ff,0,y0,s*(w/2+.06),.28,h+.1,.12,'#f4f1ea');q.box(ff,0,y0+h,0,.28,.12,w+.24,'#f4f1ea')};
 const floor=(x0,z0,x1,z1,y,fn,tile)=>{const t=tile||1;for(let x=x0;x<x1-1e-6;x+=t)for(let z=z0;z<z1-1e-6;z+=t){const X=Math.min(x+t,x1),Z=Math.min(z+t,z1);q.quad([x,y,Z],[X,y,Z],[X,y,z],[x,y,z],fn(x,z))}};
 const ceil=(x0,z0,x1,z1,y,c)=>q.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c);
 const plank=(x,z)=>['#7a5232','#83593a','#704a2c','#8a6040'][(Math.floor(x/.25)*7+Math.floor(z/1.2+(Math.floor(x/.25)%2)*.5)*3)&3];
 const marbleC=(x,z)=>{const h=Math.sin(x*12.9898+z*78.233)*43758.5453;const v=h-Math.floor(h);return v<.33?'#f1ece2':v<.66?'#ebe4d6':'#f5f1e9'};
 const WALL='#d9b98a',LOW='#f4f0e6',UP='#e2c9a0';
 // ---- polished marble floors (glossy material) for the rotunda, entry, kitchen
 const NR=48;for(let k=0;k<NR;k++){const a=k/NR*PI*2,b=(k+1)/NR*PI*2;let rp=0;for(const[r2,c]of[[.55,'#b8893f'],[1.25,null],[2.6,null],[3.9,null],[4.25,'#c9b27a'],[R,'brick']]){const sub=c=='brick'?4:1;for(let j=0;j<sub;j++){const ra=rp+(r2-rp)*j/sub,rb=rp+(r2-rp)*(j+1)/sub,cc=c=='brick'?['#9a5a3c','#a8674a','#8c4f34','#b07152','#7f4a33'][(k*3+j*2+(j%2?k>>1:0))%5]:c||(r2==1.25?(k%2?'#efe8dc':'#d8c7a3'):(k+Math.floor(r2))%2?'#f2ede3':'#e9e2d3');
   qp.quad(miP(ra,a,.002),miP(ra,b,.002),miP(rb,b,.002),miP(rb,a,.002),cc)}rp=r2}}
 // entry vestibule: brick pavers to the front door
 for(let x=-2.3;x<2.29;x+=.46)for(let z=7;z<10.99;z+=.23){const o=(Math.round((z-7)/.23)%2)*.23;const X0=Math.max(-2.3,x-o),X1=Math.min(2.3,x-o+.46);if(X1>X0)qp.quad([X0,.002,z+.23],[X1,.002,z+.23],[X1,.002,z],[X0,.002,z],['#9a5a3c','#a8674a','#8c4f34','#b07152'][(Math.round(x*7)+Math.round(z*13))&3])}
 // kitchen marble tiles
 for(let x=6.6;x<11.99;x+=.75)for(let z=-1.9;z<10.99;z+=.75)qp.quad([x,.002,Math.min(z+.75,11)],[Math.min(x+.75,12),.002,Math.min(z+.75,11)],[Math.min(x+.75,12),.002,z],[x,.002,z],marbleC(x,z));
 // wood floors: dining, library, living room, game room, all of upstairs
 floor(-6.5,-11,6.5,-5.5,.001,plank,.25);floor(-12,-11,-6.5,-2,.001,plank,.25);floor(-12,-2,-6.5,11,.001,plank,.25);floor(6.5,-11,12,-2,.001,plank,.25);floor(-12,-11,12,-5.5,H,plank,.25);
 // ceilings: ground rooms at C, upstairs rooms at H+3
 ceil(-6.5,-11,6.5,-5.5,C,'#f6f3ec');ceil(-12,-11,-6.5,11,C,'#f6f3ec');ceil(6.5,-11,12,11,C,'#f6f3ec');ceil(-2.3,7,2.3,11,C,'#f6f3ec');ceil(-12,-11,12,-5.5,H+3,'#f6f3ec');
 q.quad([-12,H-.02,-11],[-12,H-.02,-5.5],[12,H-.02,-5.5],[12,H-.02,-11],'#f6f3ec');
 // ---- the rotunda wall: tan above white wainscot, openings to the entry, both wings, the dining room and (upstairs) the hall
 const TOP=8.6,NA=96;for(let k=0;k<NA;k++){const a=k/NA*PI*2-PI,b=(k+1)/NA*PI*2-PI,m=(a+b)/2,A=Math.abs(m);
  let spans=[[0,TOP]];const cut=(y0,y1)=>{spans=spans.flatMap(([u,v])=>v<=y0||u>=y1?[[u,v]]:[[u,Math.max(u,y0)],[Math.min(v,y1),v]].filter(([p,o])=>o-p>.01))};
  if(A<.35)cut(0,3.1);if(A>.5&&A<.72)cut(0,2.5);if(A>2.8)cut(0,C);if(A>PI-.24)cut(H,H+2.7);
  for(const[u,v]of spans){const seg=(y0,y1,c)=>{if(y1>y0)q.quad(miP(R,a,y0),miP(R,b,y0),miP(R,b,y1),miP(R,a,y1),c)};
   seg(u,Math.min(v,1.1),LOW);seg(Math.max(u,1.1),Math.min(v,H-.2),WALL);seg(Math.max(u,H-.2),Math.min(v,H+.05),'#f4f1ea');seg(Math.max(u,H+.05),Math.min(v,H+1.05),LOW);seg(Math.max(u,H+1.05),Math.min(v,TOP-.3),WALL);seg(Math.max(u,TOP-.3),v,'#f4f1ea')}
  // collision: ground ring with its openings; upstairs ring with the hall opening
  const s0=[...miP(R+.05,a,0).filter((_,i)=>i!=1),...miP(R+.05,b,0).filter((_,i)=>i!=1)];if(!(A<.35||(A>.5&&A<.72)||A>2.8))g0.push(s0);if(!(A>PI-.24))g1.push(s0)}
 // the dome: a coffered ring and a shallow cupola with recessed lights
 for(let k=0;k<NA;k++){const a=k/NA*PI*2,b=(k+1)/NA*PI*2;q.quad(miP(R,a,TOP),miP(R,b,TOP),miP(R-.9,b,TOP),miP(R-.9,a,TOP),'#f4f1ea');q.quad(miP(R-.9,a,TOP),miP(R-.9,b,TOP),miP(R-.9,b,TOP+.45),miP(R-.9,a,TOP+.45),'#efe6d4');
  for(let j=0;j<6;j++){const t0=j/6,t1=(j+1)/6,rr=u=>(R-.9)*Math.cos(u*PI/2),yy=u=>TOP+.45+1.9*Math.sin(u*PI/2);q.quad(miP(rr(t0),a,yy(t0)),miP(rr(t0),b,yy(t0)),miP(rr(t1),b,yy(t1)),miP(rr(t1),a,yy(t1)),j<1?'#e9d9b9':'#f0e2c4')}}
 for(let k=0;k<12;k++){const[x,,z]=miP(R-.45,k/12*PI*2,0);qg.box(f,x,TOP-.02,z,.22,.02,.22,'#fff8e0')}
 // ---- the twin curved stairs: carpeted treads with wood risers, white curved stringer wall underneath, iron balusters, polished rail
 const N=20,da=(a1-a0)/N,qw=new G();
 for(const s of[-1,1]){for(let k=0;k<N;k++){const A0=a0+k*da,A1=A0+da,y=(k+1)*H/N,y0=k*H/N,u=s*A0,v=s*A1;
   q.quad(miP(r1,u,y),miP(R,u,y),miP(R,v,y),miP(r1,v,y),'#7b4f33');q.quad(miP(r1,u,y-.01),miP(R,u,y-.01),miP(R-.05,u,y+.005),miP(r1+.05,u,y+.005),'#5a3420');
   qw.quad(miP(r1,u,y0),miP(R,u,y0),miP(R,u,y),miP(r1,u,y),'#6a4128');
   // the white stringer: the curved wall under the inside edge
   q.quad(miP(r1-.02,u,0),miP(r1-.02,v,0),miP(r1-.02,v,y),miP(r1-.02,u,y),k%2?'#f6f3ec':'#f3efe7');q.quad(miP(r1-.02,u,y-.04),miP(r1-.02,v,y-.04),miP(r1-.02,v,y+.14),miP(r1-.02,u,y+.14),'#5a3420');
   // balusters, two per tread
   for(const t of[.25,.75]){const[x,,z]=miP(r1+.07,s*(A0+da*t),0);q.box(f,x,y,z,.035,.92,.035,'#1c1a19')}}
  // handrail: polished wood, following the stair up and around the balcony
  const rail=(A,Y)=>miP(r1+.07,s*A,Y),M=40;for(let k=0;k<M;k++){const A=a0+(PI-a0)*k/M,B=a0+(PI-a0)*(k+1)/M,hy=t=>(t<a1?H*(t-a0)/(a1-a0):H)+.95,p=rail(A,hy(A)),p2=rail(B,hy(B)),l=Math.hypot(p2[0]-p[0],p2[1]-p[1],p2[2]-p[2]),r=Math.atan2(p2[0]-p[0],p2[2]-p[2]),pit=Math.atan2(p2[1]-p[1],Math.hypot(p2[0]-p[0],p2[2]-p[2]));
   const ff=(x,y,z)=>{const cy=Math.cos(pit),sy=Math.sin(pit),Y=y*cy+z*sy,Z=-y*sy+z*cy;return tf((p[0]+p2[0])/2,(p[1]+p2[1])/2,(p[2]+p2[2])/2,r)(x,Y,Z)};qw.box(ff,0,-.04,0,.09,.08,l+.02,'#7a4421');
   if(B>a1)for(const t of[.25,.75]){const[x,,z]=miP(r1+.07,s*(A+(B-A)*t),0);q.box(f,x,H,z,.035,.92,.035,'#1c1a19')}}
  // newel post and a curl at the bottom
  {const[x,,z]=miP(r1+.07,s*(a0-.03),0);qw.box(f,x,0,z,.2,1.15,.2,'#6a3a1c');qw.box(f,x,1.15,z,.26,.08,.26,'#7a4421');miRev(qw,x,1.23,z,[[.09,0],[.11,.06],[.06,.14],[0,.17]],10,'#7a4421')}
  // balcony slab: ring from the stair top around the back
  for(let k=0;k<16;k++){const A=a1+(PI-a1)*k/16,B=a1+(PI-a1)*(k+1)/16;q.quad(miP(r1,s*A,H),miP(R,s*A,H),miP(R,s*B,H),miP(r1,s*B,H),'#7b4f33');q.quad(miP(r1,s*A,H-.35),miP(r1,s*B,H-.35),miP(r1,s*B,H),miP(r1,s*A,H),'#f4f1ea');q.quad(miP(r1,s*A,H-.35),miP(R,s*A,H-.35),miP(R,s*B,H-.35),miP(r1,s*B,H-.35),'#f6f3ec')}
  // collision: inner edge of the stair (ground blocks under-stair; stairs keep you on); balcony railing upstairs
  const arc=(list,A0,A1,r)=>{const n=Math.max(2,Math.ceil((A1-A0)/.08));for(let k=0;k<n;k++){const u=s*(A0+(A1-A0)*k/n),v=s*(A0+(A1-A0)*(k+1)/n),p=miP(r,u,0),p2=miP(r,v,0);list.push([p[0],p[2],p2[0],p2[2]])}};
  arc(g0,a0+.25,a1+.02,r1-.05);arc(gs,a0-.05,a1+.05,r1-.05);arc(gs,a0-.3,a1+.3,R+.05);arc(g1,a0,PI,r1-.05);
  // the curved wall continues under the balcony at the back, framing the dining-room arch
  for(let k=0;k<8;k++){const A=a1+(2.8-a1)*k/8,B=a1+(2.8-a1)*(k+1)/8;q.quad(miP(r1-.02,s*A,0),miP(r1-.02,s*B,0),miP(r1-.02,s*B,H-.35),miP(r1-.02,s*A,H-.35),'#f6f3ec')}}
 // the arch into the dining room, under the balcony
 for(const s of[-1,1]){const p=miP(r1,s*2.8,0),p2=miP(R,s*2.8,0);q.quad([p[0],0,p[2]],[p2[0],0,p2[2]],[p2[0],H-.35,p2[2]],[p[0],H-.35,p[2]],'#f4f1ea');g0.push([p[0],p[2],p2[0],p2[2]]);for(let k=0;k<8;k++){const A=a1+(2.8-a1)*k/8,B=a1+(2.8-a1)*(k+1)/8,u=miP(r1-.05,s*A,0),v=miP(r1-.05,s*B,0);g0.push([u[0],u[2],v[0],v[2]])}}
 for(let k=0;k<64;k++){const a=k/64*PI*2,b=(k+1)/64*PI*2;q.quad(miP(R,a,-.002),miP(R*1.45,a,-.002),miP(R*1.45,b,-.002),miP(R,b,-.002),k%2?'#7a5232':'#83593a')}
 for(let k=0;k<64;k++){const a=k/64*PI*2,b=(k+1)/64*PI*2;q.quad(miP(R,a,C-.005),miP(R,b,C-.005),miP(R*1.45,b,C-.005),miP(R*1.45,a,C-.005),'#f6f3ec')}
 // ---- straight walls (with collision)
 // outer shell, ground and upstairs
 wall(0,-12,-11,12,-11,0,C,WALL,LOW);wall(0,-12,-11,-12,11,0,C,WALL,LOW);wall(0,12,-11,12,11,0,C,WALL,LOW);wall(0,-12,11,-1,11,0,C,WALL,LOW);wall(0,1,11,12,11,0,C,WALL,LOW);
 wall(1,-12,-11,12,-11,H,H+3,UP,LOW);wall(1,-12,-11,-12,-5.5,H,H+3,UP,LOW);wall(1,12,-11,12,-5.5,H,H+3,UP,LOW);
 // wing inner walls with doors from the rotunda pockets
 for(const s of[-1,1]){wallD(0,'z',s*6.5,-11,-2,-9.4,-7.2,0,C,WALL,LOW);wallD(0,'z',s*6.5,-2,11,5.3,6.9,0,C,WALL,LOW);
  // the corner pockets: closed off at the front and back
  wall(0,s*2.3,7.5,s*6.5,7.5,0,C,WALL,LOW);wall(0,s*2.3,7,s*2.3,11,0,C,WALL,LOW);wall(0,s*2.2,-5.5,s*6.5,-5.5,0,C,WALL,LOW);
  // wing partitions (living | library, kitchen | game room)
  wallD(0,'x',-2,s<0?-12:6.5,s<0?-6.5:12,s<0?-10.2:8.4,s<0?-8.4:10.2,0,C,WALL,LOW);
  // upstairs: front wall of the back rooms, hall walls with doors
  wall(1,s*1.55,-5.5,s*12,-5.5,H,H+3,UP,LOW);wallD(1,'z',s*1.55,-11,-5.5,-9.2,-7.6,H,H+3,UP,LOW)}
 // front door
 q.box(f,0,0,10.98,2,2.6,.08,'#4a2e1e');q.box(f,0,2.6,10.98,2.3,.2,.12,'#f4f1ea');for(const s of[-1,1]){q.box(f,s*.5,.15,10.92,.8,2.2,.02,'#5a3a26');qg.box(f,s*.5,1.5,10.9,.5,.9,.01,night?'#2a3550':'#d7e8f2');q.box(f,s*.12,1.2,10.9,.04,.25,.05,'#c9a24a')}
 // ---- windows with drapes (daylight or night sky)
 const winC=night?'#1d2740':'#cfe3f0',win=(x,y,z,w,h,ax)=>{const B=(a,b,ww,hh,c,o)=>ax=='z'?q.box(f,x+(o||0),y+b,z+a,.06,hh,ww,c):q.box(f,x+a,y+b,z+(o||0),ww,hh,.06,c);B(0,-.1,w+.3,h+.2,'#f4f1ea');(ax=='z'?qg.box(f,x+(x>0?-.05:.05),y,z,.02,h,w,winC):qg.box(f,x,y,z+(z>0?-.05:.05),w,h,.02,winC));
  for(const s of[-1,1]){const off=s*(w/2+.15),c=ax=='z'?[x+(x>0?-.14:.14),z+off]:[x+off,z+(z>0?-.14:.14)];q.box(f,c[0],y-1,c[1],ax=='z'?.12:.4,h+1.3,ax=='z'?.4:.12,'#b5582a')}};
 win(-3,1,-10.92,1.6,2,'x');win(3,1,-10.92,1.6,2,'x');win(-11.92,1,6,1.6,1.8,'z');win(-11.92,1,1.5,1.6,1.8,'z');win(11.92,1,-6.5,1.6,1.8,'z');
 win(-10,H+.9,-10.92,1.6,1.8,'x');win(-3.5,H+.9,-10.92,1.6,1.8,'x');win(10.5,H+.9,-10.92,1.4,1.8,'x');win(3.5,H+.9,-10.92,1.4,1.8,'x');win(0,H+.9,-10.92,1.2,1.8,'x');
 // ---- framed art
 const art=(x,y,z,w,h,r,c1,c2)=>{const ff=tf(x,y,z,r);q.box(ff,0,0,0,w,h,.06,'#141414');q.box(ff,0,.1,.035,w-.2,h-.2,.01,'#efe6d0');q.box(ff,0,h*.3,.045,w*.45,h*.4,.01,c1);q.box(ff,0,h*.38,.05,w*.22,h*.22,.01,c2)};
 for(const s of[-1,1]){const A=PI-.62,p=miP(R-.04,s*A,0);art(p[0],H+1.15,p[2],1.3,1.3,s*A+PI,'#2b2622','#d9c9a0')}
 art(0,1.2,-10.85,1,1,0,'#3a4a3a','#d6c79a');art(-11.85,1.3,-4.4,1.4,1,PI/2,'#6a3a2a','#e0c07a');art(11.85,1.3,3,1.2,1,-PI/2,'#2a3a5a','#e9e2cf');art(-6,H+1.2,-10.85,1.2,1,0,'#4a2a3a','#d9c09a');
 // ---- the grand chandelier: wrought iron rings with candle lights
 {const cy=5.5;q.box(f,0,cy+1.2,zc,.04,TOP+2.3-cy-1.2,.04,'#1b1916');miRev(q,0,cy-.3,zc,[[.02,0],[.12,.15],[.18,.5],[.1,.9],[.05,1.2]],10,'#24201b');
  for(const[rr,yy,n]of[[1.05,cy,10],[.65,cy+.55,7]]){for(let k=0;k<n;k++){const a=k/n*PI*2,b=(k+1)/n*PI*2,x=Math.sin(a)*rr,z=zc+Math.cos(a)*rr,x2=Math.sin(b)*rr,z2=zc+Math.cos(b)*rr,ff=tf((x+x2)/2,yy,(z+z2)/2,Math.atan2(x2-x,z2-z));q.box(ff,0,0,0,.03,.03,Math.hypot(x2-x,z2-z)+.02,'#24201b');
   q.box(f,x,yy,z,.05,.12,.05,'#c9a24a');qg.box(f,x,yy+.12,z,.04,.14,.04,'#fff3d0');miRev(qg,x,yy+.26,z,[[.03,0],[.045,.05],[0,.13]],6,'#ffe9a8')}}}
 // ---- under the stairs and at their feet: tall black vases with ferns, a round table with a lamp, potted orchids
 const fern=(x,y,z,s)=>{for(let k=0;k<9;k++){const a=k/9*PI*2+.3,ff=tf(x,y,z,a);const pit=.75;ff&&q.box((X,Y,Z)=>{const cy=Math.cos(pit),sy=Math.sin(pit),y2=Y*cy-Z*sy,z2=Y*sy+Z*cy;return ff(X,y2,z2)},0,0,0,.18*s,.03,.9*s,k%2?'#3f7a35':'#4c8a3c')}miRev(q,x,y,z,[[.12*s,0],[.2*s,.15*s],[0,.3*s]],7,'#3f7a35')};
 const vase=(x,z,h,c)=>{miRev(q,x,0,z,[[.16,0],[.22,.1],[.24,h*.6],[.16,h*.85],[.12,h],[.15,h+.05]],12,c);fern(x,h,z,1)};
 for(const s of[-1,1]){const p=miP(r1-.6,s*(a0+.15),0);vase(p[0],p[2],1.05,'#1b1b1d');const p2=miP(r1-.6,s*(a0+.45),0);vase(p2[0],p2[2],.75,'#2a2926');ob(0,p[0],p[2],.3,.3);ob(0,p2[0],p2[2],.3,.3)}
 {const[x,,z]=miP(r1-.55,1.75,0);miRev(qw,x,0,z,[[.25,0],[.08,.06],[.06,.7],[.1,.72],[.5,.74],[.5,.78],[0,.79]],16,'#3a2416');miRev(q,x,.79,z,[[.08,0],[.12,.15],[.04,.35],[.04,.55]],10,'#8a6a3a');miRev(qg,x,1.3,z,[[.32,0],[.18,.38],[0,.39]],12,'#2a2723');qg.box(f,x,1.2,z,.05,.1,.05,'#fff0c8');miRev(q,x-.25,.79,z+.1,[[.05,0],[.08,.12],[.04,.25]],8,'#d6563a');ob(0,x,z,.5,.5)}
 {const[x,,z]=miP(r1-.55,-1.75,0);miRev(q,x,0,z,[[.2,0],[.26,.3],[.2,.5]],10,'#efe8dc');for(let k=0;k<6;k++)q.box(f,x+Math.sin(k)*.1,.5,z+Math.cos(k)*.1,.03,.5+k*.05,.03,'#4c8a3c');for(let k=0;k<5;k++)q.box(f,x+Math.sin(k*1.3)*.18,.85+k*.08,z+Math.cos(k*1.3)*.18,.08,.06,.08,'#f4f1fa');ob(0,x,z,.3,.3)}
 // a large urn on the medallion side of the entry, and urns flanking the dining arch
 for(const s of[-1,1]){const[ux,,uz]=miP(4.3,s*2.62,0);miRev(q,ux,0,uz,[[.2,0],[.3,.15],[.38,.5],[.3,.85],[.18,1],[.24,1.08]],14,['#f2ede3','#c9a24a','#f2ede3']);ob(0,ux,uz,.4,.4);miRev(q,s*1.85,0,8.6,[[.18,0],[.26,.2],[.3,.55],[.18,.85],[.22,.9]],12,'#24323f');fern(s*1.85,.9,8.6,.8);ob(0,s*1.85,8.6,.35,.35)}
 // ---- dining room: long table, high-back chairs, a chandelier, palms in the corners, a rug
 q.box(f,0,.004,-8.3,6,.01,3.6,'#8a3b2a');q.box(f,0,.008,-8.3,5.6,.01,3.2,'#b98a5a');
 qw.box(f,0,.72,-8.3,3.6,.06,1.3,'#3e2315');for(const[x,z]of[[-1.6,-8.85],[1.6,-8.85],[-1.6,-7.75],[1.6,-7.75]])q.box(f,x,0,z,.09,.72,.09,'#2e1a10');ob(0,0,-8.3,1.85,.7);
 for(const x of[-1.1,0,1.1])for(const s of[-1,1]){const z=-8.3+s*1.05,ff=tf(x,0,z,s>0?0:PI);q.box(ff,0,0,0,.48,.45,.46,'#2e1a10');q.box(ff,0,.45,-.2,.48,.85,.07,'#2e1a10');q.box(ff,0,.45,0,.44,.06,.42,'#6b4a33');ob(0,x,z,.25,.25)}
 for(const s of[-1,1]){const ff=tf(s*2.3,0,-8.3,s*PI/2);q.box(ff,0,0,0,.5,.45,.5,'#2e1a10');q.box(ff,0,.45,-.22,.5,1,.07,'#2e1a10');ob(0,s*2.3,-8.3,.28,.28)}
 {miRev(q,0,2.3,-8.3,[[.02,0],[.35,.05],[.45,.3],[.3,.55],[.05,.7]],10,'#24201b');q.box(f,0,2.95,-8.3,.03,C-2.95,.03,'#1b1916');for(let k=0;k<6;k++){const a=k/6*PI*2,x=Math.sin(a)*.5,z=-8.3+Math.cos(a)*.5;qg.box(f,x,2.4,z,.04,.12,.04,'#fff3d0')}}
 const palm=(x,z,h)=>{miRev(q,x,0,z,[[.28,0],[.32,.5],[.26,.55]],10,'#a0603a');q.box(f,x,.5,z,.07,h,.07,'#6b5a3a');for(let k=0;k<8;k++){const a=k/8*PI*2,ff=tf(x,.5+h,z,a);q.box((X,Y,Z)=>{const p=.55,cy=Math.cos(p),sy=Math.sin(p),y2=Y*cy-Z*sy,z2=Y*sy+Z*cy;return ff(X,y2,z2)},0,0,.55,.25,.02,1.1,k%2?'#3d7a34':'#4a8a3c')}ob(0,x,z,.4,.4)};
 palm(-5.7,-10.2,1.5);palm(5.7,-10.2,1.5);palm(-5.7,-6.3,1.2);palm(5.7,-6.3,1.2);
 // sideboard with vases
 qw.box(f,-4.8,0,-10.7,2,.9,.45,'#3e2315');ob(0,-4.8,-10.7,1.05,.3);miRev(q,-5.3,.9,-10.7,[[.1,0],[.16,.2],[.08,.42],[.1,.46]],10,'#2a5a8a');miRev(q,-4.4,.9,-10.7,[[.08,0],[.14,.12],[.06,.32]],10,'#c9a24a');miRev(q,-4.9,.9,-10.65,[[.04,0],[.04,.22],[.015,.3],[.015,.36]],8,'#3a0d14');for(const x of[-4.6,-4.75])miRev(q,x,.9,-10.5,[[.02,0],[.005,.01],[.005,.1],[.035,.12],[.03,.2]],8,'#d9e6ea');
 // ---- living room (west wing, front): sofa set, rug, fireplace with a chimney breast, TV, piano
 q.box(f,-9.2,.004,4.5,4.4,.01,5,'#6a2e2a');q.box(f,-9.2,.008,4.5,4,.01,4.6,'#c7a77a');
 q.box(f,-11.6,0,4.5,.8,C,2.4,'#cdbfa8');q.box(f,-11.15,0,4.5,.25,1.1,1.6,'#2a2420');q.box(f,-11.2,0,4.5,.3,.1,1.4,'#e85a1a');q.box(f,-11.05,1.1,4.5,.35,.1,2.2,'#f4f1ea');ob(0,-11.6,4.5,.45,1.25);
 miRev(q,-11,1.2,3.7,[[.07,0],[.11,.1],[.05,.3]],8,'#c9a24a');miRev(q,-11,1.2,5.3,[[.07,0],[.11,.1],[.05,.3]],8,'#c9a24a');
 // sofa facing the fireplace, two armchairs
 {const sx=-8,ff=tf(sx,0,4.5,PI/2);q.box(ff,0,0,0,2.6,.42,.95,'#e8e0cf');q.box(ff,0,.42,.38,2.6,.5,.22,'#e8e0cf');for(const s of[-1,1])q.box(ff,s*1.2,.42,0,.22,.25,.95,'#ddd3bf');for(const s of[-1,1])q.box(ff,s*.6,.42,-.05,1.15,.1,.75,'#efe8da');q.box(ff,-.9,.52,.2,.35,.3,.12,'#8a3b2a');q.box(ff,.9,.52,.2,.35,.3,.12,'#c9a24a');ob(0,sx,4.5,.55,1.35);}
 for(const z of[2.3,6.7]){const ff=tf(-9.5,0,z,z<4?0:PI);q.box(ff,0,0,0,.9,.42,.85,'#6b2f2a');q.box(ff,0,.42,-.35,.9,.55,.18,'#6b2f2a');for(const s of[-1,1])q.box(ff,s*.4,.42,0,.12,.22,.85,'#5e2925');ob(0,-9.5,z,.5,.48)}
 qw.box(f,-9.6,0,4.5,1,.42,1.4,'#3e2315');ob(0,-9.6,4.5,.55,.75);{const bx=-9.6,bz=4.2;miRev(q,bx,.42,bz,[[.09,0],[.1,.02],[.1,.14],[.035,.2],[.032,.55],[.05,.58]],12,'#5fa58a');q.box(tf(bx,.52,bz,0),0,0,0,.012,.012,.2,'#9ac7b5');miRev(q,bx,.6,bz+.1,[[.01,0],[.035,.03],[.03,.05]],8,'#6b6f73');miRev(q,-9.35,.42,4.8,[[.06,0],[.07,.02],[0,.025]],8,'#2b2b2e')}
 // TV on the inner wall
 q.box(f,-6.75,0,9,.5,.6,2.2,'#2b2b2e');ob(0,-6.75,9,.3,1.1);q.box(f,-6.62,.9,9,.06,1.1,1.9,'#111');qg.box(f,-6.66,.96,9,.02,.98,1.78,night?'#30445e':'#1d2733');
 {const ff=tf(-8.3,0,9.6,-PI/2);q.box(ff,0,0,0,2.2,.42,.9,'#4f5a66');q.box(ff,0,.42,-.36,2.2,.5,.2,'#47515c');ob(0,-8.3,9.6,.5,1.15)}
 // grand piano in the corner
 {miRev(q,-10.6,.62,9.6,[[.0,0],[.75,0],[.75,.3],[0,.3]],18,'#121212');q.box(f,-10.6,.92,9.6,1.3,.02,1.3,'#1a1a1a');for(const[x,z]of[[-10.1,9.1],[-11.1,9.1],[-10.6,10.2]])q.box(f,x,0,z,.08,.62,.08,'#121212');q.box(f,-10.6,.66,8.85,1.1,.06,.3,'#f4f4f0');ob(0,-10.6,9.6,.8,.8)}
 // ---- library (west wing, back): shelves, a desk, the planning board, a globe
 const shelf=(x,z,len,ax)=>{const B=(a,b,w,h,d,c)=>ax=='x'?q.box(f,x+a,b,z,w,h,d,c):q.box(f,x,b,z+a,d,h,w,c);B(0,0,len,2.6,.4,'#4a2c18');const cols=['#7a2a20','#2a4a6a','#2f5a35','#8a6a2a','#5a2a4a','#c9b892'];for(let r=0;r<5;r++){B(0,.1+r*.5,len-.08,.04,.38,'#3e2315');for(let i=0;i<Math.floor(len/.09);i++){const a=-len/2+.08+i*.09;if((i*7+r*3)%11==0)continue;B(a,.14+r*.5,.07,.3+((i*5+r)%4)*.03,.28,cols[(i*3+r*5)%6])}}};
 shelf(-10,-10.72,3.4,'x');shelf(-11.72,-6.5,4.6,'z');ob(0,-10,-10.72,1.75,.3);ob(0,-11.72,-6.5,.3,2.35);
 qw.box(f,-8.9,0,-6.2,1.8,.76,.9,'#4a2c18');qw.box(f,-8.9,.76,-6.2,1.9,.05,1,'#3e2315');q.box(f,-8.6,.81,-6.2,.5,.02,.35,'#f2efe5');qg.box(f,-9.4,.81,-6.4,.1,.3,.1,'#ffe7b0');ob(0,-8.9,-6.2,.95,.5);
 {const ff=tf(-8.9,0,-5.3,PI);q.box(ff,0,0,0,.6,.48,.6,'#6b2f2a');q.box(ff,0,.48,-.26,.6,.7,.1,'#6b2f2a');ob(0,-8.9,-5.3,.33,.33)}
 miRev(q,-7.3,0,-9.8,[[.2,0],[.05,.1],[.04,.75],[.08,.78]],10,'#3e2315');miRev(q,-7.3,.78,-9.8,[[0,0],[.22,.06],[.3,.3],[.22,.54],[0,.6]],14,['#2a5a8a','#3e7a4a','#c9b27a']);ob(0,-7.3,-9.8,.3,.3);
 boardMesh(q,f,-7.5,1.1,-10.86,'z');
 // ---- kitchen (east wing, front): marble island, counters, range with hood, fridge, stools
 q.box(f,11.6,0,4.5,.7,.9,9,'#f2efe8');q.box(f,11.6,.9,4.5,.75,.05,9.05,'#e6e1d8');q.box(f,11.95,1.5,4.5,.1,.6,9,'#f4f1ea');q.box(f,11.7,1.6,4.5,.45,.8,9,'#f2efe8');ob(0,11.6,4.5,.4,4.55);
 q.box(f,11.25,.05,2,.05,.8,.9,'#2b2b2e');q.box(f,11.6,.95,2,.65,.03,.85,'#1c1c1e');q.box(f,11.7,2.2,2,.55,.6,1,'#c3c7cc');
 q.box(f,11.55,0,9.5,.8,2.2,1,'#c3c7cc');q.box(f,11.14,1.1,9.25,.02,.5,.04,'#8a8f94');ob(0,11.55,9.5,.45,.55);
 q.box(f,9,0,4.5,1.1,.9,3,'#3e2315');q.box(f,9,.9,4.5,1.3,.06,3.2,'#f2ede3');for(let z=3.3;z<5.8;z+=.8)qg.box(f,9,.98,z,.02,.02,.4,'#e0d8c8');ob(0,9,4.5,.7,1.65);
 for(const z of[3.5,4.5,5.5]){miRev(q,8,0,z,[[.18,0],[.05,.05],[.04,.68],[.2,.7],[.2,.76]],10,'#2a2420');ob(0,8,z,.2,.2)}
 for(const z of[3.3,5.7])miRev(qg,9,2.3,z,[[.02,0],[.18,.25],[0,.26]],10,'#e9c56a');
 miRev(q,11.5,.95,6.8,[[.12,0],[.2,.1],[.12,.18]],12,'#efe8dc');for(let k=0;k<4;k++)q.box(f,11.5+Math.sin(k*1.7)*.08,1.05,6.8+Math.cos(k*1.7)*.08,.12,.1,.12,['#d9302a','#e8a12a','#7ab03a','#d9302a'][k]);
 // ---- game room (east wing, back): pool table, bar, leather chairs
 q.box(f,9.2,0,-6.5,1.6,.78,2.8,'#3e2315');q.box(f,9.2,.78,-6.5,1.5,.05,2.7,'#1f6a3a');for(const s of[-1,1])q.box(f,9.2+s*.72,.78,-6.5,.1,.1,2.8,'#3e2315');for(const s of[-1,1])q.box(f,9.2,.78,-6.5+s*1.37,1.6,.1,.1,'#3e2315');ob(0,9.2,-6.5,.85,1.45);
 for(const[x,z,c]of[[9,-7,'#f4f4f0'],[9.3,-6,'#d9302a'],[9.45,-6.1,'#e8c12a'],[8.95,-5.9,'#2a4aa8']])miRev(q,x,.83,z,[[.03,0],[.03,.06]],6,c);
 qw.box(f,11.5,0,-9,.6,1.05,3.5,'#3e2315');qw.box(f,11.45,1.05,-9,.75,.05,3.6,'#2a1810');ob(0,11.5,-9,.4,1.8);for(let k=0;k<6;k++)miRev(q,11.8,1.25+(k%2)*.5,-10.3+k*.5,[[.05,0],[.06,.2],[.02,.32]],6,['#2f6a35','#8a2a20','#c9a24a'][k%3]);q.box(f,11.9,1.2,-9,.15,.03,3.4,'#3e2315');q.box(f,11.9,1.7,-9,.15,.03,3.4,'#3e2315');
 for(const z of[-10,-9,-8]){miRev(q,10.6,0,z,[[.18,0],[.05,.05],[.04,.72],[.2,.74],[.2,.8]],10,'#2a2420');ob(0,10.6,z,.2,.2)}
 miRev(qg,9.2,2.6,-6.5,[[.02,0],[.25,.2],[0,.21]],10,'#e9c56a');
 // ---- upstairs: master bedroom (west), lounge (east), hall
 // bed with a tall headboard against the back wall
 {const bx=-7,bz=-9.6;q.box(f,bx,H,bz,2.2,.5,2.4,'#3e2315');q.box(f,bx,H+.5,bz,2.1,.25,2.3,'#f4f2ee');q.box(f,bx,H+.75,bz+.45,2.12,.1,1.4,'#7a2a30');for(const s of[-1,1])q.box(f,bx+s*.5,H+.75,bz-.85,.8,.18,.4,'#fff');q.box(f,bx,H,bz-1.25,2.4,1.6,.12,'#4a2c18');q.box(f,bx,H+1.6,bz-1.25,2.5,.1,.16,'#3e2315');ob(1,bx,bz,1.15,1.25);
  for(const s of[-1,1]){qw.box(f,bx+s*1.55,H,bz-.9,.6,.6,.5,'#3e2315');miRev(q,bx+s*1.55,H+.6,bz-.9,[[.1,0],[.13,.12],[.05,.3]],8,'#c9a24a');miRev(qg,bx+s*1.55,H+.9,bz-.9,[[.2,0],[.12,.25],[0,.26]],10,'#f3e7c8');ob(1,bx+s*1.55,bz-.9,.33,.28)}
  q.box(f,bx,H+.004,bz+2,3.4,.01,2.2,'#d9cdb4');}
 // the wardrobe mesh is built at floor 0; lift it
 const wl=new G();wardMesh(wl,-11.62,-7.4,PI/2);const sl=new G();safeMesh(sl,-11.65,-9.4,PI/2);
 ob(1,-11.62,-7.4,.35,.8);ob(1,-11.65,-9.4,.3,.3);
 qw.box(f,-4,H,-5.85,1.8,.85,.5,'#3e2315');miRev(q,-4.5,H+.85,-5.85,[[.1,0],[.16,.2],[.07,.42],[.1,.46]],10,'#f2ede3');ob(1,-4,-5.85,.95,.3);
 // lounge: sofas around a rug, a bookshelf, a reading lamp, a big vase
 q.box(f,7,H+.004,-8.2,4.4,.01,3.6,'#2a3a5a');q.box(f,7,H+.008,-8.2,4,.01,3.2,'#c9b892');
 for(const s of[-1,1]){const ff=tf(7+s*1.8,H,-8.2,s<0?PI/2:-PI/2);q.box(ff,0,0,0,2.2,.42,.9,'#5a6a7a');q.box(ff,0,.42,-.36,2.2,.5,.2,'#4f5d6c');ob(1,7+s*1.8,-8.2,.48,1.15)}
 qw.box(f,7,H,-8.2,1.2,.4,.7,'#3e2315');ob(1,7,-8.2,.62,.37);miRev(q,7,H+.4,-8.2,[[.12,0],[.2,.15],[.08,.4],[.12,.44]],12,'#1b3f6a');
 {const B=(a,b,w,h,d,c)=>q.box(f,7+a,H+b,-10.72,w,h,d,c);B(0,0,3,2.4,.4,'#4a2c18');for(let r=0;r<4;r++){B(0,.15+r*.55,2.92,.04,.38,'#3e2315');for(let i=0;i<30;i++){if((i*7+r)%9==0)continue;B(-1.4+i*.095,.19+r*.55,.08,.32,.28,['#7a2a20','#2a4a6a','#2f5a35','#8a6a2a','#c9b892'][(i+r*2)%5])}}ob(1,7,-10.72,1.55,.3)}
 miRev(q,11.3,H,-6,[[.22,0],[.3,.25],[.34,.6],[.22,.95],[.28,1.05]],14,['#f2ede3','#2a5a8a']);ob(1,11.3,-6,.38,.38);
 // hall: a runner, a console table with a vase
 q.box(f,0,H+.004,-8.2,1.4,.01,5,'#7a2a30');qw.box(f,0,H,-10.75,1.6,.8,.4,'#3e2315');miRev(q,0,H+.8,-10.75,[[.1,0],[.18,.2],[.09,.45],[.12,.5]],12,['#c9a24a','#f2ede3']);fern(0,H+1.3,-10.75,.7);ob(1,0,-10.75,.85,.25);
 // ---- assemble: glossy marble, polished wood, glowing bulbs and glass
 const glossM=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:90,specular:0x8a8a8a}),woodM=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:60,specular:0x553a24}),glowM=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 room.add(q.mesh(mat,0,0),qp.mesh(glossM,0,0),qw.mesh(woodM,0,0),qg.mesh(glowM,0,0));{const m=wl.mesh(woodM,0,0);m.position.y=H;room.add(m);const m2=sl.mesh(mat,0,0);m2.position.y=H;room.add(m2)}
 room.add(new T.HemisphereLight(0xfff6e6,0x8a7a6a,1.25));
 for(const[x,y,z,i,d,c]of[[0,5.2,zc,30,16,0xffe2b0],[0,6.5,zc+3,8,12,0xfff0d6],[0,2.2,-8.3,9,9,0xffe2b0],[-9.2,2.8,4.5,9,10,0xfff0d6],[-9.2,2.8,-6.5,8,8,0xffe2b0],[9,2.8,4.5,9,10,0xfff6e6],[9.2,2.6,-6.5,8,8,0xffe2b0],[-6,H+2.6,-8.2,9,9,0xffe2b0],[6,H+2.6,-8.2,8,9,0xfff0d6],[0,2.8,9,4,6,0xfff0d6]]){const pl=new T.PointLight(c,i,d,1.4);pl.position.set(x,y,z);room.add(pl)}
 {const fl=new T.PointLight(0xff8a3a,3,4,1.6);fl.position.set(-10.9,.5,4.5);room.add(fl)}
 S.ifl=0;S.ist=0;S.iy=0;
 const at=(L,x,z)=>()=>(S.ist?-1:S.ifl)==L?[x,z]:null;
 RM={w:W,d:D,obs:obs0,seats:[[-8.3,4.5],[-8.3,9.6]],clerk:new T.Object3D(),cx:99,cz:99,mz:1,walk:manIntWalk,g0,g1,gs,obs0,obs1};
 Object.defineProperty(RM,'board',{get:at(0,-7.5,-10.2)});Object.defineProperty(RM,'tv',{get:at(0,-7.6,9)});Object.defineProperty(RM,'bed',{get:at(1,-7,-8.1)});Object.defineProperty(RM,'ward',{get:at(1,-10.7,-7.4)});Object.defineProperty(RM,'safe',{get:at(1,-10.9,-9.4)});Object.defineProperty(RM,'bong',{get:at(0,-9.6,4.2)});Object.defineProperty(RM,'bar',{get:at(0,10.75,-9)});Object.defineProperty(RM,'fridge',{get:at(0,10.8,9.5)});Object.defineProperty(RM,'wine',{get:at(0,-4.8,-10.1)});
 world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=D/2-1.1;S.yaw=0;S.pitch=0;toast(`${HOMES.mansion.n}. Home sweet home.`,2400)}
// walking in the mansion: walls as segments per floor, the twin stairs as a ramp around the rotunda
function manIntWalk(nx,nz,dt){const{zc,R,r1,H,a0,a1}=MXI,rad=.35;let x=clamp(nx,-RM.w/2+.4,RM.w/2-.4),z=clamp(nz,-RM.d/2+.4,RM.d/2-.4);
 const segs=S.ist?RM.gs:S.ifl?RM.g1:RM.g0,obs=S.ist?[]:S.ifl?RM.obs1:RM.obs0;
 for(let it=0;it<2;it++){for(const s of segs)[x,z]=miSeg(x,z,s,rad);for(const[ox,oz,w,d]of obs){const a=x-ox,b=z-oz,ex=w+.05-Math.abs(a),ez=d+.05-Math.abs(b);if(ex>0&&ez>0){if(ex<ez)x=ox+Math.sign(a||1)*(w+.05);else z=oz+Math.sign(b||1)*(d+.05)}}}
 const r=Math.hypot(x,z-zc),A=Math.abs(Math.atan2(x,z-zc)),zone=r>r1-.1&&r<R+.1&&A>=a0&&A<=a1;
 if(S.ist){if(A<a0){S.ist=0;S.ifl=0}else if(A>a1){S.ist=0;S.ifl=1}}
 else if(zone&&(S.ifl==0&&A<a0+.25||S.ifl==1&&A>a1-.25))S.ist=1;
 const ty=S.ist?H*clamp((A-a0)/(a1-a0),0,1):S.ifl?H:0;S.iy=Math.abs(ty-(S.iy||0))>1?ty:lerp(S.iy||0,ty,Math.min(1,dt*14));S.ix=x;S.iz=z}
//MANI_END
// ---- cash stash: money kept at the safe houses (and your house, once you own one), shared between all of them.
// Up to $2,500, or $5,000 once you own a house. The sheriff can't fine it and getting knocked out can't take it.
(()=>{try{S.vault=Math.max(0,+(localStorage.gtaVault||0)||0)}catch(e){S.vault=0}})();
const vaultCap=()=>({small:5000,mid:7000,hill:7500,big:10000,mansion:50000})[typeof OWN!='undefined'&&OWN]||2500;
function vaultSave(){try{localStorage.gtaVault=String(+(S.vault||0).toFixed(2))}catch(e){}try{save()}catch(e){}try{cloudSoon()}catch(e){}}
function vaultMove(amt){amt=Math.round(amt*100)/100;if(!amt)return;
 if(amt>0){amt=Math.min(amt,S.money,vaultCap()-S.vault);if(amt<=0)return toast(S.money<=0?'You don’t have any cash on you.':'Your stash is full.',2000);S.money-=amt;S.vault+=amt}
 else{amt=Math.min(-amt,S.vault);if(amt<=0)return;S.vault-=amt;S.money+=amt}
 S.money=Math.round(S.money*100)/100;S.vault=Math.round(S.vault*100)/100;vaultSave();hud();snd(amt>0?520:640,.08)}
function vaultHTML(){const cap=vaultCap(),room=Math.max(0,cap-S.vault),B=(id,t,on)=>`<button id="${id}" style="margin:3px;padding:8px 10px;border-radius:8px;font-weight:800;background:#ece6d4"${on?'':' disabled'}>${t}</button>`;
 return `<h3 style="margin:12px 0 4px">Cash stash</h3><div class="row"><b>Stashed</b><span>${money(S.vault)} of ${money(cap)}</span></div>
 <p style="font-size:14px;opacity:.8;margin:4px 0">${typeof OWN!='undefined'&&OWN?'Shared between your house and every safe house.'+(OWN!='mansion'?' A bigger house holds more: up to '+money(50000)+' in the mansion on Valley View Drive.':''):'Shared between every safe house. Buy a house to stash more: '+money(5000)+' for the small house, '+money(7000)+' for the Riverside house, '+money(7500)+' for the log house, '+money(10000)+' for the big house, '+money(50000)+' for the mansion.'} The sheriff can’t fine stashed cash.</p>
 <div>${B('vd1','Stash $100',S.money>=1&&room>0)}${B('vd5','Stash $500',S.money>=1&&room>0)}${B('vda','Stash max',S.money>=1&&room>0)}</div>
 <div>${B('vw1','Take $100',S.vault>0)}${B('vw5','Take $500',S.vault>0)}${B('vwa','Take all',S.vault>0)}</div>`}
function vaultBind(redraw){const on=(id,f)=>{const b=$(id);if(b)b.onclick=()=>{f();redraw()}};
 on('vd1',()=>vaultMove(100));on('vd5',()=>vaultMove(500));on('vda',()=>vaultMove(Math.min(S.money,vaultCap()-S.vault)));
 on('vw1',()=>vaultMove(-100));on('vw5',()=>vaultMove(-500));on('vwa',()=>vaultMove(-S.vault))}
function vaultUI(){const draw=()=>{$('menub').innerHTML=`<h2>Your floor safe</h2><p>You have ${money(S.money)} on you.</p>${vaultHTML()}<div class="act"><button id="vx" class="p">Done</button></div>`;vaultBind(draw);$('vx').onclick=()=>dlg('menu',false)};draw();dlg('menu',true)}
// a small floor safe for the houses; front faces local +z
function safeMesh(q,x,z,r){const f=tf(x,0,z,r);q.box(f,0,0,0,.56,.62,.5,'#3d4148');q.box(f,0,.06,.252,.46,.5,.01,'#4a4f57');q.box(f,.12,.3,.262,.11,.11,.02,'#b9a46a');q.box(f,-.16,.3,.262,.04,.16,.03,'#9aa0a6')}
// a wooden wardrobe for the houses you own; front faces local +z, back against the wall
function wardMesh(q,x,z,r){const f=tf(x,0,z,r),wood='#6b4a33',door='#7d5a3e';q.box(f,0,0,0,1.5,2.15,.62,wood);q.box(f,0,2.15,0,1.62,.08,.7,'#5a3d2a');q.box(f,0,0,.02,1.56,.1,.64,'#4a3224');
 for(const s of[-1,1]){q.box(f,s*.37,.16,.315,.7,1.9,.02,door);q.box(f,s*.37,.3,.326,.56,.75,.01,shade(door,1.12));q.box(f,s*.37,1.18,.326,.56,.75,.01,shade(door,1.12));q.box(f,s*.07,1.05,.335,.035,.2,.03,'#c9a24a')}}
function boardMesh(q,f,x,y,z,ax){const B=(a,b,w,h,c,o)=>ax=='x'?q.box(f,x+(o||0),y+b,z+a,.04,h,w,c):q.box(f,x+a,y+b,z+(o||0),w,h,.04,c);
 B(0,0,1.6,1.05,'#6b4a33');B(0,.05,1.48,.95,'#c9a074',.02);for(const[a,b,c]of[[-.5,.62,'#f4f2ec'],[-.05,.55,'#e8e0c8'],[.45,.62,'#f4f2ec'],[-.4,.18,'#dfe8f0'],[.3,.2,'#f4f2ec']])B(a,b,.32,.24,c,.04);B(-.2,.42,.9,.015,'#c0181b',.05);B(.2,.3,.02,.3,'#c0181b',.05);B(0,.82,.7,.12,'#14201a',.04)}
function boardAdd(){const q=new G(),f=tf(0,0,0,0);boardMesh(q,f,-7.94,1.1,-4.9,'x');room.add(q.mesh(mat,0,0));RM.board=[-7.2,-4.9]}
function liteAction(){const x=S.ix,z=S.iz;if(RM.bong&&Math.hypot(x-RM.bong[0],z-RM.bong[1])<1.3)return['Hit the bong',bongHit];if(RM.bar&&Math.hypot(x-RM.bar[0],z-RM.bar[1])<1.4)return['Pour a drink at the bar',barUI];if(RM.fridge&&Math.hypot(x-RM.fridge[0],z-RM.fridge[1])<1.3)return['Grab a beer from the fridge',()=>drinkUp('beer')];if(RM.wine&&Math.hypot(x-RM.wine[0],z-RM.wine[1])<1.2)return['Pour a glass of wine',()=>drinkUp('wine')];if(RM.safe&&Math.hypot(x-RM.safe[0],z-RM.safe[1])<.9)return['Open your floor safe',vaultUI];if(RM.ward&&Math.hypot(x-RM.ward[0],z-RM.ward[1])<1.2)return['Open the wardrobe',()=>fitUI('mine',true)];if(('tv' in RM)?(RM.tv&&Math.hypot(x-RM.tv[0],z-RM.tv[1])<1.4):(S.place!='h_small'&&Math.hypot(x-2.6,z-1.9)<1.4))return['Watch TV',()=>toast(['Channel 3 news: a fender bender at the Marion Pike roundabout.','A rerun of a 90s sitcom. You laugh anyway.','The weather lady says '+(WX.name?WX.name.toLowerCase():'clear skies')+' tonight.','A local car lot ad. The prices seem suspiciously low.'][Math.random()*4|0],3200)];if(RM.board&&Math.hypot(x-RM.board[0],z-RM.board[1])<1.5)return['Look at the planning board',heistUI];if(RM.bed&&Math.hypot(x-RM.bed[0],z-RM.bed[1])<1.4)return['Sleep',sleepUI];return null}
function barUI(){$('menub').innerHTML=`<h2>The bar</h2><p>Crystal glasses, a row of bottles, and a little brass rail. What’ll it be?</p><div class="act"><button id="dkb">A cold beer</button><button id="dkw">A glass of red wine</button><button id="dkx" class="p">A double whiskey</button><button id="dkn">Nothing for now</button></div>`;const d=k=>()=>{dlg('menu',false);drinkUp(k)};$('dkb').onclick=d('beer');$('dkw').onclick=d('wine');$('dkx').onclick=d('whiskey');$('dkn').onclick=()=>dlg('menu',false);dlg('menu',true)}
function boardAction(){if(RM.board&&Math.hypot(S.ix-RM.board[0],S.iz-RM.board[1])<1.6)return['Look at the planning board',heistUI];return null}
function sleepUI(){if(S.wanted){toast('You can’t sleep with the sheriff after you.',2400);return}$('menub').innerHTML=`<h2>Sleep</h2><p>It’s ${clock()}. How long do you want to sleep?</p><div class="act"><button id="sl1" class="p">Until morning (7 AM)</button><button id="sl2">Until night (10 PM)</button><button id="sl3">Never mind</button></div>`;
 const go=t=>{const ok=clockSkip(t,t==7?'slept until 7 AM':'slept until 10 PM');S.energy=100;S.hp=100;DRUNK.t=0;dlg('menu',false);snd(330,.3);if(ok)toast(t==7?'You wake up at 7 AM, fully rested.':'You wake up at 10 PM. The town is dark and quiet.',3000);hud()};$('sl1').onclick=()=>go(7);$('sl2').onclick=()=>go(22);$('sl3').onclick=()=>dlg('menu',false);dlg('menu',true)}
function clock(){const h=Math.floor(S.t),m=Math.floor((S.t-h)*60);return`${(h+11)%12+1}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`}
// --- the Village Hall job
const H={job:0,van:0,cs:[0,0,0],drill:0,hv:0,last:0,crew:null};
try{Object.assign(H,JSON.parse(localStorage.gtaHeist||'{}'));H.cs=Array.isArray(H.cs)?H.cs.slice(0,3).map(v=>v?1:0):[0,0,0];while(H.cs.length<3)H.cs.push(0)}catch(e){}
function heistSave(){if(H.drill&&!H._pd)H.dSet=Date.now();H._pd=H.drill;try{MP.lastSent=''}catch(e){}try{const q=crewMember()&&CR.saved?CR.saved:H;localStorage.gtaHeist=JSON.stringify({job:q.job,van:q.van,cs:q.cs,drill:q.drill,dhot:H.dhot?1:0,hv:H.hv,last:H.last})}catch(e){}try{cloudSoon()}catch(e){}}
const DRILL=250,VH={door:[-253.51,-141.74],op:[-254.41,-139.24],n:[-.348,.939]},DROP={x:1491,z:178,n:'the Zoar Baptist Church lot'};
const VAN_SPOT={x:-1185.8,z:-647.7,h:-.23};
const CASE=[[-236.5,-142.5,'the camera over the side door'],[-273,-161.5,'the night guard through the office window'],[-257,-175,'the back door and its alarm box']];
const COOL=15*60e3;let WP=null;const VAN={o:null};
P.vhall={n:'Coal Grove Village Hall',k:'vhall',hi:''};P.pd={n:'Coal Grove Police',k:'pd',hi:''};P.lockup={n:'Your lockup',k:'lockup',hi:''};
const night=()=>S.t>=22||S.t<5,dusk=()=>S.t>=20||S.t<5;
const prepsDone=()=>H.van&&H.cs.every(Boolean)&&H.drill;
function vhDoor(){const wx=-253.38,wz=-142.08,nx=-.348,nz=.938,r=Math.atan2(nx,nz),y=ground(wx+nx*1.2,wz+nz*1.2),f=tf(wx+nx*.07,y,wz+nz*.07,r),q=new G();q.box(f,0,-.7,.5,3.3,.82,1.1,'#a19e97');q.box(f,0,-.05,0,2.95,3.35,.14,'#ece8de');q.box(f,0,3.3,.02,3.2,.18,.2,'#d9d4c6');for(const sx of[-1,1]){q.box(f,sx*.54,.04,.06,1.02,2.55,.1,'#5b3a24');q.box(f,sx*.54,1.3,.12,.62,1.0,.02,'#a9cbe0');q.box(f,sx*.54,.35,.12,.62,.6,.02,'#4a2f1d');q.box(f,sx*.1,1.05,.14,.05,.32,.05,'#d4bd72')}q.box(f,0,2.62,.08,2.2,.12,.12,'#4a2f1d');q.box(f,0,2.74,.08,2.1,.5,.06,'#a9cbe0');q.box(f,1.25,2.3,.14,.24,.32,.2,'#f5e7a3');q.box(f,-1.25,2.3,.14,.24,.32,.2,'#f5e7a3');world.add(q.mesh(mat));const sp=f(0,3.95,.14);sign(world,'VILLAGE HALL',sp[0],sp[1],sp[2],r,3.4,.55,{bg:'#1e2a4a',fg:'#f4f1e8'})}
function heistInit(){homesInit();try{vhDoor()}catch(e){console.warn('vh door',e)}try{pdBuild()}catch(e){console.warn('pd',e)}try{lkBuild()}catch(e){console.warn('lockup',e)}try{hoopsBuild()}catch(e){console.warn('hoops',e)}try{cornBuild()}catch(e){console.warn('corner',e)}ents.push({id:'vhall',n:'Coal Grove Village Hall',x:VH.door[0],z:VH.door[1],ox:VH.op[0],oz:VH.op[1],nx:VH.n[0],nz:VH.n[1],tx:VH.door[0],tz:VH.door[1]});
 const bm=new T.Mesh(new T.CylinderGeometry(1.4,1.4,70,16,1,true),new T.MeshBasicMaterial({color:0xffd84a,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide,fog:false}));bm.visible=false;world.add(bm);VAN.beam=bm;
 if(H.job)vanSpawn()}
function vanSpawn(at){if(VAN.o&&cars.includes(VAN.o))return;let x=VAN_SPOT.x,z=VAN_SPOT.z,h=VAN_SPOT.h;if(at){[x,z,h]=at}else{const HO=crewMember()?CR.house:OWN;if(H.van&&HO&&HOMES[HO].drive){const p=HOMES[HO].drive;x=p[0];z=p[2];h=HOMES[HO].dh||0}}
 const o=addCar('van','#f1f1ee',x,z,h);o.wv=1;o.fuel=80;const tag=label('Work van','#14201a');tag.scale.multiplyScalar(.5);tag.position.y=3.4;o.m.add(tag);VAN.o=o}
function vanPark(){const o=VAN.o;if(!o||S.car==o||!OWN||!HOMES[OWN].drive)return;const p=HOMES[OWN].drive;o.x=p[0];o.z=p[2];if(HOMES[OWN].dh!=null)o.h=HOMES[OWN].dh;o.v=0;place(o)}
function vanNear(x,z,r){const o=VAN.o;return o&&cars.includes(o)&&Math.hypot(o.x-x,o.z-z)<r}
function heistNext(){if(S.hLoot)return{x:DROP.x,z:DROP.z,t:`Drive the money to ${DROP.n}${S.wanted?' once you’ve lost the sheriff':''}.`};if(!H.job)return bhNext();
 if(!H.van){if(S.car&&S.car.wv){const e=crewHomeDoor();return e?{x:e.ox,z:e.oz,t:crewMember()?'Drive the work van to your crew leader’s house.':'Drive the work van to your house.'}:null}const o=VAN.o;return o&&o.mv?{x:o.x,z:o.z,t:crewMember()?'Pick up the work van and drive it to your crew leader’s house.':'Pick up the work van and drive it to your house.'}:o?{x:o.x,z:o.z,t:'Steal the work van from the Vertiv garage in Ironton. Sneak past the workers or fight them for it.'}:null}
 const i=H.cs.indexOf(0);if(i>=0)return{x:CASE[i][0],z:CASE[i][1],t:dusk()?`Photograph ${CASE[i][2]}.`:'Case the Village Hall after 8 PM. Sleep at home to skip ahead.'};
 if(!H.drill){return WZ.box?{x:WZ.box.x,z:WZ.box.z,t:'Steal the drill from the road crew’s job box on US 52. They’ll call the sheriff.'}:null}
 return{x:VH.op[0],z:VH.op[1],t:night()?'Park the work van at the Village Hall and break in.':'Wait for 10 PM, then take the work van to the Village Hall.'}}
let hT=0,lastPlace=null;
function vanFail(){const o=VAN.o;VAN.o=null;if(o)o.wv=0;if(S.hLoot>0){toast('The work van is wrecked. Get the bag to the drop any way you can.',4000);return}H.van=0;heistSave();snd(200,.5,'sawtooth',.08);toast('Mission failed: the work van is wrecked. There’s another one in the Vertiv garage, or talk to Jeremy to start the setup over.',6500);setTimeout(()=>{if(H.job)vanSpawn()},1500)}
function heistTick(dt){hT+=dt;if(S.mode=='title')return;if(H.job&&VAN.o&&VAN.o.wreck)vanFail();
 if(lastPlace=='vhall'&&S.place!='vhall')vhExit();lastPlace=S.place;
 if(hT>.5){hT=0;const n=heistNext();WP=n;if(VAN.beam){VAN.beam.visible=!!n&&S.mode!='in';if(n){VAN.beam.position.set(n.x,ground(n.x,n.z)+35,n.z)}}}
 if(H.job&&!H.van&&S.mode=='drive'&&S.car&&S.car.wv){const e=crewHomeDoor();if(e&&Math.hypot(S.x-e.ox,S.z-e.oz)<14&&Math.abs(S.car.v)<4){H.van=1;heistSave();snd(880,.2);toast('Van’s parked at your place. Keep it: you’ll drive it to the job.',4200)}}
 if(S.hLoot&&Math.hypot(S.x-DROP.x,S.z-DROP.z)<12){if(S.wanted){if(!H.dropNag||performance.now()-H.dropNag>5000){H.dropNag=performance.now();toast('Jeremy won’t come out with the sheriff on your tail. Lose them first.',3000)}}else heistPay()}}
function heistOffer(){{const w=wzOffer();if(w)return w}if(!H.job)return null;const i=CASE.findIndex((c,k)=>!H.cs[k]&&Math.hypot(S.x-c[0],S.z-c[1])<3.2);if(i<0)return null;
 return['Take a photo',()=>{if(!dusk()){toast('Too many people around. Come back after 8 PM.',2600);return}H.cs[i]=1;heistSave();snd(1500,.05,'square',.08);const fl=document.createElement('div');fl.style.cssText='position:fixed;inset:0;background:#fff;opacity:.85;z-index:50;pointer-events:none;transition:opacity .4s';document.body.append(fl);setTimeout(()=>fl.style.opacity=0,30);setTimeout(()=>fl.remove(),500);
  const left=H.cs.filter(v=>!v).length;toast(left?`Photo of ${CASE[i][2]}. ${left} more to go.`:'That’s everything. You know the guard’s route, where the camera feed runs, and how the back door is wired.',3800)}]}
function entLabel(id){
 if(id=='desco')return dsOpen()?['Go inside',()=>{if(S.wanted){toast('Not with the sheriff on you. Lose them first.',2500);return}if(DS.kick&&Date.now()-DS.kick<120000){toast('The guard at the door shakes his head. Give it a couple of minutes.',2600);return}dsEnter()}]:['Try the door',()=>toast('DESCO is closed. Lobby hours are 9 AM to 5 PM.',2600)];
 if(id=='home'){if(OWN=='big'){if(visitHosts('house','big').length)return visitDoor('house','big',['Go into your house',()=>{if(S.wanted){toast('The sheriff is on you. Lose them first.',2500);return}S.host=null;enter('home')}])}else{const v=visitDoor('house','big',null);if(v)return v;return['Look at the house for sale',()=>homeBuyUI('big')]}}
 if(id=='h_small'||id=='h_mid'||id=='h_hill'||id=='h_mansion'){const k=id.slice(2),own=OWN==k?['Go inside',()=>{if(S.wanted){toast('The sheriff is on you. Lose them first.',2500);return}S.host=null;liteEnter(k)}]:null;const v=visitDoor('house',k,own);if(v)return v;return['Look at the house for sale',()=>homeBuyUI(k)]}
 if(id=='vhall'){if(!H.job||!prepsDone())return['Try the door',()=>toast(night()||!dusk()?'The Village Hall is locked.':'Locked. Office hours are over.',2200)];
  return['Break in',()=>{if(S.wanted){toast('Not with the sheriff watching. Lose them first.',2500);return}if(!night()){toast('Too early. Wait until 10 PM, when the building’s empty except for the night guard.',3200);return}if(!vanNear(VH.op[0],VH.op[1],40)&&!crewVanAtHall()){toast('Bring the work van and park it out front first. Nobody looks twice at a work van.',3600);return}vhEnter()}]}
 return null}
function heistUI(){{const d=djS();if(!H.job&&d&&d.job&&!(bhS()&&bhS().job)){djBoard();return}}if(!H.job){const s=bhS();if(s&&s.job){bhBoard();return}}heistUI0()}
function heistUI0(){const ck=v=>v?'<b style="color:#2e8b3e">✓</b>':'<b style="color:#b3202a">•</b>';
 if(!OWN){$('menub').innerHTML='<h2>Planning board</h2><p>Buy a house first.</p><div class="act"><button id="hx" class="p">Okay</button></div>'}
 else if(!H.job){const wait=H.last&&Date.now()-H.last<COOL;$('menub').innerHTML=`<h2>Planning board</h2><p>${wait?`Jeremy says lay low for ${Math.ceil((COOL-(Date.now()-H.last))/60e3)} more minutes.`:'Nothing pinned up yet. Talk to Jeremy at Zoar Baptist Church.'}</p><div class="act"><button id="hx" class="p">Okay</button></div>`}
 else{const n=heistNext();$('menub').innerHTML=`<h2>The Village Hall job</h2><p>The Village Hall keeps the week’s collections (water bills, fines, permit fees) in a safe in the back office until Monday. One night guard, one camera. Solo or with a friend.</p>
  <div class="row"><b>${ck(H.van)} Steal a work van</b><span>Vertiv, Ironton</span></div><p style="font-size:14px;margin:0 0 8px">It’s in the maintenance garage at the Vertiv plant on South 9th Street. Three workers with wrenches keep an eye on it: sneak past them or fight them. Drive it home. You’ll take it to the job so nobody looks twice.</p>
  <div class="row"><b>${ck(H.cs.every(Boolean))} Case the building</b><span>${H.cs.filter(Boolean).length}/3 photos</span></div><p style="font-size:14px;margin:0 0 8px">After 8 PM, photograph the camera, the guard and the back door from outside.</p>
  <div class="row"><b>${ck(H.drill)} Steal a drill</b><span>US 52 work zone</span></div><p style="font-size:14px;margin:0 0 8px">The road crew keeps a heavy-duty drill in their job box. Taking it gets you 1 star, but it’s a heist star: no fine if you’re caught, though you’ll lose the drill. It gets used up on the safe. Optional: Family Dollar sells a taser if you want something for the guard.</p>
  <div class="row"><b>${ck(0)} The job</b><span>10 PM to 5 AM</span></div><p style="font-size:14px;margin:0 0 8px"><b>Quiet:</b> cut the camera feed, get past or tase the guard, drill the safe without overheating it: ${money(4000)}–${money(5000)}. <b>Loud:</b> if the alarm goes off you still get the safe, but some cash burns in the scramble (${money(2500)}–${money(3500)}) and the sheriff comes hard. Then drive the bag to ${DROP.n}. Everyone in your crew splits it, plus a 30% crew bonus.</p>
  ${n?`<p><b>Next:</b> ${n.t}</p>`:''}<div class="act"><button id="hx" class="p">Got it</button></div>`}
 $('hx').onclick=()=>dlg('menu',false);dlg('menu',true)}
// Jeremy now hands out the work
function jeremyUI(){if(!crewMember()&&OWN&&!S.hLoot&&!H.job&&!BH.job&&(DJ.job||djUnlocked())){djPitch();return}if(!crewMember()&&OWN&&!S.hLoot&&!H.job&&(BH.job||(H.hv|0)>=1)){bhPitch();return}jeremyUI0()}
function jeremyUI0(){if(crewMember()){const L=leadPeer();$('menub').innerHTML=`<h2>Jeremy</h2><p>“You’re running with ${L?clean(nameOf(L)):'a crew'}. It’s their job, so help them with it.”</p>${heistNext()?`<p><b>Next:</b> ${heistNext().t}</p>`:''}<div class="act"><button id="jrx" class="p">Okay</button></div>`;$('jrx').onclick=()=>dlg('menu',false);dlg('menu',true);return}let met=0;try{met=+localStorage.getItem('cg_jeremy')||0}catch(e){}try{localStorage.setItem('cg_jeremy','1')}catch(e){}
 let body,btn='';
 if(!met)body=`<p>“Sit down, sit down. I’m Jeremy. Sundays I run the sound board here. The rest of the week I mostly listen, and your name keeps coming up.”</p><p>“Gas stations and fist fights are small money and big risk. I plan the other kind: the right job, the right crew, in and out.”</p>`;else body='';
 if(!OWN)body+=`<p>“First thing: get yourself a place. I don’t do business with people who sleep in their car. Somewhere to lay low, somewhere to plan.”</p><div class="row"><b>${HOMES.small.n}</b><span>${money(HOMES.small.price)}</span></div><div class="row"><b>${HOMES.mid.n}</b><span>${money(HOMES.mid.price)}</span></div><div class="row"><b>${HOMES.big.n}</b><span>${money(HOMES.big.price)}</span></div><div class="row"><b>${HOMES.hill.n}</b><span>${money(HOMES.hill.price)}</span></div><div class="row"><b>${HOMES.mansion.n}</b><span>${money(HOMES.mansion.price)}</span></div><p style="font-size:14px;opacity:.8">They’re on your map. Come back when you’ve got keys.</p>`;
 else if(S.hLoot)body+=`<p>“What are you doing in here with that bag? Out to the lot. Now.”</p>`;
 else if(!H.job){const wait=H.last&&Date.now()-H.last<COOL;if(wait)body+=`<p>“That was good work. Now we lay low. Give it ${Math.ceil((COOL-(Date.now()-H.last))/60e3)} minutes before we do it again.”</p>`;
  else{body+=`<p>“${H.hv?'Same job, same town, they never learn. Want to run it again?':'Here’s one to start with. The Village Hall. Every week the collections sit in a safe in the back office until the bank pickup on Monday: water bills, fines, permits. One night guard, older fella, and one camera.'}”</p><p>“You’ll need three things: a work van nobody looks twice at, a look at the place after dark, and a drill. There’s a road crew working on 52 that leaves a good one in their job box. Grab it and they’ll call the sheriff, so be ready to run. If you want something for the guard, Dan Harmon sells tasers out of the back of his SUV in the Family Dollar lot. Do it quiet and it’s four, five thousand. Bring a friend if you want, you split it.”</p>`;btn='<button id="jgo" class="p">I’m in</button>'}}
 else{body+=`<p>“${prepsDone()?'You’re ready. After ten tonight, take the van and go.':'How’s the prep coming? It’s all on your planning board.'}”</p><p><b>Next:</b> ${heistNext()?.t||''}</p>`;btn='<button id="jre">Start the setup over</button>'}
 $('menub').innerHTML=`<h2>Jeremy</h2>${body}<div class="act">${btn}<button id="jrx"${btn.includes('jgo')?'':' class="p"'}>${btn.includes('jgo')?'Not yet':'Leave'}</button></div>`;$('jrx').onclick=()=>dlg('menu',false);
 if($('jre'))$('jre').onclick=()=>{H.van=0;H.cs=[0,0,0];if(VAN.o&&cars.includes(VAN.o)&&S.car!=VAN.o){world.remove(VAN.o.m);cars.splice(cars.indexOf(VAN.o),1)}VAN.o=null;heistSave();vanSpawn();dlg('menu',false);toast('Setup restarted. There’s a fresh work van in the Vertiv garage. You’ll need new photos too. Keep the drill if you bought one.',5000)};if($('jgo'))$('jgo').onclick=()=>{H.job=1;H.van=0;H.cs=[0,0,0];CR.vh={};heistSave();vanSpawn();if(crewOn())crewEv('start');dlg('menu',false);snd(660,.2);toast('Job’s on. Start with the work van in the Vertiv garage in Ironton. Follow the yellow light.',4500)};snd(220,.15,'triangle',.06);dlg('menu',true)}
// inside the Village Hall
const VS={};
function vhEnter(){S.place='vhall';S.mode='in';room.clear();const w=14,d=12,Hh=3.2,q=new G(),f=tf(0,0,0,0),obs=[],ob=(x,z,hw,hd)=>obs.push([x,z,hw,hd]);
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){const x=-w/2+i,z=-d/2+j;q.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],z>=0?((i+j)%2?'#9a9588':'#a8a395'):'#5d6a78');q.quad([x,Hh,z],[x+1,Hh,z],[x+1,Hh,z+1],[x,Hh,z+1],'#d9d6cc')}
 const wall='#cdc6b3';q.box(f,0,0,-d/2-.1,w,Hh,.2,wall);q.box(f,0,0,d/2+.1,w,Hh,.2,wall);q.box(f,-w/2-.1,0,0,.2,Hh,d,wall);q.box(f,w/2+.1,0,0,.2,Hh,d,wall);
 // partition between lobby and offices, gap in the middle
 for(const s of[-1,1]){q.box(f,s*4.1,0,0,5.8,Hh,.16,wall);ob(s*4.1,0,2.9,.12)}q.box(f,0,2.3,0,2.4,Hh-2.3,.16,wall);
 q.box(f,0,0,d/2-.04,1.9,2.4,.08,'#4a3a2a');for(const x of[-4.5,4.5])q.box(f,x,1,d/2-.02,2,1.3,.05,'#24303a');
 // lobby: service counter, chairs, flag, notice board
 q.box(f,-3.5,0,2.4,5,1.05,.7,'#7a5a3a');q.box(f,-3.5,1.05,2.4,5.1,.05,.8,'#d8d2c4');ob(-3.5,2.4,2.55,.4);
 for(let i=0;i<4;i++){q.box(f,3+i*.9,0,5.2,.6,.45,.6,'#2f4a6b');q.box(f,3+i*.9,.45,5.48,.6,.55,.08,'#2f4a6b')}ob(4.35,5.2,1.8,.35);
 q.box(f,-6.7,0,4.6,.06,2.4,.06,'#c9a227');q.box(f,-6.55,1.7,4.6,.3,.6,.04,'#b5201c');q.box(f,-6.55,1.95,4.6,.3,.08,.05,'#f4f2ec');q.box(f,-6.55,2.15,4.6,.3,.08,.05,'#f4f2ec');
 q.box(f,6.95,1.2,1.8,.05,1,1.6,'#6b4a33');q.box(f,6.92,1.3,1.8,.04,.8,1.4,'#c9a074');
 // junction box by the door, camera in the corner
 q.box(f,6.92,1.1,4.6,.12,.7,.5,'#7d8288');q.box(f,6.85,1.4,4.6,.02,.12,.3,'#f2c400');
 q.box(f,-6.8,2.7,5.7,.3,.25,.3,'#2a2a2a');q.box(f,-6.6,2.66,5.5,.3,.18,.18,'#1a1a1a');
 // offices: desks, filing cabinets, the safe
 for(const[x,z]of[[-5,-2.5],[-2.5,-2.5],[-5,-4.8]]){q.box(f,x,0,z,1.5,.75,.8,'#8a6a45');q.box(f,x,.75,z,1.6,.05,.85,'#6b4a33');q.box(f,x,.8,z-.1,.5,.35,.05,'#1d2733');ob(x,z,.8,.45)}
 for(let i=0;i<3;i++){q.box(f,1.6+i*.6,0,-5.65,.55,1.4,.6,'#7d8288');ob(1.6+i*.6,-5.65,.3,.32)}
 q.box(f,5.4,0,-5.4,1.2,1.4,1,'#2f3337');q.box(f,5.4,.1,-4.88,1,1.2,.04,'#3d4247');q.box(f,5.2,.7,-4.84,.22,.22,.05,'#c9a227');q.box(f,5.75,.6,-4.84,.06,.4,.06,'#888');ob(5.4,-5.4,.65,.55);
 room.add(q.mesh(mat,0,0));room.add(new T.HemisphereLight(0x8090a8,0x2a2a30,.9));for(const[x,z]of[[0,3.5],[-4,-3.5],[4,-3.5]]){const p=new T.PointLight(0xdfe8ff,5,9,1.6);p.position.set(x,Hh-.3,z);room.add(p)}
 // camera sweep cone (visible so players can read it)
 const cone=new T.Mesh(new T.ConeGeometry(2.6,7,20,1,true),new T.MeshBasicMaterial({color:0xff3030,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide}));cone.geometry.translate(0,-3.5,0);cone.geometry.rotateX(-PI/2);const cg=new T.Group();cg.position.set(-6.6,2.6,5.4);cg.add(cone);room.add(cg);
 const g=addFoe(0,-1.5,{x:0,z:-1.5},{gang:{n:'Guard'},yelled:1},true,true);g.st='patrol';g.hg=1;g.guard=false;g.wp=2;giveBaton(g);g.wait=0;g.sg='vh';g.si=0;
 RM={w,d,obs,seats:[],clerk:new T.Object3D(),cx:99,cz:99};Object.assign(VS,{g,cg,cone,cut:0,alarm:0,det:0,cdet:0,loot:0,ring:null,t:0,ex:0});
 world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=d/2-1.1;S.yaw=0;S.pitch=0;
 toast(crewOn()&&crewPeers().some(p=>p.presence.g&&p.presence.g.pl=='vhall')?'You’re in with your crew. Camera in the corner, junction box by the door.':'You’re in. Camera in the corner, junction box by the door. The guard walks the offices.',4200);heistInvite();try{crewVhSync()}catch(e){}}
const GPATH=[[0,1.2],[0,-1.4],[4.2,-3.2],[0,-1.4],[-3.6,-3.6],[0,-1.4]];
function vhTick(dt){const v=VS;if(!v.g)return;v.t+=dt;const g=v.g,PX=S.ix,PZ=S.iz;
 // patrol
 if(g.st=='patrol'){const t=GPATH[g.wp],dx=t[0]-g.x,dz=t[1]-g.z,dd=Math.hypot(dx,dz);if(g.msm){}else if(g.wait>0)g.wait-=dt;else if(dd<.15){g.wp=(g.wp+1)%GPATH.length;g.wait=g.wp%3==0?1.6:.4}else{const sp=1.35*dt;g.x+=dx/dd*Math.min(sp,dd);g.z+=dz/dd*Math.min(sp,dd);g.h=Math.atan2(dx,dz)}
  // vision: in front, in range, not behind the partition
  const ex=PX-g.x,ez=PZ-g.z,ed=Math.hypot(ex,ez),blocked=vhWall(g.x,g.z,PX,PZ);const fwd=(ex*Math.sin(g.h)+ez*Math.cos(g.h))/(ed||1);
  const drilling=v.drilling&&$('heist').style.display=='flex',sees=!drilling&&!blocked&&(ed<6.5&&fwd>.64||ed<1.3);v.det=sees?v.det+dt*(ed<3?2.2:1.2):Math.max(0,v.det-dt*.8);g.m.bang.visible=v.det>.15;if(v.det>=1){vhAlarm('The guard spotted you!');g.st='chase'}}
 else if(g.st!='ko'&&!v.alarm)vhAlarm('The guard hit his radio!');
 // camera sweep
 v.cg.rotation.y=2.36+Math.sin(v.t*.7)*.55;v.cone.visible=!v.cut;
 if(!v.cut&&!v.alarm){const cx=PX+6.6,cz=PZ-5.4,cd=Math.hypot(cx,cz),dir=v.cg.rotation.y,fx=Math.sin(dir),fz=Math.cos(dir),dot=(cx*fx+cz*fz)/(cd||1);const seen=cd<6.5&&dot>.93&&!vhWall(-6.6,5.4,PX,PZ);v.cdet=seen?v.cdet+dt:Math.max(0,v.cdet-dt*.6);if(seen&&v.cdet>.25&&(!v.camNag||v.t-v.camNag>2)){v.camNag=v.t;toast('The camera is on you. Move!',1200);snd(900,.06,'square',.05)}if(v.cdet>=1)vhAlarm('The camera caught you!')}
 if(v.alarm&&(!v.ring||v.t-v.ring>.5)){v.ring=v.t;snd(1250,.22,'square',.05);setTimeout(()=>snd(1000,.22,'square',.05),250)}}
// the wall between the lobby (z>0) and the offices (z<0) runs along z=0, with a doorway where |x|<1.15
function vhWall(ax,az,bx,bz){if((az>0)==(bz>0)||az==bz)return false;const t=az/(az-bz),x0=ax+(bx-ax)*t;return Math.abs(x0)>1.15}
function vhAlarm(why){const v=VS;if(v.alarm)return;v.alarm=1;toast(`${why} ALARM! Grab what you can and get out. The sheriff is coming.`,4500);snd(700,.4,'sawtooth',.08);if(v.g.st=='patrol')v.g.st='chase'}
function vhAction(){const v=VS,x=S.ix,z=S.iz;
 if(!v.cut&&Math.hypot(x-6.5,z-4.6)<1.4)return['Cut the camera feed',()=>{v.cut=1;snd(500,.08,'square',.06);snd(120,.2,'sine',.08);toast('Snip. The camera’s light goes dark.',2400)}];
 if(!v.loot&&Math.hypot(x-5.4,z+4.4)<1.6)return['Drill the safe',drillUI];return null}
function drillUI(){const v=VS;if(!H.drill){toast('You don’t have a drill.',2000);return}
 $('heistb').innerHTML=`<h2>Drill the safe</h2><p>Hold the button (or Space) to drill. Let go before it overheats: a jammed drill shrieks, and the guard will hear it.</p>
 <p style="margin:12px 0 4px;font-weight:800">Progress</p><div style="height:22px;border-radius:8px;background:#ddd;overflow:hidden;box-shadow:inset 0 0 0 2px #14201a"><div id="dp" style="height:100%;width:0;background:#2e8b3e"></div></div>
 <p style="margin:12px 0 4px;font-weight:800">Heat</p><div style="height:22px;border-radius:8px;background:#ddd;overflow:hidden;box-shadow:inset 0 0 0 2px #14201a"><div id="dh" style="height:100%;width:0;background:linear-gradient(90deg,#f2c400,#b3202a)"></div></div>
 <p id="dmsg" style="min-height:28px;font-weight:800;margin:10px 0 0"></p><div class="act"><button id="dgo" class="p" style="touch-action:none;user-select:none">Hold to drill</button><button id="dstop">Stop</button></div>`;
 dlg('heist',true);v.drilling=true;let prog=0,heat=0,hold=false,jam=0,last=performance.now(),done=false,whir=0;const b=$('dgo');
 const on=e=>{e.preventDefault();hold=true},off=()=>{hold=false};b.onpointerdown=on;b.onpointerup=b.onpointerleave=b.onpointercancel=off;
 const kd=e=>{if(e.code=='Space'){e.preventDefault();hold=true}},ku=e=>{if(e.code=='Space')hold=false};addEventListener('keydown',kd);addEventListener('keyup',ku);
 const end=()=>{done=true;v.drilling=false;removeEventListener('keydown',kd);removeEventListener('keyup',ku)};$('dstop').onclick=()=>{end();dlg('heist',false)};
 VS.drillHold=v2=>{hold=v2};
 const tick=now=>{if(done)return;const dt=Math.min(.1,(now-last)/1000);last=now;
  if(jam>0){jam-=dt;heat=Math.max(0,heat-dt*30)}else if(hold){heat+=dt*30;prog+=dt*12;whir+=dt;if(whir>.12){whir=0;snd(180+Math.random()*30,.1,'sawtooth',.03)}if(heat>=100){heat=100;jam=1.6;$('dmsg').textContent='The drill jammed and shrieked!';snd(2400,.6,'sawtooth',.07);if(v.g.st=='patrol'&&Math.random()<.5){vhAlarm('The guard heard the drill!')}}}else heat=Math.max(0,heat-dt*45);
  if(jam<=0&&$('dmsg').textContent.startsWith('The drill'))$('dmsg').textContent='';
  $('dp').style.width=Math.min(100,prog)+'%';$('dh').style.width=heat+'%';
  if(prog>=100){end();H.drill=0;heistSave();const cash=v.alarm?2500+(Math.random()*1001|0):4000+(Math.random()*1001|0);v.loot=cash;S.hLoot=cash;hud();snd(990,.25);snd(1320,.3);
   $('dmsg').style.color='#2e8b3e';$('dmsg').textContent=`The door swings open: ${money(cash)}. Get out and drive it to ${DROP.n}.`;b.textContent='Close';b.onpointerdown=null;b.onclick=()=>dlg('heist',false);$('dstop').style.display='none';return}
  requestAnimationFrame(tick)};requestAnimationFrame(tick)}
function vhExit(){const v=VS;if(!v.g)return;VS.g=null;if(Math.hypot(S.x-VH.op[0],S.z-VH.op[1])>4)return;
 if(v.alarm){S.hw=1;S.hwMark=1;setWanted(3,'The Village Hall alarm is ringing.')}
 else if(S.hLoot&&!S.wanted)invStart(VH.op[0],VH.op[1]);
 if(S.hLoot)setTimeout(()=>toast(`Drive the bag to ${DROP.n}. Follow the yellow light.`,4000),v.alarm?2600:5600)}
function heistPay(){const loot=S.hLoot;S.hLoot=0;const crew=crewOn()?crewPeers():heistCrew(),total=Math.round(loot*(crew.length?1.3:1)),share=Math.floor(total/(1+crew.length));
 if(crew.length){MP.hz={n:Date.now()%1e9,to:crew.map(p=>p.presence.sid),amt:share,from:MP.sid}}
 S.money+=share;H.job=0;H.van=0;H.cs=[0,0,0];H.hv=(H.hv|0)+1;H.last=Date.now();heistSave();save();hud();
 if(VAN.o&&cars.includes(VAN.o)&&S.car!=VAN.o){world.remove(VAN.o.m);cars.splice(cars.indexOf(VAN.o),1)}VAN.o=null;snd(660,.2);setTimeout(()=>snd(990,.3),180);
 $('heistb').innerHTML=`<h2>Job done</h2><p>Jeremy counts it twice in the church lot and hands you your share.</p><div class="row"><b>From the safe</b><span>${money(loot)}</span></div>${crew.length?`<div class="row"><b>Crew bonus (30%)</b><span>+${money(total-loot)}</span></div><div class="row"><b>Split ${crew.length+1} ways with ${crew.map(nameOf).join(', ')}</b><span></span></div>`:''}<div class="row"><b>Your cut</b><span>${money(share)}</span></div><p>“Lay low for a bit. I’ll have the next one when the heat dies down.”</p><div class="act"><button id="hgo" class="p">Nice</button></div>`;dlg('heist',true);$('hgo').onclick=()=>dlg('heist',false)}
// crew: friends near you when you break in get invited; if they're still with you at the drop-off they get a share
function heistInvite(){if(crewOn())return;if(!MP.peers||!MP.peers.size)return;const near=[...MP.peers.values()].filter(p=>p.obj&&p.presence&&p.presence.sid&&Math.hypot(p.obj.x-S.x,p.obj.z-S.z)<45);if(!near.length)return;
 MP.hc={n:Date.now()%1e9,to:near.map(p=>p.presence.sid),from:MP.sid};H.crewIn=near.map(p=>p.presence.sid);toast(`Crew invite sent to ${near.map(nameOf).join(', ')}.`,2600)}
function heistCrew(){if(!H.crewIn||!MP.peers)return[];return[...MP.peers.values()].filter(p=>p.obj&&p.presence&&H.crewIn.includes(p.presence.sid)&&p.presence.hj==MP.sid&&Math.hypot(p.obj.x-S.x,p.obj.z-S.z)<45)}
function heistRecv(p,pr){const nm=nameOf(p);if(p.hS===undefined){p.hS=1;p.hcN=pr.hc?pr.hc.n:null;p.hzN=pr.hz?pr.hz.n:null;return}
 if(pr.hc&&pr.hc.n!==p.hcN){p.hcN=pr.hc.n;if(Array.isArray(pr.hc.to)&&pr.hc.to.includes(MP.sid)){$('menub').innerHTML=`<h2>Crew invite</h2><p>${clean(nm)} is pulling the Village Hall job and wants you in. Stick close: if you’re with them at the drop-off, you split the money (plus a 30% crew bonus).</p><div class="act"><button id="cy" class="p">I’m in</button><button id="cn">No thanks</button></div>`;dlg('menu',true);$('cy').onclick=()=>{MP.hj=pr.hc.from;H.crewOf=pr.hc.from;dlg('menu',false);toast(`You’re in ${clean(nm)}’s crew. Drive, watch their back, and be there at the church lot.`,4000)};$('cn').onclick=()=>dlg('menu',false)}}
 if(pr.hz&&pr.hz.n!==p.hzN){p.hzN=pr.hz.n;if(Array.isArray(pr.hz.to)&&pr.hz.to.includes(MP.sid)&&(H.crewOf==pr.hz.from||crewHas(p))){const amt=Math.max(0,Math.min(6000,+pr.hz.amt||0));S.money+=amt;H.hv=(H.hv|0)+1;H.crewOf=null;MP.hj=null;heistSave();save();hud();snd(990,.3);toast(`${clean(nm)} paid you your cut: ${money(amt)}.`,4500)}}}
// cloud: houses, drill and job progress ride along with the gear
window.__hz={H,VS,VAN,get own(){return OWN},homeBuyUI,jeremyUI,heistUI,vhEnter,liteEnter,drillUI,heistNext,taserHit,CASE,VH,DROP,get wp(){return WP}};
function heistGear(){const q=crewMember()&&CR.saved?CR.saved:H;return{home:OWN,drill:!!q.drill,hv:H.hv|0,prep:{job:q.job?1:0,van:q.van?1:0,cs:q.cs.filter(Boolean).length}}}
function heistCloud(gd,load){if(!gd)return;const home=HOMES[gd.home]?gd.home:null;
 if(load){OWN=home;H.drill=gd.drill?1:0;H.hv=gd.hv|0;const pr=gd.prep||{};if(pr.job){H.job=1;H.van=pr.van?1:0;const n=Math.min(3,pr.cs|0);H.cs=[0,1,2].map(i=>i<n?1:0)}homeSave();heistSave();return}
 if(home!==OWN){OWN=home;homeSave()}
 // a crew member's save carries their own progress, not the crew's, so it must not take the crew's drill away; and a save sent just before the drill was taken can't either
 if(!gd.drill&&H.drill&&!crewMember()&&Date.now()-(H.dSet||0)>20000){H.drill=0;heistSave()}}

// ---- handbrake drifting: smoke and tire squeal while the car is sliding sideways
let dfxT=0,dsqT=0;
function driftFx(o,K,dt,hb){const sl=Math.abs(o.sl),sp=Math.hypot(o.v,o.sl);dfxT-=dt;dsqT-=dt;if((sl<3.2&&!(hb&&sp>7))||sp<6)return;
 if(dsqT<=0){dsqT=.11;snd(720+Math.random()*260,.12,'sawtooth',Math.min(.035,.012+sl*.003))}
 if(dfxT<=0){dfxT=.07;const s=Math.sin(o.h),c=Math.cos(o.h),bx=o.x-s*K.l*.36,bz=o.z-c*K.l*.36;for(const sd of[-1,1])puff(bx+c*sd*K.w*.45,o.y+.25,bz-s*sd*K.w*.45,false)}}
{const b=document.getElementById('hb');if(b){const on=e=>{e.preventDefault();S.hbT=1},off=()=>{S.hbT=0};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)}}

// ---- stamina: blocking costs stamina (not energy); it refills by itself a few seconds after the fight goes quiet
S.st=100;S.stT=99;S.gb=0;
// how hard each attacking weapon hits your guard, and how well your own weapon absorbs it (hidden stats)
const HIT_COST={fists:12,taser:12,knife:16,pipe:22,bat:22,crowbar:22,baton:22,wrench:22};
const GUARD={fists:1,taser:1.2,knife:1.1,pipe:.85,bat:.75,crowbar:.6};
const WNAME={knife:'knife',pipe:'pipe',bat:'bat',crowbar:'crowbar',baton:'baton',wrench:'wrench'};
function stamHit(w){w=w||'fists';const mine=S.weapon=='none'?'fists':S.weapon||'fists';S.stT=0;
 if(mine=='fists'&&WNAME[w]){S.st=0;if(!S.gb){S.gb=1;toast(`Guard broken! Bare hands can’t stop a ${WNAME[w]}. Get a weapon from Family Dollar.`,3200);snd(160,.3,'sawtooth',.08);S.shake=Math.min(.35,(S.shake||0)+.2)}return}
 S.st=Math.max(0,S.st-(HIT_COST[w]||12)*(GUARD[mine]||1));if(S.st<=0&&!S.gb){S.gb=1;toast('Too tired to block! Back off and catch your breath.',2400);snd(160,.3,'sawtooth',.08)}}
// street gang members swing lead pipes
function givePipe(f){f.wpn='pipe';f.dmg=16;const q=new G(),ff=tf(0,0,0,0);q.box(ff,0,-.72,.32,.065,.065,.7,'#6e7276');q.box(ff,0,-.72,.68,.09,.09,.06,'#5a5e62');q.box(ff,0,-.72,-.02,.09,.09,.06,'#5a5e62');f.m.arm.add(q.mesh(mat));return f}
// truck guards and the Village Hall guard carry a black baton
function giveBaton(f){f.wpn='baton';f.dmg=18;const q=new G(),ff=tf(0,0,0,0);q.box(ff,0,-.72,.36,.07,.07,.62,'#1a1a1a');q.box(ff,0,-.73,.04,.09,.09,.16,'#4a4a4a');q.box(ff,0,-.72,.67,.08,.08,.04,'#2c2c2c');f.m.arm.add(q.mesh(mat))}
// hot cash pays out once the sheriff gives up; stars are remembered for 10 minutes so closing the tab doesn't wipe them
let wpT=0,wpDone=false;function hotTick(dt){if(!wpDone){wpDone=true;try{const w=JSON.parse(localStorage.gtaWanted||'null');if(w&&w.w>0&&Date.now()-w.t<600e3){setTimeout(()=>{if(w.hw){S.hw=1;S.hwMark=1}if(w.co)S.crimeOther=1;setWanted(w.w,'You’re still wanted.')},1200)}}catch(e){}}
 wpT+=dt;if(wpT>1){wpT=0;try{localStorage.gtaWanted=JSON.stringify({w:S.wanted|0,t:Date.now(),hw:S.hw?1:0,co:S.crimeOther?1:0})}catch(e){}}
 if(S.hot>0&&!S.wanted&&!S.pendingWanted&&!S.pendHold&&!S.trainHold&&S.mode!='in'&&!(TRK&&TRK.alarmT>0))S.hotC=(S.hotC||0)+dt;else S.hotC=0;if(S.hotC>2.5){S.hotC=0;const c=S.hot;S.hot=0;S.money+=c;save();hud();snd(990,.2);setTimeout(()=>snd(1320,.25),140);toast(`You lost the sheriff. The ${money(c)} is yours.`,3600)}}
function stamTick(dt){S.stT+=dt;if(S.stT>2.5&&S.st<100)S.st=Math.min(100,S.st+22*dt);if(S.gb&&S.st>=30){S.gb=0}
 let b=document.getElementById('stam');if(!b){b=document.createElement('div');b.id='stam';b.style.cssText='position:fixed;left:50%;bottom:calc(max(20px,env(safe-area-inset-bottom)) + 150px);transform:translateX(-50%);width:180px;z-index:6;pointer-events:none;text-align:center;font:800 13px Overpass,Arial,sans-serif;color:#fff;text-shadow:0 1px 3px #000a;transition:opacity .4s';b.innerHTML='<div id="stl">Stamina</div><div style="height:10px;border-radius:5px;background:#0006;overflow:hidden;box-shadow:0 0 0 2px #fff8"><div id="stf" style="height:100%;width:100%;background:#4fc3f7"></div></div>';document.body.append(b)}
 const show=(S.mode=='walk'||S.mode=='in')&&S.st<99.5;b.style.opacity=show?1:0;if(show){const f=document.getElementById('stf');f.style.width=S.st+'%';f.style.background=S.gb?'#e2412f':S.st<25?'#f2b632':'#4fc3f7';document.getElementById('stl').textContent=S.gb?'Too tired to block':'Stamina'}}
// ---- armored truck silent alarm: 30 seconds before the sheriff gets the call (or right away once you start drilling)
function alarmTick(dt){let el=document.getElementById('salarm');const on=TRK&&TRK.alarmT>0;
 if(on){TRK.alarmT-=dt;if(TRK.alarmT<=0){TRK.alarmT=0;setWanted(Math.max(2,S.wanted),'Dispatch got the call. The sheriff is on the way!')}}
 if(!el){el=document.createElement('div');el.id='salarm';el.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 14px);transform:translateX(-50%);z-index:6;pointer-events:none;padding:8px 14px;border-radius:10px;background:#7a1214;color:#fff;font:900 16px Overpass,Arial,sans-serif;box-shadow:0 2px 8px #0006;display:none';document.body.append(el)}
 if(TRK&&TRK.alarmT>0){el.style.display='block';const s=Math.ceil(TRK.alarmT);el.textContent=`Silent alarm · sheriff called in 0:${String(s).padStart(2,'0')}`}else el.style.display='none'}

// ---- car-vs-car collisions use each car's real footprint (a rotated box), not a circle
function carPen(a,Ka,b){const Kb=KINDS[b.k]||KINDS.sedan,dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>((Ka.l+Kb.l)/2+.5)**2)return null;
 const ha=a.h,hb=b.h!=null?b.h:(b.m?b.m.rotation.y:0),A=[[Math.sin(ha),Math.cos(ha),Ka.l/2],[Math.cos(ha),-Math.sin(ha),Ka.w/2]],B=[[Math.sin(hb),Math.cos(hb),Kb.l/2],[Math.cos(hb),-Math.sin(hb),Kb.w/2]];
 let best=1e9,bx=0,bz=0;for(const ax of[A[0],A[1],B[0],B[1]]){const nx=ax[0],nz=ax[1],ra=A[0][2]*Math.abs(A[0][0]*nx+A[0][1]*nz)+A[1][2]*Math.abs(A[1][0]*nx+A[1][1]*nz),rb=B[0][2]*Math.abs(B[0][0]*nx+B[0][1]*nz)+B[1][2]*Math.abs(B[1][0]*nx+B[1][1]*nz),dd=dx*nx+dz*nz,ov=ra+rb-Math.abs(dd);if(ov<=0)return null;if(ov<best){best=ov;const sg=dd<0?-1:1;bx=nx*sg*ov;bz=nz*sg*ov}}return[bx,bz]}

// ---- Vertiv (Ironton): the big plant on South 9th Street. The heist's work van is kept in its maintenance garage.
const VT={x:-1170.9,z:-1069.7,r:.418,W:134,D:137,H:10,n:'Vertiv'};
function vtF(lx,lz){const c=Math.cos(VT.r),s=Math.sin(VT.r);return[VT.x+lx*c+lz*s,VT.z-lx*s+lz*c]}
function vertivBuild(){const{x:CX,z:CZ,r,W,D,H}=VT,y=tri(CX,CZ)+.2,q=new G(),f=tf(CX,y,CZ,r),wall='#d6dadd',roof='#c8ccd0',trim='#9aa2a9';VT.y=y;
 q.box(f,0,-5,0,W+.4,5.05,D+.4,'#8e9296');q.box(f,0,0,0,W,H,D,wall);q.box(f,0,H,0,W+.5,.4,D+.5,trim);q.box(f,0,H+.4,0,W-1,.05,D-1,roof);
 for(let i=-4;i<=4;i++)q.box(f,i*14,H+.45,0,.3,.25,D-4,'#b9bec3');for(let i=0;i<10;i++)q.box(f,-50+(i%5)*24,H+.45,-40+((i/5)|0)*70,4,2,3,'#a7adb2');
 // office front on the east side facing the parking lot, with the red Vertiv sign
 q.box(f,W/2+.6,0,-34,1.2,5.5,40,'#e9ecee');for(let k=0;k<6;k++)q.box(f,W/2+1.25,1.2,-50+k*6.4,.06,2.8,4.6,'#3b5c7a');q.box(f,W/2+1.25,0,-28,.08,2.6,3.6,'#2a3a4a');
 q.box(f,W/2+.04,H-3.6,-34,.12,2.6,18,'#d4172b');
 // loading docks along the south wall, lumber stacks
 for(let i=0;i<7;i++){q.box(f,-48+i*14,0,D/2+.05,4.2,4.4,.12,'#6f7780');q.box(f,-48+i*14,4.6,D/2+.3,5,.3,.8,trim)}
 for(let i=0;i<5;i++)q.box(f,-30+i*9,0,D/2+8,6,1.2+(i%3)*.5,2.4,'#c9a36a');
 world.add(q.mesh(mat));const[ox,oz]=[CX,CZ];addOBB(ox,oz,r,W/2,D/2,y-5,y+H+1);
 {const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#d4172b';x.fillRect(0,0,512,128);x.fillStyle='#fff';x.font='900 92px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('VERTIV',256,68);
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(17.6,2.4),new T.MeshBasicMaterial({map:tx}));const pp=f(W/2+.12,H-2.3,-34);p.position.set(pp[0],pp[1],pp[2]);p.rotation.y=r+PI/2;world.add(p)}
 // parking lot on the east side
 {const C=[vtF(W/2+2,-68),vtF(W/2+40,-68),vtF(W/2+40,40),vtF(W/2+2,40)];ppPoly(C,'#3a3c40',.14,roadMat);for(let k=-64;k<38;k+=3){const a=vtF(W/2+8,k),b=vtF(W/2+16,k),a2=vtF(W/2+26,k),b2=vtF(W/2+34,k);ppStrip([a,b],.12,'#e8e8e0',.17,paintMat);ppStrip([a2,b2],.12,'#e8e8e0',.17,paintMat)}}
 // the maintenance garage, northwest corner of the yard, roll-up door open to the yard
 const gx=-W/2+12,gz=-D/2-14,G2=vtF(gx,gz),gy=Math.max(ground(G2[0],G2[1]),tri(G2[0],G2[1]))+.15;VT.gar={x:G2[0],z:G2[1],y:gy,lx:gx,lz:gz};
 {const g=new G(),ff=tf(G2[0],gy,G2[1],r),gw=16,gd=12,gh=6;g.box(ff,0,-4,0,gw+.4,4.05,gd+.4,'#8e9296');g.box(ff,0,0,0,gw,.12,gd,'#7b7f84');
  g.box(ff,0,0,gd/2,gw,gh,.3,'#c7ccd1');g.box(ff,-gw/2,0,0,.3,gh,gd,'#c7ccd1');g.box(ff,gw/2,0,0,.3,gh,gd,'#c7ccd1');g.box(ff,-gw/2+2,0,-gd/2,4,gh,.3,'#c7ccd1');g.box(ff,gw/2-2,0,-gd/2,4,gh,.3,'#c7ccd1');g.box(ff,0,gh-1.2,-gd/2,gw-8,1.2,.3,'#c7ccd1');
  g.box(ff,0,gh,0,gw+.6,.3,gd+.6,'#7d858c');g.box(ff,0,gh-1.5,-gd/2-.05,gw-8.2,.25,.25,'#555');for(let k=0;k<3;k++)g.box(ff,0,gh-1.2+k*.12,-gd/2+.4,gw-8.4,.1,.6,'#9aa3aa');
  g.box(ff,-gw/2+.8,0,1,1.2,1,4,'#6b4a33');g.box(ff,-gw/2+.8,1,1,1.3,.06,4.1,'#8a8f94');for(let k=0;k<4;k++)g.box(ff,-gw/2+.4,1.6,-.4+k*.9,.1,.6,.5,'#c0181b');g.box(ff,gw/2-1,0,2,1.4,1.8,.8,'#c0181b');
  g.box(ff,0,gh+.3,-gd/2-.1,7,1.1,.12,'#d4172b');world.add(g.mesh(mat));
  addOBB(...vtF(gx,gz+gd/2),r,gw/2,.3,gy-2,gy+gh);addOBB(...vtF(gx-gw/2,gz),r,.3,gd/2,gy-2,gy+gh);addOBB(...vtF(gx+gw/2,gz),r,.3,gd/2,gy-2,gy+gh);addOBB(...vtF(gx-gw/2+2,gz-gd/2),r,2,.3,gy-2,gy+gh);addOBB(...vtF(gx+gw/2-2,gz-gd/2),r,2,.3,gy-2,gy+gh)}
 // the van parks inside, nose out toward the door
 VAN_SPOT.x=G2[0];VAN_SPOT.z=G2[1];VAN_SPOT.h=r+PI}
// three workers in hi-vis vests and hard hats, carrying wrenches. They patrol; if one sees you, they all come at you.
const VWR=[[[-5.6,1.5],[-4.5,4.6],[4.5,4.6],[5.2,-1],[3,-4.6],[-3.5,-4.6],[-5.6,-1.5]],[[-8,-16],[8,-16],[8,-24],[-8,-24]],[[-20,-8],[-20,-30],[-6,-30]]];
const VTS={on:0,w:[],al:0,det:0,t:0};
function giveWrench(f){f.wpn='wrench';f.dmg=15;const q=new G(),ff=tf(0,0,0,0);q.box(ff,0,-.72,.28,.06,.06,.5,'#8b9399');q.box(ff,0,-.72,.56,.16,.06,.1,'#8b9399');q.box(ff,0,-.73,.06,.08,.08,.16,'#c0181b');f.m.arm.add(q.mesh(mat))}
function vtSpawn(){vtClear();const C={shirt:'#d7e335',hat:'#f2f2f2'};for(let i=0;i<3;i++){const p=VWR[i][0],[x,z]=vtW(p),f=addFoe(x,z,{x,z},{gang:{n:'Vertiv worker'},yelled:1},false,false,C);f.st='patrol';f.loot=0;f.hg=0;f.vt=i;f.sg='vt';f.si=i;f.wp=0;f.wait=i==0?Math.random()*12:1+Math.random()*2;giveWrench(f);VTS.w.push(f)}VTS.on=1;VTS.al=0;VTS.det=0;VTS.called=0}
// line of sight: walls and buildings block a worker's view
const LOS_TALL={van:1,pickup:1,suv:1,bus:1,armored:1};
function losClear(ax,az,bx,bz,y){const d=Math.hypot(bx-ax,bz-az);const vs=[];for(const c of cars.concat(traffic,TRK?[TRK]:[])){if(c==S.car||!LOS_TALL[c.k]||c.x==null||(c.m&&c.m.visible===false))continue;const K=KINDS[c.k],r=K.l/2+.5;if(c.x<Math.min(ax,bx)-r||c.x>Math.max(ax,bx)+r||c.z<Math.min(az,bz)-r||c.z>Math.max(az,bz)+r)continue;const h=c.h!=null?c.h:(c.m?c.m.rotation.y:0);vs.push([c.x,c.z,Math.sin(h),Math.cos(h),K.l/2,K.w/2])}
 for(let t=.5;t<d-.4;t+=.35){const k=t/d,x=ax+(bx-ax)*k,z=az+(bz-az)*k;if(hit(x,z,.05,y)[2])return false;for(const[cx,cz,sh,ch,hl,hw]of vs){const dx=x-cx,dz=z-cz,lz=dx*sh+dz*ch,lx=dx*ch-dz*sh;if(Math.abs(lz)<hl&&Math.abs(lx)<hw)return false}}return true}
function vtW(p){const g=VT.gar;return vtF(g.lx+p[0],g.lz+p[1])}
function vtClear(){for(const f of VTS.w)if(FOES.includes(f))foeRemove(f);VTS.w=[];VTS.on=0}
function vtTick(dt){if(!VT.gar)return;const d=Math.hypot(S.x-VT.gar.x,S.z-VT.gar.z),need=H.job&&!H.van&&VAN.o&&(S.car!==VAN.o||d<40);
 if(!VTS.on){if(need&&d<220)vtSpawn();return}
 if(VTS.al&&!VTS.called&&(S.car===VAN.o||d>70)){VTS.called=1;const up=VTS.w.filter(f=>f.st!='ko').length;if(up){toast(`${up>1?'The workers you left standing are':'The worker you left standing is'} calling the sheriff!`,3000);setTimeout(()=>{if(VTS.w.some(f=>f.st!='ko')||!VTS.on){S.hw=1;S.hwMark=1;setWanted(Math.max(1,S.wanted),'Vertiv reported the stolen van. The sheriff is looking for you.')}},4000)}}
 if(!need){if(d>140)vtClear();return}if(d>420){vtClear();return}
 VTS.t+=dt;let seen=0;
 for(const f of VTS.w){if(f.st=='ko')continue;
  if(f.st=='patrol'){const R=VWR[f.vt],t=vtW(R[f.wp]),dx=t[0]-f.x,dz=t[1]-f.z,dd=Math.hypot(dx,dz);const vc=f.vt==0?vtW([0,0]):null,toVan=vc?Math.atan2(vc[0]-f.x,vc[1]-f.z):0;if(f.msm){}else if(f.wait>0){f.wait-=dt;if(f.vt==0&&f.wp==0)f.h=Math.atan2(-Math.cos(VT.r),Math.sin(VT.r))+Math.sin(VTS.t*.5)*.25;else if(f.vt==0)f.h=toVan+Math.sin(VTS.t*1.3)*.45;else f.h+=Math.sin(VTS.t*.8+f.vt)*dt*.6}else if(dd<.3){f.wp=(f.wp+1)%R.length;f.wait=f.vt==0?(f.wp==0?10+Math.random()*4:1+Math.random()*1.5):1.5+Math.random()*2}else{const sp=1.3*dt;f.x+=dx/dd*Math.min(sp,dd);f.z+=dz/dd*Math.min(sp,dd);f.y=ground(f.x,f.z,f.y+1);f.h=Math.atan2(dx,dz);if(f.vt==0){f.scan=(f.scan||0)+dt;if(f.scan%4>2.8)f.h=toVan}}
   const ex=S.x-f.x,ez=S.z-f.z,ed=Math.hypot(ex,ez),fwd=(ex*Math.sin(f.h)+ez*Math.cos(f.h))/(ed||1);if(S.mode!='in'&&(ed<(f.vt==0?11:13)&&fwd>.55||ed<3.5&&fwd>-.2||ed<1.6)&&losClear(f.x,f.z,S.x,S.z,f.y)){seen=Math.max(seen,ed<4?2.2:1.2)}f.m.bang.visible=VTS.det>.15&&ed<12}
  else if(!VTS.al)vtAlarm('One of the workers is fighting you!')}
 VTS.det=seen?VTS.det+dt*seen:Math.max(0,VTS.det-dt*.7);if(VTS.det>=1&&!VTS.al)vtAlarm('A Vertiv worker spotted you!')}
function vtAlarm(why){VTS.al=1;for(const f of VTS.w)if(f.st!='ko'){f.st='chase';f.m.bang.visible=false;f.post={x:VT.gar.x,z:VT.gar.z}}toast(`${why} Fight them off or grab the van and go.`,3600);snd(500,.25,'square',.07);setTimeout(()=>snd(400,.25,'square',.07),220)}

// ---- Grove Motorsports: the red-roofed shop beside Subway sells a street motorcycle and a dirt bike
const BSHOP={x:-158,z:4,bikes:[['moto',2000,'#b3202a',-160.5],['dirt',1200,'#e2570f',-154.5]]};
function bikeMesh(k,c){const q=new G(),f=tf(0,0,0,0),o=new T.Group(),dirt=k=='dirt',wr=dirt?.38:.33,wy=wr,wz=dirt?.72:.78;
 for(const z of[-wz,wz]){q.box(f,0,0,z,.16,wr*2,wr*1.3,'#1a1a1a');q.box(f,0,wr*.35,z,.16,wr*1.3,wr*2,'#1a1a1a');q.box(f,0,wr*.75,z,.18,wr*.5,wr*.5,'#9aa0a6')}
 if(dirt){q.box(f,0,wy+.25,-.1,.26,.3,.9,'#555');q.box(f,0,wy+.55,.05,.34,.28,.7,c);q.box(f,0,wy+.72,-.35,.3,.12,.75,'#1b1b1d');q.box(f,0,wy+.62,wz+.08,.28,.06,.42,c);q.box(f,0,wy+.75,wz-.08,.36,.3,.06,'#f2f2f0');q.box(f,0,wy+.55,-wz-.05,.26,.06,.5,c);q.box(f,0,wy+.05,wz-.1,.06,.85,.06,'#bbb');q.box(f,0,wy+1.0,wz-.2,.8,.05,.05,'#222')}
 else{q.box(f,0,wy+.12,-.05,.3,.3,1.0,'#333');q.box(f,0,wy+.42,.18,.4,.3,.62,c);q.box(f,0,wy+.52,-.4,.34,.12,.7,'#1b1b1d');q.box(f,0,wy+.3,-wz+.15,.3,.2,.4,c);q.box(f,0,wy+.45,wz-.18,.38,.34,.3,c);q.box(f,0,wy+.48,wz-.02,.2,.16,.04,'#fff6c8');q.box(f,0,wy-.05,wz-.12,.06,.75,.06,'#bbb');q.box(f,0,wy+.78,wz-.25,.75,.05,.05,'#222');q.box(f,.2,wy-.12,-.45,.08,.08,.7,'#9aa0a6')}
 o.add(q.mesh(mat));
 const r=new G(),y=wy+.62;r.box(f,0,y,-.3,.42,.6,.26,'#2b4a7a');r.box(f,0,y+.6,-.22,.26,.28,.26,'#e7bd9b');r.box(f,0,y+.84,-.22,.3,.2,.3,'#202020');for(const s of[-1,1]){r.box(f,s*.24,y+.3,.0,.1,.1,.5,'#2b4a7a');r.box(f,s*.17,y-.22,-.15,.12,.18,.4,'#3b4658');r.box(f,s*.2,y-.55,0,.12,.4,.12,'#3b4658')}
 const rm=r.mesh(mat);rm.userData.y=y;o.add(rm);o.rider=rm;return o}
function bikeShop(){const q=new G(),pv=new G(),A=[-163.8,4,-150.7,15.2],B=[-171.6,12.5,-158.5,25.3];
 let y0=1e9;for(const[a,b,c,d]of[A,B])for(const x of[a,c])for(const z of[b,d])y0=Math.min(y0,tri(x,z));y0-=.25;
 const blk=([a,b,c,d],h)=>{const cx=(a+c)/2,cz=(b+d)/2,w=c-a,dd=d-b,f=tf(cx,y0,cz,0);q.box(f,0,-2,0,w,h+2,dd,'#d8d2c4','#55575a');q.box(f,0,h,0,w+.6,.2,dd+.6,'#b23a30');{const X0=a-.5,X1=c+.5,Z0=b-.5,Z1=d+.5,Y=y0+h+.2,R=2.1,alongX=w>=dd*1.0&&dd<12;if(alongX){const zm=(Z0+Z1)/2;q.tri([X0,Y,Z0],[X1,Y,Z0],[X1,Y+R,zm],'#c8453a');q.tri([X0,Y,Z0],[X1,Y+R,zm],[X0,Y+R,zm],'#c8453a');q.tri([X1,Y,Z1],[X0,Y,Z1],[X0,Y+R,zm],'#b83c32');q.tri([X1,Y,Z1],[X0,Y+R,zm],[X1,Y+R,zm],'#b83c32');q.tri([X0,Y,Z1],[X0,Y,Z0],[X0,Y+R,zm],'#d8d2c4');q.tri([X1,Y,Z0],[X1,Y,Z1],[X1,Y+R,zm],'#d8d2c4')}else{const xm=(X0+X1)/2;q.tri([X0,Y,Z1],[X0,Y,Z0],[xm,Y+R,Z0],'#c8453a');q.tri([X0,Y,Z1],[xm,Y+R,Z0],[xm,Y+R,Z1],'#c8453a');q.tri([X1,Y,Z0],[X1,Y,Z1],[xm,Y+R,Z1],'#b83c32');q.tri([X1,Y,Z0],[xm,Y+R,Z1],[xm,Y+R,Z0],'#b83c32');q.tri([X0,Y,Z0],[X1,Y,Z0],[xm,Y+R,Z0],'#d8d2c4');q.tri([X1,Y,Z1],[X0,Y,Z1],[xm,Y+R,Z1],'#d8d2c4')}}addOBB(cx,cz,0,w/2,dd/2,y0-3,y0+h+1)};
 blk(A,4.4);blk(B,4);
 // roll-up bay door and windows facing the lot
 const fA=tf(-157.2,y0,4,0);fA&&0;const F=tf(0,y0,0,0);
 q.box(F,-155,0,3.95,5,3.4,.1,'#9aa0a6');for(let i=0;i<7;i++)q.box(F,-155,.4+i*.45,3.88,5,.05,.04,'#7d8389');
 q.box(F,-161.2,1,3.95,3.2,1.6,.1,'#33424c');q.box(F,-168,1,12.45,3,1.6,.1,'#33424c');q.box(F,-165.6,0,12.45,1.1,2.3,.1,'#5a3d2b');
 sign(world,'GROVE MOTORSPORTS',-157.2,y0+3.95,3.85,PI,9,1,{bg:'#b23a30',fg:'#fff',em:.3});
 // paved apron out front
 drape(pv,[-172,-7,-148,-7,-148,4.2,-172,4.2],'#5d5d5f',.06);world.add(pv.mesh(areaMat,0));
 world.add(q.mesh(mat));
 BSHOP.y0=y0;BSHOP.bikes.forEach((b,i)=>bikeStock(i));
 ents.push&&0}
function bikeStock(i){const[k,price,col,x]=BSHOP.bikes[i],z=-3.2,o=addCar(k,col,x,z,PI,0);o.forSale=1;o.price=price;o.bs={i,px:-157,pz:-5};
 const L=['$'+price.toLocaleString(),KINDS[k].n.toUpperCase()];o.tag=sign(world,L,0,0,0,0,1.6,.8,{bg:'#fff',fg:'#14201a',em:.4});o.tag.position.set(x,o.y+1.75,z);o.tag.rotation.y=PI;o.tagBack=sign(world,L,0,0,0,0,1.6,.8,{bg:'#fff',fg:'#14201a',em:.4});o.tagBack.position.set(x,o.y+1.75,z);return o}
function bikeTick(){for(const c of cars)if(c.m.rider){if(c==S.car){const k=fitStr()+MP.col;if(c.m.riderK!==k){riderFit(c.m,fitMine());c.m.riderK=k}}c.m.rider.visible=c==S.car}}
// ---- US 52 work zone: the road crew's job box holds the heavy-duty drill for the Village Hall job
const WZ={x:-405,z:136,dx:-.31,dz:-.95,crew:[],on:0,al:0,t:0};WZ.r=Math.atan2(WZ.dx,WZ.dz);
function wzP(a,o){return[WZ.x+WZ.dx*a+(-WZ.dz)*o,WZ.z+WZ.dz*a+WZ.dx*o]} // a along the road, o out to the east shoulder
function wzBuild(){const q=new G(),put=(a,o,fn)=>{const[x,z]=wzP(a,o),y=tri(x,z);fn(tf(x,y,z,WZ.r),x,y,z)};
 // orange barrels along the shoulder edge
 for(let a=-26;a<=26;a+=4)put(a,7.6,f=>{q.box(f,0,0,0,.62,.95,.62,'#e2570f');q.box(f,0,.22,0,.64,.12,.64,'#f4f2ec');q.box(f,0,.55,0,.64,.12,.64,'#f4f2ec');q.box(f,0,-.05,0,.8,.08,.8,'#222')});
 // ROAD WORK AHEAD signs at both ends
 for(const a of[-42,42])put(a,8.6,(f,x,y,z)=>{q.box(f,-.5,0,0,.08,1.6,.08,'#ccc');q.box(f,.5,0,0,.08,1.6,.08,'#ccc');for(const s of[1,-1]){const m=sign(world,['ROAD','WORK','AHEAD'],x,y+2.1,z,WZ.r+(a>0?0:PI)+(s<0?PI:0),1.5,1.5,{bg:'#f28c18',fg:'#111',em:.25});m.rotation.z=PI/4;m.rotation.z=0;}});
 // crew pickup
 put(6,10.6,(f,x,y,z)=>{const m=carMesh('pickup','#ecebe6');m.position.set(x,y+.06,z);m.rotation.y=WZ.r;world.add(m);addOBB(x,z,WZ.r,1,2.7,y-2,y+3);const lb=new G();lb.box(tf(0,0,0,0),0,1.42,-.1,1.2,.14,.3,'#f2a900');const l=lb.mesh(mat);l.position.copy(m.position);l.rotation.y=WZ.r;world.add(l)});
 // job box with the drill on top
 put(-4,11.6,(f,x,y,z)=>{q.box(f,0,0,0,1.7,1.05,.95,'#f2a900');q.box(f,0,1.05,0,1.75,.08,1,'#c98400');q.box(f,0,.6,-.49,.3,.2,.04,'#333');addOBB(x,z,WZ.r,.85,.5,y-1,y+1.1);
  const d=new G(),g=tf(0,0,0,0);d.box(g,0,0,0,.42,.22,.16,'#f2c200');d.box(g,-.1,-.22,0,.12,.24,.14,'#1b1b1d');d.box(g,.27,.02,0,.16,.07,.07,'#888');d.box(g,-.05,.05,-.1,.08,.08,.04,'#1b1b1d');const dm=d.mesh(mat);dm.position.set(x,y+1.32,z);dm.rotation.y=WZ.r+.5;world.add(dm);WZ.drill=dm;WZ.box={x,z}});
 // light tower
 put(-15,11,f=>{q.box(f,0,0,0,1.4,.8,2.4,'#f2c200');q.box(f,0,.8,0,.14,5.2,.14,'#9aa0a6');q.box(f,0,5.8,0,1.8,.7,.2,'#333');for(const x of[-.5,.5])q.box(f,x,5.9,.11,.6,.4,.02,'#fff6c8')});
 // mini excavator and a gravel pile
 put(17,11.5,f=>{q.box(f,-.6,0,0,.45,.5,2.4,'#222');q.box(f,.6,0,0,.45,.5,2.4,'#222');q.box(f,0,.5,0,1.6,1.1,1.8,'#f2a900');q.box(f,.35,1.6,-.2,.8,1,1,'#2b3a42');q.box(f,-.4,1.2,1.2,.2,.2,1.6,'#f2a900');q.box(f,-.4,.4,2.1,.5,.4,.5,'#444')});
 put(21,12.2,f=>{q.box(f,0,0,0,3,.5,2.4,'#8b8378');q.box(f,0,.5,0,2,.5,1.6,'#958d82');q.box(f,0,1,0,1,.35,.8,'#9e968b')});
 world.add(q.mesh(mat))}
function giveHammer(f){f.wpn='hammer';f.dmg=14;const q=new G(),ff=tf(0,0,0,0);q.box(ff,0,-.72,.24,.05,.05,.42,'#8a5a33');q.box(ff,0,-.72,.47,.2,.1,.1,'#555');f.m.arm.add(q.mesh(mat))}
const WZC=[[-2,10,2.4],[10,12.6,-1.2],[-10,9.4,.9]];
function wzSpawn(){wzClear();const C={shirt:'#f26a10',hat:'#f4f2ec'};for(const[a,o,h]of WZC){const[x,z]=wzP(a,o),f=addFoe(x,z,{x,z},{gang:{n:'Road crew'},yelled:1},false,false,C);f.st='patrol';f.loot=0;f.hg=0;f.h=WZ.r+h;f.h0=f.h;foePlace(f);giveHammer(f);f.sg='wz';f.si=WZ.crew.length;WZ.crew.push(f)}WZ.on=1;WZ.al=0}
function wzClear(){for(const f of WZ.crew)if(FOES.includes(f))foeRemove(f);WZ.crew=[];WZ.on=0}
function wzAngry(why){if(WZ.al)return;WZ.al=1;for(const f of WZ.crew)if(f.st!='ko'){f.st='chase';f.post={x:WZ.box.x,z:WZ.box.z}}if(why)toast(why,3200)}
function wzTick(dt){if(!WZ.box)return;if(WZ.drill)WZ.drill.visible=!!(H.job&&!H.drill);
 const d=Math.hypot(S.x-WZ.box.x,S.z-WZ.box.z);if(!WZ.on){if(d<230)wzSpawn();return}if(d>320){wzClear();return}
 WZ.t+=dt;for(const f of WZ.crew){if(f.st=='patrol'){if(!f.msm){f.h=f.h0+Math.sin(WZ.t*.5+f.h0)*.5;foePlace(f)}if(f.hp<f.max)wzAngry('The road crew comes at you with hammers!')}}}
function wzOffer(){if(!WZ.box||!H.job||H.drill||Math.hypot(S.x-WZ.box.x,S.z-WZ.box.z)>2.6)return null;
 return['Steal the drill',()=>{H.drill=1;H.dhot=1;heistSave();snd(520,.12);S.hw=1;S.hwMark=1;setWanted(Math.max(1,S.wanted),'“Hey! That’s our drill!” The road crew called it in.');wzAngry();setTimeout(()=>toast('Lose the sheriff to keep the drill. Get busted and it’s gone.',3600),2400);hud()}]}
// ---- Mission music: looping tracks from Pixabay Music (free for use in games).
// The Realist's Ty job: "Secret Spy Operation Background Music for Stealth Missions" by DesiFreeMusic while tailing, then "Hip Hop - Stealth" by AntipodeanWriter from the meet on.
// Setups: "Night Investigation (True Crime)" by leberch. The break-in: "Grey Colors (Tension Crime)" by leberch, from 10 PM once the preps are done until the payout.
// DESCO job: setups use "Night Investigation" too. Heading to the bank once the setups are done: "Action in Suspense" by Sonican (Pixabay).
// From the hold-up through the chase and the plane until the success screen is closed: "Jessica Circuit" by Colorcast (CC BY 4.0, Free Music Archive; the Flick FM file).
// The Realist's river job: "Gangster Hip-Hop Beat" by Tunetank, from the fight through the chase and the boss.
// HMG evens out how loud each file is mastered (measured in LUFS) so every mission track plays at the same level (about -14 LUFS before the music volume).
const HM={want:(()=>{try{return localStorage.gtaHMus!='0'}catch(e){return true}})(),cur:null,buf:{},loading:{},src:null,g:null,out:null,chk:0,vol:.105};
const HMF={setup:'music/setup.mp3?v=2',heist:'music/heist.mp3?v=2',boss:'music/boss.mp3',rat1:'music/rat1.mp3',rat2:'music/rat2.mp3',approach:'music/approach.mp3',desco:'radio/flick11.mp3'},HMG={setup:1.88,heist:1.03,boss:.58,rat1:1.09,rat2:1.08,approach:.83,desco:1.2};
function hmLoad(k){if(HM.buf[k]||HM.loading[k])return;HM.loading[k]=1;fetch(HMF[k]).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(d=>{HM.buf[k]=d;HM.loading[k]=0;if(HM.cur==k&&!HM.src)hmPlay(k)}).catch(()=>{HM.loading[k]=0})}
function hmPlay(k){const b=HM.buf[k];if(!b)return hmLoad(k);const A=AC,now=A.currentTime;if(!HM.out){HM.out=A.createGain();HM.out.gain.value=1;HM.out.connect(A.destination)}
 const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(HM.vol*(HMG[k]||1),now+2);s.connect(g).connect(HM.out);s.start(now);HM.src=s;HM.g=g}
function hmStopCur(fade=1.5){if(!HM.src)return;const A=AC,now=A.currentTime,s=HM.src,g=HM.g;g.gain.cancelScheduledValues(now);g.gain.setValueAtTime(g.gain.value,now);g.gain.linearRampToValueAtTime(0,now+fade);try{s.stop(now+fade+.05)}catch(e){}HM.src=null;HM.g=null}
function hmSet(k){if(k==HM.cur)return;if(!AC){if(!k)return;audio();if(!AC)return}try{AC.resume()}catch(e){}hmStopCur();HM.cur=k;if(k)hmPlay(k)}
function hmPhase(){try{if(S.mode=='title'||!HM.want)return null;if(typeof BF!='undefined'&&BF.on)return'heist';if(S.place=='pd'&&S.mode=='in')return PDV.alarm?'boss':'rat1';if(REAL.m==9&&CORN.st=='hold')return'boss';
 if(REAL.m==3&&RV.on&&!S.rchain&&(RV.st=='fight'||RV.st=='flee'||RV.st=='boss'))return'boss';
 if(REAL.m==5&&RAT.ty){if(RAT.met&&['meet','saw','choice','run','bolt'].includes(RAT.st))return'rat2';if(!RAT.met&&(RAT.st=='walk'||RAT.st=='run'))return'rat1'}
 {const d=dsMusic();if(d)return d}
 if(S.place=='vhall'||S.hLoot>0)return'heist';if(!H.job){const s=bhS();if(s&&s.job&&!bhReady(s)){const n=bhNext(),near=n&&Math.hypot(n.x-S.x,n.z-S.z)<350;return(near||S.hw||(MAR.boat&&S.car===MAR.boat)||(BG.on&&s.sc.includes(0)&&dusk()&&Math.hypot(BG.x-S.x,BG.z-S.z)<400))?'setup':null}return null}
 if(prepsDone()&&!H.dhot)return night()?'heist':null;
 const n=heistNext(),near=n&&Math.hypot(n.x-S.x,n.z-S.z)<350;
 if(!H.van)return(near||(S.car&&S.car.wv)||S.hw)?'setup':null;
 if(H.cs.includes(0))return near?'setup':null;
 return(near||S.hw||H.dhot)?'setup':null}catch(e){return null}}
function hmUpdate(dt){HM.chk-=dt;if(HM.chk>0)return;HM.chk=.5;const k=hmPhase();if(k)hmLoad(k);if(k!=HM.cur)hmSet(k)}
function hmBtn(){const b=$('hmb');if(b)b.textContent=HM.want?'♫ Heist music: on · tap to turn off':'♫ Heist music: off · tap to turn on'}
(()=>{const m=$('pvpb')||$('mutes');if(!m)return;const b=document.createElement('button');b.id='hmb';b.type='button';b.style.cssText='margin-top:8px;width:100%;min-height:42px;border-radius:9px;font-weight:800;background:#e6eef7;color:#173a63;box-shadow:inset 0 0 0 2px #173a63';b.onclick=()=>{HM.want=!HM.want;try{localStorage.gtaHMus=HM.want?'1':'0'}catch(e){}if(!HM.want)hmSet(null);hmBtn()};m.insertAdjacentElement('afterend',b);hmBtn()})();
// ---- other players: fists or weapon in hand, a punch lunge, and a health bar while PvP is on
const PW_COL={fists:null,pipe:'#9aa0a4',bat:'#b8844a',crowbar:'#5b6268',knife:'#e4e8ec',taser:'#f2c200',none:null};
function pvpBarTex(o,hp){if(!o.hbC){o.hbC=document.createElement('canvas');o.hbC.width=128;o.hbC.height=18;o.hbT=new T.CanvasTexture(o.hbC);o.hbT.colorSpace=T.SRGBColorSpace;o.hb=new T.Sprite(new T.SpriteMaterial({map:o.hbT,depthTest:false,transparent:true,fog:false}));o.hb.scale.set(1.3,.18,1);o.hb.renderOrder=9;o.g.add(o.hb)}
 const x=o.hbC.getContext('2d'),w=Math.max(0,Math.min(100,hp))/100;x.clearRect(0,0,128,18);x.fillStyle='#000a';x.fillRect(0,0,128,18);x.fillStyle=hp>60?'#3fbf5f':hp>30?'#f2b632':'#e2412f';x.fillRect(3,3,122*w,12);o.hbT.needsUpdate=true}
function pvpVisual(p,o,pr){const g=pr.g||{},walk=g.m=='w',w=typeof pr.w=='string'?pr.w:'none',hp=typeof pr.hp=='number'?pr.hp:100;
 // health bar
 const showBar=walk&&!!pr.pv;if(showBar&&o.hbV!==Math.round(hp))pvpBarTex(o,hp),o.hbV=Math.round(hp);if(o.hb){o.hb.visible=showBar;o.hb.position.y=o.lb.position.y-.42}
 // hands
 if(o.hw!==w){o.hw=w;if(o.hands)o.g.remove(o.hands);o.hands=null;if(w!='none'&&WEAPONS[w]){const q=new G(),f=tf(0,0,0,0),sk='#e7bd9b';q.box(f,-.2,1.12,.32,.13,.13,.13,sk);q.box(f,.2,1.12,.32,.13,.13,.13,sk);const c=PW_COL[w];
   if(c){if(w=='knife')q.box(f,.2,1.2,.48,.05,.05,.3,c);else if(w=='taser')q.box(f,.2,1.18,.44,.09,.12,.22,c);else q.box(f,.2,1.12,.38,.07,.07,w=='bat'?.9:.75,c)}
   o.hands=new T.Group();o.hands.add(q.mesh(mat));o.g.add(o.hands)}}
 if(o.hands){o.hands.visible=walk;o.hands.rotation.y=o.h+PI;const h=pr.hit,n=h?h.n:null;if(n!==o.swN){if(o.swN!==undefined&&n!=null)o.swT=performance.now();o.swN=n}const t=(performance.now()-(o.swT||0))/1000,l=t<.25?Math.sin(t/.25*PI)*.35:0;o.hands.position.set(-Math.sin(o.h)*l,0,-Math.cos(o.h)*l)}}
// a pedestrian you hit goes down, same as when a car clips them
function pedPunch(W,PX,PZ){const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);let best=null,bd=W.range+.3;for(const a of peds){if(a.kd||a.x==null)continue;const dx=a.x-PX,dz=a.z-PZ,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx+dz*fz)/(d||1)>W.cone){bd=d;best=a}}
 if(!best)return false;const a=best,sp=W.taser?2:W.dmg/4,side=Math.random()<.5?-1:1;a.kd={t:0,vx:fx*sp+fz*side*.6,vz:fz*sp-fx*side*.6,vy:2+sp*.15,spin:-(3+sp*.3),roll:(rnd()-.5)*4,b:0,down:0};a.kx=a.x;a.kz=a.z;a.ky=a.m.position.y;a.m.rotation.y=Math.atan2(-fx,-fz);
 snd(W.sound||120,.16,'square',.14);snd(60,.18,'sine',.22);if(!S.wanted&&Math.random()<.5)setTimeout(()=>setWanted(1,'Someone called it in.'),1500);return true}
// ---- other players inside the same building show up in the room
function roomPeer(p,o,g,nm,dt){const show=g.m=='i'&&S.mode=='in'&&!!g.pl&&g.pl===plKey()&&typeof g.ix=='number'&&typeof g.iz=='number';
 if(!show){if(o.rg)o.rg.visible=false;return}
 if(!o.rg||o.rgNm!==nm+(p.presence.who&&p.presence.who.f||'')){if(o.rg&&o.rg.parent)o.rg.parent.remove(o.rg);const who=p.presence.who,col=typeof who?.c=='string'&&/^#[0-9a-f]{6}$/i.test(who.c)?who.c:'#2b6cb0';o.rg=new T.Group();o.rg.add(fitBody(fitParse(who&&who.f,col)));const lb=label(nm,'#00693e');lb.position.y=2.1;lb.scale.multiplyScalar(.6);o.rg.add(lb);o.rgNm=nm+(p.presence.who&&p.presence.who.f||'');o.rx=g.ix;o.rz=g.iz}
 if(o.rg.parent!==room)room.add(o.rg);o.rg.visible=true;const k=Math.min(1,dt*10);o.rx=lerp(o.rx,g.ix,k);o.rz=lerp(o.rz,g.iz,k);o.rg.position.set(o.rx,0,o.rz);o.rg.children[0].rotation.y=g.h+PI}
// ---- sound: other players' engines you can hear, and a very quiet outdoor ambience
const PENG=new Map();
function peerEngines(dt){if(!AC||S.mode=='title')return;const list=[];
 for(const[id,p]of MP.peers){const g=p.presence&&p.presence.g,o=p.obj;if(!g||!o||g.m!='d'||!o.car)continue;const d=Math.hypot(o.x-S.x,o.z-S.z);if(d<95)list.push([d,id,o,g])}
 list.sort((a,b)=>a[0]-b[0]);const keep=new Set(list.slice(0,4).map(l=>l[1]));
 for(const[id,e]of PENG)if(!keep.has(id)){e.g.gain.setTargetAtTime(0,AC.currentTime,.1);try{e.o.stop(AC.currentTime+.4)}catch(_){}PENG.delete(id)}
 const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw),rx=-fz,rz=fx,muffle=S.mode=='in'?.25:1;
 for(const[d,id,o,g]of list.slice(0,4)){let e=PENG.get(id);if(!e){const osc=AC.createOscillator(),lp=AC.createBiquadFilter(),gn=AC.createGain(),pan=AC.createStereoPanner?AC.createStereoPanner():null;osc.type='sawtooth';lp.frequency.value=320;gn.gain.value=0;osc.connect(lp).connect(gn);if(pan)gn.connect(pan).connect(AC.destination);else gn.connect(AC.destination);osc.start();e={o:osc,g:gn,p:pan};PENG.set(id,e)}
  const sp=Math.min(70,Math.hypot(+g.vx||0,+g.vz||0)),f=1-d/95,v=.032*f*f*muffle;e.g.gain.setTargetAtTime(v,AC.currentTime,.08);e.o.frequency.setTargetAtTime(42+sp*3.4,AC.currentTime,.1);
  if(e.p){const dx=o.x-S.x,dz=o.z-S.z,l=d||1;e.p.pan.setTargetAtTime(clamp((dx*rx+dz*rz)/l,-1,1)*.8,AC.currentTime,.08)}}}
const AMB={on:0,wg:null,t:0,nextBird:3,nextCr:4,crN:0};
function ambTick(dt){if(!AC||S.mode=='title')return;const A=AC;
 if(!AMB.on){AMB.on=1;const len=A.sampleRate*4,b=A.createBuffer(1,len,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=l*.985+(Math.random()*2-1)*.015;d[i]=l*6}
  const s=A.createBufferSource();s.buffer=b;s.loop=true;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;AMB.wlp=lp;AMB.wg=A.createGain();AMB.wg.gain.value=0;s.connect(lp).connect(AMB.wg).connect(A.destination);s.start()}
 const inside=S.mode=='in',night=S.t>=20.5||S.t<5.5,wp=typeof WX!='undefined'&&WX.p,windV=(inside?.004:.012)*(0.75+Math.sin(performance.now()*.00021)*.25)*(1+(wp?wp.dk*1.6:0));AMB.wg.gain.setTargetAtTime(windV,A.currentTime,.6);AMB.wlp.frequency.setTargetAtTime(inside?220:500,A.currentTime,.5);
 if(inside)return;AMB.t+=dt;
 if(!night&&S.t>5.8&&S.t<19.5&&!(wp&&wp.rain+wp.snow>.2)&&AMB.t>AMB.nextBird){AMB.t=0;AMB.nextBird=7+Math.random()*10;const t=A.currentTime,n=2+Math.floor(Math.random()*3),base=2400+Math.random()*1400;for(let i=0;i<n;i++){const o=A.createOscillator(),g=A.createGain(),t0=t+i*(.11+Math.random()*.06);o.type='sine';o.frequency.setValueAtTime(base,t0);o.frequency.exponentialRampToValueAtTime(base*(1.25+Math.random()*.3),t0+.08);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.0042,t0+.02);g.gain.exponentialRampToValueAtTime(.0004,t0+.1);o.connect(g).connect(A.destination);o.start(t0);o.stop(t0+.12)}}
 if(night&&!(wp&&wp.rain+wp.snow>.2)){AMB.nextCr-=dt;if(AMB.nextCr<=0){if(AMB.crN>0){AMB.crN--;AMB.nextCr=.9+Math.random()*.6}else{AMB.crN=1+Math.floor(Math.random()*3);AMB.nextCr=8+Math.random()*10}const t=A.currentTime,f=3600+Math.random()*250;for(let i=0;i<3;i++){const o=A.createOscillator(),g=A.createGain(),t0=t+i*.055;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.0007,t0+.012);g.gain.exponentialRampToValueAtTime(.00006,t0+.045);o.connect(g).connect(A.destination);o.start(t0);o.stop(t0+.05)}}}}
// ---- BNW L30: an original late-80s European compact sports coupe. Boxy three-box body, sharp beltline creases,
// shark-nose front with a wide black grille and quad round headlights, flared arches, trunk lip spoiler, mesh-style alloys.
function bnwMesh(c){const q=new G(),W=new G(),Hl=new G(),f=tf(0,0,0,0),o=new T.Group(),{w,l}=KINDS.bnw,hw=w/2,
  dark='#121315',trim='#24262a',rub='#1a1b1d',chrome='#d4d8dc',glass='#1c2830',crease=new T.Color(c).multiplyScalar(.78).getStyle(),lit=new T.Color(c).lerp(new T.Color('#ffffff'),.12).getStyle();
 const Z0=-l/2,Z1=l/2,BL=.76,SILL=.27;
 // lower body, side profile split by two crisp creases: sill -> lower crease (slight tumble-in) -> beltline crease -> shoulder
 const XS=[[-hw+.05,SILL],[-hw,.47],[-hw+.01,BL-.06],[-hw+.05,BL],[hw-.05,BL],[hw-.01,BL-.06],[hw,.47],[hw-.05,SILL]];
 const STN=[[Z0,.97,0],[Z0+.12,1,0],[Z1-.3,1,0],[Z1-.08,.985,.02]];// z, width scale, hood drop toward the nose
 const SEC=STN.map(([z,s,dr])=>XS.map(([x,y])=>[x*s,y>BL-.07?y-dr:y,z]));
 for(let i=0;i<SEC.length-1;i++)for(let j=0;j<XS.length-1;j++){const k=j==1||j==5?crease:j==0||j==6?c:j==3?(i==0?c:c):c;q.quad(SEC[i][j],SEC[i+1][j],SEC[i+1][j+1],SEC[i][j+1],k)}
 // rear panel and the forward-leaning shark-nose front face
 {const R=SEC[0];q.quad(R[0],R[7],R[4],R[3],c);q.quad(R[0],R[3],R[2],R[1],c);q.quad(R[7],R[6],R[5],R[4],c)}
 const NZ=Z1-.08,NT=NZ+.07;// nose top sits ahead of its bottom: slight forward slope
 {const F=SEC[3].map(([x,y,z])=>[x,y,z+(y-SILL)/(BL-SILL)*(NT-NZ)]);q.quad(SEC[3][0],SEC[3][1],F[1],F[0],c);q.quad(SEC[3][7],F[7],F[6],SEC[3][6],c);
  for(let j=1;j<6;j++)if(j!=3)q.quad(SEC[3][j],SEC[3][j+1],F[j+1],F[j],c);q.quad(SEC[3][3],SEC[3][4],F[4],F[3],c);
  // front face panel (painted header strip above the grille)
  const yb=SILL,yt=BL-.02,zb=NZ+.002,zt=NT+.002;q.quad([hw-.06,yb,zb],[-hw+.06,yb,zb],[-hw+.06,yt,zt],[hw-.06,yt,zt],c)}
 const fz=y=>NZ+.006+(y-SILL)/(BL-SILL)*(NT-NZ);// z on the nose face at height y
 // wide black horizontal grille band with slats, quad round headlights set into it
 {const y0=.47,y1=.69;q.quad([hw-.07,y0,fz(y0)+.004],[-hw+.07,y0,fz(y0)+.004],[-hw+.07,y1,fz(y1)+.004],[hw-.07,y1,fz(y1)+.004],dark);
    }
 const lampG=new T.CylinderGeometry(.085,.085,.04,8),lampM=new T.MeshBasicMaterial({color:0xf6f9ff}),ringG=new T.TorusGeometry(.092,.014,6,20),ringM=new T.MeshLambertMaterial({color:0xcfd3d7});
 for(const s of[-1,1])for(const xo of[.62,.43]){const y=.58,x=s*xo*hw/.88*.88,z=fz(y)+.02;const L=new T.Mesh(lampG,lampM);L.rotation.x=PI/2-.12;L.position.set(x,y,z);o.add(L);}
 // front bumper: chunky black with a thin bright insert, amber indicators, chin spoiler
 q.box(f,0,.3,Z1+.02,w-.04,.15,.16,rub);for(const s of[-1,1]){q.box(f,s*(hw-.04),.3,Z1-.12,.06,.15,.36,rub);Hl.box(f,s*(hw-.26),.32,Z1+.105,.2,.06,.012,'#ff9a1f')}
 q.box(f,0,.2,Z1+.03,w-.2,.08,.12,dark);
 // hood: power-dome creases and a cowl strip ahead of the windshield
 
 // greenhouse: upright windshield, flat roof, short rear window over a long flat trunk
 const WB=[.92,BL],WT=[.36,1.3],RT=[-.62,1.3],RB=[-1.12,BL+.02],xb=hw-.1,xt=hw-.2;
 const P=(s,zz,yy,x)=>[s*x,yy,zz];
 W.quad(P(1,WB[0],WB[1],xb),P(-1,WB[0],WB[1],xb),P(-1,WT[0],WT[1],xt),P(1,WT[0],WT[1],xt),glass);// windshield
 q.quad(P(1,WT[0],WT[1],xt),P(-1,WT[0],WT[1],xt),P(-1,RT[0],RT[1],xt),P(1,RT[0],RT[1],xt),c);// roof
 W.quad(P(-1,RB[0],RB[1],xb),P(1,RB[0],RB[1],xb),P(1,RT[0],RT[1],xt),P(-1,RT[0],RT[1],xt),glass);// rear window
 for(const s of[-1,1]){const a=P(s,WB[0],WB[1],xb),b=P(s,WT[0],WT[1],xt),cc=P(s,RT[0],RT[1],xt),d=P(s,RB[0],RB[1],xb),m1=P(s,-.12,BL,xb),m2=P(s,-.12,1.3,xt);
  const side=s>0?[a,b,m2,m1]:[m1,m2,b,a],side2=s>0?[m1,m2,cc,d]:[d,cc,m2,m1];W.quad(...side,glass);W.quad(...side2,glass);
  // black window surround (shadow-line trim), slim pillars, B-pillar, rain gutter
  q.box(f,s*(xb+.005),BL-.005,-.1,.02,.03,2.06,dark);
  {const g=new G(),A=a,B=b;const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,mz=(A[2]+B[2])/2,len=Math.hypot(B[1]-A[1],B[2]-A[2]),ang=Math.atan2(B[2]-A[2],B[1]-A[1]);g.box(tf(0,0,0,0),0,-len/2,0,.06,len,.06,dark);const m=g.mesh(mat);m.position.set(mx,my,mz);m.rotation.x=ang;o.add(m)}
  {const g=new G(),A=d,B=cc;const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,mz=(A[2]+B[2])/2,len=Math.hypot(B[1]-A[1],B[2]-A[2]),ang=Math.atan2(B[2]-A[2],B[1]-A[1]);g.box(tf(0,0,0,0),0,-len/2,0,.09,len,.07,c);const m=g.mesh(mat);m.position.set(mx,my,mz);m.rotation.x=ang;o.add(m)}
  q.box(f,s*(xb-.035),BL,-.12,.06,.54,.07,dark);
  // body-side detailing: beltline crease highlight, door shut lines, rubbing strip, handle, lock, mirror, side marker
    q.box(f,s*(hw+.012),.52,.05,.02,.05,l-.75,rub);
      q.box(f,s*(hw+.075),.82,.74,.11,.09,.15,dark);q.box(f,s*(hw+.02),.8,.76,.07,.03,.05,dark);
    // fuel door on the right rear quarter
}
 // flat trunk lid with shut line and a small lip spoiler on the trailing edge
  q.box(f,0,BL+.01,Z0+.07,w-.2,.05,.14,c);q.box(f,0,BL+.055,Z0+.03,w-.22,.025,.12,c);
 // rear: full-width ribbed tail-lamp bands (red / amber / reverse), black centre panel, plate recess, bumper, twin exhaust
 {const y0=.5,y1=.7,zz=Z0-.01;q.box(f,0,y0,zz,w-.12,y1-y0,.02,dark);
  for(const s of[-1,1]){Hl.box(f,s*(hw-.24),y0+.11,zz-.012,.34,.09,.012,'#d01818');Hl.box(f,s*(hw-.24),y0+.03,zz-.012,.34,.06,.012,'#ff8a14');Hl.box(f,s*(hw-.5),y0+.03,zz-.012,.12,.06,.012,'#f2f2ee');}
  q.box(f,0,y0+.02,zz-.012,.42,.15,.012,'#1e2024');q.box(f,0,y0+.04,zz-.02,.32,.1,.008,'#e9e7df');}
 q.box(f,0,.29,Z0-.03,w-.04,.15,.16,rub);for(const s of[-1,1])q.box(f,s*(hw-.04),.29,Z0+.14,.06,.15,.36,rub);
 for(const x of[-.5,-.37]){const g=new G();g.box(tf(0,0,0,0),0,-.035,0,.075,.075,.22,'#9a9fa4');g.box(tf(0,0,0,0),0,-.022,-.11,.05,.05,.01,'#0c0c0c');const m=g.mesh(mat);m.position.set(x,.215,Z0+.02);o.add(m)}
 q.box(f,0,.16,0,w-.16,.08,l-.4,dark);
 // flared wheel arches: dark wheel opening painted onto the side, with a raised flare lip standing proud of the body around it
 const WB2=1.3,R0=.385,WY=.33;for(const s of[-1,1])for(const z of[-WB2,WB2]){const xw=s*(hw+.004),N=6;
  for(let k=0;k<N;k++){const a0=PI*k/N,a1=PI*(k+1)/N;q.tri([xw,WY,z],[xw,WY+Math.sin(a0)*R0,z+Math.cos(a0)*R0],[xw,WY+Math.sin(a1)*R0,z+Math.cos(a1)*R0],'#0b0b0c')}
  q.quad([xw,SILL-.02,z-R0],[xw,SILL-.02,z+R0],[xw,WY,z+R0],[xw,WY,z-R0],'#0b0b0c');
  const xi=s*(hw-.01),xo=s*(hw+.038),r1=R0,r2=R0+.06;
  for(let k=0;k<N;k++){const a0=PI*k/N,a1=PI*(k+1)/N,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),pt=(x,r,cc,ss)=>[x,WY+ss*r,z+cc*r];
   q.quad(pt(xo,r1,c0,s0),pt(xo,r1,c1,s1),pt(xo,r2,c1,s1),pt(xo,r2,c0,s0),c);// flare face
   q.quad(pt(xi,r2,c0,s0),pt(xo,r2,c0,s0),pt(xo,r2,c1,s1),pt(xi,r2,c1,s1),crease);// flare top blending into the body
   q.quad(pt(xi,r1,c0,s0),pt(xo,r1,c0,s0),pt(xo,r1,c1,s1),pt(xi,r1,c1,s1),'#0b0b0c')}// inner lip
  // flare skirts down to the sill at both ends
  for(const e of[-1,1])q.box(f,s*(hw+.014),SILL-.02,z+e*(R0+.03),.05,WY-SILL+.02,.06,c)}
 // wheels in the game's blocky style: stacked-box tyres, square silver face with a simple cross-hatch, centre cap
 for(const x of[-1,1])for(const z of[-WB2,WB2]){const cx=x*(hw-.09);q.box(f,cx,.01,z,.24,.64,.5,'#141414');q.box(f,cx,.08,z,.24,.5,.64,'#141414');
  const rx=cx+x*.125;q.box(f,rx,.17,z,.02,.32,.32,'#c9ced3');for(const d of[-.07,.07]){q.box(f,rx+x*.012,.17,z+d,.012,.32,.03,'#7c8288');q.box(f,rx+x*.012,.33+d-.015,z,.012,.03,.32,'#7c8288')}q.box(f,rx+x*.02,.29,z,.014,.08,.08,'#e2e5e8')}
 o.flamePos=[[-.5,.215,Z0-.1],[-.37,.215,Z0-.1]];o.add(q.mesh(mat),W.mesh(mat,0),Hl.mesh(new T.MeshBasicMaterial({vertexColors:true}),0));return o}
//BNW_END
// ---- Gorche 611: an original Grove supercar with a smooth, rounded bubble roof. Built from lofted curves rather than boxes.
function kestrelMesh(c){const q=new G(),W=new G(),Hl=new G(),f=tf(0,0,0,0),o=new T.Group(),{w,l}=KINDS.kestrel,dark='#16181b',trim='#2a2d31',chrome='#c9ced4';
 const lp=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
 // lower body: cross-sections from tail to nose
 const ST=[[-2.22,.84,.97,.82],[-2.05,.92,.99,.9],[-1.6,.96,1,.93],[-.9,.94,.96,.9],[0,.92,.92,.86],[.9,.9,.86,.8],[1.55,.88,.76,.74],[2.0,.82,.64,.66],[2.22,.72,.55,.58]];
 // each: z, half-width at the shoulder, belt-line height, half-width at the sill
 const sec=s=>{const[z,hw,bh,sw]=s;return[[-sw,.24],[-hw,.52],[-hw*.97,bh-.08],[-hw*.86,bh],[hw*.86,bh],[hw*.97,bh-.08],[hw,.52],[sw,.24]].map(([x,y])=>[x,y,z])};
 const S=ST.map(sec);for(let i=0;i<S.length-1;i++)for(let j=0;j<S[i].length-1;j++)q.quad(S[i][j],S[i+1][j],S[i+1][j+1],S[i][j+1],j==0||j==6?trim:c);
 for(const k of[0,S.length-1]){const P=S[k],cx=[0,(P[3][1]+P[0][1])/2,P[0][2]];for(let j=0;j<P.length-1;j++)q.tri(cx,P[j],P[j+1],k==0?trim:c)}
 q.box(f,0,.18,0,w*.86,.08,l*.9,dark);
 // the rounded bubble roof: elliptical arcs that swell from the windshield to the tail
 const N=10,Z0=-1.5,Z1=.95,M=12,arcs=[];for(let i=0;i<=M;i++){const t=i/M,z=lp(Z0,Z1,t),bump=Math.pow(Math.sin(Math.PI*Math.min(1,t*1.08)),.55),hh=.5*bump+.02,cw=.8*(.55+.45*Math.pow(Math.sin(Math.PI*t),.35)),base=lp(.97,.86,sm(Math.max(0,(z+.9)/1.85))),A=[];for(let j=0;j<=N;j++){const th=Math.PI*j/N;A.push([cw*Math.cos(th),base+hh*Math.sin(th),z])}arcs.push(A)}
 for(let i=0;i<M;i++)for(let j=0;j<N;j++){const t=(i+.5)/M,side=j<2||j>=N-2,front=t>.66,rear=t<.16;(front||rear||side?W:q).quad(arcs[i][j],arcs[i+1][j],arcs[i+1][j+1],arcs[i][j+1],front||rear||side?'#1f2a32':c)}
 // window trim line and door seams
 for(const s of[-1,1]){q.box(f,s*.92,.7,-.2,.02,.02,1.7,dark);q.box(f,s*.93,.42,.4,.02,.38,.02,dark);q.box(f,s*.95,.42,-.95,.02,.38,.02,dark);
  // side intakes behind the doors
  q.box(f,s*.95,.5,-1.25,.06,.28,.55,dark);q.box(f,s*.97,.56,-1.25,.02,.03,.5,trim);
  // mirrors
  q.box(f,s*.98,.92,.62,.16,.1,.2,c);q.box(f,s*.9,.88,.65,.12,.04,.06,dark)}
 // front: splitter, grille vents, slim LED headlights
 q.box(f,0,.2,2.2,w*.86,.05,.22,dark);for(const s of[-1,1])q.box(f,s*.52,.3,2.17,.36,.14,.08,dark);q.box(f,0,.28,2.2,.5,.1,.06,dark);
 for(const s of[-1,1]){Hl.box(f,s*.58,.62,2.06,.42,.045,.08,'#f4fbff');Hl.box(f,s*.36,.6,2.11,.06,.07,.06,'#f4fbff')}
 // rear: full-width light bar, diffuser, quad exhaust, wing
 Hl.box(f,0,.86,-2.235,w*.78,.06,.04,'#ff1e1e');for(const s of[-1,1])Hl.box(f,s*.74,.8,-2.2,.18,.14,.06,'#c01010');
 q.box(f,0,.2,-2.18,w*.78,.12,.12,dark);for(let k=-2;k<=2;k++)q.box(f,k*.2,.2,-2.24,.03,.16,.08,trim);
 for(const x of[-.42,-.28,.28,.42]){q.box(f,x,.31,-2.27,.11,.11,.1,chrome);q.box(f,x,.33,-2.33,.07,.07,.02,dark)}
 for(const s of[-1,1])q.box(f,s*.6,.95,-2.0,.06,.25,.1,dark);q.box(f,0,1.2,-2.02,w*.9,.05,.36,c);for(const s of[-1,1])q.box(f,s*w*.45,1.05,-2.02,.04,.22,.4,c);
 // wheels: tyres, 5-spoke rims, brake calipers
 for(const x of[-1,1])for(const z of[-1,1]){const cx=x*(w/2-.1),cz=z*l*.31,r=.35;q.box(f,cx,.01,cz,.3,.68,.6,'#141414');q.box(f,cx,.08,cz,.3,.54,.68,'#141414');
  const rx=cx+x*.16;q.box(f,rx,.2,cz,.02,.3,.3,chrome);for(let k=0;k<5;k++){const a=k/5*Math.PI*2;q.box(tf(rx,.35,cz,0),0,Math.cos(a)*.11-.03,Math.sin(a)*.11,.02,.06,.06,chrome)}q.box(f,rx-x*.005,.3,cz,.025,.1,.1,'#111');
  q.box(f,cx+x*.12,.38,cz+.12,.04,.12,.14,'#d42020');
  // arch shadow
  q.box(f,x*(w/2-.05),.42,cz,.12,.32,.86,dark)}
 o.add(q.mesh(mat),W.mesh(mat,0),Hl.mesh(new T.MeshBasicMaterial({vertexColors:true}),0));return o}
// ---- Graphics: filmic tone mapping, a living sky, ambient occlusion and quality settings ----
const IS_XBOX=/Xbox/i.test(navigator.userAgent);
const GFX={lvl:(()=>{try{const v=localStorage.gtaGfx;if(['low','medium','high'].includes(v)&&!(IS_XBOX&&v!='low'&&!localStorage.gtaGfxXb))return v}catch(e){}return touch||IS_XBOX?'low':'medium'})(),rt:null,aoRT:null,blRT:null,fsq:null};
const GFXL={low:{pr:1,sh:1024,soft:false,ao:false,ns:0,box:75,rain:800,snow:600},medium:{pr:1.5,sh:2048,soft:true,ao:true,ns:10,box:75,rain:2000,snow:1500},high:{pr:2,sh:4096,soft:true,ao:true,ns:16,box:95,rain:3500,snow:2500}};
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
// sky: gradient, sun disc and glow, drifting clouds, stars at night, lightning flashes
Object.assign(skyU,{sd:{value:new T.Vector3(0,1,0)},sc:{value:new T.Color(1,1,1)},cl:{value:new T.Color(1,1,1)},cov:{value:.2},dk:{value:0},tm:{value:0},nt:{value:0},fl:{value:0}});
sky.material=new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 a,b,sd,sc,cl;uniform float cov,dk,tm,nt,fl;varying vec3 p;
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
}`});
function skyApply(){const t=performance.now()/1000;skyU.tm.value=t;const d=sun.position.clone().sub(sun.target.position).normalize();skyU.sd.value.copy(d);
 const day=clamp(sun.intensity/1.6,0,1);skyU.nt.value=clamp(1-sun.intensity/.5,0,1);skyU.sc.value.copy(sun.color).multiplyScalar(.4+day*.8);
 const low=clamp(1-d.y*3,0,1);skyU.cl.value.setRGB(.06+.94*day,.07+.93*day,.09+.91*day).lerp(cA.copy(sun.color).multiplyScalar(day*1.1+.05),low*.55)}
// ambient occlusion: render the scene into a buffer, darken creases and contact points, then tone map to the screen
const FSC=new T.OrthographicCamera(-1,1,1,-1,0,1),FSS=new T.Scene();
const fsMat=(fs,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;\nprecision highp sampler2D;\n'+fs});
const AOU={qb:{value:0},tD:{value:null},pI:{value:new T.Matrix4()},pM:{value:new T.Matrix4()},res:{value:new T.Vector2(1,1)},rad:{value:2.2}};
const BLU={tA:{value:null},tD:{value:null},res:{value:new T.Vector2(1,1)},nr:{value:.12},fr:{value:3200}};
const CMU={tC:{value:null},tA:{value:null},str:{value:.85},dbg:{value:0}};
let aoMat=null;const blMat=fsMat(`#include <packing>
uniform sampler2D tA,tD;uniform vec2 res;uniform float nr,fr;varying vec2 vUv;
float lz(vec2 u){return -perspectiveDepthToViewZ(texture2D(tD,u).x,nr,fr);}
void main(){float z0=lz(vUv),c=0.,w=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 u=vUv+vec2(float(x),float(y))/res;float wt=1./(1.+abs(lz(u)-z0)*3.);c+=texture2D(tA,u).r*wt;w+=wt;}gl_FragColor=vec4(vec3(c/w),1.);}`,BLU);
const cmMat=fsMat(`uniform sampler2D tC,tA;uniform float str,dbg;varying vec2 vUv;void main(){vec4 c=texture2D(tC,vUv);float a=texture2D(tA,vUv).r;c.rgb*=mix(1.,a,str);if(dbg>.5)c.rgb=vec3(a*.6);gl_FragColor=vec4(c.rgb,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,CMU);
function makeAoMat(ns){return fsMat(`uniform sampler2D tD;uniform mat4 pI,pM;uniform vec2 res;uniform float rad,qb;varying vec2 vUv;
float gd(vec2 u){float d=texture2D(tD,u).x;return qb>0.?floor(d*qb)/qb:d;}
vec3 vp(vec2 u){float d=gd(u);vec4 v=pI*vec4(u*2.-1.,d*2.-1.,1.);return v.xyz/v.w;}
void main(){float d=gd(vUv);if(d>=1.){gl_FragColor=vec4(1.);return;}
 vec3 P=vp(vUv);vec2 px=1./res;vec3 N=normalize(cross(vp(vUv+vec2(px.x,0.))-P,vp(vUv+vec2(0.,px.y))-P));if(dot(N,P)>0.)N=-N;
 float ssR=min(rad*pM[1][1]*.5*res.y/(-P.z),60.);if(ssR<1.5){gl_FragColor=vec4(1.);return;}
 float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,ao=0.;
 for(int i=0;i<${ns};i++){float t=(float(i)+.5)/${ns}.;float a=an+t*${ns}.*2.39996;vec3 v=vp(vUv+vec2(cos(a),sin(a))*t*ssR*px)-P;float vv=dot(v,v);ao+=max(0.,dot(v,N)-.2*sqrt(vv)+P.z*.0015)/(vv+.05)*(1.-smoothstep(rad*rad,4.*rad*rad,vv));}
 ao=pow(clamp(1.-2.6*rad*ao/${ns}.,0.,1.),1.4);ao=mix(ao,1.,smoothstep(50.,130.,-P.z));gl_FragColor=vec4(vec3(ao),1.);}`,AOU)}
function gfxSize(){if(!GFX.rt)return;const s=new T.Vector2();R.getDrawingBufferSize(s);GFX.rt.setSize(s.x,s.y);const hw=Math.max(1,s.x>>1),hh=Math.max(1,s.y>>1);GFX.aoRT.setSize(hw,hh);GFX.blRT.setSize(hw,hh);AOU.res.value.set(hw,hh);BLU.res.value.set(hw,hh)}
function gfxApply(){const L=GFXL[GFX.lvl];R.setPixelRatio(Math.min(devicePixelRatio,L.pr));resize();
 R.shadowMap.type=L.soft?T.PCFSoftShadowMap:T.PCFShadowMap;sun.shadow.mapSize.set(L.sh,L.sh);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}{const s=sun.shadow.camera;s.left=s.bottom=-L.box;s.right=s.top=L.box;s.updateProjectionMatrix()}
 scene.traverse(o=>{if(o.material){for(const m of[].concat(o.material))m.needsUpdate=true}});
 if(GFX.rt){GFX.rt.dispose();GFX.aoRT.dispose();GFX.blRT.dispose();GFX.rt=null}
 if(L.ao&&R.capabilities.isWebGL2&&R.capabilities.precision=='highp'){const s=new T.Vector2();R.getDrawingBufferSize(s);const dt=new T.DepthTexture(s.x,s.y);dt.type=T.FloatType;GFX.rt=new T.WebGLRenderTarget(s.x,s.y,{type:T.HalfFloatType,samples:touch?0:4,depthTexture:dt});
  GFX.aoRT=new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType});GFX.blRT=new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType});aoMat=makeAoMat(L.ns);if(!GFX.fsq){GFX.fsq=new T.Mesh(new T.PlaneGeometry(2,2));GFX.fsq.frustumCulled=false;FSS.add(GFX.fsq)}gfxSize();
  // some browsers (Edge on Xbox) can't draw into this kind of buffer: fall back to plain rendering instead of a white screen
  try{const gl=R.getContext();R.setRenderTarget(GFX.rt);const st=gl.checkFramebufferStatus(gl.FRAMEBUFFER);R.setRenderTarget(null);if(st!==gl.FRAMEBUFFER_COMPLETE){GFX.rt.dispose();GFX.aoRT.dispose();GFX.blRT.dispose();GFX.rt=null}}catch(e){try{R.setRenderTarget(null)}catch(x){}GFX.rt=null}}
 gfxBtn()}
function gfxRender(){if(!GFX.rt){R.setRenderTarget(null);R.render(scene,cam);return}
 R.setRenderTarget(GFX.rt);R.render(scene,cam);
 AOU.tD.value=GFX.rt.depthTexture;AOU.pI.value.copy(cam.projectionMatrixInverse);AOU.pM.value.copy(cam.projectionMatrix);GFX.fsq.material=aoMat;R.setRenderTarget(GFX.aoRT);R.render(FSS,FSC);
 BLU.tA.value=GFX.aoRT.texture;BLU.tD.value=GFX.rt.depthTexture;BLU.nr.value=cam.near;BLU.fr.value=cam.far;GFX.fsq.material=blMat;R.setRenderTarget(GFX.blRT);R.render(FSS,FSC);
 CMU.tC.value=GFX.rt.texture;CMU.tA.value=GFX.blRT.texture;GFX.fsq.material=cmMat;R.setRenderTarget(null);R.render(FSS,FSC)}
addEventListener('resize',()=>{if(GFX.rt)gfxSize()});
function gfxBtn(){const b=$('gfxb');if(b)b.textContent='Graphics: '+GFX.lvl[0].toUpperCase()+GFX.lvl.slice(1)+' · tap to change'}
(()=>{const m=$('hmb')||$('pvpb')||$('mutes');if(!m)return;const b=document.createElement('button');b.id='gfxb';b.type='button';b.style.cssText='margin-top:8px;width:100%;min-height:42px;border-radius:9px;font-weight:800;background:#eef0e6;color:#3a3d1f;box-shadow:inset 0 0 0 2px #3a3d1f';
 b.onclick=()=>{const o=['low','medium','high'];GFX.lvl=o[(o.indexOf(GFX.lvl)+1)%3];try{localStorage.gtaGfx=GFX.lvl;if(IS_XBOX)localStorage.gtaGfxXb=1}catch(e){}gfxApply();toast({low:'Low graphics: fastest, no ambient shading.',medium:'Medium graphics: soft shadows and ambient shading.',high:'High graphics: sharpest shadows and most detail. Needs a strong computer.'}[GFX.lvl],2600)};m.insertAdjacentElement('afterend',b);gfxBtn()})();
// ---- Car radio: four stations of free music. Tap the 📻 button (it takes the Eat button's spot while you're in a vehicle) or press R.
// Each station plays on its own clock like real radio, so tuning in drops you mid-song. Mission music takes over while it plays.
// Credits for every track (with Creative Commons licenses) are in Menu > Radio credits.
const RADIO_ST=[{"n":"Grove Radio","g":"Hip hop & rap","c":"#f2b632","tr":[{"f":"grove1","t":"Hype","a":"kontraa","l":"Pixabay Content License","d":195.0},{"f":"grove2","t":"No Sleep","a":"kontraa","l":"Pixabay Content License","d":167.0},{"f":"grove3","t":"Hip Hop","a":"Sub_Clair","l":"Pixabay Content License","d":96.0},{"f":"grove4","t":"Oldschool Hip-Hop","a":"Sub_Clair","l":"Pixabay Content License","d":159.6},{"f":"grove5","t":"Fresh","a":"Alex-Productions","l":"CC BY-NC 4.0 · Free Music Archive","d":116.3},{"f":"grove6","t":"Daring","a":"Alex-Productions","l":"CC BY-NC 4.0 · Free Music Archive","d":83.1},{"f":"grove7","t":"Car Rap Beat","a":"GR0ZA","l":"Pixabay Content License","d":135.7},{"f":"grove8","t":"Rap Beat","a":"SolarFLEX","l":"Pixabay Content License","d":90.1},{"f":"grove9","t":"Rap Beat Beats Music","a":"prettyjohn1","l":"Pixabay Content License","d":85.4}]},{"n":"The Brew","g":"Rock","c":"#d2492f","tr":[{"f":"brew1","t":"Hard Rock (Fireman)","a":"AlexGrohl","l":"Pixabay Content License","d":173.7},{"f":"brew3","t":"Rock","a":"ViacheslavStarostin","l":"Pixabay Content License","d":195.0},{"f":"brew5","t":"Crying in the Driveway","a":"kaazoom","l":"Pixabay Content License","d":141.4},{"f":"brew2","t":"Hard Rock","a":"AlexGrohl","l":"Pixabay Content License","d":156.8},{"f":"brew6","t":"Katie's Rock Theme","a":"Alexander Nakarada","l":"Pixabay Content License","d":195.0},{"f":"brew7","t":"The Riff","a":"Alexander Nakarada","l":"Pixabay Content License","d":181.7},{"f":"brew8","t":"Rockin' the Blues","a":"Alexander Nakarada","l":"Pixabay Content License","d":164.4},{"f":"brew9","t":"Powerful Rock","a":"The_Mountain","l":"Pixabay Content License","d":155.6}]},{"n":"TCR Country","g":"Country","c":"#c98a3a","tr":[{"f":"country1","t":"Fun Country Blues","a":"Sonican","l":"Pixabay Content License","d":126.4},{"f":"country6","t":"Cryin' In My Beer","a":"Jason Shaw (Audionautix.com)","l":"CC BY 4.0","d":195.0},{"f":"country3","t":"My Banjo And Me","a":"kaazoom","l":"Pixabay Content License","d":162.7},{"f":"country4","t":"Kansas Country Rock","a":"NickPanek","l":"Pixabay Content License","d":116.2},{"f":"country2","t":"Wildfire Nights","a":"kaazoom","l":"Pixabay Content License","d":195.0},{"f":"country5","t":"Banjo And Guitar Showdown","a":"kaazoom","l":"Pixabay Content License","d":162.2},{"f":"country7","t":"After Midnight Lines","a":"Turning_Pages","l":"Pixabay Content License","d":175.2},{"f":"country8","t":"My Country","a":"Monume","l":"Pixabay Content License","d":128.6}]},{"n":"Flick FM","g":"Electronic, house & techno","c":"#5fc8e8","tr":[{"f":"flick1","t":"House","a":"Monume","l":"Pixabay Content License","d":128.1},{"f":"flick3","t":"Peak Time Techno Drive","a":"PWLPL","l":"Pixabay Content License","d":195.0},{"f":"flick2","t":"Slap House","a":"AleXZavesa","l":"Pixabay Content License","d":103.1},{"f":"flick4","t":"Hard Techno","a":"Sub_Clair","l":"Pixabay Content License","d":120.7},{"f":"flick5","t":"Melodic Techno #03 (Moogify)","a":"tAUREON","l":"Pixabay Content License","d":195.0},{"f":"flick6","t":"Dark Techno Sport Beat Action","a":"Tunetank","l":"Pixabay Content License","d":106.2},{"f":"flick7","t":"Moonlight Beach","a":"1000 Handz (1000handz.com)","l":"CC BY 4.0 · Free Music Archive","d":173.1},{"f":"flick8","t":"Dance Love","a":"1000 Handz (1000handz.com)","l":"CC BY 4.0 · Free Music Archive","d":169.0},{"f":"flick9","t":"Flow Electric","a":"1000 Handz (1000handz.com)","l":"CC BY 4.0 · Free Music Archive","d":128.5},{"f":"flick11","t":"Jessica Circuit","a":"Colorcast","l":"CC BY 4.0 · Free Music Archive","d":172.5},{"f":"flick12","t":"Losing Grip","a":"Tommaso Croce","l":"CC BY 4.0 · Free Music Archive","d":195.0},{"f":"flick13","t":"Dance Tonight","a":"Hotham","l":"CC BY 4.0 · Free Music Archive","d":164.3},{"f":"flick14","t":"Shake me, Baby","a":"Soft and Furious","l":"CC0 · Free Music Archive","d":181.3}]}];
var RAD={st:(()=>{try{const v=localStorage.gtaRadio;return v==null?0:+v}catch(e){return 0}})(),el:null,g:null,src:null,cur:-1,ti:-1,on:false,chk:0,vol:.12};
function radIn(){return S.mode=='drive'||S.mode=='ride'}
function radPos(si){const st=RADIO_ST[si],tot=st.tr.reduce((a,t)=>a+t.d,0);let p=(Date.now()/1000+si*977)%tot;for(let i=0;i<st.tr.length;i++){if(p<st.tr[i].d)return[i,p];p-=st.tr[i].d}return[0,0]}
function radEl(){if(RAD.el)return RAD.el;const a=new Audio();a.preload='auto';a.addEventListener('ended',()=>{if(RAD.on&&RAD.cur>=0)radTrack(RAD.cur,(RAD.ti+1)%RADIO_ST[RAD.cur].tr.length,0,true)});
 audio();if(AC){try{RAD.src=AC.createMediaElementSource(a);RAD.g=AC.createGain();RAD.g.gain.value=0;RAD.src.connect(RAD.g).connect(AC.destination)}catch(e){RAD.g=null}}RAD.el=a;return a}
function radGain(v,t=.6){if(RAD.g&&AC){const now=AC.currentTime,g=RAD.g.gain;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(v,now+t)}else if(RAD.el)RAD.el.volume=v>0?.55:0}
function radTrack(si,ti,off,say){const a=radEl(),st=RADIO_ST[si],t=st.tr[ti];RAD.cur=si;RAD.ti=ti;a.src='radio/'+t.f+'.mp3';if(off>1)a.addEventListener('loadedmetadata',()=>{try{a.currentTime=Math.min(off,(a.duration||off+1)-1)}catch(e){}},{once:true});a.play().catch(()=>{});if(say)toast(`📻 ${st.n}: “${t.t}” by ${t.a}`,2600)}
function radStart(say){if(RAD.st<0||!RADIO_ST[RAD.st])return;audio();try{AC&&AC.resume()}catch(e){}const[ti,off]=radPos(RAD.st);RAD.on=true;radTrack(RAD.st,ti,off,say);radGain(RAD.vol,1)}
function radStop(){if(!RAD.on)return;RAD.on=false;radGain(0,.4);const a=RAD.el;setTimeout(()=>{if(!RAD.on&&a)a.pause()},450)}
function radNext(){RAD.st=RAD.st>=RADIO_ST.length-1?-1:RAD.st+1;try{localStorage.gtaRadio=RAD.st}catch(e){}snd(900,.04,'square',.03);
 if(RAD.st<0){radStop();toast('📻 Radio off',1400)}else if(radIn()&&!HM.cur){RAD.on=false;radStart(true)}else toast('📻 '+RADIO_ST[RAD.st].n+(HM.cur?' (after the mission music)':''),1800);radBtn()}
function radBtn(){const b=$('eat');if(!b)return;if(RAD&&radIn()){const st=RADIO_ST[RAD.st];b.style.display='';b.textContent=st?'📻 '+st.n:'📻 Radio off';b.style.boxShadow=st?'inset 0 0 0 2px '+st.c:''}else{b.style.boxShadow='';b.style.display='none'}}
function radTick(dt){RAD.chk-=dt;if(RAD.chk>0)return;RAD.chk=.25;const want=S.mode!='title'&&radIn()&&RAD.st>=0&&!HM.cur;if(want&&!RAD.on)radStart(true);else if(!want&&RAD.on)radStop();radBtn()}
addEventListener('keydown',e=>{if(e.code=='KeyR'&&!e.repeat&&!open&&radIn())radNext()});
function radCredits(){let d=$('radcred');if(!d){d=document.createElement('div');d.id='radcred';d.style.cssText='position:fixed;inset:0;z-index:60;background:#000b;display:flex;align-items:center;justify-content:center;padding:14px';d.onclick=e=>{if(e.target==d)d.style.display='none'};document.body.appendChild(d)}
 d.innerHTML='<div style="background:#fff;color:#222;border-radius:12px;max-width:520px;width:100%;max-height:82vh;overflow:auto;padding:16px 18px;font:14px/1.45 system-ui,sans-serif"><h3 style="margin:0 0 6px">📻 Radio credits</h3><p style="margin:0 0 10px;color:#555">All tracks are free to use in games. Thanks to these artists.</p>'+RADIO_ST.map(s=>`<p style="margin:10px 0 4px;font-weight:800;color:${s.c==='#f2b632'?'#a77400':s.c}">${s.n} · ${s.g}</p>`+s.tr.map(t=>`<div>“${t.t}” by ${t.a}<span style="color:#777"> · ${t.l}${t.u?` · <a href="${t.u}" target="_blank" rel="noopener">source</a>`:''}</span></div>`).join('')).join('')+'<button style="margin-top:14px;width:100%;min-height:42px;border-radius:9px;font-weight:800" onclick="this.closest(\'#radcred\').style.display=\'none\'">Close</button></div>';d.style.display='flex'}
(()=>{const m=$('gfxb')||$('hmb')||$('mutes');if(!m)return;const b=document.createElement('button');b.id='radb';b.type='button';b.textContent='📻 Radio credits';b.style.cssText='margin-top:8px;width:100%;min-height:42px;border-radius:9px;font-weight:800;background:#efe8f7;color:#3d1f63;box-shadow:inset 0 0 0 2px #3d1f63';b.onclick=radCredits;m.insertAdjacentElement('afterend',b)})();
//RADIO_END
gfxApply();
// snow can build up on the ground: terrain shares one material that whitens flat ground
const SNOWU={value:0};const TERMAT=new T.MeshLambertMaterial({vertexColors:true});
TERMAT.onBeforeCompile=sh=>{sh.uniforms.uSnow=SNOWU;sh.vertexShader='uniform float uSnow;\n'+sh.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb=mix(vColor.rgb,vec3(.8,.82,.86),uSnow*smoothstep(.8,.97,normal.y));')};

// ---- Weather: uncommon, random, and the same for everyone online (picked from the clock in 8-minute stretches) ----
const WXT={clear:{cov:.18,dk:0,fog:1,rain:0,snow:0,lt:0,n:''},cloudy:{cov:.74,dk:.18,fog:.8,rain:0,snow:0,lt:0,n:'Cloudy'},rain:{cov:.93,dk:.38,fog:.55,rain:1,snow:0,lt:0,n:'Rain'},storm:{cov:1,dk:.62,fog:.42,rain:1.7,snow:0,lt:1,n:'Thunderstorm'},snow:{cov:.88,dk:.22,fog:.42,rain:0,snow:1,lt:0,n:'Snow'}};
const WX_SLOT=8*60e3,WX_FADE=45e3;
function wxPick(slot){let h=Math.imul((slot|0)^0x9e3779b9,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;const r=(h>>>0)/4294967296;return r<.70?'clear':r<.85?'cloudy':r<.93?'rain':r<.96?'storm':'snow'}
const WX={p:null,name:'',snowCover:0,fl:0,ltT:8,thunderAt:0,rainG:null};
function wxNow(){const now=Date.now(),slot=Math.floor(now/WX_SLOT);let cur=wxPick(slot),prev=wxPick(slot-1),k=Math.min(1,(now%WX_SLOT)/WX_FADE);if(window.__wx&&WXT[window.__wx]){cur=prev=window.__wx;k=1}const A=WXT[prev],B=WXT[cur],P={};for(const f of['cov','dk','fog','rain','snow','lt'])P[f]=lerp(A[f],B[f],k);P.n=k>.5?B.n:A.n;return P}
const PRC={rain:null,snow:null};
function prcInit(){const L=GFXL.high;
 {const g=new T.BufferGeometry(),pos=new Float32Array(L.rain*6);g.setAttribute('position',new T.BufferAttribute(pos,3));const l=new T.LineSegments(g,new T.LineBasicMaterial({color:0xaebccc,transparent:true,opacity:.42,depthWrite:false}));l.frustumCulled=false;l.visible=false;scene.add(l);const d=[];for(let i=0;i<L.rain;i++)d.push([Math.random()*60-30,Math.random()*24-8,Math.random()*60-30,18+Math.random()*6]);PRC.rain={g,l,pos,d}}
 {const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);
  const g=new T.BufferGeometry(),pos=new Float32Array(L.snow*3);g.setAttribute('position',new T.BufferAttribute(pos,3));const pts=new T.Points(g,new T.PointsMaterial({size:.16,map:new T.CanvasTexture(c),transparent:true,depthWrite:false,color:0xffffff}));pts.frustumCulled=false;pts.visible=false;scene.add(pts);const d=[];for(let i=0;i<L.snow;i++)d.push([Math.random()*50-25,Math.random()*20-6,Math.random()*50-25,Math.random()*6.3]);PRC.snow={g,pts,pos,d}}}
function wrapTo(v,c,h){const r=v-c;return r>h?v-2*h:r<-h?v+2*h:v}
function wxApply(dt){if(!PRC.rain)prcInit();const P=wxNow();WX.p=P;WX.name=P.n;const out=S.mode!='in'&&S.mode!='title',L=GFXL[GFX.lvl];
 // light, sky and haze
 sun.intensity*=clamp(1-(P.cov-.18)*.55-P.dk*.9,.06,1);hemi.intensity*=1+(P.cov-.18)*.3-P.dk*.6;const grey=cB.setRGB(P.snow>.3?.62:.42,P.snow>.3?.65:.45,P.snow>.3?.7:.5).multiplyScalar(.25+.75*clamp(hemi.intensity/1.6,0,1)),mix=clamp(P.cov*.45+P.dk*.4,0,.9);
 skyU.a.value.lerp(grey,mix);skyU.b.value.lerp(grey,mix);scene.fog.color.copy(skyU.b.value);if(out){scene.fog.near*=P.fog;scene.fog.far*=P.fog}skyU.cov.value=P.cov;skyU.dk.value=P.dk;
 // wet roads in the rain, snow building up on the ground
 const wet=Math.min(1,P.rain);roadMat.color.setScalar(1-.3*wet);paintMat.color.setScalar(1-.18*wet);
 WX.snowCover+=((P.snow>.5?1:0)-WX.snowCover)*Math.min(1,dt/(P.snow>.5?70:120));SNOWU.value=WX.snowCover;
 // lightning
 WX.fl=Math.max(0,WX.fl-dt*4.5);if(P.lt>.6){WX.ltT-=dt;if(WX.ltT<=0){WX.ltT=6+Math.random()*12;WX.fl=1;setTimeout(()=>{WX.fl=Math.max(WX.fl,.7)},130);const delay=600+Math.random()*2400;setTimeout(()=>thunder(),delay)}}
 if(out){hemi.intensity+=WX.fl*2.2;skyU.fl.value=WX.fl*.55}else skyU.fl.value=0;
 // rain streaks and snowflakes around the camera
 const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;
 {const R2=PRC.rain,n=out?Math.floor(L.rain*Math.min(1,P.rain)):0;R2.l.visible=n>0;if(n>0){const wx=1.2*P.dk,wz=.6*P.dk;for(let i=0;i<n;i++){const d=R2.d[i];d[1]-=d[3]*dt;if(d[1]<-8){d[1]+=24;d[0]=Math.random()*60-30;d[2]=Math.random()*60-30}const x=cx+d[0],y=cy+d[1],z=cz+d[2],k=i*6,len=.045;R2.pos[k]=x;R2.pos[k+1]=y;R2.pos[k+2]=z;R2.pos[k+3]=x-wx*len;R2.pos[k+4]=y+d[3]*len;R2.pos[k+5]=z-wz*len}R2.g.setDrawRange(0,n*2);R2.g.attributes.position.needsUpdate=true}}
 {const S2=PRC.snow,n=out?Math.floor(L.snow*Math.min(1,P.snow)):0;S2.pts.visible=n>0;if(n>0){const t=performance.now()/1000;for(let i=0;i<n;i++){const d=S2.d[i];d[1]-=1.25*dt;if(d[1]<-6){d[1]+=20;d[0]=Math.random()*50-25;d[2]=Math.random()*50-25}const k=i*3;S2.pos[k]=cx+d[0]+Math.sin(t*.8+d[3])*.6;S2.pos[k+1]=cy+d[1];S2.pos[k+2]=cz+d[2]+Math.cos(t*.6+d[3])*.6}S2.g.setDrawRange(0,n);S2.g.attributes.position.needsUpdate=true}}
 // rain on the roof
 if(AC){if(!WX.rainG){const len=AC.sampleRate*2,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;s.loop=true;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=.5;WX.rainLP=AC.createBiquadFilter();WX.rainLP.type='lowpass';WX.rainLP.frequency.value=6000;WX.rainG=AC.createGain();WX.rainG.gain.value=0;s.connect(bp).connect(WX.rainLP).connect(WX.rainG).connect(AC.destination);s.start()}
  WX.rainG.gain.setTargetAtTime((S.mode=='title'?0:S.mode=='in'?.0072:.018)*Math.min(1.3,P.rain),AC.currentTime,.5);WX.rainLP.frequency.setTargetAtTime(S.mode=='in'?900:6000,AC.currentTime,.3)}}
function thunder(){if(!AC||S.mode=='title')return;const A=AC,t=A.currentTime,len=A.sampleRate*4,b=A.createBuffer(1,len,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*8}
 const s=A.createBufferSource();s.buffer=b;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=220;const g=A.createGain(),v=S.mode=='in'?.036:.078;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.08);g.gain.setValueAtTime(v*.8,t+.5);g.gain.exponentialRampToValueAtTime(.001,t+3.6);s.connect(lp).connect(g).connect(A.destination);s.start(t);s.stop(t+4)}
// ---- Wade's Boots & Apparel: work and western wear on Marion Pike. Clothes you buy show on your character for everyone ----
const WADE={x:-574.6,z:59.5,r:-.074,W:23,D:44,H:4.3,n:"Wade's Boots & Apparel"};
P.wades={n:WADE.n,k:'apparel',hi:'“Holler if you need a size.”',m:[]};
// s: slot, n: name, $: price, c: main color, c2: trim, st: style
const ITEMS={
 tee_w:{s:'top',n:'White T-shirt',$:12,c:'#ecebe6',st:'tee'},tee_k:{s:'top',n:'Black T-shirt',$:12,c:'#222326',st:'tee'},tee_r:{s:'top',n:'Red T-shirt',$:12,c:'#b3262b',st:'tee'},tee_g:{s:'top',n:'Heather grey T-shirt',$:12,c:'#8d9093',st:'tee'},
 tank:{s:'top',n:'White tank top',$:10,c:'#f0efea',st:'tank'},polo:{s:'top',n:'Navy polo',$:26,c:'#1f2d4d',c2:'#17223b',st:'polo'},henley:{s:'top',n:'Oatmeal henley',$:24,c:'#c9b99a',c2:'#8a7a5c',st:'henley'},
 flan_r:{s:'top',n:'Red buffalo-check flannel',$:32,c:'#a82424',c2:'#1d1414',st:'plaid'},flan_b:{s:'top',n:'Blue flannel',$:32,c:'#2f4f86',c2:'#152036',st:'plaid'},flan_g:{s:'top',n:'Green flannel',$:32,c:'#2f5b38',c2:'#141f15',st:'plaid'},
 pearl:{s:'top',n:'Western pearl-snap shirt',$:45,c:'#8fb2d4',c2:'#e9eef2',st:'pearl'},hood_g:{s:'top',n:'Grey hoodie',$:38,c:'#7d8085',c2:'#62656a',st:'hood'},hood_k:{s:'top',n:'Black hoodie',$:38,c:'#26272b',c2:'#1a1b1e',st:'hood'},
 hivis:{s:'top',n:'Hi-vis work shirt',$:28,c:'#d8f03a',c2:'#d9dde0',st:'hivis'},
 duck:{s:'outer',n:'Duck-canvas work coat',$:95,c:'#8a5a2b',c2:'#4a3018',st:'coat'},denim:{s:'outer',n:'Denim jacket',$:65,c:'#4a6a96',c2:'#c9a24a',st:'coat'},leather:{s:'outer',n:'Black leather jacket',$:140,c:'#1c1c1e',c2:'#9aa0a6',st:'coat'},
 camo:{s:'outer',n:'Camo hunting jacket',$:85,c:'#5b6440',c2:'#3a3f28',st:'camo'},puffer:{s:'outer',n:'Navy puffer coat',$:110,c:'#22325a',c2:'#18233f',st:'puffer'},vest:{s:'outer',n:'Insulated work vest',$:55,c:'#5a3d22',c2:'#2e2014',st:'vest'},
 jean_b:{s:'pants',n:'Classic blue jeans',$:35,c:'#2e4a78'},jean_l:{s:'pants',n:'Light-wash jeans',$:35,c:'#6f8fb8'},jean_k:{s:'pants',n:'Black jeans',$:38,c:'#1e1f23'},work_k:{s:'pants',n:'Khaki work pants',$:40,c:'#b39a6c'},
 carp:{s:'pants',n:'Duck carpenter pants',$:45,c:'#8a5a2b'},camo_p:{s:'pants',n:'Camo pants',$:42,c:'#5b6440',st:'camo'},overall:{s:'pants',n:'Bib overalls',$:60,c:'#33507e',st:'bib'},sweats:{s:'pants',n:'Grey sweatpants',$:22,c:'#8a8d91'},shorts:{s:'pants',n:'Denim shorts',$:25,c:'#4f6f9c',st:'shorts'},
 wb_t:{s:'shoes',n:'Wheat work boots',$:120,c:'#b5874d',h:.3,st:'work'},wb_b:{s:'shoes',n:'Brown steel-toe work boots',$:150,c:'#5a3a22',h:.34,st:'work'},hike:{s:'shoes',n:'Hiking boots',$:110,c:'#6b5a46',c2:'#a33a2a',h:.26,st:'work'},muck:{s:'shoes',n:'Rubber muck boots',$:70,c:'#2a2c2a',h:.42,st:'rubber'},
 cow_b:{s:'shoes',n:'Brown cowboy boots',$:180,c:'#6b3f1f',c2:'#c9a26b',h:.4,st:'cowboy'},cow_k:{s:'shoes',n:'Black cowboy boots',$:190,c:'#1d1a18',c2:'#7a6a5a',h:.4,st:'cowboy'},cow_x:{s:'shoes',n:'Ostrich cowboy boots',$:350,c:'#a8642f',c2:'#e0b07a',h:.42,st:'cowboy'},
 snk_w:{s:'shoes',n:'White sneakers',$:60,c:'#efefec',h:.1,st:'sneaker'},snk_k:{s:'shoes',n:'Black running shoes',$:75,c:'#222326',c2:'#d83a2a',h:.1,st:'sneaker'},
 straw:{s:'hat',n:'Straw cowboy hat',$:45,c:'#d9c27e',c2:'#5a3a22',st:'cowboy'},felt:{s:'hat',n:'Black felt cowboy hat',$:85,c:'#1f1e1d',c2:'#8a7a5c',st:'cowboy'},cap_r:{s:'hat',n:'Red ball cap',$:18,c:'#b3262b',st:'cap'},
 cap_c:{s:'hat',n:'Camo ball cap',$:18,c:'#5b6440',c2:'#e57a1f',st:'cap'},trucker:{s:'hat',n:'Trucker hat',$:20,c:'#f2f0ea',c2:'#2a3a5a',st:'cap'},beanie:{s:'hat',n:'Blaze-orange beanie',$:15,c:'#e5641c',st:'beanie'},hard:{s:'hat',n:'Hard hat',$:30,c:'#f2c418',st:'hard'},
 shades:{s:'eyes',n:'Sunglasses',$:20,c:'#111214'},aviator:{s:'eyes',n:'Aviator sunglasses',$:35,c:'#2a2a24',c2:'#d4af37'},
 bandana:{s:'neck',n:'Red bandana',$:8,c:'#b3262b'},chain:{s:'neck',n:'Gold chain',$:75,c:'#d4af37'},
 buckle:{s:'belt',n:'Leather belt + rodeo buckle',$:40,c:'#3a2616',c2:'#d9dcdf'},wbelt:{s:'belt',n:'Tool belt',$:30,c:'#6b4a2a',c2:'#8a8f94'},
 pack:{s:'back',n:'Canvas backpack',$:45,c:'#6b5a3a'},gloves:{s:'hands',n:'Leather work gloves',$:15,c:'#c49a5c'},watch:{s:'wrist',n:'Field watch',$:55,c:'#1d1d1f'},shiesty:{s:'face',n:'Shiesty mask',$:0,c:'#151517',gift:1,mask:1,d:'From The Realist. Wear it when you take a gang’s drugs and the cops can’t pin it on you.'},gaiter:{s:'face',n:'Camo gaiter',$:45,c:'#5d6b3c',mask:1,gtr:1,d:'Covers your neck and lower face. Wear it when you take a gang’s drugs and the cops can’t pin it on you.'},hmask:{s:'face',n:'Heist robber mask',$:0,c:'#f0c49a',gift:1,mask:1,robber:1,d:'From Dan Harmon, for the barge job: a rubber cartoon-crook face with a painted-on bandit band. Your crew wears these on the night, and with it on the cops can’t pin a gang’s drugs on you either.'},cmask:{s:'face',n:'Clown mask',$:0,c:'#f2efe8',gift:1,mask:1,clown:1,d:'Bought off Dan Harmon for $100. Nobody forgets a clown, but nobody can say which one, and with it on the cops can’t pin a gang’s drugs on you.'}};
const FIT_SLOTS=['hat','top','outer','pants','shoes','face','eyes','neck','belt','back','hands','wrist'];
const FIT_TABS=[['top','Shirts'],['outer','Jackets'],['pants','Pants'],['shoes','Boots & shoes'],['hat','Hats'],['acc','Accessories'],['mine','My closet']];
let FIT={own:[],wear:{}};try{const v=JSON.parse(localStorage.gtaFit||'null');if(v&&Array.isArray(v.own))FIT={own:v.own.filter(i=>ITEMS[i]),wear:{}};if(v&&v.wear)for(const[s,i]of Object.entries(v.wear))if(ITEMS[i]&&ITEMS[i].s==s&&FIT.own.includes(i))FIT.wear[s]=i}catch(e){}
const fitSave=()=>{try{localStorage.gtaFit=JSON.stringify(FIT)}catch(e){}try{cloudSoon()}catch(e){}};
function fitCloudIn(v){if(!v||!Array.isArray(v.own))return;for(const i of v.own)if(ITEMS[i]&&!FIT.own.includes(i))FIT.own.push(i);if(v.wear&&typeof v.wear=='object'){const w={};for(const[s,i]of Object.entries(v.wear))if(ITEMS[i]&&ITEMS[i].s==s&&FIT.own.includes(i))w[s]=i;FIT.wear=w}try{localStorage.gtaFit=JSON.stringify(FIT)}catch(e){}}
const fitStr=()=>FIT_SLOTS.map(s=>FIT.wear[s]).filter(Boolean).join(',');
function fitParse(f,col){const o={col};if(typeof f=='string')for(const i of f.split(',').slice(0,12)){const it=ITEMS[i];if(it)o[it.s]=i}return o}
const shade=(c,k)=>{const x=new T.Color(c);x.multiplyScalar(k);return'#'+x.getHexString()};
function fitBody(F){const q=new G(),f=tf(0,0,0,0),it=s=>F[s]?ITEMS[F[s]]:null,skin=F.sk||'#e7bd9b',hair=F.hc||'#2b2320',B=(x,y,z,w,h,d,c)=>q.box(f,x,y,z,w,h,d,c);
 const top=it('top'),out=it('outer'),pan=it('pants'),sho=it('shoes'),hat=it('hat'),tc=top?top.c:(F.col||'#2b6cb0'),pc=pan?pan.c:'#3b4658';
 if(!F.noLegs){
 // legs and pants
 for(const x of[-.11,.11]){if(pan&&pan.st=='shorts'){B(x,0,0,.17,.46,.19,skin);B(x,.46,0,.19,.36,.21,pc);B(x,.46,0,.195,.03,.215,shade(pc,1.25))}else B(x,0,0,.18,.82,.2,pc);
  if(pan&&pan.st=='camo')for(const[y,z,c]of[[.15,.101,'#3a3f28'],[.42,-.101,'#7a7a52'],[.6,.101,'#2e331f']])B(x+(y>.4?.02:-.02),y,z,.1,.12,.01,c)}
 // footwear
 if(sho){const h=sho.h,c=sho.c;for(const x of[-.11,.11]){if(h>.15)B(x,0,0,.205,h,.215,c);B(x,0,.03,.2,.11,.28,c);
  if(sho.st=='cowboy'){B(x,0,-.1,.12,.07,.07,'#2a1a10');B(x,.01,.17,.11,.07,.06,c);B(x,h-.06,0,.21,.03,.22,sho.c2);B(x,.1,.11,.06,.18,.01,sho.c2)}
  else if(sho.st=='sneaker'){B(x,0,.03,.21,.035,.29,'#f4f4f2');if(sho.c2)B(x+(x<0?-.103:.103),.04,.03,.006,.05,.14,sho.c2)}
  else if(sho.st=='work'){B(x,0,.03,.21,.04,.29,'#2a2420');B(x,.05,.16,.18,.07,.02,shade(c,.8));if(sho.c2)B(x,h-.04,0,.21,.04,.22,sho.c2)}
  else if(sho.st=='rubber')B(x,0,.03,.21,.05,.29,'#6b4a2a')}}
 }
 // torso, arms and shirt details
 const st=top?top.st:'tee',short=st=='tee'||st=='polo'||st=='tank';B(0,.8,0,.48,.62,.28,tc);
 for(const s of[-1,1]){if(st=='tank'){B(s*.31,.82,0,.13,.58,.18,skin)}else if(short){B(s*.31,.82,0,.13,.3,.18,skin);B(s*.31,1.12,0,.135,.28,.185,tc)}else B(s*.31,.82,0,.13,.58,.18,tc)}
 if(st=='tank'){for(const s of[-1,1])B(s*.17,1.3,0,.08,.12,.285,skin);B(0,1.3,.13,.2,.12,.02,skin)}
 if(st=='plaid'){const d=top.c2;for(const z of[.141,-.141]){for(const x of[-.17,-.06,.06,.17])B(x,.8,z,.035,.62,.01,d);for(const y of[.93,1.13,1.32])B(0,y,z,.48,.035,.01,d)}for(const s of[-1,1])for(const y of[.96,1.2])B(s*.31,y,0,.14,.03,.19,d)}
 if(st=='hood'){B(0,1.3,-.17,.34,.3,.1,top.c2);B(0,.86,.141,.28,.15,.01,top.c2);for(const x of[-.05,.05])B(x,1.18,.142,.012,.16,.008,'#ddd')}
 if(st=='hivis'){for(const z of[.142,-.142])B(0,1.0,z,.49,.05,.01,top.c2);for(const x of[-.12,.12])for(const z of[.142,-.142])B(x,1.0,z,.05,.42,.011,top.c2)}
 if(st=='pearl'){for(const z of[.142,-.142])B(0,1.25,z,.49,.17,.01,top.c2);for(const y of[.9,1.02,1.14,1.3])B(0,y,.147,.025,.025,.005,'#f7f7f2')}
 if(st=='henley'||st=='polo'){for(const y of[1.24,1.32])B(0,y,.142,.022,.022,.006,top.c2);if(st=='polo')B(0,1.4,0,.3,.05,.3,top.c2)}
 if(pan&&pan.st=='bib'){B(0,.8,.142,.3,.42,.012,pc);for(const x of[-.12,.12]){B(x,1.2,.143,.05,.22,.01,pc);B(x,.95,-.142,.05,.47,.01,pc)}for(const x of[-.12,.12])B(x,1.2,.15,.03,.03,.005,'#c9a24a')}
 // jackets
 if(out){const oc=out.c,c2=out.c2;if(out.st!='vest')for(const s of[-1,1])B(s*.315,.8,0,.155,.63,.205,oc);
  for(const s of[-1,1])B(s*.153,.76,0,.19,.68,.32,oc);B(0,.76,-.02,.12,.68,.28,oc);
  if(out.st=='coat'||out.st=='camo')B(0,1.38,-.02,.52,.08,.34,c2);if(out.st=='coat')for(const s of[-1,1])B(s*.15,.98,.161,.1,.1,.01,shade(oc,.8));
  if(out.st=='camo')for(const[x,y,z]of[[-.15,.9,.161],[.14,1.2,.161],[-.1,1.1,-.161],[.15,.85,-.161]])B(x,y,z,.12,.12,.01,c2);
  if(out.st=='puffer'){for(const y of[.9,1.05,1.2])for(const s of[-1,1])B(s*.153,y,0,.2,.03,.33,c2);B(0,1.38,-.02,.5,.1,.34,oc)}
  if(out.st=='vest')B(0,1.38,-.02,.5,.06,.33,c2);if(oc=='#1c1c1e')B(-.06,.78,.161,.01,.6,.006,c2)}
 // head, hair, hats
 B(0,1.45,0,.26,.28,.26,skin);for(const e of[-.06,.06])B(e,1.6,.131,.035,.035,.01,'#222');
 if(F.spk){if(!hat){B(0,1.69,-.01,.275,.06,.275,hair);let k=0;for(const x of[-.085,0,.085])for(const z of[-.085,0,.085])B(x,1.74,z,.06,.06+(k++%3)*.025,.06,hair)}}else if(F.drd){if(!hat){B(0,1.68,-.01,.28,.08,.28,hair);for(const x of[-.12,-.06,0,.06,.12])B(x,1.33,-.15,.05,.36,.05,hair);for(const sd of[-1,1])for(const z of[-.09,-.02,.05])B(sd*.15,1.39,z,.05,.3,.05,hair);for(const x of[-.09,0,.09])B(x,1.64,.135,.05,.08,.03,hair)}}else{if(!hat||hat.st=='cap')B(0,1.5,-.13,.28,.2,.08,hair);if(!hat)B(0,1.67,-.04,.29,.1,.3,hair)}
 if(hat){const c=hat.c;if(hat.st=='cowboy'){B(0,1.69,0,.64,.025,.56,c);B(0,1.71,-.01,.3,.17,.3,c);B(0,1.715,-.01,.305,.035,.305,hat.c2);B(0,1.86,-.01,.2,.02,.26,shade(c,.85))}
  else if(hat.st=='cap'){B(0,1.66,-.01,.3,.13,.3,c);B(0,1.67,.19,.27,.025,.16,hat.c2||c);if(hat.c2&&hat.st=='cap'&&c=='#f2f0ea')B(0,1.66,.152,.3,.13,.005,hat.c2)}
  else if(hat.st=='beanie'){B(0,1.6,-.01,.3,.19,.3,c);B(0,1.6,-.01,.31,.06,.31,shade(c,.85))}
  else if(hat.st=='hard'){B(0,1.66,0,.32,.15,.33,c);B(0,1.655,.01,.38,.02,.42,c);B(0,1.81,0,.06,.02,.3,shade(c,.85))}}
 // accessories
 const fc=it('face');if(fc&&fc.gtr){B(0,1.3,0,.21,.16,.21,fc.c);B(0,1.42,0,.29,.17,.29,fc.c);for(const[x,y,z,w,h,dd,c]of[[-.08,1.47,.146,.09,.06,.005,'#3b4526'],[.07,1.53,.146,.08,.04,.005,'#8a7a52'],[.05,1.44,.146,.07,.05,.005,'#2f3620'],[-.03,1.33,.106,.1,.05,.005,'#8a7a52'],[.146,1.5,.02,.005,.07,.09,'#3b4526'],[-.146,1.45,-.04,.005,.06,.08,'#8a7a52'],[0,1.55,-.146,.12,.04,.005,'#3b4526']])B(x,y,z,w,h,dd,c)}else if(fc&&fc.robber){const rb=fc.c;B(0,1.43,0,.29,.33,.29,rb);B(0,1.76,0,.27,.05,.27,'#f5d2ab');for(const x of[-.15,.15]){B(x,1.5,-.04,.02,.1,.2,'#cfcfca');B(x,1.53,0,.035,.09,.06,rb)}B(0,1.5,-.148,.28,.1,.01,'#cfcfca');for(const e of[-.065,.065])B(e,1.648,.148,.09,.028,.008,'#e2e2de');B(0,1.585,.147,.27,.08,.005,'#141414');for(const e of[-.062,.062]){B(e,1.6,.151,.052,.042,.004,'#f6f4ee');B(e,1.605,.154,.022,.026,.004,'#2a1a10')}B(0,1.53,.15,.055,.065,.045,'#e9ad82');for(const x of[-.095,.095])B(x,1.52,.148,.05,.035,.004,'#e58b78');B(0,1.46,.147,.16,.05,.004,'#5a1414');B(0,1.478,.149,.14,.02,.004,'#fbfaf4');B(0,1.43,.147,.08,.02,.004,'#e3a27a')}else if(fc&&fc.clown){B(0,1.43,0,.29,.36,.29,fc.c);for(const e of[-.065,.065]){B(e,1.6,.147,.055,.05,.004,'#1d4ed8');B(e,1.6,.15,.025,.025,.004,'#111')}B(0,1.53,.15,.06,.05,.04,'#d4141c');B(0,1.475,.147,.15,.032,.004,'#c0141c');for(const x of[-.085,.085])B(x,1.495,.147,.035,.035,.004,'#c0141c');for(const x of[-.165,.165]){B(x,1.58,-.02,.07,.14,.22,'#e2570f');B(x,1.48,-.02,.06,.1,.18,'#f2c200')}B(0,1.63,-.06,.18,.05,.16,'#e2570f')}else if(fc){B(0,1.43,0,.29,.36,.29,fc.c);B(0,1.565,.144,.2,.065,.004,skin);for(const e of[-.06,.06])B(e,1.6,.147,.035,.035,.004,'#222');B(0,1.49,.146,.1,.025,.004,shade(fc.c,1.8))}
 const ey=it('eyes');if(ey){B(0,1.565,.136,.25,.065,.02,ey.c);if(ey.c2){B(0,1.63,.137,.25,.01,.012,ey.c2);for(const s of[-1,1])B(s*.13,1.58,0,.01,.012,.26,ey.c2)}}
 const nk=it('neck');if(nk){if(F.neck=='chain'){B(0,1.29,.142,.17,.02,.01,nk.c);B(0,1.22,.143,.04,.06,.008,nk.c)}else{B(0,1.3,.142,.22,.1,.012,nk.c);B(0,1.22,.143,.1,.08,.01,nk.c);B(0,1.38,0,.28,.05,.29,nk.c)}}
 const bl=it('belt');if(bl&&!(pan&&pan.st=='bib')){B(0,.77,0,.49,.06,.29,bl.c);if(F.belt=='buckle')B(0,.755,.146,.11,.09,.012,bl.c2);else for(const s of[-1,1]){B(s*.2,.62,.1,.09,.16,.08,bl.c);B(s*.2,.7,.15,.03,.14,.03,bl.c2)}}
 const bk=it('back');if(bk){B(0,.82,-.21,.36,.46,.14,bk.c);B(0,.95,-.285,.26,.2,.03,shade(bk.c,.85));for(const x of[-.13,.13])B(x,.9,.143,.04,.5,.01,shade(bk.c,.7))}
 const hd=it('hands');if(hd)for(const s of[-1,1])B(s*.31,.78,0,.145,.14,.195,hd.c);
 const wr=it('wrist');if(wr)B(.31,.98,0,.14,.04,.19,wr.c);
 return q.mesh(mat)}
function fitMine(){return Object.assign({col:MP.col},FIT.wear)}
// ---- the store building on Marion Pike
function wadeSignTex(){const c=document.createElement('canvas');c.width=1024;c.height=300;const x=c.getContext('2d');x.fillStyle='#d1262b';x.fillRect(0,0,1024,300);x.strokeStyle='#8f1418';x.lineWidth=14;x.strokeRect(7,7,1010,286);
 x.textAlign='center';x.textBaseline='middle';x.font='900 150px Georgia,"Times New Roman",serif';x.fillStyle='#3b3434';x.fillText("WADE'S",524,118);x.fillStyle='#f4ead2';x.fillText("WADE'S",512,108);
 x.font='italic 700 64px "Brush Script MT","Segoe Script",cursive';x.fillStyle='#ffd23a';x.fillText('Boots & Apparel',512,235);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function wadesBuild(){const{x:cx,z:cz,r,W,D,H}=WADE,F0=tf(cx,0,cz,r);let y0=1e9;for(const a of[-1,1])for(const b of[-1,1]){const p=F0(a*W/2,0,b*D/2);y0=Math.min(y0,tri(p[0],p[2]))}y0-=.2;WADE.y0=y0;
 const q=new G(),F=tf(cx,y0,cz,r),B=(x,y,z,w,h,d,c,t)=>q.box(F,x,y,z,w,h,d,c,t),fx=W/2;
 B(0,-2.5,0,W,H+2.5,D,'#a57d5c','#6c6c68');
 for(const y of[.35,1.6,3.1])B(fx+.01,y,0,.02,.06,D,'#8e6748');
 B(0,H-.95,0,W+.6,1.05,D+.6,'#ece8dc','#707070');B(fx+.31,H-.98,0,.04,.06,D+.6,'#c9c5b8');
 // banks of windows with white blinds behind hedges
 for(const[z0,z1]of[[-19.5,-12.5],[-9.5,-3],[3,9.5],[12.5,19.5]]){const L=z1-z0,zm=(z0+z1)/2;B(fx+.02,.75,zm,.05,2.15,L,'#9fb6c2');for(let z=z0+.12;z<z1;z+=L/Math.round(L/1.3))B(fx+.05,.75,z,.04,2.15,.07,'#d9d9d4');B(fx+.04,2.85,zm,.06,.07,L+.1,'#d9d9d4');
  B(fx+.75,0,zm,.95,.95,L-.3,'#2f4a26');B(fx+.75,.95,zm,.8,.12,L-.5,'#3a5a2e')}
 // glass double doors and transom
 B(fx+.02,0,0,.06,2.5,2.9,'#3a3530');B(fx+.05,.08,-.66,.04,2.3,1.2,'#2c3a42');B(fx+.05,.08,.66,.04,2.3,1.2,'#2c3a42');B(fx+.06,1.0,-.12,.04,.08,.04,'#c9c9c4');B(fx+.06,1.0,.12,.04,.08,.04,'#c9c9c4');B(fx+.02,2.5,0,.06,.85,2.9,'#3a3530');B(fx+.05,2.55,0,.04,.7,2.7,'#2c3a42');
 for(const z of[-1.8,1.8])B(fx+.25,1.6,z,.1,.3,.1,'#1e1e1e');
 // landing, steps down to the walk, and a sidewalk along the front
 for(let i=0;i<4;i++)B(fx+.6+i*.45+.9,-i*.15-.15,0,.45+(i?0:1.8),.15+.45,2.8,'#b9b6ae');B(fx+.3,-.6,0,1.6,.62,3.4,'#c3c0b8');
 // the sign over the door
 const sg=new T.Mesh(new T.PlaneGeometry(5.2,1.52),new T.MeshLambertMaterial({map:wadeSignTex(),emissive:0xffffff,emissiveIntensity:.2}));sg.material.emissiveMap=sg.material.map;const sp=F(fx+.42,H-.45,0);sg.position.set(sp[0],sp[1],sp[2]);sg.rotation.y=r+PI/2;world.add(sg);
 {const bx=F(fx+.36,H-.45,0);B(fx+.35,H-1.22,0,.12,1.6,5.4,'#8f1418')}
 // the giant red boot on a pole out front
 {const px=fx+4.2,pz=-6.5,ph=6.4;B(px,-.6,pz,.18,ph+.6,.18,'#2a2a2a');B(px,ph-.5,pz,.08,.08,2.2,'#2a2a2a');B(px,ph-.5,pz,.08,.08,.08,'#2a2a2a');
  const rd='#c8202a',dk='#8e1218';B(px,ph,pz,.75,.35,1.5,rd);B(px,ph,pz+.8,.5,.22,.35,rd);B(px,ph-.08,pz-.55,.55,.25,.35,'#3a1a10');B(px,ph+.3,pz-.15,.8,2.1,.8,rd);B(px,ph+2.38,pz-.15,.86,.14,.86,dk);for(const y of[.9,1.6])B(px,ph+y,pz-.15,.82,.05,.82,dk);
  addOBB(...(p=>[p[0],p[2]])(F(px,0,pz)),r,.3,.3,y0-2,y0+ph)}
 world.add(q.mesh(mat));addOBB(cx,cz,r,W/2,D/2,y0-3,y0+H+1);addOBB(...(p=>[p[0],p[2]])(F(fx+2,0,0)),r,1.4,1.6,y0-3,y0-.05);
 const dp=F(fx+.6,0,0),op=F(fx+4.6,0,0),nx=Math.cos(r),nz=-Math.sin(r);WADE.door={x:dp[0],z:dp[2]};
 ents.push({id:'wades',n:WADE.n,x:dp[0],z:dp[2],ox:op[0],oz:op[2],nx,nz,tx:dp[0],tz:dp[2]})}
// ---- inside
function wadeBoot(q,f,x,y,z,c,k,dir=1){const B=(a,b,cc,w,h,d,col)=>q.box(f,x+a*dir,y+b,z+cc,w,h,d,col);
 if(k=='cowboy'){B(0,0,0,.26,.1,.09,c);B(.1,0,0,.08,.04,.08,c);B(-.1,0,0,.05,.06,.08,'#2a1a10');B(-.06,.08,0,.11,.3,.1,c);B(-.06,.32,0,.115,.03,.105,'#c9a26b')}
 else if(k=='sneaker'){B(0,0,0,.27,.09,.1,c);B(0,0,0,.275,.025,.105,'#f4f4f2')}
 else{B(0,0,0,.27,.1,.1,c);B(0,0,0,.275,.03,.105,'#2a2420');B(-.05,.08,0,.13,.17,.105,c)}}
function wadesEnter(){S.place='wades';S.mode='in';room.clear();const w=18,d=26,H=3.6,q=new G(),f=tf(0,0,0,0),obs=[],ob=(x,z,hw,hd)=>obs.push([x,z,hw,hd]),B=(x,y,z,ww,h,dd,c)=>q.box(f,x,y,z,ww,h,dd,c),rr=(i)=>{const s=Math.sin(i*12.9898)*43758.5453;return s-Math.floor(s)};
 // carpet with a wood-plank aisle to the door, drop ceiling with light panels
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){const x=-w/2+i,z=-d/2+j,aisle=Math.abs(x+.5)<2&&z>-6;q.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],aisle?((i+j)%2?'#8a6a48':'#7e6040'):((i+j)%2?'#6e665c':'#655e55'));q.quad([x,H,z],[x+1,H,z],[x+1,H,z+1],[x,H,z+1],(i%3==1&&j%3==1)?'#fffbea':'#eceae2')}
 B(0,0,-d/2-.1,w,H,.2,'#e6dcc6');B(0,0,d/2+.1,w,H,.2,'#e6dcc6');for(const s of[-1,1]){B(s*(w/2+.1),0,0,.2,H,d,'#e6dcc6');B(s*(w/2-.02),0,0,.06,1,d,'#7a5634');B(s*(w/2-.03),1,0,.07,.05,d,'#5a3d22')}B(0,0,-d/2+.02,w,1,.06,'#7a5634');
 for(const s of[-1,1]){B(s*5,0,d/2-.02,8,1,.06,'#7a5634')}B(0,0,d/2+.02,2.6,2.4,.08,'#2c3a42');B(0,2.4,d/2,2.8,.12,.1,'#3a3530');
 // boot wall: five shelves of work boots, western boots and sneakers along the back
 const KC={work:['#b5874d','#5a3a22','#6b5a46','#3a2a1e','#8a6a3a'],cowboy:['#6b3f1f','#1d1a18','#a8642f','#4a2a16','#8e5a32'],sneaker:['#efefec','#222326','#7d8085','#2f4f86']};
 for(let sh=0;sh<5;sh++){const y=.35+sh*.62;B(0,y-.04,-d/2+.3,w-.6,.04,.55,'#6b4a2a');for(let i=0;i<30;i++){const x=-w/2+.75+i*.57,k=x<-2.5?'work':x<3.5?'cowboy':'sneaker',pal=KC[k];wadeBoot(q,f,x,y,-d/2+.32,pal[(i*3+sh*7)%pal.length],k,(i+sh)%2?1:-1)}}
 for(const x of[-w/2+.3,-2.6,3.4,w/2-.3])B(x,0,-d/2+.3,.08,3.3,.6,'#5a3d22');ob(0,-d/2+.3,w/2,.5);
 // try-on benches and stacks of boot boxes
 for(const x of[-4.5,1,5.5]){B(x,0,-d/2+2.6,2.4,.45,.6,'#6b4a2a');ob(x,-d/2+2.6,1.2,.35)}
 for(const[x,z,n]of[[-7.6,-9.2,6],[7.6,-9.2,5],[-1.8,-9.6,4]]){for(let i=0;i<n;i++){const o=i%2?'#e3711f':'#1e1e1e';B(x,i*.22,z,.62,.22,.4,o);B(x,i*.22+.08,z+.205,.4,.06,.01,i%2?'#1e1e1e':'#e3711f')}ob(x,z,.4,.3)}
 // left wall: denim cubbies, then the hat wall near the front
 for(let row=0;row<5;row++)for(let i=0;i<11;i++){const z=-8.4+i*.95,y=.15+row*.5,c=['#2e4a78','#6f8fb8','#1e1f23','#3f5f8f','#b39a6c'][(i+row*2)%5];B(-w/2+.35,y,z,.6,.46,.9,'#8a6a48');for(let k=0;k<3;k++)B(-w/2+.4,y+.03+k*.1,z,.5,.09,.75,shade(c,1-k*.06))}ob(-w/2+.35,-3.6,.4,5.4);
 sign(room,'DENIM',-w/2+.06,2.85,-3.6,PI/2,3,.55,{bg:'#5a3d22',fg:'#f4ead2',em:.25});
 for(let row=0;row<4;row++)for(let i=0;i<9;i++){const z=3.4+i*.85,y=1.05+row*.55,hs=['#d9c27e','#1f1e1d','#8a6a48','#b3262b','#5b6440','#f2f0ea','#e5641c'],c=hs[(i*2+row*3)%hs.length],cow=row<2;B(-w/2+.08,y,z,.12,.04,.04,'#3a2a1a');
  if(cow){B(-w/2+.3,y-.1,z,.42,.02,.5,c);B(-w/2+.3,y-.08,z,.2,.16,.24,c);B(-w/2+.3,y-.06,z,.205,.03,.245,'#5a3a22')}else{B(-w/2+.27,y-.12,z,.24,.14,.26,c);B(-w/2+.45,y-.12,z,.14,.02,.22,c)}}
 sign(room,'HATS',-w/2+.06,3.25,6.8,PI/2,2.2,.45,{bg:'#5a3d22',fg:'#f4ead2',em:.25});ob(-w/2+.3,6.8,.3,3.8);
 // right wall: shirts and jackets on wall rails, fitting rooms and a mirror in back
 for(const[y,z0,z1]of[[1.95,-3.5,4.5],[.95,-3.5,4.5]]){B(w/2-.3,y+.95,(z0+z1)/2,.04,.04,z1-z0,'#9aa0a6');for(let z=z0+.2,i=0;z<z1;z+=.22,i++){const pal=y>1.5?['#a82424','#2f4f86','#8fb2d4','#ecebe6','#2f5b38','#222326','#c9b99a']:['#8a5a2b','#4a6a96','#1c1c1e','#5b6440','#22325a','#5a3d22'],c=pal[Math.floor(i/3)%pal.length];B(w/2-.45,y,z,.5,.85,.05,c);B(w/2-.3,y+.85,z,.02,.1,.01,'#9aa0a6')}}
 sign(room,'SHIRTS & OUTERWEAR',w/2-.06,3.25,.5,-PI/2,4.4,.45,{bg:'#5a3d22',fg:'#f4ead2',em:.25});ob(w/2-.45,.5,.5,4.2);
 for(const z of[-10.6,-8.4]){B(w/2-1.1,0,z+1.1,2,2.4,.08,'#d8cfbb');B(w/2-.1,2.25,z,.04,.04,2,'#9aa0a6');B(w/2-1.05,.15,z,.04,2.1,2,'#7a2a2a')}B(w/2-1.1,0,-11.7,2,2.4,.08,'#d8cfbb');ob(w/2-1,-9.5,1.1,2.3);
 sign(room,'FITTING ROOMS',w/2-1.2,2.7,-7.25,0,1.9,.32,{bg:'#5a3d22',fg:'#f4ead2',em:.25});
 B(w/2-.05,.2,-5.2,.05,2.3,1.2,'#5a3d22');B(w/2-.09,.3,-5.2,.04,2.1,1.0,'#cfdbe2');B(w/2-.1,.3,-5.45,.035,2.1,.2,'#f2f6f8');
 // round clothing racks and folded-tee tables on the floor
 for(const[x,z,set]of[[-4,-4,0],[4.2,-4.5,1],[-4.4,1.5,2],[4.2,1.2,3]]){B(x,0,z,.5,.08,.5,'#555');B(x,0,z,.06,1.45,.06,'#9aa0a6');const pal=[['#a82424','#2f4f86','#2f5b38'],['#8a5a2b','#22325a','#5b6440'],['#ecebe6','#222326','#8d9093'],['#4a6a96','#c9b99a','#b3262b']][set];
  for(let i=0;i<20;i++){const a=i/20*PI*2,fr=tf(x,0,z,a);q.box(fr,0,.55,.62,.48,.85,.04,pal[Math.floor(i/4)%3])}const rg=tf(x,0,z,0);for(let i=0;i<16;i++){const a=i/16*PI*2;q.box(rg,Math.sin(a)*.66,1.42,Math.cos(a)*.66,.12,.03,.12,'#9aa0a6')}ob(x,z,.85,.85)}
 for(const[x,z]of[[-4.5,7.2]]){B(x,0,z,2.4,.8,1.3,'#6b4a2a');B(x,.8,z,2.5,.04,1.4,'#5a3d22');for(let i=0;i<4;i++)for(let k=0;k<3;k++)B(x-.9+i*.6,.84+k*.06,z+(k%2?.15:-.15)*0,.48,.055,.9,['#ecebe6','#222326','#b3262b','#8d9093'][(i+k)%4]);ob(x,z,1.3,.75)}
 // checkout: counter, register, accessory case, clerk
 const cx=6.2,cz=9.2;B(cx,0,cz,.9,1.02,3.4,'#6b4a2a');B(cx,1.02,cz,1,.06,3.5,'#3a2a1a');B(cx,1.08,cz+.9,.4,.3,.5,'#2b2f33');B(cx,1.08,cz-.5,.26,.03,.32,'#e8e8e4');ob(cx,cz,.55,1.75);
 B(cx,0,cz-3.6,.75,.95,3,'#5a3d22');B(cx,.95,cz-3.6,.8,.05,3.05,'#bcd3dc');for(let i=0;i<9;i++){const z=cz-4.9+i*.32,c=['#111214','#d4af37','#b3262b','#3a2616','#1d1d1f'][i%5];B(cx,.7,z,.12,.05,.18,c)}ob(cx,cz-3.6,.45,1.55);
 const ck=person('#5a3d22','#5a4630');ck.position.set(cx+1.25,0,cz);ck.rotation.y=-PI/2;room.add(ck);
 sign(room,'CHECKOUT',w/2-.06,2.75,cz,-PI/2,2,.4,{bg:'#d1262b',fg:'#f4ead2',em:.3});
 sign(room,['BOOTS & SHOES','WORK  ·  WESTERN  ·  CASUAL'],0,3.33,-d/2+.12,0,6,.5,{bg:'#d1262b',fg:'#f4ead2',em:.3});
 room.add(q.mesh(mat,0,0));room.add(new T.HemisphereLight(0xfff6e6,0x5a4a3a,1.5));for(const[x,z]of[[-4,-6],[4,-6],[-4,4],[4,4],[0,-10],[0,9]]){const L=new T.PointLight(0xfff1d6,9,13,1.6);L.position.set(x,3.2,z);room.add(L)}
 RM={w,d,obs,seats:[],clerk:ck,cx:99,cz:99,wcx:cx,wcz:cz};world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=d/2-1.1;S.yaw=0;S.pitch=0;
 toast(`${WADE.n}. ${P.wades.hi}`)}
function wadesAction(){const x=S.ix,z=S.iz,e=RM;if(!e||e.wcx==null)return null;
 if(Math.abs(z-e.wcz)<2.2&&Math.abs(x-e.wcx)<2.3)return['Shop everything',()=>fitUI('top')];
 if(Math.abs(z-(e.wcz-3.6))<1.9&&Math.abs(x-e.wcx)<2)return['Shop accessories',()=>fitUI('acc')];
 if(x>e.w/2-2.4&&Math.abs(z+5.2)<1.4)return['Change outfit',()=>fitUI('mine')];
 if(z<-e.d/2+3.6)return['Shop boots & shoes',()=>fitUI('shoes')];
 if(x<-e.w/2+2.2&&z>2.5)return['Shop hats',()=>fitUI('hat')];
 if(x<-e.w/2+2.2)return['Shop pants',()=>fitUI('pants')];
 if(x>e.w/2-2.2&&z>-4)return['Shop shirts & jackets',()=>fitUI('top')];
 for(const[rx,rz,t]of[[-4,-4,'top'],[4.2,-4.5,'outer'],[-4.4,1.5,'top'],[4.2,1.2,'outer'],[-4.5,7.2,'top']])if(Math.hypot(x-rx,z-rz)<2.1)return[t=='outer'?'Shop jackets':'Shop shirts',()=>fitUI(t)];
 return null}
// ---- the shop menu with a try-on preview
const WPV={};
function wpRender(F){const cv=$('wpcv');if(!cv)return;if(!WPV.r){WPV.r=new T.WebGLRenderer({canvas:document.createElement('canvas'),antialias:true,alpha:true,preserveDrawingBuffer:true});WPV.r.setPixelRatio(Math.min(2,devicePixelRatio||1));WPV.sc=new T.Scene();WPV.sc.add(new T.HemisphereLight(0xffffff,0x6a5a48,2.2));const dl=new T.DirectionalLight(0xffffff,1.6);dl.position.set(2,3,4);WPV.sc.add(dl);WPV.cam=new T.PerspectiveCamera(30,180/250,.1,20);WPV.cam.position.set(0,1.05,4.1);WPV.cam.lookAt(0,.95,0)}
 WPV.r.setSize(180,250,false);if(WPV.m)WPV.sc.remove(WPV.m);WPV.m=fitBody(F);WPV.sc.add(WPV.m);WPV.F=F;cancelAnimationFrame(WPV.raf);const t0=performance.now();
 const loop=()=>{const c=$('wpcv');if(!c||$('menu').style.display!='flex')return;WPV.m.rotation.y=Math.sin((performance.now()-t0)/1400)*.9;WPV.r.render(WPV.sc,WPV.cam);const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(WPV.r.domElement,0,0,c.width,c.height);WPV.raf=requestAnimationFrame(loop)};loop()}
const TRUNK_S=['hat','face','eyes','neck','belt','back','hands','wrist'];
function fitUI(tab,home,trunk){let cur=home?'mine':tab,trial=null;if(trunk)snd(140,.18,'square',.06);const draw=()=>{const list=Object.entries(ITEMS).filter(([id,it])=>(!it.gift||FIT.own.includes(id))&&(cur=='mine'?FIT.own.includes(id)&&(!trunk||TRUNK_S.includes(it.s)):cur=='acc'?['face','eyes','neck','belt','back','hands','wrist'].includes(it.s):it.s==cur));
  const F=fitMine();if(trial)F[ITEMS[trial].s]=trial;
  $('menub').innerHTML=`<h2>${trunk?'Trunk':home?'Your wardrobe':WADE.n}</h2><p>${trunk?'Your hats, masks, glasses and other accessories ride along in here. Tap one to put it on or take it off.':home?'Everything you own. Tap anything to put it on or take it off.':cur=='mine'?'Your closet. Tap anything to put it on or take it off.':P.wades.hi+' Tap an item to try it on.'} You have ${money(S.money)}.</p>
  <div style="display:${home?'none':'flex'};gap:6px;flex-wrap:wrap;margin:0 0 10px">${FIT_TABS.map(([k,n])=>`<button class="wt" data-t="${k}" style="padding:7px 11px;border-radius:999px;font-weight:800;${k==cur?'background:#d1262b;color:#fff':'background:#ece6d4'}">${n}</button>`).join('')}</div>
  <div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap"><canvas id="wpcv" width="360" height="500" style="width:150px;height:208px;border-radius:12px;background:linear-gradient(#f6f1e4,#e2d7bd);flex:none" aria-label="Preview of your outfit"></canvas>
  <div style="flex:1 1 220px;max-height:330px;overflow:auto">${list.length?list.map(([id,it])=>{const own=FIT.own.includes(id),on=FIT.wear[it.s]==id;return`<div class="row wi" data-i="${id}" style="cursor:pointer;${trial==id?'background:#fff4d6;border-radius:8px':''}"><span style="width:18px;height:18px;border-radius:5px;background:${it.c};box-shadow:inset 0 0 0 1px #0003;flex:none"></span><b style="flex:1">${it.n}${it.d?`<br><span style="font-weight:500;font-size:13px;opacity:.75">${it.d}</span>`:''}</b><span>${own?(on?'Wearing':'Owned'):money(it.$)}</span><button class="wb" data-i="${id}" style="min-width:74px;${!own?'background:#00693e;color:#fff':''}">${own?(on?'Take off':'Wear'):'Buy'}</button></div>`}).join(''):(trunk?'<p>No accessories yet. Hats, masks and the rest from Wade’s or Dan show up here.</p>':'<p>Nothing here yet. Buy something and it lands in your closet.</p>')}</div></div>
  <div class="act"><button id="wx" class="p">Done</button></div>`;
  $('menub').querySelectorAll('.wt').forEach(b=>b.onclick=()=>{cur=b.dataset.t;trial=null;draw()});
  $('menub').querySelectorAll('.wi').forEach(r=>r.onclick=e=>{if(e.target.classList.contains('wb'))return;const id=r.dataset.i;trial=trial==id?null:id;const st=r.parentNode.scrollTop;draw();const L=$('menub').querySelector('.wi')?.parentNode;if(L)L.scrollTop=st});
  $('menub').querySelectorAll('.wb').forEach(b=>b.onclick=()=>{const id=b.dataset.i,it=ITEMS[id],own=FIT.own.includes(id),L=b.closest('.wi').parentNode,st=L.scrollTop;
   if(!own){if(it.$>S.money+.001){toast(`${it.n} is ${money(it.$)}. You have ${money(S.money)}.`,2600);return}S.money-=it.$;FIT.own.push(id);FIT.wear[it.s]=id;save();hud();snd(880,.12);toast(`Bought ${it.n.toLowerCase()} for ${money(it.$)}. You're wearing it.`,2400)}
   else if(FIT.wear[it.s]==id)delete FIT.wear[it.s];else FIT.wear[it.s]=id;
   if(it.s=='pants'&&ITEMS[id].st=='bib'&&FIT.wear.belt)0;trial=null;fitSave();draw();const L2=$('menub').querySelector('.wi')?.parentNode;if(L2)L2.scrollTop=st});
  $('wx').onclick=()=>dlg('menu',false);wpRender(F)};dlg('menu',true);draw()}
// riders on motorcycles and dirt bikes wear the rider's own outfit
function fitRider(F,y){const q=new G(),f=tf(0,0,0,0),it=s=>F[s]?ITEMS[F[s]]:null,B=(x,yy,z,w,h,d,c)=>q.box(f,x,yy,z,w,h,d,c),skin='#e7bd9b';
 const top=it('top'),out=it('outer'),pan=it('pants'),sho=it('shoes'),hat=it('hat'),tc=top?top.c:(F.col||'#2b4a7a'),pc=pan?pan.c:'#3b4658',st=top?top.st:'',short=st=='tee'||st=='polo'||st=='tank';
 const bc=out?out.c:tc,ac=out&&out.st!='vest'?out.c:tc;
 B(0,y,-.3,.42,.6,.26,bc);if(out&&out.st=='vest')B(0,y+.1,-.3,.3,.48,.27,tc);
 if(!out&&st=='plaid')for(const yy of[y+.15,y+.38])B(0,yy,-.3,.43,.04,.27,top.c2);if(!out&&st=='hivis')B(0,y+.22,-.3,.43,.05,.27,top.c2);if(!out&&st=='hood')B(0,y+.5,-.45,.3,.22,.08,top.c2);if(out&&(out.st=='coat'||out.st=='camo'||out.st=='puffer'))B(0,y+.56,-.31,.44,.07,.28,out.c2);
 for(const s of[-1,1]){if(short&&!out){B(s*.24,y+.3,.12,.1,.1,.26,skin);B(s*.24,y+.3,-.12,.105,.105,.24,st=='tank'?skin:tc)}else B(s*.24,y+.3,0,.1,.1,.5,ac);if(it('hands'))B(s*.24,y+.29,.25,.11,.11,.08,it('hands').c);
  B(s*.17,y-.22,-.15,.12,.18,.4,pc);if(pan&&pan.st=='shorts'){B(s*.2,y-.55,0,.12,.4,.12,skin);B(s*.2,y-.32,0,.125,.12,.125,pc)}else B(s*.2,y-.55,0,.12,.4,.12,pc);
  if(sho){const h=Math.max(.1,Math.min(.4,sho.h));B(s*.2,y-.58,0,.13,h,.13,sho.c);B(s*.2,y-.58,.06,.13,.08,.2,sho.c);if(sho.st=='cowboy')B(s*.2,y-.58+h-.04,0,.135,.03,.135,sho.c2)}}
 B(0,y+.6,-.22,.26,.28,.26,skin);if(it('eyes'))B(0,y+.72,-.085,.25,.06,.02,it('eyes').c);
 if(hat){const c=hat.c;if(hat.st=='cowboy'){B(0,y+.84,-.22,.6,.025,.52,c);B(0,y+.86,-.23,.29,.16,.29,c);B(0,y+.865,-.23,.295,.035,.295,hat.c2)}else if(hat.st=='cap'){B(0,y+.8,-.23,.3,.13,.3,c);B(0,y+.81,-.03,.27,.025,.16,hat.c2||c)}else if(hat.st=='beanie')B(0,y+.76,-.23,.3,.18,.3,c);else B(0,y+.81,-.22,.32,.15,.33,c)}else B(0,y+.84,-.22,.3,.2,.3,'#202020');
 if(it('back'))B(0,y+.08,-.5,.34,.42,.14,it('back').c);if(it('neck'))B(0,y+.5,-.16,.2,.08,.02,it('neck').c);
 const m=q.mesh(mat);m.userData.y=y;return m}
function riderFit(car,F){if(!car||!car.rider)return;const old=car.rider,nb=fitRider(F,old.userData.y);nb.visible=old.visible;nb.position.copy(old.position);car.remove(old);car.add(nb);car.rider=nb}
// ---- Crews: invite anyone online. The crew runs the leader's heist together: shared setups, shared heat, PvP off between you, everyone gets paid
var CR={lead:null,saved:null,last:null,pend:{},ev:[],evN:0,inv:null,away:0,lostT:0,echo:0,vtSent:0,house:null};
function crewOn(){return typeof CR!='undefined'&&!!CR.lead}
function crewLeader(){return crewOn()&&CR.lead===MP.sid}
function crewMember(){return crewOn()&&CR.lead!==MP.sid}
function crewPeers(){if(!crewOn()||!MP.peers)return[];return[...MP.peers.values()].filter(p=>p.presence&&p.presence.cr===CR.lead&&p.presence.sid&&p.presence.sid!==MP.sid)}
function crewHas(p){return crewOn()&&!!p&&!!p.presence&&p.presence.cr===CR.lead}
function leadPeer(){if(!crewMember()||!MP.peers)return null;for(const p of MP.peers.values())if(p.presence&&p.presence.sid===CR.lead)return p;return null}
function crewHomeDoor(){const k=crewMember()?CR.house:OWN;return k?ents.find(e=>e.id==(k=='big'?'home':'h_'+k)):null}
function crewEv(k,a){CR.evN=Math.max(CR.evN+1,Date.now()%1e9);CR.ev.push({n:CR.evN,k,a});if(CR.ev.length>8)CR.ev.shift();MP.lastSent=''}
function crewSend(o){if(!crewOn()&&!CR.inv)return;if(crewOn()){if(crewLeader()){o.ct=+S.t.toFixed(2);if(CR.ctw)o.cw=CR.ctw}if(cops.length)o.cp=cops.slice(0,8).map(c=>[+c.x.toFixed(1),+c.z.toFixed(1),+c.h.toFixed(2),c.block?1:0,c.int?1:0])}if(CR.lead)o.cr=CR.lead;if(CR.inv&&Date.now()-CR.inv.at<60000)o.ci={n:CR.inv.n,to:CR.inv.to,from:CR.inv.from};if(CR.ev.length)o.ce=CR.ev;
 if(crewLeader())o.hs={j:H.job?1:0,v:H.van?1:0,c:H.cs.map(v=>v?1:0).join(''),d:H.drill?1:0,h:OWN||''};if(VAN.o&&S.car===VAN.o)o.wv=1;else if(VAN.o&&VAN.o.mv&&cars.includes(VAN.o)&&H.job&&!H.van)o.wvp=[+VAN.o.x.toFixed(1),+VAN.o.z.toFixed(1),+VAN.o.h.toFixed(2)];bhSend(o);bfSend(o);try{djSend(o);dsSend(o)}catch(e){}}
function crewVanDrop(){const o=VAN.o;if(o&&cars.includes(o)&&S.car!==o){world.remove(o.m);cars.splice(cars.indexOf(o),1)}if(S.car!==o)VAN.o=null}
function crewJoin(lead,nm){if(crewOn())crewLeave(true);CR.saved={job:H.job,van:H.van,cs:H.cs.slice(),drill:H.drill,dhot:H.dhot};CR.lead=lead;CR.last=null;CR.pend={};CR.away=0;CR.lostT=0;CR.inv=null;
 crewVanDrop();try{vtClear()}catch(e){}MP.lastSent='';snd(880,.15);toast(`You’re in ${nm}’s crew.`,3000);hud()}
function crewLeave(quiet){if(!crewOn())return;const wasMember=crewMember();CR.lead=null;CR.inv=null;CR.pend={};CR.last=null;
 if(wasMember&&CR.saved){crewVanDrop();try{vtClear()}catch(e){}Object.assign(H,{job:CR.saved.job,van:CR.saved.van,cs:CR.saved.cs.slice(),drill:CR.saved.drill,dhot:CR.saved.dhot});CR.saved=null;heistSave();if(H.job)vanSpawn()}
 MP.lastSent='';if(!quiet)toast(wasMember?'You left the crew. Your own job is back where you left it.':'You broke up the crew.',3200);hud()}
function crewInvited(p,pr){const nm=clean(nameOf(p));
 $('menub').innerHTML=`<h2>Crew invite</h2><p>${nm} wants you in their crew.</p><p style="font-size:14px">Crews take on jobs together, share the heat and split the payout. PvP is off between crew members.${crewOn()?' You’ll leave your current crew.':''}${H.job&&!crewMember()?' Your own progress is saved and comes back if you leave.':''}</p><div class="act"><button id="cn">No thanks</button><button id="cy" class="p">Join the crew</button></div>`;
 dlg('menu',true);$('cy').onclick=()=>{dlg('menu',false);crewJoin(pr.sid,nm)};$('cn').onclick=()=>dlg('menu',false)}
function crewApply(p,e){const nm=clean(nameOf(p)),lead=crewLeader(),now=performance.now();
 if(e.k=='msh'||e.k=='msk'){try{msEv(e.k,e.a)}catch(x){}return}
 if(e.k=='cs'&&lead&&CASE[e.a]&&!H.cs[e.a]){H.cs[e.a]=1;heistSave();toast(`${nm} got a photo of ${CASE[e.a][2]}.`,3000)}
 else if(e.k=='drill'){if(lead){H.drill=1;heistSave()}try{wzAngry()}catch(x){}toast(`${nm} stole the drill. The road crew called the sheriff!`,3200)}
 else if(e.k=='dused'){if(lead){H.drill=0;heistSave()}}
 else if(e.k=='van'){if(lead){H.van=1;heistSave();if(!VAN.o)vanSpawn()}CR.away=0;toast(`${nm} parked the work van at ${lead?'your':'the leader’s'} house.`,3200)}
 else if(e.k=='vfail'){if(lead){H.van=0;heistSave();crewVanDrop();vanSpawn()}CR.away=0;toast(`${nm} wrecked the work van. There’s another one in the Vertiv garage.`,4000)}
 else if(e.k=='vt'){if(VAN.o&&S.car!==VAN.o)crewVanDrop();CR.away=1;toast(`${nm} has the work van. Cover them!`,2600)}
 else if(e.k=='done'){CR.vh={};if(lead){H.job=0;H.van=0;H.cs=[0,0,0];H.last=Date.now();heistSave();crewVanDrop()}}
 else if(e.k=='vtal'){if(VTS.on&&!VTS.al){CR.echo=1;try{vtAlarm(`${nm} got spotted at Vertiv!`)}catch(x){}CR.echo=0}}
 else if(e.k=='heat'){const n=Math.max(1,Math.min(4,e.a|0));if(n>S.wanted&&S.mode!='title'){CR.echo=1;S.hw=1;S.hwMark=1;setWanted(n,`${nm} has the sheriff on the crew.`);CR.echo=0}}
 else if(e.k=='vh'&&['cut','gko','safe','alarm'].includes(e.a)){const was=CR.vh[e.a];CR.vh[e.a]=1;if(S.place=='vhall'&&!was){crewVhSync();if(e.a=='gko')toast(`${nm} took out the guard.`,2200);else if(e.a=='cut')toast(`${nm} cut the camera feed.`,2200);else if(e.a=='safe')toast(`${nm} cracked the safe. Get out!`,2600)}}
 else if(e.k=='start'&&!lead&&(CR.vh={}))toast(`${nm} started the Village Hall job. Follow the yellow light.`,4000);
 else if(typeof e.k=='string'&&(e.k.startsWith('bf')||e.k.startsWith('bd')||e.k=='bcl'))bfEv(e.k,e.a,nm,lead);
 else if(e.k=='bmk'||e.k=='bmt')bhMarEv(e.k,e.a,nm);
 else if(e.k=='dj'&&DJ_MSG[e.a]){if(lead)djSet(e.a);toast(`${nm} ${DJ_MSG[e.a]}`,3200)}
 else if(typeof e.k=='string'&&e.k.startsWith('bk'))dsEv(e.k,e.a,nm,lead,p);
 else if(e.k=='bh'&&BH_MSG[e.a]){if(lead)bhSet(e.a);toast(`${nm} ${BH_MSG[e.a]}`,3200)}
 MP.lastSent=''}
function crewRecv(p,pr){if(p.crS===undefined){p.crS=1;p.ciN=pr.ci?pr.ci.n:null;p.ceN=Array.isArray(pr.ce)&&pr.ce.length?pr.ce[pr.ce.length-1].n:0;return}
 if(pr.ci&&pr.ci.n!==p.ciN){p.ciN=pr.ci.n;if(Array.isArray(pr.ci.to)&&pr.ci.to.includes(MP.sid)&&pr.ci.from===pr.sid&&!open)crewInvited(p,pr)}
 if(Array.isArray(pr.ce))for(const e of pr.ce.slice(-8)){if(!e||!(e.n>p.ceN))continue;p.ceN=e.n;if(crewHas(p)&&typeof e.k=='string')try{crewApply(p,e)}catch(x){console.warn('crew',x)}}}
function crewTick(dt){if(!crewOn())return;crewVanPark();if(VAN.o&&S.car===VAN.o){VAN.o.mv=1;if(!CR.vtSent){CR.vtSent=1;crewEv('vt')}}else if(S.car!==VAN.o)CR.vtSent=0;
 if(!crewMember())return;const L=leadPeer(),now=performance.now();
 if(!L||L.presence.cr!==CR.lead){CR.lostT+=dt;if(CR.lostT>15){toast('Your crew leader is gone. The crew broke up.',3500);crewLeave(true);return}}else CR.lostT=0;
 // what you did since the last update goes to the leader
 if(CR.last){const a=CR.last,P=CR.pend;for(let i=0;i<3;i++)if(H.cs[i]&&!a.cs[i]){crewEv('cs',i);P['cs'+i]=now}
  if(H.drill&&!a.drill){crewEv('drill');P.drill=now}else if(!H.drill&&a.drill){crewEv('dused');P.dused=now}
  if(H.van&&!a.van){crewEv('van');P.van=now}else if(!H.van&&a.van&&a.job&&H.job){crewEv('vfail');P.vfail=now}
  if(!H.job&&a.job){crewEv('done');P.done=now}}
 // then mirror the leader's job, keeping your own recent changes until the leader confirms them
 const hs=L&&L.presence.hs,live=k=>CR.pend[k]&&now-CR.pend[k]<8000;let job=0,van=0,cs=[0,0,0],drill=0;
 if(hs){job=hs.j?1:0;van=hs.v?1:0;cs=[0,1,2].map(i=>(hs.c||'')[i]=='1'?1:0);drill=hs.d?1:0;CR.house=HOMES[hs.h]?hs.h:null}
 for(let i=0;i<3;i++)if(live('cs'+i))cs[i]=1;if(live('drill'))drill=1;if(live('dused'))drill=0;if(live('van'))van=1;if(live('vfail'))van=0;if(live('done')){job=0;van=0;cs=[0,0,0]}
 if(!job&&H.job){crewVanDrop();CR.vh={}}if(van&&!H.van)CR.away=0;H.job=job;H.van=van;H.cs=cs;H.drill=drill;CR.last={job,van,cs:cs.slice(),drill};
 // your own copy of the work van
 if(!job){if(VAN.o&&S.car!==VAN.o)crewVanDrop();return}
 const someoneHasIt=crewPeers().some(p=>p.presence.wv);
 if(!VAN.o&&!someoneHasIt&&(van||!CR.away))vanSpawn()}
// a crewmate parked the work van partway: put your copy right where they left it, so anyone in the crew can finish the drive
function crewVanPark(){if(!H.job||H.van||(VAN.o&&S.car===VAN.o))return;const ps=crewPeers();if(ps.some(p=>p.presence.wv))return;
 const pk=ps.find(p=>Array.isArray(p.presence.wvp)&&p.presence.wvp.length==3&&p.presence.wvp.every(v=>typeof v=='number'&&isFinite(v)));if(!pk)return;const[x,z,h]=pk.presence.wvp;
 if(!VAN.o||!cars.includes(VAN.o)){VAN.o=null;vanSpawn([x,z,h]);if(VAN.o){VAN.o.mv=1;VAN.o.y=ground(x,z);place(VAN.o)}}else if(Math.hypot(VAN.o.x-x,VAN.o.z-z)>2.5){VAN.o.x=x;VAN.o.z=z;VAN.o.h=h;VAN.o.v=0;VAN.o.y=ground(x,z);place(VAN.o);VAN.o.mv=1}CR.away=0}
function crewUI(){const me=MP.sid,mates=crewPeers(),others=MP.peers?[...MP.peers.values()].filter(p=>p.presence&&p.presence.sid&&p.presence.sid!==me&&!crewHas(p)):[],L=leadPeer();
 const who=p=>clean(nameOf(p));let body='';
 if(crewOn()){body+=`<p>${crewLeader()?'You lead this crew. Your jobs are the crew’s jobs.':`You’re in ${L?who(L)+'’s':'a'} crew.`}</p>`;
  body+=`<div class="row"><b>${crewLeader()?'You (leader)':'You'}</b><span></span></div>`+(crewMember()&&L?`<div class="row"><b>${who(L)} (leader)</b><span></span></div>`:'')+mates.filter(p=>p!==L).map(p=>`<div class="row"><b>${who(p)}</b><span></span></div>`).join('')}
 else body+='<p>Team up with other players. Crews take on jobs together, share the heat and split the payout, and PvP is off between crew members. Whoever sends the invites leads the crew.</p>';
 if(!crewMember()){body+=`<h3 style="margin:12px 0 6px;font-size:16px">Invite someone</h3>`+(others.length?others.map(p=>`<div class="row"><b>${who(p)}</b><button class="ci" data-s="${String(p.presence.sid).replace(/[^\w-]/g,'')}">${CR.inv&&CR.inv.to.includes(p.presence.sid)&&Date.now()-CR.inv.at<60000?'Invited':'Invite'}</button></div>`).join(''):'<p style="opacity:.8">Nobody else is online right now.</p>')}
 $('menub').innerHTML=`<h2>Crew</h2>${body}<div class="act">${crewOn()?`<button id="crl">${crewLeader()?'Break up the crew':'Leave the crew'}</button>`:''}<button id="crx" class="p">Done</button></div>`;
 $('menub').querySelectorAll('.ci').forEach(b=>b.onclick=()=>{if(mates.length>=3){toast('A crew is four people at most.',2200);return}const sid=b.dataset.s;if(!CR.lead){CR.lead=MP.sid}const to=CR.inv&&Date.now()-CR.inv.at<60000?CR.inv.to.filter(s=>s!==sid).concat(sid):[sid];CR.inv={n:Date.now()%1e9,to,from:MP.sid,at:Date.now()};MP.lastSent='';b.textContent='Invited';toast('Invite sent.',1800);hud()});
 if($('crl'))$('crl').onclick=()=>{crewLeave();crewUI()};$('crx').onclick=()=>dlg('menu',false);dlg('menu',true)}
(()=>{const m=$('mutes');if(!m)return;const b=document.createElement('button');b.id='crewb';b.type='button';b.textContent='Crew';b.style.cssText='margin:10px 0 0;width:100%;min-height:44px;border-radius:9px;font-weight:800;background:#00693e;color:#fff';b.onclick=()=>{dlg('say',0);crewUI()};m.insertAdjacentElement('beforebegin',b)})();
// share heat and the Vertiv alarm with the crew
{const sw=setWanted;setWanted=function(n,why){const b=S.wanted;sw(n,why);if(!CR.echo&&crewOn()&&S.hw&&S.wanted>b)crewEv('heat',S.wanted)}}
{const va=vtAlarm;vtAlarm=function(why){va(why);if(!CR.echo&&crewOn())crewEv('vtal')}}
// crews inside the Village Hall: anyone in the crew can follow a crewmate in, and the camera, guard, alarm and safe stay in sync
CR.vh={};
function crewVanAtHall(){return crewPeers().some(p=>{const g=p.presence.g;return g&&(g.pl=='vhall'||(g.k=='van'&&Math.hypot(g.x-VH.op[0],g.z-VH.op[1])<40))})}
function crewVhSync(){const v=VS,c=CR.vh;if(!v.g)return;if(c.cut)v.cut=1;if(c.safe)v.loot=v.loot||1;if(c.gko&&v.g.st!='ko'){v.g.hp=0;foeKO(v.g,false)}if(c.alarm&&!v.alarm){CR.echo=1;vhAlarm('The alarm is already ringing.');CR.echo=0}}
function crewVhTick(){if(!crewOn()||S.place!='vhall'||!VS.g)return;const v=VS,c=CR.vh;
 if(v.cut&&!c.cut){c.cut=1;crewEv('vh','cut')}if(v.g.st=='ko'&&!c.gko){c.gko=1;crewEv('vh','gko')}if(v.loot&&!c.safe){c.safe=1;crewEv('vh','safe')}if(v.alarm&&!c.alarm){c.alarm=1;crewEv('vh','alarm')}}
// ---- The big house upstairs: a hallway, the master bedroom with a bed you can sleep in, a bathroom and an office
P.home2={n:'The big house, upstairs',k:'home2',hi:''};
function home2Enter(){S.place='home2';S.mode='in';room.clear();const w=16,d=12,H=3.1,q=new G(),f=tf(0,0,0,0),obs=[],ob=(x,z,hw,hd)=>obs.push([x,z,hw,hd]),B=(x,y,z,ww,h,dd,c)=>q.box(f,x,y,z,ww,h,dd,c),wall='#ece3d2';
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){const x=-w/2+i,z=-d/2+j,bath=x>=2&&z<-1,stair=x>=6.9&&x<8&&z>=1&&z<5;if(stair)continue;q.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],bath?((i+j)%2?'#e9e7e1':'#d7d4cc'):(x<-1?'#b8a58c':(j%2?'#9b6a3c':'#a5733f')));q.quad([x,H,z],[x+1,H,z],[x+1,H,z+1],[x,H,z+1],'#f7f5f0')}
 B(7.4,-3.3,3,1.1,.02,3.8,'#7a5a3a');for(let k=0;k<8;k++)B(7.4,-1.2+k*.15-.15,4.4-k*.35,1,.15,.35,'#7a5a3a');
 B(0,0,-d/2-.1,w,H,.2,wall);B(0,0,d/2+.1,w,H,.2,wall);B(-w/2-.1,0,0,.2,H,d,wall);B(w/2+.1,0,0,.2,H,d,wall);
 // inner walls: bedroom on the left (x<-1), bathroom back right, office front right
 const iw=(x,z,ww,dd)=>{B(x,0,z,ww,H,dd,wall);ob(x,z,ww/2,dd/2)};
 iw(-1,-3.6,.15,4.8);iw(-1,3.6,.15,4.8);B(-1,2.3,0,.15,H-2.3,2.4,wall); // bedroom wall with a doorway at z -1.2..1.2
 iw(4.6,-1,5.2,.15);B(1.5,2.3,-1,1,.8,.15,wall);iw(2,-3.6,.15,4.8);B(2,2.3,-1,.15,.8,.15,wall); // bathroom walls, doorway at x 1..2 (z=-1)
 iw(2,4.1,.15,3.8);iw(4.4,1.2,4.6,.15);B(2,2.3,1.2,.15,H-2.3,.15,wall); // office walls with a doorway near the hallway
 // stair railing around the opening
 B(6.85,0,3,.06,1,3.8,'#f4f0e7');B(7.4,0,1,1.1,1,.06,'#f4f0e7');for(let z=1.3;z<4.9;z+=.45)B(6.85,0,z,.04,1,.04,'#d8d0c0');ob(6.85,3,.15,1.95);ob(7.4,1,.6,.15);
 // master bedroom: king bed, nightstands with lamps, dresser, rug, armchair, windows
 const bx=-4.6,bz=-3.6;B(bx,0,bz,2.4,.5,2.6,'#5a4030');B(bx,.5,bz+.1,2.3,.22,2.4,'#f2efe8');B(bx,.72,bz+.5,2.32,.06,1.6,'#3b5b7a');B(bx-.55,.72,bz-.9,.8,.16,.45,'#ffffff');B(bx+.55,.72,bz-.9,.8,.16,.45,'#ffffff');B(bx,0,bz-1.35,2.6,1.4,.12,'#4a3426');ob(bx,bz,1.3,1.4);
 for(const s of[-1,1]){B(bx+s*1.65,0,bz-1,.6,.6,.5,'#4a3426');B(bx+s*1.65,.6,bz-1,.2,.06,.2,'#c9b48f');B(bx+s*1.65,.66,bz-1,.04,.32,.04,'#888');B(bx+s*1.65,.98,bz-1,.36,.28,.36,'#f3e7c8');ob(bx+s*1.65,bz-1,.35,.3)}
 B(bx,.006,bz+1.9,3.4,.01,2.2,'#7a4a3a');B(-6.9,0,2.6,.9,1.1,2,'#6b4a33');B(-6.9,1.1,2.6,.92,.04,2.02,'#3a2a20');B(-6.85,1.14,2.2,.3,.36,.05,'#d9d4c8');ob(-6.9,2.6,.5,1.05);
 B(-3.2,0,4.4,.9,.45,.9,'#2f4a5c');B(-3.2,.45,4.8,.9,.6,.15,'#2f4a5c');ob(-3.2,4.5,.5,.5);B(-7.98,.9,-3.6,.05,1.4,1.6,'#cfe6f3');B(-4.6,.9,d/2-.02,1.6,1.4,.05,'#cfe6f3');
 B(-1.08,1.3,3.6,.04,.7,1,'#2a5a3a');B(-1.1,1.35,3.6,.03,.6,.85,'#d9b45a');
 // bathroom: tub, toilet, vanity with a mirror
 B(5.9,0,-4.9,2.2,.6,1,'#f5f5f2');B(5.9,.45,-4.9,1.9,.1,.75,'#bfe0ee');ob(5.9,-4.9,1.15,.55);B(3,0,-5.4,.45,.42,.6,'#f5f5f2');B(3,.42,-5.65,.45,.45,.15,'#f5f5f2');ob(3,-5.4,.3,.4);
 B(4.6,0,-1.45,1.4,.85,.55,'#3a2a20');B(4.6,.85,-1.45,1.45,.05,.6,'#efece6');B(4.6,1.25,-1.15,1.1,.8,.03,'#d7e6ee');ob(4.6,-1.45,.75,.35);B(7.98,1.2,-3,.05,.9,.9,'#cfe6f3');
 // office: desk, computer, chair, bookshelf
 B(5.5,0,5.3,2,.75,.8,'#5a4030');B(5.5,.75,5.3,2.05,.05,.85,'#3a2a20');B(5.5,.8,5.55,.7,.45,.05,'#111');B(5.5,.84,5.53,.62,.37,.02,'#2a4a6a');B(5.5,0,4.5,.5,.5,.5,'#222');ob(5.5,5.3,1.05,.45);
 B(7.6,0,2.6,.5,2.2,1.6,'#5a4030');for(let y=.3;y<2.1;y+=.45)for(let k=0;k<6;k++)B(7.45,y,1.95+k*.24,.25,.32,.18,['#a82424','#2f4f86','#2f5b38','#c9a24a','#555'][(k+Math.round(y*3))%5]);ob(7.6,2.6,.3,.85);
 wardMesh(q,-7.67,-.2,Math.PI/2);ob(-7.67,-.2,.35,.8);safeMesh(q,-7.65,1.1,Math.PI/2);ob(-7.65,1.1,.3,.28);
 room.add(q.mesh(mat,0,0));room.add(new T.HemisphereLight(0xfff6e6,0x8a7a6a,1.5));for(const[x,z,c,i]of[[-4.6,-1,0xffe2b8,11],[5,-3.6,0xfff6e6,8],[5,4,0xfff0d6,8],[3,1,0xfff0d6,7]]){const p=new T.PointLight(c,i,10,1.5);p.position.set(x,2.7,z);room.add(p)}
 RM={w,d,obs,seats:[],clerk:new T.Object3D(),cx:99,cz:99,bed:[bx,bz+1.6],ward:[-6.6,-.2]};world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=6.2;S.iz=1.6;S.yaw=Math.PI/2;S.pitch=0}
function home2Action(){const x=S.ix,z=S.iz;
 if(Math.hypot(x+6.8,z-1.1)<.9)return['Open your floor safe',vaultUI];
 if(Math.hypot(x+6.6,z+.2)<1.2)return['Open the wardrobe',()=>fitUI('mine',true)];
 if(Math.hypot(x-6.3,z-1.6)<1.1)return['Go downstairs',()=>{homeEnter();S.ix=7.4;S.iz=5.3;S.yaw=Math.PI;S.pitch=0}];
 if(x<-1.1&&Math.hypot(x+4.6,z+2.2)<2.3)return['Sleep',sleepUI];
 if(x>2.1&&z<-1.1&&Math.hypot(x-4.6,z+1.9)<1)return['Look in the mirror',()=>toast(['Looking good.','You could use a haircut.','Is that a gray hair?'][Math.random()*3|0],2000)];
 if(x>2.1&&z>1.3&&Math.hypot(x-5.5,z-4.6)<1.2)return['Use the computer',()=>toast(['The Coal Grove community page is arguing about the roundabouts again.','You check the weather: '+(WX.name||'clear')+'.','Somebody is selling a riding mower for $300. Tempting.'][Math.random()*3|0],3000)];
 return null}
// ---- the bong on the coffee table: a 90-second high (warmer colors, wider view, a slow sway)
const HIGH={t:0,T:90,on:0};let highVig=null;
function bongHit(dur,msg){HIGH.T=typeof dur=='number'?dur:90;HIGH.t=HIGH.T;HIGH.on=1;HIGH.lt=performance.now();snd(160,.5,'sine',.05);setTimeout(()=>{snd(320,.12,'square',.04);setTimeout(()=>snd(300,.12,'square',.04),180)},900);toast(typeof msg=='string'?msg:HIGH.hits?'Another one. Okay.':'You take a long hit off the bong. Everything gets a little softer.',2800);HIGH.hits=(HIGH.hits|0)+1;
 if(!highVig){highVig=document.createElement('div');highVig.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,rgba(60,20,90,.55) 100%);mix-blend-mode:multiply';document.body.append(highVig)}}
function highCam(c){if(!HIGH.on)return;const nw=performance.now(),dt=Math.min(.25,(nw-(HIGH.lt||nw))/1000);HIGH.lt=nw;HIGH.t-=dt*(window.__highDt||1);const base=c.aspect<.8?82:68;
 if(HIGH.t<=0){HIGH.on=0;HIGH.hits=0;c.fov=base;c.updateProjectionMatrix();R.domElement.style.filter='';if(highVig)highVig.style.opacity=0;return}
 const el=HIGH.T-HIGH.t,k=Math.min(1,el/4)*Math.min(1,HIGH.t/12),s=performance.now()/1000;
 c.fov=base+16*k+Math.sin(s*.7)*2*k;c.updateProjectionMatrix();c.rotateZ(Math.sin(s*.55)*.035*k);c.rotateX(Math.sin(s*.83)*.012*k);
 R.domElement.style.filter=`saturate(${1+.9*k}) hue-rotate(${Math.sin(s*.35)*22*k}deg) contrast(${1+.08*k}) brightness(${1+.05*k}) blur(${(.6+Math.sin(s*1.3)*.4)*k}px)`;if(highVig)highVig.style.opacity=(.75+Math.sin(s*1.1)*.2)*k}
// ---- booze: each drink adds to how drunk you are; the camera sways, the view blurs, and your feet (or steering) wander
const DRUNK={t:0};let drunkVig=null;
function drunkK(){return clamp((DRUNK.t||0)/120,0,1)}
function drinkUp(kind){const D={beer:[50,'You crack open a cold beer.'],wine:[55,'A glass of red from the good bottle.'],whiskey:[100,'A double of the good whiskey. That burns all the way down.']}[kind]||[50,'You have a drink.'];
 DRUNK.t=Math.min(120,(DRUNK.t||0)+D[0]);DRUNK.lt=performance.now();snd(520,.08,'sine',.05);setTimeout(()=>snd(300,.15,'sine',.05),220);const k=drunkK();
 toast(D[1]+' '+(k<.4?'Nice and warm.':k<.75?'The room’s starting to tilt.':k<1?'You’re pretty drunk.':'You’re hammered. Maybe don’t drive.'),3200);
 if(!drunkVig){drunkVig=document.createElement('div');drunkVig.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 40%,rgba(40,20,0,.6) 100%);mix-blend-mode:multiply';document.body.append(drunkVig)}}
function drunkX(){if(!(DRUNK.t>0))return 0;const k=drunkK(),s=performance.now()/1000;return k*(Math.sin(s*.9)*.42+Math.sin(s*2.3+1)*.18)}
function drunkCam(c){if(!(DRUNK.t>0)){if(DRUNK.on){DRUNK.on=0;if(!HIGH.on)R.domElement.style.filter='';if(drunkVig)drunkVig.style.opacity=0}return}
 const nw=performance.now(),dt=Math.min(.25,(nw-(DRUNK.lt||nw))/1000);DRUNK.lt=nw;DRUNK.t=Math.max(0,DRUNK.t-dt);DRUNK.on=1;const k=drunkK(),s=nw/1000;
 c.rotateY(Math.sin(s*.5)*.05*k);c.rotateZ(Math.sin(s*.8)*.07*k+Math.sin(s*2.1)*.015*k);c.rotateX(Math.sin(s*.63)*.02*k);
 const base=HIGH.on?R.domElement.style.filter:'';R.domElement.style.filter=`${base} blur(${(.4+Math.sin(s*1.7)*.35+.9)*k}px) saturate(${1-.15*k}) brightness(${1+.04*Math.sin(s*1.2)*k})`;if(drunkVig)drunkVig.style.opacity=(.6+Math.sin(s*.9)*.25)*k}
// ---- Gorche 611 exhaust pops: 2-3 flame bursts on a full pull from a stop, others see and hear them too
const GP={n:0,buf:null};
function flameRig(m){if(m.flames)return m.flames;const g=new T.Group(),mk=(r,len,c,op)=>{const ge=new T.ConeGeometry(r,len,10,1,true);ge.rotateX(-Math.PI/2);ge.translate(0,0,-len/2);return new T.Mesh(ge,new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}))};
 for(const[x,y,z]of(m.flamePos||[-.42,-.28,.28,.42].map(x=>[x,.36,-2.34]))){const a=mk(.11,1.05,0xff5a14,.85),b=mk(.06,.6,0xffe48a,1),c=mk(.16,.5,0xff8a2a,.35);c.position.set(x,y,z);g.add(c);a.position.set(x,y,z);b.position.set(x,y,z);g.add(a,b)}g.visible=false;m.add(g);m.flames=g;g.userData={t:0};return g}
function popLoad(){if(!GP.ld){GP.ld=1;fetch('music/pop.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{GP.raw=b}).catch(()=>{GP.ld=0})}if(GP.raw&&AC&&!GP.dec){GP.dec=1;AC.decodeAudioData(GP.raw.slice(0)).then(b=>{GP.smp=b}).catch(()=>{GP.dec=0})}}
function popSound(vol){if(!AC)return;const A=AC,t=A.currentTime;if(!GP.buf){const len=A.sampleRate*.25|0,b=A.createBuffer(1,len,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);GP.buf=b}
 for(const[dt,v]of[[0,1],[.075+Math.random()*.04,.7],[.16+Math.random()*.05,Math.random()<.5?.45:0]]){if(!v)continue;const s=A.createBufferSource();s.buffer=GP.buf;const bp=A.createBiquadFilter();bp.type='bandpass';bp.frequency.value=700+Math.random()*500;bp.Q.value=.8;const g=A.createGain();g.gain.value=.0405*vol*v;s.connect(bp).connect(g).connect(A.destination);s.start(t+dt);
  const o=A.createOscillator(),og=A.createGain();o.type='sine';o.frequency.setValueAtTime(95,t+dt);o.frequency.exponentialRampToValueAtTime(40,t+dt+.09);og.gain.setValueAtTime(.054*vol*v,t+dt);og.gain.exponentialRampToValueAtTime(.001,t+dt+.11);o.connect(og).connect(A.destination);o.start(t+dt);o.stop(t+dt+.12)}}
function popFire(m,vol){const g=flameRig(m);g.userData.t=.26;g.visible=true;popSound(vol)}
function flameTick(m,dt){const g=m&&m.flames;if(!g||!g.visible)return;const u=g.userData;u.t-=dt;if(u.t<=0){g.visible=false;return}const e=u.t>.2?(.26-u.t)/.06:u.t/.2;for(const c of g.children){const k=(.55+Math.random()*.7)*e;c.scale.set(.8+Math.random()*.4,.8+Math.random()*.4,Math.max(.05,k))}}
function gorchePops(o,th,dt){const mph=o.v*2.237,p=o.pp||(o.pp={plan:[],peak:0,fresh:0,lift:0});p.peak=Math.max(p.peak,mph);
 if((mph<12&&!p.fresh)||(th>0&&(p.peak-mph>15||p.lift>=.85))){const bands=[[22,38],[50,68],[78,95]].filter(b=>b[1]>mph+6);let plan=bands.map(b=>Math.max(mph+5,b[0])+Math.random()*(b[1]-Math.max(mph+5,b[0])));if(plan.length==3&&Math.random()<.4)plan.splice(Math.random()*3|0,1);p.plan=plan;p.peak=mph;p.fresh=mph<12?1:0;p.lift=0}
 if(mph>=12)p.fresh=0;if(th>0)p.lift=0;else p.lift+=dt;
 if(th>0&&p.plan.length&&mph>=p.plan[0]){p.plan.shift();popFire(o.m,1);GP.n=(GP.n+1)%1e6;MP.lastSent=''}
 flameTick(o.m,dt)}
function peerPopTick(o,pr,dt){if(!o.car)return;if(pr.gp!=null&&pr.gp!==o.gpN){const first=o.gpN===undefined;o.gpN=pr.gp;if(!first&&pr.g&&(pr.g.k=='kestrel'||pr.g.k=='bnw'||pr.g.k=='hellbird')){const d=Math.hypot(o.x-S.x,o.z-S.z);if(d<120)popFire(o.car,Math.max(.08,1-d/120))}}flameTick(o.car,dt)}
// ---- after a quiet Village Hall job: 3 blue "investigating" stars while deputies drive to the hall with sirens. Be far enough away when they arrive, or they come for you
const INV_R=250,INV_T=20,RESP=[];let respOsc=null,respGain=null;
try{const v=JSON.parse(localStorage.gtaInv||'null');if(v&&v.end>Date.now())S.inv=v;else localStorage.removeItem('gtaInv')}catch(e){}
function invStart(x,z,o={}){S.inv={end:Date.now()+INV_T*1000,x,z,st:o.st||3,nm:o.nm||'the Village Hall'};try{localStorage.gtaInv=JSON.stringify(S.inv)}catch(e){}snd(520,.15,'triangle',.05);
 toast(o.why||'Clean job, but someone will notice the safe. Police are on the way to investigate. Leave the area.',5000);hud()}
function invEnd(){S.inv=null;try{localStorage.removeItem('gtaInv')}catch(e){}hud()}
function respSpawn(v){if(!NAV)navBuild();const left=Math.max(4,(v.end-Date.now())/1000),goal=navNear(v.x,v.z);if(goal<0)return;
 for(let k=0;k<2;k++){for(let t=0;t<60;t++){const a=Math.random()*PI*2,r=380+Math.random()*100,x=v.x+Math.sin(a)*r,z=v.z+Math.cos(a)*r,n=nearRoad(x,z);if(!n||n[1]>2)continue;
  const s=navNear(x,z);if(s<0)continue;const p=navPath(s,goal);if(!p||p.length<2)continue;let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(NAV.P[2*p[i]]-NAV.P[2*p[i-1]],NAV.P[2*p[i]+1]-NAV.P[2*p[i-1]+1]);
  if(L<280||L>700)continue;if(RESP.some(c=>Math.hypot(c.x-NAV.P[2*p[0]],c.z-NAV.P[2*p[0]+1])<60))continue;
  const m=copMesh();world.add(m);const c={k:'sedan',m,x:NAV.P[2*p[0]],z:NAV.P[2*p[0]+1],h:0,v:Math.min(38,Math.max(14,L/(left-.5))),path:p,pi:1,cop:1,park:k?4:-4};c.y=ground(c.x,c.z);RESP.push(c);place(c);break}}}
function respClear(){for(const c of RESP)world.remove(c.m);RESP.length=0}
function respToCops(){for(const c of RESP){c.v=Math.min(c.v,12);c.stuck=0;c.rev=0;delete c.path;cops.push(c)}RESP.length=0}
function respTick(dt){const now=performance.now();let near=1e9;
 for(const c of RESP){if(c.path&&c.pi<c.path.length){const n=c.path[c.pi],tx=NAV.P[2*n],tz=NAV.P[2*n+1],dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz),st=c.v*dt;
   if(d<=st){c.x=tx;c.z=tz;c.pi++}else{c.x+=dx/d*st;c.z+=dz/d*st}const want=Math.atan2(dx,dz);c.h+=Math.atan2(Math.sin(want-c.h),Math.cos(want-c.h))*Math.min(1,dt*6)}
  else if(c.path){const v=S.inv||c.dest;if(v){const tx=v.x+c.park,tz=v.z+3,d=Math.hypot(tx-c.x,tz-c.z);if(d>1){c.x+=(tx-c.x)/d*Math.min(d,6*dt);c.z+=(tz-c.z)/d*Math.min(d,6*dt)}}}
  c.y=ground(c.x,c.z);place(c);if(c.m.userData.lights)c.m.userData.lights.visible=(now/140|0)%2==0;near=Math.min(near,Math.hypot(c.x-S.x,c.z-S.z));
  if(c.parkT!=null){c.parkT-=dt}}
 for(let i=RESP.length-1;i>=0;i--)if(RESP[i].parkT!=null&&RESP[i].parkT<=0){world.remove(RESP[i].m);RESP.splice(i,1)}
 // their sirens: louder as they close in, quieter indoors, silent once they've parked
 if(AC){if(!respOsc){respOsc=AC.createOscillator();respOsc.type='square';const lp=AC.createBiquadFilter();lp.frequency.value=1600;respGain=AC.createGain();respGain.gain.value=0;respOsc.connect(lp).connect(respGain).connect(AC.destination);respOsc.start()}
  const moving=RESP.some(c=>c.parkT==null),vol=moving&&near<420?.022*Math.pow(1-near/420,1.4)*(S.mode=='in'?.35:1):0;respGain.gain.setTargetAtTime(vol,AC.currentTime,.15);respOsc.frequency.value=700+Math.sin(now*.0055)*180}}
function invTick(dt){const v=S.inv;try{respTick(dt)}catch(e){}if(!v||S.mode=='title')return;
 if(!RESP.length&&!v.sent&&v.end-Date.now()>3000){v.sent=1;try{respSpawn(v)}catch(e){console.warn('responders',e)}}
 if(S.wanted){invEnd();respToCops();return}
 if(Date.now()<v.end)return;const d=Math.hypot(S.x-v.x,S.z-v.z);invEnd();
 const nm=v.nm||'the Village Hall';if(d<INV_R){S.hw=1;S.hwMark=1;setWanted(v.st||3,`Deputies spotted you near ${nm}!`);respToCops()}
 else{for(const c of RESP){c.parkT=60;c.dest={x:v.x,z:v.z}}snd(660,.15);toast(`Deputies pulled up to ${nm}. You got away clean.`,3200)}}
function invHud(){const v=S.inv;if(!v||S.wanted)return'';return`<b class="wblink" style="color:#2f7cf6">${'★'.repeat(v.st||3)}</b> <i style="font-weight:600">Police investigating · leave the area</i>`}
// ---- Dan Harmon, Special Gear Dealer: sits behind his white SUV in the Family Dollar lot and sells the taser
const DAN={x:-243.3,z:20.2,n:'Dan Harmon',t:'Special Gear Dealer'};
function danBuild(){const dx=-236-DAN.x,dz=64-DAN.z,h=Math.atan2(-dx,-dz),y=ground(DAN.x,DAN.z);DAN.h=h; // the SUV's back end faces the store
 const m=carMesh('suv','#ecebe6');m.position.set(DAN.x,y,DAN.z);m.rotation.y=h;world.add(m);const K=KINDS.suv,l=K.l;
 {const q=new G(),f=tf(0,0,0,0);q.box(f,0,1.62,-l/2-.32,K.w*.86,.07,.9,'#e4e3de');q.box(f,0,1.6,-l/2-.74,K.w*.8,.06,.06,'#3a2414');q.box(f,0,.62,-l/2+.55,K.w*.7,.02,1.1,'#2a2420');
  for(const[x,z,c]of[[-.35,-l/2+.5,'#3d4a2a'],[.3,-l/2+.75,'#556b2f'],[0,-l/2+.3,'#2b2b2b']])q.box(f,x,.64,z,.42,.28,.5,c);q.box(f,.25,.92,-l/2+.45,.5,.1,.2,'#1d1d1f');q.box(f,.25,.98,-l/2+.45,.12,.08,.08,'#f2c418');
  const o=q.mesh(mat);m.add(o)}
 const c=Math.cos(h),s=Math.sin(h),bx=DAN.x-s*(l/2+1.6),bz=DAN.z-c*(l/2+1.6);DAN.sx=bx;DAN.sz=bz;
 const g=new T.Group(),q=new G(),f=tf(0,0,0,0),skin='#d9a88a',shirt='#3d4a2a',jeans='#2e3a52';
 q.box(f,0,.42,0,.6,.06,.55,'#2f5b7a');q.box(f,0,.45,-.27,.6,.55,.06,'#2f5b7a');for(const sx of[-.28,.28]){q.box(f,sx,0,-.22,.04,.45,.04,'#888');q.box(f,sx,0,.22,.04,.45,.04,'#888')} // camp chair
 for(const sx of[-.12,.12]){q.box(f,sx,.46,.02,.19,.17,.48,jeans);q.box(f,sx,0,.2,.18,.48,.19,jeans);q.box(f,sx,0,.25,.2,.12,.3,'#3a2616')}
 q.box(f,0,.48,-.06,.5,.6,.3,shirt);q.box(f,0,.65,.095,.52,.42,.02,'#4a5a33');for(const sx of[-.33,.33]){q.box(f,sx,.62,0,.14,.45,.18,shirt);q.box(f,sx,.56,.18,.13,.1,.28,skin)}
 q.box(f,0,1.1,-.06,.28,.3,.27,skin);q.box(f,0,1.39,-.06,.27,.04,.26,'#e2b497');q.box(f,0,1.06,.08,.24,.08,.02,'#7a6a5a');for(const e of[-.06,.06])q.box(f,e,1.24,.075,.035,.035,.01,'#222');q.box(f,0,1.29,.08,.2,.025,.02,'#7a5a40');
 g.add(q.mesh(mat));const tag=label(`${DAN.n} · ${DAN.t}`,'#3d4a2a');tag.scale.multiplyScalar(.5);tag.position.y=2.1;g.add(tag);g.position.set(bx,ground(bx,bz),bz);g.rotation.y=h+Math.PI;world.add(g);DAN.g=g;
 addOBB(DAN.x,DAN.z,h,K.w/2,l/2,y-2,y+2.2);addOBB(bx,bz,h,.35,.35,y-2,y+1.5)}
function danOffer(){if(DAN.sx==null||Math.hypot(S.x-DAN.sx,S.z-DAN.sz)>2.8)return null;return['Talk to Dan Harmon',danUI]}
function danUI(){const k='taser',w=WEAPONS[k],own=S.owned.includes(k);
 $('menub').innerHTML=`<h2>${DAN.n}</h2><p style="margin-top:-6px;font-weight:700;opacity:.75">${DAN.t}</p><p>“Don’t ask where I get ’em. You want something quiet for a guard, this is it.”</p>
 <div class="row"><b>${w.n}<br><span style="font-weight:500;font-size:13px;opacity:.75">${w.blurb}</span></b><span>${money(w.price)}</span><button id="dbuy" class="q" style="width:auto;padding:0 12px"${own?' disabled':''}>${own?'Owned':'Buy'}</button></div>
 <div class="row"><b>Clown mask<br><span style="font-weight:500;font-size:13px;opacity:.75">Nobody forgets a clown, but nobody can say which one. Hides your face like any heist mask.</span></b><span>${money(100)}</span><button id="dclown" class="q" style="width:auto;padding:0 12px"${FIT.own.includes('cmask')?' disabled':''}>${FIT.own.includes('cmask')?'Owned':'Buy'}</button></div>
 ${typeof bhDanRow=='function'?bhDanRow():''}${typeof djDanRow=='function'?djDanRow():''}${typeof spkDanRow=='function'?spkDanRow():''}<p style="font-size:14px;opacity:.8">You have ${money(S.money)}.</p><div class="act"><button id="dx" class="p">Done</button></div>`;
 try{bhDanBind()}catch(e){}try{djDanBind()}catch(e){}try{spkDanBind()}catch(e){}
 {const cb=$('dclown');if(cb)cb.onclick=()=>{if(FIT.own.includes('cmask'))return;if(S.money<100){toast(`You need ${money(100)}. You have ${money(S.money)}.`,2400);return}S.money-=100;FIT.own.push('cmask');fitSave();save();hud();snd(880,.12);toast('“Pleasure doing business.” The clown mask is in your wardrobe.',3200);danUI()}}
 $('dbuy').onclick=()=>{if(S.owned.includes(k))return;if(S.money<w.price-.001){toast(`That’s ${money(w.price)}. You have ${money(S.money)}.`,2400);return}S.money-=w.price;S.owned.push(k);S.weapon=k;save();gearSave();gearUI();hud();snd(880,.12);toast('“Pleasure doing business.” Taser in hand. Press Q to switch weapons.',3200);danUI()};
 $('dx').onclick=()=>dlg('menu',false);dlg('menu',true)}
// ---- David McGuire, "The Realist": mission giver at the old Hollow Boys house on Memorial Street (missions come later)
const REAL={hx:197.4,hz:610.3,n:'David McGuire',t:'“The Realist”'};
function realBuild(){let b=null,bd=1e9;for(const h of D.houses){const d=Math.hypot(h[0]-REAL.hx,h[1]-REAL.hz);if(d<bd){bd=d;b=h}}if(!b)return;
 let rx=0,rz=1;const nr=nearRoad(b[0],b[1]);if(nr){const[ax,az,bx,bz]=nr[0],[,u]=segD(b[0],b[1],ax,az,bx,bz);rx=lerp(ax,bx,u)-b[0];rz=lerp(az,bz,u)-b[1]}
 const rl=Math.hypot(rx,rz)||1,o=Math.min(Math.max(b[3],b[4])/2+1.6,rl*.6),x=b[0]+rx/rl*o,z=b[1]+rz/rl*o;REAL.x=x;REAL.z=z;
 const g=new T.Group();g.add(fitBody({top:'tank',neck:'chain',pants:'jean_b',shoes:'snk_w',hc:'#e9d78c',spk:1}));
 const tag=label(`${REAL.n} · ${REAL.t}`,'#3a2a12');tag.scale.multiplyScalar(.5);tag.position.y=2.15;g.add(tag);
 g.position.set(x,ground(x,z),z);g.rotation.y=Math.atan2(rx,rz);world.add(g);REAL.g=g;addOBB(x,z,0,.3,.3,ground(x,z)-1,ground(x,z)+2)}
// ---- Don "Kingpin" Klaiber: posted up in a booth at the Freez-Ett. New players see him first.
// He sends you for a weapon, then hands you product for a first deal ($200 when you report back), then points you to The Realist.
// After that he has a deal every 10 minutes (of real time) at a random spot in town, for $400.
// KP.st 0 = haven't met him, 1 = met (weapon, then first deal), 2 = first deal paid and he sent you to The Realist
// KP.d  0 = no deal out, 1 = carrying his product to a buyer, 2 = deal done, go get paid.  KP.n = deals finished
const KP={st:0,told:0,armed:0,d:0,n:0,next:0,dr:'',spot:null};
try{KP.st=Math.min(2,Math.max(0,+localStorage.gtaKP|0))}catch(e){}
try{const v=JSON.parse(localStorage.gtaKPd||'{}');KP.d=v.d|0;KP.n=v.n|0;KP.next=+v.next||0;KP.dr=v.dr||'';KP.spot=Array.isArray(v.spot)&&v.spot.length>=3?v.spot:null;KP.last=v.last||'';KP.bad=v.bad|0;if(KP.d==1&&!KP.spot)KP.d=0}catch(e){}
function kpSave(){try{localStorage.gtaKP=String(KP.st);localStorage.gtaKPd=JSON.stringify({d:KP.d,n:KP.n,next:KP.next,dr:KP.dr,spot:KP.spot,bad:KP.bad|0,last:KP.last||''})}catch(e){}try{cloudSoon()}catch(e){}}
const kpArmed=()=>(S.owned||[]).some(w=>WEAPONS[w]&&w!='fists'&&w!='none');
const kpFreez=()=>ents.find(e=>e.id=='freez');
const KP_DRUGS={w:['an ounce of weed','weed'],c:['a bag of coke','cocaine'],m:['a bag of meth','meth']};
const KP_CD=480000;
function kpFirst(){return KP.st<2}
function kpMarks(){const gold='#ffb000';if(KP.d==1&&KP.spot)return[KP.spot[0],KP.spot[1],'Kingpin’s buyer',gold];const e=kpFreez();
 if(KP.d==2&&e)return[e.ox,e.oz,'Don Klaiber',gold];if(KP.st>=2||realMet()||REAL.m>0)return null;if(KP.st==1&&!kpArmed())return null;return e?[e.ox,e.oz,KP.st?'Don Klaiber':'Don “Kingpin” Klaiber',gold]:null}
function kpTick(){if(S.mode=='title')return;if(KP.st<2&&(realMet()||REAL.m>0)&&KP.d==0){KP.st=2;kpSave()}
 if(KP.st==0&&!KP.told&&performance.now()>6000){KP.told=1;setTimeout(()=>toast('Someone wants to meet you: Don “Kingpin” Klaiber, at the Freez-Ett. He’s marked on your map.',5200),1500)}
 if(KP.st==1&&KP.d==0){const a=kpArmed();if(a&&!KP.armed){KP.armed=1;snd(660,.12);toast('You’re armed now. Head back to the Freez-Ett and see Kingpin.',4200)}if(!a)KP.armed=0}}
function kpPlace(){const p=person('#1b1b1d','#8a8a88');const t=label('Don “Kingpin” Klaiber','#14201a');t.scale.multiplyScalar(.4);t.position.y=2.2;p.add(t);p.position.set(-3.05,0,2.65);p.rotation.y=PI*.15;room.add(p);KP.m=p;RM.obs.push([-3.05,2.65,.3,.3])}
function kpAction(){if(S.place!='freez'||!KP.m||Math.hypot(S.ix+3.05,S.iz-2.65)>1.9)return null;return['Talk to Don “Kingpin” Klaiber',kpUI]}
// deal spots, marked by hand: the first deal is always under the big shelter in Paul Porter Park; after that it's any of these, at random
const KP_PARK=[312.3,-127.5,'at the big shelter in Paul Porter Park',.15];
const KP_SPOTS=[KP_PARK,[167.7,-249.4,'on Washington Street'],[-362,-466.3,'off Carlton Davidson Lane'],[-1199.5,-255.6,'on South 3rd Street'],[-493.6,807.2,'on Riverside Drive'],[-64.8,453.8,'at the sports complex'],[-47.3,674.6,'on Saint Charles Street'],[270.7,-226.3,'on Lane Street'],[-87.5,-529.7,'in Maddy Alley'],[198.3,-10.8,'off Washington Street'],[-1072.3,199.4,'down on Riverside Drive'],[45.7,625.1,'on Bowman Street']];
function kpPickSpot(){if(!(KP.n>0))return KP_PARK.slice();const last=KP.last,pool=KP_SPOTS.filter(q=>q[2]!==last);return pool[Math.random()*pool.length|0].slice()}
function kpStart(){const keys=Object.keys(KP_DRUGS),dr=keys[Math.random()*keys.length|0],sp=kpPickSpot();if(!sp){toast('“Hold up, my buyer went quiet. Try me again in a minute.”',2600);return false}KP.d=1;KP.dr=dr;KP.spot=sp;KP.last=sp[2];KP.bad=0;kpSave();kpClear();return true}
function kpUI(){const H='<h2>Don “Kingpin” Klaiber</h2>',B=(t,id,p)=>`<button id="${id}"${p?' class="p"':''}>${t}</button>`,show=(h,b)=>{$('menub').innerHTML=H+h+`<div class="act">${b}</div>`;dlg('menu',true)},close=id=>{$(id).onclick=()=>dlg('menu',false)};
 const dn=()=>KP_DRUGS[KP.dr]||KP_DRUGS.w,where=()=>KP.spot?KP.spot[2]:'the spot';
 const giveFirst=()=>{if(!kpStart())return;show(`<p>He looks at what you’re carrying and nods slow. “Now you look like you mean it.”</p><p>“Before I put you on with anybody, I gotta see you can move product.” He slides you ${dn()[0]} under the table. “Got a buyer waiting ${where()}. Hand it off, and come back here. I’ll pay you two hundred.”</p><p>“And keep your eyes open. Not everybody out there is happy with what they get.”</p>`,B('I got it','kx',1));
  snd(660,.12);$('kx').onclick=()=>{dlg('menu',false);toast(`Take the ${dn()[1]} to the buyer ${where()}. It’s marked on your map, and it’s in your inventory.`,4600)}};
 // paying out a finished deal
 if(KP.d==2){const first=KP.st<2,pay=first?200:400;S.money+=pay;save();hud();KP.d=0;KP.n=(KP.n|0)+1;KP.next=Date.now()+KP_CD;KP.dr='';KP.spot=null;snd(990,.2);setTimeout(()=>snd(1320,.25),140);
  if(first){KP.st=2;kpSave();show(`<p>He counts out ${money(pay)} and pushes it across the table. “${KP.bad?'Heard it got ugly out there. You handled it. That’s what I need to see.':'Clean. That’s what I like.'}”</p><p>“Listen. There’s a man named McGuire. Everybody calls him The Realist. He runs the streets around here. Nothing moves in Coal Grove without him hearing about it.”</p><p>“You want to make real money, working for him is where you start. His place is on Memorial Street. I marked it for you. Tell him Kingpin sent you.”</p><p>“And when you need some extra, swing back by. I’ll have more work.”</p>`,B('I’m on it','kx',1));
   $('kx').onclick=()=>{dlg('menu',false);toast('The Realist’s place on Memorial Street is marked on your map.',4200)};return}
  kpSave();show(`<p>He slides ${money(pay)} across the table. “${KP.bad?'They tried you, huh? Their loss.':'Smooth. Good work.'}” He goes back to his footlong. “Give it a little while. I’ll have something else.”</p>`,B('Bet','kx',1));close('kx');return}
 if(KP.d==1){show(`<p>“My buyer’s still waiting ${where()}. Go.”</p>`,B('On my way','kx',1));close('kx');return}
 if(KP.st==0){show(`<p>He looks up from his footlong and sizes you up. “Hold up. You ain’t from around here. I can tell.”</p><p>“That’s alright. New faces got an opportunity in this town, if they’re smart about it. I might have something for you. Something that makes real cash.”</p><p>“But I don’t send nobody out there empty-handed. Go make yourself some money first. Deliver pizzas for Giovanni’s, or hit a few gas stations. Then pick up a weapon. A pipe, a knife, I don’t care. The Family Dollar keeps them in the hardware aisle.”</p><p>“Come back when you’re carrying. Then we talk.”</p>`,kpArmed()?B('I’m already carrying','kn',1):B('Got it','kx',1));
  KP.st=1;kpSave();if($('kn'))$('kn').onclick=giveFirst;else $('kx').onclick=()=>{dlg('menu',false);toast('Make some cash (Giovanni’s deliveries or gas station robberies), then buy a weapon at the Family Dollar.',5200)};return}
 if(KP.st==1){if(kpArmed())return giveFirst();show(`<p>“You’re still walking around with nothing in your hands? Get some cash, get a weapon. Pizzas, gas stations, whatever it takes. The Family Dollar’s got the hardware.”</p>`,B('On my way','kx',1));close('kx');return}
 // repeat deals, every 10 minutes
 const tip=realMet()?'':'<p>“And you still ain’t been to see The Realist? Memorial Street. Tell him Kingpin sent you.”</p>';
 if(Date.now()>=KP.next){show(`<p>“You looking for work? I got a buyer waiting. Five hundred when it’s done.”</p><p>“These boys are heavier than the last ones, so if it goes bad, it goes bad. Bring something.”</p>${tip}`,B('I’m in','ky',1)+B('Not right now','kx'));close('kx');
  $('ky').onclick=()=>{if(!kpStart())return;dlg('menu',false);snd(660,.12);toast(`Take the ${dn()[1]} to the buyer ${where()}. It’s marked on your map.`,4200)};return}
 show(`<p>“Nothing right now. Come back in a little while.”</p>${tip}`,B('Later','kx',1));close('kx')}
// ---- the deal itself: buyers wait at the spot; 70% it goes smooth, 30% they say your stuff is garbage and jump you
const KPB={on:0,buyers:[],foes:[],fight:0};
function kpClear(){for(const b of KPB.buyers)world.remove(b);for(const f of KPB.foes)if(FOES.includes(f))foeRemove(f);KPB.buyers=[];KPB.foes=[];KPB.on=0;KPB.fight=0}
function giveBat(f){f.wpn='bat';f.dmg=20;const q=new G(),ff=tf(0,0,0,0);q.box(ff,0,-.74,.38,.07,.07,.5,'#8a5a32');q.box(ff,0,-.74,.78,.1,.1,.34,'#a06a3c');q.box(ff,0,-.74,.08,.08,.08,.1,'#1e1e1e');f.m.arm.add(q.mesh(mat));return f}
function kpDealTick(dt){if(KP.d!=1||!KP.spot||S.mode=='title'){if(KPB.on&&!KPB.fight)kpClear();return}const[x,z]=KP.spot,d=Math.hypot(S.x-x,S.z-z);
 if(!KPB.on&&d<90){KPB.on=1;const n=KP.n>0?3:2;for(let i=0;i<n;i++){const a=i/n*PI*2,px=x+Math.cos(a)*1.4,pz=z+Math.sin(a)*1.4,p=person(['#3b3b3b','#5a2e2e','#2e3f5a'][i%3],'#1d1a18');p.position.set(px,ground(px,pz)+(KP.spot[3]||0),pz);p.rotation.y=Math.atan2(S.x-px,S.z-pz);if(i==0){const t=label('Buyer','#14201a');t.scale.multiplyScalar(.42);t.position.y=2.2;p.add(t)}world.add(p);KPB.buyers.push(p)}}
 if(KPB.on&&!KPB.fight&&d>260)kpClear();
 if(KPB.on&&!KPB.fight)for(const p of KPB.buyers)p.rotation.y=Math.atan2(S.x-p.position.x,S.z-p.position.z);
 if(KPB.fight){const live=KPB.foes.filter(f=>f.st!='ko');if(!live.length){KPB.fight=0;KPB.foes=[];KP.d=2;kpSave();snd(990,.2);toast('They’re done. Head back to the Freez-Ett and tell Kingpin.',4200)}else if(d>300){kpClear();toast('You left the deal. The buyers are still out there waiting.',3000)}}}
function kpDealOffer(){if(KP.d!=1||!KPB.on||KPB.fight||S.mode!='walk'||!KP.spot||Math.hypot(S.x-KP.spot[0],S.z-KP.spot[1])>3.4)return null;
 return['Make the deal',()=>{const dn=(KP_DRUGS[KP.dr]||KP_DRUGS.w)[1];
  if(KP.n>0&&Math.random()<.7){kpClear();KP.d=2;kpSave();snd(880,.12);setTimeout(()=>snd(1180,.15),140);toast(`The buyer checks the ${dn}, nods, and walks off. Smooth. Go back and tell Kingpin.`,4200);return}
  const line=['“This is laced! You tryna kill somebody?”','“This is cheap garbage. Kingpin really sent you with this?”','“Bro, this stepped on. You must think we stupid.”'][Math.random()*3|0];
  const pos=KPB.buyers.map(p=>[p.position.x,p.position.z]);for(const b of KPB.buyers)world.remove(b);KPB.buyers=[];KPB.fight=1;KP.bad=1;
  const grp={gang:{n:'Buyers',shirt:'#4a4f57',hat:'#1d1a18'},yelled:1,mission:1};for(const[px,pz]of pos){const f=addFoe(px,pz,{x:px,z:pz},grp,false);f.loot=0;f.st='chase';if(KP.n>0)giveBat(f);foePlace(f);KPB.foes.push(f)}
  snd(200,.25,'sawtooth',.06);toast(`${line} They’re coming at you!`,4200)}]}
//KP_END
const realMet=()=>{try{return !!(S.realist||localStorage.gtaRealist)}catch(e){return !!S.realist}};
function realOffer(){if(REAL.x==null||S.mode!='walk'||Math.hypot(S.x-REAL.x,S.z-REAL.z)>2.8)return null;return['Talk to The Realist',realUI]}
// mission state: REAL.m 0 = not offered, 1 = Carey Drive job, 2 = done (3-minute cooldown, then the river job), 3 = river deal job, 4 = done
// S.rdrugs = McGuire's stolen supply on you, S.rchain = the Hollow Boys boss's chain, S.doob = doobies
(()=>{try{const v=JSON.parse(localStorage.gtaReal2||'{}');REAL.m=v.m|0;S.rdrugs=Math.max(0,v.rd|0);REAL.rt=+v.rt||0;REAL.told=v.told|0;S.rchain=v.ch|0;S.doob=Math.max(0,v.db|0);S.evid=v.ev|0;S.evc=v.ec|0;S.cornWon=v.cw|0}catch(e){REAL.m=0;S.rdrugs=0;S.rchain=0;S.doob=0}})();
const REAL_CD=180000;
const realRd=()=>REAL.m==3?(S.rchain?1:0):REAL.m==5?ratRd():REAL.m==7?(S.evid?(S.evc?2:1):0):REAL.m==9?(S.cornWon?1:0):S.rdrugs|0;
function realCloud(st,load){if(!st||typeof st!='object')return;let ch=0;if((st.kp|0)>KP.st){KP.st=Math.min(2,st.kp|0);try{localStorage.gtaKP=String(KP.st)}catch(e){}}if(load&&(st.lk|0)>=1&&(st.lk|0)<=3&&(st.lk|0)!=S.lockup){S.lockup=st.lk|0;try{lkSave();lkShow()}catch(e){}}
 if(st.real&&!realMet()){S.realist=1;try{localStorage.gtaRealist='1'}catch(e){}if(!FIT.own.includes('shiesty')){FIT.own.push('shiesty');fitSave()}ch=1}
 const m=st.rm|0;if(m>REAL.m){REAL.m=m;if(m>=2)S.rdrugs=0;if(m>=4)S.rchain=0;if(m>=8){S.evid=0;S.evc=0}if(m>=10)S.cornWon=0;if(m==2||m==4||m==6||m==8){REAL.rt=0;REAL.told=0}if(RV.on&&m!=3)rvClear();ch=1}
 if(load&&m==REAL.m&&REAL.m==1&&(st.rd|0)>(S.rdrugs|0)){S.rdrugs=st.rd|0;ch=1}
 if(load&&m==REAL.m&&REAL.m==3&&st.rd&&!S.rchain){S.rchain=1;ch=1}
 if(load&&m==REAL.m&&REAL.m==5&&st.rd)ratCloud(st.rd|0);if(load&&m==REAL.m&&REAL.m==7&&st.rd&&!S.evid){S.evid=1;S.evc=(st.rd|0)==2?1:0;ch=1}if(load&&m==REAL.m&&REAL.m==9&&st.rd&&!S.cornWon){S.cornWon=1;try{CORN.st='won'}catch(e){}ch=1}
 if(ch){realSave();try{hud()}catch(e){}}}
function realSave(){try{localStorage.gtaReal2=JSON.stringify({m:REAL.m,rd:S.rdrugs|0,rt:REAL.rt||0,told:REAL.told|0,ch:S.rchain|0,db:S.doob|0,ev:S.evid|0,ec:S.evc|0,cw:S.cornWon|0})}catch(e){}try{cloudSoon()}catch(e){}}
const realH=()=>GH&&GH.find(h=>Math.hypot(h.x-301.1,h.z-481.2)<1);
const realReady=()=>[2,4,6,8].includes(REAL.m)&&Date.now()>=(REAL.rt||0);
// where the mission markers go: [x, z, label, color]
function realMarks(){const o=[],gold='#ffb000';{const k=kpMarks();if(k&&KP.st<2){o.push(k);return o}if(k)o.push(k);if(KP.st==1&&!realMet()&&!(REAL.m>0))return o;if(KP.st>=2&&!realMet()&&!(REAL.m>0)&&REAL.x!=null){o.push([REAL.x,REAL.z,'The Realist',gold]);return o}}
 if(REAL.m==1){const h=realH();if(S.rdrugs)o.push([REAL.x,REAL.z,'The Realist',gold]);else if(h)o.push([h.px,h.pz,'Hollow Boys',gold])}
 else if(realReady())o.push([REAL.x,REAL.z,'The Realist',gold]);else if(REAL.m==7)o.push(S.evid?[REAL.x,REAL.z,'The Realist',gold]:[PD_BD.x,PD_BD.z,'Police station',gold]);else if(REAL.m==9)o.push(S.cornWon||CORN.st=='won'?[REAL.x,REAL.z,'The Realist',gold]:[CSPOT.x,CSPOT.z,'McGuire’s corner',gold]);
 else if(REAL.m==5)for(const q of ratMarks())o.push(q);
 else if(REAL.m==3){if(S.rchain)o.push([REAL.x,REAL.z,'The Realist',gold]);else if(RV.on&&RV.st=='flee'&&RV.c)o.push([RV.c.x,RV.c.z,'Boss',RV.c.hp>0?'#e2412f':gold]);else if(RV.on&&RV.st=='boss'&&RV.bf)o.push([RV.bf.x,RV.bf.z,'Boss','#e2412f']);else o.push([RV0.x,RV0.z,'Drug deal',gold])}
 try{lkMarks(o)}catch(e){}return o}
function realMap(x,k){const P2=(X,Z)=>[(X-VW.x)*k,(Z-VW.z)*k],lab=(t,X,Y)=>{x.font='700 15px Overpass,Arial,sans-serif';x.lineWidth=4;x.strokeStyle='#fffc';x.strokeText(t,X,Y-16);x.fillStyle='#14201a';x.fillText(t,X,Y-16)};
 if(REAL.m>=2)for(const st of STASHES){const[X,Y]=P2(st.x,st.z);x.fillStyle='#1f8a3a';x.fillRect(X-8,Y-8,16,16);x.lineWidth=3;x.strokeStyle='#fff';x.strokeRect(X-8,Y-8,16,16);lab('Safe house',X,Y)}
 for(const[mx,mz,t,c]of realMarks()){const[X,Y]=P2(mx,mz);x.fillStyle=c;x.beginPath();x.arc(X,Y,14,0,7);x.fill();x.lineWidth=3;x.strokeStyle='#fff';x.stroke();lab(t,X,Y)}}

// ---- the river lot off Riverside Drive (where the Hollow Boys boss deals) and a boat ramp + dock into the river
const RLOT={x:-1057.4,z:238.5,ux:-.555,uz:-.832,nx:.832,nz:-.555};
const rlP=(a,s)=>[RLOT.x+RLOT.ux*a+RLOT.nx*s,RLOT.z+RLOT.uz*a+RLOT.nz*s];
function riverBuild(){const L=new G();
 // parking stripes: two rows of ten spots facing a middle aisle
 for(const[s0,s1]of[[8.4,13.4],[18.6,23.6]])for(let k=0;k<=10;k++){const a=-14+k*2.8,p=[...rlP(a-.06,s0),...rlP(a+.06,s0),...rlP(a+.06,s1),...rlP(a-.06,s1)];drape(L,p,'#ecebe4',.1)}
 for(const s of[13.4,18.6]){const p=[...rlP(-14,s-.06),...rlP(14,s-.06),...rlP(14,s+.06),...rlP(-14,s+.06)];drape(L,p,'#e8c547',.1)}
 // gravel track from the road down to the ramp
 drape(L,[-1051.3,244.9,-1054.6,249.9,-1062.1,254.6,-1059.4,249.6],'#8f877a',.06);world.add(L.mesh(areaMat,0));
 // concrete boat ramp sloping into the water
 const wx=-.83,wz=.557,px=.557,pz=.83,T0=[-1059.6,250.6],len=17,hw=2.7,y0=ground(T0[0],T0[1])+.05,y1=-1.4,q=new G(),Q=(s,o)=>[T0[0]+wx*s+px*o,T0[1]+wz*s+pz*o];
 const yL=s=>y0+(y1-y0)*(s/len),Y=(p,s)=>Math.max(tri(p[0],p[1])+.12,yL(s));for(let s=0;s<len;s+=1){const a=Q(s,-hw),b=Q(s,hw),c=Q(s+1,hw),d=Q(s+1,-hw);q.quad([d[0],Y(d,s+1),d[1]],[c[0],Y(c,s+1),c[1]],[b[0],Y(b,s),b[1]],[a[0],Y(a,s),a[1]],s%2?'#aaa69d':'#a29e95')}
 for(const o of[-hw,hw]){const a=Q(0,o),b=Q(len,o);for(let s=0;s<len;s+=1){const m=Q(s+.5,o);q.box(tf(m[0],Y(m,s+.5)-.22,m[1],Math.atan2(wx,wz)),0,0,0,.25,.4,1.02,'#8f8b83')}}
 // wooden dock alongside the ramp
 const D0=4.6,dy=.55,f=tf(T0[0]+px*D0,0,T0[1]+pz*D0,Math.atan2(wx,wz));
 for(let s=1.5;s<22;s+=.55)q.box(f,0,dy,s,2.4,.09,.48,(s*7|0)%3?'#8a6a45':'#7d5f3d');
 for(const s of[3.3,7,10.7,14.4,18.1,21.6])for(const o of[-1.1,1.1])q.box(f,o,-2.4,s,.22,dy+2.55,.22,'#5b4630');
 for(const s of[8,15.5,21])q.box(f,1.05,dy+.09,s,.14,.12,.4,'#3a3a3a');
 world.add(q.mesh(mat))}
// ---- boats: drive on the Ohio. Two tied up at the river lot dock off Riverside Drive (steal them like any parked car)
Object.assign(KINDS,{boat:{w:2.3,l:6.4,v:31,n:'speedboat',boat:1,dr:.55},jon:{w:1.7,l:4.6,v:17,n:'fishing boat',boat:1,dr:.3}});
Object.assign(SEATS,{boat:[[.15,-.06],[-.2,-.06],[-.2,-.28],[.2,-.28]],jon:[[0,.05],[0,-.2]]});
function boatMesh(k,c){const o=new T.Group(),q=new G(),f=tf(0,0,0,0),jon=k=='jon',K=KINDS[k],L2=K.l/2,W2=K.w/2;
 // hull stations from stern to bow: [z, half width, keel y, gunwale y]
 const st=jon?[[-L2,W2,-.18,.55],[L2*.45,W2,-.18,.55],[L2*.8,W2*.86,-.05,.62],[L2,W2*.62,.25,.7]]:[[-L2,W2,-.34,.75],[-L2*.3,W2,-.34,.76],[L2*.38,W2*.92,-.28,.8],[L2*.75,W2*.6,-.08,.9],[L2,0,.45,1.05]];
 const hullC=jon?c:'#f1f0ec',low=jon?c:'#dcd9d2',top=jon?c:c,bot=jon?'#7d8388':'#b9b5ab';
 const P=(s,side,lvl)=>{const[z,hw,ky,gy]=s;if(lvl==0)return[side*hw,gy,z];if(lvl==1)return[side*hw*.98,(gy+ky)*.5+.08,z];if(lvl==2)return[side*hw*.84,ky+.12,z];return[0,ky,z]};
 for(let i=0;i<st.length-1;i++){const a=st[i],b=st[i+1];for(const sd of[-1,1]){q.quad(f(...P(a,sd,0)),f(...P(b,sd,0)),f(...P(b,sd,1)),f(...P(a,sd,1)),top);q.quad(f(...P(a,sd,1)),f(...P(b,sd,1)),f(...P(b,sd,2)),f(...P(a,sd,2)),hullC);q.quad(f(...P(a,sd,2)),f(...P(b,sd,2)),f(...P(b,sd,3)),f(...P(a,sd,3)),bot)}}
 {const s=st[0];for(const sd of[-1,1]){q.quad(f(...P(s,sd,0)),f(...P(s,sd,1)),f(...P(s,sd,2)),f(...P(s,sd,3)),low)}q.quad(f(...P(s,-1,0)),f(...P(s,1,0)),f(...P(s,1,3)),f(...P(s,-1,3)),low)}
 // floor, and the covered bow deck
 const fz=jon?L2*.8:L2*.38,fi=jon?2:2;q.box(f,0,jon?.02:.18,(-L2+fz)/2,K.w-.24,.06,fz+L2-.1,jon?'#8a9096':'#cfc8b8');
 for(let i=fi;i<st.length-1;i++){const a=st[i],b=st[i+1];q.quad(f(...P(a,-1,0)),f(...P(a,1,0)),f(...P(b,1,0)),f(...P(b,-1,0)),jon?c:'#f1f0ec')}
 {const s=st[fi];q.quad(f(...P(s,-1,0)),f(...P(s,1,0)),f(s[1]*.9,jon?.08:.22,s[0]),f(-s[1]*.9,jon?.08:.22,s[0]),jon?c:'#e4e1da')}
 if(!jon){q.box(f,.42,.2,.05,.62,.82,.7,c);q.box(f,.42,.95,.42,.56,.08,.3,'#2a2d30');q.box(f,0,1.02,.56,1.9,.36,.05,'#7fa6b8');q.box(f,0,.2,-.62,1.7,.45,.55,'#efe9dc');q.box(f,0,.65,-.86,1.7,.4,.1,'#efe9dc');q.box(f,0,.2,-L2+.45,K.w-.3,.5,.7,'#efe9dc');
  for(const sd of[-1,1])q.box(f,sd*(W2-.05),.76,-L2*.5,.06,.06,L2*.9,'#c9ced3');
  q.box(f,0,-.4,-L2-.2,.2,1.2,.26,'#1d1f22');q.box(f,0,.72,-L2-.26,.4,.38,.46,'#1d1f22');q.box(f,0,1.1,-L2-.26,.36,.05,.4,c);q.box(f,0,.65,-L2+.02,.6,.3,.08,'#7c8288')}
 else{q.box(f,0,.02,-L2+.55,K.w-.2,.42,.35,'#8a9096');q.box(f,0,.02,.5,K.w-.2,.36,.3,'#8a9096');q.box(f,0,-.3,-L2-.18,.26,1,.26,'#26323a');q.box(f,0,.55,-L2-.22,.38,.38,.46,'#26323a');q.box(f,-.05,.72,-L2+.15,.06,.06,.6,'#26323a')}
 q.box(f,0,jon?.45:.6,L2-.05,.06,.12,.06,'#3a3a3a');
 o.add(q.mesh(mat));
 // the driver (only shown while someone's at the wheel)
 const r=new G(),y=jon?.38:.62,dz=jon?-L2+.55:-.62,dx=jon?0:.42;r.box(f,0,y,-.05,.42,.6,.26,'#2b4a7a');r.box(f,0,y+.6,.03,.26,.28,.26,'#e7bd9b');r.box(f,0,y+.84,.03,.3,.2,.3,'#202020');for(const s of[-1,1]){r.box(f,s*.24,y+.3,.25,.1,.1,.5,'#2b4a7a');r.box(f,s*.17,y-.22,.1,.12,.18,.4,'#3b4658');r.box(f,s*.2,y-.55,.25,.12,.4,.12,'#3b4658')}
 const rm=r.mesh(mat);rm.userData.y=y;rm.position.set(dx,0,dz);o.add(rm);o.rider=rm;
 // a white wake that shows at speed
 const wk=new T.Mesh(new T.PlaneGeometry(K.w*3.2,7),new T.MeshBasicMaterial({map:wakeTex(),transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));wk.rotation.order='YXZ';wk.rotation.x=-PI/2;o.wake=wk;
 return o}
let WAKE_T=null;function wakeTex(){if(WAKE_T)return WAKE_T;const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');for(let y=0;y<256;y++){const t=1-y/255,a=Math.pow(1-t,1.6),sp=.12+t*.36;x.fillStyle=`rgba(255,255,255,${a*.85})`;for(const s of[-1,1])x.fillRect(64+s*sp*128-5,y,10,1);x.fillStyle=`rgba(240,248,250,${a*.45})`;x.fillRect(64-(.1+t*.12)*128,y,(.2+t*.24)*128,1)}WAKE_T=new T.CanvasTexture(c);return WAKE_T}
const isBoat=o=>!!(o&&KINDS[o.k]&&KINDS[o.k].boat);
// the water surface is y=0; deeper than the boat's draft is open water
const boatWet=(k,x,z)=>tri(x,z)<-(KINDS[k].dr||.5);
function boatPose(o,dt){const K=KINDS[o.k],t=performance.now()*.001,sp=Math.abs(o.v||0)/K.v;o.y=0;o.m.position.set(o.x,Math.sin(t*1.7+o.x)*.04-sp*.05,o.z);o.m.rotation.set(-sp*.09+Math.sin(t*1.3+o.z)*.012,o.h,clamp(-(o.w||0)*.1,-.16,.16)+Math.sin(t*1.1)*.015,'YXZ');if(o.m&&o.m.wake){const wk=o.m.wake,op=clamp((Math.abs(o.v||0)-3)/14,0,.55);if(op>0&&!wk.parent)world.add(wk);wk.visible=op>0;wk.material.opacity=op;wk.scale.y=.5+sp*1.4;const bk=K.l/2+3.2+sp*2.4;wk.position.set(o.x-Math.sin(o.h)*bk,.06,o.z-Math.cos(o.h)*bk);wk.rotation.y=o.h}}
function boatStep(o,dt,fx,fy){const K=KINDS[o.k],KV=K.v,th=o.wreck?0:fy;
 const ac=th>0?(o.v<0?14:KV*.26*(1-o.v/KV)):th<0?(o.v>0?-10:-4):0;o.v+=ac*Math.abs(th)*dt;o.v-=o.v*(.03+(th?0:.4))*dt;o.v=clamp(o.v,-6,(typeof BF!='undefined'&&BF.towing===o)?18:KV);if(Math.abs(o.v)<.1&&!th)o.v=0;
 const tg=clamp(o.wreck?0:fx,-1,1),eff=clamp(Math.abs(o.v)/5,0,1)*(1.25-.45*Math.abs(o.v)/KV)*Math.sign(o.v||1),wt=-tg*(o.k=='jon'?1.2:1)*eff;o.w=lerp(o.w||0,wt,Math.min(1,dt*3));o.h+=o.w*dt;
 o.sl=(o.sl||0)-o.w*o.v*.3*dt;o.sl*=Math.exp(-dt*(keys.Space?.9:2.4));
 const s=Math.sin(o.h),c=Math.cos(o.h),ox=o.x,oz=o.z;o.x=clamp(o.x+(s*o.v+c*o.sl)*dt,g.x0+30,g.x0+(g.nx-1)*g.dx-30);o.z=clamp(o.z+(c*o.v-s*o.sl)*dt,g.z0+30,g.z0+(g.nz-1)*g.dx-30);
 let bump=false;const a=K.l*.42,dry=(x,z)=>{const s2=Math.sin(o.h),c2=Math.cos(o.h);let n=0;for(const[q,u]of[[a,0],[-a,0],[0,K.w/2],[0,-K.w/2],[a*.6,K.w*.4],[a*.6,-K.w*.4]])n+=Math.max(0,tri(x+s2*q+c2*u,z+c2*q-s2*u)+(K.dr||.5));return n},d1=dry(o.x,o.z);
 if(d1>0&&d1>=dry(ox,oz)-1e-4){bump=true;o.x=ox;o.z=oz}
 for(const q of[a*.7,-a*.7]){const X=o.x+s*q,Z=o.z+c*q,[hx,hz,hh]=hit(X,Z,K.w/2,0);if(hh){o.x+=hx-X;o.z+=hz-Z;bump=true}}
 for(const p of cars){if(p==o||p.x==null)continue;const pen=carPen(o,K,p);if(pen&&Math.abs((p.y||0)-o.y)<3){o.x+=pen[0];o.z+=pen[1];bump=true;if(isBoat(p))p.v*=.5}}
 S.crT=Math.max(0,(S.crT||0)-dt);if(bump&&Math.abs(o.v)>9&&!S.crT){S.crT=.6;carHit(o,(Math.abs(o.v)-9)*1.2+2)}if(bump){if(Math.abs(o.v)>4)snd(60,.25,'triangle',.12);o.v*=Math.exp(-dt*10);o.sl*=Math.exp(-dt*12);}
 boatPose(o,dt)}
// getting out: step onto a dock or the bank if one is right there; otherwise swim for the nearest shore
function boatLanding(o){let best=null,bd=1e9;for(let r=1.6;r<=7;r+=.6)for(let k=0;k<32;k++){const an=k/32*PI*2,X=o.x+Math.sin(an)*r,Z=o.z+Math.cos(an)*r,gy=ground(X,Z,2);if(gy<-.25||hit(X,Z,.35,gy)[2])continue;const d=Math.hypot(X-o.x,Z-o.z)+(gy>2?1.5:0);if(d<bd){bd=d;best=[X,Z,gy]}}return best}
function boatExit(o){const p=boatLanding(o);o.v=0;o.sl=0;o.w=0;S.hbT=0;S.mode='walk';S.car=null;S.pitch=0;
 if(p){S.x=p[0];S.z=p[1];S.y=p[2];S.yaw=Math.atan2(o.x-p[0],o.z-p[1])+PI}
 else{const sh=shoreNear(o.x,o.z);if(sh){S.x=sh[0];S.z=sh[1];S.y=ground(sh[0],sh[1])}toast('You jumped in and swam to shore. The boat is still out there.',3200);snd(140,.4,'sine',.08)}
 boatPose(o,0);hud()}
// the dock at the river lot: walkable deck, and a solid hull boats bump into
const BDOCK=(()=>{const wx=-.83,wz=.557,px=.557,pz=.83,T0=[-1059.6,250.6],D0=4.6;return{wx,wz,px,pz,T0,D0,r:Math.atan2(wx,wz),P:(s,o)=>[T0[0]+px*(D0+o)+wx*s,T0[1]+pz*(D0+o)+wz*s]}})();
(window.WALKS=window.WALKS||[]).push((x,z)=>{const D=BDOCK,dx=x-D.T0[0],dz=z-D.T0[1],s=dx*D.wx+dz*D.wz,o=dx*D.px+dz*D.pz-D.D0;return s>1.2&&s<22.3&&Math.abs(o)<1.25?.64:-1e9});
const BSLOT=[{k:'boat',c:'#1f5fa8',s:15.2,o:1.6},{k:'jon',c:'#7a8a62',s:20.2,o:-1.6}];
function boatsInit(){const D=BDOCK,[cx,cz]=D.P(11.75,0);addOBB(cx,cz,D.r,1.25,10.3,-4,.3);for(const sl of BSLOT)boatSpawn(sl)}
function boatSpawn(sl){const D=BDOCK,[x,z]=D.P(sl.s,sl.o+Math.sign(sl.o)*KINDS[sl.k].w/2),o=addCar(sl.k,sl.c,x,z,D.r,false);o.y=0;o.fuel=100;o.slot=sl;sl.o2=o;boatPose(o,0);return o}
let bsT=0;
function boatsTick(dt){for(const c of cars)if(isBoat(c)&&c!==S.car)boatPose(c,dt);if((bsT-=dt)>0)return;bsT=4;
 for(const sl of BSLOT){const o=sl.o2,D=BDOCK,[x,z]=D.P(sl.s,sl.o+Math.sign(sl.o)*KINDS[sl.k].w/2);if(o&&cars.includes(o)&&!o.wreck&&Math.hypot(o.x-x,o.z-z)<30)continue;if(Math.hypot(S.x-x,S.z-z)<90)continue;
  if(o&&cars.includes(o)&&o!==S.car&&!(o.mine)&&Math.hypot(S.x-o.x,S.z-o.z)>90){world.remove(o.m);if(o.m.wake)world.remove(o.m.wake);cars.splice(cars.indexOf(o),1)}else if(o&&cars.includes(o)&&!o.wreck)continue;boatSpawn(sl)}}
//BOAT_END
// ---- the barge: a towboat pushing two container barges down the Ohio. Walkable decks that carry you along, solid hulls and containers, deckhands on patrol, deck cameras.
// Two rigid parts, each with its own frame: T (the towboat and the rear barge B, local z -54..30) and A (the front barge, local z 30..90). A rides with T until it's cut loose.
// local frame: +z is downriver (the bow), +x to the right looking forward
var BG={on:0,x:0,z:0,h:0,s:0,path:null,len:0,m:null,mA:null,foes:[],ids:[],v:4.6,T:{x:0,z:0,h:0},A:{x:0,z:0,h:0,det:0,v:0,tow:0},cams:[],t0:0,s0:0};
const BGD=1.5; // deck height above the water
const BG_SEGS=[[-5.35,5.35,-30,30,'T'],[-4.75,4.75,-54,-30,'T'],[-5.35,5.35,30,90,'A']];
const BG_ROWS=[-22.5,-7.5,7.5,22.5,37.5,52.5,67.5,82.5],BG_COLS=[-2.9,0,2.9];
const BG_OBS=(()=>{const o=[{x:0,z:0,w:5.35,d:30,y0:-3,y1:1,p:'T'},{x:0,z:60,w:5.35,d:30,y0:-3,y1:1,p:'A'},{x:0,z:-42,w:4.75,d:12,y0:-3,y1:1,p:'T'},{x:0,z:-43.5,w:3,d:6,y0:BGD-.2,y1:BGD+9,p:'T'},{x:-2.2,z:-30.6,w:.5,d:.5,y0:BGD-.2,y1:BGD+3,p:'T'},{x:2.2,z:-30.6,w:.5,d:.5,y0:BGD-.2,y1:BGD+3,p:'T'}];
 let k=0;for(const z of BG_ROWS)for(const x of BG_COLS)o.push({x,z,w:1.22,d:6.1,y0:BGD-.2,y1:BGD+2.6,box:1,k:k++,p:z>30?'A':'T'});return o})();
const BG_COL=['#a33b2b','#2f5d8a','#3b6b3a','#c98a2b','#6b6f74','#8a3d6b','#b5562c','#2d6f73'];
const bgF=p=>p=='A'?BG.A:BG.T;
// the river's middle, worked out from the terrain: a line from the north end of the map down to the south
function bargePath(){if(BG.path)return BG.path;const p=[];for(let z=-440;z<=1440;z+=20){let best=null,run=0,st=0;for(let x=g.x0+30;x<g.x0+(g.nx-1)*g.dx-30;x+=6){if(tri(x,z)<-3){if(!run)st=x;run++}else{if(run&&(!best||run>best[1]))best=[st,run];run=0}}if(run&&(!best||run>best[1]))best=[st,run];if(best&&best[1]>20)p.push([best[0]+best[1]*3,z])}
 for(let k=0;k<3;k++)for(let i=1;i<p.length-1;i++)p[i][0]=(p[i-1][0]+p[i][0]*2+p[i+1][0])/4;
 const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));BG.path=p;BG.L=L;BG.len=L[L.length-1];return p}
function bgUsePath(p){if(!BG.pMain&&BG.path)BG.pMain=[BG.path,BG.L,BG.len];const[mp]=BG.pMain;BG.path=p||mp;const L=[0];for(let i=1;i<BG.path.length;i++)L.push(L[i-1]+Math.hypot(BG.path[i][0]-BG.path[i-1][0],BG.path[i][1]-BG.path[i-1][1]));BG.L=L;BG.len=L[L.length-1]}
function bargeAt(s){const p=bargePath(),L=BG.L;s=clamp(s,0,BG.len);let i=1;while(i<L.length-1&&L[i]<s)i++;const t=(s-L[i-1])/((L[i]-L[i-1])||1);return[lerp(p[i-1][0],p[i][0],t),lerp(p[i-1][1],p[i][1],t)]}
function bargeHead(s){const a=bargeAt(s-45),b=bargeAt(s+45);return Math.atan2(b[0]-a[0],b[1]-a[1])}
function bargeNearS(x,z){bargePath();let b=0,bd=1e9;BG.path.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;b=i}});return BG.L[b]}
const bgLocal=(x,z,F=BG.T)=>{const dx=x-F.x,dz=z-F.z,c=Math.cos(F.h),s=Math.sin(F.h);return[dx*c-dz*s,dx*s+dz*c]};
const bgWorld=(lx,lz,F=BG.T)=>{const c=Math.cos(F.h),s=Math.sin(F.h);return[F.x+lx*c+lz*s,F.z-lx*s+lz*c]};
const bgInSeg=(lx,lz,q,m=0)=>lx>q[0]-m&&lx<q[1]+m&&lz>q[2]-m&&lz<q[3]+m;
// which part (if any) a world point is standing on
function bgPartAt(x,z,m=0){if(!BG.on)return null;for(const q of BG_SEGS){const[lx,lz]=bgLocal(x,z,bgF(q[4]));if(bgInSeg(lx,lz,q,m))return q[4]}return null}
function bgOnDeck(x,z){return!!bgPartAt(x,z)}
(window.WALKS=window.WALKS||[]).push((x,z)=>bgOnDeck(x,z)?BGD:-1e9);
// a fire on the shore: walk to the rail on that side, stare at it, then walk back to the rounds
function bgDisStep(f,b,F,dt){const D=f.dis,now=performance.now();
 if(!D.q){const[fl]=bgLocal(D.fx,D.fz,F),side=fl>=0?1:-1,cur=b.lp.slice(),corner=b.L.find(q=>Math.sign(q[0])==side);if(!corner){f.dis=null;return false}let path=[];
  if(Math.sign(cur[0])!=side){let zc=b.L[0][1];for(const q of b.L)if(Math.abs(q[1]-cur[1])<Math.abs(zc-cur[1]))zc=q[1];path=[[cur[0],zc],[corner[0],zc]]}
  D.q=path.slice();D.back=path.length?[...path].reverse().slice(1).concat([cur]):[];f.sus=0;bgSusBar(f)}
 if(!D.ret&&now>D.until){D.ret=1;D.q=D.back}
 if(D.q.length){const tg=D.q[0],dx=tg[0]-b.lp[0],dz=tg[1]-b.lp[1],d=Math.hypot(dx,dz);if(d<.15)D.q.shift();else{const st=Math.min(d,1.8*dt);b.lp[0]+=dx/d*st;b.lp[1]+=dz/d*st;f.h=Math.atan2(dx,dz)+F.h}}
 else if(D.ret){f.dis=null;return false}
 const[x,z]=bgWorld(b.lp[0],b.lp[1],F);f.x=x;f.z=z;f.y=BGD;if(!D.q.length)f.h=Math.atan2(D.fx-f.x,D.fz-f.z);return true}
// a deckhand's alert bar, floating above the health bar
function bgSusBar(f){const k=clamp(f.sus||0,0,1);if(!f.m.sus){const c=document.createElement('canvas');c.width=80;c.height=16;const t=new T.CanvasTexture(c),sp=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));sp.scale.set(1,.2,1);sp.position.y=2.3;sp.visible=false;f.m.o.add(sp);f.m.sus=sp;f.m.susC=c;f.m.susT=t;f.m.susK=-1}
 const q=k>.004?Math.max(1,Math.round(k*40)):0;f.m.sus.visible=q>0&&f.st!='ko';if(q===f.m.susK)return;f.m.susK=q;const c=f.m.susC.getContext('2d');c.clearRect(0,0,80,16);if(k>0){c.fillStyle='#000b';c.fillRect(14,3,66,10);c.fillStyle=k>.66?'#e2412f':k>.33?'#f2b632':'#f5e663';c.fillRect(15,4,64*k,8);c.fillStyle=k>.66?'#ff5040':'#ffd84a';c.font='bold 15px sans-serif';c.fillText(k>.66?'!':'?',2,14)}f.m.susT.needsUpdate=true}
function toastOnce(f){const n=performance.now();if(n-(BG.susToast||0)>12000){BG.susToast=n;toast('A deckhand noticed something. Get out of sight before the bar fills.',2600)}}
// pushes a circle out of the hulls and containers (called from hit())
function bargeHit(px,pz,r,y){if(!BG.on)return null;if(Math.hypot(px-BG.T.x,pz-BG.T.z)>160&&Math.hypot(px-BG.A.x,pz-BG.A.z)>160)return null;let h=false;
 for(const p of['T','A']){if(p=='A'&&typeof BF!='undefined'&&BF.towing&&S.car===BF.towing&&Math.hypot(px-S.car.x,pz-S.car.z)<8)continue;const F=bgF(p);let[lx,lz]=bgLocal(px,pz,F),hp=false;for(const o of BG_OBS){if(o.p!=p||o.y1<y+.3||o.y0>y+1.7)continue;const ex=o.w+r-Math.abs(lx-o.x),ez=o.d+r-Math.abs(lz-o.z);if(ex>0&&ez>0){hp=true;if(ex<ez)lx+=Math.sign(lx-o.x||1)*ex;else lz+=Math.sign(lz-o.z||1)*ez}}if(hp){h=true;[px,pz]=bgWorld(lx,lz,F)}}
 return h?[px,pz]:null}
// is the line between two points blocked by a container?
function bgSight(ax,az,bx,bz){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.8);for(let i=1;i<n;i++){const t=i/n,X=lerp(ax,bx,t),Z=lerp(az,bz,t);for(const p of['T','A']){const[x,z]=bgLocal(X,Z,bgF(p));for(const o of BG_OBS)if(o.box&&o.p==p&&Math.abs(x-o.x)<o.w&&Math.abs(z-o.z)<o.d)return false}}return true}
function bgTex(id,col){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,256,64);x.fillStyle='#f2efe6';x.font='700 34px Overpass,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(id,128,34);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function bargeMesh(){const oT=new T.Group(),oA=new T.Group(),qT=new G(),qA=new G(),Wn=new G(),f=tf(0,0,0,0),Bq=(q,x,y,z,w,h,d,c)=>q.box(f,x,y,z,w,h,d,c),B=(x,y,z,w,h,d,c)=>qT.box(f,x,y,z,w,h,d,c);
 for(const zc of[0,60]){const q=zc?qA:qT;Bq(q,0,-1.3,zc,10.7,1.3+BGD-.08,59.6,'#4a3326');Bq(q,0,BGD-.12,zc,10.7,.12,59.6,'#6b5d4e');for(const s of[-1,1])Bq(q,s*5.25,BGD,zc,.2,.32,59.6,'#3d2b20');Bq(q,0,BGD,zc+29.7,10.7,.32,.2,'#3d2b20');
  for(const s of[-1,1])for(let z=zc-27;z<=zc+27;z+=9)Bq(q,s*5.2,BGD+.32,z,.3,.25,.3,'#d8d2c4');
  // the couplings between the barges: steel bitts and wire
  if(zc)for(const s of[-1,1]){Bq(q,s*4.6,BGD,30.6,.35,.6,.35,'#2a2c2f');Bq(q,s*4.6,BGD+.45,30.2,.08,.08,.8,'#9aa0a6')}}
 BG.ids=[];BG.cm=[];let k=0;for(const z of BG_ROWS)for(const x of BG_COLS){const c=BG_COL[(k*5+3)%BG_COL.length],id=['CGRU','OVMU','TRLU','HDMU'][k%4]+' '+(4100+((k*37)%89))+'-'+(k%9),o=z>30?oA:oT,q=new G(),cg=new T.Group();BG.ids.push({id,x,z,c,k});
  Bq(q,0,0,0,2.44,2.6,12.2,c);for(let r=-5.6;r<=5.6;r+=.8)for(const s of[-1,1])Bq(q,s*1.23,.1,r,.04,2.4,.18,c);Bq(q,0,2.6,0,2.36,.04,12.1,'#5a5f63');for(const e of[-1,1]){Bq(q,0,.05,e*6.1,2.44,2.5,.06,'#3a3f44');Bq(q,-.55,.2,e*6.13,.05,2.2,.05,'#9aa0a6');Bq(q,.55,.2,e*6.13,.05,2.2,.05,'#9aa0a6');Bq(q,0,1.1,e*6.15,.3,.2,.06,'#c9a227')}
  cg.add(q.mesh(mat));const tx=bgTex(id,c);for(const s of[-1,1]){const m=new T.Mesh(new T.PlaneGeometry(4.2,1.05),new T.MeshLambertMaterial({map:tx}));m.position.set(s*1.285,1.75,0);m.rotation.y=s*PI/2;cg.add(m)}cg.position.set(x,BGD,z);o.add(cg);BG.cm.push(cg);k++}
 B(0,-1.2,-42,9.5,1.2+BGD-.08,24,'#e9e6df');B(0,BGD-.12,-42,9.5,.12,24,'#7d8086');for(const s of[-1,1])B(s*4.76,BGD-.6,-42,.06,.35,24,'#a8231d');B(0,BGD-.6,-54.02,9.5,.35,.06,'#a8231d');
 B(0,BGD,-43.5,6,2.7,12,'#f1efe9');B(0,BGD+2.7,-44.5,5.2,2.5,8,'#f1efe9');B(0,BGD+5.2,-42.5,4.6,2.6,4.4,'#f1efe9');B(0,BGD+7.8,-42.5,5.2,.15,5,'#3a3f44');
 for(const z of[-48,-45,-42,-39])for(const s of[-1,1])Wn.box(f,s*3.02,BGD+1.2,z,.05,.9,1.4,'#2a3a45');for(const z of[-47,-44.5,-42])for(const s of[-1,1])Wn.box(f,s*2.62,BGD+3.8,z,.05,.8,1.4,'#2a3a45');
 Wn.box(f,0,BGD+6.2,-40.28,4,1.2,.05,'#2a3a45');for(const s of[-1,1])Wn.box(f,s*2.32,BGD+6.2,-42.5,.05,1.2,3.6,'#2a3a45');
 for(const s of[-1,1]){B(s*1.4,BGD+5.2,-48,.7,3.6,.7,'#1d1f22');B(s*1.4,BGD+8.8,-48,.76,.3,.76,'#a8231d')}
 for(const s of[-1,1])B(s*2.2,BGD-1.2,-30.6,1,4.2,1,'#2a2c2f');for(const s of[-1,1])B(s*4.5,BGD,-36,.12,.9,10,'#c9ced3');
 // the pilothouse door (the wheel is inside, up top) and the deck cameras on poles
 B(0,BGD+5.2,-40.25,1,2,.08,'#5a3f2a');Bq(qA,0,BGD,89.4,.14,3.6,.14,'#5a5f63');
 sign(oT,['ELLA MAE'],0,.35,-54.1,PI,3.2,.6,{bg:'#e9e6df',fg:'#1d2a3a'});
 oT.add(qT.mesh(mat),Wn.mesh(winMat,0));oA.add(qA.mesh(mat));
 const LM=(c)=>new T.MeshBasicMaterial({color:c}),lt=(o,x,y,z,c,s)=>{const m=new T.Mesh(new T.BoxGeometry(s,s,s),LM(c));m.position.set(x,y,z);o.add(m);return m};
 lt(oT,-2.7,BGD+6.9,-40.4,0xff2a2a,.25);lt(oT,2.7,BGD+6.9,-40.4,0x2aff5a,.25);lt(oT,0,BGD+9.6,-43,0xffffff,.22);lt(oA,0,BGD+.8,89.9,0xfff2c0,.3);
 B(0,BGD+7.95,-43,.12,1.6,.12,'#c9ced3');
 // cameras: one on the house looking forward over the decks, one on the front barge's bow looking back
 BG.cams=[];for(const[p,o,x,y,z,yaw]of[['T',oT,0,BGD+5.6,-40.1,0],['A',oA,0,BGD+3.7,89.2,PI]]){const c=new T.Group(),q=new G();q.box(f,0,-.14,0,.28,.28,.5,'#2a2c2f');c.add(q.mesh(mat));const led=lt(c,0,.03,.27,0xff2020,.07);c.position.set(x,y,z);c.rotation.y=yaw;o.add(c);BG.cams.push({p,x,y,z,yaw,led})}
 return[oT,oA]}
function bargeStart(s0,o={}){bargeEnd(true);bargePath();if(BG.path.length<10)return false;bgUsePath(o.path||null);BG.hold=o.hold||null;BG.freeze=null;BG.free=0;BG.helm='';BG.s=clamp(s0||0,0,BG.len-200);BG.s0=BG.s;BG.t0=o.t0||0;BG.v=4.6;const[x,z]=bargeAt(BG.s);Object.assign(BG.T,{x,z,h:bargeHead(BG.s)});Object.assign(BG.A,{x,z,h:BG.T.h,det:0,v:0,tow:0});BG.x=x;BG.z=z;BG.h=BG.T.h;
 [BG.m,BG.mA]=bargeMesh();world.add(BG.m);world.add(BG.mA);BG.on=1;bargePose();bargeCrew(o.crew||0);return true}
function bargeEnd(quiet){if(BG.m)world.remove(BG.m);if(BG.mA)world.remove(BG.mA);BG.m=BG.mA=null;for(const f of BG.foes)if(FOES.includes(f))foeRemove(f);BG.foes=[];if(BG.on&&!quiet&&S.mode=='walk'&&bgOnDeck(S.x,S.z)){const p=shoreNear(S.x,S.z);if(p){S.x=p[0];S.z=p[1];S.y=ground(p[0],p[1])}toast('The barge tied up downriver. You slipped off and swam to shore.',3500)}BG.on=0}
function bargePose(){if(!BG.m)return;const t=performance.now()*.001,b=Math.sin(t*.6)*.03;BG.m.position.set(BG.T.x,b,BG.T.z);BG.m.rotation.set(0,BG.T.h,0);BG.mA.position.set(BG.A.x,b,BG.A.z);BG.mA.rotation.set(0,BG.A.h,0)}
// the deckhands: they walk loops around the walkways and the towboat
const BG_LOOPS=[[[-4.75,-15],[-4.75,15],[4.75,15],[4.75,-15]],[[4.75,-15],[4.75,29],[-4.75,29],[-4.75,-15]],[[-4.75,-29.3],[-4.75,0],[4.75,0],[4.75,-29.3]],[[4.75,45],[4.75,75],[-4.75,75],[-4.75,45]],[[3.9,-34],[3.9,-51.5],[-3.9,-51.5],[-3.9,-34]],[[-4.75,31],[-4.75,89.3],[4.75,89.3],[4.75,60],[-4.75,60]]];
const BG_GRP={gang:{n:'Barge crew',shirt:'#d9661f',hat:'#24313c'},say:'Deckhand: “Hey! You can’t be on this barge!”'};
function bargeCrew(extra){BG_GRP.yelled=0;BG.alert=0;BG.foes=[];const n=extra===true?5:extra||4;(n>=6?BG_LOOPS:BG_LOOPS.slice(1,1+n)).forEach((L,i)=>{const p=L.every(q=>q[1]>30)?'A':'T',[x,z]=bgWorld(L[0][0],L[0][1],bgF(p)),f=addFoe(x,z,{x,z},BG_GRP,false);f.hp=f.max=90;f.spd=4.4;f.noCar=1;f.loot=0;f.y=BGD;(i%2?giveBat:givePipe)(f);foeBar(f);f.bg={L,i:1,lp:[L[0][0],L[0][1]],wait:0,p};f.st='patrol';BG.foes.push(f)})}
function bgCrewTick(dt){const onFoot=S.mode=='walk';for(const f of BG.foes){if(!FOES.includes(f))continue;const b=f.bg,F=bgF(b.p);
  if(f.st=='idle'&&!BG.alert){b.wait+=dt;if(b.wait>1.5){f.st='patrol';b.wait=0}}
  if(typeof bfSlaveFoe=='function'&&bfSlaveFoe(f,b,F,dt)){const l=bgLocal(f.x,f.z,F);b.lp[0]=l[0];b.lp[1]=l[1];f.post={x:f.x,z:f.z};continue}
  if(typeof bfLoudCrew=='function'&&bfLoudCrew(f,b,F,dt)){}
  else if(f.st=='patrol'&&f.dis&&bgDisStep(f,b,F,dt)){}
  else if(f.st=='patrol'){const looking=(f.sus||0)>.45;const tg=b.L[b.i],dx=tg[0]-b.lp[0],dz=tg[1]-b.lp[1],d=Math.hypot(dx,dz);if(!looking){if(d<.15)b.i=(b.i+1)%b.L.length;else{const st=Math.min(d,1.5*dt);b.lp[0]+=dx/d*st;b.lp[1]+=dz/d*st}}
   const[x,z]=bgWorld(b.lp[0],b.lp[1],F);f.x=x;f.z=z;f.y=BGD;
   // a deckhand who's half-noticed something stops and stares at it
   if(looking&&f.sx!=null){const want=Math.atan2(f.sx-f.x,f.sz-f.z);let dh=want-f.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));f.h+=clamp(dh,-3*dt,3*dt)}else f.h=Math.atan2(dx,dz)+F.h;
   // the alert bar: being seen fills it (faster up close), hiding drains it; full means you're spotted
   let seen=false,pd=99;if(onFoot&&Math.abs(S.y-BGD)<2.5&&!(typeof bfInside=='function'&&bfInside())){const px=S.x-f.x,pz=S.z-f.z;pd=Math.hypot(px,pz);if(pd<11){const fa=Math.cos(Math.atan2(px,pz)-f.h);seen=((pd<3&&fa>-.5)||fa>.35)&&bgSight(f.x,f.z,S.x,S.z)}}
   if(seen){const rate=pd<1.8?1.6:.15+.55*clamp(1-(pd-3)/8,0,1)+(pd<3?.3:0);if(!f.sus){f.sus=0;toastOnce(f)}f.sus+=rate*dt;f.sx=S.x;f.sz=S.z;f.susT=0}else if(f.sus){f.susT=(f.susT||0)+dt;if(f.susT>1)f.sus=Math.max(0,f.sus-.3*dt)}
   bgSusBar(f);if(f.sus>=1){f.sus=0;bgSusBar(f);bargeAlarm(f)}}
  else if(f.sus){f.sus=0;bgSusBar(f)}
  const[px,pz]=bgWorld(b.lp[0],b.lp[1],F);f.post={x:px,z:pz}}}
function bargeAlarm(f,why){if(typeof bfAlarm=='function'&&bfAlarm(why||'A deckhand spotted you.'))return;if(BG.alert)return;BG.alert=1;for(const o of BG.foes)if(FOES.includes(o)&&o.st!='ko'){o.st='chase'}BG_GRP.yelled=1;toast('Deckhand: “Hey! Somebody’s on the barge!”',2600);snd(220,.25,'sawtooth',.06);setTimeout(()=>{BG.alert=0},20000)}
function bargeTick(dt){if(!BG.on)return;const oT={...BG.T},oA={...BG.A};
 if(BG.t0){const tt=(Date.now()-BG.t0)/1000,H=BG.hold;let s=BG.s0+BG.v*tt;BG.holding=0;if(H){const th=(H.s-BG.s0)/BG.v;if(tt>th){if(tt<th+H.dur){s=H.s;BG.holding=1}else s=H.s+BG.v*(tt-th-H.dur)}}BG.s=s}else BG.s+=BG.v*dt;if(BG.freeze!=null)BG.s=BG.freeze;
 if(!BG.free&&BG.s>=BG.len-5){if(typeof bfTowEnd=='function'&&bfTowEnd())BG.s=BG.len-5;else{bargeEnd();return}}
 if(BG.free){if(typeof bfFreeMove=='function')bfFreeMove(dt)}else{const[x,z]=bargeAt(BG.s);BG.T.x=x;BG.T.z=z;const nh=bargeHead(BG.s);BG.T.h+=Math.atan2(Math.sin(nh-BG.T.h),Math.cos(nh-BG.T.h))*Math.min(1,dt*.5)}BG.x=BG.T.x;BG.z=BG.T.z;BG.h=BG.T.h;
 if(!BG.A.det||(typeof BF!='undefined'&&BF.on&&!BF.towed))Object.assign(BG.A,{x:BG.T.x,z:BG.T.z,h:BG.T.h});else if(typeof bfMoveA=='function')bfMoveA(dt);
 // carry whoever is standing on the decks
 const carry=(px,pz,O,N)=>{const c=Math.cos(O.h),s=Math.sin(O.h),dx=px-O.x,dz=pz-O.z;return bgWorld(dx*c-dz*s,dx*s+dz*c,N)};
 const partWas=(px,pz)=>{for(const q of BG_SEGS){const O=q[4]=='A'?oA:oT,c=Math.cos(O.h),s=Math.sin(O.h),dx=px-O.x,dz=pz-O.z;if(bgInSeg(dx*c-dz*s,dx*s+dz*c,q,.3))return q[4]}return null};
 if(S.mode=='walk'&&S.y>BGD-.7){const p=partWas(S.x,S.z);if(p){const O=p=='A'?oA:oT,N=bgF(p);[S.x,S.z]=carry(S.x,S.z,O,N);S.yaw+=N.h-O.h}}
 for(const f of FOES){if(f.room||f.y<=BGD-.7)continue;const p=partWas(f.x,f.z);if(!p)continue;const O=p=='A'?oA:oT,N=bgF(p);[f.x,f.z]=carry(f.x,f.z,O,N);f.h+=N.h-O.h;if(f.st=='ko'){f.m.o.position.set(f.x,f.y+.15,f.z);f.m.o.rotation.set(-PI/2,f.h,0)}}
 bargePose();bgCrewTick(dt);if(typeof bfTick=='function')bfTick(dt)}
//BARGE_END
// ---- Jeremy's second job: the barge. Setup missions (the final night comes later). The crew leader owns the job; crew members help with setups.
const BH_COST=2000,BH_COOL=10*60e3,BH_KEYS=['boat','sc0','sc1','sc2','cut','hired','jam','mask','bomb','armor','truck','getaway'],BH_FLAGS=['boat','cut','hired','jam','mask','bomb','armor','truck','getaway'];
// the approach is picked when you take the job; each one has its own setups
const BH_REQ={quiet:['boat','sc','cut','jam','mask'],loud:['boat','sc','bomb','getaway','mask'],inside:['hired','sc','cut','truck','mask']},BH_AP={quiet:'Quiet',loud:'Loud',inside:'Inside man'};
const bhHas=(s,k)=>k=='sc'?s.sc.every(Boolean):!!s[k];
const bhNeeds=(s,k)=>!!(s&&s.job&&(BH_REQ[s.ap]||BH_REQ.quiet).includes(k)&&!bhHas(s,k));
var BH=(()=>{const d={job:0,ap:'quiet',boat:0,sc:[0,0,0],cut:0,hired:0,jam:0,mask:0,bomb:0,armor:0,truck:0,getaway:0,last:0,n:0,hn:''};try{const v=JSON.parse(localStorage.gtaBH||'{}');Object.assign(d,v);if(!BH_REQ[d.ap])d.ap='quiet';d.sc=Array.isArray(d.sc)?[0,1,2].map(i=>d.sc[i]?1:0):[0,0,0]}catch(e){}return d})();
try{if(typeof PKEYS!='undefined'&&!PKEYS.includes('gtaBH'))PKEYS.push('gtaBH')}catch(e){}
function bhSave(){try{localStorage.gtaBH=JSON.stringify(BH)}catch(e){}try{MP.lastSent=''}catch(e){}}
// the job as this player sees it: the crew leader's if you're a crew member
function bhS(){if(crewMember())return CR.bh||null;return BH}
const bhReady=s=>!!(s&&s.job&&(BH_REQ[s.ap]||BH_REQ.quiet).every(k=>bhHas(s,k)));
const BH_MSG={boat:'brought in the fast boat.',sc0:'got a photo of the pilothouse.',sc1:'got a photo of a deckhand.',sc2:'got a photo of the container stacks.',cut:'stole the bolt cutters.',hired:'got hired on as a deckhand.',jam:'stole a camera jammer out of the cable van.',mask:'bought the heist masks from Dan.',bomb:'stole blasting charges from the Zoar Hill mine.',armor:'cleaned out the Pine Crest armor stash.',truck:'left a flatbed truck at the coal dock.',getaway:'left the armored getaway SUV at the coal dock.'};
function bhSet(k){if(k=='sc0'||k=='sc1'||k=='sc2')BH.sc[+k[2]]=1;else if(BH_FLAGS.includes(k))BH[k]=1;bhSave()}
function bhDo(k,msg){if(crewMember()){const s=CR.bh;if(s){if(k[0]=='s'&&k[1]=='c')s.sc[+k[2]]=1;else s[k]=1}crewEv('bh',k)}else{bhSet(k);if(crewLeader())crewEv('bh',k)}if(msg)toast(msg,3600);snd(880,.15);setTimeout(()=>snd(1180,.2),140);hud()}
function bhSend(o){if(crewLeader()&&BH.job)o.bh={a:BH.ap,b:BH.boat,s:BH.sc.join(''),c:BH.cut,h:BH.hired,m:BH.jam,k:BH.mask,x:BH.bomb,r:BH.armor,t:BH.truck,g:BH.getaway}}
function bhRecvLead(){const L=leadPeer(),b=L&&L.presence&&L.presence.bh;if(!b){CR.bh=null;return}const sc=String(b.s||'000').split('').slice(0,3).map(v=>v=='1'?1:0);const was=CR.bh;CR.bh={job:1,ap:BH_REQ[b.a]?b.a:'quiet',boat:b.b?1:0,sc,cut:b.c?1:0,hired:b.h?1:0,jam:b.m?1:0,mask:b.k?1:0,bomb:b.x?1:0,armor:b.r?1:0,truck:b.t?1:0,getaway:b.g?1:0};if(was&&was.ap==CR.bh.ap){for(const k of BH_FLAGS)if(was[k]&&!CR.bh[k])CR.bh[k]=1;was.sc.forEach((v,i)=>{if(v)CR.bh.sc[i]=1})}}
// ---- places
const BH_DAN=()=>typeof DAN!='undefined'&&DAN.sx!=null?[DAN.sx,DAN.sz]:null;
const BH_OFF={x:-911.9,z:267,r:Math.atan2(-.753,-.658)}; // the towing company's office trailer, at the top of the river lot
const MAR={x:0,z:-140,xs:0,on:0,boat:null,foes:[],ko:{},took2:0};
function bhBuild(){try{bhBuild2()}catch(e){console.warn('setups',e)}
 // the marina upriver: find where the east bank meets the water, run a dock out from it
 try{const z=MAR.z;let x=bargeAt(bargeNearS(-1354,z))[0];while(tri(x,z)<.25&&x<-900)x+=1;MAR.xs=x;const q=new G(),f=tf(0,0,0,0),y=.62;
  for(let s=x+2;s>x-17;s-=.55)q.box(f,s,y,z,.48,.09,2.4,(Math.round(s*3)%3)?'#8a6a45':'#7d5f3d');for(let s=x;s>x-17;s-=3.6)for(const o of[-1.1,1.1])q.box(f,s,-2.6,z+o,.22,y+2.7,.22,'#5b4630');
  (window.WALKS=window.WALKS||[]).push((X,Z)=>Math.abs(Z-z)<1.25&&X>x-17.2&&X<x+2.2?y+.09:-1e9);addOBB(x-7.5,z,0,9.7,1.25,-4,.3);
  // the shed and a sign
  const sx=x+9,sz=z+4,gy=ground(sx,sz);q.box(f,sx,gy-.1,sz,4.2,2.8,3.2,'#6d7f86');q.box(f,sx,gy+2.7,sz,4.6,.2,3.6,'#3a3f44');q.box(f,sx-2.11,gy,sz,.06,2,1,'#3a2a1e');addOBB(sx,sz,0,2.1,1.6,gy-1,gy+3);
  world.add(q.mesh(mat));sign(world,['GROVE MARINA','PRIVATE DOCK'],sx-2.16,gy+2.1,sz-.9,-PI/2,1.6,.8,{bg:'#f2efe6',fg:'#1d3a5a'});MAR.on=1}catch(e){console.warn('marina',e)}
 // the office trailer
 try{const o=BH_OFF,q=new G(),f0=tf(o.x,0,o.z,o.r),cg=[[-1.5,-4.5],[1.5,-4.5],[-1.5,4.5],[1.5,4.5],[0,0]].map(([a,b])=>{const p=f0(a,0,b);return ground(p[0],p[2])}),y=Math.max(...cg)+.15,y0=Math.min(...cg)-.3,f=tf(o.x,y,o.z,o.r);q.box(f,0,y0-y,0,2.9,y-y0,8.9,'#8a857a');q.box(f,0,0,0,3,3,9,'#e4e0d4');q.box(f,2,y0-y,1.5,1,y-y0,1.3,'#9a958b');q.box(f,0,2.8,0,3.2,.12,9.2,'#8f8b83');q.box(f,1.52,0,1.5,.06,2.1,.95,'#5a3f2a');for(const z of[-3,-1,3.2])q.box(f,1.52,1.2,z,.05,.8,1.1,'#2a3a45');world.add(q.mesh(mat));addOBB(o.x,o.z,o.r,1.5,4.5,y0-1,y+3);
  const p=f(1.6,2.3,-1.4);sign(world,['OHIO VALLEY TOWING','NOW HIRING DECKHANDS'],p[0],p[1],p[2],o.r+PI/2,3.4,.8,{bg:'#1d3a5a',fg:'#f2efe6'});const d=f(2.4,0,1.5);o.dx=d[0];o.dz=d[2]}catch(e){console.warn('office',e)}}
Object.assign(KINDS,{cig:{w:2.5,l:8.2,v:37,n:'go-fast boat',boat:1,dr:.6}});SEATS.cig=SEATS.boat;
// the go-fast boat at the marina and the two marina guys who watch it, only while that setup is open
function bhMarinaTick(){const s=bhS(),want=MAR.on&&bhNeeds(s,'boat');if(!want){MAR.ko={};MAR.took2=0}
 // crew sync: knockouts and the theft itself
 for(const f of MAR.foes)if(f.st=='ko'&&!f.koSent){f.koSent=1;MAR.ko[f.mi]=1;if(!f.koRemote&&crewOn())crewEv('bmk',f.mi)}
 if(want&&!MAR.boat&&!MAR.took2&&Math.hypot(S.x-MAR.xs,S.z-MAR.z)>150){const o=addCar('cig','#c8202c',MAR.xs-14,MAR.z-3.1,-PI/2,false);o.y=0;o.fuel=100;o.bhFast=1;boatPose(o,0);MAR.boat=o}
 if(want&&MAR.boat&&!MAR.foes.length&&!MAR.foesDone&&Math.hypot(S.x-MAR.xs,S.z-MAR.z)<260&&!MAR.took){MAR.foesDone=1;const grp={gang:{n:'Marina guys',shirt:'#3f6b8a',hat:'#d8d2c4'},say:'Marina guy: “Hey! This is a private dock. Beat it.”'};[[MAR.xs+6,MAR.z+1.5],[MAR.xs-5,MAR.z]].forEach(([x,z],i)=>{if(MAR.ko[i])return;const f=addFoe(x,z,{x,z},grp,false);f.mi=i;f.sg='mar';f.si=i;f.hp=f.max=75;f.loot=0;givePipe(f);foeBar(f);MAR.foes.push(f)})}
 if((!want||Math.hypot(S.x-MAR.xs,S.z-MAR.z)>420)&&(MAR.foes.length||MAR.foesDone)){for(const f of MAR.foes)if(FOES.includes(f))foeRemove(f);MAR.foes=[];MAR.foesDone=0}
 const o=MAR.boat;if(o&&(!cars.includes(o)||o.wreck)){if(cars.includes(o)&&S.car!==o){world.remove(o.m);if(o.m.wake)world.remove(o.m.wake);cars.splice(cars.indexOf(o),1)}if(S.car!==o){MAR.boat=null;if(MAR.took&&crewOn())crewEv('bmt',0);MAR.took=0;if(o.wreck&&want)toast('The go-fast boat is wrecked. The marina will have another one tied up later.',3600)}}
 if(!want&&o&&S.car!==o&&cars.includes(o)){world.remove(o.m);if(o.m.wake)world.remove(o.m.wake);cars.splice(cars.indexOf(o),1);MAR.boat=null}
 if(o&&S.car===o&&!MAR.took){MAR.took=1;if(crewOn())crewEv('bmt',1);S.hw=1;S.hwMark=1;setWanted(Math.max(1,S.wanted),'“Hey! Get off that boat!” The marina called it in.');try{bfCgSpawn()}catch(e){}setTimeout(()=>toast('Bring the go-fast boat down to the Boat Docks. Lose the sheriff on the way.',3800),2600)}
 if(o&&S.car===o&&s&&!s.boat){const[bx,bz]=BDOCK.P(12,5);if(Math.hypot(o.x-bx,o.z-bz)<22&&Math.abs(o.v)<4){if(S.wanted){if(!MAR.nag||performance.now()-MAR.nag>5000){MAR.nag=performance.now();toast('Jeremy’s guy won’t take the boat with the sheriff after you. Lose them first.',3200)}}else{boatExit(o);world.remove(o.m);if(o.m.wake)world.remove(o.m.wake);cars.splice(cars.indexOf(o),1);MAR.boat=null;MAR.took=0;bhDo('boat','Jeremy’s guy unties the go-fast boat and runs it to his boathouse. It’ll be waiting on the night.')}}}}
// ---- what to do next (shows on the minimap, the beam and the HUD)
function bhNext(){if(BF.on)return bfNext();const s=bhS();if(!s||!s.job)return djNext();
 const todo=(BH_REQ[s.ap]||BH_REQ.quiet).filter(k=>!bhHas(s,k));let nk=todo[0];if(nk=='sc'&&!dusk()&&todo.length>1)nk=todo[1];
 if(nk=='boat'){if(MAR.took2){const[x,z]=BDOCK.P(12,5);return{x,z,t:'Your crew has the go-fast boat. Cover them and meet at the Boat Docks.'}}const o=MAR.boat;if(o&&S.car===o){const[x,z]=BDOCK.P(12,5);return{x,z,t:S.wanted?'Lose the sheriff, then bring the go-fast boat to the Boat Docks.':'Bring the go-fast boat to the Boat Docks.'}}return{x:MAR.xs-6,z:MAR.z,t:'Steal the go-fast boat from the Grove Marina upriver. Take a boat from the Boat Docks, or drive up the bank.'}}
 const i=s.sc.indexOf(0);if(nk=='sc'){if(!dusk()){const e=crewHomeDoor();return e?{x:e.ox,z:e.oz,t:'The barge only comes through after dark. Scout it after 8 PM: sleep at home to skip ahead.'}:{x:BDOCK.P(20,0)[0],z:BDOCK.P(20,0)[1],t:'The barge only comes through after dark. Scout it after 8 PM.'}}if(!BG.on)return{x:BDOCK.P(20,0)[0],z:BDOCK.P(20,0)[1],t:'Head down to the river. The barge comes through after dark.'};const p=bhScoutPos(i);return{x:p[0],z:p[2],t:`Get close to the barge and photograph ${BH_SC[i]}. A boat gets you closest.`}}
 if(nk=='cut')return WZ.box?{x:WZ.box.x,z:WZ.box.z,t:'Steal bolt cutters from the road crew’s job box on US 52. They’ll call the sheriff.'}:null;
 if(nk=='hired')return{x:BH_OFF.dx,z:BH_OFF.dz,t:(S.t>=7&&S.t<18)?'Get hired on as a deckhand at the Ohio Valley Towing trailer by the Boat Docks.':'The towing office opens at 7 AM. Get hired on as a deckhand.'};
 if(nk&&BH_SPOT[nk]){const n=BH_SPOT[nk](s);if(n)return n}
 {const e=crewHomeDoor();return e?{x:e.ox,z:e.oz,t:crewMember()?'Every setup’s done. Meet at your crew leader’s house: they start the barge job from the planning board after 10 PM.':night()?'Every setup’s done. Go home and open your planning board to start the barge job.':'Every setup’s done. After 10 PM, open the planning board at home to start the barge job.'}:null}}
// ---- scouting the barge: three photos from up close
const BH_SC=['the pilothouse','a deckhand','the container stacks'];
function bhScoutPos(i){if(i==1){const f=BG.foes.find(f=>FOES.includes(f)&&f.st!='ko');if(f)return[f.x,f.y+1.3,f.z]}const[x,z]=i==0?bgWorld(0,-42.5):bgWorld(0,30);return[x,i==0?BGD+6.2:BGD+1.4,z]}
function bhScoutOffer(){if(S.mode!='walk'&&S.mode!='drive')return null;const s=bhS();if(!bhNeeds(s,'sc')||!BG.on||!dusk())return null;const i=s.sc.indexOf(0);if(i<0)return null;const p=bhScoutPos(i),d=Math.hypot(p[0]-S.x,p[2]-S.z);if(d>95)return null;
 const dir=new T.Vector3();cam.getWorldDirection(dir);const v=new T.Vector3(p[0]-cam.position.x,p[1]-cam.position.y,p[2]-cam.position.z).normalize();if(dir.dot(v)<(S.mode=='drive'?.88:.93))return null;
 return[`Photograph ${BH_SC[i]}`,()=>{bhFlash();const left=s.sc.filter(v=>!v).length-1;bhDo('sc'+i,left?`Photo of ${BH_SC[i]}. ${left} more to go.`:'That’s everything: the crew’s rounds, where the wheel is, and how the containers sit.')}]}
function bhFlash(){snd(1500,.05,'square',.08);const fl=document.createElement('div');fl.style.cssText='position:fixed;inset:0;background:#fff;opacity:.85;z-index:50;pointer-events:none;transition:opacity .4s';document.body.append(fl);setTimeout(()=>fl.style.opacity=0,30);setTimeout(()=>fl.remove(),500)}
let bhT=0,bhToldBarge=0;
let bhHint='',bhHintT=0;
// any time you're wanted and take to the river, the Coast Guard comes out (not just on the barge job)
function cgOpenWorld(){if(typeof BF=='undefined'||BF.cg.length||(typeof bfSlave=='function'&&bfSlave())||!(S.wanted>0)||S.mode!='drive'||!S.car||!isBoat(S.car)||S.car.cg)return;const n=performance.now();if(cgOpenWorld.t&&n-cgOpenWorld.t<20000)return;cgOpenWorld.t=n;try{bargePath();bfCgSpawn();if(BF.cg.length){toast('The Coast Guard is coming for you on the river!',3000);snd(520,.2,'square',.05)}}catch(e){console.warn('cg',e)}}
function bhTick(dt){if(S.mode=='title')return;try{djTick(dt)}catch(e){console.warn('desco job',e)}try{impTick(dt)}catch(e){console.warn('impound',e)}try{spkTick(dt)}catch(e){console.warn('spikes',e)}try{cgOpenWorld()}catch(e){}if(crewMember())bhRecvLead();else CR.bh=null;try{bhMarinaTick()}catch(e){console.warn('marina',e)}try{bhTick2()}catch(e){console.warn('setups',e)}try{bfCgTick(dt)}catch(e){}try{swimCheck(dt)}catch(e){}
 {bhHintT-=dt;const n=(!H.job&&!S.hLoot&&S.mode!='in')?bhNext():null;if(n){const near=Math.hypot(n.x-S.x,n.z-S.z)<10;if(n.t!==bhHint||(near&&bhHintT<=0&&!(typeof open!='undefined'&&open))){if(n.t!==bhHint||near){toast(n.t,4500);bhHintT=9}bhHint=n.t}}else bhHint=''}
 if((bhT-=dt)>0)return;bhT=2;const s=bhS();
 // a scouting run: after dark, while photos are missing, the barge comes through whenever you're near the river
 if(bhNeeds(s,'sc')&&dusk()&&!BG.on&&!BF.on){bargePath();let near=1e9;for(const p of BG.path)near=Math.min(near,Math.hypot(p[0]-S.x,p[1]-S.z));if(near<600){bargeStart(bargeNearS(S.x,S.z)-380);if(!bhToldBarge){bhToldBarge=1;toast('The barge is coming down the river. Get close and photograph it. It’s on your minimap.',4200)}}}}
// ---- the setups you trigger by walking up to something
function bhOffer(){const s=bhS();if(!s||!s.job)return djOffer();
 if(bhNeeds(s,'cut')&&WZ.box&&S.mode=='walk'&&Math.hypot(S.x-WZ.box.x,S.z-WZ.box.z)<2.6)return['Steal the bolt cutters',()=>{snd(520,.12);S.hw=1;S.hwMark=1;setWanted(Math.max(1,S.wanted),'“Hey! Put those down!” The road crew called it in.');try{wzAngry()}catch(e){}bhDo('cut','You grab the long-handled bolt cutters out of the job box.')}];
 if(bhNeeds(s,'hired')&&S.mode=='walk'&&BH_OFF.dx!=null&&Math.hypot(S.x-BH_OFF.dx,S.z-BH_OFF.dz)<3)return['Ask about the deckhand job',bhInterview];
 {const o=bhOffer2(s);if(o)return o}
 return bhScoutOffer()}
const BH_QS=[['“Ever worked on the river?”',['Two seasons on a tow out of Huntington.','No, but I can swim.','I’ve seen it from the bridge.'],0],['“A line’s about to part under load. What do you do?”',['Grab it and pull.','Get clear and yell it out.','Film it for my cousin.'],1],['“We drug test. That a problem?”',['Define problem.','How much notice do I get?','No problem.'],2]];
function bhInterview(){if(!(S.t>=7&&S.t<18)){toast('The trailer’s locked. The office opens at 7 AM.',2600);return}if(BH.ivT&&Date.now()<BH.ivT){toast(`“I said come back later.” Try again in ${Math.ceil((BH.ivT-Date.now())/60e3)} minutes.`,2600);return}
 let i=0;const ask=()=>{const[q,a]=BH_QS[i];$('menub').innerHTML=`<h2>Ohio Valley Towing</h2><p>A woman in a company fleece looks you over. ${i==0?'“Here about the deckhand opening?”':''}</p><p>${q}</p><div class="act">${a.map((t,k)=>`<button id="biq${k}">${t}</button>`).join('')}</div>`;a.forEach((t,k)=>$('biq'+k).onclick=()=>{if(k!==BH_QS[i][2]){BH.ivT=Date.now()+3*60e3;bhSave();$('menub').innerHTML=`<h2>Ohio Valley Towing</h2><p>“Mm-hm. We’ll keep your application on file.”</p><p style="font-size:14px;opacity:.8">That went badly. You can try again in 3 minutes.</p><div class="act"><button id="bix" class="p">Leave</button></div>`;$('bix').onclick=()=>dlg('menu',false);return}i++;if(i<BH_QS.length)ask();else{$('menub').innerHTML=`<h2>Ohio Valley Towing</h2><p>“You’ll do. You’re on the Ella Mae’s night run. Here’s your vest and your ID. Don’t be late.”</p><div class="act"><button id="bix" class="p">Thanks</button></div>`;$('bix').onclick=()=>dlg('menu',false);bhDo('hired','You’re hired. On the night, you’ll be the crew’s inside man on the barge.')}})};ask();dlg('menu',true)}
function bhJammer(){$('menub').innerHTML=`<h2>Dan Harmon</h2><p>“Jeremy’s order. Here.” He hands you a black box the size of a paperback with a stubby antenna.</p><p>“Point it at a camera and it goes to snow for two minutes, then it needs a minute to cool off. Don’t drop it in the river.”</p><div class="act"><button id="bjx" class="p">Got it</button></div>`;$('bjx').onclick=()=>dlg('menu',false);dlg('menu',true);bhDo('jam','You’ve got the camera jammer.')}
// ---- Jeremy and the planning board
function bhPitch(){const wait=BH.last&&Date.now()-BH.last<BH_COOL;const B=(id,t,p)=>`<button id="${id}"${p?' class="p"':''}>${t}</button>`;
 if(BH.job){const n=bhNext();$('menub').innerHTML=`<h2>Jeremy</h2><p>“${bhReady(BH)?'That’s every setup. Any night after ten, start it from your planning board. Bring your crew.':'How’s the barge prep coming? It’s all on your planning board.'}”</p>${n?`<p><b>Next:</b> ${n.t}</p>`:''}<div class="act">${B('bjx','Okay',1)}</div>`;$('bjx').onclick=()=>dlg('menu',false);dlg('menu',true);return}
 $('menub').innerHTML=`<h2>Jeremy</h2>${wait?`<p>“The barge? Not yet. Lay low ${Math.ceil((BH_COOL-(Date.now()-BH.last))/60e3)} more minutes.”</p>`:`<p>“You handled the Village Hall. Ready for real money?”</p><p>“Once a month a towboat called the Ella Mae pushes two barges of containers down the Ohio at night. One of those boxes isn’t what the manifest says: gold, cash or guns, depends on the month. A duo walks away with ten, twelve thousand apiece.”</p><p>“It costs ${money(BH_COST)} up front to set up. And this one isn’t a solo job. Bring a crew, at least two of you. First, tell me how you want to hit it, so I know what to line up.”</p>`}
  <div class="act">${wait?'':B('bgo',`I’m in (${money(BH_COST)})`,1)}${B('bvh','Run the Village Hall instead')}${B('bjx','Not now')}</div>`;
 if(!wait)$('bgo').onclick=()=>{if(S.money<BH_COST){toast(`You need ${money(BH_COST)} to set it up.`,2400);return}bhApUI(ap=>{if(S.money<BH_COST){toast(`You need ${money(BH_COST)} to set it up.`,2400);return}S.money-=BH_COST;save();Object.assign(BH,{job:1,ap,boat:0,sc:[0,0,0],cut:0,hired:0,jam:0,mask:0,bomb:0,armor:0,truck:0,getaway:0,n:(BH.n|0)+1});bhSave();hud();dlg('menu',false);snd(660,.2);toast(`The barge job is pinned to your planning board: ${BH_AP[ap]}. ${BH_REQ[ap].length} setups first.`,4200)},()=>bhPitch())};
 $('bvh').onclick=()=>jeremyUI0();$('bjx').onclick=()=>dlg('menu',false);dlg('menu',true)}
function bhBoard(){const s=bhS(),ck=v=>v?'<b style="color:#2e8b3e">✓</b>':'<b style="color:#b3202a">•</b>',row=(v,t,w,d)=>`<div class="row"><b>${ck(v)} ${t}</b><span>${w}</span></div><p style="font-size:14px;margin:0 0 8px">${d}</p>`,n=bhReady(s)&&!BF.on?null:bhNext();
 $('menub').innerHTML=`<h2>The barge job</h2><p>The Ella Mae pushes two container barges down the Ohio on one night run. One container holds the score: gold, cash or weaponry. All or nothing, and it takes a crew of 2–4.</p>
  <p><b>Approach: ${BH_AP[s.ap]||'Quiet'}</b>${crewMember()||BF.on?'':' <button id="bap" style="width:auto;padding:2px 10px;margin-left:6px">Change</button>'}</p>
  ${(BH_REQ[s.ap]||BH_REQ.quiet).map(k=>{const r=BH_ROW[k],F=v=>typeof v=='function'?v(s):v;return row(bhHas(s,k),F(r[0]),F(r[1]),F(r[2]))}).join('')}
  ${row(0,'The night','After 10 PM',BH_APD[s.ap]||BH_APD.quiet)}${bhReady(s)?(crewMember()?'<p><b>Your crew leader starts the barge job from their planning board.</b></p>':BF.on?'<p><b>The job is on.</b></p>':`<div class="act"><button id="bfgo" class="p">Start the barge job (${BH_AP[s.ap]})</button></div>${bfCanStart()?`<p style="font-size:14px;opacity:.8">${bfCanStart()}</p>`:''}`):''}
  ${n?`<p><b>Next:</b> ${n.t}</p>`:''}<div class="act"><button id="hx" class="p">Got it</button></div>`;$('hx').onclick=()=>dlg('menu',false);{const b=$('bfgo');if(b)b.onclick=()=>bfStart(s.ap||'quiet')}{const b=$('bap');if(b)b.onclick=()=>bhApUI(ap=>{if(ap!==BH.ap){BH.ap=ap;bhSave();toast(`Approach changed to ${BH_AP[ap]}. Setups you already did still count where they apply.`,3600)}bhBoard()},()=>bhBoard(),BH.ap)}dlg('menu',true)}
function bhMarEv(k,a,nm){if(k=='bmk'){MAR.ko[a]=1;const f=MAR.foes.find(f=>f.mi==+a&&f.st!='ko');if(f){f.koRemote=1;foeKO(f)}}
 else if(k=='bmt'){if(+a){MAR.took2=1;const o=MAR.boat;if(o&&S.car!==o&&cars.includes(o)){world.remove(o.m);if(o.m.wake)world.remove(o.m.wake);cars.splice(cars.indexOf(o),1);MAR.boat=null}toast(`${nm} stole the go-fast boat! The Coast Guard is after them.`,3600)}else MAR.took2=0}}
// ---- picking the approach (Jeremy's pitch, and "Change" on the planning board)
const BH_APD={quiet:'Jam the cameras from the boat, sneak aboard, cut locks until you find the box on the front barge, cut that barge loose and tow it to the fence at the old coal dock. Stay out of sight: get caught and it’s 3 stars.',
 loud:'Storm the barge from the go-fast boat in body armor. Blast the container locks open, take the pilothouse key off a deckhand and steer the whole tow to the fence, then get away in an armored SUV. 3 stars from the start.',
 inside:'One of you rides along as the new deckhand and opens the box. The rest wait at the old coal dock with the truck and run the fence’s crane when the Ella Mae ties up. Starting the crane sets off the alarm: 3 stars.'};
function bhApUI(pick,back,cur){const B=(ap)=>`<div style="border-top:1px solid #0002;padding:8px 0"><div style="display:flex;align-items:center;gap:10px"><b style="flex:1;font-size:17px">${BH_AP[ap]}${cur==ap?' (current)':''}</b><button id="bap_${ap}" class="${cur==ap?'':'p'}" style="width:auto;padding:0 16px">Pick</button></div><div style="font-size:14px;opacity:.85;margin:4px 0;white-space:normal">${BH_APD[ap]}</div><div style="font-size:13px;opacity:.7;white-space:normal"><b>Setups:</b> ${BH_REQ[ap].map(k=>{const t=BH_ROW[k][0];return typeof t=='function'?t({ap}):t}).join(' · ')}</div></div>`;
 $('menub').innerHTML=`<h2>How do you want to hit it?</h2><p>The approach decides which setups you need. You can change it later on the planning board; setups you’ve done still count where they apply.</p>${B('quiet')}${B('loud')}${B('inside')}<div class="act"><button id="bapx">Back</button></div>`;
 for(const ap of['quiet','loud','inside'])$('bap_'+ap).onclick=()=>pick(ap);$('bapx').onclick=()=>back?back():dlg('menu',false);dlg('menu',true)}
const BH_ROW={boat:['Steal a fast boat','Grove Marina, upriver','A go-fast boat is tied up at the private dock. Two marina guys watch it, and they’ll call the sheriff. Bring it to the Boat Docks.'],
 sc:['Scout the barge',s=>`${s.sc.filter(Boolean).length}/3 photos`,'After 8 PM the barge comes down the river. Get close (a boat from the Boat Docks is best) and photograph the pilothouse, a deckhand and the container stacks. Stay off the deck: the deckhands fight.'],
 cut:['Steal bolt cutters','US 52 work zone','For the container locks. The road crew keeps a pair in their job box. Taking them gets you 1 star.'],
 hired:['Get hired on','Ohio Valley Towing, Boat Docks','Pass the interview at the office trailer (7 AM to 6 PM). On the night, the inside man rides the barge with a pair of bolt cutters and the deck crew never looks twice at them.'],
 jam:['Steal a camera jammer','Tri-State Cable van, Center Street','A cable tech leaves his van on Center Street while he works. Pick the back door and take his signal jammer. If he sees you, he calls the sheriff (1 star).'],
 bomb:['Steal blasting charges','Zoar Hill mine','The mine keeps blasting charges in a locked shed at the top of Zoar Hill, with two security guards. On the night, one charge blows a container lock clean off. If a guard is still up, the alarm goes: 1 star.'],
 armor:['Raid the armor stash','Pine Crest Drive trailer','The Pine Crest boys keep body armor in a trailer at the top of Pine Crest Drive. Take it and your whole crew starts the night in a full vest. They’ll fight for it.'],
 truck:['Steal a flatbed truck','Tri-County Towing, Marion Pike','The fence’s crane needs a truck to load onto. Steal the rollback parked on Marion Pike and leave it at the old coal dock. Taking it gets you 1 star.'],
 mask:[s=>s&&s.ap=='loud'?'Pick up masks and body armor':'Pick up heist masks','Dan Harmon, Family Dollar lot',s=>`Jeremy already paid Dan out of the setup money. Pick up ${s&&s.ap=='loud'?'masks and body armor':'masks'} for the whole crew; everyone wears ${s&&s.ap=='loud'?'them':'one'} on the night.`],
 getaway:['Steal an armored getaway','Pine Crest Drive trailer','The Pine Crest boys keep an armored SUV at their trailer at the top of Pine Crest Drive. Take it off them and leave it at the old coal dock: it’s your ride out once the tow gets there.']};
// ---- where each new setup is, and what the "Next" line says
const BH_SPOT={
 jam:s=>CVAN.x!=null?{x:CVAN.bx,z:CVAN.bz,t:'Steal the camera jammer from the Tri-State Cable van on Center Street. Pick the back door; don’t let the tech see you.'}:null,
 bomb:s=>ZMINE.x!=null?{x:ZMINE.dx,z:ZMINE.dz,t:'Steal blasting charges from the mine shed at the top of Zoar Hill. Take out the guards first or they’ll set off the alarm.'}:null,
 armor:s=>PSTASH.x!=null?{x:PSTASH.dx,z:PSTASH.dz,t:'Raid the Pine Crest boys’ trailer at the top of Pine Crest Drive and take their body armor.'}:null,
 truck:s=>{const o=TRK2.car;if(o&&S.car===o)return{x:FENCE.bed?FENCE.bed[0]:FENCE.x,z:FENCE.bed?FENCE.bed[2]:FENCE.z,t:S.wanted?'Lose the sheriff, then leave the flatbed at the old coal dock.':'Drive the flatbed to the old coal dock and park it by the wharf.'};return TRK2.x!=null?{x:TRK2.x,z:TRK2.z,t:'Steal the Tri-County Towing flatbed parked on Marion Pike.'}:null},
 mask:s=>{const d=BH_DAN();return d?{x:d[0],z:d[1],t:`Pick up the crew’s ${s.ap=='loud'?'masks and body armor':'masks'} from Dan Harmon in the Family Dollar lot. Jeremy already paid.`}:null},
 getaway:s=>{const o=GTW.car,p=bhGtwSpot();if(o&&S.car===o&&p)return{x:p[0],z:p[1],t:'Drive the armored SUV to the old coal dock and park it by the fence’s crane.'};return PSTASH.x!=null?{x:PSTASH.cx,z:PSTASH.cz,t:'Steal the Pine Crest boys’ armored SUV from their trailer at the top of Pine Crest Drive.'}:null}};
// ---- finding spots along the roads
function bhRoadNear(X,Z){let b=null,bd=1e9;for(const r of D.roads){const p=r.p;if(!p)continue;for(let k=0;k+3<p.length;k+=2){const ax=p[k],az=p[k+1],dx=p[k+2]-ax,dz=p[k+3]-az,L=dx*dx+dz*dz||1,t=clamp(((X-ax)*dx+(Z-az)*dz)/L,0,1),x=ax+dx*t,z=az+dz*t,d=Math.hypot(X-x,Z-z);if(d<bd){bd=d;b={x,z,h:Math.atan2(dx,dz),w:r.w||7}}}}return b}
function bhRoadEnd(X,Z){let b=null,bd=1e9;for(const r of D.roads){const p=r.p;if(!p||p.length<4)continue;for(const[k,j]of[[0,2],[p.length-2,p.length-4]]){const d=Math.hypot(p[k]-X,p[k+1]-Z);if(d<bd){bd=d;b={x:p[k],z:p[k+1],h:Math.atan2(p[k]-p[j],p[k+1]-p[j+1])}}}}return b}
// a box building on a slope: a skirt down to the lowest corner
function bhPad(f0,hw,hd){const cg=[[-hw,-hd],[hw,-hd],[-hw,hd],[hw,hd],[0,0]].map(([a,b])=>{const p=f0(a,0,b);return ground(p[0],p[2])});return[Math.max(...cg)+.12,Math.min(...cg)-.4]}
const GTW={car:null},CVAN={x:null},ZMINE={x:null,foes:[],done:0},PSTASH={x:null,foes:[],done:0},TRK2={x:null,car:null,took:0};
Object.assign(KINDS,{flat:{w:2.4,l:8.6,v:30,n:'flatbed truck'},gsuv:{w:2.25,l:5.1,v:44.3,od:.093,n:'armored jeep',tough:1}});SEATS.flat=SEATS.pickup;SEATS.gsuv=SEATS.suv;
// where the getaway SUV waits at the coal dock
function bhGtwSpot(){if(!FENCE.fr)return null;const p=FENCE.fr(15,0,-15);return[p[0],p[2],FENCE.hd]}
function bhBuild2(){
 // the cable van, parked on Center Street
 try{const r=bhRoadNear(-49,124),c=Math.cos(r.h),sn=Math.sin(r.h),off=r.w/2+1.5,x=r.x+c*off,z=r.z-sn*off,y=ground(x,z),K=KINDS.van,m=carMesh('van','#f1f1ee');m.position.set(x,y,z);m.rotation.y=r.h;world.add(m);
  for(const sd of[-1,1]){const px=x+c*sd*(K.w/2+.03),pz=z-sn*sd*(K.w/2+.03);sign(world,['TRI-STATE CABLE'],px,y+1.25,pz,r.h+sd*PI/2,2.6,.42,{bg:'#1f5fa0',fg:'#ffffff'})}
  addOBB(x,z,r.h,K.w/2,K.l/2,y-1,y+2.6);Object.assign(CVAN,{x,z,h:r.h,bx:x-sn*(K.l/2+.9),bz:z-c*(K.l/2+.9),tx:x+sn*7+c*1.8,tz:z+c*7-sn*1.8})}catch(e){console.warn('van',e)}
 // the mine's blasting shed at the top of Zoar Hill
 try{const e=bhRoadEnd(1482,-551),fx=Math.sin(e.h),fz=Math.cos(e.h),x=e.x+fx*14,z=e.z+fz*14,r=e.h,f0=tf(x,0,z,r),[y,y0]=bhPad(f0,3,2.4),f=tf(x,y,z,r),q=new G();
  q.box(f,0,y0-y,0,6,y-y0,4.8,'#7d7a73');q.box(f,0,0,0,5.6,3,4.4,'#a19d94');q.box(f,0,3,0,6,.2,4.8,'#4a4d52');q.box(f,0,0,-2.21,1.2,2.2,.06,'#a3262a');q.box(f,.45,1,-2.25,.12,.12,.04,'#d4a017');
  for(const[a,b,cc]of[[-5,-3,'#1d1d1f'],[-6.5,0,'#26272a'],[5,-4,'#1d1d1f']]){const p=f0(a,0,b),gy=ground(p[0],p[2]);q.box(tf(p[0],gy-.3,p[2],r),0,0,0,2.6,1.3,2.2,cc)}
  for(let k=-6;k<=6;k+=2){const p=f0(k,0,-8),gy=ground(p[0],p[2]);q.box(tf(p[0],gy-.2,p[2],r),0,0,0,.1,2.2,.1,'#8a8f94')}
  world.add(q.mesh(mat));addOBB(x,z,r,2.8,2.2,y0-1,y+3.2);const sp=f(-1.9,2.2,-2.25);sign(world,['ZOAR HILL ZMINE','BLASTING SUPPLIES'],sp[0],sp[1],sp[2],r+PI,2.6,.7,{bg:'#f2efe6',fg:'#1d1a18'});const sp2=f(1.9,2.2,-2.25);sign(world,['DANGER','EXPLOSIVES'],sp2[0],sp2[1],sp2[2],r+PI,1.6,.7,{bg:'#c0392b',fg:'#ffffff'});
  const d=f(0,0,-3.2);Object.assign(ZMINE,{x,z,r,dx:d[0],dz:d[2],g:[f0(-4,0,-6),f0(4,0,-5)]})}catch(e){console.warn('mine',e)}
 // the Pine Crest boys' trailer
 try{const e=bhRoadEnd(721,-384),fx=Math.sin(e.h),fz=Math.cos(e.h),x=e.x+fx*13,z=e.z+fz*13,r=e.h+PI/2,f0=tf(x,0,z,r),[y,y0]=bhPad(f0,1.6,5),f=tf(x,y,z,r),q=new G();
  q.box(f,0,y0-y,0,2.9,y-y0,9.4,'#6b675f');q.box(f,0,0,0,3,2.9,9.6,'#c9c2ae');q.box(f,0,1.3,0,3.02,.25,9.62,'#7a5a3a');q.box(f,0,2.9,0,3.2,.12,9.8,'#77736b');q.box(f,1.52,0,-1.5,.06,2.05,.95,'#4a3424');for(const zz of[-3.6,1.2,3.4])q.box(f,1.52,1.3,zz,.05,.7,1,'#2a3a45');
  q.box(f,2.6,0,-2.6,.9,.55,.7,'#3d4a2a');q.box(f,2.4,0,2.8,.6,.9,.6,'#2b2b2b');
  world.add(q.mesh(mat));addOBB(x,z,r,1.6,4.9,y0-1,y+3.2);const d=f(2.3,0,-1.5),cp=f0(6,0,7.5);Object.assign(PSTASH,{x,z,r,dx:d[0],dz:d[2],cx:cp[0],cz:cp[2],ch:r,g:[f0(4,0,0),f0(5,0,-4),f0(3.5,0,4)]})}catch(e){console.warn('stash',e)}
 // where Tri-County Towing leaves its rollback on Marion Pike
 try{const r=bhRoadNear(-646,232),c=Math.cos(r.h),sn=Math.sin(r.h),off=r.w/2+3.6;Object.assign(TRK2,{x:r.x+c*off,z:r.z-sn*off,h:r.h})}catch(e){console.warn('flatbed',e)}}
// ---- people at the new setups (only while that setup is open and you're near)
function bhGuards(P,want,dist,grp,pts,mk){if(want&&!P.foes.length&&!P.spawned&&dist<230){P.spawned=1;pts.forEach((p,i)=>{if(P.ko&&P.ko[i])return;const f=addFoe(p[0],p[2],{x:p[0],z:p[2]},grp,!!mk.guard);f.gi=i;if(P.sg){f.sg=P.sg;f.si=i}f.loot=0;if(mk.hp)f.hp=f.max=mk.hp;if(mk.pipe)givePipe(f);foeBar(f);P.foes.push(f)})}
 if((!want||dist>420)&&(P.foes.length||P.spawned)){for(const f of P.foes)if(FOES.includes(f))foeRemove(f);P.foes=[];P.spawned=0}}
function bhTick2(){const s=bhS();ZMINE.sg='zm';PSTASH.sg='ps';
 bhGuards(ZMINE,bhNeeds(s,'bomb')&&ZMINE.x!=null,Math.hypot(S.x-ZMINE.x,S.z-ZMINE.z),{gang:{n:'Mine security',shirt:'#2b3a2b',hat:'#f2c418'},say:'Guard: “This is a restricted area. Turn around.”'},ZMINE.g||[],{guard:1,hp:90});
 bhGuards(PSTASH,(bhNeeds(s,'armor')||bhNeeds(s,'getaway'))&&PSTASH.x!=null,Math.hypot(S.x-PSTASH.x,S.z-PSTASH.z),{gang:{n:'Pine Crest boys',shirt:'#5a2e2e',hat:'#1d1a18'},say:'“You lost? Get off our hill.”'},PSTASH.g||[],{pipe:1,hp:80});
 // the cable tech, standing by the pole while the van's there
 {const want=bhNeeds(s,'jam')&&CVAN.x!=null,d=Math.hypot(S.x-CVAN.x,S.z-CVAN.z);if(want&&!CVAN.tech&&!CVAN.spawned&&d<200){CVAN.spawned=1;const f=addFoe(CVAN.tx,CVAN.tz,{x:CVAN.tx,z:CVAN.tz},{gang:{n:'Cable tech',shirt:'#1f5fa0',hat:'#f2f2f2'},say:'Cable tech: “Hey! That’s company property!”'},false);f.loot=0;f.hp=f.max=55;foeBar(f);f.sg='cv';f.si=0;CVAN.tech=f}
  if((!want||d>400)&&CVAN.spawned){if(CVAN.tech&&FOES.includes(CVAN.tech))foeRemove(CVAN.tech);CVAN.tech=null;CVAN.spawned=0}}
 // the flatbed: parked on Marion Pike while that setup is open
 {const want=bhNeeds(s,'truck')&&TRK2.x!=null;let o=TRK2.car;
  if(want&&!o&&Math.hypot(S.x-TRK2.x,S.z-TRK2.z)>150){o=addCar('flat','#e8e4da',TRK2.x,TRK2.z,TRK2.h,false);TRK2.car=o}
  if(o&&!cars.includes(o)){TRK2.car=null;TRK2.took=0;o=null}
  if(o&&!want&&S.car!==o){world.remove(o.m);cars.splice(cars.indexOf(o),1);TRK2.car=null;o=null}
  if(o&&S.car===o&&!TRK2.took){TRK2.took=1;S.hw=1;S.hwMark=1;setWanted(Math.max(1,S.wanted),'Tri-County Towing called in their stolen flatbed.');setTimeout(()=>toast('Take the flatbed to the old coal dock downriver and park it by the wharf.',3800),2400)}
  if(o&&S.car===o&&want&&FENCE.bed&&Math.hypot(o.x-FENCE.bed[0],o.z-FENCE.bed[2])<16&&Math.abs(o.v)<3){if(S.wanted){if(!TRK2.nag||performance.now()-TRK2.nag>5000){TRK2.nag=performance.now();toast('The fence won’t take a hot truck. Lose the sheriff first.',3000)}}else{exitCar();world.remove(o.m);cars.splice(cars.indexOf(o),1);TRK2.car=null;TRK2.took=0;bfBedBuild();bhDo('truck','You leave the flatbed under the fence’s crane. “That’ll do,” he says.')}}}
 // the armored getaway: parked at the Pine Crest trailer while that setup is open
 {const want=bhNeeds(s,'getaway')&&PSTASH.x!=null;let o=GTW.car;
  if(want&&!o&&Math.hypot(S.x-PSTASH.cx,S.z-PSTASH.cz)>150){o=addCar('gsuv','#2b2f33',PSTASH.cx,PSTASH.cz,PSTASH.ch,false);GTW.car=o}
  if(o&&!cars.includes(o)){GTW.car=null;o=null}
  if(o&&!want&&S.car!==o){world.remove(o.m);cars.splice(cars.indexOf(o),1);GTW.car=null;o=null}
  if(o&&S.car===o&&!GTW.told){GTW.told=1;setTimeout(()=>toast('Take the armored SUV to the old coal dock and park it by the crane.',3800),1200)}
  const gp=bhGtwSpot();if(o&&S.car===o&&want&&gp&&Math.hypot(o.x-gp[0],o.z-gp[1])<16&&Math.abs(o.v)<3){if(S.wanted){if(!GTW.nag||performance.now()-GTW.nag>5000){GTW.nag=performance.now();toast('Lose the sheriff before you leave the getaway here.',3000)}}else{exitCar();world.remove(o.m);cars.splice(cars.indexOf(o),1);GTW.car=null;GTW.told=0;bhDo('getaway','You leave the armored SUV by the coal dock, keys under the mat. It’ll be waiting on the night.')}}}
 // the fence's flatbed stays at the dock once it's there
 if(!FENCE.bedOn&&s&&s.job&&s.truck)bfBedBuild()}
// ---- what you can do at the new setups
function bhOffer2(s){if(S.mode!='walk')return null;
 if(bhNeeds(s,'jam')&&CVAN.x!=null&&Math.hypot(S.x-CVAN.bx,S.z-CVAN.bz)<2.4)return['Pick the cable van’s back door',()=>lockpickUI(()=>{const t=CVAN.tech,saw=t&&FOES.includes(t)&&t.st!='ko'&&Math.hypot(t.x-S.x,t.z-S.z)<35;if(saw){S.hw=1;S.hwMark=1;setWanted(Math.max(1,S.wanted),'“Hey! Get out of my van!” The cable tech called it in.')}snd(700,.1);bhDo('jam','Under a coil of cable: a grey box with a stubby antenna. The signal jammer. On the night, the boat’s driver uses it on the barge cameras.')})];
 if(bhNeeds(s,'bomb')&&ZMINE.x!=null&&Math.hypot(S.x-ZMINE.dx,S.z-ZMINE.dz)<2.6)return['Take the blasting charges',()=>{const up=ZMINE.foes.some(f=>FOES.includes(f)&&f.st!='ko'&&Math.hypot(f.x-S.x,f.z-S.z)<45);if(up){S.hw=1;S.hwMark=1;setWanted(Math.max(1,S.wanted),'The mine’s alarm is going off!');snd(240,.4,'sawtooth',.06)}snd(520,.12);bhDo('bomb','You stuff a box of blasting charges and caps in your jacket. On the night, one charge blows a container lock right off.')}];
 if(bhNeeds(s,'armor')&&PSTASH.x!=null&&Math.hypot(S.x-PSTASH.dx,S.z-PSTASH.dz)<2.6)return['Grab the body armor',()=>{snd(520,.12);bhDo('armor','A duffel full of plate carriers. On the night, everyone in the crew starts in a full vest.')}];
 return null}
// ---- Dan Harmon's heist masks
function bhDanRow(){const s=bhS();if(!bhNeeds(s,'mask'))return'';const L=s.ap=='loud';return`<div class="row"><b>${L?'Masks and body armor':'Heist masks'} for the crew<br><span style="font-weight:500;font-size:13px;opacity:.75">For the barge job. Jeremy already paid for ${L?'them':'these'} out of the setup money.</span></b><span>Paid</span><button id="dmask" class="q" style="width:auto;padding:0 12px">Take</button></div>`}
function bhDanBind(){const b=$('dmask');if(!b)return;b.onclick=()=>{const L=(bhS()||{}).ap=='loud';bhGiveMask();bhDo('mask',L?'“Jeremy’s order.” Dan hands over a bag of rubber robber masks and a stack of plate carriers. Everyone starts the night in a full vest.':'“Jeremy’s order. Rubber robber masks, one size fits all. Every one of you is the same cartoon crook, so nobody can say who was who.” Dan hands over a bag of robber masks.');danUI()}}
function bhGiveMask(){try{if(!FIT.own.includes('hmask')){FIT.own.push('hmask');fitSave()}}catch(e){}}
// someone stuck in the water (a ride ended mid-river, a bad landing): swim for shore after a moment
let wetT=0;function swimCheck(dt){if(S.mode!='walk'||S.place){wetT=0;return}const g=ground(S.x,S.z,S.y+1);if(g<-.8&&!bgOnDeck(S.x,S.z)){wetT+=dt;if(wetT>1){wetT=0;const sh=shoreNear(S.x,S.z);if(sh){S.x=sh[0];S.z=sh[1];S.y=ground(sh[0],sh[1]);toast('You swam to shore.',2200);snd(140,.4,'sine',.08)}}}else wetT=0}
//BH_END
// ---- the barge job's final night: Quiet, Loud or Inside man
var BF={ins:'',key:0,helm:'',thr:0,crane:0,blown:0,on:0,ap:'quiet',idx:12,ty:'gold',open:0,det:0,tow:'',towing:null,al:0,jamT:0,jamCD:0,chkT:0,chkDue:0,fightT:0,camT:0,cg:[],aboard:0,cut:{},boat:null,t0:0,s0:0};
const BF_TY={gold:['gold bars',1],cash:['stacks of cash',.9],guns:['crates of guns',.81]};
const BF_JUNK=['Washing machines. Wrong box.','Car parts, packed in grease. Wrong box.','Rolls of carpet. Wrong box.','Cases of motor oil. Wrong box.','Flat-pack furniture. Wrong box.','Bags of fertilizer. Wrong box.','Lawn mowers. Wrong box.','Paper towels, a whole box of them. Wrong box.'];
// ---- the fence: an old coal dock on the bank downriver
const FENCE={x:0,z:1000,on:0};
function bfBuild(){try{const z=FENCE.z;let x=bargeAt(bargeNearS(-409,z))[0];while(tri(x,z)<.2&&x<200)x+=1;const hd=bargeHead(bargeNearS(x,z)),c=Math.cos(hd),s=Math.sin(hd),y=1.3;
  // the wharf runs along the bank, half over the water
  const cx=x-c*3,cz=z+s*3,f=tf(cx,0,cz,hd),q=new G();q.box(f,0,-3,0,9,y+3,34,'#8f8b83');q.box(f,0,y-.05,0,9.2,.1,34.2,'#a3a097');for(const k of[-15,-7.5,0,7.5,15])q.box(f,-4.2,y,k,.5,.5,.5,'#2a2c2f');
  (window.WALKS=window.WALKS||[]).push((X,Z)=>{const dx=X-cx,dz=Z-cz,lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<4.6&&Math.abs(lz)<17.1?y+.05:-1e9});addOBB(cx,cz,hd,4.6,17.1,-4,y-.4);
  FENCE.fr=f;FENCE.y=y;{const d=tf(cx,0,cz,hd),q2=new G();q2.box(d,2.6,y,-12,1.9,1.3,1.2,'#2f5b3a');q2.box(d,2.6,y+1.3,-12,2,.08,1.3,'#26472f');world.add(q2.mesh(mat));const dp=f(2.6,0,-12);FENCE.dump=[dp[0],dp[2]];const da=f(2.6,0,-13.4);FENCE.dumpA=[da[0],da[2]];addOBB(dp[0],dp[2],hd,1,.65,y-1,y+1.5)}
  // the fence's truck and the fence himself
  // a flatbed rig parked along the wharf, and the fence's crane
  {const bp=f(10,0,0),by=ground(bp[0],bp[2]);FENCE.bed=[bp[0],by+1,bp[2]];FENCE.bedB=()=>{const fb=tf(bp[0],by,bp[2],hd),r=new G();r.box(fb,0,.55,-1,2.5,.45,13.4,'#3b3f45');for(const z of[-6,-3.5,4.5,6.5])for(const sx of[-1,1])r.box(fb,sx*1.1,0,z,.35,.9,.9,'#1b1b1b');r.box(fb,0,.55,8.2,2.5,2.6,2.6,'#e8e4da');r.box(fb,0,2.1,9.2,2.3,.7,.05,'#27343c');world.add(r.mesh(mat));addOBB(bp[0],bp[2],hd,1.3,8.5,by-1,by+3)};
   const cr=new G(),cp0=f(2.6,0,11);for(const[dx,dz]of[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])cr.box(f,2.6+dx,y,11+dz,.22,15,.22,'#d9a21b');for(let h=y+1;h<y+15;h+=1.5)cr.box(f,2.6,h,11,1.4,.12,1.4,'#d9a21b');cr.box(f,2.6,y,11,2.6,.3,2.6,'#5a5f63');cr.box(f,-6,y+15,11,20,.9,1,'#d9a21b');cr.box(f,6.5,y+14.2,11,3,2,2,'#5a5f63');cr.box(f,2.6,y+1,9.3,1.4,1.9,1.4,'#e9e6df');cr.box(f,2.6,y+1.8,8.58,1.1,.7,.05,'#27343c');world.add(cr.mesh(mat));addOBB(cp0[0],cp0[2],hd,1,1,y-1,y+16);const cb=f(2.6,0,8.2);FENCE.crane=[cb[0],cb[2]]}
  const p=person('#2b2b2b','#1d1a18'),px=x+c*5,pz=z-s*5+2;p.position.set(px,ground(px,pz),pz);p.rotation.y=hd-PI/2;const lb=label('The fence','#14201a');lb.scale.multiplyScalar(.42);lb.position.y=2.2;p.add(lb);world.add(p);
  world.add(q.mesh(mat));const sp=f(-4.65,y+1.4,0);sign(world,['LAWRENCE CO. COAL DOCK'],sp[0],sp[1],sp[2],hd-PI/2,4,.6,{bg:'#3a3f44',fg:'#f2efe6'});
  // where a towed barge has to end up: alongside the wharf
  FENCE.x=cx;FENCE.z=cz;FENCE.tx=x-c*22;FENCE.tz=z+s*22;FENCE.hd=hd;FENCE.on=1}catch(e){console.warn('fence',e)}}
// ---- Inside man: the coal dock's guards, and a fire to pull the deckhands to the rail
function bfDockGuards(on){for(const g of BF.dock||[])if(FOES.includes(g))foeRemove(g);BF.dock=[];if(!on||!FENCE.fr)return;const grp={gang:{n:'Coal dock security',shirt:'#3a3f44',hat:'#1d1a18'},say:'Dock guard: “Dock’s closed tonight. Move along.”'};
 [[0,-6],[-2.5,5],[7.5,-3]].forEach(([a,b],i)=>{const p=FENCE.fr(a,0,b),f=addFoe(p[0],p[2],{x:p[0],z:p[2]},grp,true);f.y=i<2?FENCE.y+.05:ground(p[0],p[2]);f.loot=0;f.hp=f.max=85;givePipe(f);foeBar(f);f.dgi=i;BF.dock.push(f)})}
function bfDockUp(){return(BF.dock||[]).some(f=>FOES.includes(f)&&f.st!='ko')}
function bfLoudKeyCheck(){if(!BF.on||BF.ap!='loud'||BF.key)return;if(!BG.foes.some(f=>f.bkey&&FOES.includes(f))){BF.key=1;crewEv('bfk',1);toast('The pilothouse key is hanging by the door. Take the wheel.',3600)}}
function bfDockTick(dt){try{bfLoudKeyCheck()}catch(e){}if(!BF.dock)return;if(bfSlave())bfDockSlave(dt);else if(bfSyncOn())bfDockLead(dt);for(const g of BF.dock)if(g.st=='ko'&&!g.koSent){g.koSent=1;if(!g.koRemote&&crewOn())crewEv('bdk',g.dgi)}
 if(!BF.al&&!bfSlave()){const fight=BF.dock.some(f=>FOES.includes(f)&&['chase','wind','recover','stun'].includes(f.st=='patrol'?f.nst:f.st));BF.dockT=fight?BF.dockT+dt:Math.max(0,BF.dockT-dt*2);if(BF.dockT>8)bfAlarm('A dock guard got on his radio.')}
 if(BF.fireT>0){BF.fireT-=dt;bfFireFx(BF.fireT>0?1:0,dt)}}
function bfFire(){if(Math.hypot(BG.A.x-FENCE.dumpA[0],BG.A.z-FENCE.dumpA[1])>170){toast('Not yet. Wait until the Ella Mae is close enough to see the fire.',2800);return}BF.fireUsed=1;crewEv('bfz',1);bfDistract();snd(180,.5,'sawtooth',.05);toast('Whoomph. The dumpster goes up. The deckhands are crowding the rail to watch: your inside man has about 45 seconds.',4200)}
function bfDistract(){BF.fireT=45;const now=performance.now();for(const f of BG.foes)if(FOES.includes(f)&&f.st=='patrol')f.dis={fx:FENCE.dump[0],fz:FENCE.dump[1],until:now+45000}}
function bfFireFx(on,dt){if(!on){if(BF.fireM){world.remove(BF.fireM);BF.fireM=null}return}if(!BF.fireM){const g=new T.Group();for(let i=0;i<7;i++){const m=new T.Mesh(new T.BoxGeometry(.5,.5,.5),new T.MeshBasicMaterial({color:i%2?'#ff8a1c':'#ffd23a',transparent:true,opacity:.85}));m.position.set((Math.random()-.5)*1.4,0,(Math.random()-.5)*.8);g.add(m)}g.position.set(FENCE.dump[0],FENCE.y+1.4,FENCE.dump[1]);world.add(g);BF.fireM=g}
 const t=performance.now()/1000;BF.fireM.children.forEach((m,i)=>{const k=.6+.5*Math.abs(Math.sin(t*6+i*1.7));m.scale.set(k,k*(1.2+i%3*.5),k);m.position.y=.3*k+Math.sin(t*4+i)*.1})}
// the flatbed under the crane: it shows up once the crew leaves one there (or the inside-man night starts)
function bfBedBuild(){if(FENCE.bedOn||!FENCE.bedB)return;FENCE.bedOn=1;FENCE.bedB()}
// ---- starting the night: the crew leader picks the approach at the planning board
function bfCanStart(){if(crewMember())return'Only your crew leader can start it.';const s=bhS();if(!bhReady(s))return'Finish every setup first.';if(BF.on)return'The job is already on.';if(!night())return'The barge only runs at night. Come back after 10 PM.';if(!(crewOn()&&crewPeers().length>=1)&&!BH.solo)return'This one takes a crew. Get at least one more person in your crew first (Menu › Crew).';return''}
function bfStart(ap,ins){const w=bfCanStart();if(w){toast(w,3200);return}
 if(ap=='inside'&&ins==null){const ps=crewOn()?crewPeers():[];$('menub').innerHTML=`<h2>Inside man</h2><p>Who rides the barge as the new deckhand? They start aboard with bolt cutters and the deck crew never looks twice at them, but nobody knows which box it is: they have to cut locks on the front barge until they find it. Everyone else meets the barge at the coal dock, where the Ella Mae stops for a crew change, and runs the fence’s crane.</p><div class="act"><button id="bim" class="p">Me</button>${ps.map((p,i)=>`<button id="bip${i}">${clean(nameOf(p))}</button>`).join('')}<button id="bix">Back</button></div>`;$('bim').onclick=()=>bfStart('inside',MP.sid);ps.forEach((p,i)=>$('bip'+i).onclick=()=>bfStart('inside',p.presence.sid));$('bix').onclick=()=>heistUI();dlg('menu',true);return}
 const t0=Date.now(),s0=ap=='inside'?Math.max(0,bfDockPath().sd-820):Math.max(0,bargeNearS(BDOCK.P(20,0)[0],BDOCK.P(20,0)[1])-1100),idx=12+(Math.random()*12|0),ty=['gold','cash','guns'][Math.random()*3|0],key=Math.random()*6|0;
 bfBegin({ap,idx,ty,t0,s0,ins:ins||'',key});crewEv('bfs',[ap,idx,ty,t0,s0,ins||'',key].join('|'));dlg('menu',false);
 toast(ap=='loud'?'The Ella Mae is coming down the river. Storm it: blast the locks on the front barge to find the box, take the pilothouse key off a deckhand, and steer the whole thing to the fence. The go-fast boat is at the Boat Docks; your armored SUV is waiting at the coal dock for the getaway.':ap=='inside'?'The Ella Mae is coming down the river. It stops at the old coal dock for a crew change: that’s when the fence’s crane takes the box.':'The Ella Mae is coming down the river. The go-fast boat is at the Boat Docks. Jeremy says the box you want is on the front barge.',6500)}
function bfBegin(o){try{bfRadBar([])}catch(e){}Object.assign(BF,{towDone:0,snap:null,dsnap:null,cgs:null,heat:0,arr:0,pend:0,towed:0,on:1,ap:o.ap,idx:o.idx,ty:o.ty,t0:o.t0,s0:o.s0,ins:o.ins||'',key:0,helm:'',thr:0,crane:0,blown:0,open:0,det:0,tow:'',towing:null,al:0,jamT:0,jamCD:0,chkT:0,chkDue:0,fightT:0,camT:0,cut:{},aboard:0,remT:null,remA:null});
 const ins=o.ap=='inside',dp=ins?bfDockPath():null;bargeStart(o.s0,{t0:o.t0,crew:o.ap=='loud'?6:5,path:dp,hold:ins?{s:dp.sd,dur:200}:null});
 if(o.ap=='loud'){const f=BG.foes[(o.key|0)%BG.foes.length];if(f){f.bkey=1;f.hp=f.max=110}}
 {const s=bhS();if(s&&s.mask){bhGiveMask();try{BF.prevFace=FIT.wear.face||'';FIT.wear.face='hmask';MP.lastSent=''}catch(e){}}
  if(o.ap=='loud'&&s&&(s.mask||s.armor)){S.armor=ARMOR.amount;S.faN=(S.faN|0)+1;try{gearSave()}catch(e){}toast('You strap on one of Dan’s plate carriers. Full armor.',3000)}
  if(o.ap=='loud'&&s&&s.getaway){const gp=bhGtwSpot();if(gp&&!(BF.gtw&&cars.includes(BF.gtw))){BF.gtw=addCar('gsuv','#2b2f33',gp[0],gp[1],gp[2],false)}}
  BF.bombs=o.ap=='loud'?999:0;if(ins)bfBedBuild()}
 BF.fireUsed=0;BF.fireT=0;BF.dockT=0;bfDockGuards(ins);
 if(ins&&BF.ins===MP.sid){if(S.car)exitCar();if(S.mode=='in'||S.place){try{leave()}catch(e){}try{for(const f of FOES.filter(f=>f.room))foeRemove(f);room.visible=false;room.clear();world.visible=sky.visible=sun.visible=hemi.visible=true}catch(e){}}const[x,z]=bgWorld(3.9,-34);S.mode='walk';S.place=null;S.x=x;S.z=z;S.y=BGD;toast(`You’re aboard as the new deckhand. The box is ${BG.ids[BF.idx].id} on the front barge. Cut its lock before the coal dock.`,6000)}
 bfBoatSpawn()}
// the inside-man run: the tow swings over to the coal dock for its crew change
function bfDockPath(){bargePath();const[mp]=BG.pMain||[BG.path];const sf=bargeNearS(FENCE.tx,FENCE.tz)-60,hd=FENCE.hd,c=Math.cos(hd),s=Math.sin(hd),px=FENCE.x-c*10.6-Math.sin(hd)*60,pz=FENCE.z+s*10.6-Math.cos(hd)*60,[ax,az]=bargeAt(sf),ox=px-ax,oz=pz-az;
 let L=0,bi=0,bd=1e9;const np=mp.map((p,i)=>{if(i)L+=Math.hypot(p[0]-mp[i-1][0],p[1]-mp[i-1][1]);const d=L-sf;if(Math.abs(d)<bd){bd=Math.abs(d);bi=i}const w=Math.abs(d)<320?Math.pow(Math.cos(PI*d/640),2):0;return[p[0]+ox*w,p[1]+oz*w]});
 let Ld=0;for(let i=1;i<=bi;i++)Ld+=Math.hypot(np[i][0]-np[i-1][0],np[i][1]-np[i-1][1]);const[ex,ez]=[np[bi][0]-px,np[bi][1]-pz];np.sd=Ld;return np}
function bfBoatSpawn(){if(BF.boat&&cars.includes(BF.boat))return;const[x,z]=BDOCK.P(23.9,0),o=addCar('cig','#c8202c',x,z,BDOCK.r+PI/2,false);o.y=0;o.fuel=100;boatPose(o,0);BF.boat=o}
function bfClean(){try{bfRadBar([])}catch(e){}try{if(BF.gtw&&cars.includes(BF.gtw)&&S.car!==BF.gtw){world.remove(BF.gtw.m);cars.splice(cars.indexOf(BF.gtw),1)}BF.gtw=null}catch(e){}try{for(const g of BF.dock||[])if(FOES.includes(g))foeRemove(g);BF.dock=[];BF.fireT=0;bfFireFx(0)}catch(e){}if(BF.prevFace!=null){try{if(FIT.wear.face=='hmask'){if(BF.prevFace)FIT.wear.face=BF.prevFace;else delete FIT.wear.face}MP.lastSent=''}catch(e){}BF.prevFace=null}if(BF.crane&&BF.crane.cm)world.remove(BF.crane.cm);BF.crane=0;bargeEnd(true);bgUsePath(null);if(S.mode=='helm'){const[x,z]=bgWorld(0,-36.6);S.mode='walk';S.x=x;S.z=z}BF.helm='';BF.ins='';for(const c of BF.cg)bfCgRemove(c);BF.cg=[];if(BF.boat&&cars.includes(BF.boat)&&S.car!==BF.boat){world.remove(BF.boat.m);if(BF.boat.m.wake)world.remove(BF.boat.m.wake);cars.splice(cars.indexOf(BF.boat),1)}BF.boat=null;BF.towing=null;BF.on=0}
function bfFail(why){if(!BF.on)return;bfClean();if(!crewMember())crewEv('bff',1);$('heistb').innerHTML=`<h2>The barge job fell apart</h2><p>${why}</p><p>Your setups are all still good. Start the barge job again from your planning board another night.</p><div class="act"><button id="bfx" class="p">Okay</button></div>`;dlg('heist',true);$('bfx').onclick=()=>dlg('heist',false);hud()}
function bfTowEnd(){if(!BF.on)return false;if(BG.A.det)return true;
 // the box is already off the barge (crane done, or delivered and waiting on the cops): let the Ella Mae go, the job's still on
 if(BF.arr||BF.pend||(BF.crane&&BF.crane.done)||BF.helm)return true;bfFail('The Ella Mae made it past Coal Grove with the box still on board.');return false}
// ---- the alarm
// noHeat: Loud's boarding. The deck crew fights, but the law only comes once the box is found
function bfAlarm(why,noHeat){if(!BF.on)return false;if(BF.al)return true;BF.al=1;for(const o of BG.foes)if(FOES.includes(o)&&o.st!='ko')o.st='chase';BG_GRP.yelled=1;
 snd(220,.25,'sawtooth',.06);setTimeout(()=>snd(180,.35,'sawtooth',.06),300);
 if(noHeat){toast(`${why} The deck crew’s coming for you. Find the box: once it’s open, the law will be on its way.`,4200);crewEv('bfa',0)}
 else{bfHeat();toast(`${why} The alarm’s up: 3 stars, and the Coast Guard is on the way!`,4200);crewEv('bfa',1)}hud();return true}
function bfHeat(){if(BF.heat)return;BF.heat=1;S.hw=1;S.hwMark=1;setWanted(Math.max(3,S.wanted),'');bfCgSpawn()}
// ---- Coast Guard boats: they chase you on the water and box you in
Object.assign(KINDS,{cgb:{w:2.5,l:7.4,v:29,n:'Coast Guard boat',boat:1,dr:.6}});SEATS.cgb=SEATS.boat;
function bfCgSpawn(){if(BF.cg.length)return;const sN=bargeNearS(S.x,S.z),ds=sN<450?[400,650]:sN>BG.len-450?[-400,-650]:[-400,400];for(const d of ds){const[x,z]=bargeAt(clamp(sN+d,10,BG.len-10)),o=addCar('cgb','#f2f2f0',x,z,bargeHead(sN)+(d>0?PI:0),false);o.y=0;o.fuel=100;o.cg=1;o.v=0;
  const q=new G(),f=tf(0,0,0,0);q.box(f,0,.12,-.2,K_W(o)*1.002,.28,KINDS.cgb.l*.98,'#e8611a');o.m.add(q.mesh(mat));const lb=new G();lb.box(f,-.3,1.45,.25,.5,.16,.3,'#ff2a2a');lb.box(f,.3,1.45,.25,.5,.16,.3,'#2a5bff');const lm=lb.mesh(new T.MeshBasicMaterial({vertexColors:true}),0);o.m.add(lm);o.lb=lm;boatPose(o,0);BF.cg.push(o)}}
const K_W=o=>KINDS[o.k].w;
function bfCgRemove(o){if(o===S.car)exitCar();const i=cars.indexOf(o);if(i>=0){world.remove(o.m);if(o.m.wake)world.remove(o.m.wake);cars.splice(i,1)}}
function cgSiren(){if(typeof BF=='undefined'||!BF.cg.length)return 0;let d=1e9;for(const c of BF.cg)d=Math.min(d,Math.hypot(c.x-S.x,c.z-S.z));return d<240?.028*(1-d/240)*(S.mode=='helm'?.16:bfOnBarge()?.4:1):0}
function bfOnBarge(){return S.mode=='helm'||(typeof BF!='undefined'&&BF.on&&S.mode=='walk'&&S.y>BGD-1.5&&bgOnDeck(S.x,S.z))}
function cgSees(){if(!BF.cg.length)return false;for(const c of BF.cg)if(Math.hypot(c.x-S.x,c.z-S.z)<160)return true;return false}
function bfCgTick(dt){if(bfSlave()){bfCgSlave(dt);return}if(!BF.cg.length)return;const hot=BF.on&&crewOn()?bfHot():S.wanted>0;if(!hot&&!BF.on||(!hot&&BF.al&&BF.cgT>8)){for(const c of BF.cg)bfCgRemove(c);BF.cg=[];return}BF.cgT=(BF.cgT||0)+(hot?0:dt);
 let close=false;const tgs=[];if(S.wanted>0||!crewOn())tgs.push([S.x,S.z,bfOnBarge(),S.mode=='helm']);if(BF.on&&crewOn())for(const p of crewPeers()){const o=p&&p.obj,pr=p&&p.presence;if(o&&pr&&(pr.wn|0)>0&&!o.car||o&&pr&&(pr.wn|0)>0)tgs.push([o.x,o.z,bfPeerOnDeck(o),false])}if(!tgs.length)tgs.push([S.x,S.z,bfOnBarge(),S.mode=='helm']);
 for(const c of BF.cg){if(c===S.car)continue;let tg=tgs[0],bd=1e9;for(const t of tgs){const dd=Math.hypot(t[0]-c.x,t[1]-c.z);if(dd<bd){bd=dd;tg=t}}const tx=tg[0],tz=tg[1],dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz),want=Math.atan2(dx,dz),K=KINDS.cgb;let dh=Math.atan2(Math.sin(want-c.h),Math.cos(want-c.h));c.h+=clamp(dh,-1.3*dt,1.3*dt);
  const onB=tg[2],stand=tg[3]?65:onB?30:0,sp=d>40+stand?K.v:onB?Math.max(0,(d-stand)*.5):Math.max(2,d*.5);c.v=lerp(c.v||0,sp,Math.min(1,dt*.8));const nx=c.x+Math.sin(c.h)*c.v*dt,nz=c.z+Math.cos(c.h)*c.v*dt;
  if(boatWet('cgb',nx+Math.sin(c.h)*4,nz+Math.cos(c.h)*4)&&!hit(nx,nz,1.2,0)[2]){c.x=nx;c.z=nz}else{c.h+=1.4*dt;c.v*=.6}
  if(c.lb)c.lb.visible=(performance.now()/250|0)%2==0;if(Math.hypot(S.x-c.x,S.z-c.z)<9)close=true}
 // boxed in: stopped (or on foot) right next to a Coast Guard boat
 const slow=S.wanted>0&&!bfOnBarge()&&(S.mode=='walk'||(S.car&&Math.abs(S.car.v)<3));BF.cgHold=close&&slow?(BF.cgHold||0)+dt:0;if(BF.cgHold>3){BF.cgHold=0;try{arrest()}catch(e){}}}
// ---- once the alarm's up (any approach), or a deckhand's been hit: he goes for a crew member who's on the barge
function bfLoudOn(){return BF.on&&BF.al}
// only crew within about a third of the barge's length (48 m) draw a deckhand over
const BF_REACH=48;
const bfPeerOnDeck=o=>o&&!o.car&&o.x!=null&&bgOnDeck(o.x,o.z)&&Math.abs((o.y||0)-BGD)<2;
// returns [ 'me' | peer object, that player's sid ] or null
function bfLoudTarget(f){if(f.aggro&&performance.now()>f.aggroT)f.aggro=null;
 if(!BF.al){if(!f.aggro)return null;if(f.aggro===MP.sid)return bfAboard()?['me',MP.sid]:null;const p=peerBySid(f.aggro);return p&&bfPeerOnDeck(p.obj)?[p.obj,f.aggro]:null}
 let best=null,bd=BF_REACH;if(bfAboard()){const d=Math.hypot(S.x-f.x,S.z-f.z);if(d<bd){bd=d;best=['me',MP.sid]}}
 for(const p of(crewOn()?crewPeers():[])){const o=p&&p.obj,sid=p&&p.presence&&p.presence.sid;if(!sid||!bfPeerOnDeck(o))continue;const d=Math.hypot(o.x-f.x,o.z-f.z);if(d<bd){bd=d;best=[o,sid]}}return best}
// deckhands get around the containers by the side walkways and the gaps between the stacks
const BF_CROSS=[-51.5,-34,-29.3,-15,0,15,29,31,45,60,75,89.3];
function bfRoute(b,lx,lz){const p=b.lp,W=4.75,sd=v=>v>=0?1:-1;
 if(Math.hypot(lx-p[0],lz-p[1])<4||(Math.abs(p[0])>4.2&&Math.abs(lx)>4.2&&sd(p[0])==sd(lx)))return[lx,lz];
 if(Math.abs(p[0])<=4.2){const onX=BF_CROSS.some(c=>Math.abs(c-p[1])<.6);if(onX)return[sd(lx)*W,p[1]];let c=BF_CROSS[0];for(const q of BF_CROSS)if(Math.abs(q-p[1])<Math.abs(c-p[1]))c=q;return[p[0],c]}
 let c=BF_CROSS[0];for(const q of BF_CROSS)if(Math.abs(q-p[1])+Math.abs(q-lz)<Math.abs(c-p[1])+Math.abs(c-lz))c=q;
 return Math.abs(p[1]-c)>.3?[p[0],c]:[sd(lx)*W,c]}
// called for each deckhand every frame on the crew's host: true means this function moved him
function bfLoudCrew(f,b,F,dt){f.peerT=null;f.nst=null;if(!BF.on||f.st=='ko'||!(BF.al||f.aggro)){f.leash=0;f.tgtSid=f.st=='ko'?'':(f.st=='patrol'||f.st=='idle'?'':MP.sid);return false}
 if(f.st=='wind'||f.st=='recover'||f.st=='stun'){f.tgtSid=MP.sid;return false}const T0=bfLoudTarget(f);
 if(!T0){f.leash=0;f.tgtSid='';return false}f.leash=1;const tg=T0[0],me=tg==='me',tx=me?S.x:tg.x,tz=me?S.z:tg.z;f.tgtSid=T0[1];
 if(f.st=='chase'&&me&&Math.hypot(tx-f.x,tz-f.z)<7)return false;
 if(me&&Math.hypot(tx-f.x,tz-f.z)<4){f.st='chase';f.dis=null;return false}
 if(f.st!='patrol'){f.st='patrol';const l0=bgLocal(f.x,f.z,F);b.lp[0]=l0[0];b.lp[1]=l0[1]}f.dis=null;f.sus=0;
 const[lx,lz]=bgLocal(tx,tz,F),wp=bfRoute(b,lx,lz),dx=wp[0]-b.lp[0],dz=wp[1]-b.lp[1],d=Math.hypot(dx,dz),stop=me?0:1.6,near=Math.hypot(tx-f.x,tz-f.z);
 // swinging at a crew mate: wind up, strike (their own game takes the hit), recover
 if(!me&&near<1.9){if(!(f.pw>0)&&!(f.pr>0))f.pw=f.wind||.55;if(f.pw>0){f.pw-=dt;f.nst='wind';if(f.pw<=0){f.pw=0;f.pr=f.rec||1;f.strike=(f.strike|0)+1;snd(160,.08,'square',.04)}}else if(f.pr>0){f.pr-=dt;f.nst='recover'}}else{f.pw=0;f.pr=0;f.nst='chase'}
 f.m.bang.visible=f.nst=='wind';f.m.arm.rotation.x=lerp(f.m.arm.rotation.x,f.nst=='wind'?1.4:0,Math.min(1,dt*12));
 if(d>.05&&!(Math.hypot(lx-b.lp[0],lz-b.lp[1])<stop)){const st=Math.min(d,(f.spd||4.4)*1.3*dt);b.lp[0]+=dx/d*st;b.lp[1]+=dz/d*st}
 const w=bgWorld(b.lp[0],b.lp[1],F);f.x=w[0];f.z=w[1];f.y=BGD;f.h=near<2.5||d<=.05?Math.atan2(tx-f.x,tz-f.z):Math.atan2(dx,dz)+F.h;f.peerT=me?null:tg;return true}
// ---- crew sync: the crew leader's game runs the deckhands and the Coast Guard; everyone else mirrors it
const BF_STC={idle:0,patrol:0,chase:1,wind:2,recover:3,stun:4,ko:5,home:6},BF_STN=['patrol','chase','wind','recover','stun','ko','home'];
function bfSyncOn(){return BF.on&&crewOn()&&crewPeers().length>0}
function bfSlave(){return bfSyncOn()&&crewMember()}
function bfSnapFoes(){return BG.foes.map(f=>{const ko=!FOES.includes(f)||f.st=='ko',P=bgPartAt(f.x,f.z)||f.bg.p,FF=bgF(P),l=bgLocal(f.x,f.z,FF);return[P=='A'?1:0,+l[0].toFixed(2),+l[1].toFixed(2),+(f.h-FF.h).toFixed(2),ko?5:(BF_STC[f.nst||f.st]||0),Math.max(0,Math.round(f.hp)),f.tgtSid||'',f.strike|0,f.dis?1:0]})}
// a crew member's game: pose, state and health come from the leader; this player's own eyes still decide if a deckhand sees them
function bfSlaveFoe(f,b,F,dt){if(!bfSlave())return false;const sn=BF.snap,i=BG.foes.indexOf(f),q=sn&&sn[i];if(!q)return true;
 const FF=bgF(q[0]?'A':'T'),w=bgWorld(q[1],q[2],FF),st=BF_STN[q[4]]||'patrol';f.nst=st;
 if(st=='ko'){if(f.st!='ko'){f.remoteKO=1;foeKO(f)}return true}if(f.st=='ko')return true;
 const far=Math.hypot(w[0]-f.x,w[1]-f.z)>6,k=far?1:Math.min(1,dt*10);f.x=lerp(f.x,w[0],k);f.z=lerp(f.z,w[1],k);f.y=BGD;const hh=q[3]+FF.h;f.h+=Math.atan2(Math.sin(hh-f.h),Math.cos(hh-f.h))*Math.min(1,dt*10);
 f.st='patrol';f.m.bang.visible=st=='wind';f.m.arm.rotation.x=lerp(f.m.arm.rotation.x,st=='wind'?1.4:0,Math.min(1,dt*12));
 if(Math.abs((f.hp|0)-q[5])>0){f.hp=q[5];foeBar(f)}f.dis=q[8]?(f.dis||{}):null;
 // a swing aimed at me lands in my game
 const sk=q[7]|0;if(f.lastStrike==null)f.lastStrike=sk;if(sk>f.lastStrike){f.lastStrike=sk;if(q[6]===MP.sid&&S.mode=='walk'&&Math.hypot(S.x-f.x,S.z-f.z)<2.6){if(isBlock())snd(300,.1,'square',.08);else try{playerHurt(f.dmg||14)}catch(e){}}}
 // quiet runs: the alert bar fills from what this deckhand can see of me
 if(!BF.al&&st=='patrol'){let seen=false,pd=99;if(S.mode=='walk'&&Math.abs(S.y-BGD)<2.5&&!bfInside()&&!f.dis){const px=S.x-f.x,pz=S.z-f.z;pd=Math.hypot(px,pz);if(pd<11){const fa=Math.cos(Math.atan2(px,pz)-f.h);seen=((pd<3&&fa>-.5)||fa>.35)&&bgSight(f.x,f.z,S.x,S.z)}}
  if(seen){const rate=pd<1.8?1.6:.15+.55*clamp(1-(pd-3)/8,0,1)+(pd<3?.3:0);f.sus=(f.sus||0)+rate*dt;f.susT=0}else if(f.sus){f.susT=(f.susT||0)+dt;if(f.susT>1)f.sus=Math.max(0,f.sus-.3*dt)}bgSusBar(f);if(f.sus>=1){f.sus=0;bgSusBar(f);bargeAlarm(f)}}
 else if(f.sus){f.sus=0;bgSusBar(f)}
 foePlace(f);return true}
// hits and knockouts in a crew member's game go to the leader, who owns the deckhands' health
function bfFoeHit(f,dmg){if(f.bg&&bfInside()){BF.blown=1;crewEv('bfb',1);bfAlarm('The new deckhand just jumped one of the crew.')}if(!bfSlave())return;if(f.dgi!=null){crewEv('bdg',f.dgi+'|'+Math.round(dmg)+'|'+MP.sid);return}if(!f.bg)return;const i=BG.foes.indexOf(f);if(i>=0)crewEv('bdh',i+'|'+Math.round(dmg)+'|'+MP.sid)}
function bfFoeKO(f){if(!bfSlave()||f.remoteKO||!f.bg)return;const i=BG.foes.indexOf(f);if(i>=0)crewEv('bdo',i)}
function bfLeadHit(i,dmg,sid){const f=BG.foes[i];if(!f||!FOES.includes(f)||f.st=='ko')return;f.hp-=dmg;foeBar(f);if(f.hp<=0){foeKO(f);return}f.aggro=sid;f.aggroT=performance.now()+20000;if(f.st=='patrol'||f.st=='idle'){f.sus=0;bgSusBar(f)}}
// ---- the coal dock guards (inside man), run by the leader's game the same way
function bfLeadDockHit(i,dmg,sid){const g=BF.dock&&BF.dock[i];if(!g||!FOES.includes(g)||g.st=='ko')return;g.hp-=dmg;foeBar(g);if(g.hp<=0){foeKO(g);return}g.aggro=sid;g.aggroT=performance.now()+20000;if(g.st=='idle'||g.st=='home'){g.st='patrol';g.peer=sid}}
// the leader's game: a dock guard goes after a crew mate who walks up on him or hits him
function bfDockLead(dt){const now=performance.now();for(const g of BF.dock){if(!FOES.includes(g)||g.st=='ko'){g.nst=null;continue}
  if(g.st!='patrol'){g.peer=null;g.nst=null;g.tgtSid=g.st=='idle'||g.st=='home'?'':MP.sid;
   if(g.st=='idle'||g.st=='home'){let best=null,bd=12;for(const p of crewPeers()){const o=p.obj,sid=p.presence&&p.presence.sid;if(!o||o.car||o.x==null||!sid)continue;const d=Math.hypot(o.x-g.x,o.z-g.z);if(d<bd&&Math.abs((o.y||0)-g.y)<4){bd=d;best=sid}}
    if(g.aggro&&now<g.aggroT)best=g.aggro;if(best){g.st='patrol';g.peer=best;if(!g.g.yelled){g.g.yelled=1;snd(200,.2,'sawtooth',.05)}}}
   if(g.st!='patrol')continue}
  const p=g.peer&&peerBySid(g.peer),o=p&&p.obj;if(!o||o.car||o.x==null||Math.hypot(o.x-g.x,o.z-g.z)>28){g.peer=null;g.nst=null;g.pw=0;g.pr=0;g.st='home';g.m.bang.visible=false;continue}
  const dx=o.x-g.x,dz=o.z-g.z,d=Math.hypot(dx,dz)||.01;g.h=Math.atan2(dx,dz);g.tgtSid=g.peer;
  if(d<1.9){if(!(g.pw>0)&&!(g.pr>0))g.pw=g.wind||.55;if(g.pw>0){g.pw-=dt;g.nst='wind';if(g.pw<=0){g.pw=0;g.pr=g.rec||1;g.strike=(g.strike|0)+1;snd(160,.08,'square',.04)}}else if(g.pr>0){g.pr-=dt;g.nst='recover'}}
  else{g.pw=0;g.pr=0;g.nst='chase';const st=Math.min(d-1.5,(g.spd||4.4)*dt);if(st>0){g.x+=dx/d*st;g.z+=dz/d*st}}
  g.m.bang.visible=g.nst=='wind';g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,g.nst=='wind'?1.4:0,Math.min(1,dt*12))}}
function bfSnapDock(){return BF.dock.map(g=>{const ko=!FOES.includes(g)||g.st=='ko',st=g.st=='patrol'?(g.nst||'chase'):g.st;return[+g.x.toFixed(2),+g.z.toFixed(2),+(g.y||0).toFixed(2),+g.h.toFixed(2),ko?5:(st=='idle'||st=='home'?(st=='home'?6:0):(BF_STC[st]||1)),Math.max(0,Math.round(g.hp)),g.tgtSid||'',g.strike|0]})}
// a crew member's game mirrors the leader's dock guards
function bfDockSlave(dt){const sn=BF.dsnap;if(!sn)return;BF.dock.forEach((g,i)=>{const q=sn[i];if(!q||!FOES.includes(g))return;if(q[4]==5){if(g.st!='ko'){g.koRemote=1;g.koSent=1;foeKO(g)}return}if(g.st=='ko')return;
  const st=BF_STN[q[4]]||'patrol',far=Math.hypot(q[0]-g.x,q[1]-g.z)>6,k=far?1:Math.min(1,dt*10);g.x=lerp(g.x,q[0],k);g.z=lerp(g.z,q[1],k);g.y=q[2];g.h+=Math.atan2(Math.sin(q[3]-g.h),Math.cos(q[3]-g.h))*Math.min(1,dt*10);g.st='patrol';
  g.m.bang.visible=st=='wind';g.m.arm.rotation.x=lerp(g.m.arm.rotation.x,st=='wind'?1.4:0,Math.min(1,dt*12));if((g.hp|0)!=q[5]){g.hp=q[5];foeBar(g)}
  const sk=q[7]|0;if(g.lastStrike==null)g.lastStrike=sk;if(sk>g.lastStrike){g.lastStrike=sk;if(q[6]===MP.sid&&S.mode=='walk'&&Math.hypot(S.x-g.x,S.z-g.z)<2.6){if(isBlock())snd(300,.1,'square',.08);else try{playerHurt(g.dmg||14)}catch(e){}}}})}
// ---- the Coast Guard, mirrored the same way
function bfCgMake(x,z,h){const o=addCar('cgb','#f2f2f0',x,z,h,false);o.y=0;o.fuel=100;o.cg=1;o.v=0;const q=new G(),f=tf(0,0,0,0);q.box(f,0,.12,-.2,K_W(o)*1.002,.28,KINDS.cgb.l*.98,'#e8611a');o.m.add(q.mesh(mat));const lb=new G();lb.box(f,-.3,1.45,.25,.5,.16,.3,'#ff2a2a');lb.box(f,.3,1.45,.25,.5,.16,.3,'#2a5bff');const lm=lb.mesh(new T.MeshBasicMaterial({vertexColors:true}),0);o.m.add(lm);o.lb=lm;boatPose(o,0);return o}
function bfCgSlave(dt){const C=BF.cgs;if(!C)return;const a=C.a||[];if(!a.length&&BF.cg.length&&performance.now()-C.t<3000){for(const c of BF.cg)bfCgRemove(c);BF.cg=[];return}
 while(BF.cg.length<a.length){const q=a[BF.cg.length];BF.cg.push(bfCgMake(q[0],q[1],q[2]))}while(BF.cg.length>a.length)bfCgRemove(BF.cg.pop());
 let close=false;BF.cg.forEach((c,i)=>{const q=a[i];if(c===S.car)return;const far=Math.hypot(q[0]-c.x,q[1]-c.z)>30,k=far?1:Math.min(1,dt*6);c.x=lerp(c.x,q[0],k);c.z=lerp(c.z,q[1],k);c.h+=Math.atan2(Math.sin(q[2]-c.h),Math.cos(q[2]-c.h))*Math.min(1,dt*6);c.v=q[3];boatPose(c,dt);if(c.lb)c.lb.visible=(performance.now()/250|0)%2==0;if(Math.hypot(S.x-c.x,S.z-c.z)<9)close=true});
 const slow=S.wanted>0&&!bfOnBarge()&&(S.mode=='walk'||(S.car&&Math.abs(S.car.v)<3));BF.cgHold=close&&slow?(BF.cgHold||0)+dt:0;if(BF.cgHold>3){BF.cgHold=0;try{arrest()}catch(e){}}}
// ---- quiet runs: put a deckhand down and his radio calls for him a little later; answer it on his body or the pilothouse calls it in
const BF_RAD=16,BF_RAD_R=5,BF_RAD_HOLD=5;
function bfRadOn(){return BF.on&&BF.ap=='quiet'&&!BF.al}
function bfRadTick(dt){const live=[];for(const f of BG.foes){if(f.st=='ko'&&!f.radSeen){f.radSeen=1;if(bfRadOn()){f.radT=BF_RAD;f.radD=0;snd(1200,.08,'square',.05);setTimeout(()=>snd(900,.08,'square',.05),120);toast('📻 Pilothouse: “Deck, you there? Check in.” The downed deckhand’s radio is calling. Answer it on his body.',4200)}}
  if(f.radT==null)continue;if(!bfRadOn()){f.radT=null;continue}
  if(f.radD>0){f.radD-=dt;if(f.radD<=0){snd(1200,.08,'square',.05);setTimeout(()=>snd(900,.08,'square',.05),120);toast('📻 Pilothouse: “Deck, you there? Check in.” A downed deckhand’s radio is calling. Answer it on his body.',4200)}continue}
  f.radT-=dt;live.push(f);if(f.radT<=(bfSlave()?-3:0)){f.radT=null;if(!bfSlave())bfAlarm('Nobody answered a downed deckhand’s radio.')}}
 if(live.length)bfActHook();
 // answering takes a 5-second hold on the action button; let go or walk off and you start over
 const H=BF.radH;if(H){const f=H.f;if(f.radT==null){BF.radH=null}else{const held=!!(keys.KeyE||BF.actDown||(PAD.on&&(PAD.prev[0]||PAD.prev[3])));
   const ok=S.mode=='walk'&&Math.hypot(S.x-f.x,S.z-f.z)<BF_RAD_R;if(!held||!ok){BF.radH=null;toast(ok?'You let go of the radio. Hold the button for 5 seconds to answer.':'Too far from his body to answer.',2200)}
   else{H.t+=dt;if(H.t>=BF_RAD_HOLD){BF.radH=null;bfRadAnswer(f,true)}}}}
 bfRadBar(live)}
function bfRadStart(f){if(BF.radH&&BF.radH.f===f)return;BF.radH={f,t:0};snd(700,.06,'square',.04)}
// the touch/mouse action button: track whether it's still pressed
function bfActHook(){const b=$('act');if(b&&!b.radHook){b.radHook=1;const dn=()=>{BF.actDown=1},up=()=>{BF.actDown=0};b.addEventListener('pointerdown',dn,true);for(const e of['pointerup','pointercancel','pointerleave'])b.addEventListener(e,up);addEventListener('pointerup',up)}}
function bfRadFirst(){let b=null;for(const f of BG.foes)if(f.radT!=null&&!(f.radD>0)&&(!b||f.radT<b.radT))b=f;return b}
function bfRadNear(){if(S.mode!='walk')return null;let b=null,bd=BF_RAD_R;for(const f of BG.foes){if(f.radT==null||f.radD>0)continue;const d=Math.hypot(S.x-f.x,S.z-f.z);if(d<bd&&Math.abs(S.y-(f.y||BGD))<3){bd=d;b=f}}return b}
function bfRadAnswer(f,mine,nm){f.radT=null;if(BF.radH&&BF.radH.f===f)BF.radH=null;f.radD=0;bfRadBar([]);if(mine){const i=BG.foes.indexOf(f);if(crewOn()&&i>=0)crewEv('bfr',i);snd(900,.08,'square',.05);toast('You key his radio and mumble: “All quiet back here.” “…Copy.”',2600)}else toast(`${nm||'A crew mate'} answered a downed deckhand’s radio.`,2400)}
// red countdown banner, like the lockup raid one
function bfRadBar(live){let b=$('bfrad');const on=live.filter(f=>f.radT!=null);if(!on.length){if(b)b.style.display='none';return}
 if(!b){b=document.createElement('div');b.id='bfrad';b.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 126px);left:12px;width:min(320px,calc(100vw - 154px));z-index:12;background:#b3121bdd;color:#fff;border-radius:10px;padding:7px 10px;font:800 13px/1.25 system-ui,sans-serif;pointer-events:none;box-shadow:0 0 0 2px #ff5a5a66';document.body.appendChild(b)}
 const f=on.reduce((a,c)=>c.radT<a.radT?c:a),t=Math.max(0,Math.ceil(f.radT)),d=Math.round(Math.hypot(S.x-f.x,S.z-f.z));
 const H=BF.radH&&BF.radH.f===f?BF.radH:null;b.style.display='block';b.textContent=`📻 Downed deckhand’s radio · 0:${String(t).padStart(2,'0')} to answer · ${H?'answering… '+'▮'.repeat(Math.floor(H.t))+'▯'.repeat(BF_RAD_HOLD-Math.floor(H.t))+' keep holding':d<=BF_RAD_R?'hold E for 5 s to answer':d+' m from his body'}`+(on.length>1?` · ${on.length} calling`:'');b.style.opacity=t<=10&&(performance.now()/300|0)%2?'.7':'1'}
// deckhands still standing on the front barge once it's cut loose
function bfFrontAlive(){return BG.foes.filter(f=>FOES.includes(f)&&f.st!='ko'&&(f.nst||'')!='ko'&&(bgPartAt(f.x,f.z)||f.bg.p)=='A')}
function bfFrontLeft(){if(!BF.on||BF.al||!BG.A.det||BF.tow)return;const n=bfFrontAlive().length;if(!n)return;
 const boat=S.mode=='drive'&&S.car&&isBoat(S.car);
 bfBig(`${n} deckhand${n>1?'s are':' is'} still on the front barge.<div style="font-size:15px;font-weight:700">${boat?'Get aboard it and t':'T'}ake ${n>1?'them':'him'} out from behind with Assassinate before you tow it.</div>`,6000);snd(660,.12,'square',.05)}
// ---- assassination: sneak up right behind a deckhand who hasn't noticed you and take him out without a sound reaching the others
function bfStabFoe(){if(!BF.on||BF.ap!='quiet'||BF.al||S.mode!='walk'||!bfAboard())return null;let b=null,bd=2.1;
 for(const f of BG.foes){if(!FOES.includes(f)||f.st=='ko'||(f.nst&&f.nst!='patrol')||(!f.nst&&f.st!='patrol'))continue;
  const dx=S.x-f.x,dz=S.z-f.z,d=Math.hypot(dx,dz);if(d>=bd||d<.2||Math.abs(S.y-(f.y||BGD))>1.5)continue;
  // you have to be behind him (within about 60° of straight behind), and he can't be in the middle of spotting you
  const back=(dx*Math.sin(f.h)+dz*Math.cos(f.h))/d;if(back>-.5)continue;if(f.sus>0&&f.susT===0)continue;bd=d;b=f}
 return b}
function bfStab(f){if(bfStabFoe()!==f)return;S.yaw=Math.atan2(-(f.x-S.x),-(f.z-S.z));f.hp=0;try{foeBar(f)}catch(e){}foeKO(f);
 snd(120,.18,'sawtooth',.09);setTimeout(()=>snd(70,.35,'triangle',.12),90);setTimeout(()=>snd(55,.25,'sine',.1),320);
 toast('You grab him from behind and put him down. Nobody heard it, but his radio will call for him.',3200)}
// ---- cameras, the jammer, the radio, and fights that run long
function bfInside(){return BF.on&&BF.ap=='inside'&&BF.ins===MP.sid&&!BF.blown&&!BF.al}
function bfAboard(){return S.mode=='walk'&&S.y>BGD-.7&&bgOnDeck(S.x,S.z)}
function bfTick(dt){try{bfSpotTick(dt)}catch(e){}if(!BF.on)return;try{bfDockTick(dt)}catch(e){}bfRecv();try{bfRadTick(dt)}catch(e){}if(BF.pend){BF.pendT=(BF.pendT||0)+dt;if(BF.pendT>25){BF.pendT=0;if(S.wanted>0)toast('The fence is waiting. Lose the cops to get paid.',3000);else if(!crewMember()&&bfHot())toast('The fence is waiting until your whole crew loses the cops.',3000)}if(!crewMember()&&!bfHot())bfWin()}BF.jamT=Math.max(0,BF.jamT-dt);BF.jamCD=Math.max(0,BF.jamCD-dt);for(const c of BG.cams)c.led.visible=BF.jamT<=0;
 const on=bfAboard();if(on&&!BF.aboard){BF.aboard=1;BF.chkT=60}
 if(!BF.al){
  // cameras
  if(BF.ap=='loud'&&on)bfAlarm('You stormed the barge.');
  if(on&&BF.jamT<=0&&!bfInside()){let seen=false;for(const c of BG.cams){const F=bgF(c.p),[x,z]=bgWorld(c.x,c.z,F),yaw=c.yaw+F.h,dx=S.x-x,dz=S.z-z,d=Math.hypot(dx,dz);if(d>36||d<1)continue;if((dx*Math.sin(yaw)+dz*Math.cos(yaw))/d<.8)continue;seen=true;break}BF.camT=seen?BF.camT+dt:Math.max(0,BF.camT-dt);if(BF.camT>.7)bfAlarm('A deck camera caught you.')}
  // a fight nobody finishes: someone gets on the radio
  const fighting=BG.foes.some(f=>FOES.includes(f)&&['chase','wind','recover','stun'].includes(bfSlave()?f.nst:(f.nst||f.st)));BF.fightT=fighting?BF.fightT+dt:Math.max(0,BF.fightT-dt*2);if(BF.fightT>8)bfAlarm('A deckhand got on the radio.')}
 // the towed barge reached the fence
 if(BF.tow===MP.sid&&BG.A.det&&FENCE.on&&!BF.towDone){const[cx,cz]=bgWorld(0,60,BG.A);if(Math.hypot(cx-FENCE.tx,cz-FENCE.tz)<70){bfArrive();bfTowDone(true)}}
 if(BF.helm===MP.sid&&FENCE.on&&BF.open){const[cx,cz]=bgWorld(0,60,BG.A);if(Math.hypot(cx-FENCE.tx,cz-FENCE.tz)<70)bfArrive()}
 bfCraneTick(dt);
 if(BF.towing&&(S.car!==BF.towing||!cars.includes(BF.towing))){bfDropTow()}
}
// the front barge on its own: drifting, or on the end of a tow line
function bfMoveA(dt){const A=BG.A;
 if(BF.towing&&S.car===BF.towing){const b=BF.towing,K=KINDS[b.k],fx=Math.sin(b.h),fz=Math.cos(b.h),bx=b.x-fx*(K.l/2+7),bz=b.z-fz*(K.l/2+7),[sx,sz]=bgWorld(0,30,A),want=Math.atan2(bx-sx,bz-sz);
  // swing slowly, and never onto the bank: if the new pose would ground it, hold the old heading (or the old spot) instead
  const dh=clamp(Math.atan2(Math.sin(want-A.h),Math.cos(want-A.h))*Math.min(1,dt*.7),-.22*dt,.22*dt),wet=(x,z,h)=>[[0,33],[0,60],[0,88],[-5.5,45],[5.5,45],[-5.5,80],[5.5,80]].every(([a,c])=>{const w=bgWorld(a,c,{x,z,h});return tri(w[0],w[1])<-1.2});
  let nh=A.h+dh,nx=bx-Math.sin(nh)*90,nz=bz-Math.cos(nh)*90;if(!wet(nx,nz,nh)){nh=A.h;nx=bx-Math.sin(nh)*90;nz=bz-Math.cos(nh)*90}
  if(wet(nx,nz,nh)){A.h=nh;A.x=nx;A.z=nz}else{b.v*=Math.exp(-dt*3);if(!BF.gndT||performance.now()-BF.gndT>4000){BF.gndT=performance.now();toast('The barge is dragging on the bank. Pull it back out into open water.',2600)}}A.v=0;return}
 const r=BF.remA;if(r&&performance.now()-r.t<3000){A.x=lerp(A.x,r.x,Math.min(1,dt*4));A.z=lerp(A.z,r.z,Math.min(1,dt*4));A.h+=Math.atan2(Math.sin(r.h-A.h),Math.cos(r.h-A.h))*Math.min(1,dt*4);return}
 A.v*=Math.exp(-dt/7);const nx=A.x+Math.sin(A.h)*A.v*dt,nz=A.z+Math.cos(A.h)*A.v*dt,[bx,bz]=bgWorld(0,92,{x:nx,z:nz,h:A.h});if(tri(bx,bz)<-1.5){A.x=nx;A.z=nz}else A.v=0}
// the barge is at the fence: the line comes off on its own so the boat can run
function bfTowDone(mine){if(BF.towDone)return;BF.towDone=1;if(BG.A)BG.A.v=0;if(BF.towing){BF.towing=null}if(mine&&crewOn())crewEv('bfu',1);snd(500,.1,'square',.06);setTimeout(()=>snd(760,.14,'square',.06),140);
 if(BF.on)bfBig(`The fence has the barge. The tow line’s off.<div style="font-size:15px;font-weight:700">${S.wanted>0?'Get out of here and lose the cops!':'Get clear of the dock and wait for your crew to lose the cops.'}</div>`,6500)}
function bfDropTow(){if(!BF.towing&&BF.tow!==MP.sid)return;BF.towing=null;if(BF.tow===MP.sid){BF.tow='';crewEv('bft','')}toast('You let go of the tow line.',2000)}
// ---- things to do: container locks, the coupling, the jammer, the radio, the tow line
function bfOffer(){if(!BF.on)return null;{const o=bfOffer2();if(o)return o}
 {const f=bfStabFoe();if(f)return['Assassinate',()=>bfStab(f)]}
  {const f=bfRadNear();if(f)return[BF.radH&&BF.radH.f===f?'Keep holding…':'Answer his radio (hold 5 s)',()=>bfRadStart(f)]}
 if(BF.ap=='quiet'&&(BH.jam&&!crewMember()||(crewMember()&&CR.bh&&CR.bh.jam))){if(BF.jamT<=0&&BF.jamCD<=0&&S.mode=='drive'&&isBoat(S.car)&&Math.hypot(S.x-BG.T.x,S.z-BG.T.z)<110)return['Jam the barge cameras',bfJamGame]}
 if(S.mode=='drive'&&isBoat(S.car)){if(BF.ap=='quiet'&&BG.A.det&&!BF.tow){const[x,z]=bgWorld(0,90,BG.A);if(Math.hypot(S.x-x,S.z-z)<16)return['Throw a tow line',()=>{BF.tow=MP.sid;BF.towing=S.car;bfTowed();crewEv('bft',MP.sid);snd(500,.12);toast('Tow line’s on. Pull it down to the fence at the old coal dock.',4000)}]}if(BF.towing===S.car)return['Drop the tow line',bfDropTow];return null}
 if(!bfAboard())return null;const p=bgPartAt(S.x,S.z),F=bgF(p),[lx,lz]=bgLocal(S.x,S.z,F);
 // the coupling between the two barges
 if(BF.ap=='quiet'&&!BG.A.det&&Math.abs(lx)>3.4&&Math.abs(lz-30)<2.2)return['Cut the front barge loose',()=>{if(!BF.open){toast('Not yet. Find the right box first, so you know it’s on the front barge.',3000);return}bfDetach(true)}];
 // container doors
 for(const o of BG_OBS){if(!o.box||o.p!=p)continue;for(const e of[-1,1]){if(Math.abs(lx-o.x)<1.3&&Math.abs(lz-(o.z+e*6.6))<1.1){const id=BG.ids[o.k].id;if(BF.cut[o.k])return[`${id}: already open`,()=>toast(o.k==BF.idx?`This is the one: ${BF_TY[BF.ty][0]}.`:'Nothing worth taking in this one.',2000)];if(BF.bombT)return null;if(BF.ap=='loud')return[`Stick a charge on ${id}`,()=>bfBomb(o,e)];return[`Cut the lock on ${id}`,()=>bfCutterGame(o.k)]}}}
 return null}
// Loud: a blasting charge on the container doors; three seconds, then the lock's gone
function bfBomb(o,e,remote){if(BF.bombT&&!remote)return;if(!remote&&crewOn())crewEv('bfx',o.k+'|'+e);const grp=o.p=='A'?BG.mA:BG.m,q=new G(),f=tf(0,0,0,0);q.box(f,0,0,0,.34,.26,.12,'#c0392b');q.box(f,0,.27,0,.06,.06,.06,'#ffcf3a');const m=q.mesh(mat);const lz=o.z+e*(o.d+.07);if(grp){m.position.set(o.x,BGD+1.1,lz);grp.add(m)}
 BF.bombT=1;snd(1400,.05,'square',.06);toast(remote?`${remote} set a charge. Get back!`:'Charge set. Get back!',1800);let n=0;const beep=setInterval(()=>{n++;snd(1500+n*120,.05,'square',.06);if(n>=5)clearInterval(beep)},500);
 setTimeout(()=>{if(grp)grp.remove(m);BF.bombT=0;snd(60,.6,'sawtooth',.4);snd(110,.5,'square',.25);const fl=document.createElement('div');fl.style.cssText='position:fixed;inset:0;background:#ffd27a;opacity:.55;z-index:50;pointer-events:none;transition:opacity .5s';document.body.append(fl);setTimeout(()=>fl.style.opacity=0,40);setTimeout(()=>fl.remove(),600);
  if(grp){const[wx,wz]=bgWorld(o.x,lz,bgF(o.p));const d=Math.hypot(S.x-wx,S.z-wz);if(d<3.2&&S.mode=='walk'){const hit=Math.round(30*(1-d/3.2))+10;try{playerHurt(hit)}catch(x){}toast('Too close! The blast knocks you back.',2000)}
   if(!remote)for(const g of BG.foes)if(FOES.includes(g)&&g.st!='ko'&&Math.hypot(g.x-wx,g.z-wz)<3.5)try{foeKO(g)}catch(x){}}
  if(!remote)bfOpened(o.k)},3000)}
function bfDetach(mine){if(BG.A.det)return;BG.A.det=1;BG.A.v=0;BF.det=1;setTimeout(bfFrontLeft,3800);if(mine){crewEv('bfd',1);snd(260,.3,'square',.08);setTimeout(()=>snd(180,.4,'square',.08),250);toast('The couplings are off. Now get a boat on the front barge’s bow, throw a tow line, and pull it away from the tow.',5000)}}
// once a tow line is on, the front barge goes wherever the boat pulls it, and the Ella Mae stops dead
function bfTowed(){if(BF.towed)return;BF.towed=1;BG.freeze=BG.s;BG.A.v=0}
// the bolt cutters: stop the swinging needle in the green three times
function bfCutterGame(k){if(bfInside()&&BG.foes.some(f=>FOES.includes(f)&&f.st!='ko'&&!f.dis&&Math.hypot(f.x-S.x,f.z-S.z)<7&&bgSight(f.x,f.z,S.x,S.z))){BF.blown=1;crewEv('bfb',1);bfAlarm('A deckhand caught the new guy cutting a lock.');return}let hits=0,w=.26,pos=0,dir=1,live=true,raf=0;const id=BG.ids[k].id;
 $('menub').innerHTML=`<h2>Bolt cutters: ${id}</h2><p>Squeeze when the needle is in the green. Three good bites and the lock gives. Miss and the blades slip with a clang.</p><div style="position:relative;height:34px;border-radius:8px;background:#2a2c2f;margin:10px 0;overflow:hidden"><div id="bcz" style="position:absolute;top:0;bottom:0;background:#2e8b3e"></div><div id="bcn" style="position:absolute;top:-2px;bottom:-2px;width:4px;background:#ffd84a"></div></div><p id="bcm" style="margin:4px 0">0 / 3</p><div class="act"><button id="bcg" class="p">Squeeze</button><button id="bcx">Stop</button></div>`;
 const zone=()=>{const z=$('bcz');z.style.left=((.5-w/2)*100)+'%';z.style.width=(w*100)+'%'};zone();
 const step=()=>{if(!live)return;pos+=dir*.018*(1+hits*.35)/1.7;if(pos>1){pos=1;dir=-1}if(pos<0){pos=0;dir=1}const n=$('bcn');if(n)n.style.left=(pos*100)+'%';raf=requestAnimationFrame(step)};step();
 const end=()=>{live=false;cancelAnimationFrame(raf);window.removeEventListener('keydown',kd,true)};
 const go=()=>{if(!live)return;if(Math.abs(pos-.5)<w/2){hits++;w*=.75;snd(300+hits*120,.1,'square',.08);$('bcm').textContent=hits+' / 3';zone();if(hits>=3){end();dlg('menu',false);bfOpened(k)}}else{end();dlg('menu',false);snd(1400,.15,'square',.1);snd(900,.2,'square',.08);toast('CLANG! The blades slip off the lock.',2200);if(bfSlave())crewEv('bcl',S.x.toFixed(1)+'|'+S.z.toFixed(1)+'|'+MP.sid);for(const f of BG.foes){if(!FOES.includes(f)||f.st!='patrol')continue;const d=Math.hypot(f.x-S.x,f.z-S.z);if(d<2){f.sus=0;bgSusBar(f);f.st='chase';toast('Deckhand: “What the—” He’s coming at you. Put him down before he gets on the radio!',3000)}else if(d<8){f.sus=Math.max(f.sus||0,.6);f.sx=S.x;f.sz=S.z;f.susT=0;bgSusBar(f)}}}};
 const kd=e=>{if(e.code=='Space'||e.code=='KeyE'){e.preventDefault();e.stopPropagation();go()}};window.addEventListener('keydown',kd,true);
 $('bcg').onclick=go;$('bcx').onclick=()=>{end();dlg('menu',false)};dlg('menu',true)}
function bfBig(html,ms){let e=$('bfbig');if(!e){e=document.createElement('div');e.id='bfbig';e.style.cssText='position:fixed;left:50%;top:186px;transform:translateX(-50%);z-index:40;max-width:min(460px,86vw);background:#14201aee;color:#fff;border-radius:12px;padding:10px 18px;text-align:center;font:700 17px system-ui;box-shadow:0 4px 18px #0008;pointer-events:none;transition:opacity .4s,top .2s';document.body.appendChild(e)}e.innerHTML=html;e.style.opacity=1;e.style.display='block';
 // sit just under the instructions box, never on top of it
 const place=()=>{const t=$('toast');let top=186;if(t&&+getComputedStyle(t).opacity>.05){top=t.getBoundingClientRect().bottom+12}e.style.top=Math.round(top)+'px'};place();clearInterval(e._iv);e._iv=setInterval(place,120);
 clearTimeout(e._t);e._t=setTimeout(()=>{e.style.opacity=0;setTimeout(()=>{e.style.display='none';clearInterval(e._iv)},450)},ms||6000)}
function bfOpened(k,remote){BF.cut[k]=1;if(k==BF.idx){BF.open=1;if(BF.ap=='loud'&&BF.al&&!BF.heat)bfHeat();if(!remote){crewEv('bfo',k);snd(990,.2);setTimeout(()=>snd(1320,.3),160);bfBig(`<div style="font-size:26px;color:#ffd84a">${BF_TY[BF.ty][0].toUpperCase()}!</div>You found the box.`,6500);toast(BF.ap=='loud'?`The doors blow open: ${BF_TY[BF.ty][0]}! This is the one. ${BF.key?'Get to the pilothouse and steer the tow to the fence.':'Now take the pilothouse key off the deckhand who has it, and steer the tow to the fence.'}`:BF.ap=='inside'?`The doors swing open: ${BF_TY[BF.ty][0]}! This is the one. Hold tight until the coal dock: your crew runs the crane.`:`The doors swing open: ${BF_TY[BF.ty][0]}! This is the one. Now cut the front barge loose at the coupling.`,6500)}}else if(!remote){crewEv('bfo',k);toast(BF_JUNK[k%BF_JUNK.length],2600)}}
// ---- getting paid
// every crew member gets the same cut whether it's a duo or a full crew of four; only the box (gold, cash, guns) changes it
function bfShare(n){const base=10000+Math.random()*2500;return Math.round(base*BF_TY[BF.ty][1]/10)*10}
function bfArrive(){if(BF.arr)return;BF.arr=1;if(crewMember())crewEv('bfw',1);else bfWin()}
function bfHot(){return S.wanted>0||(crewOn()?crewPeers():[]).some(p=>p&&p.presence&&(p.presence.wn|0)>0)}
function bfWin(){if(!BF.on)return;if(bfHot()){if(!BF.pend){BF.pend=1;BF.pendT=0;crewEv('bfq',1);toast('The fence has the box, but he won’t pay out with the law on you. Lose the cops, all of you, then you get your cut.',5500)}return}const crew=crewOn()?crewPeers():[],n=1+crew.length,per=bfShare(n),ty=BF.ty;crewEv('bfp',per+'|'+ty);bfBank(per);
 Object.assign(BH,{job:0,boat:0,sc:[0,0,0],cut:0,hired:0,jam:0,last:Date.now(),done:(BH.done|0)+1});bhSave();bfClean();hud();bfPayUI(per,ty,n)}
// the payout goes to the server as its own counted, rate-limited bonus, so the cloud save keeps it
function bfBank(per){S.money+=per;S.bgN=(S.bgN|0)+1;S.bgA=per;try{localStorage.gtaBgPay=JSON.stringify({n:S.bgN,a:per})}catch(e){}save();hud()}
// the camera jammer: keep the tuner on the drifting signal until it locks
function bfJamGame(){let pos=.5,tgt=.5,tv=0,prog=0,left=20,live=true,raf=0,last=performance.now(),dirK=0,band=.16;const held={};
 $('menub').innerHTML=`<h2>Jam the barge cameras</h2><p>Keep your tuner on the cameras’ signal as it drifts. Hold A / D (or the arrows, or the buttons) to tune. Stay on it until the jam locks.</p><div style="position:relative;height:34px;border-radius:8px;background:#1d2630;margin:10px 0;overflow:hidden"><div id="jmz" style="position:absolute;top:0;bottom:0;background:#2e8b3e;opacity:.85"></div><div id="jmn" style="position:absolute;top:-2px;bottom:-2px;width:5px;margin-left:-2px;background:#ffd84a"></div></div><div style="height:10px;border-radius:5px;background:#2a2c2f;overflow:hidden"><div id="jmp" style="height:100%;width:0;background:#58b6ff"></div></div><p id="jmm" style="margin:6px 0">20 s</p><div class="act"><button id="jml">◀ Tune</button><button id="jmr">Tune ▶</button><button id="jmx">Stop</button></div>`;
 const end=()=>{live=false;cancelAnimationFrame(raf);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true)};
 const step=()=>{if(!live)return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;left-=dt;
  tv+=(Math.random()-.5)*dt*2.2;tv*=Math.pow(.6,dt);tv=clamp(tv,-.35,.35);tgt+=tv*dt;if(tgt<band/2){tgt=band/2;tv=Math.abs(tv)}if(tgt>1-band/2){tgt=1-band/2;tv=-Math.abs(tv)}
  const d=(held.r?1:0)-(held.l?1:0);pos=clamp(pos+d*dt*.55,0,1);
  const on=Math.abs(pos-tgt)<band/2;prog=clamp(prog+(on?.2:-.1)*dt,0,1);
  const z=$('jmz'),n=$('jmn'),pb=$('jmp'),m=$('jmm');if(!z){end();return}z.style.left=((tgt-band/2)*100)+'%';z.style.width=(band*100)+'%';z.style.background=on?'#3fbf55':'#2e6b3e';n.style.left=(pos*100)+'%';pb.style.width=(prog*100)+'%';m.textContent=Math.max(0,Math.ceil(left))+' s'+(on?'  ·  locking…':'');
  if(prog>=1){end();dlg('menu',false);BF.jamT=120;BF.jamCD=180;crewEv('bfj',1);snd(400,.4,'sawtooth',.03);toast('The jam locks. The barge cameras are blind for two minutes.',3000);return}
  if(left<=0){end();dlg('menu',false);BF.jamCD=15;snd(200,.3,'square',.06);toast('The cameras shook off the jam. Try again in 15 seconds.',2800);return}
  raf=requestAnimationFrame(step)};
 const K={KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
 const kd=e=>{if(K[e.code]){e.preventDefault();e.stopPropagation();held[K[e.code]]=1}};const ku=e=>{if(K[e.code]){e.preventDefault();e.stopPropagation();held[K[e.code]]=0}};
 addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
 for(const[id,k]of[['jml','l'],['jmr','r']]){const b=$(id);b.onpointerdown=e=>{e.preventDefault();held[k]=1};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{held[k]=0}}
 $('jmx').onclick=()=>{end();dlg('menu',false)};dlg('menu',true);step()}
// on a Quiet run in a crew, the boat's driver stays at the wheel (they jam the cameras): only passengers climb onto the barge. On Loud anyone can board.
function bfDriverStays(){if(!BF.on||BF.ap!='quiet'||!isBoat(S.car)||!crewOn()||!crewPeers().length)return false;const L=boatLanding(S.car);if(L&&bgOnDeck(L[0],L[1])){toast('You’re the driver. Keep the boat alongside so your crew can climb aboard.',3200);return true}return false}
// where a passenger lands when they step off a boat next to the barge
function bgBoardSpot(x,z){if(!BG.on)return null;let best=null,bd=1e9;for(let r=0;r<=10;r+=.7)for(let k=0;k<(r?28:1);k++){const an=k/28*PI*2,X=x+Math.sin(an)*r,Z=z+Math.cos(an)*r;if(!bgOnDeck(X,Z))continue;if(hit(X,Z,.35,BGD)[2])continue;if(r<bd){bd=r;best=[X,Z,BGD]}}return best}
// ---- Quiet run: the boat's driver can spot deckhands for the crew (Z, or the Spot button)
const SPOT_T=60;
function bfCanSpot(){return BF.on&&BF.ap=='quiet'&&!BF.al&&BG.on&&S.mode=='drive'&&isBoat(S.car)&&Math.hypot(S.x-BG.T.x,S.z-BG.T.z)<180}
function bfSpotMark(f){if(f.m.spot)return f.m.spot;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#000';g.beginPath();g.moveTo(6,8);g.lineTo(58,8);g.lineTo(32,56);g.closePath();g.fill();g.fillStyle='#ff3b2f';g.beginPath();g.moveTo(13,13);g.lineTo(51,13);g.lineTo(32,47);g.closePath();g.fill();
 const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,depthWrite:false,transparent:true,sizeAttenuation:false,fog:false,toneMapped:false}));sp.scale.set(.05,.05,1);sp.position.y=2.75;sp.renderOrder=999;sp.visible=false;f.m.o.add(sp);f.m.spot=sp;return sp}
function bfSpotSet(i,remote){const f=BG.foes[i];if(!f||!FOES.includes(f)||f.st=='ko')return false;f.spotT=SPOT_T;bfSpotMark(f).visible=true;if(!remote)crewEv('bfm',i);return true}
function bfSpot(){if(!bfCanSpot())return;const now=performance.now();if(now-(BF.spotLast||0)<350)return;BF.spotLast=now;let best=-1,bs=1e9;const v=new T.Vector3();
 BG.foes.forEach((f,i)=>{if(!FOES.includes(f)||f.st=='ko')return;const d=Math.hypot(f.x-S.x,f.z-S.z);if(d>50)return;v.set(f.x,(f.y||BGD)+1,f.z).project(cam);if(v.z>1||Math.abs(v.x)>.22||Math.abs(v.y)>.4)return;const sc=Math.abs(v.x)+Math.abs(v.y)*.5+d/2000;if(sc<bs){bs=sc;best=i}});
 if(best<0){toast('No deckhand in your sights. Point the camera right at one.',1800);return}const fresh=!(BG.foes[best].spotT>0);if(bfSpotSet(best)){snd(1300,.06,'sine',.05);if(fresh)toast('Deckhand marked for your crew.',1400)}}
function bfSpotTick(dt){for(const f of BG.foes){if(!f.m||!f.m.spot)continue;if(f.spotT>0)f.spotT-=dt;f.m.spot.visible=f.spotT>0&&FOES.includes(f)&&f.st!='ko'&&BF.on}
 let b=$('spotb');const can=bfCanSpot();if(can&&!b){b=document.createElement('button');b.id='spotb';b.textContent='Spot deckhand (Z)';b.className='sm';b.style.cssText='padding:10px 14px;border-radius:10px;border:0;background:#c0392b;color:#fff;font-weight:800;font-size:15px;box-shadow:0 2px 8px #0006';b.onclick=e=>{e.preventDefault();bfSpot()};const br=$('br'),ac=$('act');if(br&&ac)br.insertBefore(b,ac);else document.body.appendChild(b)}if(b)b.style.display=can&&!(typeof PAD!='undefined'&&PAD.on)?'block':'none';
 if(can&&!BF.spotHint){BF.spotHint=1;toast('You’re the driver: aim the camera at a deckhand and press Z to mark him for your crew.',4200)}}
function bfSpotDots(dot){if(!bfCanSpot()){const b=$('spotb');if(b)b.style.display='none'}if(!BF.on)return;const on=(performance.now()/300|0)%2;for(const f of BG.foes)if(f.spotT>0&&FOES.includes(f)&&f.st!='ko'){dot(f.x,f.z,'#14201a',9);dot(f.x,f.z,on?'#ff3b2f':'#ffb3ad',7)}}
addEventListener('keydown',e=>{if(e.code!='KeyZ'||e.repeat)return;const a=document.activeElement;if(a&&(a.tagName=='INPUT'||a.tagName=='TEXTAREA'))return;if(bfCanSpot()){e.preventDefault();bfSpot()}});
function bfPayUI(per,ty,n){snd(660,.2);setTimeout(()=>snd(990,.3),180);$('heistb').innerHTML=`<h2>The barge job: done</h2><p>The fence’s crane swings the container off the barge and onto his truck. ${BF_TY[ty][0][0].toUpperCase()+BF_TY[ty][0].slice(1)}. He counts out the money on the wharf.</p><div class="row"><b>Your cut${n>1?` (each of the ${n} of you gets this)`:''}</b><span>${money(per)}</span></div><p style="font-size:14px;opacity:.8">Jeremy says lay low. He’ll have another barge in ten minutes or so: talk to him to set it up again.</p><div class="act"><button id="bfx" class="p">Nice</button></div>`;dlg('heist',true);$('bfx').onclick=()=>dlg('heist',false)}
// ---- crew sync
function bfEv(k,a,nm,lead){
 if(k=='bfs'&&!lead&&!BF.on){const[ap,idx,ty,t0,s0,ins,key]=String(a).split('|');bfBegin({ap,idx:+idx,ty,t0:+t0,s0:+s0,ins:ins||'',key:+key||0});toast(`${nm} started the barge job. The go-fast boat is at the Boat Docks.`,4500)}
 if(!BF.on)return;
 if(k=='bfo'){bfOpened(+a,true);if(+a==BF.idx)bfBig(`${nm} found the box:<div style="font-size:26px;color:#ffd84a">${BF_TY[BF.ty][0].toUpperCase()}!</div>`,6500);if(+a==BF.idx)toast(`${nm} found the box: ${BF_TY[BF.ty][0]}! ${BF.ap=='loud'?'Get the pilothouse key and steer the tow to the fence.':BF.ap=='inside'?'Get the crane ready at the coal dock.':'Cut the front barge loose.'}`,5000)}
 else if(k=='bfu'){bfTowDone(false)}
 else if(k=='bfd'){bfDetach(false);toast(`${nm} cut the front barge loose. Get a tow line on it.`,3600)}
 else if(k=='bft'){BF.tow=a||'';if(a)bfTowed();if(a&&a!==MP.sid){BF.towing=null;toast(`${nm} has the front barge on a tow line.`,3000)}}
 else if(k=='bfa'){if(!BF.al){BF.al=1;for(const o of BG.foes)if(FOES.includes(o)&&o.st!='ko')o.st='chase';if(+a){toast('The alarm’s up! The Coast Guard is on the way.',3600);bfHeat()}else toast(`${nm} stormed the barge. Find the box: once it’s open, the law will be on its way.`,3600)}else if(+a)bfHeat()}
 else if(k=='bfm'){bfSpotSet(+a,1);if(!BF.spotTold){BF.spotTold=1;toast(`${nm} is marking deckhands from the boat. Marked ones show red, through walls and on your minimap.`,3600)}}
 else if(k=='bdh'&&lead){const[i,d,sid]=String(a).split('|');bfLeadHit(+i,+d||0,sid)}
 else if(k=='bdo'&&lead){const f=BG.foes[+a];if(f&&FOES.includes(f)&&f.st!='ko')foeKO(f)}
 else if(k=='bcl'&&lead){const[x,z,sid]=String(a).split('|');for(const f of BG.foes){if(!FOES.includes(f)||f.st!='patrol')continue;const d=Math.hypot(f.x-x,f.z-z);if(d<2){f.aggro=sid;f.aggroT=performance.now()+20000}}}
 else if(k=='bfx'){const[kk,e]=String(a).split('|');const o=BG_OBS.find(b=>String(b.k)===kk);if(o)bfBomb(o,+e,nm||'A crew mate')}
 else if(k=='bdg'&&lead){const[i,d,sid]=String(a).split('|');bfLeadDockHit(+i,+d||0,sid)}
 else if(k=='bdk'){const g=BF.dock&&BF.dock[+a];if(g&&FOES.includes(g)&&g.st!='ko'){g.koRemote=1;foeKO(g)}}
 else if(k=='bfz'){if(!BF.fireUsed){BF.fireUsed=1;bfDistract();toast(`${nm} set the dumpster on the wharf on fire. The deckhands are crowding the rail to watch.`,3600)}}
 else if(k=='bfj'){BF.jamT=120;BF.jamCD=180;toast(`${nm} jammed the barge cameras.`,2400)}
 else if(k=='bfr'){const f=BG.foes[+a];if(f&&f.radT!=null)bfRadAnswer(f,false,nm)}
 else if(k=='bfk'){BF.key=1;for(const f of BG.foes)f.bkey=0;toast(`${nm} has the pilothouse key.`,2600)}
 else if(k=='bfh'){BF.helm=a||'';BG.free=1;BG.helm=a||'';if(a&&a!==MP.sid)toast(`${nm} has the wheel. Hang on.`,2600)}
 else if(k=='bfc'){bfCraneGo(+a,false);toast(`${nm} is running the crane!`,2600)}
 else if(k=='bfb'){BF.blown=1}
 else if(k=='bfw'&&lead)bfWin();
 else if(k=='bfp'&&!lead){const[p,ty]=String(a).split('|');const per=Math.max(0,Math.min(13000,+p||0));bfBank(per);bfClean();hud();bfPayUI(per,ty||'gold',2)}
 else if(k=='bfq'&&!lead){if(!BF.pend){BF.pend=1;BF.pendT=0;toast('The fence has the box, but he won’t pay out with the law on you. Lose the cops, then you get your cut.',5500)}}
 else if(k=='bff'&&(!lead||a=='b'||a=='k')&&BF.on){bfClean();toast(a=='b'||a=='k'?`${nm} got ${a=='k'?'knocked out':'busted'}. The barge job fell apart for the whole crew.${crewMember()?'':' Your setups are still good: try it again another night.'}`:`The barge job fell apart. ${nm} will try again another night.`,5000)}}
function bfSend(o){if(bfSyncOn()&&!crewMember()&&BG.on){o.bgd=bfSnapFoes();if(BF.dock&&BF.dock.some(g=>FOES.includes(g)&&g.st!='ko'))o.dgd=bfSnapDock();o.cgd=BF.cg.map(c=>[+c.x.toFixed(1),+c.z.toFixed(1),+c.h.toFixed(2),+(c.v||0).toFixed(1)])}if(BF.on&&BF.helm===MP.sid)o.bgt=[+BG.T.x.toFixed(1),+BG.T.z.toFixed(1),+BG.T.h.toFixed(3)];if(BF.on&&BF.tow===MP.sid&&BG.A.det)o.bga=[+BG.A.x.toFixed(1),+BG.A.z.toFixed(1),+BG.A.h.toFixed(3)]}
function bfRecv(){if(bfSlave()){const L=leadPeer(),pr=L&&L.presence;if(pr&&Array.isArray(pr.bgd))BF.snap=pr.bgd;if(pr&&Array.isArray(pr.dgd))BF.dsnap=pr.dgd;if(pr&&Array.isArray(pr.cgd))BF.cgs={a:pr.cgd,t:performance.now()}}if(BF.on&&BF.helm&&BF.helm!==MP.sid){const p=peerBySid(BF.helm),g=p&&p.presence&&p.presence.bgt;if(Array.isArray(g)&&g.length==3)BF.remT={x:+g[0],z:+g[1],h:+g[2],t:performance.now()}}if(!BF.on||!BG.A.det||BF.tow===MP.sid||!BF.tow)return;const p=peerBySid(BF.tow),g=p&&p.presence&&p.presence.bga;if(Array.isArray(g)&&g.length==3)BF.remA={x:+g[0],z:+g[1],h:+g[2],t:performance.now()}}
// ---- what to do next
function bfNext(){if(!BF.on)return null;if(BF.towDone)return{x:FENCE.tx,z:FENCE.tz,t:S.wanted>0?'The fence has the barge. Speed off and lose the cops to get paid.':bfHot()?'The fence has the barge. Wait for your crew to lose the cops.':'The fence has the barge. Your cut is on the way.'};{const f=bfRadFirst();if(f)return{x:f.x,z:f.z,t:`📻 A downed deckhand’s radio is calling. Get within 5 m of his body and hold the action button for 5 seconds to answer (${Math.max(0,Math.ceil(f.radT))} s).`}}if(BG.A.det&&!BF.tow&&!BF.al){const L=bfFrontAlive();if(L.length){const f=L.reduce((a,c)=>Math.hypot(c.x-S.x,c.z-S.z)<Math.hypot(a.x-S.x,a.z-S.z)?c:a);return{x:f.x,z:f.z,t:`${L.length} deckhand${L.length>1?'s are':' is'} still on the front barge. Sneak up behind ${L.length>1?'them':'him'} and Assassinate before you tow it.`}}}const[ax,az]=bgWorld(0,60,BG.A);{const n=bfNext2(ax,az);if(n)return n}
 if(!bfAboard()&&!BF.open)return{x:BG.T.x,z:BG.T.z,t:BF.jamT>0?'Get aboard the barge. The cameras are jammed.':'Catch the barge. The boat’s driver jams its cameras from the wheel; then climb aboard from the boat. The box is on the front barge.'};
 if(!BF.open)return{x:ax,z:az,t:'Find the right container on the front barge: cut the locks. If you drop a deckhand, answer his radio when it calls.'};
 if(!BG.A.det){const[x,z]=bgWorld(4.75,30);return{x,z,t:'Cut the front barge loose at the coupling between the two barges.'}}
 if(!BF.tow){const[x,z]=bgWorld(0,90,BG.A);return{x,z,t:'Bring a boat to the front barge’s bow and throw a tow line.'}}
 return{x:FENCE.tx,z:FENCE.tz,t:S.wanted?'Lose the law, then tow the barge to the fence at the old coal dock.':'Tow the barge to the fence at the old coal dock downriver.'}}
// ---- Loud: the pilothouse key, then the wheel
function bfFreeMove(dt){const T0=BG.T;if(BF.helm===MP.sid){const v=BF.thr,dh=-(BF.steer||0)*dt*.09*clamp(Math.abs(v)/3,0,1);T0.h+=dh;const nx=T0.x+Math.sin(T0.h)*v*dt,nz=T0.z+Math.cos(T0.h)*v*dt,bow=bgWorld(0,v>=0?93:-57,{x:nx,z:nz,h:T0.h});if(tri(bow[0],bow[1])<-2.2){T0.x=nx;T0.z=nz}else{BF.thr=0;if(!BF.agT||performance.now()-BF.agT>4000){BF.agT=performance.now();snd(60,.5,'sine',.15);toast('The tow scrapes bottom. Back off into deeper water.',2600)}}}
 else{const r=BF.remT;if(r&&performance.now()-r.t<4000){T0.x=lerp(T0.x,r.x,Math.min(1,dt*3));T0.z=lerp(T0.z,r.z,Math.min(1,dt*3));T0.h+=Math.atan2(Math.sin(r.h-T0.h),Math.cos(r.h-T0.h))*Math.min(1,dt*3)}}}
function bfHelmStep(dt,fx,fy){BF.thr=clamp((BF.thr||0)+fy*dt*4,-3,BG.v*2.8);BF.steer=clamp(fx,-1,1);const T0=BG.T,[px,pz]=bgWorld(0,-42.5);S.x=px;S.z=pz;S.y=BGD+5.2;
 const ca=T0.h+S.yaw,dist=58;cp.set(T0.x-Math.sin(ca)*dist,BGD+24-S.pitch*20,T0.z-Math.cos(ca)*dist);const k=Math.min(1,dt*4);if(cam.position.distanceTo(cp)>80)cam.position.copy(cp);else cam.position.lerp(cp,k);const[lx,lz]=bgWorld(0,30);cam.lookAt(lx,BGD+2,lz);S.lk=Math.max(0,(S.lk||0)-dt);if(!S.lk){S.yaw*=Math.exp(-dt*2);S.pitch*=Math.exp(-dt*2)}
 if(!bfHelmStep.t||performance.now()-bfHelmStep.t>500){bfHelmStep.t=performance.now();const e=$('spd');if(e)e.textContent=Math.round(Math.abs(BF.thr)*2.237)}}
function bfOffer2(){
 if(BF.ap=='inside'&&S.mode=='walk'&&FENCE.dumpA&&!BF.fireUsed&&Math.hypot(S.x-FENCE.dumpA[0],S.z-FENCE.dumpA[1])<2.4)return['Set the dumpster on fire',bfFire];
 if(S.mode=='helm')return['Leave the wheel',()=>{const[x,z]=bgWorld(0,-36.6);S.mode='walk';S.x=x;S.z=z;S.y=BGD;S.yaw=BG.T.h+PI;BF.thr=Math.max(0,BF.thr);toast('You step out of the pilothouse. The tow keeps drifting on.',2600)}];
 if(BF.ap=='loud'&&S.mode=='walk'){for(const f of BG.foes)if(f.bkey&&f.st=='ko'&&FOES.includes(f)&&Math.hypot(f.x-S.x,f.z-S.z)<2.2)return['Take the pilothouse key',()=>{BF.key=1;f.bkey=0;crewEv('bfk',1);snd(1300,.1,'square',.06);toast('A brass key on a lanyard: PILOT HOUSE. Up the stairs on the towboat.',3600)}];
  if(bfAboard()&&bgPartAt(S.x,S.z)=='T'){const[lx,lz]=bgLocal(S.x,S.z);if(Math.abs(lx)<2.2&&lz>-37.8&&lz<-35)return['Take the wheel',()=>{if(!BF.key){toast('The pilothouse is locked. One of the deckhands has the key.',3000);return}if(BF.helm&&BF.helm!==MP.sid){toast('Somebody in your crew already has the wheel.',2400);return}BF.helm=MP.sid;BG.free=1;BG.helm=MP.sid;BF.thr=BG.holding?0:BG.v*2.8;S.mode='helm';crewEv('bfh',MP.sid);snd(500,.2);toast(BF.open?'You’ve got the wheel. W and S for the throttle, A and D to steer. Take it to the fence at the old coal dock.':'You’ve got the wheel. Somebody still has to find the box, but steer for the fence at the old coal dock.',5000)}]}}
 if(BF.ap=='inside'&&S.mode=='walk'&&FENCE.crane&&Math.hypot(S.x-FENCE.crane[0],S.z-FENCE.crane[1])<3){if(BF.crane)return null;return['Run the crane',()=>{if(bfDockUp()){toast('The dock guards are still up. They’ll shut the crane down. Take them out first.',3000);return}if(!BG.holding){toast('Wait for the Ella Mae to tie up at the dock.',2600);return}if(!BF.open){toast('The inside man hasn’t found the box yet.',3000);return}const t=Date.now();crewEv('bfc',t);bfCraneGo(t,true)}]}
 return null}
function bfNext2(ax,az){
 if(BF.ap=='loud'){if(S.mode=='helm')return{x:FENCE.tx,z:FENCE.tz,t:BF.open?'Steer the tow to the fence at the old coal dock.':'Steer for the coal dock. Someone still has to find the box.'};if(BF.open&&!BF.key){const f=BG.foes.find(f=>f.bkey&&FOES.includes(f));if(f)return{x:f.x,z:f.z,t:f.st=='ko'?'Take the pilothouse key off the knocked-out deckhand.':'One of the deckhands has the pilothouse key. Knock him out and take it.'}}
  if(BF.open&&BF.key&&!BF.helm){const[x,z]=bgWorld(0,-37);return{x,z,t:'Take the wheel: the pilothouse door is at the front of the towboat’s house.'}}if(BF.helm)return{x:FENCE.tx,z:FENCE.tz,t:'Hold the deck while your crew steers the tow to the coal dock.'};
  if(!bfAboard()&&!BF.open)return{x:BG.T.x,z:BG.T.z,t:'Catch the barge and storm it. No need to jam anything: the whole deck crew knows you’re coming. The box is on the front barge, and one deckhand has the pilothouse key.'};
  if(!BF.open){const[ax,az]=bgWorld(0,60,BG.A);return{x:ax,z:az,t:'Blast the container locks on the front barge until you find the box.'}}
  if(!BF.key){const[x,z]=bgWorld(0,-37);return{x,z,t:'Get the pilothouse key: one of the deckhands has it.'}}
  {const[x,z]=bgWorld(0,-37);return{x,z,t:'Take the wheel: the pilothouse door is at the front of the towboat’s house.'}}}
 if(BF.ap=='inside'){const id=BG.ids[BF.idx].id;if(BF.ins===MP.sid&&!BF.open){const[x,z]=bgWorld(0,60,BG.A);return{x,z,t:`Cut the container locks on the front barge until you find the box, before the coal dock. Don’t let a deckhand see you, and don’t lay a hand on one: that brings the law. ${BF.fireT>0?'The deckhands are watching the fire: go now!':'Your crew can set a fire on the dock to pull them to the rail.'}`}}
  if(BF.ins===MP.sid&&!BF.open){}
  if(BF.crane)return{x:FENCE.x,z:FENCE.z,t:'Hold them off until the crane sets the box on the truck.'};
  if(bfDockUp()){const g=BF.dock.find(f=>FOES.includes(f)&&f.st!='ko');return{x:g?g.x:FENCE.x,z:g?g.z:FENCE.z,t:'Take out the coal dock guards before the Ella Mae gets there. Keep it quick: if a fight drags on, one radios it in.'}}
  if(!BF.open&&!BF.fireUsed&&FENCE.dumpA)return{x:FENCE.dumpA[0],z:FENCE.dumpA[1],t:Math.hypot(BG.A.x-FENCE.dumpA[0],BG.A.z-FENCE.dumpA[1])<170?'The Ella Mae is close. Set the dumpster on fire: the deckhands will crowd the rail to watch, and your inside man can cut the lock.':'Wait by the dumpster on the wharf. When the Ella Mae gets close, set it on fire to pull the deckhands to the rail.'};
  if(FENCE.crane)return{x:FENCE.crane[0],z:FENCE.crane[1],t:BG.holding?(BF.open?'The Ella Mae is tied up. Run the fence’s crane!':'Wait for the inside man to find the box.'):'Get to the fence’s crane at the old coal dock. The Ella Mae stops there for a crew change.'}}
 return null}
// ---- Inside man: the fence's crane lifts the box off at the coal dock
function bfCraneGo(t,mine){if(BF.crane)return;BF.crane={t,k:BF.idx};BG.hold&&(BG.hold.dur=Math.max(BG.hold.dur,(Date.now()-BG.t0)/1000-(BG.hold.s-BG.s0)/BG.v+26));if(mine)bfAlarm('A deckhand saw the crane hook a box that isn’t coming off here.');else{BF.al=1}
 const c=BG.cm[BF.idx];if(c){c.updateWorldMatrix(true,false);const p=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3();c.matrixWorld.decompose(p,q,sc);c.parent.remove(c);c.position.copy(p);c.quaternion.copy(q);world.add(c);BF.crane.from=p.clone();BF.crane.cm=c}}
function bfCraneTick(dt){const C=BF.crane;if(!C||!C.cm)return;const u=clamp((Date.now()-C.t)/20000,0,1),a=C.from,b=FENCE.bed,ph=u<.3?u/.3:u<.7?1:1-(u-.7)/.3;
 const hx=u<.3?a.x:u<.7?lerp(a.x,b[0],(u-.3)/.4):b[0],hz=u<.3?a.z:u<.7?lerp(a.z,b[2],(u-.3)/.4):b[2],y0=u<.7?a.y:b[1];C.cm.position.set(hx,lerp(y0,13,ph),hz);
 if(u>=1&&!C.done){C.done=1;snd(120,.4,'square',.1);bfArrive()}}
// admin: a go-fast boat in the nearest open water, with you at the wheel
function admBoatHere(){let best=null,bd=1e9;for(let r=4;r<=90&&!best;r+=2)for(let k=0;k<24;k++){const a=k/24*PI*2,x=S.x+Math.sin(a)*r,z=S.z+Math.cos(a)*r;if(!boatWet('cig',x,z)||hit(x,z,2.2,0)[2])continue;let ok=true;for(const q of[-4.2,4.2])if(!boatWet('cig',x+Math.sin(a)*q,z+Math.cos(a)*q)){ok=false;break}if(!ok)continue;if(r<bd){bd=r;best=[x,z,a]}}
 if(!best){toast('No open water close enough. Get nearer to the river.',2600);return}if(S.car)exitCar();const o=addCar('cig','#c8202c',best[0],best[1],best[2],false);o.y=0;o.fuel=100;boatPose(o,0);S.mode='drive';S.car=o;S.place=null;S.x=o.x;S.z=o.z;S.yaw=0;S.pitch=0;o.v=0;hud();toast('Here’s a go-fast boat.',1600)}
//FINAL_END
// ---- the ramp truck: a car hauler with its top deck jacked up into a 34-degree ramp, pointed across the creek mouth off Riverside Drive
const RAMP={x:-997.3,z:205.5,to:[-1035.8,134.7],run:9,rise:6,w:4.2};
function rampBuild(){const R0=RAMP,h=Math.atan2(R0.to[0]-R0.x,R0.to[1]-R0.z),c=Math.cos(h),s=Math.sin(h),L=(x,z)=>[R0.x+x*c+z*s,R0.z-x*s+z*c],foot=L(0,-R0.run/2),g0=ground(foot[0],foot[1])-.05;R0.h=h;R0.g0=g0;
 const f=tf(R0.x,g0,R0.z,h),q=new G(),z0=-R0.run/2,z1=R0.run/2,yT=R0.rise,W=R0.w/2,Y=z=>(z-z0)/R0.run*yT;
 // the steel ramp deck with rungs and side rails
 q.quad(f(-W,Y(z0)+.06,z0),f(W,Y(z0)+.06,z0),f(W,yT+.06,z1),f(-W,yT+.06,z1),'#8d9196');
 for(let z=z0+.4;z<z1;z+=.6)q.box(f,0,Y(z)+.04,z,W*2-.2,.06,.08,'#6d7176');
 for(const sx of[-1,1]){q.quad(f(sx*W,Y(z0),z0),f(sx*W,Y(z0)+.35,z0),f(sx*W,yT+.35,z1),f(sx*W,yT,z1),'#c8202c');for(let z=z0+1;z<z1;z+=2)q.box(f,sx*(W-.1),0,z,.18,Y(z),.18,'#3a3f44')}
 q.box(f,0,yT-.4,z1-.1,W*2,.45,.25,'#3a3f44');
 // the hauler: chassis, wheels, the jacks under the deck, and the cab out front
 q.box(f,0,.55,-1,2.4,.45,12,'#2a2c2f');for(const z of[-5.5,-4.2,-2.9,3.6])for(const sx of[-1,1])q.box(f,sx*1.15,0,z,.4,1,1,'#1b1b1b');
 for(const sx of[-1,1])q.box(f,sx*1.3,1,z1-1.2,.35,yT-1.2,.35,'#d9a21b');
 q.box(f,0,.4,z1+2.4,2.5,2.9,2.8,'#1f4e8a');q.box(f,0,2.2,z1+3.82,2.2,.8,.05,'#27343c');q.box(f,0,3.3,z1+1.4,2.3,.18,.6,'#c9ced3');for(const sx of[-1,1])q.box(f,sx*1.15,0,z1+2.6,.4,1,1,'#1b1b1b');
 world.add(q.mesh(mat));const cb=L(0,z1+2.4);addOBB(cb[0],cb[1],h,1.3,1.5,g0-1,g0+3.4);
 // drivable surface: climbs from the ground to the lip, then you're airborne
 (window.WALKS=window.WALKS||[]).push((X,Z)=>{const dx=X-R0.x,dz=Z-R0.z,lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<W&&lz>z0&&lz<z1?g0+Y(lz)+.06:-1e9})}
//RAMP_END
// ---- rail bridges: wherever a track dips into water, carry it across on a level steel bridge between the banks
let RB=null;
function railBr(){if(RB)return RB;RB=[];const spans=p=>{const pts=[];for(let i=0;i<p.length-2;i+=2){const d=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]),n=Math.max(1,Math.ceil(d/2));for(let k=0;k<n;k++){const x=p[i]+(p[i+2]-p[i])*k/n,z=p[i+1]+(p[i+3]-p[i+1])*k/n;pts.push([x,z,tri(x,z)])}}
  for(let i=0;i<pts.length;i++){if(pts[i][2]>=.3)continue;let a=i,b=i;while(b+1<pts.length&&pts[b+1][2]<.3)b++;i=b;
   let mL=-9,mR=-9;for(let k=Math.max(0,a-25);k<a;k++)mL=Math.max(mL,pts[k][2]);for(let k=b+1;k<=Math.min(pts.length-1,b+25);k++)mR=Math.max(mR,pts[k][2]);const H=Math.min(mL,mR)-.15;if(H<.8)continue;
   while(a>0&&pts[a][2]<H)a--;while(b<pts.length-1&&pts[b][2]<H)b++;const A=pts[a],B=pts[b];if(Math.hypot(B[0]-A[0],B[1]-A[1])>140)continue;
   const s={ax:A[0],az:A[1],bx:B[0],bz:B[1],ya:A[2],yb:B[2]};if(!RB.some(r=>Math.hypot((r.ax+r.bx)/2-(s.ax+s.bx)/2,(r.az+r.bz)/2-(s.az+s.bz)/2)<4))RB.push(s)}};
 try{for(const p of D.rails)spans(p);spans(D.train)}catch(e){console.warn('railbr',e)}return RB}
function railBrY(x,z){for(const r of railBr()){const[d,t]=segD(x,z,r.ax,r.az,r.bx,r.bz);if(d<3.2&&t>0&&t<1)return lerp(r.ya,r.yb,t)}return-1e9}
function railBrBuild(){const q=new G();for(const r of railBr()){const L=Math.hypot(r.bx-r.ax,r.bz-r.az),h=Math.atan2(r.bx-r.ax,r.bz-r.az),y=(r.ya+r.yb)/2,f=tf((r.ax+r.bx)/2,y,(r.az+r.bz)/2,h);
  q.box(f,0,-1.05,0,3.4,.9,L+1,'#5a5f63');for(const sx of[-1,1]){q.box(f,sx*1.75,-1.1,0,.3,2.2,L+1,'#6b4a32');q.box(f,sx*1.75,1.05,0,.22,.12,L+1,'#6b4a32');for(let z=-L/2;z<=L/2;z+=3)q.box(f,sx*1.75,-.15,z,.18,1.3,.18,'#6b4a32')}
  for(let z=-L/2+6;z<L/2-3;z+=11){const p=f(0,0,z),g0=tri(p[0],p[2]);q.box(tf(p[0],g0-2,p[2],h),0,0,0,2.6,Math.max(.5,y-1.05-g0+2),1.4,'#a5a298')}}
 world.add(q.mesh(mat))}
//RAILBR_END
// ---- mission 2: the Hollow Boys boss's drug deal on Pike Street, down by the river
const RV0={x:-1057.4,z:238.5,hx:-1048.4,hz:231.6};
const RV={on:0,st:'',cars:[],foes:[]};
function rvClear(){for(const c of RV.cars){world.remove(c.m);const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)}for(const f of RV.foes)if(FOES.includes(f))foeRemove(f);RV.on=0;RV.st='';RV.cars=[];RV.foes=[];RV.c=null;RV.b=null;RV.bf=null;RV.far=0}
function rvCar(k,col,x,z,h){const m=carMesh(k,col);world.add(m);const c={k,m,x,z,h,y:ground(x,z),v:0,hp:100,hitT:0,rv:1};place(c);RV.cars.push(c);return c}
function giveKnife(f){f.wpn='knife';const q=new G(),ff=tf(0,0,0,0);q.box(ff,0,-.72,.2,.06,.07,.16,'#2a1e16');q.box(ff,0,-.715,.42,.025,.05,.3,'#cfd3d6');f.m.arm.add(q.mesh(mat));return f}
function bossDress(f){const q=new G(),ff=tf(0,0,0,0);q.box(ff,0,.84,0,.56,.5,.36,'#3b4231');q.box(ff,0,1.2,0,.5,.12,.34,'#3b4231');for(const x of[-.13,.13])q.box(ff,x,.9,.182,.1,.14,.012,'#2a2f23');q.box(ff,0,1.27,.155,.18,.03,.012,'#d4af37');q.box(ff,0,1.19,.158,.05,.07,.01,'#d4af37');
 f.m.o.add(q.mesh(mat));f.m.o.scale.setScalar(1.08);const t=label('Hollow Boys boss','#6d1f2a');t.scale.multiplyScalar(.42);t.position.y=2.45;f.m.o.add(t);return f}
function rvBuild(){rvClear();const n=nearRoad(RV0.x,RV0.z);if(!n)return;const[ax,az,bx,bz]=n[0],dl=Math.hypot(bx-ax,bz-az)||1,dx=(bx-ax)/dl,dz=(bz-az)/dl;
 let nx=-dz,nz=dx;if((RV0.hx-RV0.x)*nx+(RV0.hz-RV0.z)*nz<0){nx=-nx;nz=-nz}const P=(a,s)=>[RV0.x+dx*a+nx*s,RV0.z+dz*a+nz*s],hd=Math.atan2(dx,dz);
 const[cx,cz]=rlP(-2.8,10.9),[bx2,bz2]=rlP(3.4,16);RV.c=rvCar('muscle','#1c1c22',cx,cz,Math.atan2(-RLOT.nx,-RLOT.nz));RV.b=rvCar('suv','#6e7176',bx2,bz2,Math.atan2(RLOT.ux,RLOT.uz));RV.b.buy=1;
 const grp={gang:GANGS[0],yelled:1,mission:1};RV.grp=grp;
{const[x,z]=rlP(.6,14.4),f=addFoe(x,z,{x,z},grp,false);f.st='patrol';f.h=Math.atan2(bx2-x,bz2-z);f.loot=0;giveKnife(bossDress(f));foePlace(f);RV.boss0=f;RV.foes.push(f)}
 for(const[a,sv]of[[-1.6,15.6],[1.4,12.4]]){const[x,z]=rlP(a,sv),f=addFoe(x,z,{x,z},grp,false);f.noCar=1;f.h=hd+Math.PI/2;givePipe(f);foePlace(f);RV.foes.push(f);(RV.thugs=RV.thugs||[]).push(f)}
 RV.thugs=RV.foes.slice(1);RV.on=1;RV.st='wait';RV.far=0}
function rvPath(c,minL,maxL){if(!NAV)navBuild();const s=navNear(c.x,c.z);if(s<0)return 0;for(let t=0;t<120;t++){const a=Math.random()*PI*2,r=minL+Math.random()*(maxL-minL),x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r,nr=nearRoad(x,z);if(!nr||nr[1]>2)continue;
  const g=navNear(x,z);if(g<0||g==s)continue;const p=navPath(s,g);if(!p||p.length<3)continue;c.path=p;c.pi=1;return 1}return 0}
function rvDrive(c,dt){if(!c.path)return;if(c.pi>=c.path.length){if(c.buy){c.gone=1;return}rvPath(c,700,1100);return}
 const n=c.path[c.pi],tx=NAV.P[2*n],tz=NAV.P[2*n+1],dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz),st=c.v*dt;
 if(d<=st){c.x=tx;c.z=tz;c.pi++}else{c.x+=dx/d*st;c.z+=dz/d*st}const want=Math.atan2(dx,dz);c.h+=Math.atan2(Math.sin(want-c.h),Math.cos(want-c.h))*Math.min(1,dt*5)}
function bossRam(o,p){if(RV.st!='flee'||p.hitT>0||p.hp<=0)return;const rel=Math.hypot(Math.sin(o.h)*o.v-Math.sin(p.h)*p.v,Math.cos(o.h)*o.v-Math.cos(p.h)*p.v),dmg=clamp(rel*2,5,30);p.hitT=.5;p.hp=Math.max(0,p.hp-dmg);snd(55,.35,'square',.2);S.shake=Math.min(.5,(S.shake||0)+.2);
 if(p.hp<=0)bossOut();else toast(`Boss’s car: ${Math.round(p.hp)}% left`,1200)}
function bossOut(){const c=RV.c;c.v=0;c.path=null;wreck(c);RV.st='boss';const s=Math.sin(c.h),co=Math.cos(c.h),x=c.x+co*2.2,z=c.z-s*2.2;
 const f=addFoe(x,z,{x,z},RV.grp,false);f.hp=f.max=220;f.dmg=20;f.spd=4.6;f.wind=.5;f.loot=0;f.noCar=1;giveKnife(bossDress(f));f.st='chase';foeBar(f);RV.bf=f;RV.foes.push(f);
 f.onKO=()=>{S.rchain=1;RV.st='done';realSave();hud();snd(990,.2);setTimeout(()=>snd(1320,.25),140);toast('The Hollow Boys boss is done. You took his gold chain. Bring it to The Realist.',4200)};
 toast('His car is wrecked! He’s getting out with a knife.',3000);snd(200,.3,'sawtooth',.06)}
function rvTick(dt){if(REAL.m!=3||S.rchain){if(RV.on&&(RV.st=='done'||REAL.m!=3)&&Math.hypot(S.x-RV0.x,S.z-RV0.z)>300)rvClear();return}
 const d=Math.hypot(S.x-RV0.x,S.z-RV0.z);
 if(!RV.on){if(d<260&&S.mode!='title')rvBuild();return}
 for(const c of RV.cars){c.hitT=Math.max(0,(c.hitT||0)-dt);if(c.path&&!c.gone)rvDrive(c,dt);c.y=ground(c.x,c.z);place(c)}
 if(RV.b&&RV.b.gone){world.remove(RV.b.m);RV.cars.splice(RV.cars.indexOf(RV.b),1);RV.b=null}
 if(RV.st=='wait'){if(d<40&&(S.mode=='walk'||S.mode=='drive')){RV.st='fight';const b=RV.b;b.v=14;rvPath(b,500,900);if(RV.boss0){foeRemove(RV.boss0);RV.foes.splice(RV.foes.indexOf(RV.boss0),1);RV.boss0=null}
   for(const f of RV.thugs)if(f.st!='ko')f.st='chase';toast('Hollow Boys boss: “It’s a setup! Handle him!” He jumps in his car. The buyers peel out.',4200);snd(200,.25,'sawtooth',.06)}
  else if(d>500)rvClear();return}
 if(RV.st=='fight'){if(RV.thugs.every(f=>f.st=='ko')){RV.st='flee';const c=RV.c;c.v=15;rvPath(c,700,1100);toast('The boss is getting away! Chase him down and ram his car until it’s wrecked.',4200);snd(660,.15);setTimeout(()=>snd(880,.2),180)}
  else if(d>500)rvClear();return}
 if(RV.st=='flee'){const c=RV.c,pd=Math.hypot(S.x-c.x,S.z-c.z);c.v=pd<30?18:15;
  // never sit still: if no getaway route was found, keep looking (wider each time) until he has one
  if(!c.path||c.pi>=c.path.length){if(!rvPath(c,700,1100)&&!rvPath(c,300,1500))rvPath(c,120,2000)}RV.far=pd>400?RV.far+dt:0;if(RV.far>10){toast('The boss got away. Head back down to the river. He’ll be back to finish his deal.',4200);rvClear()}return}
 if(RV.st=='boss'){if(Math.hypot(S.x-RV.c.x,S.z-RV.c.z)>500){toast('The boss slipped away. Head back down to the river.',3600);rvClear()}}}
function realTick(dt){try{kpTick();kpDealTick(dt)}catch(e){console.warn('kingpin',e)}rvTick(dt);m45Tick(dt);try{ratTick(dt)}catch(e){console.warn('rat',e)}
 if(!REAL.told&&realReady()&&S.mode!='title'&&performance.now()>15000){REAL.told=1;realSave();toast('The Realist has work for you. Swing by his place on Memorial Street.',5200);snd(660,.15);setTimeout(()=>snd(880,.2),180)}
 {const ab=$('admb');if(ab)ab.style.display=isAdmin()?'':'none'}
 }
// ---- shared clock for crews: the leader's time of day applies to everyone in the crew
// clockSkip: sleeping / napping / waiting. Crew members can't move the clock; the leader's skips go out to the crew with a reason
function clockSkip(t,why){t=((t%24)+24)%24;try{if(crewMember()){const L=leadPeer();toast(`Your crew runs on ${L?clean(nameOf(L)):'your leader'}’s clock. Only they can skip time.`,3200);return false}}catch(e){}
 S.t=t;try{if(crewLeader()){CR.ctw={n:Date.now()%1e9,w:why||'skipped ahead'};MP.lastSent=''}}catch(e){}return true}
let clockFadeEl=null;
function clockFade(fn){if(!clockFadeEl){clockFadeEl=document.createElement('div');clockFadeEl.style.cssText='position:fixed;inset:0;background:#05070c;opacity:0;pointer-events:none;z-index:30;transition:opacity .4s';document.body.append(clockFadeEl)}
 clockFadeEl.style.opacity='1';setTimeout(()=>{fn();setTimeout(()=>{clockFadeEl.style.opacity='0'},150)},420)}
function crewClockTick(dt){if(!crewMember())return;const L=leadPeer();if(!L||!L.presence)return;const pr=L.presence,ct=pr.ct;if(typeof ct!='number')return;
 const d=((ct-S.t)%24+36)%24-12,nm=clean(nameOf(L)),why=pr.cw&&pr.cw.n!==CR.cwN?pr.cw.w:null;if(pr.cw)CR.cwN=pr.cw.n;
 if(Math.abs(d)>.75){if(CR.ctBusy)return;CR.ctBusy=1;const first=!CR.ctSeen;clockFade(()=>{S.t=ct;hud();CR.ctBusy=0;toast(first?`You’re on ${nm}’s clock now. It’s ${clock()}.`:`${nm} ${why||'skipped ahead'}. It’s now ${clock()} for the whole crew.`,3800)})}
 else if(Math.abs(d)>.04)S.t=(S.t+d*Math.min(1,dt*.6)+24)%24;CR.ctSeen=1}
// ---- your crew sees your cop cars and roadblocks (and you see theirs), lights flashing; your car bumps into them like real cars
const GHC=[],GHM=new Map();
function copGhosts(dt){const seen=new Set(),now=performance.now(),lit=(now/180|0)%2;GHC.length=0;
 if(typeof MP!='undefined'&&MP.peers&&(crewOn()||S.mode=='ride'))for(const p of MP.peers.values()){const pr=p.presence;if(!pr||!pr.sid||!Array.isArray(pr.cp)||!(crewHas(p)||(S.mode=='ride'&&S.ride&&S.ride.sid===pr.sid)))continue;seen.add(pr.sid);let L=GHM.get(pr.sid);if(!L){L=[];GHM.set(pr.sid,L)}
  const want=pr.cp.slice(0,8);while(L.length>want.length){const g=L.pop();world.remove(g.m)}while(L.length<want.length){const m=copMesh();world.add(m);L.push({m,k:'sedan',x:want[L.length][0],z:want[L.length][1],h:want[L.length][2],y:0,ghost:1})}
  for(let i=0;i<want.length;i++){const g=L[i],[x,z,h,b]=want[i],k=Math.min(1,dt*8);{const ii=want[i][4]?1:0;if((g.int|0)!=ii){world.remove(g.m);g.m=ii?interceptorMesh():copMesh();world.add(g.m);g.int=ii}}if(Math.hypot(x-g.x,z-g.z)>40){g.x=x;g.z=z;g.h=h}else{g.x+=(x-g.x)*k;g.z+=(z-g.z)*k;g.h+=Math.atan2(Math.sin(h-g.h),Math.cos(h-g.h))*k}g.y=ground(g.x,g.z);place(g);const l=g.m.userData.lights;if(l)l.visible=!!lit||!!b;GHC.push(g)}}
 for(const[sid,L]of GHM)if(!seen.has(sid)){for(const g of L)world.remove(g.m);GHM.delete(sid)}}
//SYNC_END
// ---- visiting other players' houses and lockups: the owner has to be inside, and has to let you in
// private places are separate per owner: two players who own the same house each have their own copy
const PRIV=p=>!!p&&(p=='home'||p=='home2'||p.startsWith('h_')||p=='lockup');
function plKey(){const p=S.place||'';if(!PRIV(p))return p;let me='me';try{me=MP.sid||'me'}catch(e){}return p+'@'+(S.host||me)}
const VIS={req:null,pend:null,seenReq:{}};
const HOUSE_PL={big:'home',small:'h_small',mid:'h_mid',hill:'h_hill',mansion:'h_mansion'};
// players who own this house (or this lockup spot) and are inside it right now
function visitHosts(kind,key){const out=[];try{if(typeof MP=='undefined'||!MP.peers)return out;for(const p of MP.peers.values()){const pr=p.presence,g=pr&&pr.g;if(!g||!pr.sid||g.m!='i'||typeof g.pl!='string')continue;
  if(kind=='house'&&pr.ho===key&&(g.pl==HOUSE_PL[key]+'@'+pr.sid||(key=='big'&&g.pl=='home2@'+pr.sid)))out.push(p);
  if(kind=='lockup'&&(pr.lk|0)===key&&g.pl=='lockup@'+pr.sid)out.push(p)}}catch(e){}return out}
function visitAsk(p,kind,key){if(S.wanted){toast('Not with the sheriff on you. Lose them first.',2400);return}const nm=clean(nameOf(p)),n=Date.now()%1e9;
 VIS.req={n,to:p.presence.sid,k:kind,key,from:MP.sid,at:Date.now()};VIS.pend={n,p,kind,key,nm,at:Date.now()};MP.lastSent='';snd(660,.1);toast(`You knock. Waiting for ${nm} to let you in…`,3000)}
// the door: your own place first, then "Ask to enter …" for each owner who's home
function visitDoor(kind,key,own,ownLabel){const hosts=visitHosts(kind,key);if(!hosts.length)return own;const what=kind=='house'?'house':'lockup';
 const pick=()=>{const B=(t,id,p)=>`<button id="${id}"${p?' class="p"':''} style="display:block;width:100%;margin:6px 0">${t}</button>`;
  $('menub').innerHTML=`<h2>${kind=='house'?HOMES[key].n:lkSpot(key).n}</h2>`+(own?B(ownLabel||own[0],'vo',1):'')+hosts.map((p,i)=>B(`Ask to enter ${clean(nameOf(p))}’s ${what}`,'vh'+i,!own&&i==0)).join('')+B('Never mind','vx');
  if(own)$('vo').onclick=()=>{dlg('menu',false);own[1]()};hosts.forEach((p,i)=>$('vh'+i).onclick=()=>{dlg('menu',false);visitAsk(p,kind,key)});$('vx').onclick=()=>dlg('menu',false);dlg('menu',true)};
 if(!own&&hosts.length==1)return[`Ask to enter ${clean(nameOf(hosts[0]))}’s ${what}`,()=>visitAsk(hosts[0],kind,key)];
 return[own?own[0]:`Ask to enter a ${what}`,pick]}
function lkVisitOffer(){if(S.mode!='walk')return null;for(const s of LKS){if(s.dx==null||Math.hypot(S.x-s.dx,S.z-s.dz)>2.6||S.lockup==s.k)continue;const a=visitDoor('lockup',s.k,null);if(a)return a}return null}
// what the host's lockup looks like, so a guest sees the same stations working
function lkLook(){return{b:(S.lkB||[]).filter(b=>b.l>0).map(b=>b.t),u:S.lkUp,k:S.lockup|0}}
function visitEnter(pr,kind,key,look){S.host=pr.sid;if(kind=='house'){if(key=='big')homeEnter();else liteEnter(key)}
 else{const mb=S.lkB,mu=S.lkUp,ml=S.lockup;try{S.lkB=(look&&Array.isArray(look.b)?look.b:[]).filter(t=>LKT[t]).slice(0,2).map(t=>({t,l:1,d:72,r:0}));S.lkUp=Object.assign({w:0,c:0,m:0,cam:0,guard:0,crew:0},look&&look.u||{});S.lockup=key;lkEnter()}finally{S.lkB=mb;S.lkUp=mu;S.lockup=ml}}
 MP.lastSent='';toast(`You’re in ${clean(pr.n||'their')}’s ${kind=='house'?'house':'lockup'}.`,2600)}
// guests can look around, but not touch the owner's things
const GUEST_NO=/safe|wardrobe|planning board|computer|upstairs|downstairs/i;
function guestFilter(a){if(!S.host||!a)return a;if(/^(Go outside|Leave the lockup)/.test(a[0]))return[a[0],()=>{const was=S.place;a[1]();if(was=='lockup'){const s=lkSpot(VIS.key);if(s&&s.dx!=null){S.x=s.dx;S.z=s.dz;S.y=ground(S.x,S.z);S.yaw=s.r+PI}}S.host=null;MP.lastSent=''}];if(GUEST_NO.test(a[0]))return[a[0],()=>toast('That’s not yours. You’re a guest here.',2000)];return a}
// requests and answers ride along with each player's presence
function visitSend(o){o.ho=OWN||'';o.lk=S.lockup|0;if(VIS.req&&Date.now()-VIS.req.at<45000)o.vq=VIS.req;if(VIS.ans&&Date.now()-VIS.ans.at<45000)o.va=VIS.ans;
 if(VIS.pend&&Date.now()-VIS.pend.at>40000){toast(`${VIS.pend.nm} didn’t answer.`,2400);VIS.pend=null;VIS.req=null}if(!S.place&&S.host){S.host=null}}
function visitRecv(p,pr){const nm=clean(nameOf(p));
 // someone's asking to come in
 if(pr.vq&&pr.vq.to===MP.sid&&!VIS.seenReq[pr.sid+':'+pr.vq.n]){VIS.seenReq[pr.sid+':'+pr.vq.n]=1;const q=pr.vq,mine=q.k=='house'?OWN===q.key&&(S.place==HOUSE_PL[q.key]||(q.key=='big'&&S.place=='home2'))&&!S.host:S.lockup===q.key&&S.place=='lockup'&&!S.host;
  const answer=ok=>{VIS.ans={n:q.n,to:pr.sid,ok:ok?1:0,at:Date.now(),look:q.k=='lockup'&&ok?lkLook():null};MP.lastSent=''};
  if(!mine){answer(0);return}
  if(open){answer(0);toast(`${nm} knocked, but you were busy.`,2600);return}
  $('menub').innerHTML=`<h2>Someone’s at the door</h2><p><b>${nm}</b> wants to come into your ${q.k=='house'?'house':'lockup'}. Let them in?</p><div class="act"><button id="vya" class="p">Let them in</button><button id="vyn">Not now</button></div>`;dlg('menu',true);snd(520,.12);setTimeout(()=>snd(420,.12),180);
  $('vya').onclick=()=>{answer(1);dlg('menu',false);toast(`You let ${nm} in.`,2000)};$('vyn').onclick=()=>{answer(0);dlg('menu',false)};return}
 // the answer to your knock
 const P=VIS.pend;if(P&&pr.va&&pr.va.to===MP.sid&&pr.va.n===P.n&&pr.sid===P.p.presence.sid){VIS.pend=null;VIS.req=null;MP.lastSent='';
  if(!pr.va.ok){toast(`${P.nm} didn’t let you in.`,2600);return}const s=P.kind=='lockup'?lkSpot(P.key):null;
  if(S.mode!='walk'||S.wanted){toast(`${P.nm} let you in, but you’d already left the door.`,2600);return}VIS.key=P.key;visitEnter(pr,P.kind,P.key,pr.va.look)}}
//VISIT_END
// ---- getaway drivers: picking up someone with stars is aiding a fugitive
// once the passenger's cops see who's driving, the driver gets the same stars. While they ride together there's ONE chase,
// run by the driver's game (that's where the car is): the passenger's own cops stand down and they see the driver's instead.
// The cops have to ram the car until it's wrecked before they can arrest anyone; bust the driver and the passengers go down too.
const AID={n:0,seen:{},bz:0,bzSeen:{}};
const copWant=()=>S.wanted+(S.wanted>=3?1:0)+(S.wanted&&bkHot()?2:0); // 1 star: 1 cop, 2: 2, 3: 4
function copAt(x,z,h){const m=copMesh();world.add(m);const c={k:'sedan',m,x,z,y:ground(x,z),h:h||0,v:0,stuck:0,rev:0,cop:1};cops.push(c);place(c);return c}
// keep only the closest cops for one chase; the farther extras peel off
function copTrim(){const want=copWant(),L=cops.filter(c=>!c.block).sort((a,b)=>Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z));for(const c of L.slice(want)){world.remove(c.m);cops.splice(cops.indexOf(c),1)}}
const cpSnap=()=>cops.filter(c=>!c.block).slice(0,8).map(c=>[+c.x.toFixed(1),+c.z.toFixed(1),+c.h.toFixed(2),0]);
function myRiders(){const o=[];try{if(S.mode!='drive'||!MP.peers)return o;for(const p of MP.peers.values()){const g=p.presence&&p.presence.g;if(g&&g.m=='r'&&g.rd===MP.sid)o.push(p)}}catch(e){}return o}
function rideHost(){try{return S.mode=='ride'&&S.ride?peerBySid(S.ride.sid):null}catch(e){return null}}
// the passenger hands the chase to the driver once the driver is wanted too
function rideDelegated(){const h=rideHost();return !!(h&&h.presence&&(h.presence.wn|0)>0&&S.wanted>0)}
function aidSend(o){o.wn=S.wanted|0;o.sr=S.search?1:0;if(!o.cp&&cops.length&&(myRiders().length||S.mode=='ride'))o.cp=cops.slice(0,8).map(c=>[+c.x.toFixed(1),+c.z.toFixed(1),+c.h.toFixed(2),c.block?1:0]);
 if(AID.req&&Date.now()-AID.req.at<20000)o.af=AID.req;if(AID.bz&&Date.now()-AID.bz.at<20000)o.bz=AID.bz}
function aidTick(dt){if(S.mode=='title')return;const h=rideHost();
 if(h&&AID.dl&&Array.isArray(h.presence.cp))AID.lastCp=h.presence.cp.filter(c=>!c[3]);
 // split up: the passenger gets their own copy of the chase, starting from where the driver's cops are
 if(!h&&AID.dl&&S.wanted>0){AID.dl=0;AID.handed=0;const L=(AID.lastCp||[]).slice().sort((a,b)=>Math.hypot(a[0]-S.x,a[1]-S.z)-Math.hypot(b[0]-S.x,b[1]-S.z)).slice(0,copWant());for(const q of L)copAt(q[0],q[1],q[2]);S.spotted=1;S.seen=true;S.lsT=0;S.lkx=S.x;S.lkz=S.z;if(L.length)toast('You split up. The sheriff has a car on you too.',2600)}
 if(h&&rideDelegated()&&!AID.handed&&cops.length){AID.handed=1;AID.req={n:++AID.n,w:S.wanted,to:h.presence.sid,at:Date.now(),cp:cpSnap()};MP.lastSent=''}if(!h)AID.handed=0;
 // passenger: our cops just saw who's driving us -> tell the driver
 if(h&&S.wanted>0&&S.seen&&((h.presence.wn|0)<S.wanted)&&(!AID.req||Date.now()-AID.req.at>4000)){AID.req={n:++AID.n,w:S.wanted,to:h.presence.sid,at:Date.now()};MP.lastSent=''}
 // passenger with a wanted driver: no chase of our own, our stars follow the driver's
 if(h&&AID.dl&&(h.presence.wn|0)==0&&S.wanted>0){AID.dl=0;clearCops();snd(880,.2);toast(`You and ${clean(nameOf(h))} lost the sheriff together.`,3200)}if(!h)AID.dl=0;
 if(S.mode=='drive'&&S.wanted>0&&myRiders().some(p=>(p.presence.wn|0)>0))copTrim();
 if(h&&rideDelegated()){AID.dl=1;if(cops.length){for(const c of cops)world.remove(c.m);cops.length=0}const w=h.presence.wn|0;if(S.wanted!=w){S.wanted=w;hud()}S.search=!!h.presence.sr;S.spotted=1;S.lkx=S.x;S.lkz=S.z;S.lsT=0;S.bust=0;
  if(!AID.told){AID.told=1;toast(`The sheriff saw who’s driving. ${clean(nameOf(h))} is wanted too. One chase now: stay in the car or split up.`,4200)}}else AID.told=0}
function aidRecv(p,pr){const nm=clean(nameOf(p));
 // driver: a passenger's cops saw us driving them
 if(pr.af&&pr.af.to===MP.sid&&!AID.seen[pr.sid+':'+pr.af.n]){AID.seen[pr.sid+':'+pr.af.n]=1;const g=pr.g;if(S.mode=='drive'&&g&&g.m=='r'&&g.rd===MP.sid){const w=Math.max(1,Math.min(4,pr.af.w|0));if(w>S.wanted){S.crimeOther=1;setWanted(w,`You’re driving a fugitive. The sheriff is after you too.`);S.spotted=1;S.seen=true;S.lkx=S.x;S.lkz=S.z;S.lsT=0}
   const cp=Array.isArray(pr.af.cp)?pr.af.cp:Array.isArray(pr.cp)?pr.cp:[];for(const q of cp.slice(0,8))if(!q[3]&&isFinite(q[0]+q[1])&&!cops.some(c=>Math.hypot(c.x-q[0],c.z-q[1])<8))copAt(+q[0],+q[1],+q[2]||0);copTrim()}}
 // passenger: the driver got busted, and so did everyone in the car
 if(pr.bz&&Array.isArray(pr.bz.to)&&pr.bz.to.includes(MP.sid)&&!AID.bzSeen[pr.sid+':'+pr.bz.n]){AID.bzSeen[pr.sid+':'+pr.bz.n]=1;if(S.mode=='ride'&&S.ride&&S.ride.sid===pr.sid&&S.wanted>0){rideOut(true);setTimeout(()=>{toast(`The sheriff pulled ${nm} and everyone in the car.`,3000);arrest()},50)}}}
{const ar=arrest;arrest=function(){try{const rs=myRiders();if(rs.length){AID.bz={n:Date.now()%1e9,to:rs.map(p=>p.presence.sid),at:Date.now()};MP.lastSent=''}}catch(e){}return ar.apply(this,arguments)}}
//AID_END
// ---- inventory: food to eat on the run, doobies, and anything you're carrying for a mission. I on a keyboard, or the button at the top of the Menu
const INV_FOOD=20;
(()=>{const box=document.querySelector('#say .box');if(!box)return;const b=document.createElement('button');b.id='invb';b.type='button';b.textContent='🎒 Inventory';b.style.cssText='display:block;margin:0 0 12px;width:100%;min-height:48px;border-radius:9px;font-weight:800;font-size:16px;background:#2f4a6b;color:#fff';
 b.onclick=()=>{dlg('say',0);invUI()};const h=box.querySelector('h2');(h||box.firstChild).insertAdjacentElement(h?'afterend':'beforebegin',b);
 try{if(!$('sayx').onclick)$('sayx').onclick=()=>dlg('say',0);if(!$('sayf').onsubmit)$('sayf').onsubmit=e=>e.preventDefault()}catch(e){}})();
// ---- controls: tucked into the Menu instead of along the bottom of the screen
(()=>{const h=$('help');if(h)h.style.display='none';const inv=$('invb');if(!inv)return;const b=document.createElement('button');b.id='ctlb';b.type='button';b.textContent='🎮 Controls';b.style.cssText='display:block;margin:0 0 12px;width:100%;min-height:48px;border-radius:9px;font-weight:800;font-size:16px;background:#3d4a2a;color:#fff';b.onclick=()=>{dlg('say',0);controlsUI()};inv.insertAdjacentElement('afterend',b)})();
function controlsUI(tab){tab=tab||(PAD.on?'pad':typeof touch!='undefined'&&touch?'touch':'kb');const T={kb:'Keyboard & mouse',pad:'Controller',touch:'Touch screen'};
 const R=rows=>`<table style="width:100%;border-collapse:collapse;font-size:15px">${rows.map(([k,v])=>`<tr><td style="padding:5px 8px 5px 0;font-weight:800;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:5px 0">${v}</td></tr>`).join('')}</table>`;
 const body={kb:R([['W A S D','Walk / drive'],['Mouse or arrow keys','Look around (click the screen to lock the mouse)'],['Shift','Run'],['Click or J','Punch / attack'],['Right-click or K','Block'],['Q','Switch weapon'],['E','Use, talk, get in'],['G','Get out of a vehicle'],['Space','Handbrake (drift)'],['H','Horn'],['F','Quick-eat'],['I','Inventory'],['C','My cars'],['M','Map'],['P','PvP on / off'],['T','Menu / chat'],['Z','Spot a deckhand (barge job, boat driver)'],['Esc','Close a menu']]),
  pad:R([['Left stick','Walk / steer'],['Right stick','Look around'],['RT','Punch · gas'],['LT','Block · brake / reverse'],['A','Use, talk, get in · pick in menus'],['B','Get out · back out of menus'],['X','Inventory · radio (in a car)'],['Y','Get in'],['RB','Switch weapon · handbrake (drift)'],['LB','Quick-eat · horn'],['L3 (press left stick)','Run'],['R3 (press right stick)','Spot a deckhand (barge job)'],['D-pad','Up map · down my cars · left PvP · right inventory · moves the highlight in menus'],['Menu button','Menu']]),
  touch:R([['Left thumb','Walk / drive (push all the way to run)'],['Right thumb','Look around'],['Action button','Use, talk, get in'],['Punch / Block circles','Fight (on foot)'],['Drift','Handbrake (in a car)'],['Get out','Leave a vehicle'],['Menu','Menu, inventory, controls']])};
 $('menub').innerHTML=`<h2>Controls</h2><div class="act" style="margin-bottom:8px">${Object.keys(T).map(k=>`<button id="ct_${k}"${k==tab?' class="p"':''}>${T[k]}</button>`).join('')}</div>${body[tab]}<div class="act"><button id="ctx" class="p">Done</button></div>`;
 for(const k of Object.keys(T))$('ct_'+k).onclick=()=>controlsUI(k);$('ctx').onclick=()=>dlg('menu',false);dlg('menu',true)}
//CTL_END
function invItems(){const m=[];if(KP.d==1&&KP.spot)m.push(['📦',`Kingpin’s ${(KP_DRUGS[KP.dr]||KP_DRUGS.w)[1]}`,`Take it to the buyer ${KP.spot[2]}.`]);if(S.rdrugs)m.push(['📦',`McGuire’s supply ×${S.rdrugs}`,'Bring it back to The Realist on Memorial Street.']);if(S.rchain)m.push(['⛓️','Hollow Boys boss’s gold chain','Bring it to The Realist.']);
 if(S.evid)m.push(['💼','McGuire’s bag from the evidence locker','A stack of cash and a beat-up ledger. Get it to The Realist.']);try{if(S.place=='pd'&&PDV.key&&!S.evid)m.push(['💳','Police keycard','Opens the evidence cage.'])}catch(e){}
 if(S.hLoot)m.push(['💰',`Village Hall cash bag (${money(S.hLoot)})`,'Get it to the drop.']);if(S.heistCash)m.push(['💰',`Boxcar loot (${money(S.heistCash)})`,'Jump off the train to keep it.']);if(S.hot)m.push(['🔥',`Hot cash (${money(S.hot)})`,'Lose the sheriff to keep it.']);if(S.drugs)m.push(['📦',`Product to sell ×${S.drugs}`,'']);return m}
function invUI(){if(S.mode=='title')return;const draw=()=>{const groups=[];for(let i=0;i<S.bag.length;i++){const b=S.bag[i],g=groups.find(g=>g.n==b[0]);if(g)g.c++;else groups.push({n:b[0],e:b[2],i,c:1})}
  const row=(ico,t,sub,btn)=>`<div class="row" style="align-items:center;gap:10px"><span style="font-size:22px;width:28px;text-align:center">${ico}</span><div style="flex:1;min-width:0"><b>${t}</b>${sub?`<br><span style="opacity:.75;font-size:13px">${sub}</span>`:''}</div>${btn||''}</div>`;
  let h=`<h2>Inventory</h2><p style="opacity:.8">Energy ${Math.round(S.energy)}%${S.bag.length?` · ${S.bag.length}/${INV_FOOD} food`:''}</p><h3 style="margin:12px 0 4px">Food</h3>`;
  h+=groups.length?groups.map(g=>row('🍔',`${g.n}${g.c>1?' ×'+g.c:''}`,`+${g.e} energy`,`<button class="p" data-eat="${g.i}" style="background:#00693e;color:#fff;border-radius:9px;padding:0 18px;min-height:42px;font-weight:800">Eat</button>`)).join(''):'<p style="opacity:.7;margin:4px 0">Nothing. Buy food at a restaurant or store to eat it later.</p>';
  h+=`<h3 style="margin:14px 0 4px">Doobies</h3>`+(S.doob>0?row('🌿',`Doobie ×${S.doob}`,'From Fitz or The Realist.','<button class="p" id="invsmk" style="background:#5b7a2e;color:#fff;border-radius:9px;padding:0 18px;min-height:42px;font-weight:800">Smoke</button>'):'<p style="opacity:.7;margin:4px 0">None. Fitz sells them on McGuire’s corner.</p>');
  h+=`<h3 style="margin:14px 0 4px">Body armor</h3>`+(S.vests>0?row('🦺',`Body armor ×${S.vests}`,S.armor>0?`You’re wearing armor at ${Math.round(S.armor/ARMOR.amount*100)}%. A fresh one replaces it.`:`Soaks up ${ARMOR.amount} damage.`,`<button class="p" id="invarm" style="background:#2a5aa5;color:#fff;border-radius:9px;padding:0 18px;min-height:42px;font-weight:800"${S.armor>=ARMOR.amount?' disabled':''}>${S.armor>=ARMOR.amount?'Wearing':'Put on'}</button>`):'<p style="opacity:.7;margin:4px 0">None. Family Dollar sells it.</p>');
  const mi=invItems();h+=`<h3 style="margin:14px 0 4px">Mission items</h3>`+(mi.length?mi.map(x=>row(x[0],x[1],x[2])).join(''):'<p style="opacity:.7;margin:4px 0">Nothing right now.</p>');
  h+='<div class="act"><button id="invx">Close</button></div>';$('menub').innerHTML=h;
  $('menub').querySelectorAll('[data-eat]').forEach(b=>b.onclick=()=>{eat(+b.dataset.eat);draw()});if($('invsmk'))$('invsmk').onclick=()=>{if(!(S.doob>0))return;S.doob--;realSave();dlg('menu',false);bongHit(70,HIGH.on?'You spark up another doobie. Okay.':'You spark up the doobie. Everything gets a little softer.');hud()};if($('invarm'))$('invarm').onclick=()=>{if(!(S.vests>0)||S.armor>=ARMOR.amount)return;S.vests--;S.armor=ARMOR.amount;gearSave();snd(520,.12);toast('You strap on the body armor.',2000);hud();draw()};$('invx').onclick=()=>dlg('menu',false)};
 draw();dlg('menu',true)}

function realUI(){const first=!realMet(),B=(t,id,p)=>`<button id="${id}"${p?' class="p"':''}>${t}</button>`,show=(h,btns)=>{$('menub').innerHTML=h+`<div class="act">${btns}</div>`;dlg('menu',true)},bye=t=>{show(`<h2>The Realist</h2><p>${t}</p>`,B('Bet','rx',1));$('rx').onclick=()=>dlg('menu',false)};
 if(first&&!(REAL.m>0)&&KP.st<2)return bye('He looks you up and down. “I don’t know you. And I don’t talk business with people I don’t know.”</p><p>“Somebody gotta vouch for you first. Go see Don Klaiber. Kingpin. He’s usually posted up at the Freez-Ett.”');
 const brief=()=>{show(`<h2>The Realist</h2><p>“Real talk. One of my dealers got jumped last night. Hollow Boys, over on Carey Drive. They beat him up and walked off with some of my supply.”</p>
  <p>“Go over there, put every one of them on the ground, and bring my stuff back. And don’t try to flip it at a stash house. Nobody’s buying product with my name on it.”</p>`,B('I got you','ra',1)+B('Not right now','rx'));
  $('ra').onclick=()=>{REAL.m=1;realSave();const h=realH();if(h&&(h.clearedAt||!h.up)){for(const f of h.members)if(FOES.includes(f))foeRemove(f);h.members=[];h.up=false;h.clearedAt=0}dlg('menu',false);snd(660,.12);toast('Hollow Boys house on Carey Drive. It’s marked on your map.',3400)};$('rx').onclick=()=>dlg('menu',false)};
 const brief2=()=>{show(`<h2>The Realist</h2><p>“You remember them Hollow Boys? Their leader’s doing a deal right now down by the river, on Pike Street. Out in the open, like he owns it.”</p>
  <p>“He’s got a knife and he wears a vest, so don’t play with him. Go crash that deal, take him out, and bring me his chain so I know it’s done.”</p>`,B('Say less','ra',1)+B('Not right now','rx'));
  $('ra').onclick=()=>{REAL.m=3;realSave();dlg('menu',false);snd(660,.12);toast('Pike Street, down by the river. The deal is marked on your map.',3400)};$('rx').onclick=()=>dlg('menu',false)};
 if(first){S.realist=1;try{localStorage.gtaRealist='1'}catch(e){}try{cloudSoon()}catch(e){}if(!FIT.own.includes('shiesty'))FIT.own.push('shiesty');fitSave();save();snd(660,.1);
  show(`<h2>${REAL.n}</h2><p>“McGuire. But don’t nobody call me that. Call me The Realist, ’cause I keep it real with everybody.”</p>
  <p>“I seen you moving around town. Hollow Boys packed up and moved over to Carey Drive, so this spot’s mine now, and I got plans for this side of Coal Grove.”</p>
  <p>“Here, take this. You’re gonna want your face covered for the kind of work I do. Run up on a gang without it and somebody’s gonna call the law on you. Wear the shiesty and nobody can say who it was.”</p>
  <p style="font-weight:800;color:#00693e">You got a shiesty mask. Wear it from Accessories or My closet at Wade’s.</p>`,B('What’s the work?','rn',1));$('rn').onclick=brief;return}
 if(REAL.m==0)return brief();
 if(REAL.m==1){const left=LOOT.filter(L=>L.rd).length;
  if(!S.rdrugs)return bye('“Carey Drive. Hollow Boys. Go get my stuff back.”');
  if(left)return bye('“That’s it? I know they had more than that. Some of it’s still laying out on Carey Drive. Go get all of it.”');
  const n=S.rdrugs,pay=n*DRUG_PRICE+150;S.money+=pay;S.rdrugs=0;REAL.m=2;REAL.rt=Date.now()+REAL_CD;REAL.told=0;realSave();save();hud();snd(990,.2);setTimeout(()=>snd(1320,.25),140);
  show(`<h2>The Realist</h2><p>“That’s all of it. You did that clean.”</p><p>“Here’s what it’s worth, ${money(n*DRUG_PRICE)}, plus a ${money(150)} thank-you for my guy.”</p>
  <p>“From now on, hit any gang crib you want: Hollow Boys, Pike Kings, Holmes Crew. Take their product and sell it at any of my safe houses. I put ’em all on your map.”</p>
  <p>“Come see me again soon. I’ll have some more work for you.”</p>
  <p style="font-weight:800;color:#00693e">+${money(pay)}. Safe houses are now on your map.</p>`,B('Bet','rx',1));$('rx').onclick=()=>dlg('menu',false);return}
 if(REAL.m==2){if(!realReady())return bye(['“Nothing yet. Come back and see me soon.”','“I’m still putting something together. Check back with me soon.”'][Math.random()*2|0]);return brief2()}
 if(REAL.m==3){if(!S.rchain)return bye('“Pike Street, down by the river. Bring me that chain.”');
  S.money+=1000;S.rchain=0;S.doob=(S.doob|0)+1;REAL.m=4;REAL.rt=Date.now()+REAL_CD;REAL.told=0;realSave();save();hud();snd(990,.2);setTimeout(()=>snd(1320,.25),140);
  show(`<h2>The Realist</h2><p>He turns the chain over in his hand and laughs. “That’s his, alright. Hollow Boys gonna be lost without him.”</p>
  <p>“Here’s ${money(1000)}. And take this doobie for the road. You earned it.”</p>
  <p>“Come see me again soon. Something else is going on, and I don’t like it.”</p><p style="font-weight:800;color:#00693e">+${money(1000)} and a doobie. Smoke it from the Menu.</p>`,B('Bet','rx',1));$('rx').onclick=()=>dlg('menu',false);return}
if(REAL.m==4){if(!realReady())return bye(['“Nothing yet. Come back and see me soon.”','“Still looking into something. Check back with me soon.”'][Math.random()*2|0]);return ratBrief(show,B)}
 if(REAL.m==5)return ratRealist(show,B,bye);
 if(REAL.m==6){if(!realReady())return bye(['“Nothing yet. Come back and see me soon.”','“I’m working on something. Check back with me soon.”'][Math.random()*2|0]);return m45Brief4(show,B)}
 if(REAL.m==7)return m45Realist4(show,B,bye);
 if(REAL.m==8){if(!realReady())return bye(['“Nothing yet. Come back and see me soon.”','“Still hearing things. Check back with me soon.”'][Math.random()*2|0]);return m45Brief5(show,B)}
 if(REAL.m==9)return m45Realist5(show,B,bye);
 if(REAL.m>=10){const line=['“Keep hitting them cribs. My safe houses will buy whatever you bring.”','“How’s that lockup treating you? Keep it stocked and collect often. Other crews are watching.”','“Stay out of trouble. Or don’t. Just don’t get caught.”'][Math.random()*3|0];show(`<h2>The Realist</h2><p>${line}</p>`,B('Bet','rx',1)+(S.lockup?B('Move my lockup','rmv'):B('Set up my lockup','rmv',1)));$('rx').onclick=()=>dlg('menu',false);$('rmv').onclick=()=>lkChoose(show,B,S.lockup?'<p>“Want it somewhere else? Say the word.”</p>':'<p>“You never picked a spot. Let’s fix that.”</p>');return}
 bye(['“Keep hitting them cribs. My safe houses will buy whatever you bring.”','“Hollow Boys, Pike Kings, Holmes Crew. Doesn’t matter. Their product spends the same at my spots.”','“Stay out of trouble. Or don’t. Just don’t get caught.”','“You wearing that shiesty when you hit them cribs? No mask, somebody calls the cops. Simple as that.”'][Math.random()*4|0])}
// ---- admin tools for testing: only for the signed-in owner account. Rewinding story progress goes through the server, which checks the account itself.
// whether this account is the owner is asked of the server (gta_is_admin), so no email lives in the game's code
const ADM={tp:0,uid:null,asked:null};
function admAsk(){try{const u=CLOUD.user;if(!u){ADM.uid=null;ADM.asked=null;return}if(ADM.asked===u.id)return;ADM.asked=u.id;const sb=getSB();if(!sb)return;
 sb.rpc('gta_is_admin').then(r=>{if(CLOUD.user&&CLOUD.user.id===u.id)ADM.uid=r&&r.data===true?u.id:null},()=>{ADM.asked=null})}catch(e){}}
const isAdmin=()=>{try{admAsk();return !!(CLOUD.user&&ADM.uid===CLOUD.user.id)}catch(e){return false}};
function admTeleport(x,z,label){try{if(S.mode=='in'){try{leave()}catch(e){S.mode='walk';S.place=null;room.visible=false;room.clear();world.visible=sky.visible=sun.visible=hemi.visible=true}}
 if(S.mode=='train'||S.mode=='ride'){S.mode='walk';S.ride=null}
 let X=x,Z=z;for(let i=0;i<12;i++){const q=hit(X,Z,.6,ground(X,Z));if(!q[2])break;[X,Z]=q}
 if(S.mode=='drive'&&S.car){const o=S.car;o.x=X;o.z=Z;o.v=0;o.sl=0;o.w=0;o.y=ground(X,Z);place(o)}
 S.x=X;S.z=Z;S.y=ground(X,Z);dlg('menu',false);toast(`Teleported${label?' to '+label:''}.`,1800);snd(880,.08)}catch(e){console.warn('teleport',e);toast('Couldn’t teleport there.',1800)}}
function admPlaces(){const o=[];const add=(n,x,z)=>{if(x!=null&&isFinite(x))o.push([n,x,z])};
 add('The Realist (Memorial St)',REAL.x+2,REAL.z+2);{const h=realH();if(h)add('Hollow Boys house (Carey Dr)',h.px+10,h.pz)}add('River lot / boss deal',RV0.x-8,RV0.z+4);add('Police station (back door)',PD_BD.x,PD_BD.z-1.5);add('McGuire’s corner',CSPOT.x-3,CSPOT.z-3);for(const s of LKS)if(s.dx!=null)add('Lockup: '+s.n,s.dx,s.dz);
 {const v=ents.find(e=>e.id=='vhall');if(v)add('Village Hall',v.ox,v.oz)}{const v=ents.find(e=>e.id=='desco');if(v)add('DESCO bank (Ironton)',v.ox,v.oz)}{const d=homeDoor&&homeDoor();if(d)add('Your house',d.ox,d.oz)}
 add('Dan Harmon (Family Dollar)',DAN.sx+2,DAN.sz+2);add("Wade's",WADE.x+Math.sin(WADE.r)*-26,WADE.z+Math.cos(WADE.r)*-26);
 for(const s of spots.slice().sort((a,b)=>a.n.localeCompare(b.n)))add(s.n,s.x,s.z);return o}
async function admStory(real,rm,label,kp=2){KP.st=kp;KP.told=0;KP.armed=0;KP.d=0;KP.next=0;KP.n=kp>=2?1:0;try{kpClear()}catch(e){}try{localStorage.removeItem('gtaKPd')}catch(e){}try{localStorage.gtaKP=String(kp)}catch(e){}REAL.m=rm;S.rdrugs=0;S.rchain=0;REAL.rt=0;REAL.told=[2,4,6,8].includes(rm)?1:0;S.evid=0;S.evc=0;S.cornWon=0;try{cornClear();CORN.st=rm==9?'go':''}catch(e){}try{rvClear()}catch(e){}try{RAT.out='';ratClear()}catch(e){}
 if(real){S.realist=1;try{localStorage.gtaRealist='1'}catch(e){}if(!FIT.own.includes('shiesty')){FIT.own.push('shiesty');fitSave()}}
 else{S.realist=0;try{localStorage.removeItem('gtaRealist')}catch(e){}FIT.own=FIT.own.filter(i=>i!='shiesty');if(FIT.wear.face=='shiesty')delete FIT.wear.face;fitSave()}
 {const h=realH();if(h&&rm<=1){for(const f of h.members)if(FOES.includes(f))foeRemove(f);h.members=[];h.up=false;h.clearedAt=0}}
 for(let i=LOOT.length-1;i>=0;i--)if(LOOT[i].rd){world.remove(LOOT[i].m);LOOT.splice(i,1)}
 realSave();hud();let msg=`Story set: ${label}.`;
 try{const sb=getSB();if(sb&&CLOUD.user){const{error}=await sb.rpc('gta_admin_story2',{p_real:real,p_rm:rm,p_kp:kp});if(error)msg+=' (server said no: '+error.message+')';else{CLOUD.last='';msg+=' Saved to your account.'}}}catch(e){msg+=' (couldn’t reach the server)'}
 toast(msg,3200)}
function admUI(){if(!isAdmin()){toast('Admin tools need you signed in as the owner.',2200);return}
 const pl=admPlaces(),B=(id,t,c)=>`<button id="${id}" style="margin:3px;padding:8px 10px;border-radius:8px;font-weight:800;${c||'background:#ece6d4'}">${t}</button>`;
 const stages=[[0,0,'Kingpin: never met (brand-new player)',0],[0,0,'Kingpin: met, needs a weapon',1],[0,0,'Kingpin: sent to The Realist',2],[1,0,'Met, mask given, job 1 not taken'],[1,1,'Job 1 active (Carey Drive)'],[1,2,'Job 1 done, job 2 ready now'],[1,3,'Job 2 active (river deal)'],[1,4,'Job 2 done, job 3 ready now'],[1,5,'Job 3 active (The Rat)'],[1,6,'Job 3 done, job 4 ready now'],[1,7,'Job 4 active (Evidence locker)'],[1,8,'Job 4 done, job 5 ready now'],[1,9,'Job 5 active (Hold the corner)'],[1,10,'Job 5 done']];
 $('menub').innerHTML=`<h2>Admin tools</h2><p style="opacity:.75;margin-top:-6px">Only you see this. Story changes save to your account.</p>
 <h3 style="margin:10px 0 4px">Story: Kingpin, then The Realist</h3><div>${stages.map(([r,m,t,k],i)=>B('as'+i,t,REAL.m==m&&!!realMet()==!!r&&KP.st==(k==null?2:k)?'background:#00693e;color:#fff':'')).join('')}</div>
 <h3 style="margin:10px 0 4px">Teleport</h3><select id="atp" style="width:100%;font:inherit;font-size:16px;padding:10px;border-radius:9px;border:2px solid #c9c2aa">${pl.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('')}</select>
 <div>${B('ago','Go there','background:#2a5aa5;color:#fff')}${B('amap','Tap the map to teleport')}</div>
 <h3 style="margin:10px 0 4px">Player</h3><div>${B('aclr','Clear stars')}${B('aw1','1 star')}${B('aw3','3 stars')}${B('aheal','Full health + energy')}${B('aarm','ADMIN ARMOR (20× health)','background:#2a5aa5;color:#fff')}${B('adoob','+1 doobie')}</div>
 <h3 style="margin:10px 0 4px">Cooldowns</h3><div>${B('acdr','Skip McGuire’s wait')}${B('acdk','Skip Kingpin’s wait')}${B('acdb','Restock DESCO bank')}${B('adjs','Finish DESCO setups')}</div>
 <h3 style="margin:10px 0 4px">World</h3><div>${B('at7','7 AM')}${B('at13','1 PM')}${B('at22','10 PM')}${['clear','rain','storm','snow'].map(w=>B('awx_'+w,w[0].toUpperCase()+w.slice(1))).join('')}${B('awx_auto','Weather: auto')}</div>
 <h3 style="margin:10px 0 4px">Barge (testing)</h3><div>${B('abg1','Start a barge run near me')}${B('abg2','Put me on the barge')}${B('abg3','End the barge run')}${B('abg4','Boat next to me')}</div>
 <h3 style="margin:10px 0 4px">Barge job</h3><div>${B('abh1','Start it (free)')}${B('abh2','Finish all setups')}${B('abh3','Clear it')}${B('abh4','Open the final now (solo OK)')}${B('abh5','End the final')}</div>
 <div class="act"><button id="ax" class="p">Done</button></div>`;
 stages.forEach(([r,m,t,k],i)=>$('as'+i).onclick=async()=>{await admStory(r,m,t,k==null?2:k);admUI()});
 $('ago').onclick=()=>{const p=pl[+$('atp').value];if(p)admTeleport(p[1],p[2],p[0])};
 $('amap').onclick=()=>{ADM.tp=1;dlg('menu',false);mapOpen();toast('Tap anywhere on the map to teleport there.',2600)};
 {const b=$('adjs');if(b)b.onclick=()=>{Object.assign(DJ,{job:1,cs:[1,1,1],st:[1,1,1,1],car:1,steth:1,pos:1});djSave();if(DJC.o&&S.car!==DJC.o){DJC.o.djStash=0}toast('DESCO job: every setup is done. The armored sedan is behind the bank.',2600)}}{const b=$('acdb');if(b)b.onclick=()=>{try{localStorage.removeItem('gtaBank')}catch(e){}if(!BK.rob&&!(BK.out&&BK.loot>0))dsVaultReset();toast('DESCO is restocked. The vault and drawers are full again.',2200)}}{const b=$('aarm');if(b)b.onclick=()=>{S.armor=ADM_ARMOR;S.hp=100;gearSave();save();hud();snd(520,.12);toast(`Admin armor on: ${ADM_ARMOR} points, 20 times your health.`,2400)}}$('aclr').onclick=()=>{clearCops();setWanted(0);S.hw=0;hud();toast('Stars cleared.',1400)};$('aw1').onclick=()=>{setWanted(1,'Admin: 1 star.')};$('aw3').onclick=()=>{setWanted(3,'Admin: 3 stars.')};
 $('aheal').onclick=()=>{S.hp=100;S.energy=100;hud();toast('Healed.',1200)};$('acdr').onclick=()=>{REAL.rt=0;REAL.told=0;realSave();toast('McGuire’s next job is ready now.',1600)};$('acdk').onclick=()=>{KP.next=0;kpSave();toast('Kingpin has work for you now.',1600)};$('adoob').onclick=()=>{S.doob=(S.doob|0)+1;realSave();toast('+1 doobie.',1200)};
 for(const t of[7,13,22])$('at'+t).onclick=()=>{S.t=t;hud();toast('Time set.',1200)};
 for(const w of['clear','rain','storm','snow','auto'])$('awx_'+w).onclick=()=>{window.__wx=w=='auto'?undefined:w;toast(w=='auto'?'Weather back to normal.':'Weather: '+w+'.',1400)};
 $('abg1').onclick=()=>{bargeStart(bargeNearS(S.x,S.z)-160);toast(BG.on?'The barge is coming downriver. It’s on your minimap.':'Couldn’t start the barge.',2600)};$('abg2').onclick=()=>{if(!BG.on)bargeStart(bargeNearS(S.x,S.z)-160);if(S.car)exitCar();const[x,z]=bgWorld(4.75,8);S.mode='walk';S.place=null;S.x=x;S.z=z;S.y=BGD;dlg('menu',false);toast('You’re on the barge.',1600)};$('abg3').onclick=()=>{bargeEnd(true);toast('Barge run ended.',1400)};$('abg4').onclick=()=>{dlg('menu',false);admBoatHere()};$('abh4').onclick=()=>{Object.assign(BH,{job:1,boat:1,sc:[1,1,1],cut:1,hired:1,jam:1,mask:1,bomb:1,armor:1,truck:1,solo:1});bhSave();if(!night())S.t=22.2;heistUI()};$('abh5').onclick=()=>{bfClean();toast('Final ended.',1400)};$('abh1').onclick=()=>{Object.assign(BH,{job:1,boat:0,sc:[0,0,0],cut:0,hired:0,jam:0,mask:0,bomb:0,armor:0,truck:0,last:0});bhSave();toast('Barge job started.',1400)};$('abh2').onclick=()=>{Object.assign(BH,{job:1,boat:1,sc:[1,1,1],cut:1,hired:1,jam:1,mask:1,bomb:1,armor:1,truck:1});bhSave();toast('All barge setups done.',1400)};$('abh3').onclick=()=>{Object.assign(BH,{job:0,boat:0,sc:[0,0,0],cut:0,hired:0,jam:0,mask:0,bomb:0,armor:0,truck:0,last:0});bhSave();toast('Barge job cleared.',1400)};
 $('ax').onclick=()=>dlg('menu',false);dlg('menu',true)}
(()=>{const c=$('mapc');if(c)c.addEventListener('click',e=>{if(!ADM.tp||!isAdmin())return;e.stopImmediatePropagation();ADM.tp=0;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*VW.w+VW.x,z=(e.clientY-r.top)/r.height*VW.h+VW.z;dlg('map',false);admTeleport(x,z,'')},true);
 const m=$('mutes');if(!m)return;const b=document.createElement('button');b.id='admb';b.type='button';b.textContent='Admin tools';b.style.cssText='display:none;margin:10px 0 0;width:100%;min-height:44px;border-radius:9px;font-weight:800;background:#14201a;color:#ffc61a';b.onclick=()=>{dlg('say',0);admUI()};m.insertAdjacentElement('beforebegin',b)})();
// ---- mission 3, "The Rat": follow Ty Combs from his corner to a meet with a deputy behind the Family Dollar, without being seen.
// Then scare him out of town ($800) or bring him to The Realist ($1,500). Getting spotted makes Ty run: catch him or the job resets.
// Progress through the job is kept on this device (gtaRat), and the ending you picked also rides along with the cloud story.
const RAT={st:'',meter:0,lost:0,watch:0,look:0,nextLook:16,losT:0,los:true,out:'',cars:[],ghosts:new Map(),saveT:0};
const RAT_S={x:-209,z:-102},RAT_M={x:-219.5,z:96},RAT_C={x:-213,z:104},RAT_W=[-203,97];
const angD=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// keep a walking spot on the shoulder/sidewalk instead of the road surface
function ratSide(x,z,want,k){if((k|0)<3){const r=ratSide1(x,z,want);if(r[0]!=x||r[1]!=z)return ratSide(r[0],r[1],want,(k|0)+1)}return[x,z]}
function ratSide1(x,z,want){const n=nearRoad(x,z);if(!n||n[1]>=want-.05)return[x,z];const[ax,az,bx,bz]=n[0],[,u]=segD(x,z,ax,az,bx,bz),px=lerp(ax,bx,u),pz=lerp(az,bz,u);let dx=x-px,dz=z-pz,l=Math.hypot(dx,dz);if(l<.01){dx=-(bz-az);dz=bx-ax;l=Math.hypot(dx,dz)||1}return[px+dx/l*want,pz+dz/l*want]}
function ratMesh(){const g=new T.Group();g.add(fitBody({top:'hood_k',shoes:'snk_w',hc:'#1d1612',sk:'#6b4630',drd:1,noLegs:1}));const legs=[];
 for(const x of[-.11,.11]){const p=new T.Group();p.position.set(x,.82,0);const q=new G(),f=tf(0,0,0,0);q.box(f,0,-.82,0,.18,.82,.2,'#1e1f24');q.box(f,0,-.82,.03,.2,.11,.28,'#e9e9e6');q.box(f,0,-.82,.03,.21,.035,.29,'#f4f4f2');p.add(q.mesh(mat));g.add(p);legs.push(p)}
 g.userData.legs=legs;const t=label('Ty','#7a3d00');t.scale.multiplyScalar(.45);t.position.y=2.15;g.add(t);return g}
function ratAnim(g,spd,dt){const L=g.userData.legs;g.userData.ph=(g.userData.ph||0)+dt*spd*3.2;const a=Math.min(.75,spd*.22)*Math.sin(g.userData.ph);if(L){L[0].rotation.x=a;L[1].rotation.x=-a}}
function ratClear(keep){if(RAT.ty)world.remove(RAT.ty);for(const c of RAT.cars)world.remove(c.m);if(RAT.dep)world.remove(RAT.dep);if(RAT.ring)world.remove(RAT.ring);
 if(RAT.proj){world.remove(RAT.proj.m);RAT.proj=null}try{dodgeUI(false)}catch(e){}Object.assign(RAT,{met:false,thT:2.5,st:'',ty:null,cars:[],car:null,dep:null,ring:null,meter:0,lost:0,watch:0,look:0,path:null,pi:0,run:null,trip:0,runT:0,wait:0,walkOff:null});if(!keep)ratStore(true);ratBar()}
function ratStore(wipe){try{if(wipe||REAL.m!=5){localStorage.removeItem('gtaRat');return}localStorage.gtaRat=JSON.stringify({st:RAT.st,pi:RAT.pi|0,out:RAT.out||'',x:+(RAT.x||0).toFixed(1),z:+(RAT.z||0).toFixed(1)})}catch(e){}}
function ratLoad(){try{return JSON.parse(localStorage.gtaRat||'null')}catch(e){return null}}
function ratBar(){let b=$('ratbar');if(!b){b=document.createElement('div');b.id='ratbar';b.style.cssText='position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);z-index:6;width:min(320px,46vw);min-width:220px;background:#fffdf5ee;border-radius:12px;padding:7px 12px 9px;box-shadow:0 3px 12px #0005;font:800 13px Overpass,Arial,sans-serif;color:#14201a;display:none;text-align:center;pointer-events:none';
  b.innerHTML='<div id="ratbt"></div><div style="height:9px;border-radius:5px;background:#ddd5bd;margin-top:5px;overflow:hidden"><div id="ratbf" style="height:100%;width:0;background:#e69b00"></div></div>';document.body.appendChild(b);
  const st=document.createElement('style');st.textContent='@media (orientation:portrait) and (max-width:700px){#ratbar{top:calc(env(safe-area-inset-top) + 126px)!important;left:12px!important;transform:none!important;width:calc(100vw - 154px)!important;min-width:0!important;font-size:12px!important}}';document.head.appendChild(st)}
 const on=REAL.m==5&&['walk','meet','corner'].includes(RAT.st);b.style.display=on?'block':'none';if(!on)return;
 $('ratbt').textContent=S.wanted>0?'Ty won’t move with the sheriff around. Lose your stars.':RAT.st=='meet'?(RAT.watch>0?'Keep watching…':'Get inside the circle where you can see Ty'):RAT.st=='corner'?'Ty is on his corner. Hang back.':RAT.lost>3?`Don’t lose him! ${Math.max(0,15-RAT.lost)|0}s`:'Ty’s suspicion';const f=$('ratbf');f.style.width=Math.min(100,RAT.meter)+'%';f.style.background=RAT.meter>70?'#c8321e':'#e69b00'}
function ratRoute(){if(!NAV)navBuild();const a=navNear(RAT_S.x,RAT_S.z),b=navNear(RAT_M.x,RAT_M.z),p=navPath(a,b)||[],P=NAV.P,pts=[];
 for(const i of p)pts.push(ratSide(P[2*i],P[2*i+1],6));const L=pts[pts.length-1]||[RAT_S.x,RAT_S.z];
 if(losBlocked(L[0],L[1],RAT_M.x,RAT_M.z,ground(RAT_M.x,RAT_M.z)))pts.push(RAT_W);pts.push([RAT_M.x,RAT_M.z]);return pts}
function ratBuild(sv){ratClear(true);RAT.ty=ratMesh();world.add(RAT.ty);RAT.path=ratRoute();{let k=0;for(;k<5&&k<RAT.path.length-2;k++){const n=nearRoad(RAT.path[k][0],RAT.path[k][1]);if(!n||n[1]>=5)break}RAT.start=k}RAT.pi=RAT.start+1;[RAT.x,RAT.z]=RAT.path[RAT.start];RAT.h=RAT.th=0;
 // the deputy's cruiser (solid, in the car collision list) and the deputy standing at it
 const m=copMesh();world.add(m);const c={k:'sedan',m,x:RAT_C.x,z:RAT_C.z,h:Math.atan2(RAT_M.x-RAT_C.x,RAT_M.z-RAT_C.z)+Math.PI/2,y:ground(RAT_C.x,RAT_C.z),v:0,hp:100,rat:1};place(c);RAT.car=c;RAT.cars.push(c);
 const dep=person('#6b5a3a','#2a2018');{const s=Math.sin(c.h),co=Math.cos(c.h);dep.position.set(c.x-co*1.3+s*.4,ground(c.x,c.z),c.z+s*1.3+co*.4)}world.add(dep);RAT.dep=dep;dep.rotation.y=Math.atan2(RAT_M.x-dep.position.x,RAT_M.z-dep.position.z);
 const ring=new T.Mesh(new T.RingGeometry(14.8,15.4,60),new T.MeshBasicMaterial({color:0xffc61a,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(RAT_M.x,ground(RAT_M.x,RAT_M.z)+.12,RAT_M.z);ring.visible=false;world.add(ring);RAT.ring=ring;
 RAT.st='corner';RAT.meter=0;RAT.lost=0;RAT.watch=0;RAT.nextLook=14;RAT.out='';RAT.resume='walk';
 if(sv){if(sv.st=='walk'||sv.st=='corner'){RAT.pi=Math.max(1,Math.min(RAT.path.length-1,sv.pi|0));[RAT.x,RAT.z]=RAT.path[RAT.pi-1]}
  else if(sv.st=='meet'){RAT.pi=RAT.path.length;RAT.x=RAT_M.x;RAT.z=RAT_M.z;RAT.resume='meet'}
  else if(sv.st=='choice'||sv.st=='run'||sv.st=='saw'||sv.st=='bolt'){RAT.x=sv.x||RAT_M.x;RAT.z=sv.z||RAT_M.z;RAT.st=sv.st=='bolt'?'bolt':'choice';RAT.met=true;RAT.wait=sv.st=='bolt'?1:0;ratDepLeave(true)}
  else if(sv.st=='carry'){RAT.st='carry';RAT.x=S.x+1.5;RAT.z=S.z;ratDepLeave(true)}}
 ratPlace();ratStore()}
function ratPlace(){const y=ground(RAT.x,RAT.z);RAT.ty.position.set(RAT.x,y-(RAT.trip>0?.35:0),RAT.z);RAT.ty.rotation.y=RAT.h;RAT.ty.rotation.x=RAT.trip>0?.5:0}
function ratTurn(dt,k){RAT.h+=angD(RAT.th,RAT.h)*Math.min(1,dt*(k||7))}
// step toward a point, sliding around buildings and walls
function ratStep(tx,tz,spd,dt){const dx=tx-RAT.x,dz=tz-RAT.z,d=Math.hypot(dx,dz);if(d<.05)return d;const s=Math.min(d,spd*dt);let nx=RAT.x+dx/d*s,nz=RAT.z+dz/d*s;const q=hit(nx,nz,.35,ground(nx,nz));RAT.x=q[0];RAT.z=q[1];RAT.th=Math.atan2(dx,dz);return d}
function ratFail(msg){toast(msg,4200);snd(200,.3,'sawtooth',.06);ratClear()}
function ratSpotted(msg){RAT.st='run';RAT.run=null;RAT.runT=0;RAT.trip=0;RAT.ring.visible=false;toast(msg||'Ty spotted you! He’s running. Catch him!',3200);snd(660,.15);setTimeout(()=>snd(880,.2),160);ratStore()}
// Ty throws bottles while he runs: dodge (Space / tap) or step aside, or get slowed down for a bit
function ratThrow(){const tx=S.x,tz=S.z,sx=RAT.x,sz=RAT.z,sy=ground(sx,sz)+1.4,ty=ground(tx,tz)+1.2;const q=new G(),f=tf(0,0,0,0);q.box(f,0,-.12,0,.08,.24,.08,'#3f6b2a');q.box(f,0,.12,0,.04,.08,.04,'#2f4f1f');const m=q.mesh(mat);m.position.set(sx,sy,sz);world.add(m);
 RAT.proj={m,sx,sz,sy,tx,tz,ty,t:0,T:.95,dodged:false,px:S.x,pz:S.z,vx:0,vz:0};RAT.th=Math.atan2(tx-sx,tz-sz);snd(300,.08,'square',.05);dodgeUI(true)}
function dodgeUI(on){let b=$('dodgeb');if(!b){b=document.createElement('button');b.id='dodgeb';b.type='button';b.textContent='Dodge!';b.style.cssText='display:none;position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 30%);transform:translateX(-50%);z-index:7;padding:14px 26px;border-radius:999px;font:900 22px Overpass,Arial,sans-serif;background:#ffc61a;color:#14201a;box-shadow:inset 0 0 0 3px #14201a,0 4px 14px #0007';
  const go=e=>{e.preventDefault();e.stopPropagation();ratDodge()};b.addEventListener('pointerdown',go);document.body.appendChild(b);addEventListener('keydown',e=>{if(e.code=='Space'&&RAT.proj&&!RAT.proj.dodged&&S.mode=='walk'){e.preventDefault();ratDodge()}})}
 b.textContent=matchMedia('(pointer:coarse)').matches?'Dodge!':'Dodge! (Space)';b.style.display=on?'block':'none'}
function ratDodge(){const p=RAT.proj;if(!p||p.dodged)return;p.dodged=true;dodgeUI(false);snd(700,.06);const a=Math.atan2(p.tx-p.sx,p.tz-p.sz)+Math.PI/2,s=Math.random()<.5?1:-1;const q=hit(S.x+Math.sin(a)*s*1.4,S.z+Math.cos(a)*s*1.4,.4,S.y);S.x=q[0];S.z=q[1]}
function ratProjTick(dt){const p=RAT.proj;if(!p)return;p.t+=dt;const k=Math.min(1,p.t/p.T);
 // the bottle tracks you for most of its flight, leading where you're running; a late sidestep or the dodge still beats it
 if(dt>0){const a=Math.min(1,dt*8);p.vx+=((S.x-p.px)/dt-p.vx)*a;p.vz+=((S.z-p.pz)/dt-p.vz)*a;p.px=S.x;p.pz=S.z}
 if(!p.dodged&&k<.62&&S.mode=='walk'){const rem=p.T-p.t,sp=Math.hypot(p.vx,p.vz),c=sp>9?9/sp:1;p.tx=S.x+p.vx*c*rem;p.tz=S.z+p.vz*c*rem;p.ty=ground(p.tx,p.tz)+1.2}p.m.position.set(lerp(p.sx,p.tx,k),lerp(p.sy,p.ty,k)+Math.sin(k*Math.PI)*1.6,lerp(p.sz,p.tz,k));p.m.rotation.x+=dt*14;
 if(k>=1){world.remove(p.m);RAT.proj=null;dodgeUI(false);if(!p.dodged&&S.mode=='walk'&&Math.hypot(S.x-p.tx,S.z-p.tz)<1.8){S.slowT=2.6;snd(150,.2,'square',.12);S.shake=Math.min(.5,(S.shake||0)+.25);toast('The bottle smacks you. You’re slowed down!',1600)}else snd(900,.05)}}
function ratRunStep(dt){RAT.runT+=dt;if(RAT.trip>0){RAT.trip-=dt;return}const spd=RAT.runT<10?7:RAT.runT<20?5.6:4.4,away=Math.atan2(RAT.x-S.x,RAT.z-S.z),y0=ground(RAT.x,RAT.z);
 if(!RAT.run||Math.hypot(RAT.run[0]-RAT.x,RAT.run[1]-RAT.z)<4){let best=null;for(const da of[0,.5,-.5,1,-1,1.5,-1.5,2.2,-2.2]){const a=away+da,x=RAT.x+Math.sin(a)*28,z=RAT.z+Math.cos(a)*28;if(ground(x,z)<.5)continue;if(!losBlocked(RAT.x,RAT.z,x,z,y0)){best=[x,z];break}}RAT.run=best||[RAT.x+Math.sin(away)*20,RAT.z+Math.cos(away)*20]}
 const ox=RAT.x,oz=RAT.z;ratStep(RAT.run[0],RAT.run[1],spd,dt);RAT.h=RAT.th;if(ground(RAT.x,RAT.z)<.3){RAT.x=ox;RAT.z=oz;RAT.run=null}
 RAT.rsT=(RAT.rsT||0)+dt;if(RAT.rsT>1){if(Math.hypot(RAT.x-(RAT.rsx??RAT.x+9),RAT.z-(RAT.rsz??RAT.z+9))<1.4){RAT.trip=3;RAT.run=null;toast('Ty trips and goes down. Grab him!',2200)}RAT.rsT=0;RAT.rsx=RAT.x;RAT.rsz=RAT.z}}
function ratOffer(){if(REAL.m!=5||!RAT.ty||S.mode!='walk')return null;const d=Math.hypot(S.x-RAT.x,S.z-RAT.z);
 if(RAT.st=='choice'&&d<4)return['Deal with Ty',ratChoice];
 if((RAT.st=='run'||RAT.st=='bolt')&&d<2.4)return['Grab Ty',()=>{if(RAT.st=='bolt'){RAT.st='carry';toast('You’ve got Ty. He’s coming with you. Take him to The Realist on Memorial Street.',4200);snd(990,.15);ratStore()}else{RAT.st='choice';ratChoice()}}];return null}
function ratChoice(){RAT.st='choice';RAT.ring.visible=false;RAT.th=Math.atan2(S.x-RAT.x,S.z-RAT.z);ratStore();
 $('menub').innerHTML=`<h2>Ty</h2><p>Ty backs up with his hands up. “Bro, bro, it ain’t like that! They were gonna lock me up! I didn’t have a choice!”</p><p>What do you do?</p>
 <div class="act"><button id="rts" style="background:#ece6d4">Tell him to get out of Coal Grove</button><button id="rtb" class="p">Take him to The Realist</button></div>`;
 $('rts').onclick=()=>{dlg('menu',false);ratWalkOff();toast('Ty pulls his hood up and walks off down the street. You won’t see him around here again. Tell The Realist what happened.',4600)};
 $('rtb').onclick=()=>{dlg('menu',false);RAT.st='bolt';RAT.run=null;RAT.runT=0;RAT.wait=0;toast('“Nah, nah, nah!” Ty bolts. Catch him!',3000);snd(660,.15);ratStore()};dlg('menu',true)}
function ratWalkOff(){RAT.st='scared';RAT.out='scare';RAT.run=null;RAT.walkOff=null;if(!NAV)navBuild();const a=navNear(RAT.x,RAT.z);let best=null;for(let t=0;t<40&&!best;t++){const ang=Math.random()*PI*2,x=RAT.x+Math.sin(ang)*320,z=RAT.z+Math.cos(ang)*320,g=navNear(x,z);if(g>=0&&g!=a){const p=navPath(a,g);if(p&&p.length>4)best=p}}
 RAT.walkOff=best?best.map(i=>ratSide(NAV.P[2*i],NAV.P[2*i+1],6)):null;RAT.pi=0;ratStore()}
// the deputy gets in and the cruiser drives off on the roads, then it's gone
function ratDepLeave(now){if(RAT.dep){world.remove(RAT.dep);RAT.dep=null}const c=RAT.car;if(!c)return;if(now){world.remove(c.m);RAT.cars.splice(RAT.cars.indexOf(c),1);RAT.car=null;return}
 c.leaveT=0;c.buy=1;c.pre=losBlocked(c.x,c.z,-198.2,62.8,c.y)?RAT_W.slice():null;c.v=9;rvPath(c,350,600)}
function ratCarTick(dt){const c=RAT.car;if(!c||c.leaveT==null)return;c.leaveT+=dt;if(c.leaveT<1.2)return;
 if(c.pre){const dx=c.pre[0]-c.x,dz=c.pre[1]-c.z,d=Math.hypot(dx,dz);if(d<2)c.pre=null;else{c.x+=dx/d*c.v*dt;c.z+=dz/d*c.v*dt;c.h+=angD(Math.atan2(dx,dz),c.h)*Math.min(1,dt*4)}}
 else if(c.path&&!c.gone){c.v=Math.min(16,c.v+dt*4);rvDrive(c,dt)}c.y=ground(c.x,c.z);place(c);
 if(c.gone||c.leaveT>45||(c.leaveT>8&&Math.hypot(c.x-S.x,c.z-S.z)>220)){world.remove(c.m);RAT.cars.splice(RAT.cars.indexOf(c),1);RAT.car=null}}
function ratTick(dt){ratGhosts(dt);if(S.slowT>0)S.slowT-=dt;ratProjTick(dt);if(REAL.m!=5){if(RAT.st||RAT.ty)ratClear();return}
 if(!RAT.st&&!RAT.ty&&RAT.out!='scare'){const sv=ratLoad();if(sv&&sv.out=='scare'){RAT.out='scare';return}const d0=Math.hypot(S.x-RAT_S.x,S.z-RAT_S.z),near=sv&&sv.st&&sv.st!='corner'?Math.hypot(S.x-(sv.x||RAT_M.x),S.z-(sv.z||RAT_M.z))<300||sv.st=='carry':false;
  if(S.mode!='title'&&(d0<300||near)){ratBuild(sv&&sv.st?sv:null)}ratBar();return}
 if(!RAT.ty){ratBar();return}
 RAT.saveT-=dt;if(RAT.saveT<=0){RAT.saveT=2;ratStore()}ratCarTick(dt);
 const d=Math.hypot(S.x-RAT.x,S.z-RAT.z),heat=S.wanted>0;
 if(RAT.st=='corner'){RAT.th=Math.atan2((RAT.path[RAT.pi]||[RAT.x,RAT.z+1])[0]-RAT.x,(RAT.path[RAT.pi]||[RAT.x,RAT.z+1])[1]-RAT.z);ratTurn(dt);ratAnim(RAT.ty,0,dt);ratPlace();
  if(d<70&&!heat){RAT.st=RAT.resume||'walk';if(RAT.st=='meet'){RAT.met=true;RAT.meetT=0;RAT.ring.visible=true}toast(RAT.st=='meet'?'Ty’s meeting the deputy behind the Family Dollar. Get where you can see them.':'That’s Ty, in the black hoodie with the dreads. Follow him, but keep your distance.',4200);ratStore()}
  else if(d>420)ratClear(true);ratBar();return}
 const watching=RAT.st=='walk'||RAT.st=='meet';
 if(watching){RAT.losT-=dt;if(RAT.losT<=0){RAT.losT=.25;RAT.los=!losBlocked(RAT.x,RAT.z,S.x,S.z,ground(RAT.x,RAT.z))}
  // clipping him with your car blows it
  if(S.mode=='drive'&&S.car&&Math.abs(S.car.v)>3&&d<2.2)return ratSpotted('You clipped Ty with your car! He’s running. Catch him!');
  const fwd=Math.atan2(S.x-RAT.x,S.z-RAT.z),off=Math.abs(angD(fwd,RAT.h)),mt=RAT.st=='meet',facingBack=RAT.look>0&&Math.abs(angD(RAT.h,RAT.th))<.5;let up=0;
  if(d<(mt?7:6))up+=60;else if(!mt&&d<14&&RAT.los)up+=22;if(facingBack&&RAT.los&&d<40&&off<1.2)up+=d<20?(mt?35:50):28;
  RAT.meter=up?Math.min(100,RAT.meter+up*dt):Math.max(0,RAT.meter-14*dt);if(RAT.meter>=100){ratSpotted();ratBar();return}
  if(!heat){RAT.lost=d>70?RAT.lost+dt:Math.max(0,RAT.lost-dt*2);if(RAT.lost>15)return ratFail('You lost Ty. He’s back on his corner. Try again.')}}
 if(RAT.st=='walk'){if(heat){RAT.look=0;ratTurn(dt);ratAnim(RAT.ty,0,dt);ratPlace();ratBar();return}
  RAT.nextLook-=dt;if(RAT.look>0){RAT.look-=dt;if(RAT.look<=0)RAT.th=RAT.h+Math.PI}else if(RAT.nextLook<=0){RAT.look=2.2;RAT.nextLook=15+Math.random()*12;RAT.th=RAT.h+Math.PI}
  let moving=false;if(RAT.look<=0){const w=RAT.path[RAT.pi];if(!w){RAT.st='meet';RAT.met=true;RAT.meetT=0;RAT.ring.visible=true;RAT.th=Math.atan2(RAT.car?RAT.car.x-RAT.x:1,RAT.car?RAT.car.z-RAT.z:0);toast('Ty stops behind the Family Dollar. A deputy is waiting by his cruiser. Get where you can see them.',4600);ratStore()}
   else{if(ratStep(w[0],w[1],3.3,dt)<1.2)RAT.pi++;moving=true}}
  ratTurn(dt,RAT.look>0?5:9);ratAnim(RAT.ty,moving?3.3:0,dt);ratPlace();ratBar();return}
 if(RAT.st=='meet'){if(!heat)RAT.meetT+=dt;RAT.nextLook-=dt;const toCar=RAT.car?Math.atan2(RAT.car.x-RAT.x,RAT.car.z-RAT.z):RAT.h;
  if(RAT.look>0){RAT.look-=dt;if(RAT.look<=0)RAT.th=toCar}else if(RAT.nextLook<=0){RAT.look=2.2;RAT.nextLook=9+Math.random()*8;RAT.th=RAT.h+Math.PI}else RAT.th=toCar;
  // you have to actually see him: inside the circle and nothing in the way
  if(Math.hypot(S.x-RAT_M.x,S.z-RAT_M.z)<15.4&&RAT.los)RAT.watch+=dt;
  if(RAT.watch>=5){RAT.st='saw';RAT.ring.visible=false;ratStore();toast('Ty hands the deputy an envelope and points down the street, toward Memorial. He’s a rat.',4200);snd(330,.25);setTimeout(()=>{if(RAT.st=='saw'){ratDepLeave(false);ratChoice()}},3200)}
  else if(RAT.meetT>45)return ratFail('The deputy drove off before you saw anything. Ty’s back on his corner. Try again.');
  ratTurn(dt,5);ratAnim(RAT.ty,0,dt);ratPlace();ratBar();return}
 if(RAT.st=='saw'||RAT.st=='choice'){if(RAT.st=='choice')RAT.th=Math.atan2(S.x-RAT.x,S.z-RAT.z);ratTurn(dt);ratAnim(RAT.ty,0,dt);ratPlace();ratBar();return}
 if(RAT.st=='run'||RAT.st=='bolt'){if(RAT.wait){if(d<25)RAT.wait=0;else{ratAnim(RAT.ty,0,dt);ratPlace();return}}ratRunStep(dt);RAT.thT=(RAT.thT??2.5)-dt;if(RAT.thT<=0&&!RAT.proj&&RAT.trip<=0&&S.mode=='walk'&&d>4&&d<24){RAT.thT=3+Math.random()*2.5;ratThrow()}ratAnim(RAT.ty,RAT.trip>0?0:5,dt);ratPlace();
  RAT.lost=d>90?RAT.lost+dt:0;if(RAT.lost>6)return ratFail('Ty got away. He’ll be back on his corner. Try again.');ratBar();return}
 if(RAT.st=='scared'){let moving=false;const w=RAT.walkOff&&RAT.walkOff[RAT.pi];if(w){if(ratStep(w[0],w[1],1.9,dt)<1.2)RAT.pi++;moving=true}ratTurn(dt);ratAnim(RAT.ty,moving?1.9:0,dt);ratPlace();
  if(!w||d>140){world.remove(RAT.ty);RAT.ty=null;RAT.st='';ratStore()}ratBar();return}
 if(RAT.st=='carry'){const inV=S.mode=='drive'||S.mode=='ride';RAT.ty.visible=!inV&&S.mode!='in';let moving=false;
  if(inV){RAT.x=S.x;RAT.z=S.z}else if(S.mode=='walk'){const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw),dx=RAT.x-S.x,dz=RAT.z-S.z,behind=(dx*fx+dz*fz)<0;
   if(d>14&&behind){RAT.x=S.x-fx*2;RAT.z=S.z-fz*2;const q=hit(RAT.x,RAT.z,.35,ground(RAT.x,RAT.z));RAT.x=q[0];RAT.z=q[1]}else if(d>1.9){ratStep(S.x,S.z,d>6?6.5:4,dt);moving=true}}
  ratTurn(dt);ratAnim(RAT.ty,moving?4:0,dt);ratPlace();if(d>150&&S.mode!='in')return ratFail('Ty slipped away while you were busy. He’s back on his corner.');ratBar();return}
 ratBar()}
// what crew members see: a copy of Ty wherever the player running the job has him
function ratNet(){if(!RAT.ty||!RAT.ty.visible||REAL.m!=5)return null;try{if(!crewOn())return null}catch(e){return null}return[+RAT.x.toFixed(1),+RAT.z.toFixed(1),+RAT.h.toFixed(2),['walk','scared','carry'].includes(RAT.st)?1:['run','bolt'].includes(RAT.st)?2:0]}
function ratGhosts(dt){if(typeof MP=='undefined'||!MP.peers)return;const seen=new Set();
 for(const p of MP.peers.values()){const t=p.presence&&p.presence.ty,sid=p.presence&&p.presence.sid;let ok=false;try{ok=!!t&&crewHas(p)}catch(e){}if(!ok||!sid)continue;seen.add(sid);
  let g=RAT.ghosts.get(sid);if(!g){g=ratMesh();g.position.set(t[0],ground(t[0],t[1]),t[1]);world.add(g);RAT.ghosts.set(sid,g)}
  const k=Math.min(1,dt*6);g.position.x+=(t[0]-g.position.x)*k;g.position.z+=(t[1]-g.position.z)*k;g.position.y=ground(g.position.x,g.position.z);g.rotation.y+=angD(t[2],g.rotation.y)*k;ratAnim(g,t[3]==2?5:t[3]==1?1.8:0,dt)}
 for(const[sid,g]of RAT.ghosts)if(!seen.has(sid)){world.remove(g);RAT.ghosts.delete(sid)}}
function ratCloud(rd){if(REAL.m!=5)return;if(rd==1&&RAT.out!='scare'){ratClear(true);RAT.out='scare';ratStore()}else if(rd==2&&RAT.st!='carry'){try{localStorage.gtaRat=JSON.stringify({st:'carry',pi:0,out:'',x:S.x,z:S.z})}catch(e){}ratClear(true)}}
const ratRd=()=>RAT.out=='scare'?1:RAT.st=='carry'?2:0;
function ratMarks(){const o='#ff8a00',gold='#ffb000';if(RAT.st=='carry'||RAT.out=='scare')return[[REAL.x,REAL.z,'The Realist',gold]];if(RAT.ty&&RAT.st)return[[RAT.x,RAT.z,'Ty',RAT.st=='run'||RAT.st=='bolt'?'#e2412f':o]];const sv=ratLoad();if(sv&&sv.st&&sv.st!='corner'&&sv.st!='walk')return[[sv.x||RAT_M.x,sv.z||RAT_M.z,'Ty',o]];return[[RAT_S.x,RAT_S.z,'Ty’s corner',gold]]}
function ratBrief(show,B){show(`<h2>The Realist</h2><p>“Something ain’t right. The sheriff’s been one step ahead of me all week. He knew where my spots were before I did.”</p>
 <p>“Ty, one of my corner boys. Dreads, black hoodie, always on his phone. He’s been acting funny. Follow him. Don’t let him see you. If he’s talking to the law, I want to know.”</p>`,B('I’ll find out','ra',1)+B('Not right now','rx'));
 $('ra').onclick=()=>{REAL.m=5;RAT.out='';ratClear();realSave();dlg('menu',false);snd(660,.12);toast('Ty’s corner is marked on your map. Follow him from a distance.',3400)};$('rx').onclick=()=>dlg('menu',false)}
function ratRealist(show,B,bye){const done=(pay,html)=>{S.money+=pay;REAL.m=6;REAL.rt=Date.now()+REAL_CD;REAL.told=0;RAT.out='';ratClear();realSave();save();hud();snd(990,.2);setTimeout(()=>snd(1320,.25),140);show(html+`<p style="font-weight:800;color:#00693e">+${money(pay)}</p>`,B('Bet','rx',1));$('rx').onclick=()=>dlg('menu',false)};
 if(RAT.st=='carry')return done(1500,`<h2>The Realist</h2><p>He looks at Ty for a long time. Ty won’t look back at him.</p><p>“Ty. After everything.” He shakes his head. “Leave him with me. You did good. Real good.”</p><p>“Here’s ${money(1500)}. Loyalty pays around here.”</p>`);
 if(RAT.out=='scare')return done(800,`<h2>The Realist</h2><p>“You let him walk?” He laughs, but not like it’s funny. “That’s soft. Real soft.”</p><p>“He’s gone, though, so I’ll take it. Here’s ${money(800)}. Next time, you bring ’em to me.”</p>`);
 bye('“Ty. Stay on him and don’t let him see you. I need to know who he’s talking to.”')}
// basketball hoops on the courts by the high school: rim over each circle, pole behind the baseline, facing the court
const HOOPS=[[184.4,.6,183.7,-15.3],[195.3,1.2,195.1,-15.6]];
function hoopsBuild(){const rimM=new T.MeshLambertMaterial({color:0xe2571f}),netM=new T.LineBasicMaterial({color:0xf2f2f2});
 for(const[ax,az,bx,bz]of HOOPS)for(const[hx,hz,ox,oz]of[[ax,az,bx,bz],[bx,bz,ax,az]]){const dx=ox-hx,dz=oz-hz,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,r=Math.atan2(ux,uz),y=ground(hx,hz);
  const q=new G(),f=tf(hx,y,hz,r);q.box(f,0,0,-1.55,.16,3.2,.16,'#5b6066');q.box(f,0,3.05,-1.1,.12,.12,.95,'#5b6066');q.box(f,0,-.3,-1.55,.5,.3,.5,'#9a9a96');
  q.box(f,0,2.9,-.62,1.8,1.05,.05,'#f4f4f2');for(const[x,yy,w,h]of[[0,3.12,.6,.04],[0,3.56,.6,.04],[-.29,3.12,.04,.48],[.29,3.12,.04,.48]])q.box(f,x,yy,-.59,w,h,.02,'#c8202a');for(const[x,yy,w,h]of[[0,2.9,1.8,.05],[0,3.9,1.8,.05],[-.88,2.9,.05,1.05],[.88,2.9,.05,1.05]])q.box(f,x,yy,-.585,w,h,.02,'#2a2a2a');
  q.box(f,0,3.02,-.46,.18,.04,.3,'#e2571f');world.add(q.mesh(mat));
  const rim=new T.Mesh(new T.TorusGeometry(.23,.018,6,20),rimM);rim.rotation.x=-PI/2;const rp=f(0,3.05,-.08);rim.position.set(rp[0],rp[1],rp[2]);world.add(rim);
  const pts=[];for(let k=0;k<10;k++){const a=k/10*PI*2,a2=a+PI/10;const top=f(Math.sin(a)*.23,3.05,-.08+Math.cos(a)*.23),bot=f(Math.sin(a2)*.15,2.62,-.08+Math.cos(a2)*.15);pts.push(new T.Vector3(...top),new T.Vector3(...bot))}
  world.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),netM));
  const pp=f(0,0,-1.55);addOBB(pp[0],pp[2],r,.12,.12,y-1,y+3.3)}}
// ---- McGuire jobs 4 and 5: "Evidence Locker" (the police station on Hamilton Street) and "Hold the Corner" (Lane & Memorial)
// REAL.m 6 = job 3 done (cooldown), 7 = evidence locker active, 8 = done (cooldown), 9 = hold the corner active, 10 = done
// S.evid = carrying McGuire's bag from the evidence locker (S.evc = nobody saw you), S.cornWon = held the corner, waiting on pay
const PD={cx:344,cz:-62,w:34,d:14,y:0},PD_BD={x:352,z:-70.4},PD_FD={x:344,z:-51.4};
const PDV={g:[],key:0,open:0,alarm:0,t:0,cdet:0,det:0,ring:0,cage:null,camG:null,cone:null,ex:0};
// the station: a stone-and-brick courthouse with a columned front on Hamilton Street, staff door out back by the park
function pdBuild(){const{cx,cz,w,d}=PD;let y0=-1e9;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]])y0=Math.max(y0,ground(cx+a*w/2,cz+b*d/2));PD.y=y0;
 const q=new G(),f=tf(cx,y0,cz,0),brick='#97543f',stone='#cfc7b6',trim='#ebe5d6',glass='#2b3846';
 q.box(f,0,-3,0,w,10.4,d,brick);q.box(f,0,-3,0,w+.3,3.7,d+.3,stone);q.box(f,0,3.55,0,w+.2,.3,d+.2,stone);q.box(f,0,7.2,0,w+.6,.5,d+.6,trim);q.box(f,0,7.7,0,w-1,.35,d-1,'#55575a');
 // windows, two floors, all four sides (gaps for the portico and the back door)
 const win=(x,y,z,face)=>{const fw=face=='x'?.1:1.3,fd=face=='x'?1.3:.1;q.box(f,x,y,z,fw,1.9,fd,glass);q.box(f,x,y-.12,z,face=='x'?.2:1.6,.12,face=='x'?1.6:.2,trim);q.box(f,x,y+1.9,z,face=='x'?.18:1.5,.18,face=='x'?1.5:.18,trim)};
 for(const x of[-15,-12,-9,-6.5,6.5,9,12,15])for(const y of[1.1,4.4]){win(x,y,d/2+.05,'z');if(!(y<2&&Math.abs(x-8)<1.6))win(x,y,-d/2-.05,'z')}
 for(const z of[-4,0,4])for(const y of[1.1,4.4]){win(-w/2-.05,y,z,'x');win(w/2+.05,y,z,'x')}
 // columned portico with steps and a pediment
 q.box(f,0,-3,8.3,10.6,3.3,2.6,stone);q.box(f,0,-3,9.9,10.6,3.05,.8,stone);q.box(f,0,-3,10.6,10.6,2.85,.7,stone);
 for(const x of[-4.2,-1.45,1.45,4.2]){q.box(f,x,.3,8.9,.6,6.1,.6,trim);q.box(f,x,.3,8.9,.8,.25,.8,trim);q.box(f,x,6.15,8.9,.85,.3,.85,trim)}
 q.box(f,0,6.45,8.3,11,.75,2.6,trim);q.tri(f(-5.6,7.2,9.6),f(5.6,7.2,9.6),f(0,9.1,9.6),trim);q.tri(f(5.6,7.2,7),f(-5.6,7.2,7),f(0,9.1,7),trim);
 q.quad(f(-5.8,7.15,9.7),f(-5.8,7.15,6.9),f(0,9.2,6.9),f(0,9.2,9.7),'#6a6c70');q.quad(f(0,9.2,9.7),f(0,9.2,6.9),f(5.8,7.15,6.9),f(5.8,7.15,9.7),'#6a6c70');
 // front doors (locked at night) with blue lamps
 q.box(f,0,.25,d/2+.04,2.6,3.1,.1,trim);for(const s of[-1,1]){q.box(f,s*.6,.3,d/2+.08,1.1,2.8,.08,'#3a281b');q.box(f,s*.6,1.5,d/2+.13,.7,1.1,.02,'#7fa3bd');q.box(f,s*.12,1.3,d/2+.14,.05,.3,.05,'#d4bd72')}
 for(const s of[-1,1]){q.box(f,s*1.75,2.3,d/2+.12,.34,.5,.22,'#2f6fe0');q.box(f,s*1.75,2.8,d/2+.12,.2,.1,.15,'#1b1b1d')}
 // flagpole and a flag
 q.box(f,-8,-.2,d/2+5,.14,9.4,.14,'#c8ccd0');q.box(f,-7.25,7.6,d/2+5,1.4,.9,.05,'#b3202a');for(const y of[7.75,8.05,8.35])q.box(f,-7.25,y,d/2+5.03,1.4,.13,.02,'#f4f2ec');q.box(f,-7.62,8.0,d/2+5.06,.66,.5,.02,'#24345e');
 // staff door out back, a light and a dumpster
 q.box(f,8,-.3,-d/2-1.2,3,.3,2.4,'#a5a198');q.box(f,8,0,-d/2-.05,1.4,2.5,.12,'#8f949a');q.box(f,8,0,-d/2-.1,1.12,2.25,.06,'#59616a');q.box(f,7.65,1.1,-d/2-.15,.06,.2,.06,'#cfd3d6');q.box(f,8,2.75,-d/2-.18,.4,.22,.25,'#f5e7a3');
 q.box(f,12.5,0,-d/2-1.6,2.2,1.3,1.3,'#2f5f3a');q.box(f,12.5,1.3,-d/2-1.6,2.3,.1,1.4,'#244a2d');
 world.add(q.mesh(mat));
 {const p=f(0,6.62,9.62);sign(world,'COAL GROVE POLICE',p[0],p[1],p[2],0,7.4,.62,{bg:'#ebe5d6',fg:'#1e2a4a'})}
 {const p=f(-11,6.1,d/2+.12);sign(world,'COURTHOUSE',p[0],p[1],p[2],0,5.6,.62,{bg:'#ebe5d6',fg:'#3a281b'})}
 {const p=f(11,6.1,d/2+.12);sign(world,'POLICE DEPT.',p[0],p[1],p[2],0,5.6,.62,{bg:'#ebe5d6',fg:'#1e2a4a'})}
 {const p=f(8,2.95,-d/2-.2);sign(world,'STAFF ONLY',p[0],p[1],p[2],PI,1.5,.32,{bg:'#b3202a',fg:'#fff'})}
 addOBB(cx,cz,0,w/2,d/2,y0-3,y0+9.5);for(const x of[-4.2,-1.45,1.45,4.2])addOBB(cx+x,cz+8.9,0,.3,.3,y0-1,y0+6);addOBB(cx+12.5,cz-d/2-1.6,0,1.1,.65,y0-1,y0+1.4);addOBB(cx-8,cz+d/2+5,0,.1,.1,y0-1,y0+9);
 // a cruiser parked on the west side
 try{const m=copMesh(),x=cx-w/2-4.5,z=cz+2,y=ground(x,z);m.position.set(x,y+.06,z);m.rotation.y=PI;world.add(m);addOBB(x,z,PI,1,2.4,y-2,y+2)}catch(e){}}
// no house to sleep in yet? let the player lie low behind the station until the night shift
function pdWaitUI(){if(S.wanted){toast('Not with the sheriff on you. Lose them first.',2600);return}
 $('menub').innerHTML=`<h2>Back door</h2><p>It’s ${clock()}. The station’s full of officers right now. They thin out after 10 PM.</p><div class="act"><button id="pw1" class="p">Wait until 10 PM</button><button id="pw2">Never mind</button></div>`;
 $('pw1').onclick=()=>{if(S.wanted){dlg('menu',false);return}if(!clockSkip(22,'waited until 10 PM')){dlg('menu',false);return}dlg('menu',false);snd(330,.3);hud();toast('You lie low behind the station until the night shift. It’s 10 PM. Pick the lock.',3600)};$('pw2').onclick=()=>dlg('menu',false);dlg('menu',true)}
function pdOffer(){if(S.mode!='walk')return null;
 if(Math.hypot(S.x-PD_FD.x,S.z-PD_FD.z)<2.6)return['Try the front door',()=>toast(night()?'Locked. A sign says the front desk closes at 10 PM.':'“Coal Grove Police. Can I help you?” You keep walking.',2600)];
 if(Math.hypot(S.x-PD_BD.x,S.z-PD_BD.z)>2.4)return null;
 if(REAL.m!=7||S.evid)return['Try the back door',()=>toast('Staff only. It’s locked.',2000)];
 return['Pick the back door lock',()=>{if(!night()){pdWaitUI();return}if(S.wanted){toast('Not with the sheriff on you. Lose them first.',2600);return}
  lockpickUI(pdEnter)}]}
// inside: rear hallway (back door), sergeant's office, squad room with the holding cell, front lobby, evidence room behind a cage
const PDW=[[-9,3,-6.8,3],[-5.2,3,4.2,3],[5.8,3,9,3],[-3,3,-3,-.2],[-3,-1.8,-3,-3],[-9,-3,-.8,-3],[.8,-3,9,-3],[-2,-3,-2,-4.2],[-2,-5.8,-2,-7]];
const PDBARS=[[6,0,9,0],[6,0,6,-3]],PDCAGE=[-2,-4.2,-2,-5.8];
// officer 1 starts at the far east end of the back hallway and sweeps it past the back door, so the player has a few seconds to slip out of the hall before he gets there
const PDPATH=[[[8.2,5.2],[1.2,5.0],[-4,5.1],[-6,4.1],[-6,2.2],[-6.4,1.4],[-6.2,-.4],[-3,-1],[1,.1],[5,1.6],[5,4.3]],[[4.5,-5.95],[1.2,-5.6],[0,-2.1],[2.8,-.5],[0,-2.1],[1.2,-5.6]]];
const PDWAIT=[[2.2,1.8,0,0,0,3.2,0,0,1.4,0,0],[2.8,.6,0,1.6,0,.6]];
function segX(a,b,c,d2,p,q,r,s){const den=(c-a)*(s-q)-(d2-b)*(r-p);if(Math.abs(den)<1e-9)return false;const t=((p-a)*(s-q)-(q-b)*(r-p))/den,u=((p-a)*(d2-b)-(q-b)*(c-a))/den;return t>0&&t<1&&u>0&&u<1}
function pdBlocked(ax,az,bx,bz){for(const w of PDW)if(segX(ax,az,bx,bz,w[0],w[1],w[2],w[3]))return true;return false}
function pdObs(){const o=[];// wall pieces overlap a little at their ends, so there's no seam to squeeze through where two meet (like the cage door and the wall beside it)
 const seg=(w)=>{const x=(w[0]+w[2])/2,z=(w[1]+w[3])/2;o.push(w[0]==w[2]?[x,z,.14,Math.abs(w[3]-w[1])/2+.2]:[x,z,Math.abs(w[2]-w[0])/2+.2,.14])};for(const w of PDW)seg(w);for(const w of PDBARS)seg(w);if(!PDV.open)seg(PDCAGE);
 for(const b of PDV.furn)o.push(b);return o}
function pdEnter(){S.place='pd';S.mode='in';room.clear();const w=18,d=14,Hh=3.1,q=new G(),f=tf(0,0,0,0),furn=[],ob=(x,z,hw,hd)=>furn.push([x,z,hw,hd]);
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){const x=-w/2+i,z=-d/2+j;q.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],(i+j)%2?'#8d9096':'#9ea1a6');q.quad([x,Hh,z],[x+1,Hh,z],[x+1,Hh,z+1],[x,Hh,z+1],'#d8d8d2')}
 const wall='#c9cdbf',wc='#b9bdb0';q.box(f,0,0,-d/2-.1,w,Hh,.2,wall);q.box(f,0,0,d/2+.1,w,Hh,.2,wall);q.box(f,-w/2-.1,0,0,.2,Hh,d,wall);q.box(f,w/2+.1,0,0,.2,Hh,d,wall);
 for(const s of PDW){const x=(s[0]+s[2])/2,z=(s[1]+s[3])/2;s[0]==s[2]?q.box(f,x,0,z,.16,Hh,Math.abs(s[3]-s[1]),wc):q.box(f,x,0,z,Math.abs(s[2]-s[0]),Hh,.16,wc)}
 // headers over the doorways
 for(const[x,z,a]of[[-6,3,0],[5,3,0],[0,-3,0],[-3,-1,1]])a?q.box(f,x,2.3,z,.16,Hh-2.3,1.6,wc):q.box(f,x,2.3,z,1.6,Hh-2.3,.16,wc);
 // back door and the locked front doors
 q.box(f,0,0,d/2-.04,1.2,2.3,.08,'#59616a');q.box(f,4,0,-d/2+.04,2.2,2.5,.08,'#3a281b');q.box(f,4,1.3,-d/2+.08,1.6,.8,.02,'#1b2633');
 // holding cell bars
 for(let x=6;x<=9;x+=.3)q.box(f,x,0,0,.05,Hh,.05,'#444');for(let z=0;z>=-3;z-=.3)q.box(f,6,0,z,.05,Hh,.05,'#444');q.box(f,8,0,-2.4,1.6,.45,.6,'#6b6f75');
 {const p=person('#d9822b','#6b4a2a');p.position.set(7.8,0,-1.6);p.rotation.y=-.6;room.add(p);PDV.inm=p}
 // evidence cage door (opens with the keycard)
 const cg=new G(),cf=tf(0,0,0,0);for(let z=-4.2;z>=-5.8;z-=.25)cg.box(cf,-2,0,z,.05,2.6,.05,'#5d6168');cg.box(cf,-2,1.1,-5,.06,.08,1.6,'#5d6168');cg.box(cf,-2,2.5,-5,.06,.08,1.6,'#5d6168');cg.box(cf,-1.95,1.1,-4.4,.08,.14,.1,'#c9a227');const cage=cg.mesh(mat);room.add(cage);PDV.cage=cage;
 // sergeant's office: desk with the keycard, cabinets, a flag
 q.box(f,-7,0,-1.4,1.8,.76,.9,'#6b4a33');q.box(f,-7,.76,-1.4,1.9,.05,.95,'#4a3424');q.box(f,-7.3,.81,-1.5,.5,.32,.05,'#1d2733');ob(-7,-1.4,.95,.5);
 const kc=new G(),kf=tf(0,0,0,0);kc.box(kf,-6.4,.82,-1.25,.22,.02,.14,'#f2f2f2');kc.box(kf,-6.4,.835,-1.25,.08,.01,.1,'#2f6fe0');const key=kc.mesh(mat);room.add(key);PDV.keyM=key;
 for(let i=0;i<3;i++){q.box(f,-8.65,0,1.9-i*.65,.6,1.35,.6,'#7d8288');ob(-8.65,1.9-i*.65,.32,.32)}q.box(f,-3.4,0,-2.6,.06,2.3,.06,'#c9a227');q.box(f,-3.35,1.6,-2.6,.04,.55,.32,'#24345e');
 // squad room desks, a coffee station, a whiteboard
 for(const[x,z]of[[-.6,1.2],[2.4,1.2],[2.6,-1.7]]){q.box(f,x,0,z,1.6,.75,.8,'#5d6b78');q.box(f,x,.75,z,1.7,.05,.85,'#3f4a55');q.box(f,x+.3,.8,z-.1,.5,.33,.05,'#1d2733');ob(x,z,.85,.45)}
 q.box(f,4.6,0,2.55,1.2,.95,.5,'#4a3424');q.box(f,4.4,.95,2.6,.3,.4,.3,'#222');ob(4.6,2.55,.6,.28);q.box(f,-2.85,1,1.4,.06,1.1,1.8,'#f4f4f0');
 // front lobby: front desk, bench
 q.box(f,4.5,0,-5,3,1.05,.7,'#6b4a33');q.box(f,4.5,1.05,-5,3.1,.05,.8,'#d8d2c4');ob(4.5,-5,1.55,.4);q.box(f,7.6,0,-6.55,2,.45,.55,'#2f4a6b');ob(7.6,-6.55,1,.3);
 // evidence room: shelves of boxes, the locker
 for(let i=0;i<3;i++){q.box(f,-8.6,0,-3.8-i*1,.7,2.2,.9,'#6d6f73');for(const y of[.5,1.25,1.9])q.box(f,-8.55,y,-3.8-i*1,.5,.32,.5,'#b8925a');ob(-8.6,-3.8-i*1,.38,.48)}
 q.box(f,-6.2,0,-6.55,1.4,2,.7,'#4c545c');q.box(f,-6.2,.1,-6.18,1.25,1.8,.04,'#5d6770');q.box(f,-5.7,1,-6.15,.06,.3,.06,'#c9c9c9');ob(-6.2,-6.55,.72,.38);
 // hallway lockers
 for(let i=0;i<6;i++){q.box(f,-8.3+i*.62,0,6.62,.58,1.9,.5,'#3f5b7a');ob(-8.3+i*.62,6.62,.31,.27)}
 room.add(q.mesh(mat,0,0));{const p=f(-6.2,1.74,-6.1);sign(room,'EVIDENCE',p[0],p[1],p[2],0,1.1,.22,{bg:'#f2c400',fg:'#111'})}
 room.add(new T.HemisphereLight(0x8090b0,0x303038,.95));for(const[x,z]of[[0,5],[-6,5],[6,5],[-6,0],[2,0],[3,-5],[-6,-5]]){const p=new T.PointLight(0xd8e4ff,6,9,1.4);p.position.set(x,Hh-.3,z);room.add(p)}
 // camera in the lobby corner, sweeping the front hall
 const cone=new T.Mesh(new T.ConeGeometry(2.4,7.5,20,1,true),new T.MeshBasicMaterial({color:0xff3030,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}));cone.geometry.translate(0,-3.75,0);cone.geometry.rotateX(-PI/2);const camG=new T.Group();camG.position.set(8.7,2.7,-6.7);camG.add(cone);room.add(camG);
 {const c2=new G(),c2f=tf(0,0,0,0);c2.box(c2f,8.7,2.7,-6.7,.3,.25,.3,'#2a2a2a');room.add(c2.mesh(mat))}
 PDV.furn=furn;Object.assign(PDV,{g:[],key:0,open:0,alarm:0,at:0,t:0,cdet:0,det:0,ring:0,camG,cone,ex:0,nag:0,yell:0});
 // two night-shift officers with flashlights
 for(let k=0;k<2;k++){const st=PDPATH[k][0],o=addFoe(st[0],st[1],{x:st[0],z:st[1]},{gang:{n:'Officer'},yelled:1},false,true,{n:'Officer',shirt:'#1e2d52',hat:'#101a33'});o.st='patrol';o.max=o.hp=90;o.dmg=16;o.spd=4.5;o.wind=.5;o.loot=0;o.wp=1;o.wait=k==0?.6:0;o.h=k==0?-PI/2:o.h;o.det=0;o.k=k;giveBaton(o);
  const fl=new T.Mesh(new T.ConeGeometry(1.7,6,16,1,true),new T.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide}));fl.geometry.translate(0,-3,0);fl.geometry.rotateX(-PI/2);fl.position.y=1.35;o.m.o.add(fl);o.fl=fl;PDV.g.push(o)}
 RM={w,d,obs:pdObs(),seats:[],clerk:new T.Object3D(),cx:99,cz:99};
 world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=d/2-1.1;S.yaw=0;S.pitch=0;
 toast('You’re in. One officer walks between the sergeant’s office and the squad room, one works the front desk, and a camera watches the front hall. The keycard is in the sergeant’s office. Wait for your moment.',6000)}
function pdAlarm(why){if(PDV.alarm)return;PDV.alarm=1;S.evc=0;toast(`${why} ALARM! Grab the bag if you can and get out the back.`,4200);snd(700,.4,'sawtooth',.08);for(const o of PDV.g)if(o.st=='patrol'){o.st='chase';if(o.fl)o.fl.visible=false}}
function pdTick(dt){if(S.place!='pd'||S.mode!='in'){pdUI();return}const v=PDV;v.t+=dt;const PX=S.ix,PZ=S.iz;let worst=0;
 for(const o of v.g){if(o.st=='ko'){if(o.fl)o.fl.visible=false;continue}
  if(o.st=='patrol'){const P=PDPATH[o.k],t=P[o.wp],dx=t[0]-o.x,dz=t[1]-o.z,dd=Math.hypot(dx,dz);if(o.wait>0)o.wait-=dt;else if(dd<.12){o.wait=PDWAIT[o.k][o.wp]||0;o.wp=(o.wp+1)%P.length}else{const sp=1.25*dt;o.x+=dx/dd*Math.min(sp,dd);o.z+=dz/dd*Math.min(sp,dd);o.h=Math.atan2(dx,dz)}
   if(o.wait>0&&o.wait<1.2)o.h+=Math.sin(v.t*2+o.k)*dt*.9;
   const ex=PX-o.x,ez=PZ-o.z,ed=Math.hypot(ex,ez),fwd=(ex*Math.sin(o.h)+ez*Math.cos(o.h))/(ed||1),sees=v.t>4&&!pdBlocked(o.x,o.z,PX,PZ)&&(ed<5.5&&fwd>.72||ed<1.1);
   o.det=sees?o.det+dt*(ed<2.5?1.5:.75):Math.max(0,o.det-dt*.6);o.m.bang.visible=o.det>.15;worst=Math.max(worst,o.det);if(o.det>=1){pdAlarm('An officer spotted you!');break}}
  else if(!v.alarm)pdAlarm('An officer hit his radio!')}
 v.det=worst;
 v.camG.rotation.y=-1.75+Math.sin(v.t*.6)*.6;v.cone.visible=!v.alarm;
 if(!v.alarm){const cx=PX-8.7,cz=PZ+6.7,cd=Math.hypot(cx,cz),dir=v.camG.rotation.y,dot=(cx*Math.sin(dir)+cz*Math.cos(dir))/(cd||1),seen=cd<7.5&&dot>.93&&!pdBlocked(8.7,-6.7,PX,PZ);
  v.cdet=seen?v.cdet+dt:Math.max(0,v.cdet-dt*.6);if(seen&&v.cdet>.25&&v.t-v.nag>2){v.nag=v.t;toast('The camera is on you. Move!',1200);snd(900,.06,'square',.05)}if(v.cdet>=1)pdAlarm('The camera caught you!')}
 if(PDV.inm)PDV.inm.rotation.y=Math.atan2(PX-7.8,PZ+1.6);
 if(v.alarm){v.at=(v.at||0)+dt;const gap=v.at<2.5?.7:5;if(v.t-v.ring>gap){v.ring=v.t;snd(1150,.16,'square',v.at<2.5?.022:.01);setTimeout(()=>snd(950,.16,'square',v.at<2.5?.022:.01),220)}}
 pdUI()}
function pdUI(){let b=$('pdb');const on=S.place=='pd'&&S.mode=='in'&&!PDV.alarm;if(!b){if(!on)return;b=document.createElement('div');b.id='pdb';b.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 126px);left:12px;width:min(320px,calc(100vw - 154px));z-index:12;background:#0b1424cc;color:#fff;border-radius:10px;padding:7px 10px;font:800 13px/1.2 system-ui,sans-serif;pointer-events:none';b.innerHTML='<div id="pdbt">Unseen</div><div style="height:8px;margin-top:5px;border-radius:4px;background:#ffffff33;overflow:hidden"><div id="pdbf" style="height:100%;width:0;background:#f2c400"></div></div>';document.body.appendChild(b)}
 b.style.display=on?'block':'none';if(!on)return;const lv=Math.max(PDV.det,PDV.cdet);$('pdbf').style.width=Math.min(100,lv*100)+'%';$('pdbf').style.background=lv>.6?'#e2412f':'#f2c400';$('pdbt').textContent=(lv>.15?'Someone’s noticing you…':'Unseen')+'  ·  '+(S.evid?'Bag: got it. Get out the back.':PDV.open?'Cage open. Get the bag from the locker.':PDV.key?'Keycard: got it':'Find the keycard')}
function pdAction(){const x=S.ix,z=S.iz,v=PDV;
 if(!v.key&&Math.hypot(x+6.6,z+1.3)<1.5)return['Grab the keycard',()=>{v.key=1;if(v.keyM)v.keyM.visible=false;snd(1200,.06,'square',.06);toast('Got the keycard. The evidence cage is off the front hall.',2600)}];
 if(!v.open&&Math.abs(x+1.7)<1.2&&Math.abs(z+5)<1.2)return v.key?['Swipe the keycard',()=>{v.open=1;if(v.cage)v.cage.visible=false;RM.obs=pdObs();snd(1500,.08,'square',.06);setTimeout(()=>snd(600,.15,'triangle',.06),120);toast('Beep. The cage swings open.',2000)}]:['The cage is locked',()=>toast('It takes a keycard. The sergeant keeps one in his office.',2600)];
 if(v.open&&!S.evid&&Math.hypot(x+6.2,z+5.9)<1.4)return['Open the evidence locker',()=>{S.evid=1;S.evc=v.alarm?0:1;realSave();snd(990,.2);setTimeout(()=>snd(1320,.25),140);toast('McGuire’s bag: a stack of cash and a beat-up ledger. Now get out the back.',3600)}];
 if(Math.hypot(x-7.8,z+1.6)<2.2&&!v.yell)return['Talk to the guy in the cell',()=>{v.yell=1;toast('Guy in the cell: “Psst. Bust me out and I won’t say nothing.” You don’t have the key.',3200)}];
 if(z>d2PD()-1.9&&Math.abs(x)<1.6)return['Slip out the back door',pdLeave];return null}
const d2PD=()=>7;
function pdLeave(){for(const f of FOES.filter(f=>f.room))foeRemove(f);PDV.g=[];S.mode='walk';S.place=null;room.visible=false;room.clear();world.visible=sky.visible=sun.visible=hemi.visible=true;
 S.x=PD_BD.x;S.z=PD_BD.z-.8;S.y=ground(S.x,S.z);S.yaw=0;S.pitch=0;{const b=$('pdb');if(b)b.style.display='none'}
 if(PDV.alarm){S.hw=1;S.hwMark=1;setWanted(Math.max(2,S.wanted),'The station called in a break-in.');S.evc=0}else if(S.evid&&!S.wanted&&!S.inv)invStart(PD_BD.x,PD_BD.z,{st:2,nm:'the police station',why:'Clean, but someone will find the evidence locker open. Deputies are on the way to investigate. Leave the area.'})
 if(S.evid)setTimeout(()=>toast(PDV.alarm?'You’re out with the bag. Lose the sheriff, then get it to McGuire on Memorial Street.':'Nobody saw a thing. Get clear, then take the bag to McGuire on Memorial Street.',4200),PDV.alarm?0:5200);realSave()}

// lockpicking minigame: four pins bounce in turn; set each one while it's in the gold shear-line band. A miss drops the last pin you set; six misses snap the pick.
function lockpickUI(onOpen){if(S.lpT&&performance.now()<S.lpT){toast('Your pick snapped. Give it a few seconds.',1800);return}
 const N=4,cols=[...Array(N)].map((_,i)=>`<div style="position:relative;flex:1;height:min(150px,22vh);border-radius:8px;background:#2a2f36;box-shadow:inset 0 0 0 2px #14201a;overflow:hidden"><div style="position:absolute;left:0;right:0;bottom:62%;height:16%;background:#d4a01733;border-top:2px solid #d4a017;border-bottom:2px solid #d4a017"></div><div id="lpp${i}" style="position:absolute;left:22%;right:22%;height:24px;bottom:10%;border-radius:4px;background:#b8bec6"></div></div>`).join('');
 $('heistb').innerHTML=`<h2>Pick the lock</h2><p>Tap <b>Set pin</b> (or press Space) when the moving pin is inside the gold band. Miss and the last pin you set drops.</p><div id="lpc" style="display:flex;gap:10px;margin:10px 0;touch-action:none;cursor:pointer">${cols}</div><p id="lpm" style="min-height:24px;font-weight:800;margin:6px 0"></p><div class="act"><button id="lpgo" class="p" style="touch-action:none;user-select:none;min-width:150px">Set pin</button><button id="lpx">Stop</button></div>`;
 dlg('heist',true);let cur=0,miss=0,t=0,last=performance.now(),done=false,pos=10;const set=[],sp=[1.9,2.4,2.9,3.4];
 const end=()=>{done=true;removeEventListener('keydown',kd,true)};
 const tick=now=>{if(done)return;const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;pos=50+42*Math.sin(t*sp[cur]*1.6);for(let i=0;i<N;i++){const e=$('lpp'+i);if(!e)return end();if(set[i]){e.style.bottom='66%';e.style.background='#3fbf5f'}else if(i==cur){e.style.bottom=(pos-6)+'%';e.style.background='#e9eef3'}else{e.style.bottom='6%';e.style.background='#8a9099'}}requestAnimationFrame(tick)};
 const press=()=>{if(done)return;const ok=pos>=63&&pos<=79,m=$('lpm');
  if(ok){set[cur]=1;snd(900+cur*120,.06,'square',.05);cur++;t=Math.random()*3;if(cur>=N){end();m.style.color='#2e8b3e';m.textContent='Click. The lock turns.';snd(1300,.12,'triangle',.06);setTimeout(()=>{dlg('heist',false);onOpen()},650);return}m.style.color='#2e8b3e';m.textContent=`Pin ${cur} set.`}
  else{miss++;snd(180,.1,'sawtooth',.05);if(cur>0){cur--;set[cur]=0}m.style.color='#b3202a';m.textContent=miss>=6?'Snap! The pick broke.':cur>0||set.some(Boolean)?'The pin slipped and dropped.':'Missed. Watch the band.';
   if(miss>=6){end();S.lpT=performance.now()+5000;setTimeout(()=>dlg('heist',false),1100)}}};
 const kd=e=>{if(e.code=='Space'){e.preventDefault();e.stopPropagation();if(!e.repeat)press()}};addEventListener('keydown',kd,true);
 $('lpgo').addEventListener('pointerdown',e=>{e.preventDefault();press()});$('lpc').addEventListener('pointerdown',e=>{e.preventDefault();press()});$('lpx').onclick=()=>{end();dlg('heist',false)};requestAnimationFrame(tick)}

// Fitz holds down McGuire's corner and sells doobies, except while the Hollow Boys are hitting it
const FITZ_PRICE=50;
function fitzOffer(){if(S.mode!='walk'||Math.hypot(S.x-(CSPOT.x+1.4),S.z-(CSPOT.z+1.6))>2.4)return null;
 if(REAL.m==9&&(CORN.st=='go'||CORN.st=='hold'))return['Talk to Fitz',()=>toast('“Not now! They’re coming. Hold the corner!”',2200)];
 return[`Buy a doobie from Fitz (${money(FITZ_PRICE)})`,()=>{if(S.wanted){toast('“Man, you hot. Come back when the sheriff’s off you.”',2400);return}if(S.money<FITZ_PRICE){toast('“That’s '+money(FITZ_PRICE)+'. Come back when you got it.”',2200);return}
  S.money-=FITZ_PRICE;S.doob=(S.doob|0)+1;realSave();save();hud();snd(880,.1);toast('“Good looking out.” Fitz slips you a doobie. It’s in your inventory.',3000)}]}
// ---- Hold the Corner: Lane & Memorial, three waves of Hollow Boys
const CSPOT={x:228.5,z:633.5},CSP=[[173.3,623.4],[217.8,679.8],[223.4,579.6]];
const CORN={st:'',foes:[],wave:0,t:0,wt:0,ctl:0,car:null,ring:null,away:0};
function cornBuild(){CORN.st=REAL.m==9?(S.cornWon?'won':'go'):'';try{const y=ground(CSPOT.x,CSPOT.z),q=new G(),f=tf(CSPOT.x+2.2,y,CSPOT.z+2.4,.6);q.box(f,0,0,0,.6,.45,.6,'#3f6fb0');q.box(f,0,.45,-.25,.6,.5,.08,'#3f6fb0');q.box(f,.9,0,.1,.55,.42,.42,'#7a5a3a');world.add(q.mesh(mat));
 const n=person('#c7c7c7','#1a1410');n.position.set(CSPOT.x+1.4,y,CSPOT.z+1.6);n.rotation.y=-2.4;world.add(n);CORN.nate=n;const t=label('Fitz','#14201a');t.scale.multiplyScalar(.45);t.position.y=2.2;n.add(t);addOBB(CSPOT.x+1.4,CSPOT.z+1.6,0,.3,.3,y-1,y+2);
 const r=new T.Mesh(new T.RingGeometry(9.6,10,64),new T.MeshBasicMaterial({color:0x3fa0ff,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}));r.rotation.x=-PI/2;r.position.set(CSPOT.x,y+.25,CSPOT.z);r.visible=false;world.add(r);CORN.ring=r}catch(e){console.warn('corner',e)}}
function cornClear(){for(const f of CORN.foes)if(FOES.includes(f))foeRemove(f);CORN.foes=[];CORN.wave=0;CORN.t=0;CORN.ctl=0;CORN.away=0;if(CORN.car){CORN.car.cb=0;CORN.car=null}{const b=$('cornb');if(b)b.style.display='none'}}
function cornThug(x,z,grp,weap){const a=Math.random()*PI*2,r=1.5+Math.random()*3,post={x:CSPOT.x+Math.sin(a)*r,z:CSPOT.z+Math.cos(a)*r};let X=x,Z=z;for(let i=0;i<8;i++){const q=hit(X,Z,.4,ground(X,Z));if(!q[2])break;[X,Z]=q}
 const f=addFoe(X,Z,post,grp,false);f.noCar=1;f.loot=0;f.rush=1;f.st='home';const wf=weap||[givePipe,giveKnife,null][Math.random()*3|0];if(wf)wf(f);foePlace(f);CORN.foes.push(f);return f}
function cornGroup(k,n){const[x,z]=CSP[k];for(let i=0;i<n;i++)cornThug(x+(Math.random()-.5)*4,z+(Math.random()-.5)*4,CORN.grp)}
function cornWave(){CORN.wave++;CORN.wt=0;snd(200,.25,'sawtooth',.06);
 if(CORN.wave==1){cornGroup(1,2);cornGroup(2,2);toast('Here they come. Hollow Boys from both ends of Lane Street. Don’t let them set up on the corner.',4200)}
 else if(CORN.wave==2){const[x,z]=CSP[0],h=Math.atan2(CSPOT.x-x,CSPOT.z-z),c=addCar('sedan','#3b2f5a',x,z,h);c.cb=1;CORN.car=c;cornGroup(1,2);toast('A car full of Hollow Boys is rolling up Memorial Street!',3600)}
 else{cornGroup(2,2);cornGroup(0,2);const[x,z]=CSP[1],L=cornThug(x,z,CORN.grp,giveKnife);L.max=L.hp=150;L.dmg=20;L.spd=4.6;cornLt(L);toast('Hollow Boys lieutenant: “That corner’s ours now!” Here comes the last wave.',4200)}}
function cornLt(f){const q=new G(),ff=tf(0,0,0,0);q.box(ff,0,.84,0,.56,.5,.36,'#3b4231');q.box(ff,0,1.2,0,.5,.12,.34,'#3b4231');f.m.o.add(q.mesh(mat));f.m.o.scale.setScalar(1.08);const t=label('Hollow Boys lieutenant','#6d1f2a');t.scale.multiplyScalar(.42);t.position.y=2.45;f.m.o.add(t);return f}
function cornStart(){cornClear();CORN.grp={gang:GANGS[0],yelled:1,mission:1};CORN.st='hold';CORN.t=0;CORN.ctl=0;cornWave()}
function cornFail(why){if(CORN.st!='hold')return;cornClear();CORN.st='';snd(200,.5,'sawtooth',.08);toast(`${why} Go see McGuire to try again.`,4500)}
function cornTick(dt){const r=CORN.ring;if(r)r.visible=REAL.m==9&&(CORN.st=='go'||CORN.st=='hold');
 if(REAL.m!=9)return;const d=Math.hypot(S.x-CSPOT.x,S.z-CSPOT.z);
 if(CORN.st=='go'){if(d<14&&S.mode=='walk'&&!S.wanted)cornStart();else if(d<14&&S.mode=='drive'&&(!CORN.nag||performance.now()-CORN.nag>6000)){CORN.nag=performance.now();toast('Get out of the car. You can’t hold a corner from the driver’s seat.',3000)}return}
 if(CORN.st!='hold')return;CORN.t+=dt;CORN.wt+=dt;
 // the drive-by car rolls up and they hop out
 const c=CORN.car;if(c&&c.cb==1){const tx=CSPOT.x,tz=CSPOT.z,dd=Math.hypot(tx-c.x,tz-c.z);if(dd>15.3){const s=Math.min(15*dt,dd-15);c.x+=(tx-c.x)/dd*s;c.z+=(tz-c.z)/dd*s;c.v=15;place(c)}else{c.v=0;c.cb=2;for(let i=0;i<3;i++){const sx=c.x+Math.cos(c.h)*(i-1)*1.4+Math.sin(c.h)*1.5,sz=c.z-Math.sin(c.h)*(i-1)*1.4+Math.cos(c.h)*1.5;cornThug(sx,sz,CORN.grp)}snd(180,.2,'square',.08);toast('They’re jumping out!',1800)}}
 const live=CORN.foes.filter(f=>f.st!='ko'),pending=c&&c.cb==1;
 if(CORN.wave<3&&((CORN.wt>48)||(!live.length&&!pending&&CORN.wt>8)))cornWave();
 else if(CORN.wave>=3&&!live.length&&!pending){cornClear();CORN.st='won';S.cornWon=1;realSave();snd(990,.2);setTimeout(()=>snd(1320,.25),140);toast('The corner’s locked down. Fitz is still standing. Go see McGuire.',4500);return}
 const inZ=live.filter(f=>Math.hypot(f.x-CSPOT.x,f.z-CSPOT.z)<10).length,me=S.mode=='walk'&&d<10;
 CORN.ctl=clamp(CORN.ctl+(inZ&&!me?dt*.035*Math.min(inZ,4):-dt*.05),0,1);if(CORN.ctl>=1){cornFail('The Hollow Boys took the corner.');return}
 CORN.away=d>140?CORN.away+dt:0;if(CORN.away>8){cornFail('You left the corner.');return}
 cornUI(live.length,inZ)}
function cornUI(n,inZ){let b=$('cornb');if(!b){b=document.createElement('div');b.id='cornb';b.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 126px);left:12px;width:min(320px,calc(100vw - 154px));z-index:12;background:#0b1424cc;color:#fff;border-radius:10px;padding:7px 10px;font:800 13px/1.2 system-ui,sans-serif;pointer-events:none';b.innerHTML='<div id="cornt"></div><div style="height:8px;margin-top:5px;border-radius:4px;background:#ffffff33;overflow:hidden"><div id="cornf" style="height:100%;width:0;background:#e2412f"></div></div>';document.body.appendChild(b)}
 b.style.display='block';$('cornf').style.width=Math.round(CORN.ctl*100)+'%';$('cornt').textContent=`Hold the corner · wave ${CORN.wave}/3 · ${n} left`+(inZ?' · they’re taking it!':'')}
function m45Tick(dt){try{pinTick()}catch(e){}try{lkTick(dt);lkInTick(dt)}catch(e){console.warn('lockup',e)}try{pdTick(dt)}catch(e){console.warn('pd',e)}try{cornTick(dt)}catch(e){console.warn('corner',e)}}
function m45Brief4(show,B){show(`<h2>The Realist</h2><p>“Remember that stash house on Pike they raided last month? Police walked out with a bag of my cash and my ledger. That ledger got names in it. Some of ’em yours.”</p>
  <p>“It’s sitting in the evidence locker at the police station on Hamilton Street, the one with the courthouse. Night shift is two officers and a camera. Staff door’s out back by the park.”</p>
  <p>“The keycard for the evidence cage is in the sergeant’s office. Go after 10 PM, get my bag, get out. Nobody sees you, there’s a bonus in it.”</p>`,B('I’m on it','ra',1)+B('Not right now','rx'));
 $('ra').onclick=()=>{REAL.m=7;S.evid=0;S.evc=0;realSave();dlg('menu',false);snd(660,.12);toast('Police station on Hamilton Street. The back door is marked on your map. Go after 10 PM.',3800)};$('rx').onclick=()=>dlg('menu',false)}
function m45Realist4(show,B,bye){if(!S.evid)return bye('“Police station on Hamilton Street. After 10 PM. Staff door’s out back by the park.”');if(S.wanted)return bye('“You brought the law to my door? Lose ’em first.”');
 const clean=!!S.evc,pay=clean?1500:1250;S.money+=pay;S.evid=0;S.evc=0;REAL.m=8;REAL.rt=Date.now()+REAL_CD;REAL.told=0;realSave();save();hud();snd(990,.2);setTimeout(()=>snd(1320,.25),140);
 show(`<h2>The Realist</h2><p>He counts the cash, then flips through the ledger and drops it in a burn barrel. “Clean slate.”</p><p>${clean?'“Nobody even saw you? That’s real. Here’s '+money(1500)+' for keeping it quiet.”':'“Heard the whole station lit up. Sloppy, but you got it. Here’s '+money(1250)+'.”'}</p>
  <p>“Come see me again soon. Hollow Boys got a new lieutenant, and I don’t like what I’m hearing.”</p><p style="font-weight:800;color:#00693e">+${money(pay)}</p>`,B('Bet','rx',1));$('rx').onclick=()=>dlg('menu',false)}
function m45Brief5(show,B){show(`<h2>The Realist</h2><p>“Told you. Hollow Boys got a new lieutenant, and he wants my corner. Lane and Memorial, right down the street. Fitz is out there by himself.”</p>
  <p>“They’re coming tonight, a few at a time. Hold that corner. Don’t let them set up on it. And get out the car: you can’t hold a corner from the driver’s seat.”</p>`,B('Say less','ra',1)+B('Not right now','rx'));
 $('ra').onclick=()=>{REAL.m=9;S.cornWon=0;CORN.st='go';realSave();dlg('menu',false);snd(660,.12);toast('McGuire’s corner is at Lane and Memorial. Stand on it and get ready.',3600)};$('rx').onclick=()=>dlg('menu',false)}
function m45Realist5(show,B,bye){if(!S.cornWon){if(CORN.st=='hold')return bye('“Why you over here? Get back on that corner!”');CORN.st='go';return bye('“Lane and Memorial. Get out there and hold it down.”')}
 S.cornWon=0;CORN.st='';REAL.m=10;REAL.told=0;realSave();save();hud();snd(990,.2);setTimeout(()=>snd(1320,.25),140);
 lkChoose(show,B,`<p>“I watched the whole thing from my porch. Their lieutenant laid out on Lane Street? They ain’t coming back around here.”</p><p>“I ain’t paying you for this one. I’m doing you better: you get your own lockup. My product, your spot, your cut.”</p>`)}
//M45_END
// ---- McGuire's drug lockups: the reward for holding his corner. A small warehouse where your crew grows weed, cuts and bags cocaine,
// or cooks meth. Buy a batch on the computer inside; it runs for a few in-game days (one game day = 24 real minutes), then you restock.
// Upgrades: five tiers per product (shorter batches and more output: fully upgraded, all three earn the same per minute),
// plus security cameras, an armed guard and a bigger crew that runs a second batch of a different product at the same time.
// Rival crews raid it now and then: run them off or lose the money in it and one of your batches.
const LKS=[{k:1,n:'South 3rd Street',x:-1175.3,z:-268.2,big:0},{k:2,n:'Wilson Drive',x:856.6,z:171.3,big:1},{k:3,n:'Long Alley',x:-120.1,z:-646.6,big:0}];
const LKT={w:{n:'Weed',v:'grow weed',cost:600,pay:1050,col:'#7dff6a',d5:24,m5:2.88},c:{n:'Cocaine',v:'cut and bag cocaine',cost:2000,pay:3510,col:'#f4f6ff',d5:48,m5:1.95},m:{n:'Meth',v:'cook meth',cost:5000,pay:8760,col:'#79d8ff',d5:72,m5:1.4}};
const LKTIER={w:['Better grow lights','Hydroponic tables','Extra grow row','Air circulation','CO2 system and a second grower'],c:['Digital scales','Vacuum sealer','Third cutting table','Pill press','Brick press and a money counter'],m:['Fume hood','Steel reaction vessel','Glassware rack','Cooling tanks','Second cook']};
const LK_TIER_COST=[1500,3000,5000,7000,9000];
const LKB={cam:{n:'Security cameras',c:2500,d:'Early warning on raids and 60 extra seconds to get there.'},guard:{n:'Armed guard',c:4000,d:'Stands at your door and fights raiders with you.'},crew:{n:'Bigger crew',c:15000,d:'Run a second batch at the same time. It has to be a different product.'}};
const LK_RAID_T=180;
const LK={lt:null,raid:null,saveT:0,tags:{},glow:{}};
(()=>{try{const b=JSON.parse(localStorage.gtaBgPay||'{}');S.bgN=b.n|0;S.bgA=+b.a||0}catch(e){}})();
(()=>{try{const v=JSON.parse(localStorage.gtaLock||'{}');S.lockup=v.k|0;S.lkCash=Math.max(0,+v.c||0);S.lkH=+v.h||0;S.lkNext=+v.nx||0;S.lkcTot=Math.max(0,+v.tc||0);
 S.lkB=Array.isArray(v.b)?v.b.filter(b=>b&&LKT[b.t]).map(b=>({t:b.t,l:Math.max(0,+b.l||0),d:+b.d||72,r:+b.r||0})):[];if(!v.b&&LKT[v.t]&&+v.l>0)S.lkB=[{t:v.t,l:+v.l,d:72,r:LKT[v.t].pay/72}];
 S.lkTs=+v.ts||0;const u=v.u||{};S.lkUp={w:Math.min(5,u.w|0),c:Math.min(5,u.c|0),m:Math.min(5,u.m|0),cam:u.cam?1:0,guard:u.guard?1:0,crew:u.crew?1:0}}catch(e){S.lockup=0;S.lkCash=0;S.lkH=0;S.lkNext=0;S.lkB=[];S.lkUp={w:0,c:0,m:0,cam:0,guard:0,crew:0}}})();
function lkSave(){if(S.mode!='title')S.lkTs=Date.now();try{localStorage.gtaLock=JSON.stringify({ts:S.lkTs||0,k:S.lockup|0,c:+(S.lkCash||0).toFixed(2),h:+(S.lkH||0).toFixed(3),nx:+(S.lkNext||0).toFixed(3),tc:+(S.lkcTot||0).toFixed(2),b:S.lkB.map(b=>({t:b.t,l:+b.l.toFixed(3),d:b.d,r:+b.r.toFixed(4)})),u:S.lkUp})}catch(e){}}
const lkSpot=k=>LKS.find(s=>s.k==k);
// a batch at tier n: length in game hours and total payout
function lkStats(t,n){const T=LKT[t],f=(n|0)/5,d=Math.round(72+(T.d5-72)*f),pay=T.pay*(1+(T.m5-1)*f);return{d,pay,profit:pay-T.cost,perH:(pay-T.cost)/d}}
const lkRun=()=>S.lkB.filter(b=>b.l>0);
function lkBuild(){for(const s of LKS){try{const n=nearRoad(s.x,s.z);let nx=0,nz=1;if(n){const[a,b,c,d]=n[0],dx=c-a,dz=d-b,L=dx*dx+dz*dz||1,t=clamp(((s.x-a)*dx+(s.z-b)*dz)/L,0,1),px=a+dx*t,pz=b+dz*t,l=Math.hypot(px-s.x,pz-s.z)||1;nx=(px-s.x)/l;nz=(pz-s.z)/l}
 const r=Math.atan2(nx,nz),w=s.big?18:13,d=s.big?12:9,H=s.big?5:4.2;let y=-1e9;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])y=Math.max(y,ground(s.x+Math.cos(r)*a*w/2+Math.sin(r)*b*d/2,s.z-Math.sin(r)*a*w/2+Math.cos(r)*b*d/2));
 const q=new G(),f=tf(s.x,y,s.z,r),metal='#7b858c',rib='#69737a',trim='#4f575d',gl2=(lx,lz)=>{const p=f(lx,0,lz);return ground(p[0],p[2])-y};
 // on a slope the walls reach all the way down to the lowest corner
 let lo=0;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])lo=Math.min(lo,gl2(a*w/2,b*d/2));
 q.box(f,0,lo-2.5,0,w,H-lo+2.5,d,metal);for(let x=-w/2+.5;x<w/2;x+=.7){q.box(f,x,0,d/2+.02,.08,H,.04,rib);q.box(f,x,0,-d/2-.02,.08,H,.04,rib)}for(let z=-d/2+.5;z<d/2;z+=.7){q.box(f,w/2+.02,0,z,.04,H,.08,rib);q.box(f,-w/2-.02,0,z,.04,H,.08,rib)}
 // low gable roof
 const R=1.3;q.quad(f(-w/2-.3,H,d/2+.4),f(w/2+.3,H,d/2+.4),f(w/2+.3,H+R,0),f(-w/2-.3,H+R,0),'#5d666c');q.quad(f(w/2+.3,H,-d/2-.4),f(-w/2-.3,H,-d/2-.4),f(-w/2-.3,H+R,0),f(w/2+.3,H+R,0),'#5d666c');
 q.tri(f(-w/2,H,d/2),f(-w/2,H,-d/2),f(-w/2,H+R,0),metal);q.tri(f(w/2,H,-d/2),f(w/2,H,d/2),f(w/2,H+R,0),metal);
 for(const vx of[-w/4,w/4]){q.box(f,vx,H+R*.55,-d/6,.9,.6,.9,'#a3abb1');q.box(f,vx,H+R*.55+.6,-d/6,1.1,.1,1.1,'#8a9298')}
 // bay door, side door, pad, barrels
 q.box(f,-w/2+3.4,0,d/2+.05,4.2,3.4,.08,'#9aa2a8');for(let k=1;k<11;k++)q.box(f,-w/2+3.4,k*.31,d/2+.1,4.15,.03,.03,'#7f878d');q.box(f,-w/2+3.4,3.4,d/2+.1,4.5,.2,.15,trim);
 q.box(f,w/2-2.2,0,d/2+.05,1.1,2.2,.08,'#55606a');q.box(f,w/2-1.85,1.05,d/2+.11,.06,.2,.06,'#cfd3d6');q.box(f,w/2-2.2,2.45,d/2+.12,.35,.2,.2,'#f5e7a3');
 // concrete loading dock out front: solid down to the ground, with steps down from the side door when it stands high
 let pd=0;for(let a=-1;a<=1;a+=.25)for(let b=0;b<=1;b+=.25)pd=Math.min(pd,gl2(a*w/2,d/2+b*3.2));const drop=-pd,z0=d/2+3.2,sx=w/2-2.2;
 q.box(f,0,-drop-.6,d/2+1.6,w,drop+.6,3.2,'#9e9a92');q.box(f,0,-.04,z0-.05,w,.04,.1,'#8a867e');
 let nS=0,rise=0;if(drop>.3){nS=Math.ceil(drop/.2);rise=drop/nS;for(let i=1;i<=nS;i++)q.box(f,sx,-drop-.6,z0+(i-.5)*.3,1.6,drop+.6-rise*i,.3,i%2?'#a6a29a':'#9a968e');
  if(drop>.7){const rm=new T.MeshLambertMaterial({color:0x3d4247});for(const e of[-.85,.85]){const zb=z0+nS*.3-.15;q.box(f,sx+e,0,z0+.03,.06,1,.06,'#3d4247');q.box(f,sx+e,-drop,zb,.06,1,.06,'#3d4247');
  const A=new T.Vector3(...f(sx+e,.97,z0+.03)),B=new T.Vector3(...f(sx+e,-drop+.97,zb)),m=new T.Mesh(new T.BoxGeometry(.06,.06,A.distanceTo(B)),rm);m.position.copy(A).add(B).multiplyScalar(.5);m.lookAt(B);m.castShadow=true;world.add(m)}}}
 {const P=[s.x,s.z,r,w,d,z0,sx,nS,rise,y];(window.WALKS=window.WALKS||[]).push((X,Z)=>{const dx=X-P[0],dz=Z-P[1],c=Math.cos(P[2]),sn=Math.sin(P[2]),lx=c*dx-sn*dz,lz=sn*dx+c*dz;
  if(Math.abs(lx)<=P[3]/2&&lz>=P[4]/2&&lz<=P[5])return P[9];if(P[7]&&Math.abs(lx-P[6])<=.8&&lz>P[5]&&lz<P[5]+P[7]*.3){const i=Math.floor((lz-P[5])/.3)+1;return P[9]-P[8]*i}return -1e9})}
 if(drop>.6){const c=f(0,0,d/2+1.6);addOBB(c[0],c[2],r,w/2,1.6,y-drop-1,y-.08)}
 // wheelie bins sit on the ground beside the building
 for(const[bx,bz]of[[w/2+.8,d/2-1],[w/2+.8,d/2-1.9],[w/2+1.6,d/2-1.4]]){const by=gl2(bx,bz);q.box(f,bx,by,bz,.65,1,.65,'#2f5a8a');q.box(f,bx,by+1,bz,.68,.05,.68,'#244a73')}
 // high windows (dark when nothing's running)
 const winX=s.big?[-6,-2,2,6]:[-4,0,4];for(const x of winX)q.box(f,x,H-1.15,-d/2-.05,1.6,.6,.06,'#1c2228');for(const x of winX.slice(1))q.box(f,x,H-1.15,d/2+.05,1.4,.6,.06,'#1c2228');
 world.add(q.mesh(mat));addOBB(s.x,s.z,r,w/2,d/2,y-3,y+H+R);{const by=gl2(w/2+1.2,d/2-1.4);addOBB(...(p=>[p[0],p[2]])(f(w/2+1.2,0,d/2-1.4)),r,.8,.9,y+by-1,y+by+1.1)}
 // window glow in the batch's color
 const gl=new T.MeshBasicMaterial({color:0x7dff6a,transparent:true,opacity:.85}),gg=new T.Group();for(const x of winX){const m=new T.Mesh(new T.PlaneGeometry(1.5,.5),gl);const p=f(x,H-.85,-d/2-.09);m.position.set(p[0],p[1],p[2]);m.rotation.y=r+PI;gg.add(m)}
 for(const x of winX.slice(1)){const m=new T.Mesh(new T.PlaneGeometry(1.3,.5),gl);const p=f(x,H-.85,d/2+.09);m.position.set(p[0],p[1],p[2]);m.rotation.y=r;gg.add(m)}gg.visible=false;world.add(gg);LK.glow[s.k]=[gg,gl];
 const tag=label('Your lockup','#7a3fb0');tag.scale.multiplyScalar(.5);const tp=f(w/2-2.2,3.3,d/2+.6);tag.position.set(tp[0],tp[1],tp[2]);tag.visible=false;world.add(tag);LK.tags[s.k]=tag;
 const dp=f(w/2-2.2,0,d/2+1.4);s.dx=dp[0];s.dz=dp[2];s.r=r;s.y=y}catch(e){console.warn('lockup',e)}}lkShow()}
function lkShow(){const run=lkRun();for(const s of LKS){const t=LK.tags[s.k];if(t)t.visible=S.lockup==s.k;const g=LK.glow[s.k];if(g){const on=S.lockup==s.k&&run.length>0;g[0].visible=on;if(on)g[1].color.set(LKT[run[0].t].col)}}lkGuardPlace()}
// the armed guard stands by your door
function lkGuardPlace(){const s=lkSpot(S.lockup);if(!S.lkUp||!S.lkUp.guard||!s||s.dx==null){if(LK.gd){world.remove(LK.gd.m);LK.gd=null}return}
 if(!LK.gd){const m=person('#1b1b1d','#111');const t=label('Guard','#14201a');t.scale.multiplyScalar(.42);t.position.y=2.2;m.add(t);world.add(m);LK.gd={m,hp:100,ko:0,cd:0}}
 const g=LK.gd;if(!LK.raid){g.hx=s.dx+Math.cos(s.r)*1.6;g.hz=s.dz-Math.sin(s.r)*1.6;g.x=g.hx;g.z=g.hz;g.hp=100;g.ko=0;g.m.rotation.set(0,s.r,0);g.m.position.set(g.x,ground(g.x,g.z),g.z)}}
// ---- the computer
function lkMoney(n){return money(Math.round(n))}
function lkUI(view){const s=lkSpot(S.lockup),U=S.lkUp,c=Math.floor(S.lkCash||0),B=(t,id,p,dis)=>`<button id="${id}"${p?' class="p"':''}${dis?' disabled style="opacity:.45"':''}>${t}</button>`,slots=U.crew?2:1;let h,btn='';
 if(view=='up'){h=`<h2>Upgrades · ${s.n}</h2><p style="opacity:.8">Product upgrades apply to your next batch of that product. Fully upgraded, weed, cocaine and meth all earn the same per minute.</p>`;
  for(const[k,T]of Object.entries(LKT)){const n=U[k],cur=lkStats(k,n),nx=n<5?lkStats(k,n+1):null;h+=`<div class="row" style="align-items:flex-start"><div><b>${T.n}</b> · tier ${n}/5<br><span style="opacity:.8">${(cur.d/24).toFixed(1)} days · pays ${lkMoney(cur.pay)} · ${lkMoney(cur.perH*24)}/day profit</span>${nx?`<br><span style="opacity:.8">Next: ${LKTIER[k][n]} → ${(nx.d/24).toFixed(1)} days, pays ${lkMoney(nx.pay)}</span>`:''}</div>${nx?B(lkMoney(LK_TIER_COST[n]),'lu_'+k):'<b style="color:#2e8b3e">Maxed</b>'}</div>`}
  for(const[k,b]of Object.entries(LKB))h+=`<div class="row" style="align-items:flex-start"><div><b>${b.n}</b><br><span style="opacity:.8">${b.d}</span></div>${U[k]?'<b style="color:#2e8b3e">Owned</b>':B(lkMoney(b.c),'lb_'+k)}</div>`;
  btn=B('Back','lkback',1)}
 else{h=`<h2>Lockup computer · ${s.n}</h2>`;
  for(let i=0;i<slots;i++){const b=S.lkB[i],run=b&&b.l>0;if(run){const T=LKT[b.t];h+=`<p><b>${slots>1?'Batch '+(i+1)+': ':''}${T.n}</b>: your crew is working. ${(b.l/24).toFixed(1)} of ${(b.d/24).toFixed(1)} days left, making ${lkMoney(b.r*24)} a day.</p>`}
   else{const other=S.lkB[1-i],ot=other&&other.l>0?other.t:'';h+=`<p><b>${slots>1?'Batch '+(i+1)+': ':''}nothing running.</b> Pick what your crew makes${ot?` (not ${LKT[ot].n.toLowerCase()}, that’s already running)`:''}:</p>`;
    for(const[k,T]of Object.entries(LKT)){if(k==ot)continue;const st=lkStats(k,U[k]);btn+=B(`${T.n} · ${lkMoney(T.cost)} → ${lkMoney(st.pay)} in ${(st.d/24).toFixed(1)} days`,`lkbuy_${i}_${k}`)}}}
  h+=`<p style="font-weight:800">Waiting to be collected: ${lkMoney(c)}</p>`;btn=(c>=1?B('Collect '+lkMoney(c),'lkc',1):'')+btn+B('Upgrades','lkup')}
 $('menub').innerHTML=h+`<div class="act" style="flex-wrap:wrap">${btn}${B('Done','lkx')}</div>`;dlg('menu',true);
 const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
 on('lkx',()=>dlg('menu',false));on('lkup',()=>lkUI('up'));on('lkback',()=>lkUI());
 on('lkc',()=>{S.money+=c;S.lkCash-=c;S.lkcTot=(S.lkcTot||0)+c;lkSave();save();hud();snd(990,.2);setTimeout(()=>snd(1320,.25),140);toast(`You collect ${lkMoney(c)}.`,2200);lkUI()});
 for(let i=0;i<2;i++)for(const k of Object.keys(LKT))on(`lkbuy_${i}_${k}`,()=>{const T=LKT[k];if(S.money<T.cost){toast(`You need ${lkMoney(T.cost)} for a ${T.n.toLowerCase()} batch.`,2400);return}const st=lkStats(k,S.lkUp[k]);S.money-=T.cost;S.lkB[i]={t:k,l:st.d,d:st.d,r:st.pay/st.d};lkSave();lkShow();save();hud();snd(660,.12);setTimeout(()=>snd(880,.15),120);toast(`Your crew is ready to ${T.v}. The batch runs ${(st.d/24).toFixed(1)} days. Step outside and back in to see them set up.`,3800);lkUI()});
 for(const k of Object.keys(LKT))on('lu_'+k,()=>{const n=S.lkUp[k],cost=LK_TIER_COST[n];if(S.money<cost){toast(`You need ${lkMoney(cost)}.`,2000);return}S.money-=cost;S.lkUp[k]=n+1;lkSave();save();hud();snd(880,.15);toast(`${LKTIER[k][n]} installed. Your next ${LKT[k].n.toLowerCase()} batch gets it.`,3200);lkUI('up')});
 for(const k of Object.keys(LKB))on('lb_'+k,()=>{const b=LKB[k];if(S.money<b.c){toast(`You need ${lkMoney(b.c)}.`,2000);return}S.money-=b.c;S.lkUp[k]=1;lkSave();save();hud();lkShow();snd(880,.15);toast(`${b.n}: done.`,2400);lkUI('up')})}
// ---- inside: one or two work areas, each showing its product and the upgrades you've bought for it
function lkWorker(shirt,pants,hair,skin){const g=new T.Group(),q=new G(),f=tf(0,0,0,0);q.box(f,-.11,0,0,.18,.82,.2,pants);q.box(f,.11,0,0,.18,.82,.2,pants);q.box(f,0,.8,0,.48,.62,.28,shirt);q.box(f,0,1.45,0,.26,.28,.26,skin);q.box(f,0,1.67,-.04,.29,.1,.3,hair);for(const e of[-.06,.06])q.box(f,e,1.6,.131,.035,.035,.01,'#222');g.add(q.mesh(mat));
 const arm=x=>{const a=new T.Group(),aq=new G(),af=tf(0,0,0,0);aq.box(af,0,-.56,0,.13,.58,.18,shirt);aq.box(af,0,-.62,0,.12,.1,.14,skin);a.add(aq.mesh(mat));a.position.set(x,1.38,0);g.add(a);return a};return{g,aL:arm(-.31),aR:arm(.31)}}
const LK_SK=['#e7bd9b','#c98f67','#8a5a3c'];
function lkStation(q,f,ob,add,t,n,X,wid){const glass=()=>new T.MeshLambertMaterial({color:0xbfe8ff,transparent:true,opacity:.45});
 if(t=='w'){const rows=n>=3?[-.6,-2.4,-4.1]:[-.9,-3.2],L=wid;for(const z of rows){q.box(f,X,0,z,L,.42,.7,n>=2?'#e8e8e4':'#5a3d26');ob(X,z,L/2,.38);for(let x=X-L/2+.35;x<=X+L/2-.3;x+=.75){const h=.5+Math.abs(Math.sin(x*3+z))*.35+(n>=4?.12:0);q.box(f,x,.42,z,.06,h,.06,'#3f6b2a');q.box(f,x,.42+h*.45,z,.42,.16,.42,'#4f8f34');q.box(f,x,.42+h*.7,z,.32,.15,.32,'#5fa83e');q.box(f,x,.42+h,z,.18,.18,.18,'#77c24b')}
   if(n>=2){q.box(f,X,.44,z+.42,L,.06,.06,'#f2f2f2');q.box(f,X-L/2-.3,0,z,.5,.7,.5,'#2f6fe0')}
   const m=new T.Mesh(new T.PlaneGeometry(L-.4,n>=1?.7:.5),new T.MeshBasicMaterial({color:n>=1?0xfff4e6:0xe6c6ff,side:T.DoubleSide}));m.rotation.x=PI/2;m.position.set(X,3.2,z);room.add(m);q.box(f,X,3.25,z,L-.2,.08,.8,'#333')}
  if(n>=4)for(const zz of[-1.5,-3.5]){q.box(f,X+L/2+.6,1.8,zz,.12,.8,.8,'#555');q.box(f,X+L/2+.53,1.8,zz,.02,.6,.6,'#222')}
  if(n>=5){for(const k of[0,1,2]){q.box(f,X-L/2+.4+k*.5,0,-5.2+.35,.32,1.3,.32,'#2f8a4a');q.box(f,X-L/2+.4+k*.5,1.3,-5.2+.35,.12,.15,.12,'#bbb')}}
  const a=add(lkWorker('#5b6b3a','#2b2f36','#2b2320',LK_SK[0]),X-L/2+.6,rows[0]-.9,PI/2);const can=new G();can.box(tf(0,0,0,0),0,-.75,.12,.22,.22,.3,'#3c8f4a');a.aR.add(can.mesh(mat));a.kind='water';a.x0=X-L/2+.6;a.x1=X+L/2-.6;
  add(lkWorker('#8a6a3a','#3b4658','#1a1410',LK_SK[1]),X,rows[1]-.85,0).kind='trim';if(n>=5)add(lkWorker('#3c5a3c','#22262e','#3a2a1a',LK_SK[2]),X+L/4,rows[rows.length-1]+.85,PI).kind='trim'}
 else if(t=='c'){const tb=(x,z)=>{q.box(f,x,0,z,3.2,.85,1.3,'#d9d6cf');q.box(f,x,.85,z,3.3,.04,1.4,'#f2f2f0');ob(x,z,1.65,.7);for(let k=0;k<4;k++){q.box(f,x-1.1+k*.7,.89,z-.2,.3,.06,.25,'#ffffff');q.box(f,x-1.1+k*.7+.15,.89,z+.35,.12,.08,.08,'#e8eef8')}};tb(X,-2);
  if(n>=1)for(const dx of[-1.3,1.3]){q.box(f,X+dx,.89,z0(-2)+.1,.3,.06,.3,'#2a2a2a');q.box(f,X+dx,.95,-2+.1,.22,.01,.12,'#5fe08a')}
  if(n>=2){q.box(f,X+1.9,0,-2,.7,1.1,.7,'#5d6168');q.box(f,X+1.9,1.1,-2,.6,.08,.5,'#2a2a2a');ob(X+1.9,-2,.38,.38)}
  if(n>=3){tb(X,-4.1);add(lkWorker('#ececea','#2b2f36','#2b2320',LK_SK[2]),X+.6,-3.1,PI).kind='bag'}
  if(n>=4){q.box(f,X-2.1,0,-4.3,.9,1.8,.9,'#4c545c');q.box(f,X-2.1,1.8,-4.3,.5,.4,.5,'#7a8288');ob(X-2.1,-4.3,.48,.48)}
  if(n>=5){for(let i=0;i<8;i++)q.box(f,X+1.6+(i%2)*.5,(i/2|0)*.18,-4.6,.45,.16,.36,'#c8b089');q.box(f,X+2.2,0,-3.2,.8,.8,.6,'#3a3a3a');q.box(f,X+2.2,.8,-3.2,.5,.25,.4,'#2a5a2a')}
  add(lkWorker('#f0f0ee','#2b2f36','#1a1410',LK_SK[0]),X-.6,-1.2,PI).kind='cut';add(lkWorker('#d9d9d6','#22262e','#3a2a1a',LK_SK[1]),X+.6,-2.85,0).kind='bag'}
 else if(t=='m'){const liq=new T.MeshBasicMaterial({color:0x6fd8ff}),grn=new T.MeshBasicMaterial({color:0x8dff6a}),z=-2.2;
  q.box(f,X,0,z,3.6,.9,1.2,'#9aa3aa');q.box(f,X,.9,z,3.7,.04,1.3,'#c4ccd2');ob(X,z,1.85,.65);q.box(f,X-1.2,.94,z,.5,.12,.5,'#222');q.box(f,X-1.2,1.02,z,.3,.02,.3,'#ff7a1a');
  for(let k=0;k<3;k++){const b=new T.Mesh(new T.CylinderGeometry(.11,.11,.3,12),glass());b.position.set(X+.1+k*.45,1.09,z-.25);room.add(b);const l=new T.Mesh(new T.CylinderGeometry(.1,.1,.16,12),k==1?grn:liq);l.position.set(X+.1+k*.45,1.02,z-.25);room.add(l)}
  const fl=new T.Mesh(new T.SphereGeometry(.2,14,10),glass());fl.position.set(X-1.2,1.3,z);room.add(fl);const fq=new T.Mesh(new T.SphereGeometry(.17,12,8),liq);fq.position.copy(fl.position);room.add(fq);(LK.fl=LK.fl||[]).push(fq);const nk=new T.Mesh(new T.CylinderGeometry(.04,.04,.35,8),glass());nk.position.set(X-1.2,1.62,z);room.add(nk);
  const pts=[[X-1.2,1.78,z],[X-.6,1.95,z],[X+.1,1.6,z-.25],[X+.1,1.24,z-.25]].map(p=>new T.Vector3(...p));room.add(new T.Line(new T.BufferGeometry().setFromPoints(new T.CatmullRomCurve3(pts).getPoints(20)),new T.LineBasicMaterial({color:0xd8f4ff})));
  q.box(f,X+1.3,.94,z+.25,.6,.03,.4,'#7a8a96');for(let k=0;k<6;k++)q.box(f,X+1.1+(k%3)*.18,.97,z+.15+(k/3|0)*.18,.1,.04,.1,'#8fe3ff');
  if(n>=1){q.box(f,X,2.3,z,3.4,.6,1.1,'#8a9298');q.box(f,X,2.3,z+.56,3.2,.4,.02,'#1b1f22');q.box(f,X+1.5,2.9,z,.25,1.1,.25,'#8a9298')}
  if(n>=2){const v=new T.Mesh(new T.CylinderGeometry(.55,.55,1.6,16),new T.MeshLambertMaterial({color:0xb8c0c6}));v.position.set(X+2.1,.8,-4.2);room.add(v);ob(X+2.1,-4.2,.6,.6);q.box(f,X+2.1,1.6,-4.2,.3,.3,.3,'#666')}
  if(n>=3){q.box(f,X-2.1,0,-4.5,.9,1.9,.45,'#6d6f73');ob(X-2.1,-4.5,.48,.25);for(let r=0;r<3;r++)for(let k=0;k<3;k++){const b=new T.Mesh(new T.CylinderGeometry(.07,.07,.22,8),glass());b.position.set(X-2.4+k*.3,.55+r*.55,-4.4);room.add(b)}}
  if(n>=4)for(let k=0;k<3;k++){q.box(f,X-.6+k*.65,0,-4.6,.55,1,.55,'#2f6fb0');q.box(f,X-.6+k*.65,1,-4.6,.58,.05,.58,'#1d4a7a')}
  const hz=(x,zz,h)=>{const o=add(lkWorker('#e8c62a','#e8c62a','#e8c62a','#e7bd9b'),x,zz,h);const m=new G();m.box(tf(0,0,0,0),0,1.42,.14,.2,.16,.06,'#1b1b1b');m.box(tf(0,0,0,0),0,1.36,.18,.1,.1,.06,'#444');o.g.add(m.mesh(mat));o.kind='stir'};
  hz(X-.4,-1.2,PI);hz(X+.4,-3.3,0);if(n>=5)hz(X+1.4,-1.2,PI)}}
function z0(v){return v}
function lkEnter(){if(S.wanted){toast('Not with the sheriff on you. Lose them first.',2400);return}const run=lkRun(),U=S.lkUp;S.place='lockup';S.mode='in';room.clear();LK.fl=[];const w=14,d=10,Hh=4,q=new G(),f=tf(0,0,0,0),obs=[],ob=(x,z,hw,hd)=>obs.push([x,z,hw,hd]);
 for(let i=0;i<w;i++)for(let j=0;j<d;j++){const x=-w/2+i,z=-d/2+j;q.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],(i+j)%2?'#8a8a86':'#93938f')}q.box(f,0,Hh,0,w,.1,d,'#6b6f73');
 const wall='#9aa1a6';q.box(f,0,0,-d/2-.1,w,Hh,.2,wall);q.box(f,0,0,d/2+.1,w,Hh,.2,wall);q.box(f,-w/2-.1,0,0,.2,Hh,d,wall);q.box(f,w/2+.1,0,0,.2,Hh,d,wall);for(let x=-w/2+.4;x<w/2;x+=.8)q.box(f,x,0,-d/2+.01,.06,Hh,.04,'#899096');
 q.box(f,0,0,d/2-.04,1.2,2.3,.08,'#55606a');q.box(f,-4,0,d/2-.04,4,3.4,.06,'#9aa2a8');
 q.box(f,4.6,0,3.6,1.6,.76,.75,'#4a3424');q.box(f,4.6,.76,3.6,1.7,.05,.8,'#2f2219');q.box(f,4.6,.81,3.45,.7,.45,.05,'#111');q.box(f,4.6,.86,3.42,.62,.36,.02,'#2f6fe0');q.box(f,4.5,.81,3.75,.45,.03,.15,'#222');q.box(f,4.6,0,4.25,.45,.45,.45,'#333');ob(4.6,3.6,.85,.42);
 if(U.cam){q.box(f,1.2,3.4,d/2-.25,.3,.22,.3,'#2a2a2a');q.box(f,1.2,3.42,d/2-.42,.08,.08,.04,'#ff3030');q.box(f,5.4,1.1,3.3,.5,.35,.05,'#111');q.box(f,5.4,1.12,3.28,.44,.29,.01,'#3a5a3a')}
 const W=[],add=(o,x,z,h)=>{o.g.position.set(x,0,z);o.g.rotation.y=h||0;room.add(o.g);W.push(o);return o};
 if(run.length==2){q.box(f,-.3,0,-2.5,.1,2.2,4.6,'#7a8288');lkStation(q,f,ob,add,run[0].t,U[run[0].t],-3.6,4.6);lkStation(q,f,ob,add,run[1].t,U[run[1].t],3,4.6)}
 else if(run.length==1){const t=run[0].t;if(t=='w')lkStation(q,f,ob,add,t,U[t],-1.5,8);else{lkStation(q,f,ob,add,t,U[t],-3,0);lkStation(q,f,ob,add,t,U[t],2.4,0)}}
 else{q.box(f,-1,0,-2,3.2,.8,1.2,'#7a5a3a');ob(-1,-2,1.6,.6);for(const x of[-2,0])q.box(f,x,0,-.9,.45,.45,.45,'#333');add(lkWorker('#5b6470','#2b2f36','#1a1410',LK_SK[1]),-2,-.9,PI).kind='idle';add(lkWorker('#7b5a3a','#22262e','#3a2a1a',LK_SK[2]),0,-.9,PI).kind='idle'}
 room.add(q.mesh(mat,0,0));room.add(new T.HemisphereLight(0x9098a8,0x303034,.9));for(const[x,z]of[[-3,-2],[3,-2],[0,2.5]]){const p=new T.PointLight(run.length&&run[0].t=='w'?0xf0d8ff:0xe8ecff,5,10,1.4);p.position.set(x,Hh-.4,z);room.add(p)}
 LK.W=W;LK.at=0;RM={w,d,obs,seats:[],clerk:new T.Object3D(),cx:99,cz:99};world.visible=false;sky.visible=false;room.visible=true;sun.visible=hemi.visible=false;S.ix=0;S.iz=d/2-1.1;S.yaw=0;S.pitch=0;
 toast(run.length?`Your crew is working: ${run.map(b=>LKT[b.t].n.toLowerCase()).join(' and ')}. The computer by the door runs the business.`:'Nobody’s working yet. Buy a batch on the computer by the door.',4200)}
function lkInTick(dt){if(S.place!='lockup'||!LK.W)return;LK.at+=dt;const t=LK.at;
 for(let i=0;i<LK.W.length;i++){const o=LK.W[i],ph=t*3+i*1.7;
  if(o.kind=='water'){o.g.position.x=o.x0+((Math.sin(t*.35+i)+1)/2)*(o.x1-o.x0);o.aR.rotation.x=-1.1+Math.sin(ph)*.15;o.aL.rotation.x=Math.sin(ph*.5)*.2}
  else if(o.kind=='trim'){o.aR.rotation.x=-1.3+Math.sin(ph*2.2)*.35;o.aL.rotation.x=-1.0+Math.sin(ph*2.2+1)*.2;o.g.rotation.y=(o.g.rotation.y>1?PI:0)+Math.sin(t*.4+i)*.3}
  else if(o.kind=='bag'||o.kind=='cut'){o.aR.rotation.x=-1.25+Math.sin(ph*2.6)*.3;o.aL.rotation.x=-1.25+Math.cos(ph*2.6)*.25;o.aR.rotation.z=Math.sin(ph*1.3)*.15}
  else if(o.kind=='stir'){o.aR.rotation.x=-1.3+Math.sin(ph*1.8)*.12;o.aR.rotation.z=Math.cos(ph*1.8)*.25;o.aL.rotation.x=-.9}
  else o.aR.rotation.x=-.3+Math.sin(ph*.5)*.1}
 if(LK.fl)for(let k=0;k<LK.fl.length;k++)LK.fl[k].scale.setScalar(.92+Math.sin(t*6+k)*.08)}
function lkInAction(){const x=S.ix,z=S.iz;if(Math.hypot(x-4.6,z-3.6)<1.5)return['Use the computer',()=>lkUI()];if(z>RM.d/2-1.9&&Math.abs(x)<1.6)return['Leave the lockup',lkLeave];return null}
function lkLeave(){room.visible=false;room.clear();LK.W=null;LK.fl=null;S.mode='walk';S.place=null;world.visible=sky.visible=sun.visible=hemi.visible=true;const s=lkSpot(S.lockup);if(s&&s.dx!=null){S.x=s.dx;S.z=s.dz;S.y=ground(S.x,S.z);S.yaw=s.r+PI}S.pitch=0}
function lkOffer(){if(!S.lockup||S.mode!='walk')return null;const s=lkSpot(S.lockup);if(!s||s.dx==null||Math.hypot(S.x-s.dx,S.z-s.dz)>2.6)return null;
 if(LK.raid)return['Your lockup is being hit',()=>toast('Take care of the crew hitting your lockup first.',2200)];return visitDoor('lockup',S.lockup,['Go into your lockup',()=>{S.host=null;lkEnter()}])}
// ---- production and raids
function lkCanRaid(){try{return S.mode!='title'&&!S.place&&(S.mode=='walk'||S.mode=='drive')&&!S.wanted&&!(RV&&RV.on)&&CORN.st!='hold'&&REAL.m!=5&&!(typeof H!='undefined'&&H.job)&&!S.hLoot&&!(typeof BF!='undefined'&&BF.on)&&!(typeof bhS=='function'&&(()=>{const b=bhS();return b&&b.job})())&&S.place!='vhall'&&lkRun().length>0}catch(e){return false}}
function lkTick(dt){if(!S.lockup||S.mode=='title'){LK.lt=null;return}// production runs on time actually played (1 game hour per real minute, the clock's normal speed), so sleeping or waiting to skip the clock doesn't speed up batches
 let d=Math.min(Math.max(0,dt),.5)/60;LK.lt=S.t;
 if(d>0){S.lkH=(S.lkH||0)+d;if(!S.lkNext)S.lkNext=S.lkH+12+Math.random()*12;
  for(const b of S.lkB){if(!(b.l>0))continue;const use=Math.min(d,b.l);S.lkCash=(S.lkCash||0)+use*b.r;b.l-=use;if(b.l<=0){b.l=0;lkShow();toast(`Your ${LKT[b.t].n.toLowerCase()} batch at ${lkSpot(S.lockup).n} is finished. Collect the money and restock.`,4500);snd(660,.15)}}}
 // the raid clock only runs while something's producing: a fresh batch gets 12-24 minutes of play before the first chance of a raid
 if(!LK.raid&&!lkRun().length){if(!S.lkGr)S.lkGr=12+Math.random()*12;S.lkNext=S.lkH+S.lkGr}else S.lkGr=0;
 if(!LK.raid&&S.lkH>=S.lkNext&&S.lkNext){if(lkCanRaid()){if(Math.random()<.4)lkRaidStart();S.lkNext=S.lkH+18+Math.random()*16}else S.lkNext=S.lkH+1}
 if(LK.raid)lkRaidTick(dt);LK.saveT-=dt;if(LK.saveT<=0){LK.saveT=3;lkSave()}}
function lkRaidStart(){const s=lkSpot(S.lockup);if(!s||s.dx==null)return;const gang=GANGS[1+(Math.random()*2|0)],grp={gang,yelled:0,mission:1},foes=[];
 const nx=Math.sin(s.r),nz=Math.cos(s.r);for(let i=0;i<4;i++){const fw=1.8+Math.random()*2.6,sd=(i-1.5)*1.6+(Math.random()-.5);let x=s.dx+nx*fw+nz*sd,z=s.dz+nz*fw-nx*sd;for(let k=0;k<8;k++){const q=hit(x,z,.45,ground(x,z));if(!q[2])break;x=q[0];z=q[1]}const f=addFoe(x,z,{x,z},grp,false);f.noCar=1;f.loot=0;const wf=[givePipe,giveKnife,null][Math.random()*3|0];if(wf)wf(f);foePlace(f);foes.push(f)}
 const cam=S.lkUp.cam;LK.raid={t:LK_RAID_T+(cam?60:0),foes,s};snd(200,.3,'sawtooth',.07);setTimeout(()=>snd(160,.3,'sawtooth',.07),300);
 toast(cam?`Your cameras caught ${gang.n} rolling up on your lockup on ${s.n}! You’ve got a head start. Get over there.`:`${gang.n} are hitting your lockup on ${s.n}! Get over there and run them off before they make off with your supply.`,5200)}
function lkRaidEnd(){const r=LK.raid;if(!r)return;for(const f of r.foes)if(FOES.includes(f)&&f.st!='ko')foeRemove(f);LK.raid=null;const b=$('lkb');if(b)b.style.display='none';if(LK.gd){LK.gd.ko=0;LK.gd.hp=100}lkGuardPlace()}
function lkGuardTick(dt,live){const g=LK.gd;if(!g)return;if(g.ko){g.m.rotation.x=lerp(g.m.rotation.x,-PI/2,Math.min(1,dt*6));return}g.cd=Math.max(0,g.cd-dt);
 let tgt=null,bd=30;for(const f of live){const d=Math.hypot(f.x-g.x,f.z-g.z);if(d<bd){bd=d;tgt=f}}if(!tgt)return;const dx=tgt.x-g.x,dz=tgt.z-g.z,dd=Math.hypot(dx,dz)||1;
 if(dd>1.3){g.x+=dx/dd*Math.min(dd-1.2,4*dt);g.z+=dz/dd*Math.min(dd-1.2,4*dt)}else if(!g.cd){g.cd=1;tgt.hp-=15;try{foeBar(tgt)}catch(e){}snd(180,.06,'square',.05);if(tgt.hp<=0)foeKO(tgt)}
 g.m.position.set(g.x,ground(g.x,g.z),g.z);g.m.rotation.y=Math.atan2(dx,dz);
 for(const f of live){if(Math.hypot(f.x-g.x,f.z-g.z)<1.7&&f.st!='chase'&&f.st!='wind'){f.gcd=(f.gcd||0)-dt;f.h=Math.atan2(g.x-f.x,g.z-f.z);if(f.gcd<=0){f.gcd=1.4;g.hp-=9;if(g.hp<=0){g.ko=1;toast('Your guard went down! Get in there.',2600);snd(140,.3,'sawtooth',.06)}}}}}
function lkRaidTick(dt){const r=LK.raid;r.t-=dt;const live=r.foes.filter(f=>f.st!='ko');for(const f of live){const q=hit(f.x,f.z,.4,f.y);if(q[2]){f.x=q[0];f.z=q[1];foePlace(f)}if(Math.hypot(f.x-r.s.dx,f.z-r.s.dz)>45){f.x=r.s.dx+Math.sin(r.s.r)*2.5;f.z=r.s.dz+Math.cos(r.s.r)*2.5;f.st='home';foePlace(f)}}try{lkGuardTick(dt,live)}catch(e){}
 if(!live.length){lkRaidEnd();snd(990,.2);setTimeout(()=>snd(1320,.25),140);toast('Your lockup is safe. The crew that hit it is laid out.',3600);return}
 if(r.t<=0){const run=lkRun(),hit=run.length?run[Math.random()*run.length|0]:null;let lostH=0;if(hit){lostH=Math.min(hit.l,(hit.d||72)*.33);hit.l=Math.max(0,hit.l-lostH);if(hit.l<.01)hit.l=0}lkSave();lkRaidEnd();lkShow();snd(200,.5,'sawtooth',.08);
  toast(hit?`Too late. They hit your lockup and ran off with ${lostH>=24?(lostH/24).toFixed(1).replace(/\.0$/,'')+' day'+(lostH>=48?'s':''):Math.round(lostH)+' hours'} of ${LKT[hit.t].n.toLowerCase()} supply.${hit.l>0?' The rest of the batch is still going.':' That batch is gone. Restock it on the computer.'}`:'Too late. They tossed your lockup, but there was nothing running to take.',5200);return}
 let b=$('lkb');if(!b){b=document.createElement('div');b.id='lkb';b.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 126px);left:12px;width:min(320px,calc(100vw - 154px));z-index:12;background:#2a0f24cc;color:#fff;border-radius:10px;padding:7px 10px;font:800 13px/1.2 system-ui,sans-serif;pointer-events:none';document.body.appendChild(b)}
 b.style.display='block';const m=Math.floor(r.t/60),sec=Math.floor(r.t%60);b.textContent=`Lockup raid on ${r.s.n} · ${m}:${String(sec).padStart(2,'0')} · ${live.length} left`+(LK.gd?(LK.gd.ko?' · guard down':' · guard fighting'):'')}
function lkMarks(o){if(!S.lockup)return;const s=lkSpot(S.lockup);if(!s||s.dx==null)return;o.push([s.dx,s.dz,LK.raid?'Lockup raid!':'Your lockup',LK.raid?'#e2412f':'#8a4fd0'])}
// McGuire offers the three spots when you hold his corner, and lets you move later
function lkChoose(show,B,head){const cur=S.lockup;show(`<h2>The Realist</h2>${head}<p>“It’s a little warehouse. You put people in it to grow weed, cut and bag coke, or cook meth. You buy the supplies on the computer inside and they work it. Weed’s cheap, meth costs the most, but put money into upgrades and any of ’em can pay.”</p><p>“Other crews will try to hit it. If they get in, they run off with part of whatever you’ve got cooking. Keep your eyes open. Pick your spot.”</p>`,
  LKS.map(s=>B(s.n+(s.big?' (bigger)':'')+(cur==s.k?' (yours)':''),'lk'+s.k,cur?0:1)).join('')+(cur?B('Keep it where it is','rx',1):''));
 for(const s of LKS)$('lk'+s.k).onclick=()=>{const was=S.lockup;S.lockup=s.k;if(!was){S.lkCash=0;S.lkH=0;S.lkNext=12+Math.random()*12}if(LK.raid)lkRaidEnd();lkSave();lkShow();realSave();save();dlg('menu',false);snd(880,.15);toast(`Your lockup is on ${s.n}. It’s marked on your map. Go buy your first batch.`,3600)};
 if(cur)$('rx').onclick=()=>dlg('menu',false)}
// account sync for the lockup: upgrades never go down; batches and money waiting come from whichever device saved last
function lkCloudOut(){return{u:S.lkUp,b:S.lkB.map(b=>({t:b.t,l:+(+b.l).toFixed(2),d:b.d,r:+(+b.r).toFixed(3)})),c:+(S.lkCash||0).toFixed(2),ts:S.lkTs||0}}
function lkCloudIn(d){if(!d||typeof d!='object')return;let ch=0;const u=d.u&&typeof d.u=='object'?d.u:{};
 for(const k of['w','c','m']){const n=Math.min(5,Math.max(0,u[k]|0));if(n>(S.lkUp[k]|0)){S.lkUp[k]=n;ch=1}}for(const k of['cam','guard','crew'])if(u[k]&&!S.lkUp[k]){S.lkUp[k]=1;ch=1}
 if((+d.ts||0)>(S.lkTs||0)){S.lkB=Array.isArray(d.b)?d.b.filter(b=>b&&LKT[b.t]).slice(0,2).map(b=>({t:b.t,l:Math.max(0,+b.l||0),d:+b.d||72,r:Math.max(0,+b.r||0)})):[];S.lkCash=Math.max(0,+d.c||0);S.lkTs=+d.ts;ch=1}
 if(ch){try{localStorage.gtaLock=JSON.stringify(Object.assign(JSON.parse(localStorage.gtaLock||'{}'),{ts:S.lkTs,c:S.lkCash,b:S.lkB,u:S.lkUp}))}catch(e){}try{lkShow()}catch(e){}}}

// ---- your own map marker: tap the big map to drop one; a yellow beam marks it in the world and it pins to the minimap edge
function pinSet(x,z,name){if(S.pin&&Math.hypot(S.pin.x-x,S.pin.z-z)<45){S.pin=null;toast('Marker removed.',1400);snd(500,.06,'square',.04);return}S.pin={x,z};toast(name?`Marker set at ${name}. Follow the yellow beam.`:'Marker set. Follow the yellow beam.',2000);snd(880,.06,'square',.05)}
function pinTick(){if(!LK.pinB){const m=new T.Mesh(new T.CylinderGeometry(1.3,1.3,140,14,1,true),new T.MeshBasicMaterial({color:0xffd84a,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false,fog:false}));m.visible=false;world.add(m);LK.pinB=m}
 const b=LK.pinB,p=S.pin;b.visible=!!p&&S.mode!='in'&&S.mode!='title';if(!p)return;b.position.set(p.x,ground(p.x,p.z)+69,p.z);if(Math.hypot(S.x-p.x,S.z-p.z)<10&&S.mode!='in'){S.pin=null;b.visible=false;toast('You reached your marker.',1600);snd(990,.08,'square',.05)}}
function pinMapUI(){const m=$('map');if(!m)return;const pp=m.querySelector('p');if(pp)pp.textContent='The red arrow is you. Tap anywhere to drop a marker with a yellow beam. Tap it again to remove it.';let b=$('pinx');if(!b){const act=m.querySelector('.act');if(!act)return;b=document.createElement('button');b.id='pinx';b.type='button';b.textContent='Clear marker';b.onclick=()=>{S.pin=null;toast('Marker removed.',1400);mapOpen()};act.insertBefore(b,act.firstChild)}b.style.display=S.pin?'':'none'}
//LK_END

// ---- Paul Porter Park, laid out from satellite imagery ----
const PPX=sx=>340.2+(sx-783.5)*.3906,PPZ=sy=>-283+(sy-49)*.3906; // traced image pixels -> game metres
const PP={
 loop:[[660,550],[650,470],[655,400],[690,345],[760,326],[840,330],[910,352],[945,392],[950,450],[930,500],[890,550],[840,578],[790,583]],
 rail:[[700,322],[770,312],[850,316],[920,338],[958,385],[963,450],[940,510],[900,560]],
 walk:[[790,500],[790,565]],
 park:[[650,560],[900,560],[905,600],[640,605]]};
function ppStrip(pts,w,col,lift,matl){const q=new G();for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2,n=Math.max(1,Math.ceil(l/3));
  for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,x0=ax+dx*t0,z0=az+dz*t0,x1=ax+dx*t1,z1=az+dz*t1,y=(x,z)=>ground(x,z)+lift;
   q.quad([x0-nx,y(x0-nx,z0-nz),z0-nz],[x0+nx,y(x0+nx,z0+nz),z0+nz],[x1+nx,y(x1+nx,z1+nz),z1+nz],[x1-nx,y(x1-nx,z1-nz),z1-nz],col)}}world.add(q.mesh(matl,0))}
function ppPoly(pts,col,lift,matl){const q=new G(),cx=pts.reduce((a,p)=>a+p[0],0)/pts.length,cz=pts.reduce((a,p)=>a+p[1],0)/pts.length;
 for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];for(let k=0;k<4;k++){const t0=k/4,t1=(k+1)/4,P=(t,s)=>{const x=cx+(lerp(a[0],b[0],s)-cx)*t,z=cz+(lerp(a[1],b[1],s)-cz)*t;return[x,ground(x,z)+lift,z]};q.quad(P(t0,0),P(t1,0),P(t1,1),P(t0,1),col)}}world.add(q.mesh(matl,0))}
function ppDisc(x,z,r,col,lift,matl){const q=new G();for(let i=0;i<24;i++){const a0=i/24*PI*2,a1=(i+1)/24*PI*2;for(let k=0;k<3;k++){const P=(t,a)=>{const X=x+Math.sin(a)*r*t,Z=z+Math.cos(a)*r*t;return[X,ground(X,Z)+lift,Z]};q.quad(P(k/3,a0),P((k+1)/3,a0),P((k+1)/3,a1),P(k/3,a1),col)}}world.add(q.mesh(matl,0))}
function ppShelter(x,z,r,w,d,roof,posts){const y=ground(x,z),q=new G(),f=tf(x,y,z,r);q.box(f,0,-.3,0,w+.6,.45,d+.6,'#bdb8ad');
 const px=w/2-.25,pz=d/2-.25;for(const sx of[-1,0,1])for(const sz of[-1,1])if(posts>4||sx){q.box(f,sx*px,.15,sz*pz,.28,2.75,.28,'#6d4f35');addOBB(...(p=>[p[0],p[2]])(f(sx*px,0,sz*pz)),r,.18,.18,y-1,y+3)}
 const e=.7,h0=2.9,h1=4.2;q.quad(f(-w/2-e,h0,d/2+e),f(w/2+e,h0,d/2+e),f(w/2-d/4,h1,0),f(-w/2+d/4,h1,0),roof);q.quad(f(w/2+e,h0,-d/2-e),f(-w/2-e,h0,-d/2-e),f(-w/2+d/4,h1,0),f(w/2-d/4,h1,0),roof);q.tri(f(w/2+e,h0,d/2+e),f(w/2+e,h0,-d/2-e),f(w/2-d/4,h1,0),roof);q.tri(f(-w/2-e,h0,-d/2-e),f(-w/2-e,h0,d/2+e),f(-w/2+d/4,h1,0),roof);
 q.box(f,0,2.75,0,w,.18,d,'#7a5a3e');const nt=Math.max(1,Math.floor(w/3.4));for(let i=0;i<nt;i++)ppTable(q,f,-w/2+w*(i+.5)/nt,0);
 world.add(q.mesh(mat))}
function ppTable(q,f,x,z){q.box(f,x,.72,z,1.9,.07,.8,'#8a6a45');for(const s of[-1,1]){q.box(f,x,.42,z+s*.62,1.9,.06,.3,'#8a6a45');q.box(f,x+s*.7,0,z,.12,.72,.12,'#555')}}
function ppTree(q,x,z,s){const y=ground(x,z),f=tf(x,y,z,0),g=['#3d6e32','#477a36','#35602c'][Math.abs(x*7+z*3|0)%3];q.box(f,0,0,0,.4*s,2.6*s,.4*s,'#5b4632');q.box(f,0,2.2*s,0,3.2*s,2.4*s,3.2*s,g);q.box(f,0,3.9*s,0,2.2*s,1.5*s,2.2*s,g);addOBB(x,z,0,.3*s,.3*s,y-1,y+3)}
function parkBuild(){const P=a=>a.map(([sx,sy])=>[PPX(sx),PPZ(sy)]);
 ppPoly(P(PP.park),'#b9b2a2',.14,roadMat);ppStrip(P(PP.loop),5,'#a9a294',.15,roadMat);ppStrip(P(PP.walk),2.2,'#d6d1c6',.17,paintMat);ppDisc(PPX(770),PPZ(485),6.5,'#d6d1c6',.17,paintMat);
 // little train track for the holiday train
 {const r=P(PP.rail);ppStrip(r,1.6,'#6b5a48',.16,paintMat);const q=new G();for(let i=0;i<r.length-1;i++){const[ax,az]=r[i],[bx,bz]=r[i+1],l=Math.hypot(bx-ax,bz-az),h=Math.atan2(bx-ax,bz-az);for(let t=0;t<l;t+=1){const x=ax+(bx-ax)*t/l,z=az+(bz-az)*t/l,y=ground(x,z)+.17,f=tf(x,y,z,h);q.box(f,0,0,0,1.4,.06,.22,'#4a3b2c');q.box(f,-.42,.06,0,.07,.07,1.02,'#8a8f94');q.box(f,.42,.06,0,.07,.07,1.02,'#8a8f94')}}world.add(q.mesh(mat,0))}
 // shelters: the big reservable one, the small first-come one, and the newer one on the east side
 ppShelter(PPX(712),PPZ(447),.35,15,11,'#8a3324',6);ppShelter(PPX(800),PPZ(470),0,6.5,10.5,'#6b4a32',4);ppShelter(PPX(933),PPZ(375),.2,11,7.5,'#5f666d',6);
 // small block building (restrooms) and the east building
 for(const[sx,sy,w,d,c,rc]of[[690,405,8,8,'#c9b79a','#4a4744'],[958,512,7,9,'#7a4a32','#4a3b30']]){const x=PPX(sx),z=PPZ(sy),y=ground(x,z),q=new G(),f=tf(x,y,z,.25);q.box(f,0,-.8,0,w,3.6,d,c);q.box(f,0,2.8,0,w+.5,.2,d+.5,rc);q.box(f,-w/4,0,d/2+.02,1,2.1,.06,'#3b4652');q.box(f,w/4,0,d/2+.02,1,2.1,.06,'#3b4652');world.add(q.mesh(mat));addOBB(x,z,.25,w/2,d/2,y-2,y+4)}
 // McDaniel Playground
 {const x=PPX(770),z=PPZ(385),y=ground(x,z),q=new G(),f=tf(x,y,z,.3);ppDisc(x,z,9,'#8a5a36',.16,paintMat);
  for(const[a,b]of[[-2,-1.5],[1.5,-1.5],[-2,1.5],[1.5,1.5]])q.box(f,a,0,b,.16,2.4,.16,'#2a5aa5');q.box(f,-.25,1.3,0,4,.14,3.4,'#e0b420');q.box(f,-.25,2.4,0,4.3,.12,3.7,'#c0181b');
  for(let k=0;k<6;k++)q.box(f,-2.6-k*.0,1.3-k*.22,-.6+0*k,.1,.06,.6,'#555');q.box(f,3.2,.05,0,.9,1.3,.12,'#2a5aa5');
  const sl=(s)=>q.quad(f(1.75,1.35,-.5+s),f(1.75,1.35,.5+s),f(5,.25,.5+s),f(5,.25,-.5+s),'#18a34a');sl(0);
  q.box(f,0,0,5.2,.14,2.6,.14,'#555');q.box(f,4.5,0,5.2,.14,2.6,.14,'#555');q.box(f,2.25,2.5,5.2,4.8,.14,.14,'#555');for(const sx of[1.2,3.3]){q.box(f,sx-.25,1.1,5.2,.03,1.4,.03,'#333');q.box(f,sx+.25,1.1,5.2,.03,1.4,.03,'#333');q.box(f,sx,.95,5.2,.6,.06,.25,'#222')}
  q.box(f,-5,0,-3,.12,.9,.12,'#555');q.box(f,-5,.9,-3,1.4,.5,.06,'#1b5e3a');world.add(q.mesh(mat));addOBB(x,z,.3,2.4,2,y-1,y+3)
  const sg=label('McDaniel Playground','#1b5e3a');sg.scale.multiplyScalar(.3);sg.position.set(x,y+3.6,z);world.add(sg)}
 // sand court with a net
 {const x=PPX(890),z=PPZ(410),y=ground(x,z),q=new G(),f=tf(x,y,z,.4);ppPoly([[x-6,z-4],[x+6,z-4],[x+6,z+4],[x-6,z+4]],'#d9c79a',.16,paintMat);q.box(f,-4.6,0,0,.1,2.4,.1,'#666');q.box(f,4.6,0,0,.1,2.4,.1,'#666');q.box(f,0,1.6,0,9.2,.8,.03,'#eeeeee');world.add(q.mesh(mat))}
 // round plaza with a small gazebo, benches and lamps along the walk
 {const x=PPX(770),z=PPZ(485),y=ground(x,z),q=new G(),f=tf(x,y,z,0);for(let i=0;i<6;i++){const a=i/6*PI*2;q.box(f,Math.sin(a)*1.8,0,Math.cos(a)*1.8,.16,2.5,.16,'#f2f2ec')}q.box(f,0,.1,0,4.2,.2,4.2,'#d8d2c4');q.quad(f(-2.4,2.5,2.4),f(2.4,2.5,2.4),f(0,3.6,0),f(0,3.6,0),'#3d4146');q.quad(f(2.4,2.5,-2.4),f(-2.4,2.5,-2.4),f(0,3.6,0),f(0,3.6,0),'#3d4146');q.tri(f(2.4,2.5,2.4),f(2.4,2.5,-2.4),f(0,3.6,0),'#3d4146');q.tri(f(-2.4,2.5,-2.4),f(-2.4,2.5,2.4),f(0,3.6,0),'#3d4146');world.add(q.mesh(mat))}
 {const q=new G();for(const[sx,sy,h]of[[780,520,0],[800,540,PI],[760,470,0],[740,470,.3],[850,470,1.2],[700,500,1.6]]){const x=PPX(sx),z=PPZ(sy),y=ground(x,z),f=tf(x,y,z,h);q.box(f,0,.42,0,1.6,.06,.45,'#7a5a3e');q.box(f,0,.5,-.22,1.6,.4,.05,'#7a5a3e');q.box(f,-.65,0,0,.08,.42,.4,'#333');q.box(f,.65,0,0,.08,.42,.4,'#333')}
  for(const[sx,sy]of[[805,510],[775,545],[805,575],[700,560],[870,560]]){const x=PPX(sx),z=PPZ(sy),y=ground(x,z),f=tf(x,y,z,0);q.box(f,0,0,0,.12,3.4,.12,'#2b2b2b');q.box(f,0,3.4,0,.4,.3,.4,'#fff3c4')}world.add(q.mesh(mat))}
 // trees, as in the photo: a cluster in the middle, one by the east loop, a line along the west side
 {const q=new G();for(const[sx,sy,s]of[[735,405,1.1],[760,415,1.2],[785,400,1],[745,440,.9],[805,420,1.1],[825,395,1],[870,485,1.3],[885,505,1.1],[860,520,1],[640,430,1.2],[635,470,1],[645,515,1.1],[620,390,1.3],[960,560,1.2],[985,520,1.1],[975,470,1.2],[700,600,1],[900,610,1.1]])ppTree(q,PPX(sx),PPZ(sy),s);world.add(q.mesh(mat))}
 // entrance sign at the parking lot
 {const x=PPX(760),z=PPZ(575),y=ground(x,z),q=new G(),f=tf(x,y,z,0);q.box(f,-1.6,0,0,.2,1.6,.2,'#5b4632');q.box(f,1.6,0,0,.2,1.6,.2,'#5b4632');q.box(f,0,.9,0,3.8,1.2,.14,'#1b5e3a');world.add(q.mesh(mat));const sg=label('Paul Porter Park','#1b5e3a');sg.scale.multiplyScalar(.52);sg.position.set(x,y+1.55,z+.3);world.add(sg)}
}

// ---- controllers: Xbox / PlayStation pads through the browser's standard mapping
// buttons: 0 A/✕ 1 B/○ 2 X/□ 3 Y/△ 4 LB 5 RB 6 LT 7 RT 8 View 9 Menu 10 L3 11 R3 12-15 d-pad up/down/left/right
const PAD={on:0,x:0,y:0,prev:[],held:{},foc:-1,navT:0,help:null};
const gpDZ=v=>Math.abs(v)<.18?0:Math.sign(v)*(Math.abs(v)-.18)/.82;
function gpKey(code,down){dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key:code=='Escape'?'Escape':'',bubbles:true}))}
function gpTap(code){gpKey(code,true);gpKey(code,false)}
function gpHold(name,code,on){if(on&&!PAD.held[name]){PAD.held[name]=code;gpKey(code,true)}else if(!on&&PAD.held[name]){gpKey(PAD.held[name],false);delete PAD.held[name]}}
function gpRelease(){for(const n in PAD.held)gpKey(PAD.held[n],false);PAD.held={}}
function gpMode(on){const h=$('help');if(h){if(PAD.help==null)PAD.help=h.textContent;h.textContent=on?'Left stick move · Right stick look · RT punch / gas · LT block / brake · A use · B get out / back · X inventory / radio · Y get in · RB weapon / drift · LB eat / horn · L3 run · R3 spot · D-pad map, cars, PvP, inventory · Menu button: menu':PAD.help}
 if(typeof touch!='undefined'&&touch)document.body.classList.toggle('touch',!on);if(on)toast('Controller connected. Press A to use, B to back out of menus.',3000)}
function gpDialog(){for(const id of['heist','menu','map','say','signin']){const e=$(id);if(e&&e.style.display=='flex')return e}return null}
function gpMenu(now,pressed,lx,dt){const d=gpDialog();if(!d)return;const bs=[...d.querySelectorAll('button')].filter(b=>b.offsetParent!==null&&!b.disabled);
 // the camera-jammer minigame steers with the stick
 gpHold('mL','KeyA',lx<-.4);gpHold('mR','KeyD',lx>.4);
 if(!bs.length)return;if(PAD.foc>=bs.length||PAD.foc<0||!PAD.fe||!bs.includes(PAD.fe))PAD.foc=bs.indexOf(PAD.fe)>=0?bs.indexOf(PAD.fe):-1;
 PAD.navT-=dt;let mv=0;if(pressed(12)||pressed(14))mv=-1;if(pressed(13)||pressed(15))mv=1;
 const ly=PAD.ly||0;if(!mv&&Math.abs(ly)>.6&&PAD.navT<=0){mv=ly>0?1:-1;PAD.navT=.24}if(Math.abs(ly)<.3)PAD.navT=0;
 if(mv){PAD.foc=PAD.foc<0?0:(PAD.foc+mv+bs.length)%bs.length}
 const f=bs[Math.max(0,PAD.foc)];if(PAD.fe&&PAD.fe!==f)PAD.fe.style.outline='';
 if(PAD.foc>=0&&f){f.style.outline='3px solid #ffd84a';f.style.outlineOffset='2px';if(mv)f.scrollIntoView({block:'nearest'});PAD.fe=f}
 if(pressed(0)){const t=PAD.foc>=0?f:bs[0];if(t){t.style.outline='';t.click();PAD.fe=null;PAD.foc=-1}}
 if(pressed(1)){const c=bs.find(b=>/^(Done|Okay|OK|Back|Stop|Close|Cancel|Not now|Got it|Leave|Thanks)\b/i.test(b.textContent.trim())||/x$/.test(b.id));if(PAD.fe)PAD.fe.style.outline='';PAD.fe=null;PAD.foc=-1;if(c)c.click();else gpTap('Escape')}}
function gpPoll(dt){PAD.x=0;PAD.y=0;const pads=navigator.getGamepads?navigator.getGamepads():[];let g=null;for(const p of pads)if(p&&p.connected){g=p;break}
 if(!g){if(PAD.on){PAD.on=0;gpRelease();gpMode(0)}return}
 const b=i=>{const q=g.buttons[i];return!!q&&(q.pressed||q.value>.5)},bv=i=>g.buttons[i]?g.buttons[i].value:0,ax=i=>gpDZ(g.axes[i]||0);
 if(!PAD.on){if(!(g.buttons.some(q=>q&&q.pressed)||g.axes.some(a=>Math.abs(a)>.5)))return;PAD.on=1;gpMode(1)}
 const now=g.buttons.map((q,i)=>b(i)),pr=PAD.prev,pressed=i=>now[i]&&!pr[i];PAD.prev=now;
 const lx=ax(0),ly=ax(1),rx=ax(2),ry=ax(3);PAD.ly=ly;
 if(S.mode=='title'){if(pressed(0)||pressed(9)){const go=$('go');if(go&&go.offsetParent)go.click()}return}
 if(open){gpHold('run','ShiftLeft',0);gpHold('blk','KeyK',0);gpHold('hb','Space',0);gpMenu(now,pressed,lx,dt);return}
 gpHold('mL','KeyA',0);gpHold('mR','KeyD',0);if(PAD.fe){PAD.fe.style.outline='';PAD.fe=null}PAD.foc=-1;
 const drive=S.mode=='drive'||S.mode=='helm',foot=!drive&&S.mode!='ride'&&S.mode!='train';
 if(rx||ry){S.yaw-=rx*2.6*dt;S.pitch=clamp(S.pitch-ry*1.7*dt,-1.3,1.3);S.lk=2}
 PAD.x=lx;PAD.y=drive?bv(7)-bv(6):-ly;
 gpHold('run','ShiftLeft',foot&&now[10]);gpHold('blk','KeyK',foot&&now[6]);gpHold('hb','Space',S.mode=='drive'&&now[5]);
 if(foot&&now[7]&&!(S.punchT>0))gpTap('KeyJ');
 if(pressed(0)){if(drive){if(action)action[1]()}else gpTap('KeyE')}
 if(pressed(3)&&foot)gpTap('KeyE');
 if(pressed(1)&&(S.mode=='drive'||S.mode=='ride'))S.mode=='ride'?(action&&action[1]()):gpTap('KeyG');
 if(pressed(5)&&foot)gpTap('KeyQ');
 if(pressed(4)){if(S.mode=='drive')gpTap('KeyH');else if(foot)gpTap('KeyF')}
 if(pressed(2)){if(S.mode=='drive'){const e=$('eat');if(e&&e.style.display!='none'&&/Radio|📻/.test(e.textContent))e.click()}else if(foot)gpTap('KeyI')}
 if(pressed(11))gpTap('KeyZ');
 if(pressed(12))gpTap('KeyM');if(pressed(13)&&foot)gpTap('KeyC');if(pressed(14))gpTap('KeyP');if(pressed(15)&&foot)gpTap('KeyI');
 if(pressed(9)){const m=$('chat');if(m&&m.style.display!='none')m.click()}}
//GP_END
let last=0,mt=0,ht=0,tt0=0;const cp=new T.Vector3();
function step(dt){try{gpPoll(dt)}catch(e){}
 const fx=clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x+PAD.x+drunkX(),-1,1),fy=clamp((keys.KeyW?1:0)-(keys.KeyS?1:0)+joy.y+PAD.y,-1,1),ax=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),ay=(keys.ArrowUp?1:0)-(keys.ArrowDown?1:0);if(ax||ay){S.yaw-=ax*2.2*dt;S.pitch=clamp(S.pitch+ay*1.4*dt,-1.3,1.3);S.lk=2}
 if(S.mode=='train'){cam.position.set(S.x,S.y+1.6,S.z);cam.rotation.set(S.pitch,S.yaw,0)}
 else if(S.mode=='ride')rideStep(dt);
 else if(S.mode=='helm')bfHelmStep(dt,fx,fy);
 else if(S.mode=='walk'||S.mode=='in'){const pin=S.windNear>0,run=(keys.ShiftLeft||keys.ShiftRight||Math.hypot(joy.x,joy.y)>.95)&&S.energy>2&&!pin,ins=S.mode=='in',sp=(ins?3:isBlock()?1.7:pin?3:run?7.5:3.6)*(S.slowT>0?.55:1),l=Math.hypot(fx,fy),m=l>1?1/l:1,s=Math.sin(S.yaw),c=Math.cos(S.yaw),vx=(c*fx-s*fy)*m*sp*dt,vz=(-s*fx-c*fy)*m*sp*dt;
  if(l>.05&&run&&!ins)S.energy=Math.max(0,S.energy-dt*.275);
  if(ins&&RM.walk){RM.walk(S.ix+vx,S.iz+vz,dt);cam.position.set(S.ix,1.62+(S.iy||0),S.iz)}else if(ins){S.ix=clamp(S.ix+vx,-RM.w/2+.4,RM.w/2-.4);S.iz=clamp(S.iz+vz,-RM.d/2+1.2,RM.d/2-.4);for(const[x,z,w,d]of RM.obs){const a=S.ix-x,b=S.iz-z,ex=w-Math.abs(a),ez=d-Math.abs(b);if(ex>0&&ez>0){if(ex<ez)S.ix=x+Math.sign(a||1)*w;else S.iz=z+Math.sign(b||1)*d}}RM.clerk.rotation.y=Math.atan2(S.ix-RM.clerk.position.x,S.iz-RM.clerk.position.z);cam.position.set(S.ix,1.62,S.iz);if(S.place=='monitor')monTick(dt);if(S.place=='vhall')vhTick(dt);if(S.place=='desco')dsTick(dt)}
  else{let X=clamp(S.x+vx,g.x0+25,g.x0+(g.nx-1)*g.dx-25),Z=clamp(S.z+vz,g.z0+25,g.z0+(g.nz-1)*g.dx-25);[X,Z]=hit(X,Z,.35,S.y);for(const o of(TRK?cars.concat([TRK]):cars)){const dx=X-o.x,dz=Z-o.z,s1=Math.sin(o.h),c1=Math.cos(o.h),lx=dx*c1-dz*s1,lz=dx*s1+dz*c1,K=KINDS[o.k],ex=K.w/2+.35-Math.abs(lx),ez=K.l/2+.35-Math.abs(lz);if(ex>0&&ez>0){let nx=lx,nz=lz;ex<ez?nx+=Math.sign(lx||1)*ex:nz+=Math.sign(lz||1)*ez;X=o.x+nx*c1+nz*s1;Z=o.z-nx*s1+nz*c1}}
   const gy=ground(X,Z,S.y);if(gy<-1.1){X=S.x;Z=S.z}S.x=X;S.z=Z;const ty=ground(X,Z,S.y);S.y=ty>S.y?lerp(S.y,ty,Math.min(1,dt*14)):Math.max(ty,S.y-dt*14);const bob=l>.05?Math.sin(performance.now()*.001*(run?11:7.5))*.035:0;cam.position.set(S.x,S.y+1.68+bob,S.z);monOut(dt)}
  cam.rotation.set(S.pitch,S.yaw,0)}
 else if(S.mode=='drive'&&isBoat(S.car)){const o=S.car;boatStep(o,dt,fx,fy);S.x=o.x;S.y=o.y;S.z=o.z;S.lk=Math.max(0,(S.lk||0)-dt);if(!S.lk&&Math.abs(o.v)>2){S.yaw*=Math.exp(-dt*3);S.pitch*=Math.exp(-dt*3)}S.pitch=clamp(S.pitch,-.9,.35);
  const dist=o.k=='jon'?7.4:9,ca=o.h+S.yaw,hgt=3.2-S.pitch*6;cp.set(o.x-Math.sin(ca)*dist,0,o.z-Math.cos(ca)*dist);cp.y=Math.max(o.y+hgt,ground(cp.x,cp.z,o.y+3)+1,.8);const k=Math.min(1,dt*9);if(cam.position.distanceTo(cp)>40)cam.position.copy(cp);else cam.position.lerp(cp,k);cam.lookAt(o.x,o.y+1.4,o.z)}
 else if(S.mode=='drive'){const o=S.car,K=KINDS[o.k],KV=K.v*(o.wv?1.15:1),air0=!!o.air&&(o.airT||0)>.2,sv0=[o.v,o.sl||0,o.w||0,o.h];let th=o.wreck?0:fy;if(o.fuel<=0&&th<0&&o.v<=.5)th=0;if(o.fuel<=0&&th>0){th=0;if(!S.ng){S.ng=1;toast('Out of gas. Get out and find another ride, or walk to Speedway for a gas can.');}}else if(o.fuel>0)S.ng=0;
  const n=nearRoad(o.x,o.z),on=n&&n[1]<1.5,hb=!!(keys.Space||S.hbT)&&!o.wreck;const ac=th>0?(o.v<0?22:KV*.24*(K.acc||1)*(1-o.v/KV)):th<0?(o.v>0?-22:-6):0;o.v+=ac*Math.abs(th)*dt;if(o.k=='kestrel'||o.k=='bnw'||o.k=='hellbird')try{gorchePops(o,th,dt)}catch(e){}o.v-=o.v*(.1+(on?(K.rd||0):(K.od!=null?K.od:.45))+(th?0:.3))*dt;if(Math.abs(o.v)<.15&&!th&&!hb&&Math.abs(o.sl||0)<.3)o.v=0;o.v=clamp(o.v,-9,KV);o.fuel=Math.max(0,o.fuel-Math.abs(o.v)*dt*.006);
  o.sl=o.sl||0;o.w=o.w||0;{const tg=clamp(o.wreck?0:fx,-1,1),be0=Math.atan2(o.sl,Math.max(Math.abs(o.v),1)),ctr=-tg*be0>0&&Math.abs(be0)>.06;o.st=lerp(o.st,tg,Math.min(1,dt*(ctr?16:8)))}{const bk=o.k=='moto'||o.k=='dirt',a=bk?.95:K.l*.3,b=bk?.95:K.l*.3,k2=a*b,bn=o.k=='bnw',mu=o.k=='bus'?8:(o.k=='moto'||o.k=='dirt')?13.5:bn?15.2:o.k=='kestrel'?14.8:(o.k=='sport'||o.k=='muscle')?14:o.k=='sedan'?12.5:11.5,half=mu*.5,N=3,h2=dt/N,dm0=(o.k=='bus'?.4:.6)/(1+Math.abs(o.v)*.04)*(bk?.8:1);const sat=x=>{const m=Math.abs(x);return Math.sign(x)*(m<1?m:Math.max(.86,1-.035*(m-1)))};for(let i=0;i<N;i++){const be=Math.atan2(o.sl,Math.max(Math.abs(o.v),1)),u=-o.st,ct=u*be>0&&Math.abs(be)>.06,dm=ct?Math.max(dm0,Math.min(.75,Math.abs(be)+.3)):dm0,del=u*dm,cd=Math.cos(del),sd=Math.sin(del),fl=o.sl+a*o.w,lf=o.v*cd+fl*sd,uf=-o.v*sd+fl*cd,af=Math.atan2(uf,Math.max(Math.abs(lf),1.5)),ur=o.sl-b*o.w,ar=Math.atan2(ur,Math.max(Math.abs(o.v),1.5));const rg=(hb?(bn?.42:.3):(th>0&&Math.abs(ar)>.14&&(o.k=='muscle'||o.k=='sport')?.9:bn&&th>0&&Math.abs(ar)>.14?.97:1.14))*(ct&&!hb?1+Math.min(bn?.1:.25,Math.abs(u)*(bn?.1:.25)):1),gN=hb?1:1.4,Ff=-half*gN*sat(af/.12),Fr=-half*gN*rg*sat(ar/.12),ax=-Ff*sd+(hb&&Math.abs(o.v)>.3?-Math.sign(o.v)*half*.8:0);o.v+=(ax+o.w*o.sl)*h2;o.sl+=(Ff*cd+Fr-o.w*o.v)*h2;o.w+=((a*Ff*cd-b*Fr)/k2)*h2;o.w*=Math.exp(-(bk?1.2:bn?.55+Math.max(0,Math.abs(be)-.45)*3.2:.4)*h2);o.h+=o.w*h2;if(hb&&Math.abs(o.v)<.6)o.v*=Math.exp(-6*h2)}if(Math.abs(o.v)<.6&&Math.abs(o.sl)<.6&&!th){o.w*=Math.exp(-10*dt);o.sl*=Math.exp(-10*dt)}o.sl=clamp(o.sl,-25,25);o.w=clamp(o.w,-4.5,4.5);driftFx(o,K,dt,hb)}
  if(air0){o.v=sv0[0]*(1-dt*.03);o.sl=sv0[1]*(1-dt*.2);o.w=sv0[2]*Math.exp(-dt*1.5);o.h=sv0[3]+o.w*dt}const s=Math.sin(o.h),c=Math.cos(o.h),ox=o.x,oz=o.z;o.x=clamp(o.x+(s*o.v+c*o.sl)*dt,g.x0+30,g.x0+(g.nx-1)*g.dx-30);o.z=clamp(o.z+(c*o.v-s*o.sl)*dt,g.z0+30,g.z0+(g.nz-1)*g.dx-30);let bump=false;const a=K.l*.33;for(const q of[a,-a]){const X=o.x+s*q,Z=o.z+c*q,[hx,hz,hh]=hit(X,Z,K.w/2,o.y);if(hh){o.x+=hx-X;o.z+=hz-Z;bump=true}}
  let cb=false;for(const p of cars.concat(traffic,cops,TRK?[TRK]:[],RV.cars,RAT.cars,GHC)){if(p==o||p.x==null)continue;const pen=carPen(o,K,p);if(pen&&Math.abs(p.y-o.y)<3){o.x+=pen[0];o.z+=pen[1];if(p.ghost)cb=true;else if(cops.includes(p)){cb=true;copRam(o,p)}else if(p.rv&&p===RV.c)cb=true;else bump=true;if(p.s!=null)p.v*=.5;if(p===TRK)truckRam(o,p);if(p.rv&&p===RV.c)bossRam(o,p)}}
  bumpPeds(o);if(scooterBump(o))bump=true;rbBump(o,dt);S.crT=Math.max(0,(S.crT||0)-dt);if(bump&&Math.abs(o.v)>11&&!S.crT){S.crT=.6;carHit(o,(Math.abs(o.v)-11)*1.3+2)}if(bump){if(Math.abs(o.v)>6)snd(70,.25,'square',.15);o.v*=Math.exp(-dt*9);o.sl*=Math.exp(-dt*12);o.w*=Math.exp(-dt*12)}else if(cb){o.v*=Math.exp(-dt*2.5);o.w*=Math.exp(-dt*4)}airPlace(o,dt);if(o.y<-.8&&!o.sunk)carSink(o);S.x=o.x;S.y=o.y;S.z=o.z;
  S.lk=Math.max(0,(S.lk||0)-dt);if(!S.lk&&Math.abs(o.v)>2){S.yaw*=Math.exp(-dt*3);S.pitch*=Math.exp(-dt*3)}S.pitch=clamp(S.pitch,-.9,.35);
  const dist=o.k=='bus'?13:7.6,ca=o.h+S.yaw+clamp(Math.atan2(o.sl||0,Math.max(4,Math.abs(o.v)))*.55,-.5,.5),hgt=2.9-S.pitch*6;cp.set(o.x-Math.sin(ca)*dist,0,o.z-Math.cos(ca)*dist);cp.y=Math.max(o.y+hgt,ground(cp.x,cp.z,o.y+3)+1);const k=Math.min(1,dt*9);if(cam.position.distanceTo(cp)>40)cam.position.copy(cp);else cam.position.lerp(cp,k);cam.lookAt(o.x,o.y+1.4,o.z);if(S.shake>0){cam.position.x+=(rnd()-.5)*S.shake;cam.position.y+=(rnd()-.5)*S.shake*.6;cam.position.z+=(rnd()-.5)*S.shake;S.shake=Math.max(0,S.shake-dt*1.6)}}
 if(S.job&&S.mode!='title'){S.job.left-=dt;if(beacon)beacon.visible=Math.hypot(S.x-S.job.x,S.z-S.job.z)>7}
 if(S.mode!='title'){police(dt);trainTick();S.t=(S.t+dt/60)%24;S.energy=Math.max(0,S.energy-dt*.04)}}
function frame(now){if(window.__halt)return;requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016);last=now;
 if(S.mode=='title'){tt0+=dt*.05;const a=tt0+2.2;cam.position.set(-60+Math.cos(a)*330,120,30+Math.sin(a)*330);cam.lookAt(-40,14,-40);S.x=-40;S.z=-20;S.y=15}else step(dt);
 npc(dt);mpFrame(dt);light();try{wxApply(dt);skyApply()}catch(e){if(!window.__wxErr){window.__wxErr=1;console.warn('weather',e)}}if(S.mode!='in')sky.position.copy(cam.position);(window.__camO&&window.__camO(cam),highCam(cam),drunkCam(cam),gfxRender());
 if(S.mode=='title')return;mt+=dt;ht+=dt;if(mt>.07){mt=0;mpSend();if(S.mode!='in')mini();action=guestFilter(findAction());const b=$('act');b.style.display=action&&!open?'block':'none';if(action){const lb=(PAD.on?'Ⓐ ':'')+action[0];if(b.textContent!=lb)b.textContent=lb}$('out').style.display=!PAD.on&&S.mode=='drive'&&Math.abs(S.car.v)<2.5?'':'none';$('hb').style.display=S.mode=='drive'&&touch&&!PAD.on?'':'none';$('gar').style.display=!PAD.on&&S.mode=='walk'&&garage.length?'':'none';const sp=$('speed');sp.style.display=S.mode=='drive'?'block':'none';if(S.car)sp.innerHTML=Math.round(Math.hypot(S.car.v,S.car.sl||0)*2.237)+' <small>mph</small>';if(eg)eg.gain.value=S.mode=='drive'?.035:0,eng.frequency.value=S.car?42+Math.abs(S.car.v)*3.4:40}
 if(ht>.4){ht=0;hud();if(S.mode=='in')$('street').textContent=P[S.place].n;else{const n=nearRoad(S.x,S.z);$('street').textContent=n&&n[0][5]?(n[0][5].replace('52','US 52').replace('US US','US')):'Coal Grove'}}}
async function start(){try{D=await(await fetch('town.json')).json();{const sb=D.b.find(b=>b.id=='subway');if(sb)sb.d=[-187.8,51.15,-.996,-.088,10.15]}{const gone=[[-978.4,265.4],[-996.2,243.1],[-995,275.7],[-1012.7,250.3],[-1032.3,246],[-1041.3,231.6],[-1034.6,188.8],[-1008.4,224.6],[-939.5,280.6],[-952.5,269.2]];D.houses=D.houses.filter(h=>!gone.some(([x,z])=>Math.abs(h[0]-x)<.2&&Math.abs(h[1]-z)<.2));try{D.houses=D.houses.filter(h=>!MAN.gone.some(([x,z])=>Math.hypot(h[0]-x,h[1]-z)<1.5)&&!(h[0]>MAN.pad[0]-6&&h[0]<MAN.pad[2]+6&&h[1]>MAN.pad[1]-6&&h[1]<MAN.pad[3]+6))}catch(e){}try{D.houses=D.houses.filter(h=>Math.hypot(h[0]-HH.clr.x,h[1]-HH.clr.z)>HH.clr.r&&Math.hypot(h[0]-HH.yard.x,h[1]-HH.yard.z)>HH.yard.r+8)}catch(e){}try{D.houses=D.houses.filter(h=>!dsClear(h[0],h[1],4))}catch(e){}try{D.houses=D.houses.filter(h=>Math.hypot(h[0]-YSA.x,h[1]-YSA.z)>YSA.clr);if(D.trees)D.trees=D.trees.filter(t=>!Array.isArray(t)||Math.hypot(t[0]-YSA.x,t[1]-YSA.z)>YSA.clr)}catch(e){}D.areas.push({k:'parking',n:'',p:[-1042.97,245.71,-1058.51,222.41,-1045.2,213.53,-1029.66,236.83]},{k:'parking',n:'',p:[-1054.38,240.33,-1057.93,235.01,-1052.35,231.29,-1048.8,236.61]})}await new Promise(r=>setTimeout(r,30));build();populate();drawMap();try{await document.fonts.ready}catch(e){}
 spots=ents.filter(e=>e.id!='pantry').map(e=>({n:e.n,x:e.ox,z:e.oz,nx:e.nx,nz:e.nz}));for(const[n,x,z]of[['Football field',-118,-250],['High school',-30,-140],['Paul Porter Park',322,-140],['Sports complex',-115,470],['Boat Docks',-1056,249],['Vertiv',-1150,-1070],['Yes Automotive',...YP(0,12)],['Grove Motorsports',-158,8]])spots.push({n,x,z});
 $('places').style.display='none';
 $('nm0').value=MP.nick;$('nm0').addEventListener('keydown',e=>e.stopPropagation());$('startf').onsubmit=e=>{e.preventDefault()};const b=$('go');b.disabled=false;b.textContent='Enter Coal Grove';b.onclick=()=>{musStop();setName($('nm0').value);audio();const F=ents.find(e=>e.id=='freez');S.mode='walk';S.x=F.ox+F.nx*13-F.nz*7;S.z=F.oz+F.nz*13+F.nx*7;[S.x,S.z]=hit(S.x,S.z,.5,ground(S.x,S.z));S.y=ground(S.x,S.z);S.yaw=Math.atan2(S.x-F.x,S.z-F.z);S.pitch=.07;$('title').style.display='none';$('hud').style.display='block';hud();toast(touch?'Left thumb walks, right thumb looks. The red car is yours.':'WASD to walk, mouse to look. '+(cars.find(c=>c.mine&&c.k!='sedan')||(()=>{try{return localStorage.gtaCar}catch(e){}})()?'Your car is parked out front.':'The red car is yours.'),6000)};
 requestAnimationFrame(frame);mpStart();cloudStart();window.__cg={STASHES,cycleWeapon,ARMOR,gearConfiscate,cashierFight,WEAPONS,ROB,get RM(){return RM},heist,HOME,homeEnter,get ents(){return ents},RBS,us52Path,pvpOn,togglePvp,FOES,LOOT,get GH(){return GH},get STASH(){return STASH},get TRK(){return TRK},truckSpawn,truckDown,punch,isBlock,stashUI,washOffer,crimeOffer,findAction:()=>findAction(),scratchUI,orderUI,TICKET,simStep:dt=>{step(dt);npc(dt)},carHit,hpOf,PUFFS,MUS,musStart,musStop,rideIn,rideOut,hostPose,scooter:()=>SC,scooterSay,mpSend:()=>mpSend(),setTrain:v=>{TRO+=v-trS;trS=v},crackBoxcar,hopOff,cops,nearRoad,addCar,heistSafe,get H(){return H},copSees,HM,hmPhase,hmSet,liveDlg,mapOpen,MP,spawnOwned,get peds(){return peds},cycleWeapon,get VTS(){return VTS},vtW,vtSpawn,vtClear,losClear,PENG,AMB,GFX,WX,wxNow,gfxApply,CMU,AOU,WADE,fitUI,FIT:()=>FIT,fitBody,fitParse,ITEMS,wadesAction,CR,crewJoin,crewLeave,crewUI,crewPeers,heistNext,heistPay,vanSpawn,pvpOn,VAN,home2Enter,bongHit,HIGH,homeEnter:()=>homeEnter(),GP,popFire,gorchePops,invStart,RESP,cops:()=>cops,DAN,danUI,REAL,realUI,FIT,realH,DRUG_PRICE,foeKO,realCloud,RV,RV0,rvBuild,bossOut,addFoe,gangHeat,GANGS,realTick,realReady,bossRamT:(o,p)=>bossRam(o,p),liteEnter,liteAction,home2Action:()=>home2Action(),ADM,admUI,admTeleport,admStory,isAdmin,get NAV(){return NAV},navBuild,navPath,navNear,losBlocked,get CLOUD(){return CLOUD},DK,DRUGS,dkRoll,stashUI,STASHES,vaultUI,vaultMove,vaultCap,RAT,ratClear,ratBuild,ratChoice,realRd,RAD,radNext,radIn,LK,LKS,lkTick,lkRaidStart,lkOffer,lkStats,lkCanRaid,lkCloudOut,lkCloudIn,pinSet,PDV,PD,PD_BD,pdEnter,pdLeave,pdAction,pdBlocked,CORN,CSPOT,cornStart,get REAL(){return REAL},realUI,clearCops,setWanted,train,hopOn,arrest,trainCars,setName,MP,mpFrame,peds,S,ents,cars,go,enter,leave,spots,ground,tri,traffic,R,orderUI,keys:()=>keys,use:()=>{action=findAction();action&&action[1]();return action&&action[0]},dlg,startJob,hit}}
 catch(e){console.error(e);$('go').textContent='Could not load the town. Reload to try again.'}}
start();
}

// deploy 1797197215
