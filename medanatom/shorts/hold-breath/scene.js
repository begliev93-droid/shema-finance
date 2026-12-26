import {THREE,V,ss,mix,rnd,clamp,mat,anatomy,cam,caption,label} from '/engine/lib.js';
let R,body,ves,A,M,T,L,cv,g,bl,bg,cells,co2,o2,air,rush,splenic,K=1;const camera=new THREE.PerspectiveCamera(30,1080/1920,.01,30);
export const info=()=>Object.entries(A.box).map(([k,b])=>k+' '+[...b.min.toArray(),...b.max.toArray()].map(x=>x.toFixed(3)).join(' ')).join('\n');
const at=(id,e)=>L[id][e?'end':'start'];
function glow(color,n,size){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
 const m=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(color)},s:{value:size},a:{value:1}},vertexShader:'uniform float s;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=s/-p.z;}',fragmentShader:'uniform vec3 c;uniform float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(pow(max(1.-d,0.),2.)*1.1+smoothstep(.35,.2,d))*a,1.);}'});
 const p=new THREE.Points(G,m);p.frustumCulled=false;p.renderOrder=9;return p}
const setP=(p,f)=>{const a=p.geometry.attributes.position;for(let i=0;i<a.count;i++){const v=f(i);a.setXYZ(i,...v)}a.needsUpdate=true};
export async function init(scale){K=scale;T=await(await fetch('/shorts/hold-breath/timing.json')).json();L=Object.fromEntries(T.lines.map(l=>[l.id,l]));
 cv=document.getElementById('c');g=cv.getContext('2d');bl=document.createElement('canvas');bl.width=135;bl.height=240;
 R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:true});R.setSize(1080*K,1920*K,false);R.setClearColor(0,0);
 M={skin:mat({xray:1,c:'#2b6fb0',rim:'#4fb4ff',rp:2.1,rk:.75}),bone:mat({c:'#cfc2a8',c2:'#a8977a',n:.25,ns:90,rim:'#7cc4ff',rk:.35}),tree:mat({c:'#f0b0a4',rim:'#ffd0c0',rk:.5}),cart:mat({c:'#b9cdd6',c2:'#93aab6',n:.15,rk:.3}),gut:mat({c:'#d08a7c',c2:'#a85a54',n:.35,ns:70,rim:'#ffb0a0',rk:.3}),lung:mat({alpha:1,side:THREE.DoubleSide,c:'#ee9a92',c2:'#c9606a',n:.55,ns:85,rim:'#ffb0a0',rk:.35,glow:'#4fd8ff'}),heart:mat({c:'#c42a2e',c2:'#7d1218',n:.5,ns:70,rim:'#ff9a7a',rk:.4}),cor:mat({c:'#e8b04b',rim:'#fff',rk:.2}),
  art:mat({c:'#d3202a',rim:'#ff8a70',rk:.4,pulse:.7,glow:'#ff5a3c'}),vein:mat({c:'#2e58b8',rim:'#7fb0ff',rk:.4}),air:mat({c:'#d9e6ea',c2:'#a9bcc4',n:.2,ns:120,rim:'#9fe6ff',rk:.5,glow:'#4fd8ff'}),dia:mat({c:'#a8322f',c2:'#d9826c',n:.5,ns:110,rim:'#ffb38a',rk:.45,side:THREE.DoubleSide,glow:'#ff7a2e'}),
  spl:mat({c:'#8e2348',c2:'#5a1030',n:.45,ns:90,rim:'#ff8ab0',rk:.6,glow:'#ff3f7a'}),org:mat({c:'#8f3a30',c2:'#6a2420',n:.4,ns:60,rk:.25}),brain:mat({c:'#e0a49a',c2:'#c57f7a',n:.3,ns:90,rim:'#ffd0c0',rk:.4,glow:'#4fd8ff'}),stem:mat({c:'#e8c090',c2:'#d09a70',n:.2,ns:90,rim:'#ffe0b0',rk:.4,glow:'#ff3020'})};
 M.skull=mat({xray:1,c:'#8fb4d0',rim:'#bfe0ff',rp:1.6,rk:.5});
 A=await anatomy([[/^skin$/,M.skin],[/^lungvol/,M.lung],[/^lung_/,M.tree],[/^cartilage$/,M.cart],[/^heart$/,M.heart],[/^coronary/,M.cor],[/^(throat|bronchi)$/,M.air],[/^diaphragm$/,M.dia],[/^spleen$/,M.spl],[/^(liver|kidney_.)$/,M.org],[/^(stomach|pancreas|colon|small_intestine)$/,M.gut],[/^(brain|cerebellum)$/,M.brain],[/^(brainstem|spinal_cord)$/,M.stem],[/^(skull|mandible|teeth)$/,M.skull],[/^(ribs_.|sternum|clavicle_.|scapula_.|spine_.*|humerus_.|pelvis)$/,M.bone],[/^(aorta|carotid_.|arteries_(head|abdomen|arm_.|thorax|pelvis|leg_.))$/,M.art],[/^(vena_cava.*|veins_(abdomen|arm_.|pelvis))$/,M.vein]]);
 body=new THREE.Scene();body.add(A.root);
 air=glow('#6fe0ff',90,9*K*3);rush=glow('#7fe9ff',240,13*K*3);splenic=glow('#ff5a4a',110,10*K*3);body.add(air,rush,splenic);
 // тамыр ішінің сахнасы
 ves=new THREE.Scene();const wall=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,30,64,60,true).rotateX(Math.PI/2),mat({c:'#a01c22',c2:'#5e0c12',n:1.1,ns:2.6,rim:'#ff6a50',rk:.35,side:THREE.BackSide,fog:.1}));ves.add(wall);ves.wall=wall;
 const pr=[[0,.1],[.12,.105],[.24,.15],[.33,.17],[.41,.13],[.44,0],[.41,-.13],[.33,-.17],[.24,-.15],[.12,-.105],[0,-.1]].map(([x,y])=>new THREE.Vector2(x,-y));
 cells=new THREE.InstancedMesh(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(22),32),mat({c:'#e02a2c',c2:'#c01c22',n:.1,ns:3,rim:'#ff9a80',rk:.4,fog:.1,side:THREE.DoubleSide}),70);
 const s=new THREE.SphereGeometry(1,18,14);const mk=(n,c,f)=>{const m=new THREE.InstancedMesh(s,mat({c,c2:c,rim:'#fff',rk:.55,fog:.05}),n);m.frustumCulled=false;ves.add(m);return m};
 co2=[mk(130,'#39424f'),mk(260,'#ffb52e')];o2=mk(100,'#59d8ff');cells.frustumCulled=false;ves.add(cells);
 bg=g.createRadialGradient(540,820,60,540,900,1200);bg.addColorStop(0,'#123a63');bg.addColorStop(.45,'#081b36');bg.addColorStop(1,'#020812')}
const O=new THREE.Object3D();
function vessel(t,k){ // k: 0..1 CO2 мөлшері
 const sp=t*2.1,w=(z)=>((z%22)+22)%22-20;
 for(let i=0;i<70;i++){const a=rnd(i)*6.28,r=.35+rnd(i+90)*.85;O.position.set(Math.cos(a)*r,Math.sin(a)*r,w(i*.314+rnd(i+7)*2+sp));O.rotation.set(rnd(i+3)*6+t*.7,rnd(i+4)*6+t*.4,0);O.scale.setScalar(.62);O.updateMatrix();cells.setMatrixAt(i,O.matrix)}cells.instanceMatrix.needsUpdate=true;
 const Q=new THREE.Quaternion(),ax=V(0,1,0);
 for(let i=0;i<130;i++){const a=rnd(i+300)*6.28,r=.15+rnd(i+390)*1.1,on=ss(i/130,i/130+.05,k);const p=V(Math.cos(a+t*.1)*r,Math.sin(a+t*.1)*r,w(i*.17+rnd(i+17)*3+sp*1.15));Q.setFromAxisAngle(V(rnd(i),rnd(i+1),rnd(i+2)).normalize(),t*1.3+i);
  O.quaternion.copy(Q);O.position.copy(p);O.scale.setScalar(.062*on+1e-4);O.updateMatrix();co2[0].setMatrixAt(i,O.matrix);const d=ax.clone().applyQuaternion(Q).multiplyScalar(.095*on);
  for(const j of[0,1]){O.position.copy(p).addScaledVector(d,j?1:-1);O.scale.setScalar(.055*on+1e-4);O.updateMatrix();co2[1].setMatrixAt(i*2+j,O.matrix)}}co2.forEach(m=>m.instanceMatrix.needsUpdate=true);
 for(let i=0;i<100;i++){const a=rnd(i+600)*6.28,r=.2+rnd(i+690)*1.05,on=i/100<.55-.2*k?1:0;const p=V(Math.cos(a)*r,Math.sin(a)*r,w(i*.22+rnd(i+27)*3+sp));O.position.copy(p);O.scale.setScalar(.045*on+1e-4);O.updateMatrix();o2.setMatrixAt(i,O.matrix)}o2.instanceMatrix.needsUpdate=true;
 camera.fov=62;camera.position.set(Math.sin(t*.5)*.18,Math.cos(t*.4)*.15,2.2);camera.lookAt(0,0,-8);camera.rotateZ(Math.sin(t*.25)*.2)}
let keys,TH=null;
function buildKeys(){const k=[];const S=(id,p,q,off=0)=>k.push([at(id)+off,p,q]);const w=id=>k.push([at(id)-.001,k.at(-1)[1],k.at(-1)[2]]);
 k.push([0,[.1,1.44,2.15],[0,1.36,0]]);k.push([3.6,[-.25,1.36,1.55],[0,1.3,0]]);
 k.push([at('lungs')+1.4,[-.3,1.3,1.12],[0,1.3,0]]);k.push([at('lungs',1),[.12,1.32,1.02],[0,1.3,0]]);
 k.push([at('heart')+1.1,[.22,1.27,.6],[.01,1.265,.03]]);k.push([at('heart',1)+.4,[-.05,1.29,.52],[.01,1.265,.03]]);
 k.push([at('urge')+.7,[-.35,1.42,2.5],[0,1.36,0]]);k.push([at('twist',1)+.2,[.25,1.4,1.5],[0,1.36,0]]);
 k.push([at('alarm')-.2,[.95,1.55,.95],[0,1.52,0]]);k.push([at('alarm')+2.2,[.95,1.56,.35],[0,1.555,0]]);k.push([at('alarm',1)+.2,[.8,1.6,.25],[0,1.57,0]]);
 k.push([at('spleen')+.8,[.55,1.2,.65],[.06,1.13,-.02]]);k.push([at('spleen',1),[.6,1.2,.42],[.07,1.15,-.01]]);
 k.push([at('still')+.3,[0,1.45,2.6],[0,1.36,0]]);k.push([at('still',1)+.2,[0,1.42,2.4],[0,1.36,0]]);
 k.push([at('diaphragm')+.7,[-.3,1.02,.95],[0,1.18,.01]]);k.push([at('minute',1),[.35,1.05,.9],[0,1.19,.01]]);
 k.push([at('danger')+.9,[.2,1.42,2.6],[0,1.38,0]]);k.push([at('danger',1),[-.2,1.42,2.3],[0,1.38,0]]);
 k.push([at('silent')+1,[-.5,1.62,.95],[0,1.58,0]]);k.push([at('silent',1),[-.4,1.62,.85],[0,1.6,0]]);
 k.push([at('blackout',1),[.1,1.4,2.7],[0,1.3,0]]);k.push([at('breathe')+.9,[0,1.42,2.35],[0,1.36,0]]);k.push([at('rush')+.5,[-.3,1.42,2.15],[0,1.37,0]]);
 k.push([at('rush',1),[.45,1.6,1.0],[0,1.56,0]]);k.push([T.duration,[.1,1.44,2.15],[0,1.36,0]]);return k}
export function frame(t){keys??=buildKeys();const HOLD=2.0,REL=at('breathe')+.45,held=clamp(t-HOLD,0,REL-HOLD);
 const hb=1.05,ph=(t/hb)%1,beat=Math.exp(-Math.pow((ph-.12)/.06,2))+.6*Math.exp(-Math.pow((ph-.36)/.07,2));
 // өкпе көлемі 0..1
 let lung=ss(.2,1.9,t);const out=ss(REL,REL+.55,t),r2=ss(REL+.6,REL+1.7,t);if(t>REL)lung=mix(1,.05,out)+r2*.95;if(t>REL+2.3)lung=mix(lung,.12,ss(REL+2.3,REL+3.7,t))+.75*ss(REL+3.9,REL+5.2,t)*(1-ss(REL+5.6,T.duration,t)*.9);
 const inD=t>at('diaphragm')-.1&&t<at('minute',1)+.2,jx=((t-at('diaphragm')-.75)%1.15+1.15)%1.15,jerk=inD&&t>at('diaphragm')+.7?Math.exp(-Math.pow((jx-.12)/.09,2)):0;
 const all=Object.values(M);for(const m of all){m.uniforms.uTime.value=t;m.uniforms.uGlowK.value=0;m.uniforms.uDim.value=1;m.uniforms.uBreath.value=0}
 for(const m of[M.skin,M.bone])m.uniforms.uBreath.value=.016*lung;
 const ls=M.lung.uniforms;M.tree.uniforms.uPivot=ls.uPivot;M.tree.uniforms.uScale=ls.uScale;ls.uAlpha.value=.8;ls.uPivot.value.set(0,1.42,-.02);ls.uScale.value.set(.93+.07*lung,.86+.14*lung-.03*jerk,.9+.12*lung);
 M.heart.uniforms.uPivot.value.set(.01,1.3,.0);M.heart.uniforms.uScale.value.setScalar(1-.055*beat);M.cor.uniforms.uPivot.value.copy(M.heart.uniforms.uPivot.value);M.cor.uniforms.uScale.value.setScalar(1.006-.055*beat);
 const db=A.box.diaphragm;M.dia.uniforms.uDome.value.set(mix(.022,-.012,lung)-.03*jerk,db.min.y+.06,db.max.y);M.dia.uniforms.uGlowK.value=inD?.03+.55*jerk:0;
 const sq=ss(at('spleen')+.9,at('spleen')+1.7,t)*(1-ss(at('spleen',1),at('spleen',1)+.8,t)),sb=A.box.spleen.getCenter(V(0,0,0));M.spl.uniforms.uPivot.value.copy(sb);M.spl.uniforms.uScale.value.setScalar(1-.2*sq);const inS=ss(at('spleen')-.1,at('spleen')+.4,t)*(1-ss(at('spleen',1)+.1,at('spleen',1)+.5,t));M.spl.uniforms.uGlowK.value=inS*(.25+.5*sq);
 const inA=ss(at('alarm')-.1,at('alarm')+.4,t)*(1-ss(at('alarm',1)+.1,at('alarm',1)+.5,t)),bl2=.5+.5*Math.sin(t*9);M.stem.uniforms.uGlowK.value=inA*(.4+1.1*bl2)*ss(at('alarm')+1,at('alarm')+1.6,t);
 const inX=ss(at('danger'),at('danger')+.8,t)*(1-ss(REL,REL+.5,t)),dark=ss(at('silent'),at('blackout')+1.6,t)*(1-ss(REL-.2,REL+.5,t));
 const inR=ss(at('rush'),at('rush')+1.5,t);M.brain.uniforms.uGlowK.value=inR*.45*(1-ss(at('end')+.6,T.duration,t));M.brain.uniforms.uDim.value=1-.75*dark;M.skin.uniforms.uDim.value=1-.3*dark;M.skin.uniforms.uYcut.value=1.0;M.lung.uniforms.uDim.value=1-.5*dark;
 // қанның түсі: оттегі азайған сайын қоюланады
 const ox=clamp(held/60);const dO=t>REL?mix(ox,0,ss(REL+.8,REL+2.5,t)):ox;M.art.uniforms.uColor.value.setRGB(mix(.52,.26,dO+.4*dark),mix(.02,.014,dO),mix(.025,.075,dO));M.art.uniforms.uPulse.value=.55+.5*inR;
 // фокус: артық мүшелерді жасыру
 const P=A.parts,vis=(re,v)=>{for(const n in P)if(re.test(n))P[n].visible=v};const near=(a,b)=>t>=at(a)-.1&&t<at(b,1)+.25;
 vis(/./,true);const heartShot=t>at('heart')+.35&&t<at('urge')+.15;const noRib=near('lungs','heart')||heartShot||near('spleen','spleen')||near('alarm','alarm');vis(/^(ribs|sternum|clavicle|scapula|cartilage)/,!noRib);vis(/^arteries_thorax$/,!noRib);vis(/^lung(vol)?_l$/,!heartShot);if(heartShot)vis(/^veins_/,false);
 if(near('spleen','spleen'))vis(/^(liver|stomach|colon|small_intestine|pancreas|kidney_r|lung.*|diaphragm|pelvis|heart|coronary.*|humerus.*|arteries_arm.*|veins_arm.*)$/,false);if(near('spleen','spleen'))vis(/^(kidney_l|stomach|heart)$/,true);
 if(near('diaphragm','minute'))vis(/^(liver|stomach|colon|small_intestine|pancreas|spleen|kidney_.|veins_abdomen|arteries_abdomen|humerus.*|arteries_arm.*|veins_arm.*|pelvis)$/,false);
 if(inA>0||near('silent','silent')||(inR>.6&&t<at('end')))vis(/^(humerus|arteries_arm|veins_arm)/,false);
 // бөлшектер
 const na=(t<at('heart')?1-ss(1.7,2.3,t):0)+(t>REL?r2*(1-ss(REL+1.8,REL+2.4,t)):0);air.visible=na>.01;air.material.uniforms.a.value=na;
 if(air.visible)setP(air,i=>{const u=(rnd(i)+t*.75)%1,s=rnd(i+50)<.5?-1:1;if(u<.45){const q=u/.45;return[(rnd(i+9)-.5)*.014,mix(1.56,1.375,q),mix(.075,-.012,ss(0,.35,q))+(rnd(i+5)-.5)*.012]}const q=(u-.45)/.55;return[s*(.012+q*(.05+.05*rnd(i+8))),1.375-q*(.05+.2*rnd(i+4)),-.012+q*(rnd(i+6)-.45)*.13]});
 splenic.visible=sq>.02;splenic.material.uniforms.a.value=sq;if(splenic.visible)setP(splenic,i=>{const u=(rnd(i)+(t-at('spleen'))*.55)%1,a=rnd(i+3)*6.28,h=u*.2;return[mix(sb.x-.015,.0,ss(0,.55,u))+Math.cos(a)*.012,sb.y+(u>.5?(u-.5)*.3:0)+Math.sin(a)*.012+(rnd(i+8)-.5)*.02*(1-u),mix(sb.z,.0,u)+(rnd(i+7)-.5)*.015]});
 rush.visible=inR>.02;rush.material.uniforms.a.value=inR*(1-ss(at('end')+.8,T.duration-.1,t));if(rush.visible)setP(rush,i=>{const u=(rnd(i)+t*.5)%1,s=i%2?1:-1;const y=mix(1.28,1.6,u),x=s*mix(.008,.032,ss(.1,.6,u))+(rnd(i+2)-.5)*(u>.8?.09*(u-.8)/.2+.008:.008);return[x,y+(u>.8?rnd(i+4)*.06*(u-.8)/.2:0),mix(.01,.015,u)+(rnd(i+3)-.5)*(u>.8?.12*(u-.8)/.2+.008:.008)]});
 // --- сурет
 g.globalCompositeOperation='source-over';g.globalAlpha=1;g.filter='none';g.fillStyle=bg;g.fillRect(0,0,1080,1920);
 g.fillStyle='#7fc4ff';for(let i=0;i<46;i++){const y=((rnd(i)*2100-t*(12+30*rnd(i+4)))%2100+2100)%2100-90,x=rnd(i+20)*1080+Math.sin(t*.4+i)*22,r=2+rnd(i+11)*(i%9?5:26);g.globalAlpha=(i%9?.22:.05);g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.globalAlpha=1;
 const v0=at('co2')-.15,v1=at('alarm')-.2,vk=ss(v0-.2,v0+.15,t)*(1-ss(v1-.15,v1+.2,t));
 const draw=(sc,a)=>{R.render(sc,camera);g.globalAlpha=a;g.drawImage(R.domElement,0,0,1080,1920);const b=bl.getContext('2d');b.globalCompositeOperation='copy';b.filter='blur(5px) brightness(1.15)';b.drawImage(R.domElement,0,0,135,240);g.globalCompositeOperation='screen';g.globalAlpha=.42*a;g.drawImage(bl,0,0,1080,1920);g.globalCompositeOperation='source-over';g.globalAlpha=1};
 if(vk<1){const c=TH?TH.cam:cam(keys,t);camera.fov=30;camera.position.set(...c.p);if(jerk)camera.position.y+=.012*jerk;camera.lookAt(...c.t);camera.setViewOffset(1080,1920,0,TH?0:-150*ss(2,4,t)*(1-ss(at('end')+.3,T.duration,t)),1080,1920);camera.updateProjectionMatrix();draw(body,1)}
 const bc=camera.clone();if(vk>0){camera.clearViewOffset();vessel(t,ss(v0,v1-.6,t)*.95+.05);camera.updateProjectionMatrix();draw(ves,vk)}
 if(inX>0){const s=near('blackout','blackout')?ss(at('blackout')+1.6,at('blackout')+2.4,t)*(1-ss(REL-.1,REL+.3,t)):0;if(s>0){g.globalAlpha=s;const w=g.createLinearGradient(0,0,0,1920);w.addColorStop(0,'rgba(40,150,200,.35)');w.addColorStop(1,'rgba(0,20,60,.8)');g.fillStyle=w;g.fillRect(0,0,1080,1920);g.strokeStyle='rgba(200,245,255,.35)';g.lineWidth=5;for(let j=0;j<5;j++){g.beginPath();for(let x=0;x<=1080;x+=20){const y=90+j*34+Math.sin(x*.012+t*2+j)*16+Math.sin(x*.027-t*1.4+j*2)*8;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}g.globalAlpha=1}}
 {const v=g.createRadialGradient(540,960,500,540,960,1200);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${.55+.4*dark})`);g.fillStyle=v;g.fillRect(0,0,1080,1920)}
 if(inA>0){const v=g.createRadialGradient(540,960,620,540,960,1200);v.addColorStop(0,'rgba(255,20,10,0)');v.addColorStop(1,`rgba(255,20,10,${.38*inA*bl2})`);g.fillStyle=v;g.fillRect(0,0,1080,1920)}
 const fl=Math.exp(-Math.pow((t-REL-.65)/.13,2));if(fl>.02){g.fillStyle=`rgba(190,240,255,${.45*fl})`;g.fillRect(0,0,1080,1920)}
 if(TH){TH.draw(bc);return cv.toDataURL('image/jpeg',.95)}
 // --- белгілер
 const on=(id,a=.4,b=.1)=>ss(at(id)+a,at(id)+a+.35,t)*(1-ss(at(id,1)+b-.2,at(id,1)+b,t));
 label(g,bc,V(-.085,1.28,.05),'Lungs: up to 6 L',on('lungs',1.3),60,-330,'#8fe6ff');label(g,bc,V(.03,1.26,.06),'Heart',on('heart',1),200,-330,'#ff9a90');
 const cs=A.box.brainstem.getCenter(V(0,0,0));label(g,bc,V(.03,1.475,.01),'Carotid sensors',on('alarm',.7),-90,250,'#ffd84a');label(g,bc,cs,'Brainstem',on('alarm',1.4),-260,-250,'#ff8a7a');
 label(g,bc,sb,'Spleen',on('spleen',.5),60,-330,'#ff9ac0');label(g,bc,V(-.07,db.max.y-.03,.06),'Diaphragm',on('diaphragm',.8,.4),-40,330,'#ffb27a');
 // --- таймер мен көрсеткіштер
 const ui=ss(HOLD-.2,HOLD+.2,t);if(ui>0){g.save();g.globalAlpha=ui;const x=540,y=262;g.textAlign='center';g.textBaseline='middle';const s=t<REL?1+.05*Math.exp(-((t-HOLD)%1)*9):1.12;g.translate(x,y);g.scale(s,s);
  g.fillStyle='rgba(3,10,24,.72)';g.beginPath();g.roundRect(-190,-72,380,144,72);g.fill();g.lineWidth=7;g.strokeStyle=t>=REL?'#7CFFB2':'rgba(255,255,255,.22)';g.stroke();if(t<REL){g.strokeStyle='#4fd8ff';g.setLineDash([1000*(held%1),2000]);g.stroke();g.setLineDash([])}
  g.font='900 104px R';g.fillStyle=t>=REL?'#7CFFB2':'#fff';const h=Math.floor(held);g.fillText(`0:${String(h).padStart(2,'0')}`,0,7);g.restore();
  g.save();g.globalAlpha=ui;g.textAlign='center';g.font='800 34px R';g.fillStyle='rgba(255,255,255,.85)';if(t<REL&&!inX)g.fillText(t<at('heart')?'HOLD YOUR BREATH':'STILL HOLDING?',540,376);if(inX>0&&t<REL){g.globalAlpha=inX;g.fillStyle='#ffd84a';g.fillText('IF YOU BREATHE FAST FIRST',540,376)}g.restore();
  const show=ss(at('urge'),at('urge')+.4,t)*(1-ss(at('end')-.2,at('end')+.2,t));let O2=1-.45*clamp(held/60),C2=.3+.55*clamp(held/50);if(inX>0){O2=mix(O2,mix(1,.16,ss(at('danger',1),at('blackout')+1.6,t)),inX);C2=mix(C2,mix(.12,.34,ss(at('danger',1),at('blackout',1),t)),inX)}if(t>REL){O2=mix(O2,1,ss(REL+.6,REL+3,t));C2=mix(C2,.3,ss(REL+.2,REL+3,t))}
  const bar=(y,n,v,c)=>{g.fillStyle='rgba(3,10,24,.7)';g.beginPath();g.roundRect(150,y-29,780,58,29);g.fill();g.font='800 34px R';g.textAlign='left';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(n,178,y+2);if(n=='CO'){g.font='800 24px R';g.fillText('2',232,y+12)}g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.roundRect(370,y-13,530,26,13);g.fill();g.fillStyle=c;g.beginPath();g.roundRect(370,y-13,Math.max(26,530*v),26,13);g.fill()};
  if(show>0){g.save();g.globalAlpha=show;bar(446,'OXYGEN',O2,O2<.35?'#ff4a3d':'#4fd8ff');bar(516,'CO',C2,'#ffb52e');g.restore()}}
 const wn=1-ss(3.4,3.8,t);if(wn>0){g.save();g.globalAlpha=wn;g.font='800 36px R';g.textAlign='center';g.fillStyle='rgba(255,255,255,.9)';g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=8;for(const[s,y]of[['Sit down. Stop any time.',1530],['Skip it if pregnant or if you have a heart or lung condition.',1578]]){g.font=`800 ${y>1540?30:38}px R`;g.strokeText(s,540,y);g.fillText(s,540,y)}g.restore()}
 const nw=ss(at('blackout')+1.9,at('blackout')+2.3,t)*(1-ss(REL-.1,REL+.1,t));if(nw>0){g.save();g.globalAlpha=nw;g.fillStyle='#e3211b';g.beginPath();g.roundRect(170,620,740,120,24);g.fill();g.font='900 68px R';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText('NEVER IN WATER',540,684);g.restore()}
 const hk=1-ss(1.75,2.0,t);if(hk>0){g.save();g.globalAlpha=hk;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const z=1+.05*ss(0,1.8,t);g.translate(540,300);g.scale(z,z);g.strokeStyle='rgba(2,6,16,.95)';g.lineWidth=24;[['CAN YOU LAST',84,-60,'#fff'],[`${Math.floor(REL-HOLD)} SECONDS?`,136,56,'#FFD84A']].forEach(([s,f,y,c])=>{g.font=`900 ${f}px R`;g.strokeText(s,0,y);g.fillStyle=c;g.fillText(s,0,y)});g.restore()}
 caption(g,T.lines,t);return cv.toDataURL('image/jpeg',.94)}

// превью: мәтін ортаңғы 4:5 аймақта (y 285..1635), тор көрінісінде қиылмайды
const big=(s,y,f,c,w=990)=>{g.save();g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';do{g.font=`900 ${f}px R`;f-=2}while(g.measureText(s).width>w);g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=40;g.strokeStyle='#020610';g.lineWidth=36;g.strokeText(s,540,y);g.shadowBlur=0;g.fillStyle=c;g.fillText(s,540,y);g.restore()};
export function thumb(v){const T_={
 A:{t:4.3,cam:{p:[-.12,1.42,1.5],t:[0,1.395,0]},draw(){big('CAN YOU LAST',1290,130,'#fff');big('51 SEC?',1465,250,'#FFD84A')}},
 B:{t:24.17,cam:{p:[1.02,1.6,.42],t:[0,1.56,.0]},draw(){big("DON'T",1290,190,'#fff');big('BREATHE',1470,230,'#FF4A3D')}}};
 TH=T_[v];const r=frame(TH.t);TH=null;return r}
