// Тело (сердце, надпочечники, почки, мочевой пузырь, кишка с перистальтикой, мозг, нервный путь) и мочевой пузырь в разрезе. Модели: build_bladder.py
// Единица — см, y от пола, +z вперёд. Пузырь в разрезе — своя сцена вокруг нуля
import * as THREE from 'three';
import {V,ss,mix,rnd as rn,clamp as cl,mat} from '/engine/lib.js';
const NO=`float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.22;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;
const VS=`uniform vec3 uC,uS;uniform float uT,uW;varying vec3 vP,vW,vN;varying float vU;
#ifdef WAVE
attribute float u;attribute vec3 ax;
#endif
void main(){vec3 p=position;vP=p;vU=0.;
#ifdef WAVE
float w=pow(.5+.5*sin(u*62.-uT*5.2),3.);vU=w*uW;p=ax+(p-ax)*(1.+uW*(.16-.52*w)*smoothstep(1.,.93,u));
#endif
p=uC+(p-uC)*uS;vec4 w4=modelMatrix*vec4(p,1.);vW=w4.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w4;}`;
// KIND 0 обычный орган, 1 кора мозга (лобная зона), 2 кожа-рентген, 3 стенка пузыря, 4 моча
const FS=`uniform float uA,uGl,uDim,uX,uPF,uT,uNs,uBp,uRed;uniform vec3 cA,cB,uGc,uPc;varying vec3 vP,vW,vN;varying float vU;${NO}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;float fr=1.-max(dot(n,v),0.),a=uA;vec3 c,al,L=normalize(vec3(-.45,.75,.80)),L2=normalize(vec3(.9,.15,-.3));
#if KIND==2
 float f=smoothstep(89.,99.,vP.y);c=(vec3(.17,.44,.69)*.04+vec3(.31,.70,1.)*pow(fr,2.1)*.75)*f;c=mix(c,c.brg*1.25,uRed);gl_FragColor=vec4(c*uA,1.);return;
#endif
#if KIND==3
 float q=fb(vP*.8),s=.5+.5*sin(vP.y*7.+q*9.+vP.x*1.5);al=mix(cA,cB,q*.6+s*.4);vec3 b=vec3(ns(vP*4.),ns(vP*4.+5.),ns(vP*4.+9.))-.5;n=normalize(n+b*.22);
#elif KIND==4
 float q=fb(vP*.7+vec3(0.,-uT*.25,uT*.1));al=mix(cA,cB,q);n=normalize(n+(vec3(ns(vP*1.2+uT*.4),ns(vP*1.2+5.-uT*.3),0.)-.5)*.35);
#else
 float q=fb(vP*uNs);al=mix(cA,cB,smoothstep(.25,.75,q));vec3 b=vec3(ns(vP*uNs*4.),ns(vP*uNs*4.+5.),ns(vP*uNs*4.+9.))-.5;n=normalize(n+b*uBp);al=mix(al,al*vec3(.85,.55,.5),vU*.5);
#endif
 float d=dot(n,L);vec3 H=normalize(L+v);c=al*(vec3(max((d+.42)/1.42,0.),max((d+.30)/1.30,0.),max((d+.28)/1.28,0.))*1.35+.13+.10*max(n.y,0.))+al*max(dot(n,L2),0.)*.35+vec3(1.,.95,.9)*(pow(max(dot(n,H),0.),80.)*.45+pow(max(dot(n,H),0.),14.)*.08)+al*pow(fr,3.)*.6;
#if KIND==4
 float rr=length(vP.xy);c=c*mix(1.05,.55,smoothstep(1.2,3.6,rr))+vec3(1.,.72,.15)*.06;a*=mix(.55,.80,smoothstep(1.,3.6,rr));
#endif
 float z=0.;
#if KIND==1
 z=smoothstep(.5,3.2,vP.z)*smoothstep(160.5,163.,vP.y);c+=uPc*uPF*z*(.20+fr*.8);
#endif
 c+=uGc*uGl*(.22+fr*fr*1.1)+uGc*vU*.10;if(uX>0.){a*=mix(1.,.07+.55*pow(fr,1.6)+z*uPF*.35,uX);}
 gl_FragColor=vec4(pow(aces(c*uDim),vec3(1./2.2)),a);}`;
export const M=(k,a,b,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:`#define KIND ${k}\n`+FS,defines:o.wave?{WAVE:1}:{},transparent:true,depthWrite:k!=2,blending:k==2?THREE.AdditiveBlending:THREE.NormalBlending,side:o.side??THREE.FrontSide,uniforms:{cA:{value:new THREE.Color(a)},cB:{value:new THREE.Color(b)},uGc:{value:new THREE.Color(o.gc??'#ffb040')},uPc:{value:new THREE.Color('#40ff90')},uPF:{value:0},uC:{value:V(...(o.c??[0,0,0]))},uS:{value:V(1,1,1)},uT:{value:0},uW:{value:0},uA:{value:1},uGl:{value:0},uDim:{value:1},uX:{value:0},uNs:{value:o.ns??1},uBp:{value:o.bp??.12},uRed:{value:0}}});
export async function body(){const J=await(await fetch('/models/bladder.json')).json(),B=await(await fetch('/models/bladder.bin')).arrayBuffer(),g=new THREE.Group(),by={};
 const geo=k=>{const h=J[k],q=new THREE.BufferGeometry();for(const n in h)if(Array.isArray(h[n]))q.setAttribute(n,new THREE.BufferAttribute(new Float32Array(B,h[n][0],h.v*h[n][1]),h[n][1]));q.setIndex(new THREE.BufferAttribute(new Uint32Array(B,h.i,h.c),1));return q};
 const add=(k,m,o=1)=>{const x=new THREE.Mesh(geo(k),m);x.frustumCulled=false;x.renderOrder=o;by[k]=x;g.add(x)};
 add('bladder',M(0,'#e8b060','#c07838',{gc:'#ffc030',c:[0,87.5,-1],ns:.8}));add('kidney',M(0,'#8a2f28','#5c1a18'));add('ureter',M(0,'#d8a878','#a87848'));add('adrenal',M(0,'#e8b840','#b88020',{gc:'#ffd040'}));add('colon',M(0,'#d8988a','#a8605a',{wave:1,ns:.7,gc:'#ff7040'}));add('gut',M(0,'#e0a090','#b8685c'));add('heart',M(0,'#a8242a','#6a1018',{gc:'#ff4030',c:[1,130,2],ns:.9}));
 add('amyg',M(0,'#ff5a40','#d02818',{gc:'#ff4020',ns:2}),2);add('pons',M(0,'#f0c070','#c89040',{gc:'#ffd040',ns:1.5}),2);add('stem',M(0,'#d8b890','#b08a68',{ns:1.5}),2);add('cereb',M(0,'#c89088','#9a6060',{ns:2.4,bp:.3}),3);add('cortex',M(1,'#d8a098','#a86e6c',{ns:.8,bp:.1}),4);
 const xr=(n,c,r,rp,rk,o)=>add(n,mat({xray:1,c,rim:r,rp,rk}),o);xr('pelvis','#5f86a8','#a8d4ff',1.5,.5,3);xr('spine','#5f86a8','#a8d4ff',1.5,.34,3);xr('ribs','#5f86a8','#a8d4ff',1.5,.36,3);xr('skull','#5f86a8','#a8d4ff',1.7,.30,6);add('skin',M(2,'#fff','#fff'),8);
 // лёгкие из общей модели
 const E=await(await fetch('/models/extra.json')).json(),EB=await(await fetch('/models/extra.bin')).arrayBuffer(),lm=M(0,'#e89890','#c46a6c',{gc:'#60d0ff',c:[0,142,-2]}),lg=new THREE.Group();lm.depthWrite=false;for(const n of['lungvol_l','lungvol_r']){const h=E[n],q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(EB,h.p,h.v*3).map(x=>x*100),3));q.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(EB,h.n,h.v*3).slice(),3));q.setIndex(new THREE.BufferAttribute(new Uint32Array(EB,h.i,h.c),1));const x=new THREE.Mesh(q,lm);x.frustumCulled=false;x.renderOrder=2;lg.add(x)}g.add(lg);by.lung=lg;
 // путь мозг → пузырь по каналу позвоночника
 const sp=J.spine,P=new Float32Array(B,sp.position[0],sp.v*3),z={};for(let i=0;i<sp.v;i++){const k=Math.round(P[i*3+1]/3);(z[k]??=[]).push(P[i*3+2])}const cz=y=>{const q=z[Math.round(y/3)]??[-5];return q.reduce((a,b)=>a+b,0)/q.length-.4},pt=[[0,159.5,-2.4],[0,156,-3.6]];for(let y=150;y>=99;y-=6)pt.push([0,y,cz(y)]);pt.push([0,95,-6.6],[.3,92,-5.2],[.2,90,-2.6]);const path=new THREE.CatmullRomCurve3(pt.map(p=>V(...p))).getPoints(160);
 const pose=({t=0,skin=0,red=0,bone=0,skull=0,heart=0,hb=0,kid=0,adr=0,ag=0,bl=0,bg=0,bs=1,col=0,wave=0,gut=0,brain=0,bx=1,pf=0,pfc='#40ff90',am=0,pn=0,lung=-1,dim=1}={})=>{
  const sh=(n,a)=>{const m=by[n];m.visible=a>.01;const u=m.material.uniforms;u.uA.value=Math.min(1,a);u.uDim.value=dim;return u};
  for(const[n,a]of[['pelvis',bone],['spine',bone],['ribs',bone],['skull',skull]]){by[n].visible=a>.01;by[n].material.uniforms.uDim.value=a*dim}
  let u=sh('skin',skin);u.uRed.value=red;u=sh('heart',heart);u.uGl.value=.35*hb;u.uS.value.setScalar(1+.09*hb);sh('kidney',kid);sh('ureter',kid);sh('adrenal',adr).uGl.value=ag;u=sh('bladder',bl);u.uGl.value=bg;u.uS.value.setScalar(bs);
  u=sh('colon',col);u.uT.value=t;u.uW.value=wave;sh('gut',gut);u=sh('cortex',brain);u.uX.value=bx;u.uPF.value=pf;u.uPc.value.set(pfc);by.cortex.material.depthWrite=bx<.05;u=sh('cereb',brain);u.uX.value=bx*.75;by.cereb.material.depthWrite=bx<.05;sh('amyg',brain).uGl.value=am;sh('pons',brain).uGl.value=pn;sh('stem',brain);
  lg.visible=lung>=0;if(lung>=0){lm.uniforms.uA.value=.85;lm.uniforms.uX.value=.55;lm.uniforms.uS.value.set(.92+.09*lung,.86+.15*lung,.9+.12*lung);lm.uniforms.uGl.value=.15*lung;lm.uniforms.uDim.value=dim}};
 pose();return{g,by,pose,path,axis:J.axis.map(p=>V(...p))}}
// ---------- мочевой пузырь в разрезе: форма пересчитывается каждый кадр. Воздуха внутри нет, поэтому объём мочи = размер полости
export function cut(){const g=new THREE.Group(),D=THREE.DoubleSide,m={out:M(3,'#c8686a','#963c44',{side:D}),inn:M(3,'#e89a90','#c06a68',{side:D}),face:M(3,'#e08a80','#b0525a',{side:D,gc:'#ffd040'}),ur:M(4,'#e8a818','#c47c08',{side:D}),is:M(3,'#d8485a','#9a2038',{side:D,gc:'#ff5040'}),es:M(3,'#b83028','#701410',{side:D,gc:'#ff5040'})},me={};
 for(const[k,mm]of[['out','out'],['inn','inn'],['f1','face'],['f2','face'],['ub','ur'],['uf','ur'],['is','is'],['ic1','is'],['ic2','is'],['es','es'],['ec1','es'],['ec2','es']]){const x=new THREE.Mesh(new THREE.BufferGeometry(),m[mm]);x.frustumCulled=false;me[k]=x;g.add(x)}
 const V2=(x,y)=>new THREE.Vector2(x,y),prof=(r,n,sx,wob,t,L)=>{const q=[];for(let i=0;i<=54;i++){const a=i/54*2.86,w=1+wob*Math.sin(a*7+t*16)*.02;q.push(V2(r*sx*Math.sin(a)*w,r*Math.cos(a)*w*(2-sx)))}const e=q.at(-1);for(let i=1;i<=22;i++){const k=i/22;q.push(V2(mix(e.x,n,ss(0,.28,k)),e.y-k*L))}return q};
 const set=(t,{fill=.6,sx=1,wob=0,int=1,ext=1,ig=0,eg=0,wg=0}={})=>{const ri=mix(1.7,3.35,Math.cbrt(fill)),w=mix(.95,.42,fill),wm=1,nI=mix(.34,.03,Math.min(int,1)),L=3.4,A=prof(ri,nI,sx,wob,t,L),yn=A[54].y;
  // наружный контур: внутренний + толщина стенки, у шейки утолщение
  const O=prof(ri+w,.62,sx,wob,t,L-.2);const upd=(k,q)=>{me[k].geometry.dispose();me[k].geometry=q},la=P=>new THREE.LatheGeometry(P,40,Math.PI/2,Math.PI);upd('out',la(O));upd('inn',la(A));
  const lim=(P,y)=>P.filter(p=>p.y>y),yb=yn-L+.05;const poly=s=>{const S=new THREE.Shape();[...lim(O,yb),...lim(A,yb).reverse()].forEach((p,i)=>S[i?'lineTo':'moveTo'](s*p.x,p.y));return new THREE.ShapeGeometry(S)};upd('f1',poly(1));upd('f2',poly(-1));
  const U=A.map(p=>V2(p.x*.985,p.y)),S=new THREE.Shape();[...U,...U.slice().reverse().map(p=>V2(-p.x,p.y))].forEach((p,i)=>S[i?'lineTo':'moveTo'](p.x,p.y));const uf=new THREE.ShapeGeometry(S);uf.translate(0,0,-.02);upd('uf',uf);upd('ub',la(U));
  const ring=(k,c1,c2,y,R,r)=>{const q=new THREE.TorusGeometry(R,r,18,40,Math.PI).rotateX(-Math.PI/2);q.scale(1,1.25,1);q.translate(0,y,0);upd(k,q);for(const[c,s]of[[c1,1],[c2,-1]]){const z=new THREE.CircleGeometry(r,28);z.scale(1,1.25,1);z.translate(s*R,y,.01);upd(c,z)}};
  ring('is','ic1','ic2',yn-.75,mix(.70,.48,int),mix(.30,.42,int));ring('es','ec1','ec2',yn-2.3,mix(.88,.62,ext),mix(.34,.50,ext));
  m.is.uniforms.uGl.value=ig;m.es.uniforms.uGl.value=eg;m.face.uniforms.uGl.value=wg;m.ur.uniforms.uT.value=t;return{ri,w,yn,yi:yn-.75,ye:yn-2.3}};
 me.ub.visible=false;me.uf.renderOrder=5;set(0);return{g,set}}
