// Рука со сгибанием в локте: кожа, рукав, кости, мышцы, артерии, локтевой нерв (build_elbow.py). Система: 0 — ось локтя, +y вверх по плечу, +z вперёд, +x к телу
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const DEF=`uniform float uTh;attribute vec4 a4;
vec3 rx(vec3 v,float t){float c=cos(t),s=sin(t);return vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);}
float wt(vec3 p,float r){return r>-.5?r:smoothstep(.030,-.030,p.y-.004*smoothstep(0.,-.02,p.z));}`;
const VS=`${DEF}uniform float uPr;uniform vec3 uHp;varying vec3 vP,vW,vN,vN0;varying vec4 vA;
void main(){vP=position;vN0=normal;vA=a4;float w=wt(position,a4.x);vec3 q=rx(position,-uTh*w),n=rx(normal,-uTh*w);
#if KIND==0
 float d=length(position-uHp);q-=n*uPr*exp(-d*d/.00022);
#endif
 vec4 k=modelMatrix*vec4(q,1.);vW=k.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*k;}`;
export const NO=`float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.22;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 env(vec3 r){float k=smoothstep(.72,.97,dot(r,normalize(vec3(.5,.78,-.35))))*2.4;float rim=smoothstep(.75,.98,dot(r,normalize(vec3(-.6,.25,.75))))*.9;return vec3(1.,.95,.9)*k+vec3(.5,.72,1.)*rim+mix(vec3(.06,.04,.03),vec3(.18,.19,.22),smoothstep(-.4,1.,r.y));}
vec3 lit(vec3 al,vec3 n,vec3 v,float wet,vec3 sss){vec3 L1=normalize(vec3(.5,.78,-.35)),L2=normalize(vec3(-.7,.25,.65)),L3=normalize(vec3(.7,.05,.6));float a=dot(n,L1);vec3 df=vec3(max((a+sss.x)/(1.+sss.x),0.),max((a+sss.y)/(1.+sss.y),0.),max((a+sss.z)/(1.+sss.z),0.));df=df*df*.6+df*.4;
 vec3 c=al*(df*vec3(1.,.95,.88)*1.75+vec3(.45,.65,1.)*max(dot(n,L2),0.)*.60+vec3(1.,.75,.6)*max(dot(n,L3),0.)*.45+mix(vec3(.07,.05,.045),vec3(.17,.175,.20),.5+.5*n.y));float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);c+=env(reflect(-v,n))*fr*wet*1.5;c+=vec3(1.,.96,.9)*(pow(max(dot(n,normalize(L1+v)),0.),38.)*.10+pow(max(dot(n,normalize(L1+v)),0.),140.)*.25)*wet;return c;}`;
const FS=`precision highp float;uniform float uT,uX,uFr,uA,uDim,uTe,uTb,uTm,uLn,uPu,uPk,uGl,uHk;uniform vec3 cA,cB,cC,uGc,uHp,Nt[5],Nd[5],Ns[5],Nu[5];varying vec3 vP,vW,vN,vN0;varying vec4 vA;${NO}
float nail(vec3 p,out float bd){float r=0.;bd=0.;for(int i=0;i<5;i++){vec3 q=p-Nt[i];float hw=i==0?.0068:i==4?.0046:.0054,x=dot(q,Ns[i])/hw,s=dot(q,Nd[i])+.0008;float up=smoothstep(.15,.45,dot(vN0,Nu[i]));if(abs(x)>1.6||s<-.02||s>.01)continue;float m=smoothstep(.0,.0006,-s+.0010-x*x*.0024)*smoothstep(.0,.0010,s+.0115-x*x*x*x*.0034)*smoothstep(1.,.92,abs(x))*up;if(m>r){r=m;bd=s+x*x*.0022;}}return r;}
float bump(vec3 p){return ((fb(p*420.)-.5)*.24+(ns(p*2400.)-.5)*.05+(fb(p*vec3(900.,300.,900.))-.5)*.12+.06*exp(-pow(length(p.yz-vec2(.0,-.030))/.018,2.))*sin(p.y*1500.+fb(p*160.)*9.))*.001;}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);bool inn=dot(n,v)<0.;if(inn)n=-n;vec3 p=vP,al=cA,gl=vec3(0.);float wet=.5,a=uA;vec3 s3=vec3(.2);float fre=1.-max(dot(n,v),0.);
#if KIND==0
 float e=.00025,b0=bump(p);vec3 g=(vec3(bump(p+vec3(e,0,0)),bump(p+vec3(0,e,0)),bump(p+vec3(0,0,e)))-b0)/e,n0=normalize(vN0);g-=n0*dot(g,n0);float bd,nl=nail(p,bd);g*=1.-nl;n=normalize(n-g*.75);
 al=mix(cA,cB,fb(p*70.)*.9);al*=mix(vec3(1.),vec3(.86,.72,.66),smoothstep(.5,.75,fb(p*260.))*.35);al=mix(al,cC,.30*exp(-pow(length(p.yz-vec2(.002,-.030))/.022,2.)));al=mix(al,al*vec3(.72,.82,1.),.30*pow(1.-abs(fb(p*vec3(38.,9.,38.)+4.)*2.-1.),9.));
 vec3 nc=mix(vec3(.66,.42,.33),vec3(.74,.65,.54),smoothstep(-.0007,.0001,bd));al=mix(al,nc,nl);wet=mix(.32,.75,nl);s3=vec3(.42,.18,.12);
#elif KIND==1
 al=mix(cA,cB,fb(p*150.));al*=.80+.35*ns(p*vec3(1100.,280.,1100.));vec3 gg=vec3(ns(p*900.+1.),ns(p*900.+5.),ns(p*900.+9.))-.5;n=normalize(n+gg*.24);wet=.45;
 al=mix(al,vec3(.62,.70,.72),.55*smoothstep(.026,.018,length(p.yz-vec2(0.,.0)))*smoothstep(.002,-.012,p.y));
#elif KIND==2
 float te=p.y<0.?smoothstep(-.13,-.185,p.y):0.;te=max(te,uTm*smoothstep(.065,.0,p.y)*smoothstep(-.030,-.004,p.y));vec3 q=p;q.x+=.003*sin(p.y*40.+vA.w);float fz=ns(vec3(q.x*2600.+fb(q*120.)*5.,q.y*70.,q.z*2600.))*.6+ns(vec3(q.x*5200.,q.y*150.,q.z*5200.))*.4;
 vec3 mu=mix(cA,cB,fz);mu=mix(mu,vec3(.62,.36,.30),.35*smoothstep(.72,.9,fz));al=mix(mu,mix(cC*.72,cC*1.15,fz),te);vec3 gg=vec3(ns(vec3(q.x*2600.,q.y*70.,q.z*2600.)+3.),.5,ns(vec3(q.x*2600.,q.y*70.,q.z*2600.)+7.))-.5;gg.y=0.;n=normalize(n+gg*.5);wet=mix(.8,1.25,te);
#elif KIND==3
 float fz=ns(vec3(p.x*3200.,p.y*260.,p.z*3200.));al=mix(cA,cB,fz);n=normalize(n+(vec3(ns(p*1500.),ns(p*1500.+4.),ns(p*1500.+8.))-.5)*.28);wet=1.1;gl+=uGc*uGl*(.35+.6*fre);float d=(vA.z-uPu)/.030;gl+=mix(uGc,vec3(1.,.97,.8),.5)*uPk*exp(-d*d)*2.4;
#else
 float w1=sin(p.y*5200.)*sin(atan(p.x,p.z)*420.);al=cA*(.82+.18*w1)*(.75+.5*fb(p*45.));al=mix(al,cB,smoothstep(.0745,.0740,p.y)*smoothstep(.0710,.0715,p.y)*.6);n=normalize(n+vec3(fb(p*60.)-.5,0.,fb(p*60.+9.)-.5)*.5);wet=.05;if(inn)al*=.25;
#endif
 vec3 c=lit(al,n,v,wet,s3);
#if KIND==0
 c+=al*vec3(1.,.25,.12)*pow(fre,2.2)*.22;vec3 zc=uGc;float z=uTe*vA.y;c=mix(c,c*zc*1.6,min(z*.75,.75));gl+=zc*z*(.03+.55*pow(fre,1.8));float ln=uLn*exp(-pow(max(vA.w-5.8,0.)/2.0,2.))*(1.-smoothstep(.055,.075,abs(p.y)));c=mix(c,c*vec3(1.6,1.15,.4)+vec3(.30,.18,.02),ln*.8);
 c=mix(c,c*vec3(.45,.85,1.7),uTb*vA.z*.7);gl+=vec3(.15,.55,1.)*uTb*vA.z*.35*pow(fre,1.5);
 float hd=length(p-uHp);gl+=vec3(1.,.16,.06)*uHk*exp(-hd*hd/.00035)*.9;
#endif
 c+=gl;c*=uDim;c=pow(aces(c*1.08),vec3(1./2.2));
#if KIND==0
 if(uX>0.){float ed=uFr-length(p*vec3(1.,1.,1.))+(fb(p*130.)-.5)*.02,k=smoothstep(-.002,.002,ed),f=pow(1.-abs(dot(normalize(vN),v)),1.7),eg=exp(-pow(ed/.0022,2.));vec3 xc=mix(mix(vec3(.10,.30,.55),vec3(.55,.85,1.),f),vec3(1.,.66,.12)*(.55+.6*f),min(uTe*vA.y,1.));if(inn&&k<.5&&eg<.3)discard;c=mix(c,xc,k);a=mix(uA,(f*.62+.035)*uX+uTe*vA.y*.6,k);c+=vec3(.5,.9,1.)*eg*uX;a=max(a,eg*uX*.9);}
#endif
 gl_FragColor=vec4(c,a);}`;
export async function elbow(){const M=await(await fetch('/models/elbow.json')).json(),B=await(await fetch('/models/elbow.bin')).arrayBuffer(),v3=a=>new THREE.Vector3(...a),Th={value:0},T={value:0},by={},root=new THREE.Group();
 const nl=k=>({value:M.nails.map(n=>v3(n[k]))}),NU={Nt:nl('tip'),Nd:nl('d'),Ns:nl('s'),Nu:nl('u')};
 const mk=(K,a,b,c='#fff',o={})=>new THREE.ShaderMaterial({vertexShader:`#define KIND ${K}\n`+VS,fragmentShader:`#define KIND ${K}\n`+FS,side:THREE.DoubleSide,uniforms:{uTh:Th,uT:T,...NU,uX:{value:0},uFr:{value:9},uA:{value:1},uDim:{value:1},uTe:{value:0},uTb:{value:0},uTm:{value:o.tm??0},uLn:{value:0},uPu:{value:-9},uPk:{value:0},uGl:{value:0},uHk:{value:0},uPr:{value:0},uHp:{value:v3([.0215,.002,-.020])},uGc:{value:new THREE.Color(...(o.gc??[1,.42,.03]))},cA:{value:new THREE.Color(a)},cB:{value:new THREE.Color(b)},cC:{value:new THREE.Color(c)}}});
 const mats={skin:mk(0,'#a86f58','#935f4d','#a05a4c'),sleeve:mk(4,'#2b4468','#7f98ba'),bones:mk(1,'#a8946f','#8a7450'),upper:mk(2,'#8e2119','#5a0f0d','#a39a86'),triceps:mk(2,'#8a201a','#560f0d','#a39a86',{tm:1}),fcu:mk(2,'#97231b','#64120f','#a39a86'),fore:mk(2,'#7c1d17','#4e0d0c','#978e78'),art:mk(3,'#a3170f','#6d0c08'),nerve:mk(3,'#e8c45a','#b98d2c')};
 for(const k in M.mesh){const h=M.mesh[k],q=new THREE.BufferGeometry(),f=(o,n,s)=>new THREE.BufferAttribute(new Float32Array(B,o,n),s);q.setAttribute('position',f(h.p,h.v*3,3));q.setAttribute('normal',f(h.n,h.v*3,3));q.setAttribute('a4',f(h.a,h.v*4,4));q.setIndex(new THREE.BufferAttribute(new Uint32Array(B,h.i,h.c),1));const m=new THREE.Mesh(q,mats[k]);m.frustumCulled=false;by[k]=m;root.add(m)}
 // нерв: трубки, a4.z — путь в метрах от локтя к пальцам
 const N={},ng=new THREE.Group();let zero=0;for(const[k,P]of Object.entries(M.nerve)){const c=new THREE.CatmullRomCurve3(P.map(v3)),n=k=='trunk'?420:130,r=u=>k=='trunk'?.00215:.0015*(1-.55*u),q=new THREE.TubeGeometry(c,n,1,12),a=q.attributes.position,L=c.getLength(),st=k=='trunk'?0:N.trunk.L*(1-13/219),A=new Float32Array(a.count*4);c.arcLengthDivisions=600;
  for(let i=0;i<=n;i++){const o=c.getPointAt(i/n);for(let j=0;j<=12;j++){const z=i*13+j,R=r(i/n);a.setXYZ(z,o.x+(a.getX(z)-o.x)*R,o.y+(a.getY(z)-o.y)*R,o.z+(a.getZ(z)-o.z)*R);A.set([-1,0,st+L*i/n,0],z*4)}}q.setAttribute('a4',new THREE.BufferAttribute(A,4));const m=new THREE.Mesh(q,mats.nerve);m.frustumCulled=false;ng.add(m);N[k]={c,L,st}}
 by.nerve=ng;ng.material=mats.nerve;root.add(ng);root.scale.setScalar(10);const g=new THREE.Group();g.add(root);
 const wt=p=>{const x=Math.min(1,Math.max(0,(.030-(p.y-.004*(t=>{t=Math.min(1,Math.max(0,(0-p.z)/.02));return t*t*(3-2*t)})()))/.060));return x*x*(3-2*x)};
 const at=(p,w)=>{const q=Array.isArray(p)?v3(p):p.clone();q.applyAxisAngle(new THREE.Vector3(1,0,0),-Th.value*(w??wt(q)));return root.localToWorld(q)};
 // u — путь в метрах
 const nv=(s,k='trunk')=>at(N[k].c.getPointAt(Math.min(1,Math.max(0,(s-N[k].st)/N[k].L))));let best=9;for(let i=0;i<=400;i++){const p=N.trunk.c.getPointAt(i/400),d=Math.hypot(p.x-.0208,p.y-.004,p.z+.013);if(d<best){best=d;zero=N.trunk.L*i/400}}
 return{g,root,by,mats,M,N,at,nv,S0:zero,S1:N.l1.st+N.l1.L,Th,T}}
// деревянный стол со скруглённым краем
export function desk(w=9,h=.5,d=9,r=.09){const m=new THREE.ShaderMaterial({uniforms:{uDim:{value:1},uHk:{value:0},uHp:{value:new THREE.Vector3()}},vertexShader:'varying vec3 vW,vN,vP;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`uniform float uDim,uHk;uniform vec3 uHp;varying vec3 vW,vN,vP;${NO}void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN),p=vP;float r=fb(vec3(p.x*.35,p.y*2.2,p.z*1.6)),g=.5+.5*sin((r*9.+p.z*2.3+fb(vec3(p.x*.6,p.y*3.,p.z*3.))*3.)*4.);vec3 al=mix(vec3(.30,.155,.070),vec3(.165,.078,.034),g);al*=.78+.4*ns(vec3(p.x*7.,p.y*90.,p.z*90.));n=normalize(n+(vec3(ns(p*vec3(6.,60.,60.)),ns(p*vec3(6.,60.,60.)+4.),ns(p*vec3(6.,60.,60.)+8.))-.5)*.10);vec3 c=lit(al,n,v,.45,vec3(.1));float q=length(vW-uHp);c*=mix(1.,smoothstep(.0,1.1,q),.55);c+=vec3(1.,.35,.1)*uHk*exp(-q*q*3.)*.5;gl_FragColor=vec4(pow(aces(c*uDim),vec3(1./2.2)),1.);}`});const x=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,8,r),m);x.frustumCulled=false;return x}
