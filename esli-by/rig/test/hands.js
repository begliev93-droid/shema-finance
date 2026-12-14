const fs=require('fs');const {handSVG,HANDS}=require('../puppet');
let s='',x=120;for(const k of Object.keys(HANDS)){s+=`<g transform="translate(${x},120) scale(5)">${handSVG('#f6c9a4',18,k,{palm:-1})}</g><text x="${x}" y="330" font-size="22" text-anchor="middle" font-family="Arial">${k}</text>`;x+=190;}
fs.writeFileSync('test/hands.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="360"><rect width="100%" height="100%" fill="#eef"/>${s}</svg>`);
