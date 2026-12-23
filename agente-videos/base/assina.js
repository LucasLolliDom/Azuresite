/* Assinatura: a frase entra palavra por palavra, corte seco para um ponto, o ponto se abre em barras, as barras fecham no A
   e o A corre para a esquerda enquanto o resto do nome sai de trás dele, letra por letra.
   Movimento estudado no fim de "Salesforce in Claude" (24 quadros/s): ponto por 3 quadros, símbolo de 2 em 2 quadros, uma letra por quadro.
   A marca, as cores e o desenho são da Azure. Tudo é função do tempo. */
const LETRAS=MARCA.match(/<path[^>]*>/g); // A, Z, UR, E
class Assina{
  /* w: largura do logo; extra: palavra depois do logo; cor: símbolo; tinta: letras; cy: centro na vertical */
  constructor(raiz,{w=560,extra='Sistemas',cor='#1450d6',tinta='#1d1d1f',leve=tinta,cy=540,corpo=112,vao=26}={}){
    const k=this.k=w/1024, h=134*k, el=this.el=document.createElement('div'), num=Assina.n=(Assina.n||0)+1;
    el.className='assina'; Object.assign(el.style,{position:'absolute',left:0,top:0,width:'1920px',height:'1080px',visibility:'hidden'}); $(raiz).append(el);
    const letra=(d,x0,x1)=>`<svg class="lt" viewBox="${x0} 0 ${x1-x0} 134" style="position:absolute;left:${x0*k}px;top:0;width:${(x1-x0)*k}px;height:${h}px;fill:${tinta};visibility:hidden">${d}</svg>`;
    const resto=[...extra].map(c=>`<i class="lt" style="font-style:normal;visibility:hidden">${c}</i>`).join('');
    el.innerHTML=`<div class="nome" style="position:absolute;top:${cy-h/2}px;height:${h}px;display:flex;align-items:center;gap:${vao}px;white-space:nowrap">
      <div style="position:relative;width:${w}px;height:${h}px">${letra(LETRAS[1],256,436)}${letra(LETRAS[2],440,597)}${letra(LETRAS[2],597,846)}${letra(LETRAS[3],858,1024)}</div>
      ${extra?`<span style="font:400 ${corpo}px/1 'Funnel Sans';letter-spacing:-.05em;color:${leve}">${resto}</span>`:''}</div>
      <svg class="simb" viewBox="-200 -200 400 400" style="position:absolute;left:0;top:0;width:${400*k}px;height:${400*k}px;overflow:visible;transform-origin:50% 50%"><circle r="26" fill="${cor}"/>
      <g class="cheio" transform="translate(-123.5 -66.5)" fill="${cor}">${LETRAS[0]}</g><g class="barras" fill="${cor}"></g></svg>`;
    this.L=$$('.lt',el); this.S=$('.simb',el); this.P=$('circle',el); this.C=$('.cheio',el); this.B=$('.barras',el);
    // barras do A: começo e fim de cada uma, e o trecho que a letra ocupa ali
    const X=[4,30,46,74,90,112,126,150,172,186,214,226,243], topo=x=>x<159?133*(1-(x-4)/155):0;
    this.X=X.slice(0,-1).map((a,i)=>({a,b:X[i+1],y0:topo((a+X[i+1])/2)}));
    this.B.innerHTML=this.X.map(()=>'<rect rx="3"/>').join(''); this.R=$$('rect',this.B)}
  /* t: instante do ponto; as letras começam em t+.79 */
  toca(t,{passo=1/24,ate=1e9}={}){
    const el=this.el, n=$('.nome',el), k=this.k, lim=v=>Math.max(0,Math.min(1,v)), sem=(a,b)=>{const x=Math.sin(a*91.7+b*37.3)*43758.5; return x-Math.floor(x)};
    const T=[.66,.84,1,1.06,1.1,1.24,1.46,1.5]; this.fim=t+.79+this.L.length*passo;
    CLIPES.push(x=>{const a=x-t; if(a<-1e-4||x>=ate){el.style.visibility='hidden'; return}
      el.style.visibility='visible'; const W=this.W??=n.offsetWidth, x0=960-W/2; n.style.left=x0+'px';
      const q=Math.floor((a-.125)*12+1e-6), ponto=q<0, fecha=lim((a-.5)/.125), solido=fecha>=1;
      const c=1-(1-lim((a-.625)/.3))**4, volta=lim((a-.8)/.5), xf=x0+123.5*k, X=960+(xf-960)*c-16*Math.sin(Math.PI*volta)*(1-volta), y=n.offsetTop+66.5*k;
      const s=a<.625?(ponto?1:T[Math.min(7,q)]):1.5-.5*c; // cresce aos saltos e assenta enquanto corre para o lugar
      const gira=a<.625&&!ponto?(sem(q,1)-.5)*9:0;
      this.S.style.transform=`translate(${X-200*k}px,${y-200*k}px) rotate(${gira}deg) scale(${s})`;
      this.P.style.display=ponto?'':'none'; this.C.style.display=!ponto&&solido?'':'none'; this.B.style.display=!ponto&&!solido?'':'none';
      if(!ponto&&!solido) this.R.forEach((r,i)=>{const {a:xa,b:xb,y0}=this.X[i], g=(xb-xa)*.42*(1-fecha)*(.7+.5*sem(i,2)), cheia=133-y0;
        const alt=Math.max(.22,Math.min(1,(.5+.12*q)*(.55+.9*sem(i,q+3))))*(1-fecha)+fecha, H=cheia*alt, meio=y0+cheia/2;
        r.setAttribute('x',xa-123.5+g/2); r.setAttribute('width',xb-xa-g); r.setAttribute('y',meio-H/2-66.5); r.setAttribute('height',H)});
      this.L.forEach((l,i)=>l.style.visibility=a>=.79+i*passo?'visible':'hidden')}); return this}
}
/* Frase da assinatura: cada linha nova empurra as de cima; cada palavra sobe e escurece no seu instante (ts) */
function frase(raiz,linhas,{corpo=92,entre=1.16,cor='#1d1d1f',cy=540}={}){
  const d=document.createElement('div'), meia=corpo*entre/2; d.className='frase';
  Object.assign(d.style,{position:'absolute',left:0,right:0,top:cy-meia+'px',textAlign:'center',font:`500 ${corpo}px/${entre} "Funnel Sans"`,letterSpacing:'-.045em',color:cor}); $(raiz).append(d);
  linhas.forEach(({txt,ts},i)=>{const l=document.createElement('div'); l.innerHTML=txt; d.append(l);
    palavras(l).forEach((e,j)=>tl.fromTo(e,{autoAlpha:0},{autoAlpha:1,duration:.34,ease:'none'},ts[j]).fromTo(e,{y:corpo*.36},{y:0,duration:.46,ease:'power3.out'},ts[j]));
    if(i) tl.to(d,{y:-meia*i,duration:.46,ease:'power3.out'},ts[0]-.04)}); return d}
/* A página inteira sobe de uma vez, como quem rola a tela até o fim: acelera, borra na vertical e sai */
function rola(el,t,d=1.1,{h=1300,ease='power2.in'}={}){
  el=$(el); const id='rl'+(rola.n=(rola.n||0)+1), e=gsap.parseEase(ease);
  document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute"><filter id="${id}" x="0" width="1" y="-.1" height="1.2"><feGaussianBlur stdDeviation="0 0"/></filter></svg>`);
  const f=$(`#${id} feGaussianBlur`);
  CLIPES.push(x=>{const a=(x-t)/d; if(a<0){if(el._r===id){el.style.transform=''; el.style.filter=''; el._r=0} return}
    el._r=id; const u=Math.min(1,a), v=(e(Math.min(1,u+.012))-e(Math.max(0,u-.012)))/.024, b=u<1?Math.min(26,v*h/d/190):0;
    el.style.transform=`translate(0,${-h*e(u)}px)`; f.setAttribute('stdDeviation','0 '+b.toFixed(2)); el.style.filter=b>.6?`url(#${id})`:''})}
/* Fecho padrão dos vídeos: a frase entra com a voz, já com o logo no lugar da palavra Azure. As outras palavras saem e o nome desliza
   até o centro, sem corte e sem troca de desenho. A entrada pelas barras (Assina) é a identidade dos vídeos da GS1. */
class Fecho{
  constructor(raiz,{linha,antes='no',extra='Sistemas',onde='',tinta='#000',corpo=112,w=600}={}){
    const d=this.el=document.createElement('div'); Object.assign(d.style,{position:'absolute',inset:0,color:'#1d1d1f',willChange:'transform'}); $(raiz).append(d);
    const f=`font:500 ${corpo}px/1 'Funnel Sans';letter-spacing:-.045em;white-space:nowrap;position:absolute`, k=this.k=.8, cy=524, y1=462, y2=600;
    d.innerHTML=`<div class="l1" style="${f};left:0;right:0;text-align:center;top:${y1-corpo/2}px">${linha}</div><div class="no" style="${f};left:0;top:0">${antes}</div>
      <div class="nome" style="position:absolute;left:0;top:0;display:flex;align-items:center;gap:${extra?26:0}px;white-space:nowrap;transform-origin:0 0;color:${tinta}"><span class="lg" style="display:flex">${marca(w)}</span><span class="ex" style="font:400 120px/1 'Funnel Sans';letter-spacing:-.05em">${extra}</span></div>
      <div class="onde" style="position:absolute;left:0;right:0;top:${cy+150}px;text-align:center;font:500 44px Inter;letter-spacing:-.03em;color:#7b808c">${onde}</div>`;
    const no=$('.no',d), n=$('.nome',d), vao=corpo*.27, W=no.offsetWidth+vao+n.offsetWidth*k, x0=960-W/2;
    const t=document.createElement('span'); t.style.cssText='display:inline-block;width:0;height:0'; no.append(t); const r=(t.offsetTop-corpo/2)/corpo; t.remove(); // linha de base: "no" assenta junto do nome
    Object.assign(no.style,{left:x0+'px',top:y2-corpo/2-r*(corpo-120*k)+'px'}); this.de={x:x0+no.offsetWidth+vao,y:y2-n.offsetHeight*k/2,scale:k}; this.ate={x:960-n.offsetWidth/2,y:cy-n.offsetHeight/2,scale:1}}
  /* linha, no, logo, extra: quando cada parte é dita; t: quando o nome começa a ir para o centro; o último acorde da música cai em t+1,3, quando ele chega */
  toca({linha,no,logo,extra,t,d=1.5}){const e=s=>$(s,this.el), sobe=(x,q)=>tl.fromTo(x,{autoAlpha:0,y:40,filter:'blur(12px)'},{autoAlpha:1,y:0,filter:'blur(0px)',duration:.95},q);
    palavras(e('.l1')).forEach((p,i)=>sobe(p,linha[i])); sobe(e('.no'),no); sobe(e('.lg'),logo); sobe(e('.ex'),extra);
    tl.set(e('.nome'),this.de,0).to(e('.nome'),{...this.ate,duration:d,ease:'azure'},t).to(e('.l1'),{autoAlpha:0,y:-70,filter:'blur(10px)',duration:.7,ease:'power2.inOut'},t).to(e('.no'),{autoAlpha:0,x:-60,filter:'blur(10px)',duration:.6,ease:'power2.inOut'},t);
    tl.fromTo(e('.onde'),{autoAlpha:0,y:26},{autoAlpha:1,y:0,duration:1},t+d*.72).fromTo(this.el,{scale:1},{scale:1.025,duration:4.5,ease:'sine.out'},t); return this}
}
