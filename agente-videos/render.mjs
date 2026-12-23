/* Uso: node render.mjs 01-reajuste-de-precos [--fps 60] [--folha t1,t2,...] [--de 0 --ate 10]
   Abre o HTML do vídeo, pede cada quadro a seek(t) e entrega ao ffmpeg. Depois som.py junta voz, trilha e efeitos. */
import {createRequire} from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import {spawn,spawnSync} from 'child_process'; import {fileURLToPath} from 'url'; import os from 'os';
const require=createRequire(import.meta.url), {chromium}=require('playwright');
const aqui=path.dirname(fileURLToPath(import.meta.url)), arg=(n,d)=>{const i=process.argv.indexOf('--'+n); return i<0?d:process.argv[i+1]};
const id=process.argv[2], fps=+arg('fps',60), folha=arg('folha'), B=path.join(aqui,'build'); fs.mkdirSync(B,{recursive:true});
const tipos={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const raiz=path.join(aqui,'..'); // a pasta do site, para usar as fotos da marca
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(new URL(q.url,'http://x').pathname)); if(!f.startsWith(raiz)||!fs.existsSync(f)){r.writeHead(404); return r.end()} r.writeHead(200,{'content-type':tipos[path.extname(f)]||'application/octet-stream','cache-control':'max-age=3600'}); fs.createReadStream(f).pipe(r)}).listen(0);
await new Promise(r=>srv.on('listening',r)); const url=`http://127.0.0.1:${srv.address().port}/agente-videos/videos/${id}.html`;
const nav=await chromium.launch({args:['--force-color-profile=srgb','--disable-lcd-text']});
async function abre(){const p=await nav.newPage({viewport:{width:1920,height:1080}}); p.on('pageerror',e=>{console.error('ERRO',e.message); process.exitCode=1}); p.on('console',m=>m.type()==='error'&&console.error(m.text())); await p.goto(url); await p.waitForFunction('window.OK===true',null,{timeout:30000}); const c=await p.context().newCDPSession(p); return {p,foto:async(t,q=93)=>{await p.evaluate(t=>seek(t),t); return Buffer.from((await c.send('Page.captureScreenshot',{format:'jpeg',quality:q,optimizeForSpeed:true})).data,'base64')}}}
const a=await abre(), meta=await a.p.evaluate('META'); fs.writeFileSync(path.join(B,id+'.json'),JSON.stringify(meta));
if(folha!==undefined){ // folha de contato: confere o visual sem renderizar tudo
  const ts=folha.includes(',')||!folha.includes('x')?folha.split(',').map(Number):(()=>{const n=+folha.slice(1); return [...Array(n)].map((_,i)=>(i+.5)*meta.dur/n)})();
  const d=path.join(B,'folha-'+id); fs.rmSync(d,{recursive:true,force:true}); fs.mkdirSync(d,{recursive:true});
  for(const [i,t] of ts.entries()) fs.writeFileSync(path.join(d,String(i).padStart(3,'0')+'.jpg'),await a.foto(Math.min(t,meta.dur-.01),88));
  const col=+arg('col',Math.min(4,ts.length)), lar=+arg('lar',Math.floor(2000/col)); spawnSync('ffmpeg',['-v','error','-y','-i',path.join(d,'%03d.jpg'),'-vf',`scale=${lar}:-1,tile=${col}x${Math.ceil(ts.length/col)}:padding=6:color=red`,'-frames:v','1',path.join(B,id+'-folha.png')],{stdio:'inherit'});
  console.log('duração',meta.dur,ts.map(t=>t.toFixed(1)).join(' ')); await nav.close(); srv.close(); process.exit()}
const de=+arg('de',0), ate=+arg('ate',meta.dur), n0=Math.round(de*fps), n1=Math.round(ate*fps), N=+arg('n',os.cpus().length), t0=Date.now(), partes=[];
let feito=0; const pags=[a,...await Promise.all([...Array(N-1)].map(abre))];
await Promise.all(pags.map(async(w,k)=>{const i0=n0+Math.floor((n1-n0)*k/N), i1=n0+Math.floor((n1-n0)*(k+1)/N), f=path.join(B,`${id}.${k}.mp4`); partes[k]=f;
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',String(fps),'-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','15','-threads','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g',String(fps*2),f],{stdio:['pipe','inherit','inherit']});
  for(let i=i0;i<i1;i++){const b=await w.foto(i/fps); if(!ff.stdin.write(b)) await new Promise(r=>ff.stdin.once('drain',r)); if(++feito%600===0) console.log(`${feito}/${n1-n0} quadros, ${((Date.now()-t0)/1000).toFixed(0)} s`)}
  ff.stdin.end(); await new Promise(r=>ff.on('close',r))}));
await nav.close(); srv.close(); const lista=path.join(B,id+'.txt'); fs.writeFileSync(lista,partes.map(f=>`file '${f}'`).join('\n'));
spawnSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',lista,'-c','copy',path.join(B,id+'.mudo.mp4')],{stdio:'inherit'}); partes.forEach(f=>fs.unlinkSync(f)); fs.unlinkSync(lista);
console.log(`${id}: ${n1-n0} quadros em ${((Date.now()-t0)/1000).toFixed(0)} s`);
