// TEMPLATE: core of the All Sheba 3D engine (film.js). Deterministic: every frame = render(t).
// Copy into assets/js/, then add your scenes as groups G[i], setVis(t) windows and render(t).
// ALL SHEBA — ONE CARD. A CONNECTED WORLD.  3D film engine (deterministic: everything = f(t))
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

// ---------- math / easing ----------
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const P=(t,a,b)=>C((t-a)/(b-a));
const EZ={lin:x=>x,out:x=>1-Math.pow(1-x,3),expo:x=>x>=1?1:1-Math.pow(2,-10*x),inq:x=>x*x*x,
  io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,sio:x=>-(Math.cos(Math.PI*x)-1)/2,
  back:x=>{const c1=1.5,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)},
  q:x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
function K(t,keys){ // [[time,value,ease]] ; ease on the segment arriving at that key
  if(t<=keys[0][0])return keys[0][1];
  for(let i=1;i<keys.length;i++){const k=keys[i];if(t<=k[0]){const a=keys[i-1];const f=EZ[k[2]||'io'](P(t,a[0],k[0]));
    return Array.isArray(a[1])?a[1].map((v,j)=>v+(k[1][j]-v)*f):a[1]+(k[1]-a[1])*f;}}
  return keys[keys.length-1][1];
}
const pop=(t,t0,d=.5)=>EZ.back(P(t,t0,t0+d));
const ex=(t,t0,d=.45)=>EZ.expo(P(t,t0,t0+d));
const V=(a)=>new THREE.Vector3(a[0],a[1],a[2]);
const TAU=Math.PI*2;

// ---------- renderer ----------
const W=1920,H=1080,DPR=Math.max(1,window.devicePixelRatio||1);
const cv=document.getElementById('gl');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
R.setPixelRatio(DPR);R.setSize(W,H,false);
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.0;R.outputColorSpace=THREE.SRGBColorSpace;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.VSMShadowMap;
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(30,W/H,.05,200);scene.add(cam);
const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(R),.04).texture;
const MAXANI=R.capabilities.getMaxAnisotropy();

// palette
const COL={navy:'#0A1430',royal:'#1F49D8',electric:'#2F8BFF',porc:'#F4F7FC',grey:'#C9D3E3',mint:'#22C58B',crimson:'#E2384D',ink2:'#5A6688'};
const bgDay=new THREE.Color('#E4EDFB'),bgNight=new THREE.Color('#050C22'),bgWhite=new THREE.Color(2.6,2.6,2.6);
const cycDay=new THREE.Color('#FFFFFF'),cycNight=new THREE.Color('#0B1736');
scene.background=new THREE.Color();scene.fog=new THREE.Fog(0xffffff,18,60);

// lights
const hemi=new THREE.HemisphereLight(0xffffff,0xb8c6e0,.75);scene.add(hemi);
const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(5,9,7);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:40});key.shadow.radius=10;key.shadow.blurSamples=16;key.shadow.bias=-.0004;
scene.add(key);scene.add(key.target);
const rim=new THREE.DirectionalLight(0x6fa8ff,2.0);rim.position.set(-6,4,-7);scene.add(rim);
const beam=new THREE.SpotLight(0xbfd6ff,0,30,.32,.7,1.2);beam.position.set(1,9,2);scene.add(beam);scene.add(beam.target);

// ---------- cyclorama (seamless floor → curve → wall) ----------
function cycGeo(){const segU=140,segX=2,Wd=90;const pos=[],idx=[];const Rr=5,floorL=26,wallL=22;const L=floorL+Math.PI*Rr/2+wallL;
  for(let i=0;i<=segU;i++){const u=i/segU*L;let y,z;
    if(u<floorL){y=0;z=18-u;}else if(u<floorL+Math.PI*Rr/2){const a=(u-floorL)/Rr;y=Rr-Rr*Math.cos(a);z=18-floorL-Rr*Math.sin(a);}
    else{y=Rr+(u-floorL-Math.PI*Rr/2);z=18-floorL-Rr;}
    for(let j=0;j<=segX;j++)pos.push(-Wd/2+Wd*j/segX,y,z);}
  for(let i=0;i<segU;i++)for(let j=0;j<segX;j++){const a=i*(segX+1)+j,b=a+segX+1;idx.push(a,b,a+1,b,b+1,a+1);}
  const cols=[];const cF=new THREE.Color('#9FBBF3'),cB=new THREE.Color('#C6D7F8'),cT=new THREE.Color('#EEF4FC');for(let i=0;i<=segU;i++){const u=i/segU*L;const c=u<floorL?cF.clone().lerp(cB,u/floorL):cB.clone().lerp(cT,C((u-floorL)/(Math.PI*Rr/2+wallL*.55)));for(let j=0;j<=segX;j++)cols.push(c.r,c.g,c.b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();return g;}
const cycMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0,vertexColors:true});
const cyc=new THREE.Mesh(cycGeo(),cycMat);cyc.receiveShadow=true;cyc.position.y=-2.2;scene.add(cyc);

// soft blue dome of light (persistent continuity element)
function gradTex(stops,w=1024,h=512,cx=.5,cy=1.0,rad=.75){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const g=x.createRadialGradient(w*cx,h*cy,0,w*cx,h*cy,w*rad);stops.forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const domeMat=new THREE.MeshBasicMaterial({map:gradTex([[0,'rgba(76,124,241,0.95)'],[.4,'rgba(130,165,240,0.5)'],[1,'rgba(169,196,245,0)']]),transparent:true,depthWrite:false,fog:false,toneMapped:true});
const dome=new THREE.Mesh(new THREE.PlaneGeometry(64,26),domeMat);dome.position.set(0,1.2,-12.3);dome.renderOrder=-1;scene.add(dome);

// contact-shadow sprite
const shadowTex=gradTex([[0,'rgba(10,20,48,0.55)'],[.5,'rgba(10,20,48,0.18)'],[1,'rgba(10,20,48,0)']],256,256,.5,.5,.5);
function blob(w,d){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;return m;}

// ---------- helpers ----------
function rrShape(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,1.5*Math.PI);return s;}
function planeUV(geo,w,h){const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);uv.needsUpdate=true;return geo;}
function canvasTex(w,h){const SS=2;const c=document.createElement('canvas');c.width=w*SS;c.height=h*SS;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MAXANI;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;const x=c.getContext('2d');x.scale(SS,SS);return {c,x,t};}
const texL=new THREE.TextureLoader();
function loadTex(u){return new Promise(r=>texL.load(u,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MAXANI;r(t);}));}
const imgL=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=u;});

// canvas drawing kit
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function T(c,s,x,y,size,weight,color,o={}){const bn=/[\u0980-\u09FF]/.test(s);if(bn){o=Object.assign({},o,{ls:0});size=Math.round(size*(o.mono?1.12:1.0));if(o.mono)weight=600;}c.font=bn?`${weight} ${size}px KohinoorBN, Geist`:`${weight} ${size}px ${o.mono?'GeistMono':'Geist'}`;c.fillStyle=color;c.textAlign=o.align||'left';c.textBaseline='alphabetic';c.letterSpacing=(o.ls||0)+'px';c.fillText(s,x,y);c.letterSpacing='0px';}
const PATHS={};
function ico(c,name,x,y,size,color){const p=PATHS[name];if(!p)return;c.save();c.translate(x,y);c.scale(size/256,size/256);c.fillStyle=color;c.fill(p);c.restore();}
function A(c,t,t0,d=.45,dy=24){const e=EZ.expo(P(t,t0,t0+d));c.globalAlpha=e;return (1-e)*dy;} // returns y offset
function glassBG(c,w,h,r=56){c.save();rr(c,6,6,w-12,h-12,r);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0.99)');g.addColorStop(1,'rgba(240,245,255,0.98)');c.fillStyle=g;c.fill();c.lineWidth=4;c.strokeStyle='rgba(255,255,255,1)';c.stroke();
  rr(c,6,6,w-12,h-12,r);c.lineWidth=2;c.strokeStyle='rgba(31,73,216,0.10)';c.stroke();c.restore();}
function chip(c,label,x,y,o={}){c.font=`${o.w||550} ${o.size||34}px Geist`;const tw=c.measureText(label).width;const pad=o.pad||30,ih=o.icon?o.size*1.1+14:0;const w=tw+pad*2+ih,h=(o.size||34)*2.1;
  rr(c,x,y,w,h,h/2);c.fillStyle=o.bg||'#EEF3FF';c.fill();if(o.stroke){c.lineWidth=3;c.strokeStyle=o.stroke;c.stroke();}
  if(o.icon)ico(c,o.icon,x+pad-4,y+h/2-(o.size*1.1)/2,o.size*1.1,o.fg||COL.navy);
  T(c,label,x+pad+ih,y+h*0.64,o.size||34,o.w||550,o.fg||COL.navy);return w;}
function btn(c,label,x,y,w,h,bg,fg,icon){rr(c,x,y,w,h,h/2);c.fillStyle=bg;c.fill();c.font=`600 ${h*0.36}px Geist`;const tw=c.measureText(label).width+(icon?h*0.5:0);let sx=x+(w-tw)/2;if(icon){ico(c,icon,sx,y+h*0.27,h*0.46,fg);sx+=h*0.56;}T(c,label,sx,y+h*0.63,h*0.36,600,fg);}

// ---------- materials ----------
const M={
  porcelain:new THREE.MeshPhysicalMaterial({color:'#F8FAFE',roughness:.34,clearcoat:.7,clearcoatRoughness:.22}),
  royal:new THREE.MeshPhysicalMaterial({color:COL.royal,roughness:.26,metalness:.05,clearcoat:1,clearcoatRoughness:.12}),
  electric:new THREE.MeshPhysicalMaterial({color:'#2F7DFF',roughness:.22,clearcoat:1,clearcoatRoughness:.1,emissive:'#0d3cff',emissiveIntensity:.12}),
  crimson:new THREE.MeshPhysicalMaterial({color:COL.crimson,roughness:.08,clearcoat:1,clearcoatRoughness:.04,transmission:.15,thickness:.4}),
  glass:new THREE.MeshPhysicalMaterial({color:'#f2f7ff',roughness:.24,transmission:1,thickness:.7,ior:1.38,attenuationColor:'#a9c8ff',attenuationDistance:3,clearcoat:1,clearcoatRoughness:.1}),
  titanium:new THREE.MeshPhysicalMaterial({color:'#3a404c',metalness:.9,roughness:.3,clearcoat:.4}),
  blackGlass:new THREE.MeshPhysicalMaterial({color:'#05070b',roughness:.06,metalness:0,clearcoat:1,clearcoatRoughness:.03}),
  backGlass:new THREE.MeshPhysicalMaterial({color:'#2a303c',roughness:.45,metalness:.2,clearcoat:.8,clearcoatRoughness:.3}),
  pedestal:new THREE.MeshPhysicalMaterial({color:'#DCE4F2',roughness:.55,clearcoat:.3,clearcoatRoughness:.4}),
  graphite:new THREE.MeshPhysicalMaterial({color:'#1b2233',roughness:.4,metalness:.4,clearcoat:.6}),
  cardEdge:new THREE.MeshPhysicalMaterial({color:'#0a0b0e',roughness:.3,clearcoat:1,clearcoatRoughness:.15}),
};
const glowMat=(col,op=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(2.4),transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});

// ---------- glyphs (Phosphor fill → real extruded 3D) ----------
const svgL=new SVGLoader();const GEO={};
async function loadGlyph(name){const d=await svgL.loadAsync(`assets/icons/${name}.svg`);
  const shapes=d.paths.flatMap(p=>SVGLoader.createShapes(p));
  const g=new THREE.ExtrudeGeometry(shapes,{depth:34,bevelEnabled:true,bevelThickness:7,bevelSize:4.5,bevelSegments:4,curveSegments:14});g.center();GEO[name]=g;
  const el=d.xml.querySelector('path');if(el)PATHS[name]=new Path2D(el.getAttribute('d'));}
function glyph(name,mat,size=1){const m=new THREE.Mesh(GEO[name],mat);const s=size/256;m.scale.set(s,-s,s);m.castShadow=true;const g=new THREE.Group();g.add(m);return g;}

// ---------- the card (exact artwork, real thickness) ----------
const CW=3.2,CH=3.2*1293/2063,CT=0.036,CR=0.13;
const cardShape=rrShape(CW,CH,CR);
const sweepMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{u:{value:-1},k:{value:0}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUv;uniform float u,k;void main(){float d=(vUv.x*0.85+vUv.y*0.45)-u;float a=exp(-d*d/0.0035)*0.55+exp(-d*d/0.03)*0.12;gl_FragColor=vec4(vec3(0.75,0.85,1.)*a*k,1.);}'});
function mkCard(){const g=new THREE.Group();scene.add(g);
  const side=new THREE.Mesh(new THREE.ExtrudeGeometry(cardShape,{depth:CT,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2,curveSegments:24}),M.cardEdge);side.position.z=-CT/2;side.castShadow=true;g.add(side);
  const fm=new THREE.MeshPhysicalMaterial({roughness:.55,clearcoat:.75,clearcoatRoughness:.16,alphaTest:.5,envMapIntensity:.35});const bm=fm.clone();
  const f=new THREE.Mesh(planeUV(new THREE.ShapeGeometry(cardShape,24),CW,CH),fm);f.position.z=CT/2+.0055;g.add(f);
  const b=new THREE.Mesh(planeUV(new THREE.ShapeGeometry(cardShape,24),CW,CH),bm);b.position.z=-CT/2-.0055;b.rotation.y=Math.PI;g.add(b);
  const sw=new THREE.Mesh(planeUV(new THREE.ShapeGeometry(cardShape,24),CW,CH),sweepMat);sw.position.z=CT/2+.008;g.add(sw);
  const sh=blob(3.6,2.2);scene.add(sh);return {g,fm,bm,sh};}
const CE=mkCard(),CNc=mkCard(),CSc=mkCard();
const card=CE.g,cardFrontMat=CE.fm,cardBackMat=CE.bm;
const NFC_LOCAL=new THREE.Vector3((0.857-.5)*CW,(0.796-.5)*CH,CT/2+.01);

// ---------------- PASSES (sharp at 4K: no DOF, no whip, low bloom) ----------------
// ================= PASSES =================
const composer=new EffectComposer(R,new THREE.WebGLRenderTarget(W*DPR,H*DPR,{samples:DPR>1?4:8,type:THREE.HalfFloatType}));composer.setPixelRatio(DPR);composer.setSize(W,H);
composer.addPass(new RenderPass(scene,cam));
const bokeh=new BokehPass(scene,cam,{focus:8,aperture:.0016,maxblur:.004});composer.addPass(bokeh);bokeh.enabled=false;
const bloom=new UnrealBloomPass(new THREE.Vector2(W,H),.45,.5,1.02);composer.addPass(bloom);
const whip=new ShaderPass({uniforms:{tDiffuse:{value:null},dir:{value:new THREE.Vector2(0,0)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;uniform vec2 dir;varying vec2 vUv;void main(){vec4 c=vec4(0.);for(int i=-6;i<=6;i++){c+=texture2D(tDiffuse,vUv+dir*float(i)/6.);}gl_FragColor=c/13.;}'});
composer.addPass(whip);
composer.addPass(new OutputPass());

// ---------------- visibility windows + seek hook ----------------
function setVis(t){G[1].visible=t<6.47;phone.visible=phoneShadow.visible=t>=12.36&&t<23.0;G[4].visible=t>=23.0&&t<30.25;G[5].visible=t>=30.25&&t<39.6;G[6].visible=t>=39.6&&t<49.6;G[7].visible=t>=39.6&&t<53.8;}
// function render(t){ setVis(t); camera = K(t,[...]); objects = f(t); composer.render(); }
window.addEventListener('hf-seek',e=>{const tb=e.detail.time;if(window.__timelines&&window.__timelines.main)window.__timelines.main.seek(tb,false);const t=window.__B2E?window.__B2E(tb):tb;if(window.__tlEN)window.__tlEN.seek(t,false);if(built)render(t);else e.detail.waitUntil&&e.detail.waitUntil(ready.then(()=>render(t)));});
