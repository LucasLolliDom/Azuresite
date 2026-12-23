"""Peças que não são de construção: pneu, óleo, bateria, batom, base, paleta e caixas. Lido por produtos.py e segmentos.py, depois dos acabamentos de materiais.py."""
from mathutils import Matrix
BOR=mat('borracha','#1d1e22','#121317',.72,30,.25,var=.05); LIGA=mat('liga','#d5dae2','#b3bac6',.26,6,0,.9,var=.02); ESC=mat('escuro','#23262d','#1a1c22',.5,8,0,.3,var=.03); DISCO=mat('disco','#8d939d','#777d87',.34,40,.15,.95)
AMB=mat('óleo','#f5a800','#e79a00',.3,5,0,var=.03); PRETO=mat('tampa preta','#1b1d23','#14161b',.36,6,0,var=.03); CAIXAB=mat('bateria corpo','#262a33','#1d2028',.42,8,.05,var=.03); VERM=mat('polo','#d0342c','#b82a24',.4,6,0); AZUL=mat('polo azul','#1450d6','#1146bd',.4,6,0)
NAVY=mat('batom tubo','#14224f','#111d45',.16,4,0,var=.02); OURO=mat('ouro','#e8bd74','#dcae63',.2,5,0,1,var=.02); BATOM=mat('batom cor','#c5142f','#b90f29',.3,8,.04,var=.05); PELE=mat('base cor','#dda47c','#d79c73',.14,4,0,var=.03); ROSE=mat('estojo','#7a2d4b','#6f2743',.24,5,0,var=.02); ESPELHO=mat('espelho','#eef3fb','#e6edf8',.06,3,0,1,var=0)
def rot_(n,f,r=.36): return mat(n,'',img=AQUI+'/'+f+'.png',rug=r,relevo=0)
R_OLEO,R_BAT,R_BASE=rot_('r óleo','oleo'),rot_('r bateria','bateria'),rot_('r base','base')
def vivo(me,g=32): # superfície lisa, com as quinas preservadas
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(g)); return me
def leva(me,loc=(0,0,0),rx=0,rz=0): me.transform(Matrix.Translation(loc)@Matrix.Rotation(math.radians(rz),4,'Z')@Matrix.Rotation(math.radians(rx),4,'X')); return me
def arred(P,r,n=6):
    s=[]; N=len(P)
    for i in range(N):
        a,b,c=(Vector(P[i-1]),Vector(P[i]),Vector(P[(i+1)%N])); u,v=(a-b),(c-b); k=min(r if not isinstance(r,(list,tuple)) else r[i],u.length*.48,v.length*.48); p,q=b+u.normalized()*k,b+v.normalized()*k
        for t in range(n+1): t/=n; s.append(tuple(p*(1-t)**2+b*2*t*(1-t)+q*t*t))
    return s
def chapa(nome,contornos,esp,m,bis=.008,seg=3):
    """recorte plano (com furos) que ganha espessura e quinas arredondadas; fica no plano XY"""
    c=bpy.data.curves.new(nome,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=max(0,esp/2-bis); c.bevel_depth=bis; c.bevel_resolution=seg; c.offset=-bis
    for P in contornos: s=c.splines.new('POLY'); s.points.add(len(P)-1); [setattr(s.points[i],'co',(x,y,0,1)) for i,(x,y) in enumerate(P)]; s.use_cyclic_u=True
    o=bpy.data.objects.new(nome,c); S.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.name=nome; me.materials.clear(); me.materials.append(m); return vivo(me)
def placa(nome,x0,z0,x1,z1,y,m):
    me=malha(nome,[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[(0,1,2,3)],m); u=me.uv_layers.new(); [setattr(u.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))]; return me
circ=lambda r,n=72,x=0,y=0:[(x+r*math.cos(2*math.pi*i/n),y+r*math.sin(2*math.pi*i/n)) for i in range(n)]
# pneu com roda de liga: eixo em Z, face para +Z
_n=144; _p=[(.206,-.082),(.215,-.096),(.255,-.108),(.298,-.106),(.322,-.094),(.332,-.078),(.332,-.05),(.324,-.048),(.324,-.036),(.332,-.034),(.332,-.007),(.324,-.005)]; _p=_p+[(r,-z) for r,z in _p[::-1]]+[(.198,.07),(.198,-.07)]
PNEU=giro('pneu',_p,BOR,_n)
for i,v in enumerate(PNEU.vertices):
    r=math.hypot(v.co.x,v.co.y)
    if r>.328 and abs(v.co.z)>.03 and (i%_n+(2 if v.co.z>0 else 0))%4<2: v.co.x*=.976; v.co.y*=.976
vivo(PNEU,24)
def _raio(k):
    a=2*math.pi*k/5+math.pi/2; f=lambda r,g:(r*math.cos(a+math.radians(g)),r*math.sin(a+math.radians(g))); return arred([f(.076,-20),f(.168,-26),f(.172,0),f(.168,26),f(.076,20)],.016,5)
RODA=leva(chapa('roda',[circ(.2,96)]+[_raio(k) for k in range(5)],.03,LIGA,.006),(0,0,.055))
ARO=giro('aro',[(.2,-.075),(.203,-.07),(.196,.05),(.206,.074),(.2,.08),(.192,.066)],LIGA,96); FUNDO=giro('fundo',[(0,-.03),(.198,-.03)],ESC,64); FREIO=giro('freio',[(.05,.012),(.15,.012),(.152,.002)],DISCO,72); CUBO=giro('cubo',[(.03,.066),(.03,.076),(.026,.08),(0,.081)],ESC,40)
RODAS=(RODA,ARO,FUNDO,FREIO,CUBO)
# óleo de motor, 1 L: frente para -Y, base em z=0
_o=arred([(-.13,0),(.13,0),(.13,.262),(.108,.318),(.108,.352),(.034,.352),(.034,.326),(-.075,.312),(-.13,.25)],[.024,.024,.03,.012,.004,.004,.012,.03,.035])
OLEO=leva(chapa('oleo',[_o,arred([(-.104,.196),(-.004,.196),(-.004,.292),(-.07,.284),(-.104,.245)],.018)],.105,AMB,.022,5),rx=90)
OLEO_T=leva(giro('oleo tampa',[(0,0)]+[(.041,0),(.041,.044),(.037,.049),(0,.05)],PRETO,48),(.071,0,.35)); OLEO_R=placa('oleo rot',-.112,.026,.112,.166,-.0532,R_OLEO); OLEOS=(OLEO_T,OLEO_R)
# bateria
BATE=caixa('bateria',.34,.2,.2,CAIXAB,.01); BATE_T=leva(caixa('bateria tampa',.348,.036,.208,PRETO,.008),(0,0,.2))
BATE_P=[leva(giro('polo',[(0,0),(.021,0),(.018,.03),(.015,.033),(0,.033)],m,36),(x,-.055,.236)) for x,m in ((-.125,VERM),(.125,AZUL))]; BATE_A=[leva(chapa('alca',[arred([(-.1,0),(.1,0),(.1,.05),(-.1,.05)],.02),arred([(-.086,.004),(.086,.004),(.086,.036),(-.086,.036)],.012)],.018,PRETO,.004),(0,.03,.234),rx=90)]
BATE_R=placa('bateria rot',-.15,.03,.15,.178,-.1006,R_BAT); BATES=(BATE_T,BATE_R,*BATE_P,*BATE_A)
# batom aberto, com a tampa separada
TUBOB=vivo(giro('batom tubo',[(0,0),(.057,0),(.06,.004),(.06,.166),(.057,.17),(0,.17)],NAVY,72)); ANEL=vivo(giro('batom anel',[(.049,.168),(.049,.226),(.046,.23),(.04,.23)],OURO,72)); FILETE=vivo(giro('filete',[(.0605,.142),(.0612,.144),(.0612,.156),(.0605,.158)],OURO,72))
BALA=giro('bala',[(.0405,.2),(.0405,.27),(.0405,.318),(.039,.332),(.034,.343),(.026,.35),(.014,.354),(0,.355)],BATOM,72)
for v in BALA.vertices:
    t=max(0,min(1,(v.co.z-.262)/.06)); v.co.z+=1.05*v.co.x*t*t*(3-2*t)
BATONS=(ANEL,BALA,FILETE); TAMPAB=vivo(giro('batom tampa',[(0,0),(.061,0),(.0635,.004),(.0635,.196),(.059,.201),(0,.202)],NAVY,72)); TAMPAF=vivo(giro('tampa filete',[(.064,.012),(.0648,.014),(.0648,.03),(.064,.032)],OURO,72))
# base líquida
BASEV=leva(chapa('base',[arred([(-.082,0),(.082,0),(.082,.21),(-.082,.21)],[.016,.016,.04,.04])],.084,PELE,.016,5),rx=90); BASE_C=leva(vivo(giro('base colo',[(.03,0),(.03,.016)],OURO,48)),(0,0,.209)); BASE_T=leva(vivo(giro('base tampa',[(0,0),(.041,0),(.0425,.003),(.0425,.112),(.039,.116),(0,.116)],PRETO,64)),(0,0,.222)); BASE_R=placa('base rot',-.056,.03,.056,.156,-.0427,R_BASE); BASES=(BASE_C,BASE_T,BASE_R)
# paleta de sombras: bandeja inclinada e espelho aberto
def paleta():
    I=62; T=lambda me:leva(me,(0,0,.012),rx=I); p=[T(chapa('bandeja',[arred([(-.2,0),(.2,0),(.2,.2),(-.2,.2)],.022)],.024,ROSE,.006))]
    cores=('#f3d9c4','#d99a86','#b4574e','#6d2733','#e9b872','#c77f9b','#8b4a7c','#3b2740')
    for k,c in enumerate(cores): m=mat('sombra',c,c,.7,60,.12,.15,var=.02); p+=[T(leva(vivo(giro('godê',[(0,.0145),(.0355,.0145),(.0375,.0125)],m,56)),(-.141+k%4*.094,.148-k//4*.096,0)))]
    q=lambda me:leva(leva(me,(0,.2,.004),rx=48),(0,0,.012),rx=I); p+=[q(chapa('tampa',[arred([(-.2,0),(.2,0),(.2,.2),(-.2,.2)],.022)],.016,ROSE,.005)),q(leva(chapa('espelho',[arred([(-.178,.02),(.178,.02),(.178,.18),(-.178,.18)],.012)],.004,ESPELHO,.001),(0,0,.0085)))]
    return p
PALETA=paleta()
# caixas de qualquer loja, com etiqueta de código de barras
CX={n:(caixa('caixa '+n,.392,.27,.36,mat('papel '+n,a,b,r,14,v,var=.05),.004),placa('frente '+n,-.19,.004,.19,.266,-.1808,rot_('f '+n,'caixa-'+n,r))) for n,a,b,r,v in (('parda','#b98a58','#a87a4a',.85,.25),('branca','#e9edf4','#dfe5ee',.6,.05),('azul','#1450d6','#124ac6',.5,.05))}
