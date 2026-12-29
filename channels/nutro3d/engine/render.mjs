// node engine/render.mjs <short> [--stills 1,5.2,9] [--from s --to s] [--workers 3] [--scale 1]
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {spawn,execFileSync} from 'child_process';
const require=createRequire(import.meta.url);let pw;try{pw=require('playwright')}catch{pw=require(execFileSync('npm',['root','-g']).toString().trim()+'/playwright')}
const root=path.resolve(import.meta.dirname,'..'),a=process.argv.slice(2),s=a[0],opt=(k,d)=>{const i=a.indexOf('--'+k);return i<0?d:a[i+1]};
const T=JSON.parse(fs.readFileSync(`${root}/shorts/${s}/timing.json`)),FPS=30,out=`${root}/out/${s}`;fs.mkdirSync(out,{recursive:true});
const mime={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.json':'application/json'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);const f=u.startsWith('/fonts/')?path.join(root,'../../video/public',u):path.join(root,u);
 fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));
const open=async()=>{const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});
 p.on('console',m=>/error|warn/.test(m.type())&&console.log('[page]',m.text().slice(0,400)));
 await p.goto(`http://127.0.0.1:${srv.address().port}/engine/page.html?s=${s}&scale=${opt('scale','1')}`);await p.waitForFunction('window.ready',null,{timeout:90000});const r=await p.evaluate('window.ready');if(r!==1)throw Error(r);return{b,p}};
const shot=async(p,t)=>Buffer.from((await p.evaluate(t=>window.frame(t),t)).split(',')[1],'base64');
if(opt('thumb')){const{b,p}=await open();for(const v of opt('thumb').split(','))fs.writeFileSync(`${out}/thumb_${v}.jpg`,Buffer.from((await p.evaluate(v=>window.thumb(v),v)).split(',')[1],'base64'));await b.close()}
else if(opt('stills')){const{b,p}=await open();if(a.includes('--info'))console.log(await p.evaluate('window.info()'));
 for(const t of opt('stills').split(',').map(Number)){const k=Date.now();fs.writeFileSync(`${out}/still_${String(t).padStart(5,'0')}.jpg`,await shot(p,t));console.log(t,Date.now()-k,'ms')}await b.close()}
else if(opt('chunk')){ // --chunk i/n → parts/NN.mp4 (engine/full.sh)
 const[i,n]=opt('chunk').split('/').map(Number),N=Math.round(T.duration*FPS),A=Math.round(N*i/n),B=Math.round(N*(i+1)/n),d=`${out}/parts`,f=`${d}/${String(i).padStart(2,'0')}`;fs.mkdirSync(d,{recursive:true});
 if(!fs.existsSync(f+'.mp4')){const{b,p}=await open(),ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-c:v','libx264','-threads','1','-preset','veryfast','-crf','15','-pix_fmt','yuv420p',f+'.tmp.mp4'],{stdio:['pipe','inherit','inherit']}),k=Date.now();
  for(let q=A;q<B;q++)if(!ff.stdin.write(await shot(p,q/FPS)))await new Promise(r=>ff.stdin.once('drain',r));
  ff.stdin.end();const c=await new Promise(r=>ff.on('close',r));if(c)throw Error('ffmpeg '+c);fs.renameSync(f+'.tmp.mp4',f+'.mp4');await b.close();console.log(`part ${i} ${B-A}f ${((Date.now()-k)/(B-A)/1000).toFixed(2)}s/f`)}}
else{const F=Math.round(+opt('from','0')*FPS),E=Math.round(+opt('to',T.duration)*FPS),W=+opt('workers','3'),n=Math.ceil((E-F)/W);
 await Promise.all([...Array(W)].map(async(_,w)=>{const{b,p}=await open(),st=F+w*n,en=Math.min(E,st+n);
  const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',`${out}/seg${w}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let i=st;i<en;i++){if(!ff.stdin.write(await shot(p,i/FPS)))await new Promise(r=>ff.stdin.once('drain',r));if((i-st)%60==0)console.log(`w${w} ${i-st}/${en-st}`)}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()}));
 fs.writeFileSync(`${out}/list.txt`,[...Array(W)].map((_,w)=>`file seg${w}.mp4`).join('\n'));
 execFileSync('ffmpeg',['-y','-v','error','-f','concat','-i',`${out}/list.txt`,'-c','copy',`${out}/video.mp4`]);console.log('video ok')}
srv.close();process.exit(0);
