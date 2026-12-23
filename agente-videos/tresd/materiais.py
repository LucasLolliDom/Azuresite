"""A serra de materiais: blocos, tijolos, cimento, tubos e latas que sobem do chão. Fundo transparente.
Uso: python materiais.py SAIDA --quadros 1,60,120 [--escala 50] [--amostras 16]   ou   --de 1 --ate 210
Precisa do Blender como módulo (pip install bpy). Nenhum crédito é gasto."""
import bpy,sys,math,random,os,argparse
from mathutils import Vector
a=argparse.ArgumentParser(); a.add_argument('saida'); a.add_argument('--quadros'); a.add_argument('--de',type=int); a.add_argument('--ate',type=int); a.add_argument('--escala',type=int,default=100); a.add_argument('--amostras',type=int,default=16); a.add_argument('--passo',type=int,default=1); a.add_argument('--passe-x',action='store_true',help='grava a posição lateral de cada ponto, para a linha do leitor'); a=a.parse_args()
AQUI=os.path.dirname(os.path.abspath(__file__)); random.seed(7); FPS=30
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.fps=FPS
def rgb(h): return tuple(((int(h[i:i+2],16)/255)**2.2) for i in (1,3,5))+(1,)
# ---------- neblina por distância e linha do leitor, iguais em todos os acabamentos
AT=bpy.data.node_groups.new('ar','ShaderNodeTree'); AT.interface.new_socket('S',in_out='INPUT',socket_type='NodeSocketShader'); AT.interface.new_socket('S',in_out='OUTPUT',socket_type='NodeSocketShader')
def _ar():
    n=AT.nodes; l=AT.links; i=n.new('NodeGroupInput'); o=n.new('NodeGroupOutput'); cam=n.new('ShaderNodeCameraData'); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=8.2; mr.inputs[2].default_value=15; mr.inputs[3].default_value=0; mr.inputs[4].default_value=.62
    l.new(cam.outputs['View Z Depth'],mr.inputs[0]); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=rgb('#0c2f8f'); e.inputs[1].default_value=.55; m=n.new('ShaderNodeMixShader'); l.new(mr.outputs[0],m.inputs[0]); l.new(i.outputs[0],m.inputs[1]); l.new(e.outputs[0],m.inputs[2])
    g=n.new('ShaderNodeNewGeometry'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'],sp.inputs[0]); v=n.new('ShaderNodeValue'); v.name='leitor'; d=n.new('ShaderNodeMath'); d.operation='SUBTRACT'; l.new(v.outputs[0],d.inputs[0]); l.new(sp.outputs[0],d.inputs[1])
    r=n.new('ShaderNodeValToRGB'); R=r.color_ramp; R.elements[0].position=0; R.elements[0].color=(0,0,0,1); R.elements[1].position=1; R.elements[1].color=(0,0,0,1)
    for ps,c in ((.4975,(0,0,0,1)),(.4992,(1,1,1,1)),(.5008,(1,1,1,1)),(.5025,(.035,.035,.035,1)),(.52,(.012,.012,.012,1)),(.56,(0,0,0,1))): R.elements.new(ps).color=c
    k=n.new('ShaderNodeMapRange'); k.inputs[1].default_value=-3; k.inputs[2].default_value=3; l.new(d.outputs[0],k.inputs[0]); l.new(k.outputs[0],r.inputs[0]); e2=n.new('ShaderNodeEmission'); e2.inputs[0].default_value=rgb('#6f9dff'); f=n.new('ShaderNodeMath'); f.operation='MULTIPLY'; f.inputs[1].default_value=9; l.new(r.outputs[0],f.inputs[0]); l.new(f.outputs[0],e2.inputs[1])
    ad=n.new('ShaderNodeAddShader'); l.new(m.outputs[0],ad.inputs[0]); l.new(e2.outputs[0],ad.inputs[1]); l.new(ad.outputs[0],o.inputs[0])
    v.outputs[0].default_value=-99
_ar()
# ---------- acabamentos
def mat(nome,cor,cor2=None,rug=.8,ruido=18,relevo=.25,metal=0,img=None,var=.12):
    m=bpy.data.materials.new(nome); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=rug; b.inputs['Metallic'].default_value=metal
    co=n.new('ShaderNodeTexCoord'); info=n.new('ShaderNodeObjectInfo'); som=n.new('ShaderNodeVectorMath'); som.operation='ADD'; l.new(co.outputs['Object'],som.inputs[0])
    rz=n.new('ShaderNodeTexNoise'); rz.inputs['Scale'].default_value=ruido; rz.inputs['Detail'].default_value=3.5; rz.inputs['Roughness'].default_value=.62; comb=n.new('ShaderNodeCombineXYZ'); ml=n.new('ShaderNodeMath'); ml.operation='MULTIPLY'; ml.inputs[1].default_value=40; l.new(info.outputs['Random'],ml.inputs[0]); l.new(ml.outputs[0],comb.inputs[0]); l.new(comb.outputs[0],som.inputs[1]); l.new(som.outputs[0],rz.inputs['Vector'])
    if img:
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img); uv=n.new('ShaderNodeUVMap'); l.new(uv.outputs[0],t.inputs[0]); l.new(t.outputs[0],b.inputs['Base Color'])
    else:
        r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.7; r.color_ramp.elements[0].color=rgb(cor2 or cor); r.color_ramp.elements[1].color=rgb(cor); l.new(rz.outputs[0],r.inputs[0])
        h=n.new('ShaderNodeHueSaturation'); mr=n.new('ShaderNodeMapRange'); mr.inputs[3].default_value=1-var*1.6; mr.inputs[4].default_value=1+var; l.new(info.outputs['Random'],mr.inputs[0]); l.new(mr.outputs[0],h.inputs['Value']); l.new(r.outputs[0],h.inputs['Color']); l.new(h.outputs[0],b.inputs['Base Color'])
    if relevo: bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=relevo; bp.inputs['Distance'].default_value=.006; l.new(rz.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal'])
    ga=n.new('ShaderNodeGroup'); ga.node_tree=AT; l.new(b.outputs[0],ga.inputs[0]); l.new(ga.outputs[0],n['Material Output'].inputs['Surface'])
    return m
CONC=mat('concreto','#a9acb0','#74787e',.93,26,.55); BARRO=mat('barro','#c5663a','#8f3f20',.86,20,.3); PVC=mat('pvc','#e9edf2','#d3d9e2',.32,6,0,var=.05); PVCM=mat('pvc marrom','#7a4a34','#5d3525',.34,6,0,var=.06)
MAD=mat('madeira','#b98d5a','#7f5930',.75,9,.35); ACO=mat('aço','#8b8f97','#4b4e55',.42,40,.4,.85); LATA=mat('lata','#eef1f6','#dfe5ee',.28,5,0,.0,var=.03); TAMPA=mat('tampa','#cfd6e0','#b7c0cd',.3,5,0,.3,var=.03)
SACO=mat('saco','',img=AQUI+'/saco.png',rug=.7,ruido=14,relevo=.5); ROT=mat('rotulo','',img=AQUI+'/rotulo.png',rug=.34,relevo=0)
# ---------- peças
def malha(nome,v,f,m,liso=False,bis=0,seg=2):
    me=bpy.data.meshes.new(nome); me.from_pydata(v,[],f); me.update(); me.materials.append(m)
    if liso: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if not bis: return me
    o=bpy.data.objects.new('tmp',me); S.collection.objects.link(o); b=o.modifiers.new('b','BEVEL'); b.width=bis; b.segments=seg; b.limit_method='ANGLE'; bpy.context.view_layer.update()
    r=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); r.name=nome; bpy.data.objects.remove(o); return r
def furado(nome,L,A,P,furos,m,bis):
    """Caixa L x A (frente) x P com furos retangulares passantes de frente para trás."""
    xs=sorted({-L/2,L/2,*[c for f in furos for c in (f[0],f[2])]}); zs=sorted({0,A,*[c for f in furos for c in (f[1],f[3])]}); v=[];idx={}
    def p(i,j,k):
        if (i,j,k) not in idx: idx[i,j,k]=len(v); v.append((xs[i],(-P/2,P/2)[k],zs[j]))
        return idx[i,j,k]
    cheio=lambda i,j: 0<=i<len(xs)-1 and 0<=j<len(zs)-1 and not any(f[0]-1e-6<=xs[i] and xs[i+1]<=f[2]+1e-6 and f[1]-1e-6<=zs[j] and zs[j+1]<=f[3]+1e-6 for f in furos); F=[]
    for i in range(len(xs)-1):
        for j in range(len(zs)-1):
            if not cheio(i,j): continue
            F+=[(p(i,j,0),p(i+1,j,0),p(i+1,j+1,0),p(i,j+1,0)),(p(i,j,1),p(i,j+1,1),p(i+1,j+1,1),p(i+1,j,1))]
            if not cheio(i-1,j): F.append((p(i,j,0),p(i,j+1,0),p(i,j+1,1),p(i,j,1)))
            if not cheio(i+1,j): F.append((p(i+1,j,0),p(i+1,j,1),p(i+1,j+1,1),p(i+1,j+1,0)))
            if not cheio(i,j-1): F.append((p(i,j,0),p(i,j,1),p(i+1,j,1),p(i+1,j,0)))
            if not cheio(i,j+1): F.append((p(i,j+1,0),p(i+1,j+1,0),p(i+1,j+1,1),p(i,j+1,1)))
    return malha(nome,v,F,m,bis=bis)
BLOCO=furado('bloco',.386,.186,.19,[(-.163,.03,-.016,.156),(.016,.03,.163,.156)],CONC,.0045)
LISO=furado('bloco liso',.386,.186,.19,[],CONC,.0045)
g=.0075; tw,th=.29,.19; cx=[-tw/2+.014+i*(tw-.028+g)/3 for i in range(3)]; cz=[.012+j*(th-.024+g)/3 for j in range(3)]; fw=(tw-.028+g)/3-g; fh=(th-.024+g)/3-g
TIJOLO=furado('tijolo',tw,th,.19,[(x,z,x+fw,z+fh) for x in cx for z in cz],BARRO,.0018)
def caixa(nome,L,A,P,m,bis=.004): return furado(nome,L,A,P,[],m,bis)
def tubo(nome,r,e,P,m,n=40):
    v=[];F=[]
    for y in (-P/2,P/2):
        for R in (r,r-e): v+=[(R*math.cos(2*math.pi*i/n),y,R*math.sin(2*math.pi*i/n)+r) for i in range(n)]
    for i in range(n):
        j=(i+1)%n; F+=[(i,j,2*n+j,2*n+i),(n+i,3*n+i,3*n+j,n+j),(i,n+i,n+j,j),(2*n+i,2*n+j,3*n+j,3*n+i)]
    return malha(nome,v,F,m,True,.0012)
TUBO=tubo('tubo',.075,.007,1.7,PVC); TUBOM=tubo('tubo m',.05,.006,1.7,PVCM); VERG=tubo('vergalhao',.013,.0129,1.9,ACO,12)
def giro(nome,perfil,m,n=64,uv=False):
    v=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for r,z in perfil for i in range(n)]; F=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(len(perfil)-1) for i in range(n)]; me=malha(nome,v,F,m,True)
    if uv:
        u=me.uv_layers.new()
        for q in me.polygons:
            i=q.index%n
            for li,(du,dv) in zip(q.loop_indices,((0,0),(1,0),(1,1),(0,1))): u.data[li].uv=((i+du)/n,dv)
    return me
CORPO=giro('corpo',[(.0,.0),(.136,0),(.14,.006),(.14,.33),(.147,.334),(.147,.346),(.142,.35),(.139,.362),(.13,.366),(.126,.356),(0,.354)],LATA); FAIXA=giro('faixa',[(.1408,.06),(.1408,.285)],ROT,uv=True)
def saco():
    nx,ny=26,18; L,P,H=.66,.44,.135; v=[];F=[]; top={}
    for k,s in ((0,1),(1,-1)):
        for j in range(ny+1):
            for i in range(nx+1):
                x=(i/nx*2-1); y=(j/ny*2-1); borda=(1-abs(x)**5)*(1-abs(y)**4); h=max(0,borda)**.42*H/2; h*=1+.05*math.sin(x*9+y*4)+.04*math.sin(y*11-x*5)
                v.append((x*L/2*(1-.03*abs(y)**3),y*P/2*(1-.05*abs(x)**3),H/2+s*h))
    N=(nx+1)*(ny+1)
    for j in range(ny):
        for i in range(nx):
            q=j*(nx+1)+i; F+=[(q,q+1,q+nx+2,q+nx+1),(N+q,N+q+nx+1,N+q+nx+2,N+q+1)]
    me=malha('saco',v,F,SACO,True); u=me.uv_layers.new()
    for lp in me.loops:
        c=me.vertices[lp.vertex_index].co; u.data[lp.index].uv=(c.x/L+.5, min(.999,max(.001,(c.z/H)*.5+(c.y/P+.5)*.5)))
    return me
SAC=saco(); TABUA=caixa('tabua',.2,.035,2.0,MAD,.003); RIPA=caixa('ripa',1.15,.022,.1,MAD,.002); PE=caixa('pe',.1,.09,.9,MAD,.002)
# ---------- montagem: cada peça sobe do chão e assenta
PECAS=[]
def poe(me,x,y,z,camada=0,grupo=0,rz=0,filhos=(),t=None):
    o=bpy.data.objects.new(me.name,me); S.collection.objects.link(o); o.rotation_euler[2]=math.radians(rz)
    for f in filhos: c=bpy.data.objects.new(f.name,f); S.collection.objects.link(c); c.parent=o
    PECAS.append((o,Vector((x,y,z)),camada,grupo)); return o
def palete(x,y,g):
    for dx in (-.5,0,.5): poe(PE,x+dx,y,0,0,g)
    for k in range(4): poe(RIPA,x,y-.4+k*.27,.09,0,g)
j=lambda k=1: random.uniform(-k,k)
# o relevo: três cumes, cada um de um material, como uma serra
def cume(x,c,h,l,pot=1.6): return h*math.exp(-abs((x-c)/l)**pot)
def morro(me,passo,alt,prof,x0,x1,ys,h,camadas,grupo,alterna=None,giro=1.1,base=0):
    for iy,y in enumerate(ys):
        ap=None
        for c in range(camadas):
            nova=set()
            z=base+c*alt; n0=math.floor(x0/passo)-1; n1=math.ceil(x1/passo)+1
            for i in range(n0,n1):
                x=(i+(.5 if c%2 else 0))*passo
                if x<x0 or x>x1 or h(x)*(1-.10*iy)+random.uniform(-.03,.03)<z+alt*.85: continue
                if ap is not None and not any(abs(x-u)<passo*.55 for u in ap): continue
                nova.add(x)
                poe(alterna(c,i) if alterna else me,x+j(.005),y+j(.008),z,c,grupo,j(giro))
            ap=nova
morro(BLOCO,.392,.19,.19,-1.75,1.55,(0,.21,.42),lambda x:cume(x,.14,1.92,.80)+cume(x,-1.0,.95,.5)+.35,8,0,lambda c,i:BLOCO if random.random()<.42 else LISO)
for c,xs in ((8,(0,.392)),(9,(.196,))):
    for x in xs:
        for y in (0,.21): poe(LISO if y or c==9 else BLOCO,x,y,c*.19,c,0,j(1))
poe(BLOCO,.2,.08,10*.19,10,0,-17)
morro(TIJOLO,.297,.193,.19,1.35,3.5,(.55,.76,.97),lambda x:cume(x,2.42,1.78,.62,2)+cume(x,3.3,1.0,.5)+.25,9,2)
morro(SAC,.67,.118,.44,-3.75,-1.75,(-.35,.12),lambda x:cume(x,-2.55,1.42,.75,2)+.32,12,3,giro=2)
for c in range(9):
    for i in range(11-c): poe(TUBO,-4.6+i*.152+c*.076,1.5+j(.05),c*.1315+.35,c,1)
for c in range(7):
    for i in range(10-c): poe(TUBOM,-1.75+i*.102+c*.051,1.5+j(.05),c*.0885+.95,c,1)
for c in range(5):
    for i in range(3): poe(LISO,-1.6+i*.392,1.2,c*.19,c,1,j(1)); poe(LISO,-1.6+i*.392,1.8,c*.19,c,1,j(1))
# frente: latas à direita, tubos e madeira à esquerda
for c,xs in enumerate(((1.0,1.31,1.62,1.93,2.24),(1.16,1.47,1.78,2.09),(1.31,1.62),(1.47,))):
    for x in xs: poe(CORPO,x+j(.006),-1.55+j(.02),c*.352-.12,c,4,random.uniform(-15,15),(FAIXA,))
for c in range(6):
    for i in range(8-c): poe(TUBO,-1.72+i*.152+c*.076,-1.5+j(.06),c*.1315-.1,c,5)
for c in range(14):
    for i in range(4): poe(TABUA,-3.75+i*.206+j(.008),-1.3+j(.05),c*.037+.02,c,5)
for c in range(13):
    for i in range(24-c): poe(VERG,2.75+i*.0262+c*.0131,-1.3+j(.06),c*.0228+.02,c,6)
# fundo, na neblina: mais paletes
for x,n in ((-4.6,6),(-3.2,9),(-1.2,7),(1.1,8),(2.6,6),(4.1,9),(5.0,7)):
    for c in range(n):
        for i in range(3): poe(LISO,x+(i-1)*.392+j(.005),3.2,c*.19,c,7,j(1))
E2=lambda o,f,z:(setattr(o,'location',(o.location.x,o.location.y,z)),o.keyframe_insert('location',index=2,frame=f))
for o,p,c,gp in PECAS:
    o.location=p; ini=3+max(0,(4.2-abs(p.x))*3.4)+c*1.15+random.uniform(0,3)+(8 if gp in (4,5,6) else 0); sobra=.03+.035*c
    E2(o,ini,p.z-2.9-c*.12); E2(o,ini+24,p.z+sobra); E2(o,ini+31+c*.7,p.z)
    ac=o.animation_data.action; fc=[q for la in ac.layers for st in la.strips for cb in st.channelbags for q in cb.fcurves] if hasattr(ac,'layers') and len(ac.layers) else ac.fcurves
    for q in fc:
        k=q.keyframe_points; k[0].interpolation='EXPO'; k[0].easing='EASE_OUT'; k[1].interpolation='CUBIC'; k[1].easing='EASE_IN'
# ---------- luz
def area(n,loc,alvo,pot,cor,t,ty=None):
    d=bpy.data.lights.new(n,'AREA'); d.energy=pot; d.color=rgb(cor)[:3]; d.shape='RECTANGLE'; d.size=t; d.size_y=ty or t; o=bpy.data.objects.new(n,d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return d
L1=area('contra direita',(5.2,4.2,3.9),(.2,0,1.1),4600,'#3a78ff',3,1.2); L2=area('contra esquerda',(-5.6,3.8,3.4),(-1,0,.9),2100,'#2b62ff',2.6,1.2); L3=area('topo',(.6,2.4,5.6),(.1,0,1.6),1150,'#9dbdff',2.4,1); L4=area('frente',(-5.2,-7.5,4.2),(0,0,.7),165,'#a9c4ff',1.3); L5=area('quente',(6,-4.6,1.0),(1.6,-1,.5),150,'#ffb04a',1.4)
# a serra nasce em silhueta e depois acende, como no vídeo de referência
for d,f0,f1,k0 in ((L4,46,84,.02),(L5,52,92,0),(L3,30,66,.05),(L1,8,48,.08),(L2,16,56,.08)):
    e=d.energy; d.energy=e*k0; d.keyframe_insert('energy',frame=f0); d.energy=e; d.keyframe_insert('energy',frame=f1)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=rgb('#16306e'); w.node_tree.nodes['Background'].inputs[1].default_value=.10
# ---------- câmera
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); S.collection.objects.link(cam); S.camera=cam; cd.lens=40; cd.shift_y=.205; cam.rotation_euler=(math.radians(90),0,0)
for f,l in ((1,(-.8,-10.6,.38)),(96,(.06,-8.75,.52))): cam.location=l; cam.keyframe_insert('location',frame=f)
for q in [q for la in cam.animation_data.action.layers for st in la.strips for cb in st.channelbags for q in cb.fcurves]: q.keyframe_points[0].interpolation='CUBIC'; q.keyframe_points[0].easing='EASE_OUT'
R=S.render; R.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.samples=a.amostras; C.use_denoising=True; C.max_bounces=4; C.diffuse_bounces=2; C.glossy_bounces=2; C.use_adaptive_sampling=True; C.adaptive_threshold=.04; C.sample_clamp_indirect=4
R.film_transparent=True; R.resolution_x=1920; R.resolution_y=1080; R.resolution_percentage=a.escala; R.use_persistent_data=True; R.use_motion_blur=True; R.motion_blur_shutter=.45; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'
R.use_border=True; R.border_min_x=0; R.border_max_x=1; R.border_min_y=0; R.border_max_y=.62
if a.passe_x:
    m=bpy.data.materials.new('x'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); g=n.new('ShaderNodeNewGeometry'); sp=n.new('ShaderNodeSeparateXYZ'); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-6; mr.inputs[2].default_value=6; e=n.new('ShaderNodeEmission'); o=n.new('ShaderNodeOutputMaterial'); l.new(g.outputs['Position'],sp.inputs[0]); l.new(sp.outputs[0],mr.inputs[0]); l.new(mr.outputs[0],e.inputs[0]); l.new(e.outputs[0],o.inputs[0])
    bpy.context.view_layer.material_override=m; C.samples=16; C.use_denoising=False; S.view_settings.view_transform='Raw'; S.view_settings.look='None'; R.image_settings.color_depth='16'
os.makedirs(a.saida,exist_ok=True); import time
for f in ([int(x) for x in a.quadros.split(',')] if a.quadros else range(a.de,a.ate+1,a.passo)):
    arq=f'{a.saida}/{f:04d}.png'
    if os.path.exists(arq) and not a.quadros: continue
    t=time.time(); S.frame_set(f); R.use_motion_blur=f<90 and not a.passe_x; R.filepath=arq; bpy.ops.render.render(write_still=True); print('QUADRO',f,round(time.time()-t,1),'s',flush=True)
