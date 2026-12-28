// Шынайы оң көз: ақ қабық, қасаң қабық, нұрлы қабық, көзбұршақ, торқабық (тамыр ағашы), көру жүйкесі, бұлшықеттер, жылжымалы тілік; торқабықтың микро-қимасы; сегізаяқ
// Бірлік см; +z алға, +x мұрынға (оң көз), көру дискісі +x жақта 15,5°
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),mix=(a,b,k)=>a+(b-a)*k,cl=x=>Math.min(1,Math.max(0,x)),rn=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const TD=.27,DISC=V(Math.sin(TD),.02,-Math.cos(TD)).normalize(),RI=1.075;
const NO=`float h(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.28+ns(p*4.1+7.7)*.22;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;
const VS=`attribute float s;varying vec3 vP,vW,vN,vC;varying float vS,vI;varying vec2 vU;
void main(){mat4 m=modelMatrix;vI=0.;vC=vec3(1.);
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;vI=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.2)))*43758.5);
#endif
#ifdef USE_INSTANCING_COLOR
vC=instanceColor;
#endif
vP=position;vS=s;vU=uv;vec4 w=m*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`precision highp float;uniform vec3 cA,cB,uGc;uniform float uT,uCut,uA,uDim,uGl,uFog,uPu,uPul,uNos;uniform sampler2D tx;uniform vec3 uDi,uFc;uniform vec4 uSp,uSh;varying vec3 vP,vW,vN,vC;varying float vS,vI;varying vec2 vU;${NO}
vec3 lit(vec3 al,vec3 n,vec3 v,float wet,float sss){vec3 L=normalize(vec3(-.55,.75,.65)),L2=normalize(vec3(.85,.05,-.45)),L3=normalize(vec3(.4,-.5,.8));float d=dot(n,L),w=max((d+sss)/(1.+sss),0.);
 vec3 c=al*(w*vec3(1.18,1.08,.98)+vec3(.09,.12,.17)*(.6+.5*n.y)+max(dot(n,L3),0.)*vec3(.20,.17,.16));c+=al*vec3(1.1,.35,.22)*pow(max(1.-abs(d),0.),3.)*sss*.5;
 vec3 H=normalize(L+v);c+=vec3(1.,.96,.9)*(pow(max(dot(n,H),0.),70.)*.8+pow(max(dot(n,H),0.),14.)*.10)*wet;c+=vec3(.35,.55,.85)*pow(max(dot(n,L2),0.),2.)*pow(1.-max(dot(n,v),0.),2.)*.9;return c;}
void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);bool in_=dot(n,v)<0.;if(in_)n=-n;float a=uA;vec3 c=vec3(0.),p=vP;
#if KIND==0
 float r=length(p.xy);if(p.y>uCut||(p.z>0.&&r<.565))discard;vec3 al=mix(cA,cB,fb(p*3.)*.5);
 float f=1.-abs(ns(p*vec3(9.,9.,5.)+fb(p*7.)*1.6)*2.-1.);float g=1.-abs(ns(p*vec3(21.,21.,12.)+fb(p*13.)*2.)*2.-1.);float lim=smoothstep(.62,1.05,r)*step(0.,p.z)+step(p.z,0.)*.55;al=mix(al,vec3(.55,.05,.04),(pow(f,16.)*.62+pow(g,22.)*.45)*lim);
 al=mix(al,vec3(.16,.13,.13),(1.-smoothstep(.565,.63,r))*step(0.,p.z)*.8);vec3 b=vec3(ns(p*30.),ns(p*30.+5.),ns(p*30.+9.))-.5;if(in_){float st=.5+.5*sin(atan(p.y,p.x)*110.);al=p.z>.5?mix(vec3(.13,.05,.04),vec3(.30,.13,.10),st*smoothstep(1.02,.62,p.z)):al*.5;}c=lit(al,normalize(n+b*.07),v,in_?.15:1.1,.45);
#elif KIND==1
 float r=length(p.xy),an=atan(p.y,p.x);float pu=uPu;if(p.y>uCut||r<pu)discard;float k=(r-pu)/(.6-pu);float q=an*26.+fb(vec3(cos(an)*3.,sin(an)*3.,k*2.))*7.;
 float f1=pow(.5+.5*sin(q+ns(vec3(an*9.,k*3.,1.))*5.),2.),f2=ns(vec3(cos(an)*42.,sin(an)*42.,k*3.5)),f3=ns(vec3(cos(an)*95.,sin(an)*95.,k*6.));float f=f1*.35+f2*.45+f3*.35;
 vec3 al=mix(cA*.35,cA*1.5,f);al=mix(al,cB*(.5+f),(1.-smoothstep(.16,.42,k+.12*f2))*.95);float cr=smoothstep(.42,.62,ns(vec3(cos(an)*9.,sin(an)*9.,k*5.)))*smoothstep(.2,.35,k)*(1.-smoothstep(.65,.9,k));al*=1.-.45*cr;
 al*=1.-.75*smoothstep(.80,1.02,k);al*=smoothstep(-.02,.07,k)*.9+.1;vec3 bn=normalize(vec3(cos(an)*(f2-.5),sin(an)*(f2-.5),2.2));c=lit(al*1.25,normalize(bn),v,.25,.3)*.95;
#elif KIND==2
 if(p.y>uCut)discard;float fr=pow(1.-max(dot(n,v),0.),3.);vec3 r=reflect(-v,n);float wx=smoothstep(.30,.27,abs(r.x+.42))*smoothstep(.36,.33,abs(r.y-.50))*step(0.,r.z);wx*=.82+.18*step(.02,abs(r.x+.42))*step(.02,abs(r.y-.50));float w2=smoothstep(.05,.0,abs(length(r.xy-vec2(.5,-.35))-.12))*.25*step(0.,r.z);
 c=vec3(.62,.80,1.)*fr*.85+vec3(1.)*(wx*.75+w2);a=clamp(fr*.55+wx*.62+w2+.02,0.,1.)*uA;gl_FragColor=vec4(c*uDim,a);return;
#elif KIND==3
 if(p.y>uCut)discard;float fr=pow(1.-max(dot(n,v),0.),2.2);float sp=pow(max(dot(n,normalize(normalize(vec3(-.55,.75,.65))+v)),0.),90.);c=mix(cA,cB,fr)*(.25+fr*1.1)+vec3(sp);a=clamp(.16+fr*.6+sp,0.,1.)*uA;gl_FragColor=vec4(c*uDim,a);return;
#elif KIND==4
 if(p.y>uCut||p.z>.56)discard;vec3 d=normalize(p);float th=acos(clamp(-d.z,-1.,1.));vec2 q=normalize(d.xy+1e-6)*th/1.9*.5+.5;vec4 t=texture2D(tx,q);vec3 al=pow(t.rgb,vec3(2.2));al*=.86+.28*fb(p*26.);vec3 b=vec3(ns(p*60.),ns(p*60.+5.),ns(p*60.+9.))-.5;c=lit(al*1.15,normalize(n+b*.10),v,.03,.6)+al*.16;float dd=distance(d,uDi);c+=uGc*uGl*(exp(-pow(dd/.13,2.))*.55+exp(-pow((dd-.105)/.016,2.))*1.3);
#elif KIND==5
 // тілік беті: p — жазықтықтағы нүкте (y = uCut)
 p.y=uCut;float R=length(p),lz=length((p-vec3(0.,0.,.70))/vec3(.47,.47,.215)),cd=length(p-vec3(0.,0.,.5285)),rad=length(p.xy);float ax=length(p-uDi*max(dot(p,uDi),0.));bool chan=ax<.088&&dot(p,uDi)>.9;a=0.;float e=.006;
 if(R<1.055&&lz>1.){c=vec3(.10,.17,.24);a=.10;}
 if(cd<.735&&p.z>1.&&R>.9){c=vec3(.12,.24,.34);a=.16;}
 float band=smoothstep(1.112-e,1.112,R)*smoothstep(1.2+e,1.2,R)*step(p.z,1.06);if(R>1.112&&R<1.2&&(rad>.55||p.z<0.)){float s=fb(vec3(p.xz*vec2(30.),1.)*vec3(1.,1.,1.));c=mix(vec3(.80,.74,.66),vec3(.52,.44,.38),s)*(.75+.35*ns(vec3(R*190.,atan(p.x,p.z)*9.,2.)));a=1.;}
 if(cd>.725&&cd<.785&&p.z>.99&&rad<.60){c=vec3(.45,.62,.74)*(.6+.5*ns(vec3(cd*260.,p.x*7.,1.)));a=.86;}
 if(R>1.088&&R<=1.112&&p.z<.99){c=vec3(.26,.035,.03)*(.6+.9*ns(p*70.));a=1.;}
 if(R>1.050&&R<=1.088&&p.z<.58){float k=(R-1.05)/.038;c=mix(vec3(.95,.55,.42),vec3(.62,.26,.24),step(.45,k)*.6+.4*k)*(.75+.4*ns(vec3(atan(p.x,p.z)*190.,k*4.,1.)));a=1.;}
 float ci=smoothstep(.30,.0,abs(p.z-.80)-.0)*.2+.90;if(p.z>.55&&p.z<1.02&&rad>.60&&R>ci&&R<=1.095){float s=.5+.5*sin(atan(p.x,p.z)*240.+R*40.);c=mix(vec3(.36,.10,.08),vec3(.62,.24,.19),s*fb(p*16.));a=1.;}
 if(abs(p.z-.965)<.022&&rad>uPu&&rad<.66){c=cA*.7*(.6+.6*ns(p*60.));a=1.;}
 if(lz<1.){float s=.5+.5*sin(lz*46.);c=mix(vec3(.80,.64,.36),vec3(.98,.86,.60),1.-lz*.7)*(.72+.12*s);a=.62+.2*smoothstep(.93,1.,lz);}
 if(lz>1.&&lz<1.6&&abs(p.z-.72)<.03+.03*(rad-.45)*4.&&rad>.45&&rad<.70){c=vec3(.75,.8,.85)*(.3+.7*step(.5,fract(p.z*60.)));a=max(a,.55);}
 if(chan&&R>1.035){float s=ns(vec3(ax*120.,R*6.,1.));c=mix(vec3(.94,.80,.55),vec3(.70,.50,.30),s*.7);a=1.;c+=uGc*uGl*.8;}
 if(a<=0.)discard;c*=.95+uDim*0.;gl_FragColor=vec4(pow(aces(c*uDim*1.05),vec3(1./2.2)),a*uA);return;
#elif KIND==6
 if(p.y>uCut)discard;float t=max(smoothstep(.80,.93,vS),smoothstep(.10,.0,vS));vec3 q=vec3(dot(p,normalize(cross(uFc,vec3(0,1,0))))*1.,p.y,dot(p,uFc)*.05);float f=ns(q*vec3(34.,34.,34.)),f2=ns(q*vec3(90.,90.,60.));vec3 al=mix(cA,cB,f*.8+f2*.3);al=mix(al,vec3(.80,.72,.64)*(.8+.3*f2),t);al=mix(al,vec3(.86,.79,.72),smoothstep(.90,.99,vS));c=lit(al,normalize(n+(vec3(f,f2,f)-.5)*.35),v,.9,.3);if(in_)c=al*.25;
#elif KIND==7
 float ang=vU.y*6.283;float f=ns(vec3(cos(ang)*9.,sin(ang)*9.,vU.x*5.)),f2=ns(vec3(cos(ang)*24.,sin(ang)*24.,vU.x*9.));vec3 al=mix(cA,cB,f*.6+f2*.4);float ve=1.-abs(ns(vec3(cos(ang)*3.,sin(ang)*3.,vU.x*16.)+f)*2.-1.);al=mix(al,vec3(.5,.06,.05),pow(ve,18.)*.7);c=lit(al,normalize(n+(vec3(f,f2,f)-.5)*.25),v,.8,.4);c+=uGc*uGl*pow(.5+.5*sin(vU.x*60.-uT*9.),8.);
#elif KIND==8
 vec3 al=mix(cA,cB,ns(vW*7.)*.6+vI*.4)*vC;c=lit(al,normalize(n+(vec3(ns(vW*22.),ns(vW*22.+4.),ns(vW*22.+8.))-.5)*.30),v,.6,.6);c+=al*pow(1.-abs(dot(n,v)),2.)*.7+uGc*uGl;
#elif KIND==9
 float sp=fb(p*5.),s2=fb(p*17.);vec3 al=mix(cA,cB,smoothstep(.3,.75,sp));al=mix(al,vec3(.80,.50,.36),smoothstep(.55,.75,s2)*.55);al=mix(al,vec3(.86,.66,.54),vS);vec3 b=vec3(ns(p*24.),ns(p*24.+5.),ns(p*24.+9.))-.5;c=lit(al,normalize(n+b*.16),v,.55,.4);
#elif KIND==10
 float k=pow(.5+.5*sin(vS*uFc.x-uT*uFc.y+vI*6.28+uFc.z*vU.y),10.);vec3 al=mix(cA,cB,ns(vP*9.));c=(lit(al,n,v,.5,.6)+al*pow(1.-abs(dot(n,v)),2.)*.4)*(1.-.42*min(uPul,1.));c=mix(c,uGc*1.25,min(k*uPul,1.)*.85);if(p.y>uCut)discard;
#elif KIND==11
 // таяқша/құтыша: биіктік бойынша бөліктер
 float y=vP.y;vec3 os=mix(cA,cB,vI*.6)*vC,is=vec3(.30,.36,.52),nu=vec3(.30,.13,.42),ax=vec3(.72,.62,.60);vec3 al=y<-.25?os*(.72+.4*step(.45,fract(y*26.))):y<.18?is*(.8+.3*ns(vW*20.)):y>.48&&y<.82?nu*(.7+.7*ns(vW*26.)):ax;c=lit(al,n,v,.7,.7)+al*pow(1.-abs(dot(n,v)),2.)*.8;c+=uGc*uGl*(y<-.2?1.:.15)*(.4+.6*vI);if(uSp.w>0.){vec2 q=(vW.xz-uSp.xy)/vec2(uSp.z*1.25,uSp.z);c+=(al*2.2+uGc*.5)*uSp.w*exp(-dot(q,q))*(y<.2?1.:.55);}if(uSh.w>0.){float q=(vW.z-uSh.x+vW.x*uSh.y)/uSh.z;c*=1.-uSh.w*exp(-q*q*q*q);}
#elif KIND==12
 vec2 q=vW.xz*3.6;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float e=max(abs(f.x),abs(f.y));c=lit(mix(cA,cB,h(vec3(floor(q),1.)))*(1.-.7*smoothstep(.40,.5,e)),n,v,.4,.2);if(uNos>0.&&length(vW.xz)<uNos)discard;
#endif
 if(uFog>0.)c=mix(c,cl_fog(),1.-exp(-max(distance(cameraPosition,vW)-uFc.x*0.,0.)*uFog));
 gl_FragColor=vec4(pow(aces(c*uDim*1.08),vec3(1./2.2)),a);}`.replace('cl_fog()','vec3(.012,.02,.035)');
export const M=(k,a='#fff',b=a,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:`#define KIND ${k}\n`+FS,side:o.side??THREE.DoubleSide,transparent:!!o.tr,depthWrite:!o.tr,uniforms:{cA:{value:new THREE.Color(a)},cB:{value:new THREE.Color(b)},uGc:{value:new THREE.Color(o.gc??'#ffb040')},uT:{value:0},uCut:{value:9},uA:{value:1},uDim:{value:1},uGl:{value:0},uFog:{value:o.fog??0},uPu:{value:.2},uPul:{value:0},uNos:{value:o.nos??0},tx:{value:o.tx??null},uDi:{value:DISC},uFc:{value:o.fc??V(1,0,0)},uSp:{value:new THREE.Vector4(0,0,1,0)},uSh:{value:new THREE.Vector4(0,0,1,0)}}});
const S=(g,f=()=>0)=>{const n=g.attributes.position.count,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=f(i);g.setAttribute('s',new THREE.BufferAttribute(a,1));return g};
const mesh=(g,m,o=0)=>{const x=new THREE.Mesh(g.attributes.s?g:S(g),m);x.frustumCulled=false;x.renderOrder=o;return x};
export const tube=(pts,r,m,seg=60,rad=14,rf)=>{const c=new THREE.CatmullRomCurve3(pts),g=new THREE.TubeGeometry(c,seg,1,rad),q=g.attributes.position;for(let a=0;a<=seg;a++){const o=c.getPointAt(a/seg),R=typeof r==='function'?r(a/seg):r;for(let b=0;b<=rad;b++){const k=a*(rad+1)+b;q.setXYZ(k,o.x+(q.getX(k)-o.x)*R,o.y+(q.getY(k)-o.y)*R,o.z+(q.getZ(k)-o.z)*R)}}return mesh(S(g,i=>Math.floor(i/(rad+1))/seg),m)};
// --- көз түбінің суреті: азимут проекциясы, тамыр ағашы
function fundus(){const N=3072,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),C=N/2,U=N/2/1.9,D=[C+TD*U,C-.02*U];let q=g.createRadialGradient(C,C,0,C,C,C);q.addColorStop(0,'#b8502c');q.addColorStop(.25,'#c85a34');q.addColorStop(.6,'#a8442a');q.addColorStop(1,'#6e2a1c');g.fillStyle=q;g.fillRect(0,0,N,N);
 let sd=1;const R=()=>rn(sd++);g.globalAlpha=.05;for(let i=0;i<900;i++){g.strokeStyle=R()<.5?'#ffb080':'#5a1a10';g.lineWidth=2+R()*7;const x=R()*N,y=R()*N,a=Math.atan2(y-C,x-C)+R()-.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+80*R(),y+80*R(),x+Math.cos(a)*(100+R()*120),y+Math.sin(a)*(100+R()*120));g.stroke()}
 // жүйке талшықтарының нәзік жолақтары
 g.globalAlpha=.10;g.strokeStyle='#ffe0c0';for(let i=0;i<900;i++){const a=R()*6.283,r=200+R()*700,x=D[0]+Math.cos(a)*r,y=D[1]+Math.sin(a)*r*.95;g.lineWidth=1.2+R()*2;g.beginPath();g.moveTo(x,y);const s=y<C?-1:1,t=x<C+40;g.quadraticCurveTo(t?C+60:(x+D[0])/2,(y+D[1])/2+(t?s*160:0),...D);g.stroke()}g.globalAlpha=1;
 q=g.createRadialGradient(C,C,0,C,C,.13*U);q.addColorStop(0,'rgba(70,14,8,.75)');q.addColorStop(.5,'rgba(96,26,12,.45)');q.addColorStop(1,'rgba(110,30,14,0)');g.fillStyle=q;g.fillRect(0,0,N,N);
 const br=(x,y,a,w,col,bend,d,avoid)=>{let L=0,n=Math.round(26+R()*18);for(let i=0;i<n&&w>1;i++){const st=11+w*.35;a+=bend*.026+(R()-.5)*.17;const dx=x-C,dy=y-C,rr=Math.hypot(dx,dy);if(rr<.24*U&&avoid)a+=((Math.atan2(dy,dx)-a+9.42)%6.283-3.14)*.16;const nx=x+Math.cos(a)*st,ny=y+Math.sin(a)*st;g.lineCap='round';g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();if(w>7){g.strokeStyle='rgba(255,190,150,.22)';g.lineWidth=w*.22;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke()}x=nx;y=ny;w*=.988;L++;if(L>5&&R()<.13&&d<6){br(x,y,a+(R()<.5?-1:1)*(.45+R()*.5),w*.62,col,bend*(R()-.3),d+1,avoid);L=0}}if(d<6&&w>1.2){br(x,y,a+.28+R()*.2,w*.80,col,bend*.8,d+1,avoid);br(x,y,a-.28-R()*.2,w*.72,col,bend*.5,d+1,avoid)}};
 for(const[a,b,w]of[[-1.95,-1,1],[1.95,1,1],[-.75,.4,.72],[.75,-.4,.72]]){br(D[0]-4,D[1],a-.10,24*w,'#5c0f12',b,0,1);br(D[0]+4,D[1],a+.10,17*w,'#9a1c14',b,0,1)}
 q=g.createRadialGradient(...D,0,...D,.088*U);q.addColorStop(0,'#fff0c4');q.addColorStop(.42,'#f8d695');q.addColorStop(.85,'#eeb070');q.addColorStop(1,'rgba(220,130,80,0)');g.fillStyle=q;g.beginPath();g.arc(...D,.09*U,0,7);g.fill();sd=77;for(const[a,b,w]of[[-1.95,-1,1],[1.95,1,1],[-.75,.4,.72],[.75,-.4,.72]]){g.lineCap='round';for(const[o,c2,ww]of[[-.12,'#8a3420',5],[.12,'#b8482c',4]]){g.strokeStyle=c2;g.lineWidth=ww*w;g.beginPath();g.moveTo(D[0]+Math.cos(a)*26,D[1]+Math.sin(a)*26);g.lineTo(D[0]+Math.cos(a+o)*.092*U,D[1]+Math.sin(a+o)*.092*U);g.stroke()}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.flipY=true;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;return t}
// диск пен торқабықтағы нүкте: полярлық (th, a) → сфера
export const onR=(u,v,r=RI)=>{const th=Math.hypot(u,v)||1e-6,k=Math.sin(th)/th;return V(u*k*r,v*k*r,-Math.cos(th)*r)};
export async function eye(){const g=new THREE.Group(),by={},J=await(await fetch('/models/eye.json')).json(),Bf=await(await fetch('/models/eye.bin')).arrayBuffer();
 by.sclera=mesh(new THREE.SphereGeometry(1.2,160,120).rotateX(Math.PI/2),M(0,'#efe6da','#d9c8b8'));
 const ir=new THREE.RingGeometry(.05,.63,180,24);{const q=ir.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,.985-.05*Math.hypot(q.getX(i),q.getY(i)))}by.iris=mesh(ir,M(1,'#2f7fa8','#b8863a'));
 const ph=Math.asin(.60/.78);by.cornea=mesh(new THREE.SphereGeometry(.78,90,50,0,6.2832,0,ph).rotateX(Math.PI/2).translate(0,0,.5285),M(2,'#fff','#fff',{tr:1}),8);
 by.lens=mesh(new THREE.SphereGeometry(1,80,50).scale(.47,.47,.215).translate(0,0,.70),M(3,'#d8b060','#fff0c8',{tr:1}),6);
 by.retina=mesh(new THREE.SphereGeometry(RI,160,120).rotateX(Math.PI/2),M(4,'#fff','#fff',{tx:fundus(),side:THREE.BackSide}));by.retina.geometry.attributes.normal.array.forEach((x,i,a)=>a[i]=-x);
 const cap=new THREE.PlaneGeometry(2.8,2.9).rotateX(-Math.PI/2).translate(0,0,.05);by.cap=mesh(cap,M(5,'#2f7fa8','#2f7fa8',{tr:1}),5);by.cap.visible=false;
 for(const[k,q]of Object.entries(J)){const G=new THREE.BufferGeometry(),F=(o,n,s)=>new THREE.BufferAttribute(new Float32Array(Bf,o,n),s);G.setAttribute('position',F(q.p,q.v*3,3));G.setAttribute('normal',F(q.n,q.v*3,3));G.setAttribute('s',F(q.s,q.v,1));G.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(q.v*2),2));G.setIndex(new THREE.BufferAttribute(new Uint32Array(Bf,q.i,q.c),1));by[k]=mesh(G,M(6,'#a03028','#5a1010',{fc:V(...q.d)}))}
 const d=DISC;by.nerve=tube([d.clone().multiplyScalar(1.15),d.clone().multiplyScalar(1.4),V(.62,.18,-1.95),V(1.08,.55,-2.6),V(1.65,1.05,-3.3),V(2.2,1.5,-4),V(2.8,2.0,-4.8)],t=>.17+.02*Math.sin(t*9),M(7,'#e8cfa4','#b08a5e'),120,30);
 // талшықтар: торқабық беті → диск → жүйке
 const fm=M(10,'#ffdca8','#d8a870',{gc:'#7fd8ff',fc:V(26,7,40)}),fg=new THREE.Group();for(let i=0;i<190;i++){const a=rn(i*3)*6.283,r=.35+Math.pow(rn(i*3+1),.7)*1.15,u=TD+Math.cos(a)*r,v=Math.sin(a)*r;const P=[],tm=u<.12,sg=v<0?-1:1;for(let k=0;k<=14;k++){const t=k/14,e=1-t;let cu=mix(u,TD,.5),cv=v*.5;if(tm){cu=.10;cv=sg*(.30+Math.abs(v)*.75)}const x=e*e*u+2*e*t*cu+t*t*(TD+Math.cos(a)*.05),y=e*e*v+2*e*t*cv+t*t*(.02+Math.sin(a)*.05);P.push(onR(x,y,1.066-.004*rn(i)))}
  const o=V(Math.cos(a)*.045,Math.sin(a)*.045,0);P.push(DISC.clone().multiplyScalar(1.13).add(o),DISC.clone().multiplyScalar(1.35).add(o));const m=tube(P,.0030,fm,46,5);const uv=m.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setY(k,rn(i+500));fg.add(m)}by.fibres=fg;fg.visible=false;
 for(const m of Object.values(by))g.add(m);const all=f=>g.traverse(m=>m.isMesh&&f(m.material.uniforms,m));
 return{g,by,all,cut:y=>{all(u=>u.uCut.value=y);by.cap.visible=y<1.3;by.cap.position.y=y+.0005}}}
// --- торқабықтың микро-қимасы. kind: 0 тұтас, 1 шығу тесігі бар, 2 сегізаяқ (талшықтар артта)
export function patch(kind){const g=new THREE.Group(),X=5.2,Z=kind?4.6:5.2,st=.19,ro=[],co=[],HO=1.15;for(let i=0;i*st<2*X;i++)for(let k=0;k*st<Z;k++){const id=i*97+k,x=-X+i*st+(rn(id)-.5)*.09,z=-k*st+(rn(id+5000)-.5)*.09;if(kind==1&&Math.hypot(x,z)<HO+.12*rn(id))continue;(rn(id+900)<(kind==2?0:.09)?co:ro).push([x,z,id])}
 const pf=L=>S(new THREE.LatheGeometry(L.map(([r,y])=>new THREE.Vector2(r,y)),9));const rod=pf([[0,-1.12],[.045,-1.1],[.05,-.27],[.03,-.25],[.055,-.22],[.06,.15],[.02,.22],[.018,.48],[.075,.58],[.082,.66],[.06,.76],[.018,.82],[.016,1.0],[.05,1.05],[0,1.1]]),con=pf([[0,-.95],[.035,-.9],[.075,-.27],[.04,-.25],[.09,-.22],[.10,.0],[.085,.15],[.03,.24],[.03,.5],[.085,.6],[.09,.68],[.06,.78],[.025,.84],[.025,1.0],[.08,1.05],[0,1.1]]);
 const o=new THREE.Object3D(),inst=(G,m,L,f)=>{const q=new THREE.InstancedMesh(G,m,L.length);L.forEach((l,i)=>{o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);f(o,l,i);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.frustumCulled=false;g.add(q);return q},B={};const fl=kind==2?-1:1,oy=kind==2?.6:0;
 B.rod=M(11,'#c8708a','#a85a9a',{fog:.035,gc:'#ffd070'});B.cone=M(11,'#ffffff','#ffffff',{fog:.035,gc:'#ffd070'});const pl=(o,l)=>{o.position.set(l[0],oy+(rn(l[2]+77)-.5)*.10,l[1]);o.scale.set(1,fl,1);o.rotation.set((rn(l[2]+1)-.5)*.06,rn(l[2])*6,(rn(l[2]+2)-.5)*.06)};inst(rod,B.rod,ro,pl);if(co.length){const q=inst(con,B.cone,co,pl),C=['#e05040','#48b060','#4878e0'];co.forEach((l,i)=>q.setColorAt(i,new THREE.Color(C[Math.floor(rn(l[2]+3)*3)])));q.instanceColor.needsUpdate=true}
 const fb=M(10,'#ffe0b0','#d8a868',{gc:'#6fd0ff',fc:V(kind==1?20:14,6,40)});B.fib=fb;
 if(kind<2){const bi=[],ga=[];for(const l of[...ro,...co]){if(rn(l[2]+40)<.34)bi.push(l);if(rn(l[2]+60)<.085)ga.push(l)}B.bip=M(8,'#6a8fc0','#4c6a9c',{fog:.035});B.gan=M(8,'#e0a860','#c07838',{fog:.035});
  inst(pf([[0,1.08],[.05,1.1],[.014,1.16],[.014,1.36],[.07,1.44],[.08,1.52],[.05,1.62],[.014,1.68],[.014,1.86],[.045,1.92],[0,1.94]]),B.bip,bi,(o,l)=>{o.position.set(l[0],(rn(l[2]+8)-.5)*.16,l[1])});inst(S(new THREE.SphereGeometry(.125,14,10)),B.gan,ga,(o,l)=>{o.position.set(l[0],2.12+rn(l[2])*.1,l[1]);o.scale.set(1,.85,1)});
  const fl=mesh(new THREE.PlaneGeometry(2*X,Z).rotateX(-Math.PI/2).translate(0,-1.2,-Z/2),M(12,'#4a2a18','#2c170d',{fog:.035,nos:kind?HO:0}));g.add(fl);
  for(const[y,hh,a,b]of[[-1.62,.8,'#8a2018','#4c0c0a'],[-2.75,1.45,'#d8c4ae','#a8907a']]){const m=M(8,a,b,{fog:.035});if(kind==1)for(const s of[-1,1])g.add(mesh(new THREE.BoxGeometry(X-.84,hh,Z).translate(s*(.84+X)/2,y,-Z/2),m));else g.add(mesh(new THREE.BoxGeometry(2*X,hh,Z).translate(0,y,-Z/2),m))}}
 if(kind==1){for(let i=0;i<210;i++){const a=Math.PI+(rn(i*2)*1.04-.02)*Math.PI,k=.10+.88*Math.sqrt(rn(i*2+1)),c=Math.cos(a),s=Math.sin(a),y=2.36+.26*(1-k)+.10*rn(i),e=5.4;const m=tube([V(c*e,y,Math.min(.06,s*e)),V(c*3.2+.1*rn(i),y+.03,Math.min(.06,s*3.2)),V(c*1.75,y,Math.min(.06,s*1.75)),V(c*(.55+.55*k),y-.35,Math.min(.05,s*(.55+.55*k))),V(c*k*.98,.9,Math.min(.04,s*k*.98)),V(c*k*.92,-1,Math.min(.04,s*k*.92)),V(c*k*.90,-4.2,Math.min(.04,s*k*.9))],.034,fb,64,6);const uv=m.geometry.attributes.uv;for(let q=0;q<uv.count;q++)uv.setY(q,rn(i+500));g.add(m)}}
 else for(let i=0;i<(kind?95:80);i++){const z=-rn(i*2)*Z*(i<30?.25:1)+.05,y=kind?-.92-.30*rn(i*2+1):2.40+.22*rn(i*2+1),w=.12;const m=tube([V(-X,y,z),V(-X/2,y+.05*rn(i),z+w*(rn(i+9)-.5)),V(0,y,z+w*(rn(i+19)-.5)),V(X/2,y+.05*rn(i+3),z+w*(rn(i+29)-.5)),V(X,y,z)],.04,fb,50,6);const uv=m.geometry.attributes.uv;for(let q=0;q<uv.count;q++)uv.setY(q,rn(i+500));g.add(m)}
 return{g,B,HO,all:f=>g.traverse(m=>m.isMesh&&f(m.material.uniforms,m))}}
// --- сегізаяқ
export function octopus(){const g=new THREE.Group(),sk=M(9,'#a83c26','#6a1c14'),ar=[];const mt=new THREE.SphereGeometry(1,90,70);{const q=mt.attributes.position;for(let i=0;i<q.count;i++){let x=q.getX(i),y=q.getY(i),z=q.getZ(i);const k=.72+.30*Math.pow(Math.max(0,(y+1)/2),.8)-.22*Math.exp(-Math.pow((y+.45)/.28,2));q.setXYZ(i,x*k*.92,y*1.28+.95-.0*z,z*k*.92-.42*Math.max(0,y+.3))}mt.computeVertexNormals()}const man=mesh(S(mt),sk);g.add(man);
 const hd=mesh(S(new THREE.SphereGeometry(.60,60,44).scale(1.05,.72,.95).translate(0,-.12,.16)),sk);g.add(hd);const ew=M(9,'#c88a5a','#9a5a38'),ey=[];for(const s of[-1,1]){const b=mesh(S(new THREE.SphereGeometry(.27,40,30).translate(s*.46,.14,.46)),sk);g.add(b);const e=mesh(S(new THREE.SphereGeometry(.20,50,40)),new THREE.ShaderMaterial({vertexShader:'varying vec3 p,n,w;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'uniform float uDim;varying vec3 p,n,w;'+NO+'void main(){vec3 q=normalize(p),v=normalize(cameraPosition-w),m=normalize(n);float a=atan(q.y,q.x),r=length(q.xy);vec3 c=mix(vec3(.75,.50,.12),vec3(.95,.78,.35),ns(vec3(cos(a)*14.,sin(a)*14.,r*6.)));c*=smoothstep(.95,.6,r)*.8+.2;float pu=smoothstep(.02,-.02,max(abs(q.x)-.52,abs(q.y+.10*cos(q.x*3.))-.15));c=mix(c,vec3(.004),pu);float d=max(dot(m,normalize(vec3(-.55,.75,.65))),0.);c*=.35+1.1*d;c+=pow(max(dot(m,normalize(normalize(vec3(-.55,.75,.65))+v)),0.),120.)*1.4;gl_FragColor=vec4(pow(aces(c*uDim),vec3(1./2.2)),1.);}',uniforms:{uDim:{value:1}}}));e.position.set(s*.50,.17,.60);e.rotation.y=s*.42;g.add(e);ey.push(e)}
 for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.BufferGeometry(),sk);m.frustumCulled=false;g.add(m);ar.push(m)}
 const suG=S(new THREE.TorusGeometry(1,.42,8,14)),su=new THREE.InstancedMesh(suG,M(9,'#e0b094','#c88a70'),8*2*26);su.frustumCulled=false;g.add(su);const o=new THREE.Object3D();
 const set=t=>{let n=0;ar.forEach((m,i)=>{const a=(i+.5)/8*6.2832,L=2.5,P=[];for(let k=0;k<=9;k++){const q=k/9,w=Math.sin(t*1.3+i*1.7-q*4.)*q*.26,cu=q>.55?(q-.55)*4.6*(i%2?1:-1):0,r=.28+q*L*(1-.32*Math.max(0,q-.55)*1.6),b=a+w+cu*.22;P.push(V(Math.cos(b)*r*1.0,-.42-.55*Math.sin(Math.min(q*2.2,1)*1.57)+.42*Math.pow(q,2.2)*(1+.6*Math.sin(t+i*2.1)),Math.sin(b)*r*.82+.12))}
  const x=tube(P,k=>.235*Math.pow(1-k,.85)+.014,sk,70,16);m.geometry.dispose();m.geometry=S(x.geometry);const c=new THREE.CatmullRomCurve3(P);for(let k=0;k<26;k++)for(const s of[-1,1]){const q=.10+k/26*.86,p=c.getPointAt(q),T=c.getTangentAt(q),sd=V(0,1,0).cross(T).normalize(),dn=T.clone().cross(sd).normalize().multiplyScalar(-1),R=.235*Math.pow(1-q,.85)+.014,nn=dn.clone().multiplyScalar(.82).addScaledVector(sd,s*.57).normalize();o.position.copy(p).addScaledVector(nn,R*.98);o.quaternion.setFromUnitVectors(V(0,0,1),nn);o.scale.setScalar(R*.30);o.updateMatrix();su.setMatrixAt(n++,o.matrix)}});su.instanceMatrix.needsUpdate=true;man.scale.setScalar(1+.025*Math.sin(t*2.1))};
 return{g,set,ey,all:f=>g.traverse(m=>m.isMesh&&m.material.uniforms&&f(m.material.uniforms,m))}}
