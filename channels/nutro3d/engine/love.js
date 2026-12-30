// Тело (night.js) + глубокие отделы мозга: хвостатое ядро, островок, гипоталамус, зона дофамина (VTA) и прилежащее ядро; синапс с дофамином. Модели: build_love.py
import * as THREE from 'three';
import {V,ss,mix,rnd as rn} from '/engine/lib.js';
import {M} from '/engine/bladder.js';
import {night} from '/engine/night.js';
export async function loveBody(){const A=await night(),J=await(await fetch('/models/love.json')).json(),B=await(await fetch('/models/love.bin')).arrayBuffer(),by={};
 const ad=(k,q,a,b,gc)=>{const x=new THREE.Mesh(q,M(0,a,b,{gc,ns:2.5}));x.frustumCulled=false;x.renderOrder=6;by[k]=x;A.g.add(x)};
 for(const[k,a,b,gc]of[['caud','#e8a070','#b86a48','#ffb030'],['ins','#d07878','#9a4a50','#ff4030'],['hyp','#e8c070','#b88a40','#ffd050']]){const h=J[k],q=new THREE.BufferGeometry();for(const n of['position','normal'])q.setAttribute(n,new THREE.BufferAttribute(new Float32Array(B,h[n][0],h.v*3),3));q.setIndex(new THREE.BufferAttribute(new Uint32Array(B,h.i,h.c),1));ad(k,q,a,b,gc)}
 // VTA — у верха ствола, прилежащее ядро — впереди под хвостатым: маленькие зоны, показаны эллипсоидами
 const two=(x,y,z,a,b,c)=>{const P=[],N=[],I=[];let o=0;for(const s of[-1,1]){const q=new THREE.SphereGeometry(1,32,24);q.scale(a,b,c);q.translate(s*x,y,z);P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);I.push(...Array.from(q.index.array,i=>i+o));o+=q.attributes.position.count}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g};
 ad('vta',two(.45,161.3,-1.0,.42,.30,.48),'#ffc050','#e08020','#ffb020');ad('nac',two(1.15,162.1,1.9,.52,.42,.62),'#ffa060','#d86a30','#ff9030');
 // dp — видимость глубоких отделов; vta, cau, nac, ins, hyp — свечение 0..1.5
 const pose=(o={})=>{A.pose(o);const{dp=0,vta=0,cau=0,nac=0,ins=0,insA=0,hyp=0,dim=1}=o;for(const[k,a,g]of[['caud',dp,cau],['vta',dp,vta],['nac',dp,nac],['hyp',dp,hyp],['ins',insA,ins]]){by[k].visible=a>.01;const u=by[k].material.uniforms;u.uA.value=a;u.uGl.value=g;u.uDim.value=dim}};
 return{...A,by:{...A.by,...by},pose}}
// ---------- синапс: сверху окончание нейрона с пузырьками, снизу мембрана с рецепторами, между ними дофамин
export function synapse(){const g=new THREE.Group(),L2=`vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;vec3 L=normalize(vec3(-.45,.75,.8)),H=normalize(L+v);float d=max((dot(n,L)+.45)/1.45,0.),s=pow(max(dot(n,H),0.),50.),f=1.-max(dot(n,v),0.);`;
 const mt=(c,o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:!o.a,side:o.side??THREE.FrontSide,uniforms:{c:{value:new THREE.Color(c)},gc:{value:new THREE.Color(o.gc??'#ffb040')},gl:{value:0},a:{value:o.a??1}},vertexShader:`varying vec3 vN,vW;void main(){
 #ifdef USE_INSTANCING
 mat4 m=modelMatrix*instanceMatrix;
 #else
 mat4 m=modelMatrix;
 #endif
 vec4 w=m*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 vN,vW;uniform vec3 c,gc;uniform float gl,a;void main(){${L2}vec3 k=c*(d*1.1+.15)+vec3(1.)*s*.35+c*pow(f,2.5)*.8+gc*gl*(.25+f);gl_FragColor=vec4(pow(k,vec3(1./2.2)),a<.99?clamp(a+pow(f,1.8)*.8+s*.5,0.,1.):1.);}`});
 const P2=(x,y)=>new THREE.Vector2(x,y),lat=p=>new THREE.LatheGeometry(new THREE.SplineCurve(p.map(q=>P2(...q))).getPoints(90),96);
 const pre=new THREE.Mesh(lat([[0,1.5],[1.6,1.45],[3,1.7],[3.7,2.8],[3.3,4.4],[2.1,5.8],[1.35,7.4],[1.2,10],[1.2,16]]),mt('#6a86c8',{a:.20,side:THREE.DoubleSide}));pre.renderOrder=5;g.add(pre);
 const pm=mt('#a05a78',{gc:'#ffb030'}),post=new THREE.Mesh(lat([[0,-1.3],[1.6,-1.25],[3.2,-1.5],[4.2,-2.4],[4.1,-3.8],[2.8,-5.2],[1.8,-7],[1.5,-10],[1.5,-16]]),pm);g.add(post);
 const rm=mt('#5fc0a0',{gc:'#ffd040'}),RN=26,rc=new THREE.InstancedMesh(new THREE.TorusGeometry(.24,.12,14,28).rotateX(Math.PI/2),rm,RN),D=new THREE.Object3D();for(let i=0;i<RN;i++){const r=Math.sqrt((i+.5)/RN)*3.1,a=i*2.39996;D.position.set(Math.cos(a)*r,-1.17-.055*r*r*.45,Math.sin(a)*r);D.updateMatrix();rc.setMatrixAt(i,D.matrix)}g.add(rc);
 const VN=34,vm=mt('#f0c070',{a:.35}),vs=new THREE.InstancedMesh(new THREE.SphereGeometry(.42,24,18),vm,VN);vs.renderOrder=4;g.add(vs);const DN=260,dm=mt('#ffb020',{gc:'#ffd060'}),dp=new THREE.InstancedMesh(new THREE.SphereGeometry(.105,14,10),dm,DN);dp.frustumCulled=vs.frustumCulled=rc.frustumCulled=false;g.add(dp);dm.uniforms.gl.value=.5;
 // k — сколько дофамина 0..1
 const set=(t,k=1)=>{for(let i=0;i<VN;i++){const a=i*2.4,r=2.6*Math.sqrt(rn(i+3)),y=2.2+3*rn(i+20)*(1-r/4.5);D.position.set(Math.cos(a)*r+.06*Math.sin(t*2+i),y+.08*Math.sin(t*1.6+i*2),Math.sin(a)*r);D.scale.setScalar(1);D.updateMatrix();vs.setMatrixAt(i,D.matrix)}
  for(let i=0;i<DN;i++){const a=i*2.39996,r=2.9*Math.sqrt(rn(i+60)),u=((t*(.45+.3*rn(i+90))+rn(i+120))%1),y=mix(1.6,-1.1-.02*r*r,u);D.position.set(Math.cos(a)*r+.25*Math.sin(t*3+i),y,Math.sin(a)*r+.2*Math.cos(t*2.6+i));D.scale.setScalar(rn(i+200)<k?Math.min(1,u*8,(1-u)*8):1e-5);D.updateMatrix();dp.setMatrixAt(i,D.matrix)}
  vs.instanceMatrix.needsUpdate=dp.instanceMatrix.needsUpdate=true;pm.uniforms.gl.value=.45*k*(.8+.2*Math.sin(t*6));rm.uniforms.gl.value=.7*k};set(0);return{g,set}}
