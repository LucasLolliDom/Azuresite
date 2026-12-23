/* Peças das telas novas do Azure (Contas a Pagar, Contas a Receber): devolvem HTML. Estilo em modulo.css. */
const Md={
  /* janela solta: x,y no palco, z = zoom, tit = cabeçalho escuro (ou nada) */
  janela(id,{x=0,y=0,w=1200,h=900,z=1,tit,menu=true},miolo){return `<div class="md" id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:scale(${z});transform-origin:0 0">${tit?`<div class="cb">${Md.mao}<span>${tit}</span><div class="b">${menu?`<span class="bt">${ic('undo-2')}Menu Principal</span>`:''}<span class="bt">${ic('maximize-2')}</span><span class="bt">${ic('x')}</span></div></div>`:''}${miolo}</div>`},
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
