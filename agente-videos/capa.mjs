// Capa do YouTube, 1920x1080: node capa.mjs gs1 cartao nome barras  (gera build/capa-gs1-cartao.png ...)
import {createRequire} from 'module'; import path from 'path'; import {fileURLToPath} from 'url';
const {chromium}=createRequire(import.meta.url)('playwright'), A=path.dirname(fileURLToPath(import.meta.url)), [id,...vs]=process.argv.slice(2);
const nav=await chromium.launch({args:['--force-color-profile=srgb','--disable-lcd-text','--allow-file-access-from-files']});
await Promise.all(vs.map(async v=>{const p=await nav.newPage({viewport:{width:1920,height:1080}}); p.on('pageerror',e=>{console.error('ERRO',v,e.message); process.exitCode=1}); await p.goto(`file://${A}/capas/${id}.html#${v}`); await p.evaluate(()=>document.fonts.ready); await p.screenshot({path:`${A}/build/capa-${id}-${v}.png`})})); await nav.close();
