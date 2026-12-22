/* Peças das telas do Azure Sistemas */
const MENU=[['house','Início'],['chart-pie','Gerencial'],['network','Cadastros'],['shopping-cart','Compras'],['boxes','Estoque'],['factory','Produção'],['truck','Entregas'],['tags','Vendas'],['dollar-sign','Financeiro'],['chart-line','Relatórios'],['lock','Segurança'],['settings','Configurações']];
const Erp={
  casca(miolo,{aberto='house',sub=[]}={}){return `<div class="erp"><div class="topo">${marca(150)}<div class="quem"><span>Loja Exemplo</span><i>${ic('users','width:15px;height:15px')}</i></div></div>
  <div class="lado"><div class="m" style="height:44px">${ic('menu')}</div>${MENU.map(([i,n])=>`<div class="m m-${i} ${i===aberto?'on':''}">${ic(i)}<span>${n}</span>${i==='boxes'?'<em>›</em>':''}</div>${i==='boxes'?`<div class="sub">${sub.map((s,k)=>`<div class="s${k}">${s}</div>`).join('')}</div>`:''}`).join('')}</div>
  <div class="pag">${miolo}</div></div>`},
  linha(cols,cls=''){return `<div class="lin ${cls}">${cols.map(([w,html,c=''])=>`<div style="width:${w}px" class="${c}">${html}</div>`).join('')}</div>`},
  campo(id,rot,val,ico='chevron-down',st=''){return `<div class="campo" id="${id}" style="${st}"><label>${rot}</label><span>${val}</span>${ico?ic(ico):''}<div class="foco"></div></div>`},
  lista(id,itens,hi,st){return `<div class="lista" id="${id}" style="${st}">${itens.map((x,k)=>`<div class="${k===hi?'hi':''}"><span>${x}</span></div>`).join('')}</div>`},
  abre(id,t){tl.fromTo(id,{autoAlpha:0,scaleY:.86,y:-6},{autoAlpha:1,scaleY:1,y:0,duration:.28},t)}, fecha(id,t){tl.to(id,{autoAlpha:0,duration:.14,ease:'none'},t)},
  foca(id,t,ate){tl.to(`${id} .foco`,{opacity:1,duration:.15},t); if(ate) tl.to(`${id} .foco`,{opacity:0,duration:.2},ate)},
  realca(id,t){tl.fromTo(`${id} .hi`,{'--h':0},{'--h':1,duration:.12},t)},
  centra(id,topo){const m=$(id); m.style.left=Math.round((1440-m.offsetWidth)/2)+'px'; m.style.top=(topo??Math.round((900-m.offsetHeight)/2))+'px'},
  modal(id,t){tl.to(id+'-veu',{autoAlpha:1,duration:.3},t).fromTo(id,{autoAlpha:0,y:36,scale:.94},{autoAlpha:1,y:0,scale:1,duration:.55,ease:'mola'},t+.04); som('pop',t+.04,.7)},
  fechaModal(id,t){tl.to(id,{autoAlpha:0,scale:.97,y:14,duration:.22,ease:'power2.in'},t).to(id+'-veu',{autoAlpha:0,duration:.3},t+.04)},
  toast(id,t){tl.fromTo(id,{autoAlpha:0,x:60},{autoAlpha:1,x:0,duration:.6,ease:'mola'},t); som('sucesso',t+.05)}
};
/* Reajuste de Preços: produtos da família Ferramentas mostrados na tela real */
const PRODUTOS=[['00244','SOQUETE ESTRIADO 1 2 32MM TRAMONTINA',20.72,43],['00358','CORTADOR DE VIDRO STARFER',19.99,40],['00430','SERRA TICO TICO BU36 STARRET',9.66,19.5],['00553','CHAVE CANHÃO 7MM WESTERN',5.5,11],['00582','DISCO DE LIXA GRAO 16 FERTAK',1.35,4.5],['00654','COLHER DE PEDREIRO 9 RETA PACETTA',32.2,58.5],['00790','FORMAO CHANFRADO 1 4 PACETTA',18.24,31.5],['00791','FORMAO P/ MADEIRA 3/4POL FAMASTIL',9.69,19.5],['00818','MARTELO SUPER PRO 29MM BELLOTA',48.52,85],['00820','MARTELO DE BORRACHA BRANCO FJ FERR 40MM',9.41,18],['00882','CHAVES HOBBYB STAMACO 8PCS',17.75,37.5],['00883','SERRA FLEXIVEL TIPO JAPONES 12POL',3,6],['00885','CHAVE MADRIL 6MM HT',4.74,9.5],['00887','PRUMO DE CENTRO ENVERNIZADO 300GR',30,51],['00889','PISTOLA PARA SOLDA PROFISSIONAL 120V',96.97,169],['00221','SUPORTE DE LIXA VELCRO 125MM FERTAK',14,28]];
const lucro=(c,p)=>(p-c)/c*100, rentab=(c,p)=>(p-c)/p*100;
const LARG=[82,322,92,122,104,106,88,104,102,102,118];
Erp.gradePrecos=()=>{const L=LARG, lupa=ic('search','width:13px;height:13px');
  return `<div class="grade">${Erp.linha(['Código','Descrição','Vigência','Atualização Custo','Custo Bruto','Cálculo Frete','% Frete','Custo Total','% Lucro','% Rentab.','Preço de Venda'].map((h,i)=>[L[i],h,i<2?'e':'']),'h')}${Erp.linha(L.map((w,i)=>[w,i===3||i===5?'(Todos)':lupa]),'f')}
  ${PRODUTOS.map(([k,d,c,p],i)=>Erp.linha([[L[0],`<span>${k}</span>`,'c'],[L[1],`<span>${d}</span>`,'e'],[L[2],'<span>12/06/2025</span>','c'],[L[3],'<b>R - Reposição</b>','e'],[L[4],`<span>${brl(c,5)}</span>`],[L[5],'<b>Percentual</b>','e'],[L[6],'<span>0,0000</span>'],[L[7],`<span class="cz">${brl(c,5)}</span>`],[L[8],`<i class="ed"></i><span class="lu">${brl(lucro(c,p),4)}</span>`],[L[9],`<i class="ed"></i><span class="re">${brl(rentab(c,p),4)}</span>`],[L[10],`<i class="ed"></i><span class="pr">${brl(p)}</span>`,'pv']],`r r${i}`)).join('')}</div>`};
