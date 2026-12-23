/* Peças das telas novas do Azure (Contas a Pagar, Contas a Receber): devolvem HTML. Estilo em modulo.css. */
const Md={
  /* janela solta: x,y no palco, z = zoom, tit = cabeçalho escuro (ou nada). cheia: ocupa a tela toda, de borda a borda */
  janela(id,{x=0,y=0,w=1200,h=900,z=1,tit,menu=true,cheia=false},miolo){if(cheia){x=y=0; z=1920/w; h=Math.max(h,Math.ceil(w*.5625))} return `<div class="md${cheia?' cheia':''}" id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:scale(${z});transform-origin:0 0">${tit?`<div class="cb">${Md.mao}<span>${tit}</span><div class="b">${menu?`<span class="bt">${ic('undo-2')}Menu Principal</span>`:''}<span class="bt">${ic('maximize-2')}</span><span class="bt">${ic('x')}</span></div></div>`:''}${miolo}</div>`},
  mao:'<svg class="i" viewBox="0 0 24 24" style="width:30px;height:30px"><path d="M14 2.500v7M15.800 3.900h-2.700a1.300 1.300 0 0 0 0 2.600h1.700a1.300 1.300 0 0 1 0 2.600H12M2 14.500h3.200l2.600-1.700h4.700a1.500 1.500 0 0 1 0 3H9.500M12.900 15.700l5.300-2.300a1.500 1.500 0 0 1 1.500 2.600l-5.500 3.700a4 4 0 0 1-2.200.7H2"/></svg>',
  bt(txt,cls='',ico=''){return `<span class="bt ${cls}">${ico?ic(ico):''}${txt}</span>`},
  em(x,y,html,st=''){return `<div style="position:absolute;left:${x}px;top:${y}px;${st}">${html}</div>`},
  campo(id,x,y,w,rot,val='',{obr=1,ico='chevron-down'}={}){const o=obr?' <b>*</b>':''; return `<div class="cp ${val?'':'z'}" id="${id}" style="left:${x}px;top:${y}px;width:${w}px">${val?`<label>${rot}${o}</label><span>${val}</span>`:`<span>${rot}${obr?' <em>*</em>':''}</span>`}${ico?ic(ico):''}</div>`},
  marca(on){return `<i class="cx" style="font-style:normal">${on?ic('check'):''}</i>`},
  caixa(id,x,y,txt,on){return `<div class="ck" id="${id}" style="left:${x}px;top:${y}px">${Md.marca(on)}${txt}</div>`},
  faixa(id,x,y,w,txt,aberta){return `<div class="ac ${aberta?'':'f'}" id="${id}" style="left:${x}px;top:${y}px;width:${w}px"><span>${aberta?'−':'+'}</span>${txt}${ic(aberta?'chevron-down':'arrow-right')}</div>`},
  /* cols: [título, largura, alinhamento d|e|'']; linhas: lista de listas (texto ou [texto, classe, cor da faixa]); on: linhas marcadas; tot: linha de totais */
  grade(id,x,y,cols,linhas,{on=[],tot}={}){const cel=(v,i,k)=>{const [t,c='',cor]=Array.isArray(v)?v:[v]; return `<span class="${cols[i][2]||''} ${c}" style="width:${cols[i][1]}px${cor?`;--c:${cor}`:''}">${t}</span>`};
    return `<div class="gr" id="${id}" style="left:${x}px;top:${y}px"><div class="h">${cols.map(([t,w,a])=>`<span class="${a||''}" style="width:${w}px;white-space:normal;text-align:center;line-height:1.15">${t}</span>`).join('')}</div>${linhas.map((l,k)=>`<div class="l${k} ${on.includes(k)?'on':''}">${l.map((v,i)=>cel(v,i,k)).join('')}</div>`).join('')}${tot?`<div class="tt2">${tot.map((v,i)=>cel(v,i)).join('')}</div>`:''}</div>`},
  /* contorno azul em volta de uma peça (espera as fontes para medir certo) */
  anel(alvo,raiz,f=6,topo=f){$(raiz).insertAdjacentHTML('beforeend','<div class="anel"></div>'); const e=$(raiz).lastElementChild; document.fonts.ready.then(()=>{const p=pos(alvo,$(raiz)); Object.assign(e.style,{left:p.x-f+'px',top:p.y-topo+'px',width:p.w+2*f+'px',height:p.h+f+topo+'px'})}); return e}
};
/* Câmera dentro de uma janela cheia: chega perto do alvo sem nunca mostrar a borda. z = 1 é a tela toda */
class Tela{constructor(id){this.el=$(id); this.w=this.el.offsetWidth; this.h=this.el.offsetHeight; this.z0=1920/this.w}
  p(a,z=1,{cx=960,cy=540}={}){z*=this.z0; const r=a?pos(a,this.el):{cx:0,cy:0}, lim=(v,m)=>Math.max(m,Math.min(0,v)); return {x:lim(cx-r.cx*z,1920-this.w*z),y:lim(cy-r.cy*z,1080-this.h*z),scale:z}}
  ja(a,z,t=0,o){tl.set(this.el,this.p(a,z,o),t)} vai(a,z,t,d=1,o={}){tl.to(this.el,{...this.p(a,z,o),duration:d,ease:o.ease||'azure'},t)}}
/* liga uma classe entre dois instantes; acende um contorno; troca de tela com um empurrão para o lado */
const liga=(el,cls,t,ate=1e9)=>{el=typeof el==='string'?$(el):el; CLIPES.push(x=>{el.classList.toggle(cls,x>=t-1e-4&&x<ate)})};
const acende=(el,t,ate)=>{tl.fromTo(el,{autoAlpha:0,scale:1.05},{autoAlpha:1,scale:1,duration:.4},t); if(ate) tl.to(el,{autoAlpha:0,duration:.25},ate)};
const passa=(de,para,t,d=.65)=>{tl.set(para,{autoAlpha:1,zIndex:3},t).fromTo(para,{x:1920},{x:0,duration:d,ease:'azure',immediateRender:false},t).to(de,{x:-520,duration:d,ease:'azure'},t).set(de,{autoAlpha:0},t+d).set(para,{zIndex:'auto'},t+d); som('whoosh',t,.6)};
