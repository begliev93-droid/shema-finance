// Мұрын қуысы: үш қалқан (turbinates), ісінетін кеуекті тін, вена торы, кесінді бет. Бірлігі head() жүйесімен бір (м×10): x бүйірге, y жоғары, z алға; 0,01 = 1 мм.
// nose() → {g, by, zc кесу жазықтығы, pose({L,R ісіну 0…1, t, cut, vein, open}), path(side,kind,k) ауа жолы}
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},rn=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const lut=(P,x)=>{let i=P.findIndex(p=>p[0]>=x);if(i<0)return P.at(-1)[1];if(i==0)return P[0][1];const a=P[i-1],b=P[i];return mix(a[1],b[1],ss(0,1,(x-a[0])/(b[0]-a[0])))};
export const ZC=.50,ST=.013;
const roof=z=>lut([[.15,-.06],[.28,.0],[.40,.035],[.60,.025],[.70,-.06],[.80,-.19],[.92,-.31]],z),flo=z=>lut([[.15,-.40],[.25,-.425],[.75,-.425],[.92,-.405]],z),wid=z=>lut([[.15,.85],[.30,1],[.62,1],[.74,.72],[.84,.52],[.92,.50]],z);
// бүйір қабырға: v 0 еден(қалқанша жағы) → 1 төбе
const WL=[[.016,-.428],[.07,-.432],[.125,-.424],[.160,-.39],[.172,-.32],[.166,-.24],[.150,-.16],[.128,-.09],[.098,-.03],[.062,.012],[.030,.032],[.015,.035]];
const cr=P=>new THREE.CatmullRomCurve3(P.map(p=>V(p[0],p[1],0)),false,'centripetal');const WC=cr(WL);
const wall=(v,z)=>{const p=WC.getPointAt(cl(v)),y=mix(flo(z),roof(z),(p.y+.432)/.467);return[ST-.006*(1-ss(.0,.06,v)*(1-ss(.94,1,v)))+(p.x-ST)*wid(z)+.0025*Math.sin(z*38+v*9),y,z]};
const TB={inf:{p:[[.176,-.262],[.135,-.236],[.092,-.252],[.070,-.300],[.082,-.352],[.112,-.366],[.130,-.345]],h:.0145,s:.030,z:[.30,.735]},mid:{p:[[.146,-.082],[.105,-.062],[.072,-.085],[.058,-.130],[.068,-.168],[.090,-.176]],h:.0115,s:.017,z:[.27,.655]},sup:{p:[[.100,-.006],[.070,.002],[.050,-.016],[.046,-.042],[.056,-.052]],h:.0075,s:.006,z:[.24,.565]}};
const NO=`float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.22;}
vec2 wor(vec2 x){vec2 i=floor(x),f=fract(x);vec2 m=vec2(9.);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 g=vec2(a,b),o=vec2(h(vec3(i+g,1.)),h(vec3(i+g,7.)));float d=length(g+.15+.7*o-f);if(d<m.x){m.y=m.x;m.x=d;}else m.y=min(m.y,d);}return m;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;
const VS=`attribute vec3 d;attribute vec2 e;uniform float uS,uRad;varying vec3 vP,vW,vN;varying vec2 vE;varying float vS;
void main(){vec3 p=position+d*uS;
#if KIND==3
 p+=normal*e.y*(.75+.85*uS);
#endif
vP=position;vE=e;vS=uS;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`precision highp float;uniform vec3 cA,cB,uGc;uniform float uA,uDim,uGl,uT,uCut,uFog,uFlow,uSec;varying vec3 vP,vW,vN;varying vec2 vE;varying float vS;${NO}
vec3 lit(vec3 al,vec3 n,vec3 v,float wet){vec3 L=normalize(vec3(.35,.75,.5)+v*.9),L2=normalize(vec3(-.8,.2,-.3));float d=dot(n,L);vec3 df=vec3(max((d+.5)/1.5,0.),max((d+.25)/1.25,0.),max((d+.18)/1.18,0.));vec3 H=normalize(L+v);vec3 c=al*(df*vec3(1.5,1.42,1.36)+vec3(.12,.12,.15));c+=vec3(1.,.95,.92)*(pow(max(dot(n,H),0.),90.)*.8+pow(max(dot(n,H),0.),16.)*.12)*wet;c+=vec3(.4,.6,.95)*pow(1.-max(dot(n,v),0.),3.)*.16;return c;}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.)n=-n;vec3 p=vP,al=cA,c;float a=uA,fr=1.-max(dot(n,v),0.);
#if KIND==0||KIND==1
 if(p.z>uCut)discard;
 float q=fb(p*22.);al=mix(cA,cB,q);al=mix(al,vec3(.42,.035,.04),.55*vS*vE.y);float ve=1.-abs(ns(p*vec3(30.,34.,14.)+fb(p*11.)*2.2)*2.-1.),v2=1.-abs(ns(p*vec3(66.,70.,34.)+q*3.)*2.-1.);al=mix(al,vec3(.34,.03,.045),pow(ve,11.)*.65+pow(v2,12.)*.35);
 float E=.0016;vec3 g=vec3(fb((p+vec3(E,0,0))*70.),fb((p+vec3(0,E,0))*70.),fb((p+vec3(0,0,E))*70.))-fb(p*70.);n=normalize(n-g*(.55));c=lit(al,n,v,1.);c+=al*vec3(1.,.25,.15)*pow(fr,2.)*.25;
#elif KIND==2
 // кесінді: vE.x — сүйектен бет-ке дейін 0…1 (қалқан), немесе қабырғадан қашықтық (мм) +10
 if(vE.x<5.){float s=abs(vE.x),u=vE.y;float bone=1.-smoothstep(.13,.20,s+.05*(ns(p*120.)-.5));float R=mix(150.,92.,vS);vec2 w=wor(vP.xy*R*vec2(1.,1.)+s*1.2);float cell=smoothstep(.06,.24-.06*vS,w.y-w.x)*smoothstep(.22,.34,s)*(1.-smoothstep(.80,.90,s));
  vec3 sp=mix(vec3(.62,.23,.20),vec3(.70,.32,.27),ns(p*200.)),bl=mix(vec3(.13,.010,.028),vec3(.30,.012,.022),.5+.5*sin(uT*5.-s*6.)*vS+.2*ns(p*300.));al=mix(sp,bl,cell*mix(.75,1.,vS));al=mix(al,mix(vec3(.72,.62,.46),vec3(.52,.40,.27),smoothstep(.4,.7,ns(p*320.))),bone);al=mix(al,vec3(.80,.38,.35),smoothstep(.86,.97,s));c=al*1.25+vec3(1.)*cell*pow(max(0.,1.-w.x*2.6),3.)*.16;c+=vec3(1.,.10,.05)*cell*uFlow*(.10+.25*pow(.5+.5*sin(uT*6.+s*9.),3.));}
 else{float m=vE.x-10.;al=mix(vec3(.72,.33,.30),vec3(.55,.20,.19),ns(p*130.));float b=smoothstep(1.2,1.7,m);al=mix(al,mix(vec3(.74,.65,.50),vec3(.50,.39,.27),smoothstep(.42,.72,ns(p*vec3(210.)))),b);al=mix(al,vec3(.30,.10,.10),smoothstep(3.4,4.4,m));c=al*1.05;a*=1.-smoothstep(4.,vE.y,m);}
#elif KIND==3
 al=mix(cA,cB,ns(p*60.));c=lit(al,n,v,.9);float w=pow(.5+.5*sin(vE.x*26.-uT*9.),5.);c+=vec3(.85,.05,.07)*(uFlow*w*.75+.08*vS);
#endif
 if(uFog>0.)c*=mix(1.,.10,smoothstep(.0,.36,(uCut<5.?uCut:.8)-p.z)*uFog);
 c=mix(c,c*.4+uGc*(.35+.5*fr)*dot(c,vec3(.6)),min(uGl,1.)*.7)+uGc*uGl*(.06+.5*pow(fr,1.6));c*=uDim;gl_FragColor=vec4(pow(aces(c),vec3(1./2.2)),a);}`;
const M=(K,a,b,tr)=>new THREE.ShaderMaterial({vertexShader:`#define KIND ${K}\n`+VS,fragmentShader:`#define KIND ${K}\n`+FS,side:THREE.DoubleSide,transparent:!!tr,uniforms:{cA:{value:new THREE.Color(a)},cB:{value:new THREE.Color(b)},uGc:{value:new THREE.Color(1,.55,.08)},uS:{value:0},uA:{value:1},uDim:{value:1},uGl:{value:0},uT:{value:0},uCut:{value:99},uFog:{value:0},uFlow:{value:0},uSec:{value:0},uRad:{value:1}}});
const build=(n,m,f)=>{const P=[],D=[],E=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const[p,d,e]=f(i/n,j/m);P.push(...p);D.push(...d);E.push(...e);if(i<n&&j<m){const a=i*(m+1)+j;I.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1)}}return fin(P,D,E,I)};
const fin=(P,D,E,I,N)=>{const G=new THREE.BufferGeometry(),A=(a,s)=>new THREE.BufferAttribute(new Float32Array(a),s);G.setAttribute('position',A(P,3));G.setAttribute('d',A(D,3));G.setAttribute('e',A(E,2));if(I)G.setIndex(I);if(N)G.setAttribute('normal',A(N,3));else G.computeVertexNormals();return G};
export function nose(){const g=new THREE.Group(),by={};const add=(k,G,m)=>{const q=new THREE.Mesh(G,m);q.frustumCulled=false;q.name=k;by[k]=q;g.add(q);return q};
 // қалқанның ортаңғы сызығы: z бойымен ұштары жіңішкереді
 const spine=(T,u,z)=>{const c=T.c??=cr(T.p),k=cl((z-T.z[0])/(T.z[1]-T.z[0])),e=k>.72?Math.pow(Math.max(0,1-Math.pow((k-.72)/.28,2.4)),.6):.34+.66*ss(0,.62,k)*1-.34*(1-ss(0,.10,k)),p=c.getPointAt(cl(u)),t=c.getTangentAt(cl(u)),o=T.p[0],sc=.06+.94*Math.pow(e,.6),ye=k>.8?-.02*(k-.8)*5:0;return{x:o[0]+(p.x-o[0])*sc+.0025*Math.sin(z*30+u*4),y:o[1]+(p.y-o[1])*sc+ye+.003*Math.sin(z*24+u*3),nx:t.y,ny:-t.x,tx:t.x,ty:t.y,h:T.h*(.10+.90*e)*(.72+.42*Math.sin(Math.PI*Math.min(1,u*1.15))),e}};
 // шеткі контур: j 0…1 сыртқы жағы → ұшы → ішкі жағы
 const rim=(T,j,z)=>{let u,s,ca=0,sa=0;if(j<.44){u=j/.44;s=1;const q=spine(T,u,z);return[q,q.nx,q.ny,1,u]}if(j>.56){u=(1-j)/.44;const q=spine(T,u,z);return[q,-q.nx,-q.ny,mix(.45,1,ss(.55,1,u)),u]}const a=(j-.44)/.12*Math.PI,q=spine(T,1,z);return[q,q.nx*Math.cos(a)+q.tx*Math.sin(a),q.ny*Math.cos(a)+q.ty*Math.sin(a),1,1]};
 // (nx,ny) сыртқа (қалқанша жаққа) қарауы керек
 for(const T of Object.values(TB)){T.c=cr(T.p);const q=T.c.getPointAt(.45),t=T.c.getTangentAt(.45);T.sg=(t.y*(-1))>0?1:-1}
 for(const[s,S]of[[-1,'L'],[1,'R']]){const mx=p=>[p[0]*s,p[1],p[2]];
  add('wall'+S,build(120,90,(i,j)=>[mx(wall(j,mix(.16,.92,i))),[0,0,0],[0,0]]),M(0,'#b4615a','#8d3d3a'));
  for(const[k,T]of Object.entries(TB)){const f=(z,j)=>{const[q,nx,ny,w,u]=rim(T,j,z),a=T.sg,root=ss(.0,.22,u);return[[q.x+a*nx*q.h,q.y+a*ny*q.h,z],[a*nx*T.s*w*q.e*root*.98,a*ny*T.s*w*q.e*root,0],[u,1]]};T.f=f;
   add(k+S,build(90,84,(i,j)=>{const[p,d,e]=f(mix(T.z[0],T.z[1],i),j);return[mx(p),mx(d),e]}),M(1,'#bd645d','#93403c',1));
   // кесінді: омыртқа сызығынан контурға
   add('cap_'+k+S,build(100,14,(j,r)=>{const[q]=rim(T,j,ZC),[p,d]=f(ZC,j);return[mx([mix(q.x,p[0],r),mix(q.y,p[1],r),ZC+.0004]),mx([d[0]*r,d[1]*r,0]),[r,j]]}),M(2,'#fff','#fff'));
   if(k!='sup'){const P=[],D=[],E=[],N=[],I=[];const tube=(pts,r0,ph)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p[0]))),n=pts.length*5,b=P.length/3,F=c.computeFrenetFrames(n);for(let i=0;i<=n;i++){const u=i/n,o=c.getPointAt(u),x=u*(pts.length-1),a=Math.min(pts.length-2,Math.floor(x)),dd=[0,1,2].map(v=>mix(pts[a][1][v],pts[a+1][1][v],x-a));for(let j=0;j<=7;j++){const w=j/7*6.2832,nn=F.normals[i].clone().multiplyScalar(Math.cos(w)).addScaledVector(F.binormals[i],Math.sin(w));P.push(o.x*s,o.y,o.z);D.push(dd[0]*s,dd[1],dd[2]);E.push(u*pts.length*.12+ph,r0*(.8+.3*Math.sin(u*9+ph*20)));N.push(nn.x*s,nn.y,nn.z);if(i<n&&j<7){const q=b+i*8+j;I.push(q,q+1,q+8,q+1,q+9,q+8)}}}};
    const pt=(z,j,r)=>{const[q]=rim(T,j,z),[p,d]=f(z,j);return[[mix(q.x,p[0],r),mix(q.y,p[1],r),z],[d[0]*.80,d[1]*.80,0]]},z0=T.z[0]+.03,z1=T.z[1]-.03;
    for(let i=0;i<22;i++){const j0=.05+.88*(i+.5)/22,a=[];for(let m=0;m<=11;m++)a.push(pt(mix(z0,z1,m/11),cl(j0+.035*Math.sin(m*1.7+i*2.3)+.02*(rn(i*13+m)-.5),.03,.95),.62+.22*rn(i*7+m*3)));tube(a,.0030+.0016*rn(i),rn(i+50))}
    for(let i=0;i<64;i++){const j=.06+.86*rn(i+200),z=mix(z0,z1,rn(i+400)),dz=.07*(rn(i+500)-.5);tube([0,1,2,3].map(m=>pt(z+dz*m/3,cl(j+.11*m/3,.03,.95),.58+.30*rn(i*5))),.0016+.0012*rn(i+600),rn(i+700))}
    add('vein_'+k+S,fin(P,D,E,I,N),M(3,'#6e1020','#3d1238')).visible=false}}
  // қабырғаның кесіндісі: шырыш → сүйек → сөну
  add('cap_w'+S,build(90,24,(v,r)=>{const p=wall(v,ZC),a=wall(v-.01,ZC),b=wall(v+.01,ZC);let nx=b[1]-a[1],ny=-(b[0]-a[0]);const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;{const q=ss(0,.05,v)*(1-ss(.95,1,v));nx*=q;ny=mix(v<.5?-1:1,ny,q)}const out=.115*r;if(p[0]+nx*out<0)nx=0;return[mx([p[0]+nx*out,p[1]+ny*out,ZC+.0002]),[0,0,0],[10+out*100,11]]}),M(2,'#fff','#fff',1))}
 // мұрын қалқаншасы (septum)
 for(const s of[-1,1])add('sep'+(s<0?'L':'R'),build(80,50,(i,j)=>{const z=mix(.16,.95,i);return[[s*(ST-.001+.002*Math.sin(z*20+j*5)),mix(flo(z)-.004,roof(z)+.004,j),z],[0,0,0],[0,0]]}),M(0,'#b4615a','#8d3d3a'));
 add('cap_sep',build(12,60,(i,j)=>[[mix(-ST,ST,i),mix(flo(ZC)-.004,roof(ZC)+.004,j),ZC+.0003],[0,0,0],[(a=>a<.55?a*.12:.87+(a-.55)*.28)(Math.abs(i*2-1)),j]]),M(2,'#fff','#fff'));
 for(const u of[-1,1])add('cap_m'+(u>0?'T':'B'),build(8,24,(i,r)=>[[mix(-ST-.012,ST+.012,i),(u>0?roof(ZC):flo(ZC))+u*.115*r,ZC+.0001],[0,0,0],[10+11.5*r,11]]),M(2,'#fff','#fff',1));
 for(const s of[-1,1])add('back'+(s<0?1:2),build(40,4,(v,r)=>{const p=wall(v,.18);return[[s*p[0]*r,p[1],.17],[0,0,0],[0,0]]}),M(0,'#240a0a','#150505'));
 // сагитталь жиек: төбе мен еден айналасындағы тін
 for(const[s,S]of[[-1,'L'],[1,'R']])for(const u of[-1,1])add((u>0?'edgT':'edgB')+S,build(110,20,(i,r)=>{const z=mix(.13,.95,i),f=u>0?roof:flo,dz=(f(z+.01)-f(z-.01))/.02,l=Math.hypot(1,dz);return[[s*ST,f(z)-u*.004+u*.115*r/l,z-u*.115*r*dz/l],[0,0,0],[10+11.5*r,11]]}),M(2,'#fff','#fff',1));
 const K={g,by,TB,each(f){for(const k in by)f(by[k].material.uniforms,k,by[k])}};
 // L — x<0 жағы (адамның оң жағы), cut — алдыңғы бөлігін кесу, only — тек бір жағы
 K.pose=({L=0,R=0,t=0,cut=false,fog=.0,only='',vein=0,flow=0,glass=1}={})=>K.each((u,k,m)=>{const S=k.at(-1),cap=k.startsWith('cap');u.uS.value=/^cap_[ms]/.test(k)&&S!='L'&&S!='R'?0:S=='L'?L:S=='R'?R:0;u.uT.value=t;u.uCut.value=cut?ZC:99;u.uFog.value=fog;u.uFlow.value=flow;u.uGl.value=0;u.uDim.value=k.startsWith('back')?.10:1;u.uA.value=1;const ve=k.startsWith('vein');m.visible=(cap?cut:ve?vein>0:true)&&(!only||S==only)&&(!k.startsWith('edg')||!!only)&&(!k.startsWith('back')||!only)&&!(only&&k.startsWith('sep'));if(/^(inf|mid)/.test(k)){u.uA.value=glass;m.material.depthWrite=glass>=1;m.renderOrder=glass<1?3:0}});
 K.wall=wall;K.roof=roof;K.flo=flo;return K}
