// Капиллярдың іші: қызыл жасушалар (ойыс диск), ақ жасуша (созылған, ядросы бөлікті), эндотелий түтігі; фовеа айналасындағы капилляр торы
// Капилляр x осі бойымен, радиусы 1; ағын +x жаққа
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),rn=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const NO=`float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;
const VS=`varying vec3 vP,vW,vN;varying float vI;void main(){mat4 m=modelMatrix;vI=0.;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;vI=float(gl_InstanceID);
#endif
vP=position;vec4 w=m*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
// KIND 0 эритроцит, 1 лейкоцит қабығы, 2 ядро, 3 түтіктің артқы беті, 4 түтіктің алдыңғы шынысы, 5 тор тамыры
const FS=`uniform float uT,uDim,uA,uBl,uCutF;uniform vec3 cA,cB;varying vec3 vP,vW,vN;varying float vI;${NO}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;float fr=1.-max(dot(n,v),0.),a=uA;vec3 L=normalize(vec3(-.35,.85,.55)),L2=normalize(vec3(.7,-.3,-.6)),H=normalize(L+v),c;
float d=max(dot(n,L)*.7+.3,0.);vec3 bl=vec3(.10,.30,1.)*uBl*max(n.y,0.);
#if KIND==0
 vec3 al=mix(cA,cB,fract(vI*.618)*.6+.4*ns(vP*3.+vI));float th=length(vP.xz);al*=.50+.72*smoothstep(.12,.62,th);vec3 b=vec3(ns(vP*9.+vI),ns(vP*9.+5.+vI),ns(vP*9.+9.+vI))-.5;n=normalize(n+b*.10);
 c=al*(d*1.25+.16)+al*vec3(1.4,.5,.4)*pow(fr,2.2)*.8+vec3(1.,.85,.8)*(pow(max(dot(n,H),0.),50.)*.5+pow(max(dot(n,H),0.),10.)*.08)+al*bl*1.2+vec3(.25,.4,.9)*pow(max(dot(n,L2),0.),2.)*fr*.4;
#elif KIND==1
 float q=ns(vP*5.+uT*.3)*.6+ns(vP*13.)*.4;vec3 b=vec3(ns(vP*8.),ns(vP*8.+5.),ns(vP*8.+9.))-.5;n=normalize(n+b*.55);fr=1.-max(dot(n,v),0.);
 c=mix(cA,cB,q)*(.35+.5*d)+vec3(.75,.88,1.)*pow(fr,1.8)*1.1+vec3(1.)*pow(max(dot(n,H),0.),40.)*.8+vec3(.25,.5,1.)*uBl*(.25+.6*max(n.y,0.));a=uA*clamp(.30+.7*pow(fr,1.3)+.16*smoothstep(.45,.8,q),0.,1.);
#elif KIND==2
 float q=ns(vP*7.);vec3 al=mix(cA,cB,q);c=al*(d*1.1+.35)+al*pow(fr,2.)*.8;
#elif KIND==3
 float an=atan(vP.y,vP.z);float cl=ns(vec3(vP.x*.55,an*1.3,1.)),f=ns(vec3(vP.x*3.,an*9.,3.)),f2=ns(vec3(vP.x*16.,an*26.,7.));vec3 al=mix(cA,cB,cl*.6+f*.4);al*=.75+.35*f2;float nu=smoothstep(.74,.80,cl);al=mix(al,vec3(.50,.16,.24),nu*.7);
 c=al*(max(dot(n,L)*.6+.4,0.)*.95+.10)+vec3(1.,.8,.75)*pow(max(dot(n,H),0.),30.)*.22+vec3(.10,.30,1.)*uBl*.10;
#elif KIND==4
 if(abs(vP.x)>uCutF)discard;c=vec3(1.,.62,.55)*pow(fr,2.)*.9+vec3(1.)*pow(max(dot(n,H),0.),90.)*.35;a=uA*clamp(pow(fr,2.2)*.75+pow(max(dot(n,H),0.),90.)*.35,0.,1.);
#else
 vec3 al=mix(cA,cB,ns(vP*40.));c=al*(d*1.1+.22)+al*pow(fr,2.)*.7+vec3(1.,.8,.7)*pow(max(dot(n,H),0.),40.)*.35;
#endif
gl_FragColor=vec4(pow(aces(c*uDim*1.1),vec3(1./2.2)),a);}`;
const M=(k,a,b,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:`#define KIND ${k}\n`+FS,side:o.side??THREE.DoubleSide,transparent:!!o.tr,depthWrite:!o.tr,uniforms:{cA:{value:new THREE.Color(a)},cB:{value:new THREE.Color(b)},uT:{value:0},uDim:{value:1},uA:{value:1},uBl:{value:0},uCutF:{value:99}}});
const mesh=(g,m,o=0)=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;x.renderOrder=o;return x};
export function vessel({len=26,n=40,cut=true}={}){const g=new THREE.Group(),B={};
 // ойыс диск (осі y), радиусы .84
 const P=[];for(let i=0;i<=26;i++){const r=i/26,h=.5*Math.sqrt(Math.max(0,1-r*r))*(.21+.78*r*r-.30*r**4)*1.05;P.push([r*.86,h])}const pr=[...P.map(([r,h])=>new THREE.Vector2(r,-h)),...P.slice(0,-1).reverse().map(([r,h])=>new THREE.Vector2(r,h))];const G=new THREE.LatheGeometry(pr,44);G.computeVertexNormals();
 B.rbc=M(0,'#c01c14','#8e0c0c');const R=new THREE.InstancedMesh(G,B.rbc,n);R.frustumCulled=false;g.add(R);
 const wg=new THREE.SphereGeometry(1,80,60);{const q=wg.attributes.position;for(let i=0;i<q.count;i++){const p=V(q.getX(i),q.getY(i),q.getZ(i)),k=1+.035*Math.sin(p.x*9+p.y*7)+.03*Math.sin(p.z*11-p.x*6);q.setXYZ(i,Math.sign(p.x)*Math.pow(Math.abs(p.x),.86)*k*1.55,p.y*k*.93,p.z*k*.93)}wg.computeVertexNormals()}
 B.wbc=M(1,'#e8eef6','#b8c8dc',{tr:1,side:THREE.FrontSide});B.nuc=M(2,'#7a4cb0','#4c2a86');const W=new THREE.Group();W.add(mesh(wg,B.wbc,4));for(const[x,y,z,r]of[[-.72,.12,.05,.46],[-.05,-.22,.10,.42],[.62,.10,-.05,.48],[-.36,-.06,.08,.26],[.30,-.08,.03,.26]]){const m=mesh(new THREE.SphereGeometry(r,30,24).scale(1.05,.95,.9),B.nuc);m.position.set(x,y,z);W.add(m)}g.add(W);
 const tg=(a0,a1)=>new THREE.CylinderGeometry(1.06,1.06,len,90,60,true,a0,a1).rotateZ(Math.PI/2);
 B.back=M(3,'#c8685c','#8e3430');const bk=mesh(tg(0,6.2832),B.back,0);B.back.side=THREE.BackSide;g.add(bk);B.front=M(4,'#fff','#fff',{tr:1,side:THREE.FrontSide});g.add(mesh(new THREE.CylinderGeometry(1.10,1.10,len,90,1,true).rotateZ(Math.PI/2),B.front,6));
 const o=new THREE.Object3D();
 // s — ағын жолы (бірлік), wx — ақ жасушаның x-і (null: жоқ), jam — артындағы кептеліс 0..1, sp — қызылдардың аралығы
 const set=({t=0,s=0,wx=null,jam=1,sp=.98})=>{W.visible=wx!=null;if(wx!=null){W.position.set(wx,0,0);W.rotation.x=t*.35;W.scale.set(1+.03*Math.sin(t*3),1,1)}
  const L=n*sp;for(let i=0;i<n;i++){let x=((i*sp+s+rn(i)*.18)%L+L)%L-L/2;let k=1;if(wx!=null){ // алдында бос плазма, артында тығыз
    const d=(i+.5)*sp+(rn(i)-.5)*.14-L/2;if(d>=0){x=wx+2.9+d*(1+.10*jam)+1.3*jam*Math.exp(-d*.5)}else{const e=-d;x=wx-2.15+.45*jam-(e<6?e*(1-.36*jam*(1-e/6)):e-.0)}k=Math.abs(x)<len/2-.3?1:0}
   const tl=.16*Math.sin(t*1.7+i*2.3);o.position.set(x,.07*Math.sin(i*1.9+t),.07*Math.cos(i*2.7+t*.8));o.rotation.set((rn(i+50)-.5)*.35+tl*.5,.92+(rn(i+70)-.5)*.34+tl*.5,Math.PI/2+(rn(i+90)-.5)*.30);o.scale.setScalar(k*(.94+.1*rn(i+20)));o.updateMatrix();R.setMatrixAt(i,o.matrix)}R.instanceMatrix.needsUpdate=true};
 return{g,B,set,W,all:f=>Object.values(B).forEach(m=>f(m.uniforms))}}
// фовеа айналасындағы капилляр торы. onR(u,v,r) → сфера нүктесі; r0 — тамырсыз аймақ радиусы (рад)
export function fovNet(onR,{r0=.045,R=1.060}={}){const pts=[],E=[],ring=[];let id=0;for(let i=0;i<9;i++){const r=r0*(1+i*.62),n=Math.round(11+i*4.2),a=[];for(let k=0;k<n;k++){const an=(k+(rn(id)-.5)*.65)/n*6.2832+i*.3,rr=r*(1+(rn(id+400)-.5)*(i?.26:.16));pts.push([Math.cos(an)*rr,Math.sin(an)*rr,an]);a.push(id++)}ring.push(a)}
 ring.forEach((a,i)=>{a.forEach((p,k)=>{if(!i||rn(p+900)<.62)E.push([p,a[(k+1)%a.length],i]);if(i<8){const b=ring[i+1];let bs=null,bd=9;for(const q of b){const d=Math.hypot(pts[p][0]-pts[q][0],pts[p][1]-pts[q][1]);if(d<bd){bd=d;bs=q}}if(rn(p+1300)<.88)E.push([bs,p,i])}})});
 const g=new THREE.Group(),m=M(5,'#d42a1c','#8e0f0e'),C=[];E.forEach(([a,b,i],e)=>{const p=pts[a],q=pts[b],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,dx=q[0]-p[0],dy=q[1]-p[1],w=(rn(e+70)-.5)*.34;const c=new THREE.CatmullRomCurve3([onR(p[0],p[1],R),onR((p[0]+mx)/2-dy*w*.6,(p[1]+my)/2+dx*w*.6,R),onR((q[0]+mx)/2+dy*w*.4,(q[1]+my)/2-dx*w*.4,R),onR(q[0],q[1],R)]);C.push(c);g.add(mesh(new THREE.TubeGeometry(c,14,r0*(.052+.006*i),7),m))});
 return{g,m,C}}
