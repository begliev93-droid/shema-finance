// Бас (көзін қысатын) және құлақтың іші: дабыл жарғағы, балға/төс/үзеңгі, дабылды керетін бұлшықет (tensor tympani), иірім.
// head() бірлігі м×10, mid() бірлігі мм: +x сыртқа, +y жоғары, +z алға
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),rn=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const EYE=[.306,-.038,.500];
const NO=`float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.22;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;
const VS=`attribute vec2 e;uniform float uSq,uK,uTr,uT;uniform vec2 uNp;varying vec3 vP,vW,vN,vN0;varying vec2 vE;varying float vSq;
void main(){vec3 p=position,n=normal;vP=p;vE=e;vN0=normal;vSq=0.;
#ifdef HEAD
 for(int s=0;s<2;s++){float g=s==0?-1.:1.,k=s==0?uNp.x:uNp.y;vec3 q=(p-vec3(g*.135,-.345,.89))/vec3(.075,.075,.10);p.x-=g*.062*k*exp(-dot(q,q));}
 for(int s=0;s<2;s++){vec3 E=vec3(s==0?-${EYE[0]}:${EYE[0]},${EYE[1]},${EYE[2]});vec2 d=(p.xy-E.xy);float w=exp(-d.x*d.x/.075-d.y*d.y/.050)*smoothstep(.25,.45,p.z)*uSq;vSq=max(vSq,w);float y0=E.y-.018;p.y=y0+(p.y-y0)*(1.-.80*w);p.z+=.030*w*smoothstep(.02,.12,abs(d.y))-.008*w;p.x+=-sign(E.x)*.022*w*smoothstep(0.,.2,d.y);}
#endif
#if KIND==2
 float q=sin(3.1416*clamp(e.x,0.,1.));p+=n*(.30*uK*q+uK*uTr*.09*sin(e.x*42.-uT*60.)*q);
#endif
#if KIND==8
 p.x-=.30*uK*e.x+uK*uTr*.05*sin(uT*75.)*e.x;
#endif
#if KIND==3
 p.x-=(1.05*uK+uTr*.16*sin(uT*75.))*(1.-e.x)*(1.-.25*e.x);p.x+=uTr*.07*sin(e.x*15.-uT*58.)*e.x*(1.-e.x)*4.;
#endif
 vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`precision highp float;uniform vec3 cA,cB,cC,uGc,uFl;uniform float uGl,uA,uDim,uX,uT,uSq,uK,uTr,uCut,uWv,uCz,uCx;varying vec3 vP,vW,vN,vN0;varying vec2 vE;varying float vSq;${NO}
float skH(vec3 p){float H=(1.-abs(ns(p*70.)*2.-1.))*.0011+(ns(p*150.)-.5)*.0009+(fb(p*24.)-.5)*.0030;
#ifdef HEAD
 for(int s=0;s<2;s++){float sg=s==0?-1.:1.;vec2 o=p.xy-vec2(sg*.445,-.045);o.x*=sg;float r=length(o),a=atan(o.y,o.x+.02);H-=uSq*.0075*pow(.5+.5*cos(a*15.+ns(p*9.)*2.2),5.)*smoothstep(.02,.07,r)*exp(-r*r/.022)*step(-.01,o.x);
  vec2 q=p.xy-vec2(sg*.30,-.10);H-=uSq*.0050*pow(.5+.5*cos(q.y*120.+q.x*q.x*80.),5.)*exp(-q.x*q.x/.02-(q.y+.01)*(q.y+.01)/.0025);
  float v=(p.x-sg*.045)*(1.+.8*(p.y-.12));H-=uSq*.0080*exp(-v*v/.00012)*exp(-pow((p.y-.12)/.09,2.));}
 H-=uSq*.0050*pow(.5+.5*cos((p.y+.02*abs(p.x))*75.),6.)*.35*exp(-p.x*p.x/.012-pow((p.y-.0)/.05,2.));
#endif
 return H;}
vec3 lit(vec3 al,vec3 n,vec3 v,float wet,float sss){vec3 L=normalize(vec3(.50,.72,.55)),L2=normalize(vec3(-.85,.10,-.45)),L3=normalize(vec3(-.5,-.3,.8));
#ifdef MID
 L=normalize(L+v*1.1);
#elif KIND==0||KIND==10||KIND==6
 L=normalize(L+v*.45);
#endif
 float d=dot(n,L);vec3 df=vec3(max((d+sss)/(1.+sss),0.),max((d+sss*.45)/(1.+sss*.45),0.),max((d+sss*.3)/(1.+sss*.3),0.));
 vec3 c=al*(df*vec3(1.55,1.46,1.36)+vec3(.10,.13,.18)*(.7+.5*n.y)+max(dot(n,L3),0.)*vec3(.20,.19,.20));vec3 H=normalize(L+v);c+=vec3(1.,.96,.9)*(pow(max(dot(n,H),0.),80.)*.75+pow(max(dot(n,H),0.),14.)*.11)*wet;c+=vec3(.35,.60,.95)*(pow(max(dot(n,L2),0.),1.5)*.28*al*2.+pow(1.-max(dot(n,v),0.),3.)*.30*max(dot(n,L2)+.4,0.));return c+al*uFl;}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);bool in_=dot(n,v)<0.;if(in_)n=-n;vec3 p=vP,al=cA,c;float a=uA,fr=1.-max(dot(n,v),0.);if(vW.x>uCx)discard;
#if KIND==0
 if(uX>0.){float f=pow(fr,2.0);c=mix(vec3(.05,.16,.32),vec3(.45,.78,1.),f);gl_FragColor=vec4(c*uDim,clamp((f*.75+.03)*uX,0.,1.));return;}
 float E=.0035,h0=skH(p);vec3 g=(vec3(skH(p+vec3(E,0,0)),skH(p+vec3(0,E,0)),skH(p+vec3(0,0,E)))-h0)/E,n0=normalize(vN0);g-=n0*dot(g,n0);n=normalize(n-mat3(1.)*g*(in_?0.:mix(.22,.85,smoothstep(1.5,5.5,distance(cameraPosition,vW)))));
 al=mix(cA,cB,fb(p*9.)*.8);al=mix(al,cC,.55*smoothstep(.55,.8,fb(p*3.+4.)));
#ifdef HEAD
 float ck=exp(-pow((abs(p.x)-.38)/.17,2.)-pow((p.y+.24)/.14,2.))*step(.2,p.z),no=exp(-p.x*p.x/.012-pow((p.y+.24)/.09,2.))*step(.7,p.z);al=mix(al,cC*vec3(1.,.82,.80),.45*ck+.45*no+.35*vSq);
 float lp=smoothstep(.020,.004,vE.x);{vec2 q=vec2(abs(p.x)-.060-(.94-p.z)*.10,(p.z-.945))/vec2(.022,.042);al*=mix(vec3(1.),vec3(.10,.05,.045),smoothstep(1.15,.62,length(q))*step(p.y,-.33)*smoothstep(-.05,-.45,vN0.y));}float br=smoothstep(.034,.006,vE.y),hs=ns(vec3(p.x*(150.)+p.y*60.*sign(p.x),p.y*70.-abs(p.x)*40.,p.z*20.));al=mix(al,vec3(.045,.027,.018),smoothstep(.62-br*.62,.80-br*.50,hs)*smoothstep(0.,.35,br)*.93);al=mix(al,vec3(.42,.16,.14),lp*.75);float bd=smoothstep(-.42,-.55,p.y+.10*abs(p.x)*2.)*smoothstep(.0,.25,p.z)*(1.-lp);al*=1.-.20*bd*(.5+ns(p*120.));
 for(int s=0;s<2;s++){vec2 d=p.xy-vec2(s==0?-.306:.306,-.03);al*=1.-.30*exp(-d.x*d.x/.03-d.y*d.y/.012)*step(.3,p.z);}
#endif
 
#ifndef HEAD
 if(p.z>-.11&&p.y>-.205&&p.y<-.09)discard;
 al*=mix(.03,1.,smoothstep(.018,.075,length((p.yz-vec2(-.120,-.215))*vec2(1.,1.2))));
#else
 al*=mix(.03,1.,max(max(smoothstep(.018,.075,length((p.yz-vec2(-.120,-.215))*vec2(1.,1.2))),step(abs(p.x),.55)),smoothstep(-.215,-.185,p.z)));
#endif

 float cl=0.;
#ifdef HEAD
 float ml=p.y+.652-.35*p.x*p.x;al*=1.-.80*exp(-ml*ml/.00007)*smoothstep(.255,.17,abs(p.x))*step(.5,p.z);
 float ny=p.y+1.18+.10*exp(-p.x*p.x/.12)*step(0.,p.z)-.42*smoothstep(.45,1.1,abs(p.x));cl=smoothstep(.008,-.008,ny);if(cl>0.){float kn=.8+.3*sin(p.x*260.)*sin(p.y*260.)+.3*ns(p*40.);kn*=mix(1.5,1.,smoothstep(-.03,-.07,ny));al=mix(al,vec3(.020,.032,.058)*kn,cl);n=normalize(mix(n,normalize(n0*(dot(n0,v)<0.?-1.:1.)+(vec3(fb(p*5.),fb(p*5.+3.),fb(p*5.+6.))-.5)*.5),cl));}
#endif
 c=lit(al,n,v,.24*(1.-cl),.42);if(in_)c=al*.05;c+=al*vec3(1.,.28,.14)*pow(fr,2.5)*.16*(1.-cl);
#elif KIND==1
 float q=fb(p*1.5),po=ns(p*vec3(7.,3.5,7.));al=mix(cA,cB,q*.9);al=mix(al,cC,.5*smoothstep(.68,.9,po));vec3 b=vec3(ns(p*6.),ns(p*6.+5.),ns(p*6.+9.))-.5;c=lit(al,normalize(n+b*.22),v,.75,.28);float ve=1.-abs(ns(p*vec3(1.2,.8,1.2)+fb(p*.9)*1.6)*2.-1.);c=mix(c,c*vec3(.95,.42,.36),pow(ve,18.)*.65);
#elif KIND==2||KIND==8
 float an=vE.y*6.2832,x=vE.x;
#if KIND==2
 float t=smoothstep(.86,.98,x)+smoothstep(.07,.0,x)*.6;float L=x*24.8;
#else
 float t=1.;float L=x*5.;
#endif
 float w=an*7.+fb(vec3(cos(an)*2.,sin(an)*2.,L*.12))*5.;float f=.5+.5*sin(w*2.),f2=ns(vec3(cos(an)*16.,sin(an)*16.,L*.35)),f3=ns(vec3(cos(an)*40.,sin(an)*40.,L*.5));float ff=f*.25+f2*.45+f3*.40;float st=.5+.5*sin(L*52.+f2*4.);
 al=mix(cA*1.25,cB,ff);al*=.90+.14*st*(1.-t);al=mix(al,vec3(.72,.52,.44),.45*smoothstep(.70,.88,f2)*(1.-t));al=mix(al,cC*(.65+.6*ff),t);vec3 tg=normalize(cross(n,vec3(0.,1.,.01)));n=normalize(n+cross(n,tg)*(f2-.5)*.7+tg*(f3-.5)*.5);c=lit(al,n,v,.95,.3);
 float wv=pow(.5+.5*sin(L*1.5-uT*34.),6.)*uTr;c+=vec3(1.,.35,.10)*uK*(.10+wv*.65)*(1.-t);
#elif KIND==3
 float r=vE.x,an=vE.y*6.2832;vec3 L=normalize(vec3(.50,.72,.55));float ra=ns(vec3(cos(an)*22.,sin(an)*22.,r*2.)),ci=.5+.5*sin(r*70.);al=mix(cA,cB,ra*.6+ci*.12);float ve=1.-abs(ns(vec3(cos(an)*3.4,sin(an)*3.4,r*3.)+fb(p*.7)*1.2)*2.-1.);al=mix(al,vec3(.55,.10,.07),pow(ve,14.)*.55*smoothstep(.2,.9,r));al=mix(al,cC,smoothstep(.90,1.,r)*.7);
 n=normalize(n+(vec3(0.,ra,ci)-.5)*.10);c=lit(al,n,v,.9,.7);
 float cn=smoothstep(.17,.0,abs(vE.y-.60)*1.)*smoothstep(.02,.14,r)*(1.-smoothstep(.55,.85,r));c+=vec3(1.,.97,.9)*cn*.55*(in_?0.:1.);c+=vec3(1.,.45,.16)*uWv*pow(.5+.5*sin(r*16.-uT*24.),4.)*.5;a=uA*clamp(.50+.45*pow(fr,1.5)+.35*smoothstep(.85,1.,r)+cn*.4,0.,1.);
#elif KIND==4
 float q=fb(p*.8);al=mix(cA,cB,q);n=normalize(n+(vec3(ns(p*2.5),ns(p*2.5+4.),ns(p*2.5+8.))-.5)*.16);c=lit(al,n,v,.9,.5)+vec3(.30,.55,.85)*pow(fr,2.2)*.55;float r=distance(p,vec3(-7.5,1.8,-2.7));c+=vec3(1.,.55,.20)*uWv*pow(.5+.5*sin(r*1.7-uT*16.),6.)*.9;
#elif KIND==5
 if(p.y>uCut||p.z>uCz)discard;float q=fb(vec3(p.x*.5,p.yz*.7)),q2=ns(p*4.);al=mix(cA,cB,q);al=mix(al,vec3(.52,.16,.12),.45*smoothstep(.75,.95,1.-abs(ns(p*vec3(.5,1.,1.)+q)*2.-1.))*(1.-smoothstep(3.,14.,p.x)));al=mix(al,vec3(.45,.24,.05),smoothstep(.60,.80,ns(p*.62+3.))*smoothstep(9.,14.,p.x)*.75);vec3 b=vec3(q2,ns(p*4.+5.),ns(p*4.+9.))-.5;c=lit(al,normalize(n+b*.35),v,.65,.5);
#elif KIND==6
 float an=atan(p.x,p.z);if(vE.x<.10*ns(vec3(an*95.,p.y*3.,2.)))discard;float s=ns(vec3(an*70.,p.y*5.,length(p.xz)*9.)),s2=ns(vec3(an*190.,p.y*9.,3.));al=mix(cA,cB,s*.6+s2*.5)*(.55+.7*s2);n=normalize(n+vec3(s-.5,(s2-.5)*.5,s2-.5)*1.3);c=lit(al,n,v,.10,.1);
#elif KIND==7
 float f=pow(fr,1.7);c=mix(cA,cB,f);gl_FragColor=vec4((c+uGc*uGl)*uDim,clamp((f*.85+.10)*uA,0.,1.));return;
#elif KIND==9
 float r=length(p.xy);al=vec3(.60,.57,.54);if(p.z>0.&&r<.052){float an=atan(p.y,p.x);al=mix(vec3(.10,.17,.17),vec3(.23,.17,.09),ns(vec3(cos(an)*9.,sin(an)*9.,r*60.)))*smoothstep(.055,.045,r);if(r<.022)al=vec3(.004);}else al=mix(al,vec3(.55,.20,.16),pow(1.-abs(ns(p*24.)*2.-1.),10.)*.5);c=lit(al,n,v,1.6,.3);c*=.80;c+=vec3(1.)*smoothstep(.014,.008,length(p.xy-vec2(.020,.024)))*step(0.,p.z);
#elif KIND==10
 // қабақ: vE=(азимут, жиекке дейінгі бұрыш)
 al=mix(cA,cB,fb(p*30.)*.8);al*=vec3(.98,.86,.84);float ed=vE.y;float w=uSq*.5*pow(.5+.5*cos(ed*34.+vE.x*2.),4.)*exp(-ed*ed*6.);n=normalize(n+vec3(0.,w,0.));al*=1.-.35*w;float la=smoothstep(.055,.020,ed+.018*ns(vec3(vE.x*60.,1.,1.)));al=mix(al,vec3(.035,.018,.014),la);c=lit(al,n,v,.4,.42);
#endif
 c=mix(c,c*.35+uGc*(.40+.5*fr)*dot(c,vec3(.5))*2.,min(uGl,1.)*.75);c+=uGc*uGl*(.10+.55*pow(fr,1.6));c*=uDim;gl_FragColor=vec4(pow(aces(c*1.05),vec3(1./2.2)),a);}`;
const C=x=>new THREE.Color(x);
const M=(K,a,b=a,c=a,o={})=>new THREE.ShaderMaterial({vertexShader:(o.head?'#define HEAD\n':'')+`#define KIND ${K}\n`+VS,fragmentShader:(o.head?'#define HEAD\n':'')+(K&&K<6||K==8?'#define MID\n':'')+`#define KIND ${K}\n`+FS,side:THREE.DoubleSide,transparent:!!o.tr,depthWrite:!o.tr||!!o.dw,uniforms:{cA:{value:C(a)},cB:{value:C(b)},cC:{value:C(c)},uGc:{value:new THREE.Color(1,.55,.06)},uFl:{value:V(0,0,0)},uGl:{value:0},uA:{value:1},uDim:{value:1},uX:{value:0},uT:{value:0},uSq:{value:0},uK:{value:0},uTr:{value:0},uCut:{value:99},uCz:{value:99},uCx:{value:999},uWv:{value:0},uNp:{value:new THREE.Vector2()}}});
export async function nasalParts(){const D=[await(await fetch('/models/nasal.json')).json(),await(await fetch('/models/nasal.bin')).arrayBuffer()],K=kit(),X=(k,a,b)=>K.add(k,geo(D,k),M(7,a,b,undefined,{tr:1}));X('brain','#3a2f55','#d9b8e8');X('stem','#33406a','#a9c8f0');X('thal','#2a4a70','#9fd0f5');K.add('hyp',geo(D,'hyp'),M(4,'#c98a3a','#a8621f'));X('body','#1d4f7c','#a8dcff');X('ribs','#24587f','#b4deff');return K}
let DATA;const data=async()=>DATA??=[await(await fetch('/models/ear.json')).json(),await(await fetch('/models/ear.bin')).arrayBuffer()];
const geo=([H,B],k)=>{const q=H[k],G=new THREE.BufferGeometry(),f=(o,n,s)=>new THREE.BufferAttribute(new Float32Array(B,o,n),s);G.setAttribute('position',f(q.p,q.v*3,3));G.setAttribute('normal',f(q.n,q.v*3,3));G.setAttribute('e',f(q.e,q.v*2,2));G.setIndex(new THREE.BufferAttribute(new Uint32Array(B,q.i,q.c),1));return G};
const gridG=(n,m,f)=>{const P=[],E=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const[p,e]=f(i/n,j/m);P.push(...p);E.push(...e);if(i<n&&j<m){const a=i*(m+1)+j;I.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1)}}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));G.setAttribute('e',new THREE.BufferAttribute(new Float32Array(E),2));G.setIndex(I);G.computeVertexNormals();return G};
const kit=()=>{const g=new THREE.Group(),by={};return{g,by,add(k,G,m,par=g){const q=new THREE.Mesh(G,m);q.frustumCulled=false;q.name=k;by[k]=q;par.add(q);return q},each(f){for(const k in by)f(by[k].material.uniforms,k,by[k])}}};
export async function head(){const D=await data(),K=kit(),sk=['#a9806c','#946854','#a06556'];K.add('skin',geo(D,'skin'),M(0,...sk,{head:1}));K.add('ext',geo(D,'ext'),M(0,'#a87a66','#935f4e','#a2594a'));K.add('hair',geo(D,'hair'),M(6,'#1d130d','#3a2719'));
 K.add('skull',geo(D,'skull'),M(7,'#1d4f7c','#a8dcff',undefined,{tr:1}));const jw=new THREE.Group();jw.position.set(0,-.20,-.05);K.g.add(jw);for(const k of['jaw','teeth'])if(D[0][k]){const q=K.add(k,geo(D,k),M(7,'#2a628f','#c4e8ff',undefined,{tr:1}),jw);q.position.set(0,.20,.05)}K.jaw=jw;
 for(const s of[-1,1]){const E=[s*EYE[0],EYE[1],EYE[2]],b=K.add('eye'+s,new THREE.SphereGeometry(.124,48,36),M(9,'#fff'));b.geometry.setAttribute('e',new THREE.BufferAttribute(new Float32Array(b.geometry.attributes.position.count*2),2));b.position.set(...E);
  for(const up of[1,-1]){const m=M(10,'#a9806c','#946854');m.vertexShader=m.vertexShader.replace('vec3 p=position,n=normal;',`float az=position.x,q=position.y,ed0=${up>0?'mix(.30,-.16,uK)':'mix(-.34,-.16,uK)'}*(1.-.42*az*az)+.03*az*${s}.;float el=ed0+q*${up>0?'1.15':'-1.0'};float R=.1315+.004*uSq*q;vec3 d=vec3(cos(el)*sin(az),sin(el),cos(el)*cos(az));vec3 p=d*R*vec3(1.32,1.,1.),n=d;`).replace('vP=p;','vP=p;').replace('vN0=normal','vN0=d');const q=K.add(`lid${s}${up}`,gridG(50,24,(i,j)=>[[(i-.5)*2.7,j,0],[(i-.5)*2.7,j]]),m);q.position.set(...E)}}
 // sq — көзді қысу (0…1), lid — қабақтың жабылуы, jaw — жақтың ашылуы (рад)
 K.pose=({sq=0,lid=0,jaw=0}={})=>{K.each((u,k)=>{u.uSq.value=sq;if(k.startsWith('lid'))u.uK.value=Math.max(lid,Math.min(1,sq*2.5))});jw.rotation.x=jaw};
 K.xray=x=>{for(const k of['skin','ext']){const m=K.by[k].material;m.uniforms.uX.value=x;m.transparent=x>0;m.depthWrite=x<=0}for(const k in K.by)if(!['skin','ext','skull','jaw','teeth'].includes(k))K.by[k].visible=x<=0;for(const k of['skull','jaw','teeth'])if(K.by[k])K.by[k].visible=x>0};return K}
export async function mid(){const D=await data(),K=kit(),bone=['#c9b48c','#a98f66','#8a6f4c'],ch=new THREE.Group(),PV=V(-1.6,6.3,0);ch.position.copy(PV);K.g.add(ch);for(const k of['malleus','incus']){const q=K.add(k,geo(D,k),M(1,...bone),ch);q.position.copy(PV).negate()}K.add('stapes',geo(D,'stapes'),M(1,...bone));
 K.add('laby',geo(D,'laby'),M(4,'#8f8a86','#6f7480'));K.add('ttm',geo(D,'ttm'),M(2,'#8e2119','#5a0f0d','#c2b79c'));K.add('ttt',geo(D,'ttt'),M(8,'#8e2119','#5a0f0d','#cfc6ad'));K.add('stm',geo(D,'stm'),M(2,'#8e2119','#5a0f0d','#c2b79c')).visible=false;
 // дабыл: кіндігі (umbo) ішке тартылған конус
 K.add('drum',gridG(60,140,(r,a)=>{const t=a*6.28319,y=1+4.7*Math.sin(t),z=4.55*Math.cos(t),Y=-.25+(y+.25)*r,Z=z*r;return[[-1.5+(1.8+.05*(y-1))*Math.pow(r,.95),Y,Z],[r,a]]}),M(3,'#c2a892','#a07f70','#c08f7c',{tr:1,dw:1}));
 K.add('ring',gridG(140,16,(a,b)=>{const t=a*6.28319,q=b*6.28319,r=.34;return[[.36+.235*Math.sin(t)+Math.sin(q)*r,1+(4.72+Math.cos(q)*r)*Math.sin(t),(4.57+Math.cos(q)*r)*Math.cos(t)],[a,b]]}),M(4,'#9c8776','#7f675a'));
 // есту түтігі: сәл иілген, сыртына қарай кеңейеді
 const cy=x=>1+1.3*Math.sin(x*.12)-.02*x,cz=x=>-1.5*Math.sin(x*.13);K.cen=x=>V(x,cy(x),cz(x));K.add('canal',gridG(120,90,(i,b)=>{const x=.35+27*i,t=b*6.28319,r=4.75-1.0*Math.sin(Math.min(1,i*1.5)*3.1416)+1.6*Math.pow(i,4)+.16*Math.sin(t*3+x*.6)+.10*Math.sin(t*5-x*.9);return[[x,cy(x)+r*Math.sin(t),cz(x)+r*.92*Math.cos(t)],[i,b]]}),M(5,'#a2705c','#7e4a3c'));
 {const P=[],E=[],I=[];for(let i=0;i<420;i++){const x=15+11.5*Math.pow(rn(i),.7),t=rn(i+900)*6.283,c=K.cen(x),r=4.6+(x>20?.6:0),L=1.3+1.6*rn(i+77),b=[x,c.y+r*Math.sin(t),c.z+r*.92*Math.cos(t)],nn=[.9+.5*rn(i+3),-Math.sin(t)*.75+(rn(i+5)-.5)*.7,-Math.cos(t)*.75+(rn(i+6)-.5)*.7],w=.035,k=P.length/3;for(let s=0;s<=5;s++){const q=s/5,h=w*(1-q*.9),bx=b.map((v,j)=>v+nn[j]*L*q+(j==0?.5*q*q*L:0));P.push(bx[0],bx[1]-h*Math.cos(t),bx[2]+h*Math.sin(t),bx[0],bx[1]+h*Math.cos(t),bx[2]-h*Math.sin(t));E.push(0,q,1,q);if(s<5){const a=k+s*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));G.setAttribute('e',new THREE.BufferAttribute(new Float32Array(E),2));G.setIndex(I);G.computeVertexNormals();K.add('hairs',G,M(6,'#241510','#4a3020'))}
 // k — керілу (0…1), tr — діріл (0…1)
 K.pose=({k=0,tr=0,t=0,wv=0}={})=>{K.each(u=>{u.uK.value=k;u.uTr.value=tr;u.uT.value=t;u.uWv.value=wv});const s=Math.sin(t*75)*tr;ch.rotation.z=-(.135*k+.020*s);K.by.stapes.position.x=-(.42*k+.09*s);K.by.stm.material.uniforms.uK.value=0;K.by.stm.material.uniforms.uTr.value=0};return K}
