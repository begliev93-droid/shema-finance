const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const f=process.argv[2],o=process.argv[3];const svg=fs.readFileSync(f,'utf8');const [,w,h]=svg.match(/width="(\d+)" height="(\d+)"/);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h}});await p.setContent(`<body style="margin:0">${svg}</body>`);await p.screenshot({path:o});await b.close();})();
