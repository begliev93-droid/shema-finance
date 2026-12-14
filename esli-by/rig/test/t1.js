const fs=require('fs');const L=require('../looks');const {place,restPose,skeleton}=require('../puppet');
const ids=Object.keys(L);let s='';let x=120;
for(const id of ids){const lk=L[id];const sk=skeleton(lk);const p=restPose(lk);
 if(id==='den'){p.hands.near={p:[60,-sk.hipH-sk.sY*-0.9- 300],shape:'wave'};}
 if(id==='igor'){p.hands.near={p:[90,-sk.hipH+sk.sY*0.5],shape:'point'};}
 if(id==='artyom'){p.hip=[0,-sk.hipH*0.7];p.lean=20;}
 s+=place(lk,p,x,780,1,1).all;x+=200;}
fs.writeFileSync('test/t1.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="820"><rect width="100%" height="100%" fill="#f6f0e4"/>${s}</svg>`);
