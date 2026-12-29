// Правый глаз крупным планом: веки с морганием (b: 0 открыт, 1 закрыт), ресницы, бровь, слёзная плёнка с разрывами; слёзный аппарат (build_eye.py); микросрез роговицы.
// Единица — см, начало — центр глаза, +z вперёд, +x к носу
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},rn=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const NO=`float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.22;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 L1=normalize(vec3(-.50,.62,.72)),L2=normalize(vec3(.9,.15,.25)),L3=normalize(vec3(-.8,-.2,.35));
vec3 lit(vec3 al,vec3 n,vec3 v,float wet,vec3 s){float a=dot(n,L1);vec3 d=vec3(max((a+s.x)/(1.+s.x),0.),max((a+s.y)/(1.+s.y),0.),max((a+s.z)/(1.+s.z),0.));vec3 c=al*(d*vec3(1.42,1.30,1.16)+vec3(.35,.50,.80)*max(dot(n,L2),0.)*.55+vec3(.9,.55,.4)*max(dot(n,L3),0.)*.22+mix(vec3(.10,.075,.07),vec3(.17,.18,.21),.5+.5*n.y));
 float q=max(dot(n,normalize(L1+v)),0.);c+=vec3(1.,.97,.92)*(pow(q,24.)*.09+pow(q,110.)*.30)*wet;c+=vec3(.4,.6,.9)*pow(1.-max(dot(n,v),0.),4.)*wet*.25;return c;}
// отражение окна и лампы в слезе
float win(vec3 r){float x=abs(r.x+.40),y=abs(r.y-.46);float w=smoothstep(.25,.23,x)*smoothstep(.30,.28,y)*step(0.,r.z);w*=.35+.65*smoothstep(.012,.02,abs(r.x+.40))*smoothstep(.012,.02,abs(r.y-.46));return w+.25*smoothstep(.10,.07,length(r.xy-vec2(.52,-.30)))*step(0.,r.z);}
uniform float uBr,uFl,uT;
float dry(vec3 p){float f=fb(p*3.4+4.)*.72+fb(p*8.+1.)*.28;return smoothstep(0.,.05,uBr*.72+.16-f)*step(.001,uBr);}`;
const VS=`attribute vec4 a4;varying vec3 vP,vW,vN;varying vec4 vA;void main(){vP=position;vA=a4;vec4 w=modelMatrix*
#ifdef USE_INSTANCING
instanceMatrix*
#endif
vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*
#ifdef USE_INSTANCING
mat3(instanceMatrix)*
#endif
normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`precision highp float;uniform vec3 cA,cB,uGc;uniform float uA,uDim,uGl,uRed,uPu,uUl,uHz,uX;varying vec3 vP,vW,vN;varying vec4 vA;${NO}
float bp(vec3 p){float lid=exp(-pow((length(p.xy*vec2(.62,1.))-.85)/.55,2.));return (fb(p*17.)-.5)*.030+(ns(p*46.)-.5)*.010*(1.-lid*.5)+lid*.016*(fb(vec3(p.x*3.,p.y*26.+fb(p*4.)*3.,1.))-.5);}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN),p=vP,c;if(dot(n,v)<0.)n=-n;float a=uA;
#if KIND==0
 vec3 e=vec3(.012,0,0);float b=bp(p);vec3 g=vec3(bp(p+e.xyy)-b,bp(p+e.yxy)-b,bp(p+e.yyx)-b)/.012;g-=n*dot(g,n);float rim=vA.x;n=normalize(n-g*(1.-rim)*.42);
 vec3 al=mix(cA,cB,fb(p*2.2)*.9);al*=mix(1.,.86,smoothstep(.5,.72,fb(p*9.)));float lid=exp(-pow((length((p.xy-vec2(0.,.05))*vec2(.60,1.))-.72)/.34,2.));al=mix(al,vec3(.50,.22,.18),lid*(.14+.35*uRed));al=mix(al,vec3(.72,.33,.28),rim);
 al=mix(al,al*vec3(.70,.55,.55),vA.y);c=lit(al,n,v,mix(.42,.75,rim),vec3(.45,.30,.25));
#elif KIND==1
 float r=length(p.xy);if(p.z>0.&&r<.562)discard;vec3 al=mix(vec3(.80,.76,.71),vec3(.70,.60,.54),fb(p*2.6)*.7);float k=smoothstep(.55,1.05,r);
 float f=1.-abs(ns(vec3(atan(p.y,p.x)*5.,r*3.,1.)+fb(p*5.)*1.7)*2.-1.),g=1.-abs(ns(p*vec3(9.,15.,9.)+fb(p*9.)*2.2)*2.-1.);al=mix(al,vec3(.62,.07,.05),(pow(f,14.)*(.40+.55*uRed)+pow(g,20.)*(.18+.7*uRed))*mix(k,1.,uRed*.6));al=mix(al,vec3(.72,.26,.22),uRed*.34*(.4+.6*k));
 al=mix(al,vec3(.74,.40,.36),smoothstep(.86,1.14,abs(p.x))*.75);al=mix(al,vec3(.20,.16,.16),(1.-smoothstep(.562,.64,r))*.75);float d=dry(p);n=normalize(n+(vec3(ns(p*30.),ns(p*30.+5.),ns(p*30.+9.))-.5)*(.05+.35*d));c=lit(al,n,v,.9*(1.-.9*d),vec3(.4,.25,.2));c+=win(reflect(-v,n))*.55*(1.-d);c*=1.-.62*smoothstep(-.05,-.42,-(vA.x));
 float lf=smoothstep(.0,.9,uFl);c=mix(c,c*vec3(.03,.06,.22)+vec3(.02,.42,.05)*(1.-d*.97)*(.5+.5*fb(p*4.)),lf);
#elif KIND==2
 float r=length(p.xy),an=atan(p.y,p.x);if(r<uPu)discard;float k=(r-uPu)/(.6-uPu),q=an*24.+fb(vec3(cos(an)*3.,sin(an)*3.,k*2.))*8.;float f1=pow(.5+.5*sin(q+ns(vec3(an*8.,k*3.,1.))*5.),2.),f2=ns(vec3(cos(an)*38.,sin(an)*38.,k*3.)),f3=ns(vec3(cos(an)*90.,sin(an)*90.,k*6.)),f=f1*.35+f2*.45+f3*.35;
 vec3 al=mix(cA*.35,cA*1.55,f);al=mix(al,cB*(.5+f),(1.-smoothstep(.14,.44,k+.14*f2))*.95);al*=1.-.5*smoothstep(.45,.62,ns(vec3(cos(an)*8.,sin(an)*8.,k*4.)))*smoothstep(.2,.35,k);al*=(1.-.8*smoothstep(.78,1.02,k))*(smoothstep(-.02,.08,k)*.9+.1);
 c=lit(al*1.5,normalize(vec3(cos(an)*(f2-.5),sin(an)*(f2-.5),2.)),v,.1,vec3(.4));c*=.55+.45*smoothstep(.62,.1,p.y);c=mix(c,vec3(.0,.02,.05),.75*uFl);
#elif KIND==3
 float d=dry(p);vec3 m=normalize(n+(vec3(ns(p*34.),ns(p*34.+5.),ns(p*34.+9.))-.5)*.5*d);float fr=pow(1.-max(dot(n,v),0.),3.),w=win(reflect(-v,m))*mix(1.,.10,d);c=vec3(.62,.8,1.)*fr*.7+vec3(1.)*w;a=clamp(fr*.45+w*.80,0.,1.);
 vec3 dc=vec3(.62,.60,.58)*(.55+.6*fb(p*22.));a=mix(a,.34,d*(1.-uFl));c=mix(c,dc,d*(1.-uFl)*.9);
 float ul=smoothstep(.20,.09,length((p.xy-vec2(-.20,-.17))*vec2(1.,1.2))+.10*(fb(p*9.)-.5));c=mix(c,vec3(.86,.83,.74)*(.7+.4*fb(p*24.)),ul*uUl);a=mix(a,.94,ul*uUl);
 c=mix(c,vec3(.66,.70,.72)*(.8+.3*fb(p*6.)),uHz);a=mix(a,.88,uHz);
 c=mix(c,vec3(.10,1.,.28)*(.55+.6*fb(p*4.))+vec3(w),uFl*(1.-d));a=mix(a,.72*(1.-d)+.55*d,uFl);if(uFl>0.)c=mix(c,vec3(.01,.02,.10),uFl*d*.9);c*=1.-.45*smoothstep(-.05,-.35,-(vA.x));gl_FragColor=vec4(c*uDim,a*uA);return;
#elif KIND==4
 float t=vA.x;c=mix(cA,cB,t*.6)*(.35+.8*max(dot(n,L1),0.))+vec3(.5,.45,.4)*pow(max(dot(n,normalize(L1+v)),0.),30.)*.35;
#elif KIND==5
 vec3 al=mix(cA,cB,fb(p*3.));al*=.8+.4*ns(p*14.);n=normalize(n+(vec3(ns(p*9.),ns(p*9.+4.),ns(p*9.+8.))-.5)*.5);c=lit(al,n,v,1.1,vec3(.4));c+=uGc*uGl*(.25+.8*pow(1.-max(dot(n,v),0.),1.5));
#elif KIND==6
 // вода
 float fr=pow(1.-max(dot(n,v),0.),2.2);vec3 r=reflect(-v,n);c=vec3(.55,.80,1.)*(fr*1.1+.10)+vec3(1.)*(win(r)*.9+pow(max(dot(n,normalize(L1+v)),0.),160.)*1.5);a=clamp(.14+fr*.7+win(r)*.6+pow(max(dot(n,normalize(L1+v)),0.),160.),0.,1.)*uA;gl_FragColor=vec4(c*uDim,a);return;
#endif
 c+=uGc*uGl*step(3.5,float(KIND))*0.;c*=uDim;c=pow(aces(c*1.05),vec3(1./2.2));
 if(uX>0.){float f=pow(1.-abs(dot(normalize(vN),v)),1.6);c=mix(c,mix(vec3(.10,.28,.50),vec3(.55,.85,1.),f),uX);a=mix(a,f*.55+.10,uX);}
 gl_FragColor=vec4(c,a);}`;
const SH={uBr:{value:0},uFl:{value:0},uT:{value:0},uRed:{value:0}};
const M=(K,a='#fff',b=a,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:`#define KIND ${K}\n`+FS,side:THREE.DoubleSide,transparent:!!o.tr,depthWrite:!o.tr,uniforms:{...SH,cA:{value:new THREE.Color(a)},cB:{value:new THREE.Color(b)},uGc:{value:new THREE.Color(o.gc??'#5ab8ff')},uA:{value:1},uDim:{value:1},uGl:{value:0},uPu:{value:.2},uUl:{value:0},uHz:{value:0},uX:{value:0}}});
const A4=(g,f=()=>[0,0,0,0])=>{const n=g.attributes.position.count,a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set(f(i),i*4);g.setAttribute('a4',new THREE.BufferAttribute(a,4));return g};
const mesh=(g,m,o=0)=>{const x=new THREE.Mesh(g.attributes.a4?g:A4(g),m);x.frustumCulled=false;x.renderOrder=o;return x};
// --- форма: край века и рельеф лица
const CX=1.46,yl=s=>mix(.13,-.13,s),bow=(s,p,sk)=>Math.pow(Math.max(0,4*Math.pow(s,sk)*(1-Math.pow(s,sk))),p),HU=s=>.60*bow(s,.62,1.08),HL=s=>-.47*bow(s,.72,.9);
export const mg=(s,up,b)=>{const lo=yl(s)+HL(s)*(1-.10*b);return[mix(-CX,CX,s),up?mix(yl(s)+HU(s),lo+.004,b):lo]};
const smax=(a,b,k)=>{const h=cl(.5+.5*(a-b)/k);return mix(b,a,h)+k*h*(1-h)};
const face=(x,y)=>.42+.85*Math.exp(-Math.pow((y-2.25-.10*x)/.85,2))*(1-.35*ss(1.2,3,x))+1.5*ss(1.45,3.6,x)*(1-.4*ss(-.5,2.5,y))-.42*Math.pow(Math.max(0,-x-.9)/1.9,2)+.35*ss(-1.1,-3,y)-.10*Math.exp(-Math.pow((y+1.25+.12*x*x)/.35,2));
export const hz=(x,y,b=0)=>{const r2=x*x+y*y,R1=1.285+.085*Math.exp(-r2/.40),q=R1*R1-r2,zs=q>0?Math.sqrt(q):-.8*Math.sqrt(-q);let z=smax(zs,face(x,y),mix(.62,.30,ss(-.9,-.2,y)));const s=cl((x+CX)/(2*CX)),w=Math.pow(Math.max(0,1-Math.pow(x/1.75,2)),.5),yc=yl(s)+HU(s)+.30+.05*w;
 z+=w*(-.15*Math.exp(-Math.pow((y-yc)/.075,2))*(1-.72*b)+.085*Math.exp(-Math.pow((y-yc-.17)/.15,2))*(1-.6*b));z-=.018*w*Math.exp(-Math.pow((y-yl(s)-HL(s)+.42)/.07,2));return z};
const NS=150,NV=70,RM=5;
export async function eye(){const g=new THREE.Group(),by={},mats={skin:M(0,'#b98068','#a87059'),sclera:M(1),iris:M(2,'#3a7f9c','#a87a34'),cornea:M(3,'#fff','#fff',{tr:1}),hair:M(4,'#0c0806','#3a2417'),car:M(5,'#c4665c','#a84c44'),tear:M(6,'#fff','#fff',{tr:1}),gland:M(5,'#d99a80','#b8705c'),duct:M(5,'#6ab0d8','#3f80b0'),mus:M(5,'#a03028','#6a1812'),nerve:M(5,'#e0c890','#b89860')};
 const add=(k,q,m=mats[k],o=0)=>{by[k]=mesh(q,m,o);g.add(by[k]);return by[k]};
 add('sclera',new THREE.SphereGeometry(1.2,140,100).rotateX(Math.PI/2));{const q=new THREE.RingGeometry(.05,.62,160,20),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.965-.05*Math.hypot(p.getX(i),p.getY(i)));add('iris',q)}
 add('pup',new THREE.CircleGeometry(.6,60).translate(0,0,.90),new THREE.MeshBasicMaterial({color:'#010102'}));add('cornea',new THREE.SphereGeometry(.78,80,44,0,6.2832,0,Math.asin(.60/.78)).rotateX(Math.PI/2).translate(0,0,.5285),mats.cornea,8);
 add('car',new THREE.SphereGeometry(1,30,20).scale(.15,.10,.09).translate(1.27,-.12,.36));
 add('conj',new THREE.SphereGeometry(1,60,40).scale(1.66,.95,1.0).translate(0,0,-.32),M(5,'#c08880','#a86c66'));
 // кожа: две половины, ряды от края века наружу, 5 рядов — сам край внутрь
 const skins=[0,1].map(()=>{const G=new THREE.BufferGeometry(),n=(NS+1)*(NV+RM+1),I=[];for(const k of['position','normal'])G.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*3),3));for(let i=0;i<NS;i++)for(let j=0;j<NV+RM;j++){const a=i*(NV+RM+1)+j,b=a+NV+RM+1;I.push(a,b,a+1,b,b+1,a+1)}G.setIndex(I);A4(G,i=>{const j=i%(NV+RM+1);return[j<RM?1:j==RM?.75:j==RM+1?.3:0,0,0,0]});const m=mesh(G,mats.skin,j=>0);m.renderOrder=9;g.add(m);return m});by.skinU=skins[0];by.skinL=skins[1];
 const EPS=.012,nrm=(x,y,b)=>{const z=hz(x,y,b);return V(-(hz(x+EPS,y,b)-z)/EPS,-(hz(x,y+EPS,b)-z)/EPS,1).normalize()};
 // ресницы и бровь
 const hairs=(n,seg)=>{const G=new THREE.BufferGeometry(),c=n*(seg+1)*4,I=[];for(const k of['position','normal'])G.setAttribute(k,new THREE.BufferAttribute(new Float32Array(c*3),3));for(let i=0;i<n;i++)for(let k=0;k<seg;k++)for(let e=0;e<4;e++){const a=(i*(seg+1)+k)*4,b=a+4,f=(e+1)%4;I.push(a+e,b+e,a+f,b+e,b+f,a+f)}G.setIndex(I);return A4(G,i=>[Math.floor(i/4)%(seg+1)/seg,0,0,0])};
 const strand=(G,i,seg,f,r)=>{const P=G.attributes.position,N=G.attributes.normal;let prev=f(0);for(let k=0;k<=seg;k++){const u=k/seg,p=f(u),q=f(Math.min(1,u+.08)),T=(k<seg?q.clone().sub(p):p.clone().sub(prev)).normalize(),A=V(0,0,1).cross(T).normalize(),B=T.clone().cross(A),R=r*(1-u*.88);prev=p;for(let e=0;e<4;e++){const an=e*1.5708,x=Math.cos(an),y=Math.sin(an),ix=(i*(seg+1)+k)*4+e;P.setXYZ(ix,p.x+(A.x*x+B.x*y)*R,p.y+(A.y*x+B.y*y)*R,p.z+(A.z*x+B.z*y)*R);N.setXYZ(ix,A.x*x+B.x*y,A.y*x+B.y*y,A.z*x+B.z*y)}}};
 const NU=150,NL=90,SG=9,LU=hairs(NU,SG),LL=hairs(NL,SG);by.lash=new THREE.Group();by.lash.add(mesh(LU,mats.hair),mesh(LL,mats.hair));by.lash.children.forEach(m=>m.renderOrder=10);g.add(by.lash);
 const NB=1100,BR=hairs(NB,7);for(let i=0;i<NB;i++){const u=Math.pow(rn(i*3),.9),w=(rn(i*3+1)-.5)*mix(.34,1,ss(0,.55,u))*(1-.25*ss(.85,1,u)),x=mix(-2.55,1.95,u),y=2.26-.17*Math.pow((x+.7)/1.5,2)+w*.50,an=mix(3.12,1.75,Math.pow(ss(.35,1,u),1.4))-w*mix(-.5,.7,u)+(rn(i*3+2)-.5)*.22,l=mix(.30,.40,rn(i+7))*(1-.25*ss(.8,1,u)),z0=hz(x,y);strand(BR,i,7,t=>{const cu=an+.35*t,X=x+Math.cos(cu)*l*t,Y=y+Math.sin(cu)*l*t;return V(X,Y,Math.max(z0,hz(X,Y))+.008+.05*Math.sin(t*2.8)*l*2)},.0072)}by.brow=mesh(BR,mats.hair);by.brow.renderOrder=10;g.add(by.brow);
 // мениск слезы вдоль нижнего века
 const mn=new THREE.BufferGeometry(),MN=80,MR=10;{const I=[];for(const k of['position','normal'])mn.setAttribute(k,new THREE.BufferAttribute(new Float32Array((MN+1)*(MR+1)*3),3));for(let i=0;i<MN;i++)for(let j=0;j<MR;j++){const a=i*(MR+1)+j,b=a+MR+1;I.push(a,b,a+1,b,b+1,a+1)}mn.setIndex(I)}add('men',mn,mats.tear,11);
 // слёзный аппарат, мышцы, нерв
 const J=await(await fetch('/models/eye.json')).json(),B=await(await fetch('/models/eye.bin')).arrayBuffer();for(const k in J){const q=J[k],G=new THREE.BufferGeometry(),F=(o)=>new THREE.BufferAttribute(new Float32Array(B,o,q.v*3),3);G.setAttribute('position',F(q.p));G.setAttribute('normal',F(q.n));G.setIndex(new THREE.BufferAttribute(new Uint32Array(B,q.i,q.c),1));add(k,G);by[k].visible=false}
 // капли на щеке
 by.drops=[0,1,2].map(()=>{const m=mesh(new THREE.SphereGeometry(1,40,30),mats.tear,12);m.visible=false;g.add(m);return m});const TS=60,trk=new THREE.PlaneGeometry(1,1,8,TS);by.trail=add('trail',trk,mats.tear,11);
 const st={};
 // b — веки, men — запас слезы на веке, look — взгляд [x,y]
 const pose=({b=0,men=.3,look=[0,0],pu=.2}={})=>{const ky=[b,look].join();const E=[by.sclera,by.iris,by.pup,by.cornea];for(const m of E)m.rotation.set(-look[1],look[0],0);mats.iris.uniforms.uPu.value=pu;
  if(st.k!==ky){st.k=ky;for(const up of[1,0]){const G=skins[1-up].geometry,P=G.attributes.position,N=G.attributes.normal;let q=0;for(let i=0;i<=NS;i++){const s=i/NS,[mx,my]=mg(s,up,b),th=Math.PI*(1-s),ox=5.2*Math.cos(th),oy=yl(s)+(up?5.6:-5.6)*Math.sin(th);for(let j=0;j<=NV+RM;j++){let x,y,z,n;if(j>=RM){const v=Math.pow((j-RM)/NV,1.7);x=mix(mx,ox,v);y=mix(my,oy,v);z=hz(x,y,b);n=nrm(x,y,b)}else{const u=1-j/RM,d=up?-1:1,w=bow(s,.5,1);x=mx;y=my+d*.035*w*Math.sin(u*1.57)*(1-.9*b);const z1=hz(mx,my,b),r2=x*x+y*y,zb=Math.sqrt(Math.max(.02,1.205*1.205-r2))+.09*Math.exp(-r2/.25);z=mix(z1,Math.min(z1,zb),1-Math.cos(u*1.57));n=V(0,d*Math.sin(u*1.4),Math.cos(u*1.4)).normalize()}P.setXYZ(q,x,y,z);N.setXYZ(q,n.x,n.y,n.z);q++}}P.needsUpdate=N.needsUpdate=true}
   for(const[G,n,up]of[[LU,NU,1],[LL,NL,0]]){for(let i=0;i<n;i++){const s=.045+.90*(i+.5*rn(i+up*300))/n,[x,y]=mg(s,up,b),z=hz(x,y,b)-.02*rn(i+40),k=Math.pow(Math.sin(Math.PI*cl(s*.92+.02)),.45),l=(up?.62+.34*rn(i+9):.30+.16*rn(i+9))*k*(1.15-.35*s),fx=(s-.52)*(up?1.25:1.1)+(rn(i+77)-.5)*.35,e=up?mix(.55,-.55,b):-.42,o=nrm(x,y+(up?.03:-.03),b);strand(G,i,SG,t=>V(x+fx*l*Math.pow(t,1.15),y+l*(up?(-.22*t*(1-t)*(1-b)+e*t*t*1.25-.18*b*t):(e*t*t-.45*t)),z+l*(up?1.05*t-.42*t*t:.62*t-.10*t*t)),up?.0135:.0095)}G.attributes.position.needsUpdate=G.attributes.normal.needsUpdate=true}
   const lidA=(m)=>{const p=m.geometry.attributes.position,a=m.geometry.attributes.a4;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),s=cl((x+CX)/(2*CX));a.setX(i,Math.max(0,y-mg(s,1,b)[1]+.24)*1.6)}a.needsUpdate=true};lidA(by.sclera);lidA(by.cornea)}
  {const P=mn.attributes.position,N=mn.attributes.normal,r=.018+.055*men;let q=0;for(let i=0;i<=MN;i++){const s=.05+.90*i/MN,[x,y]=mg(s,0,b),z=Math.min(hz(x,y,b),Math.sqrt(Math.max(.05,1.22*1.22-x*x-y*y))+.09*Math.exp(-(x*x+y*y)/.25)),R=r*Math.pow(Math.sin(Math.PI*(i/MN)),.4);for(let j=0;j<=MR;j++){const a=j/MR*6.2832;P.setXYZ(q,x,y+.03+Math.sin(a)*R,z+.012+Math.cos(a)*R*.7);N.setXYZ(q,0,Math.sin(a),Math.cos(a));q++}}P.needsUpdate=N.needsUpdate=true;by.men.visible=men>0&&b<.9;by.car.visible=b<.75}};
 // слеза: k 0..1 — путь по щеке
 const PX=k=>.10-.16*Math.sin(k*5.)*k,PY=k=>mix(mg(.53,0,0)[1]+.03,-4.6,k);
 const tear=(ks,w=1)=>{by.drops.forEach((m,i)=>{const k=ks[i]??-1;m.visible=k>=0&&k<=1;if(!m.visible)return;const x=PX(k),y=PY(k);m.position.set(x,y,hz(x,y)+.02);const s=.19*w*Math.min(1,.35+k*9);m.scale.set(s*.92,s*1.25,s*.62)});const K=Math.max(0,...ks.filter(k=>k!=null));by.trail.visible=K>.01;if(K>.01){const P=trk.attributes.position,N=trk.attributes.normal;let q=0;for(let j=0;j<=TS;j++)for(let i=0;i<=8;i++){const k=Math.min(1,K)*j/TS,u=i/4-1,x=PX(k)+u*.075*w,y=PY(k),n=nrm(x,y,0);P.setXYZ(q,x,y,hz(x,y)+.028*(1-u*u)+.002);N.setXYZ(q,n.x+u*.8,n.y,n.z);q++}P.needsUpdate=N.needsUpdate=true}};
 const film=({br=0,fl=0,red=0,ul=0,hz:h=0}={})=>{SH.uBr.value=br;SH.uFl.value=fl;SH.uRed.value=red;mats.cornea.uniforms.uUl.value=ul;mats.cornea.uniforms.uHz.value=h};
 const xray=x=>{const m=mats.skin;m.transparent=x>0;m.depthWrite=x<=0;m.uniforms.uX.value=x;by.lash.visible=by.brow.visible=x<.5};
 by.pup.material.uniforms??={uDim:{value:1}};pose();tear([]);return{g,by,mats,pose,film,tear,xray,hz}}
// --- микросрез поверхности роговицы: клетки, слёзная плёнка, кислород, бактерии
export function micro(){const g=new THREE.Group(),FV=`uniform float uH,uBr,uT;attribute float k;varying vec3 vW,vN;varying float vH,vK;${NO.replace('uniform float uBr,uFl,uT;\nfloat dry','uniform float uFl;\nfloat dry')}
 float ht(vec2 p){float w=.035*sin(p.x*1.7+uT*1.1)+.03*sin(p.y*2.3-uT*.8+p.x);float f=fb(vec3(p*.62,2.))*.8+fb(vec3(p*1.7,5.))*.2;float d=smoothstep(0.,.10,uBr*.75+.12-f)*step(.001,uBr);return max(.0,(uH+w*min(1.,uH*3.))*(1.-d));}
 void main(){vec2 p=position.xz;float H=ht(p);vH=H;vK=k;vec3 q=vec3(position.x,.27+H*k,position.z);float e=.03;vN=k<1.&&abs(normal.z)>.5?vec3(0,0,1):normalize(vec3(-(ht(p+vec2(e,0))-H)/e,1.,-(ht(p+vec2(0,e))-H)/e));vec4 w=modelMatrix*vec4(q,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uH:{value:.8},uBr:{value:0},uT:{value:0},uFl:{value:0},uF:{value:0}},vertexShader:FV,fragmentShader:`uniform float uF;varying vec3 vW,vN;varying float vH,vK;void main(){if(vH<.012)discard;vec3 v=normalize(cameraPosition-vW),n=normalize(vN),L=normalize(vec3(-.5,.62,.72));float fr=pow(1.-abs(dot(n,v)),2.5),sp=pow(max(dot(reflect(-v,n),normalize(vec3(-.35,.75,-.55))),0.),40.)+pow(max(dot(n,normalize(L+v)),0.),120.);vec3 c=mix(vec3(.16,.50,.80),vec3(.70,.92,1.),fr)+sp*.9;float a=.28+fr*.5+sp;if(uF>.5){float top=smoothstep(.86,.95,vK);c=mix(vec3(.14,.46,.78),vec3(1.,.86,.45),top);a=.52+.35*top;}gl_FragColor=vec4(c,min(a,1.));}`});
 const mkf=(q,front)=>{const p=q.attributes.position,n=p.count,k=new Float32Array(n);for(let i=0;i<n;i++)k[i]=front?p.getY(i)+.5:1;q.setAttribute('k',new THREE.BufferAttribute(k,1));const m=fm.clone();m.uniforms={...fm.uniforms,uF:{value:front?1:0}};const x=new THREE.Mesh(q,m);x.frustumCulled=false;x.renderOrder=front?6:5;g.add(x);return x};
 const top=mkf(new THREE.PlaneGeometry(13,8,220,130).rotateX(-Math.PI/2).translate(0,0,-2.4),0),fr=mkf(new THREE.PlaneGeometry(13,1,260,12).translate(0,0,1.6),1);
 const cm=M(5,'#e0a08c','#c47a6c'),nm=M(5,'#8a4a70','#6a3058'),C=[];for(let l=0;l<5;l++){const w=l<2?1.02:.74,h=l<2?.24:l<4?.42:.62,y=[.13,-.13,-.47,-.90,-1.43][l];for(let i=-7;i<=7;i++)for(let k=0;k<9;k++){const id=l*400+i*20+k+200,x=i*w+(k%2)*w*.5+(rn(id)-.5)*.06;if(Math.abs(x)<6.6)C.push([x,y+(rn(id+1)-.5)*.05,1.6-w*.5-k*w*.92+(k?(rn(id+2)-.5)*.06:0),w,h,id,l])}}
 const cells=new THREE.InstancedMesh(A4(new RoundedBoxGeometry(1,1,1,4,.24)),cm,C.length),nu=new THREE.InstancedMesh(A4(new THREE.SphereGeometry(.5,18,14)),nm,C.length);for(const m of[cells,nu]){m.frustumCulled=false;g.add(m)}
 const o=new THREE.Object3D(),ox=new THREE.InstancedMesh(A4(new THREE.SphereGeometry(.075,14,10)),M(5,'#8fe4ff','#4ab8f0'),120),bm=M(5,'#7ac840','#4a8a20',{gc:'#a0ff50'}),ba=new THREE.InstancedMesh(A4(new THREE.CapsuleGeometry(.075,.20,6,12)),bm,46),vp=new THREE.InstancedMesh(A4(new THREE.SphereGeometry(.035,10,8)),M(5,'#bfe8ff','#8fd0ff'),90);ox.material.uniforms.uGl.value=.6;bm.uniforms.uGl.value=.25;for(const m of[ox,ba,vp]){m.frustumCulled=false;m.renderOrder=7;g.add(m)}
 // H — толщина плёнки, br — разрывы, w — рана 0..1, o2/bac/ev — сколько кислорода, бактерий, пара
 const set=(t,{H=.8,br=0,w=0,o2=0,bac=0,ev=0,dry=0}={})=>{fm.uniforms.uH.value=H;fm.uniforms.uBr.value=br;fm.uniforms.uT.value=t;cm.uniforms.cA.value.set('#e0a08c').lerp(new THREE.Color('#a88a78'),dry);C.forEach(([x,y,z,W,h,id,l],i)=>{const r=Math.hypot(x*.9,(z-.9)*.8),R=[1.35,1.15,.95,.60,0][l],q=cl((w*1.9-r/1.4*.5-l*.22)*2.2)*(r<R?1:0),f=q*q;o.position.set(x+(rn(id+5)-.5)*f*1.2,y+f*(1.6+rn(id+6)),z+(rn(id+8)-.5)*f);o.rotation.set((rn(id+9)-.5)*f*2.4,f*(rn(id+3)-.5)*2,(rn(id+4)-.5)*f*2.4);const s=1-ss(.55,1,q);o.scale.set(W*.965*s,h*(1-.12*dry)*.96*s,W*.90*s);o.updateMatrix();cells.setMatrixAt(i,o.matrix);o.translateZ(W*.40*s);const ns_=l<2?0:s;o.scale.set(.27*ns_,.20*ns_,.18*ns_);o.updateMatrix();nu.setMatrixAt(i,o.matrix)});cells.instanceMatrix.needsUpdate=nu.instanceMatrix.needsUpdate=true;
  const pr=(m,n,f)=>{for(let i=0;i<m.count;i++){o.rotation.set(0,0,0);const s=i<n*m.count?f(i):0;o.scale.setScalar(Math.max(s,1e-4));o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true;m.visible=n>0};
  pr(ox,o2,i=>{const j=i>>1,u=(t*.22+rn(j))%1,x=(rn(j+50)-.5)*8+.12*Math.sin(t*2+j),z=1.75-rn(j+90)*1.4,an=t*1.4+j;o.position.set(x+(i%2?.055:-.055)*Math.cos(an),mix(3.4,-1.3,Math.pow(u,.9))+(i%2?.055:-.055)*Math.sin(an),z);return Math.min(1,u*6,(1-u)*5)});
  pr(vp,ev,i=>{const u=(t*.35+rn(i))%1;o.position.set((rn(i+9)-.5)*9+.2*Math.sin(t*1.5+i),.3+H+u*2.4,1.5-rn(i+33)*3.4);return Math.min(1,u*6)*(1-u)*1.3});
  pr(ba,bac,i=>{const u=cl(bac*1.7-rn(i)*.7),a=rn(i+7)*6.28,r=Math.sqrt(rn(i+3))*1.15,x=mix((rn(i+11)-.5)*7,Math.cos(a)*r,ss(0,1,u)),y=mix(3.6+rn(i),.15-.75*(1-r/1.3)*rn(i+4),ss(0,1,u)),z=mix(1.5,1.0+Math.sin(a)*r*.5,u);o.position.set(x+.05*Math.sin(t*3+i),y+.05*Math.sin(t*4+i*2),z);o.rotation.set(rn(i)*3+.3*Math.sin(t*3+i),0,rn(i+1)*3+.4*Math.sin(t*2.5+i));return u>0?1:0})};set(0);
 return{g,set,cm,bm}}
