// Наркоз: тело целиком (cold.js) + вены левой руки, доли коры и таламус со связями, шприц, дыхательная трубка. Модели: build_narco.py
import * as THREE from 'three';
import {V,ss,mix} from '/engine/lib.js';
import {M} from '/engine/bladder.js';
import {cold} from '/engine/cold.js';
export const VEIN=new THREE.CatmullRomCurve3([[21,112,-.5],[18.5,121,-.6],[15.3,131,.4],[11,138,.9],[7,142,1.3],[2.5,141,1.8],[-1.2,138,1.8],[-1.5,133,2],[1,129,4]].map(p=>V(...p))).getPoints(70);
// центры отделов (сторона, обращённая к камере при x>0) и связи между ними
export const HUB={front:V(3.2,167.6,3.4),par:V(4.6,167.4,-6.2),temp:V(6.2,161.8,-.6),occ:V(3.2,162.6,-9.4),thal:V(.9,163.2,-1.8)};
export const LINK=[['front','par'],['front','temp'],['temp','occ'],['par','occ'],['front','thal'],['par','thal'],['occ','thal'],['temp','par']].map(([a,b])=>{const A=HUB[a],B=HUB[b],m=A.clone().lerp(B,.5);m.y+=(a=='thal'||b=='thal')?.3:1.1;m.x+=(a=='thal'||b=='thal')?.3:1.0;return new THREE.QuadraticBezierCurve3(A,m,B).getPoints(40)});
export async function narco(){const A=await cold(),J=await(await fetch('/models/narco.json')).json(),B=await(await fetch('/models/narco.bin')).arrayBuffer(),by={};
 for(const[k,a,b,gc]of[['vein','#4a6ab8','#2a3c80','#60d0ff'],['front','#e8a070','#b87048','#ffb040'],['par','#70b8e0','#4080b0','#60c8ff'],['temp','#80d098','#489868','#60ff9a'],['occ','#c090e0','#8058b0','#c880ff'],['thal','#ffd060','#d89020','#ffd040']]){const h=J[k],q=new THREE.BufferGeometry();for(const n of['position','normal'])q.setAttribute(n,new THREE.BufferAttribute(new Float32Array(B,h[n][0],h.v*3),3));q.setIndex(new THREE.BufferAttribute(new Uint32Array(B,h.i,h.c),1));const x=new THREE.Mesh(q,M(0,a,b,{gc,ns:2}));x.frustumCulled=false;x.renderOrder=k=='thal'?5:4;if(k!='vein'){x.scale.setScalar(1);}by[k]=x;A.g.add(x)}
 const ph=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:.6,...o}),tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[3,150,22],[1,155.5,15],[0,157,9.5],[0,156.2,4.5],[0,153.2,1.2],[0,149,.4],[0,144.5,-.6],[0,141,-1.6]].map(p=>V(...p))),120,.46,20),ph('#bfe8ff',{transparent:true,opacity:.85,emissive:new THREE.Color('#2a6a90')}));tube.renderOrder=7;A.g.add(tube);
 // шприц: игла смотрит вниз по локальной −y, кончик в нуле
 const sy=new THREE.Group(),cy=(r0,r1,h,y,m,o=8)=>{const x=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,40),m);x.position.y=y;x.renderOrder=o;sy.add(x);return x},gl=ph('#dff4ff',{transparent:true,opacity:.30,side:THREE.DoubleSide,depthWrite:false});
 cy(.05,.05,3,1.5,ph('#d8dee4',{metalness:.9,roughness:.25}));cy(.55,.28,.9,3.3,ph('#3a8ad8'));cy(1,1,7,7.2,gl,10);const mk=cy(.9,.9,1,4.3,ph('#f6f8f4',{roughness:.5}),9),pl=cy(.93,.93,.5,9,ph('#2a3038'),9),rod=cy(.28,.28,6,12,ph('#e8eef2'),9),cap=cy(1.1,1.1,.3,15,ph('#e8eef2'),9);cy(1.6,1.6,.22,10.7,ph('#e8eef2'),9);A.g.add(sy);
 A.g.add(new THREE.HemisphereLight('#eef6ff','#405060',1.8));const l=new THREE.DirectionalLight('#fff',2.2);l.position.set(-40,200,120);A.g.add(l);
 const pose=(o={})=>{A.pose(o);const{vein:ve=0,vg=0,reg=0,rg=[0,0,0,0,0],tube:tu=0,syr=null,dim=1}=o,s=(k,a,g)=>{by[k].visible=a>.01;const u=by[k].material.uniforms;u.uA.value=a;u.uGl.value=g;u.uDim.value=dim};s('vein',ve,vg);['front','par','temp','occ','thal'].forEach((k,i)=>s(k,reg,rg[i]));tube.visible=tu>.01;tube.material.opacity=.85*tu;
  sy.visible=!!syr;if(syr){const[d,f]=syr;sy.position.set(21+d*.35,112-d*.55,.1+d*.75);sy.quaternion.setFromUnitVectors(V(0,1,0),V(.35,-.55,.75).normalize());sy.scale.setScalar(.85);const h=Math.max(.05,6*f);mk.scale.y=h;mk.position.y=3.8+h/2;pl.position.y=3.8+h+.25;rod.position.y=pl.position.y+3;cap.position.y=pl.position.y+6}};
 return{...A,by:{...A.by,...by},pose}}
