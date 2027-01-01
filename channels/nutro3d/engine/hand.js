// Шынайы қол: топсалы риг (әр буын өз осімен иіледі, көлем жоғалмайды), тері/тырнақ/сүйек/бұлшықет/сіңір шейдері
import * as THREE from 'three';
const DEF=`uniform vec3 J[15],D[15],X[5],X0[5],Tp[5];uniform float An[15];uniform float uWr;attribute vec4 u4;attribute vec2 u5;
vec3 rot(vec3 v,vec3 a,float t){float c=cos(t),s=sin(t);return v*c+cross(a,v)*s+a*dot(a,v)*(1.-c);}
void def(vec3 p,vec3 n,out vec3 P,out vec3 N){P=vec3(0.);N=vec3(0.);float U[5];U[0]=u4.x;U[1]=u4.y;U[2]=u4.z;U[3]=u4.w;U[4]=u5.x;
 for(int f=0;f<5;f++){float u=U[f];if(u<.002)continue;vec3 q=p,m=n;
  for(int k=2;k>=0;k--){int i=f*3+k;float R=k==0?.0105:k==1?.0072:.0056,w=u5.y<-.5?smoothstep(-R,R,dot(p-J[i],D[i])):step(float(k)+.5,u5.y);if(w>0.){vec3 xx=k==0?X0[f]:X[f];q=J[i]+rot(q-J[i],xx,An[i]*w);m=rot(m,xx,An[i]*w);}}
  P+=u*q;N+=u*m;}
 if(uWr!=0.){float w=smoothstep(.022,-.014,p.z-.076)*uWr;vec3 c=vec3(0.,-.008,.074);P=c+rot(P-c,vec3(1.,0.,0.),-w);N=rot(N,vec3(1.,0.,0.),-w);}}`;
const VS=`${DEF}
#ifdef SKIN
attribute vec2 e;
#endif
uniform float uPl;varying vec2 vS;varying vec3 vX;
varying vec3 vP,vW,vN,vN0;varying vec2 vE;varying vec4 vL;varying vec3 vF;varying float vU;
void main(){vP=position;vN0=normal;vec3 q,m;def(position,normal,q,m);vS=vec2(99.,0.);vX=normalize(mat3(modelMatrix)*vec3(1.,0.,0.));
#if defined(SKIN)&&defined(PALM)
vS=vec2(e.x,smoothstep(.062,.082,position.z)*(1.-smoothstep(.125,.20,position.z))*smoothstep(.15,-.35,normal.y));q+=normalize(m)*uPl*vS.y*exp(-e.x*e.x/11.);
#endif
vec4 w=modelMatrix*vec4(q,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*m);
#if defined(SKIN)&&!defined(PALM)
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
const FS=`precision highp float;uniform float uIn,uTab,uX,uFr,uSl[5],uGf[5],uAct[5],uTk,uA,uDim,uT,uPulse;uniform float uPl,uRg;uniform float uCold,uFro;uniform vec3 uGc,cA,cB,cC;varying vec2 vS;varying vec3 vX;varying vec3 vP,vW,vN,vN0;varying vec2 vE;varying vec4 vL;varying vec3 vF;varying float vU;
${NO}
float arr(float a[5],float i){return i<.5?a[0]:i<1.5?a[1]:i<2.5?a[2]:i<3.5?a[3]:a[4];}
const float NT=.0062;float nail(){float x=vF.x/(vF.z<.5?.0068:vF.z>3.5?.0046:.0054),s=vL.z-NT;float t=smoothstep(.0,.0006,-s+.0012-x*x*.0030)*smoothstep(.0,.0010,s+.0108-x*x*x*x*.0034);return t*smoothstep(1.,.93,abs(x))*smoothstep(.20,.45,vF.y);}
#ifdef PALM
float sg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float bz(vec2 p,vec2 a,vec2 b,vec2 c){float m=1.;vec2 q=a;for(int i=1;i<=7;i++){float t=float(i)/7.;vec2 r=mix(mix(a,b,t),mix(b,c,t),t);m=min(m,sg(p,q,r));q=r;}return m;}
float lines(vec3 p){vec2 q=p.xz*1000.;q+=(vec2(ns(p*260.),ns(p*260.+7.))-.5)*2.2;float h=bz(q,vec2(43.,25.),vec2(14.,24.),vec2(-9.,5.));float a=exp(-h*h/.5);h=bz(q,vec2(-27.,17.),vec2(4.,20.),vec2(30.,42.));a+=.9*exp(-h*h/.45);h=bz(q,vec2(-27.,18.),vec2(12.,26.),vec2(4.,62.));a+=exp(-h*h/.55);
 for(int i=0;i<3;i++){float z=66.+float(i)*4.2+(i==2?3.:0.);h=q.y-z-.004*q.x*q.x*.6;a+=(i==1?.95:.5)*exp(-h*h/.30);}return a;}
#endif
float skinH(vec3 p,float dors){ // мм → м
 float H=0.;
#ifdef PALM
 if(dors<.1)H-=.42*lines(p)*smoothstep(.1,-.3,dors)*step(-.004,p.z);
#endif
float n1=fb(p*vec3(700.,700.,260.));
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
 vec3 n0=normalize(vN0);g-=n0*dot(g,n0);g*=1.-nl;
#ifdef PALM
 g.yz*=-1.;g=vec3(g.x*sign(vX.x),g.y,g.z*-1.);g.y*=sign(vX.x)*-1.;
#endif
 n=normalize(n-g*.8);float rg=exp(-vS.x*vS.x/11.)*vS.y;n=normalize(n+vX*(2.*vS.x/11.)*rg*uPl*1000.*1.15);
 float bl=fb(p*90.);al=mix(cA,cB,bl*.8);al*=mix(vec3(1.),vec3(.86,.72,.66),smoothstep(.5,.75,fb(p*260.))*.35);float kn=exp(-pow(vL.x*1000./6.,2.))*.55+exp(-pow(vL.y*1000./4.5,2.))*.45+exp(-pow(vL.w*1000./8.,2.))*.35+smoothstep(-.012,.002,vL.z)*.5;
 al=mix(al,cC,clamp(kn,0.,1.)*(dors>0.?.55:.75));if(dors<0.)al=mix(al,cC*1.12,.35*smoothstep(0.,-.6,dors));
 al=mix(al,al*vec3(.70,.80,.98),.45*exp(-vE.x*vE.x/5.)*step(0.,dors)*step(0.,p.z));al*=.90+.2*ns(p*1900.)*step(0.,dors)+.05;
 float ns_=vL.z-NT;vec3 nc=mix(vec3(.60,.27,.20),vec3(.66,.42,.33),smoothstep(-.0080,-.0098,ns_+vF.x*vF.x*70.));nc=mix(nc,vec3(.66,.56,.45),smoothstep(-.0006,.0002,ns_+vF.x*vF.x*95.));
#ifdef PALM
 nc*=mix(.22,1.,smoothstep(.02,.35,cA.r));
#endif
 al=mix(al,nc,nl);
 {float cw=smoothstep(mix(-.11,.26,uCold)+.05,mix(-.11,.26,uCold)-.05,p.z)*step(.001,uCold),m1=fb(p*55.);al=mix(al,mix(vec3(.40,.36,.50),vec3(.56,.53,.60),m1),cw*.72);al=mix(al,vec3(.30,.27,.42),nl*cw*.8);float fr=smoothstep(.62-.5*uFro,.80-.3*uFro,ns(p*420.)*.55+ns(p*1500.)*.25+.35*smoothstep(.02,-.085,p.z))*uFro*(1.-.7*nl);al=mix(al,vec3(.86,.92,1.),fr*.85);}
 float ng=nail();al*=1.-.45*smoothstep(.0,.5,ng)*(1.-smoothstep(.5,1.,ng));wet=mix(.30,.75,nl);
#ifdef PALM
 if(dors<.2){float pf=smoothstep(.2,-.3,dors);al=mix(al,al*vec3(.80,.55,.50),.75*min(lines(p),1.)*pf*step(-.004,p.z));float fa=smoothstep(.07,.11,p.z)*pf;al=mix(al,cA*1.10,fa*.45);float vv=ns(vec3(p.x*95.+fb(p*40.)*2.4,p.z*16.,3.));al=mix(al,al*vec3(.66,.80,.98),fa*.42*pow(1.-abs(vv*2.-1.),7.));al=mix(al,al*1.16+vec3(.03,.025,.02),rg*min(uPl*700.,1.)*.55);}
 gl+=uGc*uRg*rg*.55;
#endif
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
#ifdef PALM
 if(inn&&uX>0.)c=al*.1;else if(inn)c*=.8;
#else
 if(inn)c=al*vec3(.10,.05,.04);
#endif
 if(!inn)c+=al*vec3(1.,.25,.12)*pow(1.-max(dot(n,v),0.),2.2)*.22;c=mix(c,c*uGc*1.5,min(ff*.6,.5));gl+=uGc*ff*(.02+.55*pow(1.-max(dot(n,v),0.),1.8));
#endif
 if(uTab>.0){float g0=smoothstep(-.02,.42,vW.y+.12*n.y);c*=mix(1.,mix(.38,1.,g0),uTab*smoothstep(.5,-.5,n.y));}
 c+=gl;c*=uDim;float al_=uA;c=pow(aces(c*1.08),vec3(1./2.2));
#if KIND==0
 if(uX>0.){float ed=uFr-p.z+(fb(p*150.)-.5)*.02;float k=smoothstep(-.002,.002,ed);float f=pow(1.-max(dot(normalize(vN),v)*sign(dot(normalize(vN),v)),0.),1.7);vec3 xc=mix(vec3(.10,.30,.55),vec3(.55,.85,1.),f)+uGc*ff*.6;float edge=exp(-pow(ed/.0022,2.));if(inn&&k<.5&&edge<.3)discard;c=mix(c,xc,k);al_=mix(uA,(f*.62+.035)*uX,k);c+=vec3(.5,.9,1.)*edge*uX;al_=max(al_,edge*uX*.9);}
#endif
 gl_FragColor=vec4(c,al_);}`;
export async function hand(file='hand'){const PM=file=='palm',M=await(await fetch(`/models/${file}.json`)).json(),B=await(await fetch(`/models/${file}.bin`)).arrayBuffer(),F=M.rig,v3=a=>new THREE.Vector3(...a);
 const U={J:{value:F.flatMap(f=>f.j.map(v3))},D:{value:F.flatMap(f=>f.dir.map(v3))},X:{value:F.map(f=>v3(f.axis))},X0:{value:F.map(f=>v3(f.axis))},uPl:{value:0},uRg:{value:0},Tp:{value:F.map(f=>v3(f.tip))},An:{value:Array(15).fill(0)},uWr:{value:0},uSl:{value:Array(5).fill(0)},uGf:{value:Array(5).fill(0)},uAct:{value:Array(5).fill(0)},uGc:{value:new THREE.Color(1,.12,.06)},uT:{value:0},uCold:{value:0},uFro:{value:0}};
 const col={skin:[0,'#a26a52','#895341','#9d5143'],bones:[1,'#94805a','#786340','#fff'],edc:[2,'#8e2119','#5a0f0d','#a39a86'],ei:[2,'#8e2119','#5a0f0d','#a39a86'],edm:[2,'#8e2119','#5a0f0d','#a39a86'],others:[2,'#7c1d17','#4e0d0c','#8f8672'],deep:[2,'#6e1a16','#430b0b','#857b68'],veins:[3,'#3b3a5e','#2a2744','#fff'],band:[3,'#b3aa94','#8c8069','#fff'],pl:[2,'#97231b','#64120f','#c2b79c'],ret:[3,'#a89f8c','#7f7565','#fff'],fcr:[2,'#8a201a','#560f0d','#a0967f'],fcu:[2,'#85201a','#520f0d','#9a907a'],fds:[2,'#7c1d17','#4e0d0c','#9a917c'],fpl:[2,'#7c1d17','#4e0d0c','#8f8672'],thenar:[2,'#8a221b','#58110f','#8f8672'],art:[3,'#a3170f','#6d0c08','#fff'],hum:[1,'#94805a','#786340','#fff']};
 if(PM)col.skin=[0,'#a9806c','#946854','#a06556'];const mat=k=>{const[K,a,b,c]=col[k],C=x=>({value:new THREE.Color(x)});return new THREE.ShaderMaterial({vertexShader:(PM?'#define PALM\n':'')+(K?'':'#define SKIN\n')+VS,fragmentShader:(PM?'#define PALM\n':'')+`#define KIND ${K}\n`+FS,side:THREE.DoubleSide,transparent:k==='skin',uniforms:{...U,cA:C(a),cB:C(b),cC:C(c),uX:{value:0},uFr:{value:{edc:.118,ei:.052,edm:.10,others:.115,deep:.13,pl:.185,fcr:.095,fcu:.085,fds:.115,fpl:.11,thenar:-.3}[k]??0},uTk:{value:0},uA:{value:1},uGc:{value:new THREE.Color(1,.12,.06)},uDim:{value:1},uPulse:{value:0},uTab:{value:k==='skin'?1:0},uIn:{value:k==='deep'?1:0},uGf:{value:Array(5).fill(0)},uAct:{value:Array(5).fill(0)},uSl:{value:Array(5).fill(0)}}})};
 const by={},root=new THREE.Group(),add=(k,G)=>{const m=new THREE.Mesh(G,mat(k));m.name=k;m.frustumCulled=false;by[k]=m;root.add(m);return m};
 for(const[k,q]of Object.entries(M.mesh)){const G=new THREE.BufferGeometry(),f=(o,n)=>new Float32Array(B,o,n);G.setAttribute('position',new THREE.BufferAttribute(f(q.p,q.v*3),3));G.setAttribute('normal',new THREE.BufferAttribute(f(q.n,q.v*3),3));const u=f(q.u,q.v*6),a=new Float32Array(q.v*4),b=new Float32Array(q.v*2);for(let i=0;i<q.v;i++){a.set(u.subarray(i*6,i*6+4),i*4);b.set(u.subarray(i*6+4,i*6+6),i*2)}G.setAttribute('u4',new THREE.BufferAttribute(a,4));G.setAttribute('u5',new THREE.BufferAttribute(b,2));if(q.e!=null)G.setAttribute('e',new THREE.BufferAttribute(f(q.e,q.v*2),2));G.setIndex(new THREE.BufferAttribute(new Uint32Array(B,q.i,q.c),1));add(k,G)}
 // juncturae tendinum: сіңірлерді қиғаш байланыстыратын жалпақ жолақтар
 const PLN=M.line;if(PM)M.line={1:[[0,0,0],[0,0,.1]],2:[[0,0,0],[0,0,.1]],3:[[0,0,0],[0,0,.1]],4:[[0,0,0],[0,0,.1]]};const at=(f,z)=>{const L=M.line[f];let i=L.findIndex(p=>p[2]>=z);if(i<1)i=1;const a=L[i-1],b=L[i],t=(z-a[2])/(b[2]-a[2]);return new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z)};
 const strips=[[3,.030,2,.013,.0021,1],[3,.030,4,.014,.0021,1],[2,.036,1,.024,.0012,.8]],P=[],N=[],u4=[],u5=[],I=[];
 for(const[f0,z0,f1,z1,hw]of strips){const a=at(f0,z0),b=at(f1,z1),n=36,m=12;for(let i=0;i<=n;i++){const t=i/n,c=a.clone().lerp(b,t);c.y+=.0010*Math.sin(Math.PI*t)-.0002;const d=b.clone().sub(a).normalize(),up=new THREE.Vector3(0,1,0),sd=new THREE.Vector3().crossVectors(d,up).normalize(),w=hw*(1+.55*Math.pow(Math.abs(t*2-1),2.5));
  for(let j=0;j<=m;j++){const q=j/m*Math.PI*2,x=Math.cos(q)*w,y=Math.sin(q)*.00062;P.push(c.x+sd.x*x,c.y+y,c.z+sd.z*x);const nn=sd.clone().multiplyScalar(Math.cos(q)*.25).add(up.clone().multiplyScalar(Math.sin(q))).normalize();N.push(nn.x,nn.y,nn.z);const uu=[0,0,0,0,0];uu[f0]=1-t;uu[f1]=t;u4.push(...uu.slice(0,4));u5.push(uu[4],-1);if(i<n&&j<m){const k=P.length/3-1;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}}}
 const base=new THREE.BufferGeometry();for(const[k,a,s]of[['position',P,3],['normal',N,3],['u4',u4,4],['u5',u5,2]])base.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),s));base.setIndex(I);
 // үш жолақ — бір тор; ring–middle және ring–little бөлек жарқырауы үшін саусақ нөмірі u-дан алынады
 if(!PM)add('band',base);const g=new THREE.Group();g.add(root);root.scale.setScalar(10);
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
 // --- алақан үлгісі: wr — білек бүгілуі (рад), op — бас бармақ пен шынашақтың түйісуі, cu — қалған саусақтардың бүгілуі, fi — жұдырық, roll — 0 алақан төмен … 1 алақан жоғары
 const OP=[-0.338,0.283,1.548,0.443,-0.096,-1.016,-0.685,-0.878,-0.031,-0.345],TF=[0.126,0.583,1.482,0.372,0.656];   // engine/opp.py
 const poseP=({wr=0,op=0,cu=.25,fi=0,th=1,roll=1,h=.026,pl=0,rg=0,ix=0}={})=>{const A=U.An.value,X=U.X0.value;U.uWr.value=wr;U.uPl.value=pl;U.uRg.value=rg;
  for(let i=0;i<5;i++){const ax=v3(F[i].axis);let b=[0,0,0],rv=ax.clone().multiplyScalar(0);if(i==0){rv.set(...OP.slice(0,3)).multiplyScalar(op);b=[0,OP[3]*op+.1*cu,OP[4]*op+.1*cu];if(fi&&th){const e=Math.min(1,fi/.85);rv.lerp(new THREE.Vector3(...TF.slice(0,3)),e);b=[0,mix1(b[1],TF[3],e),mix1(b[2],TF[4],e)]}}
   else{const k=cu*(1+.12*(i-2));b=[k*.55,k*.9,k*.5];rv.copy(ax).multiplyScalar(b[0]);if(i==4){rv.lerp(new THREE.Vector3(...OP.slice(5,8)),op);b[1]=mix1(b[1],OP[8],op);b[2]=mix1(b[2],OP[9],op)}if(fi){const F1=i==1?fi*(1-ix):fi;rv.lerp(ax.clone().multiplyScalar(1.22),F1);b[1]=mix1(b[1],1.45,F1);b[2]=mix1(b[2],.75,F1)}}
   const a=rv.length();X[i].copy(a>1e-5?rv.clone().divideScalar(a):ax);A[i*3]=a;A[i*3+1]=b[1];A[i*3+2]=b[2]}
  root.rotation.set(0,0,Math.PI*roll);root.position.set(0,h*10,0);g.updateMatrixWorld(true)};
 const mix1=(a,b,k)=>a+(b-a)*k,wrist=p=>{const s=Math.min(1,Math.max(0,(.022-(p.z-.076))/.036)),w=s*s*(3-2*s)*U.uWr.value,c=new THREE.Vector3(0,-.008,.074);return p.clone().sub(c).applyAxisAngle(new THREE.Vector3(1,0,0),-w).add(c)};
 const pt=(x,y,z)=>root.localToWorld(wrist(new THREE.Vector3(x,y,z)));   // тыныштық координаты (м) → әлем
 const line=(k,z)=>{const L=PLN[k];let i=L.findIndex(q=>q[0]>=z);i=i<1?1:i;const a=L[i-1],b=L[i],t=(z-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,z]};
 return{g,root,by,U,pose,world,at,F,poseP,pt,line,M}}

// маймыл жүні: тері төбелерінен өсетін таспалар (тыныштық қалпында, wr=0)
export function fur(H,{n=15000,len=.06,seed=1}={}){const G=H.by.skin.geometry,P=G.attributes.position,N=G.attributes.normal,A=[],B=[],C=[],rn=i=>{const x=Math.sin(i*127.1+seed*311.7)*43758.5453;return x-Math.floor(x)};let k=0;while(A.length/3<n){const i=Math.floor(rn(k++)*P.count),z=P.getZ(i),ny=N.getY(i),pal=ny<-.25;if(z<(pal?.092:.018)||z>.39||(P.getX(i)<-.018&&z<.05)||(pal&&rn(k+.3)<.35))continue;A.push(P.getX(i),P.getY(i),z);B.push(N.getX(i),ny,N.getZ(i));C.push(rn(k+.5),rn(k+.7),Math.min(1,(z-(pal?.085:.012))/.05))}
 const q=new THREE.InstancedBufferGeometry(),S=[],I=[],m=7;for(let j=0;j<=m;j++){S.push(j/m,-1,0,j/m,1,0);if(j<m)I.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2)}q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(S),3));q.setIndex(I);q.instanceCount=n;for(const[a,b]of[['a',A],['b',B],['c',C]])q.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(b),3));
 const M=new THREE.Mesh(q,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uL:{value:len},cA:{value:new THREE.Color('#a8481a')},cB:{value:new THREE.Color('#5a1f0a')},uT:{value:0},uDim:{value:1}},vertexShader:'attribute vec3 a,b,c;uniform float uL,uT;varying float s,r;varying vec3 T,w;void main(){s=position.x;r=c.x;vec3 d=normalize(vec3((c.x-.5)*.55+b.x*.25,(c.y-.5)*.35+b.y*.15,1.));float L=uL*(.45+.75*c.y)*(.25+.75*c.z);vec3 o=a+d*L*s+b*L*(.42*s-.30*s*s)+vec3(sin(s*5.+c.x*40.)*.0022*s+sin(uT*1.6+a.z*30.+c.x*3.)*.002*s*s,0.,0.);vec3 t=normalize(d+b*(.42-.6*s));w=(modelMatrix*vec4(o,1.)).xyz;T=normalize(mat3(modelMatrix)*t);vec3 sd=normalize(cross(T,cameraPosition-w));w+=sd*position.y*.0062*(1.-.85*s)*(.6+.6*c.x);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'uniform vec3 cA,cB;uniform float uDim;varying float s,r;varying vec3 T,w;void main(){vec3 L=normalize(vec3(-.5,.78,.35)),v=normalize(cameraPosition-w),h=normalize(L+v);float d=sqrt(max(1.-pow(dot(T,L),2.),0.)),q=pow(sqrt(max(1.-pow(dot(T,h),2.),0.)),60.);vec3 c=mix(cB,cA,r*.7+s*.4)*(.25+1.5*d*d)*(.35+.65*s)+mix(cA,vec3(1.),.35)*q*.35*s;c*=uDim;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}'}));M.frustumCulled=false;M.visible=false;H.root.add(M);return M}

// үстел + қолдың жұмсақ көлеңкесі (жарық жағынан биіктік картасы)
export function table(R){const N=512,rt=new THREE.WebGLRenderTarget(N,N,{type:THREE.HalfFloatType}),lc=new THREE.OrthographicCamera(-1.7,1.7,1.7,-1.7,.1,12),L=new THREE.Vector3(-.36,1,.18).normalize();lc.position.copy(L).multiplyScalar(6).add(new THREE.Vector3(0,0,.4));lc.up.set(0,0,-1);lc.lookAt(0,0,.4);lc.updateMatrixWorld();
 const m=new THREE.Mesh(new THREE.PlaneGeometry(60,60).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{t:{value:rt.texture},M:{value:lc.projectionMatrix.clone().multiply(lc.matrixWorldInverse)},uDim:{value:1},uSep:{value:0}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`uniform sampler2D t;uniform mat4 M;uniform float uDim,uSep;varying vec3 w;${NO}
 void main(){vec4 q=M*vec4(w,1.);vec2 u=q.xy*.5+.5;float s=0.,c=0.;float a0=h(vec3(w.xz*91.,1.))*6.28;for(int i=0;i<40;i++){float r=sqrt((float(i)+.5)/40.),a=float(i)*2.39996+a0*.35;vec2 o=vec2(cos(a),sin(a));float H=texture2D(t,u+o*r*.085).r;s+=H>0.?1.-smoothstep(.0,1.1,H)*.55:0.;float H2=texture2D(t,u+o*r*.022).r;c+=H2>0.?1.-smoothstep(.05,.55,H2):0.;}s/=40.;c/=40.;
 float g=fb(vec3(w.xz*.7,3.)),gr=ns(vec3(w.xz*70.,5.))*.5+ns(vec3(w.xz*160.,8.))*.5;vec3 al=mix(vec3(.030,.040,.050),vec3(.052,.066,.078),g)*(.8+.4*gr);
 vec3 v=normalize(cameraPosition-w);float sp=pow(max(dot(reflect(-v,normalize(vec3((gr-.5)*.12,1.,(g-.5)*.06))),normalize(vec3(-.36,1.,-.5))),0.),14.)*.10;float l=exp(-dot(w.xz-vec2(-.2,-.1),w.xz-vec2(-.2,-.1))*.055);
 vec3 k=al*(1.55*l+.16)+vec3(1.,.9,.8)*sp*l;k*=(1.-.78*s)*(1.-.62*c);k=mix(k,vec3(dot(k,vec3(.35,.5,.15)))*vec3(1.25,1.0,.7),uSep);k*=uDim;gl_FragColor=vec4(pow(aces(k*1.2),vec3(1./2.2)),1.);}`}));
 return{m,render(hs,skin){const old=skin.material;skin.material=dm(skin);const a=R.getRenderTarget();R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(hs,lc);R.setRenderTarget(a);skin.material=old}}}
const DM=new WeakMap(),dm=s=>{if(!DM.has(s))DM.set(s,new THREE.ShaderMaterial({uniforms:s.material.uniforms,side:THREE.DoubleSide,vertexShader:DEF+'varying float y;void main(){vec3 q,m;def(position,normal,q,m);vec4 w=modelMatrix*vec4(q,1.);y=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(max(y,.001),0.,0.,1.);}'}));return DM.get(s)};
