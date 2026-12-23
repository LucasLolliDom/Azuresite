/* Olha uma tela do Azure sem gravar nada e devolve foto e texto, já com nomes e documentos trocados por exemplos.

   AZURE_EMPRESA=.. AZURE_USUARIO=.. AZURE_SENHA=.. node olha.mjs PASTA /Rota passo passo ...

   Passos:  foto:nome   clica:Texto do botão   marca:2 (linhas da lista)   passa:Texto (só o cursor)   sobe   desce:600
   Exemplo: node olha.mjs /tmp/cr /Financeiro/ContasaReceber?m=140 foto:menu "clica:Consulta Geral" foto:consulta marca:2 clica:Receber foto:receber

   PASTA fica fora do projeto. Leia primeiro o .txt de cada foto: gasta bem menos do que abrir a imagem.
   Tudo o que não é leitura é barrado no navegador (barrados.txt mostra o quê). A senha nunca é gravada. */
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path';
const {chromium}=createRequire(import.meta.url)('playwright'), [dir,rota,...passos]=process.argv.slice(2), {AZURE_EMPRESA:e,AZURE_USUARIO:u,AZURE_SENHA:s}=process.env;
if(!dir||!rota||!e||!u||!s){console.error('Faltou a pasta, a rota ou o acesso. Veja o começo deste arquivo.'); process.exit(1)}
if(path.resolve(dir).startsWith(path.resolve(import.meta.dirname,'..'))){console.error('A pasta tem de ficar fora do projeto.'); process.exit(1)}
fs.mkdirSync(dir,{recursive:true,mode:0o700}); const SITE='https://azuresistemas.com.br', barrados=new Set();
const LE=/(\/all|list\w*|consult\w*|busca\w*|pesquis\w*|\/get\w*|dados\w*|grid\w*|lookup\w*)(\/|$)/i, GRAVA=/(sav|salv|grav|creat|insert|inclu|updat|alter|delet|exclu|remov|cancel|reativ|baixa|receb(er|imento)$|pagamento$|estorn|envi|emit|gera|import)/i;
const nav=await chromium.launch(), ctx=await nav.newContext({viewport:{width:1600,height:950},deviceScaleFactor:1.5,locale:'pt-BR',timezoneId:'America/Sao_Paulo'}), p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('dialog',d=>d.dismiss());
let dentro=false; await p.route('**/*',r=>{const q=r.request(), c=new URL(q.url()).pathname; if(!dentro||q.method()==='GET') return r.continue(); if(/csp$|SaveState/i.test(c)) return r.fulfill({contentType:'application/json',body:'{}'}); if(/\/get\w*$/i.test(c)||LE.test(c)&&!GRAVA.test(c)) return r.continue(); barrados.add(q.method()+' '+c); return r.abort()});
/* Troca documentos e nomes de pessoas e empresas por exemplos, no texto, nos campos e nas colunas de nome */
const mascara=()=>{const doc=/\b(\d{14}|\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})\b(\s*-\s*[^|\n]+)?/g, mail=/[\w.+-]+@[\w-]+\.[\w.]+/g, nomes=new Map(), ex=n=>{n=n.trim(); if(!nomes.has(n)) nomes.set(n,'CLIENTE EXEMPLO '+String(nomes.size+1).padStart(2,'0')); return nomes.get(n)};
  const t=x=>x.replace(doc,(_,d,n)=>'00000000000'+(n?' - '+ex(n.replace(/^\s*-\s*/,'')):'')).replace(mail,'email@exemplo.com');
  document.querySelectorAll('.dx-header-row td').forEach(h=>{if(!/cliente|fornecedor|raz[aã]o|fantasia|nome|operador|vendedor|hist[oó]rico/i.test(h.innerText)) return; const g=h.closest('.dx-datagrid'), i=h.getAttribute('aria-colindex'); g.querySelectorAll(`.dx-data-row td[aria-colindex="${i}"]`).forEach(c=>{const v=c.innerText.trim(); if(v&&!/EXEMPLO/.test(v)) c.textContent=/hist/i.test(h.innerText)?'Exemplo':ex(v.replace(/^[\d.\/-]+\s*-\s*/,''))})});
  const w=document.createTreeWalker(document.body,4); while(w.nextNode()){const n=w.currentNode, v=t(n.nodeValue); if(v!==n.nodeValue) n.nodeValue=v} document.querySelectorAll('input,textarea').forEach(i=>{if(i.type!=='hidden'&&i.value){const v=t(i.value); if(v!==i.value) i.value=v}})};
const ve=t=>p.getByText(t,{exact:true}).or(p.locator(`.dx-button:has-text("${t}"),button:has-text("${t}")`)).locator('visible=true').first();
try{
  await p.goto(SITE+'/Home/InicioRapido',{waitUntil:'domcontentloaded',timeout:30000}); await p.fill('#Empresa',e); await p.fill('#Usuario',u); await p.fill('input[type=password]',s); await p.click('button:has-text("Entrar")'); await p.waitForURL(x=>!/InicioRapido|Login/i.test(x.pathname),{timeout:20000}).catch(()=>{}); dentro=true;
  await p.goto(SITE+rota,{waitUntil:'domcontentloaded',timeout:30000}); await p.waitForTimeout(4500); await p.addStyleTag({content:'.ui-pnotify,.dx-toast-wrapper,[class*=ericka i],[id*=ericka i],[class*=suporte i],[id*=suporte i],[class*=mural i]{display:none!important}'});
  for(const x of passos){const [a,...r]=x.split(':'), v=r.join(':');
    if(a==='foto'){await p.evaluate(mascara); await p.screenshot({path:`${dir}/${v}.png`}); fs.writeFileSync(`${dir}/${v}.txt`,(await p.evaluate(()=>document.querySelector('main,.content-body,[role=main]')?.innerText||document.body.innerText)).replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n')); console.log('foto',v)}
    else if(a==='clica'){await ve(v).click(); await p.waitForTimeout(2500)}
    else if(a==='passa'){await ve(v).hover(); await p.waitForTimeout(900)}
    else if(a==='marca'){const k=p.locator('.dx-data-row .dx-select-checkbox:visible'); for(let i=0;i<+v;i++) await k.nth(i).click(); await p.waitForTimeout(700)}
    else if(a==='sobe'||a==='desce'){await p.evaluate(y=>window.scrollTo(0,y),a==='sobe'?0:+v); await p.waitForTimeout(500)}
    else console.log('Passo desconhecido:',x)}
}catch(err){console.log('Parou:',err.message.split('\n')[0]); process.exitCode=1}
fs.writeFileSync(`${dir}/barrados.txt`,[...barrados].join('\n')); console.log(barrados.size?'Barrado (nada foi gravado): '+[...barrados].join(', '):'Nada precisou ser barrado.'); await nav.close();
