/* Kit dos vídeos: linha do tempo única, câmera, cursor, sons e sincronia com a voz.
   Tudo é função do tempo: seek(t) sempre desenha o mesmo quadro. */
gsap.registerPlugin(CustomEase);
CustomEase.create('sai','.16,1,.3,1');        // entrada viva, chegada macia (cartões, textos)
CustomEase.create('azure','.44,0,.56,1');     // a curva do site, para câmera
CustomEase.create('mola','M0,0 C0.18,0.72 0.32,1.03 0.52,1.024 0.7,1.018 0.82,1 1,1');
gsap.defaults({ease:'sai',duration:.7,overwrite:false});
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const tl=gsap.timeline({paused:true});
const SONS=[], FALAS=[], CLIPES=[];
const ic=(n,st='')=>`<svg class="i" viewBox="0 0 24 24" style="${st}">${ICONES[n]||''}</svg>`;
const MARCA='<path d="M243 0H159L4 133H70L102 103H158L134 73L171 38L172 133H243V0Z"/><path d="M269 0V32H346L269 103V133H429V105H342L429 27V0H269Z"/><path d="M453 1V102L464 112L484 122L508 129L540 133L583 132L629 122L653 110L660 103L661 30H734L756 36L761 41V45L749 53L708 56L709 88L762 133H842L779 77L795 74L809 68L820 59L828 43L826 21L816 9L807 4L792 0H599L596 93L574 102L544 104L531 101L512 91L513 0H453Z"/><path d="M876 8L871 17L868 31L870 132L1019 133V106H948L939 104L940 76L1019 75V47L940 48L939 24H1019V0H889L876 8Z"/>';
const marca=(w,st='')=>`<svg class="marca" viewBox="0 0 1024 134" style="width:${w}px;${st}">${MARCA}</svg>`;
const brl=(n,c=2)=>n.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c});
const som=(n,t,v=1)=>SONS.push({n,t:+t.toFixed(3),v});

/* Fala: agenda um trecho da narração. quando() devolve o instante exato em que uma palavra é dita. */
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
function fala(id,t){const v=VOZ[id]; FALAS.push({id,t:+t.toFixed(3),d:v.d,texto:v.texto,p:v.p}); return t+v.d}
function quando(id,pal,n=1){const f=FALAS.find(f=>f.id===id), a=norm(pal); let k=0;
  for(const [w,i] of f.p) if(norm(w).startsWith(a)&&++k===n) return f.t+i;
  throw new Error(`"${pal}" não encontrada em ${id}: ${f.p.map(p=>p[0]).join(' ')}`)}

/* Texto que entra palavra por palavra */
function palavras(el){el=typeof el==='string'?$(el):el; if(el._p) return el._p;
  const anda=n=>{[...n.childNodes].forEach(c=>{ if(c.nodeType===3){const f=document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w=>{if(!w) return; if(/^\s+$/.test(w)) f.append(' '); else{const s=document.createElement('span'); s.className='pal'; s.textContent=w; f.append(s)}}); c.replaceWith(f)}
    else if(c.nodeType===1&&c.tagName!=='BR'&&c.tagName!=='svg') anda(c)})};
  anda(el); return el._p=$$('.pal',el)}
function entra(el,t,o={}){const p=palavras(el); tl.fromTo(p,{autoAlpha:0,y:o.y??34,filter:`blur(${o.blur??10}px)`},{autoAlpha:1,y:0,filter:'blur(0px)',duration:o.d??.8,stagger:o.s??.06},t); return t+(o.d??.8)+(o.s??.06)*p.length}
function some(el,t,o={}){tl.to(el,{autoAlpha:0,y:o.y??-24,duration:o.d??.35,ease:'power2.in'},t)}
function cena(id,t,ate){tl.set(id,{autoAlpha:1},t); if(ate!=null) tl.set(id,{autoAlpha:0},ate)}

/* Posição de um elemento dentro da tela, sem contar transformações */
function pos(el,raiz){el=typeof el==='string'?$(el):el; let x=0,y=0,n=el; while(n&&n!==raiz){x+=n.offsetLeft-(n.offsetParent&&n.offsetParent!==raiz?n.offsetParent.scrollLeft:0); y+=n.offsetTop; n=n.offsetParent}
  return {x,y,w:el.offsetWidth,h:el.offsetHeight,cx:x+el.offsetWidth/2,cy:y+el.offsetHeight/2}}

/* Câmera: leva um retângulo da tela para um ponto do palco, com zoom */
class Camera{constructor(el,raiz,dx=0,dy=0){Object.assign(this,{el:$(el),raiz:$(raiz),dx,dy})}
  alvo(a,{z=1,cx=960,cy=540}={}){const r=a.x!=null&&a.cx!=null?a:pos(a,this.raiz); return {x:cx-(r.cx+this.dx)*z,y:cy-(r.cy+this.dy)*z,scale:z}}
  ja(a,o,t=0){tl.set(this.el,this.alvo(a,o),t)}
  vai(a,o,t,d=1.1,ease='azure'){tl.to(this.el,{...this.alvo(a,o),duration:d,ease},t)}}

/* Cursor: anda em curva, encolhe no clique e solta o som */
const SETA='<svg viewBox="0 0 34 34" width="100%" height="100%"><path d="M4.5 2.8v23.6c0 .9 1 1.3 1.6.7l5.6-5.4 3.7 8.7c.2.6.9.8 1.4.6l3.3-1.4c.6-.2.8-.9.6-1.4l-3.7-8.6h7.8c.9 0 1.3-1.1.7-1.7L6.2 2.1C5.6 1.500 4.500 1.900 4.500 2.800z" fill="#111" stroke="#fff" stroke-width="1.9" stroke-linejoin="round"/></svg>';
class Cursor{constructor(raiz,tam=34,svg=SETA){this.raiz=$(raiz); this.el=document.createElement('div'); this.el.className='cursor'; this.el.innerHTML=svg; this.el.style.width=this.el.style.height=tam+'px'; this.raiz.append(this.el); this.k=tam/34; this.p={x:0,y:0}}
  em(x,y,t=0){this.p={x,y}; tl.set(this.el,{x,y,autoAlpha:1},t)}
  mostra(t){tl.fromTo(this.el,{autoAlpha:0},{autoAlpha:1,duration:.25},t)} some(t){tl.to(this.el,{autoAlpha:0,duration:.25},t)}
  vai(a,t,d=.7,o={}){const r=a.cx!=null?a:pos(a,this.raiz), x=(o.fx!=null?r.x+r.w*o.fx:r.cx)-4*this.k, y=(o.fy!=null?r.y+r.h*o.fy:r.cy)-3*this.k; const {x:x0,y:y0}=this.p, dx=x-x0, dy=y-y0, L=Math.hypot(dx,dy)||1, c=(o.curva??.12)*L, mx=x0+dx/2-dy/L*c, my=y0+dy/2+dx/L*c, q={k:0}, el=this.el;
    tl.fromTo(q,{k:0},{k:1,duration:d,ease:'azure',immediateRender:false,onUpdate(){const k=q.k,u=1-k; gsap.set(el,{x:u*u*x0+2*u*k*mx+k*k*x,y:u*u*y0+2*u*k*my+k*k*y})}},t); this.p={x,y}; return t+d}
  clica(t,alvo,o={}){tl.to(this.el,{scale:.8,duration:.08,ease:'power2.out'},t).to(this.el,{scale:1,duration:.28,ease:'back.out(3)'},t+.09); som(o.som||'clique',t+.02,o.v??1);
    if(alvo){alvo=typeof alvo==='string'?$(alvo):alvo; alvo.style.filter||='brightness(1)'; /* sem isso o brilho parte do zero e o botão pisca preto */ tl.to(alvo,{scale:o.escala??.965,filter:'brightness(.94)',duration:.08,ease:'power2.out'},t).to(alvo,{scale:1,filter:'brightness(1)',duration:.3,ease:'back.out(2.500)'},t+.1)} return t+.1}}

/* Digitação e contagem */
function digita(el,txt,t,cps=16,o={}){el=typeof el==='string'?$(el):el; const q={n:0}, ini=o.ini??''; tl.fromTo(q,{n:0},{n:txt.length,duration:txt.length/cps,ease:'none',immediateRender:false,onUpdate(){el.textContent=ini+txt.slice(0,Math.round(q.n))}},t);
  if(o.som!==false) for(let i=0;i<txt.length;i+=(o.passo||1)) som('tecla',t+i/cps,.5); return t+txt.length/cps}
function conta(el,a,b,t,d,fmt=n=>brl(n),ease='power3.out'){el=typeof el==='string'?$(el):el; const q={n:a}; el.textContent=fmt(a); tl.fromTo(q,{n:a},{n:b,duration:d,ease,immediateRender:false,onUpdate(){el.textContent=fmt(q.n)}},t)}
function troca(el,txt,t){el=typeof el==='string'?$(el):el; const a=el._u??el.textContent,q={n:0}; el._u=txt; tl.fromTo(q,{n:0},{n:1,duration:.001,ease:'none',immediateRender:false,onUpdate(){el.textContent=q.n>.5?txt:a}},t)}

/* Trecho filmado: quadros já extraídos, mostrados na cadência certa */
function clipe(el,nome,t0,{de=0,passo=2,fps=60}={}){el=typeof el==='string'?$(el):el; const n=QUADROS[nome]; CLIPES.push(t=>{const k=Math.max(0,Math.min(n-1,Math.round(de*24)+Math.floor(Math.max(0,t-t0)*fps/passo+1e-6))); const vis=t>=t0-.5&&t<=t0+20; if(!vis) return; const src=`../build/clipes/${nome}/${String(k+1).padStart(4,'0')}.jpg`; if(el.dataset.s!==src){el.dataset.s=src; el.src=src; return el.decode()}})}

/* Fim: publica o que o renderizador precisa. efeitos:false deixa só voz e música: é a regra dos vídeos novos */
function pronto(dur,extra={}){window.DUR=dur; window.META={dur,sons:extra.efeitos===false?[]:SONS,falas:FALAS.map(({p,...f})=>({...f,p})),...extra}; tl.set({}, {}, dur);
  window.seek=async t=>{tl.time(t,false); await Promise.all(CLIPES.map(f=>f(t)))};
  document.fonts.ready.then(async()=>{await Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode().catch(()=>{}))); await seek(0); window.OK=true; if(location.hash==='#ver'){tl.play()}})}
