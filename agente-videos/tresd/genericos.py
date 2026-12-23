"""Embalagens neutras do vídeo 07: servem para qualquer tipo de loja. Nenhum nome, nenhum ramo: só a etiqueta branca com o código de barras. Lido por produtos.py depois de pecas.py."""
G_AZUL=mat('g azul','#1f63f0','#1a59de',.42,6,.04,var=.03); G_CEU=mat('g céu','#8db4fb','#82abf6',.46,7,.05,var=.03); G_MAR=mat('g marinho','#16275f','#132254',.42,6,.04,var=.03); G_GELO=mat('g gelo','#d5dfee','#ccd7e8',.44,6,.04,var=.02); G_BR=mat('g branco','#ffffff','#f7f9fc',.5,6,0,var=.01)
ETQ=rot_('g etiqueta','etiqueta',.5) # 1000 x 620
def etq(nome,cx,cz,l,y): a=l*.62; return placa(nome,cx-l/2,cz-a/2,cx+l/2,cz+a/2,y,ETQ)
def folha(nome,f,m,nx=40,nz=30,uv=True,vira=False): # superfície a partir de f(u,v) -> (x,y,z), com u e v de 0 a 1
    V=[f(i/nx,j/nz) for j in range(nz+1) for i in range(nx+1)]; F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(nz) for i in range(nx)]
    if vira: F=[q[::-1] for q in F]
    me=malha(nome,V,F,m,True)
    if uv:
        u=me.uv_layers.new()
        for lp in me.loops: k=lp.vertex_index; u.data[lp.index].uv=(k%(nx+1)/nx,k//(nx+1)/nz)
    return me
def etq_curva(nome,r,cz,l): # a mesma etiqueta, enrolada na frente de um cilindro
    a=l*.62; t=l/r; return folha(nome,lambda u,v:(r*math.sin((u-.5)*t),-r*math.cos((u-.5)*t),cz+(v-.5)*a),ETQ,48,2)
# caixa em pé
G_CX=caixa('g caixa',.22,.3,.115,G_AZUL,.005); G_CXs=(etq('g cx e',0,.105,.16,-.0582),)
# caixa larga, com a fita
G_CL=caixa('g caixa larga',.34,.2,.22,G_MAR,.005); G_CLs=(etq('g cl e',.055,.08,.18,-.1107),placa('g fita',-.115,.001,-.065,.199,-.1106,G_CEU),leva(caixa('g fita topo',.05,.0008,.2202,G_CEU,.0002),(-.09,0,.2)))
# frasco de ombro reto
G_FR=leva(chapa('g frasco',[arred([(-.092,0),(.092,0),(.092,.222),(.046,.262),(-.046,.262),(-.092,.222)],[.036,.036,.05,.02,.02,.05])],.1,G_GELO,.022,5),rx=90)
G_FRs=(leva(vivo(giro('g gargalo',[(.034,0),(.034,.02)],G_GELO,48)),(0,0,.258)),leva(vivo(giro('g tampa',[(0,0),(.043,0),(.0445,.003),(.0445,.052),(.041,.056),(0,.056)],G_AZUL,64)),(0,0,.27)),etq('g fr e',0,.112,.142,-.0507))
# pote com tampa
G_PT=vivo(giro('g pote',[(0,0),(.118,0),(.124,.006),(.124,.15),(.12,.156),(0,.156)],G_AZUL,96)); G_PTs=(leva(vivo(giro('g pote tampa',[(0,0),(.128,0),(.131,.004),(.131,.046),(.126,.052),(0,.052)],G_MAR,96)),(0,0,.15)),etq_curva('g pt e',.1246,.074,.17))
# cilindro
G_CI=vivo(giro('g cilindro',[(0,0),(.082,0),(.086,.004),(.086,.262),(.083,.266),(0,.266)],G_GELO,96)); G_CIs=(leva(vivo(giro('g cil tampa',[(0,0),(.0885,0),(.0905,.003),(.0905,.036),(.087,.041),(0,.041)],G_MAR,96)),(0,0,.262)),etq_curva('g ci e',.0866,.118,.14))
# pacote cheio, com a solda em cima e embaixo
def _pac(u,v,lado,folga=0):
    x=(u-.5)*2; z=v*.3; sol=min(1,max(0,(v-.02)/.12))*min(1,max(0,(.9-v)/.2)); sol=sol*sol*(3-2*sol); g=max(0,1-abs(x)**2.6)**.55*sol
    return (x*(.115-.007*g),lado*(.0012+.066*g*(1.12-.3*v)+folga),z)
G_PC=folha('g pacote',lambda u,v:_pac(u,v,-1),G_CEU,60,60,False); G_PCs=(folha('g pac trás',lambda u,v:_pac(u,v,1),G_CEU,60,60,False,True),folha('g pac e',lambda u,v:_pac(.2+.6*u,.17+.6*.62*.23/.3*v,-1,.0009),ETQ,30,24))
GEN={'g-caixa':(G_CX,G_CXs,-20,(0,0,.15),.44),'g-larga':(G_CL,G_CLs,-20,(0,0,.105),.50),'g-frasco':(G_FR,G_FRs,-16,(0,0,.165),.45),'g-pote':(G_PT,G_PTs,0,(0,0,.108),.42),'g-cilindro':(G_CI,G_CIs,0,(0,0,.153),.43),'g-pacote':(G_PC,G_PCs,-14,(0,0,.152),.43)}
