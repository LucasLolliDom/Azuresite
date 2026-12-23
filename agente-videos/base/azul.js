/* Fundo azul da abertura do site (sistemas.html): seda, grão, malha de quadrados em onda e etiquetas que digitam.
   Mesmas medidas de ericka.js e ericka.css, com a tela do vídeo valendo 1,45 vez a do site. */
const MALHA=(()=>{const f=(cols,full,open)=>[...full.map(r=>[r,cols]),...Object.entries(open).map(([r,c])=>[+r,c])].flatMap(([r,c])=>(r===0?[0]:[-r,r]).flatMap(y=>c.map(x=>[x,y])));
  return [...f([-5,-3,-1,1,3,5],[4,3],{2:[-5,-3,3,5],1:[-5,5],0:[-5,5]}).map(p=>[...p,1]),...f([-4,-2,0,2,4],[3.5,2.5],{1.5:[-4,4],.5:[-4,4]}).map(p=>[...p,0])]})();
const px=(c,r)=>({x:960+c*.0745*1920,y:540+r*.0928*1080});
class Azul{
  constructor(el){this.el=$(el); this.el.classList.add('azul'); this.el.insertAdjacentHTML('afterbegin',`<i class="seda"></i><i class="grao"></i><i class="fim"></i><div class="malha">${MALHA.map(([c,r,d])=>{const p=px(c,r); return `<i style="left:${p.x}px;top:${p.y}px" class="${d?'d':''}" data-a="${(.03+Math.abs(c)*.3+Math.abs(r)*.075).toFixed(3)}"></i>`}).join('')}</div>`)}
  respira(t,d){tl.fromTo($('.seda',this.el),{scale:1.04,xPercent:0,yPercent:0},{scale:1.04+.2*d/22,xPercent:-1.5*d/22,yPercent:1.5*d/22,duration:d,ease:'none'},t)}
  onda(t,k=.55){$$('.malha i',this.el).forEach(i=>tl.fromTo(i,{autoAlpha:0,scale:2.4},{autoAlpha:1,scale:1,duration:.7},t+i.dataset.a*k))}
  apaga(t){tl.to($('.malha',this.el),{autoAlpha:0,duration:.4},t)}
  etiqueta(c,r,txt,t,fica=3){const p=px(c,r), e=document.createElement('div'); e.className='etq '+(c<0?'esq':'dir'); e.style.left=p.x+'px'; e.style.top=p.y+'px'; e.innerHTML=`<b></b><u></u><span></span>`; e.querySelector('span').textContent=txt; this.el.append(e);
    const w=e.querySelector('span'), n=txt.length, q={n:0}; tl.set(e,{autoAlpha:1},t).fromTo($('u',e),{scale:0},{scale:1,duration:.3},t).fromTo($('b',e),{scaleX:0},{scaleX:1,duration:.55},t+.12)
      .fromTo(q,{n:0},{n,duration:n*.045,ease:'none',immediateRender:false,onUpdate(){w.style.clipPath=`inset(0 ${100-Math.round(q.n)/n*100}% 0 0)`}},t+.3); w.style.clipPath='inset(0 100% 0 0)';
    for(let i=0;i<n;i+=2) som('tecla',t+.3+i*.045,.3); if(fica) tl.to([w,$('b',e)],{autoAlpha:0,duration:.25},t+fica).to($('u',e),{scale:.25,autoAlpha:0,duration:.3},t+fica+.1); return e}}
/* Código de barras EAN-13 de verdade: devolve as barras como [módulo, largura] em 95 módulos */
function ean13(s){const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'], G=L.map(x=>[...x].reverse().map(c=>1-c).join('')), P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'][s[0]];
  const b='101'+[...s.slice(1,7)].map((d,i)=>(P[i]==='L'?L:G)[d]).join('')+'01010'+[...s.slice(7)].map(d=>[...L[d]].map(c=>1-c).join('')).join('')+'101', r=[]; for(let i=0;i<95;i++) if(b[i]==='1'){let w=1; while(b[i+w]==='1') w++; r.push([i,w]); i+=w} return r}
const barrasSvg=(s,w,h)=>`<svg viewBox="0 0 95 ${95*h/w}" width="${w}" height="${h}" shape-rendering="crispEdges" fill="currentColor" preserveAspectRatio="none">${ean13(s).map(([x,n])=>`<rect x="${x}" width="${n}" height="100%"/>`).join('')}</svg>`;
/* As barras viram janelas para o azul: cada uma se alarga até cobrir a sua fatia da tela, do centro para fora */
function abreEmBarras(el,s,cx,cy,w,h,t,d=1.5){el=$(el); const B=ean13(s), m=w/95, x0=cx-w/2, y0=cy-h/2, meio=(B.length-1)/2, cen=B.map(([x,n])=>x0+(x+n/2)*m), q={k:0}, e=gsap.parseEase('azure');
  const lim=B.map((_,i)=>[1920*i/B.length,1920*(i+1)/B.length]);
  const desenha=()=>{const p=B.map(([x,n],i)=>{const at=Math.abs(i-meio)/meio*.42, k=e(Math.max(0,Math.min(1,(q.k-at)/(1-.42)))), a=x0+x*m, b=a+n*m, alt=e(Math.max(0,Math.min(1,(q.k-at*.6)/(.62)))); return [a+(lim[i][0]-a)*k-.5*k,b+(lim[i][1]-b)*k+.5*k,y0*(1-alt),(y0+h)+(1080-y0-h)*alt]}); el.style.clipPath=`path('${p.map(([a,b,c,f])=>`M${a.toFixed(2)} ${c.toFixed(2)}H${b.toFixed(2)}V${f.toFixed(2)}H${a.toFixed(2)}Z`).join('')}')`};
  desenha(); tl.fromTo(q,{k:0},{k:1,duration:d,ease:'none',immediateRender:false,onUpdate:desenha},t)}
