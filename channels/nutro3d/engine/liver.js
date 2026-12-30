// Печень: целая, остаток и удалённая доля с ростом, сосуды, соседние органы, цирроз (build_liver.py); клетки печени с делением и кровотоком.
// Единица — см, начало — ворота печени, +z вперёд, +x к левому боку (на экране справа)
import * as THREE from 'three';
import {V,ss,mix,rnd as rn,clamp as cl,mat} from '/engine/lib.js';
const NO=`float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.22;}
vec3 h3(vec3 p){return vec3(h(p),h(p+19.7),h(p+47.3));}
vec2 vor(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.;for(int u=-1;u<=1;u++)for(int v=-1;v<=1;v++)for(int w=-1;w<=1;w++){vec3 g=vec3(u,v,w),q=g+.15+.7*h3(i+g)-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;
const VS=`uniform float uG,uS,uCi;uniform vec3 uO,uPv;varying vec3 vP,vW,vN;varying float vC;${NO}
#ifdef GROW
attribute vec3 pos2,nrm2;attribute float cf;
#endif
void main(){vec3 p=position,n=normal;vC=0.;
#ifdef GROW
p=mix(position,pos2,uG);n=mix(normal,nrm2,uG);vC=cf*(1.-smoothstep(.0,.45,uG));
#else
p=uPv+(p-uPv)*(1.+(uS-1.)*uG);
#endif
vP=position;if(uCi>0.){vec2 q=vor(position*.72+.25*vec3(ns(position*1.1),ns(position*1.1+4.),ns(position*1.1+8.))*2.);p+=normalize(n)*uCi*(smoothstep(.0,.55,q.y-q.x)*.42-.30);}
vec4 w=modelMatrix*vec4(p+uO,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
// KIND 0 печень, 1 сосуд/проток/орган
const FS=`uniform float uA,uGl,uCi,uDim,uX,uCg;uniform vec3 cA,cB,uGc;varying vec3 vP,vW,vN;varying float vC;${NO}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;vec3 L=normalize(vec3(-.45,.75,.80)),L2=normalize(vec3(.9,.15,-.3)),c,al;float a=uA;
#if KIND==0
 float q=fb(vP*.55),m=fb(vP*3.2);al=mix(cA,cB,smoothstep(.25,.75,q*.7+m*.3));vec3 b=vec3(ns(vP*5.),ns(vP*5.+5.),ns(vP*5.+9.))-.5,b2=vec3(ns(vP*1.3),ns(vP*1.3+5.),ns(vP*1.3+9.))-.5;n=normalize(n+b*.09+b2*.12);
 if(uCi>0.){vec2 w=vor(vP*.72+.25*vec3(ns(vP*1.1),ns(vP*1.1+4.),ns(vP*1.1+8.))*2.);float e=w.y-w.x;al=mix(al,mix(vec3(.20,.070,.030),vec3(.11,.035,.018),m),uCi*.85);al=mix(al,vec3(.36,.21,.13),uCi*(1.-smoothstep(.02,.16,e))*.8);}
 if(vC>.01){float lb=vor(vP*3.6).x;vec3 k=mix(vec3(.40,.085,.055),vec3(.24,.04,.03),smoothstep(.1,.6,lb));vec2 r=vor(vP*.75);k=mix(k,vec3(.16,.015,.03),smoothstep(.17,.12,r.x));k=mix(k,vec3(.62,.34,.26),smoothstep(.16,.19,r.x)*smoothstep(.25,.21,r.x));al=mix(al,k,smoothstep(.0,.35,vC));}
#else
 float q=fb(vP*2.2);al=mix(cA,cB,q);
#endif
 float d=dot(n,L),fr=1.-max(dot(n,v),0.);vec3 H=normalize(L+v);c=al*(vec3(max((d+.42)/1.42,0.),max((d+.30)/1.30,0.),max((d+.28)/1.28,0.))*1.35+.13+.10*max(n.y,0.))+al*max(dot(n,L2),0.)*.35;
 c+=vec3(1.,.93,.88)*(pow(max(dot(n,H),0.),90.)*.55+pow(max(dot(n,H),0.),16.)*.10)*(1.-.5*uCi)+vec3(1.,.50,.38)*pow(fr,3.)*.32;
 c+=vec3(1.,.62,.25)*uCg*vC*.35+uGc*uGl*(.22+fr*fr*1.1);
 if(uX>0.){a*=mix(1.,.10+.62*pow(fr,1.7),uX);c=mix(c,c*.7+vec3(.50,.20,.14)*pow(fr,1.6),uX);}
 gl_FragColor=vec4(pow(aces(c*uDim),vec3(1./2.2)),a);}`;
const M=(k,a,b,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:`#define KIND ${k}\n`+FS,defines:o.grow?{GROW:1}:{},transparent:true,side:o.side??THREE.FrontSide,uniforms:{cA:{value:new THREE.Color(a)},cB:{value:new THREE.Color(b)},uGc:{value:new THREE.Color(o.gc??'#ff7038')},uG:{value:0},uS:{value:o.s??1.225},uCi:{value:0},uO:{value:V(0,0,0)},uPv:{value:V(...(o.pv??[9,0,1]))},uA:{value:1},uGl:{value:0},uDim:{value:1},uX:{value:0},uCg:{value:0}}});
export async function liver(){const J=await(await fetch('/models/liver.json')).json(),B=await(await fetch('/models/liver.bin')).arrayBuffer(),g=new THREE.Group(),by={};
 const geo=k=>{const h=J[k],q=new THREE.BufferGeometry();for(const n in h)if(Array.isArray(h[n]))q.setAttribute(n,new THREE.BufferAttribute(new Float32Array(B,h[n][0],h.v*h[n][1]),h[n][1]));q.setIndex(new THREE.BufferAttribute(new Uint32Array(B,h.i,h.c),1));return q};
 const add=(n,k,m,o=0)=>{const x=new THREE.Mesh(geo(k),m);x.frustumCulled=false;x.renderOrder=o;by[n]=x;g.add(x);return x},lm=o=>M(0,'#7a2a20','#521812',o),ve='#4a78d8',vb='#2a4aa0';
 add('whole','whole',lm({}),4);add('left','left',lm({grow:1}),4);add('right','right',lm({grow:1}),4);
 for(const s of['L','R']){const k={s:s=='L'?1.225:1.05,pv:s=='L'?[9,0,1]:[-8,0,-2]};add('port'+s,'port'+s,M(1,'#5a7fe0','#3558b8',{gc:'#70b0ff',...k}),2);add('hv'+s,'hv'+s,M(1,'#3f5aa8','#28407c',{gc:'#6090ff',...k}),2);add('art'+s,'art'+s,M(1,'#e03830','#a81c1c',{gc:'#ff7050',...k}),2);add('bile'+s,'bile'+s,M(1,'#7cbf4a','#4f8c2c',{gc:'#b0ff60',...k}),2)}
 add('trunk','trunk',M(1,ve,vb,{gc:'#70b0ff'}),2);add('gb','gb',M(1,'#5f9a48','#3f7434'),2);add('duct','duct',M(1,'#7cbf4a','#4f8c2c'),2);add('ivc','ivc',M(1,'#3a5cb0','#28407c'),1);
 add('gut','gut',M(1,'#e0a090','#b8685c',{gc:'#ffb040'}),1);add('colon','colon',M(1,'#d8a08c','#a86a58'),1);add('stomach','stomach',M(1,'#d89a88','#b06a5c'),1);add('spleen','spleen',M(1,'#8a3a4a','#5c2230'),1);
 const xr=(n,c,r,rp,rk,o)=>add(n,n,mat({xray:1,c,rim:r,rp,rk}),o);xr('skin','#2b6fb0','#4fb4ff',2.1,.75,8);xr('bone','#5f86a8','#a8d4ff',1.5,.42,3);
 const gh=new THREE.Mesh(by.whole.geometry,mat({xray:1,c:'#604030',rim:'#ffd0a0',rp:1.8,rk:.85}));gh.frustumCulled=false;gh.renderOrder=6;g.add(gh);by.ghost=gh;
 // part: whole|left|right|both; gL/gR рост 0..1; ro — сдвиг удалённой доли, rA её непрозрачность; x — «рентген» печени (видны сосуды); v — сосуды 0/1
 const pose=({part='whole',gL=0,gR=0,ro=[0,0,0],rA=1,x=0,v=0,ghost=0,skin=0,bone=0,gut=0,nb=0,trunk=0,ivc=0,gb=0,gl=0,vg=0,ci=0,cg=0,dim=1,s=1}={})=>{
  g.scale.setScalar(s);const L=part=='left'||part=='both',Rt=(part=='right'||part=='both')&&rA>.01;by.whole.visible=part=='whole';by.left.visible=L;by.right.visible=Rt;
  for(const n of['whole','left','right']){const m=by[n].material,u=m.uniforms;u.uG.value=n=='left'?gL:n=='right'?gR:0;u.uX.value=x;u.uGl.value=gl;u.uCi.value=ci;u.uCg.value=cg;u.uDim.value=dim;u.uA.value=n=='right'?rA:1;m.depthWrite=x<.02;u.uO.value.set(...(n=='right'?ro:[0,0,0]))}
  for(const k of['port','hv','art','bile'])for(const e of['L','R']){const b=by[k+e],u=b.material.uniforms;b.visible=v>.01&&(part=='whole'||(e=='L'?L:Rt));u.uG.value=e=='L'?gL:gR;u.uA.value=(e=='R'?rA:1)*Math.min(1,v);u.uGl.value=vg;u.uO.value.set(...(e=='R'?ro:[0,0,0]))}
  const sh=(n,a)=>{by[n].visible=a>.01;by[n].material.uniforms.uA.value=Math.min(1,a)};sh('trunk',trunk);by.trunk.material.uniforms.uGl.value=vg;sh('ivc',ivc);sh('gb',gb);sh('duct',gb);sh('gut',gut);sh('colon',nb);sh('stomach',nb);sh('spleen',nb);
  for(const[n,a]of[['skin',skin],['bone',bone],['ghost',ghost]]){by[n].visible=a>.01;by[n].material.uniforms.uDim.value=a}};
 pose();return{g,by,pose,cutline:J.cutline.map(p=>V(...p))}}
// ---------- клетки печени: ряды клеток, между ними капилляры; клетка делится пополам и раздвигает ряд
const CV=`attribute float aD,aS;uniform float uT;varying vec3 vP,vN,vW;varying float vS,vD;${NO}
void main(){vec3 p=position,n=normal;vD=aD;vS=aS;vP=position+aS*7.;
#ifdef CELL
 float P=smoothstep(.35,1.,aD)*.97,e=exp(-pow(p.x/.052,2.)),k=1.-P*e;n=normalize(vec3(n.x+P*e*p.x*150.*length(p.yz)*.55,n.yz*k));p.yz*=k;p.yz*=1.+.05*sin(aD*3.14159);
#endif
 vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix*instanceMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
const CF=`uniform vec3 cA,cB,uGc;uniform float uA,uGl,uDk;varying vec3 vP,vN,vW;varying float vS,vD;${NO}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;float fr=1.-max(dot(n,v),0.);vec3 al=mix(cA,cB,fb(vP*3.));al*=.94+.12*fract(vS*3.7);al=mix(al,al*vec3(.72,.55,.5),smoothstep(.62,.74,ns(vP*15.))*.6);vec3 b=vec3(ns(vP*9.),ns(vP*9.+5.),ns(vP*9.+9.))-.5;n=normalize(n+b*.13);
 vec3 L=normalize(vec3(-.45,.75,.80)),H=normalize(L+v);float d=dot(n,L);vec3 c=al*(max((d+.45)/1.45,0.)*1.2+.17)+vec3(1.,.95,.9)*pow(max(dot(n,H),0.),50.)*.30+al*pow(fr,2.)*.5;float gd=sin(clamp(vD,0.,1.)*3.14159);
 c+=uGc*(uGl*(.18+fr*.9)+gd*vec3(1.,.75,.6)*.14*(.15+fr))*step(.0001,uA);c*=mix(1.,smoothstep(-6.5,.2,vW.z),uDk);gl_FragColor=vec4(pow(aces(c),vec3(1./2.2)),uA);}`;
export function cells(){const g=new THREE.Group(),cm=(a,b,o={})=>new THREE.ShaderMaterial({vertexShader:CV,fragmentShader:CF,defines:o.cell?{CELL:1}:{},transparent:!!o.tr,depthWrite:!o.tr,side:o.side??THREE.FrontSide,uniforms:{cA:{value:new THREE.Color(a)},cB:{value:new THREE.Color(b)},uGc:{value:new THREE.Color(o.gc??'#ffd060')},uGl:{value:0},uA:{value:o.a??1},uT:{value:0},uDk:{value:.8}}});
 const box=new THREE.SphereGeometry(1,48,72),p=box.attributes.position;for(let i=0;i<p.count;i++){const a=1-2*Math.floor(i/49)/72,y=Math.sign(a)*Math.pow(Math.abs(a),1/.52),r0=Math.hypot(p.getX(i),p.getZ(i))||1e-6,q=Math.sqrt(Math.max(0,1-y*y));p.setXYZ(i,p.getX(i)/r0*q,y,p.getZ(i)/r0*q)}box.rotateZ(Math.PI/2);for(let i=0;i<p.count;i++){const f=x=>Math.sign(x)*Math.pow(Math.abs(x),.52);const x=f(p.getX(i)),y=f(p.getY(i)),z=f(p.getZ(i)),q=1/Math.pow(Math.pow(Math.abs(x),6)+Math.pow(Math.abs(y),6)+Math.pow(Math.abs(z),6),1/6)*.5;p.setXYZ(i,x*q,y*q,z*q)}box.computeVertexNormals();
 const im=(q,m,n,o=0)=>{q=q.clone();q.setAttribute('aD',new THREE.InstancedBufferAttribute(new Float32Array(n),1));q.setAttribute('aS',new THREE.InstancedBufferAttribute(Float32Array.from({length:n},(_,i)=>rn(i+3)),1));const x=new THREE.InstancedMesh(q,m,n);x.frustumCulled=false;x.renderOrder=o;g.add(x);return x};
 const RW=[4.4,2.5,.6,-1.3,-3.2,-5.1],NX=17,NZ=4,N=RW.length*NX*NZ,cc=cm('#d08a6c','#b0644c',{cell:1,gc:'#ffc860'}),ce=im(box,cc,N),nu=im(new THREE.SphereGeometry(.5,26,18),cm('#7a3a80','#542060',{gc:'#ff90e0'}),N*2),
  tu=im(new THREE.CylinderGeometry(.44,.44,40,40,1,true).rotateZ(Math.PI/2),cm('#c05050','#8a2c34',{tr:1,a:.20,side:THREE.DoubleSide,gc:'#ff6050'}),(RW.length+1)*3,5),
  pr=[[0,.10],[.12,.105],[.24,.15],[.33,.17],[.41,.13],[.44,0],[.41,-.13],[.33,-.17],[.24,-.15],[.12,-.105],[0,-.10]].map(([x,y])=>new THREE.Vector2(x,-y)),rb=im(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(20),26),cm('#e02c28','#b81a1c',{side:THREE.DoubleSide,gc:'#ff8060'}),420,3),
  sg=im(new THREE.SphereGeometry(.5,14,10),cm('#ffe070','#ffc030',{gc:'#ffe060'}),260,6),o=new THREE.Object3D();sg.material.uniforms.uGl.value=.8;sg.material.uniforms.uDk.value=0;
 // k — доля делений 0..1, fl — скорость потока, rn_ — густота крови, sig — сигналы роста, gl — свечение клеток (нагрузка)
 const set=(t,{k=0,fl=1,den=.5,sig=0,gl=0,sh=0}={})=>{cc.uniforms.uGl.value=gl;const aD=ce.geometry.attributes.aD,nD=nu.geometry.attributes.aD;let id=0;
  RW.forEach((y,r)=>{for(let z=0;z<NZ;z++){const D=[];let tot=0;for(let i=0;i<NX;i++){const s=rn(r*131+z*37+i*7)*.72,d=ss(s,s+.28,k);D.push(d);tot+=1+d}let x=-tot/2*1.04+(rn(r*9+z)-.5)*.5;
   for(let i=0;i<NX;i++,id++){const d=D[i],w=1+d;x+=w*.52;const jy=(rn(id)-.5)*.06+sh*.025*Math.sin(t*31+id*2.1),cz=-z*1.04-.5;o.rotation.set(0,0,0);o.position.set(x,y+jy,cz);o.scale.set(w*1.0,1.0,1.0);o.updateMatrix();ce.setMatrixAt(id,o.matrix);aD.setX(id,d);
    const u=ss(.12,.62,d),q=1+.45*Math.sin(Math.PI*Math.min(1,d/.45));for(const e of[0,1]){o.position.set(x+(e?1:-1)*(.52*u)*(.5+.5*d),y+jy+.03,cz+.40);o.scale.set(.40*(e&&u<=0?.99:1)*(u<.35?q:1),.40,.26);o.updateMatrix();nu.setMatrixAt(id*2+e,o.matrix);nD.setX(id*2+e,d*.6)}x+=w*.52}}});
  aD.needsUpdate=nD.needsUpdate=ce.instanceMatrix.needsUpdate=nu.instanceMatrix.needsUpdate=true;
  let q=0;const TY=[...RW.map(y=>y+.95),RW.at(-1)-.95];for(const y of TY)for(let z=0;z<3;z++){o.position.set(0,y,-z*1.04-.5);o.rotation.set(0,0,0);o.scale.setScalar(1);o.updateMatrix();tu.setMatrixAt(q++,o.matrix)}tu.instanceMatrix.needsUpdate=true;
  for(let i=0;i<rb.count;i++){const on=rn(i+900)<den,y=TY[i%TY.length],z=(i*7>>2)%3,L=22,x=((rn(i)*L+t*fl*(.92+.16*rn(i+44)))%L+L)%L-L/2;o.position.set(x,y+(rn(i+5)-.5)*.34,-z*1.04-.5+(rn(i+6)-.5)*.3);o.rotation.set(rn(i+1)*6+t*.8,0,rn(i+2)*6+t*.6);o.scale.setScalar(on?.62:1e-4);o.updateMatrix();rb.setMatrixAt(i,o.matrix)}rb.instanceMatrix.needsUpdate=true;
  for(let i=0;i<sg.count;i++){const u=(t*.5+rn(i))%1,ty=TY[i%TY.length],s=rn(i+8)<.5?-1:1;o.position.set((rn(i+2)-.5)*13+.6*Math.sin(t+i),ty+s*mix(.05,.62,ss(.15,.8,u)),mix(.05,.30,u)+(rn(i+4)-.5)*.2);o.rotation.set(0,0,0);o.scale.setScalar(Math.max(1e-4,.115*(rn(i+60)<sig?1:0)*Math.min(1,u*6,(1-u)*5)));o.updateMatrix();sg.setMatrixAt(i,o.matrix)}sg.instanceMatrix.needsUpdate=true};set(0);
 return{g,set}}
