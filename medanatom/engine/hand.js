// Шынайы қол: топсалы риг (әр буын өз осімен иіледі, көлем жоғалмайды), тері/тырнақ/сүйек/бұлшықет/сіңір шейдері
import * as THREE from 'three';
const DEF=`uniform vec3 J[15],D[15],X[5],Tp[5];uniform float An[15];uniform float uWr;attribute vec4 u4;attribute vec2 u5;
vec3 rot(vec3 v,vec3 a,float t){float c=cos(t),s=sin(t);return v*c+cross(a,v)*s+a*dot(a,v)*(1.-c);}
void def(vec3 p,vec3 n,out vec3 P,out vec3 N){P=vec3(0.);N=vec3(0.);float U[5];U[0]=u4.x;U[1]=u4.y;U[2]=u4.z;U[3]=u4.w;U[4]=u5.x;
 for(int f=0;f<5;f++){float u=U[f];if(u<.002)continue;vec3 q=p,m=n;
  for(int k=2;k>=0;k--){int i=f*3+k;float R=k==0?.0105:k==1?.0072:.0056,w=u5.y<-.5?smoothstep(-R,R,dot(p-J[i],D[i])):step(float(k)+.5,u5.y);if(w>0.){q=J[i]+rot(q-J[i],X[f],An[i]*w);m=rot(m,X[f],An[i]*w);}}
  P+=u*q;N+=u*m;}}`;
const VS=`${DEF}
#ifdef SKIN
attribute vec2 e;
#endif
varying vec3 vP,vW,vN,vN0;varying vec2 vE;varying vec4 vL;varying vec3 vF;varying float vU;
void main(){vP=position;vN0=normal;vec3 q,m;def(position,normal,q,m);vec4 w=modelMatrix*vec4(q,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*m);
#ifdef SKIN
vE=e;
#else
vE=vec2(9.);
#endif
 // саусақтың жергілікті координаттары: vL=(PIP-ке, DIP-ке, ұшына, MCP-ке дейін), vF=(бүйір, сырты, саусақ №)
 float U[5];U[0]=u4.x;U[1]=u4.y;U[2]=u4.z;U[3]=u4.w;U[4]=u5.x;int b=0;for(int f=1;f<5;f++)if(U[f]>U[b])b=f;vU=U[b];
 vec3 dd=normalize(Tp[b]-J[b*3+2]);vec3 up=normalize(cross(dd,X[b]));if(b>0&&up.y<0.)up=-up;
 vL=vec4(dot(position-J[b*3+1],D[b*3+1]),dot(position-J[b*3+2],D[b*3+2]),dot(position-Tp[b],dd),dot(position-J[b*3],D[b*3]));vF=vec3(dot(position-Tp[b],X[b]),dot(normal,up),float(b));
 gl_Position=projectionMatrix*viewMatrix*w;}`;
const NO=`float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.22;}
float wor(vec3 x){vec3 i=floor(x),f=fract(x);float m=1.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){vec3 g=vec3(a,b,c),o=vec3(h(i+g),h(i+g+19.3),h(i+g+41.7));m=min(m,length(g+o-f));}return m;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;
const FS=`precision highp float;uniform float uIn,uTab,uX,uFr,uSl[5],uGf[5],uAct[5],uTk,uA,uDim,uT,uPulse;uniform vec3 uGc,cA,cB,cC;varying vec3 vP,vW,vN,vN0;varying vec2 vE;varying vec4 vL;varying vec3 vF;varying float vU;
${NO}
float arr(float a[5],float i){return i<.5?a[0]:i<1.5?a[1]:i<2.5?a[2]:i<3.5?a[3]:a[4];}
const float NT=.0062;float nail(){float x=vF.x/(vF.z<.5?.0068:vF.z>3.5?.0046:.0054),s=vL.z-NT;float t=smoothstep(.0,.0006,-s+.0012-x*x*.0030)*smoothstep(.0,.0010,s+.0108-x*x*x*x*.0034);return t*smoothstep(1.,.93,abs(x))*smoothstep(.20,.45,vF.y);}
float skinH(vec3 p,float dors){ // мм → м
 float H=0.;float n1=fb(p*vec3(700.,700.,260.));
 for(int k=0;k<2;k++){float s=(k==0?vL.x:vL.y)*1000.,W=k==0?5.2:2.8;float env=exp(-s*s/(W*W));float w=s+ (ns(p*330.)-.5)*1.6;H-=env*mix(.22,.42,step(.0,dors))*pow(abs(cos(w*(k==0?1.35:1.8))),7.);H+=env*.05*sin(p.x*4200.+w*2.)*step(0.,dors);}
 H-=.25*exp(-pow((vL.w*1000.-1.+ (ns(p*200.)-.5)*3.)/1.1,2.))*step(dors,0.);
 float g=dors>0.?1.:.5;H+=(1.-wor(p*1500.))*.075*g+(ns(p*2600.)-.5)*.035+(fb(p*420.)-.5)*.22*g+(ns(vec3(p.x*1500.+p.z*700.,p.y*900.,p.z*1100.-p.x*600.))-.5)*.06*g;
 if(dors>0.&&p.z>.0){H+=1.1*exp(-vE.x*vE.x/7.)+.9*exp(-max(vE.y-1.,0.)*max(vE.y-1.,0.)/5.);}
 return H*.001;}
vec3 env(vec3 r){float k=smoothstep(.72,.97,dot(r,normalize(vec3(-.5,.78,.35))))*2.4;float rim=smoothstep(.75,.98,dot(r,normalize(vec3(.8,.25,-.55))))*.9;return vec3(1.,.95,.9)*k+vec3(.5,.72,1.)*rim+mix(vec3(.06,.04,.03),vec3(.18,.19,.22),smoothstep(-.4,1.,r.y));}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);bool inn=dot(n,v)<-.12;if(dot(n,v)<0.)n=-n;float fi=vF.z,wet=.6,ff=arr(uGf,fi)*vU;vec3 al=cA,gl=vec3(0.);float bump=0.,nl=0.;
 vec3 p=vP;
#if KIND==0
 ff*=fi<.5?smoothstep(.062,.035,p.z):smoothstep(.016,-.012,p.z);float dors=vF.y;if(p.z>.0||vL.w<0.)dors=vN0.y;nl=nail();
 float e=.00022;float h0=skinH(p,dors);vec3 g=(vec3(skinH(p+vec3(e,0,0),dors),skinH(p+vec3(0,e,0),dors),skinH(p+vec3(0,0,e),dors))-h0)/e;
 vec3 n0=normalize(vN0);g-=n0*dot(g,n0);g*=1.-nl;n=normalize(n-g*.8);
 float bl=fb(p*90.);al=mix(cA,cB,bl*.8);al*=mix(vec3(1.),vec3(.86,.72,.66),smoothstep(.5,.75,fb(p*260.))*.35);float kn=exp(-pow(vL.x*1000./6.,2.))*.55+exp(-pow(vL.y*1000./4.5,2.))*.45+exp(-pow(vL.w*1000./8.,2.))*.35+smoothstep(-.012,.002,vL.z)*.5;
 al=mix(al,cC,clamp(kn,0.,1.)*(dors>0.?.55:.75));if(dors<0.)al=mix(al,cC*1.12,.35*smoothstep(0.,-.6,dors));
 al=mix(al,al*vec3(.70,.80,.98),.45*exp(-vE.x*vE.x/5.)*step(0.,dors)*step(0.,p.z));al*=.90+.2*ns(p*1900.)*step(0.,dors)+.05;
 float ns_=vL.z-NT;vec3 nc=mix(vec3(.60,.27,.20),vec3(.66,.42,.33),smoothstep(-.0080,-.0098,ns_+vF.x*vF.x*70.));nc=mix(nc,vec3(.66,.56,.45),smoothstep(-.0006,.0002,ns_+vF.x*vF.x*95.));al=mix(al,nc,nl);float ng=nail();al*=1.-.45*smoothstep(.0,.5,ng)*(1.-smoothstep(.5,1.,ng));wet=mix(.30,.75,nl);
#elif KIND==1
 float sh=fb(p*160.);al=mix(cA,cB,sh);float ep=exp(-pow(vL.x*1000./4.,2.))+exp(-pow(vL.y*1000./3.,2.))+exp(-pow(vL.w*1000./5.,2.));al=mix(al,vec3(.60,.66,.68),clamp(ep,0.,1.)*.35);al*=.82+.3*ns(p*vec3(1200.,1200.,300.));
 vec3 gg=vec3(ns(p*900.+1.),ns(p*900.+5.),ns(p*900.+9.))-.5;n=normalize(n+gg*.22);wet=.45;
#elif KIND==2
 float te=1.-smoothstep(uFr,uFr+.055,p.z);if(uIn>.5)te*=max(smoothstep(.052,.072,p.z),smoothstep(-.001,-.008,p.z));float sl=arr(uSl,fi);vec3 q=p;q.z+=sl;
 float fbz=ns(vec3(q.x*2600.+fb(q*120.)*5.,q.y*2600.,q.z*70.))*.6+ns(vec3(q.x*5200.,q.y*5200.,q.z*150.))*.4;
 vec3 mus=mix(cA,cB,fbz);mus=mix(mus,vec3(.62,.36,.30),.35*smoothstep(.72,.9,fbz));vec3 ten=mix(cC*.72,cC*1.15,fbz);al=mix(mus,ten,te);
 vec3 gg=vec3(ns(vec3(q.x*2600.,q.y*2600.,q.z*70.)+3.),ns(vec3(q.x*2600.,q.y*2600.,q.z*70.)+7.),.5)-.5;gg.z=0.;n=normalize(n+gg*mix(.55,.40,te));wet=mix(.8,1.25,te);
 float ac=arr(uAct,fi);gl+=mix(vec3(1.,.22,.08),vec3(1.,.55,.2),te)*ac*(1.-te)*(.35+.45*fbz);
 gl+=vec3(.25,.75,1.)*uPulse*exp(-pow((fract(q.z*7.+uT*1.6)-.5)*7.,2.))*1.2;
 al=mix(al,uGc*(.16+.42*fbz),min(ff*1.15,1.));wet*=1.-.6*min(ff,1.);gl+=uGc*uGc*ff*.10;
 float tk=smoothstep(.0012,.0006,abs(fract(q.z/.012)*.012-.006))*te;al=mix(al,vec3(.05,.35,.75),tk*uTk);
#elif KIND==3
 float fbz=fb(vec3(p.x*300.,p.y*900.,p.z*900.));al=mix(cA,cB,fbz);n=normalize(n+(vec3(ns(p*900.),ns(p*900.+4.),ns(p*900.+8.))-.5)*.3);wet=1.2;al=mix(al,uGc*(.25+.4*fbz),min(ff*1.15,1.));wet*=1.-.6*min(ff,1.);gl+=uGc*uGc*ff*.14;
#endif
 vec3 L1=normalize(vec3(-.5,.78,.35)),L2=normalize(vec3(.8,.25,-.55)),L3=normalize(vec3(.4,.1,.9));
 float a=dot(n,L1);vec3 df;
#if KIND==0
 df=vec3(max((a+.42)/1.42,0.),max((a+.18)/1.18,0.),max((a+.12)/1.12,0.));df=df*df*.6+df*.4;
#else
 df=vec3(max((a+.2)/1.2,0.));
#endif
 float sky=.5+.5*n.y;vec3 c=al*(df*vec3(1.,.95,.88)*1.75+vec3(.45,.65,1.)*max(dot(n,L2),0.)*.55+vec3(1.,.75,.6)*max(dot(n,L3),0.)*.30+mix(vec3(.07,.05,.045),vec3(.17,.175,.20),sky));
 float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);c+=env(reflect(-v,n))*fr*wet*1.5;c+=vec3(1.,.96,.9)*(pow(max(dot(n,normalize(L1+v)),0.),mix(38.,220.,nl))*mix(.10,.6,nl)+pow(max(dot(n,normalize(L1+v)),0.),140.)*.25)*wet;
#if KIND==0
 if(inn)c=al*vec3(.10,.05,.04);else c+=al*vec3(1.,.25,.12)*pow(1.-max(dot(n,v),0.),2.2)*.22;c=mix(c,c*uGc*1.5,min(ff*.6,.5));gl+=uGc*ff*(.02+.55*pow(1.-max(dot(n,v),0.),1.8));
#endif
 if(uTab>.0){float g0=smoothstep(-.02,.42,vW.y+.12*n.y);c*=mix(1.,mix(.38,1.,g0),uTab*smoothstep(.5,-.5,n.y));}
 c+=gl;c*=uDim;float al_=uA;c=pow(aces(c*1.08),vec3(1./2.2));
#if KIND==0
 if(uX>0.){float ed=uFr-p.z+(fb(p*150.)-.5)*.02;float k=smoothstep(-.002,.002,ed);float f=pow(1.-max(dot(normalize(vN),v)*sign(dot(normalize(vN),v)),0.),1.7);vec3 xc=mix(vec3(.10,.30,.55),vec3(.55,.85,1.),f)+uGc*ff*.6;float edge=exp(-pow(ed/.0022,2.));if(inn&&k<.5&&edge<.3)discard;c=mix(c,xc,k);al_=mix(uA,(f*.62+.035)*uX,k);c+=vec3(.5,.9,1.)*edge*uX;al_=max(al_,edge*uX*.9);}
#endif
 gl_FragColor=vec4(c,al_);}`;
export async function hand(){const M=await(await fetch('/models/hand.json')).json(),B=await(await fetch('/models/hand.bin')).arrayBuffer(),F=M.rig,v3=a=>new THREE.Vector3(...a);
 const U={J:{value:F.flatMap(f=>f.j.map(v3))},D:{value:F.flatMap(f=>f.dir.map(v3))},X:{value:F.map(f=>v3(f.axis))},Tp:{value:F.map(f=>v3(f.tip))},An:{value:Array(15).fill(0)},uWr:{value:0},uSl:{value:Array(5).fill(0)},uGf:{value:Array(5).fill(0)},uAct:{value:Array(5).fill(0)},uGc:{value:new THREE.Color(1,.12,.06)},uT:{value:0}};
 const col={skin:[0,'#a26a52','#895341','#9d5143'],bones:[1,'#94805a','#786340','#fff'],edc:[2,'#8e2119','#5a0f0d','#a39a86'],ei:[2,'#8e2119','#5a0f0d','#a39a86'],edm:[2,'#8e2119','#5a0f0d','#a39a86'],others:[2,'#7c1d17','#4e0d0c','#8f8672'],deep:[2,'#6e1a16','#430b0b','#857b68'],veins:[3,'#3b3a5e','#2a2744','#fff'],band:[3,'#b3aa94','#8c8069','#fff']};
 const mat=k=>{const[K,a,b,c]=col[k],C=x=>({value:new THREE.Color(x)});return new THREE.ShaderMaterial({vertexShader:(K?'':'#define SKIN\n')+VS,fragmentShader:`#define KIND ${K}\n`+FS,side:THREE.DoubleSide,transparent:k==='skin',uniforms:{...U,cA:C(a),cB:C(b),cC:C(c),uX:{value:0},uFr:{value:{edc:.118,ei:.052,edm:.10,others:.115,deep:.13}[k]??0},uTk:{value:0},uA:{value:1},uGc:{value:new THREE.Color(1,.12,.06)},uDim:{value:1},uPulse:{value:0},uTab:{value:k==='skin'?1:0},uIn:{value:k==='deep'?1:0},uGf:{value:Array(5).fill(0)},uAct:{value:Array(5).fill(0)},uSl:{value:Array(5).fill(0)}}})};
 const by={},root=new THREE.Group(),add=(k,G)=>{const m=new THREE.Mesh(G,mat(k));m.name=k;m.frustumCulled=false;by[k]=m;root.add(m);return m};
 for(const[k,q]of Object.entries(M.mesh)){const G=new THREE.BufferGeometry(),f=(o,n)=>new Float32Array(B,o,n);G.setAttribute('position',new THREE.BufferAttribute(f(q.p,q.v*3),3));G.setAttribute('normal',new THREE.BufferAttribute(f(q.n,q.v*3),3));const u=f(q.u,q.v*6),a=new Float32Array(q.v*4),b=new Float32Array(q.v*2);for(let i=0;i<q.v;i++){a.set(u.subarray(i*6,i*6+4),i*4);b.set(u.subarray(i*6+4,i*6+6),i*2)}G.setAttribute('u4',new THREE.BufferAttribute(a,4));G.setAttribute('u5',new THREE.BufferAttribute(b,2));if(q.e!=null)G.setAttribute('e',new THREE.BufferAttribute(f(q.e,q.v*2),2));G.setIndex(new THREE.BufferAttribute(new Uint32Array(B,q.i,q.c),1));add(k,G)}
 // juncturae tendinum: сіңірлерді қиғаш байланыстыратын жалпақ жолақтар
 const at=(f,z)=>{const L=M.line[f];let i=L.findIndex(p=>p[2]>=z);if(i<1)i=1;const a=L[i-1],b=L[i],t=(z-a[2])/(b[2]-a[2]);return new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z)};
 const strips=[[3,.030,2,.013,.0021,1],[3,.030,4,.014,.0021,1],[2,.036,1,.024,.0012,.8]],P=[],N=[],u4=[],u5=[],I=[];
 for(const[f0,z0,f1,z1,hw]of strips){const a=at(f0,z0),b=at(f1,z1),n=36,m=12;for(let i=0;i<=n;i++){const t=i/n,c=a.clone().lerp(b,t);c.y+=.0010*Math.sin(Math.PI*t)-.0002;const d=b.clone().sub(a).normalize(),up=new THREE.Vector3(0,1,0),sd=new THREE.Vector3().crossVectors(d,up).normalize(),w=hw*(1+.55*Math.pow(Math.abs(t*2-1),2.5));
  for(let j=0;j<=m;j++){const q=j/m*Math.PI*2,x=Math.cos(q)*w,y=Math.sin(q)*.00062;P.push(c.x+sd.x*x,c.y+y,c.z+sd.z*x);const nn=sd.clone().multiplyScalar(Math.cos(q)*.25).add(up.clone().multiplyScalar(Math.sin(q))).normalize();N.push(nn.x,nn.y,nn.z);const uu=[0,0,0,0,0];uu[f0]=1-t;uu[f1]=t;u4.push(...uu.slice(0,4));u5.push(uu[4],-1);if(i<n&&j<m){const k=P.length/3-1;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}}}
 const base=new THREE.BufferGeometry();for(const[k,a,s]of[['position',P,3],['normal',N,3],['u4',u4,4],['u5',u5,2]])base.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),s));base.setIndex(I);
 // үш жолақ — бір тор; ring–middle және ring–little бөлек жарқырауы үшін саусақ нөмірі u-дан алынады
 add('band',base);const g=new THREE.Group();g.add(root);root.scale.setScalar(10);
 // жең: білектің кесілген шетін жабады
 {const q=by.skin.geometry.attributes.position,C=[];for(let z=.235;z<.37;z+=.015){let a=[9,-9,9,-9];for(let i=0;i<q.count;i++)if(Math.abs(q.getZ(i)-z)<.008){a[0]=Math.min(a[0],q.getX(i));a[1]=Math.max(a[1],q.getX(i));a[2]=Math.min(a[2],q.getY(i));a[3]=Math.max(a[3],q.getY(i))}C.push([(a[0]+a[1])/2,(a[2]+a[3])/2,z,(a[1]-a[0])/2,(a[3]-a[2])/2])}const l=C.at(-1),p=C.at(-5);for(let k=1;k<12;k++)C.push([l[0]+(l[0]-p[0])/4*k*2,l[1]+(l[1]-p[1])/4*k*2,l[2]+.03*k,l[3]+.001*k,l[4]+.001*k]);C.unshift([...C[0].slice(0,2),C[0][2]+.004,C[0][3]*.93,C[0][4]*.93]);
  const n=64,P=[],I=[];C.forEach((c,i)=>{for(let j=0;j<=n;j++){const t=j/n*6.28319,f=1.10+.035*Math.sin(t*3+i*.8)+.02*Math.sin(t*7-i*1.7);P.push(c[0]+Math.cos(t)*c[3]*f+Math.cos(t)*.002,c[1]+Math.sin(t)*c[4]*f+Math.sin(t)*.002,c[2]);if(i&&j<n){const a=i*(n+1)+j;I.push(a,a+1,a-n-1,a+1,a-n,a-n-1)}}});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));G.setIndex(I);G.computeVertexNormals();
  const m=new THREE.Mesh(G,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying vec3 n,w,p;void main(){p=position;w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec3 n,w,p;'+NO+'void main(){vec3 v=normalize(cameraPosition-w),m=normalize(n);if(dot(m,v)<0.)m=-m;float a=atan(p.y,p.x);float k=.75+.35*step(.5,fract(p.z*900.+a*40.))*.5+.25*ns(p*900.);vec3 al=vec3(.018,.028,.050)*k;float d=max(dot(m,normalize(vec3(-.5,.78,.35)))*.8+.2,0.);vec3 c=al*(d*2.2+.35)+vec3(.05,.07,.10)*pow(1.-max(dot(m,v),0.),3.);gl_FragColor=vec4(pow(aces(c*1.1),vec3(1./2.2)),1.);}'}));m.frustumCulled=false;m.name='sleeve';m.visible=false;by.sleeve=m;root.add(m)}
 // --- қалып: tilt — алақан еңісі, h — 3-MCP биіктігі (м); бұрыштар градуспен, оң = бүгу
 const rest=F.map(f=>f.pitch),R=Math.PI/180,Q=new THREE.Quaternion(),tmp=new THREE.Vector3();
 const fk=(i,a,tilt,h)=>{const r=F[i],ax=v3(r.axis),pts=[...r.j.map(v3),v3(r.tip)];for(let k=2;k>=0;k--){const o=v3(r.j[k]);for(let q=k+1;q<pts.length;q++)pts[q].sub(o).applyAxisAngle(ax,a[k]*R).add(o)}return pts.map(p=>p.applyAxisAngle(new THREE.Vector3(1,0,0),tilt*R).add(tmp.set(0,h,0)))};
 // саусақты түзулеу үшін тыныштық бұрыштары; c=[pip,dip] — көрінетін бүгілу
 const flat=(i,c)=>i?[0,c[0]-(rest[i][2]-rest[i][1]),c[1]-(rest[i][3]-rest[i][2])]:[0,c[0],c[1]];
 const solve=(i,c,tilt,h,cl,fold)=>{let lo=fold?20:-70,hi=110;const a=flat(i,c);for(let k=0;k<26;k++){a[0]=(lo+hi)/2;const p=fk(i,a,tilt,h);const y=fold?p[1].y-.0108:Math.min(p[3].y-cl,p[2].y-cl-.001,p[1].y-cl-.0015);y>0?lo=a[0]:hi=a[0]}return a};
 const pose=({tilt=0,h=.021,yaw=0,f=[]})=>{const A=U.An.value;for(let i=0;i<5;i++){const s=f[i]||{},a=(s.fold?((A,B,k)=>A.map((v,j)=>v+(B[j]-v)*(j?Math.min(1,k*1.25):Math.max(0,(k-.12)/.88))))(solve(i,s.c||[10,6],tilt,h,.0065),solve(i,[112,24],tilt,h,0,1),s.fold):solve(i,s.c||(i?[10-.45*(s.lift||0),6-.4*(s.lift||0)]:[4,-4]),tilt,h,s.cl??(i?.0056:.0075)));const l=s.lift||0;for(let k=0;k<3;k++)A[i*3+k]=(a[k]+(k==0?-l:0)+(k==1&&s.add||0))*R}root.rotation.set(tilt*R,0,0);root.position.set(0,h*10,0);g.rotation.y=yaw;g.updateMatrixWorld(true)};
 const world=(i,k)=>{const A=U.An.value,p=fk(i,[A[i*3]/R,A[i*3+1]/R,A[i*3+2]/R],0,0)[k];root.updateWorldMatrix(true,false);return root.localToWorld(p)};
 return{g,root,by,U,pose,world,at,F}}

// үстел + қолдың жұмсақ көлеңкесі (жарық жағынан биіктік картасы)
export function table(R){const N=512,rt=new THREE.WebGLRenderTarget(N,N,{type:THREE.HalfFloatType}),lc=new THREE.OrthographicCamera(-1.7,1.7,1.7,-1.7,.1,12),L=new THREE.Vector3(-.36,1,.18).normalize();lc.position.copy(L).multiplyScalar(6).add(new THREE.Vector3(0,0,.4));lc.up.set(0,0,-1);lc.lookAt(0,0,.4);lc.updateMatrixWorld();
 const m=new THREE.Mesh(new THREE.PlaneGeometry(60,60).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{t:{value:rt.texture},M:{value:lc.projectionMatrix.clone().multiply(lc.matrixWorldInverse)},uDim:{value:1},uSep:{value:0}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`uniform sampler2D t;uniform mat4 M;uniform float uDim,uSep;varying vec3 w;${NO}
 void main(){vec4 q=M*vec4(w,1.);vec2 u=q.xy*.5+.5;float s=0.,c=0.;float a0=h(vec3(w.xz*91.,1.))*6.28;for(int i=0;i<40;i++){float r=sqrt((float(i)+.5)/40.),a=float(i)*2.39996+a0*.35;vec2 o=vec2(cos(a),sin(a));float H=texture2D(t,u+o*r*.085).r;s+=H>0.?1.-smoothstep(.0,1.1,H)*.55:0.;float H2=texture2D(t,u+o*r*.022).r;c+=H2>0.?1.-smoothstep(.05,.55,H2):0.;}s/=40.;c/=40.;
 float g=fb(vec3(w.xz*.7,3.)),gr=ns(vec3(w.xz*70.,5.))*.5+ns(vec3(w.xz*160.,8.))*.5;vec3 al=mix(vec3(.030,.040,.050),vec3(.052,.066,.078),g)*(.8+.4*gr);
 vec3 v=normalize(cameraPosition-w);float sp=pow(max(dot(reflect(-v,normalize(vec3((gr-.5)*.12,1.,(g-.5)*.06))),normalize(vec3(-.36,1.,-.5))),0.),14.)*.10;float l=exp(-dot(w.xz-vec2(-.2,-.1),w.xz-vec2(-.2,-.1))*.055);
 vec3 k=al*(1.55*l+.16)+vec3(1.,.9,.8)*sp*l;k*=(1.-.78*s)*(1.-.62*c);k=mix(k,vec3(dot(k,vec3(.35,.5,.15)))*vec3(1.25,1.0,.7),uSep);k*=uDim;gl_FragColor=vec4(pow(aces(k*1.2),vec3(1./2.2)),1.);}`}));
 return{m,render(hs,skin){const old=skin.material;skin.material=dm(skin);const a=R.getRenderTarget();R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(hs,lc);R.setRenderTarget(a);skin.material=old}}}
const DM=new WeakMap(),dm=s=>{if(!DM.has(s))DM.set(s,new THREE.ShaderMaterial({uniforms:s.material.uniforms,side:THREE.DoubleSide,vertexShader:DEF+'varying float y;void main(){vec3 q,m;def(position,normal,q,m);vec4 w=modelMatrix*vec4(q,1.);y=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(max(y,.001),0.,0.,1.);}'}));return DM.get(s)};
