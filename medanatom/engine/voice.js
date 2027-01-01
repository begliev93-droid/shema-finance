// Өз дауысың: рентген-адам (puff) + екі ішкі құлақ (үлкейтілген), көмей мен дауыс байламы (алтын ішек тәрізді), микрофон, сүйек өткізгіш құлаққап, дабыл (loud)
import {THREE,V,clamp,ss,mix,rnd,soft} from '/engine/piercing.js';import {tickle} from '/engine/tickle.js';import {loud} from '/engine/loud.js';
export {THREE,V,clamp,ss,mix,rnd};export {studio,lights} from '/engine/piercing.js';
const sh=(m,c=true,r=true)=>{m.castShadow=c;m.receiveShadow=r;m.frustumCulled=false;return m},ME=(g,m,c,r)=>sh(new THREE.Mesh(g,m),c,r);
const SF=(k,o,c='',x='')=>{const m=soft(o,c,x);m.customProgramCacheKey=()=>'vo_'+k;return m};
export async function voice(){const[P,E]=await Promise.all([tickle(),loud()]);
 // --- ішкі құлақ (екі жақ), канал
 const gl={value:0},inner=new THREE.Group(),lg=E.laby.geometry.clone();lg.deleteAttribute('color');const im=SF('in',{c:'#ffc84a',r:.25,cc:1,ss:'#ffb030',sk:.7,env:.9,u:{uG:gl}},'c*=1.+uG*.8;','uniform float uG;');
 for(const s of[1,-1]){const q=ME(lg,im,false);q.scale.set(s*.034,.034,.034);q.position.set(s*(.40+11*.034),6.60-2.7*.034,.05+.034);inner.add(q)}P.man.add(inner);
 // құлақ қалқаны: шыны тәрізді, шамамен нақты өлшемде
 const pin=new THREE.Group(),pm=SF('pin',{c:'#a8d8ff',r:.3,cc:.8,ss:'#8ad0ff',sk:.5,tr:1,a:.62,env:.8},'if(vL.z<.02)discard;'),pe=E.ear.children[0].geometry;for(const s of[1,-1]){const o=new THREE.Group(),q=ME(pe,pm,false);q.renderOrder=6;q.rotation.y=Math.PI/2;q.scale.setScalar(.125);q.position.set(.70,6.60,.02);o.scale.x=s;o.add(q);pin.add(o)}P.man.add(pin);
 // --- көмей: R≈1. фолдтар — екі алтын лента, алдында түйіседі, артында ашық
 const larynx=()=>{const o=new THREE.Group(),car=SF('car',{c:'#8fd8ff',r:.22,cc:1,ss:'#c0f0ff',sk:.6,tr:1,a:.34,side:2}),tr=SF('tr',{c:'#f2a59c',r:.36,cc:.7,ss:'#ff7a6a',sk:.5,side:2}),ri=SF('ri',{c:'#dff0ff',r:.3,cc:.8,ss:'#b0e0ff',sk:.4});
  // қалқан шеміршек: алды қырлы, артқы жағы ашық
  const N=60,M=16,p=[],I=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const u=i/N*2-1,a=u*2.0,v=j/M,r=1.22+.16*Math.exp(-u*u*26),top=.95-.50*Math.exp(-u*u*60)+.10*Math.abs(u),y=mix(-.85+.18*Math.cos(u*3.1),top,v);p.push(Math.sin(a)*r*(1+.05*v),y,Math.cos(a)*r*1.05);if(i&&j){const k=j*(N+1)+i;I.push(k,k-1,k-N-1,k-1,k-N-2,k-N-1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(I);g.computeVertexNormals();const sd=ME(g,car,false);car.depthWrite=false;sd.renderOrder=3;sd.visible=false;o.add(sd);
  const tb=ME(new THREE.CylinderGeometry(.86,.86,7,70,1,true),tr);tb.position.y=-3.85;o.add(tb);for(let i=0;i<9;i++){const q=ME(new THREE.TorusGeometry(.90,.13,18,70).rotateX(Math.PI/2),ri);q.position.y=-.42-i*.52;q.scale.y=i?1:1.35;o.add(q)}
  const fm=SF('vf',{c:'#ffd36a',r:.18,cc:1,ss:'#ffb040',sk:.7,env:1}),F=[];for(const s of[-1,1]){const g=new THREE.BufferGeometry(),n=36,m=18;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*(m+1)*3),3));const ix=[];for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){const k=i*(m+1)+j;ix.push(k,k-1,k-m-1,k-1,k-m-2,k-m-1)}g.setIndex(ix);const q=ME(g,fm);fm.side=2;F.push([s,g,n,m]);o.add(q)}
  const pad=new THREE.SphereGeometry(1,30,22);for(const s of[-1,1]){const q=ME(pad,ri);q.scale.set(.17,.17,.15);q.position.set(s*.44,-.34,-.74);o.add(q)}
  // op — ашықтық, amp — тербеліс
  o.pose=(t,op=.5,amp=.1)=>{for(const[s,g,n,m]of F){const a=g.attributes.position;for(let i=0;i<=n;i++){const u=i/n,b=Math.sin(Math.PI*u),x=s*(.03+.72*op*u+amp*b*(1+Math.sin(t*40))*.5),y=-.36+amp*.9*b*Math.sin(t*40+1),z=mix(.90,-.80,u);for(let j=0;j<=m;j++){const c=j/m*6.28319;a.setXYZ(i*(m+1)+j,x+s*.07+.085*Math.cos(c)*(1+.5*b),y+.11*Math.sin(c),z)}}a.needsUpdate=true;g.computeVertexNormals()}};o.pose(0);return o};
 const lar=larynx(),lm=larynx();lm.scale.setScalar(.27);lm.position.set(0,5.22,.46);P.man.add(lm);lm.children.forEach((q,i)=>{if(i==0)q.visible=false});
 // --- микрофон
 const mic=new THREE.Group(),cr=new THREE.MeshPhysicalMaterial({color:'#dfe3f2',metalness:.85,roughness:.28,clearcoat:1,envMapIntensity:1.2}),gr=SF('gr',{c:'#cfd3ea',r:.35,cc:.8,ss:'#ffffff',sk:.3,env:1},'float a=sin(vL.x*26.+vL.y*26.)*sin(vL.x*26.-vL.y*26.);c*=.35+.75*smoothstep(-.1,.5,abs(a));'),bd=SF('bd',{c:'#4a2f86',r:.25,cc:1,ss:'#b48cff',sk:.4});
 {const q=ME(new THREE.SphereGeometry(1,60,44),gr);q.scale.set(.95,1.05,.95);mic.add(q);const b=ME(new THREE.TorusGeometry(.95,.10,18,70).rotateX(Math.PI/2),cr);b.position.y=-.12;mic.add(b);const h=ME(new THREE.CylinderGeometry(.72,.42,4.6,60),bd);h.position.y=-3.15;mic.add(h);const c=ME(new THREE.CylinderGeometry(.84,.74,.5,60),cr);c.position.y=-.95;mic.add(c);const s=ME(new THREE.CapsuleGeometry(.09,.25,8,18),SF('sw',{c:'#8ff5df',r:.2,cc:1,ss:'#ffffff',sk:.6}));s.position.set(0,-2.1,.62);mic.add(s)}
 // --- сүйек өткізгіш құлаққап
 const hp=new THREE.Group(),hm=SF('hp',{c:'#30b8b0',r:.25,cc:1,ss:'#a0fff0',sk:.5,env:.9}),hd=SF('hd',{c:'#1f1a38',r:.4,cc:.6,ss:'#8a7aff',sk:.3});
 for(const s of[1,-1]){const b=ME(new THREE.CapsuleGeometry(.125,.16,12,30),hm);b.position.set(s*.80,6.50,.52);b.rotation.set(.3,0,s*.12);hp.add(b);const q=ME(new THREE.SphereGeometry(.09,26,18),hd);q.position.set(s*.90,6.50,.53);hp.add(q);hp.add(ME(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.82,6.58,.50],[.90,6.86,.30],[.95,6.94,.08],[.93,6.72,-.18],[.86,6.50,-.45],[.55,6.42,-.86],[0,6.40,-1.0]].map(a=>V(a[0]*s,a[1],a[2]))),80,.048,14),hd))}P.man.add(hp);hp.visible=false;
 // екі «өз» қолы: оң/сол
 const hR=P.hand('#eeb096','#ff4a2a','#2fa8a0',-1),hL=P.hand('#eeb096','#ff4a2a','#2fa8a0',1);P.man.add(hR,hL);
 return{...P,EN:P.E,E,pin,gl,inner,lar,lm,mic,hp,hR,hL}}
