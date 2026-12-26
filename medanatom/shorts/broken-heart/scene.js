// СЫНАҚ КАДР (озвучка келгенше): t=1 қалыпты, t=2 үлкейтілген, t=3 баллон тәрізді
import * as THREE from 'three';import {anatomy,mat} from '/engine/lib.js';import {heart} from '/engine/heart.js';
let R,S,B,H,cv,g,K,cam=new THREE.PerspectiveCamera(24,1080/1920,.01,20);
export async function init(k){K=k;cv=document.getElementById('c');g=cv.getContext('2d');R=new THREE.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});R.setSize(1080*K,1920*K,false);R.setClearColor(0,0);
 S=new THREE.Scene();H=await heart();H.root.children.filter(m=>m.name=='svc').forEach(m=>m.visible=false);S.add(H.root);
 const lung=mat({side:THREE.DoubleSide,c:'#c9706c',c2:'#8a3438',n:.5,ns:110,rim:'#ff9080',rk:.25}),sp=mat({c:'#b8a88c',c2:'#8f7a60',n:.3,ns:120,rk:.1}),v=mat({c:'#7a1512',rk:.15}),d=mat({c:'#8a2a24',c2:'#5e1512',n:.5,ns:110,rk:.15,side:THREE.DoubleSide});
 const A=await anatomy([[/^lungvol/,lung],[/^(spine_thoracic|ribs_.)$/,sp],[/^(vena_cava_superior|arteries_thorax)$/,mat({c:'#4a3a5a',rk:.1})],[/^throat$/,mat({c:'#b9a8a0',rk:.2})],[/^diaphragm$/,d]]);B=new THREE.Scene();B.add(A.root)}
export const info=()=>'';
const V={1:{p:[.13,1.33,.46],t:[.024,1.301,.02],q:.2,b:0},2:{p:[.16,1.29,.22],t:[.045,1.293,.045],q:.1,b:0},3:{p:[.13,1.33,.46],t:[.028,1.299,.02],q:.6,b:1}};
export function frame(t){const v=V[Math.round(t)]||V[1];cam.position.set(...v.p);cam.lookAt(...v.t);cam.updateProjectionMatrix();H.U.uSq.value=v.q;H.U.uBal.value=v.b;H.U.uPale.value=v.b;
 const bg=g.createRadialGradient(540,900,50,540,960,1200);bg.addColorStop(0,'#3a0d10');bg.addColorStop(1,'#080204');g.filter='none';g.fillStyle=bg;g.fillRect(0,0,1080,1920);
 R.render(B,cam);g.filter='blur(20px) brightness(.6) saturate(1.1)';g.drawImage(R.domElement,0,0,1080,1920);g.filter='none';R.render(S,cam);g.imageSmoothingQuality='high';g.drawImage(R.domElement,0,0,1080,1920);
 g.globalCompositeOperation='screen';g.globalAlpha=.22;g.filter='blur(22px) brightness(1.1)';g.drawImage(R.domElement,0,0,1080,1920);g.filter='none';g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const w=g.createRadialGradient(540,960,560,540,960,1180);w.addColorStop(0,'rgba(0,0,0,0)');w.addColorStop(1,'rgba(0,0,0,.72)');g.fillStyle=w;g.fillRect(0,0,1080,1920);return cv.toDataURL('image/jpeg',.95)}
