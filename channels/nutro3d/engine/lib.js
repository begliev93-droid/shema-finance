// Ортақ движок: анатомия моделі, шейдер, камера, субтитр, белгілер
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
export {THREE};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const mix=(a,b,k)=>a+(b-a)*k;
export const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const VS=`uniform vec3 uPivot,uScale,uOff,uDome;uniform float uBreath;varying vec3 vP,vN,vW;
#include <common>
void main(){vec3 p=position,n=normal;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
vec4 w=m*vec4(p,1.);vP=w.xyz;w.xyz=uPivot+(w.xyz-uPivot)*uScale+uOff;
w.y+=uDome.x*smoothstep(uDome.y,uDome.z,vP.y);
w.z+=uBreath*exp(-pow((vP.y-1.27)/.12,2.))*smoothstep(-.02,.1,vP.z);
w.x+=uBreath*.5*exp(-pow((vP.y-1.24)/.13,2.))*sign(vP.x)*smoothstep(.04,.14,abs(vP.x))*(1.-smoothstep(.17,.2,abs(vP.x)));
vN=normalize(mat3(m)*n);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform vec3 uColor,uColor2,uRim,uGlow,uHeart;uniform float uTime,uAlpha,uRimP,uRimK,uNoise,uNs,uPulse,uGlowK,uDim,uXray,uFog,uYcut;varying vec3 vP,vN,vW;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;
float a=uAlpha;if(uYcut>0.)a*=smoothstep(uYcut-.12,uYcut+.05,vP.y);
float fr=pow(1.-max(dot(n,v),0.),uRimP);
if(uXray>.5){vec3 c=uRim*fr*uRimK+uColor*.05;gl_FragColor=vec4(c*uDim*a,1.);return;}
float q=0.;if(uNoise>0.){q=ns(vP*uNs)*.65+ns(vP*uNs*2.7)*.35;float e=.35/uNs;vec3 g=vec3(ns((vP+vec3(e,0,0))*uNs),ns((vP+vec3(0,e,0))*uNs),ns((vP+vec3(0,0,e))*uNs))-ns(vP*uNs);n=normalize(n-g*uNoise);}
vec3 b=mix(uColor,uColor2,smoothstep(.25,.75,q));
vec3 L=normalize(vec3(-.45,.75,.8)),L2=normalize(vec3(.9,.1,-.35));
float d=max(dot(n,L)*.75+.25,0.),d2=max(dot(n,L2),0.);
float sp=pow(max(dot(n,normalize(L+v)),0.),46.);
vec3 c=b*(d*d*1.35+.13+.12*max(n.y,0.))+uRim*(fr*uRimK+d2*.28)+vec3(1.,.93,.88)*sp*.38;
if(uPulse>0.){float r=distance(vP,uHeart);c+=uGlow*pow(.5+.5*sin(r*26.-uTime*7.5),10.)*uPulse;}
c+=uGlow*uGlowK*(.35+fr);
if(uFog>0.){float z=distance(cameraPosition,vW);c=mix(c,vec3(.16,.012,.02),1.-exp(-z*uFog));}
gl_FragColor=vec4(c*uDim,a);}`;
const C=h=>new THREE.Color(h);
export const mat=(o={})=>{const x=o.xray;return new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:!!x||!!o.alpha,depthWrite:!x,side:o.side??THREE.FrontSide,blending:x?THREE.AdditiveBlending:THREE.NormalBlending,
 uniforms:{uPivot:{value:V(0,0,0)},uScale:{value:V(1,1,1)},uOff:{value:V(0,0,0)},uDome:{value:V(0,0,1)},uBreath:{value:0},uHeart:{value:V(0,1.3,.03)},
 uColor:{value:C(o.c??'#c44')},uColor2:{value:C(o.c2??o.c??'#c44')},uRim:{value:C(o.rim??'#5ab0ff')},uGlow:{value:C(o.glow??'#ff3b2f')},uTime:{value:0},uAlpha:{value:1},uRimP:{value:o.rp??2.6},uRimK:{value:o.rk??.45},uNoise:{value:o.n??0},uNs:{value:o.ns??60},uPulse:{value:o.pulse??0},uGlowK:{value:0},uDim:{value:1},uXray:{value:x?1:0},uFog:{value:o.fog??0},uYcut:{value:0}}})};
export async function anatomy(spec){ // spec: {regex: material}
 const l=new GLTFLoader();l.setMeshoptDecoder(MeshoptDecoder);const g=await l.loadAsync('/node_modules/open-anatomy-3d/models/anatomy-male.glb');
 const root=new THREE.Group(),parts={},box={};g.scene.updateMatrixWorld(true);
 g.scene.traverse(o=>{if(!o.isMesh)return;const e=spec.find(([r])=>r.test(o.name));if(!e)return;if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();
  const m=new THREE.Mesh(o.geometry,e[1]);m.matrixAutoUpdate=false;m.matrix.copy(o.matrixWorld);m.name=o.name;m.frustumCulled=false;const b=new THREE.Box3().setFromObject(o);box[o.name]=b;m.renderOrder=e[1].uniforms.uXray?.value?5:0;parts[o.name]=m;root.add(m)});
 const H=await(await fetch('/models/extra.json')).json(),buf=await(await fetch('/models/extra.bin')).arrayBuffer();
 for(const[n,h]of Object.entries(H)){const e=spec.find(([r])=>r.test(n));if(!e)continue;const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(buf,h.p,h.v*3),3));q.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(buf,h.n,h.v*3),3));q.setIndex(new THREE.BufferAttribute(new Uint32Array(buf,h.i,h.c),1));
  if(parts[n])root.remove(parts[n]);const m=new THREE.Mesh(q,e[1]);m.name=n;m.frustumCulled=false;m.renderOrder=e[1].uniforms.uXray?.value?5:e[1].transparent?3:0;q.computeBoundingBox();box[n]=q.boundingBox;parts[n]=m;root.add(m)}
 return{root,parts,box}}
// камера: [[t,[px,py,pz],[tx,ty,tz]],...]
export function cam(keys,t){let i=0;while(i<keys.length-1&&keys[i+1][0]<=t)i++;const a=keys[i],b=keys[Math.min(i+1,keys.length-1)],k=b===a?0:ss(a[0],b[0],t);return{p:a[1].map((v,j)=>mix(v,b[1][j],k)),t:a[2].map((v,j)=>mix(v,b[2][j],k))}}
export function caption(g,lines,t,y=1370){const l=lines.find(l=>t>=l.start-.05&&t<l.end+.22);if(!l)return;const G=[];let c=[];const sh=w=>/^[а-яё]{1,3}$/i.test(w.w);l.words.forEach((w,i)=>{c.push(w);const n=c.map(x=>x.w).join(' ').length,nx=l.words[i+1];if(/[.,!?:]$/.test(w.w)||(!sh(w)&&(n>=17||(nx&&n+nx.w.length>20)))){G.push(c);c=[]}else if(sh(w)&&n>=19&&c.length>1){c.pop();G.push(c);c=[w]}});if(c.length)c.length==1&&G.length&&!/[.,!?]$/.test(G.at(-1).at(-1).w)?G.at(-1).push(c[0]):G.push(c);
 let k=G.findIndex((x,i)=>t<(G[i+1]?.[0].s??1e9));const x=G[k],s=(1+.09*(1-ss(0,.12,t-x[0].s)));
 g.save();g.translate(540,y);let f=92;const W=()=>{g.font=`900 ${f}px R`;return x.map(w=>g.measureText(w.w.toUpperCase()).width)};let ws=W();const gap=()=>f*.26,tot=()=>ws.reduce((a,b)=>a+b,0)+gap()*(x.length-1);while(tot()>900&&f>62){f-=3;ws=W()}g.scale(s,s);
 const rows=tot()>900?[x.slice(0,Math.ceil(x.length/2)),x.slice(Math.ceil(x.length/2))]:[x];g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';
 rows.forEach((r,ri)=>{const rw=r.map(w=>g.measureText(w.w.toUpperCase()).width);let px=-(rw.reduce((a,b)=>a+b,0)+gap()*(r.length-1))/2,yy=(ri-(rows.length-1)/2)*f*1.12;
  r.forEach((w,i)=>{const on=t>=w.s-.04&&t<(w.e+.06);g.lineWidth=20;g.strokeStyle='rgba(2,6,16,.92)';g.strokeText(w.w.toUpperCase(),px,yy);g.fillStyle=on?'#FFD84A':'#fff';g.fillText(w.w.toUpperCase(),px,yy);px+=rw[i]+gap()})});g.restore()}
export function label(g,cameraObj,pt,text,k,dx,dy,color='#fff'){if(k<=0)return;const v=pt.clone().project(cameraObj),x=(v.x+1)*540,y=(1-v.y)*960,ex=clamp(x+dx,60,1020),ey=clamp(y+dy,610,1240);g.save();g.globalAlpha=k;g.strokeStyle=color;g.lineWidth=4;g.beginPath();g.arc(x,y,9,0,7);g.stroke();g.beginPath();g.moveTo(x,y);g.lineTo(mix(x,ex,k),mix(y,ey,k));g.stroke();
 g.font='800 44px R';const w=g.measureText(text).width+44,bx=clamp(ex-w/2,36,1044-w);g.fillStyle='rgba(4,12,28,.86)';g.beginPath();g.roundRect(bx,ey-37,w,74,16);g.fill();g.stroke();g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(text,bx+w/2,ey+3);g.restore()}
export function glow(color,n,size){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
 const m=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(color)},s:{value:size},a:{value:1}},vertexShader:'uniform float s;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=s/-p.z;}',fragmentShader:'uniform vec3 c;uniform float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(pow(max(1.-d,0.),2.)*1.1+smoothstep(.35,.2,d))*a,1.);}'});
 const p=new THREE.Points(G,m);p.frustumCulled=false;p.renderOrder=9;return p}
export const setP=(p,f)=>{const a=p.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setXYZ(i,...f(i));a.needsUpdate=true};
