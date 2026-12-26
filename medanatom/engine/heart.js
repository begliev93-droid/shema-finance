// Шынайы жүрек: эпикард майы, бұлшықет талшығы, ылғал қабат, AO, тері асты жарық (SSS жуықтауы)
import * as THREE from 'three';
const VS=`attribute float d,ao;uniform float uSq,uBal,uAtr;varying vec3 vP,vW,vN;varying float vD,vA,vS;
const vec3 AP=vec3(.071,1.258,.052),BA=vec3(.014,1.326,.004);
vec3 def(vec3 p){vec3 ax=normalize(AP-BA);float L=distance(AP,BA);vec3 q=p-BA;float s=dot(q,ax)/L;vec3 r=q-ax*s*L;
 float v=smoothstep(-.02,.22,s);float apex=smoothstep(.35,1.,s);
 float sq=uSq*v*mix(1.,1.-apex,uBal);           // баллон кезінде ұшы жиырылмайды
 r*=1.-.17*sq;r*=1.+uBal*(.46*smoothstep(.42,.8,s)-.20*v*(1.-smoothstep(.34,.56,s)));
 float s2=s-(.07*sq*apex)+uBal*.05*apex;
 return mix(p,BA+ax*s2*L+r,v)*1.;}
void main(){vP=position;vec3 ax=normalize(AP-BA);vS=dot(position-BA,ax)/distance(AP,BA);vec3 p=def(position);
 vec3 t=normalize(abs(normal.y)<.9?cross(normal,vec3(0,1,0)):cross(normal,vec3(1,0,0))),b=cross(normal,t);float e=.0008;
 vec3 n=cross(def(position+t*e)-p,def(position+b*e)-p);vN=normalize(dot(n,normal)<0.?-n:n);
 vD=d;vA=ao;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`
#ifndef KIND
#define KIND 0
#endif
precision highp float;uniform vec3 cA,cB,uKey;uniform float uFog,uFat,uFib,uTime,uGl,uPale,uWet;varying vec3 vP,vW,vN;varying float vD,vA,vS;
float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.22;}
float wor(vec3 x){vec3 i=floor(x),f=fract(x);float m=1.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){vec3 g=vec3(a,b,c),o=vec3(h(i+g),h(i+g+19.3),h(i+g+41.7));m=min(m,length(g+o-f));}return m;}
const vec3 AP=vec3(.071,1.258,.052),BA=vec3(.014,1.326,.004);
float fatM(vec3 p){return uFat*smoothstep(4.2,.9,vD+(fb(p*210.)-.5)*5.5+smoothstep(.35,1.,vS)*1.5);}
float fib(vec3 p){vec3 ax=normalize(AP-BA),q=p-BA;float s=dot(q,ax);vec3 r=q-ax*s;vec3 e1=normalize(cross(ax,vec3(0,0,1))),e2=cross(ax,e1);float ph=atan(dot(r,e2),dot(r,e1));
 float a=s*.80-ph*.026*.6,b=s*.6+ph*.026*.80;vec3 w=vec3(a*1500.,b*90.,1.);w.x+=fb(p*120.)*5.;return ns(w)*.6+ns(w*vec3(2.3,1.7,1.)+9.)*.4;}
float hgt(vec3 p,float ft){
#if KIND==1
 if(vD>49.)return ns(vec3(p.x*900.,p.y*260.,p.z*900.)+fb(p*140.)*4.)*.00010+fb(p*700.)*.00006;
 if(vD<2.2){float a=1.-abs(2.*fb(p*vec3(190.,120.,190.))-1.);return a*a*.0011+fb(p*600.)*.00006;}
#elif KIND==2
 return fb(p*160.)*.00035+fb(p*900.)*.00005;
#elif KIND==3
 return (1.-wor(p*520.))*.0007+fb(p*300.)*.0006;
#elif KIND==4
 return fb(p*260.)*.0004+fb(p*1100.)*.00006;
#elif KIND==5
 return fb(vec3(p.x*60.,p.y*420.,p.z*60.))*.0007+fb(p*700.)*.0004+ns(p*2200.)*.0001;
#elif KIND==6
 return fb(p*300.)*.00012;
#elif KIND==7
 return fb(p*vec3(300.,300.,90.))*.0009+wor(p*vec3(420.,420.,170.))*.0006;
#elif KIND==9
 return (1.-wor(p*300.))*.0011+fb(p*500.)*.0003;
#endif
float m=fib(p)*.00026*uFib+fb(p*500.)*.00010;float f=(1.-wor(p*430.))*.00055+fb(p*900.)*.00008;return mix(m,f+.0005,ft);}
vec3 env(vec3 r){float k=smoothstep(.80,.97,dot(r,normalize(vec3(-.55,.72,.6))))*3.2+smoothstep(.90,.985,dot(r,normalize(vec3(.85,.35,.45))))*1.1;float rim=smoothstep(.80,.98,dot(r,normalize(vec3(.75,.15,-.75))))*.8;
 return vec3(1.,.95,.9)*k+vec3(.5,.72,1.)*rim+mix(vec3(.035,.012,.012),vec3(.16,.15,.17),smoothstep(-.4,1.,r.y));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);float ft=fatM(vP);
 float e=.00035,h0=hgt(vP,ft);vec3 g=vec3(hgt(vP+vec3(e,0,0),ft),hgt(vP+vec3(0,e,0),ft),hgt(vP+vec3(0,0,e),ft))-h0;g/=e;g-=n*dot(g,n);vec3 nb=normalize(n-g*1.0),nw=normalize(n-g*.45);
 float q=fb(vP*70.),q2=fib(vP);vec3 mu=mix(cA,cB,smoothstep(.3,.7,q)*.8+(q2-.5)*.7*uFib);
 float cap=pow(1.-abs(2.*fb(vP*230.+fb(vP*90.)*3.)-1.),16.);mu=mix(mu,vec3(.26,.008,.012),cap*.45*uFib);
 vec3 fc=mix(vec3(.62,.33,.12),vec3(.78,.52,.26),fb(vP*260.));fc=mix(fc,vec3(.55,.10,.05),cap*.35+.18*(1.-smoothstep(.0,.45,wor(vP*430.))*.0-1.)*0.);
 vec3 al=mix(mu,fc,ft*.93);
#if KIND==1
 float gr=ns(vec3(vP.x*900.,vP.y*260.,vP.z*900.)+fb(vP*140.)*4.);
 if(vD>49.)al=mix(cA*.95,cB*1.1,gr*.85)+vec3(.03,.008,.006)*fb(vP*400.);else if(vD<2.2)al=mix(vec3(.30,.055,.045),vec3(.16,.016,.018),fb(vP*170.));
#elif KIND==2
 al=mix(cA,cB,fb(vP*110.));al=mix(al,vec3(.22,.02,.03),cap*.6);al=mix(al,vec3(.72,.42,.18),smoothstep(.62,.75,fb(vP*60.+4.))*.6);
#elif KIND==3
 al=mix(cA,cB,smoothstep(.2,.7,wor(vP*520.)));al=mix(al,vec3(.45,.05,.04),cap*.55);
#elif KIND==4
 al=mix(cA,cB,fb(vP*90.));float cp=pow(1.-abs(2.*fb(vP*150.+fb(vP*70.)*2.)-1.),14.);al=mix(al,vec3(.42,.03,.04),cp*.75);al*=mix(vec3(.62,.35,.32),vec3(1.),smoothstep(.1,.6,vA));
#elif KIND==5
 al=mix(cA,cB,fb(vP*45.));al*=.75+.5*fb(vP*vec3(30.,260.,30.));al=mix(al,vec3(.30,.27,.20),smoothstep(.60,.74,fb(vP*85.+9.))*.6);
#elif KIND==6||KIND==8
 al=mix(cA,cB,fb(vP*160.));
#elif KIND==7
 al=mix(cA,cB,fb(vP*vec3(120.,120.,50.)));al=mix(al,vec3(.35,.02,.03),cap*.4);
#elif KIND==9
 al=mix(cA,cB,smoothstep(.3,.7,fb(vP*70.)));al=mix(al,vec3(.75,.42,.34),(1.-smoothstep(.1,.3,wor(vP*300.)))*.5);
#endif
al=mix(al,al*vec3(1.1,.95,1.05)+vec3(.09,.05,.06),uPale*smoothstep(.45,.95,vS));
 float A=mix(.25,1.,vA);vec3 occ=pow(vec3(A),vec3(1.,1.45,1.5));
 vec3 L1=normalize(vec3(-.55,.72,.6)),L2=normalize(vec3(.75,.15,-.75)),L3=normalize(vec3(.6,-.2,.7));
 float a1=dot(nb,L1),ws=.35;vec3 df=vec3(max((a1+ws)/(1.+ws),0.),max((a1+.12)/1.12,0.),max((a1+.08)/1.08,0.));df=df*df*.5+df*.5;
 vec3 c=al*(df*uKey*1.75+vec3(.45,.65,1.)*max(dot(nb,L2),0.)*.5+vec3(1.,.55,.45)*max(dot(nb,L3),0.)*.22+vec3(.10,.085,.10))*occ;
 float fr=.035+.965*pow(1.-max(dot(nw,v),0.),5.);vec3 rf=reflect(-v,nw);
 c+=env(rf)*fr*uWet*2.7*mix(.35,1.,A)*(.65+.7*ns(vP*300.));
 float sp=pow(max(dot(nw,normalize(L1+v)),0.),260.)*2.0+pow(max(dot(nb,normalize(L1+v)),0.),38.)*.22;c+=vec3(1.,.96,.92)*sp*uWet*A;
 c+=al*vec3(1.,.12,.06)*pow(1.-max(dot(n,v),0.),2.5)*.35;c+=vec3(1.,.35,.1)*uGl;
 if(uFog>0.)c=mix(c,vec3(.07,.004,.006),1.-exp(-distance(cameraPosition,vW)*uFog));
 gl_FragColor=vec4(pow(aces(c*1.12),vec3(1./2.2)),1.);}`;
// KIND: 0 жүрек сырты, 1 тілінген жүрек, 2 бүйрек, 3 бүйрекүсті безі, 4 ми, 5 қыш, 6 эритроцит, 7 тамыр іші, 8 қан тамыры, 9 сегізаяқ
const VS2=`attribute float d,ao;varying vec3 vP,vW,vN;varying float vD,vA,vS;uniform float uPs;
#include <common>
void main(){mat4 m=modelMatrix;float sd=0.;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;sd=instanceMatrix[3][0]*0.;
#endif
vP=position*uPs+sd;vD=d;vA=ao;vS=0.;vec4 w=m*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const flesh=(kind,a,b,o={})=>new THREE.ShaderMaterial({vertexShader:o.deform?VS:VS2,fragmentShader:'#define KIND '+kind+'\n'+FS,side:o.side??THREE.DoubleSide,uniforms:{cA:{value:new THREE.Color(a)},cB:{value:new THREE.Color(b)},uFat:{value:0},uFib:{value:o.fib??0},uWet:{value:o.wet??1},uTime:{value:0},uGl:{value:0},uPale:{value:0},uFog:{value:o.fog??0},uKey:{value:new THREE.Color(1,.95,.88)},uSq:{value:0},uBal:{value:0},uAtr:{value:0},uPs:{value:o.ps??1},...(o.U||{})}});
// тереңдік алдын ала өтуі: көрінбейтін пиксельге қымбат шейдер жұмсалмайды
export const pre=root=>{const L=[];root.traverse(m=>{if(m.isMesh&&m.material.fragmentShader?.includes('KIND')&&!m.userData.pre)L.push(m)});for(const m of L){const s=m.material,d=new THREE.ShaderMaterial({vertexShader:s.vertexShader,fragmentShader:'void main(){gl_FragColor=vec4(0.);}',uniforms:s.uniforms,side:s.side,colorWrite:false});const c=m.isInstancedMesh?new THREE.InstancedMesh(m.geometry,d,m.count):new THREE.Mesh(m.geometry,d);if(m.isInstancedMesh)c.instanceMatrix=m.instanceMatrix;c.userData.pre=1;c.frustumCulled=false;c.renderOrder=-10;m.add(c)}return root};
export const fill=g=>{const n=g.attributes.position.count;g.setAttribute('d',new THREE.BufferAttribute(new Float32Array(n).fill(99),1));g.setAttribute('ao',new THREE.BufferAttribute(new Float32Array(n).fill(.85),1));return g};
export async function organs(mats){const J=await(await fetch('/models/organs.json')).json(),B=await(await fetch('/models/organs.bin')).arrayBuffer(),o={};for(const[k,q]of Object.entries(J)){const G=new THREE.BufferGeometry(),F=(n,s)=>new THREE.BufferAttribute(new Float32Array(B,q[n][0],q[n][1]),s);G.setAttribute('position',F('p',3));G.setAttribute('normal',F('n',3));G.setAttribute('d',F('d',1));G.setAttribute('ao',F('ao',1));G.setIndex(new THREE.BufferAttribute(new Uint32Array(B,q.i[0],q.i[1]),1));o[k]=new THREE.Mesh(G,mats[k]);o[k].frustumCulled=false}return o}
export async function heart(){const J=await(await fetch('/models/heart.json')).json(),B=await(await fetch('/models/heart.bin')).arrayBuffer(),root=new THREE.Group(),
 U={uSq:{value:0},uBal:{value:0},uAtr:{value:0},uTime:{value:0},uGl:{value:0},uPale:{value:0},uKey:{value:new THREE.Color(1,.95,.88)}};
 const P={vent:['#8a1a16','#4c0709',1,1,1],atria:['#8a221c','#5c0d0e',.75,.55,1],aorta:['#c98a72','#a8584a',.25,.12,.9],pulm:['#a8605c','#7e3436',.25,.12,.9],svc:['#5a4a68','#43324f',.15,.1,.9],ivc:['#5a4a68','#43324f',.1,.1,.9],coronary:['#a8483a','#7a1c18',.38,.12,1],cveins:['#4a2440','#33162e',0,.1,1]};
 for(const[k,q]of Object.entries(J)){const[a,b,f,fi,w]=P[k],G=new THREE.BufferGeometry(),F=(n,s)=>new THREE.BufferAttribute(new Float32Array(B,q[n][0],q[n][1]),s);G.setAttribute('position',F('p',3));G.setAttribute('normal',F('n',3));G.setAttribute('d',F('d',1));G.setAttribute('ao',F('ao',1));G.setIndex(new THREE.BufferAttribute(new Uint32Array(B,q.i[0],q.i[1]),1));
  const m=new THREE.Mesh(G,new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide,uniforms:{...U,cA:{value:new THREE.Color(a)},cB:{value:new THREE.Color(b)},uFat:{value:f},uFib:{value:fi},uWet:{value:w}}}));m.name=k;m.frustumCulled=false;root.add(m)}
 return{root,U}}
