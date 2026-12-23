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
