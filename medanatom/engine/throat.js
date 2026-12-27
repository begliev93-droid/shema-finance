// Тамақ: бас-мойынның ортаңғы кесіндісі (жер бедері ретіндегі нақты 3D тереңдік). Тұрақты бөлігі — BodyParts3D (build_throat.py), қозғалатыны — тіл, жұмсақ таңдай, көмей, epiglottis, дауыс байламы, өңеш, түйір.
// Бірлігі head() жүйесімен бір; кесінді жазықтығы x=0, көрінетін жағы +x (камера +x-те, бет солға қарайды). Нүктелер [z,y].
// throat() → {g, mesh, pose({k жұтыну 0…1, …}), S(k) фазалар, path(k) түйір орны, mv(p) көмеймен бірге жылжу, U}; glottis() → көмейге жоғарыдан қарау
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const mp=(A,B,k)=>A.map((p,i)=>[mix(p[0],B[i][0],k),mix(p[1],B[i][1],k)]);
const NO=`float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.22;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 lit(vec3 al,vec3 n,vec3 v,float wet){vec3 L=normalize(vec3(.75,.75,.45)),H=normalize(L+v);float d=dot(n,L);vec3 df=vec3(max((d+.5)/1.5,0.),max((d+.28)/1.28,0.),max((d+.2)/1.2,0.));vec3 c=al*(df*vec3(1.5,1.42,1.36)+vec3(.13,.13,.16));c+=vec3(1.,.95,.92)*(pow(max(dot(n,H),0.),70.)*.7+pow(max(dot(n,H),0.),14.)*.12)*wet;return c;}`;
// --- TinySDF: антиалиас масқадан дәл қашықтық
const EDT=(w,h)=>{const N=Math.max(w,h),f=new Float64Array(N),v=new Uint16Array(N),z=new Float64Array(N+1),e1=(g,o,s,n)=>{v[0]=0;z[0]=-1e20;z[1]=1e20;f[0]=g[o];for(let q=1,k=0,r=0;q<n;q++){f[q]=g[o+q*s];const q2=q*q;do{r=v[k];z[0]=-1e20;const x=(f[q]-f[r]+q2-r*r)/(q-r)/2;if(x>z[k]||k==0&&x>-1e20){if(x>z[k]){k++;v[k]=q;z[k]=x;z[k+1]=1e20;break}}}while(--k>-1);if(k<0)k=0}for(let q=0,k=0;q<n;q++){while(z[k+1]<q)k++;const r=v[k],d=q-r;g[o+q*s]=f[r]+d*d}};
 const go=new Float64Array(w*h),gi=new Float64Array(w*h);return(d,ch,out)=>{for(let i=0;i<w*h;i++){const a=d[i*4+ch]/255;go[i]=a>=1?0:a<=0?1e20:Math.max(0,.5-a)**2;gi[i]=a>=1?1e20:a<=0?0:Math.max(0,a-.5)**2}for(const g of[go,gi]){for(let x=0;x<w;x++)e1(g,x,w,h);for(let y=0;y<h;y++)e1(g,y*w,1,w)}for(let i=0;i<w*h;i++)out[i]=Math.sqrt(gi[i])-Math.sqrt(go[i]);return out}};
// қозғалатын аймақ
const DZ0=-.55,DZ1=.98,DY0=-2.36,DY1=.10,DS=.0036,DW=Math.round((DZ1-DZ0)/DS),DH=Math.round((DY1-DY0)/DS);
const TG=[[.715,-.665],[.62,-.578],[.48,-.545],[.33,-.553],[.205,-.605],[.128,-.70],[.108,-.80],[.132,-.885],[.19,-.925],[.35,-.93],[.52,-.92],[.60,-.86],[.645,-.76]];
const TP=[[.715,-.60],[.62,-.522],[.48,-.503],[.33,-.500],[.170,-.545],[.045,-.66],[-.015,-.80],[.05,-.90],[.19,-.915],[.35,-.92],[.52,-.92],[.60,-.86],[.645,-.74]];   // таңдай мен артқа басылған
const TI=[[.715,-.66],[.63,-.60],[.52,-.60],[.40,-.63],[.24,-.60],[.128,-.66],[.095,-.78],[.13,-.885],[.19,-.925],[.35,-.93],[.52,-.92],[.60,-.86],[.645,-.76]];   // түйір жатқан ойық
const TB=[[.715,-.665],[.62,-.578],[.48,-.545],[.34,-.550],[.235,-.580],[.185,-.62],[.175,-.66],[.19,-.70],[.23,-.72],[.35,-.79],[.52,-.86],[.60,-.84],[.645,-.76]];   // сәби
const PA=[[.32,-.418],[.20,-.430],[.115,-.485],[.068,-.575],[.050,-.685],[.060,-.718],[.078,-.690],[.100,-.595],[.150,-.532],[.22,-.494],[.32,-.482]],PR=[[.32,-.418],[.20,-.395],[.10,-.362],[.02,-.365],[-.035,-.425],[-.030,-.500],[.005,-.480],[.055,-.452],[.12,-.452],[.22,-.476],[.32,-.482]];
const NAS=[[.16,-.06],[.28,-.0],[.40,.03],[.60,.02],[.70,-.06],[.80,-.18],[.90,-.29],[.955,-.36],[.945,-.43],[.90,-.415],[.75,-.405],[.5,-.405],[.30,-.405],[.16,-.41]];
const PHX=[[.18,-.05],[.09,-.11],[.01,-.19],[-.022,-.30],[-.024,-.50],[-.028,-.70],[-.046,-.90],[-.066,-1.06],[-.076,-1.14],[-.055,-1.17],[-.032,-1.10],[.02,-1.04],[.10,-1.02],[.148,-.96],[.165,-.90],[.20,-.86],[.24,-.70],[.24,-.50],[.24,-.38]];
const MO=[[.80,-.605],[.765,-.545],[.60,-.502],[.30,-.494],[.10,-.50],[.02,-.60],[.05,-.80],[.20,-.88],[.50,-.80],[.70,-.76],[.765,-.685]];
const LX=[[.055,-.985],[.128,-.965],[.142,-1.06],[.128,-1.16],[.112,-1.22],[.098,-1.30],[.088,-1.38],[.064,-1.52],[.004,-1.80],[-.052,-2.10],[-.095,-2.42],[-.225,-2.42],[-.178,-2.10],[-.118,-1.80],[-.052,-1.52],[-.020,-1.36],[-.006,-1.24],[.000,-1.15],[.012,-1.07],[.022,-1.02]];
const ES=[[-.052,-1.10],[-.066,-1.17],[-.078,-1.30],[-.108,-1.50],[-.178,-1.80],[-.250,-2.10],[-.312,-2.42]];
// түйір жолы (k 0…1)
const BP=[[.50,-.548],[.36,-.545],[.22,-.565],[.10,-.63],[.035,-.74],[.005,-.87],[-.020,-1.00],[-.050,-1.10],[-.070,-1.22],[-.095,-1.42],[-.150,-1.70],[-.225,-2.00],[-.31,-2.40]];
const BW=[[.50,-.548],[.36,-.545],[.22,-.565],[.10,-.63],[.045,-.74],[.030,-.87],[.050,-1.00],[.060,-1.10],[.062,-1.17],[.060,-1.19]];
const crv=(P,cz=false)=>new THREE.CatmullRomCurve3(P.map(p=>V(p[0],p[1],0)),cz,'centripetal');const BC=crv(BP),BX=crv(BW);
export async function throat(){
 const M=await(await fetch('/models/throat.json')).json(),SB=new Float32Array(await(await fetch('/models/throat.bin')).arrayBuffer()),hf=(a,w,h)=>{const t=new THREE.DataTexture(a,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t},TH=THREE.DataUtils.toHalfFloat;
 const st=new Uint16Array(SB.length);for(let i=0;i<SB.length;i++)st[i]=TH(SB[i]);const TS=hf(st,M.w,M.h);
 const A1=new Uint16Array(DW*DH*4),A2=new Uint16Array(DW*DH*4),T1=hf(A1,DW,DH),T2=hf(A2,DW,DH),ed=EDT(DW,DH),L=[...Array(6)].map(()=>new Float32Array(DW*DH)),hh=new Float32Array(DW*DH),tmp=new Float32Array(DW*DH);
 const cs=[0,1].map(()=>{const c=document.createElement('canvas');c.width=DW;c.height=DH;return c.getContext('2d',{willReadFrequently:true})});
 const X=z=>(z-DZ0)/DS,Y=y=>(DY1-y)/DS;
 const U={tS:{value:TS},tA:{value:T1},tB:{value:T2},uT:{value:0},uC:{value:0},uBaby:{value:0},uMv:{value:V(0,0,0)},uW:{value:new THREE.Vector4(1,0,0,0)},uDim:{value:1},uA:{value:1},uGE:{value:0},uGC:{value:0},uGT:{value:0},uGO:{value:0},uGA:{value:0},uGL:{value:0},uGS:{value:0},uBc:{value:new THREE.Color('#c9781c')},uFade:{value:0},uFoc:{value:0}};
 const S0=`uniform sampler2D tS,tA,tB;const vec2 sa=vec2(${M.z0},${M.y0}),sb=vec2(${(M.z1-M.z0)},${(M.y1-M.y0).toFixed(3)}),da=vec2(${DZ0},${DY0}),db=vec2(${(DZ1-DZ0).toFixed(3)},${(DY1-DY0).toFixed(3)});
 vec4 A(vec2 q){vec2 u=(q-da)/db;return(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?vec4(0.,-.3,-.3,-.3):texture2D(tA,u);}vec4 B(vec2 q){vec2 u=(q-da)/db;return(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?vec4(-.3):texture2D(tB,u);}vec4 St(vec2 q){return texture2D(tS,(q-sa)/sb);}`;
 const vs=`uniform float uBaby;varying vec2 q;varying vec3 vW;varying float vh;${S0}
 vec2 baby(vec2 p){float y=p.y,z=p.x;float t=smoothstep(.15,-1.05,y);float Y=y>.15?.15+(y-.15)*1.02:.15+(y-.15)*(.64-.10*smoothstep(-1.,-1.6,y));float Z=z*mix(1.04,.80,t)+.09*exp(-pow((y-.50)/.42,2.))*step(0.,z)*z-.45*max(0.,z-.84)*smoothstep(.1,-.1,y);return mix(p,vec2(Z,Y)*.98,uBaby);}
 void main(){q=position.zy;vh=A(q).x;vec2 b=baby(q);vec4 w=modelMatrix*vec4(-vh,b.y,b.x,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const fs=`precision highp float;uniform float uT,uC,uDim,uA,uGE,uGC,uGT,uGO,uGA,uGL,uGS,uFade,uFoc;uniform vec3 uMv,uBc;varying vec2 q;varying vec3 vW;varying float vh;${S0}${NO}
 void main(){vec4 s=St(q),a=A(q),b=B(q);if(s.x<0.)discard;vec3 v=normalize(cameraPosition-vW),P=vec3(vh,q.y,q.x),al,c,n;
 float dl=a.y,dt=a.z,dc=a.w,db_=b.x,de=b.y,co=b.z,hy=b.w,al_=uA;
 float e=.0036;vec2 gr=vec2(A(q+vec2(e,0.)).x-A(q-vec2(e,0.)).x,A(q+vec2(0.,e)).x-A(q-vec2(0.,e)).x)/(2.*e);
 float l_=smoothstep(-.0012,.0012,dl);
 // --- кесінді бет
 float f1=fb(vec3(q*9.,1.)),f2=ns(vec3(q*70.,2.));
 vec3 mus=mix(vec3(.36,.075,.065),vec3(.50,.135,.11),f1);float fi=ns(vec3(q.x*26.+q.y*8.,q.y*150.+f1*12.,3.));mus=mix(mus,vec3(.62,.30,.24),.35*smoothstep(.6,.9,fi));
 vec3 fat=mix(vec3(.72,.50,.24),vec3(.80,.62,.36),ns(vec3(q*60.,5.)))*(.82+.3*smoothstep(.3,.6,ns(vec3(q*110.,8.))));
 al=mix(mus,fat,smoothstep(.055,.040,s.x+.012*(f1-.5)));al=mix(al,vec3(.62,.36,.27),smoothstep(.017,.013,s.x));
 if(q.y>-.44&&q.x>.10&&q.y<.4)al=mix(al,mix(vec3(.50,.17,.14),vec3(.66,.40,.32),f2),.6);
 // тіл бұлшықеті: желпуіш
 if(dt>0.){vec2 o=q-vec2(.56,-.90);float an=atan(o.y,o.x);float f=ns(vec3(an*46.,length(o)*7.,1.)),g2=ns(vec3(an*120.,length(o)*9.,4.));al=mix(vec3(.46,.10,.09),vec3(.66,.24,.20),f*.7+g2*.3);al=mix(al,vec3(.74,.42,.34),smoothstep(.016,.004,dt)*.8);}
 // ми
 float br=max(s.z,-.3),sk=s.y;
 if(s.y<0.&&q.y>-.56)al=mix(al,vec3(.30,.13,.15),smoothstep(-.055,-.050,max(s.z,q.y>-.34?s.w:s.w-.03)));
 if(s.z>0.){al=mix(vec3(.62,.47,.43),vec3(.50,.33,.31),smoothstep(.020,.012,s.z));al*=.9+.2*f2;al=mix(al,vec3(.35,.13,.13),smoothstep(.004,.0,s.z));}
 if(s.w>0.){al=mix(vec3(.70,.60,.42),vec3(.60,.46,.33),smoothstep(.022,.010,s.w));if(q.x<-.33&&q.y>-.31&&q.y<.21){float t=abs(ns(vec3(q*26.,9.))-.5);al=mix(vec3(.62,.42,.36),vec3(.80,.72,.60),smoothstep(.10,.02,t));}al=mix(al,vec3(.30,.12,.11),smoothstep(.005,.0,s.w));}
 // сүйек
 if(sk>0.){float sp=ns(vec3(q*95.,4.)),cor=smoothstep(.013,.007,sk);al=mix(mix(vec3(.40,.16,.11),vec3(.74,.60,.42),smoothstep(.30,.55,sp)),vec3(.82,.74,.58),cor);if(q.y>-.72&&q.y<-.52&&q.x>.72)al=vec3(.88,.85,.76);}
 else if(sk>-.014&&q.x<-.05&&q.x>-.6&&q.y<-.6&&s.w<0.)al=mix(al,vec3(.70,.66,.60),.55);
 if(hy>0.){float sp=ns(vec3(q*110.,4.));al=mix(mix(vec3(.42,.18,.12),vec3(.74,.60,.42),smoothstep(.3,.55,sp)),vec3(.84,.76,.60),smoothstep(.012,.006,hy));}
 if(dc>0.&&hy<=0.)al=mix(vec3(.62,.68,.70),vec3(.78,.80,.78),smoothstep(0.,.012,dc)*.7+.3*f2);
 // шырышты жиек
 float rim=smoothstep(.013,.009,-dl);if(sk<=0.&&dc<=0.)al=mix(al,vec3(.78,.32,.29),rim);
 n=normalize(vec3(1.,(f2-.5)*.16+(fi-.5)*.14,(f1-.5)*.18));c=lit(al*al*.80+al*.24,n,v,.5);c*=mix(1.,.62,smoothstep(.006,.0,-dl)*.0);
 // --- қуыс ішіндегі шырышты қабат
 vec2 qm=q-uMv.xy*smoothstep(-2.2,-1.35,q.y);
 vec3 mu=mix(vec3(.62,.20,.18),vec3(.44,.10,.10),fb(P*15.));float ve=1.-abs(ns(P*vec3(22.,20.,26.)+fb(P*8.)*2.)*2.-1.);mu=mix(mu,vec3(.34,.03,.05),pow(ve,12.)*.55);
 float tr=smoothstep(-1.40,-1.46,qm.y)*step(-.02,qm.x-mix(-.02,-.20,smoothstep(-1.4,-2.3,qm.y))+.01);mu=mix(mu,mix(vec3(.52,.17,.15),vec3(.76,.55,.48),.5+.5*sin(qm.y*105.+qm.x*22.)),tr*.75);
 mu=mix(mu,vec3(.92,.86,.80),co*.92);
 vec3 bu=vec3(ns(P*70.),ns(P*70.+5.),ns(P*70.+9.))-.5;vec3 m=normalize(vec3(1.,gr.y,gr.x)*vec3(1.,1.,1.)+bu*.16);vec3 cm=lit(mu*.80,m,v,1.)*mix(1.,.30,smoothstep(.02,.17,vh))*(.45+.55*smoothstep(0.,.030,dl));
 c=mix(c,cm,l_);
 // түйір
 if(db_>-.004){float r=smoothstep(-.0015,.0015,db_);vec3 N=normalize(vec3(.35+db_*14.,(B(q+vec2(0.,e)).x-B(q-vec2(0.,e)).x)/(2.*e)*-1.,(B(q+vec2(e,0.)).x-B(q-vec2(e,0.)).x)/(2.*e)*-1.));vec3 L=normalize(vec3(.75,.75,.45));vec3 ba=uBc*(.55+.75*max(dot(N,L),0.));ba+=vec3(1.)*pow(max(dot(N,normalize(L+v)),0.),50.)*.9+uBc*.25;c=mix(c,ba,r);}
 // жарықтандыру (атау айтылғанда)
 float pu=.75+.25*sin(uT*6.);vec3 Y=vec3(1.,.72,.12),R_=vec3(1.,.22,.12),Bl=vec3(.20,.62,1.),G_=vec3(1.,.70,.25);
 c+=Y*uGE*pu*(1.-smoothstep(-.003,.001,db_))*(smoothstep(-.004,.004,de)*.75+smoothstep(-.050,.0,de)*.22);c+=vec3(1.,.95,.8)*uGC*pu*co*.55;
 float isT=l_*step(-1.03,-0.)*smoothstep(-1.12,-1.26,qm.y)*tr+l_*smoothstep(-1.12,-1.20,qm.y)*step(-.045-.17*smoothstep(-1.35,-2.3,q.y),qm.x)*(1.-tr);c=mix(c,c*vec3(.35,.75,1.25)+vec3(.02,.14,.34),uGT*pu*isT*.62);
 float isO=smoothstep(-.030,-.002,b.y-9.);float eo=smoothstep(-.026,.0,co-9.);
 float es=smoothstep(.034,.012,abs(q.x-(-.066-.10*smoothstep(-1.17,-1.62,q.y)-.17*smoothstep(-1.55,-2.4,q.y))))*smoothstep(-1.06,-1.16,q.y);c+=G_*uGO*pu*es*.55;
 float ph=l_*smoothstep(-1.10,-1.0,q.y)*smoothstep(-.42,-.52,q.y)*smoothstep(.20,.07,q.x);c+=vec3(1.,.45,.30)*uGA*pu*ph*.35;
 c+=Y*uGS*pu*smoothstep(0.,.02,s.w)*step(-.62,q.y)*step(q.y,.08)*step(-.40+.28*smoothstep(-.5,.0,q.y),q.x)*.75;
 vec2 lq=(qm-vec2(.065,-1.19))/vec2(.17,.20);float lr=exp(-dot(lq,lq)*1.6);c=mix(c,c*vec3(.45,.95,1.35)+vec3(.0,.10,.20),uGL*pu*lr*.85);
 c*=mix(1.,.38+.62*exp(-dot((q-vec2(.05,-.95))*vec2(1.35,.95),(q-vec2(.05,-.95))*vec2(1.35,.95))*2.2),uFoc);
 al_*=mix(1.,smoothstep(-2.34,-2.05,q.y),uFade);al_*=smoothstep(0.,.004,s.x);c*=uDim;gl_FragColor=vec4(pow(aces(c),vec3(1./2.2)),al_);}`;
 // тор: қозғалатын аймақ тығыз
 const ax=(a,b,c,d,n1,n2,n3)=>{const o=[];for(let i=0;i<n1;i++)o.push(mix(a,b,i/n1));for(let i=0;i<n2;i++)o.push(mix(b,c,i/n2));for(let i=0;i<=n3;i++)o.push(mix(c,d,i/n3));return o},gz=ax(M.z0,-.34,.97,M.z1,24,330,10),gy=ax(M.y0,-2.3,.06,M.y1,2,520,40),PS=new Float32Array(gz.length*gy.length*3),IX=[];
 gy.forEach((y,j)=>gz.forEach((z,i)=>{const o=(j*gz.length+i);PS[o*3+1]=y;PS[o*3+2]=z;if(i<gz.length-1&&j<gy.length-1)IX.push(o,o+1,o+gz.length,o+1,o+gz.length+1,o+gz.length)}));
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(PS,3));G.setIndex(IX);const mesh=new THREE.Mesh(G,new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:U,side:THREE.DoubleSide,transparent:true}));mesh.frustumCulled=false;const g=new THREE.Group();g.add(mesh);
 // жұтыну фазалары
 const S=k=>({tong:ss(.06,.26,k)*(1-ss(.62,.88,k)),dent:1-ss(.02,.20,k),pal:ss(.08,.24,k)*(1-ss(.66,.86,k)),lar:ss(.20,.42,k)*(1-ss(.70,.96,k)),epi:ss(.26,.44,k)*(1-ss(.70,.90,k)),cord:ss(.16,.32,k)*(1-ss(.74,.92,k)),bol:ss(.10,1,k)*.0+cl((k-.12)/.80)});
 let mvv=[0,0];const we=y=>ss(-2.25,-1.35,y),mv=p=>[p[0]+mvv[0]*we(p[1]),p[1]+mvv[1]*we(p[1])];
 const poly=(c,P,op='source-over',n=140)=>{const q=crv(P,true).getPoints(n);c.globalCompositeOperation=op;c.beginPath();q.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p.x),Y(p.y)));c.closePath();c.fill()};
 const strk=(c,P,w,op='source-over')=>{c.globalCompositeOperation=op;c.lineCap=c.lineJoin='round';c.lineWidth=w/DS;c.beginPath();P.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));c.stroke()};
 // арналарды жеке бояу: екі канвас × RGB
 const paint=(i,ch,f)=>{const c=K_tmp;c.globalCompositeOperation='source-over';c.clearRect(0,0,DW,DH);c.fillStyle=c.strokeStyle='#fff';f(c);const d=c.getImageData(0,0,DW,DH).data;return d};
 const K_tmp=cs[0];const blur=(a,r,n=2)=>{for(let q=0;q<n;q++){for(let y=0;y<DH;y++){let s=0;const o=y*DW;for(let x=-r;x<=r;x++)s+=a[o+cl(x,0,DW-1)];for(let x=0;x<DW;x++){tmp[o+x]=s/(2*r+1);s+=a[o+Math.min(DW-1,x+r+1)]-a[o+Math.max(0,x-r)]}}for(let x=0;x<DW;x++){let s=0;for(let y=-r;y<=r;y++)s+=tmp[cl(y,0,DH-1)*DW+x];for(let y=0;y<DH;y++){a[y*DW+x]=s/(2*r+1);s+=tmp[Math.min(DH-1,y+r+1)*DW+x]-tmp[Math.max(0,y-r)*DW+x]}}}};
 let last='';
 const pose=(o={})=>{const f=S(o.k??0),q={...f,baby:0,bol:-1,bs:1,t:0,drop:null,...o};U.uT.value=q.t;U.uBaby.value=q.baby;U.uC.value=q.cord;for(const n of['uGE','uGC','uGT','uGO','uGA','uGL','uGS','uFoc'])U[n].value=q[n]??0;U.uFade.value=q.fade??1;U.uDim.value=q.dim??1;
  way=q.way??0;const key=JSON.stringify([way,q.tong,q.dent,q.pal,q.lar,q.epi,q.cord,q.bol,q.bs,q.baby,q.drop]);mvv=[.030*q.lar+.015*q.baby,.175*q.lar*(1-.6*q.baby)+.27*q.baby];U.uMv.value.set(mvv[0],mvv[1],0);if(key==last)return q;last=key;
  // epiglottis орта сызығы
  const E=[];{let p=mv([.146,-1.085]);const n=14,l=.262/n;for(let i=0;i<=n;i++){E.push([...p]);const u=i/n,a=(mix(17+8*Math.sin(u*3)-14*u,46+92*ss(0,.8,u),q.epi))*Math.PI/180;p=[p[0]-Math.sin(a)*l,p[1]+Math.cos(a)*l]}}
  const T0=mp(mp(mp(TG,TB,q.baby),TI,q.bol>=0&&q.bol<.2?q.dent*(1-q.baby):0),mp(TP,TB,q.baby*.8),q.tong*(q.baby?.5:1)),PL=mp(PA,PR,q.pal),bp=q.bol>=0?at(q.bol):null,br=q.bol>=0?(.043-.010*ss(.28,.45,q.bol))*q.bs*ss(-.01,.02,q.bol):0;
  const blob=(c,x)=>{if(!bp||br<=0)return;const n=36,le=mix(.030,.085,ss(.15,.45,q.bol));for(let i=0;i<=n;i++){const u=i/n*2-1,p=at(cl(q.bol+u*le)),r=(br+x)*Math.sqrt(Math.max(.01,1-u*u));c.beginPath();c.arc(X(p[0]),Y(p[1]),Math.max(.1,r/DS),0,7);c.fill()}};
  const eg=(c,w,op)=>{c.globalCompositeOperation=op;for(let i=0;i<E.length-1;i++){const u=i/(E.length-1),r=w*(.62+.55*Math.sin(Math.PI*Math.min(1,u*.9+.08)));c.lineCap='round';c.lineWidth=2*r/DS;c.beginPath();c.moveTo(X(E[i][0]),Y(E[i][1]));c.lineTo(X(E[i+1][0]),Y(E[i+1][1]));c.stroke()}};
  const T=T0.map((p,i)=>{const w=[0,0,0,0,0,0,.05,.55,.75,.45,.15,0,0][i]*(1-q.baby);return[p[0]+mvv[0]*w,p[1]+mvv[1]*w]});const LXm=LX.map(mv),PHm=PHX.map((p,i)=>i>=8&&i<=14?mv(p).map((v,j)=>j?Math.min(v,p[1]+.24+.1*q.baby):v):p);
  let d=paint(0,0,c=>{poly(c,NAS);poly(c,PHm);poly(c,MO);poly(c,LXm);strk(c,ES.map((p,i)=>i<4?mv(p):p),.011);poly(c,T,'destination-out');poly(c,PL,'destination-out');c.globalCompositeOperation='source-over';blob(c,.004);eg(c,.0175,'destination-out');c.globalCompositeOperation='source-over';blob(c,.001)});ed(d,3,L[0]);
  ed(paint(0,0,c=>poly(c,T)),3,L[1]);
  ed(paint(0,0,c=>{eg(c,.0095,'source-over');poly(c,[[.225,-1.075],[.232,-1.10],[.165,-1.255],[.142,-1.262],[.150,-1.22],[.205,-1.085]].map(mv));poly(c,[[.128,-1.295],[.133,-1.325],[.118,-1.350],[.108,-1.335],[.113,-1.300]].map(mv));poly(c,[[-.020,-1.185],[-.036,-1.19],[-.050,-1.25],[-.047,-1.31],[-.034,-1.32],[-.026,-1.26]].map(mv));poly(c,[[-.006,-1.085],[-.020,-1.095],[-.026,-1.15],[-.014,-1.17],[-.010,-1.13]].map(mv));
   const F=crv(LX.slice(5,11).map(p=>[p[0]+.021,p[1]]));for(let i=1;i<24;i++){const a=F.getPointAt(i/24-.012),b=F.getPointAt(i/24+.010);strk(c,[mv([a.x,a.y]),mv([b.x,b.y])],.016)}}),3,L[2]);
  ed(paint(0,0,c=>blob(c,0)),3,L[3]);ed(paint(0,0,c=>eg(c,.0175,'source-over')),3,L[4]);
  ed(paint(0,0,c=>poly(c,[[.262,-.905],[.285,-.925],[.288,-.965],[.268,-.99],[.250,-.965],[.248,-.925]].map(p=>[p[0]+mvv[0],p[1]+mvv[1]*(1-.45*q.baby)]))),3,L[5]);
  // биіктік: түтік пішіні + байлам
  for(let i=0;i<hh.length;i++){const x=Math.max(0,L[0][i]*DS);hh[i]=x<=0?0:Math.sqrt(Math.max(0,.21*Math.min(x,.085)-Math.min(x,.085)**2*1.05))*1.18}blur(hh,3);
  const cy=-1.205,o4=(i,j)=>((DH-1-j)*DW+i)*4;
  for(let j=0;j<DH;j++)for(let i=0;i<DW;i++){const n=j*DW+i,m=o4(i,j),z=DZ0+(i+.5)*DS,y=DY1-(j+.5)*DS;let hv=Math.max(0,hh[n]),co=0;const w=we(y),ym=y-mvv[1]*w,zm=z-mvv[0]*w,sd=L[0][n]*DS;hv*=ss(-.002,.010,sd);
   if(ym>-1.30&&ym<-1.08&&zm>-.05&&zm<.18&&sd>-.004){const cv=Math.exp(-(((ym-cy-(zm-.05)*.10)/.0155)**2)*1.0),fv=Math.exp(-(((ym+1.150-(zm-.05)*.10)/.018)**2)),vt=Math.exp(-(((ym+1.178)/.010)**2));co=ss(.35,.8,cv)*ss(-.004,.003,sd);hv=mix(hv,mix(.030,.0015,q.cord),cv);hv=mix(hv,mix(.050,.012,q.cord),fv*.85);hv+=.025*vt*(1-q.cord*.5)}
   // мұрын қалқандары
   if(y>-.42&&z>.18&&z<.86&&sd>0){for(const[c0,w0,a0,b0]of[[-.31,.055,.28,.78],[-.17,.045,.25,.70],[-.05,.032,.23,.60]]){const e=Math.sqrt(Math.max(0,1-((y-c0-.02*Math.sin(z*7))/w0)**2))*ss(a0,a0+.10,z)*(1-ss(b0-.12,b0,z));hv=mix(hv,.045,e*.85)}}
   if(L[3][n]>0)hv*=.25;
   A1[m]=TH(hv);A1[m+1]=TH(cl(sd,-.3,.3));A1[m+2]=TH(cl(L[1][n]*DS,-.3,.3));A1[m+3]=TH(cl(L[2][n]*DS,-.3,.3));A2[m]=TH(cl(L[3][n]*DS,-.3,.3));A2[m+1]=TH(cl(L[4][n]*DS,-.3,.3));A2[m+2]=TH(co);A2[m+3]=TH(cl(L[5][n]*DS,-.3,.3))}
  T1.needsUpdate=T2.needsUpdate=true;K.E=E;return q};
 let way=0;const at=k=>{const p=(way?BX:BC).getPointAt(cl(k));const w=(1-ss(-.9,-.75,p.y))*(1-ss(-1.2,-1.5,p.y));return[p.x+mvv[0]*w*.0,p.y]};
 const babyW=([z,y],k)=>{const t=1-ss(-1.05,.15,y),Yb=y>.15?.15+(y-.15)*1.02:.15+(y-.15)*(.64-.10*(1-ss(-1.6,-1.0,y))),Z=z*mix(1.04,.80,t)+(z>0?.09*Math.exp(-(((y-.50)/.42)**2))*z:0)-.45*Math.max(0,z-.84)*ss(.1,-.1,y);return[mix(z,Z*.98,k),mix(y,Yb*.98,k)]};
 const K={g,mesh,U,pose,S,at,mv,babyW,E:[],p3:(p,x=.01)=>V(x,p[1],p[0])};return K}
// --- көмейге жоғарыдан: V-саңылау. pose({c жабылу 0…1, e қақпақша, t, vib})
export function glottis(){const U={uT:{value:0},uC:{value:0},uE:{value:0},uV:{value:0},uAs:{value:1080/1920}};const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`precision highp float;uniform float uT,uC,uE,uV,uAs;varying vec2 u;${NO}
 float el(vec2 p,vec2 c,vec2 r){return(length((p-c)/r)-1.)*min(r.x,r.y);}
 // биіктік (жоғары — камераға жақын), z=материал: 1 — байлам
 vec2 H(vec2 p){float ax=abs(p.x);float wall=length(p*vec2(1.,.80)-vec2(0.,-.03));float hh=-1.15+1.5*smoothstep(.34,.95,wall);float mt=0.;
  float k=clamp((p.y+.42)/.86,0.,1.);float op=(1.-uC)*.235*pow(1.-k,.85)+.004;op+=.006*uV*sin(uT*70.+p.y*9.);
  float cw=.20*sqrt(max(0.,1.-pow((p.y-.0)/.47,2.)));float d=ax-op;if(p.y>-.47&&p.y<.47){float x=d/max(cw,.01);float c=d>0.?(1.-pow(abs(clamp(x,0.,1.)*2.-.75),2.6)):0.;if(d>0.&&x<1.){float hc=-.62+.10*max(c,-.3);if(hc>hh){hh=hc;mt=1.;}}else if(d<=0.)hh=-2.2;}
  float ff=(1.-uC*.55)*.30*pow(1.-k,.35)+.16;float f=ax-ff+.10*k;float hf_=-.58+.34*sqrt(max(0.,1.-pow(1.-clamp(f/.16,0.,1.),2.)));hf_=mix(hf_,-1.3,smoothstep(.12,.80,abs(p.y+.02)));if(f>0.&&hf_>hh){hh=hf_;mt=0.;}
  // шөміш тәрізді шеміршек төмпешіктері
  for(int i=0;i<2;i++){vec2 c=vec2((i==0?.10:.21)+(1.-uC)*(i==0?.12:.11),i==0?-.53:-.46);float r=i==0?.150:.125;float s=1.-pow(length(vec2(ax,p.y)-c)/r,2.);if(s>0.){float z=-.42+.26*sqrt(s);if(z>hh){hh=z;mt=.0;}}}
  // epiglottis
  float ew=mix(.56,.66,uE),xx=ax/ew;if(xx<1.){float ey=mix(.60,-.52,uE)-mix(.42,-.12,uE)*xx*xx,th=mix(.20,1.15,uE)*sqrt(1.-xx*xx);float g=(p.y-ey)/max(th,.001);if(g>0.&&g<1.){float dm=pow(max(0.,1.-pow(abs(g*2.-1.),2.4)),.5)*pow(1.-xx*xx,.35);float z=mix(-.75,mix(.12,.42,uE),dm)-.10*uE*exp(-p.x*p.x/.02);if(z>hh){hh=z;mt=2.;}}}
  return vec2(hh,mt);}
 void main(){vec2 p=vec2(u.x,u.y/uAs)*.86;p.y-=.0;vec2 h0=H(p);float e=.004;vec3 n=normalize(vec3(-(H(p+vec2(e,0.)).x-h0.x)/e,-(H(p+vec2(0.,e)).x-h0.x)/e,1.35));vec3 P=vec3(p,h0.x*.4);
 vec3 al=mix(vec3(.66,.22,.19),vec3(.47,.11,.10),fb(P*7.));float ve=1.-abs(ns(P*vec3(9.,10.,6.)+fb(P*4.)*2.)*2.-1.);al=mix(al,vec3(.36,.03,.05),pow(ve,13.)*.6);if(h0.y>.5&&h0.y<1.5)al=mix(vec3(.74,.66,.58),vec3(.62,.46,.40),ns(vec3(p.x*70.,p.y*9.,1.))*.6);if(h0.y>1.5)al=mix(al,vec3(.80,.50,.40),.45);
 if(h0.x<-2.){float r=length(p*vec2(1.6,1.)-vec2(0.,-.1));al=mix(vec3(.20,.05,.045),vec3(.42,.17,.14),.5+.5*sin(length(p+vec2(0.,.1))*70.))*smoothstep(.0,.5,r)*.6;n=vec3(0.,0.,1.);}
 vec3 bu=vec3(ns(P*42.),ns(P*42.+5.),0.)-.5;n=normalize(n+bu*.14);vec3 c=lit(al,n.zyx,vec3(1.,0.,0.),1.2);c*=mix(.30,1.,smoothstep(-1.3,.0,h0.x));c*=1.-.55*smoothstep(.65,1.7,length(p));gl_FragColor=vec4(pow(aces(c*1.15),vec3(1./2.2)),1.);}`}));m.frustumCulled=false;const s=new THREE.Scene();s.add(m);return{s,U,pose({c=0,e=0,t=0,vib=0}={}){U.uC.value=c;U.uE.value=e;U.uT.value=t;U.uV.value=vib}}}
