// Тело (bladder.js) + шея: позвонки, диски, мышцы. Вся голова наклоняется вперёд: изгиб считается в вершинных шейдерах (uBend, радианы). Телефон, гири, шар
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {V,ss,mix} from '/engine/lib.js';
import {body,M} from '/engine/bladder.js';
const Y0=143.5,Y1=155.5,Z0=-2.6,LN=Y1-Y0;
// вес кости: сзади — от T1 до атланта, спереди граница ниже, чтобы подбородок шёл вместе с головой
const BD=`uniform float uBend;
void bend(inout vec3 p,inout vec3 n){float s=clamp((p.y+max(p.z+1.,0.)*.72-${Y0.toFixed(1)})/${LN.toFixed(1)},0.,1.);s*=smoothstep(12.5,8.5,abs(p.x));s=mix(s,s*s*(3.-2.*s),.35);float a=uBend*s,c=cos(a),q=sin(a);if(abs(uBend)<1e-4||s<=0.)return;vec3 o=vec3(0.,${Y0.toFixed(1)}+s*${LN.toFixed(1)},${Z0.toFixed(1)}),d=p-o;vec2 k=vec2(sin(a)/uBend,(1.-cos(a))/uBend)*${LN.toFixed(1)};p=vec3(p.x,${Y0.toFixed(1)}+k.x+d.y*c-d.z*q,${Z0.toFixed(1)}+k.y+d.y*q+d.z*c);n=vec3(n.x,n.y*c-n.z*q,n.y*q+n.z*c);}
`;
// та же формула для точек на экране
export const bendP=(p,B)=>{const s0=Math.min(1,Math.max(0,(p.y+Math.max(p.z+1,0)*.72-Y0)/LN)),s=s0*ss(12.5,8.5,Math.abs(p.x)),w=mix(s,s*s*(3-2*s),.35),a=B*w;if(Math.abs(B)<1e-4||w<=0)return p.clone();const c=Math.cos(a),q=Math.sin(a),y=p.y-(Y0+w*LN),z=p.z-Z0;return V(p.x,Y0+Math.sin(a)/B*LN+y*c-z*q,Z0+(1-Math.cos(a))/B*LN+y*q+z*c)};
export async function neck(){const A=await body(),J=await(await fetch('/models/neck.json')).json(),B=await(await fetch('/models/neck.bin')).arrayBuffer(),by={},uB={value:0};
 for(const[k,a,b,gc,o]of[['vert','#e8dcc0','#b8a888','#ff5030',4],['disc','#7fb8d8','#4a86ac','#ff4020',4],['trap','#b83c36','#7a1e1e','#ff4020',5],['deep','#c84a40','#8a2624','#ff5020',5],['scm','#b83c36','#7a1e1e','#ff4020',5],['girdle','#d8ccb0','#a8987c','#ffb040',4]]){const h=J[k],q=new THREE.BufferGeometry();for(const n of['position','normal'])q.setAttribute(n,new THREE.BufferAttribute(new Float32Array(B,h[n][0],h.v*3),3));q.setIndex(new THREE.BufferAttribute(new Uint32Array(B,h.i,h.c),1));const x=new THREE.Mesh(q,M(0,a,b,{gc,ns:k=='vert'?1.6:.9}));x.frustumCulled=false;x.renderOrder=o;by[k]=x;A.g.add(x)}
 // «рог» на затылке — для мифа
 {const q=new THREE.ConeGeometry(.75,3.4,28,8);q.rotateX(-1.9);q.translate(0,158.2,-13);const x=new THREE.Mesh(q,M(0,'#f0e4c8','#c0b090',{gc:'#ff5030',ns:2}));x.frustumCulled=false;x.renderOrder=9;by.horn=x;A.g.add(x)}
 A.g.traverse(m=>{const t=m.material;if(!t?.isShaderMaterial||t.uniforms.uBend)return;t.uniforms.uBend=uB;let v=t.vertexShader;const i=v.indexOf('void main()');v=v.slice(0,i)+BD+v.slice(i);
  if(v.includes('vec4 w4=modelMatrix*vec4(p,1.);'))v=v.replace('vec4 w4=modelMatrix*vec4(p,1.);','vec3 nb=normal;bend(p,nb);vec4 w4=modelMatrix*vec4(p,1.);').replace('mat3(modelMatrix)*normal','mat3(modelMatrix)*nb');
  else{const c=v.match(/vec4 w=m\*vec4\(p,1\.\)/);if(!c)throw Error('шейдер не распознан: '+v.slice(-500));v=v.replace(c[0],'bend(p,n);'+c[0])}
  t.vertexShader=v;t.needsUpdate=true});
 // bend — угол в градусах; vt, dk, tr, dp, sc, gd — видимость; g* — свечение
 const pose=(o={})=>{A.pose(o);const{bend=0,vt=0,gv=0,dk=vt,gd_=0,tr=0,gt=0,dp=0,gm=0,sc=0,gs=0,gd=0,horn=0,dim=1}=o;uB.value=bend*Math.PI/180;for(const[k,a,g]of[['vert',vt,gv],['disc',dk,gd_],['trap',tr,gt],['deep',dp,gm],['scm',sc,gs],['girdle',gd,0],['horn',horn,0]]){by[k].visible=a>.01;const u=by[k].material.uniforms;u.uA.value=Math.min(1,a);u.uGl.value=g;u.uDim.value=dim;by[k].material.depthWrite=a>.9}};
 return{...A,by:{...A.by,...by},pose,uB}}
// телефон и гири: материалы three.js со светом, в той же сцене координат (см)
export function props(){const sc=new THREE.Scene(),S=(c,r=.4,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,...o});sc.add(new THREE.HemisphereLight('#dceaff','#30241c',1.2));const k=new THREE.DirectionalLight('#fff2e0',3);k.position.set(-5,8,9);sc.add(k);const r=new THREE.DirectionalLight('#8fc8ff',2.2);r.position.set(7,3,-6);sc.add(r);
 const ph=new THREE.Group(),bo=new THREE.Mesh(new RoundedBoxGeometry(7.6,15.8,.9,6,.42),S('#1a1e28',.25,{clearcoat:1,metalness:.3}));ph.add(bo);const cv=Object.assign(document.createElement('canvas'),{width:360,height:760}),x=cv.getContext('2d'),q=x.createLinearGradient(0,0,0,760);q.addColorStop(0,'#4a8cff');q.addColorStop(1,'#b45aff');x.fillStyle=q;x.fillRect(0,0,360,760);x.fillStyle='rgba(255,255,255,.88)';for(const[a,b,w,h]of[[30,90,300,250],[30,370,210,34],[30,420,270,24],[30,490,300,220]]){x.beginPath();x.roundRect(a,b,w,h,18);x.fill()}const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const scn=new THREE.Mesh(new THREE.PlaneGeometry(7,15.1),new THREE.MeshBasicMaterial({map:tx}));scn.position.z=.47;ph.add(scn);const cam=new THREE.Mesh(new RoundedBoxGeometry(2.6,2.6,.3,4,.14),S('#2a3040',.3,{clearcoat:1}));cam.position.set(1.9,5.7,-.5);ph.add(cam);sc.add(ph);
 // гиря: корпус, ручка; высота ≈ 4.2
 const mk=c=>{const g=new THREE.Group(),m=S(c,.42,{metalness:.35,clearcoat:.4}),V2=(a,b)=>new THREE.Vector2(a,b);g.add(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve([[0,-1.5],[.95,-1.5],[1.45,-.9],[1.6,0],[1.35,.85],[.8,1.3],[0,1.42]].map(p=>V2(...p))).getPoints(60),64),m));g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.85,1.0,0],[-1.0,1.8,0],[-.62,2.55,0],[.62,2.55,0],[1.0,1.8,0],[.85,1.0,0]].map(p=>V(...p))),60,.27,18),m));sc.add(g);return g};const w=[mk('#3a7ab8'),mk('#c8382a')];
 // телефон: [x,y,z, наклонX, поворотY, масштаб]; гири: [[x,y,z,масштаб], …]
 const set=(p,W=[])=>{ph.visible=!!p;if(p){ph.position.set(p[0],p[1],p[2]);ph.rotation.set(p[3]??0,p[4]??0,p[6]??0,'YXZ');ph.scale.setScalar(p[5]??1)}w.forEach((g,i)=>{const a=W[i];g.visible=!!a;if(a){g.position.set(a[0],a[1],a[2]);g.scale.setScalar(Math.max(a[3],1e-4));g.rotation.y=a[4]??0}})};set();return{g:sc,set}}
